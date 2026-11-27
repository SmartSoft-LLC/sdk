<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Tests;

use GuzzleHttp\Exception\ConnectException;
use GuzzleHttp\Psr7\HttpFactory;
use GuzzleHttp\Psr7\Response;
use GuzzleHttp\Psr7\Request;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Psr\Http\Client\ClientInterface;
use Psr\Http\Message\RequestInterface;
use Psr\Http\Message\ResponseInterface;
use SmartLombard\Sdk\ApiServer;
use SmartLombard\Sdk\Client;
use SmartLombard\Sdk\Exception\ApiException;
use SmartLombard\Sdk\Exception\UnexpectedResponseException;
use SmartLombard\Sdk\Resource\Resource;

final class ClientTest extends TestCase
{
    private const TOKEN = 'test-access-token';

    public function testExactLargeIntegersInExponentAndDecimalNotation(): void
    {
        $json = '{"result":{"id":9.007199254740993e15,"negative":-9.007199254740993E+15,"wide":9.223372036854775809e18,"huge":1e100000,"tiny":1e-100000,"zeroes":[0e1001,0.0e1001,-0e100000,0e-100000],"fraction":1.25,"small":12.0,"text":"9.007199254740993e15","integer":922337203685477580812345,"array":[1.1e1,9007199254740991.0,90071992547409910e-1]}}';
        $response = self::client(new RecordingHttpClient([new Response(200, [], $json)]))->request('GET', '/items');
        $result = $response->result();
        self::assertSame(PHP_INT_SIZE === 8 ? 9007199254740993 : '9007199254740993', $result['id']);
        self::assertSame(PHP_INT_SIZE === 8 ? -9007199254740993 : '-9007199254740993', $result['negative']);
        self::assertSame('9223372036854775809', $result['wide']);
        self::assertSame('1e100000', $result['huge']);
        self::assertSame(0.0, $result['tiny']);
        self::assertSame([0.0, 0.0, -0.0, 0.0], $result['zeroes']);
        self::assertSame(1.25, $result['fraction']);
        self::assertSame(12.0, $result['small']);
        self::assertSame('9.007199254740993e15', $result['text']);
        self::assertSame('922337203685477580812345', $result['integer']);
        self::assertSame([11.0, 9007199254740991.0, 9007199254740991.0], $result['array']);
    }

    public function testExactNumberParsingPreservesLongJsonStrings(): void
    {
        $plain = str_repeat('a', 500000);
        $escaped = str_repeat("\n", 1100000);
        $body = '{"result":{"text":' . json_encode($plain, JSON_THROW_ON_ERROR)
            . ',"escaped":' . json_encode($escaped, JSON_THROW_ON_ERROR) . ',"id":9.007199254740993e15}}';
        $http = new RecordingHttpClient([new Response(200, [], $body)]);

        $result = self::client($http)->request('GET', '/items')->result();

        self::assertSame($plain, $result['text']);
        self::assertSame($escaped, $result['escaped']);
        self::assertSame('9007199254740993', (string) $result['id']);
    }

    public function testRequestEncodesJsonAndNestedQueryUsingRfc3986(): void
    {
        $http = new RecordingHttpClient([self::jsonResponse(['result' => ['ok' => true]])]);
        $client = self::client($http);

        $client->request(
            'POST',
            '/items',
            ['filter' => ['name' => 'Иван Иванов', 'active' => true], 'cursor' => 'a+b/c'],
            ['name' => 'Тест', 'nested' => ['price' => 10.5], 'enabled' => true],
        );

        $request = $http->requests[0];
        self::assertSame('POST', $request->getMethod());
        self::assertSame(
            'https://online.smartlombard.ru/api/exchange/v1/items?filter%5Bname%5D=%D0%98%D0%B2%D0%B0%D0%BD%20%D0%98%D0%B2%D0%B0%D0%BD%D0%BE%D0%B2&filter%5Bactive%5D=1&cursor=a%2Bb%2Fc',
            (string) $request->getUri(),
        );
        self::assertSame('Bearer ' . self::TOKEN, $request->getHeaderLine('Authorization'));
        self::assertSame('application/json', $request->getHeaderLine('Content-Type'));
        self::assertSame(
            ['name' => 'Тест', 'nested' => ['price' => 10.5], 'enabled' => true],
            json_decode((string) $request->getBody(), true, 512, JSON_THROW_ON_ERROR),
        );
    }

