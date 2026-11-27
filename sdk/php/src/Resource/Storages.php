<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type StoragePlaces from \SmartLombard\Sdk\ApiModels
 */
final class Storages extends Resource
{
    /**
     * Метод позволяет получить все места хранения по ID филиаила
     * @param int|string $workplaceId Query parameter workplace_id.
     * @param array{workplace_id?: int|numeric-string, ...} $query Query parameters.
     * @return ApiResponse<array{storage_places?: list<StoragePlaces>, ...}>
     */
    public function list(int|string $workplaceId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/storage_places',
            query: ['workplace_id' => $workplaceId] + $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
