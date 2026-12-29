#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Contracts shared by the national course projections and their source blocks."""
import unittest
from collections import Counter
from copy import deepcopy
from pathlib import Path
from unittest.mock import patch

from canonical_school_course import (CATALOG, CONFIG, LOWER, UPPER, Course, card_origins, catalog_path, course, course_file, deck_container,
                                     ordered, project, read, selected_cards, with_shared_blocks)

SUBJECTS = ('mathematik', 'physik', 'chemie', 'biologie', 'wirtschaft')
DISSOLVED = CATALOG.parents[3] / 'backend/src/main/resources/curriculum-compatibility/dissolved-national-folders.json'


def leaves(node, path=()):
    if node['kind'] == 'structure':
        for child in node['children']:
            yield from leaves(child, (*path, node['id']))
    else:
        yield node, path


def taught_elsewhere():
    """The goals of Economics that a block of Politics and Economics teaches by goals of its own."""
    return [g for b in course_file('politik-und-wirtschaft')['blocks'] for g in b.get('replacesGoalIds', [])]


def structures(nodes):
    for node in nodes:
        if node['kind'] == 'structure':
            yield node
            yield from structures(node['children'])


def views(subject):
    folder = CATALOG.parent / 'composition-views' / subject
    result = {}
    for path in folder.glob('de-de-*.view.json'):
        view = read(path)
        key = view['scope']['stage'], view['scope'].get('courseProfile')
        if key in result:
            raise ValueError(f'{path}: duplicate national course profile')
        result[key] = view
    return result