    public function testGeneratedModelsDeclareAllComponentAliases(): void
    {
        $spec = json_decode((string) file_get_contents(dirname(__DIR__, 3) . '/spec/upstream.json'), true, 512, JSON_THROW_ON_ERROR);
        $models = (string) file_get_contents(dirname(__DIR__) . '/src/ApiModels.php');
        foreach (array_keys($spec['components']['schemas']) as $name) {
            self::assertMatchesRegularExpression('/@phpstan-type ' . preg_quote($name, '/') . ' /', $models);
        }
        self::assertStringContainsString('@phpstan-type CurrencyCode "RUB"', $models);
        self::assertStringContainsString('@phpstan-type Gems list<PreciousGem|MiddlePreciousGem|NonePreciousGem>', $models);
    }

    public function testRejectsNonFiniteNumbersInQueryBeforeTransport(): void
    {
        $http = new RecordingHttpClient([self::jsonResponse()]);
        $client = self::client($http);
        foreach ([NAN, INF, -INF] as $value) {
            foreach ([['amount' => $value], ['filter' => ['amount' => $value]], ['filter' => (object) ['amount' => $value]]] as $query) {
                try {
                    $client->request('GET', '/items', $query);
                    self::fail('Expected non-finite query value to be rejected.');
                } catch (\InvalidArgumentException $exception) {
                    self::assertStringContainsString('finite', $exception->getMessage());
                }
            }
        }
        self::assertCount(0, $http->requests);

        $shared = (object) ['amount' => 1.5];
        $client->request('GET', '/items', ['filter' => ['first' => $shared, 'second' => $shared], 'amount' => 1.25]);
        self::assertStringContainsString('amount=1.25', (string) $http->requests[0]->getUri());
    }

    public function testRejectsDuplicateEncodedQueryKeysBeforeTransport(): void
    {
        $http = new RecordingHttpClient([self::jsonResponse()]);
        $client = self::client($http);
        foreach ([
            ['filter[active]' => true, 'filter' => ['active' => false]],
            ['filter' => ['active' => false], 'filter[active]' => true],
        ] as $query) {
            try {
                $client->request('GET', '/items', $query);
                self::fail('Expected duplicate query keys to be rejected.');
            } catch (\InvalidArgumentException $exception) {
                self::assertSame('Duplicate query parameter: filter[active]', $exception->getMessage());
            }
        }
        self::assertCount(0, $http->requests);
        $client->request('GET', '/items', ['status' => [1, 3]]);
        self::assertStringContainsString('status%5B0%5D=1&status%5B1%5D=3', (string) $http->requests[0]->getUri());
    }

    public function testRejectsCyclicQueriesBeforeTransport(): void
    {
        $http = new RecordingHttpClient([self::jsonResponse()]);
        $client = self::client($http);
        $object = new \stdClass();
        $object->self = $object;
        $array = [];
        $array['self'] = &$array;
        $nestedObject = new \stdClass();
        $nestedObject->nested = ['self' => $nestedObject];

        foreach ([$object, $array, $nestedObject] as $filter) {
            try {
                $client->request('GET', '/items', ['filter' => $filter]);
                self::fail('Expected a cyclic query to be rejected.');
            } catch (\InvalidArgumentException $exception) {
                self::assertSame('Query parameters must not contain cycles.', $exception->getMessage());
            }
        }
        self::assertCount(0, $http->requests);
    }

