#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Put an authored package of lessons, exercises and closing tasks into a school course.

An author writes the files outside the repository, laid out as inside it:

  curricula/DE/Gymnasium/materials/<folder>/lessons/<name>.json          one lesson per goal
  curricula/DE/Gymnasium/materials/<folder>/<name>.json                  one exercise per goal
  curricula/DE/Gymnasium/assessments/<subject>/<name>/author-assessment.json   one closing task per building block
  indispensable-performances.additions.json                              the performances of these tasks
  big-questions.json                                                     optional: the question of a building block in
                                                                         both languages, {"<block id>": {"de", "en"}}
  image-texts.json                                                       optional, Physics: the texts of goal images,
                                                                         {"<goal id>": {"titleEn", "descriptionEn", …}}
  replaced-tasks.json                                                    optional, Mathematics: the closing tasks a new
                                                                         edition replaces, {"<former id>": "<new id>"}

This copies them, names them in the registers and gives each building block its closing task. A task belongs to the
building block whose goals it covers and applies in the Länder where all its prerequisites do. Running it again after a
correction replaces the earlier edition of the same task. A replaced task leaves the course and goes into the archive of
the catalog with its text, so that a stored result keeps its meaning. The script issues no receipt and renews no view:
docs/dev/m9-mathematik-physik.md and docs/dev/m9-chemie.md list the steps that follow.

  npm --prefix app run report:applicability
  python3 -B scripts/integrate_building_block_package.py --subject mathematik --package <folder> --date 2026-12-23
