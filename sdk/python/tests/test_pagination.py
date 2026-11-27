from __future__ import annotations

import io
import sys
from collections.abc import Iterator

import httpx
import pytest

from smartlombard_sdk import ApiException, Client
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import PaginationError, iterate_pages


def response(records: list[dict], *, next_page: str | None = None) -> ApiResponse:
    headers = {'Pagination-NextPage': next_page.encode('latin-1')} if next_page is not None else {}
    http_response = httpx.Response(200, headers=headers, json={'status': True, 'result': {'items': records}})
    return ApiResponse(http_response.json(), http_response)


def test_page_iteration_is_lazy_and_follows_next_header() -> None:
    requests: list[dict] = []
    replies = [response([{'id': 1}], next_page='3'), response([{'id': 2}])]

    def fetch(*, query):
        requests.append(query)
        return replies.pop(0)

    records = iterate_pages(fetch, query={'limit': 5, 'status': 'open'}, mode='page', result_key='items', next_header='Pagination-NextPage')
    assert isinstance(records, Iterator)
    assert requests == []
    assert next(records) == {'id': 1}
    assert requests == [{'limit': 5, 'status': 'open', 'page': 1}]
    assert list(records) == [{'id': 2}]
    assert requests[-1] == {'limit': 5, 'status': 'open', 'page': 3}


@pytest.mark.parametrize('header', ['not-a-page', ' 2', '-1', '²', '1', '0'])
def test_page_iteration_rejects_invalid_or_nonadvancing_headers(header: str) -> None:
    with pytest.raises(PaginationError):
        list(iterate_pages(lambda **_: response([{'id': 1}], next_page=header), query=None, mode='page', result_key='items', next_header='Pagination-NextPage'))


def test_page_iteration_rejects_header_exceeding_integer_conversion_limit() -> None:
    original_limit = sys.get_int_max_str_digits()
    try:
        sys.set_int_max_str_digits(640)
        records = iterate_pages(lambda **_: response([{'id': 1}], next_page='9' * 641),
                                query=None, mode='page', result_key='items', next_header='Pagination-NextPage')
        with pytest.raises(PaginationError, match='page number is too large'):
            list(records)
    finally:
        sys.set_int_max_str_digits(original_limit)


def test_page_iteration_stops_when_header_is_missing_or_page_empty() -> None:
    assert list(iterate_pages(lambda **_: response([{'id': 1}]), query=None, mode='page', result_key='items', next_header='Pagination-NextPage')) == [{'id': 1}]
    assert list(iterate_pages(lambda **_: response([]), query=None, mode='page', result_key='items', next_header='Pagination-NextPage')) == []


@pytest.mark.parametrize('reply', [
    httpx.Response(204),
    httpx.Response(200, json={'status': False, 'http_code': 204, 'error': {'message': 'empty'}}),
    httpx.Response(200, json={'status': False, 'http_code': '204', 'error': {'message': 'empty'}}),
    httpx.Response(200, json={'status': False, 'http_code': 204.0, 'error': {'message': 'empty'}}),
    httpx.Response(412, json={'status': False, 'http_code': 412, 'error': [
        {'field': 'page', 'message': 'Значение поля превышает максимальное количество страниц: 0'},
    ]}),
    httpx.Response(412, json={'status': False, 'http_code': '412', 'error': [
        {'field': 'page', 'message': 'Значение поля превышает максимальное количество страниц: 0'},
    ]}),
    httpx.Response(412, json={'status': False, 'http_code': 412.0, 'error': [
        {'field': 'page', 'message': 'Значение поля превышает максимальное количество страниц: 0'},
    ]}),
])
def test_generated_iterator_stops_on_empty_api_response(reply: httpx.Response) -> None:
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda _: reply)), access_token='t')
    assert list(client.natural_persons.iterate()) == []
    client.http_client.close()


def test_offset_iterator_stops_on_http_no_content() -> None:
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda _: httpx.Response(204))), access_token='t')
    assert list(client.goods.iterate()) == []
    client.http_client.close()


