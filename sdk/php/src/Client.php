<?php

declare(strict_types=1);

namespace SmartLombard\Sdk;

use Psr\Http\Client\ClientInterface;
use Psr\Http\Message\RequestFactoryInterface;
use Psr\Http\Message\StreamFactoryInterface;
use SmartLombard\Sdk\Exception\ApiException;
use SmartLombard\Sdk\Exception\UnexpectedResponseException;

final class Client
{
    use Resources;
    private ?AccessToken $accessToken = null;

    /** @param array<string, string> $baseUrls Overrides keyed by ApiServer case name. */
    public function __construct(
        private readonly ClientInterface $httpClient,
        private readonly RequestFactoryInterface $requestFactory,
        private readonly StreamFactoryInterface $streamFactory,
        #[\SensitiveParameter] AccessToken|string|null $accessToken = null,
        private readonly array $baseUrls = [],
    ) {
        $this->setAccessToken($accessToken);
        foreach ($baseUrls as $name => $url) {
            if (!in_array($name, array_column(ApiServer::cases(), 'name'), true)) {
                throw new \InvalidArgumentException('Unknown API server.');
            }
            $parts = parse_url($url);
            if ($parts === false || ($parts['scheme'] ?? '') !== 'https' || empty($parts['host'])
                || isset($parts['user']) || isset($parts['pass']) || isset($parts['query']) || isset($parts['fragment'])) {
                throw new \InvalidArgumentException('API base URL must be an HTTPS URL without credentials, query or fragment.');
            }
        }
    }