    public function testEachApiServerAndBaseUrlOverrideAreUsed(): void
    {
        $http = new RecordingHttpClient([
            self::jsonResponse(), self::jsonResponse(), self::jsonResponse(), self::jsonResponse(),
        ]);
        $client = self::client($http, [
            ApiServer::Exchange->name => 'https://exchange.example.test/root/',
            ApiServer::Goods->name => 'https://goods.example.test/api',
            ApiServer::Status->name => 'https://status.example.test/',
        ]);

        $client->request('GET', '/tickets', server: ApiServer::Exchange);
        $client->request('GET', '/goods', server: ApiServer::Goods);
        $client->request('POST', '/status', server: ApiServer::Status);
        $client->request('GET', '/default');

        self::assertSame('https://exchange.example.test/root/tickets', (string) $http->requests[0]->getUri());
        self::assertSame('https://goods.example.test/api/goods', (string) $http->requests[1]->getUri());
        self::assertSame('https://status.example.test/status', (string) $http->requests[2]->getUri());
        self::assertSame('https://exchange.example.test/root/default', (string) $http->requests[3]->getUri());
    }

    public function testAuthenticateSendsMultipartAndReadsNestedAccessToken(): void
    {
        $http = new RecordingHttpClient([self::jsonResponse([
            'result' => ['access_token' => ['token' => 'issued-token', 'token_type' => 'Bearer', 'expiration_time' => '2030-01-02T03:04:05Z']],
        ])]);
        $client = self::client($http, token: null);

        $token = $client->authenticate(123, 'secret-value');

        self::assertSame('issued-token', $token->token);
        self::assertSame('2030-01-02T03:04:05Z', $token->expirationTime);
        $request = $http->requests[0];
        self::assertSame('POST', $request->getMethod());
        self::assertSame('https://online.smartlombard.ru/api/exchange/v1/auth/access_token', (string) $request->getUri());
        self::assertSame('', $request->getHeaderLine('Authorization'));
        self::assertStringStartsWith('multipart/form-data; boundary=smartlombard-', $request->getHeaderLine('Content-Type'));
        self::assertStringContainsString('name="account_id"' . "\r\n\r\n" . '123', (string) $request->getBody());
        self::assertStringContainsString('name="secret_key"' . "\r\n\r\n" . 'secret-value', (string) $request->getBody());

        $http->queue[] = self::jsonResponse();
        $client->request('GET', '/private');
        self::assertSame('Bearer issued-token', $http->requests[1]->getHeaderLine('Authorization'));
    }

    public function testExistingTokenAvoidsAuthenticationRequest(): void
    {
        $http = new RecordingHttpClient([self::jsonResponse()]);

        self::client($http)->request('GET', '/private');

        self::assertCount(1, $http->requests);
        self::assertSame('Bearer ' . self::TOKEN, $http->requests[0]->getHeaderLine('Authorization'));
    }

    public function testAuthenticateRejectsMalformedTokenTypesAndPreservesExistingToken(): void
    {
        foreach ([null, [], new \stdClass(), 42, false, 'Basic'] as $tokenType) {
            $http = new RecordingHttpClient([
                self::jsonResponse(['result' => ['access_token' => ['token' => 'issued', 'token_type' => $tokenType]]]),
                self::jsonResponse(),
            ]);
            $client = self::client($http);
            try {
                $client->authenticate(123, 'secret');
                self::fail('Expected malformed token type to be rejected.');
            } catch (UnexpectedResponseException $exception) {
                self::assertSame(200, $exception->response->getStatusCode());
            }
            $client->request('GET', '/private');
            self::assertSame('Bearer ' . self::TOKEN, $http->requests[1]->getHeaderLine('Authorization'));
        }
    }

    public static function apiErrorResponses(): iterable
    {
        yield 'HTTP 200 with API status false' => [200, ['status' => false, 'http_code' => 200]];
        yield 'HTTP 200 with API http_code 412' => [200, ['status' => true, 'http_code' => 412]];
        yield 'HTTP 503 with malformed API code' => [503, ['http_code' => 'oops']];
        yield 'HTTP 503 with misleading success code' => [503, ['http_code' => 200]];
        yield 'HTTP 412 with API status true' => [412, ['status' => true, 'http_code' => 412]];
    }

