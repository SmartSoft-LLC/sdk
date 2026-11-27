<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Tariff from \SmartLombard\Sdk\ApiModels
 */
final class Tariffs extends Resource
{
    /**
     * Просмотр списка тарифов
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, ...} $query Query parameters.
     * @return ApiResponse<array{tariffs?: list<Tariff>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/tariffs',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['tariffs']);
    }

}
