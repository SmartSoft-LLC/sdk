#!/usr/bin/env python3
"""Generate categorized PHP resources and their endpoint reference from OpenAPI."""
from __future__ import annotations

import argparse
import json
import re
from collections import defaultdict
from pathlib import Path
from contract import load_spec, success_response_schema

ROOT = Path(__file__).resolve().parents[2]
PACKAGE = ROOT / "sdk/php"
SPEC = ROOT / "spec/upstream.json"
MAPPING = ROOT / "spec/operations.json"
RESOURCE_DIR = PACKAGE / "src/Resource"
TRAIT_OUT = PACKAGE / "src/Resources.php"
DOC_OUT = PACKAGE / "docs/endpoints.md"
MODELS_OUT = PACKAGE / "src/ApiModels.php"
METHODS = {"get", "post", "put", "patch", "delete", "head", "options", "trace"}
SERVERS = {
    "https://online.smartlombard.ru/api/exchange/v1": "Exchange",
    "https://goods.api.smartlombard.ru/api/exchange/v1": "Goods",
    "https://online.smartlombard.ru": "Status",
}



def camel(value: str) -> str:
    parts = value.split("_")
    return parts[0] + "".join(part[:1].upper() + part[1:] for part in parts[1:])



def load_mapping(spec: dict) -> tuple[dict, dict]:
    records = json.loads(MAPPING.read_text(encoding="utf-8"))
    expected = {(method.upper(), path) for path, item in spec["paths"].items()
                for method in item if method in METHODS}
    routes = {}
    accessors = {}
    seen = set()
    for record in records:
        key = (record["method"], record["path"])
        if key in seen:
            raise ValueError(f"Duplicate operation mapping: {key}")
        seen.add(key)
        for field in ("category", "action"):
            if not re.fullmatch(r"[a-z][a-z0-9]*(?:_[a-z0-9]+)*", record[field]):
                raise ValueError(f"Invalid {field}: {record[field]}")
        if key == ("POST", "/auth/access_token"):
            if (record["category"], record["action"]) != ("auth", "authenticate"):
                raise ValueError("Authentication must map to auth.authenticate")
            continue
        resource = "".join(part.capitalize() for part in record["category"].split("_"))
        routes[key] = (resource, camel(record["action"]), record.get("query_argument"))
        accessors[resource] = camel(record["category"])
    if seen != expected:
        raise ValueError(f"Operation mapping mismatch: missing={expected - seen}, stale={seen - expected}")
    return routes, accessors


def resolve_parameter(parameter: dict, spec: dict) -> dict:
    ref = parameter.get("$ref")
    while ref:
        parameter = spec["components"]
        for segment in ref.removeprefix("#/components/").split("/"):
            parameter = parameter[segment]
        ref = parameter.get("$ref")
    return parameter


def resolve_schema(schema: dict, spec: dict) -> dict:
    while "$ref" in schema:
        node = spec
        for segment in schema["$ref"].removeprefix("#/").split("/"):
            node = node[segment.replace("~1", "/").replace("~0", "~")]
        schema = node
    return schema


def phpdoc_type(schema: dict, spec: dict, depth: int = 0) -> str:
    if schema.get("nullable") is True:
        return phpdoc_type({key: value for key, value in schema.items() if key != "nullable"}, spec, depth) + "|null"
    ref = schema.get("$ref")
    if ref and ref.startswith("#/components/schemas/"):
        parts = ref.removeprefix("#/components/schemas/").split("/")
        if len(parts) == 1:
            return parts[0]
        node = spec["components"]["schemas"][parts[0]]
        for part in parts[1:]:
            node = node[part]
        return phpdoc_type(node, spec, depth + 1)
    if ref and ref.startswith("#/components/parameters/"):
        return phpdoc_type(resolve_schema(schema, spec), spec, depth)
    if "enum" in schema:
        values = [json.dumps(value, ensure_ascii=False) for value in schema["enum"]]
        return "|".join(values) or "mixed"
    if "oneOf" in schema or "anyOf" in schema:
        return "|".join(phpdoc_type(value, spec, depth + 1) for value in schema.get("oneOf", schema.get("anyOf", [])))
    if "allOf" in schema:
        return "&".join(phpdoc_type(value, spec, depth + 1) for value in schema["allOf"])
    kind = schema.get("type")
    if kind == "array":
        return f"list<{phpdoc_type(schema.get('items', {}), spec, depth + 1)}>"
    if kind == "object" or "properties" in schema:
        props = schema.get("properties", {})
        if not props:
            values = schema.get("additionalProperties")
            if isinstance(values, dict):
                return f"array<array-key, {phpdoc_type(values, spec, depth + 1)}>"
            return "array<string, mixed>"
        fields = []
        required = set(schema.get("required", []))
        for key, value in props.items():
            suffix = "" if key in required else "?"
            field_type = phpdoc_type(value, spec, depth + 1)
            fields.append(f"{key}{suffix}: {field_type}")
        return "array{" + ", ".join(fields) + (", ..." if depth == 0 else "") + "}"
    return {"integer": "int|numeric-string", "number": "int|float|numeric-string", "string": "string", "boolean": "bool"}.get(kind, "mixed")


