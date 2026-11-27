from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import CashCloseResult, CashOpenResult, JsonObject
from smartlombard_sdk.servers import ApiServer


class Cash(Resource):
    def open(self, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[CashOpenResult]:
        """Метод позволяет открыть смену"""
        path = f'/cash/open'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def close(self, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[CashCloseResult]:
        """Метод позволяет закрыть смену"""
        path = f'/cash/close'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)
