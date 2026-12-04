#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Recompute four exact HE CrossStage seed/learning sets before and after H1.

No captured learner output, prior fixture count or fixture set enters the calculation.
The predecessor is independently compared only after projection and closure.
"""
import argparse
from collections import defaultdict, deque
from functools import cache
import hashlib
import json
from pathlib import Path
import subprocess

BASE = Path('curricula/DE/Gymnasium')
SUBJECT = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
PREDECESSOR = Path('contracts/stage-plan-review-evidence/2026-11-16/backend-current-seed-fixtures-v1/seed-scope-comparison.actual.json')
BASELINE = '85ff6f7428'


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    repo = args.repo.resolve()
    goals, parents = {}, defaultdict(set)
    catalog_pins = []
    # All four views and their full prerequisites are internal to Mathematics.
    # Reading only this catalog fails closed on a newly external reference.
    for path in [repo / BASE / 'canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json']:
        raw = path.read_bytes()
        data = json.loads(raw)
        if not isinstance(data.get('goals'), list):
            continue
        catalog_pins.append({'path': str(path.relative_to(repo)), 'sha256': sha(raw)})
        for goal in data['goals']:
            assert goal['id'] not in goals, goal['id']
            goals[goal['id']] = goal
            for ref in goal.get('contains', []):
                parents[ref.split(':')[-1]].add(goal['id'])

    @cache
    def atoms(root):
        todo = deque([(root, 0)])
        visited, result = set(), {}
        while todo:
            goal_id, distance = todo.popleft()
            if goal_id in visited:
                continue
            visited.add(goal_id)
            children = goals[goal_id].get('contains', [])
            if children:
                todo.extend((ref.split(':')[-1], distance + 1) for ref in children)
            else:
                result[goal_id] = distance
        return result

    @cache
    def inherited_requires(goal_id):
        req = {ref.split(':')[-1] for ref in goals[goal_id].get('requires', [])}
        for parent in parents[goal_id]:
            req.update(inherited_requires(parent))
        return req

    def learning(seeds):
        result, todo = set(seeds), list(seeds)
        while todo:
            for required in inherited_requires(todo.pop()):
                for atom in atoms(required):
                    if atom not in result:
                        result.add(atom)
                        todo.append(atom)
        return result

    def role_targets(view):
        best = {}
        def walk(n):
            kind = n['kind']
            if kind == 'structure':
                for child in n['children']:
                    walk(child)
                return
            goal_id = n['goalId']
            role = n.get('projectionRole', 'target')
            assert role in ('target', 'prerequisiteOnly')
            if kind == 'canonicalSubtree':
                members = atoms(goal_id)
            else:
                assert kind == 'goalEntry'
                members = {} if goals[goal_id].get('contains') else {goal_id: 0}
            for atom, distance in members.items():
                rank = (kind != 'goalEntry', distance, role != 'target')
                if atom not in best or rank < best[atom]:
                    best[atom] = rank
        for node in view['rootNodes']:
            walk(node)
        return {g for g, rank in best.items() if not rank[2]}

    def relevant(goal_id, duration, course):
        g = goals[goal_id]
        tags = set(g.get('tags', []))
        course_tags = tags & {'GK', 'LK'}
        release = g.get('release', {}).get('courseLevel')
        if release:
            course_tags.add(release)
        if course_tags and course not in course_tags:
            return False
        app = g.get('applicability', {})
        return all(not app.get(k) or v in app[k] for k, v in {
            'jurisdiction':'DE-HE','durationModel': duration, 'schoolForm':'Gymnasium',
            'courseProfile': course,
        }.items())

    def ids_sha(values):
        return sha(('\n'.join(sorted(values)) + '\n').encode('utf-8'))

    scopes = {}
    computed_before = {}
    for course in ('GK', 'LK'):
        for duration in ('G8', 'G9'):
            path = BASE / 'composition-views/mathematik' / f'de-he-{course.lower()}-{duration.lower()}.view.json'
            before_raw = subprocess.check_output(['git','show',f'{BASELINE}:{path}'], cwd=repo)
            after_raw = (repo / path).read_bytes()
            before_view, after_view = json.loads(before_raw), json.loads(after_raw)
            before_seeds = {i for i in role_targets(before_view) if relevant(i, duration, course)}
            after_seeds = {i for i in role_targets(after_view) if relevant(i, duration, course)}
            before_learning, after_learning = learning(before_seeds), learning(after_seeds)
            key = '|'.join([SUBJECT,'DE-HE','CrossStage',duration,course])
            computed_before[key] = before_seeds
            scopes[key] = {
                'sourceViewId': after_view['viewId'], 'sourceViewPath': str(path),
                'beforeViewSha256':sha(before_raw), 'sourceViewSha256':sha(after_raw),
                'beforeSeedCount':len(before_seeds), 'currentSeedCount':len(after_seeds),
                'beforeLearningCount':len(before_learning), 'currentLearningCount':len(after_learning),
                'beforeSeedAtomicGoalIdsSha256': ids_sha(before_seeds),
                'currentSeedAtomicGoalIdsSha256': ids_sha(after_seeds),
                'addedSeedAtomicGoalIds': sorted(after_seeds-before_seeds),
                'removedSeedAtomicGoalIds': sorted(before_seeds-after_seeds),
                'beforeLearningAtomicGoalIdsSha256': ids_sha(before_learning),
                'currentLearningAtomicGoalIdsSha256': ids_sha(after_learning),
                'addedLearningAtomicGoalIds': sorted(after_learning-before_learning),
                'removedLearningAtomicGoalIds': sorted(before_learning-after_learning),
            }
    # Compare the sealed predecessor only once all independent calculations exist.
    previous_raw = subprocess.check_output(['git','show',f'{BASELINE}:{PREDECESSOR}'], cwd=repo)
    assert (repo / PREDECESSOR).read_bytes() == previous_raw, 'Sealed predecessor changed'
    previous = json.loads(previous_raw)['scopes']
    for key, row in scopes.items():
        prior = previous[key]
        old, retained = computed_before[key], set(prior['currentSeedAtomicGoalIds'])
        assert old == retained, (key, len(old), len(retained), sorted(old-retained), sorted(retained-old))
        row['matchesRetainedPredecessorSeedIds'] = True
        expected_additions = {'1ce8af38-082a-477b-af48-b924c92761bf'}
        expected_learning_additions = set()
        if key.endswith('|LK'):
            expected_additions.add('1429363f-628f-4f42-80e5-8a9a935147cc')
            expected_learning_additions.add('1429363f-628f-4f42-80e5-8a9a935147cc')
        assert set(row['addedSeedAtomicGoalIds']) == expected_additions, key
        assert not row['removedSeedAtomicGoalIds'], key
        assert set(row['addedLearningAtomicGoalIds']) == expected_learning_additions, key
        assert not row['removedLearningAtomicGoalIds'], key
    receipt = {
        'schemaVersion':1,
        'contract':'h1-math-crossstage-independent-current-seed-and-learning-v1',
        'status':'TECHNICAL_CURRENT_FIXTURE_NO_NEW_CONTENT_REVIEW',
        'baselineCommit':BASELINE,
        'previousFixture':{'path':str(PREDECESSOR),'sha256':sha(previous_raw),'unchanged':True},
        'canonicalInputs':catalog_pins,
        'setDigestEncoding':'UTF-8, sorted UUIDs joined by LF, with trailing LF; SHA-256 hex',
        'scopes':scopes,
        'fixtureOrPriorLearnerOutputsUsedAsCalculationInputs':False,
        'learnerMasteryWritten':False,
    }
    args.output.write_text(json.dumps(receipt, indent=2)+'\n')
    for key, row in scopes.items():
        print(key, row['beforeSeedCount'], row['currentSeedCount'], row['beforeLearningCount'],row['currentLearningCount'], row['addedSeedAtomicGoalIds'],row['addedLearningAtomicGoalIds'])


if __name__ == '__main__':
    main()
