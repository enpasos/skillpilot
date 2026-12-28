# SPDX-License-Identifier: Apache-2.0
"""Replay the prerequisites of the Mathematics calendar published before the new course."""
from copy import deepcopy
import hashlib
import json

from course_goal_additions import remove_course_goals
from curriculum_learning_units import project_out_learning_units
from goals_before_english_images import goals_before_english_images

HARMONIC_ASSESSMENT = '2f4b2db0-c4e6-5229-bc51-6b6f189b21e3'
Q3_ASSESSMENT_EDITIONS = {
    '99e45593-8509-5f51-832e-39ed2a9c10d9': '76f38b00-03a8-5afd-8bc8-f737abbb30cb',
    'c83dc2d1-f44f-5fae-86ce-280c68c3c55e': 'a03dc5af-44b4-53a6-9d82-fa5103d69374',
}
PATH_B_DECK_RULES = {
    'ffbdd7a9-45c6-54f1-988c-58256ca05eeb': {
        f'srs-deck-rule:regular:math_stoch_c{number}' for number in ('04', '06', '13', '14', '15')
    },
    '4eefbd04-9e49-41ea-a087-9ad6ac71ec5a': {
        'srs-deck-rule:regular:math_seki_c13',
        'srs-deck-rule:covered:math_seki_c13:ffbdd7a9-45c6-54f1-988c-58256ca05eeb:math_stoch_c06',
    },
}
DISTRIBUTION_ASSESSMENT = '9cf020ee-4f6b-554e-97d6-eca3e2aabe99'
# Part C joins disjoint events. Sampling without replacement needs unordered selections.
PATH_B_APPLICATIONS = {
    'da541e89-01bf-5d65-895d-c1bb86793e1f': '71d1fd4d-8471-5f25-94a0-4c531a74783c',
    '1462c189-8679-5f32-bf58-6e81e99e4635': '1b67aeb4-2a55-531f-94da-283b4e3df5f1',
}
PATH_B_VISUALIZATIONS = {
    '5927ca6a-91d5-4541-84e9-833bbb2cd7df': 'png',
    '837b015a-c2a2-5f31-831c-ae16ee2ee6ce': 'png',
    'd8305a49-6d45-52aa-ab88-9163c3b9f198': 'jpg',
}
VISUALIZATION_FIELDS = ('provider', 'description', 'altText', 'license')
# What a reviewed edit may change in a goal. An exam keeps its steps and points, and only its wording may be corrected.
# Any other change of an exam makes a new edition with its own ID.
EDITED_TEXTS = {'title', 'titleEn', 'description', 'descriptionEn'}
EDITED_LISTS = {'requires', 'tags'}
EDITED_EXAM_FIELDS = {'taskContent', 'taskContentEn', 'solutionContent', 'solutionContentEn', 'scoring'}
# Most pictures got their English texts after the calendar. null says that the picture had none.
ENGLISH_PICTURE_TEXTS = {'titleEn', 'descriptionEn', 'altTextEn'}
EDITED_PICTURE_FIELDS = {'title', 'url', 'provider', 'description', 'altText', 'license', 'reviewStatus'} | ENGLISH_PICTURE_TEXTS


def _sha256(value):
    body = json.dumps(value, ensure_ascii=False, indent=2) + '\n'
    return hashlib.sha256(body.encode()).hexdigest()


def _identifiers(values):
    return (isinstance(values, list) and all(isinstance(key, str) and key.strip() for key in values)
            and len(set(values)) == len(values))


