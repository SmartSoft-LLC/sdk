<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type AnswerGem from \SmartLombard\Sdk\ApiModels
 */
final class Gems extends Resource
{
    /**
     * Метод позволяет получить справочники для добавления драгоценных камней.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{measures_units?: list<array{measure_unit_id?: int|numeric-string, measure_unit_title?: string}>, gems_types?: list<array{type_id?: int|numeric-string, type_title?: string, cut_type?: list<array{cut_type_id?: int|numeric-string, cut_type_title?: string}>, color_group?: list<array{color_group_id?: int|numeric-string, color_group_title?: string}>, purity_group?: list<array{purity_group_id?: int|numeric-string, purity_group_title?: string}>}>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/pawn_goods/jewelry_gems',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: false,
            multipart: false,
        );
    }

    /**
     * Метод позволяет получить данные драгоценных камней по ID имущества (Ювелирного изделия).
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{jewelry_gems?: list<AnswerGem>, ...}>
     */
    public function get(int|string $pawnGoodId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/jewelry_gems',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: false,
            multipart: false,
        );
    }

}
