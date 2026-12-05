#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Verify the H5 predecessor and compute its successor under the course rule for tasks of 5 December 2026.

A course offers a task only when everything it requires belongs to the course: in a scope cut to one course (GK or
LK), an atomic assessment whose direct requirements of its own subject, a required cluster read as its atomic goals,
include a goal outside that course is no seed, and the goals that were in the closed learning set only through such
tasks leave it. The Bavarian Mathematics scopes keep every task. The seeds, roles, applicability and closure come from
the sealed H5 algorithm unchanged; only the rule is applied here, independently of the backend.
"""
import argparse
from collections import defaultdict
from functools import lru_cache
import importlib.util
import json
from pathlib import Path

BASELINE = 'fd588ad428f02865c80e5f4c00aa11ad07380c8b'
DATA = Path('curricula/DE/Gymnasium')
MATHEMATICS = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
SUBJECTS = ('mathematik', 'physik', 'biologie', 'chemie')
H5_DIR = Path('contracts/stage-plan-review-evidence/2026-12-04/h5-math-seed-successor-v1')
H5_DELTA = H5_DIR / 'seed-fixtures.actual.json'
spec = importlib.util.spec_from_file_location(
    'sealed_h5', Path(__file__).resolve().parent.parent.parent / '2026-12-04/h5-math-seed-successor-v1/recompute.py')
h5 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h5)
read = h5.read
set_hash = h5.set_hash


def retained_fixtures(repo):
    """The fixture identities LearnerControllerIntegrationTest holds after the H5 deltas."""
    for path in [H5_DIR / 'recompute.py', H5_DELTA]:
        assert read(repo, path, BASELINE) == (repo / path).read_bytes(), f'Modified predecessor {path}'
    retained = h5.retained_fixtures(repo)
    for key, delta in json.loads(read(repo, H5_DELTA, BASELINE))['scopes'].items():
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


def course_rule(repo, revision):
    """Return the rule as a function of (key, seeds) -> (seeds the course offers, their closed learning set)."""
    goals, parents, subject = {}, defaultdict(set), {}
    for name in SUBJECTS:
        catalog = json.loads(read(repo, DATA / 'canonical' / f'DE_DEU_S_GYM_CANONICAL_{name.upper()}.de.json', revision))
        for goal in catalog['goals']:
            goals[goal['id']] = goal
            subject[goal['id']] = catalog['landscapeId']
            for child in goal['contains']:
                parents[child.split(':')[-1]].add(goal['id'])

    @lru_cache(None)
    def atoms(gid):
        if gid not in goals:
            return frozenset()
        if not goals[gid]['contains']:
            return frozenset({gid})
        return frozenset().union(*(atoms(ref.split(':')[-1]) for ref in goals[gid]['contains']))

    @lru_cache(None)
    def dependencies(gid):
        result = {ref.split(':')[-1] for ref in goals[gid]['requires']}
        for parent in parents[gid]:
            result.update(dependencies(parent))
        return frozenset(result)

    def closed(seeds):
        result, queue = set(seeds), list(seeds)
        for node in queue:
            for requirement in dependencies(node):
                for member in atoms(requirement):
                    if member not in result:
                        result.add(member)
                        queue.append(member)
        return result

    def in_course(goal, course):  # the course part of the sealed `relevant`: tags and release course level
        levels = set(goal.get('tags', [])) & {'GK', 'LK'}
        if goal.get('release', {}).get('courseLevel'):
            levels.add(goal['release']['courseLevel'])
        return not levels or course in levels

    def task(goal):
        return not goal['contains'] and (str(goal.get('nodeKind', '')).lower() == 'exam' or bool(goal.get('examData'))
                                         or str(goal.get('semanticKind', '')).lower() in ('practiceassessment', 'assessment'))

    def offered(gid, course):
        goal = goals[gid]
        if not task(goal):
            return True
        return all(subject.get(atom) != subject[gid] or in_course(goals[atom], course)
                   for ref in goal['requires'] for atom in atoms(ref.split(':')[-1]))

    def apply(key, seeds, learning):
        lid, land, _stage, _duration, course = key.split('|')
        assert closed(seeds) == learning, f'{key}: the closure differs from the sealed algorithm'
        if course not in ('GK', 'LK') or lid == MATHEMATICS and land == 'DE-BY':
            return seeds, learning
        kept = {gid for gid in seeds if offered(gid, course)}
        return kept, closed(kept)
    return apply


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    retained = retained_fixtures(args.repo)
    before = h5.compute(args.repo, BASELINE, retained)
    current = h5.compute(args.repo, None, retained)
    rule = course_rule(args.repo, None)
    changes = {}
    for key, row in retained.items():
        before_seed, before_learning, view = before[key]
        for field, computed in [('Seed', before_seed), ('Learning', before_learning)]:
            if (value := row.get(f'current{field}AtomicGoalIds')) is not None:
                assert set(value) == computed, f'{key}: {field} IDs differ from the H5 predecessor'
            if (digest := row.get(f'current{field}AtomicGoalIdsSha256')) is not None:
                assert set_hash(computed) == digest, (key, field, digest, set_hash(computed))
        current_seed, current_learning, current_view = current[key]
        assert (current_seed, current_learning, current_view) == (before_seed, before_learning, view), \
            f'{key}: the catalog or the view changed since the baseline'
        after_seed, after_learning = rule(key, current_seed, current_learning)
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
        'contract': 'kr-course-rule-independent-seed-and-learning-deltas-v1',
        'baselineCommit': BASELINE,
        'checkedScopes': len(retained),
        'setDigestEncoding': 'SHA-256 of sorted UUIDs joined with LF, including trailing LF, in UTF-8',
        'scopes': changes,
    }
    args.output.write_text(json.dumps(receipt, indent=2) + '\n')


if __name__ == '__main__':
    main()
