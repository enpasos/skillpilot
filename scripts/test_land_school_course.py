#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Contracts of the courses of the Länder that are compiled from the building blocks of the common course."""
import unittest
from functools import cache

from canonical_school_course import CATALOG, SUBJECTS, catalog_path, course_file, read, subject_of
from land_school_course import BOTH_COURSES, LandCourses, joint_order, views

COMPILED = [s for s in SUBJECTS if course_file(s).get('landsTakeWholeBlocks') is True]


def leaves(node, path=()):
    if node['kind'] == 'structure':
        for child in node['children']:
            yield from leaves(child, (*path, node['id']))
    else:
        yield node, path


@cache
def courses(subject):
    return LandCourses(subject, read(catalog_path(subject)))


@cache
def compiled(subject):
    return dict(views(subject))


class LandSchoolCourseTest(unittest.TestCase):
    def each_view(self, check):
        for subject in COMPILED:
            for path, view in compiled(subject).items():
                with self.subTest(view=path.name):
                    rows = {row['goalId']: (row, above) for row, above in leaves(view['rootNodes'][0])}
                    check(courses(subject), path, view, rows)

    def test_a_subject_is_compiled(self):
        self.assertTrue(COMPILED)

    def test_a_view_belongs_to_the_subject_with_the_longest_word(self):
        self.assertEqual(subject_of('de-he-gym-economics-gk'), 'wirtschaft')
        self.assertEqual(subject_of('de-he-gym-politics-economics-gk'), 'politik-und-wirtschaft')
        self.assertEqual(subject_of('de-de-gym-seki-politics-economics'), 'politik-und-wirtschaft')

    def test_the_stored_courses_are_compiled_and_complete(self):
        for subject in COMPILED:
            stored = {p for p in (CATALOG.parent / 'composition-views' / subject).glob('*.view.json') if not p.name.startswith('de-de-')}
            self.assertEqual(stored, set(compiled(subject)))

        def check(source, path, view, rows):
            self.assertEqual(read(path), view)

        self.each_view(check)

    def test_both_courses_of_a_land_can_be_joined(self):
        def course(track, order):
            sections = [{'kind': 'structure', 'id': key, 'children': []} for key in order]
            return {'viewId': f'de-xx-gym-subject-{track}', 'rootNodes': [
                {'kind': 'structure', 'id': f'subject-sekii-{track}', 'children': sections,
                 'childOrder': {'after': [{'unit': order[1], 'after': order[0]}]}}]}

        joint_order(course('gk', ('trade', 'money')), course('lk', ('trade', 'money')))
        with self.assertRaisesRegex(ValueError, 'against each other'):
            joint_order(course('gk', ('trade', 'money')), course('lk', ('money', 'trade')))

    def test_every_official_row_with_a_goal_has_a_target(self):
        def check(source, path, view, rows):
            scope = view['scope']
            targets = {g for g, (row, _) in rows.items() if row.get('projectionRole') != 'prerequisiteOnly'}
            for stage, level, named in source.rows[scope['jurisdiction']]:
                here = (scope['stage'] != 'SekII' if stage == 'SekI' else scope['stage'] != 'SekI'
                        and level in (scope['courseProfile'], *BOTH_COURSES))
                if here and named:
                    self.assertTrue(named & targets, sorted(named))

        self.each_view(check)

    def test_a_land_takes_whole_blocks_and_adds_no_demand_of_its_own(self):
        def check(source, path, view, rows):
            scope = view['scope']
            named = source.demanded(scope['jurisdiction'], scope['stage'], scope.get('courseProfile', ''))
            taken = {source.course.owner[g] for g in named if g in source.course.owner}
            for goal, (row, path) in rows.items():
                regular = row.get('projectionRole') != 'prerequisiteOnly'
                block = source.course.owner.get(goal)
                if block in taken:
                    self.assertEqual(path[-1], block)
                    self.assertEqual(regular, goal in named or goal == source.course.blocks[block].get('taskId'), goal)
                elif goal not in named and regular:
                    # Only the opening, an earlier task or a card deck is a target without an official row.
                    data = source.goals[goal]
                    self.assertTrue(goal in source.opening or data.get('examData') or data['extendedData'].get('vocabularySource'), goal)
            for block in taken:
                self.assertLessEqual({g for g, owner in source.course.owner.items() if owner == block and g in source.goals}, rows.keys())

        self.each_view(check)

    def test_everything_a_step_builds_on_comes_first(self):
        def check(source, path, view, rows):
            order = {goal: i for i, goal in enumerate(rows)}
            self.assertEqual(len(order), sum(1 for _ in leaves(view['rootNodes'][0])))
            for goal in order:
                for earlier in source.course.requires[goal]:
                    self.assertLess(order[earlier], order[goal])

        self.each_view(check)

    def test_an_earlier_task_belongs_to_the_course_and_assesses_a_target(self):
        def check(source, path, view, rows):
            scope = view['scope']
            targets = {g for g, (row, _) in rows.items() if row.get('projectionRole') != 'prerequisiteOnly'}
            for task in targets & set(source.earlier_tasks):
                goal = source.goals[task]
                # A task without a course tag fits the basic and the advanced course.
                self.assertTrue(scope.get('courseProfile') in goal['tags'] or not {'GK', 'LK'} & set(goal['tags']))
                self.assertIn(scope['jurisdiction'], goal['applicability']['jurisdiction'])
                self.assertTrue(targets & set(goal['examData'].get('coveredGoalIds') or goal['requires']) - {task})

        self.each_view(check)


if __name__ == '__main__':
    unittest.main()
