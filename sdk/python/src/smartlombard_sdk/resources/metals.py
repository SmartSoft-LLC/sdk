from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject, Metal, MetalsListQuery
from smartlombard_sdk.servers import ApiServer


class Metals(Resource):
    def list(self, *, query: dict[str, object] | MetalsListQuery | None = None) -> ApiResponse[JsonObject]:
        """Метод позволяет получить список ID и наименования драгоценных металлов."""
        path = f'/metals'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | MetalsListQuery | None = None) -> Iterator[Metal]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='metals', next_header='Pagination-NextPage')

    def standards(self, metal_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Метод позволяет получить список ID и наименований проб по ID металла"""
        path = f'/metals/{quote(str(metal_id), safe="")}/metals_standarts'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)
