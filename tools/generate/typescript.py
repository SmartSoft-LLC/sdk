#!/usr/bin/env python3
"""Generate TypeScript resources from the upstream OpenAPI document and shared mapping."""
from __future__ import annotations

import argparse
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

from contract import load_spec, success_response_schema

ROOT = Path(__file__).resolve().parents[2]
SPEC = ROOT / "spec" / "upstream.json"
MAPPING = ROOT / "spec" / "operations.json"
OUT = ROOT / "sdk" / "typescript" / "src" / "resources"
METHODS = {"get", "post", "put", "patch", "delete", "head", "options", "trace"}
SERVERS = {
    "https://online.smartlombard.ru/api/exchange/v1": "Exchange",
    "https://goods.api.smartlombard.ru/api/exchange/v1": "Goods",
    "https://online.smartlombard.ru": "Status",
}


def resolve(spec: dict, value: dict) -> dict:
    while "$ref" in value:
        node = spec
        for part in value["$ref"].removeprefix("#/").split("/"):
            node = node[part.replace("~1", "/").replace("~0", "~")]
        value = node
    return value


def camel(value: str) -> str:
    return re.sub(r"_([a-z])", lambda match: match.group(1).upper(), value)


def class_name(category: str) -> str:
    return "".join(part.capitalize() for part in category.split("_"))


def type_name(value: str) -> str:
    return "".join(part[:1].upper() + part[1:] for part in re.split(r"[^A-Za-z0-9]+", value) if part)


def ts_type(spec: dict, schema: dict, response: bool = True) -> str:
    if schema.get("nullable"):
        non_nullable = dict(schema)
        non_nullable.pop("nullable")
        return f"{ts_type(spec, non_nullable, response)} | null"
    if "anyOf" in schema or "oneOf" in schema:
        variants = schema.get("anyOf", schema.get("oneOf", []))
        return " | ".join(ts_type(spec, option, response) for option in variants) or "JsonValue"
    if "allOf" in schema:
        return " & ".join(ts_type(spec, option, response) for option in schema["allOf"]) or "JsonObject"
    if "$ref" in schema:
        ref = schema["$ref"].removeprefix("#/components/schemas/")
        if ref in spec.get("components", {}).get("schemas", {}):
            return "Api" + type_name(ref) + ("" if response else "Input")
        try:
            return ts_type(spec, resolve(spec, schema), response)
        except (KeyError, ValueError):
            return "JsonValue"
    if "enum" in schema:
        values = schema["enum"]
        return " | ".join(json.dumps(value, ensure_ascii=False) for value in values) or "never"
    kind = schema.get("type")
    if kind == "array":
        return f"Array<{ts_type(spec, schema.get('items', {}), response)}>"
    if kind == "object" or "properties" in schema:
        properties = schema.get("properties", {})
        if not properties:
            if isinstance(schema.get("additionalProperties"), dict):
                return f"Record<string, {ts_type(spec, schema['additionalProperties'], response)}>"
            return "Record<string, JsonValue>"
        required = set(schema.get("required", []))
        fields = [f"{json.dumps(key)}{'?' if key not in required else ''}: {ts_type(spec, value, response)}" for key, value in properties.items()]
        fields.append("[key: string]: JsonValue | undefined")
        return "{ " + "; ".join(fields) + " }"
    if kind in ("integer", "number"):
        if response:
            # JSON может содержать мантиссу и экспоненту произвольной длины.
            return "number | string"
        return "number | `${bigint}`" if kind == "integer" else "number"
    if kind == "string":
        return "string"
    if kind == "boolean":
        return "boolean"
    return "JsonValue"


def render_models(spec: dict) -> str:
    chunks = ["import type { JsonObject, JsonValue, QueryValue } from './types.js';", ""]
    for name, schema in spec.get("components", {}).get("schemas", {}).items():
        if "$ref" in schema:
            continue
        for response in (True, False):
            model = f"Api{type_name(name)}" + ("" if response else "Input")
            if schema.get("type") != "object" and "properties" not in schema:
                chunks.append(f"export type {model} = {ts_type(spec, schema, response)};")
                continue
            required = set(schema.get("required", []))
            props = schema.get("properties", {})
            chunks.append(f"export interface {model} {{")
            for key, value in props.items():
                optional = "" if key in required else "?"
                chunks.append(f"  {json.dumps(key)}{optional}: {ts_type(spec, value, response)};")
            # Upstream payloads can evolve independently of this snapshot.
            chunks.extend(["  [key: string]: JsonValue | undefined;", "}"])
    return "\n".join(chunks) + "\n"