    public function setAccessToken(#[\SensitiveParameter] AccessToken|string|null $accessToken): void
    {
        $this->accessToken = is_string($accessToken) ? new AccessToken($accessToken) : $accessToken;
    }

    /** Obtain and store a token. The API limits issuance to once per 20 minutes. */
    public function authenticate(int $accountId, #[\SensitiveParameter] string $secretKey): AccessToken
    {
        if ($accountId < 1 || $secretKey === '') {
            throw new \InvalidArgumentException('Account ID and secret key are required.');
        }
        $response = $this->call('POST', '/auth/access_token', body: [
            'account_id' => $accountId,
            'secret_key' => $secretKey,
        ], authenticated: false, multipart: true);
        $data = $response->data['result']['access_token'] ?? null;
        if (!is_array($data) || !is_string($data['token'] ?? null) || $data['token'] === ''
            || (array_key_exists('token_type', $data) && (!is_string($data['token_type']) || strcasecmp($data['token_type'], 'Bearer') !== 0))) {
            throw new UnexpectedResponseException($response->httpResponse);
        }
        try {
            $token = new AccessToken($data['token'], is_string($data['expiration_time'] ?? null) ? $data['expiration_time'] : null);
        } catch (\InvalidArgumentException $exception) {
            throw new UnexpectedResponseException($response->httpResponse, $exception);
        }
        $this->accessToken = $token;

        return $token;
    }

    /** @param array<string, mixed> $query */
    private static function validateQuery(array $query): void
    {
        $visited = new \SplObjectStorage();
        $validate = null;
        $validate = static function (mixed $value) use (&$validate, $visited): void {
            if (is_float($value) && !is_finite($value)) {
                throw new \InvalidArgumentException('Query numbers must be finite.');
            }
            if (is_object($value)) {
                if ($visited->contains($value)) {
                    throw new \InvalidArgumentException('Query parameters must not contain cycles.');
                }
                $visited->attach($value);
                try {
                    $properties = get_object_vars($value);
                    array_walk_recursive($properties, $validate);
                } finally {
                    $visited->detach($value);
                }
            }
        };
        try {
            array_walk_recursive($query, $validate);
        } catch (\Error $exception) {
            throw new \InvalidArgumentException('Query parameters must not contain cycles.', previous: $exception);
        }
    }

    /** @param resource $stream */
    private static function writeMultipart($stream, string $data): void
    {
        $offset = 0;
        $length = strlen($data);
        while ($offset < $length) {
            $written = fwrite($stream, substr($data, $offset));
            if ($written === false || $written === 0) {
                throw new \RuntimeException('Unable to write multipart request.');
            }
            $offset += $written;
        }
    }

    /** Preserve exact large integral values after the JSON has been validated. */
    private static function preserveJsonIntegers(string $json): string
    {
        $normalized = '';
        $unchangedFrom = 0;
        $length = strlen($json);
        for ($end = 0; $end < $length;) {
            $start = $end + strcspn($json, '"-0123456789', $end);
            if ($start === $length) {
                break;
            }
            if ($json[$start] === '"') {
                $end = $start + 1;
                // Пропускаем строки без рекурсии и без разбора чисел внутри них.
                while (true) {
                    $end += strcspn($json, '"\\', $end);
                    if ($json[$end] === '"') {
                        ++$end;
                        break;
                    }
                    $end += 2;
                }
                continue;
            }

            preg_match('/\G(-?)([0-9]+)(?:\.([0-9]+))?(?:[eE]([+-]?[0-9]+))?/', $json, $parts, offset: $start);
            $end = $start + strlen($parts[0]);
            $replacement = self::normalizeJsonInteger($parts);
            if ($replacement !== $parts[0]) {
                $normalized .= substr($json, $unchangedFrom, $start - $unchangedFrom) . $replacement;
                $unchangedFrom = $end;
            }
        }

        return $normalized . substr($json, $unchangedFrom);
    }

    /** @param array<int, string> $parts */
    private static function normalizeJsonInteger(array $parts): string
    {
        $token = $parts[0];
        if (!strpbrk($token, '.eE')) {
            return $token;
        }
        $digits = $parts[2] . ($parts[3] ?? '');
        $exponent = $parts[4] ?? '0';
        if (strlen(ltrim($exponent, '+-0')) > 4 || abs((int) $exponent) > 1000) {
            if (trim($digits, '0') === '') {
                return $token;
            }
            return $exponent[0] === '-' ? $token : (string) json_encode($token, JSON_THROW_ON_ERROR);
        }
        $shift = (int) $exponent - strlen($parts[3] ?? '');
        if ($shift < 0 && (-$shift > strlen($digits) || trim(substr($digits, $shift), '0') !== '')) {
            return $token;
        }
        $integer = $shift >= 0 ? $digits . str_repeat('0', $shift) : substr($digits, 0, $shift);
        $integer = ltrim($integer, '0');
        if ($integer === '' || strlen($integer) < 16 || (strlen($integer) === 16 && strcmp($integer, '9007199254740991') <= 0)) {
            return $token;
        }
        return $parts[1] . $integer;
    }

    /**
     * Low-level request for API extensions. Paths are relative to the selected API server.
     * PSR-18 network exceptions propagate unchanged; requests are never retried automatically.
     * @param array<string, mixed> $query
     * @param array<string, mixed>|null $body
     */
    public function request(
        string $method,
        string $path,
        array $query = [],
        ?array $body = null,
        ApiServer $server = ApiServer::Exchange,
    ): ApiResponse {
        return $this->call($method, $path, $query, $body, $server);
    }

    /** @param array<string, mixed> $query @param array<string, mixed>|null $body */
    protected function call(
        string $method,
        string $path,
        array $query = [],
        ?array $body = null,
        ApiServer $server = ApiServer::Exchange,
        bool $authenticated = true,
        bool $multipart = false,
    ): ApiResponse {
        // Prevent absolute URLs, query injection and path traversal from bypassing the selected server.
        if (!str_starts_with($path, '/') || str_starts_with($path, '//')
            || preg_match('/[?#\\\\\x00-\x20\x7f]/', $path)
            || preg_match('~(?:^|/)\.{1,2}(?:/|$)~', rawurldecode($path))) {
            throw new \InvalidArgumentException('Invalid relative API path.');
        }
        if ($authenticated && $this->accessToken === null) {
            throw new \LogicException('Set an access token or call authenticate() first.');
        }
        if ($authenticated && $server === ApiServer::Goods && !isset($this->baseUrls[ApiServer::Goods->name])
            && isset($this->baseUrls[ApiServer::Exchange->name])
            && rtrim($this->baseUrls[ApiServer::Exchange->name], '/') !== ApiServer::Exchange->value) {
            throw new \LogicException('Set an explicit Goods URL when using a custom Exchange URL.');
        }
        $url = rtrim($this->baseUrls[$server->name] ?? $server->value, '/') . $path;
        self::validateQuery($query);
        $queryString = http_build_query($query, '', '&', PHP_QUERY_RFC3986);
        if ($queryString !== '') {
            $keys = [];
            foreach (explode('&', $queryString) as $parameter) {
                $name = strstr($parameter, '=', true);
                if (isset($keys[$name])) {
                    throw new \InvalidArgumentException('Duplicate query parameter: ' . rawurldecode($name));
                }
                $keys[$name] = true;
            }
            $url .= '?' . $queryString;
        }
        $request = $this->requestFactory->createRequest($method, $url)->withHeader('Accept', 'application/json');
        if ($authenticated) {
            $request = $request->withHeader('Authorization', 'Bearer ' . $this->accessToken->token);
        }
        if ($body !== null) {
            if ($multipart) {
                $boundary = 'smartlombard-' . bin2hex(random_bytes(16));
                $payload = fopen('php://temp/maxmemory:2097152', 'w+b');
                if ($payload === false) {
                    throw new \RuntimeException('Unable to create multipart request stream.');
                }
                try {
                    foreach ($body as $name => $value) {
                        if (!is_string($name) || !preg_match('/^[A-Za-z0-9_-]+$/D', $name)) {
                            throw new \InvalidArgumentException('Invalid multipart field name.');
                        }
                        self::writeMultipart($payload, '--' . $boundary . "\r\n");
                        if ($value instanceof MultipartFile) {
                            self::writeMultipart($payload, 'Content-Type: ' . $value->contentType . "\r\n" . 'Content-Disposition: form-data; name="' . $name . '"; filename="' . $value->filename . "\"\r\n\r\n");
                            $file = fopen($value->path, 'rb');
                            if ($file === false) {
                                throw new \RuntimeException('Unable to open upload file.');
                            }
                            try {
                                if (stream_copy_to_stream($file, $payload) === false) {
                                    throw new \RuntimeException('Unable to read upload file.');
                                }
                            } finally {
                                fclose($file);
                            }
                            self::writeMultipart($payload, "\r\n");
                        } else {
                            if (!is_scalar($value) && $value !== null) {
                                throw new \InvalidArgumentException('Multipart fields must be scalar values.');
                            }
                            self::writeMultipart($payload, 'Content-Disposition: form-data; name="' . $name . "\"\r\n\r\n" . (string) $value . "\r\n");
                        }
                    }
                    self::writeMultipart($payload, '--' . $boundary . "--\r\n");
                    rewind($payload);
                    $contentType = 'multipart/form-data; boundary=' . $boundary;
                    $stream = $this->streamFactory->createStreamFromResource($payload);
                } catch (\Throwable $exception) {
                    fclose($payload);
                    throw $exception;
                }
            } else {
                $payload = json_encode((object) $body, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION);
                $contentType = 'application/json';
                $stream = $this->streamFactory->createStream($payload);
            }
            $request = $request->withHeader('Content-Type', $contentType)->withBody($stream);
        }
        $httpResponse = $this->httpClient->sendRequest($request);
        $raw = (string) $httpResponse->getBody();
        if ($raw === '' && $httpResponse->getStatusCode() === 204) {
            return new ApiResponse([], $httpResponse);
        }
        try {
            $decoded = json_decode($raw, false, 512, JSON_THROW_ON_ERROR | JSON_BIGINT_AS_STRING);
            if (!$decoded instanceof \stdClass) {
                throw new \UnexpectedValueException('Expected a JSON object.');
            }
            $normalized = self::preserveJsonIntegers($raw);
            if ($normalized !== $raw) {
                $decoded = json_decode($normalized, false, 512, JSON_THROW_ON_ERROR | JSON_BIGINT_AS_STRING);
            }
            $data = json_decode($normalized, true, 512, JSON_THROW_ON_ERROR | JSON_BIGINT_AS_STRING);
        } catch (\JsonException|\UnexpectedValueException $exception) {
            throw new UnexpectedResponseException($httpResponse, $exception);
        }
        $response = new ApiResponse($data, $httpResponse, $decoded);
        $code = $data['http_code'] ?? 0;
        if ($httpResponse->getStatusCode() < 200 || $httpResponse->getStatusCode() >= 300
            || ($data['status'] ?? null) === false || (is_numeric($code) && (int) $code >= 400)) {
            throw new ApiException($response);
        }

        return $response;
    }
}