    #[DataProvider('apiErrorResponses')]
    public function testApiErrorsPreserveResponse(int $httpStatus, array $payload): void
    {
        $client = self::client(new RecordingHttpClient([self::jsonResponse($payload, $httpStatus)]));

        try {
            $client->request('GET', '/error');
        } catch (ApiException $exception) {
            self::assertSame($payload, $exception->response->data);
            self::assertSame($httpStatus, $exception->response->httpResponse->getStatusCode());
            $code = $payload['http_code'] ?? null;
            $expectedCode = is_numeric($code) && (int) $code >= 400 ? (int) $code : $httpStatus;
            self::assertSame($expectedCode, $exception->getCode());

            return;
        }

        self::fail('Expected an API exception.');
    }

    public function testMalformedJsonThrowsUnexpectedResponseException(): void
    {
        $client = self::client(new RecordingHttpClient([new Response(200, [], '{not-json')]));

        $this->expectException(UnexpectedResponseException::class);
        $client->request('GET', '/malformed');
    }

    public function testEmptyNoContentResponseIsAccepted(): void
    {
        $response = self::client(new RecordingHttpClient([new Response(204)]))->request('DELETE', '/items/1');

        self::assertSame([], $response->data);
        self::assertSame(204, $response->httpResponse->getStatusCode());
    }

    public function testNetworkExceptionPropagatesWithoutRetry(): void
    {
        $request = new Request('GET', 'https://online.smartlombard.ru/api/exchange/v1/fail');
        $networkError = new ConnectException('connection refused', $request);
        $http = new RecordingHttpClient([$networkError]);

        try {
            self::client($http)->request('GET', '/fail');
            self::fail('Expected the network exception to propagate.');
        } catch (ConnectException $exception) {
            self::assertSame($networkError, $exception);
        }

        self::assertCount(1, $http->requests);
        self::assertCount(0, $http->queue);
    }

    public static function invalidPaths(): iterable
    {
        yield 'absolute URL' => ['https://attacker.example/path'];
        yield 'protocol relative URL' => ['//attacker.example/path'];
        yield 'query injection' => ['/items?next=/admin'];
        yield 'fragment injection' => ['/items#fragment'];
        yield 'parent traversal' => ['/items/%2e%2e/admin'];
        yield 'encoded slash traversal' => ['/items/%2F..%2Fadmin'];
        yield 'backslash' => ['/items\\admin'];
        yield 'space' => ['/items with space'];
    }

    #[DataProvider('invalidPaths')]
    public function testUnsafePathsAreRejectedBeforeSending(string $path): void
    {
        $http = new RecordingHttpClient();

        try {
            self::client($http)->request('GET', $path);
            self::fail('Expected invalid path to be rejected.');
        } catch (\InvalidArgumentException) {
            self::assertSame([], $http->requests);
        }
    }

    public function testLargeIntegerAndMetadataArePreserved(): void
    {
        $largeJsonInteger = '922337203685477580812345';
        $payload = '{"status":true,"http_code":200,"result":{"id":' . PHP_INT_MAX . '},"metadata":{"next_cursor":' . $largeJsonInteger . '}}';
        $http = new RecordingHttpClient([new Response(200, ['Content-Type' => 'application/json'], $payload)]);
        $response = self::client($http)->request('POST', '/large', body: ['id' => PHP_INT_MAX]);

        self::assertStringContainsString('"id":' . PHP_INT_MAX, (string) $http->requests[0]->getBody());
        self::assertSame(PHP_INT_MAX, $response->result()['id']);
        self::assertSame($largeJsonInteger, $response->metadata()['next_cursor']);
    }

    public function testResponseMetadataAndResultHelpers(): void
    {
        $response = self::client(new RecordingHttpClient([self::jsonResponse([
            'result' => ['items' => [1, 2]],
            'metadata' => ['page' => 3, 'total' => 42],
        ])]))->request('GET', '/items');

        self::assertSame(['items' => [1, 2]], $response->result());
        self::assertSame(['page' => 3, 'total' => 42], $response->metadata());
    }

