#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Check the Q4.3 opening separately from the retained complex-number evidence of 12 December.

Each Hessian cross-stage course gains exactly the orientation, in both the seeds
and the closed learning basis. Replay all other sampled courses unchanged.
"""
import argparse
import importlib.util
import json
from pathlib import Path

BASELINE = 'bf4fad07bcd503536f82f819eb32a5538c97015a'
COMPLEX_DIR = Path('contracts/stage-plan-review-evidence/2026-12-12/complex-math-seed-successor-v1')
COMPLEX_DELTA = COMPLEX_DIR / 'seed-fixtures.actual.json'
spec = importlib.util.spec_from_file_location(
    'sealed_complex_numbers', Path(__file__).resolve().parent.parent / 'complex-math-seed-successor-v1/recompute.py')
complex_numbers = importlib.util.module_from_spec(spec)
spec.loader.exec_module(complex_numbers)
read = complex_numbers.read
set_hash = complex_numbers.set_hash


def retained_fixtures(repo):
    """The fixture identities LearnerControllerIntegrationTest holds after the complex-number deltas."""
    for path in [COMPLEX_DIR / 'recompute.py', COMPLEX_DELTA]:
        assert read(repo, path, BASELINE) == (repo / path).read_bytes(), f'Modified predecessor {path}'
    retained = complex_numbers.retained_fixtures(repo)
    for key, delta in json.loads(read(repo, COMPLEX_DELTA, BASELINE))['scopes'].items():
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
    before = complex_numbers.extremum.case9.compute(args.repo, BASELINE, retained)
    current = complex_numbers.extremum.case9.compute(args.repo, None, retained)
    changes = {}
    for key, row in retained.items():
        before_seed, before_learning, view = before[key]
        for field, computed in [('Seed', before_seed), ('Learning', before_learning)]:
            if (value := row.get(f'current{field}AtomicGoalIds')) is not None:
                assert set(value) == computed, f'{key}: {field} IDs differ from the complex-number predecessor'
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
    expected = {f'68a8ac50-f5f5-4e24-8aa9-5e408ca01ced|DE-HE|CrossStage|{duration}|{course}'
                for duration in ('G8', 'G9') for course in ('GK', 'LK')}
    assert set(changes) == expected
    for change in changes.values():
        for field in ('Seed', 'Learning'):
            assert change[f'added{field}AtomicGoalIds'] == ['d21d3651-bec2-5511-a63b-379438f8d648']
            assert change[f'removed{field}AtomicGoalIds'] == []
    receipt = {
        'contract': 'complex-opening-math-independent-seed-and-learning-deltas-v1',
        'baselineCommit': BASELINE,
        'checkedScopes': len(retained),
        'setDigestEncoding': 'SHA-256 of sorted UUIDs joined with LF, including trailing LF, in UTF-8',
        'scopes': changes,
    }
    args.output.write_text(json.dumps(receipt, indent=2) + '\n')


if __name__ == '__main__':
    main()
