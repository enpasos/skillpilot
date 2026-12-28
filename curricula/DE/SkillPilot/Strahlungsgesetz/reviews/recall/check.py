"""Check the reviewed recall decisions against the two course editions. Run with Python 3."""
import hashlib
import json
from pathlib import Path


HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[1] / 'json'
CATALOG = SOURCE / 'DE_DEU_U_SKILLPILOT_STRAHLUNGSGESETZ.de.json'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def digest(payload):
    data = json.dumps(payload, sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    return hashlib.sha256(data.encode()).hexdigest()


def unique(rows, key):
    index = {row[key]: row for row in rows}
    require(len(index) == len(rows), f'Duplicate {key} in inventory')
    return index


def lesson_binding(goal, unit, assessment):
    # The enclosing unit and the actual work in both languages also matter for
    # a deliberate decision to reinforce a goal only in worked problems.
    lesson = {k: goal[k] for k in ('id', 'shortKey', 'title', 'titleEn', 'description',
                                   'descriptionEn', 'requires', 'semanticKind')}
    exam = assessment['examData']
    return digest([unit, lesson, assessment['id'], exam['reviewStatus'], exam['coveredGoalIds'],
                   exam['taskContent'], exam['taskContentEn']])


def review():
    course = read(CATALOG)
    ledger = read(HERE / 'decisions.json')
    require(ledger['landscapeId'] == course['landscapeId'], 'Wrong course')
    manifest = read(SOURCE.parent / 'curriculum_manifest.json')
    require(any(entry['id'] == course['landscapeId'] for entry in manifest['curricula']),
            'Course is missing from its manifest')
    goals = unique(course['goals'], 'id')
    lessons = {k: g for k, g in goals.items() if g['semanticKind'] == 'curricularAtomic'}
    decks = {k: g for k, g in goals.items() if g['semanticKind'] == 'memory'}
    owners = {}
    for unit in course['goals']:
        for child in unit['contains']:
            require(child in goals and child not in owners, f'Invalid or repeated unit child: {child}')
            owners[child] = unit['id']

    def inside(unit, child):
        while child in owners and child != unit:
            child = owners[child]
        return child == unit

    expected_decks = unique(ledger['decks'], 'id')
    require(decks.keys() == expected_decks.keys(), 'Review every offered deck')
    linked_files = set()
    all_cards = set()
    at_goal = {goal: [] for goal in lessons}
    for deck_id, deck_goal in decks.items():
        ref = expected_decks[deck_id]
        require(ref['unitId'] == owners[deck_id], f'Deck changed unit: {deck_id}')
        require(deck_goal['requires'] == [] and deck_goal['tags'] == [] and deck_goal['nodeKind'] == 'memory',
                f'Review changed deck availability: {deck_id}')
        editions = []
        for lang, field in [('de', 'vocabularySource'), ('en', 'vocabularySourceEn')]:
            url = deck_goal['extendedData'][field]
            name = Path(url).name
            require(url == '/data/' + name and name.endswith(f'_deck.{lang}.json'), f'Wrong source: {url}')
            require(name not in linked_files, f'Duplicate source: {name}')
            linked_files.add(name)
            path = SOURCE / name
            require(ref[lang] == {'file': name, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()},
                    f'Review changed {lang} edition: {name}')
            deck = read(path)
            require(deck['schemaVersion'] == 2 and deck['landscapeId'] == course['landscapeId']
                    and deck['deckId'] == ref['deckId'], f'Wrong deck identity: {name}')
            require(bool(deck['cards']), f'Empty deck: {name}')
            shape = []
            for card in deck['cards']:
                origins = card['originGoalIds']
                require(origins and len(set(origins)) == len(origins), f'Invalid origins: {card["id"]}')
                for origin in origins:
                    require(origin in lessons and inside(owners[deck_id], origin),
                            f'Origin is outside the owning unit: {card["id"]}')
                require(card['tags'] == [f'goal:{origin}' for origin in origins],
                        f'Unexpected selector: {card["id"]}')
                require(card['front'].strip() and card['back'].strip(), f'Missing text: {card["id"]}')
                shape.append((card['id'], origins))
            editions.append(shape)
        require(editions[0] == editions[1], f'Language changed card identities, order or sources: {deck_id}')
        for card_id, origins in editions[0]:
            require(card_id not in all_cards, f'Reused card: {card_id}')
            all_cards.add(card_id)
            for origin in origins:
                at_goal[origin].append(card_id)
    require(linked_files == {p.name for p in SOURCE.glob('*_deck.*.json')}, 'Unlinked deck edition')

    decisions = unique(ledger['decisions'], 'id')
    require(decisions.keys() == lessons.keys(), 'Review every understanding goal exactly once')
    require(len({d['reason'] for d in decisions.values()}) == len(decisions), 'Repeated decision rationale')
    for goal_id, goal in lessons.items():
        decision = decisions[goal_id]
        key = goal['shortKey']
        require(decision['goal'] == key and decision['reason'].strip(), f'Missing decision rationale: {key}')
        require(decision['cardIds'] == at_goal[goal_id], f'Different card bindings: {key}')
        practice = goals[decision['assessmentId']]
        require(goal_id in practice['examData']['coveredGoalIds'] and practice['examData']['reviewStatus'] == 'released',
                f'Assessment no longer covers goal: {key}')
        require(decision['decision'] == ('spaced-recall' if at_goal[goal_id] else 'retrieval-in-problems'),
                f'Recheck the chosen form of retrieval: {key}')
        require(decision['sourceSha256'] == lesson_binding(goal, owners[goal_id], practice),
                f'Review changed goal, unit, prerequisites or task: {key}')

    spaced = sum(bool(ids) for ids in at_goal.values())
    print(f'{len(lessons)} decisions; {spaced} with cards, {len(lessons) - spaced} through problems; '
          f'{len(all_cards)} cards, {len(decks)} matched deck pairs.')


if __name__ == '__main__':
    review()
