<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class ExampleValidationTest extends TestCase
{
    /** @return iterable<string, array{int, string, int}> */
    public static function responses(): iterable
    {
        yield 'validation error' => [412, '{"error":"invalid date"}', 0];
        yield 'null error' => [412, '{"error":null}', 1];
        yield 'missing error' => [412, '{"status":false}', 1];
        yield 'unauthorized with API code 412' => [401, '{"http_code":412,"error":"invalid token"}', 1];
    }

    #[DataProvider('responses')]
    public function testCheckErrorRequiresHttp412AndValidationDetails(int $status, string $body, int $expectedExit): void
    {
        [$exit, $output] = $this->runExample('check-error', $status, $body);
        self::assertSame($expectedExit, $exit, $output);
    }

    public static function searchResponses(): iterable
    {
        yield 'HTTP 204' => [204, '', 0, ''];
        yield 'empty API response' => [200, '{"status":false,"http_code":204}', 0, ''];
        yield 'empty page error' => [412, '{"status":false,"http_code":412,"error":[{"field":"page","message":"Значение поля превышает максимальное количество страниц: 0"}]}', 0, ''];
        yield 'record' => [200, '{"result":{"clients_natural_persons":[{"id":1,"last_name":"Doe","name":"Jane"}]}}', 0, "1: Doe Jane\n"];
        yield 'unauthorized' => [401, '{"status":false,"http_code":401}', 1, "null\n"];
    }

    #[DataProvider('searchResponses')]
    public function testSearchHandlesEmptyResponses(int $status, string $body, int $expectedExit, string $expectedOutput): void
    {
        [$exit, $output] = $this->runExample('search', $status, $body);
        self::assertSame($expectedExit, $exit, $output);
        self::assertSame($expectedOutput, $output);
    }

    /** @return array{int, string} */
    private function runExample(string $command, int $status, string $body): array
    {
        $bootstrap = tempnam(sys_get_temp_dir(), 'sdk-example-transport-');
        self::assertIsString($bootstrap);

        try {
            $autoload = var_export(dirname(__DIR__) . '/vendor/autoload.php', true);
            $fixture = <<<PHP
<?php
namespace {
    require {$autoload};
}
namespace GuzzleHttp {
    class Client implements \\Psr\\Http\\Client\\ClientInterface {
        public function __construct(array \$config = []) {}
        public function sendRequest(\\Psr\\Http\\Message\\RequestInterface \$request): \\Psr\\Http\\Message\\ResponseInterface {
            return new \\GuzzleHttp\\Psr7\\Response((int) getenv('SDK_TEST_STATUS'), [], getenv('SDK_TEST_BODY'));
        }
    }
}
PHP;
            file_put_contents($bootstrap, $fixture);
            $environment = getenv();
            $environment['SMARTLOMBARD_ACCESS_TOKEN'] = 'fixture-token';
            $environment['SDK_TEST_STATUS'] = (string) $status;
            $environment['SDK_TEST_BODY'] = $body;
            $process = proc_open(
                [PHP_BINARY, '-d', 'auto_prepend_file=' . $bootstrap, dirname(__DIR__) . '/examples/basic.php', $command],
                [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']],
                $pipes,
                dirname(__DIR__),
                $environment,
            );
            self::assertIsResource($process);
            fclose($pipes[0]);
            $output = stream_get_contents($pipes[1]) . stream_get_contents($pipes[2]);
            fclose($pipes[1]);
            fclose($pipes[2]);

            return [proc_close($process), $output];
        } finally {
            unlink($bootstrap);
        }
    }
}