    public function testEveryGeneratedOperationMatchesOpenApiReflectionAndTransportContract(): void
    {
        $contract = dirname(__DIR__, 3) . '/tools/generate/contract.py';
        $spec = json_decode((string) shell_exec('python3 ' . escapeshellarg($contract)), true, 512, JSON_THROW_ON_ERROR);
        $rows = file(dirname(__DIR__) . '/docs/endpoints.md', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        $operations = [];
        foreach ($spec['paths'] as $path => $pathItem) {
            foreach ($pathItem as $method => $operation) {
                if (!in_array(strtoupper($method), ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'TRACE'], true)
                    || ($path === '/auth/access_token' && strtoupper($method) === 'POST')) {
                    continue;
                }
                $operations[strtoupper($method) . ' ' . $path] = $operation;
            }
        }

        $http = new RecordingHttpClient();
        $client = self::client($http);
        $mappedOperations = [];
        $resourceMethods = [];
        foreach ((new \ReflectionClass($client))->getMethods(\ReflectionMethod::IS_PUBLIC) as $accessor) {
            if ($accessor->getDeclaringClass()->getName() !== Client::class || $accessor->getNumberOfParameters() !== 0
                || !is_subclass_of($accessor->getReturnType()->getName(), Resource::class)) {
                continue;
            }
            $resource = $accessor->invoke($client);
            $resourceReflection = new \ReflectionClass($resource);
            foreach ($resourceReflection->getMethods(\ReflectionMethod::IS_PUBLIC) as $operationMethod) {
                if ($operationMethod->getDeclaringClass()->getName() !== $resourceReflection->getName()
                    || str_starts_with($operationMethod->getName(), 'iterate')
                    || $operationMethod->getName() === 'uploadFile') {
                    continue;
                }
                $resourceMethods[$accessor->getName() . '()->' . $operationMethod->getName() . '()'] = [$resource, $operationMethod];
            }
        }

        foreach ($rows as $row) {
            if (!preg_match('~^\| `([^`]+)` \| ([A-Z]+) \| `([^`]+)` \| (Exchange|Goods|Status) \|$~', $row, $matches)) {
                continue;
            }
            [, $documentedCall, $httpMethod, $path, $serverName] = $matches;
            self::assertMatchesRegularExpression('~^([A-Za-z][A-Za-z0-9]*\(\)->[A-Za-z][A-Za-z0-9]*)\(~', $documentedCall);
            preg_match('~^([A-Za-z][A-Za-z0-9]*\(\)->[A-Za-z][A-Za-z0-9]*)\(~', $documentedCall, $callMatches);
            $call = $callMatches[1] . '()';
            if ($call === 'images()->uploadFile()') {
                continue; // Additive helper documented separately from the upstream OpenAPI operation.
            }
            $specKey = $httpMethod . ' ' . $path;
            self::assertArrayHasKey($specKey, $operations, 'No OpenAPI operation for ' . $specKey);
            self::assertArrayHasKey($call, $resourceMethods, 'No reflected resource operation for ' . $call);
            [$resource, $reflection] = $resourceMethods[$call];
            $operation = $operations[$specKey];
            $serverUrl = $operation['servers'][0]['url'] ?? $spec['servers'][0]['url'] ?? null;
            self::assertNotNull($serverUrl, 'OpenAPI server missing for ' . $specKey);
            self::assertSame($serverName, match ($serverUrl) {
                'https://online.smartlombard.ru/api/exchange/v1' => 'Exchange',
                'https://goods.api.smartlombard.ru/api/exchange/v1' => 'Goods',
                'https://online.smartlombard.ru' => 'Status',
                default => 'unknown',
            }, 'OpenAPI server mismatch for ' . $specKey);

            $args = [];
            foreach ($reflection->getParameters() as $parameter) {
                $type = $parameter->getType();
                if ($type instanceof \ReflectionUnionType) {
                    $args[] = 'id /?#';
                } elseif ($type instanceof \ReflectionNamedType && $type->getName() === 'array') {
                    $args[] = $parameter->getName() === 'body'
                        ? ['client_test_payload' => 'round trip']
                        : ['client_test_query' => 'a b'];
                } else {
                    self::fail('Unexpected reflected parameter on ' . $call . ': $' . $parameter->getName());
                }
            }

            $reflection->invokeArgs($resource, $args);
            $mappedOperations[] = $specKey;
            $request = $http->requests[array_key_last($http->requests)];
            self::assertSame($httpMethod, $request->getMethod(), 'HTTP method mismatch for ' . $call);
            $expectedPath = preg_replace('/\{[^}]+\}/', rawurlencode('id /?#'), $path);
            self::assertSame(
                rtrim((string) parse_url($serverUrl, PHP_URL_PATH), '/') . $expectedPath,
                $request->getUri()->getPath(),
                'Path mismatch for ' . $call,
            );
            $expectedQuery = ($call === 'storages()->list()' ? 'workplace_id=id%20%2F%3F%23&' : '') . 'client_test_query=a%20b';
            self::assertSame($expectedQuery, $request->getUri()->getQuery(), 'Query mismatch for ' . $call);
            self::assertSame(
                $serverUrl . $expectedPath . '?' . $expectedQuery,
                (string) $request->getUri(),
                'Server or query mismatch for ' . $call,
            );
            self::assertSame(!empty($operation['security']), $request->hasHeader('Authorization'), 'Auth mismatch for ' . $call);

            $hasBody = isset($operation['requestBody']);
            self::assertSame($hasBody, $request->getBody()->getSize() > 0, 'Body presence mismatch for ' . $call);
            if ($hasBody) {
                self::assertSame(['client_test_payload' => 'round trip'], json_decode((string) $request->getBody(), true, 512, JSON_THROW_ON_ERROR));
            }
        }

        $expectedCalls = array_keys($resourceMethods);
        self::assertSameSize($expectedCalls, $mappedOperations, 'The generated API reference must map every reflected operation exactly once.');
        self::assertCount(count($operations), $mappedOperations, 'Every OpenAPI operation must have a generated public operation.');
        self::assertSame([], array_diff(array_keys($operations), $mappedOperations), 'Some OpenAPI operations are absent from generated resources.');
        self::assertSame([], array_diff($expectedCalls, array_column($this->parseCalls($rows), 0)), 'Some generated resource methods are absent from the API reference.');
    }

