<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Tests;

use GuzzleHttp\Psr7\HttpFactory;
use GuzzleHttp\Psr7\Response;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Psr\Http\Client\ClientInterface;
use Psr\Http\Message\RequestInterface;
use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\Client;
use SmartLombard\Sdk\Exception\ApiException;
use SmartLombard\Sdk\Exception\UnexpectedResponseException;

final class ResponseTest extends TestCase
{
    /** @return iterable<string, array{string}> */
    public static function nonObjectResponses(): iterable
    {
        foreach (['[]', '[1,2]', 'null', 'true', '123', '"text"', '', '{broken', "{\"value\":\"\xff\"}"] as $json) {
            yield bin2hex($json) => [$json];
        }
    }

    /** Invalid protocol data keeps the original response and parsing cause. */
    #[DataProvider('nonObjectResponses')]
    public function testInvalidEnvelopePreservesResponseAndCause(string $json): void
    {
        $response = new Response(200, ['X-Trace' => 'trace'], $json);
        try {
            $this->clientReturning($response)->request('GET', '/items');
            self::fail('Expected an unexpected response exception.');
        } catch (UnexpectedResponseException $exception) {
            self::assertSame($response, $exception->response);
            self::assertSame(200, $exception->getCode());
            self::assertInstanceOf(\Throwable::class, $exception->getPrevious());
        }
    }

    /** @return iterable<string, array{mixed}> */
    public static function invalidAuthResponses(): iterable
    {
        yield 'missing result' => [[]];
        yield 'missing access token' => [['result' => []]];
        yield 'scalar access token' => [['result' => ['access_token' => 'token']]];
        yield 'missing token field' => [['result' => ['access_token' => []]]];
        yield 'integer token' => [['result' => ['access_token' => ['token' => 123]]]];
        yield 'empty token' => [['result' => ['access_token' => ['token' => '']]]];
        yield 'unsupported scheme' => [['result' => ['access_token' => ['token' => 'token', 'token_type' => 'Basic']]]];
    }

    /** A malformed issuance response must not replace an existing usable token. */
    #[DataProvider('invalidAuthResponses')]
    public function testMalformedAuthDoesNotReplaceToken(array $payload): void
    {
        $response = new Response(200, [], json_encode($payload, JSON_THROW_ON_ERROR | JSON_FORCE_OBJECT));
        $requests = [];
        $http = $this->createMock(ClientInterface::class);
        $http->expects(self::exactly(2))->method('sendRequest')->willReturnCallback(
            static function (RequestInterface $request) use (&$requests, $response) {
                $requests[] = $request;
                return count($requests) === 1 ? $response : new Response(200, [], '{}');
            },
        );
        $factory = new HttpFactory();
        $client = new Client($http, $factory, $factory, 'original-token');
        try {
            $client->authenticate(1, 'secret');
            self::fail('Expected malformed auth to fail.');
        } catch (UnexpectedResponseException $exception) {
            self::assertSame($response, $exception->response);
            self::assertNull($exception->getPrevious());
        }
        $client->pawnTickets()->list();
        self::assertSame('Bearer original-token', $requests[1]->getHeaderLine('Authorization'));
    }

    public function testInvalidIssuedTokenPreservesResponseAndPreviousToken(): void
    {
        $response = new Response(200, [], '{"result":{"access_token":{"token":"invalid token"}}}');
        $requests = [];
        $http = $this->createMock(ClientInterface::class);
        $http->method('sendRequest')->willReturnCallback(
            static function (RequestInterface $request) use (&$requests, $response) {
                $requests[] = $request;
                return count($requests) === 1 ? $response : new Response(200, [], '{}');
            },
        );
        $factory = new HttpFactory();
        $client = new Client($http, $factory, $factory, 'original-token');
        try {
            $client->authenticate(1, 'secret');
            self::fail('Expected an unexpected response.');
        } catch (UnexpectedResponseException $exception) {
            self::assertSame($response, $exception->response);
            self::assertInstanceOf(\InvalidArgumentException::class, $exception->getPrevious());
        }
        $client->pawnTickets()->list();
        self::assertSame('Bearer original-token', $requests[1]->getHeaderLine('Authorization'));
    }

    /** @return iterable<string, array{array, ?string}> */
    public static function validAuthResponses(): iterable
    {
        yield 'no optional fields' => [['token' => 'new-token'], null];
        yield 'case insensitive bearer and wrong expiration type' => [['token' => 'new-token', 'token_type' => 'bEaReR', 'expiration_time' => 1], null];
        yield 'expiration present' => [['token' => 'new-token', 'expiration_time' => '22.10.2026 18:00:00'], '22.10.2026 18:00:00'];
    }

