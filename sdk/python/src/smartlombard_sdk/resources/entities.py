from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import EntitiesListQuery, Entity, JsonObject
from smartlombard_sdk.servers import ApiServer


class Entities(Resource):
    def list(self, *, query: dict[str, object] | EntitiesListQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка юр. лиц филиалов (не клиентов)"""
        path = f'/entities'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | EntitiesListQuery | None = None) -> Iterator[Entity]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='entities', next_header='Pagination-NextPage')

    def get(self, entity_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр данных юр. лица филиала (не клиента) по ID"""
        path = f'/entities/{quote(str(entity_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)
