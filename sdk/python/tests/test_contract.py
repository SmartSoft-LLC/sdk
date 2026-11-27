from __future__ import annotations

import copy
import json
from pathlib import Path
import subprocess
import sys
from typing import get_args, get_type_hints
from urllib.parse import quote

import httpx
import pytest

from smartlombard_sdk import AccessToken, ApiException, ApiServer, Client, UnexpectedResponseException
from smartlombard_sdk._resources import ResourceCollection
from smartlombard_sdk.resources.legal_persons import LegalPersons
from smartlombard_sdk.resources.natural_persons import NaturalPersons
from smartlombard_sdk.schema_types import NaturalPerson, NaturalPersonResponse

ROOT = Path(__file__).resolve().parents[3]
FIXTURES = json.loads((ROOT / 'tests/fixtures/contract.json').read_text())


def test_create_and_read_response_types_match_exchange_contract() -> None:
    person_fields = get_type_hints(NaturalPersonResponse)
    assert person_fields == {'client_natural_person': NaturalPerson}
    natural_result = get_args(get_type_hints(NaturalPersons.create)['return'])[0]
    legal_result = get_args(get_type_hints(LegalPersons.create)['return'])[0]
    assert get_type_hints(natural_result)['natural_person_id'] is int
    assert get_type_hints(legal_result)['legal_person_id'] is int

    reply = httpx.Response(201, json={'status': True, 'result': {'natural_person_id': 42}})
    client, _ = make_client(reply)
    assert client.natural_persons.create({}).result() == {'natural_person_id': 42}
    client.http_client.close()


def make_client(response: httpx.Response, token: str | None = 'fixture-access-token') -> tuple[Client, list[httpx.Request]]:
    requests: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        return response

    return Client(http_client=httpx.Client(transport=httpx.MockTransport(handler)), access_token=token), requests


@pytest.mark.parametrize('fixture', FIXTURES, ids=lambda f: f['name'])
def test_shared_contract_fixtures(fixture: dict) -> None:
    spec = fixture['response']
    response = httpx.Response(spec['status'], headers=spec['headers'], content=spec['body'].encode())
    client, requests = make_client(response, None if fixture['request'].get('operation') == 'authenticate' else 'fixture-access-token')
    request = fixture['request']
    expected = fixture['expected']
    result = None
    try:
        if request.get('operation') == 'authenticate':
            result = client.authenticate(request['body']['account_id'], request['body']['secret_key'])
        else:
            result = client.request(request['method'], request['path'], query=request.get('query'), body=request.get('body'))
        assert expected['outcome'] == 'success'
    except ApiException as exc:
        assert expected['outcome'] == 'api_error'
        assert exc.code == expected['exception_code']
        assert exc.response.data == expected['response_data']
        assert exc.response.http_response is response
        result = exc.response
    except UnexpectedResponseException as exc:
        assert expected['outcome'] == 'unexpected_response'
        assert exc.code == expected['exception_code']
        assert exc.response is response
        assert (exc.previous is not None) == expected['has_previous_exception']
    assert response.status_code == expected['response_status']
    if 'response_header' in expected:
        header = expected['response_header']
        assert response.headers[header['name']] == header['value']
    assert len(requests) == 1
    wire = requests[0]
    assert wire.method == expected['request']['method']
    assert str(wire.url) == expected['request']['uri']
    assert wire.headers.get('authorization', '') == expected['request']['authorization']
    if 'json_body' in expected['request']:
        assert json.loads(wire.content) == expected['request']['json_body']
        assert wire.headers['content-type'] == 'application/json'
    if 'content_type_prefix' in expected['request']:
        assert wire.headers['content-type'].startswith(expected['request']['content_type_prefix'])
        body = wire.content.decode()
        for name, value in expected['request']['multipart_fields'].items():
            assert f'name="{name}"\r\n\r\n{value}\r\n' in body
    if expected['outcome'] == 'success':
        if request.get('operation') == 'authenticate':
            assert result.token == expected['token']
            assert result.expiration_time == expected['expiration_time']
            assert client._token is result
        else:
            assert result.http_response is response
            if 'response_data' in expected:
                assert result.data == ({} if expected['response_data'] == [] else expected['response_data'])
            if 'result_decimal_id' in expected:
                assert isinstance(result.result()['id'], int)
                assert str(result.result()['id']) == expected['result_decimal_id']
            else:
                assert result.result() == expected['result']
            if 'metadata' in expected:
                assert result.metadata() == ({} if expected['metadata'] == [] else expected['metadata'])