def _restore_q3_assessments(catalog, change):
    """Recover the two Q3 slots on the calendar copy. Each original keeps its own exam data."""
    pins = change.get('currentSha256ByGoalId') if isinstance(change, dict) else None
    rows = catalog['goals']
    goals = {g['id']: g for g in rows}
    active = goals.get('f24096c6-6ca0-5c15-a2f5-7bdaec789a8d', {}).get('contains')
    archive = goals.get('72c22362-17b9-5b6a-804e-286819e380ef', {}).get('contains')
    editions = Q3_ASSESSMENT_EDITIONS
    count = len(editions)
    if (not isinstance(pins, dict) or pins.keys() != set(editions.values())
            or set(change) != {'currentSha256ByGoalId', 'previousCatalogSha256WithoutLearningUnits'}
            or not _identifiers(active) or not _identifiers(archive) or archive[-count:] != list(editions)
            or [g['id'] for g in rows[-count:]] != list(editions.values())):
        raise ValueError('Invalid Mathematics Q3 assessment editions')
    for former, current in editions.items():
        old, task = goals.get(former, {}), goals[current]
        exam = task.get('examData')
        if (current not in active or former in active or 'applicability' in old
                or old.get('extendedData') != {'applicabilityProjection': 'excluded',
                                               'applicabilityMappingInheritance': 'boundary'}
                or _sha256(task) != pins[current] or not task.get('applicability')
                or task.get('type') != 'atomic' or task.get('contains') != []
                or task.get('tags') != old.get('tags') or task.get('requires') != old.get('requires')
                or not isinstance(exam, dict) or exam.get('reviewStatus') != 'released'
                or not isinstance(old.get('examData'), dict)
                or exam.get('coveredGoalIds') != old['examData'].get('coveredGoalIds')):
            raise ValueError('Invalid Mathematics Q3 assessment: ' + current)
        active[active.index(current)] = former
        # The predecessor digest binds the position of applicability in the original JSON.
        rows[rows.index(old)] = dict(('applicability', task['applicability']) if key == 'extendedData'
                                     else (key, value) for key, value in old.items())
    del rows[-count:], archive[-count:]
    if _sha256(project_out_learning_units(catalog)) != change['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Mathematics Q3 assessments do not restore the previous catalog')


def _restore_assessment_editions(catalog, layer):
    """Put a former edition back in its place on the calendar copy. It keeps its own text, exam and evidence."""
    keys = {'active', 'archive', 'editions', 'previousCatalogSha256WithoutLearningUnits'}
    if not isinstance(layer, dict) or set(layer) != keys or not layer['editions']:
        raise ValueError('Invalid Mathematics assessment editions')
    rows, editions = catalog['goals'], layer['editions']
    goals = {g['id']: g for g in rows}
    active = goals.get(layer['active'], {}).get('contains')
    archive = goals.get(layer['archive'], {}).get('contains')
    count = len(editions)
    if (not _identifiers(active) or not _identifiers(archive) or archive[-count:] != [e['former'] for e in editions]
            or [g['id'] for g in rows[-count:]] != [e['current'] for e in editions]):
        raise ValueError('Invalid Mathematics assessment editions')
    for edition in editions:
        former, current = edition['former'], edition['current']
        old, task = goals.get(former, {}), goals[current]
        exam = task.get('examData')
        if (current not in active or former in active or 'applicability' in old
                or old.get('extendedData') != {'applicabilityProjection': 'excluded',
                                               'applicabilityMappingInheritance': 'boundary'}
                or _sha256(task) != edition['currentSha256'] or not task.get('applicability')
                or task.get('type') != 'atomic' or task.get('nodeKind') != 'exam' or task.get('contains') != []
                or task.get('tags') != old.get('tags') or task.get('requires') != old.get('requires')
                or not isinstance(exam, dict) or exam.get('reviewStatus') != 'released'
                or not isinstance(old.get('examData'), dict)
                or exam.get('coveredGoalIds') != old['examData'].get('coveredGoalIds')):
            raise ValueError('Invalid Mathematics assessment edition: ' + current)
        active[active.index(current)] = former
        restored = {}
        for key, value in old.items():
            if key == 'extendedData':
                restored['applicability'] = deepcopy(task['applicability'])
                restored['extendedData'] = deepcopy(edition['formerExtendedData'])
            else:
                restored[key] = value
        rows[rows.index(old)] = restored
    del rows[-count:], archive[-count:]
    if _sha256(project_out_learning_units(catalog)) != layer['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Mathematics assessment editions do not restore the previous catalog')


# The openings of the lower and the upper secondary Mathematics course.
COURSE_OPENINGS = {'65365dce-f33f-49d8-9516-42f75883aa86', '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'}


