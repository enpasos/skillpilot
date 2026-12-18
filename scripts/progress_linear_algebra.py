# SPDX-License-Identifier: Apache-2.0
"""Linear algebra on main. Inventory and partial evidence cannot award M9."""
from datetime import datetime, time, timedelta
from hashlib import sha256
import json
import re
from zoneinfo import ZoneInfo

ROOT = "curricula/US/MIT_OCW/18.06-aligned/"
CATALOG = ROOT + "json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json"
STATUS = "docs/qa-ci/status/learning-unit-quality-status.json"
UNITS = ROOT + "reviews/units/"
OMISSIONS = ROOT + "reviews/assessment-omissions.md"
MAP = ROOT + "reviews/course-map/"
# The omission tables have no fingerprints. Pair each reviewed text with
# the assessment fingerprints of its edition. Never use a later task by name.
READINGS = (
    "fbb0d78369dde962f3bdbe897e7ad11281920c40",  # 13 December
    "07d1a596358d5be01d20d4380a88a22725ae2292",  # 18 December
)
BERLIN = ZoneInfo("Europe/Berlin")


def digest(raw):
    return "sha256:" + sha256(raw).hexdigest()


def outline(catalog):
    goals = {g["id"]: g for g in catalog["goals"]}
    root = next(g for g in goals.values() if g.get("shortKey") == "linear-algebra-root")

    def visit(unit, part):
        children = [goals[k] for k in unit["contains"]]
        groups = [g for g in children if g.get("learningUnit")]
        if groups:
            for child in groups:
                yield from visit(child, part or unit["title"].split(" · ")[0])
        else:
            ids = {g["id"] for g in children if g.get("semanticKind") == "curricularAtomic"}
            tasks = [g for g in children if g.get("nodeKind") == "exam"]
            yield part or "Auffrischung", unit, ids, tasks[0] if len(tasks) == 1 else {}

    for key in root["contains"]:
        if goals[key].get("learningUnit"):
            yield from visit(goals[key], None)


def scope(catalog):
    return {unit["id"]: ids for _, unit, ids, _ in outline(catalog)}


