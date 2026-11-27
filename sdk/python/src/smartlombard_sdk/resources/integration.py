from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject
from smartlombard_sdk.servers import ApiServer


class Integration(Resource):
    def status(self, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Проверка работоспособности интеграции"""
        path = f'/status'
        return self._call('POST', path, query=query, body=None, server=ApiServer.STATUS, authenticated=False)
