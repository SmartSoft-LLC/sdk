<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Contract from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type LegalPerson from \SmartLombard\Sdk\ApiModels
 */
final class LegalPersons extends Resource
{
    /**
     * Просмотр списка клиентов юр. лиц
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, name?: string, ...} $query Query parameters.
     * @return ApiResponse<array{clients_legal_persons?: list<LegalPerson>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/legal_persons',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, name?: string, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['clients_legal_persons']);
    }

    /**
     * Метод позволяет добавить клиента юр. лица
     * @param array{legal_form: string, legal_name: string, country: string, registered_city: string, street: string, house: string, building_number?: string, apartment?: string, post_index?: string, actual_address?: string, actual_address_with_registration?: 0|1, phone?: string, director?: string, accountant?: string, email?: string, inn?: string, bin?: string, kpp?: string, ogrn?: string, okpo?: string, oktmo?: string, ad_channel_id?: int|numeric-string, about?: string, warning_message?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{legal_person_id?: int|numeric-string, ...}>
     */
    public function create(array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/clients/legal_persons',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Просмотр данных клиента юр.лица по ID
     * @param int|string $clientLegalPersonId Path parameter client_legal_person_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{client_legal_person?: LegalPerson, ...}>
     */
    public function get(int|string $clientLegalPersonId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/legal_persons/' . rawurlencode((string) $clientLegalPersonId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет обновлять данные клиента юр. лица
     * @param int|string $clientLegalId Path parameter client_legal_id.
     * @param array{legal_form: string, legal_name: string, country: string, registered_city: string, street: string, house: string, building_number?: string, apartment?: string, post_index?: string, actual_address?: string, actual_address_with_registration?: 0|1, phone?: string, director?: string, accountant?: string, inn?: string, bin?: string, kpp?: string, ogrn?: string, okpo?: string, oktmo?: string, email?: string, ad_channel_id?: int|numeric-string, about?: string, warning_message?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function update(int|string $clientLegalId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/clients/legal_persons/' . rawurlencode((string) $clientLegalId),
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Просмотр договоров клиентов юр. лиц
     * @param int|string $clientId Path parameter client_id.
     * @param array{offset?: int|numeric-string, limit?: int|numeric-string, status?: int|numeric-string, workplace_id?: int|numeric-string, ...} $query Query parameters.
     * @return ApiResponse<array{contracts?: list<Contract>, ...}>
     */
    public function contracts(int|string $clientId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/legal_persons/' . rawurlencode((string) $clientId) . '/contracts',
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
