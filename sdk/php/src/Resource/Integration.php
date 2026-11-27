<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 */
final class Integration extends Resource
{
    /**
     * Проверка работоспособности интеграции
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array<string, mixed>>
     */
    public function status(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/status',
            query: $query,
            body: null,
            server: ApiServer::Status,
            authenticated: false,
            multipart: false,
        );
    }

}
