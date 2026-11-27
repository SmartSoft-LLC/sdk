#!/usr/bin/env python3
"""Read-only examples for exporting tickets, searching clients, and inspecting API validation."""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import tempfile
import time

import httpx
from smartlombard_sdk import ApiException, Client
from smartlombard_sdk.servers import ApiServer


class ThrottledTransport(httpx.BaseTransport):
    """Keep consecutive requests at least 0.8 seconds apart in these examples."""

    def __init__(self, transport: httpx.BaseTransport, interval: float = 0.8) -> None:
        self._transport = transport
        self._interval = interval
        self._last_request = 0.0

    def handle_request(self, request: httpx.Request) -> httpx.Response:
        delay = self._interval - (time.monotonic() - self._last_request)
        if delay > 0:
            time.sleep(delay)
        self._last_request = time.monotonic()
        return self._transport.handle_request(request)

    def close(self) -> None:
        self._transport.close()


def load_token(token_file: Path | None) -> str:
    token = os.environ.get('SMARTLOMBARD_ACCESS_TOKEN')
    if token:
        return token
    if token_file is None:
        raise ValueError('Set SMARTLOMBARD_ACCESS_TOKEN or pass --token-file.')
    data = json.loads(token_file.read_text(encoding='utf-8'))
    token = data.get('token')
    if not isinstance(token, str) or not token:
        raise ValueError('Token cache must contain a nonempty token string.')
    return token


def export_tickets(client: Client, destination: Path, limit: int) -> None:
    """Replace the destination only after every ticket is written successfully."""
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=destination.parent,
                                         prefix=f'.{destination.name}.', delete=False) as output:
            temporary = Path(output.name)
            for ticket in client.pawn_tickets.iterate(query={'limit': limit}):
                output.write(json.dumps(ticket, ensure_ascii=False) + '\n')
        os.replace(temporary, destination)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--token-file', type=Path, help='Existing JSON token cache; no token is created by this example.')
    subparsers = parser.add_subparsers(dest='command', required=True)
    export_parser = subparsers.add_parser('export', help='Export pawn tickets as JSON Lines.')
    export_parser.add_argument('--output', type=Path, required=True, help='Destination JSONL file; created only for this command.')
    export_parser.add_argument('--limit', type=int, default=100, help='Records per API page (1-100).')
    search_parser = subparsers.add_parser('search', help='Search natural-person clients by name.')
    search_parser.add_argument('name')
    subparsers.add_parser('check-error', help='Read with an invalid date filter and show the API validation error.')
    args = parser.parse_args(argv)

    base_url = os.environ.get('EXCHANGE_URL')
    base_urls = {ApiServer.EXCHANGE: base_url} if base_url else None
    transport = ThrottledTransport(httpx.HTTPTransport())
    with httpx.Client(transport=transport) as http_client:
        with Client(http_client=http_client, access_token=load_token(args.token_file), base_urls=base_urls) as client:
            if args.command == 'export':
                if not 1 <= args.limit <= 100:
                    parser.error('--limit must be between 1 and 100')
                export_tickets(client, args.output, args.limit)
                print(f'Exported tickets to {args.output}')
            elif args.command == 'search':
                for person in client.natural_persons.iterate(query={'full_name': args.name, 'limit': 50}):
                    print(f"{person.get('id', '')}\t{person.get('last_name', '')} {person.get('name', '')} {person.get('patronymic', '')}".strip())
            else:
                try:
                    client.pawn_tickets.list(query={'open_date_begin': 'not-a-date', 'limit': 1})
                except ApiException as error:
                    if error.response.http_response.status_code != 412 or error.response.data.get('error') is None:
                        raise
                    print(json.dumps({'http_code': error.code, 'error': error.response.data['error']}, ensure_ascii=False))
                    return 0
                raise RuntimeError('The API accepted the invalid open_date_begin; inspect its current validation rules.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
