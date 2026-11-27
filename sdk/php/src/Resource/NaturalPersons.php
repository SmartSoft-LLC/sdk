<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type BonusesHistory from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type Contract from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type Document_edit from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type NaturalPerson from \SmartLombard\Sdk\ApiModels
 */
final class NaturalPersons extends Resource
{
    /**
     * Просмотр списка клиентов физ. лиц
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, full_name?: string, phone?: string, inn?: string, loyalty_card_number?: string, ...} $query Query parameters.
     * @return ApiResponse<array{clients_natural_persons?: list<NaturalPerson>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/natural_persons',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, full_name?: string, phone?: string, inn?: string, loyalty_card_number?: string, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['clients_natural_persons']);
    }

    /**
     * Метод позволяет добавить клиента физ. лица
     * @param array{name: string, last_name: string, patronymic?: string, nationality: string, resident: 1|2, birth_date: string, registered_city: string, street: string, house: string, appartment?: string, place_of_birth?: string, actual_address?: string, actual_address_with_registration?: 1|0, phone?: string, email?: string, gender?: 1|2, inn?: string, iin?: string, iin_date_issued?: string, snils?: string, about?: string, warning_message?: string, type_loyalty_card?: int|numeric-string, number_loyalty_card?: string, barcode_loyalty_card?: string, documents?: list<Document_edit>, ad_channel_id?: int|numeric-string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{natural_person_id?: int|numeric-string, natural_person_documents_id?: list<int|numeric-string>|null, natural_person_loyalty_card_id?: int|numeric-string|null, natural_person_bank_cards_id?: list<int|numeric-string>|null, ...}>
     */
    public function create(array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/clients/natural_persons',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Просмотр данных клиента физ. лица по ID
     * @param int|string $clientNaturalPersonId Path parameter client_natural_person_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{client_natural_person?: NaturalPerson, ...}>
     */
    public function get(int|string $clientNaturalPersonId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientNaturalPersonId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Просмотр списка истории начисления/списания бонусов
     * @param int|string $clientId Path parameter client_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{bonuses_history?: list<BonusesHistory>, ...}>
     */
    public function bonusesHistory(int|string $clientId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientId) . '/bonuses_history',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет обновлять данные клиента физ. лицо
     * @param int|string $clientId Path parameter client_id.
     * @param array{name: string, last_name: string, patronymic?: string, nationality: string, resident: 1|2, birth_date: string, registered_city: string, street: string, house: string, appartment?: string, place_of_birth?: string, actual_address?: string, actual_address_with_registration?: 1|0, phone?: string, email?: string, gender?: 1|2, inn?: string, iin?: string, iin_date_issued?: string, snils?: string, about?: string, warning_message?: string, type_loyalty_card?: int|numeric-string, number_loyalty_card?: string, barcode_loyalty_card?: string, ad_channel_id?: int|numeric-string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function update(int|string $clientId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientId),
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Просмотр договоров клиентов физ. лиц
     * @param int|string $clientId Path parameter client_id.
     * @param array{offset?: int|numeric-string, limit?: int|numeric-string, status?: int|numeric-string, workplace_id?: int|numeric-string, ...} $query Query parameters.
     * @return ApiResponse<array{contracts?: list<Contract>, ...}>
     */
    public function contracts(int|string $clientId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientId) . '/contracts',
            query: $query,
            body: null,
            server: ApiServer::Goods,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by contracts().
     * @param array{offset?: int|numeric-string, limit?: int|numeric-string, status?: int|numeric-string, workplace_id?: int|numeric-string, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateContracts(int|string $clientId, array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->contracts($clientId, $next), $query, 'offset', ['contracts']);
    }

}
