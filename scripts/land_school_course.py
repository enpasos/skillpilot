# SPDX-License-Identifier: Apache-2.0
"""Compile the courses of the Länder from the building blocks of the common course.

usage: land_school_course.py <subject>

This holds for a subject whose course file says `landsTakeWholeBlocks`. What a Land demands stands in the readings of
its official rows. The Land takes every block that holds a demanded goal as a whole: the demanded goals are targets, the
other goals of the block and all further prerequisites are preparations before their first use, and the closing task of
the block is a target.

- Blocks, folders and terms keep the place and the name they have in the common course. Where a Land takes only one
  block of a folder, this block stands in the term itself.
- A row for the lower stage is met by the goals for the lower years, if it names one. Otherwise its goals are upper
  secondary ones: the stand-alone lower secondary course brings them forward at its end, and the course over both stages
  keeps them at their upper secondary place.
- Extensions and goals outside the common course close the teaching time as further topics of the Land.
- An earlier task stays where the Land has every goal it needs and targets one goal it assesses.
- A block that the course takes from another subject follows the same rules. The rows of this subject decide where a Land
  takes it, and a deck of the other subject comes along where one of its cards belongs to a goal of the view.
"""
import json
import re
import sys
from graphlib import CycleError, TopologicalSorter

from canonical_school_course import (CATALOG, LOWER, SUBJECTS, UPPER, card_origins, catalog_path, course, course_file, deck_container,
                                     decks_together, members, ordered, read, section, target, term_names)
from generate_physics_partial_orders import partial_order

GYMNASIUM = CATALOG.parent
# The words the readings use for a row that holds for the basic and the advanced course.
BOTH_COURSES = ('GK_LK', 'BOTH', 'SEKII', 'UNSPECIFIED')
FIELDS = {'$schema': 'https://skillpilot.com/schemas/composition-view/v1.2/composition-view.schema.json',
          'viewFormatVersion': '1.2', 'language': 'de-DE'}


def official_rows(landscape_id):
    """{Land: [(stage, course, goals the row names)]} from the readings that hold today (see goalMappingReplacement.ts)."""
    files = [(path, read(path)) for path in sorted((GYMNASIUM / 'mapping').rglob('*.json'))]
    files = [(path, file) for path, file in files if file.get('targetLandscapeId') == landscape_id]
    later = [file for _, file in files if file.get('replacesEarlierMappings') is True]
    replaced = {row['sourceGoalId'] for file in later for row in file.get('decisions', ())}
    whole = {key for file in later for key in file.get('replacesSourceLandscapeIds', ())}
    rows = {}
    for path, file in files:
        earlier = file not in later
        if not file.get('sourceExtractionPath') or (earlier and file.get('sourceLandscapeId') in whole):
            continue
        land = path.relative_to(GYMNASIUM / 'mapping').parts[0]
        source = {row['id']: row for row in read(GYMNASIUM.parents[2] / file['sourceExtractionPath'])['sourceGoals']}
        for row in file.get('decisions', ()):
            if earlier and row['sourceGoalId'] in replaced:
                continue
            official = source[row['sourceGoalId']]
            level = (official.get('courseLevel') or 'unspecified').upper()
            lower = level == 'SEKI' or official.get('stage') == 'SekI' or 'lower-secondary' in path.parts
            rows.setdefault(land, []).append(('SekI' if lower else 'SekII', level, frozenset(row.get('canonicalGoalIds', ()))))
    return rows


