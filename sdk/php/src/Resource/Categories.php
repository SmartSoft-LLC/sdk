<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type Category from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type JuniorSubcategory from \SmartLombard\Sdk\ApiModels
 * @phpstan-import-type Subcategory from \SmartLombard\Sdk\ApiModels
 */
final class Categories extends Resource
{
    /**
     * Просмотр списка категорий верхнего уровня.
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, ...} $query Query parameters.
     * @return ApiResponse<array{categories?: list<Category>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/categories',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['categories']);
    }

    /**
     * Просмотр списка подкатегорий по ID родительской категори верхнего уровня.
     * @param int|string $categoryId Path parameter category_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{subcategories?: list<Subcategory>, ...}>
     */
    public function subcategories(int|string $categoryId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/subcategories/' . rawurlencode((string) $categoryId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Просмотр списка младших подкатегорий по ID родительских категорий верхнего уровня.
     * @param int|string $categoryId Path parameter category_id.
     * @param int|string $subcategoryId Path parameter subcategory_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{junior_subcategories?: list<JuniorSubcategory>, ...}>
     */
    public function juniorSubcategories(int|string $categoryId, int|string $subcategoryId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/junior_subcategories/' . rawurlencode((string) $categoryId) . '/' . rawurlencode((string) $subcategoryId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
