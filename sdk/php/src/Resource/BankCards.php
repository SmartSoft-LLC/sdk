<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type BankCard from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type BankCard_edit from \SmartLombard\Sdk\ApiModels
 */
final class BankCards extends Resource
{
    /**
     * Просмотр списка банковских карт по ID клиента
     * @param int|string $clientId Path parameter client_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{bank_cards?: list<BankCard>, ...}>
     */
    public function list(int|string $clientId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientId) . '/bank_cards',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавлять банковские карты клиенту физ. лицо
     * @param int|string $clientId Path parameter client_id.
     * @param array{bank_cards: list<BankCard_edit>, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{natural_person_bank_cards_id: list<int|numeric-string>, ...}>
     */
    public function create(int|string $clientId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientId) . '/bank_cards',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Просмотр данных банковских карт по ID кары и ID клиента
     * @param int|string $clientId Path parameter client_id.
     * @param int|string $bankCardId Path parameter bank_card_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{bank_card?: BankCard, ...}>
     */
    public function get(int|string $clientId, int|string $bankCardId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientId) . '/bank_cards/' . rawurlencode((string) $bankCardId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет обновлять данные банковской карты клиента юр. лица
     * @param int|string $bankCardId Path parameter bank_card_id.
     * @param array{bank_card_number: string, bank_card_date_end: string, bank_name?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function update(int|string $bankCardId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/clients/natural_persons/bank_card/' . rawurlencode((string) $bankCardId),
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