class CanonicalSchoolCourseTest(unittest.TestCase):
    def test_compiled_profiles_and_first_use(self):
        for subject in SUBJECTS:
            source = course(subject)
            profiles = views(subject)
            self.assertEqual(len(profiles), 5)
            regular = {}
            for key, view in profiles.items():
                with self.subTest(subject=subject, profile=key):
                    self.assertEqual(project(view), view)
                    root, = view['rootNodes']
                    placed, targets = set(), set()
                    for row, path in leaves(root):
                        goal = row['goalId']
                        self.assertNotIn(goal, placed)
                        self.assertFalse(source.requires[goal] - placed, (goal, path))
                        placed.add(goal)
                        if row.get('projectionRole') == 'prerequisiteOnly':
                            self.assertIs(row.get('acquisitionPlacement'), True)
                            self.assertGreaterEqual(len(path), 4, path)
                        else:
                            targets.add(goal)
                        if source.subject + '-q4' in path:
                            self.assertFalse(row.get('acquisitionPlacement'), (goal, path))
                            self.assertNotIn(goal, source.owner, path)
                        if goal in source.owner and goal in targets:
                            self.assertEqual(path[-1], source.owner[goal])
                            block = source.blocks[path[-1]]
                            title = source.goals[goal]['title']
                            if goal == block.get('taskId') and title == block['title']:
                                self.assertEqual(row.get('displayLabel'), 'Abschlussaufgabe · ' + title)
                            self.assertNotEqual(row.get('displayLabel', title), block['title'])
                    self.assertEqual(placed, source.demand(targets))
                    regular[key] = targets
            for profile in ('GK', 'LK'):
                selected = regular['CrossStage', profile]
                self.assertEqual(selected, regular['SekI', None] | regular['SekII', profile])
                levels = 'IEG' if profile == 'GK' else 'IEGLX'
                expected = {g for g, b in source.owner.items()
                            if source.blocks[b]['level'] in levels and g in source.goals}
                self.assertEqual(selected & source.owner.keys(), expected)

    def test_mathematics_precedes_its_first_physics_use(self):
        def terms(view):
            rows = {}
            for step, path in leaves(view['rootNodes'][0]):
                if len(path) < 3:  # Course opening outside the timetable.
                    continue
                term = path[2].rsplit('-', 1)[-1].upper().removeprefix('J')
                rows[step['goalId']] = (LOWER + UPPER).index('frei' if term == 'EXTENSIONS' else term)
            return rows

        # A regular maths goal may appear only as preparation in physics.
        # Compare both placements, including mixed profiles and the common lower stage.
        maths, physics = map(views, ('mathematik', 'physik'))
        for (stage, a), math_view in maths.items():
            first = terms(math_view)
            for (other_stage, b), physics_view in physics.items():
                if stage != other_stage:
                    continue
                with self.subTest(stage=stage, maths=a, physics=b):
                    use = terms(physics_view)
                    shared = first.keys() & use.keys()
                    self.assertTrue(shared)
                    self.assertFalse({g for g in shared if first[g] > use[g]})

    def test_decks_follow_complete_origins_in_each_national_profile(self):
        for subject in SUBJECTS:
            source = course(subject)
            for view in views(subject).values():
                root, = view['rootNodes']
                entries = {row['goalId']: (row, path) for row, path in leaves(root)
                           if row.get('projectionRole') != 'prerequisiteOnly'}
                decks = {d for profile in source.data['decks'].values() for d in profile}
                for goal in entries.keys() & decks:
                    row, path = entries[goal]
                    data = source.goals[goal]['extendedData']
                    cards = read(CATALOG.parent / 'memory-decks' / data['vocabularySource'].rsplit('/', 1)[-1])['cards']
                    origins = {g for card in selected_cards(source.goals[goal], cards) for g in card['originGoalIds']}
                    with self.subTest(view=view['viewId'], deck=goal):
                        # A missing origin can belong to a different profile.
                        # A shared deck spanning stages keeps its original stage.
                        trails = [entries[g][1] for g in origins if g in entries]
                        joint = []
                        if origins and len(trails) == len(origins):
                            for group in zip(*trails):
                                if len(set(group)) != 1:
                                    break
                                joint.append(group[0])
                        if len(joint) > 2:
                            self.assertEqual(path, tuple(joint))
                        elif source.data.get('decksTogether') and len(path) == 3:
                            section_id = path[-1]
                            self.assertEqual(section_id, path[1] + '-decks')
                            self.assertGreater(sum(place[-1] == section_id for _, place in entries.values()), 3)
                        else:
                            self.assertEqual(len(path), 2)
                        if goal in source.data.get('deckLabels', {}):
                            self.assertEqual(row['displayLabel'], source.data['deckLabels'][goal])

    def test_deck_shared_by_two_blocks_precedes_the_folder_task(self):
        source = course('physik')
        folder = next(f for f in source.data['folders']['gk'] if f.get('closingTaskId'))
        origins = {source.blocks[b]['goalIds'][0] for b in folder['children']}
        deck = source.data['decks']['sekii-gk'][-1]
        # Model a deck whose prerequisites are the same goals as its origins.
        with (patch.dict(source.requires, {deck: origins}),
              patch('canonical_school_course.card_origins',
                    side_effect=lambda g: origins if g['id'] == deck else card_origins(g))):
            root, = source.project(views('physik')['SekII', 'GK'])['rootNodes']
        direct = [row['goalId'] for row, path in leaves(root) if path[-1] == folder['id']]
        self.assertEqual(direct[-2:], [deck, folder['closingTaskId']])

    def test_extensions_stand_after_the_half_year_they_build_on(self):
        sections = [{'id': 'early', 'title': 'Nach E2', 'titleEn': 'After E2', 'after': 'E2'},
                    {'id': 'late', 'title': 'Nach Q2', 'titleEn': 'After Q2', 'after': 'Q2'},
                    {'id': 'advanced', 'title': 'Nach Q2 im LK', 'titleEn': 'After Q2, advanced', 'after': 'Q2', 'advanced': True}]
        for subject in ('chemie', 'biologie', 'wirtschaft'):
            source = course(subject)
            view = views(subject)['SekII', 'LK']
            data = deepcopy(source.data)
            data['extensionSections'] = sections
            blocks = source.blocks

            def latest(block):
                """The last half-year of the course among everything a block builds on, counted from the goals:
                what they need, and the goals of the blocks that their own block names as earlier."""
                seen, todo = set(), list(blocks[block]['goalIds'])
                while todo:
                    goal = todo.pop()
                    earlier = blocks[source.owner[goal]].get('after', []) if goal in source.owner else []
                    fresh = (source.requires[goal] | {g for b in earlier for g in blocks[b]['goalIds']}) - seen
                    seen |= fresh
                    todo.extend(fresh)
                core = [blocks[source.owner[g]] for g in seen if g in source.owner and blocks[source.owner[g]]['term'] in UPPER[:-1]]
                return max(((UPPER.index(b['term']), b['level'] == 'L') for b in core), default=(0, False))

            def places(current):
                root, = Course(current, source.goals).project(view)['rootNodes']
                return {source.owner[row['goalId']]: path for row, path in leaves(root)
                        if source.owner.get(row['goalId']) and blocks[source.owner[row['goalId']]]['term'] == 'frei'
                        and row.get('projectionRole') != 'prerequisiteOnly'}

            before, after = places({k: v for k, v in data.items() if k != 'extensionSections'}), places(data)
            self.assertEqual(before.keys(), after.keys())
            self.assertTrue(after)
            starts = [(UPPER.index('E2'), False), (UPPER.index('Q2'), False), (UPPER.index('Q2'), True)]
            together = {}
            for block, path in before.items():
                # Everything below "extensions" belongs together: a folder with its blocks, or the block alone.
                together.setdefault(path[3] if len(path) > 3 else block, []).append(block)
            for group in together.values():
                last = max(map(latest, group))
                expected = sections[max(0, sum(s <= last for s in starts) - 1)]['id']
                for block in group:
                    with self.subTest(subject=subject, block=blocks[block]['title']):
                        self.assertEqual(after[block], (*before[block][:3], expected, *before[block][3:]))
            with self.assertRaisesRegex(ValueError, 'ascending'):
                places({**data, 'extensionSections': sections[::-1]})

    def test_an_incomplete_deck_has_no_local_home(self):
        section = {'kind': 'structure', 'children': [{'kind': 'goalEntry', 'goalId': 'a'}]}
        self.assertIs(deck_container([section], {'a'}), section)
        self.assertIsNone(deck_container([section], {'a', 'missing'}))
        self.assertIsNone(deck_container([section], set()))

    def test_invalid_assignments(self):
        for subject in SUBJECTS:
            source = course(subject)
            def changed(level):
                data = deepcopy(source.data)
                return data, next(b for b in data['blocks'] if b['level'] == level)
            data, block = changed('G')
            block['term'] = 'Q4'
            with self.assertRaisesRegex(ValueError, 'conflicting time'):
                Course(data, source.goals)
            data, block = changed('G')
            block['after'] = [next(b['id'] for b in data['blocks'] if b['level'] == 'X')]
            with self.assertRaisesRegex(ValueError, 'too late'):
                Course(data, source.goals)
            data, block = changed('I')
            block['plannedGoalIds'] = [block['goalIds'][0]]
            with self.assertRaisesRegex(ValueError, 'planned goals'):
                Course(data, source.goals)
            data = deepcopy(source.data)
            block = next(b for b in data['blocks'] if b.get('taskId'))
            task = source.goals[block['taskId']]
            bad = {**task, 'examData': {**task['examData'], 'coveredGoalIds': []}}
            with self.assertRaisesRegex(ValueError, 'released exact match'):
                Course(data, {**source.goals, block['taskId']: bad})
            view = views(subject)['CrossStage', 'GK']
            with self.assertRaisesRegex(ValueError, 'jurisdiction'):
                project({**view, 'scope': {**view['scope'], 'jurisdiction': 'state'}})

    def test_courses_place_every_goal_and_close_each_folder(self):
        """The views show every goal of the course, so a goal forgotten in the cut would silently leave the subject."""
        for subject in ('chemie', 'biologie', 'wirtschaft'):
            source = course(subject)
            ledger = read(CATALOG.parent / f'quality/goal-book-publication/{subject}.semantic-kinds.json')
            placed = {g for b in source.blocks.values() for g in b['goalIds']}
            current = {row['goalId'] for row in ledger['decisions'] if row['semanticKind'] == 'curricularAtomic'
                       and source.goals[row['goalId']].get('extendedData', {}).get('applicabilityProjection') != 'excluded'}
            if subject == 'wirtschaft':
                replaced = taught_elsewhere()
                self.assertEqual(len(replaced), len(set(replaced)))
                self.assertFalse(placed & set(replaced))
                placed |= set(replaced)
            self.assertEqual(placed, current)
            for name, folders in source.data['folders'].items():
                for folder in folders:
                    with self.subTest(subject=subject, profile=name, folder=folder['title']):
                        self.assertIn(folder['closingBlockId'], folder['children'])
                        self.assertGreaterEqual(len(folder['children']), 2)

    def test_the_politics_cut_names_every_goal_it_leaves_out(self):
        """This cut stands before its new goals, its tasks and its views. Until they follow, it is checked by itself,
        and a dated record names every goal of the subject that has no place in it."""
        subject = 'politik-und-wirtschaft'
        data, catalog = course_file(subject), read(catalog_path(subject))['goals']
        goals = {g['id']: {**g, 'requires': []} for g in [*catalog, *read(catalog_path('wirtschaft'))['goals']]}
        source = Course(with_shared_blocks(data, course_file), goals)
        placed = {g for b in data['blocks'] for g in b.get('goalIds', [])}
        planned = {g for b in data['blocks'] for g in b.get('plannedGoalIds', [])}
        ordinary = {g['id'] for g in catalog if not g.get('contains') and not g.get('examData') and 'memorization' not in g['tags']
                    and g['id'] not in data['openingIds'].values()}
        self.assertLessEqual(placed - planned, ordinary)
        record = (CATALOG.parents[3] / 'docs/dev/m9-politik-und-wirtschaft-lernziele-2026-12-29.md').read_text(encoding='utf-8')
        self.assertEqual([goals[g]['title'] for g in sorted(ordinary - placed) if f'`{g[:8]}`' not in record], [])
        for name, folders in data['folders'].items():
            for folder in folders:
                with self.subTest(profile=name, folder=folder['title']):
                    self.assertIn(folder['closingBlockId'], folder['children'])
                    self.assertGreaterEqual(len(folder['children']), 2)
                    self.assertLessEqual(set(folder['children']), source.blocks.keys() | {f['id'] for f in folders})

    def test_a_requirement_names_goals_of_the_course_or_a_reason(self):
        for subject in ('wirtschaft', 'politik-und-wirtschaft'):
            placed = {g for b in with_shared_blocks(course_file(subject), course_file)['blocks'] for g in b['goalIds']}
            for row in read(CONFIG / f'canonical-course-{subject}.requirements.json')['requirements']:
                with self.subTest(subject=subject, requirement=row['id']):
                    self.assertTrue(row['goalIds'] or row.get('reason'))
                    self.assertLessEqual(set(row['goalIds']), placed)

    def test_a_task_needs_goals_of_other_blocks_only_where_it_closes_their_folder(self):
        source = course('mathematik')
        def blocks(folder):
            return {b for child in folder['children'] for b in ([child] if isinstance(child, str) else blocks(child))}
        owner = {goal: block['id'] for block in source.data['blocks'] for goal in block['goalIds']}
        closes = {block['taskId']: block['id'] for block in source.data['blocks'] if block.get('taskId')}
        rows = [row for row in read(CONFIG / 'mathematics-course-tasks.json')['tasks']
                if row.get('alsoRequires') and not row.get('replacedBy')]
        self.assertTrue(rows)
        # Three extensions use a rule that some Länder teach after the goals themselves. The goals cannot require it there,
        # so the task of the course without a Land does: substitution and bell curves the chain rule, improper integrals
        # the integration by substitution.
        chain_rule, substitution = 'b82ce573-cdd7-5cca-bc64-02bf6f5200fe', '0620c886-3b2a-5121-a484-1f50a7eb89d7'
        rule = {substitution: {chain_rule}, '5bbe31a1-2343-5eb5-9515-a40f1b3733ed': {substitution},
                'a74d41ba-8229-5e09-8c73-ed76fdc497ab': {chain_rule}}
        for row in rows:
            block = closes[row['goalId']]
            others = {b for folders in source.data['folders'].values() for folder in folders
                      if folder['closingBlockId'] == block for b in blocks(folder)} - {block} | rule.get(block, set())
            with self.subTest(source.blocks[block]['title']):
                self.assertLessEqual({owner[goal] for goal in row['alsoRequires']}, others)

    def test_a_dissolved_folder_names_sections_of_its_course(self):
        """The backend reads a stored address of such a folder as these sections (CompositionViewService)."""
        shown = {s: {n['id'] for view in views(s).values() for n in structures(view['rootNodes'])} for s in SUBJECTS}
        for folder, held in read(DISSOLVED).items():
            with self.subTest(folder=held['label']):
                self.assertTrue(held['labelEn'])
                self.assertFalse(any(folder in ids for ids in shown.values()))
                self.assertEqual(sum(set(held['sections']) <= ids for ids in shown.values()), 1)

    def test_a_dissolved_folder_names_sections_of_its_course(self):
        """The backend reads a stored address of such a folder as these sections (CompositionViewService)."""
        shown = {s: {n['id'] for view in views(s).values() for n in structures(view['rootNodes'])} for s in SUBJECTS}
        for folder, held in read(DISSOLVED).items():
            with self.subTest(folder=held['label']):
                self.assertTrue(held['labelEn'])
                self.assertFalse(any(folder in ids for ids in shown.values()))
                self.assertEqual(sum(set(held['sections']) <= ids for ids in shown.values()), 1)

    def test_the_final_paper_closes_the_lower_level(self):
        """Its tasks stand at the end of year 10 in every course that holds this year, and nowhere else.
        By itself the group follows only the blocks its tasks need. With closesTerm it follows every last block of the year."""
        source = course('chemie')
        last = [b for b in source.blocks.values() if b['term'] == '10'][-1]
        goals = {**source.goals, 'final': {**source.goals[last['taskId']], 'id': 'final', 'requires': last['goalIds']}}
        data = deepcopy(source.data)
        row = {'term': '10', 'kind': 'paper', 'profiles': ['gk', 'lk', 'seki'], 'taskIds': ['final']}
        for closes, (stage, _), view in ((c, k, v) for c in (False, True) for k, v in views('chemie').items()):
            data['practice'] = [r for r in data['practice'] if r['kind'] != 'paper'] + [{**row, 'closesTerm': closes}]
            year = next((n for n in structures(Course(data, goals).project(view)['rootNodes']) if n['id'] == 'chemistry-j10'), None)
            with self.subTest(view=view['viewId'], closes=closes):
                self.assertEqual(year is None, stage == 'SekII')
                if year:
                    group = year['children'][-1]
                    self.assertEqual((group['id'], group['label']), ('chemistry-j10-paper', 'Abschlussarbeit'))
                    self.assertEqual([n['goalId'] for n in group['children']], ['final'])
                    edges = [(e['unit'] == group['id'], e['after']) for e in year['childOrder']['after']]
                    ends = {n['id'] for n in year['children'][:-1]} - {prior for closing, prior in edges if not closing}
                    self.assertEqual({prior for closing, prior in edges if closing}, ends if closes else {last['id']})
        for wrong in ({'term': '9'}, {'kind': 'exam'}):
            data['practice'][-1] = {**row, **wrong}
            with self.assertRaisesRegex(ValueError, 'unknown practice'):
                Course(data, goals).project(views('chemie')['SekI', None])

    def test_every_science_card_of_a_course_is_in_exactly_one_of_its_decks(self):
        """Several full decks leave cards out by their tags, so only the selected cards count."""
        for subject in ('chemie', 'biologie', 'wirtschaft'):
            goals = course(subject).goals
            decks = [g for g in goals.values() if g.get('extendedData', {}).get('vocabularySource')]
            folder = CATALOG.parent / 'memory-decks'
            for path in sorted((CATALOG.parent / 'composition-views' / subject).glob('de-de-*.view.json')):
                regular = {n['goalId'] for root in read(path)['rootNodes'] for n, _ in leaves(root)
                           if n.get('projectionRole') != 'prerequisiteOnly'}
                shown, wanted = Counter(), set()
                for deck in decks:
                    source = Path(deck['extendedData']['vocabularySource']).name
                    cards = read(folder / source)['cards']
                    wanted |= {(source, c['id']) for c in cards if regular & set(c['originGoalIds'])}
                    if deck['id'] in regular:
                        shown.update((source, c['id']) for c in selected_cards(deck, cards))
                with self.subTest(view=path.name):
                    self.assertFalse(wanted - shown.keys())
                    self.assertEqual({k for k, n in shown.items() if n > 1}, set())

    def test_no_artificial_chain(self):
        self.assertEqual(ordered(['a', 'b', 'c'], {'c': {'a'}}, 'lesson')[1], [('c', 'a')])
        with self.assertRaisesRegex(ValueError, 'cycle'):
            ordered(['a', 'b'], {'a': {'b'}, 'b': {'a'}}, 'lesson')


if __name__ == '__main__':
    unittest.main()