@pytest.mark.parametrize(('fixture_name', 'key', 'invalid'), [
    ('empty no content response', 'response_data', {'unexpected': True}),
    ('empty no content response', 'response_status', 418),
    ('list success result metadata and response header', 'response_header', {'name': 'X-Trace-Id', 'value': 'wrong'}),
])
def test_shared_contract_rejects_incorrect_response_expectations(fixture_name: str, key: str, invalid: object) -> None:
    fixture = copy.deepcopy(next(item for item in FIXTURES if item['name'] == fixture_name))
    fixture['expected'][key] = invalid
    with pytest.raises(AssertionError):
        test_shared_contract_fixtures(fixture)


@pytest.mark.parametrize(('literal', 'expected'), [
    ('9.007199254740993e15', 9007199254740993),
    ('-9.007199254740993E15', -9007199254740993),
    ('9007199254740993.0', 9007199254740993),
    ('9007199254740991.0', 9007199254740991.0),
    ('1.5', 1.5),
    ('1e2', 100.0),
    ('1e-9', 1e-9),
])
def test_exponential_integer_precision(literal: str, expected: int | float) -> None:
    response = httpx.Response(200, content=f'{{"result":{{"id":{literal}}}}}'.encode())
    client, _ = make_client(response)
    result = client.request('GET', '/items').result()['id']
    assert result == expected
    assert isinstance(result, type(expected))


@pytest.mark.parametrize('literal', ['1e1000', '1e1000000', '1e99999999999999999999999999'])
def test_unbounded_json_number_preserves_literal_without_expanding(literal: str) -> None:
    response = httpx.Response(200, content=f'{{"result":{{"id":{literal}}}}}'.encode())
    client, _ = make_client(response)
    assert client.request('GET', '/items').result()['id'] == literal


def test_large_exponential_http_code_is_not_rounded() -> None:
    response = httpx.Response(200, content=b'{"status":true,"http_code":9.007199254740993e15}')
    client, _ = make_client(response)
    with pytest.raises(ApiException) as caught:
        client.request('GET', '/items')
    assert caught.value.code == 9007199254740993


def _resolve(ref: str, spec: dict) -> dict:
    node = spec
    for segment in ref.removeprefix('#/').split('/'):
        node = node[segment]
    while '$ref' in node:
        node = _resolve(node['$ref'], spec)
    return node


def _snake(value: str) -> str:
    import re
    value = re.sub(r'([a-z0-9])([A-Z])', r'\1_\2', value)
    return re.sub(r'[^a-zA-Z0-9]+', '_', value).strip('_').lower()


def test_every_mapped_operation_uses_expected_route_body_auth_and_server() -> None:
    spec = json.loads(subprocess.check_output([sys.executable, str(ROOT / 'tools/generate/contract.py')]))
    mappings = json.loads((ROOT / 'spec/operations.json').read_text())
    mapping = {(item['method'], item['path']): item for item in mappings}
    servers = {
        'https://online.smartlombard.ru/api/exchange/v1': ApiServer.EXCHANGE,
        'https://goods.api.smartlombard.ru/api/exchange/v1': ApiServer.GOODS,
        'https://online.smartlombard.ru': ApiServer.STATUS,
    }
    for path, path_item in spec['paths'].items():
        for method, operation in path_item.items():
            if method.lower() not in {'get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace'}:
                continue
            if (method.upper(), path) == ('POST', '/auth/access_token'):
                continue
            mapped = mapping[(method.upper(), path)]
            params = [_resolve(p['$ref'], spec) if '$ref' in p else p for p in operation.get('parameters', [])]
            path_values = {p['name']: ('id with space' if p['name'] == params[0]['name'] else 'value') for p in params if p.get('in') == 'path'}
            expected_path = path
            for key, value in path_values.items():
                expected_path = expected_path.replace('{'+key+'}', quote(value, safe=''))
            body_spec = operation.get('requestBody')
            body = {'sdk_contract_probe': mapped['action']} if body_spec else None
            positional = [path_values[name] for name in __import__('re').findall(r'\{([^}]+)\}', path)]
            query = {'contract_probe': 'yes'}
            expected_query = dict(query)
            if mapped.get('query_argument'):
                positional.append('123')
                expected_query[mapped['query_argument']] = '123'
            response = httpx.Response(200, json={'status': True, 'http_code': 200, 'result': {'ok': True}})
            client, requests = make_client(response)
            endpoint = getattr(getattr(client, _snake(mapped['category'])), _snake(mapped['action']))
            result = endpoint(*positional, **({'body': body} if body_spec else {}), query=query)
            wire = requests[0]
            urls = [s['url'] for s in operation.get('servers', spec.get('servers', []))]
            assert len(urls) == 1
            assert wire.method == method.upper()
            assert wire.url.raw_path.split(b'?', 1)[0].decode() == __import__('urllib.parse', fromlist=['urlsplit']).urlsplit(servers[urls[0]].value).path.rstrip('/') + expected_path
            assert dict(wire.url.params) == expected_query
            assert (wire.headers.get('authorization') == 'Bearer fixture-access-token') if operation.get('security') else ('authorization' not in wire.headers), f'{method} {path}: {operation.get("security")!r}'
            if body is not None:
                assert json.loads(wire.content) == body
            assert result.result() == {'ok': True}
            client.http_client.close()