def find_list_path(schema: dict, spec: dict, prefix: tuple[str, ...] = ()) -> tuple[str, ...] | None:
    schema = resolve_schema(schema, spec)
    if schema.get("type") == "array":
        return prefix
    for name, child in schema.get("properties", {}).items():
        found = find_list_path(child, spec, (*prefix, name))
        if found is not None:
            return found
    return None


def render_models(spec: dict) -> str:
    lines = ["<?php", "", "declare(strict_types=1);", "", "namespace SmartLombard\\Sdk;", "", "/**", " * OpenAPI component shapes. Fields stay optional where the source contract does not mark them required."]
    for name, schema in spec["components"]["schemas"].items():
        lines.append(f" * @phpstan-type {name} {phpdoc_type(schema, spec)}")
    lines.extend([" */", "abstract class ApiModels", "{", "}", ""])
    return "\n".join(lines)


def build_operations(spec: dict) -> list[dict]:
    routes, _ = load_mapping(spec)
    result = []
    for path, path_item in spec["paths"].items():
        if path_item.get("parameters"):
            raise ValueError(f"Shared path parameters are not supported: {path}")
        for method, operation in path_item.items():
            if method.lower() not in METHODS or (method.upper(), path) == ("POST", "/auth/access_token"):
                continue
            key = (method.upper(), path)
            if key not in routes:
                raise ValueError(f"No resource mapping for {method.upper()} {path}")
            resource, method_name, query_argument = routes[key]
            server_urls = [server["url"] for server in operation.get("servers", spec.get("servers", []))]
            server_names = {SERVERS[url] for url in server_urls if url in SERVERS}
            if len(server_names) != 1 or len(server_urls) != 1:
                raise ValueError(f"Unknown or ambiguous server for {method.upper()} {path}: {server_urls}")
            placeholders = re.findall(r"\{([^}]+)\}", path)
            params = [resolve_parameter(param, spec) for param in operation.get("parameters", [])]
            path_params = [param["name"] for param in params if param.get("in") == "path"]
            query_params = [param for param in params if param.get("in") == "query"]
            if sorted(placeholders) != sorted(path_params):
                raise ValueError(f"Path parameter mismatch for {method.upper()} {path}: {placeholders} vs {path_params}")
            if query_argument and query_argument not in {param["name"] for param in query_params}:
                raise ValueError(f"Query argument missing from {method.upper()} {path}: {query_argument}")
            body = operation.get("requestBody")
            if body:
                body = resolve_schema(body, spec)
            response_schema = success_response_schema(spec, operation)
            result_schema = response_schema.get("properties", {}).get("result", {})
            collection_path = find_list_path(result_schema, spec)
            pagination = None
            query_names = {param["name"] for param in query_params}
            if method.upper() == "GET" and "limit" in query_names:
                if "page" in query_names:
                    pagination = "page"
                elif "offset" in query_names:
                    pagination = "offset"
            if pagination and collection_path is None:
                raise ValueError(f"Paginated endpoint has no documented result array: {method.upper()} {path}")
            result.append({"method": method.upper(), "path": path, "operation": operation,
                           "resource": resource, "method_name": method_name,
                           "server": next(iter(server_names)), "path_params": placeholders, "query_argument": query_argument,
                           "has_body": body is not None, "body_required": bool(body and body.get("required")),
                           "body_schema": body.get("content", {}).get("application/json", {}).get("schema", {}) if body else {},
                           "query_params": query_params, "result_schema": result_schema, "pagination": pagination,
                           "collection_path": collection_path})
    return result


