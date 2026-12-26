# SPDX-License-Identifier: Apache-2.0
"""The quality level M0 to M9 of every subject and the state of every building block.

Nothing is judged here. Levels and awards come from the central reports under docs/qa-ci/status, so the dashboard says
the same as the application. `read(path)` returns the parsed JSON file as it is at one commit, or None.
"""
from datetime import timedelta
import math

STATUS = "docs/qa-ci/status/"
SUBJECTS = STATUS + "curriculum-quality-status.json"  # M0 to M7 of every Gymnasium subject
SCHOOL = STATUS + "school-building-block-quality-status.json"  # M9 of the blocks of their courses
COURSE = STATUS + "learning-unit-quality-status.json"  # M7 and M8 of a course of its own
COURSE_BLOCKS = STATUS + "building-block-quality-status.json"  # M9 of its blocks and of the course
COURSE_CATALOG = "curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json"
COURSE_KEY = "lineare-algebra"
CRITERIA = ("path", "closing", "level", "chat", "acceptance")
PIECES = {"lesson", "exercise", "closingTask"}
EMPTY, STARTED, CHAT, M9 = range(4)
# A date rests on the blocks that reached M9 within the last days. It needs a few of them and reaches at most ten times
# as far as they do (Product Owner, 5 December 2026).
DAYS, SAMPLE, REACH = 7, 5, 10


def state(awarded, met, missing):
    """CHAT: everything is confirmed except the walk in the chat."""
    if awarded:
        return M9
    if set(CRITERIA) - {"chat"} <= set(met):
        return CHAT
    return STARTED if met or not PIECES <= set(missing) else EMPTY


def block(row, question, part, course, met, missing):
    return dict(id=row["unitId"], name=row["title"], question=question, part=part, course=course,
                state=state(row["awardedM9"], met, missing), open=[c for c in CRITERIA if c not in met],
                missing=sorted(missing))


def school_blocks(row, read):
    """The blocks of one school course in course order. The course file adds the question of each block."""
    course = {b["id"]: b for b in read(f"scripts/config/canonical-course-{row['subject']}.json")["blocks"]}
    if set(course) != {b["unitId"] for b in row["buildingBlocks"]}:
        raise ValueError(f"Der M9-Bericht passt nicht zum Kurs {row['subject']}.")
    by_id = {b["unitId"]: b for b in row["buildingBlocks"]}

    def part(term):
        return f"Klasse {term}" if term.isdigit() else "Erweiterungen" if term == "frei" else term

    return [block(by_id[key], b["question"], part(b["term"]),
                  {"G": "Grundkurs", "L": "Leistungskurs"}.get(b["level"]), by_id[key]["met"], by_id[key]["missing"])
            for key, b in course.items()]


def own_course(read):
    """Linear Algebra stands beside the school subjects. M8 and M9 need the award of the central reports."""
    catalog = read(COURSE_CATALOG)
    chart, learning = (next(row for row in read(path)["courses"] if row["landscapeId"] == catalog["landscapeId"])
                       for path in (COURSE, COURSE_BLOCKS))
    titles = {goal["id"]: goal["title"] for goal in catalog["goals"]}
    name = catalog["title"].split(" · ")[0]
    level = ("M9" if chart["awardedM8"] and learning["awardedM9"] else "M8" if chart["awardedM8"]
             else "M7" if chart["verifiedGoals"] == chart["expectedGoals"] else None)
    blocks = []
    for row in learning["buildingBlocks"]:
        part = titles[row["partId"]]
        blocks.append(block(row, row["promise"], "Auffrischung" if part == name else part, None,
                            [c for c in CRITERIA if row["criteria"][c]["met"]], []))
    return name, level, blocks


def awarded(read):
    """How many blocks of each course have M9; none before its report existed."""
    school, own = (read(path) or {"courses": []} for path in (SCHOOL, COURSE_BLOCKS))
    return {**{row["subject"]: row["awardedBlocks"] for row in school["courses"]},
            COURSE_KEY: sum(row["awardedBlocks"] for row in own["courses"])}


def outlook(done, before, total, today):
    """The blocks that reached M9 within the last days, and the day on which this pace would have finished the rest."""
    recent, left = max(0, done - before), total - done
    reliable = left and recent >= SAMPLE and left <= REACH * recent
    return dict(recent=recent, eta=(today + timedelta(math.ceil(left * DAYS / recent))).isoformat() if reliable else None)


def report(read, earlier, today):
    """Every subject once: first those cut into building blocks, then the others by level and name."""
    # The frame above the subjects holds no goal of its own and is no subject.
    levels = {row["subject"].casefold().replace(" ", "-"): row
              for row in read(SUBJECTS)["curricula"] if row["atomicGoals"]}
    before = awarded(earlier)
    courses = []
    for row in read(SCHOOL)["courses"]:
        subject = levels.pop(row["subject"])
        courses.append((row["subject"], subject["subject"], subject["maturity"], school_blocks(row, read)))
    courses.append((COURSE_KEY, *own_course(read)))
    result = []
    for key, name, level, blocks in courses:
        done = sum(b["state"] == M9 for b in blocks)
        result.append(dict(key=key, name=name, level=level, school=key != COURSE_KEY, blocks=blocks,
                           **outlook(done, before.get(key, 0), len(blocks), today)))
    others = sorted(levels.items(), key=lambda item: (-int(item[1]["maturity"][1:]), item[0]))
    return result + [dict(key=key, name=row["subject"], level=row["maturity"], school=True, blocks=[])
                     for key, row in others]
