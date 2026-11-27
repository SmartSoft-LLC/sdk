"""Live-check safety and envelope assertions, without a network or SDK dependency."""
import importlib.util
import json
import os
from pathlib import Path
import io
import stat
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import MagicMock, patch
from contextlib import redirect_stderr, redirect_stdout

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location('check_live_api', ROOT / 'tools/check_live_api.py')
live = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(live)


class FakeApiException(RuntimeError):
    def __init__(self, response):
        self.response = response


def sdk_modules(factory, is_empty=lambda response, mode: False):
    return {
        'smartlombard_sdk': SimpleNamespace(Client=factory),
        'smartlombard_sdk.exceptions': SimpleNamespace(ApiException=FakeApiException),
        'smartlombard_sdk.pagination': SimpleNamespace(_empty_list_response=is_empty),
        'smartlombard_sdk.servers': SimpleNamespace(ApiServer=SimpleNamespace(EXCHANGE='exchange', GOODS='goods')),
    }


class LiveCheckTest(unittest.TestCase):
    def test_token_cache_preflights_and_publishes_private_file(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / 'token.json'
            lock = target.with_suffix('.json.lock')
            with live.reserve_token_cache(target) as output:
                self.assertEqual(0o600, stat.S_IMODE(lock.stat().st_mode))
                self.assertFalse(target.exists())
                with self.assertRaisesRegex(ValueError, 'locked'), live.reserve_token_cache(target):
                    self.fail('another issuer acquired the cache lock')
                json.dump({'token': 'test-token', 'expiration_time': None}, output)
            self.assertEqual(0o600, stat.S_IMODE(target.stat().st_mode))
            self.assertEqual({'token': 'test-token', 'expiration_time': None}, json.loads(target.read_text()))
            self.assertEqual([target], list(Path(directory).iterdir()))
            with patch.dict(os.environ, {}, clear=True):
                self.assertEqual('test-token', live.load_token(target))
                self.assertIsNone(live.load_token(target.with_name('missing')))
                target.write_text('{"token": null}')
                with self.assertRaises(ValueError):
                    live.load_token(target)

    def test_token_cache_does_not_overwrite_a_competing_publication(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / 'token.json'
            with self.assertRaises(FileExistsError), live.reserve_token_cache(target) as output:
                target.write_text('previous token')
                output.write('new token')
            self.assertEqual('previous token', target.read_text())
            self.assertEqual([target], list(Path(directory).iterdir()))

    def test_authentication_requires_writable_cache_before_request(self):
        client = MagicMock()
        client.__enter__.return_value = client
        with tempfile.TemporaryDirectory() as directory:
            cache = Path(directory) / 'missing' / 'token.json'
            args = SimpleNamespace(base_url=None, goods_base_url=None, token_file=cache, authenticate=True)
            environment = {'SMARTLOMBARD_ACCOUNT_ID': '1', 'SMARTLOMBARD_SECRET_KEY': 'fixture-secret'}
            with patch.dict('sys.modules', sdk_modules(MagicMock(return_value=client))), \
                    patch.dict(os.environ, environment, clear=True), self.assertRaises(FileNotFoundError):
                live.check_account(args)
            client.authenticate.assert_not_called()

    def test_list_shape_rejects_malformed_or_missing_records(self):
        for payload in [None, [], {}, {'pawn_tickets': None}, {'pawn_tickets': [1]}]:
            with self.subTest(payload=payload), self.assertRaises(ValueError):
                live.check_list(SimpleNamespace(result=lambda: payload), 'pawn_tickets')
        for records in [[], [{'id': '9223372036854775808'}]]:
            response = SimpleNamespace(result=lambda: {'pawn_tickets': records})
            self.assertEqual(records, live.check_list(response, 'pawn_tickets'))

    def test_next_header_is_bounded_and_not_a_url(self):
        def response(value):
            headers = {} if value is None else {'Pagination-NextPage': value}
            return SimpleNamespace(http_response=SimpleNamespace(headers=headers))
        for value in [None, '']:
            self.assertIsNone(live.next_page(response(value), 1))
        self.assertEqual(3, live.next_page(response('3'), 1))
        for value in ['0', '1', '-1', 'https://other.test/page', '1.5', '٢', 'true']:
            with self.subTest(value=value), self.assertRaises(ValueError):
                live.next_page(response(value), 1)

    def test_upload_patch_replaces_query_path_with_binary_file(self):
        spec = json.loads((ROOT / 'spec/upstream.json').read_text())
        for operation in json.loads((ROOT / 'spec/patches/image-upload.json').read_text()):
            parts = [part.replace('~1', '/').replace('~0', '~') for part in operation['path'].split('/')[1:]]
            node = spec
            for part in parts[:-1]:
                node = node[int(part)] if isinstance(node, list) else node[part]
            if operation['op'] == 'remove':
                self.assertEqual('file', node[int(parts[-1])]['name'])
                del node[int(parts[-1])]
            else:
                node[parts[-1]] = operation['value']
        upload = spec['paths']['/image/upload']['post']
        self.assertFalse(any(p.get('name') == 'file' for p in upload['parameters']))
        schema = upload['requestBody']['content']['multipart/form-data']['schema']
        self.assertEqual(['file'], schema['required'])
        self.assertEqual('binary', schema['properties']['file']['format'])

    def test_custom_exchange_does_not_send_token_to_public_goods(self):
        client = MagicMock()
        client.__enter__.return_value = client
        client.natural_persons.list.return_value.result.return_value = {'clients_natural_persons': []}
        client.pawn_tickets.list.return_value.result.return_value = {'pawn_tickets': []}
        for resource in [client.natural_persons, client.pawn_tickets]:
            resource.list.return_value.http_response.headers = {}
        factory = MagicMock(return_value=client)
        args = SimpleNamespace(base_url='https://local.test/api/exchange/v1', goods_base_url=None,
                               token_file=None, authenticate=False)
        with patch.dict('sys.modules', sdk_modules(factory)), patch.dict(os.environ, {'SMARTLOMBARD_ACCESS_TOKEN': 'test-token'}), \
                patch.object(live.time, 'sleep'), redirect_stdout(io.StringIO()):
            live.check_account(args)
            client.authenticate.assert_not_called()
            client.goods.list.assert_not_called()
            factory.assert_called_once_with(access_token='test-token', base_urls={'exchange': args.base_url})
            args.authenticate = True
            with self.assertRaises(ValueError):
                live.check_account(args)
            client.authenticate.assert_not_called()

    def test_empty_responses_skip_detail_and_next_page_checks(self):
        client = MagicMock()
        client.__enter__.return_value = client
        empty_page, empty_offset = object(), object()
        client.natural_persons.list.side_effect = FakeApiException(empty_page)
        client.pawn_tickets.list.side_effect = FakeApiException(empty_page)
        client.goods.list.return_value = empty_offset
        is_empty = MagicMock(side_effect=lambda response, mode: (response, mode) in [
            (empty_page, 'page'), (empty_offset, 'offset'),
        ])
        modules = sdk_modules(MagicMock(return_value=client), is_empty)
        args = SimpleNamespace(base_url=None, goods_base_url=None, token_file=None, authenticate=False)
        output = io.StringIO()
        with patch.dict('sys.modules', modules), patch.dict(os.environ, {'SMARTLOMBARD_ACCESS_TOKEN': 'test-token'}), \
                patch.object(live.time, 'sleep'), redirect_stdout(output):
            live.check_account(args)
        client.natural_persons.list.assert_called_once_with(query={'page': 1, 'limit': 1})
        client.pawn_tickets.list.assert_called_once_with(query={'page': 1, 'limit': 1})
        client.pawn_tickets.get.assert_not_called()
        client.goods.list.assert_called_once_with(query={'offset': 0, 'limit': 1})
        self.assertEqual(3, is_empty.call_count)
        self.assertIn('pawn_tickets: first-page envelope (0 records)', output.getvalue())

    def test_cli_failure_does_not_print_upstream_exception_message(self):
        output = io.StringIO()
        with patch.object(live, 'check_account', side_effect=RuntimeError('secret-personal-data')), redirect_stderr(output):
            self.assertEqual(1, live.main([]))
        self.assertIn('RuntimeError', output.getvalue())
        self.assertNotIn('secret-personal-data', output.getvalue())


if __name__ == '__main__':
    unittest.main()
