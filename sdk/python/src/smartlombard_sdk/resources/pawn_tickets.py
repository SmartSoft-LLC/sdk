from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import JsonObject, PawnTicket, PawnTicketListResponse, PawnTicketResponse, PawnTicketsListQuery
from smartlombard_sdk.servers import ApiServer


class PawnTickets(Resource):
    def list(self, *, query: dict[str, object] | PawnTicketsListQuery | None = None) -> ApiResponse[PawnTicketListResponse]:
        """Просмотр списка залоговых билетов"""
        path = f'/pawn_tickets'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | PawnTicketsListQuery | None = None) -> Iterator[PawnTicket]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='pawn_tickets', next_header='Pagination-NextPage')

    def get(self, pawn_ticket_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[PawnTicketResponse]:
        """Просмотр данных залогового билета по ID"""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def goods(self, pawn_ticket_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка залоговых имуществ по ID залогового билета."""
        path = f'/pawn_tickets/{quote(str(pawn_ticket_id), safe="")}/pawn_goods'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)