@pytest.mark.parametrize(('status', 'payload', 'mode'), [
    (200, {'status': False, 'http_code': 400}, 'page'),
    (201, {'status': False, 'http_code': 204}, 'page'),
    (200, {'status': False, 'http_code': 204.9}, 'page'),
    (200, {'status': False, 'http_code': '204.0'}, 'page'),
    (412, {'status': False, 'http_code': 412.9, 'error': [
        {'field': 'page', 'message': 'Значение поля превышает максимальное количество страниц: 0'},
    ]}, 'page'),
    (412, {'status': False, 'http_code': 412, 'error': {'0':
        {'field': 'page', 'message': 'Значение поля превышает максимальное количество страниц: 0'},
    }}, 'page'),
    (412, {'status': False, 'http_code': 204}, 'page'),
    (412, {'status': False, 'http_code': 412, 'error': [
        {'field': 'page', 'message': 'Значение поля превышает максимальное количество страниц: 0'},
    ]}, 'offset'),
    (412, {'status': False, 'http_code': 412, 'error': [
        {'field': 'page', 'message': 'Значение поля превышает максимальное количество страниц: 0'},
        {'field': 'limit', 'message': 'invalid'},
    ]}, 'page'),
    (412, {'status': False, 'http_code': 412, 'error': [
        {'field': 'page', 'message': 'Значение поля превышает максимальное количество страниц: 3'},
    ]}, 'page'),
])
def test_pagination_preserves_other_api_errors(status: int, payload: dict, mode: str) -> None:
    reply = httpx.Response(status, json=payload)
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda _: reply)), access_token='t')
    fetch = client.goods.list if mode == 'offset' else client.natural_persons.list
    with pytest.raises(ApiException):
        list(iterate_pages(fetch, query=None, mode=mode, result_key='items', next_header='Pagination-NextPage'))
    client.http_client.close()


def test_offset_iteration_advances_by_actual_page_size() -> None:
    seen: list[dict] = []

    def fetch(*, query):
        seen.append(query)
        return response([{'id': 1}, {'id': 2}] if len(seen) == 1 else [{'id': 3}])

    assert list(iterate_pages(fetch, query={'limit': 2}, mode='offset', result_key='items', next_header=None)) == [{'id': 1}, {'id': 2}, {'id': 3}]
    assert [item['offset'] for item in seen] == [0, 2]


def test_offset_iteration_detects_repeated_page() -> None:
    def fetch(*, query):
        return response([{'id': 1}, {'id': 2}])

    iterator = iterate_pages(fetch, query={'limit': 2}, mode='offset', result_key='items', next_header=None)
    assert next(iterator) == {'id': 1}
    assert next(iterator) == {'id': 2}
    with pytest.raises(PaginationError, match='repeated'):
        next(iterator)


@pytest.mark.parametrize('mode', ['page', 'offset'])
def test_pagination_stops_before_request_exceeding_safety_limit(mode: str) -> None:
    requests = 0

    def fetch(*, query):
        nonlocal requests
        requests += 1
        return response([{'id': requests}], next_page=str(query[mode] + 1))

    iterator = iterate_pages(fetch, query={'limit': 1}, mode=mode, result_key='items',
                             next_header='Pagination-NextPage')
    for expected in range(1, 10_001):
        assert next(iterator) == {'id': expected}
    assert requests == 10_000
    with pytest.raises(PaginationError, match='10,000-page safety limit'):
        next(iterator)
    assert requests == 10_000


@pytest.mark.parametrize('mode', ['page', 'offset'])
def test_pagination_can_finish_on_last_allowed_request(mode: str, monkeypatch) -> None:
    monkeypatch.setattr('smartlombard_sdk.pagination._MAX_PAGE_REQUESTS', 2)
    requests = 0

    def fetch(*, query):
        nonlocal requests
        requests += 1
        return response([{'id': requests}] if requests == 1 else [],
                        next_page=str(query[mode] + 1))

    assert list(iterate_pages(fetch, query={'limit': 1}, mode=mode, result_key='items',
                              next_header='Pagination-NextPage')) == [{'id': 1}]
    assert requests == 2


def test_offset_snapshot_is_unaffected_by_consumer_mutation_and_key_order() -> None:
    pages = iter([
        [{'id': 1, 'details': {'a': 1, 'b': 2}}],
        [{'details': {'b': 2, 'a': 1}, 'id': 1}],
    ])
    iterator = iterate_pages(lambda **_: response(next(pages)), query={'limit': 1},
                             mode='offset', result_key='items', next_header=None)
    item = next(iterator)
    item['details']['a'] = 3
    item['processed'] = True
    with pytest.raises(PaginationError, match='repeated'):
        next(iterator)


