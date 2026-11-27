<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type DocumentTypes from \SmartLombard\Sdk\ApiModels
 */
final class DocumentTypes extends Resource
{
    /**
     * Метод позволяет получить список ID, наименований типов документов
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{document_types?: list<DocumentTypes>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/document_types',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
