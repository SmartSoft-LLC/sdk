from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject
from smartlombard_sdk.servers import ApiServer


class Gems(Resource):
    def list(self, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Метод позволяет получить справочники для добавления драгоценных камней."""
        path = f'/pawn_goods/jewelry_gems'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=False)

    def get(self, pawn_good_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Метод позволяет получить данные драгоценных камней по ID имущества (Ювелирного изделия)."""
        path = f'/pawn_goods/{quote(str(pawn_good_id), safe="")}/jewelry_gems'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=False)
