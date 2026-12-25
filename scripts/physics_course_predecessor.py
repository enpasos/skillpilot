# SPDX-License-Identifier: Apache-2.0
"""Recover the Physics catalog used to author the previous national and Land courses."""
from copy import deepcopy
import hashlib
import json

from course_goal_additions import remove_course_goals
from curriculum_learning_units import project_out_learning_units


QUANTUM_ASSESSMENT = 'b585ff81-6332-5d11-ae63-ee6a9928c00d'
DECKS = {'69f0038a-6e2b-55b5-8ff0-d2ea8852e793', '266b6cf8-d49d-5197-862c-9998fcf179a5'}
PHYSICS_ROOT = 'bf980fff-b62b-4ea4-a20d-31681a7ad785'
# A goal image keeps its address and its German alternative text. Its other texts can be completed.
IMAGE_TEXTS = {'description', 'titleEn', 'descriptionEn', 'altTextEn'}


def _sha256(value):
    body = json.dumps(value, ensure_ascii=False, indent=2) + '\n'
    return hashlib.sha256(body.encode()).hexdigest()


def former_physics_requires(root):
    """The prerequisites each goal had in the published Land courses, before they were corrected."""
    return _delta(root).get('revisedRequiresByGoalId', {})


def _delta(root):
    return json.loads((root / 'app/scripts/config/physics-course-prerequisite-replay-20261217.json').read_text())


def _restore_image_texts(goals, previous):
    """Put back the texts a goal image had in the earlier edition. A text it did not have is given as null."""
    for goal_id, fields in previous.items():
        images = [link for link in goals[goal_id].get('resourceLinks', []) if link.get('type') == 'goal-visualization']
        if len(images) != 1 or not fields or not fields.keys() <= IMAGE_TEXTS:
            raise ValueError('Invalid earlier Physics image texts: ' + goal_id)
        for key, text in fields.items():
            if not images[0].get(key) or images[0][key] == text:
                raise ValueError('Invalid earlier Physics image texts: ' + goal_id)
            if text is None:
                del images[0][key]
            else:
                images[0][key] = text


def _before_assessments(catalog, additions, expected):
    """Verify both complete editions and each released task before replaying course changes."""
    if _sha256(project_out_learning_units(catalog)) != additions['currentCatalogSha256WithoutLearningUnits']:
        raise ValueError('Unreviewed Physics course catalog')
    previous = deepcopy(catalog)
    rows = previous['goals']
    parent = next((g for g in rows if g['id'] == PHYSICS_ROOT), {})
    pins = additions['assessments']
    ids = [pin['goalId'] for pin in pins]
    if (not ids or len(ids) != len(set(ids)) or parent.get('type') != 'cluster'
            or not isinstance(parent.get('contains'), list) or parent['contains'][-len(ids):] != ids
            or [g['id'] for g in rows[-len(ids):]] != ids):
        raise ValueError('Invalid Physics course assessment order')
    for task, pin in zip(rows[-len(ids):], pins, strict=True):
        if (task.get('type') != 'atomic' or task.get('nodeKind') != 'exam' or task.get('contains') != []
                or not isinstance(task.get('examData'), dict) or task['examData'].get('reviewStatus') != 'released'
                or _sha256(task) != pin['releasedSha256']):
            raise ValueError('Invalid Physics course assessment: ' + task['id'])
    del rows[-len(ids):], parent['contains'][-len(ids):]
    _restore_image_texts({g['id']: g for g in rows}, additions.get('previousImageTextsByGoalId', {}))
    if any(g['id'] in ids for g in rows) or _sha256(project_out_learning_units(previous)) != expected:
        raise ValueError('Physics course assessments do not restore the previous catalog')
    return previous


def catalog_before_physics_course(catalog, root):
    """Preserve learning units and every assessment of the earlier edition."""
    delta = _delta(root)
    additions = json.loads((root / 'scripts/config/physics-course-assessment-replay-20261217.json').read_text())
    previous = _before_assessments(catalog, additions, delta['currentCatalogSha256WithoutLearningUnits'])
    goals = {goal['id']: goal for goal in previous['goals']}
    for goal_id, requires in delta.get('revisedRequiresByGoalId', {}).items():
        goal = goals.get(goal_id, {})
        if (goal.get('type') != 'atomic' or not isinstance(requires, list) or len(set(requires)) != len(requires)
                or requires == goal['requires']):
            raise ValueError('Invalid Physics prerequisite revision: ' + goal_id)
        goal['requires'] = requires
    for goal_id, requires in delta['previousRequiresByGoalId'].items():
        goal = goals[goal_id]
        if (goal['type'] != 'atomic' or goal.get('nodeKind') != ('memory' if goal_id in DECKS else None)
                or (goal.get('examData') is not None) != (goal_id == QUANTUM_ASSESSMENT)
                or not isinstance(requires, list) or requires == goal['requires']):
            raise ValueError('Invalid Physics course prerequisite change: ' + goal_id)
        goal['requires'] = requires

    # The earlier hydrogen lesson also brought the Bohr postulates into the Bavarian projection.
    bohr = delta['bohrModelGoalId']
    jurisdictions = goals[bohr]['applicability']['jurisdiction']
    if goals[bohr]['type'] != 'atomic' or 'DE-BY' in jurisdictions:
        raise ValueError('Unexpected Physics applicability: ' + bohr)
    jurisdictions.append('DE-BY')
    jurisdictions.sort()

    changed = delta['previousRequiresByGoalId'].keys() | {bohr}
    for goal_id, fields in delta['previousTextByGoalId'].items():
        if (goal_id not in changed and fields.keys() != {'title'} or not fields
                or not fields.keys() <= {'title', 'titleEn', 'description', 'descriptionEn'}
                or any(not isinstance(text, str) or goals[goal_id][k] == text for k, text in fields.items())):
            raise ValueError('Invalid earlier Physics wording: ' + goal_id)
        goals[goal_id].update(fields)
    if 'courseGoals' in delta:
        remove_course_goals(previous, delta['courseGoals'], _sha256)
    if _sha256(project_out_learning_units(previous)) != delta['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Physics course changes do not restore the previous catalog')
    return previous
