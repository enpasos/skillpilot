# SPDX-License-Identifier: Apache-2.0
"""The school subjects up to M9: where each block stands on main, what is being built and when it may be done."""
from datetime import datetime, timedelta
import json

from progress_linear_algebra import CRITERIA
from progress_overview import BERLIN, COURSES

STATUS = "docs/qa-ci/status/school-building-block-quality-status.json"
PACKAGES = "scripts/config/school-m9-packages.json"
# The upper secondary half-years come first, both subjects side by side (Product Owner, 23 December 2026).
STAGES = (*((term, (term,)) for term in ("E1", "E2", "Q1", "Q2", "Q3")),
          ("Klassen 5 bis 10", tuple("56789") + ("10",)), ("Erweiterungen", ("frei",)))
SUBJECTS = {"M": "Mathematik", "P": "Physik"}
# Chemistry and Biology each have a page and a pace of their own, so that no forecast rests on the work of another subject.
CHEMISTRY = {"C": "scripts/config/canonical-course-chemie.json"}
CHEMISTRY_START = "2026-12-23"
CHEMISTRY_PARTS = {"I": "Klassen 8 bis 10", "E": "Einführungsphase", "G": "Grundkurs, Q1 bis Q3",
                   "L": "Leistungskurs-Kern, Q1 bis Q3", "X": "Erweiterungen"}
BIOLOGY = {"B": "scripts/config/canonical-course-biologie.json"}
BIOLOGY_START = "2026-12-25"
BIOLOGY_PARTS = {**CHEMISTRY_PARTS, "I": "Klassen 5 bis 10"}
# A pace is worth a date from this many finished blocks on, measured over this many days, and only for ten times as much.
SAMPLE, DAYS, REACH = 5, 3, 10
EMPTY, STARTED, COMPLETE, READ, M9 = range(5)


def state(met, missing):
    """READ: everything is confirmed except the walk in the chat."""
    if set(CRITERIA) <= met:
        return M9
    if set(CRITERIA) - {"chat"} <= met:
        return READ
    if not missing:
        return COMPLETE
    return STARTED if met or not {"closingTask", "lesson", "exercise"} <= missing else EMPTY


def blocks(sha, objects, courses=COURSES):
    """The blocks of the courses at a commit in course order; None before the report existed."""
    raw = objects.read(f"{sha}:{STATUS}")
    if not raw:
        return None
    reports = {row["subject"]: {b["unitId"]: b for b in row["buildingBlocks"]} for row in json.loads(raw)["courses"]}
    rows = []
    for subject, path in courses.items():
        course = json.loads(objects.read(f"{sha}:{path}"))
        report = reports.get(course["subject"], {})
        if set(report) != {b["id"] for b in course["blocks"]}:
            raise ValueError(f"Der M9-Bericht passt nicht zum Kurs {course['subject']}.")
        for b in course["blocks"]:
            found = report[b["id"]]
            met, missing = set(found["met"]), set(found["missing"])
            rows.append(dict(id=b["id"], subject=subject, term=b["term"], level=b["level"], name=b["title"],
                             question=b["question"], targets=len(b["goalIds"]), state=state(met, missing),
                             met=[c for c in CRITERIA if c in met], missing=sorted(missing)))
    return rows


def finished(rows, goal=READ):
    return sum(b["state"] >= goal for b in rows or [])