"""
import argparse
import hashlib
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from canonical_school_course import course_file, with_shared_blocks  # noqa: E402
from curriculum_learning_units import project_out_learning_units  # noqa: E402
from goals_before_english_images import goals_before_english_images  # noqa: E402

GYM = Path("curricula/DE/Gymnasium")
SUBJECTS = {
    "mathematik": ("mathematik", "DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json", "c01b1ce9-a667-4a46-b251-ec33ae602b15"),
    "physik": ("physics", "DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json", "bf980fff-b62b-4ea4-a20d-31681a7ad785"),
    "chemie": ("chemie", "DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json", "442c31c5-c561-5c7a-90bb-2335d779175c"),
    "biologie": ("biologie", "DE_DEU_S_GYM_CANONICAL_BIOLOGIE.de.json", "e8d54127-d42e-51f5-bfa5-51d826069f95"),
    "wirtschaft": ("wirtschaft", "DE_DEU_S_GYM_CANONICAL_WIRTSCHAFT.de.json", "96183c48-b499-54d7-8530-578f6ff40207"),
    "politik-und-wirtschaft": (
        "politik-und-wirtschaft", "DE_DEU_S_GYM_CANONICAL_POLITIKWIRTSCHAFT.de.json", "94b281ca-2317-5d73-9a4a-0ae2d5896c1e"),
}
# "Pfeile für gerichtete Größen lesen und zeichnen", taught in grade 8. A task that asks for such arrows may name it.
ARROWS = "b77a7e93-22f9-5722-a4cc-f18a149ab030"
# Earlier editions of Mathematics tasks, kept for their stored results. They apply in no Land and belong to no course.
ARCHIVE = "72c22362-17b9-5b6a-804e-286819e380ef"
# Its address and its German alternative text bind the evidence of a goal image, so a package leaves them alone.
IMAGE_TEXTS = {"description", "titleEn", "descriptionEn", "altTextEn"}
PERIODS = {name: rank for rank, name in enumerate(
    [f"J{year}" for year in range(5, 11)] + ["E", "Q1", "Q2", "Q3", "Q4", "Abitur"])}


def encode(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def digest(value):
    return hashlib.sha256(encode(value).encode("utf8")).hexdigest()


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


def spaced(text):
    """A displayed formula stands between two lines of its own, so that every reader sets it. Each formula is read from its
    opening to its closing mark: `$$x$$` on one line and the marks on lines of their own may stand in the same text."""
    return re.sub(r"\n*(\$\$.+?\$\$)\n*", lambda m: "\n\n" + m[1] + "\n\n", text, flags=re.S).strip()


def period(goal):
    """The badge the graph check compares, as goalTypes.ts reads it."""
    return goal.get("dimensionTags", {}).get("phase") or goal.get("phase")


def register(field, entry):
    """Add a file name to a register without touching the layout of the rest."""
    path = ROOT / "curricula/unit-learning-materials.json"
    raw = path.read_text(encoding="utf8")
    registers = json.loads(raw)
    rows = registers[field]
    # The backend reads the exercises of a unit file through the unit and refuses the file as one of single goals.
    if entry in rows or field == "goalExercises" and entry in registers["materials"]:
        return
    folder = entry.rsplit("/", 1)[0]
    near = [row for row in rows if row.rsplit("/", 1)[0] == folder] or rows
    # A file can stand in two registers. The new one goes behind the last neighbour that stands on one line only.
    lines = {row: re.compile(r'^( *)"' + re.escape(row) + r'"(,?)$', re.M) for row in near}
    last = next((row for row in reversed(near) if len(lines[row].findall(raw)) == 1), None)
    if last is None:
        raise SystemExit(f"No neighbour of {entry} is a single line of {path.name}")
    raw = lines[last].sub(lambda m: f'{m[1]}"{last}",\n{m[1]}"{entry}"{m[2]}', raw)
    if json.loads(raw)[field].count(entry) != 1:
        raise SystemExit(f"{entry} was not registered in {field}")
    path.write_text(raw, encoding="utf8")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--subject", choices=SUBJECTS, required=True)
    parser.add_argument("--package", type=Path, required=True, help="folder with the authored files")
    parser.add_argument("--date", type=date.fromisoformat, help="day of the independent readings")
    parser.add_argument("--note", help="what has really been read so far, when the readings of --date are still to come")
    args = parser.parse_args()
    if bool(args.date) == bool(args.note):
        raise SystemExit("Give either the day of the independent readings or a note on what has been read")
    folder, catalog_name, parent_id = SUBJECTS[args.subject]
    source = args.package.resolve()

    catalog_path = ROOT / GYM / "canonical" / catalog_name
    course_path = ROOT / f"scripts/config/canonical-course-{args.subject}.json"
    catalog, course = read(catalog_path), read(course_path)
    if encode(catalog) != catalog_path.read_text(encoding="utf8"):
        raise SystemExit("The catalog is not in the layout this script writes")
    goals = {goal["id"]: goal for goal in catalog["goals"]}
    # A shared block keeps the closing task of the subject that built it, so a package brings tasks for the own blocks only.
    blocks = {frozenset(block["goalIds"]): block for block in course["blocks"] if "from" not in block}
    course_goals = {goal for block in with_shared_blocks(course, course_file)["blocks"] for goal in block["goalIds"]}

    # What the goals of the course compile to, which can be more than their own field says.
    reports = [read(path) for path in (ROOT / "tmp/applicability").glob("*-*.json")]
    applies = {row["goalId"]: set(row["compiledApplicability"].get("jurisdiction", []))
               for report in reports for row in report["goals"]}
    # A goal of a shared block applies here where this course teaches it, which can be other Länder than in its own subject.
    applies.update({row["goalId"]: set(row["compiledApplicability"].get("jurisdiction", []))
                    for report in reports if report["landscapeId"] == catalog["landscapeId"]
                    for row in report.get("sharedGoals", [])})
    if not applies:
        raise SystemExit("Run npm --prefix app run report:applicability first")

    taught = {}
    for kind, field, pattern in (("lessons", "goalLessons", "lessons/*.json"), ("exercises", "goalExercises", "*.json")):
        for path in sorted((source / GYM / "materials" / folder).glob(pattern)):
            data = read(path)
            target = GYM / "materials" / folder / path.relative_to(source / GYM / "materials" / folder)
            present = {row["goalId"]: row for row in read(ROOT / target)[kind]} if (ROOT / target).exists() else {}
            for row in data[kind]:
                if row["goalId"] not in goals:
                    raise SystemExit(f"{path.name} names an unknown goal {row['goalId']}")
                if row["goalId"] in taught.setdefault(kind, set()):
                    raise SystemExit(f"{path.name} has two {kind} for {row['goalId']}")
                taught[kind].add(row["goalId"])
                if kind == "lessons":
                    # A lesson the package only carries along keeps every byte, and with it the evidence of its block.
                    row.update({language: spaced(row[language]) for language in ("de", "en")
                                if row[language] != present.get(row["goalId"], {}).get(language)})
            (ROOT / target).parent.mkdir(parents=True, exist_ok=True)
            (ROOT / target).write_text(encode(data), encoding="utf8")
            register(field, str(target.relative_to("curricula")))
            print(f"{len(data[kind])} {kind} · {target.name}")

    review = f"curricula/DE/Gymnasium/quality/building-blocks/{args.subject}/review.json"
    note = args.note or (f"Independent reading in German and English, omission scripts and comparison with real "
                         f"basic-level Abitur tasks checked on {args.date.day} {args.date:%B %Y}. See {review}.")
    order = {id(block): index for index, block in enumerate(course["blocks"])}
    tasks = []
    for path in (source / GYM / "assessments" / args.subject).glob("*/author-assessment.json"):
        task = read(path)
        block = blocks.get(frozenset(task["examData"]["coveredGoalIds"]))
        # A task that closes a folder may also need goals of the other building blocks whose answers it brings together.
        # canonical_school_course.py refuses a course in which such a need runs in a circle.
        if block is None or not set(task["requires"]) <= course_goals | {ARROWS}:
            raise SystemExit(f"{path.parent.name} covers no building block of the course exactly")
        task["applicability"] = {"jurisdiction": sorted(set.intersection(*(applies[goal] for goal in task["requires"])))}
        # GVR-002 compares the period badges. Where a goal still carries the badge of an earlier course order, the task
        # names no period; its place comes from the course.
        if any(PERIODS.get(period(goals[goal]), -1) > PERIODS.get(period(task), len(PERIODS)) for goal in task["requires"] if goal in goals):
            task.pop("phase", None)
            task["dimensionTags"]["phase"] = "GLOBAL"
        # A Mathematics task that examines only goals with a badge of the lower stage takes over their badge. Otherwise the
        # quality status counts it in the upper stage, where nothing leads from it to a selected goal.
        stages = {period(goals[goal]) or "" for goal in task["examData"]["coveredGoalIds"] if goal in goals}
        if args.subject == "mathematik" and stages and all(re.fullmatch(r"J\d+", stage) for stage in stages):
            stage = max(stages, key=lambda name: int(name[1:]))
            task.pop("phase", None)
            task["tags"] = [tag for tag in task["tags"] if tag != "phase:SekII"]
            task["dimensionTags"].update(
                phase=stage, topicCode=task["dimensionTags"]["topicCode"].replace(".SEK2.", f".SEK1.{stage}."))
            if any(PERIODS.get(period(goals[goal]), -1) > PERIODS[stage] for goal in task["requires"] if goal in goals):
                task["dimensionTags"]["phase"] = "GLOBAL"  # the tag of the lower stage keeps the task in its scope
        tasks.append((order[id(block)], path, task, block))
    listed = []
    for _, path, task, block in sorted(tasks, key=lambda row: row[0]):
        target = ROOT / GYM / "assessments" / args.subject / path.parent.name / path.name
        target.parent.mkdir(parents=True, exist_ok=True)
        # A new edition starts as a copy of the former one. It names its own file, not the file it was copied from.
        task["examData"]["sourceArtifactPath"] = target.relative_to(ROOT).as_posix()
        target.write_text(encode(task), encoding="utf8")
        task["examData"].update(reviewStatus="released", reviewNote=note)
        if task["id"] in goals:
            goals[task["id"]].clear()
            goals[task["id"]].update(task)
        else:
            catalog["goals"].append(task)
            goals[task["id"]] = task
            goals[parent_id]["contains"].append(task["id"])
        former = block.get("taskId")
        if former and former != task["id"]:
            block.setdefault("practiceIds", []).append(former)  # the earlier task stays in the course
        block["taskId"] = task["id"]
        if "practiceIds" in block:
            block["practiceIds"] = block.pop("practiceIds")
        listed.append((task["id"], path.parent.name))
        missing = {kind: sorted(goal[:8] for goal in block["goalIds"] if goal not in taught.get(kind, ())) for kind in taught}
        print(f"{block['id'][:8]} {block['title']} · {task['title']} · without a new text: "
              + (", ".join(f"{kind} {ids}" for kind, ids in missing.items() if ids) or "nothing"))

    questions = source / "big-questions.json"
    if questions.is_file():
        asked = read(questions)
        for index, block in enumerate(course["blocks"]):
            if text := asked.pop(block["id"], None):
                fields = [(key, value) for key, value in block.items() if key not in ("question", "questionEn")]
                place = list(block).index("question")
                fields[place:place] = [("question", text["de"]), ("questionEn", text["en"])]
                course["blocks"][index] = dict(fields)
        if asked:
            raise SystemExit(f"{questions.name} names an unknown building block {next(iter(asked))}")

    retired = read(source / "replaced-tasks.json") if (source / "replaced-tasks.json").is_file() else {}
    if retired:
        if args.subject != "mathematik":
            raise SystemExit("Only the Mathematics catalog has an archive for earlier editions")
        if not set(retired.values()) <= {task_id for task_id, _ in listed} or not set(retired) <= set(goals):
            raise SystemExit("replaced-tasks.json names a task that neither the package nor the catalog holds")
        for former in retired:
            goals[former].pop("applicability", None)
            goals[former]["extendedData"] = {
                "applicabilityProjection": "excluded", "applicabilityMappingInheritance": "boundary"}
            for cluster in (parent_id, ARCHIVE):
                goals[cluster]["contains"] = [goal for goal in goals[cluster]["contains"] if goal != former]
            goals[ARCHIVE]["contains"].append(former)
        for block in course["blocks"]:
            if left := [task_id for task_id in block.pop("practiceIds", []) if task_id not in retired]:
                block["practiceIds"] = left
        print(f"{len(retired)} earlier editions went into the archive")

    former_texts = {}
    images = source / "image-texts.json"
    if images.is_file():
        if args.subject != "physik":
            raise SystemExit("The Mathematics replay knows no image texts yet")
        for goal_id, texts in read(images).items():
            links = [link for link in goals[goal_id].get("resourceLinks", []) if link["type"] == "goal-visualization"]
            if len(links) != 1 or not texts or not texts.keys() <= IMAGE_TEXTS:
                raise SystemExit(f"{images.name} does not fit the image of {goal_id}")
            former_texts[goal_id] = {key: links[0].get(key) for key, text in texts.items() if links[0].get(key) != text}
            links[0].update(texts)
        print(f"{len(former_texts)} goal images with texts from {images.name}")

    catalog_path.write_text(encode(catalog), encoding="utf8")
    course_path.write_text(encode(course), encoding="utf8")

    if not listed and not former_texts:
        return
    additions = source / "indispensable-performances.additions.json"
    if additions.is_file():
        path = ROOT / GYM / "assessments" / args.subject / "indispensable-performances.json"
        brought = read(additions)
        # The first package of a subject brings the register of the performances with it.
        performances = read(path) if path.is_file() else {**brought, "assessments": {}}
        new = brought["assessments"]
        # A building block may keep the task it has; then only the performances of that task are new.
        if not {task_id for task_id, _ in listed} <= set(new) <= {block.get("taskId") for block in course["blocks"]}:
            raise SystemExit("The performances belong to other tasks than the closing tasks of the course")
        # A new edition takes the place of the earlier one, so that only its own lines change.
        renewed = {former: current for former, current in retired.items() if current in new}
        performances["assessments"] = {renewed.get(task_id, task_id): new[renewed[task_id]] if task_id in renewed else row
                                       for task_id, row in performances["assessments"].items()}
        performances["assessments"].update(new)
        path.write_text(encode(performances), encoding="utf8")

    if args.subject == "mathematik":
        path = ROOT / "scripts/config/mathematics-course-tasks.json"
        register_tasks = read(path)
        known = {row["goalId"] for row in register_tasks["tasks"]}
        register_tasks["tasks"] += [{"goalId": i, "source": name} for i, name in listed if i not in known]
        # A task that closes a folder names the goals of the other blocks whose answers it brings together.
        for row in register_tasks["tasks"]:
            row.pop("alsoRequires", None)
            task = goals[row["goalId"]]
            covered = task["examData"]["coveredGoalIds"]
            if covered and (also := [goal for goal in task["requires"] if goal not in covered]):
                row["alsoRequires"] = also
        # The replay of the calendar removes the tasks of the course from the end of both clusters, in this order.
        for row in register_tasks["tasks"]:
            if row["goalId"] in retired:
                text = json.dumps(goals[row["goalId"]], ensure_ascii=False, separators=(",", ":"))
                row.update(replacedBy=retired[row["goalId"]], archivedSha256=hashlib.sha256(text.encode("utf8")).hexdigest())
        archived = [row["goalId"] for row in register_tasks["tasks"] if "replacedBy" in row]
        goals[ARCHIVE]["contains"] = [goal for goal in goals[ARCHIVE]["contains"] if goal not in archived] + archived
        catalog_path.write_text(encode(catalog), encoding="utf8")
        path.write_text(encode(register_tasks), encoding="utf8")
    elif args.subject == "physik":
        path = ROOT / "scripts/config/physics-course-assessment-replay-20261217.json"
        replay = read(path)
        pins = {row["goalId"]: row for row in replay["assessments"]}
        for task_id, _ in listed:
            if task_id not in pins:
                pins[task_id] = {"goalId": task_id}
                replay["assessments"].append(pins[task_id])
            pins[task_id]["releasedSha256"] = digest(goals[task_id])
        # What the replay already names is older than what this run replaced.
        earlier = replay.setdefault("previousImageTextsByGoalId", {})
        for goal_id, fields in former_texts.items():
            if fields := {**fields, **earlier.get(goal_id, {})}:
                earlier[goal_id] = fields
        if not earlier:
            del replay["previousImageTextsByGoalId"]
        replay["currentCatalogSha256WithoutLearningUnits"] = digest(project_out_learning_units(goals_before_english_images(catalog, ROOT)))
        path.write_text(encode(replay), encoding="utf8")
    print(f"{len(listed)} closing tasks. The legal check names the new counts of the subject in docs/legal/ai-transparency-inventory.json.")


if __name__ == "__main__":
    main()