@pytest.mark.parametrize(('first', 'second'), [(False, 0), (True, 1)])
def test_offset_snapshot_distinguishes_boolean_and_number(first: object, second: object) -> None:
    pages = iter([[{'id': 1, 'value': first}], [{'id': 1, 'value': second}], []])
    iterator = iterate_pages(lambda **_: response(next(pages)), query={'limit': 1},
                             mode='offset', result_key='items', next_header=None)
    assert [item['value'] for item in iterator] == [first, second]


@pytest.mark.parametrize('kwargs', [
    {'mode': 'cursor', 'query': None, 'result_key': 'items'},
    {'mode': 'page', 'query': {'page': True}, 'result_key': 'items'},
    {'mode': 'page', 'query': {'page': 0}, 'result_key': 'items'},
    {'mode': 'page', 'query': {'limit': True}, 'result_key': 'items'},
    {'mode': 'page', 'query': {'limit': 0}, 'result_key': 'items'},
    {'mode': 'page', 'query': {'limit': 101}, 'result_key': 'items'},
    {'mode': 'page', 'query': None, 'result_key': ''},
])
def test_pagination_rejects_invalid_options(kwargs: dict) -> None:
    iterator = iterate_pages(lambda **_: response([]), next_header=None, **kwargs)
    with pytest.raises(ValueError):
        next(iterator)


@pytest.mark.parametrize('result', [None, {'other': []}, {'items': 'bad'}, {'items': [1]}])
def test_pagination_rejects_invalid_response_shape(result: object) -> None:
    http_response = httpx.Response(200, json={'status': True})
    api_response = ApiResponse({'result': result}, http_response)
    with pytest.raises(PaginationError):
        next(iterate_pages(lambda **_: api_response, query=None, mode='page', result_key='items', next_header=None))


def test_generated_resource_iterate_and_upload_file(tmp_path) -> None:
    calls: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(request)
        if request.url.path.endswith('/image/upload'):
            return httpx.Response(200, json={'status': True, 'result': {'uploaded': True}})
        return httpx.Response(200, headers={'Pagination-NextPage': ''}, json={'status': True, 'result': {'pawn_tickets': [{'id': 1}]}})

    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(handler)), access_token='t')
    assert list(client.pawn_tickets.iterate()) == [{'id': 1}]
    image = tmp_path / 'image.png'
    png_bytes = b'\x89PNG\r\n\x1a\nexample'
    image.write_bytes(png_bytes)
    client.images.upload_file(image, type='pawn_good', object_id=42)
    upload = calls[-1]
    assert upload.method == 'POST'
    assert str(upload.url.params) == 'type=pawn_good&object_id=42'
    assert upload.headers['content-type'].startswith('multipart/form-data; boundary=')
    assert b'name="file"; filename="image.png"' in upload.content
    assert b'Content-Type: image/png' in upload.content
    assert png_bytes in upload.content
    with io.BytesIO(png_bytes) as stream:
        client.images.upload_file(stream, type='client_avatar', object_id=90, workplace_id=3)
        assert stream.tell() == 0
        assert b'name="file"; filename="upload.png"' in calls[-1].content
        assert str(calls[-1].url.params) == 'type=client_avatar&object_id=90&workplace_id=3'
    client.close()


@pytest.mark.parametrize(('kwargs', 'message'), [
    ({'type': 'unknown', 'object_id': 1}, 'Unsupported image type'),
    ({'type': 'pawn_good', 'object_id': 0}, 'object_id'),
    ({'type': 'client_file', 'object_id': 1}, 'workplace_id is required'),
    ({'type': 'pawn_good', 'object_id': 1, 'workplace_id': 0}, 'workplace_id'),
    ({'type': 'pawn_good', 'object_id': 1, 'filename': '../bad.png'}, 'filename'),
    ({'type': 'pawn_good', 'object_id': 1, 'content_type': 'invalid'}, 'content type'),
])
def test_upload_file_rejects_invalid_metadata(tmp_path, kwargs: dict, message: str) -> None:
    image = tmp_path / 'image.png'
    image.write_bytes(b'\x89PNG\r\n\x1a\nexample')
    client = Client(access_token='t')
    with pytest.raises(ValueError, match=message):
        client.images.upload_file(image, **kwargs)
    client.close()


def test_upload_file_requires_explicit_content_type_for_unknown_stream() -> None:
    stream = io.BytesIO(b'not-an-image')
    client = Client(access_token='t')
    with pytest.raises(ValueError, match='Cannot infer'):
        client.images.upload_file(stream, type='client_file', object_id=7, workplace_id=2)
    assert stream.tell() == 0
    client.close()