def _examines_what_it_requires(task, goals, also=()):
    """A task names only its nearest prerequisites. It examines these and goals they build on, nothing else.

    A complete paper samples the whole course, so it proves no single goal and requires only the opening of its stage.
    A task that closes a folder may also use answers of the folder's other blocks: `also` names those goals.
    """
    requires, covered, also = task.get('requires'), task['examData'].get('coveredGoalIds'), list(also)
    if not _identifiers(requires) or not _identifiers(covered) or not _identifiers(also):
        return False
    if not covered:
        return not also and len(requires) == 1 and requires[0] in COURSE_OPENINGS
    examined = [key for key in requires if key not in also]
    if not examined or not set(also) <= set(requires) or set(also) & set(covered) or not set(examined) <= set(covered):
        return False
    reached, pending = set(), examined
    while pending:
        key = pending.pop()
        if key not in reached:
            reached.add(key)
            pending.extend(goals.get(key, {}).get('requires', []))
    return set(covered) <= reached


def _remove_course_tasks(catalog, layer):
    """Leave out the closing tasks the calendar never knew. A further task of a block only adds a row here."""
    if (not isinstance(layer, dict) or set(layer) != {'tasks', 'previousCatalogSha256WithoutLearningUnits'}
            or not layer['tasks']
            or any(set(row) - {'alsoRequires'} != {'goalId', 'parentId', 'currentSha256'} for row in layer['tasks'])):
        raise ValueError('Invalid Mathematics course tasks')
    ids = [row['goalId'] for row in layer['tasks']]
    rows, count = catalog['goals'], len(ids)
    if len(set(ids)) != count or [g['id'] for g in rows[-count:]] != ids:
        raise ValueError('Invalid Mathematics course tasks')
    added = rows[-count:]
    del rows[-count:]
    parents = {g['id']: g for g in rows}
    for row, task in reversed(list(zip(layer['tasks'], added))):
        exam, parent = task.get('examData'), parents.get(row['parentId'], {})
        if (task.get('type') != 'atomic' or task.get('nodeKind') != 'exam' or task.get('contains') != []
                or not isinstance(exam, dict) or exam.get('reviewStatus') != 'released'
                or not _examines_what_it_requires(task, parents, row.get('alsoRequires', ())) or _sha256(task) != row['currentSha256']
                or parent.get('type') != 'cluster' or parent.get('contains', [])[-1:] != [row['goalId']]):
            raise ValueError('Invalid Mathematics course task: ' + row['goalId'])
        parent['contains'].pop()
    if (any(set(ids) & {*g.get('contains', []), *g.get('requires', [])} for g in rows)
            or _sha256(project_out_learning_units(catalog)) != layer['previousCatalogSha256WithoutLearningUnits']):
        raise ValueError('Mathematics course tasks do not restore the previous catalog')


def _remove_course_goals(catalog, layer):
    """Leave out the ordinary goals the calendar never knew."""
    if not isinstance(layer, dict) or set(layer) != {'goals', 'previousCatalogSha256WithoutLearningUnits'}:
        raise ValueError('Invalid Mathematics course goals')
    remove_course_goals(catalog, layer['goals'], _sha256)
    if _sha256(project_out_learning_units(catalog)) != layer['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Mathematics course goals do not restore the previous catalog')


def former_math_requires(root):
    """The prerequisites each edited goal had in the published Land courses."""
    replay = json.loads((root / 'app/scripts/config/math-course-prerequisite-replay-20261217.json').read_text())
    return {key: edition['previous']['requires'] for key, edition in replay.get('goalEditions', {}).get('goals', {}).items()
            if 'requires' in edition['previous']}


