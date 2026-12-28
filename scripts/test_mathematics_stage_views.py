#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Focused regressions for stage placement and non-invented topic order."""
import copy
import gzip
import hashlib
import json
from collections import Counter, defaultdict
import unittest
from unittest.mock import patch

from generate_mathematics_foreign_acquisition_policy import authored_places, earliest_consumer
from generate_mathematics_seki_excerpts import POLICY as SEKI_POLICY, build_excerpt
from goals_before_english_images import goals_before_english_images
from math_course_predecessor import Q3_ASSESSMENT_EDITIONS
from normalize_mathematics_stage_views import Normalizer, ROOT, SCHEMA, VIEW_DIR, encode, parent_index, read, structure

HARMONIC_TASK = '2f4b2db0-c4e6-5229-bc51-6b6f189b21e3'
ARCHIVE = '72c22362-17b9-5b6a-804e-286819e380ef'
PREVIOUS_Q3 = {current: former for former, current in Q3_ASSESSMENT_EDITIONS.items()}
# The deck on proofs and number theory joined the catalog on 27 December 2026. No earlier catalog state knows it.
PROOF_DECK = '5f002398-7091-5bdd-a6cf-dd5deed64d9c'


def understands(goal):
    """As atomicGoalKind in app/src/utils/taskUnitPlacement.ts: neither an assessment nor a memory goal (a card deck
    also by `extendedData.vocabularySource` alone); every other node kind counts as understanding."""
    kind, semantic = (str(goal.get(key) or '').strip().lower() for key in ('nodeKind', 'semanticKind'))
    tags = [tag for tag in goal.get('tags', []) if isinstance(tag, str)]
    if kind == 'exam' or goal.get('examData') is not None or semantic in ('practiceassessment', 'assessment'):
        return False
    return not (kind == 'memory' or semantic in ('memory', 'memorization')
                or isinstance((goal.get('extendedData') or {}).get('vocabularySource'), str)
                or any(tag.startswith('srs-deck') or tag == 'memorization' for tag in tags))


def seki_backward_demands(n, view, configured):
    """Pairs (earlier child, goal, later child, required goal) of the Sek I sections in the order of the view: a goal of an
    earlier sibling child that requires, also transitively over the catalog edges, a goal of a later one. Read from the
    view alone, never from the order of the group file."""
    cache = {}

    def demanded(atom):
        if atom not in cache:
            seen, pending = set(), [atom]
            while pending:
                for reference in n.goals.get(pending.pop(), {}).get('requires', []):
                    for target in {reference.split(':')[-1]} | n.atoms(reference):
                        if target not in seen:
                            seen.add(target)
                            pending.append(target)
            cache[atom] = seen
        return cache[atom]

    def held(node):
        atoms = set()
        for child in node['children']:
            atoms |= held(child) if child['kind'] == 'structure' else n.atoms(child['goalId']) if child.get('goalId') else set()
        return atoms

    def sections(nodes):
        for node in nodes:
            if node['kind'] == 'structure':
                yield node
                yield from sections(node['children'])

    found = []
    for section in sections(view['rootNodes']):
        if section['id'] not in configured:
            continue
        children = [(child['id'], held(child)) for child in section['children'] if child['kind'] == 'structure']
        for index, (earlier, goals) in enumerate(children):
            for later, others in children[index + 1:]:
                found += [(earlier, goal[:8], later, target[:8])
                          for goal in sorted(goals) for target in sorted(demanded(goal) & others)]
    return found


