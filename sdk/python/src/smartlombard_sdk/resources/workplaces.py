from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject, Workplace, WorkplacesListQuery
from smartlombard_sdk.servers import ApiServer


class Workplaces(Resource):
    def list(self, *, query: dict[str, object] | WorkplacesListQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка филиалов"""
        path = f'/workplaces'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | WorkplacesListQuery | None = None) -> Iterator[Workplace]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='workplaces', next_header='Pagination-NextPage')

    def get(self, workplace_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр данных филиала по ID"""
        path = f'/workplaces/{quote(str(workplace_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)
