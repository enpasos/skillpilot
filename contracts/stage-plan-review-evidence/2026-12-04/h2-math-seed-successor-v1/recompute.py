#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Recompute the live backend integration fixture scopes at H1 and H2 from catalog and view inputs."""
import argparse
from collections import defaultdict
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import subprocess

BASELINE = '17e1d0b5fe04dc07688bfb8281d9892897d4991b'
DATA = Path('curricula/DE/Gymnasium')
REVIEW = Path('contracts/stage-plan-review-evidence')
UNITS = DATA / 'quality/learning-units'
FIRST_FIXTURE = REVIEW / '2026-11-16/backend-current-seed-fixtures-v1/seed-scope-comparison.actual.json'
REPLACEMENTS = [
    REVIEW / '2026-11-17/pr160-backend-ci-repair-v1/sek1-seed-fixtures.actual.json',
    REVIEW / '2026-11-24/e1-physics-seki-current-v1/sek1-seed-fixtures.actual.json',
    REVIEW / '2026-11-24/e1-physics-seki-deferred-hh-sn-v2/sek1-seed-fixtures.actual.json',
    UNITS / 'e2-impuls-newton2-bindings-20261125-v1/inventory/physics-seki-seed-fixtures.actual.json',
    UNITS / 'e2-impuls-newton2-bindings-20261125-v1/inventory/physics-seki-k2-seed-successor.actual.json',
    UNITS / 'e2-impuls-newton2-bindings-20261125-v1/inventory/physics-seki-k1-v4-seed-successor.actual.json',
    UNITS / 'physics-directed-quantity-arrows-20261126-v1/consumers/physics-seki-seed-fixtures.actual.json',
    UNITS / 'physics-e2-forces-20261126-w1/consumers/physics-seki-force-seeds.actual.json',
]
VECTOR_DELTA = UNITS / 'math-planar-vector-ladder-20261128-v1/consumers/math-planar-vector-seki-seed-successor.actual.json'
H1_DELTA = REVIEW / '2026-12-03/h1-math-crossstage-seed-successor-v1/seed-fixtures.actual.json'


def set_hash(values):
    return hashlib.sha256(('\n'.join(sorted(values)) + '\n').encode()).hexdigest()


def read(repo, path, revision):
    if revision:
        return subprocess.check_output(['git', 'show', f'{revision}:{path}'], cwd=repo)
    return (repo / path).read_bytes()


def retained_fixtures(repo):
    """Replay the sealed fixture precedence used by LearnerControllerIntegrationTest."""

    def fixture(path):
        old = read(repo, path, BASELINE)
        assert old == (repo / path).read_bytes(), f'Modified predecessor {path}'
        return json.loads(old)['scopes']
    retained = fixture(FIRST_FIXTURE)
    for path in REPLACEMENTS:
        retained.update(fixture(path))
    for path in [VECTOR_DELTA, H1_DELTA]:
        for key, delta in fixture(path).items():
            row = retained[key]
            for field in ('Seed', 'Learning'):
                name = f'current{field}AtomicGoalIds'
                if name in row:
                    ids = set(row[name])
                    ids.difference_update(delta.get(f'removed{field}AtomicGoalIds', []))
                    ids.update(delta.get(f'added{field}AtomicGoalIds', []))
                    row[name] = sorted(ids)
                if name + 'Sha256' in delta:
                    row[name + 'Sha256'] = delta[name + 'Sha256']
    return retained