def checked_task(task, walks):
    """Match both runs to the current task, including its scoring criteria."""
    bound = digest(json.dumps(task, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode())
    passing = task.get("examData", {}).get("scoring", {}).get("passingPoints")
    fingerprints = set()
    for mode in ("manual", "autopilot"):
        walk = walks.get(mode, {})
        record = walk.get("assessments", {}).get(task.get("id"), {})
        if (walk.get("autoPilot") is not (mode == "autopilot")
                or walk.get("goalBindings", {}).get(task.get("id")) != bound
                or not record.get("fingerprint") or not passing or record.get("passingPoints") != passing
                or not 0 <= record.get("incompleteScore", passing) < passing):
            return None
        fingerprints.add(record["fingerprint"])
    return fingerprints.pop() if len(fingerprints) == 1 else None


def known_points(raw):
    section = (raw or b"").decode().partition("## Known points\n")[2]
    if not section:
        return None
    lines = re.split(r"^(?:## |Result:)", section, flags=re.M)[0]
    points = [" ".join(item.split()) for item in re.findall(r"^- (.*(?:\n +.*)*)", lines, re.M)]
    if not points and "The seven points listed on 17 December have been addressed." in lines:
        return []
    return points or None


def course_reading(read, course, inputs):
    manifest = MAP + "review.json"
    raw = read(manifest)
    if not raw or digest(raw) != inputs.get(manifest):
        return None, None
    review = json.loads(raw)
    whole = review.get("whole", {})
    name = whole.get("file", "")
    if (review.get("landscapeId") != course or whole.get("result") != "confirmed"
            or not re.fullmatch(r"[a-zA-Z0-9._-]+\.md", name)):
        return None, None
    report = read(MAP + name)
    if not report or digest(report) != whole.get("sha256") or digest(report) != inputs.get(MAP + name):
        return None, None
    return name, known_points(report)


def omissions(notes, objects):
    for revision in READINGS:
        if not notes or notes != objects.read(f"{revision}:{OMISSIONS}"):
            continue
        prior = objects.read(f"{revision}:{UNITS}manual.json")
        if prior:
            table = notes.decode().partition("## One checked omission in every assessment")[2].split("##")[0]
            labels = {name.strip().lower().replace(" ", "-") for name in re.findall(r"^\| ([^|]+)\|", table, re.M)}
            # U14 retained its short key when compression got a separate closing task.
            if "u14-pseudoinverse" in labels:
                labels.add("u14-compression-pseudoinverse")
            return json.loads(prior)["assessments"], labels
    return None, set()


def measure(sha, git, objects):
    def read(path):
        return objects.read(f"{sha}:{path}")

    def doc(path):
        return json.loads(read(path) or b"{}")

    raw = read(CATALOG)
    if not raw:
        return None
    catalog = json.loads(raw)
    course = catalog["landscapeId"]
    status = next((s for s in doc(STATUS).get("courses", [])
                   if s["mode"] == "standaloneCatalog" and s["landscapeId"] == s["offeringId"] == course), {})
    # The catalog can stay unchanged while a deck, review or award rule changes.
    inputs = status.get("inputs", {})
    whole, points = course_reading(read, course, inputs)
    m8 = (status.get("awardedM8") is True and CATALOG in inputs and whole is not None
          and status.get("contentSha256") == catalog["courseQualityProfile"]["contentSha256"]
          and all((data := read(path)) and digest(data) == expected for path, expected in inputs.items()))
    names = git("ls-tree", "-r", "--name-only", sha, "--", ROOT + "json", UNITS).decode().splitlines()
    cards = {origin for p in names if "_deck." in p and p.endswith(".json")
             for card in doc(p).get("cards", []) for origin in card.get("originGoalIds", [])}
    decisions = doc(ROOT + "reviews/recall/decisions.json")
    exemptions = {row["id"]: row["assessmentId"] for row in decisions.get("decisions", [])
                  if decisions.get("landscapeId") == course and row["decision"] == "retrieval-in-problems"
                  and row.get("reason", "").strip() and not row.get("cardIds")}
    comics = set()
    for path in doc("scripts/config/comic-sets.json").get("manifests", []):
        if path.startswith(ROOT + "comics/"):
            manifest = doc(path)
            if manifest.get("landscapeId") == course:
                comics.update(row["goalId"] for row in manifest["handouts"])

    walks = {}
    for mode in ("manual", "autopilot"):
        log = read(UNITS + mode + ".json")
        if log and digest(log) == inputs.get(UNITS + mode + ".json"):
            walks[mode] = json.loads(log)
    dialogs = set()
    for path in names:
        if not path.endswith("-feedback.json"):
            continue
        exchange = read(path)
        review = doc(path.removesuffix(".json") + "-review.json")
        if review.get("exchangeSha256") != digest(exchange):
            continue
        supported = {d["mode"] for d in review["decisions"] if d["decision"] == "supported"}
        for row in json.loads(exchange)["records"]:
            fingerprint = row.get("materialFingerprint")
            if (row.get("mode") in supported and fingerprint
                    and (row.get("savedPass") or {}).get("fingerprint") == fingerprint):
                dialogs.add((row.get("assessmentId"), fingerprint))
    reviewed, readings = omissions(read(OMISSIONS), objects)

    blocks = []
    for part, unit, ids, task in outline(catalog):
        key = task.get("id")
        exam = task.get("examData", {})
        released = bool(ids and exam.get("reviewStatus") == "released"
                        and sorted(exam.get("coveredGoalIds", [])) == sorted(ids))
        fingerprint = checked_task(task, walks)
        linked = any(r.get("type") == "practice" and r.get("url") for r in task.get("resourceLinks", []))
        carded = len(ids & cards)
        exceptions = sum(bool(key) and exemptions.get(i) == key for i in ids - cards)
        complete = released and carded + exceptions == len(ids)
        # Neither an M8 unit nor an exam conversation is an independent block award.
        state = 2 if complete else int(bool(task or carded or exceptions))
        label = task.get("shortKey", "").removeprefix("linear-algebra-").replace("-closing-task", "")
        blocks.append(dict(id=unit["id"], part=part, name=unit["title"], question=unit["learningUnit"]["promise"],
                           state=state, targets=len(ids), released=released, cards=carded, exceptions=exceptions,
                           comics=len(ids & comics), linked=linked, calculated=bool(fingerprint),
                           reading=bool(fingerprint and reviewed and label in readings
                                        and reviewed.get(key, {}).get("fingerprint") == fingerprint),
                           dialog=(key, fingerprint) in dialogs))
    return dict(blocks=blocks, m8=m8, readingAvailable=reviewed is not None, findings=points,
                courseReading=whole,
                source=f"https://github.com/enpasos/skillpilot/blob/{sha}/{ROOT}reviews/")


def totals(result):
    blocks = result["blocks"]
    # No series for block awards, level comparisons or complete model walks yet.
    readings = sum(b["reading"] for b in blocks) if result["readingAvailable"] else None
    return [None, sum(b["released"] for b in blocks), readings,
            None, None, sum(b["cards"] for b in blocks)]


def linear_algebra(head, today, git, objects):
    result = measure(head, git, objects)
    if not result:
        return None
    since = today - timedelta(days=7)
    cutoff = datetime.combine(since, time(23, 59, 59), BERLIN)
    base = git("rev-list", "--first-parent", "-1", f"--before={cutoff.isoformat()}", head).decode().strip()
    result.update(day=today.isoformat(), since=since.isoformat(), delta=None, reset=None)
    if not base:
        return result
    current = scope(json.loads(objects.read(f"{head}:{CATALOG}")))
    revisions = git("log", "--first-parent", "--format=%H %ct", f"{base}..{head}", "--", CATALOG)
    for line in revisions.decode().splitlines():
        commit, timestamp = line.split()
        prior = objects.read(f"{commit}^1:{CATALOG}")
        if not prior or scope(json.loads(prior)) != current:
            result["reset"] = datetime.fromtimestamp(int(timestamp), BERLIN).date().isoformat()
            return result
    old = measure(base, git, objects)
    if old:
        result["delta"] = [a-b if a is not None and b is not None else None
                           for a, b in zip(totals(result), totals(old))]
    return result
