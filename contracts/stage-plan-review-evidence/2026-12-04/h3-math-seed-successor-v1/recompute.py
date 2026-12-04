#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Verify the H2 predecessor and compute its H3 successor with the sealed H2 scope algorithm."""
import argparse
import importlib.util
import json
from pathlib import Path

BASELINE = '2e71688406afd88552332ac089181e4b8ea213cc'
DATA = Path('curricula/DE/Gymnasium')
H2_DIR = Path('contracts/stage-plan-review-evidence/2026-12-04/h2-math-seed-successor-v1')
H2_DELTA = H2_DIR / 'seed-fixtures.actual.json'
spec = importlib.util.spec_from_file_location(
    'sealed_h2', Path(__file__).resolve().parent.parent / 'h2-math-seed-successor-v1/recompute.py')
h2 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h2)
read = h2.read
set_hash = h2.set_hash


def retained_fixtures(repo):
    for path in [H2_DIR / 'recompute.py', H2_DELTA, h2.FIRST_FIXTURE, *h2.REPLACEMENTS,
                 h2.VECTOR_DELTA, h2.H1_DELTA]:
        assert read(repo, path, BASELINE) == (repo / path).read_bytes(), f'Modified predecessor {path}'
    retained = h2.retained_fixtures(repo)
    for key, delta in json.loads(read(repo, H2_DELTA, BASELINE))['scopes'].items():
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
    original = h2.read
    try:
        h2.read = read
        return h2.compute(repo, revision, keys)
    finally:
        h2.read = original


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
                assert set(value) == computed, f'{key}: {field} IDs differ from the H2 predecessor'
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
        'contract': 'h3-math-independent-seed-and-learning-deltas-v1',
        'baselineCommit': BASELINE,
        'checkedScopes': len(retained),
        'setDigestEncoding': 'SHA-256 of sorted UUIDs joined with LF, including trailing LF, in UTF-8',
        'scopes': changes,
    }
    args.output.write_text(json.dumps(receipt, indent=2) + '\n')


if __name__ == '__main__':
    main()