def milestone(name, note, rows, before, pace, today):
    """`before` blocks have to be finished first. The date is that of the last block of this milestone."""
    left = len(rows) - finished(rows, pace["goal"])
    ahead = before + left
    result = dict(name=name, note=note, total=len(rows), m9=sum(b["state"] == M9 for b in rows),
                  read=finished(rows), complete=sum(b["state"] >= COMPLETE for b in rows),
                  tasks=sum("closingTask" not in b["missing"] for b in rows),
                  lessons=sum("lesson" not in b["missing"] for b in rows), left=left, eta=None)
    if left and pace["known"] and ahead <= REACH * pace["done"]:
        result["eta"] = (today + timedelta(days=round(ahead * pace["days"] / pace["done"]))).isoformat()
    # The number of finished blocks from which the pace reaches this far.
    result["needs"] = max(SAMPLE, -(-(ahead + pace["done"]) // (REACH + 1))) if left and not result["eta"] else None
    return result


def work_note(path, now):
    """What is being built is not on main yet: a dated local note that expires and never counts."""
    try:
        note = json.loads(path.read_bytes())
        if (datetime.fromisoformat(note["asOf"]) <= now < datetime.fromisoformat(note["expires"])
                and isinstance(note["package"], int) and all(isinstance(s, str) for s in note["steps"])):
            return {key: note[key] for key in ("asOf", "package", "steps")}
    except (OSError, KeyError, TypeError, ValueError):
        pass
    return None


def page(name, subjects, rows, packages, stages, started, goal, now, note):
    """`packages` and `stages` name parts of the course in the order in which they are finished: title, note, blocks."""
    today = now.astimezone(BERLIN).date()
    pace = dict(done=finished(rows, goal), days=max(1, (today - datetime.fromisoformat(started).date()).days + 1),
                since=started, goal=goal)
    pace["known"] = pace["done"] >= SAMPLE and pace["days"] >= DAYS

    def in_order(parts):
        before = 0
        for title, text, part in parts:
            item = milestone(title, text, part, before, pace, today)
            before += item["left"]
            yield {**item, "blocks": [b["id"] for b in part]}

    return dict(subjects=subjects, blocks=rows, day=today.isoformat(), pace=pace, packages=list(in_order(packages)),
                stages=list(in_order(stages)), total=milestone(name, "alle Bausteine", rows, 0, pace, today),
                rule=dict(sample=SAMPLE, days=DAYS, reach=REACH), work=note)


def school(head, now, objects, note=None):
    """Mathematics and Physics side by side. A block is finished when everything but the chat is confirmed."""
    rows, raw = blocks(head, objects), objects.read(f"{head}:{PACKAGES}")
    if rows is None or not raw:
        return None
    plan, by_id = json.loads(raw), {b["id"]: b for b in rows}
    packages, planned = [], set()
    for entry in plan["packages"]:
        if planned.intersection(entry["blocks"]) or not set(entry["blocks"]) <= set(by_id):
            raise ValueError(f"Paket „{entry['title']}“ nennt einen unbekannten oder doppelten Baustein.")
        planned.update(entry["blocks"])
        packages.append((entry["title"], {"mathematik": "Mathematik", "physik": "Physik"}[entry["subject"]],
                         [by_id[key] for key in entry["blocks"]]))
    stages = []
    for name, terms in STAGES:
        part = [b for b in rows if b["term"] in terms]
        text = ", ".join(f"{label} {sum(b['subject'] == key for b in part)}" for key, label in SUBJECTS.items())
        stages.append((name, text, part))
    return page("Beide Fächer auf M9", SUBJECTS, rows, packages, stages, plan["started"], READ, now, note)


def single(name, source, parts, started, head, now, objects, note=None):
    """One subject by parts of the course and by term. While a block is still to be read the pace counts the readings.
    Once all are read, what is left is the walk in the chat and a block is finished when it has M9."""
    rows = blocks(head, objects, source) if objects.read(f"{head}:{next(iter(source.values()))}") else None
    if rows is None:
        # Nothing of the course is on main yet. The page says so and shows only the dated local note.
        return dict(subjects={key: name for key in source}, blocks=[], work=note) if note else None
    packages = [(title, "", [b for b in rows if b["level"] == level]) for level, title in parts.items()]
    stages = []
    for term in dict.fromkeys(b["term"] for b in rows):
        part = [b for b in rows if b["term"] == term]
        counts = [(label, sum(b["level"] == level for b in part))
                  for level, label in (("G", "Grundkurs"), ("L", "Leistungskurs"))]
        stages.append((f"Klasse {term}" if term.isdigit() else "Erweiterungen" if term == "frei" else term,
                       ", ".join(f"{label} {count}" for label, count in counts if count), part))
    goal = M9 if finished(rows) == len(rows) else READ
    return page(f"{name} auf M9", {key: name for key in source}, rows, packages, stages, started, goal, now, note)


def chemistry(head, now, objects, note=None):
    return single("Chemie", CHEMISTRY, CHEMISTRY_PARTS, CHEMISTRY_START, head, now, objects, note)


def biology(head, now, objects, note=None):
    return single("Biologie", BIOLOGY, BIOLOGY_PARTS, BIOLOGY_START, head, now, objects, note)
