#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Replay the J5 table preparation move against the preceding Physics delivery."""
import json
from pathlib import Path
import subprocess

BASE = '51229f13c94ccc1dacbef2dcc83f9bbe276c1eb4'
GYM = Path('curricula/DE/Gymnasium')
TABLE = 'f39c49c7-003b-471a-a33e-6cfea1d7b7b1'
TASK = '54ce7136-5bdd-5d36-b0a5-f9a781bff82a'
LINE = 'f6b13b8e-1ecd-5420-905d-21290aa996a6'


def previous(path):
    return subprocess.check_output(['git', 'show', f'{BASE}:{path}'])


def children(nodes):
    for node in nodes:
        if node['kind'] == 'structure':
            yield node['children']
            yield from children(node['children'])


def main():
    if not __debug__:
        raise RuntimeError('Assertions must be enabled')
    catalog = GYM / 'canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
    assert catalog.read_bytes() == previous(catalog), 'The complete J5/J6 catalog including DE/EN must be preserved'
    goals = {g['id']: g for g in json.loads(catalog.read_bytes())['goals']}
    assert goals[TABLE]['dimensionTags']['phase'] == 'J5'
    assert goals[TASK]['dimensionTags']['phase'] == goals[LINE]['dimensionTags']['phase'] == 'J6'
    assert goals[TABLE]['requires'] == ['65365dce-f33f-49d8-9516-42f75883aa86']
    assert goals[TASK]['requires'] == [TABLE, LINE]
    assert goals[TASK]['examData']['coveredGoalIds'] == [TABLE]

    def contains_line(goal_id):
        return goal_id == LINE or any(contains_line(g) for g in goals[goal_id].get('contains', []))

    paths = sorted((GYM / 'composition-views/mathematik').glob('*.view.json'))
    assert len(paths) == 100
    changed = []
    for path in paths:
        raw = previous(path)
        if path.read_bytes() == raw:
            continue
        view = json.loads(raw)
        groups = list(children(view['rootNodes']))
        [(source, marker)] = [(group, node) for group in groups for node in group
                              if node.get('goalId') == TABLE and node.get('acquisitionPlacement') is True]
        assert marker['projectionRole'] == 'prerequisiteOnly'
        assert any(n.get('goalId') == TASK and n.get('projectionRole', 'target') == 'target' for n in source)
        [(destination, anchor)] = [(group, node) for group in groups for node in group
                                   if node.get('projectionRole', 'target') == 'target' and (node.get('goalId') == LINE
                                   or (node['kind'] == 'canonicalSubtree' and contains_line(node['goalId'])))]
        source.remove(marker)
        destination.insert(destination.index(anchor), marker)
        expected = (json.dumps(view, ensure_ascii=False, indent=2) + '\n').encode()
        assert path.read_bytes() == expected, path
        changed.append(view['viewId'])

    assert len(changed) == len(set(changed)) == 22
    states = ('bw', 'hh', 'nw', 'sl', 'st', 'th')
    expected_ids = {f'de-{state}-gym-seki-math' for state in states}
    expected_ids.update(f'de-{state}-gym-math-{profile}' for state in (*states, 'rp', 'sh') for profile in ('gk', 'lk'))
    assert set(changed) == expected_ids
    print('100 mathematics views. Exactly 22 placement moves and no other byte changes. J5/J6 retained.')


if __name__ == '__main__':
    main()
