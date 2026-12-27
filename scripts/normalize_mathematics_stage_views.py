#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Expose source-backed Mathematics stages and explicit topic partial orders.

This is a presentation transform. Canonical prerequisites, source inputs and
reference roles are never edited. Source-extraction mappings take precedence
over canonical phase hints; unallocated source content retains a documented
editorial placement. Run --check to enforce normalization, --write to apply it.
"""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from copy import copy, deepcopy
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
MATH_ORIENTATION = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
COMPLEX_COORDINATES = 'b2fab23f-4b80-5f94-97a8-4e821a1bb642'
COMPLEX_MIXED_TASK = 'a8525adc-fad3-53f5-953f-213bd37b09e8'
COMPLEX_CLOSING_TASKS = ('95445a98-d6c5-53e5-b4d9-b11e8a0ea962', '29a3514b-f2fa-577f-8888-f0bd6f408194')
COMPLEX_OPENING = 'd21d3651-bec2-5511-a63b-379438f8d648'
COMPLEX_TRANSLATION = 'f198e1c7-2c58-4c41-a444-7b3b4040b07e'
TRANSLATION_EXAM = '0908a10d-9b8c-4c09-8e8f-04e236bd2af8'
ROOTS_OF_UNITY = '8e18154d-41d6-592e-ba98-537edad338e8'
ROOTS_OF_UNITY_EXAM = 'd4c44697-d842-4346-be8f-38c3b9a305a4'
CISTERN_TASK = '9cad015d-6dad-5658-bf0e-84529d49dab4'
# Only the two courses without an offered shared Q1 exercise section need
# an explicit place. Each anchor is the last of the two stock skills there.
CISTERN_AFTER = {
    'DE-BY': 'ece68088-71a8-466b-874c-09e6baac19fc',
    'DE-NW': '23c8b5f9-ab35-4071-a3d4-b76a669a0995',
}
VIEW_DIR = ROOT / 'curricula/DE/Gymnasium/composition-views/mathematik'
SCHEMA = 'https://skillpilot.com/schemas/composition-view/v1.2/composition-view.schema.json'


def read(path):
    return json.loads(Path(path).read_text())


def encode(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + '\n'


def structure(identifier, label, children):
    return dict(kind='structure', id=identifier, label=label.replace(' (Bestands-ID)', ''), children=children,
                childOrder={'after': []})


def parent_index(goals):
    parents = defaultdict(list)
    for goal in goals.values():
        for child in goal.get('contains', []):
            parents[child.split(':')[-1]].append(goal['id'])
    return parents


class Normalizer:
    path_closings = ()
    q3_editions = {}

    def __init__(self, root=ROOT, *, before_path_a=None, before_course=False):
        self.root = Path(root)
        if before_course and before_path_a is not None:
            raise ValueError('Select only one Mathematics catalog predecessor')
        self.goals = {}
        self.he_introductory_analysis = read(self.root / 'app/scripts/config/math-he-e-analysis-groups.json')
        self.he_q1_analysis = read(self.root / 'app/scripts/config/math-he-q1-analysis-groups.json')
        self.he_q2_groups = read(self.root / 'app/scripts/config/math-he-q2-groups.json')
        self.he_q3_groups = read(self.root / 'app/scripts/config/math-he-q3-groups.json')
        self.he_q4_groups = read(self.root / 'app/scripts/config/math-he-q4-groups.json')
        self.he_seki_groups = read(self.root / 'app/scripts/config/math-he-seki-groups.json')
        path_review = read(self.root / 'curricula/DE/Gymnasium/quality/learning-units/'
                           'math-physics-learning-flow-20261216-path-a-v1/math-view-catalog-delta.actual.json')
        self.path_closings = tuple(path_review['addedGoalIds'])
        self.published_excerpts = path_review['publishedExcerpts']
        self.path_previous_requires = {row['goalId']: row['previous']['requires'] for row in path_review['changes']
                                       if 'requires' in row['previous']}
        if before_path_a is not None:
            digest = hashlib.sha256(encode(before_path_a).encode()).hexdigest()
            if digest != path_review['previousCatalogSha256WithoutLearningUnits']:
                raise ValueError('Unverified Mathematics duration predecessor')
            self.path_closings = ()
            self.path_previous_requires = {}
        self.math_atoms = set()
        self.course_predecessor = {}
        for path in (self.root / 'curricula/DE/Gymnasium/canonical').glob('*.json'):
            if path.name == 'DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json':
                if before_path_a is not None:
                    goals = before_path_a['goals']
                else:
                    from math_course_predecessor import Q3_ASSESSMENT_EDITIONS, math_course_editions
                    current = read(path)
                    prior, previous = math_course_editions(current, self.root)
                    self.q3_editions = Q3_ASSESSMENT_EDITIONS
                    published = previous['goals']
                    live = {g['id']: g for g in current['goals']}
                    self.changed_demands = {
                        older['id'] for older in prior['goals'] if older.get('requires') != live[older['id']].get('requires')
                    }
                    goals = published if before_course else current['goals']
                    if not before_course:
                        self.course_predecessor = {g['id']: g for g in published}
                        appended = live.keys() - self.course_predecessor.keys()
            else:
                goals = read(path).get('goals', [])
            self.goals.update({g['id']: g for g in goals})
            if 'MATHEMATIK' in path.name:
                self.math_atoms.update(g['id'] for g in goals if not g.get('contains'))
        self.cache = {}
        self.depth_cache = {}
        self.parents = parent_index(self.goals)
        if self.course_predecessor:
            # The archived editions used to belong to Q3. Build the historical
            # parent index from the same graph as its atom and depth caches.
            self.predecessor_goals = self.goals | self.course_predecessor
            self.predecessor_math_atoms = self.math_atoms - appended
            for task in appended:
                del self.predecessor_goals[task]
            self.predecessor_parents = parent_index(self.predecessor_goals)
            self.predecessor_atom_cache = {}
            self.predecessor_depth_cache = {}
            self.predecessor_prerequisite_cache = {}
        self.evidence = defaultdict(lambda: defaultdict(list))
        self.sources = {}
        self.decisions = {}
        self.moves = []
        self.placements = {}
        self.support_places = {}
        self.acquisitions = []
        self.course_preparation_changes = []
        self.order_conflicts = []
        self.acquisition_repairs = []
        self.prerequisite_cache = {}
        self.learning_window_conflicts = []
        foreign_policy = self.root / 'app/scripts/config/math-foreign-acquisition-demand.json'
        successor = self.root / 'app/scripts/config/math-foreign-acquisition-demand-v2.json'
        if successor.exists():
            current = read(successor)
            if current['predecessorSha256'] != hashlib.sha256(foreign_policy.read_bytes()).hexdigest():
                raise ValueError('Stale Mathematics foreign-acquisition predecessor')
        else:
            current = read(foreign_policy) if foreign_policy.exists() else {}
        # Saved Q2 sections depend on the verified predecessor even after the
        # corresponding Physics consumer no longer asks for the chain rule.
        self.previous_foreign_demands = read(foreign_policy)['views'] if successor.exists() else {}
        self.foreign_demands = current.get('views', {})
        planar_policy = self.root / 'app/scripts/config/math-planar-vector-placements.json'
        planar = read(planar_policy) if planar_policy.exists() else {}
        if planar and planar['schemaVersion'] != 1:
            raise ValueError('Unsupported Mathematics planar-vector placement policy')
        self.planar_placements = planar.get('views', {})
        self.planar_goals = set(planar.get('managedGoalIds', []))
        policy_sources = dict(planar.get('sources', {}))
        # Extremum package 1 (9 December 2026): the second-derivative criterion
        # and its own exam use the same reviewed placement mechanism. Its places
        # are merged view by view; the planar-vector policy file stays unchanged.
        extremum_policy = self.root / 'app/scripts/config/math-extremum-placements.json'
        extremum = read(extremum_policy) if extremum_policy.exists() else {}
        if extremum and extremum['schemaVersion'] != 1:
            raise ValueError('Unsupported Mathematics extremum placement policy')
        self.extremum_goals = set(extremum.get('managedGoalIds', []))
        self.published_section_ids = {view_id: plan['publishedSectionIds']
                                      for view_id, plan in extremum.get('views', {}).items()
                                      if 'publishedSectionIds' in plan}
        if extremum:
            if self.extremum_goals & self.planar_goals or set(extremum['sources']) & set(policy_sources):
                raise ValueError('Overlapping Mathematics placement policies')
            policy_sources.update(extremum['sources'])
            self.planar_placements = {view_id: {**plan, 'placements': list(plan['placements'])}
                                      for view_id, plan in self.planar_placements.items()}
            for view_id, plan in extremum['views'].items():
                merged = self.planar_placements.setdefault(view_id, {'placements': []})
                merged['placements'].extend(plan['placements'])
            self.planar_goals |= self.extremum_goals
        for source in policy_sources.values():
            path = source['retainedPath']
            if hashlib.sha256((self.root / path).read_bytes()).hexdigest() != source['sha256']:
                raise ValueError('Stale Mathematics planar-vector source: ' + path)
        for view_id, plan in self.planar_placements.items():
            for placement in plan['placements']:
                source = placement.get('source')
                if source and (source['id'] not in policy_sources or any(
                        key not in policy_sources for key in source.get('supportingSources', []))):
                    raise ValueError('Unknown Mathematics planar-vector witness: ' + view_id)
                if placement.get('deck') and placement['goalId'] in self.planar_goals:
                    raise ValueError('A deck placement cannot be a managed placement: ' + view_id)
                if self.course_predecessor and self.later_deck(placement):
                    raise ValueError('Unknown card deck in a placement: ' + view_id)
        self.preparation_topic_repairs = read(self.root / 'app/scripts/config/math-preparation-topic-repairs.json')['rules']
        topic_labels = read(self.root / 'app/scripts/config/math-single-skill-topic-labels.json')
        self.single_skill_topic_labels = topic_labels['labels']
        self.common_unit_labels = topic_labels.get('unitLabels', {})
        self.common_family_labels = topic_labels.get('familyLabels', {})
        hierarchy = read(self.root / 'app/scripts/config/math-reviewed-topic-hierarchy.json')
        self.reviewed_topic_hierarchy = hierarchy['rules']
        for view_id, ids in hierarchy.get('publishedSectionIds', {}).items():
            published = self.published_section_ids.setdefault(view_id, {})
            if published.keys() & ids.keys():
                raise ValueError(f'Conflicting published section IDs in {view_id}')
            published.update(ids)
        self.reviewed_topic_cuts = read(self.root / 'app/scripts/config/math-reviewed-topic-reference-cuts.json')['rules']
        self.he_h1_placements = read(self.root / 'app/scripts/config/math-he-h1-assessment-placements.json')['views']
        hesse_stage_policy = read(self.root / 'app/scripts/config/math-he-seki-stage-placements.json')
        self.he_upper_stage_goals = {row['goalId'] for row in hesse_stage_policy['upperStageGoals']}
        bremen_policy = read(self.root / 'app/scripts/config/math-bremen-current-stage-placements.json')
        self.bremen_placements = {row['goalId']: row for row in bremen_policy['rows']}
        for path, expected in bremen_policy['sourcePins'].items():
            actual = hashlib.sha256((self.root / path).read_bytes()).hexdigest()
            if actual != expected:
                raise ValueError('Changed Bremen source-time authority: ' + path)
            self.sources[path] = actual
        event_places = read(self.root / 'curricula/DE/Gymnasium/quality/learning-units/'
                            'hessen-mathematik-zugaenge-h5-20261204/retained-event-places.json')
        self.retained_event_places = event_places['views']
        for source in event_places['sources'].values():
            path = source['retainedPath']
            actual = hashlib.sha256((self.root / path).read_bytes()).hexdigest()
            if actual != source['sha256']:
                raise ValueError('Stale H5 event placement source: ' + path)
            self.sources[path] = actual
        authority_manifest = read(self.root / 'app/scripts/config/math-stage-view-authority.manifest.json')
        authority = read(self.root / authority_manifest['baseViewsPath'])['baseViews']
        external = read(self.root / authority_manifest['externalBaseViewsPath'])['baseViews']
        authority.update({name: external[name] for name in authority_manifest['externalBaseViewFiles']})
        if len(authority) != 70:
            raise ValueError('Incomplete Mathematics base-view authoring authority')
        for name, value in authority.items():
            digest = hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
            if digest != authority_manifest['original88CanonicalJsonSha256'][name]:
                raise ValueError('Changed original Mathematics authoring authority: ' + name)
        self.authority_views = {value['viewId']: value for value in authority.values()}
        self.authority_files = authority
        self.full_view_inputs = dict(self.authority_views)
        for path in sorted((self.root / 'curricula/DE/Gymnasium/mapping').glob('DE-*/**/*math*source_extraction*.json')):
            mapping = read(path)
            source_path = mapping.get('sourceExtractionPath')
            if not source_path:
                continue
            source = read(self.root / source_path)
            source_goals = {g['id']: g for g in source.get('sourceGoals', [])}
            state = source.get('jurisdiction', mapping.get('jurisdiction', ''))[-2:]
            self.sources[source_path] = hashlib.sha256((self.root / source_path).read_bytes()).hexdigest()
            self.sources[str(path.relative_to(self.root))] = hashlib.sha256(path.read_bytes()).hexdigest()
            for row in mapping.get('mappings', []):
                original = source_goals.get(row.get('legacyGoalId'))
                goal_id = row.get('canonicalGoalId')
                if not original or goal_id not in self.goals:
                    continue
                tags = original.get('tags', [])
                stage = original.get('stage') or next((t[6:] for t in tags if t.startswith('stage:')), source.get('stage'))
                if stage not in ('SekI', 'SekII'):
                    continue
                unit = self.source_unit(state, stage, original)
                if not unit:
                    continue
                for atom in self.atoms(goal_id):
                    self.evidence[(state, stage)][atom].append(dict(unit=unit, source=source_path,
                        sourceGoalId=original['id'], sourceSpan=original.get('sourceSpan'),
                        topicCode=original.get('topicCode'), mappedCanonicalGoalId=goal_id,
                        canonicalDistance=self.depths(goal_id)[atom],
                        matchType=row.get('matchType'),
                        sourcePhase=original.get('phase'),
                        specialAccess=state == 'TH' and original.get('phase') == '11S',
                        durationModels=[t.split(':', 1)[1] for t in tags if t.startswith('durationModel:')]))

    def atoms(self, goal_id):
        goal_id = goal_id.split(':')[-1]
        if goal_id not in self.cache:
            goal = self.goals.get(goal_id, {})
            children = goal.get('contains', [])
            self.cache[goal_id] = set().union(*(self.atoms(c) for c in children)) if children else {goal_id}
        return self.cache[goal_id]

    def phase(self, goal_id):
        """GLOBAL is not a year; use the nearest authored subject parent.

        E.g. the GLOBAL scalar-product projection definition belongs to its Q2
        scalar-product cluster, not to the default first lower-secondary year.
        """
        original = self.goals.get(goal_id, {})
        if 'Orientation' in original.get('tags', []) and 'phase:SekI' in original.get('tags', []):
            # Editorial entry to the lower stage, not an official year claim.
            # GLOBAL must never fall through to a late upper-stage semester.
            return 'J5'
        primary = original.get('authoringMetadata', {}).get('primaryAssessedGoalId')
        original_phase = original.get('phase') or original.get('dimensionTags', {}).get('phase', '')
        if original.get('nodeKind') == 'exam' and primary in self.goals and primary != goal_id and original_phase in ('', 'GLOBAL'):
            # The explicit assessment binding is a concrete acquisition context.
            # A GLOBAL own assessment must not pull its J9 skill into default J5.
            return self.phase(primary)
        queue = [goal_id]
        seen = set()
        for current in queue:
            if current in seen:
                continue
            seen.add(current)
            goal = self.goals.get(current, {})
            phase = goal.get('phase') or goal.get('dimensionTags', {}).get('phase', '')
            if phase and phase not in ('GLOBAL', 'SekI', 'SekII'):
                return phase
            queue.extend(sorted(self.parents[current]))
        return ''

    def depths(self, goal_id):
        if goal_id not in self.depth_cache:
            distances = {goal_id: 0}
            queue = [goal_id]
            for current in queue:
                for child in self.goals[current].get('contains', []):
                    child = child.split(':')[-1]
                    if child not in distances:
                        distances[child] = distances[current] + 1
                        queue.append(child)
            self.depth_cache[goal_id] = distances
        return self.depth_cache[goal_id]

    def source_evidence(self, state, stage, atom, duration):
        matches = [e for e in self.evidence[(state, stage)].get(atom, [])
                   if (not e['durationModels'] or (duration or 'G9') in e['durationModels'])
                   and not (e.get('matchType') == 'partial' and e['canonicalDistance'] > 0)]
        explicit_duration = [e for e in matches if (duration or 'G9') in e['durationModels']]
        matches = explicit_duration or matches
        if matches:
            distance = min(e['canonicalDistance'] for e in matches)
            matches = [e for e in matches if e['canonicalDistance'] == distance]
        return matches

    def atomic_roles(self, nodes):
        assignments = {}
        def visit(items):
            for node in items:
                if node['kind'] == 'structure':
                    visit(node['children'])
                    continue
                if 'goalId' not in node:
                    raise ValueError('Unexpected non-goal reference')
                role = node.get('projectionRole', 'target')
                queue = [(node['goalId'], 0)]
                seen = set()
                for goal_id, distance in queue:
                    if goal_id in seen:
                        continue
                    seen.add(goal_id)
                    candidate = (2 if node['kind'] == 'goalEntry' else 1, -distance, role == 'target')
                    if candidate > assignments.get(goal_id, ((-1,), None))[0]:
                        assignments[goal_id] = (candidate, role)
                    if node['kind'] == 'canonicalSubtree':
                        queue.extend((c.split(':')[-1], distance + 1) for c in self.goals.get(goal_id, {}).get('contains', []))
        visit(nodes)
        return {g: a[1] for g, a in assignments.items() if not self.goals.get(g, {}).get('contains')}

    def source_unit(self, state, stage, goal):
        tags = goal.get('tags', [])
        if state == 'BE' and stage == 'SekII' and re.fullmatch(r'Q[1-4](?:/[1-4])*', goal.get('phase', '')):
            # Berlin RLP 3.2.2 prints the course-half-year allocation beside
            # the competencies. Its retained extraction uses a phase field,
            # unlike Brandenburg's phase tags. A repeated competency receives
            # one acquisition place in its first named course half-year.
            return 'Q' + min(re.findall(r'[1-4]', goal['phase']))
        for prefix in ('gradeBand:', 'grade:', 'phase:', 'semester:'):
            values = [t[len(prefix):] for t in tags if t.startswith(prefix)]
            if values:
                value = values[0].replace('J', '').replace('_', '/').replace('S', 'Q')
                if value == '5-12':
                    return None
                if value == '11Q':
                    return 'E'
                return 'J' + value.replace('/', '_') if value[0].isdigit() else value.replace('/', '_')
        code = goal.get('topicCode', '')
        if state == 'RP' and stage == 'SekI':
            for tag, unit in [('orientierungsstufe', 'J5_6'), ('klasse7-8', 'J7_8'), ('klasse9-10-msa', 'J9_10')]:
                if 'rpStage:' + tag in tags:
                    return unit
        if state == 'MV' and stage == 'SekI':
            match = re.search(r'-J(5|6|7|8|9|10)(?:-|$)', code)
            return 'J' + match[1] if match else None
        if state == 'NW':
            if stage == 'SekI':
                return next((unit for token, unit in [('ERPROBUNG', 'J5_6'), ('STUFE-1', 'J7_8'), ('STUFE-2', 'J9_10')] if token in code), None)
            return 'E' if '-E-' in code else 'Q' if '-GK-' in code or '-LK-' in code else None
        if state == 'NI' and stage == 'SekII':
            return 'E' if '-E-' in code else 'Q' if '-Q-' in code else None
        if stage == 'SekII' and state in ('BW', 'RP', 'SH', 'HB', 'MV'):
            return None  # the retained source does not prescribe semesters
        return None

    @staticmethod
    def rank(unit):
        if unit.startswith('J'):
            return int(re.match(r'J(\d+)', unit)[1])
        return {'E': 11, 'E1': 11, 'E2': 11, 'Q': 12, 'Q1': 12, 'Q1_Q2': 12, 'Q2': 13,
                'Q3': 14, 'Q3_Q4': 14, 'Q4': 15, 'Abitur': 20}.get(unit, 16)

    def unit(self, atom, state, stage, duration):
        goal = self.goals.get(atom, {})
        phase = self.phase(atom)
        if goal.get('nodeKind') == 'exam' and ('abitur' in goal.get('title', '').lower() or 'abitur' in phase.lower()):
            return 'Abitur'
        matches = self.source_evidence(state, stage, atom, duration)
        if matches:
            unit = min((m['unit'] for m in matches), key=self.rank)
        elif stage == 'SekI':
            year = int(re.search(r'(\d+)', phase)[1]) if re.search(r'\d+', phase) and phase.startswith('J') else 5
            year = min(10, max(5, year))
            if state in ('BW', 'HH', 'TH', 'RP', 'NW'):
                unit = 'J5_6' if year < 7 else 'J7_8' if year < 9 else 'J9_10'
            elif state == 'ST':
                unit = 'J5_6' if year < 7 else 'J7_8' if year < 9 else 'J' + str(year)
            elif state == 'SL':
                unit = 'J5_6' if year < 7 else 'J' + str(year)
            elif state == 'SH':
                unit = 'J5_6' if year < 7 else ('J6_7_8' if duration == 'G8' else 'J7_8_9') if year < 10 else ('J9' if duration == 'G8' else 'J10')
            else:
                unit = 'J' + str(year)
        elif state in ('SN', 'ST', 'TH'):
            unit = 'J11_12'
        elif state == 'BW':
            unit = 'Q'
        elif state == 'HH':
            unit = 'Q1_Q2' if phase in ('E', 'Q1', 'Q2') else 'Q3_Q4'
        elif state in ('BE', 'BB', 'DE', 'HE'):
            unit = phase if phase in ('E', 'Q1', 'Q2', 'Q3', 'Q4') else 'E'
        elif state == 'BY':
            unit = 'J11' if phase == 'E' else 'J12' if phase in ('Q1', 'Q2') else 'J13'
        else:
            unit = 'E' if phase == 'E' else 'Q'
        if state == 'RP' and duration == 'G8' and unit == 'J9_10':
            unit = 'J9'
        retained = getattr(self, 'retained_event_places', {}).get(getattr(self, 'current_view_id', None))
        if retained and retained['goalId'] == atom and retained['stage'] == stage:
            unit = retained['unit']
        self.decisions[(state, stage, duration, atom)] = dict(goalId=atom, state=state, stage=stage,
            durationModel=duration, unit=unit, evidence=matches,
            excludedPartialClusterSourceGoalIds=sorted({e['sourceGoalId'] for e in self.evidence[(state, stage)].get(atom, [])
                if e.get('matchType') == 'partial' and e['canonicalDistance'] > 0}),
            basis=('H5-retained-editorial-placement' if retained and retained['goalId'] == atom and retained['stage'] == stage
                   else 'special-access-editorial-placement' if matches and all(m.get('specialAccess') for m in matches)
                   else 'source-mapping' if matches else 'retained-editorial-placement'))
        return unit

    def nominal_place(self, atom, state, stage, duration):
        if state == 'HB' and stage == 'SekI':
            reviewed = getattr(self, 'bremen_placements', {}).get(atom, {})
            if reviewed.get('decision', '').startswith('J9_'):
                return 'SekI', 'J9'
            if reviewed.get('decision', '').startswith('upper_') or self.phase(atom) == 'J10':
                return 'SekII', 'E'
        return stage, self.unit(atom, state, stage, duration)

    @staticmethod
    def stage(node):
        if node.get('kind') != 'structure':
            return None
        label = node.get('label', '')
        if re.match(r'^Sekundarstufe II(?:\b|\s|\()', label):
            return 'SekII'
        if re.match(r'^Sekundarstufe I(?:\b|\s|\()', label):
            return 'SekI'
        return None

    @staticmethod
    def year_structure(node):
        label = node.get('label', '')
        return node.get('kind') == 'structure' and bool(re.match(
            r'^(?:Jahrgangsstufe|Jahrgangsband|Klassenstufe|Klassen |Orientierungsstufe|Einführungsphase|Qualifikationsphase|Q[1-4](?!\.\d)(?:\b|:)|Abiturprüfung|Semester|E-Phase|Q-Phase|Mathematik: Kursstufe)', label))

    def classify_stage(self, node):
        if node.get('kind') == 'structure':
            values = [self.classify_stage(c) for c in node['children']]
            return 'SekI' if values.count('SekI') >= values.count('SekII') else 'SekII'
        goal = self.goals.get(node.get('goalId'), {})
        phase = self.phase(node.get('goalId'))
        return 'SekI' if phase.startswith('J') and re.match(r'J(?:[5-9]|10)(?:\b|$)', phase) else 'SekII'

    def partition(self, node, state, stage, duration):
        if node.get('projectionRole') == 'prerequisiteOnly':
            goal_id = node.get('goalId')
            if goal_id in self.goals and not self.goals[goal_id].get('contains'):
                place = self.support_places.get(goal_id, self.nominal_place(goal_id, state, stage, duration))
                clone = deepcopy(node)
                # Runtime acquisition templates are explicit atomic goal entries;
                # broad global support declarations remain separate below.
                if self.original_roles.get(goal_id) == 'prerequisiteOnly':
                    clone['kind'] = 'goalEntry'
                return {':'.join(place): [clone]}
            return {'support': [deepcopy(node)]}
        if node['kind'] == 'structure':
            groups = defaultdict(list)
            for child in node['children']:
                for unit, parts in self.partition(child, state, stage, duration).items():
                    groups[unit].extend(parts)
            if self.year_structure(node) or self.stage(node):
                return groups
            result = {}
            for unit, children in groups.items():
                if unit == 'support':
                    result[unit] = children
                else:
                    clone = deepcopy(node)
                    clone['id'] = node['id'] + '-' + unit.lower().replace('_', '-').replace(':', '-')
                    clone['children'] = children
                    clone.pop('childOrder', None)
                    result[unit] = [clone]
            identity = node.get('canonicalSourceGoalId')
            if identity and 'Assessment' in self.goals.get(identity, {}).get('tags', []) and len(result) > 1:
                owner = min((unit for unit in result if unit != 'support'),
                    key=lambda unit: (-len(groups[unit]), self.placement_rank(unit)), default=None)
                for unit, clones in result.items():
                    if unit != owner:
                        for clone in clones:
                            if clone['kind'] == 'structure':
                                clone.pop('canonicalSourceGoalId', None)
                                clone.pop('originalCanonicalSubtree', None)
            return result
        goal_id = node.get('goalId')
        if not goal_id or goal_id not in self.goals:
            raise ValueError(f'Unresolved Mathematics reference {node}')
        atoms = self.atoms(goal_id)
        units = {':'.join(self.placements.get(atom, self.nominal_place(atom, state, stage, duration))) for atom in atoms}
        if node['kind'] == 'goalEntry':
            # A goalEntry on a cluster assigns that cluster only. Expanding it
            # would incorrectly enroll its descendants as new atomic targets.
            return {min(units, key=self.placement_rank): [deepcopy(node)]}
        goal = self.goals[goal_id]
        temporal = self.year_structure(dict(kind='structure', label=goal['title'])) or self.stage(
            dict(kind='structure', label=goal['title']))
        if len(units) == 1 and not temporal:
            return {next(iter(units)): [deepcopy(node)]}
        # Partition the authored contains hierarchy, not its sorted atomic
        # closure. Otherwise a split year silently destroys its subject units
        # and real assessment collections, mixing all tasks with subject atoms.
        by_unit = defaultdict(list)
        for child_id in goal.get('contains', []):
            child = dict(kind='canonicalSubtree', goalId=child_id.split(':')[-1],
                **({'projectionRole': node['projectionRole']} if 'projectionRole' in node else {}))
            for unit, parts in self.partition(child, state, stage, duration).items():
                by_unit[unit].extend(parts)
        if temporal:
            return by_unit
        result = {}
        assessment = 'Assessment' in goal.get('tags', [])
        # A collection has one canonical identity even if one of its existing
        # tasks must be acquired earlier. Its main remaining task group owns
        # the identity; moved task refs retain their own exact goal identities.
        collection_unit = min(by_unit, key=lambda unit: (-sum(len(self.atoms(c['goalId'])) if 'goalId' in c else 1
            for c in by_unit[unit]), self.placement_rank(unit))) if assessment else None
        for unit, children in by_unit.items():
            if unit == 'support':
                result[unit] = children
                continue
            replacement = structure('math-source-' + goal_id + '-' + unit.lower().replace(':', '-').replace('_', '-'),
                                    node.get('displayLabel', goal['title']), children)
            if not assessment or unit == collection_unit:
                replacement['canonicalSourceGoalId'] = goal_id
                replacement['originalCanonicalSubtree'] = deepcopy(node)
            result[unit] = [replacement]
        return result

    def placement_rank(self, key):
        stage, unit = key.split(':') if isinstance(key, str) else key
        return (0 if stage == 'SekI' else 1, self.rank(unit), unit)

    def plan_learning_places(self, stage_nodes, view):
        state = view['scope'].get('jurisdiction', 'DE-DE')[-2:]
        duration = view['scope'].get('durationModel')
        roles = self.atomic_roles(view['rootNodes'])
        self.original_roles = roles
        self.placements = {}
        self.support_places = {}
        def visit(nodes, stage, hint=None):
            for node in nodes:
                if node['kind'] == 'structure':
                    nested_hint = hint
                    if state == 'SH' and duration:
                        nested_hint = next((unit for prefix, unit in [
                            ('sh-jg5-6-', 'J5_6'),
                            ('sh-jg7-9-', 'J6_7_8' if duration == 'G8' else 'J7_8_9'),
                            ('sh-jg10-', 'J9' if duration == 'G8' else 'J10'),
                        ] if node['id'].startswith(prefix)), hint)
                    if nested_hint is None:
                        label = node.get('label', '')
                        year = re.match(r'^Jahrgangsstufe (\d+)\b', label)
                        if year:
                            nested_hint = 'J' + year[1]
                        elif label.startswith('Einführungsphase'):
                            nested_hint = 'E'
                        elif re.match(r'^Q[1-4]\b', label):
                            nested_hint = label[:2]
                    visit(node['children'], stage, nested_hint)
                    continue
                if node.get('projectionRole') == 'prerequisiteOnly':
                    goal_id = node.get('goalId')
                    if goal_id in self.goals and not self.goals[goal_id].get('contains'):
                        self.support_places[goal_id] = (stage, hint) if hint and state != 'HB' else self.nominal_place(goal_id, state, stage, duration)
                    continue
                atoms = {node['goalId']} if node['kind'] == 'goalEntry' else self.atoms(node['goalId'])
                for atom in atoms:
                    if roles.get(atom) != 'target':
                        continue
                    actual_stage = stage
                    phase = self.phase(atom)
                    if stage == 'SekI' and phase in ('E', 'Q1', 'Q2', 'Q3', 'Q4') and (
                            not self.evidence[(state, stage)].get(atom)
                            or (phase == 'Q4' and 'Assessment' in self.goals[atom].get('tags', [])
                                and self.goals[atom].get('nodeKind') != 'exam')):
                        actual_stage = 'SekII'
                        self.moves.append(dict(viewId=view['viewId'], goalId=atom, sourcePlacement=[stage],
                            learningPlacement=[actual_stage], reason='Reused upper-secondary process assessment; prerequisites require upper-secondary acquisition. Source target membership retained.'))
                    place = (actual_stage, hint) if state == 'SH' and duration and hint and actual_stage == stage else self.nominal_place(atom, state, actual_stage, duration)
                    if atom not in self.placements or self.placement_rank(place) < self.placement_rank(self.placements[atom]):
                        self.placements[atom] = place
        for stage, nodes in stage_nodes.items():
            visit(nodes, stage)
        # An examination task of the closing examination unit is moved behind
        # every instructional phase (restore_selected_examination_unit). Its
        # provisional phase place is no learning place, so it pulls none of the
        # goals it requires into an earlier phase.
        examination = self.examination_atoms(view['scope'])
        changed = True
        while changed:
            changed = False
            for dependent in sorted(self.placements):
                if dependent in examination:
                    continue
                place = self.placements[dependent]
                for required in sorted(self.prerequisite_closure(dependent)):
                    previous = self.placements.get(required)
                    if previous and self.placement_rank(previous) > self.placement_rank(place):
                        self.moves.append(dict(viewId=view['viewId'], goalId=required, requiredBy=dependent,
                            sourcePlacement=list(previous), learningPlacement=list(place),
                            reason='Existing canonical prerequisite needed before this target; source membership and role retained.'))
                        self.placements[required] = place
                        changed = True

    def wrap_topics(self, nodes, parent_id):
        result, loose = [], defaultdict(list)
        # A change in the year of study preserves a published section's identity for stored plans.
        published = getattr(self, 'published_section_ids', {}).get(getattr(self, 'current_view_id', None), {})
        for node in nodes:
            if node['kind'] == 'structure':
                result.append(node)
            else:
                goal = self.goals.get(node.get('goalId'), {})
                if goal.get('contains'):
                    generated = parent_id + '-topic-' + node['goalId']
                    result.append(structure(published.get(generated, generated),
                        node.get('displayLabel', goal['title']), [node]))
                elif goal.get('nodeKind') == 'memory' or any(t.lower() in ('motivation', 'orientation') for t in goal.get('tags', [])):
                    result.append(node)
                else:
                    parents = [p for p in self.parents[node['goalId']]
                               if 'root' not in self.goals[p].get('tags', [])
                               and not re.match(r'^(?:Jahrgang|Sekundarstufe|Einführungsphase|Qualifikationsphase)', self.goals[p]['title'])]
                    topic = min(parents, key=lambda p: (len(self.atoms(p)), p)) if parents else node['goalId']
                    loose[topic].append(node)
        for topic, children in sorted(loose.items()):
            generated = parent_id + '-content-' + topic
            # A section added by a later run carries the family's common label at once.
            title = getattr(self, 'common_family_labels', {}).get(topic, self.goals[topic]['title'])
            result.append(structure(published.get(generated, generated), title, children))
        return result

    def sort_topics(self, node, targets):
        if node['kind'] != 'structure':
            if node.get('goalId') not in self.goals:
                return set()
            return ({node['goalId']} if node['kind'] == 'goalEntry' else self.atoms(node['goalId'])) & targets
        children = node['children']
        atoms = [self.sort_topics(child, targets) for child in children]
        owners = {atom: i for i, group in enumerate(atoms) for atom in group}
        incoming = [set() for child in children]
        for i, group in enumerate(atoms):
            for atom in group:
                for required in self.goals[atom].get('requires', []):
                    owner = owners.get(required.split(':')[-1])
                    if owner is not None and owner != i:
                        incoming[i].add(owner)
        ordered = []
        remaining = set(range(len(children)))
        while remaining:
            ready = [i for i in sorted(remaining) if not (incoming[i] & remaining)]
            if not ready:
                # Real group cycles are retained for the independent review;
                # removing an authored after chain never hides prerequisites.
                ordered.extend(sorted(remaining))
                break
            ordered.extend(ready)
            remaining.difference_update(ready)
        node['children'] = [children[i] for i in ordered]
        return set().union(*atoms) if atoms else set()

    @staticmethod
    def label(unit):
        if unit.startswith('J'):
            return ('Jahrgangsstufen ' if '_' in unit else 'Jahrgangsstufe ') + unit[1:].replace('_', '/')
        return {'E': 'Einführungsphase', 'Q': 'Qualifikationsphase',
                'Q1_Q2': 'Semester 1/2', 'Q3_Q4': 'Semester 3/4',
                'Abitur': 'Abiturprüfung'}.get(unit, unit)

    def goal_applies(self, goal_id, scope):
        goal = self.goals[goal_id]
        values = {t.upper() for t in goal.get('tags', [])}
        for entries in goal.get('applicability', {}).values():
            values.update(str(v).upper() for v in entries)
        courses = values & {'GK', 'LK', 'GK+LK'}
        if 'GK+LK' in courses:
            courses.update(('GK', 'LK'))
        course = scope.get('courseProfile')
        bavarian_math_scope = scope.get('jurisdiction') == 'DE-BY' and goal_id in getattr(self, 'math_atoms', set())
        if not bavarian_math_scope and course and courses and not (set(course.split('+')) & courses):
            return False
        durations = values & {'G8', 'G9'}
        if scope.get('durationModel') and durations and scope['durationModel'] not in durations:
            return False
        jurisdictions = {v for v in values if re.fullmatch(r'DE-[A-Z]{2}', v)}
        jurisdiction = scope.get('jurisdiction')
        return not jurisdiction or not jurisdictions or jurisdiction in jurisdictions

    def order_scope(self, view):
        roles = self.atomic_roles(view['rootNodes'])
        seeds = {g for g, role in roles.items()
                 if role == 'target' and self.goal_applies(g, view['scope'])}
        # Reviewed actual Physics consumers authorize conditional own-subject
        # acquisition, including its complete preparation chain. This is order
        # authority only: source target membership is unchanged.
        seeds.update(row['goalId'] for row in getattr(self, 'foreign_demands', {}).get(view['viewId'], []))
        learning = set(seeds)
        queue = list(seeds)
        for atom in queue:
            for reference in self.goals[atom].get('requires', []):
                required = reference.split(':')[-1]
                if required not in learning:
                    learning.add(required)
                    queue.append(required)
        return learning, {g for g, role in roles.items() if role == 'target' and g in learning}

    def declare_orders(self, view, report_conflicts=True):
        self.report_order_conflicts = report_conflicts
        self.order_learning, self.order_targets = self.order_scope(view)
        self.order_view_id = view['viewId']
        for node in view['rootNodes']:
            self.explicit_orders(node)

    def explicit_orders(self, node):
        if node['kind'] != 'structure':
            if node.get('projectionRole') == 'prerequisiteOnly':
                atom = node['goalId']
                return {atom} if node.get('acquisitionPlacement') is True and atom in getattr(self, 'order_learning', {atom}) else set()
            if node.get('goalId') not in self.goals:
                return set()
            atoms = self.atoms(node['goalId']) if node['kind'] == 'canonicalSubtree' else {node['goalId']}
            return atoms & getattr(self, 'order_targets', atoms)
        if node['id'] == 'sek2' and self.stage(node) == 'SekII':
            node['id'] = 'sek-ii'
        groups = []
        for child in node['children']:
            atoms = self.explicit_orders(child)
            if child['kind'] == 'structure':
                groups.append((child['id'], atoms, child['label']))
            else:
                # Canonical references are individual own atoms, not invented
                # contiguous sibling units. Only authored structures are units.
                groups.extend((None, {atom}, self.goals[atom]['title']) for atom in sorted(atoms))
        children = [c for c in node['children'] if c['kind'] == 'structure']
        chronological = (self.stage(node) and all(self.year_structure(c) for c in children)) or (
            bool(children) and all(self.stage(c) for c in children))
        positions = {key: i for i, (key, _, _) in enumerate(groups) if key}
        owners = {atom: i for i, (_, atoms, _) in enumerate(groups) for atom in atoms}
        adjacency = [set() for _ in groups]
        for dependent, (_, atoms, _) in enumerate(groups):
            for atom in atoms:
                for required in self.goals[atom].get('requires', []):
                    prerequisite = owners.get(required.split(':')[-1])
                    if prerequisite is not None and prerequisite != dependent:
                        adjacency[prerequisite].add(dependent)
        chronological_edges = [(positions[a['id']], positions[b['id']])
                               for a, b in zip(children, children[1:])] if chronological else []
        for a, b in chronological_edges:
            adjacency[a].add(b)
        def reachable(start):
            seen, queue = set(), list(adjacency[start])
            while queue:
                current = queue.pop()
                if current not in seen:
                    seen.add(current); queue.extend(adjacency[current])
            return seen
        closure = [reachable(i) for i in range(len(groups))]
        cyclic = [i for i, descendants in enumerate(closure) if i in descendants]
        if cyclic and getattr(self, 'report_order_conflicts', True):
            self.order_conflicts.append(dict(viewId=getattr(self, 'order_view_id', ''),
                parentId=node['id'], children=[groups[i][2] for i in cyclic],
                reason='Grouping is not learnable as contiguous units; no cyclic after is authored.'))
        unit_indices = list(positions.values())
        edges = {(a, b) for a in unit_indices for b in unit_indices if a != b
                 and b in adjacency[a] and a not in closure[b]}
        edges.update(chronological_edges)
        # E3 covers direct atomic demand cuts whose two children are units.
        # Paths through own atoms carry their canonical demand without imposing
        # extra whole-unit completion (the explicit E3 own-atom exception).
        unit_adjacency = {a: {b for source, b in edges if source == a} for a in unit_indices}
        edge_closure = set()
        for a in unit_indices:
            seen, pending = set(), list(unit_adjacency[a])
            while pending:
                b = pending.pop()
                if b not in seen:
                    seen.add(b); pending.extend(unit_adjacency[b])
            edge_closure.update((a, b) for b in seen)
        # E4: only the transitive reduction, never topic array adjacency.
        reduced = {(a, b) for a, b in edge_closure if not any((a, m) in edge_closure and (m, b) in edge_closure
                    for m in unit_indices if m not in (a, b))}
        node['childOrder'] = {'after': [dict(unit=groups[b][0], after=groups[a][0])
            for a, b in sorted(reduced)]}
        return set().union(*(atoms for _, atoms, _ in groups)) if groups else set()

    def repair_fraction_topic(self, view):
        """Keep the two arithmetic steps with their prerequisites/applications.

        Independent content review: the old 'additional competences' group
        separated these intermediate steps from both ends of the same chain.
        """
        structures = {}
        def visit(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    structures[node['id']] = node
                    visit(node['children'])
        visit(view['rootNodes'])
        source, destination = structures.get('j8-additional-competencies'), structures.get('j8-fractions')
        if not source or not destination:
            return
        ids = ['15512e77-31e3-5222-8a6b-84791618e5ce', '76478e47-5ff9-5de1-b601-5e6e436ad855']
        moved = [node for goal_id in ids for node in source['children'] if node.get('goalId') == goal_id]
        if not moved:
            return
        if len(moved) != 2:
            raise ValueError('Incomplete fraction-operation placement repair')
        source['children'] = [node for node in source['children'] if node.get('goalId') not in ids]
        destination['children'][2:2] = moved

    def repair_he_probability_place(self, view):
        """G8 6G.3 explicitly contains Laplace probability; 5G.1 has counts.

        Keep the source target and its role, but do not put its full probability
        comparison in the natural-number unit merely because no place existed.
        """
        if view['viewId'] != 'de-he-gym-seki-math-g8':
            return
        structures = {}
        def collect(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    structures[node['id']] = node
                    collect(node['children'])
        collect(view['rootNodes'])
        origin = structures['he-lower-5-g8-5g-1']
        destination = structures['he-lower-6-g8-6g-3']
        goal = '5a2371fd-74ce-5013-932e-35d3713aeaf7'
        moved = [node for node in origin['children'] if node.get('goalId') == goal]
        origin['children'] = [node for node in origin['children'] if node.get('goalId') != goal]
        destination['children'].extend(moved)

    def ensure_stage_root(self, view):
        stages = [node for node in view['rootNodes'] if self.stage(node)]
        if len(stages) < 2:
            return
        if any(node.get('id') == 'math-root' for node in view['rootNodes']):
            raise ValueError('Stage roots conflict with existing Mathematics wrapper')
        stages.sort(key=lambda node: self.stage(node) == 'SekII')
        wrapper = structure('math-root', 'Mathematik', stages)
        result = []
        inserted = False
        for node in view['rootNodes']:
            if self.stage(node):
                if not inserted:
                    result.append(wrapper); inserted = True
            else:
                result.append(node)
        view['rootNodes'] = result

    def repair_he_lower_stage_targets(self, view):
        """Apply Hessian source decisions before deriving prerequisite acquisition places."""
        if view['scope'].get('jurisdiction') != 'DE-HE':
            return
        lower_topics = {}

        def visit(nodes, stage=None):
            retained = []
            for node in nodes:
                if node['kind'] == 'structure':
                    current_stage = self.stage(node) or stage
                    if current_stage == 'SekI':
                        lower_topics[node['id']] = node
                    children = visit(node['children'], current_stage)
                    if node['children'] and not children:
                        continue
                    node['children'] = children
                elif (stage == 'SekI' and node.get('projectionRole', 'target') == 'target'
                      and node['goalId'] in self.he_upper_stage_goals):
                    continue
                retained.append(node)
            return retained

        view['rootNodes'] = visit(view['rootNodes'])
        if view['viewId'] == 'de-he-gym-seki-math-g9':
            # G9 introduces radians with circles in 9.6 (p. 34) and uses them
            # in periodic models in year 10 (pp. 36, 41).
            origin = lower_topics['he-lower-9-g9-9-6']
            destination = lower_topics['he-lower-10-g9-10-4']
            for child in list(origin['children']):
                if child.get('goalId') == 'cdf49335-cebf-54b4-9f52-50d5badabe2f':
                    origin['children'].remove(child)
                    destination['children'].append(child)

    def repair_he_neutral_preparation(self, view):
        """Retain neutral HE targets while honoring their actual early consumers."""
        if view['viewId'] not in ('de-he-gym-math-gk', 'de-he-gym-math-lk'):
            return
        reviewed = {'f242a3e8-55a3-492e-8354-b81b24cdbb78', 'd668c22d-caeb-5e91-8980-721c931a2bcf',
                    '9278bc5e-a77f-5f72-8636-0d0d3e3d32ae', 'fcfbff12-bd03-52ec-b242-a693212b3d2b',
                    '496f16a0-c031-5753-b988-d6cd3cab595e', '647ec09d-68ae-57db-9ca4-aeb2da4218f1'}
        roles = self.atomic_roles(view['rootNodes'])
        places, refs = {}, {}
        def visit(nodes, parent=None, stage=None, unit=None):
            for node in nodes:
                if node['kind'] == 'structure':
                    next_stage = self.stage(node) or stage
                    next_unit = None if self.stage(node) else unit
                    title = node['label']
                    year = re.match(r'^Jahrgangsstufe (\d+)\b', title)
                    if year:
                        next_unit = 'J' + year[1]
                    elif title.startswith('Einführungsphase'):
                        next_unit = 'E'
                    elif re.match(r'^Q[1-4]\b', title):
                        next_unit = title[:2]
                    visit(node['children'], node, next_stage, next_unit)
                elif node.get('projectionRole') != 'prerequisiteOnly' and stage and unit:
                    values = self.atoms(node['goalId']) if node['kind'] == 'canonicalSubtree' else {node['goalId']}
                    for atom in values:
                        if roles.get(atom) == 'target' and self.goal_applies(atom, view['scope']):
                            places[atom] = (stage, unit, parent)
                    if node.get('goalId') in reviewed:
                        refs[node['goalId']] = (node, parent)
        visit(view['rootNodes'])
        for atom, (reference, origin) in refs.items():
            consumers = [(consumer, place) for consumer, place in places.items()
                         if atom in self.prerequisite_closure(consumer)]
            if not consumers:
                continue
            consumer, place = min(consumers, key=lambda row: (self.placement_rank(row[1][:2]), row[0]))
            if self.placement_rank(place[:2]) >= self.placement_rank(places[atom][:2]):
                continue
            origin['children'].remove(reference)
            place[2]['children'].append(reference)
            self.moves.append(dict(viewId=view['viewId'], goalId=atom, requiredBy=consumer,
                sourcePlacement=list(places[atom][:2]), learningPlacement=list(place[:2]),
                reason='Reviewed neutral HE target preparation follows its earliest actual canonical consumer; source membership and reference role retained.'))
        # KC2024 E.2 explicitly teaches graphical differentiation. The J10
        # canonical task collection is provenance, not an official HE year.
        assessment = '632a3837-7381-5701-9cfa-4ae15ccae8ba'
        found, destination = [], []
        def find(nodes, parent=None):
            for node in nodes:
                if node['kind'] == 'structure':
                    if node['id'] == 'he-upper-0-e-2':
                        destination.append(node)
                    find(node['children'], node)
                elif node.get('goalId') == assessment and node.get('projectionRole') != 'prerequisiteOnly':
                    found.append((node, parent))
        find(view['rootNodes'])
        if found and destination:
            reference, origin = found[0]
            if origin is not destination[0]:
                origin['children'].remove(reference)
                reference.setdefault('placementEvidence', dict(role='canonicalDefault',
                    classification='Existing graphical-derivative assessment at its source-backed preparation',
                    sourceInterpretation='HE KC2024 E.2, p.32: graphical differentiation. The former canonical J10 collection is retained provenance, not an official HE J10 assignment.',
                    references=['canonical-collection:cb20dd6b-c4ff-4a1b-9636-3b3d6ea86aa8',
                        'https://kultus.hessen.de/sites/kultus.hessen.de/files/2024-11/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf']))
                destination[0]['children'].append(reference)
                self.moves.append(dict(viewId=view['viewId'], goalId=assessment,
                    sourcePlacement=['canonical-collection:cb20dd6b-c4ff-4a1b-9636-3b3d6ea86aa8'],
                    learningPlacement=['SekII', 'E'],
                    reason='HE KC2024 E.2 preparation; canonical task collection is not official temporal source membership.'))
        if self.atomic_roles(view['rootNodes']) != roles:
            raise ValueError('Neutral HE preparation changed source membership')

    def prerequisite_closure(self, atom):
        if not hasattr(self, 'prerequisite_cache'):
            self.prerequisite_cache = {}
        if atom not in self.prerequisite_cache:
            seen, pending = set(), [r.split(':')[-1] for r in self.goals[atom].get('requires', [])]
            for current in pending:
                if current not in seen:
                    seen.add(current)
                    pending.extend(r.split(':')[-1] for r in self.goals[current].get('requires', []))
            self.prerequisite_cache[atom] = seen
        return self.prerequisite_cache[atom]

    def integrate_acquisition_contexts(self, view):
        """Do not bundle interleaved topic applications as one foundation unit.

        An intermediate step belongs in its consumer topic, not automatically
        in the topic that teaches its prerequisites. Shared preparation keeps a
        concrete canonical subject grouping. Neither rule changes source roles.
        """
        if not hasattr(self, 'prerequisite_cache'):
            self.prerequisite_cache = {}
            self.acquisition_repairs = []
        self.declare_orders(view, report_conflicts=False)
        # A task of the closing examination unit is no consumer topic: it is
        # moved behind every instructional phase later.
        examination = self.examination_atoms(view['scope'])
        def atoms(node):
            if node['kind'] == 'structure':
                return set().union(*(atoms(child) for child in node['children'])) if node['children'] else set()
            if node.get('projectionRole') == 'prerequisiteOnly':
                return {node['goalId']} & self.order_learning if node.get('acquisitionPlacement') else set()
            values = self.atoms(node['goalId']) if node['kind'] == 'canonicalSubtree' else {node['goalId']}
            return (values & self.order_targets) - examination
        def visit(parent, trail):
            if parent['kind'] != 'structure':
                return
            for child in list(parent['children']):
                visit(child, trail + [parent['id']])
            foundation = next((child for child in parent['children']
                if child.get('id') == parent['id'] + '-required-foundations'), None)
            if foundation is None:
                return
            candidates = []
            def topics(node, depth=0):
                if node['kind'] == 'structure':
                    candidates.append((node, atoms(node), depth))
                    for child in node['children']:
                        topics(child, depth + 1)
            for child in parent['children']:
                if child is not foundation:
                    topics(child)
            contextual_atoms = set().union(*(values for _, values, _ in candidates)) if candidates else set()
            own_atoms = set().union(*(atoms(child) for child in parent['children']
                if child['kind'] != 'structure')) if parent['children'] else set()
            contextual_atoms.update(own_atoms)
            retained = []
            for node in foundation['children']:
                if node['kind'] != 'goalEntry' or node.get('acquisitionPlacement') is not True:
                    retained.append(node)
                    continue
                required = self.prerequisite_closure(node['goalId']) & contextual_atoms
                interleaved = [(topic, values, depth) for topic, values, depth in candidates
                    if required & values and any(node['goalId'] in self.prerequisite_closure(value) for value in values)]
                smallest_interleaved = [item for item in interleaved
                    if not any(other[1] < item[1] for other in interleaved)]
                # A step between two parts of the same topic belongs inside
                # that topic even if it also uses an earlier sibling topic.
                own_consumer = any(node['goalId'] in self.prerequisite_closure(value) for value in own_atoms)
                if own_consumer:
                    destination = parent if not self.year_structure(parent) and not self.stage(parent) else None
                elif len(smallest_interleaved) == 1:
                    destination = smallest_interleaved[0][0]
                else:
                    consumers = [(topic, values, depth) for topic, values, depth in candidates
                        if any(node['goalId'] in self.prerequisite_closure(value) for value in values)]
                    smallest = [item for item in consumers
                        if not any(other[1] < item[1] for other in consumers)]
                    destination = smallest[0][0] if len(smallest) == 1 else None
                if destination is None:
                    retained.append(node)
                    continue
                destination['children'].append(node)
                self.acquisition_repairs.append(dict(viewId=view['viewId'], goalId=node['goalId'],
                    fromParent=foundation['id'], toParent=destination['id'],
                    prerequisiteWitnesses=sorted(required),
                    rationale='Acquire an intermediate step with its concrete consumer, never place a later application in a prerequisite-only context.'))
            foundation['children'] = retained
            # A catch-all foundation unit can itself interleave unrelated
            # concepts. Keep the actual subject families as separate units.
            position = parent['children'].index(foundation)
            published = {child['id']: child for child in parent['children'] if child['kind'] == 'structure'}
            families = []
            for family in self.wrap_topics(retained, foundation['id']):
                section = published.get(family.get('id')) if family['kind'] == 'structure' else None
                if section is None:
                    families.append(family)
                    continue
                # A published section of this family stands here already. Two
                # sections must not share an address, so it takes the new entries.
                joined = {node['goalId'] for node in family['children']}
                section['children'] = [node for node in section['children']
                    if not (node['kind'] == 'goalEntry' and node['goalId'] in joined
                            and node.get('projectionRole') == 'prerequisiteOnly' and not node.get('acquisitionPlacement'))
                    ] + family['children']
            parent['children'][position:position + 1] = families
        for root in view['rootNodes']:
            visit(root, [])
        self.repair_preparation_topics(view)

    def repair_preparation_topics(self, view):
        """Rejoin independently reviewed concrete elementary skill families."""
        def visit(parent):
            if parent['kind'] != 'structure':
                return
            for child in parent['children']:
                visit(child)
            for rule in getattr(self, 'preparation_topic_repairs', []):
                if rule.get('viewIds') and view.get('viewId') not in rule['viewIds']:
                    continue
                widened = rule.get('allowCanonicalAtomicRefs', False)
                def matches(child, family):
                    return child.get('id', '').endswith('-content-' + family) or (widened and (
                        child.get('canonicalSourceGoalId') == family or ('-' + family + '-') in child.get('id', '')))
                left = next((c for c in parent['children'] if matches(c, rule['leftFamily'])), None)
                if left is None:
                    continue
                prefix = left['id'].rsplit('-content-', 1)[0]
                right = next((c for c in parent['children'] if matches(c, rule['rightFamily'])
                    and (widened or c['id'] == prefix + '-content-' + rule['rightFamily'])), None)
                if right is None:
                    continue
                if any(c['kind'] not in ('goalEntry', 'canonicalSubtree') or self.goals.get(c['goalId'], {}).get('contains')
                       for c in left['children'] + right['children']):
                    continue
                if not widened and any(c['kind'] != 'goalEntry' for c in left['children'] + right['children']):
                    continue
                if not {c['goalId'] for c in left['children']} <= set(rule['leftAllowedGoalIds']):
                    continue
                if not {c['goalId'] for c in right['children']} <= set(rule['rightAllowedGoalIds']):
                    continue
                left['label'] = rule['label']
                left['children'].extend(right['children'])
                parent['children'].remove(right)
        for root in view['rootNodes']:
            visit(root)

    def repair_reviewed_intermediate_refs(self, view):
        """Keep atomically reviewed missing steps in their existing topics."""
        rules = [
            ('cafd6520-c4af-4109-9863-cc49ba6fad4d', '8dd5199b-f614-4ebd-8819-b5ff37326524'),
            ('c2831918-26f1-421e-90fb-ce707689594e', 'f1a95baf-b91f-44db-bcb1-70a4d2e3f7d1'),
            ('5518ceb3-f668-5b52-a9b1-57653b16ca98', '0fd96c54-c629-45aa-a640-e2718890ddf9'),
            ('36e0de23-1e3b-5c69-888f-e5e19e79cbbe', '1a84cea4-d2a2-4527-b914-1a03e56e0814'),
            ('ecd13e54-ab0e-550f-9400-66e13306635d', '862e3334-6c47-5270-944d-3a8829c8d1ea'),
            ('4af3dfb9-7e15-5da5-8b86-0aac6c80e266', 'dd14916c-1bd5-57be-8867-250866066d55'),
            ('17c9e061-fe52-5553-be81-fec7a525fcbd', '2fb12329-9160-5c44-af5b-8731ecb05ba4'),
            ('647ec09d-68ae-57db-9ca4-aeb2da4218f1', '2fb12329-9160-5c44-af5b-8731ecb05ba4'),
            ('9278bc5e-a77f-5f72-8636-0d0d3e3d32ae', '2fb12329-9160-5c44-af5b-8731ecb05ba4'),
            ('2f565855-bcd6-4da5-bc80-4b72a2d93d50', 'de39c9fe-5940-4320-aca8-2be85d6ada8f'),
            ('87c55be5-06a9-41e2-a0d4-c60f7c8b8078', 'b40bebc2-91e3-5aac-916d-43247ee08d09'),
            ('265af6af-8eac-5632-b730-800aafcde26a', 'f04e101a-3dbc-4742-8a70-09d715ecd7c0'),
            ('94d63ad9-ae1c-5ff2-b05e-188a0f5ebec6', '93ac7fc8-6d83-5394-bbea-80758b463da1'),
            ('d78946f9-1f5f-462c-a99c-fe01054042dd', '38234acf-d0f8-4ff9-a6f8-852d1596a692'),
        ]
        def take(nodes, atom):
            for index, child in enumerate(nodes):
                if child.get('goalId') == atom and (child.get('projectionRole') != 'prerequisiteOnly' or child.get('acquisitionPlacement')):
                    return nodes.pop(index)
                if child['kind'] == 'structure' and (found := take(child['children'], atom)):
                    return found
            return None
        def prune(node):
            if node['kind'] == 'structure':
                for child in node['children']:
                    prune(child)
                node['children'] = [c for c in node['children'] if c['kind'] != 'structure' or c['children']]
        def visit(parent):
            if parent['kind'] != 'structure':
                return
            for child in parent['children']:
                visit(child)
            for atom, family in rules:
                destination = next((c for c in parent['children'] if
                    c.get('canonicalSourceGoalId') == family or c.get('goalId') == family
                    or c.get('id', '').endswith('-content-' + family)
                    or ('-' + family + '-') in c.get('id', '')
                    or (family == '862e3334-6c47-5270-944d-3a8829c8d1ea'
                        and c.get('label') == 'Periodische Funktionen und trigonometrische Ableitungen')), None)
                if destination is None:
                    continue
                for sibling in list(parent['children']):
                    if sibling is destination:
                        continue
                    refs = sibling['children'] if sibling['kind'] == 'structure' else [sibling]
                    reference = take(refs, atom)
                    if reference is None:
                        continue
                    if sibling['kind'] != 'structure':
                        parent['children'].remove(sibling)
                    if destination['kind'] != 'structure':
                        original = destination
                        destination = structure(parent['id'] + '-reviewed-' + family, self.goals[family]['title'], [original])
                        parent['children'][parent['children'].index(original)] = destination
                    destination['children'].append(reference)
                    if family == '2fb12329-9160-5c44-af5b-8731ecb05ba4':
                        destination['label'] = 'Terme umformen und Lösungswege prüfen'
                    getattr(self, 'acquisition_repairs', []).append(dict(viewId=view['viewId'], goalId=atom,
                        toParent=destination['id'], rationale='Independently reviewed intermediate step belongs between prerequisites and applications of this same concrete subject family.'))
            def direct_goals(node):
                return {c.get('goalId') for c in node.get('children', [])}
            angle = 'fc047e6e-5d6d-460f-99fc-ade3a23b9a8e'
            symmetry = '8da730f1-8947-498d-9e78-7fb20b00a994'
            intercept = 'ffd1ae26-c461-4439-9b18-d835c8f38e1a'
            early = next((c for c in parent['children'] if direct_goals(c) == {angle}), None)
            later = next((c for c in parent['children'] if direct_goals(c) == {symmetry, intercept}), None)
            if early and later and (reference := take(later['children'], symmetry)):
                early['children'].append(reference)
                early['label'] = 'Symmetrie und Winkelbeziehungen'
                later['label'] = 'Ähnlichkeit und Strahlensatz'
            geometry_steps = {'2331caf2-ccb2-5492-9fc6-48763b848bae', '2231c29b-eb4e-51ae-9cb1-eb033bf16099'}
            geometry_endpoints = {'25593605-5e13-55cc-9a05-8f3d737e15e9', 'd98849c7-bd0b-50d4-90aa-6293a3adb211'}
            basics = next((c for c in parent['children'] if geometry_endpoints <= direct_goals(c)
                and direct_goals(c) <= geometry_endpoints | geometry_steps), None)
            if basics:
                for sibling in parent['children']:
                    if sibling is basics or sibling['kind'] != 'structure':
                        continue
                    moved = [c for c in sibling['children'] if c.get('goalId') in geometry_steps
                             and c.get('projectionRole') == 'prerequisiteOnly' and c.get('acquisitionPlacement') is True]
                    sibling['children'] = [c for c in sibling['children'] if c not in moved]
                    basics['children'].extend(moved)
                basics['label'] = 'Koordinaten, Winkel und Vierecke: geometrische Grundlagen'
            for child in list(parent['children']):
                if child['kind'] != 'structure':
                    continue
                if direct_goals(child) == {'0c7bbd3f-0a04-4f0e-888b-40ab7841fb76'}:
                    child['label'] = 'Newton-Verfahren zur Nullstellenbestimmung'
                if child['id'].startswith('scalar-product-distances') and direct_goals(child) <= {
                        '79c4cd21-af64-5925-968e-9bc1f74cd0ad', '8eb14d81-353a-4909-9464-61be7b1ba5b8',
                        '509ae03b-96b1-4bb1-b015-b83d14569dae'}:
                    child['label'] = 'Abstände zwischen Punkten, Geraden und Ebenen'
                line_location = '69beb31d-5d02-4505-9500-3ec81af86f1e'
                intersection = '3def350a-c01c-51c3-be74-b3de20ee53e1'
                if direct_goals(child) == {line_location, intersection}:
                    reference = take(child['children'], intersection)
                    if reference:
                        child['label'] = 'Lagebeziehungen von Geraden'
                        parent['children'].append(structure(child['id'] + '-intersection-applications',
                            'Schnittberechnungen zwischen Geraden und Ebenen', [reference]))
            if view.get('scope', {}).get('jurisdiction') == 'DE-BW':
                measuring = next((c for c in parent['children'] if c.get('id', '').startswith('jg5_6_messen-')), None)
                space = next((c for c in parent['children'] if c.get('id', '').startswith('jg5_6_raum_form-')), None)
                numeric = next((c for c in parent['children'] if c.get('id', '').startswith('jg5_6_zahl-')), None)
                if measuring and space:
                    for destination, atoms in [(measuring, {'0bd7dc9b-c7f9-52e6-b374-a019edfd821c',
                            '03a87896-088d-4b21-a37b-d0604d784540', 'b44f038c-fb1f-527e-b9ad-382214d0328a'}),
                            (space, {'c823b5a2-82e3-5e22-9c27-c0f41cc5eac6', '11c88ea2-8502-5008-bec2-3e491c75ace4'})]:
                        for atom in atoms:
                            for sibling in parent['children']:
                                if sibling is destination or sibling['kind'] != 'structure':
                                    continue
                                if reference := take(sibling['children'], atom):
                                    destination['children'].append(reference)
                    for child in parent['children']:
                        if direct_goals(child) == {'8a691345-3216-522c-a898-d65e8e94db28'}:
                            child['label'] = 'Kreiszahl π'
                if numeric:
                    allowed = self.atoms('8dd5199b-f614-4ebd-8819-b5ff37326524') | {'cafd6520-c4af-4109-9863-cc49ba6fad4d', '6ff61721-b2cc-5b1b-ade5-b3c1fd7f7077'}
                    for sibling in list(parent['children']):
                        if sibling is numeric or '-physics-needed-' in sibling.get('id', ''):
                            continue
                        if sibling.get('id', '').endswith('-content-8dd5199b-f614-4ebd-8819-b5ff37326524') and direct_goals(sibling) <= allowed:
                            numeric['children'].extend(sibling['children'])
                            parent['children'].remove(sibling)
                    numeric['label'] = 'Natürliche und ganze Zahlen: Grundoperationen'
            sphere = any(c.get('canonicalSourceGoalId') == '1ea06c0c-5c60-45cd-8f31-638de98820b4' or
                         {'7b01d3d8-1fff-5924-b133-5a4825dc742e', 'bb227e31-0b0b-544a-b5e0-548256a70dec'} <= direct_goals(c)
                         for c in parent['children'])
            body = next((c for c in parent['children'] if c.get('id', '').endswith('-content-6248bbd7-c7e8-4f91-b3dc-de885cf5abce')), None)
            if sphere and body:
                application = take(body['children'], '6c122f0e-8017-4ec1-91d6-0d7a1c75f8c9')
                if application:
                    body['label'] = 'Pyramiden, Kegel und Rotationskörper'
                    parent['children'].append(structure(body['id'] + '-applications',
                        'Anwendungen der Körpergeometrie', [application]))
            prune(parent)
        for root in view['rootNodes']:
            visit(root)
        self.repair_preparation_topics(view)

    def open_topic_reference(self, parent_id, reference):
        """Expose one level of a selected subtree, retaining the canonical source and its role."""
        goal_id = reference['goalId']
        goal = self.goals[goal_id]
        children = [dict(kind='canonicalSubtree', goalId=child.split(':')[-1],
                         **({'projectionRole': reference['projectionRole']} if 'projectionRole' in reference else {}))
                    for child in goal['contains']]
        opened = structure(parent_id + '-source-' + goal_id, goal['title'], children)
        opened.update(canonicalSourceGoalId=goal_id, originalCanonicalSubtree=deepcopy(reference))
        return opened

    def repair_reviewed_stage_topic_refs(self, view):
        """Apply exact independently reviewed cuts inside their source year/phase."""
        def walk(node):
            yield node
            for child in node.get('children', []):
                yield from walk(child)
        def direct(node, goal):
            return any(child.get('goalId') == goal for child in node.get('children', []))
        before = self.atomic_roles(view['rootNodes'])
        if view.get('scope', {}).get('jurisdiction') == 'DE-BY' and view['scope'].get('stage') == 'SekII' and view['scope'].get('courseProfile') == 'LK':
            # Both complete BY course views acquire Laplace in J8. Its retained
            # SekII target membership does not make the excerpt's old J11
            # folder a later acquisition authority in a combined course.
            nodes = [node for root in view['rootNodes'] for node in walk(root)]
            atom = '5ab17678-bba7-4e6b-9aff-5a909e24d40e'
            origin = next((node for node in nodes if node.get('id') == 'math-source-1769fcdc-33a6-586f-9b15-17f6f32579cf-sekii-j11'), None)
            reference = next((child for child in origin.get('children', []) if child.get('goalId') == atom), None) if origin else None
            if reference:
                year = next(node for node in nodes if node.get('id') == 'math-acquisition-seki-j8')
                identifier = year['id'] + '-required-foundations-content-3823e90d-a34b-46d2-a0f8-3168138d3a95'
                destination = next((node for node in year['children'] if node.get('id') == identifier), None)
                if destination is None:
                    destination = structure(identifier, 'Laplace-Vorstellungen und Wahrscheinlichkeit aus Häufigkeiten', [])
                    year['children'].append(destination)
                origin['children'].remove(reference)
                destination['children'].append(reference)
                self.moves.append(dict(viewId=view['viewId'], goalId=atom,
                    sourcePlacement=['SekII', 'J11'], learningPlacement=['SekI', 'J8'],
                    reason='Same J8 acquisition place as both complete BY course views; SekII target membership retained, before the combined-course J9 linked-events demand.'))
        for parent in [node for root in view['rootNodes'] for node in walk(root) if node['kind'] == 'structure']:
            # Whole powers prepare square roots. The rational-exponent
            # application then needs the simplified root terms. If both were
            # grouped with powers, keep the application with the roots.
            if parent['id'] == 'math-acquisition-seki-j9-10':
                prefix = parent['id'] + '-required-foundations-content-'
                groups = {c['id']: c for c in parent['children'] if c['kind'] == 'structure'}
                powers = groups.get(prefix + '289db903-2831-45ef-afc2-c0619c91d680')
                roots = groups.get(prefix + '8a0b0baf-c7e6-43df-a470-f56050ecaa46')
                rational = '88abc886-cce8-55cf-b86c-eb4ba45a92d7'
                if powers and roots and direct(powers, rational) and direct(roots, '68505a32-3b1d-57b2-a495-00b4097eb50d'):
                    ref, = (c for c in powers['children'] if c.get('goalId') == rational)
                    if not ref.get('acquisitionPlacement') or ref.get('projectionRole') != 'prerequisiteOnly':
                        raise ValueError('Expected rational powers as a preparation')
                    powers['children'].remove(ref)
                    roots['children'].append(ref)
            for rule in getattr(self, 'reviewed_topic_cuts', []):
                if view.get('scope', {}).get('jurisdiction') not in rule['jurisdictions'] or parent['id'] not in rule['parentIds']:
                    continue
                for container in list(walk(parent)):
                    if container['kind'] != 'structure':
                        continue
                    for index, reference in enumerate(list(container['children'])):
                        if reference.get('kind') != 'canonicalSubtree' or reference['goalId'] not in rule.get('materializeGoalIds', []):
                            continue
                        container['children'][index] = self.open_topic_reference(container['id'], reference)
                matches = [node for node in walk(parent) if node is not parent and node['kind'] == 'structure'
                    and (node['id'] == rule['destinationId'] if 'destinationId' in rule else direct(node, rule['anchorGoalId']))]
                if not matches:
                    continue
                if len(matches) != 1:
                    raise ValueError('Ambiguous reviewed subject anchor: ' + rule['anchorGoalId'])
                destination = matches[0]
                if suffix := rule.get('createUnitSuffix'):
                    identity = parent['id'] + '-reviewed-' + suffix
                    # A reviewed surface hierarchy may already contain this
                    # exact unit below a subject domain. Keep that identity and
                    # position on replay instead of recreating it at the year.
                    destination = next((node for node in walk(parent) if node.get('id') == identity), None)
                    if destination is None:
                        destination = structure(identity, rule['label'], [])
                        parent['children'].append(destination)
                for container in list(walk(parent)):
                    if container['kind'] != 'structure' or container is destination:
                        continue
                    for reference in list(container['children']):
                        if reference.get('goalId') in rule['moveGoalIds'] and (
                                'requiredProjectionRole' not in rule or reference.get('projectionRole', 'target') == rule['requiredProjectionRole']) and (
                                not rule.get('requiresAcquisitionPlacement') or reference.get('acquisitionPlacement') is True):
                            container['children'].remove(reference)
                            destination['children'].append(reference)
                if 'label' in rule:
                    destination['label'] = rule['label']
            def clean(node):
                for child in node.get('children', []):
                    clean(child)
                if node['kind'] == 'structure':
                    node['children'] = [child for child in node['children'] if child['kind'] != 'structure' or child['children']]
            if view.get('scope', {}).get('jurisdiction') == 'DE-SL' and parent['id'] == 'j10-spatial-geometry-seki-j10':
                body = next((child for child in parent['children'] if child.get('canonicalSourceGoalId') == '6248bbd7-c7e8-4f91-b3dc-de885cf5abce'), None)
                if body:
                    sphere = next((child for child in body['children'] if child.get('canonicalSourceGoalId') == '1ea06c0c-5c60-45cd-8f31-638de98820b4'), None)
                    if sphere:
                        body['children'].remove(sphere)
                        parent['children'].append(sphere)
                        body['label'] = 'Pyramiden, Kegel und Rotationskörper'
                        application = next((child for child in body['children'] if child.get('goalId') == '6c122f0e-8017-4ec1-91d6-0d7a1c75f8c9'), None)
                        if application:
                            body['children'].remove(application)
                            parent['children'].append(structure(body['id'] + '-applications', 'Anwendungen der Körpergeometrie', [application]))
            if view['viewId'] == 'de-mv-gym-seki-math' and parent['id'] == 'math-layout-seki-j9':
                # The excerpt can inherit and independently request the same
                # two conditional coordinate foundations. They have one own
                # acquisition unit; duplicate offers must not select different
                # owners in the actual map and the declared prerequisite cut.
                prefix = parent['id']
                family = '78bcc25b-e48c-471b-9236-6c3b23d48a8b'
                source = next((c for c in parent['children'] if c.get('id') == prefix + '-physics-needed-content-' + family), None)
                target = next((c for c in parent['children'] if c.get('id') == prefix + '-required-foundations-content-' + family), None)
                if source and target:
                    reviewed = {'19f170e4-b88f-4c06-b72a-ce6923748bb4', '94b48b93-473f-4bc5-8c93-8c1a5e2cd1a6'}
                    if {c.get('goalId') for c in source['children']} != reviewed or any(
                            c.get('projectionRole') != 'prerequisiteOnly' or c.get('acquisitionPlacement') is not True
                            for c in source['children']):
                        raise ValueError('Changed reviewed MV coordinate acquisition subset')
                    for reference in source['children']:
                        if reference not in target['children']:
                            target['children'].append(reference)
                    parent['children'].remove(source)
            clean(parent)
        if self.atomic_roles(view['rootNodes']) != before:
            raise ValueError('Reviewed stage-topic cut changed source roles: ' + view['viewId'])

    def group_reviewed_topic_hierarchy(self, view):
        """Keep original topics inside bounded reviewed subject domains."""
        def visit(node):
            if node['kind'] != 'structure':
                return
            for child in node['children']:
                visit(child)
            for rule in getattr(self, 'reviewed_topic_hierarchy', []):
                if view.get('scope', {}).get('jurisdiction') != rule['jurisdiction'] or node['id'] != rule['parentId']:
                    continue
                for group in rule['groups']:
                    selected = [child for child in node['children'] if child.get('id') in group['childIds']
                                or child.get('goalId') in group.get('referenceGoalIds', [])]
                    if not selected:
                        continue
                    identifier = group.get('id', node['id'] + '-domain-' + group['key'])
                    existing = next((child for child in node['children'] if child.get('id') == identifier), None)
                    position = min(node['children'].index(child) for child in selected)
                    node['children'] = [child for child in node['children'] if child not in selected]
                    if existing:
                        existing['children'].extend(selected)
                    else:
                        node['children'].insert(position, structure(identifier, group['label'], selected))
        for root in view['rootNodes']:
            visit(root)

    def wrap_year_topics(self, view):
        """Expose concrete subject families below every actual year and phase."""
        def visit(node):
            if node['kind'] != 'structure':
                return
            for child in node['children']:
                visit(child)
            if self.year_structure(node):
                node['children'] = self.wrap_topics(node['children'], node['id'] + '-topics')
        for root in view['rootNodes']:
            visit(root)

    def repair_line_distance_context(self, view):
        """The reviewed line-distance intermediate belongs with scalar metrics."""
        atom = '509ae03b-96b1-4bb1-b015-b83d14569dae'
        def find_metric(node):
            if node['kind'] != 'structure':
                return None
            if node['id'].startswith('scalar-product-distances'):
                return node
            return next((found for child in node['children'] if (found := find_metric(child))), None)
        def take(nodes):
            for index, node in enumerate(nodes):
                if node.get('goalId') == atom and (node.get('projectionRole') != 'prerequisiteOnly' or node.get('acquisitionPlacement')):
                    return nodes.pop(index)
                if node['kind'] == 'structure':
                    found = take(node['children'])
                    if found:
                        return found
            return None
        def visit(parent):
            if parent['kind'] != 'structure':
                return
            for child in parent['children']:
                visit(child)
            geometry = next((child for child in parent['children']
                if child.get('id', '').startswith('geometry-and-advanced-analysis')), None)
            destination = find_metric(geometry) if geometry else None
            if destination:
                for child in parent['children']:
                    if child is geometry or child['kind'] != 'structure':
                        continue
                    reference = take(child['children'])
                    if reference:
                        destination['children'].append(reference)
                        self.acquisition_repairs.append(dict(viewId=view['viewId'], goalId=atom,
                            fromParent=child['id'], toParent=destination['id'],
                            prerequisiteWitnesses=[ref.split(':')[-1] for ref in self.goals[atom].get('requires', [])],
                            rationale='Reviewed line-distance intermediate: directions and scalar-product angles precede the skew-line application in the existing metric topic.'))
            parent['children'] = [child for child in parent['children']
                if child['kind'] != 'structure' or child['children']]
        for root in view['rootNodes']:
            visit(root)

    def repair_periodic_chain_rule_context(self, view):
        """Keep the reviewed chain-rule step between trig derivatives and models."""
        atoms = {'58d2f963-4fb9-550d-a832-f5ac60808900', 'ecd13e54-ab0e-550f-9400-66e13306635d'}
        family = {'2411b2e9-75d7-5e8f-8eb4-f37c4ac555c2', '3401d95d-2191-5929-ac78-4de51d71a6be',
                  '6acd79f5-9447-5ea1-8127-6dbb72bd057d'}
        def values(node):
            if node['kind'] == 'structure':
                return set().union(*(values(child) for child in node['children'])) if node['children'] else set()
            return self.atoms(node['goalId']) if node['kind'] == 'canonicalSubtree' else {node['goalId']}
        def destination(node):
            if node['kind'] != 'structure' or not family <= values(node):
                return None
            return next((found for child in node['children'] if (found := destination(child))), node)
        def take(nodes, atom):
            for index, node in enumerate(nodes):
                if node.get('goalId') == atom and (node.get('projectionRole') != 'prerequisiteOnly' or node.get('acquisitionPlacement')):
                    return nodes.pop(index)
                if node['kind'] == 'structure':
                    found = take(node['children'], atom)
                    if found:
                        return found
            return None
        def visit(parent):
            if parent['kind'] != 'structure':
                return
            for child in parent['children']:
                visit(child)
            if not self.year_structure(parent):
                return
            analysis = next((child for child in parent['children'] if destination(child)), None)
            target = destination(analysis) if analysis else None
            if target:
                for atom in sorted(atoms):
                    for child in parent['children']:
                        if child is analysis or child['kind'] != 'structure':
                            continue
                        reference = take(child['children'], atom)
                        if reference:
                            target['children'].append(reference)
                            self.acquisition_repairs.append(dict(viewId=view['viewId'], goalId=atom,
                                fromParent=child['id'], toParent=target['id'],
                                prerequisiteWitnesses=[ref.split(':')[-1] for ref in self.goals[atom].get('requires', [])],
                                rationale='Reviewed periodic-function intermediate joins its existing concrete consumer topic within this same phase, including nested source topics.'))
            parent['children'] = [child for child in parent['children'] if child['kind'] != 'structure' or child['children']]
        for root in view['rootNodes']:
            visit(root)

    def repair_canonical_quadratic_steps(self, view):
        if view['viewId'] != 'de-de-gym-seki-math':
            return
        rules = [
            ('9023226b-fc17-412b-807c-2bb45cd551d5',
             {'3e4032bd-4d8c-4e72-bfdd-64a34df053c9', 'e322310f-f33a-485d-bc23-2412a6b8fa12'}, None,
             'Quadratische Gleichungen und Scheitelpunkte'),
            ('f7dcf8c8-06c1-5972-b02a-9d35e5ab7600', set(), 'j9-quadratics-basics', None),
        ]
        structures = []
        def collect(node):
            if node['kind'] == 'structure':
                structures.append(node)
                for child in node['children']:
                    collect(child)
        for root in view['rootNodes']:
            collect(root)
        for atom, witnesses, prefix, title in rules:
            candidates = []
            for node in structures:
                direct = set().union(*(self.atoms(child['goalId']) if child['kind'] == 'canonicalSubtree'
                    else {child['goalId']} for child in node['children'] if child.get('goalId')))
                if (prefix and node['id'].startswith(prefix)) or (witnesses and witnesses <= direct):
                    candidates.append(node)
            if len(candidates) != 1:
                continue
            target = candidates[0]
            for parent in structures:
                if parent is target:
                    continue
                moved = [child for child in parent['children'] if child.get('goalId') == atom
                         and child.get('projectionRole') == 'prerequisiteOnly' and child.get('acquisitionPlacement')]
                for reference in moved:
                    parent['children'].remove(reference)
                    target['children'].append(reference)
                if moved and title:
                    target['label'] = title
            for parent in structures:
                parent['children'] = [child for child in parent['children'] if child['kind'] != 'structure' or child['children']]

    def repair_topic_boundaries(self, view):
        """Small subject-reviewed cuts, with untouched references and roles."""
        before_roles = self.atomic_roles(view['rootNodes'])
        body = '211fa3c8-9e74-5c82-8863-0d51700185cd'
        early_branches = {'4af3dfb9-7e15-5da5-8b86-0aac6c80e266', 'dd14916c-1bd5-57be-8867-250866066d55'}
        equation = 'ecd13e54-ab0e-550f-9400-66e13306635d'
        def visit(parent):
            if parent['kind'] != 'structure':
                return
            for child in list(parent['children']):
                visit(child)
            for child in list(parent['children']):
                if child['kind'] != 'structure':
                    continue
                if child['id'].startswith('shared-vector-operations-'):
                    refs = [item for item in child['children'] if item.get('goalId') == body]
                    if refs:
                        child['children'] = [item for item in child['children'] if item not in refs]
                        original = refs[0]
                        opened = [dict(kind='canonicalSubtree', goalId=goal,
                            **({'projectionRole': original['projectionRole']} if 'projectionRole' in original else {}))
                            for goal in self.goals[body]['contains']]
                        early = structure('spatial-figures-foundations-' + child['id'],
                            'Figuren, Kongruenz und Ähnlichkeit', [ref for ref in opened if ref['goalId'] in early_branches])
                        applications = structure('spatial-applications-' + child['id'],
                            'Körper, Flächen und Volumen im Raum', [ref for ref in opened if ref['goalId'] not in early_branches])
                        applications.update(canonicalSourceGoalId=body, originalCanonicalSubtree=deepcopy(original))
                        position = parent['children'].index(child) + 1
                        parent['children'][position:position] = [early, applications]
                if child.get('label') == 'Periodische Funktionen und trigonometrische Ableitungen':
                    refs = [item for item in parent['children'] if item.get('goalId') == equation]
                    if refs:
                        parent['children'] = [item for item in parent['children'] if item not in refs]
                        child['children'].extend(refs)
        for root in view['rootNodes']:
            visit(root)
        after_roles = self.atomic_roles(view['rootNodes'])
        for atom, role in before_roles.items():
            if after_roles.get(atom) != role and role == 'prerequisiteOnly':
                view['rootNodes'].insert(0, dict(kind='goalEntry', goalId=atom, projectionRole=role))
        if self.atomic_roles(view['rootNodes']) != before_roles:
            raise ValueError('Topic-boundary repair changed source atomic roles')

    def repair_spatial_movement_context(self, view):
        atom = '492463cf-6cb2-5a5a-98e0-c1d77c36c256'
        def visit(parent):
            if parent['kind'] != 'structure':
                return
            for child in parent['children']:
                visit(child)
            vector = next((child for child in parent['children']
                if child.get('id', '').startswith('shared-vector-operations')), None)
            application = next((child for child in parent['children']
                if '1a84cea4-' in child.get('id', '') or child.get('label') == 'Abstände, Schnittwinkel, Spiegelungen und Anwendungen im Raum'), None)
            if vector and application:
                moved = [child for child in vector['children'] if child.get('goalId') == atom]
                vector['children'] = [child for child in vector['children'] if child not in moved]
                application['children'].extend(moved)
        for root in view['rootNodes']:
            visit(root)

    def stable_editorial_ids(self, view):
        """A shared topic's identity cannot depend on its GK/LK array index."""
        def visit(node, parent='root'):
            if node['kind'] != 'structure':
                return
            if re.match(r'^v3-preserved-\d+(?:-|$)', node['id']):
                identity = parent + '\n' + node['label']
                node['id'] = 'math-topic-' + hashlib.sha256(identity.encode()).hexdigest()[:16]
            for child in node['children']:
                visit(child, node['id'])
        for root in view['rootNodes']:
            visit(root)

    def subject_titles(self, view):
        """Editorial provenance belongs in metadata, not in learner titles."""
        generic = {'Lernziele am geprüften Erwerbsort', 'Vorbereitung am tatsächlichen Bedarf',
                   'Prüfungsaufgaben zu den tatsächlich benötigten Kompetenzen', 'Weitere Kompetenzen', 'GLOBAL',
                   'Lernziele und Prüfungsaufgaben',
                   'Analytische Geometrie, lineare Algebra und vertiefte Analysis'}
        def visit(node):
            if node['kind'] != 'structure':
                if 'displayLabel' in node:
                    node['displayLabel'] = node['displayLabel'].replace(' (Bestands-ID)', '')
                elif ' (Bestands-ID)' in self.goals.get(node.get('goalId'), {}).get('title', ''):
                    node['displayLabel'] = self.goals[node['goalId']]['title'].replace(' (Bestands-ID)', '')
                return
            node['label'] = node['label'].replace(' (Bestands-ID)', '').removeprefix('SH-Quellanker: ')
            children = []
            for child in node['children']:
                visit(child)
                if (child.get('label') in generic or re.match(r'^Weitere lehrplanbelegte ', child.get('label', ''))
                    or (child.get('label', '').startswith('Lehrplanbelegte Kompetenzen') and '-subject-' not in child.get('id', ''))
                    or (child.get('id', '').startswith(('mv-source-extraction-supplements', 'ni-source-extraction-supplements', 'th-source-extraction-supplements'))
                        and '-subject-' not in child.get('id', ''))):
                    # The old provenance wrapper does not define a coherent
                    # learning unit. Its concrete subject families become the
                    # actual siblings, preserving every reference verbatim.
                    children.extend(self.wrap_topics(child['children'], child['id'] + '-subject')
                        if self.year_structure(node) or self.stage(node) else child['children'])
                else:
                    children.append(child)
            node['children'] = children
        for root in view['rootNodes']:
            visit(root)

    def clean_redundant_wrappers(self, view):
        """Remove duplicate presentation levels while retaining source identity."""
        roles = self.atomic_roles(view['rootNodes'])
        def label(value):
            value = re.sub(r'^Q[1-4][.:]\s*', '', value, flags=re.I)
            value = re.sub(r'\s+\((?:Sek(?:undarstufe)?\s*I{1,2}|GK|LK)\)$', '', value, flags=re.I)
            return ' '.join(value.casefold().split())
        def visit(node):
            if node['kind'] != 'structure':
                return
            for child in node['children']:
                visit(child)
            changed = True
            while changed:
                changed = False
                children = []
                for child in node['children']:
                    child_label = child.get('label') if child['kind'] == 'structure' else child.get('displayLabel', self.goals.get(child.get('goalId'), {}).get('title', ''))
                    if label(node['label']) != label(child_label):
                        children.append(child)
                        continue
                    if child['kind'] == 'structure':
                        identity = child.get('canonicalSourceGoalId')
                        if identity and node.get('canonicalSourceGoalId') not in (None, identity):
                            children.append(child)
                            continue
                        for key in ('canonicalSourceGoalId', 'originalCanonicalSubtree', 'sourceMetadata', 'placementEvidence'):
                            if key in child and key not in node:
                                node[key] = deepcopy(child[key])
                        opened = child['children']
                        if (view.get('scope', {}).get('jurisdiction', 'DE-DE') == 'DE-DE'
                                and node['id'] in ('math-layout-sekii-q1', 'math-layout-sekii-q3')):
                            opened = self.wrap_topics(opened, node['id'] + '-topics')
                            for part in opened:
                                visit(part)
                        children.extend(opened)
                        changed = True
                    elif child['kind'] == 'canonicalSubtree' and self.goals[child['goalId']].get('contains'):
                        if node.get('canonicalSourceGoalId') not in (None, child['goalId']):
                            children.append(child)
                            continue
                        node.setdefault('canonicalSourceGoalId', child['goalId'])
                        node.setdefault('originalCanonicalSubtree', deepcopy(child))
                        opened = [dict(kind='canonicalSubtree', goalId=goal.split(':')[-1],
                                       **({'projectionRole': child['projectionRole']} if 'projectionRole' in child else {}))
                                  for goal in self.goals[child['goalId']]['contains']]
                        if self.year_structure(node) or self.stage(node):
                            opened = self.wrap_topics(opened, node['id'] + '-topics')
                            for part in opened:
                                visit(part)
                        children.extend(opened)
                        changed = True
                    else:
                        # A genuine single-skill unit uses its distinct subject
                        # family as title; the child keeps the exact goal text.
                        atom = child.get('goalId')
                        goal = self.goals.get(atom, {})
                        primary = goal.get('authoringMetadata', {}).get('primaryAssessedGoalId', atom)
                        families = [p for p in self.parents[primary]
                            if 'root' not in self.goals[p].get('tags', [])
                            and not re.match(r'^(?:Jahrgang|Sekundarstufe|Einführungsphase|Qualifikationsphase|Mathematik$)', self.goals[p]['title'])
                            and label(self.goals[p]['title']) != label(child_label)]
                        if not families:
                            seen = {primary}
                            frontier = list(self.parents[primary])
                            while frontier and not families:
                                following = []
                                for ancestor in frontier:
                                    if ancestor in seen:
                                        continue
                                    seen.add(ancestor)
                                    title = self.goals[ancestor]['title']
                                    if 'root' not in self.goals[ancestor].get('tags', []) and not re.match(r'^(?:Jahrgang|Sekundarstufe|Einführungsphase|Qualifikationsphase|Mathematik$)', title) and label(title) != label(child_label):
                                        families.append(ancestor)
                                    following.extend(self.parents[ancestor])
                                frontier = following
                        if families and len(node['children']) == 1:
                            family = min(families, key=lambda p: (len(self.atoms(p)), p))
                            node['label'] = self.goals[family]['title'].replace(' (Bestands-ID)', '')
                        elif atom in getattr(self, 'single_skill_topic_labels', {}):
                            node['label'] = self.single_skill_topic_labels[atom]
                        children.append(child)
                node['children'] = children
            if re.fullmatch(r'Q[1-4]', node['label']):
                # A phase label names its actual visible topic families, not a
                # copied Hessen semester assignment for another Land.
                topics = [c['label'] for c in node['children'] if c['kind'] == 'structure']
                node['label'] += ': ' + (' / '.join(dict.fromkeys(topics[:2])) if topics else 'Mathematische Anwendungen')
            for family, title in getattr(self, 'common_family_labels', {}).items():
                if node.get('canonicalSourceGoalId') == family or node['id'].endswith('-content-' + family):
                    node['label'] = title
            shared = getattr(self, 'common_unit_labels', {}).get(view.get('scope', {}).get('jurisdiction'), {})
            if node['id'] in shared:
                node['label'] = shared[node['id']]
        for root in view['rootNodes']:
            visit(root)
        after_roles = self.atomic_roles(view['rootNodes'])
        for atom, role in roles.items():
            if after_roles.get(atom) != role and role == 'prerequisiteOnly':
                view['rootNodes'].insert(0, dict(kind='goalEntry', goalId=atom, projectionRole=role))
        if self.atomic_roles(view['rootNodes']) != roles:
            raise ValueError('Presentation cleanup changed canonical atomic roles: ' + view['viewId'])

    def add_acquisition_places(self, view, *, only=None):
        """Add honest support places only for proven canonical prerequisites.

        The runtime opt-in never changes enrollment: only authoritative L may
        materialize these references. No 'target + override' trick is used.
        """
        roles = self.atomic_roles(view['rootNodes'])
        authored_targets = {g for g, role in roles.items() if role == 'target'} | self.planar_vector_targets(view['viewId'])
        def applicable(goal_id):
            return self.goal_applies(goal_id, view['scope'])
        seeds = {g for g in authored_targets if applicable(g)}
        math_learning = seeds | {p for seed in seeds for p in self.prerequisite_closure(seed)}
        paths = {g: [g] for g in sorted(seeds)}
        foreign_rows = getattr(self, 'foreign_demands', {}).get(view['viewId'], [])
        # An existing preparation can now serve both subjects. Keep the
        # published section identity for plans that refer to its former
        # Physics-only place. Only today's requirements authorize a place.
        previous = getattr(self, 'path_previous_requires', {})

        def prior_closure(goals):
            result = set(goals).difference(self.path_closings)
            queue = list(result)
            for atom in queue:
                for ref in previous.get(atom, self.goals.get(atom, {}).get('requires', [])):
                    dep = ref.split(':')[-1]
                    if dep not in result:
                        result.add(dep)
                        queue.append(dep)
            return result

        retained_sections = (prior_closure(row['goalId'] for row in foreign_rows) - prior_closure(seeds)
                             if previous and foreign_rows else set())
        for row in foreign_rows:
            atom = row['goalId']
            if atom not in paths:
                paths[atom] = row['requiresPath']
        queue = list(paths)
        for dependent in queue:
            for ref in self.goals.get(dependent, {}).get('requires', []):
                required = ref.split(':')[-1]
                if required not in paths:
                    paths[required] = paths[dependent] + [required]
                    queue.append(required)
        # Reviewed planar-vector places are fixed after the native tree repair.
        # Their real prerequisites still participate in this ordinary closure.
        needed = (set(paths) - authored_targets - getattr(self, 'planar_goals', set())) & getattr(self, 'math_atoms', set(self.goals))
        # This place is attached directly to the entry into complex arithmetic.
        needed.discard(COMPLEX_COORDINATES)
        if not needed:
            return
        state = view['scope'].get('jurisdiction', 'DE-DE')[-2:]
        duration = view['scope'].get('durationModel')
        occurrences = defaultdict(list)
        year_nodes = {}
        stage_nodes = {}
        seed_places = {}
        def visit(nodes, trail=(), stage=None, unit=None):
            for node in nodes:
                if node['kind'] == 'structure':
                    current_stage = self.stage(node) or stage
                    if self.stage(node):
                        stage_nodes[current_stage] = node
                    current_unit = None if self.stage(node) else unit
                    label = node.get('label', '')
                    if current_unit is None and re.match(r'^(?:Jahrgangsstufe|Jahrgangsband|Klassenstufe|Klassen |Orientierungsstufe)', label):
                        years = re.findall(r'\d+', label.split('(')[0])
                        if years:
                            current_unit = 'J' + '_'.join(years)
                    elif current_unit is None and label.startswith('Einführungsphase'):
                        current_unit = 'E'
                    elif current_unit is None and label.startswith('Qualifikationsphase'):
                        current_unit = 'Q'
                    elif current_unit is None and label.startswith('Semester '):
                        semesters = re.findall(r'\d+', label)
                        if semesters:
                            current_unit = '_'.join('Q' + number for number in semesters)
                    elif current_unit is None and re.match(r'^Q[1-4]\b', label):
                        current_unit = label[:2]
                    if current_stage and current_unit and current_unit != unit:
                        year_nodes.setdefault((current_stage, current_unit), node)
                    visit(node['children'], trail + (node['id'],), current_stage, current_unit)
                    continue
                goal_id = node.get('goalId')
                if goal_id not in self.goals:
                    continue
                if node['kind'] == 'goalEntry' and not self.goals[goal_id].get('contains') and len(trail) >= 2:
                    occurrences[goal_id].append((node, trail, stage, unit))
                atoms = self.atoms(goal_id) if node['kind'] == 'canonicalSubtree' else {goal_id}
                if stage and unit and node.get('projectionRole') != 'prerequisiteOnly':
                    for atom in atoms & authored_targets & set(paths):
                        seed_places.setdefault(atom, (stage, unit))
        visit(view['rootNodes'])
        # A reviewed extremum target is placed after this step. Its official place
        # bounds the places of its own preparations like an authored target.
        for placement in getattr(self, 'planar_placements', {}).get(view['viewId'], {}).get('placements', []):
            if 'source' in placement and placement['goalId'] in getattr(self, 'extremum_goals', set()):
                place = tuple(placement['source']['officialPlace'].split(':'))
                for goal in [placement['goalId']] + ([placement['closingTask']['goalId']] if 'closingTask' in placement else []):
                    if goal in paths:
                        seed_places.setdefault(goal, place)
        # An examination task of the closing examination unit is moved behind
        # every instructional phase later (restore_selected_examination_unit);
        # its demand is that unit, not the phase it provisionally sits in.
        for atom in self.examination_atoms(view['scope']) & set(seed_places):
            seed_places[atom] = ('SekII', 'Abitur')
        # A prerequisite may serve several consumers. Its place must precede
        # the earliest actual consumer, not whichever seed UUID BFS saw first.
        # Propagate this bound through intermediate prerequisites as well.
        demand_places = dict(seed_places)
        demand_paths = {atom: [atom] for atom in seed_places}
        for row in foreign_rows:
            if not row.get('demandPlace'):
                continue
            atom, proposed = row['goalId'], tuple(row['demandPlace'])
            current = demand_places.get(atom)
            if current is None or self.placement_rank(proposed) < self.placement_rank(current):
                demand_places[atom] = proposed
                demand_paths[atom] = row['requiresPath']
        demand_queue = list(demand_places)
        for dependent in demand_queue:
            for reference in self.goals[dependent].get('requires', []):
                prerequisite = reference.split(':')[-1]
                proposed = demand_places[dependent]
                current = demand_places.get(prerequisite)
                if current is None or self.placement_rank(proposed) < self.placement_rank(current):
                    demand_places[prerequisite] = proposed
                    demand_paths[prerequisite] = demand_paths[dependent] + [prerequisite]
                    demand_queue.append(prerequisite)
        retained_he_places = {}
        if state == 'HE' and view['scope'].get('stage') != 'CrossStage':
            # The reviewed HE excerpts intentionally retain the full view's
            # lower-stage learning places as support. An exclusion elsewhere in
            # a GK tree is not enough: require a real applicable full-view target.
            course = view['scope'].get('courseProfile', 'GK').lower()
            suffix = '-' + duration.lower() if duration else ''
            source_id = f'de-he-gym-math-{course}{suffix}'
            source = deepcopy(getattr(self, 'full_view_inputs', {}).get(source_id))
            if source is None and duration:
                raise ValueError('HE duration excerpt requires its matching full-view authoring input: ' + source_id)
            if source is not None:
                self.repair_he_probability_place(source)
                self.repair_he_neutral_preparation(source)
                full_targets = {g for g, role in self.atomic_roles(source['rootNodes']).items()
                                if role == 'target' and applicable(g)}
                def retained(nodes, stage=None, unit=None):
                    for item in nodes:
                        if item['kind'] == 'structure':
                            next_stage = self.stage(item) or stage
                            next_unit = unit
                            label = item.get('label', '')
                            year = re.match(r'^Jahrgangsstufe (\d+)\b', label)
                            if year:
                                next_unit = 'J' + year[1]
                            elif label.startswith('Einführungsphase'):
                                next_unit = 'E'
                            elif re.match(r'^Q[1-4]\b', label):
                                next_unit = label[:2]
                            retained(item['children'], next_stage, next_unit)
                        elif item.get('projectionRole') != 'prerequisiteOnly' and stage and unit:
                            atoms = self.atoms(item['goalId']) if item['kind'] == 'canonicalSubtree' else {item['goalId']}
                            for atom in atoms & full_targets:
                                retained_he_places.setdefault(atom, (stage, unit))
                retained(source['rootNodes'])
        roots = [node for node in view['rootNodes'] if node['kind'] == 'structure' and not self.stage(node)]
        acquisition_places = dict(seed_places)
        # A prerequisite's own preparation is real acquisition as well. Resolve
        # the DAG from prerequisites to applications before selecting any place;
        # source UUID order must not leave a dependent before its support.
        for atom in sorted(needed, key=lambda goal: (len(self.prerequisite_closure(goal)), goal)):
            phase = self.phase(atom)
            stage = 'SekI' if phase.startswith('J') and self.rank(phase) <= 10 else 'SekII'
            place = retained_he_places.get(atom, self.nominal_place(atom, state, stage, duration))
            # The combined map prefers the maths location over physics support in year 9.
            # Keep the outlook with the first functions, as in the two full courses.
            if view['viewId'] == 'de-st-gym-seki-math' and atom == MATH_ORIENTATION:
                place = ('SekI', 'J7_8')
            if state == 'HE' and duration == 'G8' and place[0] == 'SekI' and self.rank(place[1]) > 9:
                # G8 has no lower-secondary year 10. Unmapped canonical J10
                # preparation starts in E unless an actual earlier need bounds it.
                place = ('SekII', 'E')
            required_at = demand_places.get(atom)
            if atom in demand_paths:
                paths[atom] = demand_paths[atom]
            if required_at and self.placement_rank(required_at) < self.placement_rank(place):
                place = required_at
            prerequisite_places = [(goal, acquisition_places[goal]) for goal in self.prerequisite_closure(atom) if goal in acquisition_places]
            if prerequisite_places:
                latest_goal, earliest_place = max(prerequisite_places, key=lambda item: self.placement_rank(item[1]))
                if self.placement_rank(earliest_place) > self.placement_rank(place):
                    place = earliest_place
                # A repair pass places only the missing atoms. The published ones are still
                # in a replayed, not yet regrouped order here; the final view is checked whole.
                if (only is None or atom in only) and required_at \
                        and self.placement_rank(earliest_place) > self.placement_rank(required_at):
                    self.learning_window_conflicts.append(dict(viewId=view['viewId'], goalId=atom,
                        prerequisiteGoalId=latest_goal, afterPlace=list(earliest_place),
                        requiredByPath=paths[atom], beforePlace=list(required_at)))
            acquisition_places[atom] = place
            # A course revision needs the full demand windows above but only
            # adds missing places. Existing published sections keep their IDs.
            if only is not None and atom not in only:
                continue
            for node, _, old_stage, old_unit in occurrences[atom]:
                if node.get('acquisitionPlacement') and old_stage and old_unit and self.placement_rank((old_stage, old_unit))[:2] != self.placement_rank(place)[:2]:
                    node.pop('acquisitionPlacement')
            candidates = [item for item in occurrences[atom]
                if item[0].get('projectionRole') == 'prerequisiteOnly' and item[2] and item[3]
                and self.placement_rank((item[2], item[3]))[:2] == self.placement_rank(place)[:2]
                and (atom in math_learning or '-physics-needed-' in item[1][-1])]
            if candidates:
                # Preserve an existing concrete authored acquisition position;
                # generic scope-wide/global support declarations are excluded.
                node, trail, stage, unit = candidates[0]
                if node.get('acquisitionPlacement') is True:
                    continue
                node['acquisitionPlacement'] = True
                self.acquisitions.append(dict(viewId=view['viewId'], goalId=atom, path=list(trail),
                    source='existing-nested-support', requiredByPath=paths[atom]))
                continue
            stage, unit = place
            stage_node = stage_nodes.get(stage)
            if stage_node is None:
                stage_node = structure('sek1' if stage == 'SekI' else 'sek-ii',
                    'Sekundarstufe I' if stage == 'SekI' else 'Sekundarstufe II', [])
                if roots:
                    if stage == 'SekI':
                        roots[0]['children'].insert(0, stage_node)
                    else:
                        roots[0]['children'].append(stage_node)
                else:
                    if stage == 'SekI':
                        view['rootNodes'].insert(0, stage_node)
                    else:
                        view['rootNodes'].append(stage_node)
                stage_nodes[stage] = stage_node
            year = year_nodes.get(place) or next((node for (s, u), node in year_nodes.items()
                if s == stage and self.rank(u) == self.rank(unit)), None)
            if year is None:
                year = structure('math-acquisition-' + stage.lower() + '-' + unit.lower().replace('_', '-'),
                                 self.label(unit), [])
                successor = next((i for i, child in enumerate(stage_node['children'])
                    if any(node is child and s == stage and self.rank(u) > self.rank(unit)
                           for (s, u), node in year_nodes.items())), len(stage_node['children']))
                stage_node['children'].insert(successor, year)
                year_nodes[place] = year
            reference = dict(kind='goalEntry', goalId=atom,
                projectionRole='prerequisiteOnly', acquisitionPlacement=True)
            foreign_only = atom not in math_learning
            if foreign_only or atom in retained_sections:
                # A conditional atom must not add completion prerequisites to
                # a unit that survives without the foreign consumer. Give its
                # canonical subject family a wholly conditional sibling unit.
                proposal = self.wrap_topics([reference], year['id'] + '-physics-needed')[0]
                if proposal['kind'] != 'structure':
                    proposal = structure(year['id'] + '-physics-needed-' + atom,
                                         self.goals[atom]['title'], [reference])
                topic_id = proposal['id']
                topic = next((child for child in year['children'] if child.get('id') == topic_id), None)
                if topic is None:
                    topic = {**proposal, 'children': []}
                    year['children'].insert(0, topic)
            else:
                topic_id = year['id'] + '-required-foundations'
                topic = next((child for child in year['children'] if child.get('id') == topic_id), None)
                if topic is None:
                    topic = structure(topic_id, 'Benötigte Grundlagen', [])
                    year['children'].insert(0, topic)
            topic['children'].append(reference)
            self.acquisitions.append(dict(viewId=view['viewId'], goalId=atom,
                path=[stage_node['id'], year['id'], topic_id],
                source='foreign-consumer-canonical-requirement-closure' if foreign_only else 'canonical-requirement-closure',
                requiredByPath=paths[atom]))
        after = self.atomic_roles(view['rootNodes'])
        if any(after.get(g) != role for g, role in roles.items()) or any(role != 'prerequisiteOnly' for g, role in after.items() if g not in roles):
            raise ValueError(f'Acquisition placement changed source roles: {view["viewId"]}')

    def examination_atoms(self, scope):
        """Atoms of the closing examination unit in the scopes that keep one."""
        state = scope.get('jurisdiction', 'DE-DE')
        if not (state in {'DE-BB', 'DE-BE', 'DE-HB', 'DE-HH'} and scope.get('stage') != 'SekI'
                or state == 'DE-DE' and scope.get('stage') == 'SekII'):
            return set()
        return self.atoms('9ad83149-3cb7-5b87-a617-3eae3715a50c') | self.atoms(
            '464a6024-a2f8-53b4-84e0-d7b9df22a0b1')

    def restore_selected_examination_unit(self, view):
        """Keep existing examination offers separate from instructional phases."""
        examination_atoms = self.examination_atoms(view['scope'])
        if not examination_atoms:
            return
        before = self.atomic_roles(view['rootNodes'])
        selected = examination_atoms & {g for g, role in before.items() if role == 'target'}
        if not selected:
            return

        def atoms(node):
            if node['kind'] == 'structure':
                return set().union(*(atoms(c) for c in node['children']))
            return self.atoms(node['goalId']) if node.get('goalId') in self.goals else set()

        def walk(node):
            yield node
            for child in node.get('children', []):
                yield from walk(child)

        stages = [node for root in view['rootNodes'] for node in walk(root) if self.stage(node) == 'SekII']
        if len(stages) != 1:
            raise ValueError(f'Examination offer needs one explicit SekII stage: {view["viewId"]}')
        stage = stages[0]
        existing = next((c for c in stage['children'] if c.get('id') == 'math-layout-sekii-abitur'), None)
        if existing is not None:
            if not selected <= atoms(existing):
                raise ValueError(f'Incomplete existing examination unit: {view["viewId"]}')
            return
        moved = []

        def extract(parent, path):
            retained = []
            for child in parent['children']:
                content = atoms(child)
                if content and content <= examination_atoms and not self.year_structure(child) and not self.stage(child):
                    moved.append(child)
                    self.acquisition_repairs.append(dict(viewId=view['viewId'],
                        kind='existing-examination-offer-unit', originalPath=path,
                        movedNodeId=child.get('id', child.get('goalId')), atomIds=sorted(content),
                        destination='math-layout-sekii-abitur',
                        reason='Existing authored examination offer follows the instructional phases; no new target or official examination claim.'))
                    continue
                if child['kind'] == 'structure':
                    extract(child, path + [child['id']])
                    if not child['children']:
                        continue
                retained.append(child)
            parent['children'] = retained

        extract(stage, [stage['id']])
        if not selected <= set().union(*(atoms(node) for node in moved)):
            raise ValueError(f'Examination references are mixed with unrelated content: {view["viewId"]}')
        stage['children'].append(structure('math-layout-sekii-abitur', 'Abiturprüfung', moved))
        if self.atomic_roles(view['rootNodes']) != before:
            raise ValueError(f'Examination grouping changed atomic roles: {view["viewId"]}')

    def later_deck(self, placement):
        """A deck that this earlier catalog state does not know yet. refresh_course_preparations gives it its place."""
        return bool(placement.get('deck')) and placement['goalId'] not in self.goals

    def planar_vector_targets(self, view_id):
        plan = getattr(self, 'planar_placements', {}).get(view_id, {})
        targets = set()
        for placement in plan.get('placements', []):
            if self.later_deck(placement):
                continue
            if 'source' in placement or placement.get('deck'):
                # A deck placement makes its card deck a regular target as well.
                targets.add(placement['goalId'])
                if 'closingTask' in placement:
                    targets.add(placement['closingTask']['goalId'])
        return targets

    def without_planar_vector_places(self, nodes):
        managed = getattr(self, 'planar_goals', set()) | {COMPLEX_COORDINATES, COMPLEX_TRANSLATION, TRANSLATION_EXAM, ROOTS_OF_UNITY_EXAM}
        managed |= {placement['goalId'] for plan in getattr(self, 'planar_placements', {}).values()
                    for placement in plan['placements'] if self.later_deck(placement)}
        remaining = []
        for node in nodes:
            if node.get('goalId') in managed or (node['kind'] == 'goalEntry' and node.get('goalId') in self.path_closings):
                continue
            if node['kind'] == 'structure' and node['children']:
                children = self.without_planar_vector_places(node['children'])
                if not children:
                    continue
                node = {**node, 'children': children}
            remaining.append(node)
        return remaining

    def apply_planar_vector_places(self, view, later_decks=()):
        plan = dict(placements=later_decks) if later_decks else getattr(self, 'planar_placements', {}).get(view['viewId'])
        if not plan:
            return view
        roles = self.atomic_roles(view['rootNodes'])
        targets = self.planar_vector_targets(view['viewId'])
        candidates = targets | {g for g, role in roles.items() if role == 'target'}
        seeds = {g for g in candidates if self.goal_applies(g, view['scope'])}
        foreign = self.foreign_demands.get(view['viewId'], [])
        demand = {row['goalId'] for row in foreign}
        required = {g for seed in seeds | demand for g in self.prerequisite_closure(seed)} | demand
        parents = {}
        def visit(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    parents[node['id']] = node
                    visit(node['children'])
        visit(view['rootNodes'])
        for identifier, section in plan.get('sections', {}).items():
            group = structure(identifier, section['label'], [])
            parents[section['parentId']]['children'].insert(0, group)
            parents[identifier] = group
        by_parent = defaultdict(list)
        inserts = []
        def present(nodes, goal_id):
            return any(node.get('goalId') == goal_id or (node['kind'] == 'structure' and present(node['children'], goal_id))
                       for node in nodes)
        def occurrences(nodes, goal_id):
            for node in nodes:
                if node.get('goalId') == goal_id:
                    yield node
                if node['kind'] == 'structure':
                    yield from occurrences(node['children'], goal_id)
        for placement in plan['placements']:
            goal_id = placement['goalId']
            target = 'source' in placement
            if self.later_deck(placement):
                continue
            if placement.get('deck'):
                # A deck placement makes the card deck of a placed goal a regular target of a
                # scope that holds no place for it yet, so that the goal's cards reach the
                # learner. It gets no demand check (cards are no prerequisites).
                if target or 'closingTask' in placement:
                    raise ValueError(f'{view["viewId"]}: a deck placement has no source or closing task: {goal_id}')
                if placement['parentId'] not in parents:
                    raise ValueError(f'{view["viewId"]}: missing deck parent {placement["parentId"]}')
                if 'memorization' not in (self.goals.get(goal_id, {}).get('tags') or []):
                    raise ValueError(f'{view["viewId"]}: a deck placement needs a card deck: {goal_id}')
                if placement.get('replacesPreparation'):
                    # The scope holds the deck only as a preparation in the named section;
                    # that entry becomes regular in its place (Hamburg Sek I). A replay of
                    # a normalized excerpt finds it regular already.
                    entries = [node for node in parents[placement['parentId']]['children']
                               if node.get('goalId') == goal_id]
                    if (len(entries) != 1 or entries[0]['kind'] != 'goalEntry'
                            or entries[0].get('projectionRole', 'prerequisiteOnly') != 'prerequisiteOnly'
                            or entries[0].get('acquisitionPlacement')
                            or sum(1 for _ in occurrences(view['rootNodes'], goal_id)) != 1):
                        raise ValueError(f'{view["viewId"]}: no single preparation of the deck {goal_id} to replace')
                    entries[0].pop('projectionRole', None)
                    continue
                if present(view['rootNodes'], goal_id):
                    raise ValueError(f'{view["viewId"]}: the deck {goal_id} already has a place')
                by_parent[placement['parentId']].append(dict(kind='canonicalSubtree', goalId=goal_id))
                continue
            if not target and goal_id not in required:
                raise ValueError(f'{view["viewId"]}: no current learner demand for planar vector {goal_id}')
            if placement.get('earlierDemand') == 'foreignPhysics':
                bound = placement.get('earlierDemandPlace', ['SekII', 'E'])
                if not any(row['goalId'] == goal_id and row.get('demandPlace') == bound for row in foreign):
                    raise ValueError(f'{view["viewId"]}: no Physics witness at {bound} for {goal_id}')
            if placement.get('earlierDemand') == 'localMathematics' and not any(
                    seed not in targets and goal_id in self.prerequisite_closure(seed) for seed in seeds):
                raise ValueError(f'{view["viewId"]}: no local Mathematics witness for {goal_id}')
            if placement['parentId'] not in parents:
                raise ValueError(f'{view["viewId"]}: missing planar-vector parent {placement["parentId"]}')
            leaf = dict(kind='goalEntry', goalId=goal_id)
            if not target:
                leaf.update(projectionRole='prerequisiteOnly', acquisitionPlacement=True)
            leaves = [leaf]
            if 'beforeGoalId' in placement:
                inserts.append((placement['parentId'], placement['beforeGoalId'], leaves))
            else:
                by_parent[placement['parentId']].append(leaf)
            if (closing := placement.get('closingTask')) is not None:
                if self.goals[closing['goalId']].get('requires') != [goal_id]:
                    raise ValueError(f'{view["viewId"]}: unrelated planar-vector closing task')
                if closing.get('parentId', '') is None:
                    # The closing task of a preparation takes the role of its goal: a
                    # preparation that nothing requires, which the learner's projection
                    # leaves out, as the closing task of the Physics goal b77a7e93 is
                    # absent where that goal is a preparation. Declared at the root, it
                    # overrides the target role of the canonical subtree that holds it.
                    if target:
                        raise ValueError(f'{view["viewId"]}: the closing task of a target has a place: {goal_id}')
                    view['rootNodes'][0:0] = [dict(kind='goalEntry', goalId=closing['goalId'], projectionRole='prerequisiteOnly')]
                    continue
                closing_leaf = dict(kind='goalEntry', goalId=closing['goalId'])
                if 'beforeGoalId' in placement and closing['parentId'] == placement['parentId']:
                    leaves.append(closing_leaf)
                else:
                    by_parent[closing['parentId']].append(closing_leaf)
        for parent_id, leaves in by_parent.items():
            parents[parent_id]['children'].extend(leaves)
        def insert_before(children, before, leaves):
            # Directly before the entry that holds the goal, also inside a nested section.
            for index, child in enumerate(children):
                if child['kind'] == 'structure':
                    if insert_before(child['children'], before, leaves):
                        return True
                elif before in self.atoms(child['goalId']):
                    children[index:index] = leaves
                    return True
            return False
        for parent_id, before, leaves in inserts:
            if not insert_before(parents[parent_id]['children'], before, leaves):
                raise ValueError(f'{view["viewId"]}: {before} is not below {parent_id}')
        if not later_decks:
            # With later decks refresh_course_preparations declares the order once its preparations stand.
            self.declare_orders(view)
        return view

    def apply_he_h1_placements(self, view):
        """Replay the approved H1 atomic role and place decisions on final structures.

        This is a view-only policy. A non-acquisition support reference elsewhere
        remains a reference, not a second place to learn an atomic goal.
        """
        view_id = view['viewId']
        filename = (view_id.replace('de-he-gym-math-', 'de-he-')
                    .replace('de-he-gym-sekii-math-', 'de-he-sekii-')
                    .replace('de-he-gym-seki-math-', 'de-he-seki-'))
        if filename not in getattr(self, 'he_h1_placements', {}):
            return
        policy = self.he_h1_placements[filename]

        def structures(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from structures(node['children'])

        by_id = {node['id']: node for node in structures(view['rootNodes'])}
        initially_nonempty = {key for key, node in by_id.items() if node['children']}
        if filename.startswith('de-he-sekii-') and 'he-lower-9-g9-9-3' not in by_id:
            node = structure('he-lower-9-g9-9-3',
                             '9.3 Quadratische Gleichungen und Funktionen – Vorbereitung', [])
            by_id['j9']['children'].append(node)
            by_id[node['id']] = node
        for row in policy['placements']:
            goal_id, destination, role = row['goalId'], row['destination'], row['role']
            target = by_id[destination]
            moved = []
            for parent in by_id.values():
                keep = []
                for child in parent['children']:
                    if child.get('goalId') == goal_id and (
                        parent is target or row['assessment'] or
                        child.get('projectionRole', 'target') == 'target' or
                        child.get('acquisitionPlacement')
                    ):
                        moved.append(child)
                    else:
                        keep.append(child)
                parent['children'] = keep
            if not moved and row['point'] != 'point6':
                raise ValueError(f'H1 source reference missing: {filename}, {goal_id}')
            entry = deepcopy(moved[0]) if moved else dict(kind='goalEntry', goalId=goal_id)
            if role == 'target':
                entry.pop('projectionRole', None)
            else:
                entry['projectionRole'] = 'prerequisiteOnly'
            entry.pop('acquisitionPlacement', None)
            if row.get('acquisitionPlacement'):
                entry['acquisitionPlacement'] = True
            target['children'].append(entry)

        def holds_goal(node, goal_id):
            # Since the Q2 cut the Themenfelder Q2.2 to Q2.5 have children; a replay finds a moved entry in them.
            return any(n.get('goalId') == goal_id or (n['kind'] == 'structure' and holds_goal(n, goal_id))
                       for n in node['children'])

        for row in policy['q2']:
            origin, destination = by_id[row['origin']], by_id[row['destination']]
            goal_id = row['goalId']
            matches = [n for n in origin['children'] if n.get('goalId') == goal_id]
            if not matches and holds_goal(destination, goal_id):
                continue  # Already normalized derived input, also inside a child of the destination.
            if len(matches) != 1:
                raise ValueError(f'H1 Q2 source reference missing or ambiguous: {filename}, {goal_id}')
            origin['children'].remove(matches[0])
            destination['children'].append(matches[0])
        def prune_empty(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    node['children'] = prune_empty(node['children'])
            return [n for n in nodes if n['kind'] != 'structure' or n['children']
                    or n['id'] not in initially_nonempty]

        view['rootNodes'] = prune_empty(view['rootNodes'])
        if policy.get('grade9Order'):
            children = by_id['j9-g9']['children']
            spatial = next(i for i, n in enumerate(children) if n.get('id') == 'he-seki-spatial-applications-g9')
            pythagoras = next(i for i, n in enumerate(children) if n.get('id') == 'he-lower-9-g9-9-5')
            if spatial < pythagoras:
                children[spatial], children[pythagoras] = children[pythagoras], children[spatial]

    def group_he_analysis(self, view):
        contents = self.group_he_introductory(view)
        if contents is None:
            return view
        self.group_he_q1_analysis(contents)
        self.group_he_q2(view, contents)
        self.group_he_q3(view, contents)
        self.group_he_q4(view, contents)
        self.declare_orders(view)
        return view

    def group_he_introductory(self, view):
        scope = view['scope']
        if scope.get('jurisdiction') != 'DE-HE' or scope.get('stage') == 'SekI':
            return None
        def sections(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield node
                    yield from sections(node['children'])
        contents = {node['id']: node for node in sections(view['rootNodes'])}
        if 'he-upper-0-e-1' not in contents:
            return None
        groups = self.he_introductory_analysis
        owners = {goal: group['id'] for group in groups for goal in group['goalIds'] + group['taskIds']}
        collected = defaultdict(list)
        fields = [contents[f'he-upper-0-e-{i}'] for i in range(1, 8)]
        phase = contents['e-phase']
        digital = 'he-upper-0-e-digital-tools'
        # Keep each original reference object; intact canonical subtrees may cover several goals in the same child.
        mixed_task = 'e7013f6e-6051-5c88-8b4b-e054dc8db4cc'
        # H1 may have returned a few original entries to their old direct parent on a replay.
        # Collect the reviewed children again so a second normalization produces the same sections.
        nested = {g['id'] for g in groups if g['id'] != g['parentId']}
        prior_digital = contents.get(digital)
        if prior_digital is not None:
            phase['children'].remove(prior_digital)
            collected[digital].extend(prior_digital['children'])
        phase_tasks = [entry for entry in phase['children'] if entry.get('goalId') == mixed_task]
        for entry in phase_tasks:
            phase['children'].remove(entry)
        # A cross-stage view keeps the E-phase tasks in its exercise section. A group may take
        # named tasks from there (`tasksFromExercises`), so that every Hessian view gives them
        # the same reviewed place as the Sek II views (911c3dd4, extremum package 1).
        lifted = {task: group['id'] for group in groups for task in group.get('tasksFromExercises', [])}
        if any(task not in group['taskIds'] for group in groups for task in group.get('tasksFromExercises', [])):
            raise ValueError('An analysis group lifts a task it does not own')
        exercises = contents.get('he-upper-0-exercises')
        if exercises is not None and lifted:
            remaining = []
            for entry in exercises['children']:
                if entry.get('goalId') in lifted and entry.get('projectionRole') != 'prerequisiteOnly':
                    collected[lifted[entry['goalId']]].append(entry)
                else:
                    remaining.append(entry)
            exercises['children'] = remaining
        for field in fields:
            keep = []
            entries = []
            for child in field['children']:
                if child.get('id') in nested:
                    entries.extend(child['children'])
                else:
                    entries.append(child)
            for entry in entries:
                goal = entry.get('goalId')
                if entry.get('projectionRole') == 'prerequisiteOnly' or not goal:
                    keep.append(entry)
                    continue
                if goal == mixed_task:
                    phase_tasks.append(entry)
                    continue
                atoms = self.atoms(goal) if entry['kind'] == 'canonicalSubtree' else {goal}
                destinations = {owners.get(atom) for atom in atoms}
                if len(destinations) != 1:
                    raise ValueError(f'{view["viewId"]}: mixed reference in analysis groups: {goal}')
                destination = destinations.pop()
                if destination is None:
                    keep.append(entry)
                else:
                    collected[destination].append(entry)
            field['children'] = keep
        for group in groups:
            key, parent = group['id'], group['parentId']
            entries = collected[key]
            if not entries:
                continue
            # An optional reviewed `order` places a closing task directly after its goal.
            sequence = group.get('order', group['goalIds'] + group['taskIds'])
            if sorted(sequence) != sorted(group['goalIds'] + group['taskIds']):
                raise ValueError(f'Analysis group order differs from its members: {key}')
            order = {goal: index for index, goal in enumerate(sequence)}
            def rank(entry):
                goal = entry['goalId']
                atoms = self.atoms(goal) if entry['kind'] == 'canonicalSubtree' else {goal}
                return min(order[atom] for atom in atoms)
            entries.sort(key=rank)
            if key == parent:
                contents[parent]['children'].extend(entries)
            else:
                child = structure(key, group['label'], entries)
                if key == digital:
                    index = phase['children'].index(fields[5]) + 1
                    phase['children'].insert(index, child)
                else:
                    contents[parent]['children'].append(child)
        if phase_tasks:
            index = phase['children'].index(fields[6]) + 1
            phase['children'][index:index] = phase_tasks
        return contents

    def group_he_q1_analysis(self, sections):
        """Keep reviewed references intact while restoring the same Q1 split on derived inputs."""
        integrals = sections['he-upper-1-q1-3']
        applications = sections['he-upper-1-q1-4']
        groups = self.he_q1_analysis['q13Children']
        transfers = self.he_q1_analysis['q14Transfers']
        order = {group['id']: group['goalIds'] for group in groups}
        order[applications['id']] = transfers
        owners = {goal: key for key, goals in order.items() for goal in goals}
        collected = defaultdict(list)

        def collect(entry, retained):
            if not entry.get('goalId') or entry.get('projectionRole') == 'prerequisiteOnly':
                retained.append(entry)
                return
            goal = entry['goalId']
            atoms = self.atoms(goal) if entry['kind'] == 'canonicalSubtree' else {goal}
            destinations = {owners.get(atom) for atom in atoms}
            if len(destinations) != 1:
                raise ValueError(f'{self.current_view_id}: mixed reference in Q1 analysis: {goal}')
            destination = destinations.pop()
            if destination is None:
                retained.append(entry)
            else:
                index = min(order[destination].index(atom) for atom in atoms)
                collected[destination].append((index, entry))

        for field in (integrals, applications):
            retained = []
            for entry in field['children']:
                if entry.get('id') in order:
                    for nested in entry['children']:
                        collect(nested, retained)
                else:
                    collect(entry, retained)
            field['children'] = retained

        def ordered_entries(key):
            return [entry for _, entry in sorted(collected[key], key=lambda pair: pair[0])]

        for group in groups:
            entries = ordered_entries(group['id'])
            if entries:
                integrals['children'].append(structure(group['id'], group['label'], entries))
        applications['children'][0:0] = ordered_entries(applications['id'])

    def group_he_q2(self, view, sections):
        """Group the Hessian Q2 Themenfelder into their reviewed children; references stay whole.

        Applies only to the eight Hessian views with the upper stage named in the configuration. A child is created
        only where it holds a regular target of the view's course. Preparations and course-filtered targets of a
        listed goal go with their child where it exists, otherwise they stay loose in the child's Themenfeld. Every
        other entry stays loose where it is. A replay first dissolves the children it created earlier. A nested
        section (the reviewed supplements) keeps its ID and becomes a child of its Themenfeld.
        """
        config = self.he_q2_groups
        if view['viewId'] not in config['viewIds']:
            return
        scope = view['scope']
        children = config['children']
        owners = {goal: child['id'] for child in children for goal in child['goalIds']}
        rank = {child['id']: {goal: i for i, goal in enumerate(child['goalIds'])} for child in children}
        known = {child['id'] for child in children}
        nested = config['nestedSections']
        missing = [field_id for field_id in config['fields'] if field_id not in sections]
        if missing:
            raise ValueError(f'{self.current_view_id}: Q2 Themenfeld missing: {missing}')
        retained = defaultdict(list)
        collected = defaultdict(list)

        def atoms_of(entry):
            return self.atoms(entry['goalId']) if entry['kind'] == 'canonicalSubtree' else {entry['goalId']}

        def collect(entry, home):
            if entry['kind'] == 'structure' or not entry.get('goalId'):
                retained[home].append(entry)
                return
            atoms = atoms_of(entry)
            destinations = {owners.get(atom) for atom in atoms}
            if len(destinations) != 1:
                raise ValueError(f'{self.current_view_id}: mixed reference in Q2 groups: {entry["goalId"]}')
            destination = destinations.pop()
            if destination is None:
                retained[home].append(entry)
            else:
                collected[destination].append((min(rank[destination][atom] for atom in atoms), entry))

        for field_id in config['fields']:
            for entry in sections[field_id]['children']:
                if entry['kind'] == 'structure' and entry['id'] in known and entry['id'] not in nested:
                    for inner in entry['children']:
                        collect(inner, field_id)
                elif entry['kind'] == 'structure' and entry['id'] in nested:
                    continue  # read as a field of its own
                else:
                    collect(entry, field_id)

        def regular(entry):
            return entry.get('projectionRole', 'target') != 'prerequisiteOnly' and any(
                self.goal_applies(atom, scope) for atom in atoms_of(entry))

        built = {}
        loose = defaultdict(list)
        for child in children:
            entries = [entry for _, entry in sorted(collected[child['id']], key=lambda pair: pair[0])]
            if any(regular(entry) for entry in entries):
                built[child['id']] = entries
            else:
                loose[child['parentId']].extend(entries)
        for section_id in nested:
            node = sections[section_id]
            for holder in sections.values():
                if node in holder['children']:
                    holder['children'].remove(node)
            if section_id not in built:
                raise ValueError(f'{self.current_view_id}: nested Q2 section without a regular target: {section_id}')
        for field_id in config['fields']:
            if field_id in nested:
                continue
            field = sections[field_id]
            field['children'] = retained[field_id] + loose[field_id]
            for child in children:
                if child['parentId'] != field_id or child['id'] not in built:
                    continue
                if child['id'] in nested:
                    node = sections[child['id']]
                    node['label'] = child['label']
                    node['children'] = retained[child['id']] + built[child['id']]
                    node.setdefault('childOrder', {'after': []})
                    field['children'].append(node)
                else:
                    field['children'].append(structure(child['id'], child['label'], built[child['id']]))

    def group_he_q3(self, view, sections):
        """Group the Hessian Q3 Themenfelder into their reviewed children and move goals to their Themenfeld.

        Applies only to the eight Hessian views with the upper stage named in the configuration, after the Q2 step.
        Every entry of Q3.1 to Q3.5 goes to the child or Themenfeld that owns its goals (Q3.4 has no children and owns
        its goals itself). A child is created only where it holds a regular understanding goal of the view's course (a
        task or a card deck alone creates none); otherwise its entries stay loose in its Themenfeld. The step refuses a
        view whose semester, Themenfelder or exercises are missing or not where the cut expects them. Preparations stay
        directly in their Themenfeld, and an entry of no listed goal stays where it is. A reference whose goals belong
        to several places is refused, except the two listed catalog clusters, which are opened into their direct
        children (recursively, only as far as needed). A replay first dissolves the children it created earlier, so a
        second normalization produces the same structure.
        """
        config = self.he_q3_groups
        if view['viewId'] not in config['viewIds']:
            return
        scope = view['scope']
        fields = config['fields']
        semester, exercises = config['semester'], config['exercises']
        if semester not in sections:
            raise ValueError(f'{self.current_view_id}: Q3 semester missing: {semester}')
        direct = {entry['id']: entry for entry in sections[semester]['children'] if entry['kind'] == 'structure'}
        missing = [field_id for field_id in fields if field_id not in direct]
        if missing:
            raise ValueError(f'{self.current_view_id}: Q3 Themenfeld missing: {missing}')
        if exercises not in direct or not direct[exercises]['children']:
            raise ValueError(f'{self.current_view_id}: Q3 exercises missing: {exercises}')
        children = config['children']
        for child in children:
            if child['parentId'] not in fields:
                raise ValueError(f'Q3 configuration: child {child["id"]} names no Themenfeld as parent')
        places = {child['id']: child['goalIds'] for child in children}
        places.update(config['fieldGoals'])
        owners = {goal: key for key, goals in places.items() for goal in goals}
        rank = {key: {goal: i for i, goal in enumerate(goals)} for key, goals in places.items()}
        parent_of = {child['id']: child['parentId'] for child in children}
        parent_of.update({field_id: field_id for field_id in config['fieldGoals']})
        for move in config['moves']:
            if parent_of.get(owners.get(move['goalId'])) != move['destination']:
                raise ValueError(f'Q3 configuration: move of {move["goalId"]} disagrees with its owning place')
        known = {child['id'] for child in children}
        split = set(config['splitClusters'])
        retained = defaultdict(list)
        collected = defaultdict(list)

        def atoms_of(entry):
            return self.atoms(entry['goalId']) if entry['kind'] == 'canonicalSubtree' else {entry['goalId']}

        def collect(entry, home):
            if entry['kind'] == 'structure' or not entry.get('goalId') or entry.get('projectionRole') == 'prerequisiteOnly':
                retained[home].append(entry)
                return
            atoms = atoms_of(entry)
            destinations = {owners.get(atom) for atom in atoms}
            if len(destinations) != 1:
                if entry['kind'] == 'canonicalSubtree' and entry['goalId'] in split and set(entry) == {'kind', 'goalId'}:
                    for inner in self.goals[entry['goalId']].get('contains', []):
                        collect(dict(kind='canonicalSubtree', goalId=inner), home)
                    return
                raise ValueError(f'{self.current_view_id}: mixed reference in Q3 groups: {entry["goalId"]}')
            destination = destinations.pop()
            if destination is None:
                retained[home].append(entry)
            else:
                collected[destination].append((min(rank[destination][atom] for atom in atoms), entry))

        for field_id in fields:
            for entry in sections[field_id]['children']:
                if entry['kind'] == 'structure' and entry['id'] in known:
                    for inner in entry['children']:
                        collect(inner, field_id)
                else:
                    collect(entry, field_id)

        def understanding(atom):
            # As atomicGoalKind in app/src/utils/taskUnitPlacement.ts: neither an assessment nor a memory goal.
            goal = self.goals[atom]
            kind, semantic = (str(goal.get(key) or '').strip().lower() for key in ('nodeKind', 'semanticKind'))
            tags = [tag for tag in goal.get('tags', []) if isinstance(tag, str)]
            if kind == 'exam' or goal.get('examData') is not None or semantic in ('practiceassessment', 'assessment'):
                return False
            return not (kind == 'memory' or semantic in ('memory', 'memorization')
                        or isinstance((goal.get('extendedData') or {}).get('vocabularySource'), str)
                        or any(tag.startswith('srs-deck') or tag == 'memorization' for tag in tags))

        def regular(entry):
            return entry.get('projectionRole', 'target') != 'prerequisiteOnly' and any(
                understanding(atom) and self.goal_applies(atom, scope) for atom in atoms_of(entry))

        def ordered(key):
            return [entry for _, entry in sorted(collected[key], key=lambda pair: pair[0])]

        built = {}
        loose = defaultdict(list)
        for child in children:
            entries = ordered(child['id'])
            if any(regular(entry) for entry in entries):
                built[child['id']] = entries
            else:
                loose[child['parentId']].extend(entries)
        for field_id in fields:
            field = sections[field_id]
            field['children'] = retained[field_id] + loose[field_id] + ordered(field_id) + [
                structure(child['id'], child['label'], built[child['id']])
                for child in children if child['parentId'] == field_id and child['id'] in built]

    def group_he_q4(self, view, sections):
        """Group the Hessian Q4 Themenfelder into their reviewed children, Q4.2 in two levels, and move goals to Q4.3.

        Applies only to the eight Hessian views with the upper stage named in the configuration, after the Q3 step.
        Q4.1 and Q4.3 get leaves directly; Q4.2 gets the sections A to G and under them their leaves. Every entry of the
        three Themenfelder goes to the leaf that owns its goals. A leaf is created only where it holds a regular
        understanding goal of the view's course (a task or a card deck alone creates none); otherwise its entries stay
        loose in its Themenfeld. A section is created only where one of its leaves is. Preparations stay directly in
        their Themenfeld, and an entry of no listed goal stays where it is. The listed catalog cluster (a5f07620, a
        whole Leistungskurs subtree of Q4.2) is opened into one explicit atom reference per atom; any other reference
        whose goals belong to several leaves is refused. The step refuses a view whose semester, Themenfelder or
        exercises are missing or not where the cut expects them, and a configuration whose section or leaf names no
        Themenfeld or section as its parent. Nothing configured is dropped silently: every goal of a leaf must stand in
        the view below its origin Themenfeld (the one of its leaf, for a moved goal the origin the move names, or its
        destination when the view is already cut), and after the step no structure below the semester may carry an ID
        the configuration does not name. A replay first dissolves the sections and leaves it created earlier, so a
        second normalization produces the same structure.
        """
        config = self.he_q4_groups
        if view['viewId'] not in config['viewIds']:
            return
        scope = view['scope']
        fields = config['fields']
        semester, exercises = config['semester'], config['exercises']
        if semester not in sections:
            raise ValueError(f'{self.current_view_id}: Q4 semester missing: {semester}')
        direct = {entry['id']: entry for entry in sections[semester]['children'] if entry['kind'] == 'structure'}
        missing = [field_id for field_id in fields if field_id not in direct]
        if missing:
            raise ValueError(f'{self.current_view_id}: Q4 Themenfeld missing: {missing}')
        if exercises not in direct or not direct[exercises]['children']:
            raise ValueError(f'{self.current_view_id}: Q4 exercises missing: {exercises}')
        groups = config['sections']
        children = config['children']
        field_of = {}
        for group in groups:
            if group['parentId'] not in fields:
                raise ValueError(f'Q4 configuration: section {group["id"]} names no Themenfeld as parent')
            field_of[group['id']] = group['parentId']
        for child in children:
            if child['parentId'] in fields:
                field_of[child['id']] = child['parentId']
            elif child['parentId'] in field_of and child['parentId'] not in {c['id'] for c in children}:
                field_of[child['id']] = field_of[child['parentId']]
            else:
                raise ValueError(f'Q4 configuration: child {child["id"]} names no Themenfeld or section as parent')
        owners = {goal: child['id'] for child in children for goal in child['goalIds']}
        rank = {child['id']: {goal: i for i, goal in enumerate(child['goalIds'])} for child in children}
        moved = {}
        for move in config['moves']:
            if field_of.get(owners.get(move['goalId'])) != move['destination']:
                raise ValueError(f'Q4 configuration: move of {move["goalId"]} disagrees with its owning place')
            if move['origin'] not in fields or move['origin'] == move['destination']:
                raise ValueError(f'Q4 configuration: move of {move["goalId"]} names no other Themenfeld as origin')
            moved[move['goalId']] = move
        known = set(field_of)
        named = {semester, exercises, *fields, *known}
        atomized = set(config['atomizedClusters'])

        def below(node):
            for child in node['children']:
                if child['kind'] == 'structure':
                    yield child
                    yield from below(child)

        def held(node):
            # Every atom referenced anywhere below a node, preparations and unnamed structures included.
            atoms = set()
            for child in node['children']:
                if child['kind'] == 'structure':
                    atoms |= held(child)
                elif child.get('goalId'):
                    atoms |= self.atoms(child['goalId']) if child['kind'] == 'canonicalSubtree' else {child['goalId']}
            return atoms

        before = Counter(self.q4_entries(sections[semester]))
        roles = self.atomic_roles(view['rootNodes'])
        # Both authored courses keep the same section. The stored course
        # filters out the matrix task in the Grundkurs.
        source = direct[exercises]['children']
        for goal in COMPLEX_CLOSING_TASKS:
            reference = dict(kind='goalEntry', goalId=goal)
            if before[goal, 'target', False] != 1:
                raise ValueError(f"{self.current_view_id}: expected one regular complex closing task {goal}")
            if reference in source:
                source.remove(reference)
                sections[field_of[owners[goal]]]['children'].append(reference)

        already_cut = any(node['id'] in known for field_id in fields for node in below(sections[field_id]))
        present = {field_id: held(sections[field_id]) for field_id in fields}
        for child in children:
            for goal in child['goalIds']:
                move = moved.get(goal)
                origins = ([move['origin']] + ([move['destination']] if already_cut else [])
                           if move else [field_of[child['id']]])
                if not any(goal in present[origin] for origin in origins):
                    raise ValueError(f'{self.current_view_id}: Q4 goal {goal} of {child["id"]} is missing from its '
                                     f'origin {" or ".join(origins)}')
        retained = defaultdict(list)
        collected = defaultdict(list)

        def atoms_of(entry):
            return self.atoms(entry['goalId']) if entry['kind'] == 'canonicalSubtree' else {entry['goalId']}

        def catalog_atoms(goal_id):
            # The atoms of a catalog cluster in catalog order, for a deterministic replay.
            goal = self.goals[goal_id]
            if not goal.get('contains'):
                return [goal_id]
            ordered = []
            for inner in goal['contains']:
                ordered.extend(atom for atom in catalog_atoms(inner.split(':')[-1]) if atom not in ordered)
            return ordered

        def collect(entry, home):
            if entry['kind'] == 'structure':
                if entry['id'] in known:
                    for inner in entry['children']:
                        collect(inner, home)
                else:
                    retained[home].append(entry)
                return
            if not entry.get('goalId') or entry.get('projectionRole') == 'prerequisiteOnly':
                retained[home].append(entry)
                return
            atoms = atoms_of(entry)
            destinations = {owners.get(atom) for atom in atoms}
            if len(destinations) != 1:
                if entry['kind'] == 'canonicalSubtree' and entry['goalId'] in atomized and set(entry) == {'kind', 'goalId'}:
                    for atom in catalog_atoms(entry['goalId']):
                        collect(dict(kind='goalEntry', goalId=atom), home)
                    return
                raise ValueError(f'{self.current_view_id}: mixed reference in Q4 groups: {entry["goalId"]}')
            destination = destinations.pop()
            if destination is None:
                retained[home].append(entry)
            else:
                collected[destination].append((min(rank[destination][atom] for atom in atoms), entry))

        for field_id in fields:
            for entry in sections[field_id]['children']:
                collect(entry, field_id)

        def understanding(atom):
            # As atomicGoalKind in app/src/utils/taskUnitPlacement.ts: neither an assessment nor a memory goal.
            goal = self.goals[atom]
            kind, semantic = (str(goal.get(key) or '').strip().lower() for key in ('nodeKind', 'semanticKind'))
            tags = [tag for tag in goal.get('tags', []) if isinstance(tag, str)]
            if kind == 'exam' or goal.get('examData') is not None or semantic in ('practiceassessment', 'assessment'):
                return False
            return not (kind == 'memory' or semantic in ('memory', 'memorization')
                        or isinstance((goal.get('extendedData') or {}).get('vocabularySource'), str)
                        or any(tag.startswith('srs-deck') or tag == 'memorization' for tag in tags))

        def regular(entry):
            return entry.get('projectionRole', 'target') != 'prerequisiteOnly' and any(
                understanding(atom) and self.goal_applies(atom, scope) for atom in atoms_of(entry))

        built = {}
        loose = defaultdict(list)
        for child in children:
            entries = [entry for _, entry in sorted(collected[child['id']], key=lambda pair: pair[0])]
            if any(regular(entry) for entry in entries):
                built[child['id']] = structure(child['id'], child['label'], entries)
                if 'labelEn' in child:
                    built[child['id']]['labelEn'] = child['labelEn']
            else:
                loose[field_of[child['id']]].extend(entries)
        for group in groups:
            leaves = [built.pop(child['id']) for child in children if child['parentId'] == group['id'] and child['id'] in built]
            if leaves:
                built[group['id']] = structure(group['id'], group['label'], leaves)
        for field_id in fields:
            sections[field_id]['children'] = retained[field_id] + loose[field_id] + [
                built[node['id']] for node in groups + children
                if node['parentId'] == field_id and node['id'] in built]
        if Counter(self.q4_entries(sections[semester])) != before or self.atomic_roles(view['rootNodes']) != roles:
            raise ValueError(f'{self.current_view_id}: the Q4 cut changed the entries or atomic roles of Q4')
        unnamed = [node['id'] for node in below(sections[semester]) if node['id'] not in named]
        if unnamed:
            raise ValueError(f'{self.current_view_id}: structures below Q4 that the Q4 group file does not name: {unnamed}')

    def q4_entries(self, node):
        """Each atom of the entries below a section with its role and learning-place flag (a multiset)."""
        for entry in node['children']:
            if entry['kind'] == 'structure':
                yield from self.q4_entries(entry)
                continue
            atoms = self.atoms(entry['goalId']) if entry['kind'] == 'canonicalSubtree' else {entry['goalId']}
            for atom in sorted(atoms):
                yield atom, entry.get('projectionRole', 'target'), entry.get('acquisitionPlacement') is True

    def group_he_seki(self, view):
        """Group twelve Hessian Sek I (G9) sections into their reviewed topic children and move goals to 10.4.

        Applies only to the five views named in the configuration (the Sek I view for G9 and the four cross-stage views
        for G9 or without a duration; never a G8 view), after the upper-stage steps. A reviewed move first carries every
        entry of its origin section (also inside the origin's earlier children) whose goals are all listed to its
        destination section, whatever its role; a reference that holds listed and unlisted goals is refused. Then every
        entry of a configured section goes to the child of that section that owns its goals. A child is created only
        where it holds a regular understanding goal of the view's course; otherwise its entries stay loose in the
        section, and a child that would hold only a task or a card deck is refused. Preparations and entries of no
        listed goal stay directly in the section, before the children. A reference whose goals belong to several places
        is refused. Nothing configured is dropped silently: the step refuses a view in which a configured section is
        missing, a configured goal that is no atomic catalog goal, a goal listed in more than one move, a configured goal
        that does not stand below its origin section (the section of its child; for a moved goal the origin its move
        names, or its destination once that destination section holds a child of its own, and then never the other of
        the two) unless the configuration lists it for the view under `notInOrigin`, a goal listed there that does stand
        in its origin, a move that names no other configured section as origin or whose goals belong to no child of its
        destination, a child that stands anywhere but directly below the section the group file names it for, a
        regular understanding goal that stays loose in a configured section, a structure below a configured section
        that the group file does not name for it, and any change of the view's entries, roles or learning-place flags.
        Whether a section is cut is read per section. A replay first dissolves the children it created earlier, so a
        second normalization produces the same view. The sibling order then follows from the actual demand
        (`declare_orders`).
        """
        if view['scope'].get('jurisdiction') != 'DE-HE' or view['viewId'] not in self.he_seki_groups['viewIds']:
            return view
        config = self.he_seki_groups
        scope = view['scope']
        configured = config['sections']
        sections = {}

        def walk(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    sections[node['id']] = node
                    walk(node['children'])
        walk(view['rootNodes'])
        missing = [section_id for section_id in configured if section_id not in sections]
        if missing:
            raise ValueError(f'{self.current_view_id}: Sek I section missing: {missing}')
        owners, rank, section_of = {}, {}, {}
        for section_id, children in configured.items():
            for child in children:
                if not child['id'].startswith(section_id + '-') or child['id'] in section_of:
                    raise ValueError(f'Sek I configuration: child {child["id"]} does not continue the ID of {section_id}')
                section_of[child['id']] = section_id
                rank[child['id']] = {goal: index for index, goal in enumerate(child['goalIds'])}
                for goal in child['goalIds']:
                    if goal not in self.goals or self.goals[goal].get('contains') or goal in owners:
                        raise ValueError(f'Sek I configuration: {goal} of {child["id"]} is no atomic catalog goal '
                                         'or is listed twice')
                    owners[goal] = child['id']
        # Child IDs count per section: a section dissolves and accepts only the children the group file names for it.
        own = {section_id: {child['id'] for child in children} for section_id, children in configured.items()}
        moved = {}
        for move in config['moves']:
            if move['origin'] not in configured or move['origin'] == move['destination']:
                raise ValueError(f'Sek I configuration: move to {move["destination"]} names no other configured '
                                 f'section as origin: {move["origin"]}')
            for goal in move['goalIds']:
                if goal in moved:
                    raise ValueError(f'Sek I configuration: {goal} is listed in more than one move')
                if section_of.get(owners.get(goal)) != move['destination']:
                    raise ValueError(f'Sek I configuration: move of {goal} disagrees with its owning place')
                moved[goal] = move
        excepted = config['notInOrigin'][view['viewId']]
        if set(excepted) - set(owners):
            raise ValueError(f'Sek I configuration: notInOrigin names goals of no child: {sorted(set(excepted) - set(owners))}')

        def atoms_of(entry):
            return self.atoms(entry['goalId']) if entry['kind'] == 'canonicalSubtree' else {entry['goalId']}

        def below(node):
            for child in node['children']:
                if child['kind'] == 'structure':
                    yield child
                    yield from below(child)

        def held(node):
            # Every atom referenced anywhere below a node, preparations and unnamed structures included.
            atoms = set()
            for child in node['children']:
                if child['kind'] == 'structure':
                    atoms |= held(child)
                elif child.get('goalId'):
                    atoms |= atoms_of(child)
            return atoms

        def placed(nodes, parent):
            for node in nodes:
                if node['kind'] == 'structure':
                    if node['id'] in section_of and parent != section_of[node['id']]:
                        raise ValueError(f'{self.current_view_id}: Sek I child {node["id"]} stands below {parent}, but '
                                         f'the group file names it for {section_of[node["id"]]}')
                    placed(node['children'], node['id'])
        placed(view['rootNodes'], None)
        # A section is cut when it holds a child of its own; a moved goal stands in its destination only once that
        # destination is cut, and before in its origin, never in both.
        cut = {section_id: any(child['kind'] == 'structure' and child['id'] in own[section_id]
                               for child in sections[section_id]['children']) for section_id in configured}
        present = {section_id: held(sections[section_id]) for section_id in configured}
        for goal, child_id in owners.items():
            move = moved.get(goal)
            if move:
                origin, other = ((move['destination'], move['origin']) if cut[move['destination']]
                                 else (move['origin'], move['destination']))
            else:
                origin, other = section_of[child_id], None
            there = goal in present[origin]
            if goal in excepted and there:
                raise ValueError(f'{self.current_view_id}: Sek I goal {goal} of {child_id} stands in its origin '
                                 f'{origin}, but the group file lists it under notInOrigin')
            if goal not in excepted and not there:
                raise ValueError(f'{self.current_view_id}: Sek I goal {goal} of {child_id} is missing from its '
                                 f'origin {origin}')
            if other and goal in present[other]:
                raise ValueError(f'{self.current_view_id}: Sek I goal {goal} of {child_id} stands in {other}, but '
                                 f'its move expects it only in {origin}')
        whole = {'children': view['rootNodes']}
        before = Counter(self.q4_entries(whole))
        roles = self.atomic_roles(view['rootNodes'])

        def flat(section):
            for entry in section['children']:
                if entry['kind'] == 'structure' and entry['id'] in own[section['id']]:
                    yield from entry['children']
                else:
                    yield entry

        for move in config['moves']:
            origin, destination = sections[move['origin']], sections[move['destination']]
            listed = set(move['goalIds'])
            kept, moving = [], []
            for entry in flat(origin):
                atoms = atoms_of(entry) if entry['kind'] != 'structure' and entry.get('goalId') else set()
                if atoms and atoms <= listed:
                    moving.append(entry)
                elif atoms & listed:
                    raise ValueError(f'{self.current_view_id}: mixed reference in Sek I move: {entry["goalId"]}')
                else:
                    kept.append(entry)
            if moving:
                origin['children'] = kept
                destination['children'].extend(moving)

        def understanding(atom):
            # As atomicGoalKind in app/src/utils/taskUnitPlacement.ts: neither an assessment nor a memory goal.
            goal = self.goals[atom]
            kind, semantic = (str(goal.get(key) or '').strip().lower() for key in ('nodeKind', 'semanticKind'))
            tags = [tag for tag in goal.get('tags', []) if isinstance(tag, str)]
            if kind == 'exam' or goal.get('examData') is not None or semantic in ('practiceassessment', 'assessment'):
                return False
            return not (kind == 'memory' or semantic in ('memory', 'memorization')
                        or isinstance((goal.get('extendedData') or {}).get('vocabularySource'), str)
                        or any(tag.startswith('srs-deck') or tag == 'memorization' for tag in tags))

        def regular(entry, only_understanding):
            return entry.get('projectionRole', 'target') != 'prerequisiteOnly' and any(
                (understanding(atom) or not only_understanding) and self.goal_applies(atom, scope)
                for atom in atoms_of(entry))

        for section_id, children in configured.items():
            section = sections[section_id]
            local = {goal: child['id'] for child in children for goal in child['goalIds']}
            retained, collected = [], defaultdict(list)
            for entry in list(flat(section)):
                if entry['kind'] == 'structure' or not entry.get('goalId'):
                    retained.append(entry)
                    continue
                atoms = atoms_of(entry)
                destinations = {local.get(atom) for atom in atoms}
                if len(destinations) != 1:
                    raise ValueError(f'{self.current_view_id}: mixed reference in Sek I groups: {entry["goalId"]}')
                destination = destinations.pop()
                if destination is None:
                    retained.append(entry)
                else:
                    collected[destination].append((min(rank[destination][atom] for atom in atoms), entry))
            built, loose = [], []
            for child in children:
                entries = [entry for _, entry in sorted(collected[child['id']], key=lambda pair: pair[0])]
                if any(regular(entry, True) for entry in entries):
                    built.append(structure(child['id'], child['label'], entries))
                elif any(regular(entry, False) for entry in entries):
                    raise ValueError(f'{self.current_view_id}: Sek I child {child["id"]} would hold only a task or a '
                                     'card deck')
                else:
                    loose.extend(entries)
            stray = [entry['goalId'] for entry in retained
                     if entry['kind'] != 'structure' and entry.get('goalId') and regular(entry, True)]
            if stray:
                raise ValueError(f'{self.current_view_id}: regular understanding goals in {section_id} that the Sek I '
                                 f'group file does not place: {stray}')
            section['children'] = retained + loose + built
        if Counter(self.q4_entries(whole)) != before or self.atomic_roles(view['rootNodes']) != roles:
            raise ValueError(f'{self.current_view_id}: the Sek I cut changed the entries or atomic roles of the view')
        unnamed = [node['id'] for section_id in configured for node in below(sections[section_id])
                   if node['id'] not in own[section_id]]
        if unnamed:
            raise ValueError(f'{self.current_view_id}: structures below the Sek I sections that the Sek I group file '
                             f'does not name: {unnamed}')
        self.declare_orders(view)
        return view

    def place_reviewed_exam_preparations(self, view):
        """Place only the reviewed preparations in the section where the task is actually offered."""
        state = view.get('scope', {}).get('jurisdiction', 'DE').split('-')[-1].lower()
        name = view.get('viewId')
        lower = name == f'de-{state}-gym-seki-math'
        combined = name in (f'de-{state}-gym-math-gk', f'de-{state}-gym-math-lk')
        if not (lower or combined):
            return
        if state in ('bw', 'hh', 'nw', 'sl', 'st', 'th') or (combined and state in ('rp', 'sh')):
            # J6: table construction before the number line used for signed measurements.
            self.place_exam_preparation(view, 'f39c49c7-003b-471a-a33e-6cfea1d7b7b1',
                                        '54ce7136-5bdd-5d36-b0a5-f9a781bff82a',
                                        'f6b13b8e-1ecd-5420-905d-21290aa996a6',
                                        '7a2a5706-aff4-4fd0-b092-1779d6ecbc1f')
        if state in ('bb', 'be', 'hb') or (lower and state == 'de'):
            # J8: switching representations before using linear cost models.
            self.place_exam_preparation(view, 'f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0',
                                        '4553367f-6265-511b-8632-46d99109e69b',
                                        'e09072f9-67d9-412c-b872-24ecbf329232',
                                        '5fb3ee61-059c-47f4-8c6f-7285d7982a41')
        if state in ('bb', 'be', 'de', 'ni'):
            # J10: counting selections before comparing the model with a simulation.
            self.place_exam_preparation(view, '3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6',
                                        'e5055665-89ae-5be6-8fc7-42a9e991d63d',
                                        'e55edcb9-2184-4a24-890e-70cc91028990',
                                        'cb20dd6b-c4ff-4a1b-9636-3b3d6ea86aa8')

    def place_exam_preparation(self, view, preparation, task, anchor_goal, exam_cluster):
        def entries(nodes, parent=None):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield from entries(node['children'], node)
                elif parent is not None:
                    yield parent, node

        refs = list(entries(view['rootNodes']))
        regular = [(group, node) for group, node in refs if node.get('projectionRole', 'target') == 'target']
        exams = [group for group, node in regular if node.get('goalId') == task and exam_cluster in group['id']]
        markers = [(group, node) for group, node in refs if node.get('goalId') == preparation and
                   node.get('projectionRole') == 'prerequisiteOnly' and node.get('acquisitionPlacement') is True]
        if not exams or not markers:
            return
        # A Sek I excerpt expands some GK subtrees into nested sections. Always
        # resolve the anchor again against the actual tree of the current view.
        anchors = [(group, node) for group, node in regular if node.get('goalId') == anchor_goal or
                   (node['kind'] == 'canonicalSubtree' and anchor_goal in self.atoms(node['goalId']))]
        if len(exams) != 1 or len(markers) != 1 or len(anchors) != 1 or anchors[0][0] is exams[0]:
            raise ValueError(f"{view['viewId']}: ambiguous preparation or anchor for {task}")
        source, marker = markers[0]
        destination, anchor = anchors[0]
        if source is not destination and source is not exams[0] and not any(
                parent is destination for parent, _ in entries(source['children'])):
            raise ValueError(f"{view['viewId']}: unexpected placement of {preparation} outside the reviewed groups")
        source['children'].remove(marker)
        children = destination['children']
        children.insert(children.index(anchor), marker)

    def place_complex_applications(self, view):
        """Keep the new goals beside the work they test in their reviewed teaching contexts."""
        if COMPLEX_TRANSLATION not in self.goals:
            return view
        roots = view['rootNodes']
        hessian = view['viewId'] in self.he_q4_groups['viewIds']
        bavarian = view['viewId'] in {'de-by-gym-math-lk', 'de-by-gym-sekii-math-lk'}
        after_addition = '22b66c1e-50b1-505f-a388-c39131a4e1c3'
        placements = {after_addition: [COMPLEX_TRANSLATION, TRANSLATION_EXAM],
                      ROOTS_OF_UNITY: [ROOTS_OF_UNITY_EXAM]}
        managed = {goal for goals in placements.values() for goal in goals}
        # Expanded national and NRW subtrees also contain the Hessian opening.
        managed.add(COMPLEX_OPENING)
        anchors = defaultdict(list)

        def collect(nodes):
            nodes[:] = [node for node in nodes if node.get('goalId') not in managed]
            for node in nodes:
                if node['kind'] == 'structure':
                    collect(node['children'])
                elif node.get('goalId') in placements and node.get('projectionRole', 'target') == 'target':
                    anchors[node['goalId']].append((nodes, node))

        collect(roots)
        inherited = self.atomic_roles(roots)
        # National views have no jurisdiction filter. A whole inherited subtree
        # must not turn a regional opening into a national target.
        if not view['scope'].get('jurisdiction') and inherited.get(COMPLEX_OPENING) == 'target':
            roots.insert(0, dict(kind='goalEntry', goalId=COMPLEX_OPENING, projectionRole='prerequisiteOnly'))
        for anchor, goals in placements.items():
            if bavarian or (hessian and anchor == after_addition):
                # The Q4 grouping step diagnoses a missing Hessian field or addition.
                if hessian and not anchors[anchor]:
                    continue
                if len(anchors[anchor]) != 1 or not all(self.goal_applies(g, view['scope']) for g in goals):
                    raise ValueError(f"{view['viewId']}: expected one source place following {anchor}")
                nodes, node = anchors[anchor][0]
                position = nodes.index(node) + 1
                nodes[position:position] = [dict(kind='goalEntry', goalId=g) for g in goals]
                if hessian:
                    # An own opening of the Hessian unit. It adds no dependency to arithmetic.
                    if not self.goal_applies(COMPLEX_OPENING, view['scope']):
                        raise ValueError(f"{view['viewId']}: complex opening is outside this course")
                    nodes.insert(position - 1, dict(kind='goalEntry', goalId=COMPLEX_OPENING))
            else:
                # A whole inherited subtree must not create another course obligation.
                # No selected target requires the excluded applications.
                for g in goals:
                    if inherited.get(g) == 'target':
                        roots.insert(0, dict(kind='goalEntry', goalId=g, projectionRole='prerequisiteOnly'))
        return view

    def place_complex_coordinates(self, view):
        """Learn the pair notation where complex arithmetic starts, never as another course target."""
        addition = '22b66c1e-50b1-505f-a388-c39131a4e1c3'
        roots = view['rootNodes']
        roles = self.atomic_roles(roots)
        if roles.get(addition) != 'target' or not self.goal_applies(addition, view['scope']):
            return view

        def entries(nodes):
            for node in nodes:
                yield nodes, node
                if node['kind'] == 'structure':
                    yield from entries(node['children'])

        anchors = [(nodes, node) for nodes, node in entries(roots)
                   if node.get('projectionRole', 'target') == 'target' and
                   (node.get('goalId') == addition or
                    (node['kind'] == 'canonicalSubtree' and addition in self.atoms(node['goalId'])))]
        if len(anchors) != 1:
            raise ValueError(f"{view['viewId']}: expected one entry into complex arithmetic")
        children, anchor = anchors[0]
        # A wrapper may already have expanded the canonical subtree into its
        # individual children. Give the pair a single explicit place in both cases.
        children[:] = [child for child in children if child.get('goalId') != COMPLEX_COORDINATES]
        preparation = dict(kind='goalEntry', goalId=COMPLEX_COORDINATES,
                           projectionRole='prerequisiteOnly', acquisitionPlacement=True)
        # Keep the preparation with the arithmetic it unlocks. In Hesse this puts it
        # after the unit opening, so a first visit needs no change of focus in chat.
        children.insert(children.index(anchor), preparation)

        if self.atomic_roles(roots).get(COMPLEX_COORDINATES) != 'prerequisiteOnly':
            raise ValueError(f"{view['viewId']}: complex coordinates would become a course target")
        self.declare_orders(view)
        return view

    def place_cistern_task(self, view):
        """Keep the one canonical task with the later stock skill in Bavaria and NRW."""
        scope = view['scope']
        after = CISTERN_AFTER.get(scope.get('jurisdiction'))
        if not after or scope.get('stage') == 'SekI':
            return
        roots = view['rootNodes']
        anchors = []

        def collect(nodes):
            # NRW expands the Q1 task collection. Move its child, leaving
            # the published section and every other assessment intact.
            nodes[:] = [node for node in nodes if node.get('goalId') != CISTERN_TASK]
            for node in nodes:
                if node['kind'] == 'structure':
                    collect(node['children'])
                elif node.get('goalId') == after and node.get('projectionRole', 'target') == 'target':
                    anchors.append((nodes, node))

        collect(roots)
        roles = self.atomic_roles(roots)
        if (len(anchors) != 1 or CISTERN_TASK in roles or not self.goal_applies(CISTERN_TASK, scope)
                or any(roles.get(goal) != 'target' for goal in self.goals[CISTERN_TASK]['requires'])):
            raise ValueError(f"{view['viewId']}: expected a single place for the cistern after both stock skills")
        nodes, anchor = anchors[0]
        nodes.insert(nodes.index(anchor) + 1, dict(kind='goalEntry', goalId=CISTERN_TASK))
        self.declare_orders(view)

    def place_motion_math(self, view):
        """Use the existing goals at first use, keeping the later source labels and their section IDs."""
        state, stage = view['scope'].get('jurisdiction'), view['scope']['stage']
        # Only the canonical Gymnasium catalogue has these goals and topic IDs.
        # Jurisdiction and stage alone also match independent subtrees.
        if view.get('landscapeId') != '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced':
            return
        # A regular Maths target takes precedence over a Physics preparation.
        # The Sek I excerpts inherit the placement from the full Grundkurs.
        early_axes = {'DE-NI': 'j5', 'DE-NW': 'j5-6', 'DE-SN': 'j5'}
        # In these courses the first year of the existing diagram unit
        # also covers drawing a graph from a table. Retain the full-course
        # year in the upper excerpt, before interpreting a journey.
        graph_year = {'DE-BW': 'j7-8', 'DE-HH': 'j7-8', 'DE-MV': 'j7', 'DE-RP': 'j7-8',
                      'DE-SH': 'j7-8-9', 'DE-SL': 'j7', 'DE-TH': 'j7-8'}
        learning_year = {'DE-BY': 'j7', 'DE-BB': 'j7', 'DE-BE': 'j7', 'DE-ST': 'j5-6', 'DE-HB': 'j7', **early_axes, **graph_year}
        upper = stage == 'SekII' and state in learning_year
        early_functions = stage == 'CrossStage' and state in ('DE-BW', 'DE-BY')
        excerpt = view['viewId'] == 'de-bw-gym-seki-math'
        if not (upper or early_functions or excerpt) and not (stage == 'CrossStage' and (state in early_axes or state == 'DE-ST')):
            return
        roots = view['rootNodes']
        axes = '80c232f1-8f72-5829-9dbe-5a610ccab3be'
        functions = '09f47964-2cd0-410e-93ee-9632b582fc91'
        values = 'c65ecabf-d00b-4e2d-99ae-b64692325ffb'
        sections = {}
        places = defaultdict(list)

        def visit(nodes, parent_id=None):
            for index, node in enumerate(nodes):
                # The upper excerpts still hold the axis skill inside a larger
                # subtree. Open only its ancestry. The siblings stay in place.
                if (upper and node['kind'] == 'canonicalSubtree' and node.get('projectionRole', 'target') == 'target'
                        and node['goalId'] != axes and axes in self.atoms(node['goalId'])):
                    node = nodes[index] = self.open_topic_reference(parent_id, node)
                if node['kind'] == 'structure':
                    sections[node['id']] = node['children']
                    visit(node['children'], node['id'])
                elif node.get('projectionRole', 'target') == 'target':
                    places[node['goalId']].append((nodes, node))

        before = self.atomic_roles(roots)
        visit(roots)

        def move(goal, target, at):
            if len(places[goal]) != 1:
                raise ValueError(f"{view['viewId']}: expected one target for {goal}, found {len(places[goal])}")
            current, ref = places[goal][0]
            current.remove(ref)
            target.insert(at, ref)
            if not current:
                raise ValueError(f"{view['viewId']}: emptied the previous section of {goal}")

        if excerpt:
            # The excerpt has its own source. Keep the existing support section and
            # its original ID, as well as both preparation-only roles.
            linear = sections['math-layout-seki-j7-8-domain-linear']
            concept = 'jg7_8_funktionen-seki-j7-8'
            ref = 'math-layout-sekii-q-required-foundations-content-c9d92f32-167a-4006-a940-b8063a6ed434'
            earlier = sections['math-layout-seki-j9-10']
            (parent, item), = [(items, entry) for items in (linear, earlier)
                            for entry in items if entry.get('id') == ref]
            if [entry.get('goalId') for entry in item['children']] != [values]:
                raise ValueError(f"{view['viewId']}: check function-value preparation")
            parent.remove(item)
            at, = [i for i, n in enumerate(linear) if n.get('id') == concept]
            linear.insert(at + 1, item)
            refs = sections[concept]
            start, = [n for n in refs if n.get('goalId') == MATH_ORIENTATION]
            refs.remove(start)
            refs.insert(0, start)
            if self.atomic_roles(roots) != before:
                raise ValueError(f"{view['viewId']}: changed mathematics preparation roles")
            self.declare_orders(view)
            return

        if early_functions:
            # BY M8 1, BW 3.2.4 (5), (12). A time is the input, position the output.
            # Physics already uses this in grade 8 (BW 7/8).
            target = ('jg7_8_funktionen-seki-j7-8' if state == 'DE-BW' else
                      view['scope']['courseProfile'].lower() +
                      '-sek-i-global-seki-j8-subject-content-4fb3444d-1299-4ac2-bf3d-6ef238427f6a')
            for index, goal in enumerate((MATH_ORIENTATION, functions, values)):
                move(goal, sections[target], index)
            if self.atomic_roles(roots) != before:
                raise ValueError(f"{view['viewId']}: moving the function concept changed a course role")
            self.declare_orders(view)
            return

        if state in early_axes:
            # Use the existing geometry section. In NW Sek II the point-plotting
            # preparation has a separate section in the same year. The diagram
            # assessment retains its source place and follows its goal in the learner tree.
            prefix = ('math-acquisition-seki-' + early_axes[state] + '-required-foundations-content-'
                      if upper else 'math-layout-seki-' + early_axes[state] + '-topic-')
            geometry = prefix + 'ca834a7d-5a66-4876-b24c-143b1464d937'
            if geometry not in sections:
                raise ValueError(f"{view['viewId']}: missing geometry section {geometry} for the first diagram")
            move(axes, sections[geometry], 0)
            # Saxony, Mathematics 8 LB 3: connect functions to the position law.
            # Physics needs substitution in year 9. The upper-only course first uses it in 11.
            if state == 'DE-SN' and not upper:
                linear = sections['math-source-4fb3444d-1299-4ac2-bf3d-6ef238427f6a-seki-j8']
                for index, goal in enumerate((MATH_ORIENTATION, functions, values)):
                    move(goal, linear, index)
            if self.atomic_roles(roots) != before:
                raise ValueError(f"{view['viewId']}: moving motion prerequisites changed a course role")
            self.declare_orders(view)
            return

        if upper:
            # Preserve the Sek II target and match the actual learning year of
            # the full course. A Physics-only placement cannot move a Maths target.
            year = learning_year[state]
            section = ('3babad6e-d860-40e9-8f69-0060bdeb4cb3' if state in graph_year
                       else '8e68f24a-8b0e-4ce6-9567-a49e706f83be')
            if state == 'DE-BY':
                # The full course reads diagram scales with data in year 7.
                # A learner entering Ph11.1 still needs this before using those axes.
                section = '075ef99c-7f84-48b5-97f1-4e28c7d78f95'
            topic = 'math-acquisition-seki-' + year + '-required-foundations-content-' + section
            move(axes, sections[topic], 0)
            if state == 'DE-ST':
                # Acceleration in year 10 already needs substitution. The existing
                # function topic follows the one teaching mappings in years 7/8.
                # Brandenburg covers this in E before the qualifying phase.
                topic = sections['math-acquisition-seki-j7-8-required-foundations-content-3babad6e-d860-40e9-8f69-0060bdeb4cb3']
                move(MATH_ORIENTATION, topic, 0)
                for goal in (functions, values):
                    move(goal, topic, len(topic))
            if self.atomic_roles(roots) != before:
                raise ValueError(f"{view['viewId']}: moving motion prerequisites changed a course role")
            self.declare_orders(view)
            return

        # Math ST pp. 31, 35–36 and 39–45. Physics pupils read axes in grade 6 and
        # substitute times into a motion model in grade 9. The outlook adds no subject matter.
        move(axes, sections['math-layout-seki-j5-6-topic-ca834a7d-5a66-4876-b24c-143b1464d937'], 0)
        linear = sections['math-layout-seki-j7-8-topic-4fb3444d-1299-4ac2-bf3d-6ef238427f6a']
        for index, goal in enumerate((MATH_ORIENTATION, functions, values)):
            move(goal, linear, index)
        self.declare_orders(view)

    def place_path_closings(self, view):
        """Keep inherited tasks and finish split topics at the last required skill."""
        if not self.path_closings:
            return view
        roots, scope = view['rootNodes'], view['scope']
        roles = self.atomic_roles(roots)
        targets = {g for g, role in roles.items() if role == 'target' and self.goal_applies(g, scope)}
        places = defaultdict(list)

        def references(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    yield from references(node['children'])
                elif node.get('projectionRole', 'target') == 'target' or node.get('acquisitionPlacement'):
                    yield nodes, node

        for rank, (nodes, node) in enumerate(references(roots)):
            ref = node['goalId']
            atoms = self.atoms(ref) if node['kind'] == 'canonicalSubtree' else {ref}
            for atom in atoms:
                places[atom].append((rank, nodes, node))

        changed = False
        for task in self.path_closings:
            goal = self.goals[task]
            assessed = set(goal['examData']['coveredGoalIds'])
            if not assessed or scope['stage'] == 'SekI' or not assessed <= targets or not self.goal_applies(task, scope):
                if task in roles:
                    raise ValueError(f"{view['viewId']}: inherited closing without its full block: {task}")
                continue
            # A preparation can support a solution without being assessed. It
            # must have a learning place, never just a scope declaration.
            anchors = assessed | set(goal['requires'])
            if any(not places[g] for g in anchors):
                raise ValueError(f"{view['viewId']}: missing learning place before closing: {task}")
            rank, nodes, anchor = max((place for g in anchors for place in places[g]), key=lambda p: p[0])
            entry = dict(kind='goalEntry', goalId=task)
            if task in roles:
                if task not in targets or len(places[task]) != 1:
                    raise ValueError(f"{view['viewId']}: misplaced or repeated closing: {task}")
                current, siblings, entry = places[task][0]
                if current >= rank:
                    continue
                # A split canonical reference can precede its own anchor in
                # the same section. Move only that reference, never a subtree.
                if siblings is not nodes or entry['goalId'] != task:
                    raise ValueError(f"{view['viewId']}: inherited closing before its block: {task}")
                siblings.remove(entry)
            nodes.insert(nodes.index(anchor) + 1, entry)
            changed = True
        if changed:
            self.declare_orders(view)
        return view

    def retain_rc_preparation_reference(self, view):
        """Keep the former Q2 plan address without assigning the LK method in a GK."""
        if view['scope'].get('stage') == 'SekI':
            return
        family = '899ed286-0cc2-4d6d-ba46-7d4e40a11f41'
        section_id = 'q2-physics-needed-content-' + family
        chain = 'ae5010cc-ea8d-5b14-aa4a-b0f2b5846a75'
        previous = self.previous_foreign_demands.get(view['viewId'], [])
        if not any(row['goalId'] == chain and row['demandPlace'] == ['SekII', 'Q2'] for row in previous):
            return
        if any(row['goalId'] == chain for row in self.foreign_demands.get(view['viewId'], [])):
            return
        sections = {}
        def visit(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    sections[node['id']] = node
                    visit(node['children'])
        visit(view['rootNodes'])
        # The duration templates already carry this address. The upper-only
        # template rebuilds it from conditional demand, which is now gone.
        if section_id not in sections:
            sections['q2']['children'].insert(0, structure(section_id, self.goals[family]['title'], [
                dict(kind='goalEntry', goalId=chain, projectionRole='prerequisiteOnly')]))
            return
        entry, = sections[section_id]['children']
        if entry.get('goalId') != chain or entry.get('projectionRole') != 'prerequisiteOnly':
            raise ValueError(f"{view['viewId']}: expected the former RC preparation")
        entry.pop('acquisitionPlacement', None)

    def course_replay(self):
        """Share source inputs and conflict reports, keeping the published catalog indexes."""
        prior = copy(self)
        prior.goals = self.predecessor_goals
        prior.math_atoms = self.predecessor_math_atoms
        prior.parents = self.predecessor_parents
        prior.cache = self.predecessor_atom_cache
        prior.depth_cache = self.predecessor_depth_cache
        prior.prerequisite_cache = self.predecessor_prerequisite_cache
        return prior

    def normalize(self, value):
        if getattr(self, 'course_predecessor', None) and value['viewId'].startswith('de-de-'):
            from canonical_school_course import project
            return project(value)
        if not getattr(self, 'course_predecessor', None):
            return self.normalize_legacy(value)
        prior = self.course_replay()
        return self.refresh_course_preparations(prior.normalize_legacy(value), prior)

    @staticmethod
    def left_by_earlier_run(child, unit, goal):
        """The same section or entry, holding nothing but passive references to the goal."""
        if child['kind'] != unit['kind'] or child.get('id') != unit.get('id'):
            return False
        if child['kind'] == 'structure':
            return bool(child['children']) and all(
                Normalizer.left_by_earlier_run(part, dict(kind=part['kind'], id=part.get('id')), goal)
                for part in child['children'])
        return (child['kind'] == 'goalEntry' and child['goalId'] == goal
                and child.get('projectionRole') == 'prerequisiteOnly' and not child.get('acquisitionPlacement'))

    def sections_kept_by_other_course(self, view):
        """Sections that keep their place in the view of the other course.

        The other course holds a goal there that this view does not have. Such a
        section must not move with its last goal, or both courses would show it
        at different places.
        """
        def goals(view_id):
            found = {}
            def walk(nodes):
                for node in nodes:
                    if node['kind'] == 'structure':
                        found[node['id']] = {child['goalId'] for child in node['children'] if 'goalId' in child}
                        walk(node['children'])
            walk(self.full_view_inputs.get(view_id, {}).get('rootNodes', []))
            return found
        own_id = view['viewId']
        swapped = re.sub(r'-(gk|lk)(?=-|$)', lambda m: '-lk' if m.group(1) == 'gk' else '-gk', own_id)
        if swapped == own_id:
            return set()
        own = goals(own_id)
        return {section for section, held in goals(swapped).items() if section in own and held - own[section]}

    def place_earlier(self, view, learning, targets, added):
        """Advance a needed learning place across year boundaries only by first use."""
        # First-use adjustments are confined to the changed dependencies.
        # An existing preparation remains a preparation. Never split a subtree
        # or empty an existing section when moving a single learning place.
        where = defaultdict(list)
        periods = []
        kept = self.sections_kept_by_other_course(view)
        def walk(nodes, trail=(), term=-1):
            for node in nodes:
                if node['kind'] == 'structure':
                    here = term
                    if trail and self.stage(trail[-1]) and self.year_structure(node):
                        here = len(periods)
                        periods.append(node)
                    walk(node['children'], trail + (node,), here)
                elif node.get('projectionRole', 'target') == 'target' or node.get('acquisitionPlacement'):
                    atoms = self.atoms(node['goalId']) if node['kind'] == 'canonicalSubtree' else {node['goalId']}
                    for a in atoms & (learning if node.get('acquisitionPlacement') else targets):
                        where[a].append((term, trail, node))
        walk(view['rootNodes'])
        def place(g):
            return min(where[g], key=lambda v: v[0])
        def need(key):
            return [r.split(':')[-1] for r in self.goals[key].get('requires', ()) if r.split(':')[-1] in where]
        def ensure(goal, use):
            term, trail, node = place(goal)
            earlier, dest, first = place(use)
            if term <= earlier or earlier < 0:
                return
            if len(where[goal]) != 1 or goal != node['goalId'] or self.goals[goal].get('contains'):
                raise ValueError(f"{view['viewId']}: ambiguous place for {goal}")
            # Keep a section with a single member intact when advancing it.
            container, unit = list(trail), node
            while (len(container[-1]['children']) == 1 and not self.year_structure(container[-1])
                    and container[-1]['id'] not in kept):
                unit = container.pop()
            source = container[-1]['children']
            if len(source) == 1 and container[-1]['id'] in kept:
                # The section stays for the other course and for saved plans.
                source.append(dict(kind='goalEntry', goalId=goal, projectionRole='prerequisiteOnly'))
            if len(source) == 1:
                raise ValueError(f"{view['viewId']}: emptying {container[-1]['id']}")
            # A single-skill section can meet its own topic when it moves
            # to first use. Keep the saved section ID and name the skill.
            if unit['kind'] == 'structure' and unit['label'] == dest[-1]['label']:
                label = self.single_skill_topic_labels.get(goal)
                if not label or label == unit['label']:
                    raise ValueError(f"{view['viewId']}: distinct single-skill topic label needed for {goal}")
                unit['label'] = label
            source.remove(unit)
            siblings = dest[-1]['children']
            # An earlier run left its place here as a passive reference to the
            # same goal. The returning entry takes that address over again.
            siblings[:] = [child for child in siblings if child is first or not self.left_by_earlier_run(child, unit, goal)]
            siblings.insert(siblings.index(first), unit)
            self.moves.append(dict(viewId=view['viewId'], goalId=goal, requiredBy=use,
                                   sourcePlacement=[periods[term]['id']], learningPlacement=[periods[earlier]['id']],
                                   reason='Prerequisite needed by first use. Original target membership and role retained.'))
            where[goal] = [(earlier, dest + trail[len(container):], node)]
            for parent in need(goal):
                ensure(parent, goal)
        for goal in sorted((self.changed_demands | added) & where.keys(), key=lambda k: (place(k)[0], k)):
            for parent in need(goal):
                ensure(parent, goal)

    def refresh_course_preparations(self, view, prior):
        """Preserve each published Land placement unless its preparation demand changed."""
        before, former_targets = prior.order_scope(view)
        decks = [placement for placement in getattr(self, 'planar_placements', {}).get(view['viewId'], {}).get('placements', [])
                 if prior.later_deck(placement)]
        if decks:
            self.apply_planar_vector_places(view, later_decks=decks)

        # Whole Q3 subtrees inherit the new editions. The opened NRW collection
        # and passive Sek I entries name the exams directly. Keep each role.
        def update_editions(nodes):
            for node in nodes:
                if node['kind'] == 'structure':
                    update_editions(node['children'])
                elif node.get('goalId') in self.q3_editions:
                    node['goalId'] = self.q3_editions[node['goalId']]

        update_editions(view['rootNodes'])
        current, targets = self.order_scope(view)
        needed = (current - targets) & self.math_atoms
        former = (before - former_targets) & prior.math_atoms
        retired = former - needed

        def acquisitions():
            groups = [view['rootNodes']]
            for entries in groups:
                for entry in entries:
                    if entry['kind'] == 'structure':
                        groups.append(entry['children'])
                    elif entry.get('acquisitionPlacement'):
                        yield entries, entry

        # Passive references retain published addresses for saved plans.
        for _, node in acquisitions():
            if node['goalId'] in retired:
                node.pop('acquisitionPlacement')
        missing = needed - {node['goalId'] for _, node in acquisitions()}
        if missing:
            self.add_acquisition_places(view, only=missing)
            self.integrate_acquisition_contexts(view)
            # A section added here belongs to its reviewed subject domain at once.
            # Otherwise the view would change again on the next run.
            self.group_reviewed_topic_hierarchy(view)
        # Inside a topic the entries have no separate childOrder. Show a
        # new preparation just before the first sibling that requires it,
        # preserving the relative order of every published entry.
        added = needed - former
        places = list(acquisitions())
        for entries, entry in places:
            if entry['goalId'] not in added:
                continue
            for i, sibling in enumerate(entries):
                if sibling is entry:
                    break
                if sibling['kind'] == 'structure' or (sibling.get('projectionRole') == 'prerequisiteOnly'
                                                       and not sibling.get('acquisitionPlacement')):
                    continue
                atoms = self.atoms(sibling['goalId']) if sibling['kind'] == 'canonicalSubtree' else {sibling['goalId']}
                if any(ref.split(':')[-1] == entry['goalId']
                       for atom in atoms & current for ref in self.goals[atom].get('requires', [])):
                    entries.remove(entry)
                    entries.insert(i, entry)
                    break
        if Counter(node['goalId'] for _, node in places) != Counter(needed):
            raise ValueError(f"{view['viewId']}: missing, extra or repeated Mathematics preparation")
        if former != needed:
            self.course_preparation_changes.append(dict(viewId=view['viewId'],
                retainedAsPassiveReferences=sorted(retired), newAcquisitions=sorted(added)))
        self.place_earlier(view, current, targets, added)
        self.declare_orders(view)
        return view

    def normalize_legacy(self, value):
        self.current_view_id = value['viewId']
        try:
            base = self.place_complex_applications(self.normalize_base_view(value))
            normalized = self.group_he_seki(self.group_he_analysis(self.apply_planar_vector_places(base)))
            self.place_cistern_task(normalized)
            self.place_motion_math(normalized)
            self.retain_rc_preparation_reference(normalized)
            return self.place_path_closings(self.place_complex_coordinates(normalized))
        finally:
            self.current_view_id = None

    def normalize_base_view(self, value):
        # Rebuild genuine bases from their preserved authoring inputs. Replaying
        # a normalized display tree would keep obsolete time/source choices.
        value = getattr(self, 'authority_views', {}).get(value['viewId'], value)
        if getattr(self, 'planar_goals', set()):
            value = {**value, 'rootNodes': self.without_planar_vector_places(value['rootNodes'])}
        # Hamburg 2022, module 1.1, p. 28. Both levels calculate function
        # means. The canonical subtrees already contain the skill and the
        # exercise. Lift just their two old masks on a copy of the input.
        if value['scope'].get('jurisdiction') == 'DE-HH' and value['scope'].get('stage') in ('CrossStage', 'SekII'):
            value = {**value, 'rootNodes': list(value['rootNodes'])}
            mean = 'c1c80b80-733f-599d-a2fc-f4dc50eabde2'
            basin = '0f18f4e2-efd9-58b8-9b7e-f26aa2fbf43b'
            if not any(row['unit'] == 'Q1_Q2' for row in self.source_evidence('HH', 'SekII', mean, None)):
                raise ValueError('Missing Hamburg S1/S2 source for function means')
            for goal in (mean, basin):
                value['rootNodes'].remove(dict(kind='goalEntry', goalId=goal, projectionRole='prerequisiteOnly'))
            roles = self.atomic_roles(value['rootNodes'])
            if any(roles.get(g) != 'target' or not self.goal_applies(g, value['scope'])
                   for g in [basin, *self.goals[basin]['requires']]):
                raise ValueError('Incomplete Hamburg function mean exercise')
        view = deepcopy(value)
        # A generated Sek I excerpt may already name the current Q3 editions.
        # Resolve its passive references against the catalog used for this pass.
        previous_q3 = {new: old for old, new in self.q3_editions.items() if new not in self.goals}
        # The pinned base and duration inputs can still name the mixed task
        # directly. Replace that reference on this copy, preserving its role.
        # Whole Q4 subtrees already inherit the two new tasks from the catalog.
        def replay_assessments(nodes):
            for i in reversed(range(len(nodes))):
                node = nodes[i]
                if node['kind'] == 'structure':
                    replay_assessments(node['children'])
                elif node.get('goalId') in previous_q3:
                    node['goalId'] = previous_q3[node['goalId']]
                elif node.get('goalId') == COMPLEX_MIXED_TASK:
                    nodes[i:i+1] = [dict(node, goalId=g) for g in COMPLEX_CLOSING_TASKS]

        replay_assessments(view['rootNodes'])
        self.repair_fraction_topic(view)
        self.repair_he_probability_place(view)
        self.repair_he_lower_stage_targets(view)
        self.repair_he_neutral_preparation(view)
        self.repair_topic_boundaries(view)
        self.stable_editorial_ids(view)
        state = view['scope'].get('jurisdiction', 'DE-DE')[-2:]
        duration = view['scope'].get('durationModel')
        if state == 'HE' and view['scope'].get('stage') == 'CrossStage' and hasattr(self, 'full_view_inputs'):
            self.full_view_inputs[view['viewId']] = deepcopy(view)
        view.update({'$schema': SCHEMA, 'viewFormatVersion': '1.2', 'language': view.get('language', 'de')})
        if state == 'HE' or (state == 'DE' and view['scope'].get('stage') == 'CrossStage') or any(n.get('id') == 'math-layout-root' for n in view['rootNodes']):
            self.add_acquisition_places(view)
            self.ensure_stage_root(view)
            self.subject_titles(view)
            self.wrap_year_topics(view)
            self.integrate_acquisition_contexts(view)
            self.repair_line_distance_context(view)
            self.repair_periodic_chain_rule_context(view)
            self.repair_canonical_quadratic_steps(view)
            self.repair_spatial_movement_context(view)
            self.clean_redundant_wrappers(view)
            self.repair_reviewed_intermediate_refs(view)
            self.repair_reviewed_stage_topic_refs(view)
            self.clean_redundant_wrappers(view)
            self.group_reviewed_topic_hierarchy(view)
            self.restore_selected_examination_unit(view)
            self.apply_he_h1_placements(view)
            self.place_reviewed_exam_preparations(view)
            # The original HE templates collect derivatives and extrema in
            # E.1. Use the reviewed topic split before checking unit order.
            # The final pass also sorts the later extremum placements.
            if state == 'HE' and not duration:
                self.group_he_introductory(view)
            self.declare_orders(view)
            return view
        supports, contents = [], []
        for node in view['rootNodes']:
            if node.get('projectionRole') == 'prerequisiteOnly':
                supports.append(node)
            elif node['kind'] == 'structure' and node.get('label') == 'Mathematik':
                contents.extend(node['children'])
            else:
                contents.append(node)
        stage_nodes = defaultdict(list)
        for node in contents:
            stage = self.stage(node)
            if stage:
                stage_nodes[stage].extend(node['children'])
            else:
                stage = view['scope'].get('stage')
                if stage not in ('SekI', 'SekII'):
                    stage = 'SekI' if 'seki' in node.get('id', '') and 'sekii' not in node.get('id', '') else self.classify_stage(node)
                stage_nodes[stage].append(node)
        self.plan_learning_places(stage_nodes, value)
        all_groups = defaultdict(list)
        for stage in ('SekI', 'SekII'):
            for node in stage_nodes[stage]:
                for unit, pieces in self.partition(node, state, stage, duration).items():
                    all_groups[unit].extend(pieces)
        supports.extend(all_groups.pop('support', []))
        stages = []
        for stage in ('SekI', 'SekII'):
            groups = {key.split(':')[1]: children for key, children in all_groups.items() if key.startswith(stage + ':')}
            years = []
            for unit in sorted(groups, key=lambda u: (self.rank(u), u)):
                identifier = 'math-layout-' + stage.lower() + '-' + unit.lower().replace('_', '-')
                years.append(structure(identifier, self.label(unit), self.wrap_topics(groups[unit], identifier)))
            if years:
                stages.append(structure('sek1' if stage == 'SekI' else 'sek-ii',
                    'Sekundarstufe I' if stage == 'SekI' else 'Sekundarstufe II', years))
        view['rootNodes'] = supports + [structure('math-layout-root', 'Mathematik', stages)]
        before_roles = self.atomic_roles(value['rootNodes'])
        after_roles = self.atomic_roles(view['rootNodes'])
        # Splitting a canonical subtree changes its distance to explicit support
        # overrides. Preserve the original specificity result with atomic support
        # references instead of accidentally enrolling descendants as targets.
        for goal_id, role in sorted(before_roles.items()):
            if after_roles.get(goal_id) != role:
                if role != 'prerequisiteOnly':
                    raise ValueError(f'Target lost during stage partition: {goal_id}')
                view['rootNodes'].insert(0, dict(kind='goalEntry', goalId=goal_id, projectionRole=role))
        if self.atomic_roles(view['rootNodes']) != before_roles:
            raise ValueError(f'Atomic role set changed: {view["viewId"]}')
        self.add_acquisition_places(view)
        self.ensure_stage_root(view)
        self.subject_titles(view)
        self.wrap_year_topics(view)
        self.integrate_acquisition_contexts(view)
        self.repair_line_distance_context(view)
        self.repair_periodic_chain_rule_context(view)
        self.repair_canonical_quadratic_steps(view)
        self.repair_spatial_movement_context(view)
        self.clean_redundant_wrappers(view)
        self.repair_reviewed_intermediate_refs(view)
        self.repair_reviewed_stage_topic_refs(view)
        self.clean_redundant_wrappers(view)
        # Tasks of the closing examination unit follow every instructional
        # phase (restore_selected_examination_unit); what they require does
        # not order the instructional topics.
        examination = self.examination_atoms(view['scope'])
        for node in view['rootNodes']:
            self.sort_topics(node, {g for g, role in before_roles.items() if role == 'target'} - examination)
        self.group_reviewed_topic_hierarchy(view)
        self.restore_selected_examination_unit(view)
        self.place_reviewed_exam_preparations(view)
        self.declare_orders(view)
        return view


def normalize_duration_batch(batch, *, before_path_a=None):
    normalizer = Normalizer(before_path_a=before_path_a)
    normalizer.full_view_inputs.update({view['viewId']: view for view in batch})
    result = [normalizer.normalize(view) for view in batch]
    if normalizer.order_conflicts or normalizer.learning_window_conflicts:
        conflict = (normalizer.order_conflicts or normalizer.learning_window_conflicts)[0]
        raise ValueError(f'Cannot reconstruct Mathematics duration order: {conflict}')
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--input-dir', type=Path, default=VIEW_DIR)
    parser.add_argument('--output-dir', type=Path, default=VIEW_DIR)
    parser.add_argument('--report', type=Path)
    parser.add_argument('--stdin', action='store_true', help='Normalize a JSON array supplied on stdin; write only JSON on stdout.')
    parser.add_argument('--from-authority', action='store_true', help='Regenerate the 70 genuine base views from their pinned original authoring inputs; duration and new stage excerpts are separate generator outputs.')
    parser.add_argument('--duration-replay', action='store_true',
                        help='Read duration views and the verified Mathematics catalog before path A on stdin.')
    args = parser.parse_args()
    if args.duration_replay:
        data = json.load(sys.stdin)
        # Rebuild the published learning places before applying new requirements.
        # Each pass derives its own indexes and receives the matching full HE views.
        previous = normalize_duration_batch(data['views'], before_path_a=data['beforePathA'])
        print(encode(normalize_duration_batch(previous)), end='')
        return
    normalizer = Normalizer()
    if args.stdin:
        batch = json.load(sys.stdin)
        normalizer.full_view_inputs.update({view['viewId']: view for view in batch})
        print(encode([normalizer.normalize(view) for view in batch]), end='')
        return
    changes = []
    args.output_dir.mkdir(parents=True, exist_ok=True)
    inputs = sorted(normalizer.authority_files.items()) if args.from_authority else [
        (path.name, read(path)) for path in sorted(args.input_dir.glob('*.view.json'))]
    normalizer.full_view_inputs.update({view['viewId']: view for _, view in inputs})
    for filename, original in inputs:
        value = normalizer.normalize(original)
        result = encode(value)
        destination = args.output_dir / filename
        if not destination.exists() or destination.read_text() != result:
            changes.append(filename)
            if args.write:
                destination.write_text(result)
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        decisions = []
        for decision in normalizer.decisions.values():
            compact = {k: v for k, v in decision.items() if k != 'evidence'}
            compact['sourceGoalIds'] = sorted({e['sourceGoalId'] for e in decision['evidence']})
            compact['sourcePaths'] = sorted({e['source'] for e in decision['evidence']})
            decisions.append(compact)
        args.report.write_text(encode(dict(changed=changes, sources=normalizer.sources,
            placementDecisions=decisions, earlierLearningPlaces=normalizer.moves,
            prerequisiteAcquisitionPlacements=normalizer.acquisitions,
            acquisitionContextRepairs=normalizer.acquisition_repairs,
            coursePreparationChanges=normalizer.course_preparation_changes,
            unresolvedLearningWindows=normalizer.learning_window_conflicts,
            unresolvedContiguousGrouping=normalizer.order_conflicts,
            policy='Source mappings take precedence. No source semester is invented. Unspecified content retains an editorial placement. '
                   'Placement paths describe the graph used at each authoring step. Course preparation changes record the final Land revision.')))
    print(f'Mathematics stage views: {len(changes)} differences')
    print(f'Unresolved learning windows: {len(normalizer.learning_window_conflicts)}; grouping conflicts: {len(normalizer.order_conflicts)}')
    if args.check and (changes or normalizer.learning_window_conflicts or normalizer.order_conflicts):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
