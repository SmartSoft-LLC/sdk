from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import ElementaryOperation, ElementaryOperationsListQuery, JsonObject
from smartlombard_sdk.servers import ApiServer


class ElementaryOperations(Resource):
    def list(self, *, query: dict[str, object] | ElementaryOperationsListQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка элементарных операций"""
        path = f'/elementary_operations'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | ElementaryOperationsListQuery | None = None) -> Iterator[ElementaryOperation]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='operations', next_header='Pagination-NextPage')

    def get(self, operation_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр данных элементарной операции по ID"""
        path = f'/elementary_operations/{quote(str(operation_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)
