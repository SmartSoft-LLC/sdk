"""The additional SDK generators obey the same reproducibility contract."""
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import types
import typing
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]


class LanguageGeneratorsTest(unittest.TestCase):
    def test_python_component_required_fields(self):
        module_spec = importlib.util.spec_from_file_location('python_generator', ROOT / 'tools/generate/python.py')
        generator = importlib.util.module_from_spec(module_spec)
        with patch.object(sys, 'path', [str(ROOT / 'tools/generate'), *sys.path]):
            module_spec.loader.exec_module(generator)
        spec = {'components': {'schemas': {'Example': {
            'type': 'object',
            'required': ['name'],
            'properties': {'name': {'type': 'string'}, 'age': {'type': 'integer'}},
        }}}}
        module = types.ModuleType('generated_python_types')
        with patch.dict(sys.modules, {module.__name__: module}):
            exec(generator.render_types(spec, []), module.__dict__)
            annotations = typing.get_type_hints(module.Example, include_extras=True)
        self.assertEqual(typing.Required[str], annotations['name'])
        self.assertEqual(int, annotations['age'])
        self.assertEqual(frozenset({'name'}), module.Example.__required_keys__)
        self.assertEqual(frozenset({'age'}), module.Example.__optional_keys__)

        spec['components']['schemas']['Example']['properties']['name'] = {'$ref': '#/components/schemas/Later'}
        spec['components']['schemas']['Later'] = {
            'type': 'object', 'properties': {'value': {'type': 'string'}},
        }
        module = types.ModuleType('generated_python_types')
        with patch.dict(sys.modules, {module.__name__: module}):
            exec(generator.render_types(spec, []), module.__dict__)
            annotations = typing.get_type_hints(module.Example, include_extras=True)
        self.assertEqual(typing.Required[module.Later], annotations['name'])
        self.assertEqual(frozenset({'name'}), module.Example.__required_keys__)
        self.assertEqual(frozenset({'age'}), module.Example.__optional_keys__)

        with patch.object(sys, 'path', [str(ROOT / 'tools/generate'), *sys.path]):
            from contract import load_spec
        module = types.ModuleType('generated_python_types')
        with patch.dict(sys.modules, {module.__name__: module}):
            exec(generator.render_types(load_spec(), []), module.__dict__)
            annotations = typing.get_type_hints(module.DocumentEdit, include_extras=True)
        self.assertEqual(frozenset({'document_type', 'series_number'}), module.DocumentEdit.__required_keys__)
        self.assertEqual(typing.Required[int], annotations['document_type'])

    def test_generation_and_check_are_deterministic(self):
        for language, output, suffix in [('python', 'src/smartlombard_sdk/resources', '.py'), ('typescript', 'src/resources', '.ts'), ('go', '.', '.go')]:
            with self.subTest(language=language), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                (root / 'tools/generate').mkdir(parents=True)
                shutil.copy(ROOT / f'tools/generate/{language}.py', root / f'tools/generate/{language}.py')
                shutil.copy(ROOT / 'tools/generate/contract.py', root / 'tools/generate/contract.py')
                shutil.copytree(ROOT / 'spec', root / 'spec')
                if language == 'go':
                    shutil.copytree(ROOT / 'tests/fixtures', root / 'tests/fixtures')
                command = [sys.executable, str(root / f'tools/generate/{language}.py')]
                generated = subprocess.run(command, capture_output=True, text=True)
                self.assertEqual(0, generated.returncode, generated.stderr)
                package = root / f'sdk/{language}'
                files = {p: p.read_bytes() for p in package.rglob('*') if p.is_file()}
                self.assertTrue(files)
                subprocess.run(command, check=True, capture_output=True)
                self.assertEqual(files, {p: p.read_bytes() for p in files})
                subprocess.run(command + ['--check'], check=True, capture_output=True)
                if language == 'go':
                    fixture = root / 'tests/fixtures/contract.json'
                    original = fixture.read_text()
                    fixture.write_text(original + '\n')
                    changed_fixture = subprocess.run(command + ['--check'], capture_output=True, text=True)
                    self.assertNotEqual(0, changed_fixture.returncode)
                    self.assertIn('testdata/contract.json', changed_fixture.stdout + changed_fixture.stderr)
                    fixture.write_text(original)
                target = next(p for p in files if p.parent == package / output and p.stem not in ['__init__', 'index'])
                target.write_text('outdated\n')
                orphan = package / output / ('orphan_resource' + suffix if language == 'go' else 'orphan' + suffix)
                orphan.write_text('orphan\n')
                checked = subprocess.run(command + ['--check'], capture_output=True, text=True)
                self.assertNotEqual(0, checked.returncode)
                self.assertIn(target.name, checked.stdout + checked.stderr)
                self.assertIn(orphan.name, checked.stdout + checked.stderr)
                self.assertEqual('outdated\n', target.read_text())
                self.assertEqual('orphan\n', orphan.read_text())

    def test_shared_path_parameters_and_escaped_json_pointers(self):
        for language in ['python', 'typescript']:
            with self.subTest(language=language), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                (root / 'tools/generate').mkdir(parents=True)
                shutil.copy(ROOT / f'tools/generate/{language}.py', root / f'tools/generate/{language}.py')
                shutil.copy(ROOT / 'tools/generate/contract.py', root / 'tools/generate/contract.py')
                shutil.copytree(ROOT / 'spec', root / 'spec')
                command = [sys.executable, str(root / f'tools/generate/{language}.py')]
                subprocess.run(command, check=True, capture_output=True)
                path = root / 'spec/upstream.json'
                spec = json.loads(path.read_text())
                item = spec['paths']['/pawn_tickets/{pawn_ticket_id}']
                parameters = item['get'].pop('parameters')
                resolved = []
                for parameter in parameters:
                    while '$ref' in parameter:
                        node = spec
                        for segment in parameter['$ref'].removeprefix('#/').split('/'):
                            node = node[segment.replace('~1', '/').replace('~0', '~')]
                        parameter = node
                    resolved.append(parameter)
                identifier = next(p for p in resolved if p['in'] == 'path')
                spec['components']['parameters']['Shared/Path~ID'] = identifier
                item['parameters'] = [{'$ref': '#/components/parameters/Shared~1Path~0ID'}]
                item['get']['parameters'] = [p for p in resolved if p['in'] != 'path']
                path.write_text(json.dumps(spec))
                result = subprocess.run(command + ['--check'], capture_output=True, text=True)
                self.assertEqual(0, result.returncode, result.stdout + result.stderr)

    def test_missing_and_duplicate_mappings_fail(self):
        for language in ['python', 'typescript']:
            with self.subTest(language=language), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                (root / 'tools/generate').mkdir(parents=True)
                shutil.copy(ROOT / f'tools/generate/{language}.py', root / f'tools/generate/{language}.py')
                shutil.copy(ROOT / 'tools/generate/contract.py', root / 'tools/generate/contract.py')
                shutil.copytree(ROOT / 'spec', root / 'spec')
                path = root / 'spec/operations.json'
                records = json.loads(path.read_text())
                for changed in [records[1:], records + [records[0]]]:
                    path.write_text(json.dumps(changed))
                    result = subprocess.run([sys.executable, str(root / f'tools/generate/{language}.py')], capture_output=True)
                    self.assertNotEqual(0, result.returncode)


if __name__ == '__main__':
    unittest.main()
