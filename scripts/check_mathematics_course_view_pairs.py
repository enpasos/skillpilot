#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Check authored Mathematics course pairs before the actual Java merge."""
import argparse
from graphlib import CycleError, TopologicalSorter
import hashlib
import json
from pathlib import Path
import re

ID_PROFILE = re.compile(r'(^|[-_.:])(gk|lk|grundkurs|leistungskurs)(?=$|[-_.:])', re.I)
LABEL_PROFILE = re.compile(r'\b(?:Grundkurs|Leistungskurs|GK|LK)\b', re.I)


def identity(value):
    return ID_PROFILE.sub(lambda match: match[1] + '{profile}', value).lower()


def shared_upper_paths(course):
    """The two national profiles can group the same block differently within its semester."""
    paths = {b['id']: [] for b in course['blocks'] if b['level'] in ('E', 'G')
             and set(b['goalIds']) - set(b.get('plannedGoalIds', []))}
    terms = {b['id']: 'math-' + b['term'].lower() for b in course['blocks']}
    for profile in ('gk', 'lk'):
        parents = {}
        for folder in course['folders'][profile]:
            for child in folder['children']:
                if child in parents:
                    raise ValueError(f'{profile}: duplicate parent of {child}')
                parents[child] = folder['id']
        for key in paths:
            chain = []
            node = key
            while node in parents:
                node = parents[node]
                if node in chain:
                    raise ValueError(f'{profile}: circular folder path for {key}')
                chain.append(node)
            paths[key].append((terms[key], *reversed(chain)))
    # Pin both exact placements independently of the generated views. This includes
    # 66 blocks in paired folders and two with an additional folder only in LK.
    digest = hashlib.sha256(json.dumps(paths, sort_keys=True).encode()).hexdigest()
    if digest != '4c14fe4d795e0a79af16d343f033c86786f400e4770905d7cd592654c40f692e':
        raise ValueError(f'Review the shared national block paths: {digest}')
    return paths


def inspect_pair(left, right, national_stage=None):
    """Mirror strict structure identity, metadata and after-union obligations."""
    issues, records = [], {}
    paths = {}
    block_ids = set()
    if national_stage:
        config = Path(__file__).resolve().parent / 'config/canonical-course-mathematik.json'
        course = json.loads(config.read_bytes())
        paths = shared_upper_paths(course)
        block_ids = {b['id'] for b in course['blocks']}
        prefix = {'CrossStage': ('math-root', 'sek2-{profile}'), 'SekII': ('math-layout-root', 'sek-ii')}[national_stage]
    shared_order = TopologicalSorter()
    for profile, view in enumerate((left, right)):
        own_ids = set()
        def visit(nodes, path=()):
            for node in nodes:
                if node['kind'] != 'structure':
                    continue
                key = identity(node['id'])
                if key in own_ids:
                    issues.append(dict(kind='duplicateIdentity', viewId=view['viewId'], id=key))
                own_ids.add(key)
                metadata = {k: v for k, v in node.items() if k not in ('id', 'children', 'childOrder', 'label')}
                label = LABEL_PROFILE.sub('{profile}', node['label']).lower()
                # CourseProfileCompositionViewMerger.singleParents keeps the first profile's
                # parent. Verify each full source path before comparing the common semester.
                placement = path
                if key in paths:
                    expected = prefix + paths[key][profile]
                    if path != expected:
                        issues.append(dict(kind='path', id=key, viewId=view['viewId'], expected=expected, actual=path))
                    placement = expected[:3]
                record = records.setdefault(key, dict(path=placement, metadata=metadata, label=label, children=set(), edges=set()))
                for field, value in [('path', placement), ('metadata', metadata), ('label', label)]:
                    if record[field] != value:
                        issues.append(dict(kind=field, id=key, left=record[field], right=value))
                children = {identity(child['id']) for child in node['children'] if child['kind'] == 'structure'}
                record['children'].update(children)
                for edge in node.get('childOrder', {}).get('after', []):
                    source, target = identity(edge['after']), identity(edge['unit'])
                    if source not in children or target not in children:
                        issues.append(dict(kind='nonsiblingOrder', id=key, edge=edge))
                    record['edges'].add((source, target))
                visit(node['children'], path + (key,))
        visit(view['rootNodes'])
        for key in sorted(paths.keys() - own_ids):
            issues.append(dict(kind='missingSharedBlock', viewId=view['viewId'], id=key))

        # Different folder IDs must not conceal opposing orders of shared blocks.
        # Include LK-only steps, which can connect two shared blocks indirectly.
        def block_descendants(node):
            key = identity(node['id'])
            if key in block_ids:
                return {key}
            parts = {identity(c['id']): block_descendants(c) for c in node['children'] if c['kind'] == 'structure'}
            for edge in node.get('childOrder', {}).get('after', []):
                for unit in parts.get(identity(edge['unit']), ()):
                    shared_order.add(unit, *parts.get(identity(edge['after']), ()))
            return set().union(*parts.values())

        if paths:
            for node in view['rootNodes']:
                if node['kind'] == 'structure':
                    block_descendants(node)
    try:
        shared_order.prepare()
    except CycleError as error:
        issues.append(dict(kind='combinedOrderCycle', id='sharedBlocks', children=error.args[1]))
    for key, record in records.items():
        pending = set(record['children'])
        while pending:
            ready = {node for node in pending if not any(target == node and source in pending for source, target in record['edges'])}
            if not ready:
                issues.append(dict(kind='combinedOrderCycle', id=key, children=sorted(pending)))
                break
            pending.difference_update(ready)
    return issues


def check(directory):
    paths = sorted(Path(directory).glob('*.view.json'))
    pairs = []
    for path in paths:
        if '-gk' not in path.name:
            continue
        other = path.with_name(path.name.replace('-gk', '-lk'))
        if not other.exists():
            raise ValueError('Missing Mathematics course pair: ' + str(other))
        left, right = (json.loads(p.read_text()) for p in (path, other))
        stage = {'de-de-gk.view.json': 'CrossStage', 'de-de-sekii-gk.view.json': 'SekII'}.get(path.name)
        pairs.append(dict(gk=path.name, lk=other.name, issues=inspect_pair(left, right, stage)))
    if len(paths) != 100 or len(pairs) != 40:
        raise ValueError(f'Incomplete Mathematics inventory: {len(paths)} views, {len(pairs)} pairs')
    return pairs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input-dir', type=Path, default=Path(__file__).resolve().parents[1] / 'curricula/DE/Gymnasium/composition-views/mathematik')
    parser.add_argument('--report', type=Path)
    args = parser.parse_args()
    pairs = check(args.input_dir)
    count = sum(len(pair['issues']) for pair in pairs)
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(json.dumps(dict(views=100, pairs=40, issueCount=count, results=pairs), ensure_ascii=False, indent=2) + '\n')
    print(f'Mathematics course-pair structure contract: {count} issues / 40 pairs / 100 views')
    raise SystemExit(bool(count))


if __name__ == '__main__':
    main()
