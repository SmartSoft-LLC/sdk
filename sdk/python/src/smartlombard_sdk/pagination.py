from __future__ import annotations

from collections.abc import Callable, Iterator, Mapping
import json
from typing import Any

from smartlombard_sdk.exceptions import ApiException
from smartlombard_sdk.models import ApiResponse

_MAX_PAGE_REQUESTS = 10_000


class PaginationError(ValueError):
    """The API returned pagination metadata that cannot be followed safely."""


def _empty_list_response(response: ApiResponse, mode: str) -> bool:
    status = response.http_response.status_code
    data = response.data
    if status == 204:
        return True
    code = data.get('http_code')
    if status == 200 and data.get('status') is False and _code_equals(code, 204):
        return True
    errors = data.get('error')
    return (mode == 'page' and status == 412 and data.get('status') is False
            and _code_equals(code, 412)
            and isinstance(errors, list) and len(errors) == 1
            and isinstance(errors[0], dict) and errors[0].get('field') == 'page'
            and errors[0].get('message') == 'Значение поля превышает максимальное количество страниц: 0')


def _code_equals(code: object, expected: int) -> bool:
    return (type(code) in (int, float) and code == expected) or code == str(expected)


def iterate_pages(
    fetch: Callable[..., ApiResponse],
    *,
    query: Mapping[str, object] | None,
    mode: str,
    result_key: str | tuple[str, ...],
    next_header: str | None,
) -> Iterator[dict[str, Any]]:
    """Yield records lazily, raising PaginationError after 10,000 page requests."""
    if mode not in {'page', 'offset'}:
        raise ValueError(f'Unsupported pagination mode: {mode}')
    if not result_key:
        raise ValueError('A result key is required.')
    params = dict(query or {})
    size = params.get('limit', 20)
    if isinstance(size, bool) or not isinstance(size, int) or not 1 <= size <= 100:
        raise ValueError('Pagination limit must be an integer between 1 and 100.')
    params['limit'] = size
    field = mode
    current = params.get(field, 1 if mode == 'page' else 0)
    if isinstance(current, bool) or not isinstance(current, int) or current < 0 or (mode == 'page' and current < 1):
        raise ValueError(f'Pagination {field} must be a valid non-negative integer.')
    previous_page: str | None = None
    requests = 0
    while True:
        if requests >= _MAX_PAGE_REQUESTS:
            raise PaginationError('Pagination exceeded the 10,000-page safety limit.')
        requests += 1
        request_query = dict(params)
        request_query[field] = current
        try:
            response = fetch(query=request_query)
        except ApiException as exc:
            if _empty_list_response(exc.response, mode):
                return
            raise
        if _empty_list_response(response, mode):
            return
        result = response.result()
        records: Any = result
        for key in (result_key,) if isinstance(result_key, str) else result_key:
            records = records.get(key) if isinstance(records, dict) else None
        if not isinstance(records, list):
            raise PaginationError(f'Expected result.{result_key} to be a list.')
        if not records:
            return
        if any(not isinstance(record, dict) for record in records):
            raise PaginationError(f'Expected every result.{result_key} item to be an object.')
        if mode == 'offset':
            # Снимок до выдачи записей сохраняет JSON-типы и не зависит от изменений потребителя.
            page = json.dumps(records, sort_keys=True, ensure_ascii=False, separators=(',', ':'))
            if previous_page == page:
                raise PaginationError('The API repeated an offset page; stopping to avoid an endless iteration.')
            previous_page = page
        yield from records
        if mode == 'page':
            raw_next = response.http_response.headers.get(next_header or '')
            if raw_next is None or raw_next == '':
                return
            if not raw_next.isascii() or not raw_next.isdecimal():
                raise PaginationError(f'Invalid {next_header} header: {raw_next!r}.')
            try:
                next_value = int(raw_next)
            except ValueError as exc:
                raise PaginationError(f'Invalid {next_header} header: page number is too large.') from exc
            if next_value <= current:
                raise PaginationError(f'{next_header} must advance beyond page {current}.')
            current = next_value
        else:
            if len(records) < size:
                return
            current += len(records)
