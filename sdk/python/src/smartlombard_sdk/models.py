from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Generic, TypeVar, cast

import httpx


@dataclass(frozen=True, slots=True)
class AccessToken:
    token: str = field(repr=False)
    expiration_time: str | None = None

    def __post_init__(self) -> None:
        if not isinstance(self.token, str) or not self.token or any(ord(char) <= 32 or ord(char) == 127 for char in self.token):
            raise ValueError('Invalid access token.')


T = TypeVar("T")


@dataclass(frozen=True, slots=True)
class ApiResponse(Generic[T]):
    data: dict[str, Any]
    http_response: httpx.Response

    def result(self) -> T | None:
        return cast(T | None, self.data.get('result'))

    def metadata(self) -> dict[str, Any]:
        value = self.data.get('metadata')
        return value if isinstance(value, dict) else {}
