from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import Account, AccountsListQuery, JsonObject
from smartlombard_sdk.servers import ApiServer


class Accounts(Resource):
    def list(self, *, query: dict[str, object] | AccountsListQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка сотрудников"""
        path = f'/accounts'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=False)

    def iterate(self, *, query: dict[str, object] | AccountsListQuery | None = None) -> Iterator[Account]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='accounts', next_header='Pagination-NextPage')

    def get(self, account_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр данных сотрудника по ID."""
        path = f'/accounts/{quote(str(account_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=False)
