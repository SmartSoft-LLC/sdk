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
use SmartLombard\Sdk\Client;
use SmartLombard\Sdk\Exception\ApiException;
use SmartLombard\Sdk\Exception\UnexpectedResponseException;

final class ContractTest extends TestCase
{
    private const BASE_URL = 'https://online.smartlombard.ru/api/exchange/v1';
    private const TOKEN = 'fixture-access-token';

    /** @return iterable<string, array{array<string, mixed>}> */
    public static function contractFixtures(): iterable
    {
        $json = file_get_contents(dirname(__DIR__, 3) . '/tests/fixtures/contract.json');
        self::assertIsString($json);
        $fixtures = json_decode($json, true, 512, JSON_THROW_ON_ERROR);
        self::assertIsArray($fixtures);

        foreach ($fixtures as $fixture) {
            yield $fixture['name'] => [$fixture];
        }
    }

    /** Every language-neutral fixture exercises the public client and its PSR-18 wire request. */
    #[DataProvider('contractFixtures')]
    public function testContractFixture(array $fixture): void
    {
        $requestSpec = $fixture['request'];
        $responseSpec = $fixture['response'];
        $expected = $fixture['expected'];
        $response = new Response($responseSpec['status'], $responseSpec['headers'], $responseSpec['body']);
        $http = new ContractFixtureHttpClient($response);
        $factory = new HttpFactory();
        $client = new Client($http, $factory, $factory, self::TOKEN);

        try {
            if (($requestSpec['operation'] ?? null) === 'authenticate') {
                $outcome = $client->authenticate($requestSpec['body']['account_id'], $requestSpec['body']['secret_key']);
            } else {
                $outcome = $client->request(
                    $requestSpec['method'],
                    $requestSpec['path'],
                    $requestSpec['query'] ?? [],
                    $requestSpec['body'] ?? null,
                );
            }
            self::assertSame('success', $expected['outcome']);
        } catch (ApiException $exception) {
            self::assertSame('api_error', $expected['outcome']);
            self::assertSame($expected['exception_code'], $exception->getCode());
            self::assertSame($expected['response_data'], $exception->response->data);
            self::assertSame($expected['response_status'], $exception->response->httpResponse->getStatusCode());
            self::assertSame($response, $exception->response->httpResponse);
            $this->assertExpectedResponseHeader($expected, $exception->response->httpResponse);
            $outcome = null;
        } catch (UnexpectedResponseException $exception) {
            self::assertSame('unexpected_response', $expected['outcome']);
            self::assertSame($expected['exception_code'], $exception->getCode());
            self::assertSame($expected['response_status'], $exception->response->getStatusCode());
            self::assertSame($response, $exception->response);
            self::assertSame($expected['has_previous_exception'], $exception->getPrevious() !== null);
            $this->assertExpectedResponseHeader($expected, $exception->response);
            $outcome = null;
        }

        self::assertCount(1, $http->requests);
        $wireRequest = $http->requests[0];
        self::assertSame($expected['request']['method'], $wireRequest->getMethod());
        self::assertSame($expected['request']['uri'], (string) $wireRequest->getUri());
        self::assertSame($expected['request']['authorization'], $wireRequest->getHeaderLine('Authorization'));
        if (isset($expected['request']['json_body'])) {
            self::assertSame($expected['request']['json_body'], json_decode((string) $wireRequest->getBody(), true, 512, JSON_THROW_ON_ERROR));
            self::assertSame('application/json', $wireRequest->getHeaderLine('Content-Type'));
        }
        if (isset($expected['request']['content_type_prefix'])) {
            self::assertStringStartsWith($expected['request']['content_type_prefix'], $wireRequest->getHeaderLine('Content-Type'));
            $this->assertMultipartFields($wireRequest, $expected['request']['multipart_fields']);
        }

        if ($expected['outcome'] === 'success') {
            if (($requestSpec['operation'] ?? null) === 'authenticate') {
                self::assertSame($expected['token'], $outcome->token);
                self::assertSame($expected['expiration_time'], $outcome->expirationTime);
            } else {
                self::assertSame($expected['response_status'], $outcome->httpResponse->getStatusCode());
                if (isset($expected['result_decimal_id'])) {
                    self::assertSame($expected['result_decimal_id'], (string) $outcome->result()['id']);
                } else {
                    self::assertSame($expected['result'], $outcome->result());
                }
                self::assertSame($expected['metadata'], $outcome->metadata());
                if (isset($expected['response_data'])) {
                    self::assertSame($expected['response_data'], $outcome->data);
                }
                $this->assertExpectedResponseHeader($expected, $outcome->httpResponse);
            }
        }
    }

    /** @param array<string, mixed> $expected */
    private function assertExpectedResponseHeader(array $expected, ResponseInterface $response): void
    {
        if (isset($expected['response_header'])) {
            self::assertSame(
                $expected['response_header']['value'],
                $response->getHeaderLine($expected['response_header']['name']),
            );
        }
    }

    /** @param array<string, string> $expectedFields */
    private function assertMultipartFields(RequestInterface $request, array $expectedFields): void
    {
        $contentType = $request->getHeaderLine('Content-Type');
        self::assertMatchesRegularExpression('/; boundary=([^;]+)$/', $contentType);
        preg_match('/; boundary=([^;]+)$/', $contentType, $matches);
        $body = (string) $request->getBody();
        foreach ($expectedFields as $name => $value) {
            self::assertStringContainsString('name="' . $name . '"' . "\r\n\r\n" . $value . "\r\n", $body);
        }
        self::assertStringContainsString('--' . $matches[1] . '--', $body);
    }
}

/** PSR-18 fake that captures the request and returns the fixture response. */
final class ContractFixtureHttpClient implements ClientInterface
{
    /** @var list<RequestInterface> */
    public array $requests = [];

    public function __construct(private readonly ResponseInterface $response)
    {
    }

    public function sendRequest(RequestInterface $request): ResponseInterface
    {
        $this->requests[] = $request;

        return $this->response;
    }
}
