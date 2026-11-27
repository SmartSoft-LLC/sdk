<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type PawnGood from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnTicket from \SmartLombard\Sdk\ApiModels
 */
final class PawnTickets extends Resource
{
    /**
     * Просмотр списка залоговых билетов
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, open_date_begin?: string, open_date_end?: string, close_date_begin?: string, close_date_end?: string, end_date_begin?: string, end_date_end?: string, status?: string, workplace_id?: int|numeric-string, clients?: string, pawn_chain_id?: int|numeric-string, document_number?: string, updated_at_begin?: string, updated_at_end?: string, open_time_begin?: string, open_time_end?: string, close_time_begin?: string, close_time_end?: string, end_time_begin?: string, end_time_end?: string, ...} $query Query parameters.
     * @return ApiResponse<array{pawn_tickets?: list<PawnTicket>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/pawn_tickets',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, open_date_begin?: string, open_date_end?: string, close_date_begin?: string, close_date_end?: string, end_date_begin?: string, end_date_end?: string, status?: string, workplace_id?: int|numeric-string, clients?: string, pawn_chain_id?: int|numeric-string, document_number?: string, updated_at_begin?: string, updated_at_end?: string, open_time_begin?: string, open_time_end?: string, close_time_begin?: string, close_time_end?: string, end_time_begin?: string, end_time_end?: string, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['pawn_tickets']);
    }

    /**
     * Просмотр данных залогового билета по ID
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{pawn_ticket?: PawnTicket, ...}>
     */
    public function get(int|string $pawnTicketId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Просмотр списка залоговых имуществ по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{pawn_goods?: list<PawnGood>, ...}>
     */
    public function goods(int|string $pawnTicketId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/pawn_goods',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
