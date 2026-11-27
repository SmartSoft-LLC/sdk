from __future__ import annotations

import io
import json
import os
import secrets
from pathlib import Path
import re
from collections.abc import Mapping
from decimal import Decimal, InvalidOperation
from typing import Any, BinaryIO
from urllib.parse import quote, urlencode, urlsplit

import httpx

from smartlombard_sdk._base import _flatten_query, _valid_relative_path
from smartlombard_sdk._resources import ResourceCollection
from smartlombard_sdk.exceptions import ApiException, UnexpectedResponseException, _ParsedInteger, numeric_http_code
from smartlombard_sdk.models import AccessToken, ApiResponse
from smartlombard_sdk.servers import ApiServer


def _reject_json_constant(value: str) -> None:
    raise ValueError(f'Invalid JSON constant: {value}.')


def _parse_json_float(value: str) -> int | float | str:
    """Preserve large integer literals while keeping ordinary decimals as floats."""
    try:
        number = Decimal(value)
    except InvalidOperation:
        return value
    if number == number.to_integral_value() and number.copy_abs() > 9007199254740991:
        if number.adjusted() >= 1000:
            return value
        return _ParsedInteger(number)
    return float(value)


def _sniff_image_content_type(stream: BinaryIO) -> str | None:
    position = None
    try:
        position = stream.tell()
        stream.seek(position)
        header = stream.read(16)
        stream.seek(position)
    except (AttributeError, OSError, TypeError):
        if position is not None:
            try:
                stream.seek(position)
            except (AttributeError, OSError, TypeError):
                return None
        return None
    if header.startswith(b'\x89PNG\r\n\x1a\n'):
        return 'image/png'
    if header.startswith(b'\xff\xd8\xff'):
        return 'image/jpeg'
    if header.startswith((b'GIF87a', b'GIF89a')):
        return 'image/gif'
    if header.startswith(b'RIFF') and header[8:12] == b'WEBP':
        return 'image/webp'
    if header.startswith(b'%PDF-'):
        return 'application/pdf'
    return None


def _default_image_filename(content_type: str) -> str:
    extension = {'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif',
                 'image/webp': '.webp', 'application/pdf': '.pdf'}.get(content_type, '.img')
    return 'upload' + extension


class _UploadStream:
    """Expose a seekable view beginning at the supplied stream position."""

    def __init__(self, stream: BinaryIO, start: int) -> None:
        self._stream = stream
        self._start = start

    def read(self, size: int = -1) -> bytes:
        return self._stream.read(size)

    def tell(self) -> int:
        return self._stream.tell() - self._start

    def seek(self, offset: int, whence: int = os.SEEK_SET) -> int:
        if whence == os.SEEK_SET:
            offset += self._start
        try:
            if whence == os.SEEK_END:
                # HTTPX измеряет длину через конец, поэтому сначала проверяем возврат к текущей позиции.
                position = self._stream.tell()
                self._stream.seek(position)
                end = self._stream.seek(offset, whence)
                try:
                    self._stream.seek(position)
                except (AttributeError, OSError, TypeError, ValueError) as exc:
                    raise ValueError('Upload stream could not be restored after measuring its length.') from exc
                return end - self._start
            return self._stream.seek(offset, whence) - self._start
        except (AttributeError, OSError) as exc:
            raise io.UnsupportedOperation('Upload stream cannot be rewound.') from exc


