<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Document from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type Document_edit from \SmartLombard\Sdk\ApiModels
 */
final class ClientDocuments extends Resource
{
    /**
     * Просмотр списка документов по ID клиента
     * @param int|string $clientId Path parameter client_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{documents?: list<Document>, ...}>
     */
    public function list(int|string $clientId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientId) . '/documents',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет добавлять документы клиента физ. лицо
     * @param int|string $clientId Path parameter client_id.
     * @param array{documents: list<Document_edit>, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{natural_person_documents_id: list<int|numeric-string>, ...}>
     */
    public function create(int|string $clientId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientId) . '/documents',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Просмотр данных документа по ID документа и ID клиента
     * @param int|string $clientId Path parameter client_id.
     * @param int|string $documentId Path parameter document_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{document?: Document, ...}>
     */
    public function get(int|string $clientId, int|string $documentId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/clients/natural_persons/' . rawurlencode((string) $clientId) . '/documents/' . rawurlencode((string) $documentId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать документ клиента физ. лица
     * @param int|string $documentId Path parameter document_id.
     * @param array{document_type: int|numeric-string, series_number: string, issued_by?: string, issued_date?: string, code_deelementaryment?: string, note?: string, expiration_date?: string|null, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function update(int|string $documentId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PUT',
            path: '/clients/natural_persons/documents/' . rawurlencode((string) $documentId),
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
