from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import ClientDocumentsCreateResult, ClientDocumentsUpdateResult, DocumentEdit, JsonObject
from smartlombard_sdk.servers import ApiServer


class ClientDocuments(Resource):
    def list(self, client_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка документов по ID клиента"""
        path = f'/clients/natural_persons/{quote(str(client_id), safe="")}/documents'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def create(self, client_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[ClientDocumentsCreateResult]:
        """Метод позволяет добавлять документы клиента физ. лицо"""
        path = f'/clients/natural_persons/{quote(str(client_id), safe="")}/documents'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def get(self, client_id: str | int, document_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр данных документа по ID документа и ID клиента"""
        path = f'/clients/natural_persons/{quote(str(client_id), safe="")}/documents/{quote(str(document_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def update(self, document_id: str | int, body: JsonObject | DocumentEdit, *, query: dict[str, object] | None = None) -> ApiResponse[ClientDocumentsUpdateResult]:
        """Метод позволяет редактировать документ клиента физ. лица"""
        path = f'/clients/natural_persons/documents/{quote(str(document_id), safe="")}'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)