class Client(ResourceCollection):
    """Synchronous SmartLombard API client with access to endpoint categories."""

    def __init__(self, http_client: httpx.Client | None = None, *, access_token: AccessToken | str | None = None,
                 base_urls: Mapping[str | ApiServer, str] | None = None, timeout: float = 30.0) -> None:
        """Create a client with optional transport, bearer token, and server URLs.

        The timeout is in seconds and applies when the SDK creates the HTTPX client.
        Server overrides must use HTTPS and omit credentials, query, and fragment.
        """
        self._owns_client = http_client is None
        self.http_client = http_client or httpx.Client(timeout=timeout)
        if not isinstance(self.http_client, httpx.Client):
            raise TypeError('http_client must be an httpx.Client.')
        self._token: AccessToken | None = None
        self.set_access_token(access_token)
        self._base_urls: dict[ApiServer, str] = {}
        for name, url in (base_urls or {}).items():
            try:
                server = name if isinstance(name, ApiServer) else ApiServer[name.upper()]
            except (KeyError, AttributeError) as exc:
                raise ValueError(f'Unknown API server: {name!r}') from exc
            parts = urlsplit(url)
            if parts.scheme != 'https' or not parts.hostname or parts.username is not None or parts.password is not None or '?' in url or '#' in url:
                raise ValueError('API base URL must be an HTTPS URL without credentials, query or fragment.')
            self._base_urls[server] = url.rstrip('/')
        super().__init__(self._call)

    def set_access_token(self, access_token: AccessToken | str | None) -> None:
        """Set the bearer token for subsequent calls, or clear it with None."""
        if isinstance(access_token, str):
            access_token = AccessToken(access_token)
        if access_token is not None and not isinstance(access_token, AccessToken):
            raise TypeError('access_token must be a string, AccessToken, or None.')
        self._token = access_token

    def authenticate(self, account_id: int, secret_key: str) -> AccessToken:
        """Obtain, store, and return an access token for the given account.

        Pass a positive account ID and a non-empty secret key. Invalid arguments
        raise ValueError. API failures raise ApiException, and an invalid token
        response raises UnexpectedResponseException.
        """
        if isinstance(account_id, bool) or not isinstance(account_id, int) or account_id < 1:
            raise ValueError('Account ID must be a positive integer.')
        if not isinstance(secret_key, str) or not secret_key:
            raise ValueError('Account ID and secret key are required.')
        response = self._call('POST', '/auth/access_token', body={'account_id': account_id, 'secret_key': secret_key},
                              authenticated=False, multipart=True)
        token_data = response.data.get('result', {}).get('access_token') if isinstance(response.data.get('result'), dict) else None
        if not isinstance(token_data, dict) or not isinstance(token_data.get('token'), str) or not token_data['token'] \
                or ('token_type' in token_data and str(token_data['token_type']).lower() != 'bearer'):
            raise UnexpectedResponseException(response.http_response)
        try:
            token = AccessToken(token_data['token'], token_data.get('expiration_time') if isinstance(token_data.get('expiration_time'), str) else None)
        except ValueError as exc:
            raise UnexpectedResponseException(response.http_response, exc) from exc
        self._token = token
        return token

    def request(self, method: str, path: str, *, query: Mapping[str, Any] | None = None,
                body: Mapping[str, Any] | None = None, server: ApiServer = ApiServer.EXCHANGE) -> ApiResponse:
        """Send an authenticated request to a path relative to the selected server.

        Pass a path beginning with a slash, query parameters separately, and a
        mapping for an optional JSON body. Returns the parsed API response.
        A missing token raises RuntimeError. API failures raise ApiException,
        and invalid response bodies raise UnexpectedResponseException.
        """
        return self._call(method, path, query=query, body=body, server=server)

    def _call(self, method: str, path: str, *, query: Mapping[str, Any] | None = None,
              body: Mapping[str, Any] | None = None, server: ApiServer = ApiServer.EXCHANGE,
              authenticated: bool = True, multipart: bool = False,
              files: Mapping[str, tuple[str | os.PathLike[str] | BinaryIO, str | None, str | None]] | None = None) -> ApiResponse:
        if not _valid_relative_path(path):
            raise ValueError('Invalid relative API path.')
        if authenticated and self._token is None:
            raise RuntimeError('Set an access token or call authenticate() first.')
        if (authenticated and server == ApiServer.GOODS
                and self._base_urls.get(ApiServer.EXCHANGE, ApiServer.EXCHANGE.value) != ApiServer.EXCHANGE.value
                and ApiServer.GOODS not in self._base_urls):
            raise ValueError('Set an explicit Goods API base URL when using a custom Exchange server.')
        base = self._base_urls.get(server, server.value)
        url = base + path
        query_items = _flatten_query(query or {})
        query_names = [name for name, _ in query_items]
        if len(query_names) != len(set(query_names)):
            raise ValueError('Query parameters must not produce duplicate names.')
        if query_items:
            url += '?' + urlencode(query_items, quote_via=quote, safe='~')
        headers = {'Accept': 'application/json'}
        if authenticated:
            headers['Authorization'] = f'Bearer {self._token.token}'
        kwargs: dict[str, Any] = {'headers': headers, 'follow_redirects': False}
        if body is not None:
            if multipart:
                boundary = 'smartlombard-' + secrets.token_hex(16)
                headers['Content-Type'] = f'multipart/form-data; boundary={boundary}'
                payload = ''.join(f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"\r\n\r\n{value}\r\n' for key, value in body.items())
                payload += f'--{boundary}--\r\n'
                kwargs['content'] = payload.encode()
            else:
                headers['Content-Type'] = 'application/json'
                kwargs['content'] = json.dumps(dict(body), ensure_ascii=False, allow_nan=False,
                                               separators=(',', ':')).encode('utf-8')
        opened: list[Any] = []
        caller_positions: list[tuple[Any, int]] = []
        try:
            if files:
                multipart_files = {}
                for name, part in files.items():
                    file, explicit_filename, content_type = part
                    position = 0
                    if isinstance(file, (str, os.PathLike)):
                        file_path = Path(file)
                        stream = file_path.open('rb')
                        opened.append(stream)
                        inferred_filename = file_path.name
                    else:
                        stream = file
                        try:
                            position = stream.tell()
                            caller_positions.append((stream, position))
                        except (AttributeError, OSError, TypeError):
                            pass
                        raw_filename = getattr(file, 'name', None)
                        inferred_filename = Path(raw_filename).name if isinstance(raw_filename, (str, os.PathLike)) else None
                    if content_type is None:
                        content_type = _sniff_image_content_type(stream)
                    if content_type is None:
                        raise ValueError('Cannot infer the uploaded file type; pass content_type explicitly for a non-seekable or unsupported file.')
                    if not isinstance(content_type, str) or not re.fullmatch(r'[A-Za-z0-9!#$&^_.+-]+/[A-Za-z0-9!#$&^_.+-]+', content_type):
                        raise ValueError('Invalid multipart content type.')
                    filename = explicit_filename or inferred_filename or _default_image_filename(content_type)
                    if not isinstance(filename, str) or not filename.strip() or Path(filename).name != filename or any(ord(ch) < 32 for ch in filename):
                        raise ValueError('Invalid multipart filename.')
                    multipart_files[name] = (filename, _UploadStream(stream, position), content_type)
                kwargs['files'] = multipart_files
            response = self.http_client.request(method.upper(), url, **kwargs)
        finally:
            for stream, position in caller_positions:
                try:
                    stream.seek(position)
                except (AttributeError, OSError, TypeError, ValueError):
                    pass
            for stream in opened:
                stream.close()
        raw = response.content
        if not raw and response.status_code == 204:
            return ApiResponse({}, response)
        try:
            data = json.loads(response.content, parse_float=_parse_json_float, parse_constant=_reject_json_constant)
            if not isinstance(data, dict):
                raise ValueError('Expected a JSON object.')
        except (json.JSONDecodeError, ValueError, UnicodeDecodeError) as exc:
            raise UnexpectedResponseException(response, exc) from exc
        api_response = ApiResponse(data, response)
        code = numeric_http_code(data.get('http_code'))
        if not 200 <= response.status_code < 300 or data.get('status') is False or (code is not None and code >= 400):
            raise ApiException(api_response)
        return api_response

    def close(self) -> None:
        """Close the HTTPX client created by the SDK, if one was created."""
        if self._owns_client:
            self.http_client.close()

    def __enter__(self) -> Client:
        """Return this client for use inside a with block."""
        return self

    def __exit__(self, *_: object) -> None:
        """Close the SDK-owned HTTPX client when leaving the with block."""
        self.close()
