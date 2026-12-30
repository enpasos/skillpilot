# SPDX-License-Identifier: Apache-2.0
"""Compile the common course into ordinary composition views. Land timetables are separate."""
import json
from functools import lru_cache
from pathlib import Path

from generate_physics_partial_orders import partial_order

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / 'scripts/config'
CATALOG = ROOT / 'curricula/DE/Gymnasium/canonical'
SUBJECTS = {'mathematik': 'math', 'physik': 'physics', 'chemie': 'chemistry', 'biologie': 'biology', 'wirtschaft': 'economics',
            'politik-und-wirtschaft': 'politics-economics'}
LOWER = ('5', '6', '7', '8', '9', '10')
UPPER = ('E1', 'E2', 'Q1', 'Q2', 'Q3', 'Q4', 'frei')


def read(path):
    return json.loads(path.read_bytes())


def catalog_path(subject):
    name = {'politik-und-wirtschaft': 'POLITIKWIRTSCHAFT'}.get(subject, subject.upper())
    return CATALOG / f'DE_DEU_S_GYM_CANONICAL_{name}.de.json'


def with_shared_blocks(source, other):
    """A course can take whole blocks of another subject. Its file gives such a block a place and names the course that
    owns it; everything else stays there. `other(subject)` returns the file of that course."""
    def resolved(block):
        if 'from' not in block:
            return block
        if set(block) != {'id', 'from', 'term', 'level'}:
            raise ValueError(f"{block['id']}: a shared block has only a place of its own")
        owned, = [b for b in other(block['from'])['blocks'] if b['id'] == block['id'] and 'from' not in b]
        return {**owned, **block}
    return {**source, 'blocks': [resolved(block) for block in source['blocks']]}


def course_file(subject):
    return read(CONFIG / f'canonical-course-{subject}.json')


def section(key, label, english, children, after=()):
    return {'kind': 'structure', 'id': key, 'label': label, 'labelEn': english,
            'children': children, 'childOrder': {'after': [
                {'unit': unit, 'after': prior} for unit, prior in after]}}


def target(key):
    return {'kind': 'goalEntry', 'goalId': key}


def term_names(term):
    if term in LOWER:
        return 'Klasse ' + term, 'Year ' + term
    if term == 'Q4':
        return 'Q4 · Wiederholung und Abitur', 'Q4 · Revision and Abitur'
    if term.startswith('E'):
        return term + ' · Einführungsphase', term + ' · Introductory phase'
    return 'Halbjahr ' + term, 'Semester ' + term


def members(node):
    if node['kind'] == 'structure':
        for child in node['children']:
            yield from members(child)
    else:
        yield node['goalId']


def deck_container(sections, origins):
    """Descend only while one section holds all the original teaching goals.

    A prerequisite-only excerpt or a course filter can make a mixed deck
    appear local. Never assign the whole deck based on that fragment.
    """
    if not origins:
        return None
    for node in sections:
        if node['kind'] == 'structure' and origins <= set(members(node)):
            return deck_container(node['children'], origins) or node
    return None


def decks_together(stage, entries):
    """More than three decks at the end of a stage share a section. Side by side they would shrink its first level on the map."""
    return [section(stage + '-decks', 'Lernkarten', 'Flashcards', entries)] if len(entries) > 3 else entries


