<?php

declare(strict_types=1);

function saveTokenCache(string $path, string $token, ?string $expirationTime): void
{
    $directory = dirname($path);
    if (!is_dir($directory)) {
        throw new RuntimeException('Create the token cache directory first.');
    }

    $temporary = tempnam($directory, '.smartlombard-token-');
    if ($temporary === false || realpath(dirname($temporary)) !== realpath($directory)) {
        if (is_string($temporary) && is_file($temporary)) {
            unlink($temporary);
        }
        throw new RuntimeException('Unable to create a private token cache file.');
    }

    $stream = fopen($temporary, 'wb');
    if ($stream === false) {
        unlink($temporary);
        throw new RuntimeException('Unable to open the private token cache file.');
    }
    try {
        chmod($temporary, 0600);
        $json = json_encode(['token' => $token, 'expiration_time' => $expirationTime], JSON_THROW_ON_ERROR);
        if (fwrite($stream, $json) !== strlen($json) || !fflush($stream)) {
            throw new RuntimeException('Unable to write token cache.');
        }
    } catch (Throwable $exception) {
        fclose($stream);
        unlink($temporary);
        throw $exception;
    }

    fclose($stream);
    if (!@link($temporary, $path)) {
        unlink($temporary);
        throw new RuntimeException('Unable to publish token cache.');
    }
    unlink($temporary);
}