    public function testStorageWorkplaceArgumentTakesPrecedenceOverQuery(): void
    {
        $http = new RecordingHttpClient([self::jsonResponse()]);
        self::client($http)->storages()->list(23, ['workplace_id' => 99, 'active' => 1]);

        self::assertSame('/api/exchange/v1/storage_places', $http->requests[0]->getUri()->getPath());
        self::assertSame('workplace_id=23&active=1', $http->requests[0]->getUri()->getQuery());
    }

    private static function client(RecordingHttpClient $http, array $baseUrls = [], ?string $token = self::TOKEN): Client
    {
        $factory = new HttpFactory();

        return new Client($http, $factory, $factory, $token, $baseUrls);
    }

    /** @param list<string> $rows @return list<array{string}> */
    private function parseCalls(array $rows): array
    {
        $calls = [];
        foreach ($rows as $row) {
            if (preg_match('~^\| `([^`]+)` \| [A-Z]+ \| `[^`]+` \| (Exchange|Goods|Status) \|$~', $row, $matches)) {
                if (preg_match('~^([A-Za-z][A-Za-z0-9]*\(\)->[A-Za-z][A-Za-z0-9]*)\(~', $matches[1], $callMatches)) {
                    $calls[] = [$callMatches[1] . '()'];
                }
            }
        }

        return $calls;
    }

    private static function jsonResponse(array $payload = ['status' => true, 'http_code' => 200], int $status = 200): Response
    {
        return new Response($status, ['Content-Type' => 'application/json'], json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE));
    }
}

/** PSR-18 test double that records each request and returns queued responses or exceptions. */
final class RecordingHttpClient implements ClientInterface
{
    /** @var list<RequestInterface> */
    public array $requests = [];

    /** @param list<ResponseInterface|\Throwable> $queue */
    public function __construct(public array $queue = [])
    {
    }

    public function sendRequest(RequestInterface $request): ResponseInterface
    {
        $this->requests[] = $request;
        $next = array_shift($this->queue) ?? new Response(200, [], '{"status":true,"http_code":200}');
        if ($next instanceof \Throwable) {
            throw $next;
        }

        return $next;
    }
}
