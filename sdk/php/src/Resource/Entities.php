<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Entity from \SmartLombard\Sdk\ApiModels
 */
final class Entities extends Resource
{
    /**
     * Просмотр списка юр. лиц филиалов (не клиентов)
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, ...} $query Query parameters.
     * @return ApiResponse<array{entities?: list<Entity>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/entities',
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
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['entities']);
    }

    /**
     * Просмотр данных юр. лица филиала (не клиента) по ID
     * @param int|string $entityId Path parameter entity_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{entity?: Entity, ...}>
     */
    public function get(int|string $entityId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/entities/' . rawurlencode((string) $entityId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
