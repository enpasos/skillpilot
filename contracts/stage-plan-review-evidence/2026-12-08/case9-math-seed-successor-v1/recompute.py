#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Verify the course-rule predecessor and compute its successor after Mathematics case 9 of 8 December 2026.

Case 9 changes four `requires` of the Mathematics catalog: the Grundkurs goals 79c4cd21 (foot of the perpendicular)
and baf7276f (intersection of a line and a plane) no longer require the Leistungskurs normal form 36e0de23, the exam
task 2f8a3a90 requires 36e0de23 instead of 68d4faef, and 79c4cd21 requires 68d4faef (distance of two points). Seeds,
roles, applicability and closure come from the sealed H5 algorithm, and the course rule of 5 December 2026 from its
sealed script, both unchanged; they are applied to the baseline and to the current tree independently of the backend.
"""
import argparse
import importlib.util
import json
from pathlib import Path

BASELINE = 'a188d1ad941184fb28f71465c3ee65f56c0cadb3'
KR_DIR = Path('contracts/stage-plan-review-evidence/2026-12-05/kr-course-rule-seed-successor-v1')
KR_DELTA = KR_DIR / 'seed-fixtures.actual.json'
spec = importlib.util.spec_from_file_location(
    'sealed_kr', Path(__file__).resolve().parent.parent.parent / '2026-12-05/kr-course-rule-seed-successor-v1/recompute.py')
kr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kr)
read = kr.read
set_hash = kr.set_hash


def retained_fixtures(repo):
    """The fixture identities LearnerControllerIntegrationTest holds after the course-rule deltas."""
    for path in [KR_DIR / 'recompute.py', KR_DELTA]:
        assert read(repo, path, BASELINE) == (repo / path).read_bytes(), f'Modified predecessor {path}'
    retained = kr.retained_fixtures(repo)
    for key, delta in json.loads(read(repo, KR_DELTA, BASELINE))['scopes'].items():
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


def compute(repo, revision, retained):
    """Seeds and closed learning set of every retained scope at one revision, the course rule applied."""
    computed = kr.h5.compute(repo, revision, retained)
    rule = kr.course_rule(repo, revision)
    result = {}
    for key, (seeds, learning, view) in computed.items():
        offered, closed = rule(key, seeds, learning)
        result[key] = (set(offered), set(closed), view)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    retained = retained_fixtures(args.repo)
    before = compute(args.repo, BASELINE, retained)
    current = compute(args.repo, None, retained)
    changes = {}
    for key, row in retained.items():
        before_seed, before_learning, view = before[key]
        for field, computed in [('Seed', before_seed), ('Learning', before_learning)]:
            if (value := row.get(f'current{field}AtomicGoalIds')) is not None:
                assert set(value) == computed, f'{key}: {field} IDs differ from the course-rule predecessor'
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
        'contract': 'case9-math-independent-seed-and-learning-deltas-v1',
        'baselineCommit': BASELINE,
        'checkedScopes': len(retained),
        'setDigestEncoding': 'SHA-256 of sorted UUIDs joined with LF, including trailing LF, in UTF-8',
        'scopes': changes,
    }
    args.output.write_text(json.dumps(receipt, indent=2) + '\n')


if __name__ == '__main__':
    main()
