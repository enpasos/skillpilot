# SPDX-License-Identifier: Apache-2.0
"""Count blocks from the two course files that generate the learner views on main."""
from collections import Counter, defaultdict
from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo
import hashlib
import json

from progress_block_evidence import accepted, observed_sha256
from progress_dashboard import MATERIALS, kind_of
from progress_flow_products import GYM

PREVIEW = "tmp/kanonischer-kern/karte-17-runde2/probe/vorschau.json"
SUBJECTS = {"M": ("Mathematik", "MATHEMATIK", "mathe"),
            "P": ("Physik", "PHYSIK", "physik")}
COURSES = {code: f"scripts/config/canonical-course-{name.lower()}.json"
           for code, (name, *_) in SUBJECTS.items()}
TERMS = "5 6 7 8 9 10 E1 E2 Q1 Q2 Q3 frei".split()


def provisional(courses):
    # Read full goal IDs, never the shortened IDs or task candidates in plan.tsv.
    for subject, (_, _, name) in SUBJECTS.items():
        seen = {}
        for profile in ("seki", "gk", "lk"):
            entries = courses[f"{name}-{profile}"]["bausteine"]
            if not entries or len(entries) != len({b["id"] for b in entries}):
                raise ValueError("Leere oder mehrdeutige Kurskarte.")
            for b in entries:
                row = dict(id=b["id"], title=b["name"], term=b["zeit"], question=b["frage"],
                           goalIds=[g["id"] for g in b["ziele"]])
                if seen.setdefault(row["id"], row) != row:
                    raise ValueError("Kurskarten widersprechen sich.")
        for row in seen.values():
            yield subject, row


def published(sha, objects):
    # Until both PRs have landed, keep the six-course preview as a single scope.
    sources = {key: objects.read(f"{sha}:{path}") for key, path in COURSES.items()}
    if None in sources.values():
        return None
    rows = []
    for key, raw in sources.items():
        course = json.loads(raw)
        if (course["schemaVersion"] != 1 or course["subject"] != SUBJECTS[key][0].lower()
                or not course["blocks"]):
            raise ValueError(f"Unvollständige oder falsche Kursdatei auf main: {COURSES[key]}")
        rows.extend((key, block) for block in course["blocks"])
    return rows


def fingerprint(rows):
    # Changing a title, order or calendar placement does not change the unit of work.
    ids, goals, parts = set(), set(), []
    for subject, b in rows:
        key, targets = b["id"], b["goalIds"]
        if (not key or key in ids or not b["title"] or b["term"] not in TERMS
                or not isinstance(targets, list) or not 1 <= len(targets) <= 8
                or any(not isinstance(g, str) or not g for g in targets)
                or len(set(targets)) != len(targets) or goals.intersection(targets)):
            raise ValueError(f"Unklarer Baustein oder doppelte Zuordnung in {key}.")
        ids.add(key)
        goals.update(targets)
        parts.append([subject, key, sorted(targets)])
    return hashlib.sha256(json.dumps(sorted(parts)).encode()).hexdigest()


def measure(rows, files, read, raw, *, published_scope, editions=None):
    """Match exact exam coverage. Preparation, partial tasks and card origins never certify a block.

    `editions` optionally receives the digest of what a reviewer of each block with evidence sees today.
    """
    exercises, cards = defaultdict(list), Counter()
    inventory = read(MATERIALS) if MATERIALS in files else {}
    registered = {"curricula/" + path for path in inventory.get("goalExercises", [])}
    for path in files:
        if path.startswith((f"{GYM}/materials/mathematik/", f"{GYM}/materials/physics/")):
            for exercise in read(path).get("exercises", []):
                exercises[exercise["goalId"]].append(exercise if path in registered else None)
        if path.startswith(f"{GYM}/memory-decks/") and path.endswith(".de.json"):
            for card in read(path).get("cards", []):
                cards[frozenset(card.get("originGoalIds") or [])] += 1
    result = []
    subjects = {s: read(f"{GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{name}.de.json")["goals"]
                for s, (_, name, *_) in SUBJECTS.items()}
    goals_by_id = {g["id"]: g for items in subjects.values() for g in items}

    def decks():
        for key, goal in goals_by_id.items():
            extra = goal.get("extendedData") or {}
            if goal.get("nodeKind") != "memory" or extra.get("applicabilityProjection") == "excluded":
                continue
            for lang, suffix in (("de", ""), ("en", "En")):
                source = extra.get("vocabularySource" + suffix)
                if isinstance(source, str):
                    path = f"{GYM}/memory-decks/{source.rsplit('/', 1)[-1]}"
                    if path in files:
                        yield key, lang, read(path)

    for subject, (label, *_) in SUBJECTS.items():
        exams = defaultdict(list)
        active = set()
        for goal in subjects[subject]:
            extra = goal.get("extendedData") or {}
            if extra.get("applicabilityProjection") == "excluded":
                continue
            exam = goal.get("examData") or extra.get("examData") or {}
            covered = exam.get("coveredGoalIds")
            if covered:
                exams[frozenset(covered)].append((goal["id"], exam.get("reviewStatus")))
            elif not exam and not goal.get("contains") and kind_of(goal) == "goal":
                active.add(goal["id"])
        subject_rows = [b for kind, b in rows if kind == subject]
        if published_scope and active - {g for b in subject_rows for g in b["goalIds"]}:
            raise ValueError(f"Auf main fehlen Fachziele in der Kursdatei für {label}.")
        for b in subject_rows:
            goals = frozenset(b["goalIds"])
            available = goals & active
            planned = goals - available
            if published_scope and sorted(planned) != sorted(b.get("plannedGoalIds", [])):
                raise ValueError(f"Geplante Ziele in {b['id']} widersprechen dem Katalog.")
            tasks = [] if planned else exams.get(goals, [])
            partial = not tasks and any(group <= available for group in exams)
            count = len(exercises.keys() & available)
            origins = sum(n for group, n in cards.items() if not available.isdisjoint(group))
            state = int(bool(tasks or partial or origins or count))

            def observed():
                return observed_sha256(b, goals_by_id, exercises, decks(), origins)

            if editions is not None and b.get("evidence"):
                editions[b["id"]] = observed()
            if tasks and origins and count == len(goals):
                state = 2
                if published_scope and accepted(label, b, tasks, raw, observed=observed):
                    state = 3
            result.append(dict(id=b["id"], subject=subject, term=b["term"], name=b["title"],
                               question=b["question"], state=state, targets=len(goals), exercises=count,
                               planned=len(planned), cards=origins, tasks=len(tasks), partial=partial,
                               released=any(status == "released" for _, status in tasks)))
    return result


