import importlib.util
import json
from pathlib import Path
from types import SimpleNamespace

import httpx
import pytest

from smartlombard_sdk import ApiException


EXAMPLE = Path(__file__).resolve().parents[1] / 'examples' / 'integration.py'
spec = importlib.util.spec_from_file_location('integration_example', EXAMPLE)
integration = importlib.util.module_from_spec(spec)
spec.loader.exec_module(integration)


def test_export_replaces_destination_after_success(tmp_path: Path) -> None:
    destination = tmp_path / 'tickets.jsonl'
    destination.write_text('previous\n', encoding='utf-8')
    seen = []

    def iterate(*, query):
        seen.append(query)
        yield {'id': 1}
        assert destination.read_text(encoding='utf-8') == 'previous\n'
        yield {'id': 2}

    client = SimpleNamespace(pawn_tickets=SimpleNamespace(iterate=iterate))
    integration.export_tickets(client, destination, 2)

    assert [json.loads(line) for line in destination.read_text(encoding='utf-8').splitlines()] == [{'id': 1}, {'id': 2}]
    assert seen == [{'limit': 2}]
    assert list(tmp_path.iterdir()) == [destination]


@pytest.mark.parametrize('exists', [False, True])
def test_export_preserves_destination_after_failure(tmp_path: Path, exists: bool) -> None:
    destination = tmp_path / 'tickets.jsonl'
    if exists:
        destination.write_text('previous\n', encoding='utf-8')

    def iterate(*, query):
        yield {'id': 1}
        raise RuntimeError('failed to read next page')

    client = SimpleNamespace(pawn_tickets=SimpleNamespace(iterate=iterate))
    with pytest.raises(RuntimeError, match='failed to read next page'):
        integration.export_tickets(client, destination, 2)

    assert destination.exists() == exists
    if exists:
        assert destination.read_text(encoding='utf-8') == 'previous\n'
    assert list(tmp_path.iterdir()) == ([destination] if exists else [])


@pytest.mark.parametrize(('status', 'payload', 'success'), [
    (412, {'status': False, 'error': {'open_date_begin': 'invalid'}}, True),
    (412, {'status': False, 'message': 'validation failed'}, False),
    (401, {'status': False, 'error': 'invalid token'}, False),
    (503, {'status': False, 'error': 'unavailable'}, False),
    (412, {'status': False, 'error': None}, False),
    (200, {'status': False, 'http_code': 412, 'error': 'invalid date'}, False),
])
def test_check_error_accepts_only_http_412_with_error(
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    status: int,
    payload: dict,
    success: bool,
) -> None:
    requests = []

    def handle(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        return httpx.Response(status, json=payload)

    monkeypatch.setenv('SMARTLOMBARD_ACCESS_TOKEN', 'fixture-token')
    monkeypatch.delenv('EXCHANGE_URL', raising=False)
    monkeypatch.setattr(integration.httpx, 'HTTPTransport', lambda: httpx.MockTransport(handle))
    if success:
        assert integration.main(['check-error']) == 0
        assert json.loads(capsys.readouterr().out)['error'] == payload['error']
    else:
        with pytest.raises(ApiException) as caught:
            integration.main(['check-error'])
        assert caught.value.response.http_response.status_code == status
    assert len(requests) == 1
    assert requests[0].url.params['open_date_begin'] == 'not-a-date'