def render_resource(resource: str, operations: list[dict], spec: dict) -> str:
    models = set(spec["components"]["schemas"])
    used = set()
    for item in operations:
        body = item["body_schema"]
        if body:
            used.update(re.findall(r"\b[A-Z][A-Za-z0-9_]*\b", phpdoc_type(resolve_schema(body, spec), spec)))
        if item["result_schema"]:
            used.update(re.findall(r"\b[A-Z][A-Za-z0-9_]*\b", phpdoc_type(item["result_schema"], spec)))
        for param in item["query_params"]:
            used.update(re.findall(r"\b[A-Z][A-Za-z0-9_]*\b", phpdoc_type(param.get("schema", {}), spec)))
    imports = [f" * @phpstan-import-type {name} from \\SmartLombard\\Sdk\\ApiModels" for name in sorted(used & models)]
    lines = ["<?php", "", "declare(strict_types=1);", "", "namespace SmartLombard\\Sdk\\Resource;", "", "use SmartLombard\\Sdk\\ApiResponse;", "use SmartLombard\\Sdk\\ApiServer;", *(["use SmartLombard\\Sdk\\MultipartFile;"] if resource == "Images" else []), "", "/**", *imports, " */", f"final class {resource} extends Resource", "{"]
    for item in operations:
        op = item["operation"]
        summary = (op.get("summary") or "").replace("*/", "* /").strip()
        argument_params = item["path_params"] + ([item["query_argument"]] if item["query_argument"] else [])
        args = [f"int|string ${camel(param)}" for param in argument_params]
        if item["has_body"]:
            args.extend(["array $body", "array $query = []"])
        else:
            args.append("array $query = []")
        query_shape = "array{" + ", ".join(f"{param['name']}?: {phpdoc_type(param.get('schema', {}), spec)}" for param in item["query_params"]) + (", ..." if item["query_params"] else "...") + "}"
        body_schema = item["body_schema"]
        if body_schema:
            body_schema = resolve_schema(body_schema, spec)
        body_type = phpdoc_type(body_schema, spec) if body_schema else "array<string, mixed>"
        result_type = phpdoc_type(item["result_schema"], spec) if item["result_schema"] else "array<string, mixed>"
        lines.extend(["    /**", f"     * {summary}"])
        for param in item["path_params"]:
            lines.append(f"     * @param int|string ${camel(param)} Path parameter {param}.")
        if item["query_argument"]:
            lines.append(f"     * @param int|string ${camel(item['query_argument'])} Query parameter {item['query_argument']}.")
        if item["has_body"]:
            lines.append(f"     * @param {body_type} $body Request body.")
        lines.append(f"     * @param {query_shape} $query Query parameters.")
        lines.append(f"     * @return ApiResponse<{result_type}>")
        lines.extend(["     */", f"    public function {item['method_name']}({', '.join(args)}): ApiResponse", "    {"])
        path_parts = []
        for part in re.split(r"(\{[^}]+\})", item["path"]):
            if part.startswith("{") and part.endswith("}"):
                path_parts.append(f"rawurlencode((string) ${camel(part[1:-1])})")
            elif part:
                path_parts.append("'" + part.replace("'", "\\'") + "'")
        path = " . ".join(path_parts) if path_parts else "''"
        auth = "true" if op.get("security") else "false"
        query = f"['{item['query_argument']}' => ${camel(item['query_argument'])}] + $query" if item["query_argument"] else "$query"
        lines.extend(["        return $this->call(", f"            method: '{item['method']}',", f"            path: {path},",
                      f"            query: {query},", f"            body: {'$body' if item['has_body'] else 'null'},",
                      f"            server: ApiServer::{item['server']},", f"            authenticated: {auth},", "            multipart: false,",
                      "        );", "    }", ""])
        if item["pagination"]:
            params = [f"int|string ${camel(param)}" for param in argument_params]
            params.append("array $query = []")
            call_args = [f"${camel(param)}" for param in argument_params] + ["$query"]
            method = item["method_name"]
            lines.extend([
                "    /**",
                f"     * Lazily yields responses from successive pages returned by {method}().",
                f"     * @param {query_shape} $query Query parameters.",
                "     * @return \\Generator<int, ApiResponse>",
                "     */",
                f"    public function iterate{method[0].upper() + method[1:]}({', '.join(params)}): \\Generator",
                "    {",
                f"        return $this->paginate(fn (array $next): ApiResponse => $this->{method}({', '.join(call_args[:-1] + ['$next'])}), $query, '{item['pagination']}', [{', '.join(repr(name) for name in item['collection_path'] or ())}]);",
                "    }",
                "",
            ])
    if resource == "Images":
        lines.extend([
            "    /**",
            "     * Upload one image as the API's multipart `file` form part.",
            "     * @param array{object_id: positive-int|numeric-string, type: 'pawn_good'|'client_file'|'client_avatar', workplace_id?: positive-int|numeric-string, ...} $fields Query parameters.",
            "     * @return ApiResponse<array{message?: string, ...}>",
            "     */",
            "    public function uploadFile(string $filePath, array $fields = []): ApiResponse",
            "    {",
            "        if (array_key_exists('file', $fields)) {",
            "            throw new \\InvalidArgumentException('The file must be sent as a multipart part, not a query field.');",
            "        }",
            "        if (!is_file($filePath) || !is_readable($filePath)) {",
            "            throw new \\InvalidArgumentException('Upload file must be a readable regular file.');",
            "        }",
            "        $type = $fields['type'] ?? null;",
            "        if (!in_array($type, ['pawn_good', 'client_file', 'client_avatar'], true)) {",
            "            throw new \\InvalidArgumentException('type must be pawn_good, client_file, or client_avatar.');",
            "        }",
            "        $positiveId = static function (mixed $value): bool {",
            "            return (is_int($value) && $value > 0)",
            "                || (is_string($value) && preg_match('/^[0-9]+$/D', $value) && preg_match('/[1-9]/', $value));",
            "        };",
            "        if (!$positiveId($fields['object_id'] ?? null)) {",
            "            throw new \\InvalidArgumentException('object_id must be a positive integer or decimal string.');",
            "        }",
            "        if (($type !== 'pawn_good' || array_key_exists('workplace_id', $fields)) && !$positiveId($fields['workplace_id'] ?? null)) {",
            "            throw new \\InvalidArgumentException('workplace_id must be a positive integer or decimal string.');",
            "        }",
            "        $filename = basename($filePath);",
            "        $contentType = (new \\finfo(FILEINFO_MIME_TYPE))->file($filePath) ?: 'application/octet-stream';",
            "        $file = new MultipartFile($filePath, $filename, $contentType);",
            "",
            "        return $this->call('POST', '/image/upload', query: $fields, body: ['file' => $file], server: ApiServer::Exchange, authenticated: true, multipart: true);",
            "    }",
            "",
        ])
    lines.extend(["}", ""])
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check generated files without modifying them")
    options = parser.parse_args()
    spec = load_spec(SPEC)
    operations = build_operations(spec)
    _, accessors = load_mapping(spec)
    outputs = {}
    outputs[MODELS_OUT] = render_models(spec)
    by_resource: dict[str, list[dict]] = defaultdict(list)
    for item in operations:
        by_resource[item["resource"]].append(item)
    for resource, items in by_resource.items():
        names = [item["method_name"] for item in items]
        if len(names) != len(set(names)):
            raise ValueError(f"Method name collision in {resource}")
        outputs[RESOURCE_DIR / f"{resource}.php"] = render_resource(resource, items, spec)
    stale_files = [path for path in RESOURCE_DIR.glob("*.php")
                   if path.stem not in by_resource and path.stem != "Resource"]

    # Use fully qualified return/construction names to keep one stable import per class.
    trait = ["<?php", "", "declare(strict_types=1);", "", "namespace SmartLombard\\Sdk;", "", "trait Resources", "{"]
    for resource in sorted(by_resource):
        accessor = accessors[resource]
        trait.extend([f"    public function {accessor}(): \\SmartLombard\\Sdk\\Resource\\{resource}", "    {",
                      f"        return new \\SmartLombard\\Sdk\\Resource\\{resource}($this->call(...));", "    }", ""])
    trait.extend(["}", ""])
    outputs[TRAIT_OUT] = "\n".join(trait)

    docs = ["# API endpoints", "", "Ресурсы и методы SDK, сгенерированные из уточнённого контракта и `spec/operations.json`.", "", "| Вызов | HTTP | Путь | Сервер |", "|---|---|---|---|"]
    for item in operations:
        argument_params = item["path_params"] + ([item["query_argument"]] if item["query_argument"] else [])
        args = [f"int|string ${camel(param)}" for param in argument_params]
        if item["has_body"]:
            args.append("array $body")
        args.append("array $query = []")
        call = f"{accessors[item['resource']]}()->{item['method_name']}({', '.join(args)})"
        call = call.replace("|", r"\|")
        docs.append(f"| `{call}` | {item['method']} | `{item['path']}` | {item['server']} |")
    docs.append("| `images()->uploadFile(string $filePath, array $fields = [])` | POST | `/image/upload` (multipart file) | Exchange |")
    outputs[DOC_OUT] = "\n".join(docs) + "\n"
    if options.check:
        changed = [str(path.relative_to(ROOT)) for path, content in outputs.items()
                   if not path.is_file() or path.read_text(encoding="utf-8") != content]
        changed.extend(str(path.relative_to(ROOT)) for path in stale_files)
        if changed:
            parser.exit(1, "Generated files are out of date:\n" + "\n".join(changed) + "\n")
        print("Generated files are up to date")
    else:
        for path, content in outputs.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8")
        for path in stale_files:
            path.unlink()
    print(f"Generated {len(operations)} operations in {len(by_resource)} resources")
    print("Accessors: " + ", ".join(f"{accessors[name]}()" for name in sorted(by_resource)))


if __name__ == "__main__":
    main()