class MathematicsPathBReplayTest(unittest.TestCase):
    def test_q3_replay_preserves_the_original_solutions_and_scope(self):
        from math_course_predecessor import (_remove_course_goals, _remove_course_tasks, _restore_assessment_editions,
                                             _restore_goal_editions, _restore_q3_assessments, _sha256)
        replay = read(ROOT / 'app/scripts/config/math-course-prerequisite-replay-20261217.json')
        change = replay['q3Assessments']
        self.assertEqual(change['previousCatalogSha256WithoutLearningUnits'],
                         'b45e491ab1ba053983c88a1792cd6a21968e5cf4aa9ce8e842f84fa0f81c2902')
        catalog = goals_before_english_images(read(ROOT / 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'), ROOT)
        _remove_course_tasks(catalog, replay['courseTasks'])
        _restore_goal_editions(catalog, replay['goalEditions'])
        _remove_course_goals(catalog, replay['courseGoals'])
        for layer in reversed(replay['assessmentEditions']):  # Later layers are undone first, as in the replay.
            _restore_assessment_editions(catalog, layer)
        _restore_q3_assessments(copy.deepcopy(catalog), change)
        goals = {row['id']: row for row in catalog['goals']}
        for former, current in Q3_ASSESSMENT_EDITIONS.items():
            with self.subTest(task=former):
                old, live = goals[former], goals[current]
                damaged = dict(old, examData=dict(old['examData'], solutionContent='Geändert'))
                rows = [damaged if row is old else row for row in catalog['goals']]
                with self.assertRaisesRegex(ValueError, 'Q3 assessments do not restore'):
                    _restore_q3_assessments(copy.deepcopy(dict(catalog, goals=rows)), change)
                # Even with a new pin for the current edition its coverage must remain unchanged.
                coverage = [*live['examData']['coveredGoalIds'], 'extra']
                broader = dict(live, examData=dict(live['examData'], coveredGoalIds=coverage))
                rows = [broader if row is live else row for row in catalog['goals']]
                pins = {**change['currentSha256ByGoalId'], current: _sha256(broader)}
                with self.assertRaisesRegex(ValueError, 'Invalid Mathematics Q3 assessment'):
                    _restore_q3_assessments(copy.deepcopy(dict(catalog, goals=rows)),
                                            dict(change, currentSha256ByGoalId=pins))

    def test_a_revised_edition_restores_only_its_unchanged_predecessor(self):
        from math_course_predecessor import (_remove_course_goals, _remove_course_tasks, _restore_assessment_editions,
                                             _restore_goal_editions, _sha256)
        replay = read(ROOT / 'app/scripts/config/math-course-prerequisite-replay-20261217.json')
        catalog = goals_before_english_images(read(ROOT / 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'), ROOT)
        _remove_course_tasks(catalog, replay['courseTasks'])
        _restore_goal_editions(catalog, replay['goalEditions'])
        _remove_course_goals(catalog, replay['courseGoals'])
        layer = replay['assessmentEditions'][-1]
        _restore_assessment_editions(copy.deepcopy(catalog), layer)
        goals = {row['id']: row for row in catalog['goals']}
        for edition in layer['editions']:
            with self.subTest(task=edition['former']):
                old, live = goals[edition['former']], goals[edition['current']]
                damaged = dict(old, examData=dict(old['examData'], solutionContent='Geändert'))
                rows = [damaged if row is old else row for row in catalog['goals']]
                with self.assertRaisesRegex(ValueError, 'editions do not restore'):
                    _restore_assessment_editions(copy.deepcopy(dict(catalog, goals=rows)), layer)
                # Even with a new pin the revised edition keeps the coverage of its predecessor.
                coverage = [*live['examData']['coveredGoalIds'], 'extra']
                broader = dict(live, examData=dict(live['examData'], coveredGoalIds=coverage))
                rows = [broader if row is live else row for row in catalog['goals']]
                editions = [dict(e, currentSha256=_sha256(broader)) if e is edition else e for e in layer['editions']]
                with self.assertRaisesRegex(ValueError, 'Invalid Mathematics assessment edition: '):
                    _restore_assessment_editions(copy.deepcopy(dict(catalog, goals=rows)), dict(layer, editions=editions))

    def test_added_course_goals_leave_only_as_they_were_reviewed(self):
        from course_goal_additions import remove_course_goals
        from math_course_predecessor import _sha256
        root = {'id': 'root', 'type': 'cluster', 'contains': ['old']}
        old = {'id': 'old', 'type': 'atomic', 'contains': [], 'requires': []}
        new = {'id': 'new', 'type': 'atomic', 'contains': [], 'requires': ['old']}
        parent = dict(root, contains=['old', 'new'])
        pins = [{'goalId': 'new', 'parentId': 'root', 'currentSha256': _sha256(new)}]

        def without(goals, rows=pins):
            catalog = copy.deepcopy({'goals': goals})
            remove_course_goals(catalog, rows, _sha256)
            return catalog['goals']

        self.assertEqual(without([parent, new, old]), [root, old])
        task = dict(new, nodeKind='exam', examData={})
        for goals, rows in (([parent, dict(new, title='other'), old], pins), ([root, new, old], pins), ([parent, old], pins),
                            ([parent, new, old], [dict(pins[0], parentId='old')]), ([parent, new, old], pins * 2),
                            ([parent, new, old], []),
                            ([parent, task, old], [dict(pins[0], currentSha256=_sha256(task))])):
            with self.assertRaisesRegex(ValueError, 'Invalid course goal'):
                without(goals, rows)
        with self.assertRaisesRegex(ValueError, 'An earlier goal needs'):
            without([parent, new, dict(old, requires=['new'])])

    def test_course_tasks_leave_the_calendar_only_as_they_were_released(self):
        from math_course_predecessor import _remove_course_tasks, _sha256
        layer = read(ROOT / 'app/scripts/config/math-course-prerequisite-replay-20261217.json')['courseTasks']
        catalog = goals_before_english_images(read(ROOT / 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'), ROOT)
        listed = read(ROOT / 'scripts/config/mathematics-course-tasks.json')['tasks']
        self.assertEqual([task['goalId'] for task in listed], [task['goalId'] for task in layer['tasks']])
        _remove_course_tasks(copy.deepcopy(catalog), layer)
        # The newest task that examines goals. A complete paper behind it examines none.
        last = next(goal for goal in reversed(catalog['goals']) if goal['examData']['coveredGoalIds'])
        draft = dict(last, examData=dict(last['examData'], reviewStatus='draft'))
        # Even with a new pin a task examines only its prerequisites and what they build on.
        unrelated = dict(last, examData=dict(last['examData'], coveredGoalIds=[*last['examData']['coveredGoalIds'], 'extra']))
        unexamined = dict(last, examData=dict(last['examData'], coveredGoalIds=last['examData']['coveredGoalIds'][:-1]))
        for name, changed in (('draft', draft), ('unrelated goal', unrelated), ('unexamined prerequisite', unexamined)):
            rows = [dict(row, currentSha256=_sha256(changed)) if row['goalId'] == last['id'] else row for row in layer['tasks']]
            with self.subTest(name), self.assertRaisesRegex(ValueError, 'Invalid Mathematics course task: '):
                _remove_course_tasks(dict(copy.deepcopy(catalog), goals=[
                    changed if goal['id'] == last['id'] else copy.deepcopy(goal) for goal in catalog['goals']]), dict(layer, tasks=rows))
        used = copy.deepcopy(catalog)
        used['goals'][0]['requires'] = [*used['goals'][0].get('requires', []), last['id']]
        with self.assertRaisesRegex(ValueError, 'course tasks do not restore'):
            _remove_course_tasks(used, layer)

    def test_a_complete_paper_requires_only_the_opening_of_its_stage(self):
        from math_course_predecessor import COURSE_OPENINGS, _examines_what_it_requires
        opening = min(COURSE_OPENINGS)
        paper = lambda requires: dict(requires=requires, examData=dict(coveredGoalIds=[]))
        self.assertTrue(_examines_what_it_requires(paper([opening]), {}))
        for requires in ([], ['goal'], [opening, 'goal'], sorted(COURSE_OPENINGS), None):
            with self.subTest(requires=requires):
                self.assertFalse(_examines_what_it_requires(paper(requires), {}))

    def test_a_folder_task_names_each_goal_it_needs_but_does_not_examine(self):
        from math_course_predecessor import _examines_what_it_requires
        goals = {'own': {'requires': ['basis']}, 'other': {'requires': ['beyond']}}
        task = lambda requires, covered: dict(requires=requires, examData=dict(coveredGoalIds=covered))
        self.assertTrue(_examines_what_it_requires(task(['own', 'other'], ['own', 'basis']), goals, ['other']))
        for name, requires, covered, also in (
                ('not named', ['own', 'other'], ['own'], []), ('not required', ['own'], ['own'], ['other']),
                ('examined after all', ['own', 'other'], ['own', 'other'], ['other']),
                ('no examined prerequisite', ['other'], ['own'], ['other']),
                ('examined only through it', ['own', 'other'], ['own', 'beyond'], ['other'])):
            with self.subTest(name):
                self.assertFalse(_examines_what_it_requires(task(requires, covered), goals, also))

    def test_an_edited_goal_gets_back_only_its_former_text_prerequisites_and_picture(self):
        from math_course_predecessor import _restore_goal_editions, _sha256
        picture = dict(type='goal-visualization', url='/alt.png', altText='Alt', provider='P')
        old = dict(id='goal', type='atomic', title='T', description='Alt', requires=['a'], contains=[],
                   resourceLinks=[picture, dict(type='tool', url='/werkzeug')], examData=dict(points=3))
        new = dict(old, description='Neu', requires=['a', 'b'], resourceLinks=[dict(picture, url='/neu.png', altText='Neu'),
                                                                              old['resourceLinks'][1]])
        former = dict(description='Alt', requires=['a'], picture=dict(url='/alt.png', altText='Alt'))
        cluster = dict(id='group', type='cluster', title='Neu', contains=['goal'])

        def restore(goal, previous, key='goal', **override):
            # Every live goal is pinned anew. The predecessor still binds everything else.
            rows = [copy.deepcopy(goal), copy.deepcopy(cluster)]
            pins = {g['id']: _sha256(g) for g in rows}
            layer = dict(goals={key: dict(currentSha256=pins.get(key, ''), previous=previous)},
                         previousCatalogSha256WithoutLearningUnits=_sha256(dict(goals=[old, cluster])))
            _restore_goal_editions(dict(goals=rows), dict(layer, **override))
            return rows[0]

        self.assertEqual(restore(new, former), old)
        for previous in ({}, dict(former, description='Neu'), dict(former, description=' '), dict(former, titleEn='T'),
                         dict(former, requires=['a', 'b']), dict(former, requires=['a', 'a']), dict(former, picture={}),
                         dict(former, picture=dict(url='/neu.png')), dict(former, picture=dict(role='primary')),
                         dict(former, examData=dict(points=2)), dict(former, contains=[])):
            with self.subTest(previous=previous), self.assertRaisesRegex(ValueError, 'Invalid Mathematics goal edition'):
                restore(new, previous)
        for goal in (dict(new, resourceLinks=[]), dict(new, resourceLinks=[new['resourceLinks'][0]] * 2)):
            with self.assertRaisesRegex(ValueError, 'Invalid Mathematics goal edition'):
                restore(goal, former)
        # An English picture text that came later leaves the picture again. Any other field was there before.
        english = dict(new, resourceLinks=[dict(new['resourceLinks'][0], altTextEn='New'), new['resourceLinks'][1]])
        self.assertEqual(restore(english, dict(former, picture=dict(former['picture'], altTextEn=None))), old)
        for added in (dict(titleEn=None), dict(url=None), dict(altTextEn='New')):
            with self.subTest(added=added), self.assertRaisesRegex(ValueError, 'Invalid Mathematics goal edition'):
                restore(english, dict(former, picture=dict(former['picture'], **added)))
        for key, previous in (('group', dict(title='Alt')), ('missing', former)):
            with self.assertRaisesRegex(ValueError, 'Invalid Mathematics goal edition'):
                restore(new, previous, key=key)
        # An unnamed edit, also one of the exam, never passes.
        for goal in (dict(new, title='Anders'), dict(new, examData=dict(points=4))):
            with self.assertRaisesRegex(ValueError, 'goal editions do not restore'):
                restore(goal, former)
        for override in (dict(goals={}), dict(other='unexpected')):
            with self.assertRaisesRegex(ValueError, 'Invalid Mathematics goal editions'):
                restore(new, former, **override)

    def test_a_corrected_exam_gets_back_its_former_wording_and_keeps_its_points(self):
        from math_course_predecessor import _restore_goal_editions, _sha256

        def exam(task, text, points=4, **override):
            scoring = dict(maxPoints=4, steps=[dict(id='A', points=points, description=text)])
            return dict(dict(id='exam', type='atomic', nodeKind='exam', contains=[], requires=['a'],
                             examData=dict(reviewStatus='released', taskContent=task, scoring=scoring)), **override)

        def restore(goal, wording):
            rows = [copy.deepcopy(goal)]
            _restore_goal_editions(dict(goals=rows), dict(
                goals=dict(exam=dict(currentSha256=_sha256(goal), previous=dict(exam=wording))),
                previousCatalogSha256WithoutLearningUnits=_sha256(dict(goals=[old]))))
            return rows[0]

        old, new = exam('Was?', 'Alt'), exam('Was? Begründe.', 'Neu')
        former = dict(taskContent='Was?', scoring=old['examData']['scoring'])
        self.assertEqual(restore(new, former), old)
        for wording in ({}, dict(former, reviewStatus='draft'), dict(former, taskContent='Was? Begründe.'),
                        dict(former, solutionContent='Weil'), dict(former, scoring=new['examData']['scoring'])):
            with self.subTest(wording=wording), self.assertRaisesRegex(ValueError, 'Invalid Mathematics goal edition'):
                restore(new, wording)
        # Other points make a new edition with its own ID, and only an exam has a wording of this kind.
        for goal in (exam('Was? Begründe.', 'Neu', points=3), dict(new, nodeKind=None), exam('', '', examData=None)):
            with self.subTest(goal=goal), self.assertRaisesRegex(ValueError, 'Invalid Mathematics goal edition'):
                restore(goal, former)
        with self.assertRaisesRegex(ValueError, 'goal editions do not restore'):
            restore(new, dict(taskContent='Was?'))

    def test_only_the_two_reviewed_applications_gain_their_preparations(self):
        from math_course_predecessor import _restore_application_preparations, _sha256
        late = 'da541e89-01bf-5d65-895d-c1bb86793e1f'
        sample = '1462c189-8679-5f32-bf58-6e81e99e4635'
        events = '71d1fd4d-8471-5f25-94a0-4c531a74783c'
        choices = '1b67aeb4-2a55-531f-94da-283b4e3df5f1'
        old = [dict(id=late, requires=['a'], examData=dict(coveredGoalIds=['a'])),
               dict(id=sample, requires=['b']), dict(id=events), dict(id=choices)]
        current = [dict(old[0], requires=['a', events]), dict(old[1], requires=['b', choices]), *old[2:]]

        def restore(rows, **override):
            # Re-pin both live goals. Only the predecessor may bind everything else.
            change = dict(currentSha256ByGoalId={g['id']: _sha256(g) for g in rows[:2]},
                          previousCatalogSha256WithoutLearningUnits=_sha256(dict(goals=old)))
            copy_of_catalog = dict(goals=copy.deepcopy(rows))
            _restore_application_preparations(copy_of_catalog, dict(change, **override))
            return copy_of_catalog['goals']

        self.assertEqual(restore(current), old)
        for key, preparation in enumerate((events, choices)):
            goal = current[key]
            for needs in (old[key]['requires'], goal['requires'][::-1], [*goal['requires'], preparation],
                          ['a', 'b', preparation], [goal['requires'][0], (choices, events)[key]]):
                with self.assertRaisesRegex(ValueError, 'Path B application'):
                    restore([*current[:key], dict(goal, requires=needs), *current[key + 1:]])
        with self.assertRaisesRegex(ValueError, 'Path B applications do not restore'):
            restore([dict(current[0], examData=dict(coveredGoalIds=['a', events])), *current[1:]])
        for override in (dict(currentSha256ByGoalId={late: _sha256(current[0])}), dict(other='unexpected'),
                         dict(currentSha256ByGoalId={late: _sha256(current[0]), sample: _sha256(old[1])})):
            with self.assertRaisesRegex(ValueError, 'Path B application'):
                restore(current, **override)

    def test_only_versioned_distribution_images_restore_the_original_urls(self):
        from math_course_predecessor import _restore_path_b_visualizations, _sha256
        old = dict(provider='P', description='D', altText='A', license='L')
        new = {key: value + '2' for key, value in old.items()}
        before, current, links = [], [], {}
        for key, suffix in (('5927ca6a-91d5-4541-84e9-833bbb2cd7df', 'png'),
                            ('837b015a-c2a2-5f31-831c-ae16ee2ee6ce', 'png'),
                            ('d8305a49-6d45-52aa-ab88-9163c3b9f198', 'jpg')):
            base = f'/assets/goal-visualizations/mathematik/{key}/{key}'
            common = dict(type='goal-visualization', resourceType='image', role='primary', skillpilotId=key)
            link = dict(common, url=base + '.verteilungen-20261218.png', **new)
            before.append(dict(id=key, resourceLinks=[dict(common, url=f'{base}.{suffix}', **old)]))
            current.append(dict(id=key, resourceLinks=[link]))
            links[key] = dict(currentSha256=_sha256(link), previous=old)
        change = dict(links=links, previousCatalogSha256WithoutLearningUnits=_sha256(dict(goals=before)))
        restored = dict(goals=copy.deepcopy(current))
        _restore_path_b_visualizations(restored, change)
        self.assertEqual(restored['goals'], before)
        for goal, original in zip(current, before, strict=True):
            key = goal['id']
            modified = dict(goal['resourceLinks'][0], url=original['resourceLinks'][0]['url'])
            rows = [dict(g, resourceLinks=[modified]) if g['id'] == key else g for g in current]
            for goals, pin in ((rows, dict(currentSha256=_sha256(modified), previous=old)),
                               (current, dict(links[key], previous=dict(old, url=modified['url'])))):
                with self.assertRaisesRegex(ValueError, 'Path B visualization:'):
                    _restore_path_b_visualizations(dict(goals=copy.deepcopy(goals)),
                                                   dict(change, links={**links, key: pin}))

    def test_only_reviewed_edits_restore_the_earlier_edition(self):
        from math_course_predecessor import _before_path_b, _sha256
        root = dict(id='c01b1ce9-a667-4a46-b251-ec33ae602b15', type='cluster', contains=['skill'])
        deck = dict(id='4eefbd04-9e49-41ea-a087-9ad6ac71ec5a', type='atomic', nodeKind='memory',
                    tags=['srs-deck', 'memorization'], extendedData={})
        stoch = dict(deck, id='ffbdd7a9-45c6-54f1-988c-58256ca05eeb')
        text = dict(description='Alt', descriptionEn='Old', requires=[])
        skill = dict(id='skill', type='atomic', **text)
        coefficient = 'd81bc960-4eff-5c87-90b8-fec8e1cb8b3a'
        variable = '5927ca6a-91d5-4541-84e9-833bbb2cd7df'
        chain = dict(id='837b015a-c2a2-5f31-831c-ae16ee2ee6ce', type='atomic', requires=[coefficient])
        moments = dict(id='6053aeda-84f7-4c2c-98d7-1753a7e26dcc', type='atomic', requires=[variable])
        binomial = '66f432e9-22d3-51a9-8787-35f91db30616'
        normal = '8c32d941-b51c-5663-951c-a610f8900f76'
        approximation = dict(id='44dba16e-2e86-56be-974b-a62093ef9211', type='atomic', requires=[binomial, normal])
        original = [chain['id'], binomial, normal, coefficient, variable, moments['id']]
        exam = dict(reviewStatus='released', coveredGoalIds=[*original, 'extra'], points=12)
        task = dict(id='9cf020ee-4f6b-554e-97d6-eca3e2aabe99', type='atomic', contains=[],
                    requires=original, examData=exam)
        reduced = dict(task, requires=[chain['id'], approximation['id'], moments['id']])
        change = dict(goalId=task['id'], previousRequires=original, currentSha256=_sha256(reduced))
        old = dict(goals=[root, skill, deck, chain, moments, task, stoch, approximation])
        updated = dict(skill, description='Neu', descriptionEn='New', requires=['input'])
        regular = 'srs-deck-rule:regular:math_seki_c13'
        covered = f"srs-deck-rule:covered:math_seki_c13:{stoch['id']}:math_stoch_c06"
        cards = dict(deck, tags=['srs-deck', regular, 'memorization', covered])
        origins = dict(stoch, tags=stoch['tags'] + [f'srs-deck-rule:regular:math_stoch_c{n}'
                                                   for n in ('04', '06', '13', '14', '15')])
        first, last = (dict(id=key, type='atomic', nodeKind='exam', contains=[],
                            examData=dict(reviewStatus='released', coveredGoalIds=['skill'])) for key in ('a', 'b'))
        parent = dict(root, contains=['skill', 'a', 'b'])
        path = dict(previousCatalogSha256WithoutLearningUnits=_sha256(old),
                    assessments=[dict(goalId=t['id'], releasedSha256=_sha256(t)) for t in (first, last)],
                    distributionAssessment=change,
                    skills={'skill': dict(currentSha256=_sha256(updated), previous=text)},
                    decks={deck['id']: _sha256(cards), stoch['id']: _sha256(origins)})
        rows = [parent, updated, cards, chain, moments, reduced, origins, approximation, first, last]

        def replay(goals, **override):
            live = dict(goals=goals)
            delta = dict(currentCatalogSha256WithoutLearningUnits=_sha256(live), pathB=dict(path, **override))
            return _before_path_b(live, delta)

        inputs = copy.deepcopy((rows, path))
        self.assertEqual(replay(rows), old)
        self.assertEqual((rows, path), inputs)
        for pos, replacement in ((0, root), (0, dict(parent, contains=['skill', 'b', 'a'])),
                                 (1, dict(updated, descriptionEn='Changed')), (1, dict(updated, requires=[])),
                                 (2, dict(cards, tags=[*deck['tags'], regular, covered])),
                                 (3, dict(chain, requires=[])), (4, dict(moments, requires=[coefficient])),
                                 (5, dict(reduced, title='Changed')), (6, dict(origins, title='Changed')),
                                 (8, last), (9, dict(last, title='Changed'))):
            with self.assertRaisesRegex(ValueError, 'Path B'):
                replay([*rows[:pos], replacement, *rows[pos + 1:]])
        for rules in ([regular], [regular, covered, regular], [regular, covered + '0'],
                      [regular, covered, 'srs-deck-rule:other']):
            changed = dict(cards, tags=deck['tags'] + rules)
            with self.assertRaisesRegex(ValueError, 'Path B deck'):
                replay([*rows[:2], changed, *rows[3:]], decks={**path['decks'], deck['id']: _sha256(changed)})
        for invalid in (None, dict(change, goalId='other'), dict(change, examData=exam),
                        dict(change, previousRequires=[*original, variable]),
                        dict(change, previousRequires=[key for key in original if key != variable])):
            with self.assertRaisesRegex(ValueError, 'Path B distribution'):
                replay(rows, distributionAssessment=invalid)
        for missing in (binomial, normal):
            broken = dict(approximation, requires=[key for key in approximation['requires'] if key != missing])
            with self.assertRaisesRegex(ValueError, 'Missing Mathematics Path B distribution prerequisite via'):
                replay([*rows[:7], broken, *rows[8:]])
        # Re-pinning the live task cannot authorize editing coverage, marks or another edge.
        for modified in (task, dict(reduced, requires=reduced['requires'][::-1]),
                         dict(reduced, requires=[chain['id'], moments['id']]),
                         dict(reduced, requires=[chain['id'], binomial, normal, moments['id']]),
                         dict(reduced, requires=[chain['id']]), dict(reduced, requires=[*reduced['requires'], 'extra']),
                         dict(reduced, examData=dict(exam, coveredGoalIds=reduced['requires'])),
                         dict(reduced, examData=dict(exam, coveredGoalIds=original)),
                         dict(reduced, examData=dict(exam, points=11))):
            with self.assertRaisesRegex(ValueError, 'Path B'):
                replay([*rows[:5], modified, *rows[6:]],
                       distributionAssessment=dict(change, currentSha256=_sha256(modified)))
        for override in (dict(assessments=[]), dict(assessments=path['assessments'] * 2), dict(skills={}),
                         dict(decks={}), dict(previousCatalogSha256WithoutLearningUnits='wrong')):
            with self.assertRaisesRegex(ValueError, 'Path B'):
                replay(rows, **override)
        for fields in (dict(text, title='wrong'), dict(description='Alt'), dict(text, requires=['input'])):
            with self.assertRaisesRegex(ValueError, 'Path B skill'):
                replay(rows, skills={'skill': dict(currentSha256=_sha256(updated), previous=fields)})


class MathematicsStageViewsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.normalizer = Normalizer()
        cls.before_course = Normalizer(before_course=True)
        cls.path_b = read(ROOT / 'app/scripts/config/math-course-prerequisite-replay-20261217.json')['pathB']
        # A revised edition takes the place of the task that path B released; the former one stays in the archive.
        replay = read(ROOT / 'app/scripts/config/math-course-prerequisite-replay-20261217.json')
        released = {pin['goalId'] for pin in cls.path_b['assessments']}
        editions = {e['former']: e['current'] for layer in replay['assessmentEditions'] for e in layer['editions']}
        cls.path_b_tasks = {editions.get(task, task) for task in released}
        # A closing task of the course that a later edition replaced keeps its row and moves into the archive.
        rows = replay['courseTasks']['tasks']
        cls.course_tasks = {row['goalId'] for row in rows if row['parentId'] != ARCHIVE}
        cls.former_tasks = released & editions.keys() | {row['goalId'] for row in rows} - cls.course_tasks
        cls.course_goals = {row['goalId'] for row in replay['courseGoals']['goals']}
        # The tasks of an advanced block belong to the advanced course only.
        course = read(ROOT / 'scripts/config/canonical-course-mathematik.json')
        cls.advanced_tasks = {task for block in course['blocks'] if block['level'] in ('L', 'X')
                              for task in [block.get('taskId'), *block.get('practiceIds', [])] if task}
        # The tasks of grades 5 to 10 stand in every national view that holds the lower stage.
        cls.lower_tasks = {task for block in course['blocks'] if str(block.get('term')) in {'5', '6', '7', '8', '9', '10'}
                           for task in [block.get('taskId'), *block.get('practiceIds', [])] if task}
        # A complete paper stands only in the views of the course it is written for.
        cls.papers = {task: {f'de-de-{profile}.view.json' for profile in row['profiles']}
                      for row in course['practice'] for task in row['taskIds'] if task in cls.course_tasks}
        # Older tasks of the introductory phase left the course without a Land and stay in the Länder.
        cls.withdrawn = {task for rows in read(ROOT / 'backend/src/main/resources/curriculum-compatibility/'
                         'withdrawn-national-tasks-20261225.json').values() for task in rows}

    def test_land_replay_keeps_the_published_root_with_warm_live_caches(self):
        root = 'c01b1ce9-a667-4a46-b251-ec33ae602b15'
        live, published = self.normalizer, self.before_course
        self.assertEqual(self.path_b['previousCatalogSha256WithoutLearningUnits'],
                         'cfc001b7891eaa37f6b4734f7721962f4033292c03e4842c66b619270af6edfc')
        root_additions = self.path_b_tasks | self.course_tasks | {HARMONIC_TASK}
        additions = root_additions | self.course_goals | PREVIOUS_Q3.keys()
        self.assertTrue(additions <= live.atoms(root))
        for task in root_additions:
            self.assertEqual(live.depths(root)[task], 1)
            self.assertEqual(live.parents[task], [root])
        prior = live.course_replay()
        self.assertEqual(live.goals.keys() - prior.goals.keys(), additions | self.former_tasks)
        self.assertTrue(self.former_tasks.isdisjoint(live.atoms(root)))
        self.assertEqual(prior.goals.keys(), published.goals.keys())
        self.assertEqual(prior.math_atoms, published.math_atoms)
        self.assertFalse((additions | self.former_tasks).intersection(prior.parents))
        self.assertEqual(prior.atoms(root), published.atoms(root))
        self.assertEqual(prior.depths(root), published.depths(root))
        q3 = 'f24096c6-6ca0-5c15-a2f5-7bdaec789a8d'
        for former, current in Q3_ASSESSMENT_EDITIONS.items():
            self.assertEqual(prior.parents[former], [q3])
            self.assertEqual(live.parents[former], [ARCHIVE])
            self.assertEqual(live.parents[current], [q3])
            self.assertEqual(live.depths(root)[current], prior.depths(root)[former])
        self.assertEqual(live.atoms(root), (prior.atoms(root) - Q3_ASSESSMENT_EDITIONS.keys()) | additions)

    def test_q3_editions_keep_opened_and_inherited_places_and_seki_masks(self):
        live = self.normalizer
        prior = live.course_replay()
        for profile in ('nw-gk', 'he-lk', 'nw-seki'):
            with self.subTest(profile=profile):
                view = read(VIEW_DIR / f'de-{profile}.view.json')
                original = copy.deepcopy(view)
                previous = prior.normalize_legacy(view)
                self.assertEqual(view, original)
                before = prior.atomic_roles(previous['rootNodes'])
                after = live.atomic_roles(view['rootNodes'])
                expected = 'prerequisiteOnly' if profile == 'nw-seki' else 'target'
                for former, current in Q3_ASSESSMENT_EDITIONS.items():
                    self.assertEqual(before.get(former), expected)
                    self.assertNotIn(current, before)
                    self.assertEqual(after.get(current), expected)
                self.assertEqual(live.refresh_course_preparations(previous, prior), original)

    def published_national_sections(self):
        path = ROOT / 'backend/src/main/resources/curriculum-compatibility/mathematik-20261217.json.gz'
        payload = gzip.decompress(path.read_bytes())
        self.assertEqual(hashlib.sha256(payload).hexdigest(),
                         '4f22b15f16b0279c764ee1e5f973c2fac1fcb4caa52804c5195dafdbb6bae948')
        return json.loads(payload)

    def test_published_national_sections_replay_from_their_authoring_inputs(self):
        # Plans retain the five published trees. Rebuild them from the pinned
        # authoring inputs independently of the archive and the new live views.
        archive = self.published_national_sections()
        n = self.before_course
        self.assertEqual(set(archive), {f'de-de-{suffix}.view.json' for suffix in
                                        ('gk', 'lk', 'seki', 'sekii-gk', 'sekii-lk')})
        for name, text in archive.items():
            with self.subTest(name=name):
                self.assertEqual(encode(n.normalize_legacy(n.authority_files[name])), text)
                if name in ('de-de-sekii-gk.view.json', 'de-de-sekii-lk.view.json'):
                    # The old national subtrees needed an explicit mask for the Hessian opening.
                    roots = json.loads(text)['rootNodes']
                    opening = 'd21d3651-bec2-5511-a63b-379438f8d648'
                    self.assertEqual(n.atomic_roles(roots).get(opening), 'prerequisiteOnly')
                    self.assertIn(dict(kind='goalEntry', goalId=opening, projectionRole='prerequisiteOnly'), roots)
        self.assertEqual(n.learning_window_conflicts, [])
        self.assertEqual(n.order_conflicts, [])

    def test_saxony_anhalt_motion_has_its_mathematics_at_first_use(self):
        n = self.normalizer
        axes = '80c232f1-8f72-5829-9dbe-5a610ccab3be'
        opening = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
        functions = '09f47964-2cd0-410e-93ee-9632b582fc91'
        values = 'c65ecabf-d00b-4e2d-99ae-b64692325ffb'

        def preparations(nodes, path=()):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield from preparations(node['children'], path + (node['id'],))
                elif node.get('acquisitionPlacement'):
                    yield node['goalId'], path

        for profile in ('seki', 'gk', 'lk'):
            with self.subTest(profile=profile):
                name = f'de-st-{profile}.view.json'
                math = read(VIEW_DIR / name)
                places = authored_places(math, n)
                self.assertEqual(places[axes]['place'], ('SekI', 'J5_6'))
                if profile != 'seki':
                    for goal in (opening, functions, values):
                        self.assertEqual(places[goal]['place'], ('SekI', 'J7_8'))
                    continue
                # The earlier catalog acquired the upper orientation with the
                # functions. The new lower-stage path keeps the address only.
                self.assertTrue({opening, functions, values}.isdisjoint(places))
                previous = self.before_course.normalize_legacy(math)
                [path] = [p for goal, p in preparations(previous['rootNodes']) if goal == opening]
                self.assertIn('math-layout-seki-j7-8', path)
                leaves = math['rootNodes']
                for section in path:
                    leaves = next(c['children'] for c in leaves if c.get('id') == section)
                self.assertIn(dict(kind='goalEntry', goalId=opening, projectionRole='prerequisiteOnly'), leaves)
                self.assertNotIn(opening, dict(preparations(math['rootNodes'])))
                physics = read(VIEW_DIR.parent / 'physik' / name)
                # The experiment needs areas and the laws need substitution.
                # Reading a table of values as a function is a separate Maths goal.
                self.assertTrue({functions, values}.isdisjoint(
                    atom for atom, _ in preparations(physics['rootNodes'])))
                for atom in ('87c55be5-06a9-41e2-a0d4-c60f7c8b8078', 'a6469c01-6ca3-5eb2-a82c-94f3d0560b32'):
                    [path] = [p for goal, p in preparations(physics['rootNodes']) if goal == atom]
                    self.assertIn('physics-st-unit-j9', path)

    def test_axes_are_taught_at_first_use_without_moving_the_source_exam(self):
        n = self.normalizer
        axes = '80c232f1-8f72-5829-9dbe-5a610ccab3be'
        exam = 'f4fda40d-dca5-510b-bd6d-f7874b3d7b9b'
        geometry = 'ca834a7d-5a66-4876-b24c-143b1464d937'
        membership = {row['state'].lower(): row for row in read(SEKI_POLICY)['views']}

        def references(nodes):
            # authored_places keeps only the first occurrence of an atom.
            for node in nodes:
                if node['kind'] == 'structure':
                    yield from references(node['children'])
                elif node.get('projectionRole', 'target') == 'target' or node.get('acquisitionPlacement'):
                    yield from n.atoms(node['goalId']) if node['kind'] == 'canonicalSubtree' else [node['goalId']]

        def without_axes(nodes):
            return [dict(node, children=without_axes(node['children'])) if node['kind'] == 'structure' else node
                    for node in nodes if node.get('goalId') != axes]

        def advance_functions(view):
            # Keep all IDs, roles, assessment locations and sibling order. Only
            # these three original targets move to the existing year 8 section.
            groups = {}
            def visit(nodes):
                for node in nodes:
                    if node['kind'] == 'structure':
                        groups[node['id']] = node
                        visit(node['children'])
            visit(view['rootNodes'])
            linear = groups['math-source-4fb3444d-1299-4ac2-bf3d-6ef238427f6a-seki-j8']['children']
            before = authored_places(view, n)
            for i, goal in enumerate(('71cec9fb-3751-4d61-8b34-c5adbbf6e5f2',
                                      '09f47964-2cd0-410e-93ee-9632b582fc91',
                                      'c65ecabf-d00b-4e2d-99ae-b64692325ffb')):
                self.assertEqual(before[goal]['place'], ('SekII', 'J11_12'))
                source = groups[before[goal]['path'][-1]]['children']
                row, = [c for c in source if c.get('goalId') == goal]
                source.remove(row)
                self.assertTrue(source)
                linear.insert(i, row)
                self.assertEqual(authored_places(view, n)[goal]['place'], ('SekI', 'J8'))

        for state, year, exam_year in [('ni', 'J5', 'J7'), ('nw', 'J5_6', 'J7_8'), ('sn', 'J5', 'J7')]:
            # Reconstruct the previous full courses and the excerpt derived from GK.
            # Reproduce the intended substitutions independently in the source tree.
            with patch.object(n, 'place_motion_math'):
                original = {level: n.normalize(read(VIEW_DIR / f'de-{state}-{level}.view.json'))
                            for level in ('gk', 'lk')}
                if state == 'sn':
                    for full in original.values():
                        advance_functions(full)
                original['seki'] = build_excerpt(original['gk'], membership[state], n)
            for course in ('seki', 'gk', 'lk', 'sekii-gk', 'sekii-lk'):
                with self.subTest(state=state, course=course):
                    view = read(VIEW_DIR / f'de-{state}-{course}.view.json')
                    places = authored_places(view, n)
                    refs = list(references(view['rootNodes']))
                    self.assertEqual(refs.count(axes), 1)
                    self.assertEqual(places[axes]['place'], ('SekI', year))
                    term = year.lower().replace('_', '-')
                    topic = (f'math-acquisition-seki-{term}-required-foundations-content-' if course.startswith('sekii')
                             else f'math-layout-seki-{term}-topic-')
                    self.assertEqual(places[axes]['path'][-1], topic + geometry)
                    if course.startswith('sekii'):
                        self.assertNotIn(exam, refs)
                    else:
                        self.assertEqual(refs.count(exam), 1)
                        self.assertEqual(places[exam]['place'], ('SekI', exam_year))
                        self.assertEqual(authored_places(original[course], n)[axes]['place'], ('SekI', exam_year))
                        self.assertEqual(without_axes(original[course]['rootNodes']), without_axes(view['rootNodes']))

    def test_motion_axes_reject_a_missing_geometry_section_in_the_canonical_course(self):
        view = read(VIEW_DIR / 'de-sn-gk.view.json')
        view['rootNodes'] = []
        with self.assertRaisesRegex(ValueError, 'de-sn-gym-math-gk: missing geometry section math-layout-seki-j5-'):
            self.normalizer.place_motion_math(view)

    def test_motion_axes_reject_a_second_target(self):
        axes = '80c232f1-8f72-5829-9dbe-5a610ccab3be'
        view = read(VIEW_DIR / 'de-sn-sekii-gk.view.json')
        view['rootNodes'].append(dict(kind='goalEntry', goalId=axes))
        with self.assertRaisesRegex(ValueError, f'expected one target for {axes}, found 2'):
            self.normalizer.place_motion_math(view)

    def test_upper_courses_prepare_motion_before_the_first_diagram_and_acceleration(self):
        n = self.normalizer
        axes = '80c232f1-8f72-5829-9dbe-5a610ccab3be'

        opening = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
        functions = '09f47964-2cd0-410e-93ee-9632b582fc91'
        values = 'c65ecabf-d00b-4e2d-99ae-b64692325ffb'
        acceleration = 'e4b38061-1f28-43ad-8371-a3e7c0e81856'
        demand = n.prerequisite_closure(acceleration)
        laws = '262f807a-30d0-503e-986f-856cbd048e8e'
        area = '87c55be5-06a9-41e2-a0d4-c60f7c8b8078'
        substitute = 'a6469c01-6ca3-5eb2-a82c-94f3d0560b32'
        self.assertIn(area, {r.split(':')[-1] for r in n.goals[acceleration]['requires']})
        self.assertNotIn(substitute, demand)
        self.assertTrue({acceleration, substitute} <= {r.split(':')[-1] for r in n.goals[laws]['requires']})
        self.assertTrue({functions, values}.isdisjoint(n.prerequisite_closure(laws)))

        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        for state, year, former in [
                ('bb', 'J7', 'Q1'), ('st', 'J5_6', 'J11_12'),
                ('hb', 'J7', 'Q'), ('ni', 'J5', 'Q'), ('nw', 'J5_6', 'Q'), ('sn', 'J5', 'J11_12'),
                ('hh', 'J7_8', 'Semester 3/4'), ('mv', 'J7', 'Q'), ('rp', 'J7_8', 'Q'),
                ('sh', 'J7_8_9', 'Q'), ('sl', 'J7', 'Q'), ('th', 'J7_8', 'J11_12')]:
            for profile in ('gk', 'lk'):
                with self.subTest(state=state, profile=profile):
                    upper = read(VIEW_DIR / f'de-{state}-sekii-{profile}.view.json')
                    full = read(VIEW_DIR / f'de-{state}-{profile}.view.json')
                    # Recover the uncut source tree using all the same authoring steps
                    # except this one. No second set of view files is needed. Skills that
                    # build on the axes would pull them forward from their subtree, so the
                    # first-use step leaves this one chain out as well.
                    first_use = n.place_earlier

                    def without_axes(view, learning, targets, added):
                        free = {g for g in n.changed_demands | added if axes not in n.prerequisite_closure(g)}
                        with patch.object(n, 'changed_demands', free):
                            first_use(view, learning, targets, set())
                    with patch.object(n, 'place_motion_math'), patch.object(n, 'place_earlier', without_axes):
                        original = n.normalize(upper)
                    roles = n.atomic_roles(upper['rootNodes'])
                    self.assertEqual({atom for atom in demand if roles.get(atom) == 'target'}, {axes})
                    self.assertTrue(all(roles.get(atom) == 'target' for atom in (opening, functions, values)))
                    self.assertEqual(roles, n.atomic_roles(original['rootNodes']))
                    old_ids = {node['id'] for node in sections(original['rootNodes'])}
                    nodes = list(sections(upper['rootNodes']))
                    current = {node['id']: node for node in nodes}
                    self.assertEqual(len(current), len(nodes))
                    self.assertTrue(old_ids <= current.keys())
                    if state == 'sn':
                        # The two original canonical references enclose the axes.
                        # Open only this chain and keep both source identities.
                        parent = 'analysis-basics-sekii-j11-12'
                        added = set()
                        for source in ('c9d92f32-167a-4006-a940-b8063a6ed434', '5da9f264-25d1-54c7-a4d3-709c1b9b287a'):
                            parent += '-source-' + source
                            added.add(parent)
                            self.assertEqual(current[parent]['canonicalSourceGoalId'], source)
                            self.assertEqual(current[parent]['originalCanonicalSubtree'],
                                             dict(kind='canonicalSubtree', goalId=source))
                        self.assertEqual(current.keys() - old_ids, added)
                    before, after = authored_places(original, n), authored_places(upper, n)
                    full_places = authored_places(full, n)
                    moved = {axes: year}
                    for goal in (opening, functions, values):
                        if state == 'st':
                            moved[goal] = 'J7_8'
                        else:
                            if state == 'hh':
                                # The common year reader does not interpret Hamburg's semester names.
                                self.assertIn('math-layout-sekii-q1-q2', after[goal]['path'])
                                self.assertEqual(current['math-layout-sekii-q1-q2']['label'], 'Semester 1/2')
                            else:
                                self.assertEqual(after[goal]['place'], ('SekII', 'J11_12' if state == 'sn' else 'E'))
                    for goal, destination in moved.items():
                        previous = before.pop(goal)
                        if state == 'hh':
                            self.assertIn('math-layout-sekii-q3-q4', previous['path'])
                            self.assertEqual(current['math-layout-sekii-q3-q4']['label'], former)
                        else:
                            self.assertEqual(previous['place'], ('SekII', former))
                        self.assertEqual(after[goal]['place'], full_places[goal]['place'])
                        self.assertEqual(after.pop(goal)['place'], ('SekI', destination))
                    # An opened source subtree may add structure IDs. Every other
                    # skill keeps its original path and year, including assessments.
                    self.assertEqual(before, {goal: dict(place=location['place'],
                        path=[key for key in location['path'] if key in old_ids]) for goal, location in after.items()})

    def test_table_acquisition_precedes_the_regular_anchor_of_its_j6_task(self):
        n = self.normalizer
        table = 'f39c49c7-003b-471a-a33e-6cfea1d7b7b1'
        task = '54ce7136-5bdd-5d36-b0a5-f9a781bff82a'
        line = 'f6b13b8e-1ecd-5420-905d-21290aa996a6'
        self.assertEqual([n.goals[g]['dimensionTags']['phase'] for g in (table, line, task)], ['J5', 'J6', 'J6'])
        self.assertEqual(n.goals[table]['requires'], ['65365dce-f33f-49d8-9516-42f75883aa86'])
        self.assertEqual(n.goals[task]['requires'], [table, line])
        self.assertEqual(n.goals[task]['examData']['coveredGoalIds'], [table])

        def groups(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node['children']
                    yield from groups(node['children'])

        for state in ('bw', 'hh', 'nw', 'rp', 'sh', 'sl', 'st', 'th'):
            for profile in (('gk', 'lk') if state in ('rp', 'sh') else ('gk', 'lk', 'seki')):
                name = f'de-{state}-{profile}.view.json'
                with self.subTest(view=name):
                    view = read(VIEW_DIR / name)
                    siblings = list(groups(view['rootNodes']))
                    [(destination, i)] = [(children, i) for children in siblings for i, entry in enumerate(children)
                                          if entry.get('goalId') == table and entry.get('acquisitionPlacement')]
                    self.assertEqual(destination[i]['projectionRole'], 'prerequisiteOnly')
                    anchor = destination[i + 1]
                    self.assertEqual(anchor.get('projectionRole', 'target'), 'target')
                    self.assertIn(line, n.atoms(anchor['goalId']))
                    [source] = [children for children in siblings if any(e.get('goalId') == task for e in children)]
                    self.assertIsNot(source, destination)
                    source.append(destination.pop(i))
                    n.place_reviewed_exam_preparations(view)
                    self.assertEqual(view, read(VIEW_DIR / name))

    def test_j8_and_j10_preparations_keep_their_own_prerequisites_before_them(self):
        archive = self.published_national_sections()
        cases = [
            ('f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0', 'e09072f9-67d9-412c-b872-24ecbf329232',
             ['bb', 'be', 'hb'], ['de-seki']),
            ('3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6', 'e55edcb9-2184-4a24-890e-70cc91028990',
             ['bb', 'be', 'de', 'ni'], []),
        ]

        def entries(nodes):
            for i, node in enumerate(nodes):
                if node['kind'] == 'structure':
                    yield from entries(node['children'])
                else:
                    yield nodes, i, node

        for preparation, anchor, states, extra in cases:
            names = [f'{state}-{profile}' for state in states for profile in ('gk', 'lk', 'seki')] + extra
            for name in names:
                with self.subTest(view=name, preparation=preparation):
                    # Saved national plans retain these acquisition placements.
                    filename = f'de-{name}.view.json'
                    n = self.before_course if filename in archive else self.normalizer
                    view = json.loads(archive[filename]) if filename in archive else read(VIEW_DIR / filename)
                    seen, count = set(), 0
                    for children, i, entry in entries(view['rootNodes']):
                        if entry.get('goalId') == preparation and entry.get('acquisitionPlacement'):
                            count += 1
                            self.assertEqual(entry.get('projectionRole'), 'prerequisiteOnly')
                            self.assertEqual(n.prerequisite_closure(preparation) - seen, set())
                            following = children[i + 1]
                            self.assertEqual(following.get('projectionRole', 'target'), 'target')
                            self.assertIn(anchor, n.atoms(following['goalId']))
                        if entry.get('projectionRole', 'target') == 'target' or entry.get('acquisitionPlacement'):
                            seen.update(n.atoms(entry['goalId']) if entry['kind'] == 'canonicalSubtree'
                                        else {entry['goalId']})
                    self.assertEqual(count, 1)

    def test_national_course_teaches_representations_and_counting_as_year_8_targets(self):
        # Both former preparations now have their own place in the shared Sek I.
        n = self.normalizer
        targets = {'f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0', '3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6'}

        def entries(nodes, path=()):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield from entries(node['children'], path + (node['id'],))
                elif node.get('projectionRole', 'target') == 'target' or node.get('acquisitionPlacement'):
                    yield node, path

        for profile in ('seki', 'gk', 'lk'):
            with self.subTest(profile=profile):
                view = read(VIEW_DIR / f'de-de-{profile}.view.json')
                seen, found = set(), []
                for entry, path in entries(view['rootNodes']):
                    atoms = n.atoms(entry['goalId']) if entry['kind'] == 'canonicalSubtree' else {entry['goalId']}
                    for goal in targets & atoms:
                        self.assertEqual(entry.get('projectionRole', 'target'), 'target')
                        self.assertFalse(entry.get('acquisitionPlacement'))
                        self.assertIn('math-layout-seki-j8' if profile == 'seki' else 'j8', path)
                        self.assertEqual(n.prerequisite_closure(goal) - seen, set())
                        found.append(goal)
                    seen.update(atoms)
                self.assertCountEqual(found, targets)

    def test_topic_numbers_are_not_whole_phase_containers(self):
        self.assertTrue(self.normalizer.year_structure(structure('q3', 'Q3: Stochastik', [])))
        self.assertFalse(self.normalizer.year_structure(structure('q3-1', 'Q3.1 Wahrscheinlichkeiten', [])))

    def test_existing_examination_offer_moves_intact_after_instructional_phases(self):
        n = self.normalizer
        task = dict(kind='canonicalSubtree', goalId='65cc2ab6-483e-5b2f-a77c-2f6c987439e8',
                    displayLabel='A1: Analysis')
        topic = structure('existing-examination-part', 'Teil 1: Hilfsmittelfrei', [task])
        topic['canonicalSourceGoalId'] = 'e445ceb8-583a-56bf-942d-a3e8d9090e43'
        foundation = dict(kind='goalEntry', goalId='7156558c-57f1-4372-9ba7-0640c3f7cb3a')
        phase = structure('q1', 'Q1: Analysis', [structure('analysis', 'Ableitungsbegriff', [foundation]), topic])
        stage = structure('sek-ii', 'Sekundarstufe II', [phase])
        view = dict(viewId='test-examination-offer', scope=dict(jurisdiction='DE-BB', stage='SekII', courseProfile='GK'),
                    rootNodes=[structure('root', 'Mathematik', [stage])])
        original_topic = copy.deepcopy(topic)
        roles = n.atomic_roles(view['rootNodes'])
        n.restore_selected_examination_unit(view)
        self.assertEqual(stage['children'][-1]['label'], 'Abiturprüfung')
        self.assertEqual(stage['children'][-1]['children'], [original_topic])
        self.assertEqual(phase['children'], [structure('analysis', 'Ableitungsbegriff', [foundation])])
        self.assertEqual(n.atomic_roles(view['rootNodes']), roles)
        n.declare_orders(view)
        self.assertIn(dict(unit='math-layout-sekii-abitur', after='q1'), stage['childOrder']['after'])
        first = copy.deepcopy(view)
        n.restore_selected_examination_unit(view)
        self.assertEqual(view, first)

    def test_unselected_or_unrelated_examination_collection_is_not_invented(self):
        n = self.normalizer
        support = dict(kind='goalEntry', goalId='65cc2ab6-483e-5b2f-a77c-2f6c987439e8', projectionRole='prerequisiteOnly')
        for state, role in [('DE-BB', 'prerequisiteOnly'), ('DE-BY', 'target')]:
            ref = dict(support, projectionRole=role)
            view = dict(viewId='test-no-examination-invention', scope=dict(jurisdiction=state, stage='SekII'),
                        rootNodes=[structure('sek-ii', 'Sekundarstufe II', [structure('q1', 'Q1: Analysis', [ref])])])
            before = copy.deepcopy(view)
            n.restore_selected_examination_unit(view)
            self.assertEqual(view, before)

    def test_bavarian_authored_compulsory_math_owns_the_course_filter(self):
        atom = 'bfc2bf06-9b37-4912-a8eb-25fb5d489d72'
        scope = dict(jurisdiction='DE-BY', courseProfile='GK')
        self.assertTrue(self.normalizer.goal_applies(atom, scope))
        self.assertFalse(self.normalizer.goal_applies(atom, dict(scope, jurisdiction='DE-HE')))

    def test_h5_retained_event_places_are_scoped_to_reviewed_views(self):
        n = self.normalizer
        source_goal = '71d1fd4d-8471-5f25-94a0-4c531a74783c'
        policy = n.retained_event_places
        for path in sorted(VIEW_DIR.glob('*.view.json')):
            doc = read(path)
            row = policy.get(doc['viewId'])
            if not row:
                continue
            self.assertEqual(row['goalId'], source_goal)
            self.assertEqual(row['stage'], 'SekII')
            place = authored_places(doc, n)[source_goal]
            self.assertEqual(place['place'], ('SekII', row['unit']))
        # The independent NI upper-stage routes do not acquire a new E override.
        for level in ('gk', 'lk'):
            doc = read(VIEW_DIR / f'de-ni-sekii-{level}.view.json')
            self.assertNotIn(doc['viewId'], policy)
            self.assertEqual(authored_places(doc, n)[source_goal]['place'], ('SekII', 'Q'))

    def test_bremen_has_no_canonical_year10_time_override(self):
        n = self.normalizer
        self.assertEqual(n.nominal_place('3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6', 'HB', 'SekI', None), ('SekI', 'J9'))
        self.assertEqual(n.nominal_place('7f11ffe0-7c43-4507-9101-50374a60b0e8', 'HB', 'SekI', None), ('SekII', 'E'))

    def test_source_time_units_are_land_specific(self):
        n = self.normalizer
        cases = [
            ('SN', 'SekII', {'tags': ['phase:11/12']}, 'J11_12'),
            ('TH', 'SekII', {'tags': ['phase:11S']}, 'E'),
            ('HH', 'SekII', {'tags': ['semester:S3/S4']}, 'Q3_Q4'),
            ('BW', 'SekI', {'tags': ['gradeBand:J7_8']}, 'J7_8'),
            ('RP', 'SekI', {'tags': ['rpStage:klasse9-10-msa']}, 'J9_10'),
            ('MV', 'SekI', {'topicCode': 'MV-SEKI-GYM-J9-GEOMETRIE'}, 'J9'),
            ('NW', 'SekII', {'topicCode': 'NW-SEKII-E-FUNKTIONEN-UND-ANALYSIS'}, 'E'),
            ('BW', 'SekII', {'tags': ['stage:SekII']}, None),
            ('BE', 'SekII', {'phase': 'Q3', 'tags': ['stage:SekII']}, 'Q3'),
            ('BE', 'SekII', {'phase': 'Q2/4', 'tags': ['stage:SekII']}, 'Q2'),
        ]
        for state, stage, goal, expected in cases:
            with self.subTest(state=state, goal=goal):
                self.assertEqual(n.source_unit(state, stage, goal), expected)

    def test_partial_number_term_source_does_not_schedule_fractional_algebra_in_j5(self):
        n = self.normalizer
        for atom in ['c420e0be-1e74-4050-834c-d8da7f41095a', '74dc4b0d-a167-564c-bdc1-5cf510aee280']:
            self.assertEqual(n.unit(atom, 'BW', 'SekI', None), 'J7_8')
            self.assertEqual(n.source_evidence('BW', 'SekI', atom, None), [])
        exact = '325771e1-602d-4bca-a199-a8f39a2d3dee'
        self.assertEqual(n.unit(exact, 'BW', 'SekI', None), 'J7_8')
        self.assertTrue(all(e['matchType'] == 'exact' for e in n.source_evidence('BW', 'SekI', exact, None)))

    def test_only_real_time_containers_get_declared_chains(self):
        topics = structure('q', 'Q1', [structure('analysis', 'Analysis', []), structure('geometry', 'Geometrie', [])])
        stage = structure('sek2', 'Sekundarstufe II', [topics, structure('q2', 'Q2', [])])
        self.normalizer.explicit_orders(stage)
        self.assertEqual(topics['childOrder'], {'after': []})
        self.assertEqual(stage['childOrder'], {'after': [{'unit': 'q2', 'after': 'q'}]})
        stage['children'] = [stage['children'][1]]
        self.normalizer.explicit_orders(stage)
        self.assertEqual(stage['childOrder'], {'after': []}, 'Pruned excerpts must have no dangling after edge')

    def test_role_specificity_is_retained_when_splitting_subtrees(self):
        n = object.__new__(Normalizer)
        n.previous_foreign_demands = {}
        n.goals = {
            'root': {'id': 'root', 'title': 'Together', 'contains': ['first', 'second']},
            'first': {'id': 'first', 'title': 'First', 'contains': [], 'dimensionTags': {'phase': 'J5'}},
            'second': {'id': 'second', 'title': 'Second', 'contains': [], 'dimensionTags': {'phase': 'J6'}},
        }
        n.cache = {}; n.parents = defaultdict(list); n.evidence = defaultdict(lambda: defaultdict(list))
        n.decisions = {}; n.moves = []; n.placements = {}
        view = {'viewId': 'test', 'landscapeId': 'math', 'scope': {'schoolForm': 'Gymnasium', 'jurisdiction': 'DE-SN', 'stage': 'CrossStage'},
                'rootNodes': [{'kind': 'canonicalSubtree', 'goalId': 'second', 'projectionRole': 'prerequisiteOnly'},
                              structure('math-root', 'Mathematik', [structure('sek1', 'Sekundarstufe I', [{'kind': 'canonicalSubtree', 'goalId': 'root'}])])]}
        original = copy.deepcopy(view)
        normalized = n.normalize(view)
        self.assertEqual(view, original)
        self.assertEqual(n.atomic_roles(normalized['rootNodes']), {'first': 'target', 'second': 'prerequisiteOnly'})
        self.assertEqual(n.normalize(normalized), normalized)

    def test_split_year_preserves_subject_and_assessment_hierarchy(self):
        n = object.__new__(Normalizer)
        n.goals = {
            'year': dict(id='year', title='Jahrgangsstufe 7', contains=['topic', 'exams']),
            'topic': dict(id='topic', title='Variablen und Terme', contains=['early', 'late']),
            'exams': dict(id='exams', title='Prüfungen Jahrgangsstufe 7', contains=['task-a', 'task-b', 'task-c'], tags=['Assessment']),
        }
        n.goals.update({g: dict(id=g, title=g, contains=[]) for g in ['early', 'late', 'task-a', 'task-b', 'task-c']})
        n.cache = {}; n.parents = defaultdict(list); n.evidence = defaultdict(lambda: defaultdict(list)); n.decisions = {}
        n.placements = {g: ('SekI', 'J5' if g in ['early', 'task-a'] else 'J7') for g in ['early', 'late', 'task-a', 'task-b', 'task-c']}
        n.original_roles = {g: 'target' for g in n.placements}
        original = dict(kind='canonicalSubtree', goalId='year')
        groups = n.partition(original, 'DE', 'SekI', None)
        self.assertEqual(set(groups), {'SekI:J5', 'SekI:J7'})
        for parts in groups.values():
            self.assertEqual({part['label'] for part in parts}, {'Variablen und Terme', 'Prüfungen Jahrgangsstufe 7'})
            self.assertFalse(any(part.get('canonicalSourceGoalId') == 'year' for part in parts))
        bindings = [part for parts in groups.values() for part in parts if part.get('canonicalSourceGoalId') == 'exams']
        self.assertEqual(len(bindings), 1)
        self.assertEqual({c['goalId'] for c in bindings[0]['children']}, {'task-b', 'task-c'})
        self.assertEqual(n.atomic_roles([p for parts in groups.values() for p in parts]), n.original_roles)
        self.assertEqual(original, dict(kind='canonicalSubtree', goalId='year'))

    def test_split_materialized_exam_collection_has_one_binding(self):
        n = object.__new__(Normalizer)
        n.goals = {'folder': dict(id='folder', title='Prüfungen Jahrgangsstufe 9', contains=['early', 'late-a', 'late-b'], tags=['Assessment'])}
        n.goals.update({g: dict(id=g, title=g, contains=[]) for g in ['early', 'late-a', 'late-b']})
        n.cache = {}; n.parents = defaultdict(list); n.evidence = defaultdict(lambda: defaultdict(list)); n.decisions = {}
        n.placements = {g: ('SekI', 'J7' if g == 'early' else 'J9') for g in ['early', 'late-a', 'late-b']}
        n.original_roles = {g: 'target' for g in n.placements}
        source = structure('materialized-folder', 'Prüfungen Jahrgangsstufe 9',
            [dict(kind='goalEntry', goalId=g) for g in n.placements])
        source['canonicalSourceGoalId'] = 'folder'
        result = n.partition(source, 'DE', 'SekI', None)
        bound = [node for parts in result.values() for node in parts if node.get('canonicalSourceGoalId') == 'folder']
        self.assertEqual(len(bound), 1)
        self.assertEqual({c['goalId'] for c in bound[0]['children']}, {'late-a', 'late-b'})
        self.assertEqual(n.atomic_roles([node for parts in result.values() for node in parts]), n.original_roles)

    def test_single_skill_topic_label_preserves_the_full_atomic_title(self):
        n = self.normalizer
        atom = next(g for g, label in n.single_skill_topic_labels.items() if label == 'Gradmaß und Bogenmaß')
        ref = dict(kind='goalEntry', goalId=atom)
        view = dict(viewId='single-skill', rootNodes=[structure('angle-topic', n.goals[atom]['title'], [ref])])
        n.clean_redundant_wrappers(view)
        self.assertEqual(view['rootNodes'][0]['label'], 'Gradmaß und Bogenmaß')
        self.assertEqual(view['rootNodes'][0]['children'], [ref])

    def test_reviewed_multiplication_step_keeps_exact_reference_and_role(self):
        n = self.normalizer
        family = '8dd5199b-f614-4ebd-8819-b5ff37326524'
        atom = 'cafd6520-c4af-4109-9863-cc49ba6fad4d'
        reference = dict(kind='goalEntry', goalId=atom, projectionRole='prerequisiteOnly', acquisitionPlacement=True,
                         displayLabel='Multiplikation und Division')
        topic = structure('numbers', n.goals[family]['title'], [dict(kind='canonicalSubtree', goalId=family)])
        topic['canonicalSourceGoalId'] = family
        year = structure('j5', 'Jahrgangsstufe 5', [topic, structure('isolated-step', 'Grundoperation', [copy.deepcopy(reference)])])
        view = dict(viewId='reviewed', rootNodes=[year])
        before = n.atomic_roles(view['rootNodes'])
        n.repair_reviewed_intermediate_refs(view)
        self.assertEqual(topic['children'][-1], reference)
        self.assertEqual(len(year['children']), 1)
        self.assertEqual(n.atomic_roles(view['rootNodes']), before)

    def test_reviewed_acquisition_unit_keeps_its_nested_domain_on_replay(self):
        n = copy.copy(self.normalizer)
        atom = 'c823b5a2-82e3-5e22-9c27-c0f41cc5eac6'
        n.reviewed_topic_cuts = [dict(jurisdictions=['DE-SH'], parentIds=['year'],
            anchorGoalId=atom, moveGoalIds=[atom], createUnitSuffix='solids', label='Körperdarstellungen')]
        unit = structure('year-reviewed-solids', 'Körperdarstellungen', [dict(kind='goalEntry', goalId=atom)])
        domain = structure('geometry', 'Geometrie', [unit])
        view = dict(viewId='nested-reviewed', scope=dict(jurisdiction='DE-SH'),
                    rootNodes=[structure('year', 'Jahrgangsstufe 5/6', [domain])])
        before = copy.deepcopy(view)
        n.repair_reviewed_stage_topic_refs(view)
        self.assertEqual(view, before)

    def test_removing_duplicate_phase_wrapper_keeps_real_subject_units(self):
        n = self.normalizer
        reference = dict(kind='canonicalSubtree', goalId='93ac7fc8-6d83-5394-bbea-80758b463da1')
        phase = structure('math-layout-sekii-q1', 'Q1: Integralrechnung und Differenzialgleichungen', [
            structure('old-phase', 'Integralrechnung und Differenzialgleichungen', [reference])])
        view = dict(viewId='phase-cleanup', scope=dict(jurisdiction='DE-DE'), rootNodes=[phase])
        before = n.atomic_roles(view['rootNodes'])
        n.clean_redundant_wrappers(view)
        self.assertTrue(phase['children'])
        self.assertTrue(all(child['kind'] == 'structure' for child in phase['children']))
        self.assertEqual(n.atomic_roles(view['rootNodes']), before)

    def test_duplicate_mv_coordinate_offers_keep_one_owner_and_scope_exclusion(self):
        n = copy.copy(self.normalizer)
        n.reviewed_topic_cuts = []
        prefix = 'math-layout-seki-j9'
        family = '78bcc25b-e48c-471b-9236-6c3b23d48a8b'
        refs = [dict(kind='goalEntry', goalId=g, projectionRole='prerequisiteOnly', acquisitionPlacement=True)
                for g in ['19f170e4-b88f-4c06-b72a-ce6923748bb4', '94b48b93-473f-4bc5-8c93-8c1a5e2cd1a6']]
        excluded = dict(kind='goalEntry', goalId='f242a3e8-55a3-492e-8354-b81b24cdbb78', projectionRole='prerequisiteOnly')
        year = structure(prefix, 'Jahrgangsstufe 9', [
            structure(prefix + '-physics-needed-content-' + family, 'Koordinaten', copy.deepcopy(refs)),
            structure(prefix + '-required-foundations-content-' + family, 'Koordinaten', copy.deepcopy(refs) + [excluded])])
        view = dict(viewId='de-mv-gym-seki-math', scope=dict(jurisdiction='DE-MV'), rootNodes=[year])
        before = n.atomic_roles(view['rootNodes'])
        n.repair_reviewed_stage_topic_refs(view)
        self.assertEqual(len(year['children']), 1)
        self.assertEqual(year['children'][0]['children'], refs + [excluded])
        self.assertEqual(n.atomic_roles(view['rootNodes']), before)

    def test_reflection_cut_moves_only_explicit_preparation_not_scope_exclusions(self):
        n = self.normalizer
        endpoints = ['25593605-5e13-55cc-9a05-8f3d737e15e9', 'd98849c7-bd0b-50d4-90aa-6293a3adb211']
        angle = '2331caf2-ccb2-5492-9fc6-48763b848bae'
        parallel = '2231c29b-eb4e-51ae-9cb1-eb033bf16099'
        marked = dict(kind='goalEntry', goalId=angle, projectionRole='prerequisiteOnly', acquisitionPlacement=True)
        excluded = dict(kind='goalEntry', goalId=parallel, projectionRole='prerequisiteOnly')
        basics = structure('geometry-basics', 'Geometrie', [dict(kind='goalEntry', goalId=g) for g in endpoints])
        application = structure('reflection', 'Achsenspiegelungen', [copy.deepcopy(marked), copy.deepcopy(excluded)])
        view = dict(viewId='reviewed-reflection', rootNodes=[structure('year', 'Jahrgangsstufe 6', [basics, application])])
        roles = n.atomic_roles(view['rootNodes'])
        n.repair_reviewed_intermediate_refs(view)
        self.assertIn(marked, basics['children'])
        self.assertEqual(application['children'], [excluded])
        self.assertEqual(n.atomic_roles(view['rootNodes']), roles)

    def test_reduced_order_preserves_own_atom_exception(self):
        n = object.__new__(Normalizer)
        n.goals = {g: dict(id=g, title=g, contains=[], requires=r) for g, r in
                   [('base', []), ('bridge', ['base']), ('application', ['bridge']),
                    ('extension', ['application']), ('independent', [])]}
        n.cache = {}; n.order_conflicts = []
        node = structure('topics', 'Topics', [
            structure('applications', 'Applications', [dict(kind='goalEntry', goalId='application')]),
            structure('independent-unit', 'Independent', [dict(kind='goalEntry', goalId='independent')]),
            dict(kind='goalEntry', goalId='bridge'),
            structure('foundations', 'Foundations', [dict(kind='goalEntry', goalId='base')]),
            structure('extensions', 'Extensions', [dict(kind='goalEntry', goalId='extension')]),
        ])
        n.explicit_orders(node)
        self.assertEqual({(edge['after'], edge['unit']) for edge in node['childOrder']['after']},
                         {('applications', 'extensions')})
        self.assertEqual(n.order_conflicts, [])

    def test_support_requires_explicit_acquisition_intent(self):
        n = object.__new__(Normalizer)
        n.goals = {'support': dict(id='support', title='Support', contains=[])}
        n.cache = {}
        node = dict(kind='goalEntry', goalId='support', projectionRole='prerequisiteOnly')
        self.assertEqual(n.explicit_orders(node), set())
        node['acquisitionPlacement'] = True
        self.assertEqual(n.explicit_orders(node), {'support'})

    def test_shared_preparation_uses_earliest_consumer_not_uuid_order(self):
        n = object.__new__(Normalizer)
        n.goals = {
            'a-late': dict(id='a-late', title='Late', contains=[], requires=['preparation'], phase='J8'),
            'z-early': dict(id='z-early', title='Early', contains=[], requires=['preparation'], phase='J5'),
            'preparation': dict(id='preparation', title='Preparation', contains=[], requires=[], phase='J9'),
        }
        n.cache = {}; n.parents = defaultdict(list); n.evidence = defaultdict(lambda: defaultdict(list))
        n.decisions = {}; n.acquisitions = []; n.math_atoms = set(n.goals)
        view = dict(viewId='shared-preparation', scope=dict(jurisdiction='DE-DE', stage='CrossStage'),
            rootNodes=[structure('math-layout-root', 'Mathematik', [structure('sek1', 'Sekundarstufe I', [
                structure('j5', 'Jahrgangsstufe 5', [dict(kind='goalEntry', goalId='z-early')]),
                structure('j8', 'Jahrgangsstufe 8', [dict(kind='goalEntry', goalId='a-late')]),
            ])])])
        n.add_acquisition_places(view)
        self.assertEqual(n.acquisitions[0]['path'], ['sek1', 'j5', 'j5-required-foundations'])
        self.assertEqual(n.acquisitions[0]['requiredByPath'], ['z-early', 'preparation'])
        self.assertEqual(n.atomic_roles(view['rootNodes'])['preparation'], 'prerequisiteOnly')

    def test_intermediate_preparation_stays_inside_its_topic(self):
        n = object.__new__(Normalizer)
        n.goals = {g: dict(id=g, title=g, contains=[], requires=r) for g, r in [
            ('foundation', []), ('application', ['preparation']),
            ('other-topic', []), ('preparation', ['foundation', 'other-topic'])]}
        n.cache = {}; n.order_conflicts = []
        topic = structure('topic', 'A coherent topic', [dict(kind='goalEntry', goalId=g)
                           for g in ['foundation', 'application']])
        support = dict(kind='goalEntry', goalId='preparation',
                       projectionRole='prerequisiteOnly', acquisitionPlacement=True)
        year = structure('year', 'Jahrgangsstufe 9', [topic,
            structure('other', 'Earlier topic', [dict(kind='goalEntry', goalId='other-topic')]),
            structure('year-required-foundations', 'Benötigte Grundlagen', [support])])
        view = dict(viewId='context', scope={}, rootNodes=[year])
        old_roles = n.atomic_roles(view['rootNodes'])
        n.integrate_acquisition_contexts(view)
        n.declare_orders(view)
        self.assertIn(support, topic['children'])
        self.assertEqual(n.atomic_roles(view['rootNodes']), old_roles)
        self.assertEqual(year['childOrder'], {'after': [dict(unit='topic', after='other')]})
        self.assertEqual(n.order_conflicts, [])
        stable = copy.deepcopy(view)
        n.integrate_acquisition_contexts(view)
        n.declare_orders(view)
        self.assertEqual(view, stable)

    def test_global_exam_uses_its_explicit_assessed_skill_phase(self):
        n = object.__new__(Normalizer)
        n.goals = {
            'skill': dict(id='skill', dimensionTags=dict(phase='J9')),
            'exam': dict(id='exam', nodeKind='exam', dimensionTags=dict(phase='GLOBAL'),
                         authoringMetadata=dict(primaryAssessedGoalId='skill')),
        }
        n.parents = defaultdict(list)
        self.assertEqual(n.phase('exam'), 'J9')

    def test_lower_orientation_is_an_entry_not_an_upper_fallback(self):
        n = self.normalizer
        atom = '65365dce-f33f-49d8-9516-42f75883aa86'
        self.assertEqual(n.phase(atom), 'J5')
        self.assertEqual(n.source_evidence('ST', 'SekI', atom, None), [])

    def test_foreign_consumer_authorizes_place_and_order_but_no_source_target(self):
        n = object.__new__(Normalizer)
        n.goals = {g: dict(id=g, title=g, contains=[], requires=r, phase=p) for g, r, p in [
            ('math-base', [], 'J5'), ('foreign-needed', ['math-base'], 'J9'),
            ('physics-consumer', ['foreign-needed'], 'J5')]}
        n.cache = {}; n.parents = defaultdict(list); n.evidence = defaultdict(lambda: defaultdict(list))
        n.decisions = {}; n.acquisitions = []; n.math_atoms = {'math-base', 'foreign-needed'}
        n.foreign_demands = {'joint': [dict(goalId='foreign-needed',
            requiresPath=['physics-consumer', 'foreign-needed'], demandPlace=['SekI', 'J5'])]}
        excluded = dict(kind='goalEntry', goalId='foreign-needed', projectionRole='prerequisiteOnly')
        year = structure('j5', 'Jahrgangsstufe 5', [structure('base', 'Base',
            [dict(kind='goalEntry', goalId='math-base'), excluded])])
        view = dict(viewId='joint', scope=dict(jurisdiction='DE-DE', stage='CrossStage'),
            rootNodes=[structure('root', 'Mathematik', [structure('sek1', 'Sekundarstufe I', [year])])])
        n.add_acquisition_places(view)
        n.integrate_acquisition_contexts(view)
        n.declare_orders(view)
        self.assertEqual(n.atomic_roles(view['rootNodes']),
                         {'math-base': 'target', 'foreign-needed': 'prerequisiteOnly'})
        self.assertIn('foreign-needed', n.order_learning)
        self.assertEqual(len(year['childOrder']['after']), 1)
        self.assertEqual(year['childOrder']['after'][0]['after'], 'base')
        self.assertNotIn('acquisitionPlacement', excluded,
            'A foreign-only place must not add completion requirements to a surviving source topic')

    def test_later_application_does_not_join_its_prerequisite_basics(self):
        n = object.__new__(Normalizer)
        n.goals = {g: dict(id=g, title=g, contains=[], requires=r) for g, r in [
            ('base', []), ('application', ['base']), ('consumer', ['application'])]}
        n.cache = {}; n.parents = defaultdict(list); n.order_conflicts = []
        n.foreign_demands = {'context': [dict(goalId='application')]}
        base = structure('base-topic', 'Base', [dict(kind='goalEntry', goalId='base')])
        support = dict(kind='goalEntry', goalId='application', projectionRole='prerequisiteOnly', acquisitionPlacement=True)
        year = structure('j9', 'Jahrgangsstufe 9', [base,
            structure('j9-required-foundations', 'Benötigte Grundlagen', [support])])
        view = dict(viewId='context', scope={}, rootNodes=[year])
        n.integrate_acquisition_contexts(view)
        self.assertNotIn(support, base['children'])
        self.assertEqual(n.atomic_roles(view['rootNodes'])['application'], 'prerequisiteOnly')

    def test_examination_task_pulls_no_prerequisite_into_an_earlier_phase(self):
        # The Hessian Abitur tasks require what they examine (7 December 2026). In the views that keep a closing
        # examination unit they sit in the Einfuehrungsphase until restore_selected_examination_unit moves them
        # behind every phase; that provisional place must neither pull their prerequisites forward nor make the
        # tasks a consumer topic or order the instructional topics.
        n = self.normalizer
        view = n.normalize(read(VIEW_DIR / 'de-be-sekii-gk.view.json'))
        examination = n.examination_atoms(view['scope'])
        self.assertTrue(examination)
        self.assertTrue(any(n.goals[task].get('requires') != ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2']
                            for task in examination))
        self.assertFalse([move for move in n.moves if move['viewId'] == view['viewId']
                          and move.get('requiredBy') in examination])
        self.assertFalse([conflict for conflict in n.learning_window_conflicts if conflict['viewId'] == view['viewId']])

        def find(nodes, identifier):
            for node in nodes:
                if node.get('id') == identifier:
                    return node
                if node['kind'] == 'structure' and (found := find(node['children'], identifier)) is not None:
                    return found
            return None
        stage = find(view['rootNodes'], 'sek-ii')
        self.assertEqual([child['id'] for child in stage['children']][-1], 'math-layout-sekii-abitur')
        self.assertIsNotNone(find(view['rootNodes'],
            'shared-vector-operations-q2-6b3e75b2-fbfd-51c1-9e02-e9b9f7080d44-sekii-q1'))

    def test_hamburg_function_mean_and_its_application_in_both_upper_courses(self):
        n = self.normalizer
        mean = 'c1c80b80-733f-599d-a2fc-f4dc50eabde2'
        basin = '0f18f4e2-efd9-58b8-9b7e-f26aa2fbf43b'
        cistern = '9cad015d-6dad-5658-bf0e-84529d49dab4'
        evidence = n.source_evidence('HH', 'SekII', mean, None)
        self.assertEqual({row['unit'] for row in evidence}, {'Q1_Q2'})
        self.assertIn(mean, n.goals[basin]['examData']['coveredGoalIds'])
        self.assertTrue({mean, basin}.isdisjoint(n.prerequisite_closure(cistern)))
        for suffix in ('gk', 'lk', 'sekii-gk', 'sekii-lk', 'seki'):
            with self.subTest(suffix=suffix):
                view = read(VIEW_DIR / f'de-hh-{suffix}.view.json')
                places = authored_places(view, n)
                if suffix == 'seki':
                    self.assertTrue({mean, basin}.isdisjoint(places))
                    continue
                for goal in (mean, basin):
                    self.assertIn('math-layout-sekii-q1-q2', places[goal]['path'])
                    for prior in n.goals[goal]['requires']:
                        self.assertLess(list(places).index(prior), list(places).index(goal))

    def test_cistern_is_a_single_upper_stage_target_after_the_local_stock_skills(self):
        task = '9cad015d-6dad-5658-bf0e-84529d49dab4'
        after = {
            # In Bavaria the MA2.18 closing task follows the last stock skill
            # immediately, before the existing cistern application.
            'DE-BY': ('ece68088-71a8-466b-874c-09e6baac19fc', '8c523d15-865e-5dcf-bf30-4bab96faab30'),
            'DE-NW': ('23c8b5f9-ab35-4071-a3d4-b76a669a0995',),
        }

        def entries(nodes, path=()):
            for index, node in enumerate(nodes):
                if node['kind'] == 'structure':
                    yield from entries(node['children'], (*path, node['label']))
                elif node.get('projectionRole', 'target') == 'target':
                    atoms = self.normalizer.atoms(node['goalId']) if node['kind'] == 'canonicalSubtree' else {node['goalId']}
                    yield nodes, index, path, atoms

        for file in VIEW_DIR.glob('*.view.json'):
            view = read(file)
            scope = view['scope']
            with self.subTest(view=view['viewId']):
                roles = self.normalizer.atomic_roles(view['rootNodes'])
                places, prior = [], set()
                for nodes, i, path, atoms in entries(view['rootNodes']):
                    if task in atoms:
                        places.append((nodes, i, path))
                    elif not places:
                        prior.update(atoms)
                if scope.get('jurisdiction') == 'DE-BY':
                    deck = 'ca708087-71f8-5fae-91c5-b80721a4208f'
                    deck_places = [(nodes, i, path) for nodes, i, path, atoms in entries(view['rootNodes'])
                                   if deck in atoms]
                    if scope['stage'] == 'SekI':
                        self.assertEqual(deck_places, [])
                        self.assertEqual(roles.get(deck), 'prerequisiteOnly')
                    else:
                        self.assertEqual(roles.get(deck), 'target')
                        self.assertEqual(len(deck_places), 1)
                        nodes, i, path = deck_places[0]
                        self.assertTrue(any('11' in part for part in path), path)
                        self.assertIn('858113c5-e53b-57bb-b01f-ba95c3ddcb6f',
                                      [node.get('goalId') for node in nodes[:i]])
                if scope['stage'] == 'SekI':
                    # Source excerpts retain dormant references from full views.
                    # They must never create a target or learning demand.
                    self.assertIn(roles.get(task), (None, 'prerequisiteOnly'))
                    self.assertEqual(places, [])
                    self.assertFalse(any(task in self.normalizer.prerequisite_closure(goal)
                                         for goal, role in roles.items() if role == 'target'))
                    continue
                self.assertEqual(roles.get(task), 'target')
                self.assertEqual(len(places), 1)
                for goal in self.normalizer.goals[task]['requires']:
                    self.assertEqual(roles.get(goal), 'target')
                    self.assertIn(goal, prior)
                nodes, i, path = places[0]
                state = scope.get('jurisdiction')
                if state in after:
                    expected = after[state]
                    self.assertGreaterEqual(i, len(expected))
                    preceding = nodes[i - len(expected):i]
                    self.assertEqual(tuple(node.get('goalId') for node in preceding), expected)
                    for node in preceding:
                        self.assertEqual(node.get('projectionRole', 'target'), 'target')
                    self.assertEqual(path[-1], 'Bestände und Mittelwerte' if state == 'DE-BY'
                                     else 'Anwendungen der Integralrechnung')
                    if state == 'DE-BY':
                        self.assertTrue(any('13' in part for part in path), path)

    def test_complex_applications_follow_their_own_goal_only_in_the_reviewed_courses(self):
        translation = 'f198e1c7-2c58-4c41-a444-7b3b4040b07e'
        roots = '8e18154d-41d6-592e-ba98-537edad338e8'
        tasks = {translation: '0908a10d-9b8c-4c09-8e8f-04e236bd2af8',
                 roots: 'd4c44697-d842-4346-be8f-38c3b9a305a4'}
        bavaria = {'de-by-gym-math-lk', 'de-by-gym-sekii-math-lk'}
        # Without a Land the building blocks of both goals have closing tasks of their own (27 December 2026).
        self.assertLessEqual(set(tasks.values()), self.withdrawn)
        expected = {translation: bavaria | set(self.normalizer.he_q4_groups['viewIds']), roots: bavaria}
        seen = {goal: set() for goal in tasks}

        def lists(nodes):
            yield nodes
            for node in nodes:
                if node['kind'] == 'structure':
                    yield from lists(node['children'])

        for path in VIEW_DIR.glob('*.view.json'):
            view = read(path)
            roles = self.normalizer.atomic_roles(view['rootNodes'])
            for goal, task in tasks.items():
                if roles.get(task) != 'target':
                    continue
                with self.subTest(view=view['viewId'], task=task):
                    seen[goal].add(view['viewId'])
                    places = [(nodes, i) for nodes in lists(view['rootNodes']) for i, node in enumerate(nodes)
                              if node.get('goalId') == task and node.get('projectionRole', 'target') == 'target']
                    self.assertEqual(len(places), 1)
                    nodes, i = places[0]
                    self.assertEqual(roles[goal], 'target')
                    self.assertGreater(i, 0)
                    self.assertEqual(nodes[i - 1].get('goalId'), goal)
        self.assertEqual(seen, expected)

    def test_bavarian_complex_product_and_quotient_keep_the_published_section_in_year_12(self):
        source = '36f16d92-7430-50c3-8696-cf486470f771'

        def placements(nodes, parent=None):
            for node in nodes:
                if node.get('canonicalSourceGoalId') == source:
                    yield parent, node
                yield from placements(node.get('children', []), node)

        for name, prefix in [('de-by-lk', 'lk-sek-ii'), ('de-by-sekii-lk', 'lk-sek-ii-only')]:
            with self.subTest(view=name):
                view = self.normalizer.normalize(read(VIEW_DIR / f'{name}.view.json'))
                (parent, section), = placements(view['rootNodes'])
                self.assertEqual(parent['id'], 'math-layout-sekii-j12-domain-complex')
                self.assertEqual(section['id'], f'{prefix}-q4-weitere-kompetenzen-sekii-j13-subject-topic-{source}')
                self.assertEqual([goal['goalId'] for goal in section['children']], [
                    '9a0987cd-1e6e-5c09-a602-9fda43b8f655', '5ba7b5aa-7ad5-5605-bcb5-f4aa4b4c6b2d'])
                self.assertIn(dict(unit=section['id'], after=f'{prefix}-q4-weitere-kompetenzen-sekii-j12-subject-content-'
                                   '248d7dc3-6d85-55b3-8859-584c79869d75'), parent['childOrder']['after'])

    def test_bw_function_values_keep_the_published_section_id_after_functions_in_year_7_8(self):
        view = self.normalizer.normalize(read(VIEW_DIR / 'de-bw-seki.view.json'))
        published = 'math-layout-sekii-q-required-foundations-content-c9d92f32-167a-4006-a940-b8063a6ed434'
        linear = 'math-layout-seki-j7-8-domain-linear'
        concept = 'jg7_8_funktionen-seki-j7-8'

        def paths(nodes, parents=()):
            for node in nodes:
                if node['kind'] == 'structure':
                    if node['id'] == linear:
                        self.assertIn(dict(unit=published, after=concept), node['childOrder']['after'])
                        children = [child.get('id') for child in node['children']]
                        self.assertEqual(children.index(published), children.index(concept) + 1)
                    if node['id'] == published:
                        yield parents, node['children']
                    yield from paths(node['children'], parents + (node['id'],))
        self.assertEqual(list(paths(view['rootNodes'])), [(
            ('math-layout-root', 'sek1', 'math-layout-seki-j7-8', linear),
            [dict(kind='goalEntry', goalId='c65ecabf-d00b-4e2d-99ae-b64692325ffb',
                  projectionRole='prerequisiteOnly', acquisitionPlacement=True)])])

    def test_function_support_preserves_section_ids_and_follows_current_demand(self):
        members = ['09f47964-2cd0-410e-93ee-9632b582fc91', 'c65ecabf-d00b-4e2d-99ae-b64692325ffb',
                   '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2']
        def walk(nodes, parent=None):
            for node in nodes:
                yield parent, node
                if node['kind'] == 'structure':
                    yield from walk(node['children'], node['id'])
        for state, original_year in [('sn', 6), ('sl', 9)]:
            view = self.normalizer.normalize(read(VIEW_DIR / f'de-{state}-seki.view.json'))
            published = f'math-layout-seki-j{original_year}-physics-needed-content-c9d92f32-167a-4006-a940-b8063a6ed434'
            nodes = list(walk(view['rootNodes']))
            (year, section), = [(parent, node) for parent, node in nodes if node.get('id') == published]
            self.assertEqual(year, 'math-layout-seki-j9')
            self.assertEqual([node['goalId'] for node in section['children']], members)
            acquisitions = []
            for parent, node in nodes:
                if node.get('goalId') in members:
                    self.assertEqual(node['projectionRole'], 'prerequisiteOnly')
                    if node.get('acquisitionPlacement'):
                        acquisitions.append((parent, node['goalId']))
            self.assertEqual(acquisitions, [])
            former = self.before_course.normalize_legacy(view)
            expected = 'math-layout-sekii-j11-12' if state == 'sn' else 'math-layout-sekii-e'
            self.assertEqual([(parent, node['goalId']) for parent, node in walk(former['rootNodes'])
                              if node.get('goalId') in members and node.get('acquisitionPlacement')],
                             [(expected, members[-1])])
            self.assertIn((expected, dict(kind='goalEntry', goalId=members[-1],
                                          projectionRole='prerequisiteOnly')), nodes)

    def test_shared_editorial_topic_identity_is_not_course_array_index(self):
        n = self.normalizer
        views = [dict(rootNodes=[structure('analysis-basics', 'Analysis',
            [structure('v3-preserved-' + index, 'Exponential- und periodische Modelle', [])])])
            for index in ['18', '21']]
        for view in views:
            n.stable_editorial_ids(view)
        self.assertEqual(views[0], views[1])

    def test_rc_keeps_the_plan_address_without_a_second_chain_rule_lesson(self):
        for suffix in ('sekii-gk', 'gk-g8', 'gk-g9'):
            view = read(VIEW_DIR / f'de-he-{suffix}.view.json')
            nodes = list(view['rootNodes'])
            for node in nodes:
                nodes.extend(node.get('children', []))
            old, = [node for node in nodes
                    if node.get('id') == 'q2-physics-needed-content-899ed286-0cc2-4d6d-ba46-7d4e40a11f41']
            self.assertEqual(old['children'], [dict(kind='goalEntry', projectionRole='prerequisiteOnly',
                              goalId='ae5010cc-ea8d-5b14-aa4a-b0f2b5846a75')])
            self.assertFalse(any(node.get('acquisitionPlacement') and
                                 node.get('goalId', '').startswith('ae5010cc-') for node in nodes))
            self.assertEqual(self.normalizer.atomic_roles(view['rootNodes'])['d0a9e407-e654-5940-958f-6f608bf3d654'],
                             'target')

    def test_foreign_acquisition_policy_has_current_atomic_witnesses(self):
        from generate_physics_circuit_places import (
            ESSENTIALS, physics_view_before_math_course, physics_view_before_physics_course, walk)
        from physics_course_predecessor import catalog_before_physics_course
        from generate_mathematics_foreign_acquisition_policy import bind_current_requests

        def prior_catalog(path):
            data = read(path)
            if path == ROOT / 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json':
                return catalog_before_physics_course(data, ROOT)
            return data

        with patch('normalize_mathematics_stage_views.read', prior_catalog):
            published = Normalizer(before_course=True)
        n = self.normalizer
        predecessor_path = ROOT / 'app/scripts/config/math-foreign-acquisition-demand.json'
        successor_path = ROOT / 'app/scripts/config/math-foreign-acquisition-demand-v2.json'
        placement_path = ROOT / 'app/scripts/config/math-planar-vector-placements.json'
        previous = read(predecessor_path)
        policy = read(successor_path)
        self.assertEqual(policy['schemaVersion'], 2)
        self.assertEqual(policy['predecessorSha256'], hashlib.sha256(predecessor_path.read_bytes()).hexdigest())
        self.assertEqual(policy['planarPlacementPolicySha256'], hashlib.sha256(placement_path.read_bytes()).hexdigest())
        # Earlier motion and spectrum models used function evaluation. The RC
        # model now uses the derivative of an exponential with linear argument.
        # Keep each prior request, including the six former chain-rule demands.
        report = read(ROOT / 'curricula/DE/Gymnasium/quality/learning-units/'
                      'math-physics-learning-flow-20261216-path-a-v1/math-foreign-demand-retirements.actual.json')
        self.assertEqual(report['policySha256'], hashlib.sha256(successor_path.read_bytes()).hexdigest())
        for key in ('predecessorSha256', 'planarPlacementPolicySha256'):
            self.assertEqual(report[key], policy[key])
        functions = {'09f47964-2cd0-410e-93ee-9632b582fc91', 'c65ecabf-d00b-4e2d-99ae-b64692325ffb'}
        chain = 'ae5010cc-ea8d-5b14-aa4a-b0f2b5846a75'
        rc_profiles = ('bb-gym-math-gk', 'bb-gym-sekii-math-gk', 'be-gym-math-gk',
                       'he-gym-math-gk-g8', 'he-gym-math-gk-g9', 'he-gym-sekii-math-gk')
        retired = report['retiredDemands']
        self.assertCountEqual([(r['mathViewId'], r['physicsViewId'], r['goalId']) for r in retired],
                              [(f'de-{state}-gym-seki-math', f'de-{state}-gym-seki-physics', goal)
                               for state in ('sl', 'sn') for goal in functions] +
                              [('de-' + key, 'de-' + key.replace('-math-', '-physics-'), chain)
                               for key in rc_profiles])

        def request(math, row):
            return math, row['physicsViewId'], row['goalId']
        expected = {request(math, row): row['actualContexts']
                    for math, old_rows in previous['views'].items() for row in old_rows}
        for math, plan in read(placement_path)['views'].items():
            for row in plan.get('foreignRequests', []):
                expected.setdefault(request(math, row), [])
        observed = [(request(math, row), row['actualContexts'])
                    for math, items in policy['views'].items() for row in items]
        observed.extend((request(row['mathViewId'], row), row['actualContexts']) for row in retired)
        self.assertEqual(len(observed), len(expected))
        for key, contexts in observed:
            self.assertEqual(expected[key], contexts, key)
        self.assertEqual(len(dict(observed)), len(expected))
        for row in retired:
            source = row['currentPhysicsSourcePath']
            view = read(ROOT / source)
            self.assertEqual(view['viewId'], row['physicsViewId'])
            # The essentials deck joined the Land courses after this receipt was written.
            targets = {atom for atom, role in n.atomic_roles(view['rootNodes']).items()
                       if role == 'target' and n.goal_applies(atom, view['scope'])} - {ESSENTIALS}
            learning = targets | {atom for goal in targets for atom in n.prerequisite_closure(goal)}
            if row['goalId'] == chain:
                self.assertNotIn(chain, learning)
                self.assertTrue(any(g.startswith('d0a9e407-') for g in learning))
            else:
                self.assertTrue(functions.isdisjoint(learning))
                self.assertEqual(source, 'curricula/DE/Gymnasium/composition-views/physik/'
                                 + row['physicsViewId'].replace('-gym-seki-physics', '-seki.view.json'))
            self.assertEqual(row['currentPhysicsSourceSha256'], policy['currentPhysicsSourcePins'][source])
            self.assertEqual(row['currentAtomicTargets'], sorted(targets))
            # Keep the original Weg A receipt intact. Check the exact
            # transitive change independently of its ten retired requests.
            previous_learning = targets | {atom for goal in targets
                                           for atom in published.prerequisite_closure(goal)}
            self.assertEqual(row['currentLearningClosure'], sorted(previous_learning))
            # Grades 5 to 10 name the skills their lessons use and drop the others (24 and 25 December 2026).
            # Goals by the first eight characters of their ID.
            grades = 'SekI' if view['scope']['stage'] == 'SekI' else 'SekII' if '-sekii-' in source else 'both'
            state = view['scope']['jurisdiction']
            removed = {'02013455', '1a25ef44', '2ae76eae', 'b5de0574'}  # comparing fractions, successor, counting, puzzles
            removed |= {'9023226b'} if grades != 'SekI' else set()  # quadratic equations
            removed |= {'2f3d24e7'} if grades == 'SekII' else set()  # constructing axial reflections
            removed |= {'d98849c7'} if (grades, state) == ('SekI', 'DE-SL') else set()  # classifying quadrilaterals
            needed = {'5ab17678', '8823e26e', 'b7cc2fc4', 'ce2eb0a8', 'f39c49c7'}  # chance before half-life, tables
            if grades != 'SekI' or state == 'DE-SN':
                needed.add('0bd7dc9b')  # area of a rectangle
            if grades != 'SekI' or state == 'DE-SL':
                needed |= {'74dc4b0d', '96c55cb6'}  # expanding and factorising
            needed |= {'4dbb8e8e'} if grades != 'SekI' else {'f8704a7b'}  # circumference; square roots
            needed |= {'67ffd0f0', 'af0e2efb', 'baa2bf3c', 'eeba6bf8', 'f778a659'} if grades == 'SekII' else {
                '2345ae25', 'c823b5a2'}  # Physics foundations of the upper stage; density and simple solids
            self.assertEqual({goal[:8] for goal in previous_learning - learning}, removed, source)
            self.assertEqual({goal[:8] for goal in learning - previous_learning}, needed, source)
        # The receipts predate both course changes. Replay the Physics view
        # and its catalog together, then verify every request again on the live course.
        # A section before a goal repeats its title, and corrected titles are newer than the pins.
        physics = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'
        former = {goal['id']: goal['title'] for goal in prior_catalog(ROOT / physics)['goals']}
        renamed = [(goal['id'], former[goal['id']], goal['title']) for goal in read(ROOT / physics)['goals']
                   if former.get(goal['id'], goal['title']) != goal['title']]
        places_by_view = {}
        for path, digest in policy['currentPhysicsSourcePins'].items():
            view = read(ROOT / path)
            self.assertEqual((ROOT / path).read_bytes(), encode(view).encode(), path)
            before_physics = physics_view_before_physics_course(view)
            original = physics_view_before_math_course(before_physics)
            for key, former, title in renamed:
                for row in walk(original['rootNodes']):
                    if 'children' in row and row['id'].endswith(key):
                        # One title can contain the other, for example without a former suffix. The longer match is the one it has.
                        if title == max((t for t in (former, title) if t in row['label']), key=len, default=None):
                            row['label'] = row['label'].replace(title, former)
            self.assertEqual(hashlib.sha256(encode(original).encode()).hexdigest(), digest, path)
            places_by_view[view['viewId']] = authored_places(before_physics, published)
        rows = [row for values in policy['views'].values() for row in values]
        # The reviewed MV source-scope correction retired the former demand
        # for scalar multiplication (571793bd...) from this conditional policy.
        # The canonical skill and its prerequisites remain in the curriculum.
        active = {row['goalId'] for row in rows}
        self.assertTrue(functions.isdisjoint(active))
        self.assertEqual(len(active | functions), 51)
        for row in rows:
            self.assertIn(row['goalId'], n.math_atoms)
            selected = earliest_consumer(places_by_view[row['physicsViewId']], row['goalId'], published)
            self.assertIsNotNone(selected, (row['physicsViewId'], row['goalId']))
            consumer, location = selected
            self.assertEqual(row['consumerGoalId'], consumer)
            self.assertEqual(row['consumerStructurePath'], location['path'])
            self.assertEqual(row['demandPlace'], list(location['place']) if location['place'] else None)
            self.assertEqual(row['requiresPath'][0], row['consumerGoalId'])
            self.assertEqual(row['requiresPath'][-1], row['goalId'])
            for dependent, prerequisite in zip(row['requiresPath'], row['requiresPath'][1:]):
                self.assertIn(prerequisite, [ref.split(':')[-1] for ref in published.goals[dependent].get('requires', [])])

        requests = {math: {(r['physicsViewId'], r['goalId']): r['actualContexts'] for r in items}
                    for math, items in policy['views'].items()}
        no_longer_needed = []
        current, pins = bind_current_requests(n, requests, VIEW_DIR.parent / 'physik', no_longer_needed)
        self.assertEqual(set(pins), set(policy['currentPhysicsSourcePins']))
        old = {request(math, r): r for math, items in policy['views'].items() for r in items}
        live = {request(math, r): r for math, items in current.items() for r in items}
        removed = {request(r['mathViewId'], r) for r in no_longer_needed}
        self.assertEqual(old.keys() - live.keys(), removed)
        self.assertFalse(live.keys() - old.keys())
        # The former Q2 paper, entropy balance and Gauss experiment are
        # extensions. Only the standalone national GK lost these demands.
        # bind_current_requests rejects retirement if any target still needs one.
        # Since 25 December 2026 no skill of the upper stage builds on constructing axial
        # reflections, so each of its 34 Physics views loses this one demand. Five of the
        # demands that the national GK had lost are needed again by the reworked lower stage.
        # In the national LK only an older task on field vectors asked for the change between
        # components and direction angle. It left when the blocks of Q1 closed with their own tasks.
        reflection = '2f3d24e7-2450-55d8-97c2-3e106d2854c6'
        self.assertEqual(len(live), 1276)
        reflections = {key for key in removed if key[2] == reflection}
        self.assertEqual(len(reflections), 34)
        self.assertEqual(len({physics for _, physics, _ in reflections if '-sekii-' in physics}), 34)
        directions = {key for key in removed if key[2] == 'b954088f-edef-5009-b82e-02a2f05d3bc8'}
        self.assertEqual({physics for _, physics, _ in directions}, {'de-de-gym-physics-lk', 'de-de-gym-sekii-physics-lk'})
        self.assertEqual({old[key]['consumerGoalId'] for key in directions}, {'5307fc57-f913-5e44-893d-b9130f656cf5'})
        self.assertEqual({physics for _, physics, _ in removed - reflections - directions}, {'de-de-gym-sekii-physics-gk'})
        self.assertCountEqual([old[key]['consumerGoalId'] for key in removed - reflections - directions],
                              ['50328a4f-91e8-5c8b-8d61-8f9c98a5cddf'] * 12 +
                              ['14099861-897c-53f4-8c6c-48d088ee9f01'] * 1 +
                              ['58db62d4-458f-5e2d-9ca0-968e09f4944b'] * 1)
        # Pin the current witnesses separately from the historical ones.
        # This includes both revised wave paths and the first-use semesters.
        # In the course without a Land the new closing task on circular motion
        # extends the path of ten witnesses by one step (23 December 2026).
        # There the closing tasks on standing waves and on the wave equation are
        # now the first use for two and eight witnesses (24 December 2026).
        # The reworked prerequisites of grades 5 to 10 change the paths once more (25 December 2026).
        # In three views without a Land the block on work and simple machines now comes first in grade 8
        # and uses the drawing of a displacement before the momentum of a ball does (27 December 2026).
        self.assertEqual(hashlib.sha256(json.dumps(sorted(live.items()), sort_keys=True).encode()).hexdigest(),
                         '89fd6ed86e2973164fd5379287c3e65a2d5d6a4cb663297854935ecb01d14c72')

    def test_planar_source_target_keeps_one_earlier_learning_place(self):
        policy = read(ROOT / 'app/scripts/config/math-planar-vector-placements.json')
        stage2 = policy['managedGoalIds'][1]
        for name in ('de-ni-gk', 'de-ni-lk', 'de-ni-sekii-gk', 'de-ni-sekii-lk'):
            view = read(VIEW_DIR / f'{name}.view.json')
            authored = next(row for row in policy['views'][view['viewId']]['placements'] if row['goalId'] == stage2)
            self.assertEqual(authored['source']['officialPlace'], 'SekII:Q')
            places = []
            def collect(nodes, trail=()):
                for node in nodes:
                    if node['kind'] == 'structure':
                        collect(node['children'], (*trail, node['id']))
                    elif node.get('goalId') == stage2:
                        places.append((node.get('projectionRole', 'target'), trail))
            collect(view['rootNodes'])
            self.assertEqual(len(places), 1)
            self.assertEqual(places[0][0], 'target')
            self.assertIn('math-layout-sekii-e', places[0][1])

    def test_elementary_topic_repair_is_limited_to_reviewed_atomic_subset(self):
        n = self.normalizer
        rule = n.preparation_topic_repairs[1]
        left = structure('j7-required-foundations-content-' + rule['leftFamily'], 'First taxonomy',
            [dict(kind='goalEntry', goalId=g, projectionRole='prerequisiteOnly', acquisitionPlacement=True)
             for g in rule['leftAllowedGoalIds']])
        right = structure('j7-required-foundations-content-' + rule['rightFamily'], 'Second taxonomy',
            [dict(kind='goalEntry', goalId=g, projectionRole='prerequisiteOnly', acquisitionPlacement=True)
             for g in rule['rightAllowedGoalIds']])
        view = dict(rootNodes=[structure('j7', 'Jahrgangsstufe 7', [left, right])])
        rejected = copy.deepcopy(view)
        rejected['rootNodes'][0]['children'][1]['children'].append(
            dict(kind='goalEntry', goalId='unreviewed-content', projectionRole='prerequisiteOnly'))
        n.repair_preparation_topics(rejected)
        self.assertEqual(len(rejected['rootNodes'][0]['children']), 2)
        roles = n.atomic_roles(view['rootNodes'])
        n.repair_preparation_topics(view)
        self.assertEqual(len(view['rootNodes'][0]['children']), 1)
        self.assertEqual(view['rootNodes'][0]['children'][0]['label'], 'Variablen und Terme')
        self.assertEqual(n.atomic_roles(view['rootNodes']), roles)

    def test_interleaved_geometry_preparations_share_one_unit_in_both_rp_courses(self):
        required = {
            'de393ab3-d2af-5476-8b46-315185abb805',  # isosceles and equilateral triangles
            '8da730f1-8947-498d-9e78-7fb20b00a994',  # symmetry
            'ffd1ae26-c461-4439-9b18-d835c8f38e1a',  # similarity
            'f0a49da2-018b-4cda-adbd-27047b610a0f',  # congruence
        }
        def preparation_units(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield {child.get('goalId') for child in node['children']
                           if child.get('acquisitionPlacement') and child.get('projectionRole') == 'prerequisiteOnly'}
                    yield from preparation_units(node['children'])
        for course in ('gk', 'lk'):
            with self.subTest(course=course):
                view = read(VIEW_DIR / f'de-rp-sekii-{course}.view.json')
                self.assertEqual(sum(required <= unit for unit in preparation_units(view['rootNodes'])), 1)

    def test_standalone_stage_templates_have_explicit_stage_order(self):
        n = object.__new__(Normalizer)
        n.goals = {}; n.order_conflicts = []
        view = dict(viewId='excerpt', scope={}, rootNodes=[
            structure('sek2-gk', 'Sekundarstufe II', []), structure('sek1', 'Sekundarstufe I', [])])
        n.ensure_stage_root(view)
        n.declare_orders(view)
        self.assertEqual(view['rootNodes'][0]['childOrder'], {'after': [dict(unit='sek2-gk', after='sek1')]})

    def test_preparation_cannot_precede_its_existing_target_prerequisite(self):
        n = object.__new__(Normalizer)
        n.goals = {
            'earlier-target': dict(id='earlier-target', title='Earlier', contains=[], requires=[], phase='J7'),
            'later-target': dict(id='later-target', title='Later', contains=[], requires=['preparation'], phase='J9'),
            'preparation': dict(id='preparation', title='Preparation', contains=[], requires=['earlier-target'], phase='J5'),
        }
        n.cache = {}; n.parents = defaultdict(list); n.evidence = defaultdict(lambda: defaultdict(list))
        n.decisions = {}; n.acquisitions = []; n.math_atoms = set(n.goals)
        view = dict(viewId='bounded-preparation', scope=dict(jurisdiction='DE-DE', stage='CrossStage'),
            rootNodes=[structure('math-layout-root', 'Mathematik', [structure('sek1', 'Sekundarstufe I', [
                structure('j7', 'Jahrgangsstufe 7', [dict(kind='goalEntry', goalId='earlier-target')]),
                structure('j9', 'Jahrgangsstufe 9', [dict(kind='goalEntry', goalId='later-target')]),
            ])])])
        n.add_acquisition_places(view)
        self.assertEqual(n.acquisitions[0]['path'], ['sek1', 'j7', 'j7-required-foundations'])

    def test_repair_pass_reports_windows_only_for_the_goals_it_places(self):
        # A repair pass (`only`) runs on a replayed, not yet regrouped order. A published preparation may stand there
        # behind its use, so only the goals the pass places itself may report an unresolved learning window.
        def conflicts(only):
            n = object.__new__(Normalizer)
            n.goals = {g: dict(id=g, title=g, contains=[], requires=r, phase=p) for g, r, p in [
                ('early-target', ['preparation'], 'J5'), ('preparation', ['late-target'], 'J5'), ('late-target', [], 'J9')]}
            n.cache = {}; n.parents = defaultdict(list); n.evidence = defaultdict(lambda: defaultdict(list))
            n.decisions = {}; n.acquisitions = []; n.math_atoms = set(n.goals); n.learning_window_conflicts = []
            n.add_acquisition_places(dict(viewId='repair-pass', scope=dict(jurisdiction='DE-DE', stage='CrossStage'),
                rootNodes=[structure('root', 'Mathematik', [structure('sek1', 'Sekundarstufe I', [
                    structure('j5', 'Jahrgangsstufe 5', [dict(kind='goalEntry', goalId='early-target')]),
                    structure('j9', 'Jahrgangsstufe 9', [dict(kind='goalEntry', goalId='late-target')])])])]), only=only)
            return [(row['goalId'], row['prerequisiteGoalId']) for row in n.learning_window_conflicts]
        self.assertEqual(conflicts(None), [('preparation', 'late-target')])
        self.assertEqual(conflicts({'preparation'}), [('preparation', 'late-target')])
        self.assertEqual(conflicts({'another-goal'}), [])

    def test_preparation_cannot_precede_another_preparation(self):
        n = object.__new__(Normalizer)
        n.goals = {g: dict(id=g, title=g, contains=[], requires=r, phase=p) for g, r, p in [
            ('a-dependent', ['z-preparation'], 'J5'), ('z-preparation', [], 'J8'),
            ('target', ['a-dependent'], 'J10')]}
        n.cache = {}; n.parents = defaultdict(list); n.evidence = defaultdict(lambda: defaultdict(list))
        n.decisions = {}; n.acquisitions = []; n.math_atoms = set(n.goals)
        view = dict(viewId='preparation-order', scope=dict(jurisdiction='DE-DE', stage='CrossStage'),
            rootNodes=[structure('root', 'Mathematik', [structure('sek1', 'Sekundarstufe I',
                [structure('j10', 'Jahrgangsstufe 10', [dict(kind='goalEntry', goalId='target')])])])])
        n.add_acquisition_places(view)
        paths = {row['goalId']: row['path'] for row in n.acquisitions}
        self.assertEqual(paths['a-dependent'][1], 'math-acquisition-seki-j8')
        self.assertEqual(paths['z-preparation'][1], 'math-acquisition-seki-j8')
        self.assertEqual({g for g, role in n.atomic_roles(view['rootNodes']).items() if role == 'target'}, {'target'})

    def test_hessian_upper_stage_mathematics_has_only_upper_regular_places(self):
        n = self.normalizer
        for path in sorted(VIEW_DIR.glob('de-he-*.view.json')):
            with self.subTest(view=path.name):
                view = read(path)
                stages = {n.stage(branch): branch for root in view['rootNodes']
                          for branch in root.get('children', []) if n.stage(branch)}
                lower = n.atomic_roles([stages['SekI']])
                self.assertFalse(any(lower.get(goal) == 'target' for goal in n.he_upper_stage_goals))
                if view['scope']['stage'] != 'SekI':
                    upper = n.atomic_roles([stages['SekII']])
                    self.assertTrue(all(upper.get(goal) == 'target' for goal in n.he_upper_stage_goals))

    def test_hessian_introductory_analysis_recovers_derived_view_after_replay(self):
        view = read(VIEW_DIR / 'de-he-gk-g8.view.json')
        candidate = copy.deepcopy(view)

        def structures(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from structures(node['children'])

        indexed = {node['id']: node for node in structures(candidate['rootNodes'])}
        phase = [child.get('id') for child in indexed['e-phase']['children']]
        start = phase.index('he-upper-0-e-6')
        self.assertEqual(phase[start:start + 3], ['he-upper-0-e-6', 'he-upper-0-e-digital-tools', 'he-upper-0-e-7'])
        self.assertEqual(indexed['he-upper-0-e-digital-tools']['label'], 'Digitale Werkzeuge in der Analysis')
        field = indexed['he-upper-0-e-1']
        self.assertEqual(sum(child.get('id') == 'he-upper-0-e-1-polynomial-properties'
                             for child in field['children']), 1)
        # This goal is a regular GK and LK target. Replaying a derived G8 input must also repair
        # its old direct E.1 location without duplicating children H1 has already populated.
        continuous = 'f05acdc5-4949-54c7-b8cd-56ddd1fbdbad'
        natural = indexed['he-upper-0-e-4-natural-exponential']
        entry = next(child for child in natural['children'] if child.get('goalId') == continuous)
        self.assertEqual(entry.get('projectionRole', 'target'), 'target')
        natural['children'].remove(entry)
        field['children'].append(entry)
        self.assertEqual(self.normalizer.normalize(candidate), view)
        self.assertEqual(self.normalizer.normalize(view), view)

    def test_hessian_q1_analysis_retains_references_and_real_sibling_order(self):
        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        integral = 'he-upper-1-q1-3'
        applications = 'he-upper-1-q1-4'
        expected = [integral + '-' + suffix for suffix in ('integral-function', 'exponential-products', 'growth-decay')]
        transfers = ['dc3c6e19-8ac2-532c-8d64-ca6e3d3f5cd9', 'd108ec1f-2c8f-5267-be75-10e1b77edd7a',
                     '5ccf0d90-2967-576e-8f72-f002792d8515']
        for course in ('gk', 'lk'):
            for name in (course, course + '-g8', course + '-g9', 'sekii-' + course):
                with self.subTest(view=name):
                    view = read(VIEW_DIR / f'de-he-{name}.view.json')
                    by_id = {node['id']: node for node in sections(view['rootNodes'])}
                    fields = by_id[integral]['children']
                    prep, = (entry for entry in fields if entry.get('projectionRole') == 'prerequisiteOnly')
                    self.assertEqual(prep['goalId'], 'ead1f5ce-fdf4-5591-8982-395001017848')
                    self.assertEqual([entry['id'] for entry in fields if entry['kind'] == 'structure'], expected)
                    self.assertEqual(by_id[integral]['childOrder']['after'], [])
                    self.assertEqual([by_id[key]['childOrder']['after'] for key in expected], [[], [], []])
                    retained = by_id[expected[1]]['children']
                    subtree, = (ref for ref in retained if ref.get('goalId') == '05946a6a-b41e-5cec-8a39-237f889f4d93')
                    self.assertEqual(subtree['kind'], 'canonicalSubtree')
                    self.assertEqual(self.normalizer.atoms(subtree['goalId']), {
                        '164921f6-3bf7-5efc-a438-ea4759dca9ef', 'b71c332f-ef9d-5c27-983b-7103269ff419'})
                    self.assertEqual([ref['goalId'] for ref in by_id[applications]['children']], transfers + [
                        '6d89d813-29dc-5e76-b004-98ed6b6fe8ce', '12f4b957-da3d-53d5-a924-45a634ab8d44'])
                    edges = {(edge['after'], edge['unit']) for edge in by_id['q1']['childOrder']['after']}
                    self.assertIn(('he-upper-1-q1-1', applications), edges)
                    self.assertIn((integral, 'he-upper-1-q1-5'), edges)
                    self.assertNotIn((integral, applications), edges)
                    if name.endswith(('-g8', '-g9')):
                        # Replay both old field locations through each derived duration, preserving whole references.
                        original = copy.deepcopy(view)
                        joint = by_id[applications]['children'].pop(0)
                        by_id[integral]['children'].append(joint)
                        retained.remove(subtree)
                        by_id[integral]['children'].append(subtree)
                        self.assertEqual(self.normalizer.normalize(view), original)

    def test_hessian_q2_groups_keep_entries_and_recover_derived_views(self):
        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        def entries(node):
            for child in node['children']:
                if child['kind'] == 'structure':
                    yield from entries(child)
                else:
                    yield child['goalId'], child.get('projectionRole', 'target'), child.get('acquisitionPlacement', False)

        config = read(ROOT / 'app/scripts/config/math-he-q2-groups.json')
        children = {child['id']: child for child in config['children']}
        supplements = 'he-source-extraction-supplements-sekii'
        self.assertEqual(config['nestedSections'], {supplements: 'he-upper-2-q2-3'})
        lk_only = {'he-upper-2-q2-1-logarithm-compositions', 'he-upper-2-q2-1-parameters-compositions',
                   'he-upper-2-q2-4-long-term', 'he-upper-2-q2-5-rotations-fixed-points',
                   'he-upper-2-q2-3-two-planes-families', 'he-upper-2-q2-3-reflections-cross-product-parabolas'}
        for course in ('gk', 'lk'):
            for name in (course, course + '-g8', course + '-g9', 'sekii-' + course):
                with self.subTest(view=name):
                    view = read(VIEW_DIR / f'de-he-{name}.view.json')
                    self.assertIn(view['viewId'], config['viewIds'])
                    by_id = {node['id']: node for node in sections(view['rootNodes'])}
                    # A child exists exactly where it holds a regular target: the volumes (7b) are preparations in
                    # de-he-sekii-lk only, and the six Leistungskurs children are absent from the Grundkurs.
                    expected = [key for key in children if not (course == 'gk' and key in lk_only)
                                and not (name == 'sekii-lk' and key == 'he-upper-2-q2-3-volumes')]
                    self.assertEqual({key for key in by_id if key in children}, set(expected))
                    for parent in {children[key]['parentId'] for key in expected}:
                        # Learning order within each Themenfeld is the reviewed order of the configuration.
                        self.assertEqual([node['id'] for node in by_id[parent]['children'] if node.get('id') in children],
                                         [key for key in expected if children[key]['parentId'] == parent])
                    for key in expected:
                        self.assertEqual(by_id[key]['label'], children[key]['label'])
                        self.assertEqual(sum(node.get('id') == key for node in by_id[children[key]['parentId']]['children']), 1)
                        if key in config['nestedSections']:
                            continue  # The authored supplements section also keeps its own Leistungskurs entries.
                        # New children hold only their reviewed goals (purity of D, 7 and 7b without own Hessian rows).
                        held = set()
                        for goal, _, _ in entries(by_id[key]):
                            held |= self.normalizer.atoms(goal)
                        self.assertLessEqual(held, set(children[key]['goalIds']))
                    self.assertNotIn(supplements, [node.get('id') for node in by_id['q2']['children']])
                    if name.endswith(('-g8', '-g9')):
                        # Replay the pre-cut places through each derived duration: the supplements as a direct Q2
                        # section with its two line goals, and the dot-product angle goal loose in Q2.3.
                        original = copy.deepcopy(view)
                        before = sorted(entries(by_id['q2']))
                        field = by_id['he-upper-2-q2-3']
                        nested = by_id[supplements]
                        field['children'].remove(nested)
                        by_id['q2']['children'].insert(by_id['q2']['children'].index(field) + 1, nested)
                        lines = by_id['he-upper-2-q2-3-lines']
                        for goal in ('18be713b-7d90-4f01-b60a-5582ac4df0e8', '58f613da-03be-5c6a-90a9-ff0958aa7849'):
                            entry, = (child for child in lines['children'] if child.get('goalId', '').startswith(goal[:8]))
                            lines['children'].remove(entry)
                            nested['children'].append(entry)
                        angle, = (child for child in by_id['he-upper-2-q2-2-vectors-dot-product']['children']
                                  if child.get('goalId') == '265af6af-8eac-5632-b730-800aafcde26a')
                        by_id['he-upper-2-q2-2-vectors-dot-product']['children'].remove(angle)
                        field['children'].append(angle)
                        self.assertEqual(sorted(entries(by_id['q2'])), before)
                        self.assertEqual(self.normalizer.normalize(view), original)

    def test_hessian_q3_groups_move_goals_and_recover_replays(self):
        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        def entries(node):
            for child in node['children']:
                if child['kind'] == 'structure':
                    yield from entries(child)
                else:
                    yield child

        n = self.normalizer
        config = read(ROOT / 'app/scripts/config/math-he-q3-groups.json')
        children = {child['id']: child for child in config['children']}
        fields = config['fields']
        q31, q32, q34 = fields[0], fields[1], fields[3]
        normal = 'he-upper-3-q3-2-normal-distribution'
        diagrams = 'he-upper-3-q3-1-event-diagrams'
        moves = {move['goalId']: move['destination'] for move in config['moves']}
        self.assertEqual(len(moves), 35)
        # W1: in the six cross-stage views these keep their lower-stage places; H1 puts the last two into Q3.1 in Sek II.
        laplace, trees, tree_task = ('5ab17678-bba7-4e6b-9aff-5a909e24d40e', 'efc3506a-5f35-4d77-9498-d70a091a470b',
                                     '82c1deff-b359-5813-9aae-8843df3bc2a1')
        lower_places = {
            # MS (5 December 2026) groups 5.1 of the views for G9 and without a duration: the Laplace goal lies in its
            # data child there.
            '': {laplace: ['sek1', 'j5', 'he-lower-5-g9-5-1', 'he-lower-5-g9-5-1-data-statistics'],
                 trees: ['sek1', 'j7', 'he-lower-7-g9-7-4'],
                 tree_task: ['sek1', 'j10', 'he-lower-10-exercises']},
            '-g8': {laplace: ['sek1-g8', 'j5-g8', 'he-lower-5-g8-5g-1'], trees: ['sek1-g8', 'j6-g8', 'he-lower-6-g8-6g-3'],
                    tree_task: ['sek1-g8', 'j6-g8', 'he-lower-6-exercises']},
            '-g9': {laplace: ['sek1-g9', 'j5-g9', 'he-lower-5-g9-5-1', 'he-lower-5-g9-5-1-data-statistics'],
                    trees: ['sek1-g9', 'j7-g9', 'he-lower-7-g9-7-4'],
                    tree_task: ['sek1-g9', 'j7-g9', 'he-lower-7-exercises']},
        }

        def places(view, goal):
            found = []

            def visit(nodes, path):
                for node in nodes:
                    if node['kind'] == 'structure':
                        visit(node['children'], path + [node['id']])
                    elif goal in (n.atoms(node['goalId']) if node['kind'] == 'canonicalSubtree' else {node['goalId']}):
                        found.append((path, node.get('projectionRole', 'target')))
            visit(view['rootNodes'], [])
            return found

        preparations = ['759485a9-51c0-4261-af7d-caa3c0e5d68b', '4ac925cf-3862-4810-be2a-d92efff7d735']
        split = set(config['splitClusters'])
        whole = ['e9fa1a26-6c5a-548b-95ff-bfadfb6bc733', '1769fcdc-33a6-586f-9b15-17f6f32579cf']
        for course in ('gk', 'lk'):
            for name in (course, course + '-g8', course + '-g9', 'sekii-' + course):
                with self.subTest(view=name):
                    view = read(VIEW_DIR / f'de-he-{name}.view.json')
                    self.assertIn(view['viewId'], config['viewIds'])
                    scope = view['scope']
                    upper_only = name.startswith('sekii-')
                    by_id = {node['id']: node for node in sections(view['rootNodes'])}

                    def atoms_under(key):
                        return set().union(*(n.atoms(entry['goalId']) for entry in entries(by_id[key])))

                    # A child exists exactly where it holds a regular target of the course (W2: no normal-distribution
                    # leaf in the Grundkurs); Q3.4 keeps its ID and gets no children.
                    expected = [key for key in children if not (course == 'gk' and key == normal)]
                    self.assertEqual({key for key in by_id if key in children}, set(expected))
                    self.assertFalse(any(node['kind'] == 'structure' for node in by_id[q34]['children']))
                    for parent in fields:
                        self.assertEqual([node['id'] for node in by_id[parent]['children'] if node['kind'] == 'structure'],
                                         [key for key in expected if children[key]['parentId'] == parent])
                    for key in expected:
                        node = by_id[key]
                        self.assertEqual(node['label'], children[key]['label'])
                        held = atoms_under(key)
                        self.assertLessEqual(held, set(children[key]['goalIds']))
                        understanding = {goal for goal in held if n.goal_applies(goal, scope)
                                         and not n.goals[goal].get('examData') and not n.goals[goal].get('nodeKind')}
                        self.assertTrue(understanding, key)
                        self.assertLessEqual(len(understanding), 8, key)
                    # Part A: every moved goal of the view lies in its destination Themenfeld, none stays in Q3.1.
                    q3_atoms = atoms_under('q3')
                    for goal, destination in moves.items():
                        if goal in q3_atoms:
                            self.assertIn(goal, atoms_under(destination))
                            self.assertNotIn(goal, atoms_under(q31))
                    self.assertEqual(set(config['fieldGoals'][q34]) & q3_atoms, atoms_under(q34))
                    # W2: course-filtered raw references stay; in the Grundkurs the seven lie directly under Q3.2.
                    if course == 'gk':
                        self.assertEqual([entry['goalId'] for entry in by_id[q32]['children'] if entry['kind'] != 'structure'],
                                         children[normal]['goalIds'])
                    # A course-filtered goal of a child that exists in the course goes with it (relative spread, LK).
                    self.assertIn('5b54f272-f588-5009-8b42-eb15f846d3e2', atoms_under('he-upper-3-q3-2-binomial-distribution'))
                    # W1 and H1: lower-stage places in the cross-stage views, Q3.1 in the pure upper-stage views.
                    if upper_only:
                        self.assertIn(laplace, atoms_under('he-upper-3-q3-1-frequencies'))
                        self.assertEqual([entry['goalId'] for entry in by_id[diagrams]['children']
                                          if entry['goalId'] in (trees, tree_task)], [trees, tree_task])
                        direct = [(entry['goalId'], entry.get('projectionRole'), entry.get('acquisitionPlacement'))
                                  for entry in by_id[q31]['children'] if entry['kind'] != 'structure']
                        self.assertEqual(direct, [(goal, 'prerequisiteOnly', True) for goal in preparations])
                    else:
                        # W1: each keeps its one pre-cut place as a target. The view without duration authors the task
                        # in the exercises of Klasse 10; task placement shows it to learners in Klasse 7.
                        self.assertFalse({laplace, trees, tree_task} & q3_atoms)
                        for goal, path in lower_places[name[len(course):]].items():
                            self.assertEqual(places(view, goal), [(['math-root', *path], 'target')], goal)
                        self.assertFalse([entry for entry in by_id[q31]['children'] if entry['kind'] != 'structure'])
                    # W9: only the two mixed clusters are opened; the homogeneous subtrees stay whole references.
                    references = [entry['goalId'] for entry in entries(by_id['q3']) if entry['kind'] == 'canonicalSubtree']
                    self.assertFalse(split & set(references))
                    if upper_only:
                        frequencies = [entry['goalId'] for entry in by_id['he-upper-3-q3-1-frequencies']['children']]
                        self.assertEqual(frequencies, whole)
                        opened = n.atoms('dd550132-2a3f-5b4e-a3c6-f940621186ac')
                        self.assertEqual(len([goal for goal in references if n.atoms(goal) <= opened]), 19)
                    # W6: the exercise section and the card deck stay as they are.
                    self.assertEqual([(entry['kind'], entry['goalId']) for entry in by_id['he-upper-3-exercises']['children']],
                                     [('canonicalSubtree', 'f24096c6-6ca0-5c15-a2f5-7bdaec789a8d')])
                    self.assertIn('ffbdd7a9-45c6-54f1-988c-58256ca05eeb',
                                  [entry.get('goalId') for entry in by_id['q3']['children']])
                    # W7: order from the actual demand only.
                    edges = {(edge['after'], edge['unit']) for edge in by_id['q3']['childOrder']['after']}
                    self.assertEqual(edges, {(fields[0], fields[1]), (fields[1], fields[2]), (fields[1], fields[3]),
                                             (fields[1], fields[4])} | {(field, 'he-upper-3-exercises') for field in fields[2:]})
                    chain = [key for key in expected if children[key]['parentId'] == q31]
                    self.assertEqual({(edge['after'], edge['unit']) for edge in by_id[q31]['childOrder']['after']},
                                     set(zip(chain, chain[1:])))
                    a, b, c, d = (key for key in children if children[key]['parentId'] == q32)
                    self.assertEqual({(edge['after'], edge['unit']) for edge in by_id[q32]['childOrder']['after']},
                                     {(a, c), (b, c)} | ({(c, d)} if course == 'lk' else set()))
                    # Replays: without its authoring input the cut view normalizes to itself (H1 also finds its two goals
                    # inside Q3.1), and so does a pre-cut tree with every moved goal back in Q3.1 and the children dissolved.
                    original = copy.deepcopy(view)
                    flat = copy.deepcopy(view)
                    flat_ids = {node['id']: node for node in sections(flat['rootNodes'])}
                    for field in fields:
                        loose = []
                        for entry in flat_ids[field]['children']:
                            loose.extend(entry['children'] if entry['kind'] == 'structure' else [entry])
                        flat_ids[field]['children'] = loose
                    for field in fields[1:]:
                        back = [entry for entry in flat_ids[field]['children'] if entry.get('goalId') in moves]
                        for entry in back:
                            flat_ids[field]['children'].remove(entry)
                            flat_ids[q31]['children'].append(entry)
                    authority = n.authority_views.pop(view['viewId'], None) if hasattr(n, 'authority_views') else None
                    try:
                        self.assertEqual(n.normalize(copy.deepcopy(view)), original)
                        self.assertEqual(n.normalize(flat), original)
                    finally:
                        if authority is not None:
                            n.authority_views[view['viewId']] = authority

    def test_hessian_q3_cut_refuses_missing_sections_and_builds_no_task_only_child(self):
        n = self.normalizer

        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        def normalize(view):
            # Without its authoring input the normalizer reads the given tree, as in the replays above.
            authority = n.authority_views.pop(view['viewId'], None)
            try:
                return n.normalize(view)
            finally:
                if authority is not None:
                    n.authority_views[view['viewId']] = authority

        def cut(name, change):
            view = read(VIEW_DIR / f'de-he-{name}.view.json')
            change({node['id']: node for node in sections(view['rootNodes'])}, view)
            return view

        def without(node_id):
            def change(by_id, view):
                for node in sections(view['rootNodes']):
                    node['children'] = [child for child in node['children'] if child.get('id') != node_id]
            return change

        def renamed(by_id, view):
            by_id['q3']['id'] = 'q3-renamed'

        def field_outside(by_id, view):
            field = by_id['he-upper-3-q3-2']
            by_id['q3']['children'].remove(field)
            by_id['q4']['children'].append(field)

        def emptied(by_id, view):
            by_id['he-upper-3-exercises']['children'] = []

        refusals = [('renamed semester', renamed, 'Q3 semester missing'),
                    ('missing Themenfeld', without('he-upper-3-q3-4'), 'Q3 Themenfeld missing'),
                    ('Themenfeld outside Q3', field_outside, 'Q3 Themenfeld missing'),
                    ('missing exercises', without('he-upper-3-exercises'), 'Q3 exercises missing'),
                    ('empty exercises', emptied, 'Q3 exercises missing')]
        for name in ('gk-g9', 'sekii-lk'):
            for case, change, message in refusals:
                with self.subTest(view=name, case=case):
                    with self.assertRaisesRegex(ValueError, message):
                        normalize(cut(name, change))
        configured = n.he_q3_groups
        n.he_q3_groups = copy.deepcopy(configured)
        n.he_q3_groups['children'][0]['parentId'] = 'q3'
        try:
            with self.assertRaisesRegex(ValueError, 'names no Themenfeld as parent'):
                normalize(cut('gk-g9', lambda by_id, view: None))
        finally:
            n.he_q3_groups = configured

        # A task alone creates no leaf. A configuration that gives the task 82c1deff a child of its own, next to
        # "Baumdiagramme ...", leaves it loose in Q3.1, although the task is a regular target of both courses.
        task, diagrams, alone = '82c1deff-b359-5813-9aae-8843df3bc2a1', 'he-upper-3-q3-1-event-diagrams', 'task-only'
        n.he_q3_groups = copy.deepcopy(configured)
        groups = n.he_q3_groups['children']
        index = next(i for i, child in enumerate(groups) if child['id'] == diagrams)
        groups[index]['goalIds'].remove(task)
        groups.insert(index + 1, dict(id=alone, parentId='he-upper-3-q3-1', label='Aufgabe', goalIds=[task]))
        try:
            for name in ('sekii-gk', 'sekii-lk'):
                with self.subTest(view=name, case='task-only child'):
                    view = read(VIEW_DIR / f'de-he-{name}.view.json')
                    self.assertTrue(n.goal_applies(task, view['scope']))
                    result = normalize(view)
                    by_id = {node['id']: node for node in sections(result['rootNodes'])}
                    self.assertNotIn(alone, by_id)
                    self.assertIn(diagrams, by_id)
                    self.assertIn((task, 'target'), [(entry.get('goalId'), entry.get('projectionRole', 'target'))
                                                     for entry in by_id['he-upper-3-q3-1']['children']])
        finally:
            n.he_q3_groups = configured

    def test_q4_opening_is_only_a_hessian_target(self):
        n = self.normalizer
        opening = 'd21d3651-bec2-5511-a63b-379438f8d648'
        targets = set()
        for path in VIEW_DIR.glob('*.view.json'):
            view = read(path)
            role = n.atomic_roles(view['rootNodes']).get(opening)
            if role == 'target' and (not view['scope'].get('jurisdiction') or n.goal_applies(opening, view['scope'])):
                targets.add(view['viewId'])
            if path.name in ('de-de-sekii-gk.view.json', 'de-de-sekii-lk.view.json'):
                # The national blocks select their goals explicitly. No regional
                # opening may become a target or a preparation.
                self.assertIsNone(role)
        self.assertEqual(targets, set(n.he_q4_groups['viewIds']))

    def test_hessian_q4_groups_move_goals_and_recover_replays(self):
        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        def entries(node):
            for child in node['children']:
                if child['kind'] == 'structure':
                    yield from entries(child)
                else:
                    yield child

        n = self.normalizer
        config = read(ROOT / 'app/scripts/config/math-he-q4-groups.json')
        groups = {group['id']: group for group in config['sections']}
        children = {child['id']: child for child in config['children']}
        fields = config['fields']
        q41, q42, q43 = fields
        exercises = config['exercises']
        moves = {move['goalId'] for move in config['moves']}
        further, number_theory = 'he-upper-4-q4-3-further-topics', 'he-upper-4-q4-2-number-theory'
        # W3: the Leistungskurs leaf Q4.3-2 holds exactly the three goals that leave Q4.2.
        self.assertEqual(set(children[further]['goalIds']), moves)
        self.assertEqual({move['destination'] for move in config['moves']}, {q43})
        lk_only = {further, number_theory, 'he-upper-4-q4-2-argumentation-formal-proofs',
                   'he-upper-4-q4-2-problem-solving-strategy-comparison', 'he-upper-4-q4-2-modelling-comparison',
                   'he-upper-4-q4-2-tools-visualisation', 'he-upper-4-q4-2-tools-efficiency',
                   'he-upper-4-q4-2-communication-precision',
                   *(key for key in children if children[key]['parentId'] == number_theory)}
        a, b, c, d, e, f, g = groups
        before_path_b = self.before_path_b()
        cluster, = config['atomizedClusters']
        deck = '1eb0b286-2dac-5164-8d39-cd36c5704bc4'
        for course in ('gk', 'lk'):
            for name in (course, course + '-g8', course + '-g9', 'sekii-' + course):
                with self.subTest(view=name):
                    view = read(VIEW_DIR / f'de-he-{name}.view.json')
                    self.assertIn(view['viewId'], config['viewIds'])
                    scope = view['scope']
                    by_id = {node['id']: node for node in sections(view['rootNodes'])}

                    def atoms_under(key):
                        return set().union(*(n.atoms(entry['goalId']) for entry in entries(by_id[key])))

                    def structures(key):
                        return [node['id'] for node in by_id[key]['children'] if node['kind'] == 'structure']

                    def loose(key):
                        return [entry for entry in by_id[key]['children'] if entry['kind'] != 'structure']

                    # A section or leaf exists exactly where it holds a regular target of the course: the Grundkurs has
                    # 25 of the 34 leaves of Q4.2, no number-theory section and no Q4.3-2.
                    expected = [key for key in children if not (course == 'gk' and key in lk_only)]
                    complex_leaf = 'he-upper-4-q4-3-forms-arithmetic-equations'
                    opening = 'd21d3651-bec2-5511-a63b-379438f8d648'
                    closing = ['95445a98-d6c5-53e5-b4d9-b11e8a0ea962', '29a3514b-f2fa-577f-8888-f0bd6f408194']
                    self.assertEqual(children[complex_leaf]['goalIds'][-2:], closing)
                    self.assertNotIn('a8525adc-fad3-53f5-953f-213bd37b09e8', atoms_under('q4'))
                    self.assertEqual(by_id[complex_leaf]['labelEn'], children[complex_leaf]['labelEn'])
                    coordinates = dict(kind='goalEntry', goalId='b2fab23f-4b80-5f94-97a8-4e821a1bb642',
                                       projectionRole='prerequisiteOnly', acquisitionPlacement=True)
                    sequence = loose(complex_leaf)
                    self.assertEqual(sequence[1], coordinates)
                    ordered = [entry['goalId'] for entry in sequence if entry != coordinates]
                    self.assertEqual(ordered[:2], [opening, '22b66c1e-50b1-505f-a388-c39131a4e1c3'])
                    self.assertEqual(ordered, children[complex_leaf]['goalIds'])
                    self.assertEqual([e for e in entries(by_id['q4']) if e.get('goalId') == coordinates['goalId']],
                                     [coordinates])
                    for task in closing:
                        self.assertNotIn(task, [entry['goalId'] for entry in loose(exercises)])
                    self.assertEqual(n.goals[opening].get('semanticKind'), 'orientation')
                    self.assertEqual(n.goals[opening]['requires'], [])
                    self.assertFalse(any(opening in goal.get('requires', []) for goal in n.goals.values()))


                    expected_groups = [key for key in groups if not (course == 'gk' and key in lk_only)]
                    self.assertEqual({key for key in by_id if key in children}, set(expected))
                    self.assertEqual({key for key in by_id if key in groups}, set(expected_groups))
                    self.assertEqual(sum(children[key]['parentId'] in groups for key in expected), 34 if course == 'lk' else 25)
                    # W11 and W13: two levels below Q4.2 (sections A to G, then leaves), leaves directly below Q4.1 and
                    # Q4.3, every list in the configured order, and Q4 keeps its stored sibling order.
                    self.assertEqual(structures('q4'), [q41, q43, q42, exercises])
                    self.assertEqual(structures(q42), expected_groups)
                    for parent in (q41, q43, *expected_groups):
                        self.assertEqual(structures(parent), [key for key in expected if children[key]['parentId'] == parent])
                    for key in expected_groups:
                        self.assertEqual(by_id[key]['label'], groups[key]['label'])
                        self.assertEqual(loose(key), [])
                    for key in expected:
                        self.assertEqual(by_id[key]['label'], children[key]['label'])
                        self.assertEqual(structures(key), [])
                        held = atoms_under(key)
                        if key == complex_leaf:
                            held.remove(coordinates['goalId'])  # preparation, not a regular unit target
                        self.assertLessEqual(held, set(children[key]['goalIds']))
                        understanding = {goal for goal in held if n.goal_applies(goal, scope)
                                         and n.goals[goal].get('semanticKind') != 'orientation'
                                         and not n.goals[goal].get('examData') and not n.goals[goal].get('nodeKind')}
                        self.assertTrue(understanding, key)
                        self.assertLessEqual(len(understanding), 8, key)
                    # Source and destination sets: each Themenfeld holds the configured goals of its leaves and nothing
                    # else besides its preparations. The coordinate pair is learned in the unit that uses it. Q4.2 ends
                    # with the deck on proofs and number theory, whose card goals all stand in it.
                    self.assertEqual(by_id[q42]['children'][-1], dict(kind='canonicalSubtree', goalId=PROOF_DECK))
                    q4_targets = set().union(*(n.atoms(entry['goalId']) for entry in entries(by_id['q4'])
                                               if entry.get('projectionRole') != 'prerequisiteOnly'))
                    for field in fields:
                        configured = {goal for key in children
                                      if children[key]['parentId'] == field or groups.get(children[key]['parentId'], {}).get('parentId') == field
                                      for goal in children[key]['goalIds']}
                        targets = set().union(*(n.atoms(entry['goalId']) for entry in entries(by_id[field])
                                                if entry.get('projectionRole') != 'prerequisiteOnly'))
                        self.assertEqual(targets, (configured & q4_targets) | ({PROOF_DECK} if field == q42 else set()), field)
                        self.assertTrue(all(entry in by_id[field]['children'] or (field == q43 and entry == coordinates)
                                            for entry in entries(by_id[field])
                                            if entry.get('projectionRole') == 'prerequisiteOnly'), field)
                    preparations = {entry['goalId'][:8] for entry in loose(q42) if entry.get('projectionRole') == 'prerequisiteOnly'}
                    self.assertEqual(preparations, {'9b339361'} if course == 'lk' else
                                     {'ee920de4', '9b339361'} | ({'3e4032bd', 'e322310f'} if name == 'sekii-gk' else set()))
                    # W3: the three goals move to Q4.3 in every view; a leaf of their own exists only in the Leistungskurs,
                    # in the Grundkurs their course-filtered references lie directly under Q4.3.
                    self.assertLessEqual(moves, atoms_under(q43))
                    self.assertFalse(moves & atoms_under(q42))
                    self.assertEqual([entry for entry in loose(q43) if entry.get('projectionRole') == 'prerequisiteOnly'], [])
                    if course == 'lk':
                        self.assertEqual(atoms_under(further), moves)
                        self.assertEqual(loose(q43), [])
                    else:
                        self.assertEqual({entry['goalId'] for entry in loose(q43)}, moves)
                    # W8: the number-theory section holds only its leaves and their goals.
                    if course == 'lk':
                        self.assertEqual(loose(number_theory), [])
                        self.assertEqual(atoms_under(number_theory), {goal for key in structures(number_theory)
                                                                       for goal in children[key]['goalIds']})
                    # W2: no reference to the opened cluster stays in Q4; the deck stays directly under Q4, and the
                    # bound unit holds the closing task of complex arithmetic. All other exercises stay put.
                    self.assertNotIn(cluster, [entry['goalId'] for entry in entries(by_id['q4'])])
                    self.assertIn(deck, [entry.get('goalId') for entry in by_id['q4']['children']])
                    self.assertEqual(len(by_id[exercises]['children']), 14)
                    # W13: order from the actual demand only; B5 follows B4, C6 has no edge to C5.
                    # Only the LK still has an exercise outside the bound unit that needs Q4.3.
                    self.assertEqual({(edge['after'], edge['unit']) for edge in by_id['q4']['childOrder']['after']},
                                     {(q41, q42), (q42, exercises)} | ({(q43, exercises)} if course == 'lk' else set()))
                    def replay_edges(model):
                        previous = copy.deepcopy(view)
                        former, = (s for s in sections(previous['rootNodes']) if s['id'] == q42)
                        former['children'] = [child for child in former['children'] if child.get('goalId') != PROOF_DECK]
                        copy.copy(model).declare_orders(previous)
                        return {(edge['after'], edge['unit']) for edge in former['childOrder']['after']}

                    shared = {(a, b), (b, c)} | ({(a, g)} if course == 'lk' else set())
                    self.assertEqual(replay_edges(self.before_course), shared | {(a, f), (d, e), (d, f)})
                    # Precise terminology needs clarified assumptions. Documenting
                    # steps needs clear statements, and a dimension check needs units.
                    course_edges = shared | {(a, e), (e, c), (c, d)}
                    self.assertEqual(replay_edges(before_path_b), course_edges | {(d, f)})
                    # Path B removes the only D → F demand (2e40a879 → d8305a49).
                    # The continuity argument (591cb948 → 27bdc580) now exposes A → F.
                    self.assertEqual({(edge['after'], edge['unit']) for edge in by_id[q42]['childOrder']['after']},
                                     course_edges | {(a, f)})
                    leaf_edges = {(edge['after'], edge['unit']) for key in expected_groups
                                  for edge in by_id[key].get('childOrder', {}).get('after', [])}
                    self.assertIn(('he-upper-4-q4-2-problem-solving-models', 'he-upper-4-q4-2-problem-solving-reflection'), leaf_edges)
                    self.assertFalse({pair for pair in leaf_edges
                                      if set(pair) == {'he-upper-4-q4-2-modelling-comparison', 'he-upper-4-q4-2-modelling-parameters'}})
                    # Replays: without its authoring input the cut view normalizes to itself, and so does a pre-cut tree
                    # with the sections and leaves dissolved and the three moved goals back in Q4.2.
                    original = copy.deepcopy(view)
                    flat = copy.deepcopy(view)
                    flat_ids = {node['id']: node for node in sections(flat['rootNodes'])}
                    for field in fields:
                        flat_ids[field]['children'] = list(entries(flat_ids[field]))
                    back = [entry for entry in flat_ids[q43]['children'] if entry.get('goalId') in moves]
                    for entry in back:
                        flat_ids[q43]['children'].remove(entry)
                        flat_ids[q42]['children'].append(entry)
                    authority = n.authority_views.pop(view['viewId'], None)
                    try:
                        self.assertEqual(n.normalize(copy.deepcopy(view)), original)
                        self.assertEqual(n.normalize(flat), original)
                    finally:
                        if authority is not None:
                            n.authority_views[view['viewId']] = authority

    def test_hessian_q4_cut_refuses_missing_sections_and_builds_no_task_only_child(self):
        n = self.normalizer

        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        def normalize(view):
            authority = n.authority_views.pop(view['viewId'], None)
            try:
                return n.normalize(view)
            finally:
                if authority is not None:
                    n.authority_views[view['viewId']] = authority

        def cut(name, change):
            view = read(VIEW_DIR / f'de-he-{name}.view.json')
            change({node['id']: node for node in sections(view['rootNodes'])}, view)
            return view

        def without(node_id):
            def change(by_id, view):
                for node in sections(view['rootNodes']):
                    node['children'] = [child for child in node['children'] if child.get('id') != node_id]
            return change

        def renamed(by_id, view):
            by_id['q4']['id'] = 'q4-renamed'

        def field_outside(by_id, view):
            field = by_id['he-upper-4-q4-2']
            by_id['q4']['children'].remove(field)
            by_id['q3']['children'].append(field)

        def emptied(by_id, view):
            by_id['he-upper-4-exercises']['children'] = []

        configured = n.he_q4_groups
        refusals = [('renamed semester', renamed, 'Q4 semester missing'),
                    *((f'missing {field}', without(field), 'Q4 Themenfeld missing') for field in configured['fields']),
                    ('Themenfeld outside Q4', field_outside, 'Q4 Themenfeld missing'),
                    ('missing exercises', without('he-upper-4-exercises'), 'Q4 exercises missing'),
                    ('empty exercises', emptied, 'Q4 exercises missing')]
        for name in ('gk-g9', 'sekii-lk'):
            for case, change, message in refusals:
                with self.subTest(view=name, case=case):
                    with self.assertRaisesRegex(ValueError, message):
                        normalize(cut(name, change))

        # Every section and leaf of the configuration must name its parent: a Themenfeld for a section, a Themenfeld or
        # a section for a leaf (never another leaf). The step refuses before it touches the tree.
        view = read(VIEW_DIR / 'de-he-lk.view.json')
        contents = {node['id']: node for node in sections(view['rootNodes'])}
        n.current_view_id = view['viewId']
        try:
            for kind, message in (('sections', 'names no Themenfeld as parent'),
                                  ('children', 'names no Themenfeld or section as parent')):
                for index, node in enumerate(configured[kind]):
                    for parent in ('q4', 'he-upper-4-q4-1-calculus' if kind == 'children' else 'he-upper-4-q4-2-tools'):
                        with self.subTest(kind=kind, node=node['id'], parent=parent):
                            n.he_q4_groups = copy.deepcopy(configured)
                            n.he_q4_groups[kind][index]['parentId'] = parent
                            with self.assertRaisesRegex(ValueError, message):
                                n.group_he_q4(view, contents)
            n.he_q4_groups = copy.deepcopy(configured)
            n.he_q4_groups['moves'][0]['destination'] = 'he-upper-4-q4-1'
            with self.assertRaisesRegex(ValueError, 'disagrees with its owning place'):
                n.group_he_q4(view, contents)
        finally:
            n.he_q4_groups = configured
            n.current_view_id = None

        # A task or a card deck alone creates no leaf. Configured as leaves of their own (the caterer task 3095e125
        # next to C4, the Q4 deck in Q4.1) and placed into those Themenfelder, both stay loose in their Themenfeld.
        task, deck = '3095e125-fbb7-51c6-bf12-ffbb1735b9b7', '1eb0b286-2dac-5164-8d39-cd36c5704bc4'
        n.he_q4_groups = copy.deepcopy(configured)
        leaves = n.he_q4_groups['children']
        index = next(i for i, child in enumerate(leaves) if child['id'] == 'he-upper-4-q4-2-modelling-validation')
        leaves.insert(index + 1, dict(id='task-only', parentId='he-upper-4-q4-2-modelling', label='Aufgabe', goalIds=[task]))
        leaves.insert(0, dict(id='deck-only', parentId='he-upper-4-q4-1', label='Karten', goalIds=[deck]))
        try:
            for name in ('sekii-gk', 'lk'):
                with self.subTest(view=name, case='task or deck alone'):
                    view = read(VIEW_DIR / f'de-he-{name}.view.json')
                    self.assertTrue(n.goal_applies(task, view['scope']))
                    by_id = {node['id']: node for node in sections(view['rootNodes'])}
                    entry, = (child for child in by_id['he-upper-4-exercises']['children'] if child['goalId'] == task)
                    by_id['he-upper-4-exercises']['children'].remove(entry)
                    by_id['he-upper-4-q4-2']['children'].append(entry)
                    card, = (child for child in by_id['q4']['children'] if child.get('goalId') == deck)
                    by_id['q4']['children'].remove(card)
                    by_id['he-upper-4-q4-1']['children'].append(card)
                    n.current_view_id = view['viewId']
                    n.group_he_q4(view, by_id)
                    after = {node['id']: node for node in sections(view['rootNodes'])}
                    self.assertNotIn('task-only', after)
                    self.assertNotIn('deck-only', after)
                    self.assertIn('he-upper-4-q4-2-modelling-validation', after)
                    self.assertIn(task, [child.get('goalId') for child in after['he-upper-4-q4-2']['children']])
                    self.assertIn(deck, [child.get('goalId') for child in after['he-upper-4-q4-1']['children']])
        finally:
            n.he_q4_groups = configured
            n.current_view_id = None

    def test_hessian_q4_cut_drops_nothing_silently(self):
        # Codex review of MQ4 (5 December 2026, finding 3): the step refuses a structure below Q4 that the group file does
        # not name (a renamed leaf survived a second run in de-he-lk-g9), a configured goal that does not stand in its
        # origin Themenfeld (one wrong character in a goal ID left the first leaf with four of its five goals), and a move
        # whose origin is not where the goal stood before the cut. Every case runs in memory on a copy of a cut view or
        # of its pre-cut tree; the committed views stay untouched.
        n = self.normalizer
        configured = n.he_q4_groups
        moves = {move['goalId'] for move in configured['moves']}

        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        def entries(node):
            for child in node['children']:
                if child['kind'] == 'structure':
                    yield from entries(child)
                else:
                    yield child

        def ids(view):
            return {node['id']: node for node in sections(view['rootNodes'])}

        def normalize(view):
            authority = n.authority_views.pop(view['viewId'], None)
            try:
                return n.normalize(view)
            finally:
                if authority is not None:
                    n.authority_views[view['viewId']] = authority

        def cut_view(name):
            return read(VIEW_DIR / f'de-he-{name}.view.json')

        def pre_cut(name, move_back=True):
            # The tree before the cut: sections and leaves dissolved and, unless told otherwise, the three moved goals
            # back in Q4.2, where they stood on 11e6c36a57.
            view = cut_view(name)
            by_id = ids(view)
            for field in configured['fields']:
                by_id[field]['children'] = list(entries(by_id[field]))
            if move_back:
                back = [entry for entry in by_id['he-upper-4-q4-3']['children'] if entry.get('goalId') in moves]
                for entry in back:
                    by_id['he-upper-4-q4-3']['children'].remove(entry)
                    by_id['he-upper-4-q4-2']['children'].append(entry)
            return view

        def refused(view, message):
            with self.assertRaisesRegex(ValueError, message):
                normalize(view)

        first_leaf = configured['children'][0]
        self.assertEqual(first_leaf['id'], 'he-upper-4-q4-1-parameter-effects')
        goal = first_leaf['goalIds'][0]
        typo = goal[:-1] + ('0' if goal[-1] != '0' else '1')
        moved_goal = configured['moves'][0]['goalId']
        try:
            for name in ('lk-g9', 'gk-g9'):
                # Positive control: the reconstructed pre-cut tree passes every guard and gives the committed view.
                with self.subTest(view=name, case='pre-cut tree'):
                    self.assertEqual(normalize(pre_cut(name)), cut_view(name))
                for renamed in ('he-upper-4-q4-1-calculus', 'he-upper-4-q4-2-problem-solving'):
                    with self.subTest(view=name, case=f'renamed {renamed}'):
                        view = cut_view(name)
                        ids(view)[renamed]['id'] = renamed + '-old'
                        refused(view, f'structures below Q4 that the Q4 group file does not name: \\[\'{renamed}-old\'\\]')
                with self.subTest(view=name, case='goal outside its origin'):
                    view = cut_view(name)
                    by_id = ids(view)
                    entry = next(child for child in by_id[first_leaf['id']]['children'] if child.get('goalId') == goal)
                    by_id[first_leaf['id']]['children'].remove(entry)
                    by_id['he-upper-4-q4-3']['children'].append(entry)
                    refused(view, f'Q4 goal {goal} of {first_leaf["id"]} is missing from its origin he-upper-4-q4-1$')
                with self.subTest(view=name, case='moved goal not at its origin before the cut'):
                    refused(pre_cut(name, move_back=False),
                            f'Q4 goal {moved_goal} of he-upper-4-q4-3-further-topics is missing from its origin he-upper-4-q4-2$')
                n.he_q4_groups = copy.deepcopy(configured)
                n.he_q4_groups['children'][0]['goalIds'][0] = typo
                for state, view in (('cut', cut_view(name)), ('pre-cut', pre_cut(name))):
                    with self.subTest(view=name, case=f'one wrong character in a goal ID, {state}'):
                        refused(view, f'Q4 goal {typo} of {first_leaf["id"]} is missing from its origin he-upper-4-q4-1$')
                n.he_q4_groups = copy.deepcopy(configured)
                n.he_q4_groups['moves'][0]['origin'] = 'he-upper-4-q4-1'
                with self.subTest(view=name, case='wrong origin of a move'):
                    refused(pre_cut(name), f'Q4 goal {moved_goal} of he-upper-4-q4-3-further-topics is missing from its '
                                           'origin he-upper-4-q4-1$')
                    # On a cut view the goal already stands in its destination, so only a pre-cut tree shows its origin.
                    self.assertEqual(normalize(cut_view(name)), cut_view(name))
                for origin in ('q4', 'he-upper-4-q4-3'):
                    n.he_q4_groups['moves'][0]['origin'] = origin
                    with self.subTest(view=name, case=f'origin {origin}'):
                        refused(cut_view(name), f'move of {moved_goal} names no other Themenfeld as origin')
                n.he_q4_groups = configured
        finally:
            n.he_q4_groups = configured
            n.current_view_id = None

    def test_hessian_q4_pure_groups_have_no_hessian_upper_stage_row(self):
        # Codex review of MQ4 (finding 4): number theory and cryptology (G) and the deepenings on complex numbers (Q4.3-2)
        # stay pure groups, a later elective extension, so no goal of theirs carries a row of the current Hessian
        # upper-stage source binding. The goals are read from the four cut Leistungskurs views and the rows from the
        # binding's mappings and decisions (a bound cluster counts for its atoms), never from the group file.
        n = self.normalizer
        binding = read(ROOT / 'curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/'
                              'hessen_math_upper_secondary_source_extraction_to_canonical_math.review.json')
        bound = ({mapping['canonicalGoalId'] for mapping in binding['mappings']}
                 | {goal for decision in binding['decisions'] for goal in decision['canonicalGoalIds']})
        with_row = bound.union(*(n.atoms(goal) for goal in bound))
        pure = {'he-upper-4-q4-2-number-theory': 11, 'he-upper-4-q4-3-further-topics': 3}

        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        def held(node):
            atoms = set()
            for child in node['children']:
                if child['kind'] == 'structure':
                    atoms |= held(child)
                elif child.get('goalId'):
                    atoms |= n.atoms(child['goalId']) if child['kind'] == 'canonicalSubtree' else {child['goalId']}
            return atoms

        for name in ('lk', 'lk-g8', 'lk-g9', 'sekii-lk'):
            view = read(VIEW_DIR / f'de-he-{name}.view.json')
            by_id = {node['id']: node for node in sections(view['rootNodes'])}
            for key, count in pure.items():
                with self.subTest(view=name, group=key):
                    self.assertEqual(len(held(by_id[key])), count)
                    self.assertEqual(held(by_id[key]) & with_row, set())
        # Counter-probe: a goal with a Q4.1 row of the binding, placed into a leaf of each group, is found.
        rowed = next(goal for decision in binding['decisions'] if decision['topicCode'] == 'Q4.1'
                     for goal in decision['canonicalGoalIds'] if not n.goals[goal].get('contains'))
        view = read(VIEW_DIR / 'de-he-lk.view.json')
        by_id = {node['id']: node for node in sections(view['rootNodes'])}
        for key, leaf in (('he-upper-4-q4-2-number-theory', 'he-upper-4-q4-2-number-theory-fermat-rsa'),
                          ('he-upper-4-q4-3-further-topics', 'he-upper-4-q4-3-further-topics')):
            with self.subTest(case='goal with a row', group=key):
                by_id[leaf]['children'].append(dict(kind='goalEntry', goalId=rowed))
                self.assertEqual(held(by_id[key]) & with_row, {rowed})

    def test_hessian_ao_moves_two_upper_stage_task_places_without_role_change(self):
        # AO (5 December 2026, W3 and W4): in the two upper-stage views the H1 rows move 9634bfe1 (de-he-sekii-gk only)
        # to the E-phase exercises, as in the other five views without G8, and 0b2c68f9 into the E.1 child on special
        # points; both stay targets with one place each and leave Q4. The cross-stage views keep their places.
        n = self.normalizer

        def places(view, goal):
            found = []

            def visit(nodes, path):
                for node in nodes:
                    if node['kind'] == 'structure':
                        visit(node['children'], path + [node['id']])
                    elif goal in (n.atoms(node['goalId']) if node['kind'] == 'canonicalSubtree' else {node['goalId']}):
                        found.append((path, node.get('projectionRole', 'target')))
            visit(view['rootNodes'], [])
            return found

        exponential, vertex = '9634bfe1-39ea-5428-a042-c3f970f811a3', '0b2c68f9-f9d4-57c1-af56-3b7d639f1631'
        self.assertEqual(n.goals[vertex].get('requires'), ['3e4032bd-4d8c-4e72-bfdd-64a34df053c9'])
        for course in ('gk', 'lk'):
            for name in (course, course + '-g9', 'sekii-' + course):
                with self.subTest(view=name):
                    view = read(VIEW_DIR / f'de-he-{name}.view.json')
                    root = ['math-root', f'sek2-{course}', 'e-phase']
                    self.assertEqual(places(view, exponential), [(root + ['he-upper-0-exercises'], 'target')])
                    if name.startswith('sekii-'):
                        self.assertEqual(places(view, vertex), [(root + ['he-upper-0-e-1', 'he-upper-0-e-1-special-points'], 'target')])
                    else:
                        self.assertEqual(places(view, vertex), [(['math-root', 'sek1', 'j9', 'he-lower-9-exercises'], 'target')]
                                         if name == course else [(['math-root', 'sek1-g9', 'j8-g9', 'he-lower-8-exercises'], 'target')])

    def test_hessian_seki_groups_move_goals_and_recover_replays(self):
        # MS (5 December 2026): the twelve Sek I sections of the five Hessian views for G9 or without a duration get topic
        # children by the G9 syllabus, and twelve trigonometry goals move from 10.1 and 10.3 to 10.4. Since 24 December
        # 2026 five goals on simple fractions, decimals and the number line move from 6.1 to 5.1 and 5.2, because goals
        # of year 5 require them. A child exists
        # exactly where it holds a regular understanding goal of the view's course, with at most eight; the G8 views stay
        # untouched.
        n = self.normalizer
        config = read(ROOT / 'app/scripts/config/math-he-seki-groups.json')
        configured = config['sections']
        children = {child['id']: child for section in configured.values() for child in section}
        self.assertEqual(len(configured), 12)
        self.assertEqual(len(children), 59)
        s101, s103, s104 = 'he-lower-10-g9-10-1', 'he-lower-10-g9-10-3', 'he-lower-10-g9-10-4'
        self.assertEqual([(move['origin'], move['destination']) for move in config['moves']], [
            (s101, s104), (s103, s104), ('he-lower-6-g9-6-1', 'he-lower-5-g9-5-1'),
            ('he-lower-6-g9-6-1', 'he-lower-5-g9-5-2')])
        twelve = {goal for move in config['moves'][:2] for goal in move['goalIds']}
        self.assertEqual(len(twelve), 12)
        self.assertEqual([len(move['goalIds']) for move in config['moves'][2:]], [4, 1])
        # Children a view does not build: their goals are no regular understanding goal of its course there.
        absent = {
            'seki-g9': {'he-lower-6-g9-6-2-reflections-constructing', 'he-lower-10-g9-10-3-space-coordinates',
                        'he-lower-10-g9-10-3-space-lines'},
            'gk-g9': {'he-lower-8-g9-8-2-proofs-figures', 'he-lower-9-g9-9-2-direct-proofs',
                      'he-lower-9-g9-9-2-proof-methods', 'he-lower-10-g9-10-1-root-inverse-functions',
                      'he-lower-6-g9-6-2-reflections-constructing', 'he-lower-10-g9-10-3-space-coordinates',
                      'he-lower-10-g9-10-3-space-lines'},
            'gk': {'he-lower-8-g9-8-2-proofs-figures', 'he-lower-9-g9-9-2-direct-proofs',
                   'he-lower-9-g9-9-2-proof-methods', 'he-lower-10-g9-10-1-root-inverse-functions',
                   'he-lower-6-g9-6-2-intercept-converse', 'he-lower-10-g9-10-1-root-equations-substitution',
                   'he-lower-10-g9-10-4-trigonometric-relations'},
        }
        absent['lk-g9'], absent['lk'] = absent['gk-g9'], absent['gk']
        # The Sek I view is an excerpt of the cross-stage Grundkurs view for G9 and reads that view's authoring input,
        # as the command line and the live-view test provide it by normalizing the full view first.
        saved_inputs = dict(n.full_view_inputs)
        n.normalize(read(VIEW_DIR / 'de-he-gk-g9.view.json'))

        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        def entries(node):
            for child in node['children']:
                if child['kind'] == 'structure':
                    yield from entries(child)
                else:
                    yield child

        def understanding(atom):
            return understands(n.goals[atom])

        def regular(entry, scope):
            return entry.get('projectionRole', 'target') != 'prerequisiteOnly' and any(
                understanding(atom) and n.goal_applies(atom, scope) for atom in n.atoms(entry['goalId']))

        for name, missing in absent.items():
            with self.subTest(view=name):
                view = read(VIEW_DIR / f'de-he-{name}.view.json')
                self.assertIn(view['viewId'], config['viewIds'])
                scope = view['scope']
                by_id = {node['id']: node for node in sections(view['rootNodes'])}

                def atoms_under(key):
                    return set().union(*(n.atoms(entry['goalId']) for entry in entries(by_id[key])))

                def structures(key):
                    return [node['id'] for node in by_id[key]['children'] if node['kind'] == 'structure']

                expected = [key for key in children if key not in missing]
                self.assertEqual({key for key in by_id if key in children}, set(expected))
                self.assertEqual(len(expected), 56 if name == 'seki-g9' else 52)
                # Codex review of MS: no goal of an earlier sibling child requires, also transitively, a goal of a later
                # one, in the order of the generated view (independent of the list order of the group file).
                self.assertEqual(seki_backward_demands(n, view, configured), [])
                for section_id, listed in configured.items():
                    section = by_id[section_id]
                    self.assertEqual(structures(section_id), [child['id'] for child in listed if child['id'] not in missing])
                    # Nothing regular stays loose: preparations and entries that are no regular understanding goal of
                    # the course stay directly in the section, before its children.
                    loose = [entry for entry in section['children'] if entry['kind'] != 'structure']
                    self.assertFalse([entry['goalId'] for entry in loose if regular(entry, scope)], section_id)
                    kinds = [entry['kind'] == 'structure' for entry in section['children']]
                    self.assertEqual(kinds, sorted(kinds), section_id)
                    for key in structures(section_id):
                        child = by_id[key]
                        self.assertEqual(child['label'], children[key]['label'])
                        self.assertNotEqual(child['label'], section['label'])
                        self.assertNotIn('labelEn', child)
                        self.assertEqual(structures(key), [])
                        held = atoms_under(key)
                        self.assertLessEqual(held, set(children[key]['goalIds']), key)
                        understood = {entry['goalId'] for entry in entries(child) if regular(entry, scope)}
                        self.assertTrue(understood, key)
                        self.assertLessEqual(len({atom for goal in understood for atom in n.atoms(goal)}), 8, key)
                        self.assertNotIn(child['label'], {n.goals[atom]['title'] for atom in held})
                # W2: the twelve stand in 10.4 and neither in 10.1 nor in 10.3.
                self.assertLessEqual(twelve, atoms_under(s104))
                self.assertFalse(twelve & (atoms_under(s101) | atoms_under(s103)))
                for move in config['moves'][2:]:
                    self.assertLessEqual(set(move['goalIds']), atoms_under(move['destination']))
                    self.assertFalse(set(move['goalIds']) & atoms_under(move['origin']))
                # Order from the actual demand: the 10.4 children up to the functions follow one another; in the school year 10 now 10.4
                # follows 10.3 and 10.1 no longer does; the display order stays 10.3, 10.1, 10.2, 10.4.
                built = structures(s104)
                # Since 24 December 2026 the trigonometric relations require only the unit circle in degrees of the
                # first child and no longer the sine and cosine functions.
                chain = [child for child in built if child != s104 + '-trigonometric-relations']
                self.assertEqual({(edge['after'], edge['unit']) for edge in by_id[s104]['childOrder']['after']},
                                 set(zip(chain, chain[1:])) | {(built[0], child) for child in built if child not in chain})
                year = 'j10-g9' if name.endswith('g9') else 'j10'
                self.assertEqual([key for key in structures(year) if key.startswith('he-lower-10-g9-10-')][:4],
                                 [s103, s101, 'he-lower-10-g9-10-2', s104])
                year_edges = {(edge['after'], edge['unit']) for edge in by_id[year]['childOrder']['after']}
                self.assertIn((s103, s104), year_edges)
                self.assertNotIn((s103, s101), year_edges)
                self.assertNotIn((s101, s104), year_edges)
                # Replays: the cut view normalizes to itself, and so does the tree before the cut, with every child
                # dissolved and the moved goals back in their origin sections.
                original = copy.deepcopy(view)
                flat = copy.deepcopy(view)
                flat_ids = {node['id']: node for node in sections(flat['rootNodes'])}
                for section_id in configured:
                    flat_ids[section_id]['children'] = list(entries(flat_ids[section_id]))
                for move in config['moves']:
                    back = [entry for entry in flat_ids[move['destination']]['children']
                            if entry.get('goalId') and n.atoms(entry['goalId']) <= set(move['goalIds'])]
                    for entry in back:
                        flat_ids[move['destination']]['children'].remove(entry)
                        flat_ids[move['origin']]['children'].append(entry)
                self.assertEqual(sum(len(n.atoms(entry['goalId']) & twelve) for entry in entries(flat_ids[s104])), 0)
                authority = n.authority_views.pop(view['viewId'], None)
                try:
                    self.assertEqual(n.normalize(copy.deepcopy(view)), original)
                    self.assertEqual(n.normalize(flat), original)
                finally:
                    if authority is not None:
                        n.authority_views[view['viewId']] = authority
        # Counter-probe of the order check: with "Rechengesetze" listed before "Grundrechenarten" in 5.1 the generator
        # builds the swapped order, and the check finds that 191c67db there requires the later 3fde4db5.
        swapped = copy.deepcopy(config)
        five_one = swapped['sections']['he-lower-5-g9-5-1']
        self.assertEqual([child['id'][len('he-lower-5-g9-5-1-'):] for child in five_one[1:3]],
                         ['basic-operations-integers', 'laws-simple-equations'])
        five_one[1], five_one[2] = five_one[2], five_one[1]
        view = read(VIEW_DIR / 'de-he-seki-g9.view.json')
        authority, groups = n.authority_views.pop(view['viewId'], None), n.he_seki_groups
        n.he_seki_groups = swapped
        try:
            reordered = n.normalize(copy.deepcopy(view))
        finally:
            n.he_seki_groups = groups
            if authority is not None:
                n.authority_views[view['viewId']] = authority
        laws, basics = (f'he-lower-5-g9-5-1-{key}' for key in ('laws-simple-equations', 'basic-operations-integers'))
        self.assertEqual([node['id'] for node in sections(reordered['rootNodes']) if node['id'] in (laws, basics)],
                         [laws, basics])
        self.assertIn((laws, '191c67db', basics, '3fde4db5'), seki_backward_demands(n, reordered, configured))
        n.full_view_inputs = saved_inputs
        # The G8 views are not part of the cut.
        for name in ('seki-g8', 'gk-g8', 'lk-g8'):
            with self.subTest(view=name):
                view = read(VIEW_DIR / f'de-he-{name}.view.json')
                self.assertNotIn(view['viewId'], config['viewIds'])
                self.assertFalse({node['id'] for node in sections(view['rootNodes'])} & set(children))

    def test_hessian_seki_cut_refuses_and_drops_nothing_silently(self):
        # Codex reviews of MQ3 and MQ4 (5 December 2026), applied to MS: the Sek I step refuses a missing or renamed
        # section, a structure below a section that the group file does not name, a configured goal that does not stand
        # in its origin, a wrong origin of a move, a partial reference in a move, a child that would hold only a task or
        # a card deck, a goal ID that is no catalog goal, a stale notInOrigin entry and a regular goal it would leave
        # loose. Every case runs in memory on a copy of a cut view or of its pre-cut tree; the committed views stay
        # untouched.
        n = self.normalizer
        configured = n.he_seki_groups
        s101, s102, s103, s104 = (f'he-lower-10-g9-10-{i}' for i in range(1, 5))

        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        def entries(node):
            for child in node['children']:
                if child['kind'] == 'structure':
                    yield from entries(child)
                else:
                    yield child

        def ids(view):
            return {node['id']: node for node in sections(view['rootNodes'])}

        def normalize(view):
            authority = n.authority_views.pop(view['viewId'], None)
            try:
                return n.normalize(view)
            finally:
                if authority is not None:
                    n.authority_views[view['viewId']] = authority

        def cut_view(name):
            return read(VIEW_DIR / f'de-he-{name}.view.json')

        def pre_cut(name, move_back=True, keep=()):
            # The tree before the cut: every child dissolved (except in the sections named in keep) and, unless told
            # otherwise, the moved goals of every dissolved destination back in their origin.
            view = cut_view(name)
            by_id = ids(view)
            for section_id in configured['sections']:
                if section_id not in keep:
                    by_id[section_id]['children'] = list(entries(by_id[section_id]))
            if move_back:
                for move in configured['moves']:
                    if move['destination'] in keep:
                        continue
                    back = [entry for entry in by_id[move['destination']]['children']
                            if entry.get('goalId') and n.atoms(entry['goalId']) <= set(move['goalIds'])]
                    for entry in back:
                        by_id[move['destination']]['children'].remove(entry)
                        by_id[move['origin']]['children'].append(entry)
            return view

        def refused(view, message):
            with self.assertRaisesRegex(ValueError, message):
                normalize(view)

        def reconfigured(change):
            n.he_seki_groups = copy.deepcopy(configured)
            change(n.he_seki_groups)

        first = configured['sections']['he-lower-5-g9-5-1'][0]
        self.assertEqual(first['id'], 'he-lower-5-g9-5-1-natural-numbers')
        goal = first['goalIds'][0]
        typo = goal[:-1] + ('0' if goal[-1] != '0' else '1')
        radian = next(child for child in configured['sections'][s104] if child['id'].endswith('-radian-unit-circle'))
        moved_from_101 = next(goal for goal in radian['goalIds'] if goal in configured['moves'][0]['goalIds'])
        moved_from_103 = configured['sections'][s104][0]['goalIds'][0]
        self.assertIn(moved_from_103, configured['moves'][1]['goalIds'])
        moved_from_61 = next(goal for child in configured['sections']['he-lower-5-g9-5-1'] for goal in child['goalIds']
                             if goal in configured['moves'][2]['goalIds'])
        task, deck = 'c82e4a0a-0af8-54a3-99f1-2789ec4dc3ea', '4eefbd04-9e49-41ea-a087-9ad6ac71ec5a'
        saved_inputs = dict(n.full_view_inputs)
        n.normalize(read(VIEW_DIR / 'de-he-gk-g9.view.json'))
        try:
            for name in ('seki-g9', 'gk'):
                with self.subTest(view=name, case='pre-cut tree'):
                    # Positive control: the reconstructed pre-cut tree passes every guard and gives the committed view.
                    self.assertEqual(normalize(pre_cut(name)), cut_view(name))
                # In the Sek I view an earlier repair (repair_he_lower_stage_targets) already needs 10.4 and stops with a
                # KeyError, so for 10.4 the step's own refusal is checked on the step itself.
                for section_id in ('he-lower-5-g9-5-1', s102, s104):
                    for case in ('renamed', 'missing'):
                        with self.subTest(view=name, case=f'{case} {section_id}'):
                            view = cut_view(name)
                            if case == 'renamed':
                                ids(view)[section_id]['id'] = section_id + '-old'
                            else:
                                for node in sections(view['rootNodes']):
                                    node['children'] = [child for child in node['children']
                                                        if child.get('id') != section_id]
                            message = f"Sek I section missing: \\['{section_id}'\\]"
                            if section_id == s104:
                                n.current_view_id = view['viewId']
                                with self.assertRaisesRegex(ValueError, message):
                                    n.group_he_seki(view)
                                n.current_view_id = None
                            else:
                                refused(view, message)
                with self.subTest(view=name, case='renamed child'):
                    view = cut_view(name)
                    ids(view)[first['id']]['id'] = first['id'] + '-old'
                    refused(view, 'structures below the Sek I sections that the Sek I group file does not name: '
                                  f"\\['{first['id']}-old'\\]")
                with self.subTest(view=name, case='goal outside its origin'):
                    view = cut_view(name)
                    by_id = ids(view)
                    entry = next(child for child in by_id[first['id']]['children'] if child.get('goalId') == goal)
                    by_id[first['id']]['children'].remove(entry)
                    by_id['he-lower-5-g9-5-2']['children'].append(entry)
                    refused(view, f'Sek I goal {goal} of {first["id"]} is missing from its origin he-lower-5-g9-5-1$')
                with self.subTest(view=name, case='moved goal not at its origin before the cut'):
                    # The moves into 5.1 and 5.2 come first in the group file, so their case is checked on its own.
                    refused(pre_cut(name, move_back=False),
                            f'Sek I goal {moved_from_61} of he-lower-5-g9-5-1-divisibility-fractions is '
                            'missing from its origin he-lower-6-g9-6-1$')
                    refused(pre_cut(name, move_back=False, keep=('he-lower-5-g9-5-1', 'he-lower-5-g9-5-2')),
                            f'Sek I goal {moved_from_103} of {s104}-triangles-solids is missing from its origin {s103}$')
                reconfigured(lambda config: config['sections']['he-lower-5-g9-5-1'][0]['goalIds'].__setitem__(0, typo))
                for state, view in (('cut', cut_view(name)), ('pre-cut', pre_cut(name))):
                    with self.subTest(view=name, case=f'one wrong character in a goal ID, {state}'):
                        refused(view, f'Sek I configuration: {typo} of {first["id"]} is no atomic catalog goal')
                reconfigured(lambda config: config['moves'][0].__setitem__('origin', s102))
                with self.subTest(view=name, case='wrong origin of a move'):
                    refused(pre_cut(name), f'Sek I goal {moved_from_101} of {radian["id"]} is missing from its origin '
                                           f'{s102}$')
                    # On a cut view the goal already stands in its destination, so only a pre-cut tree shows its origin.
                    self.assertEqual(normalize(cut_view(name)), cut_view(name))
                # Codex review of MS, three counter-probes the earlier step let pass. (a) A goal in two moves: an
                # additional wrong move of a 10.1 goal from 10.2, listed before the right one, was overwritten.
                reconfigured(lambda config: config['moves'].insert(
                    0, dict(origin=s102, destination=s104, goalIds=[moved_from_101])))
                for state, view in (('cut', cut_view(name)), ('pre-cut', pre_cut(name))):
                    with self.subTest(view=name, case=f'goal in two moves, {state}'):
                        refused(view, f'Sek I configuration: {moved_from_101} is listed in more than one move$')
                n.he_seki_groups = configured
                # (b) Cut is read per section: a cut 5.1 does not let a goal stand in 10.4 before year 10 is cut.
                with self.subTest(view=name, case='5.1 cut, year 10 not'):
                    self.assertEqual(normalize(pre_cut(name, keep=('he-lower-5-g9-5-1',))), cut_view(name))
                    view = pre_cut(name, keep=('he-lower-5-g9-5-1',))
                    by_id = ids(view)
                    entry = next(child for child in by_id[s101]['children']
                                 if child.get('goalId') and moved_from_101 in n.atoms(child['goalId']))
                    by_id[s101]['children'].remove(entry)
                    by_id[s104]['children'].append(entry)
                    refused(view, f'Sek I goal {moved_from_101} of {radian["id"]} is missing from its origin {s101}$')
                # (c) Child IDs count per section: a child of 5.1 under the ID the group file names for 6.2.
                foreign = 'he-lower-6-g9-6-2-angles-congruence-similarity'
                with self.subTest(view=name, case='child under a foreign section'):
                    view = cut_view(name)
                    self.assertIn(foreign, ids(view))
                    ids(view)[first['id']]['id'] = foreign
                    refused(view, f'Sek I child {foreign} stands below he-lower-5-g9-5-1, but the group file names it '
                                  'for he-lower-6-g9-6-2$')
                for origin in (s104, 'j10-g9'):
                    reconfigured(lambda config: config['moves'][0].__setitem__('origin', origin))
                    with self.subTest(view=name, case=f'origin {origin}'):
                        refused(cut_view(name), f'names no other configured section as origin: {origin}')
                reconfigured(lambda config: config['moves'][0].__setitem__('destination', s102))
                with self.subTest(view=name, case='destination without the goal'):
                    refused(cut_view(name), 'move of .* disagrees with its owning place')
                reconfigured(lambda config: config['notInOrigin'][cut_view(name)['viewId']].append(goal))
                with self.subTest(view=name, case='stale notInOrigin entry'):
                    refused(cut_view(name), f'Sek I goal {goal} of {first["id"]} stands in its origin he-lower-5-g9-5-1, '
                                            'but the group file lists it under notInOrigin')
                left_out = first['goalIds'][-1]
                reconfigured(lambda config: config['sections']['he-lower-5-g9-5-1'][0]['goalIds'].remove(left_out))
                with self.subTest(view=name, case='regular goal left loose'):
                    refused(cut_view(name), 'regular understanding goals in he-lower-5-g9-5-1 that the Sek I group '
                                            f"file does not place: \\['{left_out}'\\]")
                n.he_seki_groups = configured

            # A partial reference in a move: the logarithm reference aa334054 holds c19d1f8f and 308f19e2 (W3). Listing
            # only c19d1f8f in a move from 10.2 is refused. The tree before the cut is used, because once 10.4 is cut
            # the goal would have to stand there already.
            view = pre_cut('seki-g9')
            reference = next(entry for entry in entries(ids(view)[s102])
                             if entry['goalId'] == 'aa334054-d145-4ece-a796-f5b8159ef76f')
            self.assertEqual(len(n.atoms(reference['goalId'])), 2)
            single = next(atom for atom in n.atoms(reference['goalId']) if atom.startswith('c19d1f8f'))

            def partial(config):
                owner = next(child for child in config['sections'][s102] if single in child['goalIds'])
                owner['goalIds'].remove(single)
                config['sections'][s104][0]['goalIds'].append(single)
                config['moves'].append(dict(origin=s102, destination=s104, goalIds=[single]))
            reconfigured(partial)
            with self.subTest(case='partial reference in a move'):
                refused(view, f'mixed reference in Sek I move: {reference["goalId"]}')
            n.he_seki_groups = configured

            # A task or a card deck alone creates no child: configured as the only goal of a child of 5.1 and placed
            # into 5.1, either is refused.
            for kind, goal_id, home in (('task', task, 'he-lower-7-exercises'), ('deck', deck, 'j10-g9')):
                view = cut_view('seki-g9')
                by_id = ids(view)
                entry = next(child for child in by_id[home]['children'] if child.get('goalId') == goal_id)
                self.assertTrue(n.goal_applies(goal_id, view['scope']))
                by_id[home]['children'].remove(entry)
                by_id['he-lower-5-g9-5-1']['children'].append(entry)
                reconfigured(lambda config: config['sections']['he-lower-5-g9-5-1'].append(
                    dict(id=f'he-lower-5-g9-5-1-{kind}-only', label=kind, goalIds=[goal_id])))
                with self.subTest(case=f'{kind} alone'):
                    n.current_view_id = view['viewId']
                    with self.assertRaisesRegex(ValueError, f'Sek I child he-lower-5-g9-5-1-{kind}-only would hold '
                                                            'only a task or a card deck'):
                        n.group_he_seki(view)
                    n.current_view_id = None
                n.he_seki_groups = configured
        finally:
            n.he_seki_groups = configured
            n.current_view_id = None
            n.full_view_inputs = saved_inputs

    def test_hessian_seki_pure_groups_have_no_hessian_source_row(self):
        # Codex reviews of MQ3 and MQ4, applied to MS: the pure groups (later elective extensions, W4 and W6) are checked
        # against the Hessian source bindings, never against the group file. A row ("Zeile") is a decision or mapping
        # that names the goal itself, not one of its clusters. The lower-stage binding is the one of these sections;
        # the upper-stage binding counts too, because one goal of the sections (f2df01c0 in the direct-proofs child of
        # 9.2) carries only an upper-stage row.
        # The goals are read from the cut views. The other children hold a goal without a row only where a regular goal
        # with a row of the same view needs it, with the one named exception 308f19e2 (W3).
        n = self.normalizer
        base = ROOT / 'curricula/DE/Gymnasium/mapping/DE-HE'
        rows = set()
        for path in (base / 'lower-secondary/hessen_math_lower_secondary_source_extraction_to_canonical_math.review.json',
                     base / 'upper-secondary/hessen_math_upper_secondary_source_extraction_to_canonical_math.review.json'):
            binding = read(path)
            rows |= {goal for decision in binding['decisions'] for goal in decision.get('canonicalGoalIds') or []}
            rows |= {mapping['canonicalGoalId'] for mapping in binding['mappings']}
        lower = read(base / 'lower-secondary/hessen_math_lower_secondary_source_extraction_to_canonical_math.review.json')
        lower_rows = ({goal for decision in lower['decisions'] for goal in decision.get('canonicalGoalIds') or []}
                      | {mapping['canonicalGoalId'] for mapping in lower['mappings']})
        pure = {'he-lower-5-g9-5-1-integer-problem-solving', 'he-lower-5-g9-5-1-secondary-data',
                'he-lower-6-g9-6-1-patterns-dynamics', 'he-lower-6-g9-6-2-intercept-converse',
                'he-lower-6-g9-6-2-reflections-constructing', 'he-lower-7-g9-7-1-interest-tables',
                'he-lower-8-g9-8-1-term-values-ratio-equations', 'he-lower-8-g9-8-1-hyperbola-parabola-deepening',
                'he-lower-8-g9-8-2-tangents-loci', 'he-lower-9-g9-9-2-cube-roots-denominators',
                'he-lower-9-g9-9-2-proof-methods', 'he-lower-10-g9-10-1-root-equations-substitution',
                'he-lower-10-g9-10-1-polynomial-graph-reading', 'he-lower-10-g9-10-3-space-lines'}
        exception = '308f19e2-e202-5300-a2fa-1eaa717f4e73'
        children = {child['id'] for section in n.he_seki_groups['sections'].values() for child in section}

        def understanding(atom):
            return understands(n.goals[atom])

        def requires(atom):
            return set().union(set(), *(n.atoms(goal.split(':')[-1]) for goal in n.goals[atom].get('requires') or []))

        def closure(atom):
            seen, stack = set(), list(requires(atom))
            while stack:
                goal = stack.pop()
                if goal not in seen and goal in n.goals:
                    seen.add(goal)
                    stack.extend(requires(goal))
            return seen

        def regular_by_place(view):
            places = defaultdict(set)

            def visit(nodes, place):
                for node in nodes:
                    if node['kind'] == 'structure':
                        visit(node['children'], node['id'])
                    elif node.get('projectionRole', 'target') != 'prerequisiteOnly':
                        places[place] |= {atom for atom in n.atoms(node['goalId']) if atom in n.goals
                                          and understanding(atom) and n.goal_applies(atom, view['scope'])}
            visit(view['rootNodes'], None)
            return places

        def impurities(places):
            regular = set().union(*places.values())
            needed = set().union(set(), *(closure(atom) for atom in regular if atom in rows))
            found = {}
            for key, goals in places.items():
                if key not in children:
                    continue
                unneeded = {goal for goal in goals if goal not in rows and goal not in needed}
                if key in pure:
                    if goals & rows or goals & needed:
                        found[key] = sorted(goals & (rows | needed))
                elif unneeded:
                    found[key] = sorted(unneeded)
            return found

        found_pure = set()
        for name in ('seki-g9', 'gk-g9', 'lk-g9', 'gk', 'lk'):
            with self.subTest(view=name):
                places = regular_by_place(read(VIEW_DIR / f'de-he-{name}.view.json'))
                found_pure |= pure & set(places)
                for key in pure & set(places):
                    self.assertFalse(places[key] & lower_rows, key)
                self.assertEqual(impurities(places), {} if name in ('gk', 'lk') else
                                 {'he-lower-10-g9-10-2-logarithms-modelling': [exception]})
        self.assertEqual(found_pure, pure)
        # Counter-probes: a goal with a lower-stage row placed into a pure group is found, and so is a goal without a
        # row that nothing needs in a group with rows.
        view = read(VIEW_DIR / 'de-he-seki-g9.view.json')
        places = regular_by_place(view)
        rowed = sorted(places['he-lower-5-g9-5-1-natural-numbers'] & lower_rows)[0]
        places['he-lower-7-g9-7-1-interest-tables'].add(rowed)
        self.assertIn('he-lower-7-g9-7-1-interest-tables', impurities(places))
        self.assertTrue(places['he-lower-7-g9-7-1-interest-tables'] & lower_rows)
        places = regular_by_place(view)
        loner = sorted(places['he-lower-8-g9-8-2-tangents-loci'])[0]
        places['he-lower-8-g9-8-2-tangents-loci'].discard(loner)
        places['he-lower-8-g9-8-2-triangles-circle'].add(loner)
        self.assertEqual(impurities(places).get('he-lower-8-g9-8-2-triangles-circle'), [loner])

    def test_path_closings_check_coverage_before_an_implicit_or_direct_offer(self):
        n = object.__new__(Normalizer)
        n.cache = {}
        n.path_closings = ('task',)
        n.goals = {g: dict(id=g, title=g) for g in ['idea', 'use', 'algebra']}
        n.goals['task'] = dict(title='Task', requires=['use', 'algebra'], examData=dict(coveredGoalIds=['idea', 'use']))
        n.goals['block'] = dict(contains=['idea', 'use', 'task'])
        algebra = dict(kind='goalEntry', goalId='algebra', projectionRole='prerequisiteOnly', acquisitionPlacement=True)
        idea = dict(kind='goalEntry', goalId='idea')
        use = dict(kind='goalEntry', goalId='use')
        task = dict(kind='goalEntry', goalId='task')
        block = dict(kind='canonicalSubtree', goalId='block')

        def place(*items):
            view = dict(viewId='split', scope=dict(stage='SekII'), rootNodes=[structure('unit', 'Unit', list(items))])
            first = n.place_path_closings(view)
            self.assertEqual(n.place_path_closings(copy.deepcopy(first)), first)
            return first['rootNodes'][0]['children']

        self.assertEqual(place(algebra, idea, use), [algebra, idea, use, task])
        self.assertEqual(place(algebra, task, idea, use), [algebra, idea, use, task])
        self.assertEqual(place(algebra, block), [algebra, block])
        self.assertEqual(place(algebra, use), [algebra, use])
        prep = dict(idea, projectionRole='prerequisiteOnly', acquisitionPlacement=True)
        self.assertEqual(place(algebra, prep, use), [algebra, prep, use])
        with self.assertRaisesRegex(ValueError, 'without its full block'):
            place(algebra, prep, block)
        with self.assertRaisesRegex(ValueError, 'missing learning place'):
            place(dict(algebra, acquisitionPlacement=False), idea, use)
        with self.assertRaisesRegex(ValueError, 'repeated closing'):
            place(algebra, block, task)

    def test_logarithm_preparation_keeps_its_published_section_when_both_subjects_need_it(self):
        atom = '3c1d6ce7-099e-4267-9ff2-3d1526209a89'

        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        for region, unit in [('bb', 'j10'), ('be', 'j10'), ('th', 'j9-10')]:
            for course in ('gk', 'lk'):
                with self.subTest(region=region, course=course):
                    view = read(VIEW_DIR / f'de-{region}-sekii-{course}.view.json')
                    section = f'math-acquisition-seki-{unit}-physics-needed-content-{atom}'
                    match, = (s for s in sections(view['rootNodes']) if s['id'] == section)
                    self.assertEqual(self.normalizer.atomic_roles(match['children']), {atom: 'prerequisiteOnly'})
                    self.assertTrue(match['children'][0].get('acquisitionPlacement'))

    def test_path_a_preserves_saved_lower_stage_sections_without_extra_learning_places(self):
        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])

        for region in ('bb', 'be', 'th'):
            with self.subTest(region=region):
                view = read(VIEW_DIR / f'de-{region}-seki.view.json')
                published = self.normalizer.published_excerpts[view['viewId']]
                rows = list(sections(view['rootNodes']))
                by_id = {n['id']: n for n in rows}
                self.assertEqual(len(rows), len(by_id))
                if region == 'th':
                    self.assertEqual(len(published['serialByCanonicalSource']), 33)
                    for source_id, suffix in published['serialByCanonicalSource'].items():
                        unit = by_id[f'math-seki-membership-{source_id}-{suffix}']
                        self.assertEqual(unit['canonicalSourceGoalId'], source_id)
                else:
                    self.assertEqual(len(published['retainedSupports']), 2)
                    for record in published['retainedSupports']:
                        unit = by_id[record['sectionId']]
                        self.assertIn(unit, by_id[record['parentId']]['children'])
                        self.assertEqual(unit['children'], [
                            dict(kind='goalEntry', goalId=g, projectionRole='prerequisiteOnly')
                            for g in record['goalIds']])

    def test_path_a_whole_powers_prepare_roots_before_rational_powers(self):
        view = read(VIEW_DIR / 'de-bw-sekii-gk.view.json')
        queue = list(view['rootNodes'])
        for node in queue:
            queue.extend(node.get('children', []))
        parent, = (n for n in queue if n.get('id') == 'math-acquisition-seki-j9-10')
        prefix = parent['id'] + '-required-foundations-content-'
        groups = {c['id']: c for c in parent['children'] if c['kind'] == 'structure'}
        powers = groups[prefix + '289db903-2831-45ef-afc2-c0619c91d680']
        roots = groups[prefix + '8a0b0baf-c7e6-43df-a470-f56050ecaa46']
        self.assertIn(dict(unit=roots['id'], after=powers['id']), parent['childOrder']['after'])
        self.assertIn('6596405a-9728-41df-9163-53670ec2a937', [c.get('goalId') for c in powers['children']])
        places = [c['goalId'] for c in roots['children'] if c.get('acquisitionPlacement')
                  and c.get('projectionRole') == 'prerequisiteOnly']
        self.assertLess(places.index('68505a32-3b1d-57b2-a495-00b4097eb50d'),
                        places.index('88abc886-cce8-55cf-b86c-eb4ba45a92d7'))

    def test_path_a_product_rule_needs_polynomials_before_combinations(self):
        product = 'cf48c918-f6c1-5429-8da6-14df43f2f550'
        mixed = '3db949bd-3091-5a25-a1a0-c8ff0369db94'
        polynomial = '623cd47f-6f9e-58a7-911c-69e4a8609a27'
        chain = 'ae5010cc-ea8d-5b14-aa4a-b0f2b5846a75'
        exponential = '3a5bf7e5-aacf-4666-b4fa-9868a1e6fcfb'
        self.assertEqual(self.normalizer.goals[product]['requires'], [polynomial])
        self.assertEqual(set(self.normalizer.goals[mixed]['requires']), {product, chain, exponential})
        self.assertIn(polynomial, self.normalizer.prerequisite_closure(mixed))

        # The Physics consumer inherits the new mathematical dependency.
        for course in ('de-bb-lk', 'de-bb-sekii-lk', 'de-be-lk'):
            with self.subTest(course=course):
                view = read(VIEW_DIR / f'{course}.view.json')
                places = authored_places(view, self.normalizer)
                request, = (r for r in self.normalizer.foreign_demands[view['viewId']] if r['goalId'] == product)
                self.assertIn(polynomial, self.normalizer.prerequisite_closure(request['consumerGoalId']))
                for goal, required in ((product, polynomial), (mixed, product), (mixed, chain), (mixed, exponential)):
                    self.assertLessEqual(self.normalizer.placement_rank(places[required]['place']),
                                         self.normalizer.placement_rank(places[goal]['place']))

    def test_path_a_hessian_template_resolves_the_rate_before_checking_unit_order(self):
        n = copy.copy(self.normalizer)
        n.order_conflicts = []
        values = 'c65ecabf-d00b-4e2d-99ae-b64692325ffb'
        average = 'ae20183e-92b5-5521-b8e0-9a8662cf51f5'
        instant = '2143e9e8-b176-545b-b2fa-91bbb6c8cf5c'
        slope = 'b1dcc191-d046-50de-984a-ee5c17157628'
        fields = [structure(f'he-upper-0-e-{i}', f'E.{i}', []) for i in range(1, 8)]
        fields[0]['children'] = [dict(kind='goalEntry', goalId=g) for g in (values, average, slope)]
        fields[1]['children'] = [dict(kind='goalEntry', goalId=instant)]
        phase = structure('e-phase', 'Einführungsphase', fields)
        view = dict(viewId='he-template', scope=dict(jurisdiction='DE-HE', stage='SekII'), rootNodes=[phase])
        n.declare_orders(view)
        self.assertEqual([c['parentId'] for c in n.order_conflicts], ['e-phase'])
        n.group_he_introductory(view)
        n.declare_orders(view)
        self.assertEqual(len(n.order_conflicts), 1, 'The regrouped view must add no further conflict')
        self.assertEqual(n.atomic_roles(fields[0]['children']), {values: 'target'})
        rates, = fields[1]['children']
        self.assertEqual([c['goalId'] for c in rates['children']], [average, instant, slope])
        self.assertEqual(phase['childOrder']['after'], [dict(unit=fields[1]['id'], after=fields[0]['id'])])

    def test_proof_deck_stands_once_behind_all_its_card_goals(self):
        n = self.normalizer
        cards = read(ROOT / 'curricula/DE/Gymnasium/memory-decks/'
                     'de_gymnasium_math_flashcards_proof_number_theory.de.json')['cards']
        origins = {goal for card in cards for goal in card['originGoalIds']}
        self.assertEqual((len(cards), len(origins)), (28, 13))
        self.assertNotIn(PROOF_DECK, n.course_replay().goals)

        def ordered(goal):
            children = n.goals[goal].get('contains') or []
            return [atom for child in children for atom in ordered(child.split(':')[-1])] if children else [goal]

        def regular(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield from regular(node['children'])
                elif node.get('projectionRole', 'target') == 'target':
                    yield from ordered(node['goalId']) if node['kind'] == 'canonicalSubtree' else [node['goalId']]

        with_deck = set()
        for path in VIEW_DIR.glob('*.view.json'):
            view = read(path)
            sequence = [goal for goal in regular(view['rootNodes']) if n.goal_applies(goal, view['scope'])]
            held = origins & set(sequence)
            with self.subTest(view=path.name):
                # Lower-secondary excerpts and a course without any of these goals show no empty deck.
                if view['scope']['stage'] == 'SekI' or not held:
                    self.assertNotIn(PROOF_DECK, sequence)
                    continue
                with_deck.add(path.name)
                self.assertEqual(sequence.count(PROOF_DECK), 1)
                self.assertGreater(sequence.index(PROOF_DECK), max(sequence.index(goal) for goal in held))
        self.assertEqual(len(with_deck), 76)

    def before_path_b(self):
        # Keep the pre-course → first course comparison separate from Path B.
        # Neither the replay cache nor the active catalog may absorb the other.
        from math_course_predecessor import math_course_editions
        n = self.normalizer
        catalog = read(ROOT / 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json')
        prior, _ = math_course_editions(catalog, ROOT)
        first = copy.copy(n)
        later = self.path_b_tasks | self.course_tasks | self.former_tasks | PREVIOUS_Q3.keys()
        first.goals = {k: row for k, row in n.goals.items() if k not in later}
        first.goals.update({row['id']: row for row in prior['goals']})
        first.math_atoms = n.math_atoms - later
        first.parents = parent_index(first.goals)
        first.cache = {}
        first.depth_cache = {}
        first.prerequisite_cache = {}
        return first

    def test_land_course_revision_preserves_preparation_addresses_and_fills_only_new_demand(self):
        n = self.normalizer
        first = self.before_path_b()
        added, retired_by_path = Counter(), Counter()
        prism = '68fb0e78-34f2-5572-8db6-e7f5ebcff70f'
        cavalieri = 'a506fc1d-b784-548f-90c3-5aae1b819b68'
        units = 'bb4569bc-01ac-5bf9-8c85-05df42d70698'
        check = 'f4df008d-fcd4-5ba3-821b-2ee8bd8a1180'
        orientation = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
        fixtures = [p for p in VIEW_DIR.glob('*.view.json') if not p.name.startswith('de-de-')]
        self.assertEqual(len(fixtures), 95)
        additions, removed_orientations, retired = set(), set(), 0
        for path in fixtures:
            with self.subTest(view=path.name):
                view = read(path)
                roles = n.atomic_roles(view['rootNodes'])
                targets = {g for g, role in roles.items() if role == 'target'}
                seeds = {g for g in targets if n.goal_applies(g, view['scope'])}
                seeds.update(row['goalId'] for row in n.foreign_demands.get(view['viewId'], []))

                def support(model):
                    editions = {} if model is n else PREVIOUS_Q3
                    later = set() if model is n else {PROOF_DECK}
                    selected = {editions.get(g, g) for g in seeds - later}
                    regular = {editions.get(g, g) for g in targets - later}
                    return ((selected | {p for g in selected for p in model.prerequisite_closure(g)})
                            & model.math_atoms) - regular

                before, current, live = support(self.before_course), support(first), support(n)
                entries = list(view['rootNodes'])
                for entry in entries:
                    entries.extend(entry.get('children', []))
                active = [entry for entry in entries if entry.get('acquisitionPlacement')]
                self.assertCountEqual([e['goalId'] for e in active], live)
                self.assertTrue(all(e.get('projectionRole') == 'prerequisiteOnly' for e in active))
                added.update(live - current)
                retired_by_path.update(current - live)
                self.assertLessEqual((before | current) - live, {e['goalId'] for e in entries
                    if e.get('projectionRole') == 'prerequisiteOnly' and not e.get('acquisitionPlacement')})
                retired += len(before - current)
                if orientation in before - current:
                    removed_orientations.add(path.name)
                if current - before:
                    additions.add(path.name)
                    if path.name == 'de-bw-seki.view.json':
                        self.assertEqual(current - before, {units})
                        self.assertIn(units, n.goals[check]['requires'])
                        self.assertIn(check, current)
                        following, = (group['children'][i + 1] for group in entries
                                      for i, leaf in enumerate(group.get('children', []))
                                      if leaf.get('goalId') == units and leaf.get('acquisitionPlacement'))
                        self.assertEqual(following, dict(kind='goalEntry', goalId=check,
                                                         projectionRole='prerequisiteOnly', acquisitionPlacement=True))
                        continue
                    self.assertEqual(current - before, {prism})
                    self.assertEqual(n.goals[cavalieri]['requires'], [prism])
                    self.assertIn(cavalieri, seeds)
                    year, = (e for e in entries if e.get('id') == 'math-layout-seki-j7')
                    self.assertEqual(n.atomic_roles([year])[prism], 'prerequisiteOnly')
                    self.assertIn(dict(kind='goalEntry', goalId=prism, projectionRole='prerequisiteOnly',
                                       acquisitionPlacement=True), [leaf for topic in year['children']
                                       for leaf in topic.get('children', [])])
        self.assertEqual(removed_orientations,
                         {f'de-{state}-seki.view.json' for state in ('by', 'hb', 'hh', 'mv', 'ni', 'nw', 'sl', 'sn', 'st', 'th')}
                         | {'de-rp-seki-g8.view.json', 'de-rp-seki-g9.view.json'})
        self.assertEqual(retired - len(removed_orientations), 164)
        self.assertEqual(additions, {f'de-by-{suffix}.view.json' for suffix in ('gk', 'lk', 'seki')}
                         | {'de-bw-seki.view.json'})

        self.assertEqual(added, {
            '122ab909-04ed-572b-a499-754f3bcc8ef0': 1,  # Grundlegende
            '2a1158e5-d4ca-51d4-860c-f43bd5a86836': 1,  # Ereignisse
            '52e57eb5-7cd1-5df0-a8c6-7b090f097d9f': 1,  # Vierfeldertafeln
            '70efdec0-110c-5564-849b-bc05cfff0f6a': 1,  # Kombinationen
            '935a68e3-b0c5-5a4a-9b2f-ac43007fdd2e': 1,  # Fakultäten
            '976def9e-c81c-5875-9d87-a1024318ce48': 4,  # Raumgerade am Punkt spiegeln (Hessen LK)
            'c3b9c561-dd83-5903-9ec6-49c7f51bafd5': 1,  # Bedingte
            'd711bc18-c27c-4739-8289-edac53dc8ba3': 5,  # Zufallsgrößen
            'd81bc960-4eff-5c87-90b8-fec8e1cb8b3a': 3,  # Binomialkoeffizienten
            # The Bavarian advanced course compares strategies of proof, and one of them is this one (27 December 2026).
            '740ab443-776a-5c7a-8f1d-2b0b59a5ed32': 2,  # Umkehrung und Kontraposition
            '81527aac-1abf-588d-acae-b82a86564b06': 2,  # Beweis durch Kontraposition
            # Grades 5 to 10 name the skills their lessons use (24 and 25 December 2026).
            '0bd7dc9b-c7f9-52e6-b374-a019edfd821c': 32,  # Rechteckfläche
            '4acca6ef-5344-4dd1-b53d-506907573cf7': 32,  # Nullstellen linearer Funktionen
            '4dbb8e8e-c0b5-5d51-8897-0024d77e8602': 32,  # Kreisumfänge und Bogenlängen
            '74dc4b0d-a167-564c-bdc1-5cf510aee280': 5,  # Terme ausmultiplizieren
            '96c55cb6-d2c7-5145-8567-b5f570f55a8a': 7,  # Terme faktorisieren
            '97b3232d-b89f-48b8-9fa1-7a25a1bdbb3d': 1,  # Sinus und Kosinus am Einheitskreis im Gradmaß
            'ae772695-d55e-4cc5-81bc-6605272759b4': 32,  # Geradengleichungen
            'c823b5a2-82e3-5e22-9c27-c0f41cc5eac6': 31,  # Elementare Körper
            'c8818eae-0c4d-4fa1-9085-04a9c95a668b': 1,  # Sinus und Kosinus am Einheitskreis im Bogenmaß
            'f39c49c7-003b-471a-a33e-6cfea1d7b7b1': 44,  # Tabellen
        })
        # Parallel and perpendicular edges of simple bodies no longer need vectors,
        # so the two Hessian Sek I views lose the chain behind them (24 December 2026).
        # The course of grades 5 to 10 asks for a skill only where the next step uses it. The later goals
        # no longer pull these skills in as preparations (24 and 25 December 2026).
        lower_course = {
            '02013455-72a0-5213-9509-ed77f7ede62b': 35,  # Brüche vergleichen
            '15505229-efec-4d01-8e71-acf15f9c2424': 1,  # Arithmetisches Mittel
            '1a25ef44-f310-4c23-9ba8-44baec60d3b0': 32,  # Unbegrenztheit der natürlichen Zahlen
            '2242c379-ddbb-4f03-8aed-13f49a4674e8': 3,  # Median
            '2ae76eae-799c-463e-9ec9-82327f8209a8': 32,  # Einfache Zählprinzipien
            '3e0c9bce-2528-4cf1-9b1f-c79146b0a5f2': 32,  # Quartile und Boxplots
            '3f4d1340-1fbb-5109-b9c2-08fc61303133': 2,  # Darstellung erstellen und beschriften
            '596345cd-679e-5c7b-955f-e8cb1ec81e96': 32,  # Einfacher Dreisatz
            '71d43fcc-d787-4874-ae4a-2336364e9c0a': 32,  # Grundaufgaben der Prozentrechnung
            '72b6bfa5-8e34-4029-8f85-0277207c485e': 32,  # Prozentangaben in Texten
            'acbb7e26-f85f-405b-a3e5-affa6add6711': 32,  # Diagramme kritisch interpretieren
            'b5de0574-93ed-409c-80ee-312211420cd6': 35,  # Knobelaufgaben mit ganzen Zahlen
            'b819973b-4cad-48a4-9f7e-f74b5e75ea6c': 32,  # Datenverteilungen vergleichen
            'bc1a4cba-a8a8-5e59-9f3f-1e8fe7918004': 32,  # Daten aus Sekundärquellen
        }
        self.assertEqual(retired_by_path, lower_course | {key: 2 for key in (
            '2713980f-75d2-5455-a8cb-bcd3888c49a0',  # Analysisgrundlagen in Q1: products with e^x now name what they use
            '3b6fa042-af1e-5c48-a9d0-798a2ab876d0',  # Betrag in der Ebene
            '50eb5156-5046-5887-80dc-3128c5f8cbd6',  # Längen und Winkel einfacher Körper
            '68d4faef-1a56-5898-9c31-80b7d5d2e430',  # Abstand zweier Punkte im Raum
            '69eda7f9-1898-5220-932d-e7bec839b7af',  # Streckenlängen im Raum
            '9460c3ff-e72d-4107-bc73-087d217200aa',  # Skalarprodukt und Orthogonalität
            'be0e8715-3c3a-5ffb-937a-0b6bce4f01d8',  # Vektoren im Raum
            'bffb05f4-9887-54d8-99f0-5ec670e8e04c',  # Rechnen mit ebenen Vektoren
            'fb7a4fa0-03b5-53b4-bd86-608480b748a1',  # Betrag im Raum
        )})
        # The two counting skills still prepare the hypergeometric model.
        unordered = '1b67aeb4-2a55-531f-94da-283b4e3df5f1'
        self.assertIn(unordered, n.goals['1462c189-8679-5f32-bf58-6e81e99e4635']['requires'])
        self.assertNotIn(unordered, n.prerequisite_closure('0408ac7f-0530-5de5-b248-cf581c9b5a17'))

    def test_path_b_preparation_chain_moves_with_first_use_only(self):
        n = copy.copy(self.normalizer)
        n.moves = []
        n.changed_demands = {'consumer'}
        n.goals = {key: {'requires': needs} for key, needs in {
            'consumer': ['coefficient'], 'coefficient': ['counting'], 'counting': [], 'later': [],
        }.items()}
        consumer = dict(kind='goalEntry', goalId='consumer')
        coefficient, counting = (dict(kind='goalEntry', goalId=key, projectionRole='prerequisiteOnly',
                                      acquisitionPlacement=True) for key in ('coefficient', 'counting'))
        later = dict(kind='goalEntry', goalId='later')
        lower = structure('s1', 'Jahrgangsstufen 9/10', [coefficient, consumer])
        upper = structure('s2', 'Qualifikationsphase', [later, counting])
        view = dict(viewId='sample', rootNodes=[structure('i', 'Sekundarstufe I', [lower]),
                                                structure('ii', 'Sekundarstufe II', [upper])])
        for _ in range(2):
            n.place_earlier(view, set(n.goals), {'consumer', 'later'}, {'coefficient', 'counting'})
            self.assertEqual(lower['children'], [counting, coefficient, consumer])
            self.assertEqual(upper['children'], [later])
            self.assertEqual([(r['goalId'], r['requiredBy']) for r in n.moves], [('counting', 'coefficient')])
            self.assertEqual(counting['projectionRole'], 'prerequisiteOnly')

    def test_a_section_the_other_course_keeps_does_not_move_with_its_last_goal(self):
        """GK holds a second goal in the section, so LK advances only the goal and leaves a reference."""
        n = copy.copy(self.normalizer)
        n.moves = []
        n.changed_demands = {'consumer'}
        n.goals = {'consumer': {'requires': ['skill']}, 'skill': {'requires': []}, 'gkOnly': {}, 'later': {}}
        def course(*held):
            place = lambda key: dict(kind='goalEntry', goalId=key, projectionRole='prerequisiteOnly', acquisitionPlacement=True)
            return [structure('i', 'Sekundarstufe I', [
                structure('s1', 'Jahrgangsstufen 7/8', [dict(kind='goalEntry', goalId='consumer')]),
                structure('s2', 'Jahrgangsstufen 9/10', [structure('topic', 'Gleichungen', [place(key) for key in held]),
                                                         dict(kind='goalEntry', goalId='later')])])]
        for partner, stays in ((('skill', 'gkOnly'), True), (('skill',), False)):
            with self.subTest(partner=partner):
                view = dict(viewId='sample-lk', rootNodes=course('skill'))
                n.full_view_inputs = {'sample-gk': dict(rootNodes=course(*partner)),
                                      'sample-lk': dict(rootNodes=course('skill'))}
                for _ in range(2):
                    n.place_earlier(view, set(n.goals), {'consumer', 'later'}, {'skill'})
                    lower, upper = view['rootNodes'][0]['children']
                    self.assertEqual([c.get('id', c.get('goalId')) for c in lower['children']],
                                     ['skill' if stays else 'topic', 'consumer'])
                    self.assertEqual([c.get('id', c.get('goalId')) for c in upper['children']],
                                     ['topic', 'later'] if stays else ['later'])
                    if stays:
                        self.assertEqual(upper['children'][0]['children'],
                                         [dict(kind='goalEntry', goalId='skill', projectionRole='prerequisiteOnly')])

    def test_a_repeated_advance_leaves_no_second_reference(self):
        """Each run places a new preparation late and advances it. The former entry must not pile up."""
        n = copy.copy(self.normalizer)
        n.moves = []
        n.changed_demands = {'consumer'}
        n.goals = {'consumer': {'requires': ['skill']}, 'skill': {'requires': []}, 'other': {}, 'later': {}}
        passive = dict(kind='goalEntry', goalId='skill', projectionRole='prerequisiteOnly')
        other = dict(kind='goalEntry', goalId='other', projectionRole='prerequisiteOnly')
        for wrap in (lambda entry: entry, lambda entry: structure('topic', 'Kreis', [entry])):
            with self.subTest(section=wrap(passive)['kind']):
                placed = wrap({**passive, 'acquisitionPlacement': True})
                consumer = dict(kind='goalEntry', goalId='consumer')
                lower = structure('s1', 'Jahrgangsstufen 5/6', [wrap(dict(passive)), other, wrap(dict(passive)), consumer])
                kept = structure('elsewhere', 'Prüfungen', [dict(passive), dict(kind='goalEntry', goalId='later')])
                upper = structure('s2', 'Jahrgangsstufe 7', [placed, kept])
                view = dict(viewId='sample', rootNodes=[structure('i', 'Sekundarstufe I', [lower, upper])])
                n.place_earlier(view, set(n.goals), {'consumer', 'later'}, {'skill'})
                self.assertEqual(lower['children'], [other, placed, consumer])
                self.assertEqual(upper['children'], [kept])
                self.assertEqual(kept['children'][0], passive)

    def test_advancing_a_single_skill_keeps_its_section_and_distinguishes_its_topic(self):
        coefficient = 'd81bc960-4eff-5c87-90b8-fec8e1cb8b3a'
        n = copy.copy(self.normalizer)
        n.moves = []
        n.changed_demands = {'consumer'}
        n.goals = {coefficient: {}, 'consumer': {'requires': [coefficient]}, 'later': {}}
        for title in ('Stochastik', 'Kombinatorik'):
            with self.subTest(title=title):
                entry = dict(kind='goalEntry', goalId=coefficient)
                section = structure('saved', title, [entry])
                consumer = dict(kind='goalEntry', goalId='consumer')
                topic = structure('topic', 'Stochastik', [consumer])
                lower = structure('s1', 'Jahrgangsstufen 9/10', [topic])
                upper = structure('s2', 'Qualifikationsphase', [section, dict(kind='goalEntry', goalId='later')])
                view = dict(viewId='sample', rootNodes=[structure('i', 'Sekundarstufe I', [lower]),
                                                       structure('ii', 'Sekundarstufe II', [upper])])
                if title == 'Stochastik':
                    with patch.object(n, 'single_skill_topic_labels', {}):
                        with self.assertRaisesRegex(ValueError, coefficient):
                            n.place_earlier(view, set(n.goals), set(n.goals), set())
                n.place_earlier(view, set(n.goals), set(n.goals), set())
                self.assertEqual(topic['children'], [section, consumer])
                expected = 'Was der Binomialkoeffizient zählt' if title == 'Stochastik' else title
                self.assertEqual(section, structure('saved', expected, [entry]))

    def test_all_live_mathematics_views_are_normalized(self):
        paths = sorted((ROOT / 'curricula/DE/Gymnasium/composition-views/mathematik').glob('*.view.json'))
        self.assertEqual(len(paths), 100)
        self.normalizer.order_conflicts = []
        self.normalizer.learning_window_conflicts = []
        # As in main(): a course view is read beside the view of the other course.
        self.normalizer.full_view_inputs.update({value['viewId']: value for value in map(read, paths)})
        for path in paths:
            with self.subTest(path=path.name):
                value = read(path)
                self.assertEqual(value.get('$schema'), SCHEMA)
                self.assertEqual(value.get('viewFormatVersion'), '1.2')
                self.assertEqual(self.normalizer.normalize(value), value)
                roles = self.normalizer.atomic_roles(value['rootNodes'])
                self.assertTrue((Q3_ASSESSMENT_EDITIONS.keys() | self.former_tasks).isdisjoint(roles))
                advanced = path.name in ('de-de-lk.view.json', 'de-de-sekii-lk.view.json')
                self.assertIsNone(roles.get(HARMONIC_TASK))
                national_upper = path.name in ('de-de-lk.view.json', 'de-de-sekii-lk.view.json',
                                               'de-de-gk.view.json', 'de-de-sekii-gk.view.json')
                national_lower = path.name in ('de-de-lk.view.json', 'de-de-gk.view.json', 'de-de-seki.view.json')
                for task in self.path_b_tasks | self.course_tasks:
                    offered = (path.name in self.papers[task] if task in self.papers else
                               advanced if task in self.advanced_tasks else
                               national_lower if task in self.lower_tasks else
                               national_upper and task not in self.withdrawn)
                    self.assertEqual(roles.get(task), 'target' if offered else None, task)
                withdrawn = self.withdrawn if path.name.startswith('de-de-') else set()
                self.assertTrue(withdrawn.isdisjoint(roles))
                self.assertEqual(len(set(self.normalizer.path_closings)), 10)
                for task in self.normalizer.path_closings:
                    covered = self.normalizer.goals[task]['examData']['coveredGoalIds']
                    self.assertTrue(covered)
                    full = task not in withdrawn and all(
                        roles.get(g) == 'target' and self.normalizer.goal_applies(g, value['scope']) for g in covered)
                    self.assertEqual(roles.get(task), 'target' if full else None, task)
        self.assertEqual(self.normalizer.learning_window_conflicts, [], 'Every selected preparation must fit its actual demand window')
        self.assertEqual(self.normalizer.order_conflicts, [], 'All 100 authored views must have learnable contiguous sibling units')

    def test_duration_inputs_are_independent_and_current(self):
        policy = read(ROOT / 'app/scripts/config/math-duration-stage-placement-policy.json')
        self.assertEqual(len(policy['baseViews']), 6)
        for filename, baseline in policy['baseViews'].items():
            with self.subTest(filename=filename):
                actual = read(ROOT / 'curricula/DE/Gymnasium/composition-views/mathematik' / filename)
                self.assertEqual(self.normalizer.normalize(baseline), actual)


if __name__ == '__main__':
    unittest.main()