def totals(blocks):
    return [sum(b["state"] == 3 for b in blocks), sum(bool(b["tasks"]) for b in blocks),
            sum(bool(b["cards"]) for b in blocks), sum(b["exercises"] for b in blocks)]


def measure_at(sha, rows, files, objects, *, published_scope):
    return measure(rows, files, lambda path: objects.json(files[path]),
                   lambda path: objects.read(f"{sha}:{path}"), published_scope=published_scope)


def sprint_blocks(history, goals, head, overall, tree, objects):
    """Reuse the overview for today and replay the published evidence at each prior change."""
    wanted = {key for goal in goals for key in goal["blocks"]}
    previous = None
    for point in history:
        sha = point["sha"]
        rows = published(sha, objects)
        if rows is None:
            continue
        selected = {b["id"]: b for _, b in rows if b["id"] in wanted}
        if sha == head:
            states = overall["blocks"]
        elif any((b.get("evidence") or {}).get("review") for b in selected.values()):
            # A report can change independently of its course file or the exercises.
            reports = [((b.get("evidence") or {}).get("review") or {}).get("report") or {}
                       for b in selected.values()]
            markers = [r["path"] for r in reports if isinstance(r.get("path"), str) and r["path"].isprintable()]
            files = tree(sha, markers)
            inputs = rows, files
            if inputs != previous:
                fingerprint(rows)
                measured = measure_at(sha, rows, files, objects, published_scope=True)
                previous = inputs
            states = measured
        else:
            states = []
        passed = {b["id"] for b in states if b["state"] == 3}
        for goal in goals:
            cases = []
            for key in goal["blocks"]:
                block = selected.get(key, {})
                path = block["evidence"]["review"]["report"]["path"] if key in passed else None
                cases.append((block.get("title", f"Fehlender Baustein {key}"), key in passed, path))
            yield sha, (goal["node"], goal["kind"], "Unabhängig abgenommene Bausteine", cases)


def overview(head, today, preview, git, tree, objects):
    rows = published(head, objects)
    draft = rows is None
    if draft:
        if not preview.is_file():
            return None
        rows = list(provisional(json.loads(preview.read_bytes())))
    scope = fingerprint(rows)

    blocks = measure_at(head, rows, tree(head), objects, published_scope=not draft)
    since = today - timedelta(days=7)
    cutoff = datetime.combine(since, time(23, 59, 59), BERLIN)
    base = git("rev-list", "--first-parent", "-1", f"--before={cutoff.isoformat()}", head).decode().strip()
    reset = delta = None
    then = edition(base, rows, objects) if base else None
    if then and fingerprint_or_none(then[0]) != scope:
        # A recut since the reference day: compare at once with the first main state of the new cut.
        base, reset = first_of_cut(base, head, rows, scope, git, objects)
        then = edition(base, rows, objects) if base else None
        since = reset or since
    if then:
        prior = measure_at(base, then[0], tree(base), objects, published_scope=then[1])
        delta = [a-b for a, b in zip(totals(blocks), totals(prior))]
    return dict(blocks=blocks, day=today.isoformat(), provisional=draft, scope=scope,
                reset=reset and reset.isoformat(), delta=delta, base=base, since=since.isoformat())


BERLIN = ZoneInfo("Europe/Berlin")


def edition(sha, rows, objects):
    """The block list a main state is measured with, and whether it was published there.

    A published list is read from its historical edition, so today's review is never replayed on an
    earlier revision. Before the course files existed both states are measured with the same list."""
    try:
        old = published(sha, objects)
    except ValueError:
        return None
    return (rows, False) if old is None else (old, True)


def fingerprint_or_none(rows):
    try:
        return fingerprint(rows)
    except ValueError:
        return None


def first_of_cut(base, head, rows, scope, git, objects):
    """The earliest main state since `base` whose block list has the current scope, with its day."""
    found = (None, None)
    paths = list(COURSES.values())
    for line in git("log", "--first-parent", "--format=%H %ct", f"{base}..{head}", "--", *paths).decode().splitlines():
        sha, stamp = line.split()
        then = edition(sha, rows, objects)
        if not then or fingerprint_or_none(then[0]) != scope:
            break
        found = (sha, datetime.fromtimestamp(int(stamp), BERLIN).date())
    return found
