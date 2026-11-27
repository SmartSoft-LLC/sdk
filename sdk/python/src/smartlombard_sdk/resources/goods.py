from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import Good, GoodsListQuery, GoodsListResponse, JsonObject
from smartlombard_sdk.servers import ApiServer


class Goods(Resource):
    def list(self, *, query: dict[str, object] | GoodsListQuery | None = None) -> ApiResponse[GoodsListResponse]:
        """Просмотр товаров"""
        path = f'/goods'
        return self._call('GET', path, query=query, body=None, server=ApiServer.GOODS, authenticated=True)

    def iterate(self, *, query: dict[str, object] | GoodsListQuery | None = None) -> Iterator[Good]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='offset', result_key='goods', next_header=None)
