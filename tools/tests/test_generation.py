"""Checks for the shared contract and deterministic PHP generation."""
import copy
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from tools.generate import contract

ROOT = Path(__file__).resolve().parents[2]
MODULE = importlib.util.spec_from_file_location("php_generator", ROOT / "tools/generate/php.py")
generator = importlib.util.module_from_spec(MODULE)
with patch.dict(sys.modules, {"contract": contract}):
    MODULE.loader.exec_module(generator)


class GenerationTest(unittest.TestCase):
    def setUp(self):
        self.spec = contract.load_spec()
        self.mapping = json.loads((ROOT / "spec/operations.json").read_text())

    def test_verified_exchange_corrections_keep_the_public_snapshot_intact(self):
        public = json.loads(contract.SPEC.read_text())
        paths = self.spec["paths"]
        self.assertNotIn("/subcategory/{category_id}", paths)
        self.assertIn("/subcategory/{category_id}", public["paths"])
        self.assertIn("/subcategories/{category_id}", paths)
        self.assertNotIn("/storage_places/{workplace_id}", paths)
        parameter = self.spec["components"]["parameters"]["WorkplaceId"]
        self.assertEqual(("workplace_id", "query", True), (parameter["name"], parameter["in"], parameter["required"]))
        for path, key in [("/storage_places", "storage_places"), ("/clients/legal_persons", "clients_legal_persons")]:
            response = paths[path]["get"]["responses"]["200"]["content"]["application/json"]["schema"]
            self.assertEqual({key}, set(response["properties"]["result"]["properties"]))
        schemas = self.spec["components"]["schemas"]
        operation = schemas["Operation"]["properties"]
        self.assertNotIn("elementary_operations", operation)
        for data in operation["elementary_operation"]["properties"].values():
            self.assertIn("pawn_ticket_id", data["properties"])
            self.assertNotIn("pawn_tiket_id", data["properties"])
        for shape in [operation, schemas["ElementaryOperation"]["properties"]]:
            self.assertEqual("string", shape["time"]["type"])
        for path in ["/operations", "/elementary_operations"]:
            params = {item["name"]: item for item in paths[path]["get"]["parameters"] if "name" in item}
            for boundary in ["begin", "end"]:
                self.assertEqual("string", params[f"time_{boundary}"]["schema"]["type"])
                self.assertIn("UTC", params[f"date_{boundary}"]["description"])
        for path in ["/operations", "/pawn_tickets"]:
            refs = {item.get("$ref") for item in paths[path]["get"]["parameters"]}
            self.assertTrue({"#/components/parameters/updatedAtBegin", "#/components/parameters/updatedAtEnd"} <= refs)
        pawn_filters = {item.get("name") for item in paths["/pawn_tickets"]["get"]["parameters"]}
        self.assertTrue({f"{event}_time_{boundary}" for event in ("open", "close", "end") for boundary in ("begin", "end")} <= pawn_filters)
        pawn_fields = schemas["PawnTicket"]["properties"]
        for field in ("open_time", "close_time", "end_time", "grace_period_end_time", "grace_period_end_date"):
            self.assertEqual("string", pawn_fields[field]["type"])
        public_upload = public["paths"]["/image/upload"]["post"]
        effective_upload = paths["/image/upload"]["post"]
        self.assertEqual(public_upload["parameters"], effective_upload["parameters"])
        self.assertEqual(public_upload.get("requestBody"), effective_upload.get("requestBody"))

    def test_every_documented_operation_has_a_mapping(self):
        routes, accessors = generator.load_mapping(self.spec)
        operations = generator.build_operations(self.spec)
        expected = sum(method in generator.METHODS for item in self.spec["paths"].values() for method in item)
        self.assertEqual(expected, len(self.mapping))
        self.assertEqual(expected - 1, len(routes))
        self.assertEqual(len(routes), len(operations))
        self.assertEqual(set(accessors), {item["resource"] for item in operations})

    def test_response_model_types_match_exchange_and_goods(self):
        schemas = self.spec["components"]["schemas"]
        ticket = schemas["PawnTicket"]["properties"]
        for amount in ("loan_amount", "paid_percents", "accrued_percent"):
            self.assertEqual("string", ticket[amount]["type"])
        for amount in ticket["pawn_ticket_debt"]["properties"].values():
            self.assertEqual([{"type": "string", "format": "decimal"}, {"type": "integer", "enum": [0]}], amount["oneOf"])
        for model, field in (("PawnTicket", "close_time"), ("Good", "status_time"),
                             ("Contract", "open_time"), ("Document_edit", "expiration_date")):
            schema = schemas[model]["properties"][field]
            self.assertEqual("string|null", generator.phpdoc_type(schema, self.spec))
        self.assertEqual("27.11.2026 12:34:56", ticket["updated_at"]["example"])

    def test_list_and_detail_result_envelopes_match_exchange(self):
        for path, field in [("/entities", "entities"), ("/metals", "metals"),
                            ("/operations/{operation_id}", "operation"),
                            ("/elementary_operations/{operation_id}", "operation")]:
            with self.subTest(path=path):
                response = self.spec["paths"][path]["get"]["responses"]["200"]
                schema = response["content"]["application/json"]["schema"]
                result = schema["properties"]["result"]["properties"]
                self.assertEqual({field}, result.keys())
        enum = self.spec["components"]["schemas"]["ElementaryOperation"]["properties"]["test_operation"]["enum"]
        self.assertEqual([0, 1], enum)

    def test_goods_contract_allows_decimal_null_and_sparse_workplace_ids(self):
        schemas = self.spec["components"]["schemas"]
        fields = schemas["Contract"]["properties"]
        self.assertEqual("int|float|numeric-string|null", generator.phpdoc_type(fields["sale_price"], self.spec))
        self.assertEqual("string|null", generator.phpdoc_type(fields["comment"], self.spec))
        self.assertEqual("list<int|numeric-string|null>|array<array-key, int|numeric-string|null>",
                         generator.phpdoc_type(fields["workplace_ids"], self.spec))
        self.assertEqual("array", schemas["Good"]["properties"]["images_links"]["type"])
        self.assertEqual("array", schemas["PawnGood"]["properties"]["images_links"]["type"])

    def test_write_response_shapes_match_exchange(self):
        cases = [
            ("/cash/open", "post", {"message"}),
            ("/cash/close", "post", {"message"}),
            ("/clients/natural_persons/bank_card/{bank_card_id}", "put", {"message"}),
            ("/clients/natural_persons", "post", {"natural_person_id", "natural_person_documents_id",
                                                 "natural_person_bank_cards_id", "natural_person_loyalty_card_id"}),
        ]
        for path, method, expected in cases:
            operation = self.spec["paths"][path][method]
            schema = contract.success_response_schema(self.spec, operation)
            self.assertEqual(expected, schema["properties"]["result"]["properties"].keys())
        upload = self.spec["paths"]["/image/upload"]["post"]["responses"]
        for status in ("200", "201"):
            schema = upload[status]["content"]["application/json"]["schema"]["properties"]
            self.assertEqual({"id", "url", "urlfull", "account_id", "date"}, schema["metadata"]["properties"].keys())

    def test_successful_json_response_can_follow_a_bodyless_status_and_reference(self):
        schema = {"type": "object", "properties": {"result": {"type": "object"}}}
        response = {"content": {"application/json": {"schema": {"$ref": "#/components/schemas/Envelope"}}}}
        spec = {"components": {"schemas": {"Envelope": schema}, "responses": {"Created": response}}}
        operation = {"responses": {"200": {"description": "Empty"}, "201": {"$ref": "#/components/responses/Created"}}}
        self.assertEqual(schema, contract.success_response_schema(spec, operation))

    def test_validation_responses_describe_the_actual_error_field(self):
        components = self.spec["components"]
        for name in ("ErrorValidationFailed", "ErrorValidationFailed_edit", "ErrorValidationFailed_goods"):
            response = components["responses"][name]
            schema = generator.resolve_schema(response["content"]["application/json"]["schema"], self.spec)
            self.assertEqual({"status", "http_code", "error"}, set(schema["required"]))
            self.assertEqual([False], schema["properties"]["status"]["enum"])
            self.assertEqual([412], schema["properties"]["http_code"]["enum"])
        exchange = components["schemas"]["ExchangeValidationError"]["properties"]["error"]["oneOf"]
        self.assertEqual("#/components/schemas/ExchangeValidationIssue", exchange[0]["$ref"])
        self.assertEqual("array", exchange[1]["type"])
        goods = components["schemas"]["GoodsValidationError"]["properties"]["error"]
        self.assertEqual(["message"], goods["required"])

    def test_missing_and_duplicate_mappings_fail(self):
        variants = [self.mapping[1:], self.mapping + [self.mapping[0]]]
        with tempfile.TemporaryDirectory() as directory:
            mapping = Path(directory) / "operations.json"
            for records in variants:
                with self.subTest(records=len(records)):
                    mapping.write_text(json.dumps(records))
                    with patch.object(generator, "MAPPING", mapping), self.assertRaises(ValueError):
                        generator.load_mapping(self.spec)

    def test_new_api_operation_requires_explicit_mapping(self):
        self.spec["paths"]["/new_operation"] = {"get": {}}
        with self.assertRaisesRegex(ValueError, "Operation mapping mismatch"):
            generator.build_operations(self.spec)

    def test_path_parameters_must_match_placeholders(self):
        path_item = copy.deepcopy(self.spec["paths"]["/pawn_tickets/{pawn_ticket_id}"])
        path_item["get"]["parameters"] = []
        self.spec["paths"]["/pawn_tickets/{pawn_ticket_id}"] = path_item
        with self.assertRaisesRegex(ValueError, "Path parameter mismatch"):
            generator.build_operations(self.spec)

    def test_check_detects_drift_and_never_rewrites_files(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "tools/generate").mkdir(parents=True)
            shutil.copy(ROOT / "tools/generate/php.py", root / "tools/generate/php.py")
            shutil.copy(ROOT / "tools/generate/contract.py", root / "tools/generate/contract.py")
            shutil.copytree(ROOT / "spec", root / "spec")
            source = root / "sdk/php/src/Resource"
            source.mkdir(parents=True)
            (source / "Resource.php").write_text("manual base class\n")
            command = [sys.executable, str(root / "tools/generate/php.py")]
            generated = subprocess.run(command, cwd=directory, capture_output=True, text=True)
            self.assertEqual(0, generated.returncode, generated.stderr)
            files = {path: path.read_bytes() for path in (root / "sdk").rglob("*") if path.is_file()}
            subprocess.run(command, cwd=directory, check=True, capture_output=True)
            self.assertEqual(files, {path: path.read_bytes() for path in files})
            good = subprocess.run(command + ["--check"], cwd=directory, capture_output=True)
            self.assertEqual(0, good.returncode, good.stderr)
            changed = source / "PawnTickets.php"
            changed.write_text("local edit\n")
            stale = source / "Removed.php"
            stale.write_text("old generated class\n")
            bad = subprocess.run(command + ["--check"], cwd=directory, capture_output=True, text=True)
            self.assertNotEqual(0, bad.returncode)
            self.assertIn("PawnTickets.php", bad.stderr)
            self.assertIn("Removed.php", bad.stderr)
            self.assertEqual("local edit\n", changed.read_text())
            self.assertTrue(stale.exists())
            self.assertEqual("manual base class\n", (source / "Resource.php").read_text())


if __name__ == "__main__":
    unittest.main()
