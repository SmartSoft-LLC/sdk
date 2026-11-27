from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import Contract, JsonObject, NaturalPerson, NaturalPersonEdit, NaturalPersonResponse, NaturalPersonsContractsQuery, NaturalPersonsCreateResult, NaturalPersonsListQuery, NaturalPersonsListResponse, NaturalPersonsUpdateResult
from smartlombard_sdk.servers import ApiServer


class NaturalPersons(Resource):
    def list(self, *, query: dict[str, object] | NaturalPersonsListQuery | None = None) -> ApiResponse[NaturalPersonsListResponse]:
        """Просмотр списка клиентов физ. лиц"""
        path = f'/clients/natural_persons'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | NaturalPersonsListQuery | None = None) -> Iterator[NaturalPerson]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='clients_natural_persons', next_header='Pagination-NextPage')

    def create(self, body: JsonObject | NaturalPersonEdit, *, query: dict[str, object] | None = None) -> ApiResponse[NaturalPersonsCreateResult]:
        """Метод позволяет добавить клиента физ. лица"""
        path = f'/clients/natural_persons'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def get(self, client_natural_person_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[NaturalPersonResponse]:
        """Просмотр данных клиента физ. лица по ID"""
        path = f'/clients/natural_persons/{quote(str(client_natural_person_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def bonuses_history(self, client_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка истории начисления/списания бонусов"""
        path = f'/clients/natural_persons/{quote(str(client_id), safe="")}/bonuses_history'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def update(self, client_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[NaturalPersonsUpdateResult]:
        """Метод позволяет обновлять данные клиента физ. лицо"""
        path = f'/clients/natural_persons/{quote(str(client_id), safe="")}'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def contracts(self, client_id: str | int, *, query: dict[str, object] | NaturalPersonsContractsQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр договоров клиентов физ. лиц"""
        path = f'/clients/natural_persons/{quote(str(client_id), safe="")}/contracts'
        return self._call('GET', path, query=query, body=None, server=ApiServer.GOODS, authenticated=True)

    def iterate_contracts(self, client_id: str | int, *, query: dict[str, object] | NaturalPersonsContractsQuery | None = None) -> Iterator[Contract]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(lambda *, query: self.contracts(client_id, query=query), query=query, mode='offset', result_key='contracts', next_header=None)
