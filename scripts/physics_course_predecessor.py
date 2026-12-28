# SPDX-License-Identifier: Apache-2.0
"""Recover the Physics catalog used to author the previous national and Land courses.

After new tasks or goals of the national course (new tasks are found, each new goal is named once):
    python3 -B scripts/physics_course_predecessor.py --write [--goal <goalId> ...]
After replaced goal images (the commit still has the former ones):
    python3 -B scripts/physics_course_predecessor.py --write --images-since <commit> [--goal <goalId> ...]
"""
import argparse
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

from course_goal_additions import remove_course_goals
from curriculum_learning_units import project_out_learning_units
from goals_before_english_images import goals_before_english_images


CATALOG = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'
TASK_REPLAY = 'scripts/config/physics-course-assessment-replay-20261217.json'
GOAL_REPLAY = 'app/scripts/config/physics-course-prerequisite-replay-20261217.json'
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
    return json.loads((root / GOAL_REPLAY).read_text())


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


def _restored(catalog, delta, root):
    """The catalog without every recorded change of the course and without the English editions of the images."""
    additions = json.loads((root / TASK_REPLAY).read_text())
    previous = _before_assessments(goals_before_english_images(catalog, root), additions, delta['currentCatalogSha256WithoutLearningUnits'])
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

    # Any goal can have an earlier wording. The digest below proves that these texts restore the earlier catalog.
    for goal_id, fields in delta['previousTextByGoalId'].items():
        if (not fields
                or not fields.keys() <= {'title', 'titleEn', 'description', 'descriptionEn'}
                or any(not isinstance(text, str) or goals[goal_id][k] == text for k, text in fields.items())):
            raise ValueError('Invalid earlier Physics wording: ' + goal_id)
        goals[goal_id].update(fields)
    if 'courseGoals' in delta:
        remove_course_goals(previous, delta['courseGoals'], _sha256)
    return previous


def catalog_before_physics_course(catalog, root):
    """Preserve learning units and every assessment of the earlier edition."""
    delta = _delta(root)
    previous = _restored(catalog, delta, root)
    if _sha256(project_out_learning_units(previous)) != delta['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Physics course changes do not restore the previous catalog')
    return previous


def renew_replay(root, new_goals=()):
    """Record every task and every added goal as it stands now, then both digests of the present catalog.

    The digest of the earlier catalog stays: replaying it afterwards proves that nothing else changed.
    """
    catalog, additions, delta = (json.loads((root / path).read_text()) for path in (CATALOG, TASK_REPLAY, GOAL_REPLAY))
    catalog = goals_before_english_images(catalog, root)
    goals = {goal['id']: goal for goal in catalog['goals']}
    tasks = goals[PHYSICS_ROOT]['contains']
    # New tasks stand behind the last recorded one, at the end of the catalog and of its root.
    additions['assessments'] += [{'goalId': goal_id} for goal_id in tasks[tasks.index(additions['assessments'][-1]['goalId']) + 1:]]
    for pin in additions['assessments']:
        pin['releasedSha256'] = _sha256(goals[pin['goalId']])
    additions['currentCatalogSha256WithoutLearningUnits'] = _sha256(project_out_learning_units(catalog))

    known = {row['goalId'] for row in delta['courseGoals']}
    delta['courseGoals'] += [{'goalId': goal_id} for goal_id in new_goals if goal_id not in known]
    for row in delta['courseGoals']:
        row['parentId'] = next(goal['id'] for goal in catalog['goals'] if row['goalId'] in goal.get('contains', []))
        row['currentSha256'] = _sha256(goals[row['goalId']])
    count = len(additions['assessments'])
    del catalog['goals'][-count:], goals[PHYSICS_ROOT]['contains'][-count:]
    _restore_image_texts(goals, additions.get('previousImageTextsByGoalId', {}))
    delta['currentCatalogSha256WithoutLearningUnits'] = _sha256(project_out_learning_units(catalog))
    for path, value in ((TASK_REPLAY, additions), (GOAL_REPLAY, delta)):
        (root / path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def _images(goal):
    return [link for link in goal.get('resourceLinks', []) if link.get('type') == 'goal-visualization']


def accept_images(root, commit, new_goals):
    """A replaced goal image stands in the earlier catalog too, so the digest of that catalog changes.

    This is allowed only when nothing else changed: with the former images the recorded digest must result.
    """
    catalog = goals_before_english_images(json.loads((root / CATALOG).read_text()), root)
    committed = subprocess.run(['git', 'show', f'{commit}:{CATALOG}'], cwd=root, capture_output=True, check=True).stdout
    former = {goal['id']: _images(goal) for goal in goals_before_english_images(json.loads(committed), root)['goals']}
    replaced = []
    for goal in catalog['goals']:
        images, earlier = _images(goal), former.get(goal['id'])
        if not earlier or images == earlier:
            continue
        if len(images) != 1 or len(earlier) != 1:
            raise ValueError('A goal has exactly one image: ' + goal['id'])
        goal['resourceLinks'][goal['resourceLinks'].index(images[0])] = earlier[0]
        replaced.append(goal['id'])
    with TemporaryDirectory() as directory:
        copy = Path(directory)
        for path in (CATALOG, TASK_REPLAY, GOAL_REPLAY):
            (copy / path).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(root / path, copy / path)
        (copy / CATALOG).write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n')
        renew_replay(copy, new_goals)
        catalog_before_physics_course(catalog, copy)
    renew_replay(root, new_goals)
    delta = _delta(root)
    delta['previousCatalogSha256WithoutLearningUnits'] = _sha256(project_out_learning_units(
        _restored(json.loads((root / CATALOG).read_text()), delta, root)))
    (root / GOAL_REPLAY).write_text(json.dumps(delta, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(replaced)} replaced goal images accepted: ' + ', '.join(goal_id[:8] for goal_id in replaced))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--write', action='store_true')
    parser.add_argument('--goal', nargs='*', default=[])
    parser.add_argument('--images-since')
    arguments = parser.parse_args()
    repository = Path(__file__).resolve().parents[1]
    if arguments.write and arguments.images_since:
        accept_images(repository, arguments.images_since, arguments.goal)
    elif arguments.write:
        renew_replay(repository, arguments.goal)
    earlier = catalog_before_physics_course(json.loads((repository / CATALOG).read_text()), repository)
    print(f"The earlier Physics catalog is restored: {len(earlier['goals'])} goals.")
