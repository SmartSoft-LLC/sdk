"""Regression tests for whole-library Go coverage."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

CHECKER = Path(__file__).resolve().parents[2] / 'sdk/go/tools/check_coverage.py'


class GoCoverageTest(unittest.TestCase):
    def test_blocks_without_statements_do_not_reduce_coverage(self):
        with tempfile.TemporaryDirectory() as directory:
            profile = Path(directory) / 'coverage.out'
            profile.write_text(
                'mode: set\n'
                'test.local/coverage/empty.go:2.25,2.36 1 1\n'
                'test.local/coverage/empty.go:2.37,2.39 0 0\n'
            )
            result = subprocess.run(
                [sys.executable, str(CHECKER), str(profile)], capture_output=True, text=True,
            )
            self.assertEqual(0, result.returncode, result.stdout + result.stderr)
            self.assertIn('Go statement coverage: 1/1', result.stdout)

    def test_uncovered_subpackage_fails_and_cross_package_tests_count(self):
        files = {
            'go.mod': 'module example.test/coverage\n\ngo 1.22\n',
            'library.go': 'package library\nfunc Answer() int { return 42 }\n',
            'sub/part.go': 'package sub\nfunc Answer() int { return 42 }\n',
            'examples/runner/main.go': 'package main\nfunc main() { println("example") }\n',
        }
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name, contents in files.items():
                file = root / name
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_text(contents)
            (root / 'tools').mkdir()
            checker = shutil.copy(CHECKER, root / 'tools')
            test_file = root / 'library_test.go'
            test_file.write_text('''package library
import "testing"
func TestAnswer(t *testing.T) {
    if Answer() != 42 { t.Fatal("unexpected answer") }
}
''')
            failed = subprocess.run([sys.executable, checker], cwd=root, capture_output=True, text=True)
            self.assertEqual(1, failed.returncode, failed.stdout + failed.stderr)
            self.assertIn('sub/part.go', failed.stderr)
            self.assertNotIn('examples/runner', failed.stderr)

            test_file.write_text('''package library
import (
    "testing"
    "example.test/coverage/sub"
)
func TestAnswer(t *testing.T) {
    if Answer() != sub.Answer() { t.Fatal("unexpected answer") }
}
''')
            passed = subprocess.run([sys.executable, checker], cwd=root, capture_output=True, text=True)
            self.assertEqual(0, passed.returncode, passed.stdout + passed.stderr)
            self.assertIn('Go statement coverage: 2/2', passed.stdout)


if __name__ == '__main__':
    unittest.main()