def test_upload_file_requires_explicit_content_type_for_nonseekable_stream() -> None:
    class NonSeekable(io.BytesIO):
        def tell(self):
            raise OSError('not seekable')

    client = Client(access_token='t')
    with pytest.raises(ValueError, match='Cannot infer'):
        client.images.upload_file(NonSeekable(b'\x89PNG\r\n\x1a\n'), type='pawn_good', object_id=4)
    client.close()


def test_upload_file_restores_stream_after_sniff_seek_failure() -> None:
    class SeekFailsOnce(io.BytesIO):
        calls = 0

        def seek(self, *args):
            self.calls += 1
            if self.calls == 1:
                raise OSError('temporary seek failure')
            return super().seek(*args)

    stream = SeekFailsOnce(b'\x89PNG\r\n\x1a\n')
    client = Client(access_token='t')
    with pytest.raises(ValueError, match='Cannot infer'):
        client.images.upload_file(stream, type='pawn_good', object_id=3)
    assert stream.tell() == 0
    client.close()


def test_upload_file_tolerates_stream_that_cannot_seek() -> None:
    class CannotSeek(io.BytesIO):
        def seek(self, *args):
            raise OSError('cannot seek')

    client = Client(access_token='t')
    with pytest.raises(ValueError, match='Cannot infer'):
        client.images.upload_file(CannotSeek(b'unknown'), type='pawn_good', object_id=3)
    client.close()


def test_failed_sniff_does_not_consume_nonseekable_stream() -> None:
    class NonSeekable(io.BytesIO):
        def seek(self, *args):
            raise OSError('cannot seek')

    payload = b'%PDF-1.4 example document with a header'
    stream = NonSeekable(payload)
    requests: list[httpx.Request] = []
    http_client = httpx.Client(transport=httpx.MockTransport(
        lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1]
    ))
    client = Client(http_client=http_client, access_token='t')
    with pytest.raises(ValueError, match='Cannot infer'):
        client.images.upload_file(stream, type='client_file', object_id=7, workplace_id=2)
    assert stream.tell() == 0
    assert not requests
    client.images.upload_file(stream, type='client_file', object_id=7, workplace_id=2,
                              filename='scan.pdf', content_type='application/pdf')
    assert payload in requests[0].content
    client.close()
    http_client.close()


def test_upload_file_accepts_explicit_pdf_type_and_preserves_stream_position() -> None:
    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1])), access_token='t')
    with io.BytesIO(b'%PDF-1.4 sample') as stream:
        stream.seek(5)
        client.images.upload_file(stream, type='client_file', object_id=7, workplace_id=2, filename='scan.pdf', content_type='application/pdf')
        assert stream.tell() == 5
    assert b'filename="scan.pdf"' in requests[0].content
    assert b'Content-Type: application/pdf' in requests[0].content
    assert b'1.4 sample' in requests[0].content
    client.close()


@pytest.mark.parametrize(('header', 'mime'), [
    (b'\x89PNG\r\n\x1a\n', 'image/png'),
    (b'\xff\xd8\xff', 'image/jpeg'),
    (b'GIF89a', 'image/gif'),
    (b'RIFF0000WEBP', 'image/webp'),
    (b'%PDF-1.7', 'application/pdf'),
])
def test_upload_file_sniffs_supported_signatures(header: bytes, mime: str) -> None:
    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1])), access_token='t')
    stream = io.BytesIO(header + b'payload')
    client.images.upload_file(stream, type='client_file', object_id=8, workplace_id=4)
    assert stream.tell() == 0
    assert f'Content-Type: {mime}'.encode() in requests[0].content
    client.close()


def test_upload_file_uses_generic_extension_for_explicit_custom_mime() -> None:
    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1])), access_token='t')
    client.images.upload_file(io.BytesIO(b'custom'), type='client_file', object_id=8, workplace_id=4,
                              content_type='application/x-custom')
    assert b'filename="upload.img"' in requests[0].content
    assert b'Content-Type: application/x-custom' in requests[0].content
    client.close()


def test_upload_file_ignores_unrestorable_stream_position_after_request() -> None:
    class CannotRestore(io.BytesIO):
        calls = 0

        def seek(self, *args):
            self.calls += 1
            if self.calls == 4:
                raise OSError('cannot restore after sending')
            return super().seek(*args)

    stream = CannotRestore(b'\x89PNG\r\n\x1a\npayload')
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda _: httpx.Response(200, json={'status': True}))), access_token='t')
    client.images.upload_file(stream, type='pawn_good', object_id=3)
    client.close()


