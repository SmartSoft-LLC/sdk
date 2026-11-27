from __future__ import annotations

import math
import re
from collections.abc import Mapping
from typing import Any
from urllib.parse import unquote


def _flatten_query(values: Mapping[str, Any], prefix: str = '') -> list[tuple[str, str]]:
    result: list[tuple[str, str]] = []
    for key, value in values.items():
        name = f'{prefix}[{key}]' if prefix else str(key)
        if value is None:
            continue
        if isinstance(value, Mapping):
            result.extend(_flatten_query(value, name))
        elif isinstance(value, (list, tuple)):
            for index, item in enumerate(value):
                result.extend(_flatten_query({str(index): item}, name))
        elif isinstance(value, bool):
            result.append((name, '1' if value else '0'))
        elif isinstance(value, float) and not math.isfinite(value):
            raise ValueError(f'Query value for {name} must be finite.')
        elif isinstance(value, (str, int, float)):
            result.append((name, str(value)))
        else:
            raise TypeError(f'Unsupported query value for {name}: {type(value).__name__}')
    return result


def _valid_relative_path(path: str) -> bool:
    if not path.startswith('/') or path.startswith('//') or re.search(r'[?#\\\x00-\x20\x7f]', path):
        return False
    if re.search(r'(?:^|/)\.{1,2}(?:/|$)', unquote(path)):
        return False
    return True


class Resource:
    def __init__(self, transport: Any) -> None:
        self._call = transport
