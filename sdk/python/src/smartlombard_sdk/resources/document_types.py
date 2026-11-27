from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject
from smartlombard_sdk.servers import ApiServer


class DocumentTypes(Resource):
    def list(self, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Метод позволяет получить список ID, наименований типов документов"""
        path = f'/document_types'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)
