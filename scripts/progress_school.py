# SPDX-License-Identifier: Apache-2.0
"""Mathematics and Physics up to M9: where each block stands on main, what is being built and when it may be done."""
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


def blocks(sha, objects):
    """The blocks of both courses at a commit in course order; None before the report existed."""
    raw = objects.read(f"{sha}:{STATUS}")
    if not raw:
        return None
    reports = {row["subject"]: {b["unitId"]: b for b in row["buildingBlocks"]} for row in json.loads(raw)["courses"]}
    rows = []
    for subject, path in COURSES.items():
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


def finished(rows):
    return sum(b["state"] >= READ for b in rows or [])


def milestone(name, note, rows, before, pace, today):
    """`before` blocks have to be finished first. The date is that of the last block of this milestone."""
    left = sum(b["state"] < READ for b in rows)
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


def school(head, now, objects, note=None):
    rows, raw = blocks(head, objects), objects.read(f"{head}:{PACKAGES}")
    if rows is None or not raw:
        return None
    plan = json.loads(raw)
    today = now.astimezone(BERLIN).date()
    started = datetime.fromisoformat(plan["started"]).date()
    pace = dict(done=finished(rows), days=max(1, (today - started).days + 1), since=plan["started"])
    pace["known"] = pace["done"] >= SAMPLE and pace["days"] >= DAYS
    by_id = {b["id"]: b for b in rows}
    packages, before, planned = [], 0, set()
    for entry in plan["packages"]:
        if planned.intersection(entry["blocks"]) or not set(entry["blocks"]) <= set(by_id):
            raise ValueError(f"Paket „{entry['title']}“ nennt einen unbekannten oder doppelten Baustein.")
        planned.update(entry["blocks"])
        part = [by_id[key] for key in entry["blocks"]]
        item = milestone(entry["title"], {"mathematik": "Mathematik", "physik": "Physik"}[entry["subject"]],
                         part, before, pace, today)
        before += item["left"]
        packages.append({**item, "blocks": entry["blocks"]})
    stages, before = [], 0
    for name, terms in STAGES:
        part = [b for b in rows if b["term"] in terms]
        text = ", ".join(f"{label} {sum(b['subject'] == key for b in part)}" for key, label in SUBJECTS.items())
        item = milestone(name, text, part, before, pace, today)
        before += item["left"]
        stages.append(item)
    total = milestone("Beide Fächer auf M9", "alle Bausteine", rows, 0, pace, today)
    rule = dict(sample=SAMPLE, days=DAYS, reach=REACH)
    return dict(blocks=rows, day=today.isoformat(), pace=pace, packages=packages, stages=stages, total=total,
                rule=rule, work=note)