def _restore_goal_editions(catalog, layer):
    """Give every edited goal back the text, prerequisites, picture data and exam wording the calendar knows."""
    if (not isinstance(layer, dict) or set(layer) != {'goals', 'previousCatalogSha256WithoutLearningUnits'}
            or not isinstance(layer['goals'], dict) or not layer['goals']):
        raise ValueError('Invalid Mathematics goal editions')

    def former_text(old, current):
        return isinstance(old, str) and old.strip() and isinstance(current, str) and old != current

    def points(scoring):
        return {**scoring, 'steps': [[step['id'], step['points']] for step in scoring['steps']]}

    def former_wording(goal, former):
        exam = goal.get('examData')
        return (goal.get('nodeKind') == 'exam' and isinstance(exam, dict) and isinstance(former, dict) and former
                and not set(former) - EDITED_EXAM_FIELDS
                and all(isinstance(exam.get(key), dict) and isinstance(old, dict) and old != exam[key]
                        and points(old) == points(exam[key]) if key == 'scoring' else former_text(old, exam.get(key))
                        for key, old in former.items()))

    goals = {g['id']: g for g in catalog['goals']}
    for goal_id, edition in layer['goals'].items():
        goal = goals.get(goal_id, {})
        previous = edition.get('previous') if isinstance(edition, dict) else None
        if (goal.get('type') != 'atomic' or not isinstance(previous, dict) or not previous
                or set(edition) != {'currentSha256', 'previous'} or _sha256(goal) != edition['currentSha256']
                or set(previous) - EDITED_TEXTS - EDITED_LISTS - {'picture', 'exam'}
                or 'exam' in previous and not former_wording(goal, previous['exam'])
                or any(not former_text(previous[key], goal.get(key)) for key in EDITED_TEXTS & previous.keys())
                or any(not _identifiers(previous[key]) or previous[key] == goal.get(key)
                       for key in EDITED_LISTS & previous.keys())):
            raise ValueError('Invalid Mathematics goal edition: ' + goal_id)
        if 'picture' in previous:
            links = [link for link in goal.get('resourceLinks') or [] if link.get('type') == 'goal-visualization']
            picture = previous['picture']
            if (len(links) != 1 or not isinstance(picture, dict) or not picture or set(picture) - EDITED_PICTURE_FIELDS
                    or any(not (former_text(old, links[0].get(key)) or old is None and key in ENGLISH_PICTURE_TEXTS
                                and isinstance(links[0].get(key), str)) for key, old in picture.items())):
                raise ValueError('Invalid Mathematics goal edition: ' + goal_id)
            for key, old in picture.items():
                if old is None:
                    del links[0][key]
                else:
                    links[0][key] = old
        goal.get('examData', {}).update(deepcopy(previous.get('exam', {})))
        goal.update(deepcopy({key: value for key, value in previous.items() if key not in ('picture', 'exam')}))
    if _sha256(project_out_learning_units(catalog)) != layer['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Mathematics goal editions do not restore the previous catalog')


def _restore_application_preparations(catalog, change):
    """Undo just the two appended prerequisites before checking the earlier task and image pins."""
    pins = change.get('currentSha256ByGoalId') if isinstance(change, dict) else None
    if (not isinstance(pins, dict) or pins.keys() != PATH_B_APPLICATIONS.keys()
            or set(change) != {'currentSha256ByGoalId', 'previousCatalogSha256WithoutLearningUnits'}):
        raise ValueError('Invalid Mathematics Path B application set')
    goals = {goal['id']: goal for goal in catalog['goals']}
    for key, preparation in PATH_B_APPLICATIONS.items():
        goal = goals.get(key, {})
        needs = goal.get('requires')
        if (not _identifiers(needs) or not needs or needs[-1] != preparation
                or preparation not in goals or _sha256(goal) != pins[key]):
            raise ValueError('Invalid Mathematics Path B application: ' + key)
        goal['requires'] = needs[:-1]
    if _sha256(project_out_learning_units(catalog)) != change['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Mathematics Path B applications do not restore the previous catalog')


