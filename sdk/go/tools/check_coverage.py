#!/usr/bin/env python3
"""Require complete statement coverage across the Go library."""
from pathlib import Path
import subprocess
import sys

SDK = Path(__file__).resolve().parents[1]


def library_coverage() -> Path:
    """Run coverage for every package outside the examples directory."""
    listing = subprocess.check_output(
        ['go', 'list', '-buildvcs=false', '-f', '{{.ImportPath}} {{.Dir}}', './...'],
        cwd=SDK, text=True,
    )
    packages = []
    for line in listing.splitlines():
        package, directory = line.split(maxsplit=1)
        if not Path(directory).is_relative_to(SDK / 'examples'):
            packages.append(package)
    if not packages:
        raise ValueError('Go module contains no library packages')

    profile = SDK / 'coverage.out'
    subprocess.run([
        'go', 'test', '-buildvcs=false', '-coverpkg=' + ','.join(packages),
        '-coverprofile=' + str(profile), *packages,
    ], cwd=SDK, check=True)
    return profile


def check_coverage(profile: Path) -> int:
    """Check every instrumented statement without rounding."""
    lines = profile.read_text(encoding='utf-8').splitlines()
    if not lines or not lines[0].startswith('mode: '):
        raise ValueError('invalid Go coverage profile')

    blocks: dict[str, tuple[int, int]] = {}
    for line in lines[1:]:
        location, statements, count = line.rsplit(' ', 2)
        statements, count = int(statements), int(count)
        _, previous_count = blocks.get(location, (statements, 0))
        # Один и тот же блок может участвовать в тестах нескольких пакетов.
        blocks[location] = (statements, max(previous_count, count))

    total = sum(statements for statements, _ in blocks.values())
    if not total:
        raise ValueError('coverage profile contains no statements')
    covered = sum(statements for statements, count in blocks.values() if count)
    print(f'Go statement coverage: {covered}/{total}')

    uncovered = [location for location, (statements, count) in blocks.items() if statements and not count]
    if uncovered:
        print('Uncovered blocks:', *uncovered, sep='\n', file=sys.stderr)
        return 1
    return 0


def main() -> int:
    if len(sys.argv) > 2:
        print('Usage: python3 tools/check_coverage.py [coverage.out]', file=sys.stderr)
        return 2
    profile = Path(sys.argv[1]) if len(sys.argv) == 2 else library_coverage()
    return check_coverage(profile)


if __name__ == '__main__':
    sys.exit(main())
