<?php

declare(strict_types=1);

require dirname(__DIR__) . '/vendor/autoload.php';

use GuzzleHttp\Client as HttpClient;
use GuzzleHttp\Psr7\HttpFactory;
use SmartLombard\Sdk\Client;
use SmartLombard\Sdk\Exception\ApiException;

$command = $argv[1] ?? 'help';
$commands = ['authenticate', 'tickets', 'search', 'upload', 'check-error'];
if (!in_array($command, $commands, true)) {
    echo "Read-only SDK examples (no command performs writes by default):\n";
    echo "  php examples/basic.php authenticate\n";
    echo "  php examples/basic.php tickets\n";
    echo "  php examples/basic.php search [name]\n";
    echo "  php examples/basic.php check-error\n";
    echo "  php examples/basic.php upload <file> <object-id> [type] [workplace-id]\n";
    echo "\nOnly the explicit upload command sends a file.\n";
    exit($command === 'help' ? 0 : 2);
}

require_once __DIR__ . '/token-cache.php';

$token = getenv('SMARTLOMBARD_ACCESS_TOKEN');
$tokenCache = getenv('SMARTLOMBARD_TOKEN_FILE') ?: getenv('SMARTLOMBARD_TOKEN_CACHE');
if (!$token && $tokenCache && is_file($tokenCache)) {
    $cached = json_decode((string) file_get_contents($tokenCache), true);
    $token = is_array($cached) && is_string($cached['token'] ?? null) ? $cached['token'] : false;
    if ($token && is_string($cached['expiration_time'] ?? null)) {
        try {
            if (new DateTimeImmutable($cached['expiration_time']) <= new DateTimeImmutable()) {
                $token = false;
            }
        } catch (\Exception) {
            $token = false;
        }
    }
}

$factory = new HttpFactory();
$exchangeUrl = getenv('EXCHANGE_URL');
$client = new Client(
    httpClient: new HttpClient(['timeout' => 30, 'connect_timeout' => 10, 'allow_redirects' => false]),
    requestFactory: $factory,
    streamFactory: $factory,
    accessToken: $command === 'authenticate' ? null : ($token ?: null),
    baseUrls: $exchangeUrl ? ['Exchange' => $exchangeUrl] : [],
);

if ($command === 'authenticate') {
    if (!$tokenCache) {
        fwrite(STDERR, "Set SMARTLOMBARD_TOKEN_FILE to a private token cache before authentication.\n");
        exit(1);
    }
    $lockPath = $tokenCache . '.lock';
    $lock = @fopen($lockPath, 'x');
    if ($lock === false) {
        fwrite(STDERR, "Unable to reserve token cache. Check the writable directory or remove a stale lock: {$lockPath}\n");
        exit(1);
    }
    chmod($lockPath, 0600);
    $failure = null;
    try {
        if ($token || file_exists($tokenCache)) {
            throw new RuntimeException('A token or cache already exists. Reuse it or remove it before issuing another.');
        }
        // Проверяем создание временного файла и жёсткой ссылки до выдачи токена.
        $directory = dirname($tokenCache);
        $probe = tempnam($directory, '.smartlombard-token-');
        $probeLink = $lockPath . '.probe';
        if ($probe === false || realpath(dirname($probe)) !== realpath($directory) || !@link($probe, $probeLink)) {
            if (is_string($probe) && is_file($probe)) {
                unlink($probe);
            }
            throw new RuntimeException('Create a writable private token cache directory with hard link support.');
        }
        unlink($probeLink);
        unlink($probe);
        $accountId = getenv('SMARTLOMBARD_ACCOUNT_ID');
        $secretKey = getenv('SMARTLOMBARD_SECRET_KEY');
        if (!$accountId || !$secretKey) {
            throw new RuntimeException('Set SMARTLOMBARD_ACCOUNT_ID and SMARTLOMBARD_SECRET_KEY to request a token.');
        }
        $accessToken = $client->authenticate((int) $accountId, $secretKey);
        $token = $accessToken->token;
        saveTokenCache($tokenCache, $token, $accessToken->expirationTime);
    } catch (Throwable $exception) {
        $failure = $exception;
    } finally {
        fclose($lock);
        unlink($lockPath);
    }
    if ($failure !== null) {
        fwrite(STDERR, $failure->getMessage() . PHP_EOL);
        exit(1);
    }
    fwrite(STDOUT, "Token saved to the configured private cache.\n");
    exit(0);
}

if (!$token) {
    fwrite(STDERR, "Set SMARTLOMBARD_ACCESS_TOKEN or SMARTLOMBARD_TOKEN_FILE, or run the explicit authenticate command.\n");
    exit(1);
}

try {
    switch ($command) {
        case 'tickets':
            foreach ($client->pawnTickets()->iterateList(['limit' => 100]) as $page) {
                foreach ($page->result()['pawn_tickets'] ?? [] as $ticket) {
                    echo json_encode($ticket, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . PHP_EOL;
                }
                if ($page->httpResponse->getHeaderLine('Pagination-NextPage') !== '') {
                    usleep(800_000);
                }
            }
            break;

        case 'search':
            $name = $argv[2] ?? 'Иванов';
            foreach ($client->naturalPersons()->iterateList(['full_name' => $name, 'limit' => 20]) as $page) {
                foreach ($page->result()['clients_natural_persons'] as $person) {
                    echo ($person['id'] ?? '') . ': ' . ($person['last_name'] ?? '') . ' ' . ($person['name'] ?? '') . PHP_EOL;
                }
                break;
            }
            break;

        case 'upload':
            $filePath = $argv[2] ?? '';
            $objectId = $argv[3] ?? '';
            $type = $argv[4] ?? 'pawn_good';
            $workplaceId = $argv[5] ?? '';
            if ($filePath === '' || $objectId === '') {
                throw new InvalidArgumentException('Usage: php examples/basic.php upload <file> <object-id> [type] [workplace-id]');
            }
            $fields = ['object_id' => $objectId, 'type' => $type];
            if (in_array($type, ['client_file', 'client_avatar'], true) && $workplaceId === '') {
                fwrite(STDERR, "workplace-id is required for client files and avatars.\n");
                exit(1);
            }
            if ($workplaceId !== '') {
                $fields['workplace_id'] = $workplaceId;
            }
            $client->images()->uploadFile($filePath, $fields);
            echo "Uploaded image." . PHP_EOL;
            break;

        case 'check-error':
            // Read-only request with an invalid date to display the API's validation error.
            $client->pawnTickets()->list(['open_date_begin' => 'not-a-date', 'limit' => 1]);
            fwrite(STDERR, "The server accepted the invalid date; it did not return a validation error.\n");
            exit(1);
    }
} catch (ApiException $exception) {
    $apiError = $exception->response->data['error'] ?? null;
    fwrite(STDERR, json_encode($apiError, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) . PHP_EOL);
    if ($command === 'check-error'
        && $exception->response->httpResponse->getStatusCode() === 412
        && $apiError !== null) {
        exit(0);
    }
    exit(1);
}