def _restore_path_b_visualizations(catalog, change):
    """Derive the three former image URLs and restore their four metadata fields."""
    links = change.get('links') if isinstance(change, dict) else None
    if (not isinstance(links, dict) or links.keys() != PATH_B_VISUALIZATIONS.keys()
            or set(change) != {'links', 'previousCatalogSha256WithoutLearningUnits'}):
        raise ValueError('Invalid Mathematics Path B visualization set')
    goals = {g['id']: g for g in catalog['goals']}
    for key, suffix in PATH_B_VISUALIZATIONS.items():
        base = f'/assets/goal-visualizations/mathematik/{key}/{key}'
        resources = goals.get(key, {}).get('resourceLinks')
        link = resources[0] if isinstance(resources, list) and len(resources) == 1 else None
        item = links[key]
        old = item.get('previous') if isinstance(item, dict) else None
        if (not isinstance(old, dict) or set(old) != set(VISUALIZATION_FIELDS)
                or set(item) != {'currentSha256', 'previous'} or not isinstance(link, dict)
                or link.get('type') != 'goal-visualization' or link.get('resourceType') != 'image'
                or link.get('role') != 'primary' or link.get('skillpilotId') != key
                or link.get('url') != f'{base}.verteilungen-20261218.png'
                or _sha256(link) != item['currentSha256']
                or any(not isinstance(value, str) or not value.strip()
                       for field in old for value in (old[field], link.get(field)))
                or any(old[field].strip() == link[field].strip() for field in old)):
            raise ValueError('Invalid Mathematics Path B visualization: ' + key)
        link.update(old, url=f'{base}.{suffix}')
    if _sha256(project_out_learning_units(catalog)) != change['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Mathematics Path B visualizations do not restore the previous catalog')


def _restore_distribution_requires(goals, change):
    """Four preparations remain assessed. Part 2 requires the normal approximation itself."""
    binomial = '66f432e9-22d3-51a9-8787-35f91db30616'
    approximation = '44dba16e-2e86-56be-974b-a62093ef9211'
    via = {
        binomial: approximation,
        '8c32d941-b51c-5663-951c-a610f8900f76': approximation,
        'd81bc960-4eff-5c87-90b8-fec8e1cb8b3a': '837b015a-c2a2-5f31-831c-ae16ee2ee6ce',
        '5927ca6a-91d5-4541-84e9-833bbb2cd7df': '6053aeda-84f7-4c2c-98d7-1753a7e26dcc',
    }
    task = goals.get(DISTRIBUTION_ASSESSMENT, {})
    exam = task.get('examData')
    old = change.get('previousRequires') if isinstance(change, dict) else None
    if (not _identifiers(old) or set(change) != {'goalId', 'currentSha256', 'previousRequires'}
            or change['goalId'] != DISTRIBUTION_ASSESSMENT or _sha256(task) != change['currentSha256']
            or task.get('type') != 'atomic' or task.get('contains') != [] or 'nodeKind' in task
            or not isinstance(exam, dict) or exam.get('reviewStatus') != 'released'
            or not _identifiers(exam.get('coveredGoalIds')) or not set(old) <= set(exam['coveredGoalIds'])
            or not via.keys() <= set(old) or approximation in old):
        raise ValueError('Invalid Mathematics Path B distribution assessment')
    expected = [approximation if key == binomial else key for key in old if key == binomial or key not in via]
    if task.get('requires') != expected:
        raise ValueError('Invalid Mathematics Path B distribution assessment')
    for target, witness in via.items():
        requires = goals.get(witness, {}).get('requires')
        if witness not in task['requires'] or not _identifiers(requires) or target not in requires:
            raise ValueError('Missing Mathematics Path B distribution prerequisite via ' + witness)
    task['requires'] = old.copy()


