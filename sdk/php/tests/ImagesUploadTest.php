<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Tests;

use GuzzleHttp\Psr7\HttpFactory;
use GuzzleHttp\Psr7\Response;
use PHPUnit\Framework\TestCase;
use Psr\Http\Client\ClientInterface;
use Psr\Http\Message\RequestInterface;
use Psr\Http\Message\ResponseInterface;
use SmartLombard\Sdk\Client;

final class ImagesUploadTest extends TestCase
{
    public function testUploadFileSendsMultipartFileAndFields(): void
    {
        $path = tempnam(sys_get_temp_dir(), 'smartlombard-upload-');
        self::assertNotFalse($path);
        $pngBytes = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jvXcAAAAASUVORK5CYII=', true);
        self::assertNotFalse($pngBytes);
        file_put_contents($path, $pngBytes);

        try {
            $http = new UploadRecordingHttpClient([new Response(201, ['Content-Type' => 'application/json'], '{"status":true,"http_code":201,"result":{"message":"uploaded"},"metadata":{"id":7,"url":"/image"}}')]);
            $factory = new HttpFactory();
            $client = new Client($http, $factory, $factory, 'test-access-token');
            $response = $client->images()->uploadFile($path, ['object_id' => 42, 'type' => 'pawn_good']);
            self::assertSame(['message' => 'uploaded'], $response->result());
            self::assertSame(7, $response->metadata()['id']);

            $request = $http->requests[0];
            self::assertSame('POST', $request->getMethod());
            self::assertSame('https://online.smartlombard.ru/api/exchange/v1/image/upload?object_id=42&type=pawn_good', (string) $request->getUri());
            self::assertStringStartsWith('multipart/form-data; boundary=smartlombard-', $request->getHeaderLine('Content-Type'));
            self::assertStringContainsString("name=\"file\"; filename=\"" . basename($path) . "\"", (string) $request->getBody());
            self::assertStringContainsString('Content-Type: image/png', (string) $request->getBody());
            self::assertStringContainsString($pngBytes, (string) $request->getBody());
        } finally {
            unlink($path);
        }
    }

    public function testUploadRejectsInvalidMetadataBeforeSending(): void
    {
        $path = tempnam(sys_get_temp_dir(), 'smartlombard-upload-');
        self::assertNotFalse($path);
        $http = new UploadRecordingHttpClient();
        $factory = new HttpFactory();
        $client = new Client($http, $factory, $factory, 'test-access-token');
        try {
            $cases = [
                [[], 'type'],
                [['type' => 'unknown', 'object_id' => 1], 'type'],
                [['type' => 'pawn_good'], 'object_id'],
                [['type' => 'pawn_good', 'object_id' => 0], 'object_id'],
                [['type' => 'pawn_good', 'object_id' => -1], 'object_id'],
                [['type' => 'pawn_good', 'object_id' => true], 'object_id'],
                [['type' => 'pawn_good', 'object_id' => 1.5], 'object_id'],
                [['type' => 'pawn_good', 'object_id' => '000'], 'object_id'],
                [['type' => 'pawn_good', 'object_id' => '1e3'], 'object_id'],
                [['type' => 'client_file', 'object_id' => 1], 'workplace_id'],
                [['type' => 'client_avatar', 'object_id' => 1, 'workplace_id' => '0'], 'workplace_id'],
                [['type' => 'pawn_good', 'object_id' => 1, 'workplace_id' => null], 'workplace_id'],
            ];
            foreach ($cases as [$fields, $field]) {
                try {
                    $client->images()->uploadFile($path, $fields);
                    self::fail('Expected invalid upload metadata to be rejected.');
                } catch (\InvalidArgumentException $exception) {
                    self::assertStringContainsString($field, $exception->getMessage());
                }
            }
            self::assertCount(0, $http->requests);
        } finally {
            unlink($path);
        }
    }

    public function testUploadAcceptsDecimalIdentifiersWithoutLosingPrecision(): void
    {
        $path = tempnam(sys_get_temp_dir(), 'smartlombard-upload-');
        self::assertNotFalse($path);
        $http = new UploadRecordingHttpClient();
        $factory = new HttpFactory();
        $client = new Client($http, $factory, $factory, 'test-access-token');
        try {
            $client->images()->uploadFile($path, [
                'type' => 'client_file', 'object_id' => '9007199254740993', 'workplace_id' => '0002',
            ]);
            $client->images()->uploadFile($path, [
                'type' => 'client_avatar', 'object_id' => 42, 'workplace_id' => 3,
            ]);
            self::assertSame('type=client_file&object_id=9007199254740993&workplace_id=0002', $http->requests[0]->getUri()->getQuery());
            self::assertSame('type=client_avatar&object_id=42&workplace_id=3', $http->requests[1]->getUri()->getQuery());
        } finally {
            unlink($path);
        }
    }

    public function testUploadFileRejectsMissingFileAndCallerSuppliedFileField(): void
    {
        $factory = new HttpFactory();
        $client = new Client(new UploadRecordingHttpClient(), $factory, $factory, 'test-access-token');

        $this->expectException(\InvalidArgumentException::class);
        $client->images()->uploadFile('/file/does/not/exist');
    }

    public function testUploadFileOwnsFileFormField(): void
    {
        $path = tempnam(sys_get_temp_dir(), 'smartlombard-upload-');
        self::assertNotFalse($path);
        $factory = new HttpFactory();
        $client = new Client(new UploadRecordingHttpClient(), $factory, $factory, 'test-access-token');
        try {
            $this->expectException(\InvalidArgumentException::class);
            $client->images()->uploadFile($path, ['file' => 'elsewhere']);
        } finally {
            unlink($path);
        }
    }
}

/** Isolated PSR-18 fake for these focused tests. */
final class UploadRecordingHttpClient implements ClientInterface
{
    /** @var list<RequestInterface> */
    public array $requests = [];

    /** @param list<ResponseInterface> $responses */
    public function __construct(private array $responses = [])
    {
    }

    public function sendRequest(RequestInterface $request): ResponseInterface
    {
        $this->requests[] = $request;
        return array_shift($this->responses) ?? new Response(200, [], '{"status":true,"http_code":200}');
    }
}
