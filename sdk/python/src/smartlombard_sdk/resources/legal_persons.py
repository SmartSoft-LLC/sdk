from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import Contract, JsonObject, LegalPerson, LegalPersonEdit, LegalPersonsContractsQuery, LegalPersonsCreateResult, LegalPersonsListQuery, LegalPersonsUpdateResult
from smartlombard_sdk.servers import ApiServer


class LegalPersons(Resource):
    def list(self, *, query: dict[str, object] | LegalPersonsListQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка клиентов юр. лиц"""
        path = f'/clients/legal_persons'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | LegalPersonsListQuery | None = None) -> Iterator[LegalPerson]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='clients_legal_persons', next_header='Pagination-NextPage')

    def create(self, body: JsonObject | LegalPersonEdit, *, query: dict[str, object] | None = None) -> ApiResponse[LegalPersonsCreateResult]:
        """Метод позволяет добавить клиента юр. лица"""
        path = f'/clients/legal_persons'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def get(self, client_legal_person_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр данных клиента юр.лица по ID"""
        path = f'/clients/legal_persons/{quote(str(client_legal_person_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def update(self, client_legal_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[LegalPersonsUpdateResult]:
        """Метод позволяет обновлять данные клиента юр. лица"""
        path = f'/clients/legal_persons/{quote(str(client_legal_id), safe="")}'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def contracts(self, client_id: str | int, *, query: dict[str, object] | LegalPersonsContractsQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр договоров клиентов юр. лиц"""
        path = f'/clients/legal_persons/{quote(str(client_id), safe="")}/contracts'
        return self._call('GET', path, query=query, body=None, server=ApiServer.GOODS, authenticated=True)

    def iterate_contracts(self, client_id: str | int, *, query: dict[str, object] | LegalPersonsContractsQuery | None = None) -> Iterator[Contract]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(lambda *, query: self.contracts(client_id, query=query), query=query, mode='offset', result_key='contracts', next_header=None)