def find_collection(spec: dict, schema: dict) -> tuple[list[str], str] | None:
    schema = resolve(spec, schema)
    for key, value in schema.get("properties", {}).items():
        value = resolve(spec, value)
        if value.get("type") == "array":
            return [key], ts_type(spec, value.get("items", {}))
        if value.get("type") == "object":
            nested = find_collection(spec, value)
            if nested:
                return [key, *nested[0]], nested[1]
    return None


def build_operations(spec: dict, mappings: list[dict]) -> list[dict]:
    expected = {
        (method.upper(), path)
        for path, path_item in spec["paths"].items()
        for method in path_item
        if method.lower() in METHODS
    }
    by_key = {(item["method"].upper(), item["path"]): item for item in mappings}
    if len(by_key) != len(mappings):
        raise ValueError("Duplicate operation mapping")
    if set(by_key) != expected:
        raise ValueError(f"Operation mapping mismatch missing={sorted(expected-set(by_key))} stale={sorted(set(by_key)-expected)}")

    operations = []
    for path, path_item in spec["paths"].items():
        for method, raw in path_item.items():
            if method.lower() not in METHODS:
                continue
            operation = resolve(spec, raw)
            mapping = by_key[(method.upper(), path)]
            servers = operation.get("servers", path_item.get("servers", spec.get("servers", [])))
            urls = [server["url"] for server in servers]
            if len(urls) != 1 or urls[0] not in SERVERS:
                raise ValueError(f"Unknown or ambiguous server for {method.upper()} {path}: {urls}")
            parameters = [resolve(spec, parameter) for parameter in path_item.get("parameters", [])]
            parameters += [resolve(spec, parameter) for parameter in operation.get("parameters", [])]
            path_parameters = [parameter["name"] for parameter in parameters if parameter.get("in") == "path"]
            placeholders = re.findall(r"\{([^}]+)\}", path)
            if sorted(path_parameters) != sorted(placeholders):
                raise ValueError(f"Path parameter mismatch {method.upper()} {path}: {path_parameters} vs {placeholders}")
            security = operation.get("security", spec.get("security", []))
            if method.upper() == "POST" and path == "/auth/access_token":
                action = "authenticate"
            else:
                action = camel(mapping["action"])
            if any(op["category"] == mapping["category"] and op["action"] == action for op in operations):
                raise ValueError(f"Duplicate generated method {mapping['category']}.{action}")
            request_body = operation.get("requestBody")
            request_body = resolve(spec, request_body) if isinstance(request_body, dict) else request_body
            content = request_body.get("content", {}) if isinstance(request_body, dict) else {}
            json_schema = content.get("application/json", {}).get("schema", {})
            response_schema = success_response_schema(spec, operation)
            response_schema = resolve(spec, response_schema) if isinstance(response_schema, dict) else {}
            result_schema = response_schema.get("properties", {}).get("result", {})
            result_schema = resolve(spec, result_schema) if isinstance(result_schema, dict) else {}
            collection = find_collection(spec, result_schema)
            collection_path, item_type = collection if collection else (None, "JsonObject")
            query_params = [parameter for parameter in parameters if parameter.get("in") == "query"]
            query_type = type_name(mapping["category"]) + type_name(action) + "Query"
            if query_params:
                fields = []
                for parameter in query_params:
                    schema = resolve(spec, parameter.get("schema", {}))
                    field_type = ts_type(spec, schema, False)
                    fields.append(f"  {json.dumps(parameter['name'])}?: {field_type};")
                mapping.setdefault("_ts_query", {})[query_type] = "\n".join([f"export interface {query_type} {{", *fields, "  [key: string]: QueryValue;", "}"])
                if mapping["category"] == "images" and action == "upload":
                    file_query = query_type.replace("Query", "FileQuery")
                    mapping.setdefault("_ts_upload_query", {})[file_query] = (
                        "export type ImagesUploadFileQuery =\n"
                        "  | { type: 'pawn_good'; object_id: number | `${bigint}`; workplace_id?: number | `${bigint}` }\n"
                        "  | { type: 'client_avatar' | 'client_file'; object_id: number | `${bigint}`; workplace_id: number | `${bigint}` };"
                    )
            operations.append({
                "method": method.upper(), "path": path,
                "category": mapping["category"], "action": action,
                "params": placeholders + ([mapping["query_argument"]] if mapping.get("query_argument") else []),
                "queryArgument": mapping.get("query_argument"), "server": SERVERS[urls[0]],
                "auth": bool(security), "body": request_body is not None,
                "multipart": "multipart/form-data" in content,
                "queryType": query_type if query_params else None,
                "paginated": any(parameter.get("name") in ("page", "offset") for parameter in query_params),
                "bodyType": ts_type(spec, json_schema, False) if json_schema else "JsonObject",
                "collectionPath": collection_path if method.upper() == "GET" else None,
                "itemType": item_type,
                "paginationMode": "offset" if any(parameter.get("name") == "offset" for parameter in query_params) else "page",
                "responseType": "Response" + type_name(mapping["category"]) + type_name(action) + "Data",
                "resultType": "Result" + type_name(mapping["category"]) + type_name(action) + "Data",
                "responseTypeDefinition": ts_type(spec, response_schema) if response_schema else "JsonObject",
                "resultTypeDefinition": ts_type(spec, result_schema) if result_schema else "JsonValue",
            })
    return operations


