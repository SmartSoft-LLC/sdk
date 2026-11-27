<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type ElementaryOperation from \SmartLombard\Sdk\ApiModels
 */
final class ElementaryOperations extends Resource
{
    /**
     * Просмотр списка элементарных операций
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, pawn_ticket_id?: int|numeric-string, type_operation?: "pledge"|"prolongation"|"prolongation_online"|"sale_pledge"|"buyout"|"send_realization"|"sell_realization"|"withdraw", account_id?: int|numeric-string, entity_id?: int|numeric-string, workplace_id?: int|numeric-string, date_begin?: string, date_end?: string, test_operation?: 0|1, time_begin?: string, time_end?: string, ...} $query Query parameters.
     * @return ApiResponse<array{operations?: list<ElementaryOperation>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/elementary_operations',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, pawn_ticket_id?: int|numeric-string, type_operation?: "pledge"|"prolongation"|"prolongation_online"|"sale_pledge"|"buyout"|"send_realization"|"sell_realization"|"withdraw", account_id?: int|numeric-string, entity_id?: int|numeric-string, workplace_id?: int|numeric-string, date_begin?: string, date_end?: string, test_operation?: 0|1, time_begin?: string, time_end?: string, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['operations']);
    }

    /**
     * Просмотр данных элементарной операции по ID
     * @param int|string $operationId Path parameter operation_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation?: ElementaryOperation, ...}>
     */
    public function get(int|string $operationId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/elementary_operations/' . rawurlencode((string) $operationId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