def _before_path_b(catalog, delta):
    """Authenticate the ordered task leaves, their root edges and the revised skills."""
    if _sha256(project_out_learning_units(catalog)) != delta['currentCatalogSha256WithoutLearningUnits']:
        raise ValueError('Unreviewed Mathematics course catalog')
    path = delta['pathB']
    previous = deepcopy(catalog)
    if 'courseTasks' in delta:
        _remove_course_tasks(previous, delta['courseTasks'])
    if 'goalEditions' in delta:
        _restore_goal_editions(previous, delta['goalEditions'])
    if 'courseGoals' in delta:
        _remove_course_goals(previous, delta['courseGoals'])
    for layer in reversed(delta.get('assessmentEditions', [])):
        _restore_assessment_editions(previous, layer)
    if 'q3Assessments' in delta:
        _restore_q3_assessments(previous, delta['q3Assessments'])
    if 'applicationPreparations' in path:
        _restore_application_preparations(previous, path['applicationPreparations'])
    if 'visualizations' in path:
        _restore_path_b_visualizations(previous, path['visualizations'])
    rows = previous['goals']
    root = next((g for g in rows if g['id'] == 'c01b1ce9-a667-4a46-b251-ec33ae602b15'), {})
    pins = path['assessments']
    ids = [pin['goalId'] for pin in pins]
    if (not ids or not _identifiers(ids) or root.get('type') != 'cluster'
            or not isinstance(root.get('contains'), list) or root['contains'][-len(ids):] != ids
            or [g['id'] for g in rows[-len(ids):]] != ids):
        raise ValueError('Invalid Mathematics Path B assessment order')
    covered = set()
    for task, pin in zip(rows[-len(ids):], pins, strict=True):
        if (task.get('type') != 'atomic' or task.get('nodeKind') != 'exam' or task.get('contains') != []
                or not isinstance(task.get('examData'), dict) or task['examData'].get('reviewStatus') != 'released'
                or _sha256(task) != pin['releasedSha256']):
            raise ValueError('Invalid Mathematics Path B assessment: ' + task['id'])
        covered.update(task['examData'].get('coveredGoalIds', []))
    del rows[-len(ids):], root['contains'][-len(ids):]
    goals = {g['id']: g for g in rows}
    added = set(ids)
    if added & goals.keys() or any(added.intersection(g.get('contains', [])) for g in rows):
        raise ValueError('Duplicate Mathematics Path B assessment')
    _restore_distribution_requires(goals, path.get('distributionAssessment'))
    text = {'description', 'descriptionEn'}
    for goal_id, change in path['skills'].items():
        goal = goals.get(goal_id, {})
        old = change['previous']
        if (goal_id not in covered or goal.get('type') != 'atomic' or goal.get('nodeKind')
                or goal.get('examData') is not None or _sha256(goal) != change['currentSha256']
                or set(old) not in (text, text | {'requires'}, {'requires'})
                or any(not isinstance(value, str) or not value.strip() for key in text.intersection(old)
                       for value in (goal.get(key), old[key]))
                or any(old[key] == goal.get(key) for key in old)
                or ('requires' in old and not (_identifiers(old['requires']) and _identifiers(goal.get('requires'))))):
            raise ValueError('Invalid Mathematics Path B skill: ' + goal_id)
        goal.update(deepcopy(old))
    if path['decks'].keys() != PATH_B_DECK_RULES.keys():
        raise ValueError('Invalid Mathematics Path B deck set')
    for goal_id, rules in PATH_B_DECK_RULES.items():
        deck = goals.get(goal_id, {})
        tags = deck.get('tags')
        if (deck.get('type') != 'atomic' or deck.get('nodeKind') != 'memory' or deck.get('examData') is not None
                or _sha256(deck) != path['decks'][goal_id] or not _identifiers(tags)
                or {tag for tag in tags if tag.startswith('srs-deck-rule:')} != rules):
            raise ValueError('Invalid Mathematics Path B deck: ' + goal_id)
        deck['tags'] = [tag for tag in tags if tag not in rules]
    if _sha256(project_out_learning_units(previous)) != path['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Mathematics Path B does not restore the previous catalog')
    return previous


def catalog_before_math_course(catalog, root):
    """Keep live placements intact. The same catalog pins govern the G8/G9 generator."""
    return math_course_editions(catalog, root)[1]


def math_course_editions(catalog, root):
    """The Physics replay also needs the edition after the harmonic series but before Path B."""
    delta = json.loads((root / 'app/scripts/config/math-course-prerequisite-replay-20261217.json').read_text())
    before_path_b = _before_path_b(goals_before_english_images(catalog, root), delta)
    previous = deepcopy(before_path_b)

    def digest(value):
        return _sha256(project_out_learning_units(value))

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
    return before_path_b, previous