class LandCourses:
    def __init__(self, subject, catalog):
        self.course = course(subject)
        self.slug = SUBJECTS[subject]
        own = {goal['id']: goal for goal in catalog['goals']}
        # The goals of every subject the course can need: its own, those of shared blocks and all prerequisites.
        self.goals = self.course.goals
        # The order of the common course, then the order of the catalog.
        in_course = [g for b in self.course.data['blocks'] for g in b['goalIds']]
        self.place = {g: i for i, g in enumerate(dict.fromkeys([*in_course, *own, *self.goals]))}
        self.rows = official_rows(catalog['landscapeId'])
        root, = read(GYMNASIUM / f'composition-views/{subject}/de-de-gym-{self.slug}-lk.view.json')['rootNodes']
        self.names = root['label'], root['labelEn']
        data = self.course.data
        self.opening = set(data['openingIds'].values())
        # The advanced course holds the folders of the basic course too.
        self.folders = {row['id']: row for stage in ('seki', 'lk') for row in data['folders'][stage]}
        if any(row.get('openingId') or row.get('closingTaskId') for row in self.folders.values()):
            raise ValueError('A folder with a goal or task of its own needs a rule for the Länder')
        own_tasks = {b.get('taskId') for b in data['blocks']} | {t for row in data['practice'] for t in row['taskIds']}
        self.earlier_tasks = [g['id'] for g in catalog['goals'] if g.get('examData') and g['id'] not in own_tasks
                              and (g.get('extendedData') or {}).get('applicabilityProjection') != 'excluded']
        lenders = {b['from'] for b in data['blocks'] if 'from' in b}
        self.decks = [g for goals in (catalog['goals'], *(read(catalog_path(s))['goals'] for s in sorted(lenders))) for g in goals
                      if (g.get('extendedData') or {}).get('vocabularySource') and g['extendedData'].get('applicabilityProjection') != 'excluded']
        self.area = {child: g for g in catalog['goals'] for child in g.get('contains', ())}
        self.before = {}
        for bid, block in self.course.blocks.items():
            demanded = {self.course.owner[g] for g in self.course.demand(block['goalIds']) if g in self.course.owner}
            self.before[bid] = (demanded | set(block.get('after', ()))) - {bid}

    def level(self, goal_id):
        return self.course.blocks[self.course.owner[goal_id]]['level'] if goal_id in self.course.owner else None

    def demanded(self, land, stage, track):
        goals = set()
        rows = self.rows[land]
        for row_stage, level, named in rows:
            if row_stage == 'SekI':
                if stage != 'SekII':
                    goals |= {g for g in named if self.level(g) == 'I'} or named
            elif stage != 'SekI' and level in (track, *BOTH_COURSES):
                goals |= named
        if stage == 'SekI' and not any(row_stage == 'SekI' for row_stage, _, _ in rows):
            # This Land teaches the subject only in the upper stage and builds there on the common years 8 to 10.
            goals = {g for _, _, named in rows for g in named if self.level(g) == 'I'}
        if resting := {g for g in goals if (self.goals[g].get('extendedData') or {}).get('applicabilityProjection') == 'excluded'}:
            raise ValueError(f'{land}: official rows name resting goals {sorted(resting)}')
        return goals - self.opening

    def compile(self, view):
        scope = view['scope']
        land, stage, track = scope['jurisdiction'], scope['stage'], scope.get('courseProfile', '').upper()
        name = view['viewId']
        demanded = self.demanded(land, stage, track)
        blocks = {self.course.owner[g] for g in demanded if g in self.course.owner}
        requires = self.course.requires

        def preparation(goal_id):
            return dict(target(goal_id), projectionRole='prerequisiteOnly', acquisitionPlacement=True)

        def arrange(parts):
            """{key: (node, blocks or goals it stands for, blocks or goals it builds on)} in learning order."""
            home = {i: key for key, (_, own, _) in parts.items() for i in own}
            needs = {key: {home[i] for i in earlier if i in home} for key, (_, _, earlier) in parts.items()}
            keys, edges = ordered(parts, needs, name)
            return [parts[key][0] for key in keys], edges

        def block(bid):
            node = self.course.block_section(bid)
            node['children'] = [preparation(child['goalId']) if self.course.owner.get(child['goalId']) == bid
                                and child['goalId'] in self.course.blocks[bid]['goalIds'] and child['goalId'] not in demanded
                                else child for child in node['children']]
            return node, {bid}, self.before[bid]

        def folded(chosen):
            """The chosen blocks under their folders."""
            parts = {bid: block(bid) for bid in self.course.blocks if bid in chosen}
            open_folders = dict(self.folders)
            while open_folders:
                # A folder of folders waits until its inner folders are closed.
                key = next(k for k, row in open_folders.items() if not set(row['children']) & open_folders.keys())
                row = open_folders.pop(key)
                inner = {k: parts[k] for k in row['children'] if k in parts}
                if len(inner) < 2:
                    if inner:
                        # The single part takes the place of its folder among the outer ones.
                        only, = inner
                        open_folders = {k: dict(r, children=[only if c == key else c for c in r['children']])
                                        for k, r in open_folders.items()}
                    continue
                if row['closingBlockId'] in inner:
                    node, own, earlier = inner[row['closingBlockId']]
                    others = set().union(*(o for k, (_, o, _) in inner.items() if k != row['closingBlockId']))
                    inner[row['closingBlockId']] = (node, own, earlier | others)
                nodes, edges = arrange(inner)
                for k in inner:
                    del parts[k]
                parts[key] = (section(key, row['title'], row['titleEn'], nodes, edges),
                              set().union(*(own for _, own, _ in inner.values())),
                              set().union(*(earlier for _, _, earlier in inner.values())))
            order = {bid: i for i, bid in enumerate(self.course.blocks)}
            return dict(sorted(parts.items(), key=lambda item: min(order[b] for b in item[1][1])))

        def term(key):
            chosen = {b for b in blocks if self.course.blocks[b]['term'] == key}
            nodes, edges = arrange(folded(chosen))
            lower = key in LOWER
            return section(f"{self.slug}-{'j' + key if lower else key.lower()}", *term_names(key), nodes, edges)

        def further(chosen, others):
            """Extensions and goals outside the common course, the latter under their area in the catalog."""
            parts = folded(chosen)
            areas = {}
            for goal_id in sorted(others, key=self.place.__getitem__):
                areas.setdefault(self.area[goal_id]['id'], []).append(goal_id)
            for area, goal_ids in areas.items():
                row, own = self.goals[area], set(goal_ids)
                earlier = self.course.demand(own) - own
                keys, _ = ordered(sorted(own, key=row['contains'].index), requires, name)
                parts[area] = (section(f'{self.slug}-land-topics-{area[:8]}', row['title'], row['titleEn'],
                                       list(map(target, keys))), own,
                               earlier | {self.course.owner[g] for g in earlier if g in self.course.owner})
            nodes, edges = arrange(parts)
            return section(f'{self.slug}-land-topics', 'Weitere Themen dieses Landes', 'Further topics of this Land', nodes, edges)

        others = demanded - self.course.owner.keys()
        lower_blocks = {b for b in blocks if self.course.blocks[b]['level'] == 'I'}
        extensions = {b for b in blocks if self.course.blocks[b]['level'] == 'X'}
        stages = []
        if stage != 'SekII':
            terms = [term(key) for key in LOWER]
            if stage == 'SekI':
                terms.append(further(blocks - lower_blocks, others))
            stages.append(('-seki', 'Sekundarstufe I', 'Lower secondary', terms))
        if stage != 'SekI':
            terms = [term(key) for key in UPPER[:-2]]
            if stage == 'SekII':
                nodes, edges = arrange(folded(lower_blocks))
                terms.insert(0, section(f'{self.slug}-land-foundations', 'Grundlagen aus der Mittelstufe',
                                        'Foundations from lower secondary', nodes, edges))
            terms.append(further(extensions, others))
            stages.append(('-sekii-' + track.lower(), 'Sekundarstufe II', 'Upper secondary', terms))
        sections = []
        for i, (key, label, english, terms) in enumerate(stages):
            terms = [node for node in terms if node['children']]
            fixed = list(zip([node['id'] for node in terms[1:]], [node['id'] for node in terms]))
            first = [target(goal_id) for goal_id in sorted(self.opening)] if i == 0 else []
            sections.append(section(self.slug + key, label, english, [*first, *terms], fixed))
        root = next((node['id'] for node in view.get('rootNodes', ()) if node['kind'] == 'structure'),
                    self.slug + ('-seki-root' if stage == 'SekI' else '-root'))
        top = section(root, *self.names, sections, [(sections[1]['id'], sections[0]['id'])] if len(sections) == 2 else [])

        targets = set(members(top))
        extra = self.course.demand(targets) - targets

        def connect(node):
            fixed = [(edge['unit'], edge['after']) for edge in node['childOrder']['after']]
            node['childOrder'], _ = partial_order(node['children'], members, requires.__getitem__, fixed)

        def prepare(node):
            """Put every missing prerequisite directly before its first use."""
            children = []
            for child in node['children']:
                if child['kind'] == 'structure':
                    prepare(child)
                else:
                    missing = self.course.demand([child['goalId']]) & extra
                    children.extend(map(preparation, ordered(sorted(missing, key=self.place.__getitem__), requires, name)[0]))
                    extra.difference_update(missing)
                children.append(child)
            node['children'] = children
            connect(node)

        prepare(top)
        visible = set(members(top))
        targeted = {goal_id for goal_id in visible if goal_id in demanded}

        # Earlier tasks, in the term of the last goal they need.
        if stage != 'SekI':
            rank = {goal_id: (i, j) for i, part in enumerate(sections) for j, node in enumerate(part['children'])
                    for goal_id in members(node)}
            groups = {}
            for task in self.earlier_tasks:
                goal = self.goals[task]
                # A task without a course tag fits the basic and the advanced course.
                fits = track in goal['tags'] or not {'GK', 'LK'} & set(goal['tags'])
                if (fits and land in ((goal.get('applicability') or {}).get('jurisdiction') or ())
                        and requires[task] <= visible and targeted & set(goal['examData'].get('coveredGoalIds') or requires[task])):
                    groups.setdefault(max(rank[g] for g in requires[task]), []).append(task)
            for (i, j), tasks in groups.items():
                node = sections[i]['children'][j]
                keys, _ = ordered(tasks, requires, name)
                node['children'].append(section(node['id'] + '-practice', 'Weitere Aufgaben', 'Additional problems',
                                                list(map(target, keys))))
                connect(node)

        # Every deck with a visible card. It stands with its goals, or closes its stage when they lie in several terms.
        loose = [[] for _ in sections]
        for deck in self.decks:
            origins = card_origins(deck)
            if not origins & visible:
                continue
            part = 0 if origins & visible <= set(members(sections[0])) else -1
            place = deck_container(sections[part]['children'], origins)
            entry = target(deck['id'])
            if label := self.course.data.get('deckLabels', {}).get(deck['id']):
                entry['displayLabel'] = label
            if not place:
                loose[part].append(entry)
                continue
            # The closing task of a block stays last.
            closing = self.course.blocks.get(place['id'], {}).get('taskId')
            place['children'].insert(len(place['children']) - bool(closing), entry)
            connect(place)
        for node, entries in zip(sections, loose):
            node['children'].extend(decks_together(node['id'], entries) if self.course.data.get('decksTogether') else entries)
        for node in [*sections, top]:
            connect(node)

        seen = set()
        for goal_id in members(top):
            if goal_id in seen or requires[goal_id] - seen:
                raise ValueError(f'{name}: {goal_id} stands twice or earlier than its prerequisites')
            seen.add(goal_id)
        return {'viewId': name, 'landscapeId': view['landscapeId'], 'scope': scope, **FIELDS, 'rootNodes': [top]}


