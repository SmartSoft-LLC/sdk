#!/usr/bin/env python3
"""Opt-in, bounded checks against a real SmartLombard account. Never prints payloads."""
from __future__ import annotations

import argparse
from collections.abc import Iterator
from contextlib import contextmanager
import json
import os
from pathlib import Path
import sys
import tempfile
import time
from typing import TextIO
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_SPEC = 'https://docs.api.smartlombard.ru/downloads/smartlombard-api-v1.json'


@contextmanager
def reserve_token_cache(path: Path) -> Iterator[TextIO]:
    """Reserve a private cache before issuing a token and publish without replacing a file."""
    lock = path.with_name(path.name + '.lock')
    with tempfile.NamedTemporaryFile(
        mode='w', encoding='utf-8', prefix='.smartlombard-token-', dir=path.parent, delete=False,
    ) as output:
        temporary = Path(output.name)
        try:
            # Создание ссылки одновременно захватывает блокировку и проверяет публикацию в этом каталоге.
            try:
                os.link(temporary, lock)
            except FileExistsError as error:
                raise ValueError(f'Token cache is locked. Check {lock} before retrying.') from error
            try:
                if os.path.lexists(path):
                    raise ValueError('A token cache already exists; reuse it before issuing a new token.')
                yield output
                output.close()
                os.link(temporary, path)
            finally:
                lock.unlink()
        finally:
            output.close()
            temporary.unlink()


def load_token(path: Path | None) -> str | None:
    value = os.environ.get('SMARTLOMBARD_ACCESS_TOKEN')
    if value:
        return value
    if path is None or not path.exists():
        return None
    value = json.loads(path.read_text()).get('token')
    if not isinstance(value, str) or not value:
        raise ValueError('Token cache must contain a nonempty token string.')
    return value


def check_list(response: object, key: str) -> list[dict]:
    result = response.result()
    if not isinstance(result, dict) or not isinstance(result.get(key), list):
        raise ValueError('List response does not match the documented envelope.')
    records = result[key]
    if not all(isinstance(record, dict) for record in records):
        raise ValueError('List response contains a non-object record.')
    return records


def next_page(response: object, current: int) -> int | None:
    value = response.http_response.headers.get('Pagination-NextPage')
    if value is None or value == '':
        return None
    if not value.isascii() or not value.isdecimal() or int(value) <= current:
        raise ValueError('Unexpected Pagination-NextPage header.')
    return int(value)


def check_public_contract() -> None:
    with urlopen(PUBLIC_SPEC, timeout=30) as response:
        remote = json.load(response)
    local = json.loads((ROOT / 'spec/upstream.json').read_text())
    if local != remote:
        raise ValueError('Public OpenAPI differs from spec/upstream.json; inspect the diff before updating.')
    print('PASS public OpenAPI: identical to the checked-in contract')


def check_account(args: argparse.Namespace) -> None:
    # Keep generator tests usable without Python SDK dependencies installed.
    sys.path.insert(0, str(ROOT / 'sdk/python/src'))
    from smartlombard_sdk import Client
    from smartlombard_sdk.exceptions import ApiException
    from smartlombard_sdk.pagination import _empty_list_response
    from smartlombard_sdk.servers import ApiServer

    def read_list(resource, key, mode, query):
        try:
            response = resource.list(query=query)
        except ApiException as error:
            if _empty_list_response(error.response, mode):
                return None, []
            raise
        if _empty_list_response(response, mode):
            return None, []
        return response, check_list(response, key)

    base_urls = {}
    if args.base_url:
        base_urls[ApiServer.EXCHANGE] = args.base_url
    if args.goods_base_url:
        base_urls[ApiServer.GOODS] = args.goods_base_url
    token = load_token(args.token_file)
    with Client(access_token=token, base_urls=base_urls) as client:
        if args.authenticate:
            if token:
                raise ValueError('A cached/environment token exists; reuse it instead of issuing a new token.')
            if args.token_file is None:
                raise ValueError('--authenticate requires --token-file to preserve the issued token.')
            account_id = os.environ.get('SMARTLOMBARD_ACCOUNT_ID', '')
            secret = os.environ.get('SMARTLOMBARD_SECRET_KEY', '')
            if not account_id.isascii() or not account_id.isdecimal() or int(account_id) < 1 or not secret:
                raise ValueError('Set SMARTLOMBARD_ACCOUNT_ID and SMARTLOMBARD_SECRET_KEY.')
            with reserve_token_cache(args.token_file) as output:
                issued = client.authenticate(int(account_id), secret)
                json.dump({'token': issued.token, 'expiration_time': issued.expiration_time}, output)
                output.write('\n')
            print('PASS authentication: token cached with owner-only permissions')
            time.sleep(0.8)
        elif not token:
            raise ValueError('Set SMARTLOMBARD_ACCESS_TOKEN or supply --token-file; authentication requires --authenticate.')

        # Two pages at most per resource, one record per page, no personal data output.
        for resource, key in [
            (client.natural_persons, 'clients_natural_persons'),
            (client.pawn_tickets, 'pawn_tickets'),
        ]:
            response, records = read_list(resource, key, 'page', {'page': 1, 'limit': 1})
            print(f'PASS {key}: first-page envelope ({len(records)} records)')
            if key == 'pawn_tickets' and records and isinstance(records[0].get('id'), (str, int)):
                time.sleep(0.8)
                detail = resource.get(records[0]['id']).result()
                if not isinstance(detail, dict) or not isinstance(detail.get('pawn_ticket'), dict):
                    raise ValueError('Detail response does not match the documented envelope.')
                print('PASS pawn ticket: detail envelope')
            following = next_page(response, 1) if response is not None else None
            if following is not None and records:
                time.sleep(0.8)
                read_list(resource, key, 'page', {'page': following, 'limit': 1})
                print(f'PASS {key}: next page accepted')
            else:
                print(f'SKIP {key}: no next page advertised')
            time.sleep(0.8)

        # Never send a local-account token to the public Goods service by accident.
        if args.goods_base_url or not args.base_url:
            read_list(client.goods, 'goods', 'offset', {'offset': 0, 'limit': 1})
            print('PASS goods: offset-list envelope')
        else:
            print('SKIP goods: provide --goods-base-url for this custom environment')


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--public-contract', action='store_true', help='Only compare the public OpenAPI snapshot; no account needed.')
    parser.add_argument('--base-url', help='Exchange HTTPS API base including /api/exchange/v1.')
    parser.add_argument('--goods-base-url', help='Goods HTTPS API base for this environment.')
    parser.add_argument('--token-file', type=Path, help='Local JSON token cache; keep outside the repository.')
    parser.add_argument('--authenticate', action='store_true', help='Explicitly issue and cache a token (API: at most once per 20 minutes).')
    args = parser.parse_args(argv)
    try:
        if args.public_contract:
            check_public_contract()
        else:
            check_account(args)
    except Exception as error:
        # Upstream errors may contain tokens or personal data; intentionally omit messages.
        code = getattr(error, 'code', None)
        status = f' (HTTP {code})' if isinstance(code, int) and not isinstance(code, bool) and 100 <= code <= 599 else ''
        print(f'FAIL {type(error).__name__}{status}: live check failed; response bodies and credentials suppressed.', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