def test_storage_list_preserves_query_and_positional_workplace_id_takes_precedence() -> None:
    client, requests = make_client(httpx.Response(200, json={'status': True, 'result': {'storage_places': []}}))
    query = {'workplace_id': 'old', 'limit': 3}
    client.storages.list(42, query=query)
    assert requests[0].url.path.endswith('/storage_places')
    assert dict(requests[0].url.params) == {'workplace_id': '42', 'limit': '3'}
    assert query == {'workplace_id': 'old', 'limit': 3}
    client.http_client.close()


def test_non_object_json_is_rejected_and_raw_response_is_retained() -> None:
    response = httpx.Response(200, content=b'[]')
    client, _ = make_client(response)
    with pytest.raises(UnexpectedResponseException) as caught:
        client.request('GET', '/items')
    assert caught.value.response is response
    assert caught.value.previous is not None


@pytest.mark.parametrize('token_data', [None, {}, {'token': ''}, {'token': 'bad token'}, {'token': 'x', 'token_type': 'Basic'}])
def test_authentication_rejects_invalid_token_payload(token_data: object) -> None:
    payload = {'status': True, 'http_code': 200, 'result': {'access_token': token_data}}
    response = httpx.Response(200, json=payload)
    client, _ = make_client(response, None)
    with pytest.raises((UnexpectedResponseException, ValueError)):
        client.authenticate(10, 'secret')
    assert client._token is None


def test_authentication_reuses_token_for_next_request() -> None:
    replies = [httpx.Response(200, json={'status': True, 'http_code': 200, 'result': {'access_token': {'token': 'issued'}}}),
               httpx.Response(200, json={'status': True, 'http_code': 200})]
    requests: list[httpx.Request] = []
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(lambda req: (requests.append(req), replies.pop(0))[1])))
    client.authenticate(1, 'secret')
    client.request('GET', '/items')
    assert requests[1].headers['authorization'] == 'Bearer issued'
    client.http_client.close()


@pytest.mark.parametrize('path', ['https://example.org/a', '//example.org/a', '/../a', '/%2e%2e/a', '/a?x=1', '/a#frag', '/a\\b'])
def test_request_rejects_path_escape_or_injection(path: str) -> None:
    client = Client(access_token='t')
    with pytest.raises(ValueError):
        client.request('GET', path)
    client.close()


def test_encodes_path_parameter_and_nested_rfc3986_query() -> None:
    response = httpx.Response(200, json={'status': True, 'http_code': 200})
    client, requests = make_client(response)
    client.pawn_tickets.get('A B/5', query={'filter': {'active': True, 'skip': None}, 'ids': ['a b', 'x']})
    assert str(requests[0].url) == 'https://online.smartlombard.ru/api/exchange/v1/pawn_tickets/A%20B%2F5?filter%5Bactive%5D=1&ids%5B0%5D=a%20b&ids%5B1%5D=x'


@pytest.mark.parametrize('query', [
    {'filter': {'active': True}, 'filter[active]': False},
    {'ids': [1], 'ids[0]': 2},
])
def test_rejects_conflicting_flattened_query_before_http(query: dict) -> None:
    client, requests = make_client(httpx.Response(200, json={'status': True}))
    with pytest.raises(ValueError, match='duplicate names'):
        client.request('GET', '/items', query=query)
    assert requests == []


def test_http_status_and_api_code_fail_even_when_status_flag_true() -> None:
    response = httpx.Response(200, json={'status': True, 'http_code': 422})
    client, _ = make_client(response)
    with pytest.raises(ApiException) as caught:
        client.request('GET', '/items')
    assert caught.value.code == 422


def test_timeout_propagates_without_retry() -> None:
    count = 0
    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal count
        count += 1
        raise httpx.TimeoutException('timeout', request=request)
    client = Client(http_client=httpx.Client(transport=httpx.MockTransport(handler)), access_token='t')
    with pytest.raises(httpx.TimeoutException):
        client.request('GET', '/items')
    assert count == 1
    client.http_client.close()


