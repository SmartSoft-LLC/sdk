<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Tests;

use GuzzleHttp\Psr7\HttpFactory;
use GuzzleHttp\Psr7\Response;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Psr\Http\Client\ClientInterface;
use Psr\Http\Message\RequestInterface;
use Psr\Http\Message\ResponseInterface;
use SmartLombard\Sdk\AccessToken;
use SmartLombard\Sdk\ApiServer;
use SmartLombard\Sdk\Client;

final class ValidationTest extends TestCase
{
    public static function validTokens(): iterable
    {
        yield 'simple token' => ['abc123'];
        yield 'visible punctuation' => ['a.b-c_d~+/='];
        yield 'non-ASCII printable token' => ['токен'];
    }

    #[DataProvider('validTokens')]
    public function testAccessTokenAcceptsNonEmptyTokensWithoutControlCharacters(string $value): void
    {
        self::assertSame($value, (new AccessToken($value))->token);
    }

    public static function invalidTokens(): iterable
    {
        yield 'empty' => [''];
        yield 'space' => ['token value'];
        yield 'tab' => ["token\tvalue"];
        yield 'newline' => ["token\nvalue"];
        yield 'carriage return' => ["token\rvalue"];
        yield 'NUL' => ["token\0value"];
        yield 'DEL' => ["token\x7fvalue"];
    }

    #[DataProvider('invalidTokens')]
    public function testAccessTokenRejectsEmptyWhitespaceAndControlCharacters(string $value): void
    {
        $this->expectException(\InvalidArgumentException::class);
        new AccessToken($value);
    }

    public function testAccessTokenDebugOutputRedactsSecret(): void
    {
        $token = new AccessToken('secret-token', '2030-01-02T03:04:05Z');

        self::assertSame(['token' => '[redacted]', 'expirationTime' => '2030-01-02T03:04:05Z'], $token->__debugInfo());
        ob_start();
        var_dump($token);
        $debug = (string) ob_get_clean();
        self::assertStringContainsString('[redacted]', $debug);
        self::assertStringNotContainsString('secret-token', $debug);
    }

    public function testClientAcceptsKnownHttpsBaseUrlOverrides(): void
    {
        $http = new ValidationRecordingHttpClient();
        $client = self::client($http, [
            ApiServer::Exchange->name => 'https://api.example.test/root/',
            ApiServer::Goods->name => 'https://goods.example.test',
            ApiServer::Status->name => 'https://status.example.test:8443/api',
        ]);

        $client->request('GET', '/items');
        $client->request('GET', '/items', server: ApiServer::Goods);
        $client->integration()->status();

        self::assertSame('https://api.example.test/root/items', (string) $http->requests[0]->getUri());
        self::assertSame('https://goods.example.test/items', (string) $http->requests[1]->getUri());
        self::assertSame('https://status.example.test:8443/api/status', (string) $http->requests[2]->getUri());
    }

    public function testCustomExchangeRequiresAnExplicitGoodsServerBeforeSendingToken(): void
    {
        $http = new ValidationRecordingHttpClient();
        $client = self::client($http, [ApiServer::Exchange->name => 'https://staging.example.test/api']);
        try {
            $client->goods()->list();
            self::fail('Expected an explicit Goods URL requirement.');
        } catch (\LogicException $exception) {
            self::assertStringContainsString('Goods URL', $exception->getMessage());
            self::assertSame([], $http->requests);
        }

        $client = self::client($http, [ApiServer::Exchange->name => ApiServer::Exchange->value . '/']);
        $client->goods()->list();
        self::assertSame('goods.api.smartlombard.ru', $http->requests[0]->getUri()->getHost());
    }

    public static function invalidBaseUrls(): iterable
    {
        yield 'empty' => [''];
        yield 'relative' => ['/api'];
        yield 'HTTP scheme' => ['http://api.example.test'];
        yield 'missing scheme' => ['//api.example.test'];
        yield 'missing host' => ['https:///api'];
        yield 'username credentials' => ['https://user@api.example.test'];
        yield 'password credentials' => ['https://user:pass@api.example.test'];
        yield 'query' => ['https://api.example.test?tenant=1'];
        yield 'fragment' => ['https://api.example.test#section'];
        yield 'parse_url failure' => ['https://api.example.test:abc'];
    }

    #[DataProvider('invalidBaseUrls')]
    public function testClientRejectsBaseUrlViolatingEveryUrlConstraint(string $url): void
    {
        $http = new ValidationRecordingHttpClient();

        try {
            self::client($http, [ApiServer::Exchange->name => $url]);
            self::fail('Expected an invalid base URL to be rejected.');
        } catch (\InvalidArgumentException) {
            self::assertSame([], $http->requests, 'Invalid constructor input must never send an HTTP request.');
        }
    }

    public function testClientRejectsUnknownBaseUrlKey(): void
    {
        $http = new ValidationRecordingHttpClient();

        try {
            self::client($http, ['Unknown' => 'https://api.example.test']);
            self::fail('Expected an unknown API server key to be rejected.');
        } catch (\InvalidArgumentException) {
            self::assertSame([], $http->requests, 'Invalid constructor input must never send an HTTP request.');
        }
    }

    public function testMissingTokenBlocksPrivateRequestBeforeTransport(): void
    {
        $http = new ValidationRecordingHttpClient();
        $client = self::client($http, token: null);

        try {
            $client->pawnTickets()->list();
            self::fail('Expected a private request without a token to be rejected.');
        } catch (\LogicException) {
            self::assertSame([], $http->requests);
        }
    }

    public function testTokenObjectStringAndNullUpdatesAuthorizationLifecycle(): void
    {
        $http = new ValidationRecordingHttpClient();
        $client = self::client($http, token: new AccessToken('first-token', '2030-01-01'));

        $client->request('GET', '/first');
        $client->setAccessToken('second-token');
        $client->request('GET', '/second');
        $client->setAccessToken(null);

        try {
            $client->request('GET', '/blocked');
            self::fail('Removing the token must block private requests.');
        } catch (\LogicException) {
            self::assertCount(2, $http->requests);
        }

        $client->integration()->status();
        self::assertSame('Bearer first-token', $http->requests[0]->getHeaderLine('Authorization'));
        self::assertSame('Bearer second-token', $http->requests[1]->getHeaderLine('Authorization'));
        self::assertSame('', $http->requests[2]->getHeaderLine('Authorization'));
    }

    public function testSetAccessTokenRejectsInvalidStringWithoutSendingRequest(): void
    {
        $http = new ValidationRecordingHttpClient();
        $client = self::client($http);

        try {
            $client->setAccessToken("bad\ntoken");
            self::fail('Expected invalid token to be rejected.');
        } catch (\InvalidArgumentException) {
            self::assertSame([], $http->requests);
        }
    }

    private static function client(
        ValidationRecordingHttpClient $http,
        array $baseUrls = [],
        AccessToken|string|null $token = 'validation-token',
    ): Client {
        $factory = new HttpFactory();

        return new Client($http, $factory, $factory, $token, $baseUrls);
    }
}

/** Isolated PSR-18 fake used only by ValidationTest. */
final class ValidationRecordingHttpClient implements ClientInterface
{
    /** @var list<RequestInterface> */
    public array $requests = [];

    public function sendRequest(RequestInterface $request): ResponseInterface
    {
        $this->requests[] = $request;

        return new Response(200, ['Content-Type' => 'application/json'], '{"status":true,"http_code":200}');
    }
}
