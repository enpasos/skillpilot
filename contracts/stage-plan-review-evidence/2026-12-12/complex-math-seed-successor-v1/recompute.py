#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Verify the retained 9 December fixtures and replay the complex-number changes against main.

The sampled Hessian cross-stage courses gain the translation goal and its own exercise.
Recompute the course rule, seeds and closure from the two catalog revisions independently
of LearnerService, retaining all prior decisions and checking the unchanged scopes as well.
"""
import argparse
import importlib.util
import json
from pathlib import Path

BASELINE = 'a9baf0bcc2a9347356281dc037176834e9a3f7dc'
EXTREMUM_DIR = Path('contracts/stage-plan-review-evidence/2026-12-09/extremum-math-seed-successor-v1')
EXTREMUM_DELTA = EXTREMUM_DIR / 'seed-fixtures.actual.json'
spec = importlib.util.spec_from_file_location(
    'sealed_extremum', Path(__file__).resolve().parent.parent.parent / '2026-12-09/extremum-math-seed-successor-v1/recompute.py')
extremum = importlib.util.module_from_spec(spec)
spec.loader.exec_module(extremum)
read = extremum.read
set_hash = extremum.set_hash


def retained_fixtures(repo):
    """The fixture identities LearnerControllerIntegrationTest holds after the extremum deltas."""
    for path in [EXTREMUM_DIR / 'recompute.py', EXTREMUM_DELTA]:
        assert read(repo, path, BASELINE) == (repo / path).read_bytes(), f'Modified predecessor {path}'
    retained = extremum.retained_fixtures(repo)
    for key, delta in json.loads(read(repo, EXTREMUM_DELTA, BASELINE))['scopes'].items():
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
    before = extremum.case9.compute(args.repo, BASELINE, retained)
    current = extremum.case9.compute(args.repo, None, retained)
    changes = {}
    for key, row in retained.items():
        before_seed, before_learning, view = before[key]
        for field, computed in [('Seed', before_seed), ('Learning', before_learning)]:
            if (value := row.get(f'current{field}AtomicGoalIds')) is not None:
                assert set(value) == computed, f'{key}: {field} IDs differ from the extremum predecessor'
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
        'contract': 'complex-math-independent-seed-and-learning-deltas-v1',
        'baselineCommit': BASELINE,
        'checkedScopes': len(retained),
        'setDigestEncoding': 'SHA-256 of sorted UUIDs joined with LF, including trailing LF, in UTF-8',
        'scopes': changes,
    }
    args.output.write_text(json.dumps(receipt, indent=2) + '\n')


if __name__ == '__main__':
    main()
