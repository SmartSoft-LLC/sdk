<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Good from \SmartLombard\Sdk\ApiModels
 */
final class Goods extends Resource
{
    /**
     * Просмотр товаров
     * @param array{offset?: int|numeric-string, limit?: int|numeric-string, workplace_id?: int|numeric-string, entity_id?: int|numeric-string, category_id?: int|numeric-string, is_repair_goods?: int|numeric-string, reserved?: int|numeric-string, status?: string, ...} $query Query parameters.
     * @return ApiResponse<array{goods?: list<Good>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/goods',
            query: $query,
            body: null,
            server: ApiServer::Goods,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{offset?: int|numeric-string, limit?: int|numeric-string, workplace_id?: int|numeric-string, entity_id?: int|numeric-string, category_id?: int|numeric-string, is_repair_goods?: int|numeric-string, reserved?: int|numeric-string, status?: string, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'offset', ['goods']);
    }

}
