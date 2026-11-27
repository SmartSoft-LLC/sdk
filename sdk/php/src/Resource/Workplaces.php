<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Workplace from \SmartLombard\Sdk\ApiModels
 */
final class Workplaces extends Resource
{
    /**
     * Просмотр списка филиалов
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, state?: 1|2, ...} $query Query parameters.
     * @return ApiResponse<array{workplaces?: list<Workplace>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/workplaces',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, state?: 1|2, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['workplaces']);
    }

    /**
     * Просмотр данных филиала по ID
     * @param int|string $workplaceId Path parameter workplace_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{workplace?: Workplace, ...}>
     */
    public function get(int|string $workplaceId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/workplaces/' . rawurlencode((string) $workplaceId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