def test_upload_closed_stream_preserves_transport_failure() -> None:
    stream = io.BytesIO(b'upload')

    def fail(request: httpx.Request) -> httpx.Response:
        stream.close()
        raise httpx.ConnectError('transport failure', request=request)

    with httpx.Client(transport=httpx.MockTransport(fail)) as transport:
        client = Client(http_client=transport, access_token='t')
        with pytest.raises(httpx.ConnectError, match='transport failure'):
            client.images.upload_file(stream, type='pawn_good', object_id=3, content_type='text/plain')


@pytest.mark.parametrize(('resource', 'path', 'result_key', 'mode'), [
    ('accounts', '/accounts', 'accounts', 'page'),
    ('categories', '/categories', 'categories', 'page'),
    ('elementary_operations', '/elementary_operations', 'operations', 'page'),
    ('goods', '/goods', 'goods', 'offset'),
    ('legal_persons', '/clients/legal_persons', 'clients_legal_persons', 'page'),
    ('metals', '/metals', 'metals', 'page'),
    ('natural_persons', '/clients/natural_persons', 'clients_natural_persons', 'page'),
    ('operations', '/operations', 'operations', 'page'),
    ('pawn_goods', '/pawn_goods', 'pawn_goods', 'page'),
    ('tariffs', '/tariffs', 'tariffs', 'page'),
    ('workplaces', '/workplaces', 'workplaces', 'page'),
])
def test_generated_iterators_use_the_documented_route_and_pagination(resource: str, path: str, result_key: str, mode: str) -> None:
    requests: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        return httpx.Response(200, json={'status': True, 'result': {result_key: [{'id': 42}]}})

    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(handler)), access_token='t')
    records = list(getattr(client, resource).iterate(query={'limit': 7}))
    assert records == [{'id': 42}]
    assert len(requests) == 1
    assert requests[0].url.path.endswith(path)
    assert requests[0].url.params['limit'] == '7'
    assert requests[0].url.params[mode] == ('0' if mode == 'offset' else '1')
    client.close()


def test_upload_file_sends_bytes_from_current_position_and_restores_it() -> None:
    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(
        lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1]
    )), access_token='t')
    payload = b'\x89PNG\r\n\x1a\npayload'
    stream = io.BytesIO(b'prefix-' + payload)
    stream.seek(7)

    client.images.upload_file(stream, type='pawn_good', object_id=1)

    assert stream.tell() == 7
    assert b'prefix-' not in requests[0].content
    assert payload in requests[0].content
    assert b'Content-Type: image/png' in requests[0].content
    client.close()


@pytest.mark.parametrize(('resource', 'path'), [
    ('natural_persons', '/clients/natural_persons/123/contracts'),
    ('legal_persons', '/clients/legal_persons/123/contracts'),
])
def test_contract_iterators_advance_offset(resource: str, path: str) -> None:
    requests: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        page = int(request.url.params['offset'])
        return httpx.Response(200, json={'result': {'contracts': [{'id': page}]}})

    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(handler)), access_token='t')
    iterator = getattr(client, resource).iterate_contracts(123, query={'limit': 1})
    assert not requests
    assert next(iterator) == {'id': 0}
    assert next(iterator) == {'id': 1}
    assert all(request.url.path.endswith(path) for request in requests)
    assert [request.url.params['offset'] for request in requests] == ['0', '1']
    client.close()


def test_entities_iterator_reads_collection() -> None:
    response = httpx.Response(200, json={'result': {'entities': [{'id': 2}]}})
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda _: response)), access_token='t')
    assert list(client.entities.iterate()) == [{'id': 2}]
    client.close()


def test_entities_iterator_rejects_invalid_nested_collection() -> None:
    response = httpx.Response(200, json={'result': {'result': []}})
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda _: response)), access_token='t')
    with pytest.raises(PaginationError):
        list(client.entities.iterate())
    client.close()