def test_client_rejects_non_httpx_client() -> None:
    with pytest.raises(TypeError, match='httpx.Client'):
        Client(http_client=object())  # type: ignore[arg-type]


def test_setting_invalid_token_type_is_rejected() -> None:
    client = Client(access_token='valid')
    with pytest.raises(TypeError, match='access_token'):
        client.set_access_token(object())  # type: ignore[arg-type]
    client.close()


def test_authenticated_request_requires_token_before_sending() -> None:
    requests: list[httpx.Request] = []
    http_client = httpx.Client(transport=httpx.MockTransport(lambda request: (requests.append(request), httpx.Response(200))[1]))
    client = Client(http_client=http_client)
    with pytest.raises(RuntimeError, match='access token'):
        client.request('GET', '/items')
    assert requests == []
    client.close()


@pytest.mark.parametrize('server_name,url', [
    ('UNKNOWN', 'https://localhost'),
    (object(), 'https://localhost'),
    (ApiServer.EXCHANGE, 'http://localhost'),
    (ApiServer.EXCHANGE, 'https:///missing-host'),
    (ApiServer.EXCHANGE, 'https://user:secret@localhost'),
    (ApiServer.EXCHANGE, 'https://localhost?query=1'),
    (ApiServer.EXCHANGE, 'https://localhost#fragment'),
])
def test_invalid_base_url_configuration_is_rejected(server_name: object, url: str) -> None:
    with pytest.raises(ValueError):
        Client(base_urls={server_name: url})  # type: ignore[dict-item]


def test_base_url_is_normalized_and_used() -> None:
    response = httpx.Response(200, json={'status': True, 'http_code': 200})
    requests: list[httpx.Request] = []
    http_client = httpx.Client(transport=httpx.MockTransport(lambda request: (requests.append(request), response)[1]))
    client = Client(http_client=http_client, access_token='t', base_urls={ApiServer.EXCHANGE: 'https://localhost/custom/'})
    client.request('GET', '/items')
    assert str(requests[0].url) == 'https://localhost/custom/items'
    client.close()
    http_client.close()


def test_owned_client_closes_and_context_manager_releases_it(monkeypatch: pytest.MonkeyPatch) -> None:
    closed: list[httpx.Client] = []
    monkeypatch.setattr(httpx.Client, 'close', lambda self: closed.append(self))
    client = Client()
    with client as entered:
        assert entered is client
    assert closed == [client.http_client]


def test_injected_client_is_not_closed_by_client_close(monkeypatch: pytest.MonkeyPatch) -> None:
    closed: list[httpx.Client] = []
    real_close = httpx.Client.close
    monkeypatch.setattr(httpx.Client, 'close', lambda self: closed.append(self))
    http_client = httpx.Client(transport=httpx.MockTransport(lambda _: httpx.Response(200)))
    client = Client(http_client=http_client)
    client.close()
    assert closed == []
    monkeypatch.setattr(httpx.Client, 'close', real_close)
    http_client.close()


def test_flattens_nested_sequence_query_values() -> None:
    response = httpx.Response(200, json={'status': True, 'http_code': 200})
    client, requests = make_client(response)
    client.request('GET', '/items', query={'records': [[1, True], [None, {'id': 'x'}]]})
    assert str(requests[0].url) == 'https://online.smartlombard.ru/api/exchange/v1/items?records%5B0%5D%5B0%5D=1&records%5B0%5D%5B1%5D=1&records%5B1%5D%5B1%5D%5Bid%5D=x'


@pytest.mark.parametrize('value', [float('nan'), float('inf'), float('-inf')])
def test_nonfinite_nested_query_is_rejected_before_transport(value: float) -> None:
    response = httpx.Response(200, json={'status': True})
    client, requests = make_client(response)
    with pytest.raises(ValueError, match='must be finite'):
        client.request('GET', '/items', query={'filter': {'values': [value]}})
    assert not requests
    client.close()


def test_finite_float_query_is_sent() -> None:
    response = httpx.Response(200, json={'status': True})
    client, requests = make_client(response)
    client.request('GET', '/items', query={'amount': 1.5})
    assert requests[0].url.params['amount'] == '1.5'
    client.close()


@pytest.mark.parametrize('value', [float('nan'), float('inf'), float('-inf')])
def test_nonfinite_nested_json_body_is_rejected_before_transport(value: float) -> None:
    response = httpx.Response(200, json={'status': True})
    client, requests = make_client(response)
    with pytest.raises(ValueError, match='Out of range float'):
        client.request('POST', '/items', body={'nested': {'values': [value]}})
    assert requests == []
    client.close()


