from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject, StoragesListQuery
from smartlombard_sdk.servers import ApiServer


class Storages(Resource):
    def list(self, workplace_id: str | int, *, query: dict[str, object] | StoragesListQuery | None = None) -> ApiResponse[JsonObject]:
        """Метод позволяет получить все места хранения по ID филиаила"""
        path = f'/storage_places'
        query = dict(query or {})
        query['workplace_id'] = workplace_id
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)
