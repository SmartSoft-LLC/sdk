from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject, Operation, OperationsCreateAdditionalResult, OperationsCreateBuyoutResult, OperationsCreatePartialBuyoutPawnGoodResult, OperationsCreatePartialBuyoutResult, OperationsCreatePawnResult, OperationsCreateProlongationResult, OperationsCreateRepledgeResult, OperationsCreateSellRealizationResult, OperationsCreateSendRealizationResult, OperationsCreateWithdrawResult, OperationsListQuery, OperationsUpdateAdditionalResult, OperationsUpdateBuyoutResult, OperationsUpdatePartialBuyoutPawnGoodResult, OperationsUpdatePartialBuyoutResult, OperationsUpdatePawnResult, OperationsUpdateProlongationResult, OperationsUpdateRepledgeResult, OperationsUpdateSellRealizationResult, OperationsUpdateSendRealizationResult, OperationsUpdateWithdrawResult
from smartlombard_sdk.servers import ApiServer


class Operations(Resource):
    def list(self, *, query: dict[str, object] | OperationsListQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка операций"""
        path = f'/operations'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | OperationsListQuery | None = None) -> Iterator[Operation]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='operations', next_header='Pagination-NextPage')

    def get(self, operation_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр данных операции по ID."""
        path = f'/operations/{quote(str(operation_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def create_pawn(self, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreatePawnResult]:
        """Метод позволяет добавить операцию залог и залоговый билет."""
        path = f'/pawn_tickets/operations'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_pawn(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdatePawnResult]:
        """Метод позволяет редактировать последнюю операцию 'Залог' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def create_prolongation(self, pawn_ticket_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreateProlongationResult]:
        """Метод позволяет добавить операцию 'Продление' по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/operations/prolongations'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_prolongation(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdateProlongationResult]:
        """Метод позволяет редактировать последнюю операцию 'Продление' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}/prolongations'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def create_repledge(self, pawn_ticket_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreateRepledgeResult]:
        """Метод позволяет добавить операцию 'Перезалог' по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/operations/repledges'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_repledge(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdateRepledgeResult]:
        """Метод позволяет редактировать последнюю операцию 'Перезалог' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}/repledges'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def create_additional(self, pawn_ticket_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreateAdditionalResult]:
        """Метод позволяет добавить операцию 'Добор' по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/operations/additionals'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_additional(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdateAdditionalResult]:
        """Метод позволяет редактировать последнюю операцию 'Добор' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}/additionals'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def create_partial_buyout(self, pawn_ticket_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreatePartialBuyoutResult]:
        """Метод позволяет добавить операцию 'Частичный выкуп' по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/operations/partial_buyout'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_partial_buyout(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdatePartialBuyoutResult]:
        """Метод позволяет редактировать последнюю операцию 'Частичный выкуп' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}/partial_buyout'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def create_partial_buyout_pawn_good(self, pawn_ticket_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreatePartialBuyoutPawnGoodResult]:
        """Метод позволяет добавить операцию 'Частичный выкуп имущества' по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/operations/partial_buyout_pawn_good'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_partial_buyout_pawn_good(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdatePartialBuyoutPawnGoodResult]:
        """Метод позволяет редактировать последнюю операцию 'Частичный выкуп имущества' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}/partial_buyout_pawn_good'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def create_buyout(self, pawn_ticket_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreateBuyoutResult]:
        """Метод позволяет добавить операцию 'Выкуп' по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/operations/buyouts'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_buyout(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdateBuyoutResult]:
        """Метод позволяет редактировать последнюю операцию 'Выкуп' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}/buyouts'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def create_send_realization(self, pawn_ticket_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreateSendRealizationResult]:
        """Метод позволяет добавить операцию 'Отправка на реализацию' по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/operations/send_realization'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_send_realization(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdateSendRealizationResult]:
        """Метод позволяет редактировать последнюю операцию 'Отправка на реализацию' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}/send_realization'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def create_sell_realization(self, pawn_ticket_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreateSellRealizationResult]:
        """Метод позволяет добавить операцию 'Реализация' по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/operations/sell_realization'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_sell_realization(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdateSellRealizationResult]:
        """Метод позволяет редактировать последнюю операцию 'Реализация' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}/sell_realization'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def create_withdraw(self, pawn_ticket_id: str | int, pawn_good_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsCreateWithdrawResult]:
        """Метод позволяет добавить операцию 'Изъятие' по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/pawn_goods/{quote(str(pawn_good_id), safe="")}/operations/withdraw'
        return self._call('POST', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)

    def update_withdraw(self, operation_id: str | int, body: JsonObject, *, query: dict[str, object] | None = None) -> ApiResponse[OperationsUpdateWithdrawResult]:
        """Метод позволяет редактировать операцию 'Изъятие' в залоговом билете, по ID."""
        path = f'/pawn_tickets/operations/{quote(str(operation_id), safe="")}/withdraw'
        return self._call('PUT', path, query=query, body=body, server=ApiServer.EXCHANGE, authenticated=True)
