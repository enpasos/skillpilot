#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Verify the case-9 predecessor and compute its successor after Mathematics package 1 of 9 December 2026.

Package 1 adds the goal d2b8f4e7 (extremum test with the second derivative), which requires 350fc8b1, and its exam
65cfab82, which requires d2b8f4e7. The goal d5feba00 now requires d2b8f4e7 beside b3604df4. Both new atoms are regular
targets in 64 views of 13 Laender and d2b8f4e7 is a preparation in 18 further views. The analysis deck ca708087 is a
regular target in the Sek I views of BW and HH (in HH it was a preparation before). Seeds, roles, applicability,
closure and the course rule come from the sealed algorithms, unchanged; they are applied to the baseline and to the
current tree independently of the backend. The baseline is main with LK B1 and #437 (9 December 2026); neither binds a
seed successor of its own, so the case-9 fixtures are still the last layer the backend test reads before this one.
"""
import argparse
import importlib.util
import json
from pathlib import Path

BASELINE = '4e6c9ade9d1fbb841c349e5bafdea7a94c03393b'
CASE9_DIR = Path('contracts/stage-plan-review-evidence/2026-12-08/case9-math-seed-successor-v1')
CASE9_DELTA = CASE9_DIR / 'seed-fixtures.actual.json'
spec = importlib.util.spec_from_file_location(
    'sealed_case9', Path(__file__).resolve().parent.parent.parent / '2026-12-08/case9-math-seed-successor-v1/recompute.py')
case9 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(case9)
read = case9.read
set_hash = case9.set_hash


def retained_fixtures(repo):
    """The fixture identities LearnerControllerIntegrationTest holds after the case-9 deltas."""
    for path in [CASE9_DIR / 'recompute.py', CASE9_DELTA]:
        assert read(repo, path, BASELINE) == (repo / path).read_bytes(), f'Modified predecessor {path}'
    retained = case9.retained_fixtures(repo)
    for key, delta in json.loads(read(repo, CASE9_DELTA, BASELINE))['scopes'].items():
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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    retained = retained_fixtures(args.repo)
    before = case9.compute(args.repo, BASELINE, retained)
    current = case9.compute(args.repo, None, retained)
    changes = {}
    for key, row in retained.items():
        before_seed, before_learning, view = before[key]
        for field, computed in [('Seed', before_seed), ('Learning', before_learning)]:
            if (value := row.get(f'current{field}AtomicGoalIds')) is not None:
                assert set(value) == computed, f'{key}: {field} IDs differ from the case-9 predecessor'
            if (digest := row.get(f'current{field}AtomicGoalIdsSha256')) is not None:
                assert set_hash(computed) == digest, (key, field, digest, set_hash(computed))
        current_seed, current_learning, current_view = current[key]
        assert current_view == view, f'{key}: the view path changed'
        if before_seed == current_seed and before_learning == current_learning:
            continue
        change = {'view': view}
        for field, old, new in [('Seed', before_seed, current_seed), ('Learning', before_learning, current_learning)]:
            change[f'before{field}Count'] = len(old)
            change[f'current{field}Count'] = len(new)
            change[f'before{field}AtomicGoalIdsSha256'] = set_hash(old)
            change[f'current{field}AtomicGoalIdsSha256'] = set_hash(new)
            change[f'added{field}AtomicGoalIds'] = sorted(new - old)
            change[f'removed{field}AtomicGoalIds'] = sorted(old - new)
        changes[key] = change
    receipt = {
        'contract': 'extremum-math-independent-seed-and-learning-deltas-v1',
        'baselineCommit': BASELINE,
        'checkedScopes': len(retained),
        'setDigestEncoding': 'SHA-256 of sorted UUIDs joined with LF, including trailing LF, in UTF-8',
        'scopes': changes,
    }
    args.output.write_text(json.dumps(receipt, indent=2) + '\n')


if __name__ == '__main__':
    main()
