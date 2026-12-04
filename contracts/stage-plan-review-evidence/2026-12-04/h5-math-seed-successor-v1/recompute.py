#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Verify the H3 predecessor and compute its H5 successor with the sealed scope algorithm."""
import argparse
import importlib.util
import json
from pathlib import Path

BASELINE = '45bfe0eb8ab044a4bf22da03219ad6729bba3db8'
DATA = Path('curricula/DE/Gymnasium')
H3_DIR = Path('contracts/stage-plan-review-evidence/2026-12-04/h3-math-seed-successor-v1')
H3_DELTA = H3_DIR / 'seed-fixtures.actual.json'
spec = importlib.util.spec_from_file_location(
    'sealed_h3', Path(__file__).resolve().parent.parent / 'h3-math-seed-successor-v1/recompute.py')
h3 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h3)
read = h3.read
set_hash = h3.set_hash


def retained_fixtures(repo):
    for path in [H3_DIR / 'recompute.py', H3_DELTA]:
        assert read(repo, path, BASELINE) == (repo / path).read_bytes(), f'Modified predecessor {path}'
    retained = h3.retained_fixtures(repo)
    for key, delta in json.loads(read(repo, H3_DELTA, BASELINE))['scopes'].items():
        row = retained[key]
        for field in ('Seed', 'Learning'):
            name = f'current{field}AtomicGoalIds'
            if name in row:
                ids = set(row[name])
                ids.difference_update(delta[f'removed{field}AtomicGoalIds'])
                ids.update(delta[f'added{field}AtomicGoalIds'])
                row[name] = sorted(ids)
            row[name + 'Sha256'] = delta[name + 'Sha256']
    return retained


def compute(repo, revision, keys):
    # Use the historical role/filter/closure implementation unchanged. Allow the
    # audit probe to inject frozen candidate bytes; restore the old reader after.
    original = h3.read
    try:
        h3.read = read
        return h3.compute(repo, revision, keys)
    finally:
        h3.read = original


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    retained = retained_fixtures(args.repo)
    before = compute(args.repo, BASELINE, retained)
    after = compute(args.repo, None, retained)
    changes = {}
    for key, row in retained.items():
        before_seed, before_learning, view = before[key]
        for field, computed in [('Seed', before_seed), ('Learning', before_learning)]:
            if (value := row.get(f'current{field}AtomicGoalIds')) is not None:
                assert set(value) == computed, f'{key}: {field} IDs differ from the H3 predecessor'
            if (digest := row.get(f'current{field}AtomicGoalIdsSha256')) is not None:
                assert set_hash(computed) == digest, (key, field, digest, set_hash(computed))
        after_seed, after_learning, after_view = after[key]
        assert view == after_view
        if before_seed == after_seed and before_learning == after_learning:
            continue
        change = {'view': view}
        for field, old, new in [('Seed', before_seed, after_seed), ('Learning', before_learning, after_learning)]:
            change[f'before{field}Count'] = len(old)
            change[f'current{field}Count'] = len(new)
            change[f'before{field}AtomicGoalIdsSha256'] = set_hash(old)
            change[f'current{field}AtomicGoalIdsSha256'] = set_hash(new)
            change[f'added{field}AtomicGoalIds'] = sorted(new - old)
            change[f'removed{field}AtomicGoalIds'] = sorted(old - new)
        changes[key] = change
    receipt = {
        'contract': 'h5-math-independent-seed-and-learning-deltas-v1',
        'baselineCommit': BASELINE,
        'checkedScopes': len(retained),
        'setDigestEncoding': 'SHA-256 of sorted UUIDs joined with LF, including trailing LF, in UTF-8',
        'scopes': changes,
    }
    args.output.write_text(json.dumps(receipt, indent=2) + '\n')


if __name__ == '__main__':
    main()
