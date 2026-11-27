from __future__ import annotations

import math

import httpx

from smartlombard_sdk.models import ApiResponse


class _ParsedInteger(int):
    """An integral JSON number originally written as a floating-point literal."""


def numeric_http_code(value: object) -> int | None:
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        if isinstance(value, _ParsedInteger):
            try:
                float(value)
            except OverflowError:
                return None
        return value
    if isinstance(value, float):
        numeric = float(value)
    elif isinstance(value, str) and value.strip():
        try:
            numeric = float(value)
        except ValueError:
            return None
    else:
        return None
    return int(numeric) if math.isfinite(numeric) else None


class ApiException(RuntimeError):
    def __init__(self, response: ApiResponse) -> None:
        self.response = response
        code = numeric_http_code(response.data.get('http_code'))
        self.code = code if code is not None and code >= 400 else response.http_response.status_code
        super().__init__('SmartLombard API request failed.')


class UnexpectedResponseException(RuntimeError):
    def __init__(self, response: httpx.Response, previous: Exception | None = None) -> None:
        self.response = response
        self.previous = previous
        self.code = response.status_code
        super().__init__('SmartLombard returned an unexpected response.')