def render(category: str, operations: list[dict], spec: dict) -> str:
    methods = []
    for operation in operations:
        params = [f"{camel(arg)}: string | number" for arg in operation["params"]]
        if operation["body"]:
            params.append(f"body: {operation['bodyType']}")
        opts_type = f"RequestOptions<Models.{operation['queryType']}>" if operation["queryType"] else "RequestOptions"
        body_type = operation["bodyType"]
        body_type = re.sub(r"\b(Api[A-Z][A-Za-z0-9]*)", r"Models.\1", body_type)
        response_type = f"Models.{operation['responseType']}"
        result_type = f"Models.{operation['resultType']}"
        params.append(f"options: {opts_type} = {{}}")
        if operation["body"]:
            params[-2] = f"body: {body_type}"
        path_expr = operation["path"]
        for arg in operation["params"]:
            path_expr = path_expr.replace("{" + arg + "}", "${encodePathSegment(" + camel(arg) + ")}")
        template = "`" + path_expr + "`" if operation["params"] else json.dumps(path_expr)
        body_expr = "body" if operation["body"] else "undefined"
        query_arg = operation["queryArgument"]
        query_expr = f"{{ ...options.query, {query_arg}: {camel(query_arg)} }}" if query_arg else "options.query ?? {}"
        validate = f"    encodePathSegment({camel(query_arg)});\n" if query_arg else ""
        methods.append(
            f"  {operation['action']}({', '.join(params)}): Promise<ApiResponse<{response_type}, {result_type}>> {{\n"
            + validate
            + f"    return this.client.request({json.dumps(operation['method'])}, {template}, {query_expr}, {body_expr}, ApiServer.{operation['server']}, {str(operation['auth']).lower()}, {str(operation['multipart']).lower()}, options.signal) as Promise<ApiResponse<{response_type}, {result_type}>>;\n"
            "  }"
        )
    return (
        "import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';\n"
        + "import type * as Models from '../models.js';\n"
        + ("import { iteratePages } from '../runtime.js';\n" if any(op.get("collectionPath") and op.get("paginated") for op in operations) else "")
        + "import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';\n\n"
        f"/** API operations for the {category.replace('_', ' ')} category. */\n"
        f"export class {class_name(category)} {{\n"
        "  constructor(private readonly client: RequestClient) {}\n\n"
        + "\n\n".join(methods)
        + "\n"
        + "\n".join(
            f"  /** Yield records lazily from the paginated response. */\n"
            f"  async *iterate{type_name(op['action'])}Pages({''.join(camel(arg) + ': string | number, ' for arg in op['params'])}options: RequestOptions<Models.{op['queryType']}> = {{}}): AsyncGenerator<{op['itemType'] if op['itemType'] in ('JsonValue', 'JsonObject') else 'Models.' + op['itemType']}> {{\n"
            f"    yield* iteratePages<{op['itemType'] if op['itemType'] in ('JsonValue', 'JsonObject') else 'Models.' + op['itemType']}>(options, async (query) => this.{op['action']}({''.join(camel(arg) + ', ' for arg in op['params'])}{{ ...options, query }}), {json.dumps(op['collectionPath'])}, {json.dumps(op['paginationMode'])});\n"
            "  }" for op in operations if op.get("collectionPath") and op.get("paginated")
        )
        + ("\n  uploadFile(file: Blob, filename: string, options: { query: Models.ImagesUploadFileQuery; signal?: AbortSignal }): Promise<ApiResponse<Models.ResponseImagesUploadData, Models.ResultImagesUploadData>> {\n"
           "    return this.client.uploadFile('/image/upload', file, filename, options?.query ?? {}, ApiServer.Exchange, true, options?.signal) as Promise<ApiResponse<Models.ResponseImagesUploadData, Models.ResultImagesUploadData>>;\n"
           "  }\n" if category == "images" else "")
        + "\n}\n"
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="fail if generated files are stale")
    args = parser.parse_args()
    spec = load_spec(SPEC)
    mappings = json.loads(MAPPING.read_text(encoding="utf-8"))
    operations = build_operations(spec, mappings)
    query_interfaces = {}
    upload_query_interfaces = {}
    for mapping in mappings:
        query_interfaces.update(mapping.pop("_ts_query", {}))
        upload_query_interfaces.update(mapping.pop("_ts_upload_query", {}))
    models = render_models(spec)
    response_models = []
    for operation in operations:
        response_models.append(f"export type {operation['responseType']} = {operation['responseTypeDefinition']};")
        response_models.append(f"export type {operation['resultType']} = {operation['resultTypeDefinition']};")
    models += "\n" + "\n".join(response_models) + "\n"
    models += "\n" + "\n\n".join([*query_interfaces.values(), *upload_query_interfaces.values()]) + "\n"
    groups: dict[str, list[dict]] = defaultdict(list)
    for operation in operations:
        if operation["category"] != "auth":
            groups[operation["category"]].append(operation)
    expected = {OUT / f"{category}.ts": render(category, group, spec) for category, group in groups.items()}
    expected[ROOT / "sdk" / "typescript" / "src" / "models.ts"] = models
    expected[OUT / "index.ts"] = "\n".join(
        f"export {{ {class_name(category)} }} from './{category}.js';" for category in groups
    ) + "\n"
    expected[OUT.parent / "index.ts"] = (
        "export { Client, type ClientOptions } from './client.js';\n"
        "export { AccessToken, ApiResponse, RequestOptions, JsonObject, JsonValue, QueryValue } from './types.js';\n"
        "export { ApiServer } from './runtime.js';\n"
        "export { ApiException, UnexpectedResponseException } from './errors.js';\n"
        "export * from './resources/index.js';\n"
        "export * from './models.js';\n"
    )
    changed = [path for path, value in expected.items() if not path.is_file() or path.read_text(encoding="utf-8") != value]
    stale = set(OUT.glob("*.ts")) - set(expected)
    if args.check and (changed or stale):
        names = [path.relative_to(ROOT).as_posix() for path in [*changed, *sorted(stale)]]
        print("Generated TypeScript files are stale:\n" + "\n".join(names), file=sys.stderr)
        return 1
    if not args.check:
        for path, value in expected.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(value, encoding="utf-8")
        for path in stale:
            path.unlink()
        print(f"Generated {len(expected)} TypeScript files from {len(operations)} operations.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (KeyError, TypeError, ValueError) as error:
        print(f"TypeScript generation failed: {error}", file=sys.stderr)
        raise SystemExit(2)
