"""Check that the pinned historical inventory accounts for every selected commit."""

from collections import Counter
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
INVENTORY = Path(__file__).with_name('historical-regression-inventory.md')
BASELINE = '7299a812'
EXPLICIT = {'52fff64d', '552a3770'}
FIX = re.compile(r'^fix(?:\([^)]*\))?!?: ')
LEGACY_FIX = re.compile(r'^fixed: ')
RISK = re.compile(
    r'\b(security|reverts?|rac(?:e|es|ing)|guards?|atomic(?:ally)?|harden(?:ing)?|'
    r'rollback|single-use|fail.closed|bypass|saniti[sz]e|csrf|xss|leaks?|concurren[ct]y?|'
    r'fail.open|protect|permissions|rate.limit|secure|unsecured|session|credentials?)\b',
    re.IGNORECASE,
)
ROW = re.compile(r'^\| +`([0-9a-f]{8})` +\| +(.*?) +\| +(Covered|P[123]|N/A) +\| +(.+?) +\|$')
TEST_PATH = re.compile(r'\b(U|N|C|Node) `([^`]+)`')
PREFIXES = {
    'U': 'test/unit/', 'N': 'test/nuxt/', 'C': 'packages/create-nuxt-saas/test/',
    'Node': 'test/node/',
}


def selected_history():
    history = subprocess.check_output(
        ['git', 'log', BASELINE, '--format=%H%x09%s'], cwd=ROOT, text=True,
    )
    for line in history.splitlines():
        full_hash, subject = line.split('\t', 1)
        short_hash = full_hash[:8]
        if FIX.match(subject) or LEGACY_FIX.match(subject) or RISK.search(subject) or short_hash in EXPLICIT:
            yield short_hash, subject


def main():
    expected = dict(selected_history())
    seen = Counter()
    status_counts = Counter()
    errors = []
    for line in INVENTORY.read_text().splitlines():
        if not line.startswith('| `'):
            continue
        row = ROW.fullmatch(line)
        if row is None:
            errors.append(f'invalid row: {line}')
            continue
        sha, subject, status, disposition = row.groups()
        seen[sha] += 1
        status_counts[status] += 1
        if expected.get(sha) != subject:
            errors.append(f'unexpected hash or mismatched subject: {sha} {subject}')
        paths = TEST_PATH.findall(disposition)
        if status == 'Covered' and not paths:
            errors.append(f'covered row has no test path and runner: {sha}')
        for runner, path in paths:
            if not path.startswith(PREFIXES[runner]) or not (ROOT / path).is_file():
                errors.append(f'{sha}: invalid {runner} test path: {path}')

    errors.extend(f'missing commit: {sha} {expected[sha]}' for sha in expected.keys() - seen.keys())
    errors.extend(f'duplicate commit: {sha}' for sha, count in seen.items() if count > 1)
    if errors:
        sys.exit('\n'.join(sorted(errors)))
    fix_count = sum(bool(FIX.match(subject)) for subject in expected.values())
    statuses = ', '.join(f'{status}: {status_counts[status]}' for status in ('Covered', 'P1', 'P2', 'P3', 'N/A'))
    print(f'{len(expected)} selected commits: {fix_count} conventional fixes, '
          f'{len(expected) - fix_count} other candidates; {statuses}')


if __name__ == '__main__':
    main()