def compute(repo, revision, keys):
    """Resolve applicable view edges independently for each sampled Personal Curriculum."""
    goals = {}
    parents = defaultdict(set)
    subject_names = {}
    names = ('mathematik', 'physik', 'biologie', 'chemie')
    for subject in names:
        path = DATA / 'canonical' / f'DE_DEU_S_GYM_CANONICAL_{subject.upper()}.de.json'
        catalog = json.loads(read(repo, path, revision))
        subject_names[catalog['landscapeId']] = subject
        for g in catalog['goals']:
            assert g['id'] not in goals, g['id']
            goals[g['id']] = g
            for child in g['contains']:
                parents[child.split(':')[-1]].add(g['id'])

    @lru_cache(None)
    def atoms(gid):
        """Expand a canonical subtree, retaining the shortest containment distance for competing roles."""
        if not goals[gid]['contains']:
            return {gid: 0}
        descendants = {}
        for ref in goals[gid]['contains']:
            for leaf, depth in atoms(ref.split(':')[-1]).items():
                if leaf not in descendants or depth + 1 < descendants[leaf]:
                    descendants[leaf] = depth + 1
        return descendants

    @lru_cache(None)
    def dependencies(gid):
        """Include prerequisites inherited through each canonical containment parent."""
        result = {ref.split(':')[-1] for ref in goals[gid]['requires']}
        for parent in parents[gid]:
            result.update(dependencies(parent))
        return result

    def closed(seeds):
        result = set(seeds)
        queue = list(seeds)
        for node in queue:
            for requirement in dependencies(node):
                for member in atoms(requirement):
                    if member not in result:
                        result.add(member)
                        queue.append(member)
        return result

    def relevant(gid, land, course, duration):
        g = goals[gid]
        levels = set(g.get('tags', [])) & {'GK', 'LK'}
        level = g.get('release', {}).get('courseLevel')
        if level:
            levels.add(level)
        if levels and course not in levels:
            return False
        fields = {'jurisdiction': land, 'durationModel': duration, 'courseProfile': course, 'schoolForm': 'Gymnasium'}
        applicability = g.get('applicability', {})
        return all(not applicability.get(key) or value in applicability[key] for key, value in fields.items())

    @lru_cache(None)
    def role_targets(view_path):
        """A direct entry precedes a subtree, then the nearer subtree and finally the target role."""
        view = json.loads(read(repo, view_path, revision))
        best = {}

        def visit(n):
            if n['kind'] == 'structure':
                for child in n['children']:
                    visit(child)
                return
            goal, kind = (n['goalId'].split(':')[-1], n['kind'])
            role = n.get('projectionRole', 'target')
            assert role in ('prerequisiteOnly', 'target')
            if kind == 'canonicalSubtree':
                members = atoms(goal)
            else:
                assert kind == 'goalEntry', kind
                members = {} if goals[goal]['contains'] else {goal: 0}
            for member, depth in members.items():
                priority = (kind != 'goalEntry', depth, role != 'target')
                if member not in best or priority < best[member]:
                    best[member] = priority
        for root in view['rootNodes']:
            visit(root)
        return {gid for gid, rank in best.items() if not rank[2]}
    candidates = defaultdict(list)
    for subject in names:
        directory = DATA / 'composition-views' / subject
        for path in sorted((repo / directory).glob('*.view.json')):
            p = path.relative_to(repo)
            scope = json.loads(read(repo, p, revision))['scope']
            candidates[subject, scope['stage']].append((p, scope))
    results = {}
    for key in keys:
        lid, land, stage, duration, course = key.split('|')
        matches = []
        for path, scope in candidates[subject_names[lid], stage]:
            values = {'jurisdiction': land, 'courseProfile': course, 'durationModel': duration}
            if all((k not in scope or scope[k] == v for k, v in values.items())):
                rank = tuple((k in scope for k in ('jurisdiction', 'durationModel', 'courseProfile')))
                matches.append((rank, path))
        rank, view_path = max(matches)
        assert sum((r == rank for r, p in matches)) == 1, key
        seeds = {g for g in role_targets(view_path) if relevant(g, land, course, duration)}
        results[key] = (seeds, closed(seeds), str(view_path))
    return results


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
            value = row.get(f'current{field}AtomicGoalIds')
            if value is not None:
                assert set(value) == computed, f'{key}: {field} IDs differ from the H1 predecessor'
            hashvalue = row.get(f'current{field}AtomicGoalIdsSha256')
            if hashvalue is not None:
                assert set_hash(computed) == hashvalue, (key, field, hashvalue, set_hash(computed))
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
        'contract': 'h2-math-independent-seed-and-learning-deltas-v1',
        'baselineCommit': BASELINE,
        'checkedScopes': len(retained),
        'setDigestEncoding': 'SHA-256 of sorted UUIDs joined with LF, including trailing LF, in UTF-8',
        'scopes': changes,
    }
    args.output.write_text(json.dumps(receipt, indent=2) + '\n')


if __name__ == '__main__':
    main()
