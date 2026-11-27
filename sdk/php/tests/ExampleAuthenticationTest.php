<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Tests;

use PHPUnit\Framework\Attributes\WithoutErrorHandler;
use PHPUnit\Framework\TestCase;

final class ExampleAuthenticationTest extends TestCase
{
    public function testAuthenticationChecksCacheBeforeIssuingToken(): void
    {
        $directory = sys_get_temp_dir() . '/smartlombard-example-' . bin2hex(random_bytes(8));
        mkdir($directory, 0700);
        $cache = $directory . '/token.json';
        try {
            [$code, $output] = $this->runExample([]);
            self::assertSame(1, $code);
            self::assertStringContainsString('SMARTLOMBARD_TOKEN_FILE', $output);

            [$code, $output] = $this->runExample(['SMARTLOMBARD_TOKEN_FILE' => $directory . '/missing/token.json']);
            self::assertSame(1, $code);
            self::assertStringContainsString('writable', $output);

            file_put_contents($cache, '{"token":"cached-token"}');
            [$code, $output] = $this->runExample(['SMARTLOMBARD_TOKEN_FILE' => $cache]);
            self::assertSame(1, $code);
            self::assertStringContainsString('already exists', $output);
            self::assertSame('{"token":"cached-token"}', file_get_contents($cache));
            unlink($cache);

            file_put_contents($cache . '.lock', '');
            [$code, $output] = $this->runExample(['SMARTLOMBARD_TOKEN_FILE' => $cache]);
            self::assertSame(1, $code);
            self::assertStringContainsString('stale lock', $output);
            self::assertFileExists($cache . '.lock');
            unlink($cache . '.lock');

            [$code, $output] = $this->runExample([
                'SMARTLOMBARD_TOKEN_FILE' => $cache,
                'SMARTLOMBARD_ACCESS_TOKEN' => 'environment-token',
            ]);
            self::assertSame(1, $code);
            self::assertStringContainsString('already exists', $output);

            [$code, $output] = $this->runExample(['SMARTLOMBARD_TOKEN_FILE' => $cache]);
            self::assertSame(1, $code);
            self::assertStringContainsString('SMARTLOMBARD_ACCOUNT_ID', $output);
            self::assertSame([], array_values(array_diff(scandir($directory), ['.', '..'])));
        } finally {
            if (is_file($cache)) {
                unlink($cache);
            }
            if (is_file($cache . '.lock')) {
                unlink($cache . '.lock');
            }
            rmdir($directory);
        }
    }

    public function testClientUploadRequiresWorkplaceIdBeforeRequest(): void
    {
        [$code, $output] = $this->runExample(
            ['SMARTLOMBARD_ACCESS_TOKEN' => 'fixture-token'],
            ['upload', '/tmp/fixture', '123', 'client_file'],
        );
        self::assertSame(1, $code);
        self::assertStringContainsString('workplace-id is required', $output);
    }

    #[WithoutErrorHandler]
    public function testTokenCacheDoesNotOverwriteAConcurrentWriter(): void
    {
        $directory = sys_get_temp_dir() . '/smartlombard-cache-' . bin2hex(random_bytes(8));
        mkdir($directory, 0700);
        $cache = $directory . '/token.json';
        file_put_contents($cache, 'existing-token');
        try {
            require_once dirname(__DIR__) . '/examples/token-cache.php';
            try {
                saveTokenCache($cache, 'new-token', null);
                self::fail('Expected an existing cache to be preserved.');
            } catch (\RuntimeException $exception) {
                self::assertStringContainsString('Unable to publish', $exception->getMessage());
            }
            self::assertSame('existing-token', file_get_contents($cache));
            self::assertSame(['.', '..', 'token.json'], scandir($directory));
        } finally {
            unlink($cache);
            rmdir($directory);
        }
    }

    /** @param array<string, string> $variables @return array{int, string} */
    private function runExample(array $variables, array $arguments = ['authenticate']): array
    {
        $environment = getenv();
        foreach (['SMARTLOMBARD_TOKEN_FILE', 'SMARTLOMBARD_TOKEN_CACHE', 'SMARTLOMBARD_ACCESS_TOKEN', 'SMARTLOMBARD_ACCOUNT_ID', 'SMARTLOMBARD_SECRET_KEY'] as $name) {
            unset($environment[$name]);
        }
        $process = proc_open(
            [PHP_BINARY, dirname(__DIR__) . '/examples/basic.php', ...$arguments],
            [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']],
            $pipes,
            dirname(__DIR__),
            array_replace($environment, $variables),
        );
        self::assertIsResource($process);
        fclose($pipes[0]);
        $output = stream_get_contents($pipes[1]) . stream_get_contents($pipes[2]);
        fclose($pipes[1]);
        fclose($pipes[2]);
        return [proc_close($process), $output];
    }
}
