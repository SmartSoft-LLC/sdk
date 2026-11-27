from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import CategoriesListQuery, Category, JsonObject
from smartlombard_sdk.servers import ApiServer


class Categories(Resource):
    def list(self, *, query: dict[str, object] | CategoriesListQuery | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка категорий верхнего уровня."""
        path = f'/categories'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def iterate(self, *, query: dict[str, object] | CategoriesListQuery | None = None) -> Iterator[Category]:
        """Yield list records page by page when iteration requests them."""
        yield from iterate_pages(self.list, query=query, mode='page', result_key='categories', next_header='Pagination-NextPage')

    def subcategories(self, category_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка подкатегорий по ID родительской категори верхнего уровня."""
        path = f'/subcategories/{quote(str(category_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def junior_subcategories(self, category_id: str | int, subcategory_id: str | int, *, query: dict[str, object] | None = None) -> ApiResponse[JsonObject]:
        """Просмотр списка младших подкатегорий по ID родительских категорий верхнего уровня."""
        path = f'/junior_subcategories/{quote(str(category_id), safe="")}/{quote(str(subcategory_id), safe="")}'
        return self._call('GET', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)
