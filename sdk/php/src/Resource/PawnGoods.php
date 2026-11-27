<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;

/**
 * @phpstan-import-type PawnGood from \SmartLombard\Sdk\ApiModels
 */
final class PawnGoods extends Resource
{
    /**
     * Просмотр списка залоговых имуществ
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, category_id?: int|numeric-string, workplace_id?: int|numeric-string, status?: list<1|2|3|4|5|6|7|8>, ...} $query Query parameters.
     * @return ApiResponse<array{pawn_goods?: list<PawnGood>, ...}>
     */
    public function list(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/pawn_goods',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Lazily yields responses from successive pages returned by list().
     * @param array{page?: int|numeric-string, limit?: int|numeric-string, category_id?: int|numeric-string, workplace_id?: int|numeric-string, status?: list<1|2|3|4|5|6|7|8>, ...} $query Query parameters.
     * @return \Generator<int, ApiResponse>
     */
    public function iterateList(array $query = []): \Generator
    {
        return $this->paginate(fn (array $next): ApiResponse => $this->list($next), $query, 'page', ['pawn_goods']);
    }

    /**
     * Просмотр данных залогового имущества по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{pawn_good?: PawnGood, ...}>
     */
    public function get(int|string $pawnGoodId, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'GET',
            path: '/pawn_goods/' . rawurlencode((string) $pawnGoodId),
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{category_id?: int|numeric-string, subcategory_id?: int|numeric-string, junior_subcategory_id?: int|numeric-string, name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, description?: string, comment?: string, length?: string, width?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function update(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId),
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные имущества Ювелирного изделия по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{subcategory_id?: int|numeric-string, junior_subcategory_id?: int|numeric-string, name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, uin?: string, size?: int|float|numeric-string, manufacturer?: string, dm_code?: 1|2, metal_id?: int|numeric-string, metal_standart_id?: int|numeric-string, product_type?: 1|2, weight?: int|float|numeric-string, weight_inserts?: int|float|numeric-string, estimate_inserts?: int|numeric-string, color?: string, gender?: 1|2|3|4, strap_type?: string, mechanism?: 1|2|3|4, brand?: string, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateJewelry(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/jewelry',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Транспортного средства по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{subcategory_id?: int|numeric-string, junior_subcategory_id?: int|numeric-string, name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, product_year?: int|numeric-string, vin?: string, body_color?: string, reg_number?: string, engine_model_number?: string, engine_volume?: int|numeric-string, chassis_number?: string, trailer_number?: string, mileage?: int|numeric-string, pts_number?: string, pts_issued_by?: string, pts_issued_date?: string, sts_number?: string, sts_issued_by?: string, sts_issued_date?: string, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateVehicle(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/vehicle',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Мобильного телефона по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{subcategory_id?: int|numeric-string, name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, brand?: string, device_model?: string, memory_size?: string, color?: string, ram_size?: string, screen_condition_id?: 1|2|3|4|5|6|7, case_condition_id?: 1|2|3|4|5|6|7|8, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updatePhone(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/phone',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Планшеты и электронные книги по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, brand?: string, device_model?: string, memory_size?: string, sim_slot?: string, color?: string, ram_size?: string, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateTabletEbook(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/tablet_ebook',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества ТВ и видеотехника по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, brand?: string, device_model?: string, device_work?: int|numeric-string, screen_flaws_id?: list<1|2|3|4|5|6|7|8|9|10|11|12>, case_flaws_id?: list<1|2|3|4|5|6>, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateTvVideo(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/tv_video',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Часы по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, brand?: string, gender?: 1|2|3|4, color?: string, strap_type?: string, mechanism?: 1|2|3|4, device_work?: 1|2, akb?: int|numeric-string, screen_flaws_id?: list<1|2|3|4|5|6|7|8>, case_flaws_id?: list<1|2|3|4|5|6|7|8>, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateWatch(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/watch',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Фототехника по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{device_work?: int|numeric-string, screen_flaws_id?: list<int|numeric-string>, case_flaws_id?: list<int|numeric-string>, name?: string, estimate_price?: int|float|numeric-string, serial_number?: string, storage_id?: int|numeric-string, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updatePhotoEquip(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/photo_equip',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Товары для компьютера по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{brand?: string, device_model?: string, name?: string, estimate_price?: int|float|numeric-string, serial_number?: string, storage_id?: int|numeric-string, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updatePcComponent(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/pc_component',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Ноутбуки и нетбуки по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, device_work?: 1|2, akb_hours?: 1|2, keyboard_layout?: 1|2, screen_condition_id?: 1|2|3|4|5|6|7|8|9|10|11, case_condition_id?: 1|2|3|4|5|6|7|8|9|10, keyboad_condition_id?: 1|2|3|4|5|6, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateLaptopNetbook(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/laptop_netbook',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Техника для дома по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, brand?: string, model?: string, device_work?: int|numeric-string, useful_life?: int|numeric-string, warranty?: int|numeric-string, case_flaws_id?: list<int|numeric-string>, description?: string, comment?: string} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateHomeAppliance(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/home_appliance',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Инструментов по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, device_type?: string, brand?: string, device_model?: string, power_type?: string, battery_voltage?: string, description?: string, comment?: string}|array{name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, tool_type_id?: 1|2, brand?: string, cartridge_type_id?: 1|2|3|4|5|6|7, modes?: string, power_type_id?: 1|2, description?: string, comment?: string}|array{name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, tool_type_id?: 1|2, brand?: string, device_model?: string, disc_diameter?: string, power_type?: string, grinding_tool_type_id?: 1|2|3|4|5|6|7|8, description?: string, comment?: string}|array{name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, brand?: string, description?: string, comment?: string} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateTool(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/tool',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Одежды по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{subcategory_id?: int|numeric-string, name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, brand?: string, clothes_size?: string, shoes_type_id?: int|numeric-string, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateClothes(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/clothes',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Метод позволяет редактировать данные залогового имущества Одежда для детей по ID
     * @param int|string $pawnGoodId Path parameter pawn_good_id.
     * @param array{subcategory_id?: int|numeric-string, name?: string, estimate_price?: int|float|numeric-string, storage_id?: int|numeric-string, serial_number?: string, brand?: string, clothes_size?: string, shoes_type_id?: int|numeric-string, description?: string, comment?: string, ...} $body Request body.
     * @param array{...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function updateKidsClothes(int|string $pawnGoodId, array $body, array $query = []): ApiResponse
    {
        return $this->call(
            method: 'PATCH',
            path: '/pawn_tickets/pawn_goods/' . rawurlencode((string) $pawnGoodId) . '/kids_clothes',
            query: $query,
            body: $body,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

}
