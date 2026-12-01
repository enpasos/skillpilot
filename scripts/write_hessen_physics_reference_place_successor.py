#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Write the reference-place successor of the Hessian Physics pilot E.1 to E.3.

It continues the V1 record (physics-planar-vector-acquisition-20261128-v1): the current bytes of
all 90 Physics views, the unit goals the Hessian generator places and the new place of each
moved regular reference. Run from the repository root after the generator.
"""
import hashlib, json, pathlib, sys
sys.path.insert(0, 'scripts')
import generate_hessen_physics_stage_views as graph
ROOT = pathlib.Path('.')
V1 = ROOT / 'curricula/DE/Gymnasium/quality/learning-units/physics-planar-vector-acquisition-20261128-v1/reference-place-successor.actual.json'
OUT = ROOT / 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration/reference-place-successor.actual.json'
v1 = json.loads(V1.read_text())
MOVED = ['ee7d5f3d-858f-59d6-89b0-e5a7f437f458', 'e0085acf-af64-5c73-8abf-85a5bbfbdaa6']
def places(view):
    def visit(nodes, trail=()):
        for node in nodes:
            if node['kind'] == 'structure': yield from visit(node['children'], (*trail, node['id']))
            else: yield trail, node
    return list(visit(view['rootNodes']))
rows, moves = [], []
for row in v1['views']:
    raw = (ROOT / row['path']).read_bytes()
    rows.append({'path': row['path'], 'currentSourceSha256': hashlib.sha256(raw).hexdigest()})
    if hashlib.sha256(raw).hexdigest() == row['currentSourceSha256']: continue
    view = json.loads(raw)
    for trail, node in places(view):
        if node.get('goalId') in MOVED and node.get('projectionRole') != 'prerequisiteOnly':
            moves.append({'path': row['path'], 'goalId': node['goalId'], 'toPath': list(trail)})
record = {
    'formatVersion': '1.0',
    'predecessorPath': str(V1),
    'predecessorSha256': hashlib.sha256(V1.read_bytes()).hexdigest(),
    'scope': 'Integration of the Hessian Physics pilot E.1 to E.3 (slice A5, 1 December 2026): the eight Hessian views gain the unit openings and closing tasks (addedGoalIds) and move two regular references, part A and the released K3 (moves); every other regular reference keeps its place and order.',
    'addedGoalIds': sorted(graph.placed_unit_goals()),
    'moves': moves,
    'views': rows,
}
OUT.write_text(json.dumps(record, ensure_ascii=False, indent=2) + '\n')
print(len(rows), 'views;', sum(1 for r, o in zip(rows, v1['views']) if r['currentSourceSha256'] != o['currentSourceSha256']), 'changed;', len(moves), 'moves')
