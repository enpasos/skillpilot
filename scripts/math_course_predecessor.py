# SPDX-License-Identifier: Apache-2.0
"""Replay the prerequisites of the Mathematics calendar published before the new course."""
from copy import deepcopy
import hashlib
import json

from curriculum_learning_units import project_out_learning_units

HARMONIC_ASSESSMENT = '2f4b2db0-c4e6-5229-bc51-6b6f189b21e3'


def _sha256(value):
    body = json.dumps(value, ensure_ascii=False, indent=2) + '\n'
    return hashlib.sha256(body.encode()).hexdigest()


def catalog_before_math_course(catalog, root):
    """Keep live placements intact. The same catalog pins govern the G8/G9 generator."""
    delta = json.loads((root / 'app/scripts/config/math-course-prerequisite-replay-20261217.json').read_text())

    def digest(value):
        return _sha256(project_out_learning_units(value))

    if digest(catalog) != delta['currentCatalogSha256WithoutLearningUnits']:
        raise ValueError('Unreviewed Mathematics course catalog')
    previous = deepcopy(catalog)
    # Only the released harmonic series task and the last edge of the subject root were appended.
    rows = previous['goals']
    task = rows[-1] if rows else {}
    parent = next((g for g in rows if g['id'] == 'c01b1ce9-a667-4a46-b251-ec33ae602b15'), {})
    if (task.get('id') != HARMONIC_ASSESSMENT or task.get('type') != 'atomic' or task.get('nodeKind') != 'exam'
            or not isinstance(task.get('examData'), dict) or task['examData'].get('reviewStatus') != 'released'
            or _sha256(task) != delta['harmonicAssessmentSha256'] or parent.get('type') != 'cluster'
            or not isinstance(parent.get('contains'), list) or parent['contains'][-1:] != [HARMONIC_ASSESSMENT]):
        raise ValueError('Invalid Mathematics harmonic assessment')
    rows.pop()
    parent['contains'].pop()
    if (any(g['id'] == HARMONIC_ASSESSMENT or HARMONIC_ASSESSMENT in g.get('contains', []) for g in rows)
            or digest(previous) != delta['beforeHarmonicAssessmentSha256WithoutLearningUnits']):
        raise ValueError('Mathematics harmonic assessment does not restore the previous catalog')
    goals = {goal['id']: goal for goal in previous['goals']}
    # Replay only the changed fields of the Mathematics orientation, preserving path IDs and order.
    opening = goals['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2']
    paths = opening.get('extendedData', {}).get('orientationOutlook', {}).get('paths')
    earlier = delta['previousOrientationByPathId']
    if (opening.get('semanticKind') != 'orientation' or not isinstance(paths, list) or not paths
            or len(paths) != len(earlier) or {path['id'] for path in paths} != set(earlier)):
        raise ValueError('Invalid Mathematics course outlook')
    fields = {'learningOutlook', 'learningOutlookEn', 'practicalContextsEn', 'entryGoalIds', 'milestoneGoalIds'}
    for path in paths:
        change = earlier[path['id']]
        if set(change) != fields:
            raise ValueError('Invalid Mathematics course outlook change')
        path.update(change)
    if digest(previous) != delta['beforeOutlookSha256WithoutLearningUnits']:
        raise ValueError('Mathematics course outlook does not restore the previous catalog')
    for goal_id, requires in delta['previousRequiresByGoalId'].items():
        goal = goals[goal_id]
        if (goal['type'] != 'atomic' or goal.get('nodeKind') or goal.get('examData') is not None
                or not isinstance(requires, list) or requires == goal['requires']):
            raise ValueError('Invalid Mathematics course prerequisite change: ' + goal_id)
        goal['requires'] = requires
    # The revised descriptions make three learning goals more precise in both languages.
    for goal_id, text in delta['previousDescriptionsByGoalId'].items():
        goal = goals[goal_id]
        if (goal_id not in (
                'f4df008d-fcd4-5ba3-821b-2ee8bd8a1180', 'c72a8032-71f6-56ed-a896-06ae435ff2ec',
                '8823e26e-694c-581b-9adf-4db7db6f43c9')
                or goal['type'] != 'atomic' or goal.get('nodeKind') or goal.get('examData') is not None
                or set(text) != {'description', 'descriptionEn'}
                or any(not isinstance(value, str) or goal[key] == value for key, value in text.items())):
            raise ValueError('Invalid Mathematics course description change: ' + goal_id)
        goal.update(text)
    # Only the bus model and enclosure tasks gained preparation. Their
    # assessment text, marks and covered goals are part of both catalog pins.
    for goal_id, added in delta['addedAssessmentRequiresByGoalId'].items():
        task = goals[goal_id]
        if (goal_id not in ('0c44524c-f617-5076-8acf-729cd5515c14', 'f77b9b40-6afc-5d9e-821e-79903bbbcb94')
                or task['type'] != 'atomic' or not task.get('examData')
                or not isinstance(added, list) or not added or task['requires'][-len(added):] != added):
            raise ValueError('Invalid Mathematics assessment prerequisite change: ' + goal_id)
        task['requires'] = task['requires'][:-len(added)]
    # Only the published decks required calculus for Laplace experiments
    # and planar vectors. The live cards use their own learning origins.
    for key, deck_id, former in (
            ('stochasticsDeck', 'ffbdd7a9-45c6-54f1-988c-58256ca05eeb', '858113c5-e53b-57bb-b01f-ba95c3ddcb6f'),
            ('linearAlgebraDeck', 'bd55594a-3e06-5097-8324-4f2f1349fd2a', 'b9bbd2a8-1379-5ffb-817f-41467d48abef')):
        memory = goals[deck_id]
        if (delta[key]['goalId'] != deck_id or delta[key]['previousRequires'] != [former]
                or memory['type'] != 'atomic' or memory.get('nodeKind') != 'memory'
                or memory.get('examData') is not None or memory.get('requires') != []):
            raise ValueError('Invalid Mathematics deck revision: ' + key)
        memory['requires'] = [former]
    # The right prism is now also needed in Bavaria. Its parent inherits the same jurisdiction.
    prism = delta['bavarianPrism']
    if (goals[prism['goalId']]['type'] != 'atomic'
            or prism['goalId'] not in goals[prism['clusterId']]['contains']):
        raise ValueError('Invalid Mathematics prism hierarchy')
    for goal_id in (prism['goalId'], prism['clusterId']):
        jurisdictions = goals[goal_id]['applicability']['jurisdiction']
        if jurisdictions.count('DE-BY') != 1:
            raise ValueError('Unexpected Mathematics prism applicability: ' + goal_id)
        jurisdictions.remove('DE-BY')
    if digest(previous) != delta['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Mathematics course prerequisites do not restore the previous catalog')
    return previous
