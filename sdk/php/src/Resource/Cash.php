<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 */
final class Cash extends Resource
{
    /**
     * Метод позволяет открыть смену
     * @param array{workplace_id: int|numeric-string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function open(array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/cash/open',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет закрыть смену
     * @param array{workplace_id: int|numeric-string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function close(array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/cash/close',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
