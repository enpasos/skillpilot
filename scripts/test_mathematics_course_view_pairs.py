#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Negative producer regressions for the strict Java course-pair boundary."""
from copy import deepcopy
import json
from pathlib import Path
import unittest
from check_mathematics_course_view_pairs import inspect_pair, shared_upper_paths


def unit(identifier, label, children=()):
    return dict(kind='structure', id=identifier, label=label, children=list(children), childOrder={'after': []})


class MathematicsCourseViewPairsTest(unittest.TestCase):
    def pair(self):
        left = dict(viewId='gk', rootNodes=[unit('math-gk-root', 'Mathematik GK', [unit('first', 'Grundlagen'), unit('second', 'Anwendungen')])])
        right = deepcopy(left)
        right['viewId'] = 'lk'
        right['rootNodes'][0].update(id='math-lk-root', label='Mathematik LK')
        return left, right

    def test_course_tokens_are_the_only_identity_alias(self):
        left, right = self.pair()
        self.assertEqual(inspect_pair(left, right), [])
        right['rootNodes'][0]['children'][0]['label'] = 'Andere Grundlagen'
        self.assertTrue(any(issue['kind'] == 'label' for issue in inspect_pair(left, right)))

    def test_shared_metadata_and_parent_path_must_agree(self):
        left, right = self.pair()
        right['rootNodes'][0]['children'][0]['canonicalSourceGoalId'] = 'different-source'
        self.assertTrue(any(issue['kind'] == 'metadata' for issue in inspect_pair(left, right)))
        left, right = self.pair()
        child = right['rootNodes'][0]['children'].pop(0)
        right['rootNodes'][0]['children'][0]['children'].append(child)
        self.assertTrue(any(issue['kind'] == 'path' for issue in inspect_pair(left, right)))

    def test_each_course_can_be_acyclic_while_union_is_invalid(self):
        left, right = self.pair()
        left['rootNodes'][0]['childOrder']['after'] = [dict(unit='second', after='first')]
        right['rootNodes'][0]['childOrder']['after'] = [dict(unit='first', after='second')]
        self.assertTrue(any(issue['kind'] == 'combinedOrderCycle' for issue in inspect_pair(left, right)))


class NationalCourseViewPairsTest(unittest.TestCase):
    def setUp(self):
        root = Path(__file__).resolve().parents[1]
        directory = root / 'curricula/DE/Gymnasium/composition-views/mathematik'
        self.course = json.loads((root / 'scripts/config/canonical-course-mathematik.json').read_bytes())
        self.pair = [json.loads((directory / f'de-de-{track}.view.json').read_bytes()) for track in ('gk', 'lk')]

    def folders(self, key='8c461268-4e9c-5470-b1ac-7f9df606bd88'):
        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])
        for view, path in zip(self.pair, shared_upper_paths(self.course)[key]):
            yield next(node for node in sections(view['rootNodes']) if node['id'] == path[-1])

    def test_only_reviewed_profile_parents_are_equivalent(self):
        self.assertEqual(inspect_pair(*self.pair, 'CrossStage'), [])
        self.assertEqual(len(inspect_pair(*self.pair)), 68)
        for folder in self.folders():
            folder['id'] = 'same-but-wrong'
        self.assertTrue(any(i['kind'] == 'path' for i in inspect_pair(*self.pair, 'CrossStage')))

    def test_missing_block_and_tampered_config_are_rejected(self):
        left, _ = self.folders()
        left['children'].pop()
        self.assertTrue(any(i['kind'] == 'missingSharedBlock' for i in inspect_pair(*self.pair, 'CrossStage')))
        self.course['folders']['gk'][0]['id'] = 'unexpected'
        with self.assertRaisesRegex(ValueError, 'shared national block paths'):
            shared_upper_paths(self.course)

    def test_distinct_folder_ids_do_not_hide_an_order_cycle(self):
        left, right = self.folders()
        a, b = [c['id'] for c in left['children'] if c['kind'] == 'structure'][:2]
        left['childOrder']['after'] = [dict(unit=b, after=a)]
        right['childOrder']['after'] = [dict(unit=a, after=b)]
        self.assertTrue(any(i['kind'] == 'combinedOrderCycle' and i['id'] == 'sharedBlocks'
                            for i in inspect_pair(*self.pair, 'CrossStage')))

    def test_lk_only_step_does_not_hide_a_cycle_between_shared_blocks(self):
        a = '41ac3082-642c-550b-8da7-6a8de8df1171'
        b = '59f270af-af62-542e-91ce-c52dcd119869'
        extra = 'ca710fe1-b73d-50c4-a6f9-599b334bcd6d'
        left, right = self.folders(a)
        left['childOrder']['after'] = [dict(unit=b, after=a)]
        right['childOrder']['after'] = [dict(unit=extra, after=b), dict(unit=a, after=extra)]
        [cycle] = inspect_pair(*self.pair, 'CrossStage')
        self.assertEqual(cycle['kind'], 'combinedOrderCycle')
        self.assertEqual(set(cycle['children']), {a, b, extra})


if __name__ == '__main__':
    unittest.main()
