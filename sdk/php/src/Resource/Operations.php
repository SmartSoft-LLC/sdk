<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Operation from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodClothesExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodHomeApplianceExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodJewelryExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodKidsClothesExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodLaptopExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodPcComponentExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodPhoneExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodPhotoEquipExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodTabletEbookExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodToolExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodTvVideoExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodVehicleExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGoodWatchExtra from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type PawnGood_edit from \SmartLombard\Sdk\ApiModels
 */
final class Operations extends Resource
{
    /**
     * Просмотр списка операций
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, pawn_ticket_id?: int|numeric-string, pawn_chain_id?: int|numeric-string, entity_id?: int|numeric-string, type_operation?: string, account_id?: int|numeric-string, workplace_id?: int|numeric-string, date_begin?: string, date_end?: string, test_operation?: 0|1, time_begin?: string, time_end?: string, updated_at_begin?: string, updated_at_end?: string, ...} $query Query parameters.
     * @return ApiResponse<array{operations?: list<Operation>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/operations',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, pawn_ticket_id?: int|numeric-string, pawn_chain_id?: int|numeric-string, entity_id?: int|numeric-string, type_operation?: string, account_id?: int|numeric-string, workplace_id?: int|numeric-string, date_begin?: string, date_end?: string, test_operation?: 0|1, time_begin?: string, time_end?: string, updated_at_begin?: string, updated_at_end?: string, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['operations']);
    }

    /**
     * Просмотр данных операции по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation?: Operation, ...}>
     */
    public function get(int|string $operationId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/operations/' . rawurlencode((string) $operationId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию залог и залоговый билет.
     * @param array{client_id: int|numeric-string, document_id: int|numeric-string, workplace_id: int|numeric-string, entity_id: int|numeric-string, tariff_id: int|numeric-string, duration: int|numeric-string, price: int|float|numeric-string, pawn_good: array{pawn_good_ids?: list<int|numeric-string>, new_pawn_goods?: list<PawnGood_edit|PawnGoodJewelryExtra|PawnGoodVehicleExtra|PawnGoodPhoneExtra|PawnGoodTabletEbookExtra|PawnGoodPhotoEquipExtra|PawnGoodTvVideoExtra|PawnGoodWatchExtra|PawnGoodHomeApplianceExtra|PawnGoodToolExtra|PawnGoodPcComponentExtra|PawnGoodClothesExtra|PawnGoodKidsClothesExtra|PawnGoodLaptopExtra>}, payment_method: 1|2, bank_detail_id?: int|numeric-string, ad_channel_id?: int|numeric-string, test_operation?: 0|1, comment?: string, open_date?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, pawn_ticket_id?: int|numeric-string, pawn_good_ids?: list<int|numeric-string>, ...}>
     */
    public function createPawn(array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/operations',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать последнюю операцию "Залог" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{document_id: int|numeric-string, tariff_id: int|numeric-string, duration: int|numeric-string, price: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, ad_channel_id?: int|numeric-string, test_operation?: 0|1, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updatePawn(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId),
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию "Продление" по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{document_id: int|numeric-string, duration: int|numeric-string, sum_percent_pay: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, sum_bonus_pay?: int|numeric-string, comment?: string, open_date?: string, workplace_id?: int|numeric-string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, ...}>
     */
    public function createProlongation(int|string $pawnTicketId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/operations/prolongations',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать последнюю операцию "Продление" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{document_id: int|numeric-string, duration: int|numeric-string, sum_percent_pay: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, sum_bonus_pay?: int|numeric-string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateProlongation(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId) . '/prolongations',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию "Перезалог" по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{document_id: int|numeric-string, tariff_id: int|numeric-string, duration: int|numeric-string, sum_percent_pay: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, payment_method_close?: 1|2, bank_detail_close_id?: int|numeric-string, settings_difference?: 0|1, sum_bonus_pay?: int|numeric-string, open_date?: string, comment?: string, workplace_id?: int|numeric-string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, pawn_ticket_id?: int|numeric-string, ...}>
     */
    public function createRepledge(int|string $pawnTicketId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/operations/repledges',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать последнюю операцию "Перезалог" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{document_id: int|numeric-string, tariff_id: int|numeric-string, duration: int|numeric-string, sum_percent_pay: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, payment_method_close?: 1|2, bank_detail_close_id?: int|numeric-string, sum_bonus_pay?: int|numeric-string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateRepledge(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId) . '/repledges',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию "Добор" по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{document_id: int|numeric-string, tariff_id: int|numeric-string, entity_id: int|numeric-string, duration: int|numeric-string, price_add: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, payment_method_close?: 1|2, bank_detail_close_id?: int|numeric-string, open_date?: string, comment?: string, workplace_id?: int|numeric-string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, pawn_ticket_id?: int|numeric-string, ...}>
     */
    public function createAdditional(int|string $pawnTicketId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/operations/additionals',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать последнюю операцию "Добор" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{document_id: int|numeric-string, tariff_id: int|numeric-string, duration: int|numeric-string, price_add: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, payment_method_close?: 1|2, bank_detail_close_id?: int|numeric-string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateAdditional(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId) . '/additionals',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию "Частичный выкуп" по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{document_id: int|numeric-string, tariff_id: int|numeric-string, entity_id: int|numeric-string, duration: int|numeric-string, sum_partial_buyout: int|float|numeric-string, sum_percent_pay: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, payment_method_close?: 1|2, bank_detail_close_id?: int|numeric-string, sum_bonus_pay?: int|numeric-string, comment?: string, open_date?: string, workplace_id?: int|numeric-string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, pawn_ticket_id?: int|numeric-string, ...}>
     */
    public function createPartialBuyout(int|string $pawnTicketId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/operations/partial_buyout',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать последнюю операцию "Частичный выкуп" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{document_id: int|numeric-string, tariff_id: int|numeric-string, duration: int|numeric-string, sum_partial_buyout: int|float|numeric-string, sum_percent_pay: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, payment_method_close?: 1|2, bank_detail_close_id?: int|numeric-string, sum_bonus_pay?: int|numeric-string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updatePartialBuyout(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId) . '/partial_buyout',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию "Частичный выкуп имущества" по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{document_id: int|numeric-string, tariff_id: int|numeric-string, entity_id: int|numeric-string, duration: int|numeric-string, sum_partial_buyout: int|float|numeric-string, sum_percent_pay: int|float|numeric-string, pawn_good_ids?: list<int|numeric-string>, payment_method: 1|2, bank_detail_id?: int|numeric-string, payment_method_close?: 1|2, bank_detail_close_id?: int|numeric-string, sum_bonus_pay?: int|numeric-string, comment?: string, open_date?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, pawn_ticket_id?: int|numeric-string, ...}>
     */
    public function createPartialBuyoutPawnGood(int|string $pawnTicketId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/operations/partial_buyout_pawn_good',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать последнюю операцию "Частичный выкуп имущества" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{document_id: int|numeric-string, tariff_id: int|numeric-string, entity_id: int|numeric-string, duration: int|numeric-string, sum_partial_buyout: int|float|numeric-string, sum_percent_pay: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, payment_method_close?: 1|2, bank_detail_close_id?: int|numeric-string, sum_bonus_pay?: int|numeric-string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updatePartialBuyoutPawnGood(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId) . '/partial_buyout_pawn_good',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию "Выкуп" по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{document_id: int|numeric-string, sum_buyout: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, sum_bonus_pay?: int|numeric-string, open_date?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, ...}>
     */
    public function createBuyout(int|string $pawnTicketId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/operations/buyouts',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать последнюю операцию "Выкуп" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{document_id: int|numeric-string, sum_buyout: int|float|numeric-string, payment_method: 1|2, bank_detail_id?: int|numeric-string, sum_bonus_pay?: int|numeric-string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateBuyout(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId) . '/buyouts',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию "Отправка на реализацию" по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{open_date?: string, pawn_goods?: list<array{pawn_good_id?: int|numeric-string, sale_price?: string}>, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, ...}>
     */
    public function createSendRealization(int|string $pawnTicketId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/operations/send_realization',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать последнюю операцию "Отправка на реализацию" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{pawn_goods?: list<array{pawn_good_id?: int|numeric-string, sale_price?: string}>, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateSendRealization(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId) . '/send_realization',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию "Реализация" по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param array{client_id?: int|numeric-string, open_date?: string, payment_method?: 1|2, bank_detail_id?: int|numeric-string, pawn_goods: list<array{pawn_good_id?: int|numeric-string, sales_amount?: string}>, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, ...}>
     */
    public function createSellRealization(int|string $pawnTicketId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/operations/sell_realization',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать последнюю операцию "Реализация" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{payment_method?: 1|2, bank_detail_id?: int|numeric-string, pawn_goods?: list<array{pawn_good_id?: int|numeric-string, sales_amount?: string}>, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateSellRealization(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId) . '/sell_realization',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавить операцию "Изъятие" по ID залогового билета.
     * @param int|string $pawnTicketId Path parameter pawn_ticket_id.
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{open_date?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{operation_id?: int|numeric-string, ...}>
     */
    public function createWithdraw(int|string $pawnTicketId, int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/pawn_tickets/' . rawurlencode((string) $pawnTicketId) . '/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/operations/withdraw',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать операцию "Изъятие" в залоговом билете, по ID.
     * @param int|string $operationId Path parameter operation_id.
     * @param array{comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateWithdraw(int|string $operationId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/pawn_tickets/operations/' . rawurlencode((string) $operationId) . '/withdraw',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
