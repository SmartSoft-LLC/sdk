<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type AdChannels from \SmartLombard\Sdk\ApiModels
 */
final class AdChannels extends Resource
{
    /**
     * Метод позволяет получить список ID и наименований рекламных каналов
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{ad_channels?: list<AdChannels>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/ad_channels',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
