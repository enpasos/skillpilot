#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Prove every removed acquisition placement is no longer needed in its own Personal Curriculum."""
import argparse
from collections import deque
import hashlib
import json
from pathlib import Path
import recompute


def sha(data):
    return hashlib.sha256(data).hexdigest()


def occurrences(nodes, path=()):
    for n in nodes:
        if n['kind'] == 'structure':
            yield from occurrences(n['children'], path + ((n['id'], n.get('label', '')),))
        elif n.get('acquisitionPlacement'):
            assert n['projectionRole'] == 'prerequisiteOnly' and n['kind'] == 'goalEntry'
            yield (n['goalId'], path)


def shortest_path(goals, start, target):
    queue = deque([[start]])
    seen = {start}
    while queue:
        path = queue.popleft()
        if path[-1] == target:
            return path
        for ref in goals[path[-1]]['requires']:
            assert ref in goals, ref
            if ref not in seen:
                queue.append(path + [ref])
                seen.add(ref)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--candidate-catalog', type=Path)
    parser.add_argument('--candidate-views', type=Path)
    args = parser.parse_args()
    assert bool(args.candidate_catalog) == bool(args.candidate_views)
    cat = recompute.DATA / 'canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
    views = recompute.DATA / 'composition-views/mathematik'
    original_read = recompute.read
    if args.candidate_catalog:
        def candidate_read(repo, path, revision):
            if revision is None:
                if path == cat:
                    return args.candidate_catalog.read_bytes()
                if path.parent == views:
                    return (args.candidate_views / path.name).read_bytes()
                revision = recompute.BASELINE
            return original_read(repo, path, revision)
        recompute.read = candidate_read
    read = recompute.read
    old_catalog = read(args.repo, cat, recompute.BASELINE)
    new_catalog = read(args.repo, cat, None)
    old_goals = {g['id']: g for g in json.loads(old_catalog)['goals']}
    new_goals = {g['id']: g for g in json.loads(new_catalog)['goals']}
    assert old_goals.keys() == new_goals.keys()
    tool = '879f9c84-d6fb-58c3-b219-696e0070d67f'
    context = 'dd582580-5cd3-55b3-b05e-e1c102533737'
    assert {g for g in old_goals if old_goals[g]['requires'] != new_goals[g]['requires']} == {tool}
    assert set(old_goals[tool]['requires']) - set(new_goals[tool]['requires']) == {context}
    assert not set(new_goals[tool]['requires']) - set(old_goals[tool]['requires'])
    # All canonical math prerequisites are atomic and local; no inherited cluster requires.
    assert all(not g['contains'] or not g['requires'] for g in new_goals.values())
    removed_by_view = {}
    for p in sorted((args.repo / views).glob('*.view.json')):
        view = p.relative_to(args.repo)
        b = read(args.repo, view, recompute.BASELINE)
        a = read(args.repo, view, None)
        before = set(occurrences(json.loads(b)['rootNodes']))
        after = set(occurrences(json.loads(a)['rootNodes']))
        if before - after:
            removed_by_view[str(view)] = (before-after, sha(b), sha(a))
    # A single non-duration-specific Baden-Württemberg view serves both G8 and G9.
    assert {Path(p).name: len(removed[0]) for p, removed in removed_by_view.items()} == {
        'de-bw-seki.view.json': 11, 'de-he-seki-g8.view.json': 12, 'de-he-seki-g9.view.json': 12,
        'de-rp-seki-g8.view.json': 11, 'de-rp-seki-g9.view.json': 11,
    }
    keys = [f'68a8ac50-f5f5-4e24-8aa9-5e408ca01ced|{land}|SekI|{duration}|{course}'
            for land in ('DE-BW', 'DE-HE', 'DE-RP') for duration in ('G8', 'G9') for course in ('GK', 'LK')]
    before = recompute.compute(args.repo, recompute.BASELINE, keys)
    after = recompute.compute(args.repo, None, keys)
    scopes = {}
    for key in keys:
        old_seeds, old_closed, old_view = before[key]
        new_seeds, new_closed, new_view = after[key]
        assert old_view == new_view and old_seeds == new_seeds
        removed, old_hash, new_hash = removed_by_view[old_view]
        records = []
        for gid, old_path in sorted(removed):
            old_paths = [p for s in sorted(old_seeds) if (p := shortest_path(old_goals, s, gid))]
            assert gid in old_closed and old_paths
            if gid in new_closed:
                new_paths = [p for s in sorted(new_seeds) if (p := shortest_path(new_goals, s, gid))]
                raise AssertionError((key, gid, new_paths[:1]))
            witness = min(old_paths, key=lambda p: (len(p), p))
            assert (tool, context) in tuple(zip(witness, witness[1:]))
            records.append({
                'goalId': gid, 'title': old_goals[gid]['title'],
                'oldAcquisitionPath': [{'nodeId': i, 'label': label} for i, label in old_path],
                'oldDemandWitness': witness,
                'beforeRequired': True, 'afterRequired': False,
            })
        assert old_closed - new_closed == {r['goalId'] for r in records}
        assert not new_closed - old_closed
        scopes[key] = {
            'view': old_view, 'beforeViewSha256': old_hash, 'afterViewSha256': new_hash,
            'beforeSeedCount': len(old_seeds), 'afterSeedCount': len(new_seeds),
            'beforeSeedSha256': recompute.set_hash(old_seeds), 'afterSeedSha256': recompute.set_hash(new_seeds),
            'beforeClosureCount': len(old_closed), 'afterClosureCount': len(new_closed),
            'beforeClosureSha256': recompute.set_hash(old_closed), 'afterClosureSha256': recompute.set_hash(new_closed),
            'removedAcquisitionPlacements': records,
        }
    result = {
        'contract': 'h3-math-no-longer-needed-acquisition-placements-v1',
        'baselineCommit': recompute.BASELINE,
        'beforeCatalogSha256': sha(old_catalog), 'afterCatalogSha256': sha(new_catalog),
        'removedDistinctPlacementOccurrences': sum(len(v[0]) for v in removed_by_view.values()),
        'removedOutsideHesse': sum(len(v[0]) for k, v in removed_by_view.items() if not Path(k).name.startswith('de-he')),
        'afterRequiredCount': 0,
        'scopes': scopes,
    }
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(f"{len(scopes)} scopes; {result['removedDistinctPlacementOccurrences']} removed places; "
          f"{result['removedOutsideHesse']} outside Hesse; none required after H3")


if __name__ == '__main__':
    main()
