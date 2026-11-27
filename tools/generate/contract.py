#!/usr/bin/env python3
"""Read the published OpenAPI snapshot with the SDK's verified corrections."""

import json
from pathlib import Path

SPEC = Path(__file__).resolve().parents[2] / 'spec/upstream.json'


def _parent(document: dict, pointer: str) -> tuple[dict | list, str]:
    parts = [part.replace('~1', '/').replace('~0', '~') for part in pointer[1:].split('/')]
    node = document
    for part in parts[:-1]:
        node = node[int(part) if isinstance(node, list) else part]
    return node, parts[-1]


def _resolve(document: dict, value: dict) -> dict:
    while '$ref' in value:
        parent, key = _parent(document, value['$ref'].removeprefix('#'))
        value = parent[key]
    return value


def success_response_schema(spec: dict, operation: dict) -> dict:
    """Return the schema of the first documented successful JSON response."""
    responses = operation.get('responses', {})
    for code in sorted(responses):
        if len(code) != 3 or not code.startswith('2') or not (code.isdecimal() or code == '2XX'):
            continue
        response = _resolve(spec, responses[code])
        schema = response.get('content', {}).get('application/json', {}).get('schema')
        if schema:
            return _resolve(spec, schema)
    return {}


def load_spec(path: Path = SPEC) -> dict:
    """Return the effective SDK contract without modifying the upstream file."""
    document = json.loads(path.read_text(encoding='utf-8'))
    patches = path.parent / 'patches'
    for name in ('exchange-read.json', 'exchange-write.json', 'model-fields.json', 'validation-errors.json'):
        _apply_changes(document, json.loads((patches / name).read_text(encoding='utf-8')))
    return document


def _apply_changes(document: dict, changes: list[dict]) -> None:
    for change in changes:
        operation = change['op']
        parent, key = _parent(document, change['path'])
        if operation == 'test' and isinstance(parent, dict) and key in parent and parent[key] == change['value']:
            continue
        if operation == 'move':
            source, previous = _parent(document, change['from'])
            if source is not parent or previous not in parent or key in parent:
                raise ValueError(f'Cannot rename OpenAPI key {change["from"]} to {change["path"]}.')
            # Сохраняем порядок операций и полей при переименовании ключей.
            renamed = {key if name == previous else name: value for name, value in parent.items()}
            parent.clear()
            parent.update(renamed)
        elif operation == 'add' and isinstance(parent, list) and key == '-':
            parent.append(change['value'])
        elif operation in ('add', 'replace') and isinstance(parent, dict) and (key in parent) == (operation == 'replace'):
            parent[key] = change['value']
        else:
            raise ValueError(f'Cannot apply {operation} at {change["path"]}.')


if __name__ == '__main__':
    print(json.dumps(load_spec()))
