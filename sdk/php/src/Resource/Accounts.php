<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Account from \SmartLombard\Sdk\ApiModels
 */
final class Accounts extends Resource
{
    /**
     * Просмотр списка сотрудников
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, status?: 1|2|3, ...} $query Query parameters.
     * @return ApiResponse<array{accounts?: list<Account>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/accounts',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: false,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, status?: 1|2|3, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['accounts']);
    }

    /**
     * Просмотр данных сотрудника по ID.
     * @param int|string $accountId Path parameter account_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{account?: Account, ...}>
     */
    public function get(int|string $accountId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/accounts/' . rawurlencode((string) $accountId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: false,
            multipart: false,
        );
    }

}
