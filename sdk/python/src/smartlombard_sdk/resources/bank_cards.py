from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import BankCardsCreateResult, BankCardsUpdateResult, JsonObject
from smartlombard_sdk.servers import ApiServer


class BankCards(Resource):
    def list(self, client_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка банковских карт по ID клиента"""
        path = f'/clients/natural_persons/{quote(str(client_id), safe="")}/bank_cards'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def create(self, client_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[BankCardsCreateResult]:
        """Метод позволяет добавлять банковские карты клиенту физ. лицо"""
        path = f'/clients/natural_persons/{quote(str(client_id), safe="")}/bank_cards'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def get(self, client_id: str | int, bank_card_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр данных банковских карт по ID кары и ID клиента"""
        path = f'/clients/natural_persons/{quote(str(client_id), safe="")}/bank_cards/{quote(str(bank_card_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def update(self, bank_card_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[BankCardsUpdateResult]:
        """Метод позволяет обновлять данные банковской карты клиента юр. лица"""
        path = f'/clients/natural_persons/bank_card/{quote(str(bank_card_id), safe="")}'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)
