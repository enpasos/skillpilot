# SPDX-License-Identifier: Apache-2.0
"""The quality level M0 to M9 of every subject, what its courses still lack, and the state of every building block.

Nothing is judged here. Levels and awards come from the central reports under docs/qa-ci/status, so the dashboard says
the same as the application. `read(path)` returns the parsed JSON file as it is at one commit, or None.
"""
from datetime import timedelta
import math
import json
from pathlib import Path

from canonical_school_course import with_shared_blocks

STATUS = "docs/qa-ci/status/"
SUBJECTS = STATUS + "curriculum-quality-status.json"  # the level of every Gymnasium subject and of its courses
SCHOOL = STATUS + "school-building-block-quality-status.json"  # what their courses and blocks lack for M8 and M9
COURSE = STATUS + "learning-unit-quality-status.json"  # M7 and M8 of a course of its own
COURSE_BLOCKS = STATUS + "building-block-quality-status.json"  # M9 of its blocks and of the course
UNIT_COURSES = json.loads((Path(__file__).parent / "config/unit-courses.json").read_text())
COURSE_BY_ID = {course["landscapeId"]: course for course in UNIT_COURSES}
CRITERIA = ("path", "closing", "level", "chat", "acceptance")
CONDITIONS = ("complete", "buildingBlocks", "folders", "order", "readable", "whole")  # of M8, as in the reports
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
    return dict(id=row["unitId"], owner=row.get("from"), name=row["title"], question=question, part=part, course=course,
                state=state(row["awardedM9"], met, missing), open=[c for c in CRITERIA if c not in met],
                missing=sorted(missing))


def school_blocks(row, read):
    """The blocks of one school course in course order. The course file adds the question of each block."""
    def file(subject):
        return read(f"scripts/config/canonical-course-{subject}.json")
    course = {b["id"]: b for b in with_shared_blocks(file(row["subject"]), file)["blocks"]}
    if set(course) != {b["unitId"] for b in row["buildingBlocks"]}:
        raise ValueError(f"Der M9-Bericht passt nicht zum Kurs {row['subject']}.")
    by_id = {b["unitId"]: b for b in row["buildingBlocks"]}

    def part(term):
        return f"Klasse {term}" if term.isdigit() else "Erweiterungen" if term == "frei" else term

    return [block(by_id[key], b["question"], part(b["term"]),
                  {"G": "Grundkurs", "L": "Leistungskurs"}.get(b["level"]), by_id[key]["met"], by_id[key]["missing"])
            for key, b in course.items()]


def school_courses(row, subject, blocks):
    """The three courses of a subject with what each still lacks for M8 and M9, as the report names it."""
    levels = {course["course"]: course["level"] for course in subject["courses"]}
    grades = [int(b["part"].split()[1]) for b in blocks if b["part"].startswith("Klasse ")]
    names = {"seki": (f"Klassen {min(grades)} bis {max(grades)}", f"{min(grades)}–{max(grades)}"),
             "gk": ("Grundkurs", "GK"), "lk": ("Leistungskurs", "LK")}
    return [dict(name=names[c["course"]][0], short=names[c["course"]][1], level=levels[c["course"]], blocks=c["blocks"],
                 done=c["awardedBlocks"], folders=c["folders"], walks=c["walks"], map=c["map"], learning=c["learning"])
            for c in row["wholeCourses"]]


def own_course(read, definition):
    """Standalone unit courses stand beside the school subjects. M8 and M9 need the award of the central reports."""
    catalog = read(f"{definition['directory']}/{definition['catalog']}")
    chart, learning = (next(row for row in read(path)["courses"] if row["landscapeId"] == catalog["landscapeId"])
                       for path in (COURSE, COURSE_BLOCKS))
    titles = {goal["id"]: goal["title"] for goal in catalog["goals"]}
    name = catalog["title"].split(" · ")[0]
    level = ("M9" if chart["awardedM8"] and learning["awardedM9"] else "M8" if chart["awardedM8"]
             else "M7" if chart["expectedGoals"] > 0 and chart["verifiedGoals"] == chart["expectedGoals"] else None)
    blocks = []
    for row in learning["buildingBlocks"]:
        part = titles.get(row["partId"], name)
        blocks.append(block(row, row["promise"], "Auffrischung" if definition["key"] == "lineare-algebra" and part == name else part, None,
                            [c for c in CRITERIA if row["criteria"][c]["met"]], []))
    done = sum(b["state"] == M9 for b in blocks)
    course = dict(name="Ganzer Kurs", short="Kurs", level=level, blocks=len(blocks), done=done, folders=chart["folders"], walks=2,
                  map={c: [{"code": "open"}] if c in chart["openConditions"] else [] for c in CONDITIONS},
                  # A course without an Abitur needs no complete paper.
                  learning={"buildingBlocks": [] if done == len(blocks) else [{"code": "blocksOpen"}], "papers": None,
                            "walk": [] if learning["walk"]["met"] else [{"code": "open"}]})
    return name, level, blocks, [course]


def awarded(read):
    """How many own blocks of each course have M9; none before its report existed. A shared block counts where it is built."""
    school, own = (read(path) or {"courses": []} for path in (SCHOOL, COURSE_BLOCKS))
    return {**{row["subject"]: row["awardedBlocks"] - sum(b["awardedM9"] and "from" in b for b in row["buildingBlocks"])
               for row in school["courses"]},
            **{COURSE_BY_ID[row["landscapeId"]]["key"]: row["awardedBlocks"] for row in own["courses"]}}


def outlook(done, before, total, today):
    """The blocks that reached M9 within the last days, and the day on which this pace would have finished the rest."""
    recent, left = max(0, done - before), total - done
    reliable = left and recent >= SAMPLE and left <= REACH * recent
    return dict(recent=recent, eta=(today + timedelta(math.ceil(left * DAYS / recent))).isoformat() if reliable else None)


def report(read, earlier, today):
    """Every subject once: first those cut into building blocks, then the others by level and name."""
    # The frame above the subjects holds no goal of its own and is no subject.
    levels = {row["landscapeId"]: row for row in read(SUBJECTS)["curricula"] if row["atomicGoals"]}
    before = awarded(earlier)
    courses = []
    for row in read(SCHOOL)["courses"]:
        subject, blocks = levels.pop(row["landscapeId"]), school_blocks(row, read)
        courses.append((row["subject"], subject["subject"], subject["level"], blocks, school_courses(row, subject, blocks)))
    standalone = set()
    for row in read(COURSE)["courses"]:
        definition = COURSE_BY_ID[row["landscapeId"]]
        key = definition["key"]
        standalone.add(key)
        courses.append((key, *own_course(read, definition)))
    result = []
    for key, name, level, blocks, whole in courses:
        own = [b["state"] == M9 for b in blocks if not b["owner"]]
        result.append(dict(key=key, name=name, level=level, school=key not in standalone, blocks=blocks, courses=whole,
                           **outlook(sum(own), before.get(key, 0), len(own), today)))
    others = sorted(levels.values(), key=lambda row: (-int(row["maturity"][1:]), row["subject"].casefold()))
    return result + [dict(key=row["subject"].casefold().replace(" ", "-"), name=row["subject"], level=row["maturity"],
                          school=True, blocks=[], courses=[]) for row in others]
