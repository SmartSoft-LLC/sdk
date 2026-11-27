from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject, Tariff, TariffsListQuery
from smartlombard_sdk.servers import ApiServer


class Tariffs(Resource):
    def list(self, *, query: dict[str, object] | TariffsListQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка тарифов"""
        path = f'/tariffs'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | TariffsListQuery | None = None) -> Iterator[Tariff]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='tariffs', next_header='Pagination-NextPage')
