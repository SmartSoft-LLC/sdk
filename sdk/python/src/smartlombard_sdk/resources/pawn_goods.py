from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject, PawnGood, PawnGoodsListQuery, PawnGoodsUpdateClothesResult, PawnGoodsUpdateHomeApplianceResult, PawnGoodsUpdateJewelryResult, PawnGoodsUpdateKidsClothesResult, PawnGoodsUpdateLaptopNetbookResult, PawnGoodsUpdatePcComponentResult, PawnGoodsUpdatePhoneResult, PawnGoodsUpdatePhotoEquipResult, PawnGoodsUpdateResult, PawnGoodsUpdateTabletEbookResult, PawnGoodsUpdateToolResult, PawnGoodsUpdateTvVideoResult, PawnGoodsUpdateVehicleResult, PawnGoodsUpdateWatchResult
from smartlombard_sdk.servers import ApiServer


class PawnGoods(Resource):
    def list(self, *, query: dict[str, object] | PawnGoodsListQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка залоговых имуществ"""
        path = f'/pawn_goods'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | PawnGoodsListQuery | None = None) -> Iterator[PawnGood]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='pawn_goods', next_header='Pagination-NextPage')

    def get(self, pawn_good_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр данных залогового имущества по ID"""
        path = f'/pawn_goods/{quote(str(pawn_good_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def update(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateResult]:
        """Метод позволяет редактировать данные залогового имущества по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_jewelry(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateJewelryResult]:
        """Метод позволяет редактировать данные имущества Ювелирного изделия по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/jewelry'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_vehicle(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateVehicleResult]:
        """Метод позволяет редактировать данные залогового имущества Транспортного средства по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/vehicle'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_phone(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdatePhoneResult]:
        """Метод позволяет редактировать данные залогового имущества Мобильного телефона по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/phone'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_tablet_ebook(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateTabletEbookResult]:
        """Метод позволяет редактировать данные залогового имущества Планшеты и электронные книги по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/tablet_ebook'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_tv_video(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateTvVideoResult]:
        """Метод позволяет редактировать данные залогового имущества ТВ и видеотехника по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/tv_video'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_watch(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateWatchResult]:
        """Метод позволяет редактировать данные залогового имущества Часы по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/watch'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_photo_equip(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdatePhotoEquipResult]:
        """Метод позволяет редактировать данные залогового имущества Фототехника по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/photo_equip'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_pc_component(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdatePcComponentResult]:
        """Метод позволяет редактировать данные залогового имущества Товары для компьютера по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/pc_component'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_laptop_netbook(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateLaptopNetbookResult]:
        """Метод позволяет редактировать данные залогового имущества Ноутбуки и нетбуки по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/laptop_netbook'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_home_appliance(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateHomeApplianceResult]:
        """Метод позволяет редактировать данные залогового имущества Техника для дома по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/home_appliance'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_tool(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateToolResult]:
        """Метод позволяет редактировать данные залогового имущества Инструментов по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/tool'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_clothes(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateClothesResult]:
        """Метод позволяет редактировать данные залогового имущества Одежды по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/clothes'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_kids_clothes(self, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[PawnGoodsUpdateKidsClothesResult]:
        """Метод позволяет редактировать данные залогового имущества Одежда для детей по ID"""
        path = f'/pawn_tickets/pawn_goods/{quote(str(pawn_good_id), safe="")}/kids_clothes'
        return self._call('PATCH', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)