def test_json_body_preserves_utf8_and_finite_numbers() -> None:
    response = httpx.Response(200, json={'status': True})
    client, requests = make_client(response)
    body = {'name': 'Иван', 'amount': 1.5, 'nested': [False, None]}
    client.request('POST', '/items', body=body)
    assert json.loads(requests[0].content) == body
    assert requests[0].headers['content-type'] == 'application/json'
    client.close()


def test_unsupported_nested_query_value_is_rejected() -> None:
    client = Client(access_token='t')
    with pytest.raises(TypeError, match='Unsupported query value'):
        client.request('GET', '/items', query={'nested': [{'bad': object()}]})
    client.close()


@pytest.mark.parametrize('http_code,expected_code', [(412.5, 412), ('invalid', 422), (None, 422)])
def test_api_error_normalizes_float_or_falls_back_for_invalid_codes(http_code: object, expected_code: int) -> None:
    response = httpx.Response(422, json={'status': True, 'http_code': http_code})
    client, _ = make_client(response)
    with pytest.raises(ApiException) as caught:
        client.request('GET', '/items')
    assert caught.value.code == expected_code


def test_api_error_falls_back_when_numeric_code_overflows_to_infinity() -> None:
    response = httpx.Response(422, content=b'{"status":true,"http_code":1e999}')
    client, _ = make_client(response)
    with pytest.raises(ApiException) as caught:
        client.request('GET', '/items')
    assert caught.value.code == 422


def test_client_exposes_resources_as_statically_typed_inherited_attributes() -> None:
    assert issubclass(Client, ResourceCollection)
    hints = get_type_hints(ResourceCollection)
    assert len(hints) == 22
    client = Client(access_token='t')
    assert all(hasattr(client, name) for name in hints)
    assert '__getattr__' not in Client.__dict__
    client.close()


def test_injected_http_client_redirect_setting_is_overridden() -> None:
    requests: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        if len(requests) == 1:
            return httpx.Response(302, headers={'Location': 'https://example.org/redirect'},
                                  json={'status': True, 'http_code': 200})
        return httpx.Response(200, json={'status': True, 'http_code': 200})

    http_client = httpx.Client(transport=httpx.MockTransport(handler), follow_redirects=True)
    client = Client(http_client=http_client, access_token='t')
    with pytest.raises(ApiException) as caught:
        client.request('GET', '/items')
    assert caught.value.response.http_response.status_code == 302
    assert len(requests) == 1
    client.close()
    http_client.close()


@pytest.mark.parametrize('http_code, expected_error_code', [('412', 412), (412, 412), (True, None), ('Infinity', None)])
def test_http_code_accepts_finite_numeric_values_and_rejects_bool(http_code: object, expected_error_code: int | None) -> None:
    response = httpx.Response(200, json={'status': True, 'http_code': http_code})
    client, _ = make_client(response)
    if expected_error_code is None:
        assert client.request('GET', '/items').result() is None
    else:
        with pytest.raises(ApiException) as caught:
            client.request('GET', '/items')
        assert caught.value.code == expected_error_code


@pytest.mark.parametrize('constant', [b'NaN', b'Infinity', b'-Infinity'])
def test_json_nonstandard_numeric_constants_are_rejected(constant: bytes) -> None:
    response = httpx.Response(200, content=b'{"status": true, "http_code": ' + constant + b'}')
    client, _ = make_client(response)
    with pytest.raises(UnexpectedResponseException) as caught:
        client.request('GET', '/items')
    assert caught.value.response is response
    assert caught.value.previous is not None


@pytest.mark.parametrize('account_id', [True, 0, -1, 1.0, '1', None])
def test_authentication_requires_positive_integer_account_id(account_id: object) -> None:
    client = Client(access_token=None)
    with pytest.raises(ValueError):
        client.authenticate(account_id, 'secret')  # type: ignore[arg-type]


@pytest.mark.parametrize('secret_key', ['', None, 1])
def test_authentication_requires_nonempty_string_secret(secret_key: object) -> None:
    client = Client(access_token=None)
    with pytest.raises(ValueError):
        client.authenticate(1, secret_key)  # type: ignore[arg-type]


@pytest.mark.parametrize('token', [None, 1, True, [], {}])
def test_access_token_requires_a_string(token: object) -> None:
    with pytest.raises(ValueError):
        AccessToken(token)  # type: ignore[arg-type]