def test_custom_exchange_requires_explicit_goods_url() -> None:
    from smartlombard_sdk.servers import ApiServer

    requests: list[httpx.Request] = []
    transport = httpx.MockTransport(lambda request: (requests.append(request), httpx.Response(200, json={'result': {}}))[1])
    client = Client(http_client=httpx.Client(transport=transport), access_token='t',
                    base_urls={ApiServer.EXCHANGE: 'https://test.example/api/exchange/v1'})
    with pytest.raises(ValueError, match='explicit Goods'):
        client.goods.list()
    assert requests == []
    client.close()

    client = Client(http_client=httpx.Client(transport=transport), access_token='t',
                    base_urls={ApiServer.EXCHANGE: 'https://test.example/api/exchange/v1',
                               ApiServer.GOODS: 'https://goods.test.example/api/exchange/v1'})
    client.goods.list()
    assert requests[0].url.host == 'goods.test.example'
    client.close()

    client = Client(http_client=httpx.Client(transport=transport), access_token='t',
                    base_urls={ApiServer.EXCHANGE: ApiServer.EXCHANGE.value + '/'})
    client.goods.list()
    assert requests[-1].url.host == 'goods.api.smartlombard.ru'
    client.close()


def test_upload_stream_with_nonzero_position_and_failing_seek() -> None:
    class CannotSeek(io.BytesIO):
        def seek(self, *args):
            raise OSError('cannot seek')

    stream = CannotSeek(b'prefix-data')
    io.BytesIO.seek(stream, 7)
    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(
        lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1]
    )), access_token='t')
    client.images.upload_file(stream, type='client_file', object_id=1, workplace_id=1,
                              filename='file.txt', content_type='text/plain')
    assert b'prefix-' not in requests[0].content
    assert b'data' in requests[0].content
    client.close()


def test_upload_partially_seekable_stream_does_not_lose_file_contents() -> None:
    class EndOnly(io.BytesIO):
        def seek(self, offset: int, whence: int = io.SEEK_SET) -> int:
            if whence == io.SEEK_SET:
                raise io.UnsupportedOperation('cannot seek to start')
            return super().seek(offset, whence)

    stream = EndOnly(b'expected file bytes')
    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(
        lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1]
    )), access_token='t')
    client.images.upload_file(stream, type='pawn_good', object_id=1,
                              filename='image.png', content_type='image/png')
    assert b'expected file bytes' in requests[0].content
    client.close()


def test_upload_rejects_stream_that_fails_to_restore_after_length_probe() -> None:
    class FailsAfterEnd(io.BytesIO):
        ended = False

        def seek(self, offset: int, whence: int = io.SEEK_SET) -> int:
            if whence == io.SEEK_END:
                self.ended = True
            elif self.ended:
                raise io.UnsupportedOperation('cannot restore after seeking to end')
            return super().seek(offset, whence)

    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(
        lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1]
    )), access_token='t')
    with pytest.raises(ValueError, match='could not be restored'):
        client.images.upload_file(FailsAfterEnd(b'expected file bytes'), type='pawn_good', object_id=1,
                                  filename='image.png', content_type='image/png')
    assert requests == []
    client.close()


def test_upload_nonseekable_stream_at_zero_with_explicit_type() -> None:
    class CannotSeek(io.BytesIO):
        def seek(self, *args):
            raise OSError('cannot seek')

    stream = CannotSeek(b'file data')
    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(
        lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1]
    )), access_token='t')

    client.images.upload_file(stream, type='client_file', object_id=1, workplace_id=1,
                              filename='file.txt', content_type='text/plain')

    assert b'file data' in requests[0].content
    assert b'Content-Type: text/plain' in requests[0].content
    client.close()


@pytest.mark.parametrize('has_tell', [False, True])
def test_upload_read_only_stream_without_seek(has_tell: bool) -> None:
    class ReadOnlyStream:
        def __init__(self) -> None:
            self._content = io.BytesIO(b'%PDF-test')

        def read(self, size: int = -1) -> bytes:
            return self._content.read(size)

    class ReadOnlyStreamWithTell(ReadOnlyStream):
        def tell(self) -> int:
            return self._content.tell()

    stream = ReadOnlyStreamWithTell() if has_tell else ReadOnlyStream()
    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(
        lambda request: (requests.append(request), httpx.Response(200, json={'status': True}))[1]
    )), access_token='t')

    client.images.upload_file(stream, type='client_file', object_id=1, workplace_id=1,
                              filename='document.pdf', content_type='application/pdf')

    assert len(requests) == 1
    assert b'filename="document.pdf"' in requests[0].content
    assert b'Content-Type: application/pdf\r\n\r\n%PDF-test\r\n' in requests[0].content
    client.close()
