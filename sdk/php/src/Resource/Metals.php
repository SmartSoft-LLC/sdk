<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Metal from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type MetalStandart from \SmartLombard\Sdk\ApiModels
 */
final class Metals extends Resource
{
    /**
     * Метод позволяет получить список ID и наименования драгоценных металлов.
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, ...} $query Query parameters.
     * @return ApiResponse<array{metals?: list<Metal>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/metals',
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
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['metals']);
    }

    /**
     * Метод позволяет получить список ID и наименований проб по ID металла
     * @param int|string $metalId Path parameter metal_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{metals_standarts?: list<MetalStandart>, ...}>
     */
    public function standards(int|string $metalId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/metals/' . rawurlencode((string) $metalId) . '/metals_standarts',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