    /** Optional token attributes do not prevent successful issuance. */
    #[DataProvider('validAuthResponses')]
    public function testAuthOptionalFields(array $tokenData, ?string $expiration): void
    {
        $response = new Response(200, [], json_encode(['result' => ['access_token' => $tokenData]], JSON_THROW_ON_ERROR));
        $token = $this->clientReturning($response)->authenticate(1, 'secret');
        self::assertSame('new-token', $token->token);
        self::assertSame($expiration, $token->expirationTime);
    }

    /** @return iterable<string, array{int, string}> */
    public static function invalidCredentials(): iterable
    {
        yield 'zero account' => [0, 'secret'];
        yield 'negative account' => [-1, 'secret'];
        yield 'empty secret' => [1, ''];
    }

    /** Invalid local credentials fail without an HTTP request. */
    #[DataProvider('invalidCredentials')]
    public function testInvalidCredentialsDoNotSendRequests(int $account, string $secret): void
    {
        $http = $this->createMock(ClientInterface::class);
        $http->expects(self::never())->method('sendRequest');
        $factory = new HttpFactory();
        $client = new Client($http, $factory, $factory);
        $this->expectException(\InvalidArgumentException::class);
        $client->authenticate($account, $secret);
    }

    /** JSON encoding errors must not send partial write requests. */
    public function testInvalidUtf8BodyFailsBeforeSending(): void
    {
        $http = $this->createMock(ClientInterface::class);
        $http->expects(self::never())->method('sendRequest');
        $factory = new HttpFactory();
        $client = new Client($http, $factory, $factory, 'token');
        $this->expectException(\JsonException::class);
        $client->naturalPersons()->create(['name' => "\xff"]);
    }

    /** Empty bodies are encoded as JSON objects and decimal zero keeps its representation. */
    public function testJsonObjectAndFractionEncoding(): void
    {
        $http = $this->createMock(ClientInterface::class);
        $bodies = [];
        $http->expects(self::exactly(2))->method('sendRequest')->willReturnCallback(
            static function (RequestInterface $request) use (&$bodies) {
                $bodies[] = (string) $request->getBody();
                return new Response(200, [], '{}');
            },
        );
        $factory = new HttpFactory();
        $client = new Client($http, $factory, $factory, 'token');
        $client->naturalPersons()->create([]);
        $client->naturalPersons()->create(['amount' => 0.0]);
        self::assertSame(['{}', '{"amount":0.0}'], $bodies);
    }

    /** @return iterable<string, array{array, mixed, array}> */
    public static function envelopes(): iterable
    {
        yield 'empty' => [[], null, []];
        yield 'scalar result and malformed metadata' => [['result' => 'ok', 'metadata' => 'bad'], 'ok', []];
        yield 'null metadata' => [['result' => false, 'metadata' => null], false, []];
        yield 'valid data' => [['result' => ['id' => 1], 'metadata' => ['page' => 2]], ['id' => 1], ['page' => 2]];
    }

    /** Helpers preserve API values without inventing missing fields. */
    #[DataProvider('envelopes')]
    public function testResponseHelpers(array $data, mixed $result, array $metadata): void
    {
        $httpResponse = new Response(200, ['Pagination-NextPage' => '2']);
        $response = new ApiResponse($data, $httpResponse);
        self::assertSame($result, $response->result());
        self::assertSame($metadata, $response->metadata());
        self::assertSame($data, $response->data);
        self::assertSame('2', $response->httpResponse->getHeaderLine('Pagination-NextPage'));
    }

    /** Missing API codes use HTTP status while explicit API errors retain their codes. */
    public function testApiExceptionWithoutBodyCode(): void
    {
        $response = new Response(503, [], '{"error":{"message":"unavailable"}}');
        try {
            $this->clientReturning($response)->request('GET', '/items');
            self::fail('Expected API error.');
        } catch (ApiException $exception) {
            self::assertSame(503, $exception->getCode());
            self::assertSame('unavailable', $exception->response->data['error']['message']);
        }
    }

    /** A malformed optional API code does not turn a successful transport response into an error. */
    public function testNonNumericCodeInSuccessfulResponse(): void
    {
        $response = new Response(200, [], '{"status":true,"http_code":"oops","result":{"ok":true}}');
        $actual = $this->clientReturning($response)->request('GET', '/items');
        self::assertSame(['ok' => true], $actual->result());
    }

    /** Exception codes fall back to HTTP when the API omitted or cleared its own code. */
    public function testExceptionCodeFallbackForMissingOrNullCode(): void
    {
        foreach ([[], ['http_code' => null]] as $data) {
            $response = new ApiResponse($data, new Response(503));
            $exception = new ApiException($response);
            self::assertSame(503, $exception->getCode());
            self::assertSame($response, $exception->response);
        }
    }

    /** Build a client whose transport returns exactly the supplied HTTP response. */
    private function clientReturning(Response $response): Client
    {
        $http = $this->createMock(ClientInterface::class);
        $http->method('sendRequest')->willReturn($response);
        $factory = new HttpFactory();
        return new Client($http, $factory, $factory, 'token');
    }
}
