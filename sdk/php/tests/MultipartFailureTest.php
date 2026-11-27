<?php

declare(strict_types=1);

namespace SmartLombard\Sdk {
    /** Test the filesystem errors from multipart stream creation and file opening. */
    function fopen(string $filename, string $mode)
    {
        if (($GLOBALS['sdk_test_fopen_failure'] ?? null) === $filename) {
            return false;
        }
        return \fopen($filename, $mode);
    }

    function stream_copy_to_stream($from, $to): int|false
    {
        if ($GLOBALS['sdk_test_copy_failure'] ?? false) {
            return false;
        }
        return \stream_copy_to_stream($from, $to);
    }

    function fwrite($stream, string $data): int|false
    {
        $limit = $GLOBALS['sdk_test_write_limit'] ?? null;
        if ($limit === false || $limit === 0) {
            return $limit;
        }
        return \fwrite($stream, $limit === null ? $data : substr($data, 0, $limit));
    }
}

namespace SmartLombard\Sdk\Tests {
    use GuzzleHttp\Psr7\HttpFactory;
    use GuzzleHttp\Psr7\Response;
    use PHPUnit\Framework\TestCase;
    use Psr\Http\Client\ClientInterface;
    use Psr\Http\Message\RequestInterface;
    use Psr\Http\Message\ResponseInterface;
    use SmartLombard\Sdk\ApiServer;
    use SmartLombard\Sdk\Client;
    use SmartLombard\Sdk\MultipartFile;

    final class MultipartFailureTest extends TestCase
    {
        protected function tearDown(): void
        {
            unset($GLOBALS['sdk_test_fopen_failure']);
            unset($GLOBALS['sdk_test_copy_failure']);
            unset($GLOBALS['sdk_test_write_limit']);
        }

        public function testMultipartFileValidatesFileNameAndContentType(): void
        {
            foreach ([
                ['/missing/sdk-test-file', 'file.png', 'image/png'],
                [__FILE__, "bad\nfile.png", 'image/png'],
                [__FILE__, 'file.png', 'invalid'],
            ] as $arguments) {
                try {
                    new MultipartFile(...$arguments);
                    self::fail('Expected invalid multipart file to be rejected.');
                } catch (\InvalidArgumentException $exception) {
                    self::assertNotSame('', $exception->getMessage());
                }
            }
        }

        public function testMultipartValidationAndFilesystemFailures(): void
        {
            $factory = new HttpFactory();
            $http = new class implements ClientInterface {
                public function sendRequest(RequestInterface $request): ResponseInterface
                {
                    throw new \LogicException('Invalid multipart requests must not reach the HTTP client.');
                }
            };
            $client = new Client($http, $factory, $factory, 'token');
            $call = new \ReflectionMethod(Client::class, 'call');
            $file = new MultipartFile(__FILE__, 'test.php', 'text/plain');
            $cases = [
                [['bad name' => 'value'], null, \InvalidArgumentException::class, 'Invalid multipart field name.'],
                [['field' => []], null, \InvalidArgumentException::class, 'Multipart fields must be scalar values.'],
                [['field' => 'value'], 'php://temp/maxmemory:2097152', \RuntimeException::class, 'Unable to create multipart request stream.'],
                [['file' => $file], __FILE__, \RuntimeException::class, 'Unable to open upload file.'],
            ];
            foreach ($cases as [$body, $failingPath, $exceptionClass, $message]) {
                $GLOBALS['sdk_test_fopen_failure'] = $failingPath;
                try {
                    $call->invoke($client, 'POST', '/upload', [], $body, ApiServer::Exchange, true, true);
                    self::fail('Expected multipart failure.');
                } catch (\Throwable $exception) {
                    self::assertInstanceOf($exceptionClass, $exception);
                    self::assertSame($message, $exception->getMessage());
                }
            }
        }

        public function testFileReadFailureDoesNotSendPartialMultipart(): void
        {
            $factory = new HttpFactory();
            $http = new class implements ClientInterface {
                public function sendRequest(RequestInterface $request): ResponseInterface
                {
                    throw new \LogicException('A failed file read must not reach the HTTP client.');
                }
            };
            $client = new Client($http, $factory, $factory, 'token');
            $call = new \ReflectionMethod(Client::class, 'call');
            $file = new MultipartFile(__FILE__, 'test.php', 'text/plain');
            $GLOBALS['sdk_test_copy_failure'] = true;

            $this->expectException(\RuntimeException::class);
            $this->expectExceptionMessage('Unable to read upload file.');
            $call->invoke($client, 'POST', '/upload', [], ['file' => $file], ApiServer::Exchange, true, true);
        }

        public function testMultipartWriteFailureDoesNotSendRequest(): void
        {
            $factory = new HttpFactory();
            $http = new class implements ClientInterface {
                public function sendRequest(RequestInterface $request): ResponseInterface
                {
                    throw new \LogicException('A failed write must not reach the HTTP client.');
                }
            };
            $call = new \ReflectionMethod(Client::class, 'call');
            $client = new Client($http, $factory, $factory, 'token');

            foreach ([false, 0] as $failure) {
                $GLOBALS['sdk_test_write_limit'] = $failure;
                try {
                    $call->invoke($client, 'POST', '/upload', [], ['field' => 'value'], ApiServer::Exchange, true, true);
                    self::fail('Expected multipart write to fail.');
                } catch (\RuntimeException $exception) {
                    self::assertSame('Unable to write multipart request.', $exception->getMessage());
                }
            }
        }

        public function testMultipartRetriesPartialWrites(): void
        {
            $factory = new HttpFactory();
            $http = new class implements ClientInterface {
                public string $body = '';

                public function sendRequest(RequestInterface $request): ResponseInterface
                {
                    $this->body = (string) $request->getBody();
                    return new Response(200, [], '{"status":true}');
                }
            };
            $client = new Client($http, $factory, $factory, 'token');
            $call = new \ReflectionMethod(Client::class, 'call');
            $GLOBALS['sdk_test_write_limit'] = 3;

            $call->invoke($client, 'POST', '/upload', [], ['field' => 'value'], ApiServer::Exchange, true, true);
            self::assertStringContainsString("name=\"field\"\r\n\r\nvalue\r\n", $http->body);
        }
    }
}
