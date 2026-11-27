<?php

declare(strict_types=1);

namespace SmartLombard\Sdk;

final readonly class AccessToken
{
    public function __construct(
        #[\SensitiveParameter] public string $token,
        public ?string $expirationTime = null,
    ) {
        if ($token === '' || preg_match('/[\x00-\x20\x7f]/', $token)) {
            throw new \InvalidArgumentException('Invalid access token.');
        }
    }

    /** @return array<string, mixed> */
    public function __debugInfo(): array
    {
        return ['token' => '[redacted]', 'expirationTime' => $this->expirationTime];
    }
}