def joint_order(basic, advanced):
    """The server joins both courses of a Land for a learner without a fixed one. That fails where the two views put
    the same sections in opposite orders (CourseProfileCompositionViewMerger.java)."""
    needs = {}

    def read_node(node):
        parent = re.sub(r'(?<=-)(gk|lk)(?=-|$)', '*', node['id'])
        for edge in node.get('childOrder', {}).get('after', ()):
            unit, after = (re.sub(r'(?<=-)(gk|lk)(?=-|$)', '*', edge[key]) for key in ('unit', 'after'))
            needs.setdefault(parent, {}).setdefault(unit, set()).add(after)
        for child in node['children']:
            if child['kind'] == 'structure':
                read_node(child)

    for view in (basic, advanced):
        for node in view['rootNodes']:
            read_node(node)
    for parent, edges in needs.items():
        try:
            tuple(TopologicalSorter(edges).static_order())
        except CycleError as error:
            raise ValueError(f"{basic['viewId']} and {advanced['viewId']} order the sections of {parent} "
                             f'against each other: {error.args[1]}') from None


def views(subject):
    """All views of the Länder, new ones included, as (path, view)."""
    catalog = read(catalog_path(subject))
    courses = LandCourses(subject, catalog)
    folder, slug = GYMNASIUM / 'composition-views' / subject, SUBJECTS[subject]
    for land in sorted(courses.rows):
        for stage, middle, tracks in (('SekI', 'seki-', ('',)), ('CrossStage', '', ('GK', 'LK')), ('SekII', 'sekii-', ('GK', 'LK'))):
            compiled = []
            for track in tracks:
                name = f"{land.lower()}-gym-{middle}{slug}{'-' + track.lower() if track else ''}"
                path = folder / f'{name}.view.json'
                scope = {'schoolForm': 'Gymnasium', 'jurisdiction': land, 'stage': stage, **({'courseProfile': track} if track else {})}
                view = read(path) if path.exists() else {'viewId': name, 'landscapeId': catalog['landscapeId'], 'scope': scope}
                compiled.append(courses.compile(view))
                if len(compiled) == 2:
                    joint_order(*compiled)
                yield path, compiled[-1]


def main(subject):
    if course_file(subject).get('landsTakeWholeBlocks') is not True:
        raise SystemExit(f'{subject}: the course does not say that a Land takes whole blocks')
    for path, view in views(subject):
        path.write_text(json.dumps(view, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
        print(path.name, sum(1 for _ in members(view['rootNodes'][0])))


if __name__ == '__main__':
    main(sys.argv[1])
