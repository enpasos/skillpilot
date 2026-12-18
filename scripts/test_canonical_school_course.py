#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Contracts shared by the national course projections and their source blocks."""
import unittest
from copy import deepcopy

from canonical_school_course import CATALOG, LOWER, UPPER, Course, course, ordered, project, read

SUBJECTS = ('mathematik', 'physik')


def leaves(node, path=()):
    if node['kind'] == 'structure':
        for child in node['children']:
            yield from leaves(child, (*path, node['id']))
    else:
        yield node, path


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
        maths, physics = map(views, SUBJECTS)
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

    def test_no_artificial_chain(self):
        self.assertEqual(ordered(['a', 'b', 'c'], {'c': {'a'}}, 'lesson')[1], [('c', 'a')])
        with self.assertRaisesRegex(ValueError, 'cycle'):
            ordered(['a', 'b'], {'a': {'b'}, 'b': {'a'}}, 'lesson')


if __name__ == '__main__':
    unittest.main()
