<?php

declare(strict_types=1);

namespace SmartLombard\Sdk;

use Psr\Http\Message\ResponseInterface;

/** @template TResult = array<string, mixed> */
final readonly class ApiResponse
{
    /**
     * @param array{result?: TResult, metadata?: array<string, mixed>, ...} $data Complete API envelope, including metadata.
     * @phpstan-param array<string, mixed> $data
     */
    public function __construct(public array $data, public ResponseInterface $httpResponse, public ?\stdClass $decodedData = null)
    {
    }

    /** @return TResult|null */
    public function result(): mixed
    {
        return $this->data['result'] ?? null;
    }

    /** @return array<string, mixed> */
    public function metadata(): array
    {
        return is_array($this->data['metadata'] ?? null) ? $this->data['metadata'] : [];
    }
}