DECK_TAGS_WITHOUT_SELECTION = {'structure', 'root', 'module', 'lesson', 'vocabulary', 'grammar', 'practice',
                               'memorization', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'}


def selected_cards(deck, cards):
    """The cards a deck shows, by the rule of the app (srsTags.ts) and the backend (getSrsFilterTags)."""
    tags = {t for t in deck['tags'] if t.startswith('select:')} or {
        t for t in deck['tags'] if not t.startswith('srs-deck') and t not in DECK_TAGS_WITHOUT_SELECTION}
    return [card for card in cards if tags & set(card.get('tags', []))] if tags else cards


def card_origins(deck):
    source = deck['extendedData']['vocabularySource']
    data = read(CATALOG.parent / 'memory-decks' / Path(source).name)
    if 'srs-deck:' + data['deckId'] not in deck['tags']:
        raise ValueError(f"{deck['id']}: wrong deck source {source}")
    origins = set()
    for card in selected_cards(deck, data['cards']):
        if not card.get('originGoalIds'):
            return set()
        origins.update(card['originGoalIds'])
    return origins


def ordered(keys, need, context):
    """Stable topological order, with only direct dependencies between siblings."""
    keys = list(keys)
    if len(set(keys)) != len(keys):
        raise ValueError(f'{context}: duplicate children')
    result, reach = [], {}
    todo = {k: (set(need.get(k, ())) & set(keys)) - {k} for k in keys}
    edges = []
    while todo:
        key = next((k for k, deps in todo.items() if deps <= reach.keys()), None)
        if key is None:
            raise ValueError(f'{context}: cycle ' + str({k: sorted(ds - reach.keys()) for k, ds in todo.items()}))
        direct = todo.pop(key)
        indirect = set().union(*(reach[i] for i in direct))
        reach[key] = direct | indirect
        edges.extend((key, dep) for dep in sorted(direct - indirect))
        result.append(key)
    return result, edges


class Course:
    def __init__(self, source, goals):
        if source.get('schemaVersion') != 1:
            raise ValueError('Unsupported national course version')
        self.data = source
        self.goals = goals
        self.subject = SUBJECTS[source['subject']]
        self.blocks = {b['id']: b for b in source['blocks']}
        if len(self.blocks) != len(source['blocks']):
            raise ValueError('Duplicate block identifier')
        self.owner = {}
        for bid, block in self.blocks.items():
            term, level = block['term'], block['level']
            allowed = {'I': LOWER, 'E': ('E1', 'E2'), 'G': ('Q1', 'Q2', 'Q3'),
                       'L': ('Q1', 'Q2', 'Q3'), 'X': ('frei',)}
            if term not in allowed.get(level, ()) or not all(block.get(k) for k in ('title', 'titleEn', 'question', 'idea')):
                raise ValueError(f'{bid}: incomplete block or conflicting time and level')
            planned = set(block.get('plannedGoalIds', []))
            if planned & goals.keys() or not planned <= set(block['goalIds']):
                raise ValueError(f'{bid}: review the planned goals')
            if not 1 <= len(block['goalIds']) <= 8:
                raise ValueError(f'{bid}: block size')
            for g in block['goalIds']:
                if g in self.owner or (g not in goals and g not in planned):
                    raise ValueError(f'{bid}: unknown or repeated goal {g}')
                self.owner[g] = bid
            task = block.get('taskId')
            if task:
                if task in self.owner:
                    raise ValueError(f'{bid}: repeated closing task {task}')
                exam = goals[task]['examData']
                if exam.get('reviewStatus') != 'released' or set(exam['coveredGoalIds']) != set(block['goalIds']):
                    raise ValueError(f'{bid}: task {task} is not a released exact match')
                self.owner[task] = bid
        self.requires = {g: set(row.get('requires', ())) for g, row in goals.items()}
        for dependent, bid in self.owner.items():
            block = self.blocks[bid]
            earlier = {self.owner[g] for g in self.requires.get(dependent, ()) if g in self.owner}
            for previous in earlier | set(block.get('after', ())):
                prior = self.blocks[previous]
                if (LOWER + UPPER).index(prior['term']) > (LOWER + UPPER).index(block['term']):
                    raise ValueError(f'{bid}: {previous} is scheduled too late')
                if block['level'] == 'G' and prior['level'] == 'L':
                    raise ValueError(f'{bid}: basic course requires advanced material')

    def demand(self, selected):
        needed = set(selected)
        todo = list(needed)
        while todo:
            for g in self.requires.get(todo.pop(), ()):
                if g not in needed:
                    needed.add(g)
                    todo.append(g)
        return needed

    def block_section(self, bid):
        """The goals of a block in learning order with its closing task, or None before its first goal is authored."""
        block = self.blocks[bid]
        goals = [g for g in block['goalIds'] if g in self.goals]
        if not goals:
            return None
        keys, _ = ordered(goals, self.requires, bid)
        for task in block.get('practiceIds', ()):
            # Insert each single-goal check after the last skill it uses.
            demand = self.demand([task]) | set(self.goals[task]['examData'].get('coveredGoalIds', ()))
            positions = [i for i, g in enumerate(keys) if g in demand]
            if not positions:
                raise ValueError(f'{bid}: unrelated practice {task}')
            keys.insert(max(positions) + 1, task)
        if 'taskId' in block:
            keys.append(block['taskId'])
        children = list(map(target, keys))
        # The assessment, or an earlier edition kept for practice, has the block's name. Label its role in the view
        # so the parent and the closing entry are distinguishable (CPV-203).
        for key, child in zip(keys, children):
            if key in block.get('practiceIds', ()) and self.goals[key]['title'] == block['title']:
                child['displayLabel'] = 'Übungsaufgabe · ' + block['title']
        if 'taskId' in block and self.goals[block['taskId']]['title'] == block['title']:
            children[keys.index(block['taskId'])]['displayLabel'] = 'Abschlussaufgabe · ' + block['title']
        return section(bid, block['title'], block['titleEn'], children)

    def project(self, view):
        scope = view['scope']
        stage = scope['stage']
        track = scope.get('courseProfile', '').lower()
        profile = {'SekI': 'seki', 'SekII': 'sekii-' + track, 'CrossStage': track}[stage]
        levels = {'seki': 'I', 'sekii-gk': 'EG', 'sekii-lk': 'EGLX', 'gk': 'IEG', 'lk': 'IEGLX'}[profile]
        if scope.get('jurisdiction') or not view['viewId'].startswith('de-de-'):
            raise ValueError('National course requires a view without a jurisdiction')
        # The subject comes first. Further sections of an earlier national view are compiled into the course.
        root = next(n for n in view['rootNodes'] if n['kind'] == 'structure')
        blocks = {k: b for k, b in self.blocks.items() if b['level'] in levels}
        present = {g for g, bid in self.owner.items() if bid in blocks and g in self.goals}
        missing = (self.demand(present) & self.owner.keys()) - present
        if stage == 'SekII':
            missing = {g for g in missing if self.blocks[self.owner[g]]['level'] != 'I'}
        if missing:
            raise ValueError(f'{profile}: unprepared course {sorted(missing)}')
        practice, closing = {}, set()
        for row in self.data['practice']:
            # The final paper closes the lower secondary level, as the Abitur closes the upper one.
            if row['kind'] not in ('practice', 'review', 'paper', 'abitur') or (row['kind'] == 'paper') > (row['term'] == LOWER[-1]):
                raise ValueError(f"unknown practice {row['kind']} in {row['term']}")
            if profile in row['profiles']:
                for task in row['taskIds']:
                    # Historical Abitur options have examData but predate reviewStatus.
                    exam = self.goals[task].get('examData')
                    if not exam or exam.get('reviewStatus', 'released' if row['kind'] == 'abitur' else None) != 'released':
                        raise ValueError(f'{profile}: inactive practice task {task}')
                practice.setdefault((row['term'], row['kind']), []).extend(row['taskIds'])
                if row.get('closesTerm'):
                    closing.add((row['term'], row['kind']))

        entries = {bid: node for bid in blocks if (node := self.block_section(bid))}
        subtrees = {k: [k] for k in entries}
        needs = {k: set(b.get('after', ())) for k, b in blocks.items()}
        for g in present:
            needs[self.owner[g]].update(self.owner[p] for p in self.requires[g] if p in present)
        ordered(entries, needs, view['viewId'])

        def siblings(keys, parent, closing=None):
            owner = {bid: child for child in keys for bid in subtrees[child]}
            deps = {child: {owner[p] for bid in subtrees[child] for p in needs[bid] if p in owner}
                    for child in keys}
            if closing in owner:
                deps[owner[closing]].update(keys)
            order, edges = ordered(keys, deps, parent)
            return [entries[i] for i in order], edges

        def by_latest_core(tops):
            """Put every extension into the declared section of the latest core half-year it builds on, its folder as a whole."""
            sections = self.data.get('extensionSections')
            if not sections:
                return tops
            def core(bid):
                seen, todo, latest = set(), [bid], (0, False)
                while todo:
                    for k in needs[todo.pop()] - seen:
                        seen.add(k)
                        todo.append(k)
                        if blocks[k]['term'] in UPPER[:-1]:
                            latest = max(latest, (UPPER.index(blocks[k]['term']), blocks[k]['level'] == 'L'))
                return latest
            start = [(UPPER.index(s['after']), s.get('advanced', False)) for s in sections]
            if start != sorted(set(start)):
                raise ValueError('Extension sections need ascending half-years')
            content = {s['id']: [] for s in sections}
            for k in tops:
                latest = max(map(core, subtrees[k]))
                content[sections[max(0, sum(i <= latest for i in start) - 1)]['id']].append(k)
            for s in sections:
                if content[s['id']]:
                    subtrees[s['id']] = [bid for k in content[s['id']] for bid in subtrees[k]]
                    entries[s['id']] = section(s['id'], s['title'], s['titleEn'], *siblings(content[s['id']], s['id']))
            return [s['id'] for s in sections if content[s['id']]]

        def semester(term, folders):
            children = [k for k, b in blocks.items() if k in entries and b['term'] == term]
            def group(k):
                if k not in folders:
                    return k
                if k not in subtrees:
                    folder = folders[k]
                    parts = [group(i) for i in folder['children'] if i in entries or i in folders]
                    subtrees[k] = [bid for i in parts for bid in subtrees[i]]
                    nodes, edges = siblings(parts, k, folder['closingBlockId'])
                    if folder.get('openingId'):
                        nodes.insert(0, target(folder['openingId']))
                    if folder.get('closingTaskId'):
                        nodes.append(target(folder['closingTaskId']))
                    entries[k] = section(k, folder['title'], folder['titleEn'], nodes, edges)
                return k
            parents = {i: k for k, f in folders.items() for i in f['children']}
            if len(parents) != sum(len(f['children']) for f in folders.values()):
                raise ValueError('A block or folder belongs to more than one folder')

            def outer(k):
                seen = set()
                while k in parents:
                    if k in seen:
                        raise ValueError(f'{k}: cyclic folder nesting')
                    seen.add(k)
                    k = parents[k]
                return group(k)
            tops = list(dict.fromkeys(outer(i) for i in children))
            if {b for i in tops for b in subtrees[i]} != set(children):
                raise ValueError(f'{term}: a folder crosses semester boundaries')
            if term == 'frei':
                tops = by_latest_core(tops)
            nodes, edges = siblings(tops, term)
            lower = term in LOWER
            key = self.subject + '-' + ('j' + term if lower else term.lower())
            if self.subject == 'math' and lower:
                key = ('j' if stage == 'CrossStage' else 'math-layout-seki-j') + term
            if term == 'frei':
                key = self.subject + '-extensions'
                label, english = 'Erweiterungen ohne festes Halbjahr', 'Extensions with flexible timing'
            else:
                label, english = term_names(term)
            for kind, title, caption in (
                ('practice', 'Weitere Aufgaben', 'Additional problems'),
                ('review', 'Unbekannte Probleme', 'Unfamiliar problems'),
                ('paper', 'Abschlussarbeit', 'Final paper'),
                ('abitur', 'Abituraufgaben', 'Abitur problems'),
            ):
                if (term, kind) in practice:
                    tasks, _ = ordered(practice[term, kind], self.requires, key)
                    group_id = key + '-' + kind
                    if kind == 'abitur' and (term == 'Q4' or (self.subject == 'physics' and ('Q4', kind) not in practice)):
                        group_id = self.subject + '-abitur'
                    group = section(group_id, title, caption, list(map(target, tasks)))
                    if (term, kind) in closing:
                        # This group closes the term: it follows every block that no other block follows.
                        followed = {prior for _, prior in edges}
                        edges = [*edges, *((group_id, n['id']) for n in nodes if n['id'] not in followed)]
                    nodes.append(group)
            return section(key, label, english, nodes, edges)

        placed, stages = set(), []
        for lower, name, terms, prof in [(True, 'SekI', LOWER, 'seki'), (False, 'SekII', UPPER, track)]:
            if stage != 'CrossStage' and stage != name:
                continue
            folders = {f['id']: f for f in self.data['folders'][prof]}
            if len(folders) != len(self.data['folders'][prof]) or folders.keys() & self.blocks.keys():
                raise ValueError(f'{prof}: duplicate folder identifier')
            for key, folder in folders.items():
                if set(folder['children']) - folders.keys() - self.blocks.keys():
                    raise ValueError(f'{key}: unknown folder member')
            times = [semester(t, folders) for t in terms if t != 'frei' or track == 'lk']
            # Chemistry starts in year 8. A term without content gets no section.
            times = [t for t in times if t['children']]
            timed = [t['id'] for t in times if not t['id'].endswith('-extensions')]
            children = []
            opening = self.data['openingIds'][name]
            if opening not in placed:
                children.append(target(opening))
                placed.add(opening)
            children.extend(times)
            if self.subject == 'math':
                key = 'sek1' if lower else ('sek2-' + track if stage == 'CrossStage' else 'sek-ii')
            else:
                key = self.subject + ('-seki' if lower else '-sekii-' + track)
            # Decks whose goals lie in several terms close the stage.
            loose = []
            deck_ids = self.data['decks'][profile]
            for g in deck_ids:
                if g not in placed and (not lower or g in self.data['decks']['seki']):
                    # Use regular targets only, before adding preparations.
                    destination = deck_container(times, card_origins(self.goals[g]))
                    container = destination['children'] if destination else loose
                    entry = target(g)
                    label = self.data.get('deckLabels', {}).get(g)
                    if label:
                        entry['displayLabel'] = label
                    # Keep the closing task last, even when adding a second deck.
                    if destination and (blocks.get(destination['id'], {}).get('taskId')
                                        or folders.get(destination['id'], {}).get('closingTaskId')):
                        container.insert(len(container) - 1, entry)
                    else:
                        container.append(entry)
                    placed.add(g)
            children.extend(decks_together(key, loose) if self.data.get('decksTogether') else loose)
            stages.append(section(key, 'Sekundarstufe I' if lower else 'Sekundarstufe II',
                                  'Lower secondary' if lower else 'Upper secondary',
                                  children, zip(timed[1:], timed)))
        english = {'math': 'Mathematics', 'physics': 'Physics', 'chemistry': 'Chemistry', 'biology': 'Biology',
                   'economics': 'Economics', 'politics-economics': 'Politics and Economics'}[self.subject]
        top = section(root['id'], root['label'], root.get('labelEn', english),
                      stages, [(stages[1]['id'], stages[0]['id'])] if len(stages) == 2 else [])
        regular = list(members(top))
        if len(set(regular)) != len(regular):
            raise ValueError(f'{profile}: duplicate learning place')
        extra = self.demand(regular) - set(regular)
        if not extra <= self.goals.keys():
            raise ValueError(f'{profile}: unknown preparation {sorted(extra - self.goals.keys())}')
        # A preparation needs a real place inside a section. Preserve the course
        # and calendar levels: put it in the first block that actually uses it.
        review = next((t for stage_node in stages for t in stage_node['children']
                       if t.get('id') == self.subject + '-q4'), None)
        review_demand = self.demand(members(review)) if review else set()

        def prepare(node):
            children = []
            for child in node['children']:
                if child['kind'] == 'structure':
                    prepare(child)
                else:
                    # The other subject may use a lower-stage skill earlier.
                    # Advance only preparations already required by this course.
                    anchor = blocks.get(node['id'], {}).get('prepareHere', ())
                    new = self.demand([child['goalId'], *(extra & set(anchor))]) & extra
                    support, _ = ordered(sorted(new), self.requires, profile)
                    children.extend(dict(target(i), projectionRole='prerequisiteOnly',
                                         acquisitionPlacement=True) for i in support)
                    extra.difference_update(new)
                children.append(child)
            # In a stand-alone course the other subject may not be selected.
            # Finish its remaining preparation before the first Q4 problem.
            if node['id'] == self.subject + '-q3' and extra & review_demand:
                support, _ = ordered(sorted(extra & review_demand), self.requires, profile)
                group = self.data['reviewPreparation']
                children.append(section(group['id'], group['title'], group['titleEn'], [
                    dict(target(g), projectionRole='prerequisiteOnly', acquisitionPlacement=True)
                    for g in support]))
                extra.difference_update(support)
            node['children'] = children
            fixed = [(p['unit'], p['after']) for p in node['childOrder']['after']]
            node['childOrder'], _ = partial_order(children, members, self.requires.__getitem__, fixed)

        prepare(top)
        if extra:
            raise ValueError(f'{profile}: unplaced preparation {sorted(extra)}')
        seen = set()
        for key in members(top):
            if self.requires[key] - seen:
                raise ValueError(f'{profile}: {key} is earlier than its prerequisites')
            seen.add(key)
        return {**view, 'rootNodes': [top]}


@lru_cache(maxsize=len(SUBJECTS))
def course(subject):
    goals = {g['id']: g for name in SUBJECTS for g in read(catalog_path(name))['goals']}
    return Course(with_shared_blocks(course_file(subject), lru_cache(course_file)), goals)


def subject_of(view_id):
    """The subject whose word the view carries. `politics-economics` is a word of its own and not a view of Economics."""
    return max((s for s, slug in SUBJECTS.items() if f'-{slug}-' in f'-{view_id}-'), key=lambda s: len(SUBJECTS[s]))


def project(view):
    return course(subject_of(view['viewId'])).project(view)


if __name__ == '__main__':
    # Writes the five views without a Land of Chemistry, Biology, Economics, and Politics and Economics. Mathematics and
    # Physics have generators with further steps.
    for path in sorted(p for s in ('chemie', 'biologie', 'wirtschaft', 'politik-und-wirtschaft')
                       for p in (CATALOG.parent / 'composition-views' / s).glob('de-de-*.view.json')):
        path.write_text(json.dumps(project(read(path)), ensure_ascii=False, indent=2) + '\n', encoding='utf8')
        print(path.name)
