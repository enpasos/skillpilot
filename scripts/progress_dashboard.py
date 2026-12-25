#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Local product dashboard. Only Git revisions of main contribute to progress.

Run python3 scripts/progress_dashboard.py for http://127.0.0.1:8770. The Workbench uses
the same two pages and atomic snapshots. The optional working-tree comparison and CI
information belong to the separate learning-flow report at /lernfluss/.
"""

import argparse
from collections import Counter, defaultdict
from datetime import datetime
from fnmatch import fnmatchcase
import hashlib
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import re
from pathlib import Path
import subprocess
import sys
import threading
import traceback
from urllib.parse import urlsplit
import time
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from check_course_formulas import formula_findings, texts  # noqa: E402
from check_exam_pass_marks import above_achievable_pass_mark  # noqa: E402
from curriculum_learning_units import goal_kinds  # noqa: E402
from learning_flow_progress import ci_status, cli_actions, learning_flow, public_actions  # noqa: E402

HOME_PAGE = ROOT / "scripts/config/progress-dashboard-home.html"
SPRINTS = ROOT / "scripts/config/progress-dashboard-sprints.json"
PLAN = ROOT / "scripts/config/progress-dashboard-plan.json"
PAGE = ROOT / "scripts/config/progress-dashboard.html"
OUTPUT = ROOT / "tmp/progress-dashboard"
REF = "refs/skillpilot-dashboard/main"
REMOTE = "https://github.com/enpasos/skillpilot.git"
BERLIN = ZoneInfo("Europe/Berlin")
GYMNASIUM = "curricula/DE/Gymnasium/"
COURSE = "curricula/US/MIT_OCW/18.06-aligned/"
ASSETS = "/assets/goal-visualizations/"
MATERIALS = "curricula/unit-learning-materials.json"
NATIONAL_TARGETS = "backend/src/main/resources/curriculum-compatibility/national-course-targets.json"
# The sources of a goal, as the backend reads them for the Land of a learner (`sources_of_goals`).
PROVENANCE = GYMNASIUM + "provenance/canonical-goal-provenance-registry.json"
SOURCE_LANDSCAPES = GYMNASIUM + "provenance/source-landscape-registry.json"
MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced"  # LearnerService.CANONICAL_GYMNASIUM_MATH_ID
UNIT_SIZE = 8  # understanding goals of one unit, as in the linear algebra course
LANDS = tuple("DE-" + code for code in "BW BY BE BB HB HH HE MV NI NW RP SL SN ST SH TH".split())
STAGES = ("SekI", "SekII", "CrossStage")  # the stage of a learner's scope; a view must name exactly this one
RULES = ("unitRule", "taskRule", "catalogRule", "courseRule")  # each names the file whose presence shows the rule is in the code
# The catalog rule has two halves: the plan's marker is the Cockpit's file, and the backend's counterpart must be there
# too, or a learner's tree and the coach would disagree on the units.
CATALOG_RULE_BACKEND = "backend/src/main/java/com/skillpilot/backend/service/CatalogUnitsByRule.java"
MINIMUM_ITEMS, MINIMUM_DAYS = 10, 2  # less progress than this is a side effect of other work, not a pace
REACH = 10  # a pace forecasts at most this many times the work it was measured on; nobody knows what lies beyond
DAY = 86400


def git(*arguments):
    return subprocess.run(["git", "-C", str(ROOT), *arguments], check=True, capture_output=True).stdout


class Objects:
    """Read many files through one `git cat-file --batch`; parsed files are kept by their blob ID."""

    def __init__(self):
        self.process = subprocess.Popen(["git", "-C", str(ROOT), "cat-file", "--batch"],
                                        stdin=subprocess.PIPE, stdout=subprocess.PIPE)
        self.parsed = {}

    def json(self, blob):
        if blob not in self.parsed:
            self.process.stdin.write(blob.encode() + b"\n")
            self.process.stdin.flush()
            size = int(self.process.stdout.readline().split()[2])
            self.parsed[blob] = json.loads(self.process.stdout.read(size))
            self.process.stdout.read(1)
        return self.parsed[blob]

    def read(self, name):
        """Return the bytes of an object such as `<commit>:<path>`; None when the commit does not hold it."""
        self.process.stdin.write(name.encode() + b"\n")
        self.process.stdin.flush()
        header = self.process.stdout.readline().split()
        if header[-1] == b"missing":
            return None
        data = self.process.stdout.read(int(header[2]))
        self.process.stdout.read(1)
        return data

    def keep_only(self, live):
        self.parsed = {blob: data for blob, data in self.parsed.items() if blob in live}

    def close(self):
        self.process.stdin.close()
        self.process.wait()


def tree(commit, markers=()):
    """Return the JSON files the dashboard reads, as path -> blob ID; the marker of each rule that is there."""
    listing = git("ls-tree", "-r", "-z", commit, "--", *(GYMNASIUM + name for name in (
        "canonical/", "composition-views/", "memory-decks/", "mapping/", "materials/",
        "quality/goal-visualization-qa/")), COURSE, MATERIALS, PROVENANCE, SOURCE_LANDSCAPES, NATIONAL_TARGETS, *markers)
    files = {}
    for entry in filter(None, listing.decode().split("\0")):
        meta, path = entry.split("\t", 1)
        if path in markers or path.endswith(".json") and "/history/" not in path:
            files[path] = meta.split()[2]
    return files


# Counting: each kind of work is a pair [done, total]. Work that is only known as "still open" is [-open, 0];
# its total is the largest open number of the history, see `with_baselines`.

def kind_of(goal):
    if goal.get("examData") or goal.get("nodeKind") == "exam" or goal.get("semanticKind") == "practiceAssessment":
        return "task"
    if goal.get("nodeKind") == "memory" or goal.get("semanticKind") == "memory":
        return "deck"
    return "opening" if goal.get("semanticKind") == "orientation" else "goal"


def task_coverage_ids(goal):
    """Use prerequisites only for legacy tasks without a coverage field. An empty list claims no goals."""
    return (goal.get("examData") or {}).get("coveredGoalIds", goal.get("requires")) or []


def atoms_below(goal_id, goals, seen=None):
    seen = set() if seen is None else seen
    if goal_id not in goals or goal_id in seen:
        return
    seen.add(goal_id)
    children = goals[goal_id].get("contains") or []
    if not children:
        yield goal_id
    for child in children:
        yield from atoms_below(child, goals, seen)


def goal_mapping(path, document=None):
    """Tell whether a file is a goal mapping that the backend loads (`GoalMappingService`): a JSON file below a folder
    `mapping` and outside `quality`, no `.review.json`, with `version`, `sourceLandscapeId`, `targetLandscapeId` and a
    list `mappings`, and without the marks of a review of a source extraction. Without a document only the path is
    checked."""
    folders = path.split("/")[1:-1]
    if not path.endswith(".json") or path.endswith(".review.json") or "mapping" not in folders or "quality" in folders:
        return False
    return document is None or (
        isinstance(document, dict) and "version" in document and document.get("sourceLandscapeId") is not None
        and document.get("targetLandscapeId") is not None and isinstance(document.get("mappings"), list)
        and document.get("reviewId") is None and document.get("sourceExtractionPath") is None
        and "decisions" not in document)


def lands_of_provenance(provenance, lands):
    """Return the Länder of the source landscapes a provenance names (`LearnerService.hasStateProvenance`)."""
    found = set()
    for name in ("sourceLandscapeId", "additionalSourceLandscapeIds", "crossSubjectPrerequisiteLandscapeIds"):
        value = provenance.get(name)
        named = [value] if isinstance(value, str) else value if isinstance(value, list) else []
        found.update(lands[landscape] for landscape in named if isinstance(landscape, str) and landscape in lands)
    return found


SOURCES = {}  # the sources of the last set of files that was read (`sources_of_goals`)
COVERED = {}  # catalog blob -> `covered_lands` of its goals under these sources


def sources_of_goals(files, objects):
    """Return what the backend reads about the sources of the goals, for the Land of a learner.

    The backend admits a goal in the Land of a learner when that Land is among the jurisdictions of the goal or when a
    source of the Land names it (`LearnerService.hasCanonicalStateCoverage`): its provenance names a source landscape
    of the Land, or a goal mapping of such a landscape maps onto it (`goal_mapping`). The Land of a source landscape is
    the one its registry names (`LandscapeService.resolveSourceLandscapeJurisdiction`; the registry points to
    snapshots, which the backend does not load as landscapes). Returned are goal -> its provenance in the registry,
    goal -> the Länder of the mappings onto it, and source landscape -> its Land; `covered_lands` adds the provenance
    in the catalog. The files are read once for each set of them.
    """
    paths = sorted(path for path in files if path in (PROVENANCE, SOURCE_LANDSCAPES)
                   or path.startswith(GYMNASIUM + "mapping/") and goal_mapping(path))
    key = tuple((path, files[path]) for path in paths)
    if key not in SOURCES:
        lands = {entry.get("landscapeId"): entry.get("jurisdiction") for entry in
                 (objects.json(files[SOURCE_LANDSCAPES]).get("entries") or [] if SOURCE_LANDSCAPES in files else [])
                 if entry.get("jurisdiction")}
        registry = {goal_id: provenance for entry in
                    (objects.json(files[PROVENANCE]).get("landscapes") or [] if PROVENANCE in files else [])
                    for goal_id, provenance in (entry.get("goalProvenance") or {}).items()}
        mapped = defaultdict(set)
        for path in paths:
            document = objects.json(files[path]) if path not in (PROVENANCE, SOURCE_LANDSCAPES) else None
            if document is not None and goal_mapping(path, document) and document["sourceLandscapeId"] in lands:
                for mapping in document["mappings"]:
                    if isinstance(mapping, dict) and mapping.get("canonicalGoalId"):
                        mapped[mapping["canonicalGoalId"]].add(lands[document["sourceLandscapeId"]])
        SOURCES.clear()
        COVERED.clear()
        SOURCES[key] = registry, dict(mapped), lands
    return SOURCES[key]


def covered_lands(goals, sources):
    """Return goal -> the Länder whose sources name it or one of its descendants, for the goals of one catalog.

    `sources` comes from `sources_of_goals`. The provenance in the catalog (`extendedData.provenance`) overrides the
    registry key by key, as `LandscapeService.resolveGoalProvenance` merges them. As `hasCanonicalStateCoverage`, a
    cluster is covered where one of its descendants is.
    """
    registry, mapped, lands = sources
    found = {}

    def visit(goal_id, visiting):
        if goal_id not in found and goal_id not in visiting:
            visiting.add(goal_id)
            goal = goals.get(goal_id) or {}
            embedded = (goal.get("extendedData") or {}).get("provenance")
            provenance = {**(registry.get(goal_id) or {}), **(embedded if isinstance(embedded, dict) else {})}
            own = set(mapped.get(goal_id, ())) | lands_of_provenance(provenance, lands)
            for child in goal.get("contains") or []:
                own |= set(visit(child, visiting))
            visiting.discard(goal_id)
            found[goal_id] = sorted(own)
        return found.get(goal_id, ())

    for goal_id in goals:
        visit(goal_id, set())
    return {goal_id: lands_of_goal for goal_id, lands_of_goal in found.items() if lands_of_goal}


class Section:
    def __init__(self, node, parent, offered):
        self.id, self.label = node["id"], node.get("label") or node["id"]
        self.offered = offered  # tells whether a goal belongs to the course of this section's view
        unit = node.get("learningUnit") or {}
        self.declared, self.promise, self.english = bool(unit), bool(unit.get("promise")), bool(node.get("labelEn"))
        self.after = [(pair.get("unit"), pair.get("after")) for pair in (node.get("childOrder") or {}).get("after") or []]
        self.parent, self.children, self.own = parent, [], set()
        self.authored = frozenset()  # `own` as the view wrote it, before a rule moves a task (see `sections_of`)
        self.closes = set()  # tasks of a task group that close a unit above it (see `place_tasks`)

    def tree(self):
        return [self, *(section for child in self.children for section in child.tree())]

    def below(self):
        return set().union(*(section.own for section in self.tree()))


class Sections(list):
    """The sections of a view, parents before children.

    `root` holds the regular targets directly at the root of the view. They lie in no section, so they belong to no
    unit and to no other count; only the count of the course scope reads them (`beyond_course`).
    """


def regular_targets(nodes, goals):
    """Return the goals that the entries of a view make regular targets, as the backend projects the view.

    A goal can be reached by several entries; the most specific one decides its role
    (`LearnerService.resolveCompositionProjectionAssignments`; `CompositionViewUnits` and the application's
    `collectCompositionProjectionRoleGoalIds` keep the same order): an entry that names the goal itself beats a
    canonical subtree above it, a nearer subtree beats a farther one, and on a tie the target wins. An entry that names
    a cluster reaches the goals below it as a subtree does, as in `LearnerService`. A preparation entry beside the
    subtree of a topic thus makes its goal no target, wherever else the subtree places it.
    """
    best = {}  # goal -> (rank, target); the lower rank is the more specific entry

    def assign(goal_id, rank, target):
        known = best.get(goal_id)
        if known is None or rank < known[0] or rank == known[0] and target:
            best[goal_id] = (rank, target)

    def subtree(goal_id, target):
        nearest, queue = set(), [(goal_id, 0)]
        for current, distance in queue:  # breadth first: the first visit of a goal is its shortest distance
            if current in goals and current not in nearest:
                nearest.add(current)
                assign(current, (1, distance), target)
                queue += [(child, distance + 1) for child in goals[current].get("contains") or []]

    def visit(nodes):
        for node in nodes:
            goal_id, target = node.get("goalId"), node.get("projectionRole") != "prerequisiteOnly"
            if node.get("kind") == "canonicalSubtree" or node.get("kind") == "goalEntry" and (
                    goals.get(goal_id) or {}).get("contains"):
                subtree(goal_id, target)
            if node.get("kind") == "goalEntry":
                assign(goal_id, (0, 0), target)
            visit(node.get("children") or [])

    visit(nodes)
    return {goal_id for goal_id, (_, target) in best.items() if target}


def national_course_targets(files, objects):
    """Use only the review table shipped in the measured revision."""
    return objects.json(files[NATIONAL_TARGETS]) if NATIONAL_TARGETS in files else ()


class CourseOffer:
    """Keep the original course filter separate from the direct targets admitted by NationalCourseTargets."""

    def __init__(self, view, reviews):
        scope = view.get("scope") or {}
        self.landscape = view.get("landscapeId")
        self.profile = scope.get("courseProfile")
        self.other = {"GK": "LK", "LK": "GK"}.get(self.profile)
        self.bavaria = scope.get("jurisdiction") == "DE-BY"
        self.teaching, self.closings = set(), set()
        self.blocks = {}
        if scope.get("schoolForm") == "Gymnasium" and "jurisdiction" not in scope:
            self.blocks = next((row["blockByGoal"] for row in reviews
                                if row["landscapeId"] == self.landscape and row["courseProfile"] == self.profile
                                and scope.get("stage") in row["views"]
                                and row["views"][scope["stage"]] == view.get("viewId")), {})

    # In Bavaria the view of Mathematics decides the course: for a Bavarian learner whose scope in Mathematics has a
    # view, the backend lifts the course filter for the goals of the Mathematics catalog (LearnerService, "Bavaria uses
    # GK for compulsory Mathematics"). A required goal of another catalog is read for a learner of the same course and
    # stage there (`beyond_course`), and Bavaria has a Mathematics view for each course and stage that a Bavarian view
    # of another subject names; so no Mathematics goal is filtered by course in a Bavarian view. A goal of another
    # catalog carries its catalog's `landscapeId` (`required_elsewhere`).
    def __call__(self, goal):
        if self.bavaria and goal.get("landscapeId", self.landscape) == MATHEMATICS:
            return True
        tags = goal.get("tags") or []
        return not (self.other and self.other in tags and self.profile not in tags)

    def admit(self, node, goals, targets, applies):
        """Return the reviewed direct teaching entries of this active block. Only its own closing task can follow."""
        if node["id"] not in self.blocks.values():
            return set()
        children = node.get("children") or []
        entries = [child.get("goalId") for child in children if child.get("kind") == "goalEntry"
                   and child.get("projectionRole", "target") == "target"]

        def ordinary(goal):
            return goal.get("type") != "cluster" and not goal.get("contains") and goal_kinds(goal) == ["ordinary"]

        admitted = {g for g in entries if self.blocks.get(g) == node["id"] and g in targets and g in goals
                    and ordinary(goals[g]) and not self(goals[g]) and applies(goals[g])
                    and (goals[g].get("release") or {}).get("courseLevel") is None}
        self.teaching.update(admitted)
        if not admitted:
            return admitted
        direct = {child["goalId"] for child in children if child.get("kind") == "goalEntry"
                  and isinstance(child.get("goalId"), str)
                  and child.get("projectionRole", "target") in ("target", "prerequisiteOnly")}
        if len(children) != len(direct) or not all(g in targets and g in goals for g in entries):
            return admitted
        *taught, last = entries
        task = goals[last]
        exam = task.get("examData") or {}
        covered, required = exam.get("coveredGoalIds") or [], task.get("requires") or []
        if (all(ordinary(goals[g]) and applies(goals[g]) and (self(goals[g]) or g in admitted) for g in taught)
                and self(task) and applies(task) and task.get("type") != "cluster" and not task.get("contains")
                and task.get("nodeKind") == "exam" and exam.get("reviewStatus") == "released"
                and len(covered) == len(taught) and set(covered) == set(taught)
                and len(required) == len(set(required)) and set(required) <= set(taught)
                and admitted.intersection(required)):
            self.closings.add(last)
        return admitted


def sections_of(view, goals, covered=None, national_targets=()):
    """Place every regular target of a view in its sections, as a learner of its course sees it.

    The regular targets are those of the backend's projection (`regular_targets`). A target counts only where it
    applies in the scope of the view (`applies`, with `covered` from `covered_lands`) and where its course offers it
    (`CourseOffer`). A reviewed teaching exception applies only to its direct block. A target with two places is
    a finding of its own (`measure_subject`). A caller that does not read the sources passes no `covered`
    (scripts/unit_review_report.py); then a goal that names no Land is kept, since only its sources could tell.
    """
    scope = view.get("scope") or {}
    sources_read, covered = covered is not None, covered or {}
    sections = Sections()
    targets = regular_targets(view.get("rootNodes") or [], goals)
    offered = CourseOffer(view, national_targets)

    # The backend leaves out a goal whose applicability names other values than the learner's Land or duration model
    # (`LearnerService.matchesStateFilter`, `matchesDurationModelFilter`); the course is read from the tags (`offered`).
    # A dimension counts only where the scope of the view names it: a view for all Länder or without a duration model
    # keeps every goal. The catalog field holds what the backend merges into it from the override registry and from
    # `extendedData.applicabilityOverrides` (none of these added a value on 5 December 2026), so neither is read. A
    # goal whose jurisdictions do not name the Land still applies where a source of the Land names it or one of its
    # descendants (`hasCanonicalStateCoverage`, here `covered`); a goal that names no Land and has no such source
    # applies in no Land (on 5 December 2026 seven Physics and three Economics tasks, which their Land views name).
    land, duration = scope.get("jurisdiction"), scope.get("durationModel")

    def applies(goal):  # unlike `offered` only for the goals of this view: what they require may come from anywhere
        applicability = goal.get("applicability") or {}
        named = "jurisdiction" in applicability or sources_read
        return ((not land or not named or land in (applicability.get("jurisdiction") or ())
                 or land in covered.get(goal["id"], ()))
                and (not duration or "durationModel" not in applicability
                     or duration in (applicability["durationModel"] or ())))

    sections.root = Section({"id": view.get("viewId") or ""}, None, offered)

    def visit(nodes, section, role):
        for node in nodes:
            here, mine = section, node.get("projectionRole") or role
            if node.get("kind") == "structure":
                here = Section(node, section, offered)
                if mine != "prerequisiteOnly" and offered.blocks:
                    here.own.update(offered.admit(node, goals, targets, applies))
                sections.append(here)
                if section:
                    section.children.append(here)
            elif mine != "prerequisiteOnly":
                (section or sections.root).own.update(
                    atom for atom in atoms_below(node.get("goalId"), goals)
                    if atom in targets and offered(goals[atom]) and applies(goals[atom]))
            visit(node.get("children") or [], here, mine)

    visit(view.get("rootNodes") or [], None, "target")
    for section in sections:
        section.authored = frozenset(section.own)
    return sections


def bound_units(files, objects):
    """Return view -> the sections whose cut a learning material binds: such a unit takes no moved task."""
    bound = defaultdict(set)
    for name in objects.json(files[MATERIALS]).get("materials") or [] if MATERIALS in files else []:
        unit = (objects.json(files["curricula/" + name]) if "curricula/" + name in files else {}).get("unit") or {}
        for view_id in unit.get("viewIds") or []:
            bound[view_id].add(unit.get("compositionNodeId"))
        for view_id, node in unit.get("additionalPlacements", {}).items():
            if not view_id.startswith("merged:"):
                bound[view_id].add(node)
    return bound


def place_tasks(sections, goals, bound=frozenset()):
    """Apply the rule of phase 2: a task belongs to the unit of what it examines.

    A task in a section without understanding goals (ordinary goals and openings) examines the ordinary goals it
    requires directly; an opening is confirmed, not examined. It moves to the lowest section that holds all of them and
    that neither a learning material binds (`bound`, the reviewed cuts) nor a `learningUnit` declaration names. Where
    that section lies above its own, it stays: its section is the task group of that unit ("Abiturprüfung"). A task
    that examines no goal of the view stays as well, and so does a task that the view places twice. The application
    has the rule in app/src/utils/taskUnitPlacement.ts and the backend in `TaskUnitPlacement`; both check it against
    contracts/composition-view/v1.4/examples/task-units, and so does the test of this function. A task at the root of
    the view, in no section, is left where it is: no count reads it but the course scope. The rule reads the regular
    targets of `sections_of`, the goals the backend gives a learner of the view: a task the runtime does not give
    him, because a preparation entry overrides it or because it applies only in another Land, does not occur here.
    Returned is task -> (outcome, unit) for the tasks in sections, with the outcomes and units of the shared example.
    """
    twice = {g for g, count in Counter(g for s in sections for g in s.own).items() if count > 1}
    home = {g: s for s in sections for g in s.own if kind_of(goals[g]) in ("goal", "opening")}
    examinable = {g for g in home if kind_of(goals[g]) == "goal"}
    content = {}
    for section in reversed(sections):  # children come after their parent
        content[id(section)] = any(g in home for g in section.own) or any(content[id(c)] for c in section.children)

    def chain(section):
        while section:
            yield section
            section = section.parent

    # Single-profile equivalent of TaskUnitPlacement.scheduledReview. An Abitur or review
    # problem may revisit one earlier goal without becoming another exit task for its unit.
    national = re.fullmatch(r"de-de-gym-(?:sekii-)?(math|physics)-(?:gk|lk)", sections.root.id)
    subject = national[1] if national else None
    outcome = {}
    for section in sections:
        tasks = sorted(g for g in section.own if kind_of(goals[g]) == "task" and g not in outcome)
        if content[id(section)]:
            outcome.update((task, ("stays", section.id)) for task in tasks)
            continue
        above = list(chain(section))
        for task in tasks:
            if task in twice:
                outcome[task] = ("stays", section.id)
                continue
            examined = {atom for required in goals[task].get("requires") or [] for atom in atoms_below(required, goals)}
            chains = [list(chain(home[g])) for g in sorted(examined & examinable)]
            unit = next((s for s in chains[0] if s.id not in bound and not s.declared
                         and all(any(s is o for o in c) for c in chains)), None) if chains else None
            if unit is None:
                outcome[task] = ("staysNoCommonUnit" if chains else "staysNoExaminedGoal", None)
            elif any(unit is s for s in above):
                section.closes.add(task)
                outcome[task] = ("closesUnitAbove", unit.id)
            elif (subject and section.parent and section.parent.id == subject + "-q4"
                  and (section.id == subject + "-q4-review" or (subject == "math" and section.id == "math-abitur"))):
                outcome[task] = ("stays", section.id)
            else:
                section.own.discard(task)
                unit.own.add(task)
                outcome[task] = ("moves", unit.id)
    return outcome


def beyond_course(sections, goals, lookup=None, course_rule=False):
    """Return the targets of a view that require a goal of the other course: a Grundkurs goal with Leistungskurs content.

    A view of a course leaves out the goals that belong to the other course only (`sections_of`). A goal or task it
    offers still requires what its catalog entry names; such a goal then comes in as a preparation, and the learner of
    the Grundkurs has to learn content of the Leistungskurs for a target of the Grundkurs. Only the direct requirement
    counts: a target is open once, however many such requirements it names, and what requires that target in turn is
    not open as well. A requirement may name a goal of another subject (a Physics goal of both courses that requires a
    Mathematics goal of the Leistungskurs); `lookup` holds the goals of the other catalogs as well
    (`required_elsewhere`), and the course of a required goal is read in its own catalog. The targets at the root of
    the view, in no section, count as well. A view without a course has none.

    `course_rule` applies the course rule for tasks (5 December 2026): a course offers a task only when every goal of
    its own subject that it requires directly belongs to the course (`tasks_outside_course`, with the fixpoint over
    tasks that require such a task). A task the course does not offer is no target of this course and is not open; a
    goal is, and so is a task whose goal of the other course lies in another subject's catalog (the rule reads only
    the task's own subject). The application and the backend have the rule in app/src/utils/courseTaskScope.ts and
    CourseTaskScope.java.
    """
    lookup = goals if lookup is None else lookup
    beyond = set()
    excluded = tasks_outside_course(goals, lookup, sections.root.offered) if course_rule else set()
    for section in (*sections, sections.root):
        for target in section.own:
            kind = kind_of(goals[target])
            outside = {atom for required in goals[target].get("requires") or [] for atom in atoms_below(required, lookup)
                       if not section.offered(lookup[atom]) and atom not in section.offered.teaching}
            if kind == "deck" or not outside or target in excluded:
                continue
            beyond.add(target)
    return beyond


def tasks_outside_course(goals, lookup, offered):
    """Return the tasks of one subject that its course does not offer, as the backend decides it (`CourseTaskScope`).

    Among the tasks the course filter keeps (`offered`), a task is not offered when a goal of its own subject that it
    requires directly, a required cluster read as its atomic goals, lies outside the course; and then, until nothing
    changes, a task that directly requires such a task. An understanding goal that requires such a task stays a target.
    """
    def own_atoms(goal_id):
        return {atom for required in goals[goal_id].get("requires") or [] for atom in atoms_below(required, lookup)
                if atom in goals}

    tasks = [g for g in goals if kind_of(goals[g]) == "task" and not goals[g].get("contains") and offered(goals[g])]
    excluded = {g for g in tasks if any(not offered(goals[atom]) for atom in own_atoms(g))}
    grown = bool(excluded)
    while grown:
        grown = False
        for task in tasks:
            if task not in excluded and own_atoms(task) & excluded:
                excluded.add(task)
                grown = True
    # Restore a reviewed closing only after the fixpoint. No existing task inherits the exception.
    return excluded - offered.closings


def required_elsewhere(goals, everything, catalog_of=None):
    """Return the goals of other catalogs that the goals of one catalog require directly, with the goals below them.

    `everything` holds the goals of all Gymnasium catalogs of the commit, `catalog_of` the `landscapeId` of each one's
    catalog. Only the fields that `beyond_course` reads are kept, so that a subject is counted anew only when one of
    them changes; the catalog decides whether the course filter applies in Bavaria (`sections_of`).
    """
    found, waiting = {}, [required for goal in goals.values() for required in goal.get("requires") or []]
    while waiting:
        goal_id = waiting.pop()
        if goal_id in goals or goal_id in found or goal_id not in everything:
            continue
        goal = everything[goal_id]
        found[goal_id] = {"id": goal_id, "contains": goal.get("contains") or [], "tags": goal.get("tags") or [],
                          "landscapeId": (catalog_of or {}).get(goal_id)}
        waiting += found[goal_id]["contains"]
    return found


def has_cycle(after):
    """Tell whether "comes after" between the units of one board runs in a circle."""
    state = {}

    def visit(unit):
        state[unit] = "open"
        for before in after.get(unit, ()):
            if state.get(before) == "open" or before not in state and visit(before):
                return True
        state[unit] = "done"
        return False

    return any(unit not in state and visit(unit) for unit in list(after))


def unit_counter(sections, goals, live):
    """Return a function that counts the units inside some sections.

    A section with a regular target below it is a unit: by rule from the commit that carries the rule (`live`),
    before that only where the view declares it. The other counts are the worst blunders of those units (phase 2)
    and what separates them from the linear algebra course (phase 3). A unit without a task of its own belongs to
    phase 3: a task of the unit above usually examines its goals, and every cut of a large unit adds such units.
    """
    own = {id(s): defaultdict(set) for s in sections}
    for section in sections:
        for goal_id in section.own:
            own[id(section)][kind_of(goals[goal_id])].add(goal_id)
    below, content, closed, ordered = {}, {}, {}, {}
    for section in reversed(sections):  # children come after their parent
        key = id(section)
        below[key] = section.own.union(*(below[id(c)] for c in section.children))
        content[key] = own[key]["goal"].union(*(content[id(c)] for c in section.children))
        near = own[key]["goal"].union(*(own[id(c)]["goal"] for c in section.children))
        closed[key] = set()
        for task in own[key]["task"]:
            closed[key] |= near & set(task_coverage_ids(goals[task]))
        units = [child for child in section.children if below[id(child)]]
        if len(units) > 1:  # a board: its units need an order that no requirement and no authored step contradicts
            home = {goal_id: child.id for child in units for goal_id in below[id(child)]}
            after = defaultdict(set)
            for goal_id, unit in home.items():
                after[unit] |= {home[r] for r in goals[goal_id].get("requires") or [] if home.get(r, unit) != unit}
            for unit, before in section.after:
                after[unit].add(before)
            ordered[key] = not has_cycle(after)

    def count(chosen):
        inside = [section for top in chosen for section in top.tree()]
        units = [s for s in inside if below[id(s)]]
        leaves = [s for s in units if own[id(s)]["goal"]]
        tasks = [(s, task) for s in inside for task in own[id(s)]["task"]]  # every task with its section
        opened = [s for s in units if own[id(s)]["opening"]]
        boards = [ordered[id(s)] for s in inside if id(s) in ordered]
        return {"sections": [sum(live or s.declared for s in units), len(units)],
                "tasked": [sum(bool(own[id(s)]["task"]) for s in leaves), len(leaves)],
                "sized": [sum(len(own[id(s)]["goal"]) <= UNIT_SIZE for s in leaves), len(leaves)],
                "placed": [sum(bool(content[id(s)]) or task in s.closes for s, task in tasks), len(tasks)],
                "ordered": [sum(boards), len(boards)],
                "openings": [len(opened), len({id(s) for s in [*leaves, *opened]})],
                "closing": [len(set().union(*(closed[id(s)] for s in inside))),
                            len(set().union(*(own[id(s)]["goal"] for s in inside)))],
                "labels": [sum(s.english for s in units), len(units)],
                "promises": [sum(s.promise for s in units), len(units)]}

    return count


def parts_of(sections, goals):
    """Return the half-years or school years: the sections below the last one that still holds nearly everything."""
    sizes = {id(s): sum(kind_of(goals[g]) == "goal" for g in s.below()) for s in sections}
    level = [section for section in sections if section.parent is None and sizes[id(section)]]
    while level:
        largest = max(level, key=lambda section: sizes[id(section)])
        children = [child for child in largest.children if sizes[id(child)]]
        if not children or sizes[id(largest)] < 0.8 * sum(sizes[id(section)] for section in level):
            break
        level = children
    return level


def approved_images(files, objects, path):
    """Return goal -> whether its image has the second review and, in Physics, a decided arrow review."""
    images = {}
    for record in objects.json(files[path])["records"] if path in files else []:
        if not record.get("language") and record.get("visualizationState") == "available":
            arrows = (record.get("directedQuantityArrowReview") or {}).get("status")
            images[record["goalId"]] = record.get("contentApprovedChatGpt") == "yes" and arrows != "undecided"
    return images


def measure_subject(config, files, objects, marker=None, task_marker=None, catalog_marker=None, foreign=None,
                    covered=None, course_marker=None):
    """Count one Gymnasium subject in all its Länder.

    The result depends only on the files it is given, on `foreign`, the goals of other catalogs that the subject's
    goals require (`required_elsewhere`), and on `covered`, the Länder whose sources name a goal of the subject
    (`covered_lands`).
    """
    live = marker in files  # the commit carries the rule that every section with a target is a unit
    tasks_follow = task_marker in files  # ... and the rule that a task belongs to the unit of what it examines
    tasks_in_course = course_marker in files  # ... and the rule that a course offers a task only within the course
    # ... and the rule for a subject a learner gets without a view, in the Cockpit and in the backend
    clusters_are_units = catalog_marker in files and CATALOG_RULE_BACKEND in files
    catalog = GYMNASIUM + f"canonical/DE_DEU_S_GYM_CANONICAL_{config['catalog']}.de.json"
    if catalog not in files:
        return {}
    document = objects.json(files[catalog])
    goals = {goal["id"]: goal for goal in document["goals"]}
    lookup = {**(foreign or {}), **goals}  # what a goal of the subject may require, for `beyond_course`
    atoms = {goal_id for goal_id, goal in goals.items() if not goal.get("contains")}
    images = approved_images(files, objects, GYMNASIUM + f"quality/goal-visualization-qa/{config.get('ledger')}.qa.json")
    carded = set()
    for goal in goals.values():
        source = (goal.get("extendedData") or {}).get("vocabularySource")
        deck = GYMNASIUM + "memory-decks/" + source.rsplit("/", 1)[-1] if isinstance(source, str) else None
        for card in objects.json(files[deck]).get("cards", []) if deck in files else []:
            carded.update(card.get("originGoalIds") or [])
    plain = {g: sum(1 for _, text in texts(goals[g]) if formula_findings(text)) for g in atoms}
    strict = {g for g in atoms if (goals[g].get("examData") or {}).get("scoring")
              and above_achievable_pass_mark(goals[g]["examData"])}
    sourced = defaultdict(set)
    for path, blob in files.items():
        if path.startswith(GYMNASIUM + "mapping/") and path.endswith(".review.json"):
            review = objects.json(blob)
            if isinstance(review, dict) and review.get("targetLandscapeId") == document.get("landscapeId"):
                for decision in review.get("decisions") or []:
                    for goal_id in decision.get("canonicalGoalIds") or []:
                        sourced[path.split("/")[4]].update({goal_id} & atoms)

    views = defaultdict(lambda: defaultdict(list))
    bound = bound_units(files, objects) if tasks_follow else {}
    national_targets = [row for row in national_course_targets(files, objects)
                        if row["landscapeId"] == document.get("landscapeId")]
    hessian, converted, as_units = set(), [0, 0], [0, 0]
    offered = defaultdict(list)  # (stage, Land or None for all Länder) -> whether each view offered there is converted
    for path, blob in sorted(files.items()):
        if path.startswith(GYMNASIUM + f"composition-views/{config.get('views')}/") and path.endswith(".view.json"):
            view = objects.json(blob)
            scope, sections = view.get("scope") or {}, sections_of(view, goals, covered, national_targets)
            if tasks_follow:
                place_tasks(sections, goals, bound.get(view.get("viewId"), frozenset()))
            land = scope.get("jurisdiction") or "DE"
            # Phase 1 counts every view: a view is converted when its sections are units and no target has two places.
            units = unit_counter(sections, goals, live)([s for s in sections if s.parent is None])["sections"]
            one_place = sum(len(s.own) for s in sections) == len(set().union(*(s.own for s in sections)))
            done = units[0] if one_place else 0
            converted = [converted[0] + (0 < units[1] == done), converted[1] + (units[1] > 0)]
            offered[scope.get("stage"), scope.get("jurisdiction")].append(0 < units[1] == done)
            as_units = [as_units[0] + done, as_units[1] + units[1]]
            if land == "DE-HE":
                hessian |= set().union(*(section.own for section in sections))
            if scope.get("durationModel") != "G8":  # G8 gets no unit work of its own (30 November 2026)
                views[land][scope.get("stage") or "CrossStage"].append(sections)

    def goal_counts(chosen, land=None, together=None, loose=frozenset()):
        content = {g for g in chosen if kind_of(goals[g]) == "goal"}
        shown = {g for g in chosen if g in images and kind_of(goals[g]) in ("goal", "opening")}
        counts = {"cards": [len(content & carded), len(content)], "images": [sum(images[g] for g in shown), len(shown)],
                  "formulas": [-sum(plain[g] for g in chosen), 0], "passmarks": [-len(strict & set(chosen)), 0]}
        if land in sourced:
            counts["sources"] = [len(content & sourced[land]), len(content)]
        if together:  # what the views of one Land and stage say together
            places, beyond = together
            placed = [g for g in chosen if kind_of(goals[g]) != "deck"]  # one place for everything a learner works on
            counts["family"] = [sum(len(places[g]) == 1 for g in placed), len(placed)]
            # The course scope also counts the targets at the root of a view, which lie in no section (`loose`).
            targets = set(placed) | {g for g in loose if kind_of(goals[g]) != "deck"}
            counts["incourse"] = [len(targets - beyond), len(targets)]
        return counts

    result = {}
    for land, stages in views.items():
        chosen_stages = {"all": stages["CrossStage"] or stages["SekII"] or stages["SekI"]}
        if land in config.get("partsOf", []) and stages["SekII"] and stages["SekI"]:
            chosen_stages = {"SekII": stages["SekII"], "SekI": stages["SekI"], **chosen_stages}
        upper = set()
        for stage, entries in chosen_stages.items():
            own = [set().union(*(section.own for section in sections)) for sections in entries]
            mine = set().union(*own) - (upper if stage == "SekI" else set())
            upper = mine if stage == "SekII" else upper
            sections = entries[max(range(len(entries)), key=lambda index: len(own[index]))]
            # The views of one Land and stage differ by course and by G9 against no stated duration; G8 is left out
            # above, because it places the same goals in other school years by design. Such views are merged for a
            # learner of both courses, and a section ID that a plan stores must mean the same in each of them. Views
            # of different stages are compared no longer: the upper-stage view has no lower-stage sections and gives
            # the lower-stage content it needs places of its own, by design. The place is the authored one: where
            # the task rule puts a task depends on the course and is no difference between the views.
            places = defaultdict(set)  # target -> the sections that own it in these views
            for section in (section for entry in entries for section in entry):
                for goal_id in section.authored:
                    places[goal_id].add(section.id)
            # The units are counted in the largest view, the Leistungskurs. A target beyond its course shows in the
            # view of the other course, so it is looked for in all of them.
            # The course rule for tasks is switched off where the backend's course filter is: the Bavarian
            # Mathematics view (there `sections_of` lifts the course of every Mathematics goal anyway).
            course_rule = tasks_in_course and not (land == "DE-BY" and document.get("landscapeId") == MATHEMATICS)
            together = places, set().union(*(beyond_course(entry, goals, lookup, course_rule) for entry in entries))
            loose = set().union(*(entry.root.own for entry in entries)) - (upper if stage == "SekI" else set())
            units = unit_counter(sections, goals, live)
            whole = {**units([s for s in sections if s.parent is None]), **goal_counts(mine, land, together, loose)}
            result[f"{land}/{stage}"] = whole
            if stage == "all" or len(chosen_stages) == 1:
                continue
            rest = {kind: list(pair) for kind, pair in whole.items()}
            for part in parts_of(sections, goals):
                inside = mine & set().union(*(s.below() for entry in entries for s in entry if s.id == part.id))
                mine = mine - inside
                counts = {**units([part]), **goal_counts(inside, land, together)}
                result[f"{land}/{stage}/{part.id}"] = {**counts, "label": part.label}
                for kind, pair in counts.items():
                    rest[kind] = [rest[kind][0] - pair[0], rest[kind][1] - pair[1]]
            result[f"{land}/{stage}/rest"] = {**rest, "label": "Kurs als Ganzes"}
    result["catalog/all"] = goal_counts(atoms)
    result["views/all"] = {"views": converted, "sections": as_units}
    # A learner's scope is a Land and a stage. The backend gives it the view of exactly that stage, of the Land or of
    # all Länder; where there is none, the learner gets the catalog of the subject, whose clusters are units by a rule
    # of its own. Course profile and duration model are left out here, so a scope counts once a view of it exists.
    # Only a scope that holds the subject counts: a view is offered there, or a current atom of the catalog names the
    # Land (the atoms name no stage but 26 of Mathematics, so a named Land holds the subject in all three stages). The
    # others (Chinese in Baden-Württemberg, for example) are not applicable and are counted apart.
    named = set()
    for goal_id in atoms:
        if (goals[goal_id].get("extendedData") or {}).get("applicabilityProjection") == "excluded":
            continue  # a retired goal is offered nowhere
        jurisdiction = (goals[goal_id].get("applicability") or {}).get("jurisdiction")
        named.update([jurisdiction] if isinstance(jurisdiction, str) else jurisdiction or [])
    with_units = applicable = 0
    for land in LANDS:
        for stage in STAGES:
            views_there = offered[stage, land] + offered[stage, None]
            if views_there or land in named:
                applicable += 1
                with_units += all(views_there) if views_there else clusters_are_units
    result["lands/all"] = {"scopes": [with_units, applicable], "notApplicable": len(LANDS) * len(STAGES) - applicable}
    if hessian:
        result["catalog/beyond-hesse"] = goal_counts(atoms - hessian)
    return result


def measure_course(files, objects):
    """Count the linear algebra course: the only finished course in the new form, and so part of the pace."""
    path = next((p for p in files if p.startswith(COURSE + "json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.")), None)
    if path is None:
        return {}
    document = objects.json(files[path])
    goals = {goal["id"]: goal for goal in document["goals"]}
    atoms = {goal_id for goal_id, goal in goals.items() if not goal.get("contains")}
    content = {g for g in atoms if kind_of(goals[g]) == "goal"}
    covered = set().union(*((goals[g].get("examData") or {}).get("coveredGoalIds") or [] for g in atoms))
    carded = {origin for deck, blob in files.items() if deck.startswith(COURSE + "json/") and "deck" in deck
              for card in objects.json(blob).get("cards", []) for origin in card.get("originGoalIds") or []}
    openings = sum(kind_of(goals[g]) == "opening" for g in atoms)
    return {"course/all": {
        "openings": [openings, openings], "closing": [len(content & covered), len(content)],
        "cards": [len(content & carded), len(content)],
        "formulas": [-sum(1 for goal in goals.values() for _, text in texts(goal) if formula_findings(text)), 0]}}


def stable(value):
    """Write a value as `stableGoalEvidenceJson` of app/scripts/goalEvidenceProfileModel.ts does.

    That function sorts keys with JavaScript's `localeCompare`: signs before digits before letters, letters
    without their case, lower case first on a tie. This holds for the plain names in use; the hashes of the
    register on its base commit are the check.
    """
    if isinstance(value, list):
        return "[" + ",".join(stable(item) for item in value) + "]"
    if isinstance(value, dict):
        names = sorted(value, key=lambda name: (
            [(c.isalnum() + c.isalpha(), c.casefold()) for c in name], name.swapcase()))
        return "{" + ",".join(json.dumps(name, ensure_ascii=False) + ":" + stable(value[name]) for name in names) + "}"
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return json.dumps(value, ensure_ascii=False)


def digest(data):
    return "sha256:" + hashlib.sha256(data).hexdigest()


def measure_findings(commit, register, files, objects):
    """Count per subject the goals of the phase 2 register whose rejected contents are no longer active.

    A line of the register names the SHA-256 of an image, a goal text or an application case that a review
    rejected. The finding is open while exactly that content is active in the commit and done as soon as other
    content is; a goal is done when all its findings are (decision of 3 December 2026: the gates of the subject
    secure that the successor is an accepted one). A commit without the register counts nothing. A finding that
    cannot be read stops the run: it must never count as done by accident.
    """
    lines = objects.read(f"{commit}:{register}")
    if lines is None:
        return {}
    documents, goals, owners = {}, {}, {}

    def raw(path):
        data = objects.read(f"{commit}:{path}")
        if data is None:
            raise ValueError(f"{path} is missing")
        return data

    def document(path):
        if path not in documents:
            documents[path] = objects.json(files[path]) if path in files else json.loads(raw(path))
        return documents[path]

    def active(row):
        if row["catalogPath"] not in goals:
            goals[row["catalogPath"]] = {goal["id"]: goal for goal in document(row["catalogPath"])["goals"]}
        goal = goals[row["catalogPath"]][row["goalId"]]
        if row["kind"] == "goalText":
            return digest(stable({name: goal[name] for name in ("description", "descriptionEn")}).encode())
        if row["kind"] == "image":
            link, = (link for link in goal.get("resourceLinks") or [] if link.get("type") == "goal-visualization"
                     and link.get("resourceType") == "image" and link.get("role") == "primary")
            if not link["url"].startswith(ASSETS):
                raise ValueError(f"the image address {link['url']} is no asset of the repository")
            copy, = {digest(raw(path)) for path in (  # the catalog copy and the delivered copy are one file
                "app/public" + link["url"], GYMNASIUM + "visualizations/" + link["url"][len(ASSETS):])}
            return copy
        if row["kind"] != "applicationCase":
            raise ValueError(f"unknown kind {row['kind']}")
        key = row["registryPath"], row["subject"]
        if key not in owners:  # goal -> the review files of the profiles that own it
            subject, = (item for item in document(key[0])["subjects"] if item["subject"] == key[1])
            owners[key] = defaultdict(list)
            for config in map(document, subject["positiveEvidenceConfigPaths"]):
                for goal_id in config["scope"]["goalIds"]:
                    owners[key][goal_id].append(config["reviewPath"])
        review, = owners[key][row["goalId"]]
        record, = (item for item in map(json.loads, filter(None, raw(review).splitlines()))
                   if item["goalId"] == row["goalId"])
        case, = (item for item in record["profile"]["applicationCaseBriefs"] if item["id"] == row["caseId"])
        return digest(stable(case).encode())

    still_open = defaultdict(dict)  # subject -> goal -> whether one of its rejected contents is active
    for row in map(json.loads, filter(None, lines.splitlines())):
        try:
            rejected = active(row) == row["rejectedSha256"]
        except (KeyError, TypeError, ValueError) as error:
            raise SystemExit(f"{commit[:10]}: the finding of goal {row.get('goalId')} ({row.get('kind')}) "
                             f"cannot be read: {error!r}") from error
        still_open[row["subject"]][row["goalId"]] = still_open[row["subject"]].get(row["goalId"], False) or rejected
    return {subject: {"corrected": [sum(not state for state in states.values()), len(states)]}
            for subject, states in still_open.items()}


def inputs(config, files, markers=()):
    """Return the files one subject reads, so that an unchanged subject is never counted twice.

    The applicability of a goal is read from its catalog entry. The override registry is no input: the backend merges
    it into the same field, where the catalog already holds every value it names. The sources of the goals (the
    provenance registries and the goal mappings) are read once per commit for all subjects; what they say about the
    goals of one subject is an input of its own (`covered_lands`).
    """
    if config is None:
        return {path: blob for path, blob in files.items() if path.startswith(COURSE)}
    starts = (GYMNASIUM + f"canonical/DE_DEU_S_GYM_CANONICAL_{config['catalog']}.de.json",
              GYMNASIUM + f"composition-views/{config.get('views')}/", GYMNASIUM + "memory-decks/",
              GYMNASIUM + f"quality/goal-visualization-qa/{config.get('ledger')}.qa.json", GYMNASIUM + "materials/",
              MATERIALS, NATIONAL_TARGETS)
    return {path: blob for path, blob in files.items() if path.startswith(starts) or path in markers
            or path.startswith(GYMNASIUM + "mapping/") and any(word in path for word in config.get("mapping", []))}


def measure(commit, plan, objects, cache, rules):
    marker, task_marker, catalog_marker, course_marker = ((plan.get(rule) or {}).get("marker") for rule in RULES)
    markers = tuple(filter(None, (marker, task_marker, catalog_marker, catalog_marker and CATALOG_RULE_BACKEND,
                                  course_marker)))
    files = tree(commit, markers)
    # A goal may require a goal of another subject's catalog; the catalogs are read once per commit for that.
    catalogs = [blob for path, blob in sorted(files.items())
                if path.startswith(GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_")]
    everything = {goal["id"]: goal for blob in catalogs for goal in objects.json(blob).get("goals") or []}
    catalog_of = {goal["id"]: objects.json(blob).get("landscapeId") for blob in catalogs
                  for goal in objects.json(blob).get("goals") or []}
    sources = sources_of_goals(files, objects)
    counts, live = {}, set()
    for subject, config in [*plan["subjects"].items(), ("course", None)]:
        chosen = inputs(config, files, markers)
        catalog = config and files.get(GYMNASIUM + f"canonical/DE_DEU_S_GYM_CANONICAL_{config['catalog']}.de.json")
        own = {goal["id"]: goal for goal in objects.json(catalog)["goals"]} if catalog else {}
        foreign = required_elsewhere(own, everything, catalog_of) if catalog else {}
        if catalog and catalog not in COVERED:
            COVERED[catalog] = covered_lands(own, sources)
        covered = COVERED.get(catalog) or {}
        key = hashlib.sha256(json.dumps([rules, config, sorted(chosen.items()), sorted(foreign.items()),
                                         sorted(covered.items())]).encode()).hexdigest()
        if key not in cache:
            cache[key] = (measure_subject(config, chosen, objects, marker, task_marker, catalog_marker, foreign, covered,
                                          course_marker) if config else measure_course(chosen, objects))
            live |= set(chosen.values()) - {files.get(name) for name in markers}
        counts[subject] = cache[key]
    register = (plan.get("findings") or {}).get("register")
    for subject, corrected in (measure_findings(commit, register, files, objects) if register else {}).items():
        if subject in counts:
            counts[subject] = {**counts[subject], "findings/all": corrected}
    if live:  # the catalogs and the sources are read in every commit
        objects.keep_only(live | set(catalogs) | {blob for path, blob in files.items() if path in (
            PROVENANCE, SOURCE_LANDSCAPES) or path.startswith(GYMNASIUM + "mapping/") and goal_mapping(path)})
    # The rules whose marker the commit carries: a kind marked `sinceRule` counts its pace from the first of them.
    carried = [rule for rule, name in zip(RULES, (marker, task_marker, catalog_marker, course_marker))
               if name and name in files]
    return {"counts": counts, "rules": carried}


def measurement_key(plan):
    """Only inputs to measure() invalidate historical counts, never layout, ETA or sprints."""
    source = Path(__file__).read_bytes()
    counting = source[source.index(b"\nGYMNASIUM ="):source.index(b"\ndef measurement_key(")]
    helpers = [(ROOT / "scripts" / name).read_bytes() for name in (
        "check_course_formulas.py", "check_exam_pass_marks.py", "curriculum_learning_units.py")]
    counted = [plan["subjects"], *(plan.get(name) for name in (*RULES, "findings"))]
    return hashlib.sha256(counting + b"".join(helpers) + json.dumps(counted, sort_keys=True).encode()).hexdigest()


def main_commits(head, since):
    """Keep merge titles and timestamps separate from counts, even on a cache hit."""
    fields = git("log", "--first-parent", "-z", "--format=%H%x00%ct%x00%P%x00%s%x00%b",
                 f"--since={since}T00:00:00+01:00", head).decode().split("\0")
    result = []
    for i in range(0, len(fields) - 1, 5):
        sha, stamp, parents, subject, body = fields[i:i + 5]
        merge = len(parents.split()) > 1
        title = body.strip().splitlines()[0] if merge and body.strip() else subject
        result.append({"sha": sha, "time": int(stamp), "merge": merge, "title": title})
    return result[::-1]


def each_commit(name, rules, commits, read, step, log=print):
    """Read every commit once, because it never changes, and keep the result as long as the rules stay the same.

    A stopped run goes on from the last saved commit, and a page without a first result says how far it is."""
    saved = saved_snapshot(name) or {}
    if saved.get("rules") != rules:
        saved = {"rules": rules, "cache": {}, "commits": {}}
    missing = [sha for sha in commits if sha not in saved["commits"]]
    for index, sha in enumerate(missing):
        if index % 20 == 0:
            save_snapshot(name, saved)
            save_snapshot("measuring", {"step": step, "done": index, "total": len(missing)})
        saved["commits"][sha] = read(sha, saved["cache"])
        if (index + 1) % 20 == 0 or index + 1 == len(missing):
            log(f"{name}: {index + 1} of {len(missing)} commits")
    if missing:
        save_snapshot(name, saved)
    return saved["commits"]


def history(plan, head, log=print):
    """Count first-parent commits, recomputing only changed subjects."""
    rules = measurement_key(plan)
    commits = main_commits(head, plan["historyStart"])
    objects = Objects()
    try:
        counts = each_commit("measurements", rules, [c["sha"] for c in commits],
                             lambda sha, cache: measure(sha, plan, objects, cache, rules), 1, log)
    finally:
        objects.close()
    return [{**c, **counts[c["sha"]]} for c in commits]


def evidence_key():
    """Everything the sprint evidence of a commit depends on besides the commit."""
    return hashlib.sha256(b"".join((ROOT / "scripts" / name).read_bytes() for name in (
        "progress_sprint_evidence.py", "learning_flow_progress.py", "progress_learning_goals.py"))).hexdigest()


# Pace and ETA

def with_baselines(points):
    """Turn "still open" counts into done and total: the total is the largest number that was ever open."""
    most = max((-done for _, done, total in points if total == 0), default=0)
    return [(when, done + most, most) if total == 0 and done <= 0 and most else (when, done, total)
            for when, done, total in points]


def series(log, subject, scope, kind):
    points = []
    for entry in log:
        pair = ((entry["counts"].get(subject) or {}).get(scope) or {}).get(kind)
        if pair:
            points.append((entry["time"], pair[0], pair[1]))
    return with_baselines(points)


def by_open(points):
    """Count a kind marked `byOpen` by what is open: progress is how much less is open, not how much more is done."""
    return [(when, done - total, total) for when, done, total in points]


def done_at(points, when):
    value = points[0][1] if points else 0
    for stamp, done, _ in points:
        if stamp > when:
            break
        value = done
    return value


def pace(columns, now):
    """Return the items per day of one kind of work, on its working days and with its pauses."""
    days = defaultdict(int)
    for points in columns:
        for before, after in zip(points, points[1:]):
            days[datetime.fromtimestamp(after[0], BERLIN).date()] += after[1] - before[1]
    working = {day: items for day, items in days.items() if items > 0}
    items = sum(working.values())
    if items < MINIMUM_ITEMS or len(working) < MINIMUM_DAYS:
        return None
    today = datetime.fromtimestamp(now, BERLIN)
    passed = max((today.hour * 60 + today.minute) / 1440, 0.25)
    worked = sum(passed if day == today.date() else 1 for day in working)
    since = (today.date() - min(working)).days + passed
    return {"early": items / worked, "late": items / max(since, worked), "items": items, "days": round(worked, 1),
            "first": min(working).isoformat(), "last": max(working).isoformat()}


def expand(log, plan):
    """Resolve scope patterns and turn a task marked `split` into one task per half-year or school year."""
    phases = []
    for phase in plan["phases"]:
        tasks = []
        for task in phase["tasks"]:
            known = log[-1]["counts"].get(task["subject"], {})
            scopes = [scope for pattern in task["scopes"] for scope in ([pattern] if "*" not in pattern else sorted(
                name for name in known if fnmatchcase(name, pattern) and name.count("/") == pattern.count("/")))
                if scope not in task.get("except", [])]
            if task.get("byLand") and scopes:
                tasks.extend({**task, "id": f"{task['id']}-{scope.split('/')[0]}", "scopes": [scope]}
                             for scope in scopes)
                continue
            start = (scopes or task["scopes"])[0] + "/"
            parts = {scope: counts["label"] for scope, counts in known.items()
                     if task.get("split") and scope.startswith(start)}
            tasks += [{**task, "id": f"{task['id']}-{scope[len(start):]}", "label": f"{task['label']} · {label}",
                       "scopes": [scope]} for scope, label in parts.items()] or [{**task, "scopes": scopes}]
        phases.append({**phase, "tasks": tasks})
    return phases


def began(log, earlier):
    """Return since when the work of the earlier phases is done; None while some of it is open."""
    rows = [(task["subject"], scope, kind) for phase in earlier for task in phase["tasks"]
            for scope in task["scopes"] for kind in task["kinds"]]

    def done(entry):
        pairs = [((entry["counts"].get(subject) or {}).get(scope) or {}).get(kind) for subject, scope, kind in rows]
        return all(pair[0] >= pair[1] for pair in pairs if pair)

    since = None
    for entry in reversed(log):
        if not done(entry):
            break
        since = entry["time"]
    return since


def carries(log, rule):
    """Return since when the commits carry the marker of a rule; 0 (the whole history) before any does or without one.

    Before the rule is on main it has moved nothing, so everything that moved until then was work.
    """
    return next((entry["time"] for entry in log if rule in entry.get("rules", ())), 0) if rule else 0


def paces(log, plan, phases, now):
    """Measure the pace of every kind of work; a phase with a pace of its own counts only what moved after it began."""
    def placed(chosen, kind):
        return sorted({(task["subject"], scope) for phase in chosen for task in phase["tasks"]
                       for scope in task["scopes"] if kind in task["kinds"]})

    def columns(kind, scopes, since=0):
        # A kind that names a rule in `sinceRule` was moved once by that rule: it counts from the first commit that
        # carries the rule's marker, in every pace it enters.
        since = since if since is None else max(since, carries(log, plan["kinds"][kind].get("sinceRule")))
        found = [[point for point in series(log, *scope, kind) if since is not None and point[0] >= since] for scope in scopes]
        if plan["kinds"][kind].get("byOpen"):  # the work removes a faulty item; the good ones it adds are no progress
            found = [by_open(column) for column in found]
        return found

    common, own = {}, {}
    rules = began(log, [phase for phase in phases if phase.get("atOnce")])  # since when the rules of phase 1 stand
    for kind in plan["kinds"]:
        scopes = ([(subject, "catalog/all") for subject in plan["subjects"]] if kind in plan["goalKinds"]
                  else placed([phase for phase in phases if not phase.get("ownPace")], kind))
        # A kind marked `sinceRules` was moved by a rule before: that says nothing about the work on it.
        since = rules if plan["kinds"][kind].get("sinceRules") else 0
        common[kind] = pace(columns(kind, [*scopes, ("course", "course/all")], since), now)
    for index, phase in enumerate(phases):
        if phase.get("ownPace"):  # what moved before the phase began was a side effect of other work
            since = began(log, phases[:index])
            own[phase["id"]] = {kind: since and pace(columns(kind, placed([phase], kind), since), now)
                                for kind in plan["kinds"]}
    return common, own


def latest(ranges):
    ranges = [item for item in ranges if item]
    return {name: max(item[name] for item in ranges) for name in ("early", "late")} if ranges else None


def steps(points):
    """Keep only the steps of a curve and its ends."""
    return [p for i, p in enumerate(points) if i in (0, len(points) - 1) or p[1] != points[i - 1][1]]


def counted_row(task, kind, pairs):
    """The same numerator and denominator for a forecast and an earlier sprint cutoff."""
    done = sum(pair[0] for pair in pairs)
    total = sum(pair[1] for pair in pairs)
    if total > 0:
        return {"kind": kind, "done": done, "total": total, "open": total - done,
                "subject": task["subject"], "scopes": task["scopes"], "task": task["id"]}


def prior_counts(log, plan):
    """Replay the input rows without forecasting again or looking past a historical cutoff."""
    peaks = {}
    for entry in log:
        rows = []
        for phase in expand([entry], plan):
            for task in phase["tasks"]:
                subject = task["subject"]
                counts = entry["counts"].get(subject, {})
                for kind in task["kinds"]:
                    pairs = []
                    for scope in task["scopes"]:
                        pair = counts.get(scope, {}).get(kind)
                        if not pair:
                            continue
                        done, total = pair
                        if total == 0:
                            key = (subject, scope, kind)
                            peaks[key] = max(peaks.get(key, 0), -done)
                            pair = with_baselines([(0, -peaks[key], 0), (entry["time"], done, total)])[-1][1:]
                        pairs.append(pair)
                    row = counted_row(task, kind, pairs)
                    if row:
                        rows.append(row)
        yield rows


def forecast(log, plan, now, *, include_points=True):
    """Put the open work of every kind in the order of the plan and let each kind run at its own pace."""
    phases = expand(log, plan)
    common, own = paces(log, plan, phases, now)
    # `start` is when a wave of overlapping phases begins, in days from now; None when nobody can know it yet.
    start = wave_end = {"early": 0.0, "late": 0.0}
    queue, result = None, []
    for phase in phases:
        if queue is None or not phase.get("overlaps"):
            start = wave_end
            queue = defaultdict(lambda: {"early": 0.0, "late": 0.0})
            ahead = defaultdict(int)  # the open work of each kind in this wave, in the order of the plan
        rates = own.get(phase["id"], common)
        tasks = []
        for task in phase["tasks"]:
            rows = []
            for kind in task["kinds"]:
                columns = [c for c in (series(log, task["subject"], scope, kind) for scope in task["scopes"]) if c]
                row = counted_row(task, kind, [c[-1][1:] for c in columns])
                if not row:
                    continue
                # The last seven days count as the pace does: for a kind marked `byOpen`, 9 of 10 and then 10 of 11
                # is no step, because one is still open.
                moved = [by_open(c) for c in columns] if plan["kinds"][kind].get("byOpen") else columns
                row["week"] = sum(c[-1][1] - done_at(c, now - 7 * DAY) for c in moved)
                row["pace"] = rates[kind]
                if include_points:
                    row["points"] = steps([[e["time"], sum(done_at(c, e["time"]) for c in columns)] for e in log])
                # What a scope leaves out of its total because it does not apply there (`lands/all`: the combinations
                # of Land and stage that do not hold the subject), as of the latest commit.
                latest_counts = log[-1]["counts"].get(task["subject"]) or {}
                apart = sum((latest_counts.get(scope) or {}).get("notApplicable", 0) for scope in task["scopes"]
                            if kind in (latest_counts.get(scope) or {}))
                if apart:
                    row["notApplicable"] = apart
                if row["open"] > 0 and rates[kind]:
                    ahead[kind] += row["open"]
                    if ahead[kind] > REACH * rates[kind]["items"]:  # the measurement does not carry that far
                        row["beyond"] = {"measured": rates[kind]["items"], "ahead": ahead[kind]}
                    else:
                        for name in queue[kind]:
                            queue[kind][name] += row["open"] / rates[kind][name]
                        row["days"] = dict(queue[kind])
                rows.append(row)
            waiting = [row for row in rows if row["open"] > 0]
            # A task that has nothing to count yet (its list is not on main) is open work, never a ticked one.
            tasks.append({"id": task["id"], "label": task["label"], "rows": rows, "finished": bool(rows) and not waiting,
                          "share": sum(r["done"] / r["total"] for r in rows) / len(rows) if rows else 0,
                          "unknown": [row["kind"] for row in waiting if "days" not in row],
                          "days": latest(row.get("days") for row in waiting)})
        for item in [*tasks, *(row for task in tasks for row in task["rows"])]:
            item["atOnce"] = bool(phase.get("atOnce"))
            if item.get("days") and start:
                item["eta"] = {name: now + (start[name] + item["days"][name]) * DAY for name in start}
        days, finished = latest(task["days"] for task in tasks), all(task["finished"] for task in tasks)
        counted = [task for task in tasks if task["rows"]] or tasks  # nothing to count yet is no share
        result.append({"id": phase["id"], "label": phase["label"], "note": phase.get("note", ""), "tasks": tasks,
                       "finished": finished, "share": sum(task["share"] for task in counted) / len(counted),
                       "days": days, "eta": latest(task.get("eta") for task in tasks), "waits": start is None,
                       "atOnce": bool(phase.get("atOnce")), "ownPace": bool(phase.get("ownPace")),
                       "unknown": sorted({kind for task in tasks for kind in task["unknown"]})})
        if not finished and not phase.get("atOnce"):  # one package ends an `atOnce` phase; nothing queues behind it
            known = days and start and wave_end
            wave_end = {name: max(wave_end[name], start[name] + days[name]) for name in days} if known else None
    return result, common


def report(plan, head, now=None):
    """No working tree or pull request can enter these measurements."""
    from progress_flow_products import flow_products
    from progress_overview import PREVIEW, overview
    from progress_linear_algebra import linear_algebra, work_note
    from progress_learning_goals import learning_goals
    from progress_products import history_trees, walk
    from progress_school import biology, chemistry, school, work_note as school_note
    from progress_sprint_evidence import attach_checks, evidence
    from progress_sprints import sprints, sunday_report
    from progress_unit_forecast import sprint_scenarios

    log = history(plan, head)
    if not log:
        raise ValueError("Keine Messpunkte auf main im gewählten Zeitraum.")
    now = time.time() if now is None else now
    phases, _ = forecast(log, plan, now, include_points=False)
    timeline = history_trees(log, plan, prior_counts(log, plan), phases, flow_products(log, git), now)
    objects = Objects()
    try:
        goals = learning_goals(log, objects.read, git, now, BERLIN)
        overall = overview(head, datetime.fromtimestamp(now, BERLIN).date(), ROOT / PREVIEW, git, tree, objects)
        algebra = linear_algebra(head, datetime.fromtimestamp(now, BERLIN).date(), git, objects)
        measured = datetime.fromtimestamp(now, BERLIN)
        subjects = school(head, measured, objects, school_note(OUTPUT / "school-m9.json", measured))
        chemistry_page = chemistry(head, measured, objects, school_note(OUTPUT / "chemie-m9.json", measured))
        biology_page = biology(head, measured, objects, school_note(OUTPUT / "biologie-m9.json", measured))
        schedule_source = objects.read(f"{head}:{SPRINTS.relative_to(ROOT).as_posix()}")
        config = json.loads(schedule_source) if schedule_source else {"sprints": []}
        goals_by_block = [g for row in config["sprints"] for g in row["goals"] if "blocks" in g]
        extra = {}
        if goals_by_block:
            from progress_overview import sprint_blocks
            for sha, check in sprint_blocks(timeline, goals_by_block, head, overall, tree, objects):
                extra.setdefault(sha, []).append(check)
        checks = each_commit("evidence", evidence_key(), [point["sha"] for point in timeline],
                             lambda sha, _: evidence(lambda path: objects.read(f"{sha}:{path}")), 2)
        attach_checks(timeline, checks, extra)
    finally:
        objects.close()
    schedule = sprints(config, timeline, now)
    goals["planning"] = sprint_scenarios(goals, schedule, now, BERLIN)
    root = timeline[-1]["root"]
    for item in walk(root):
        for key in ("_share", "_changed", "mean", "reasons", "checks"):
            item.pop(key, None)
        item["rows"] = [{k: r[k] for k in ("kind", "label", "group", "done", "total", "open")}
                        for r in item["rows"]]
    if algebra and not algebra["courseM9"]:
        algebra["work"] = work_note(OUTPUT / "lineare-algebra.json", algebra["courseSha256"], measured)
    return {"measuredAt": measured.isoformat(timespec="seconds"),
            "learningGoals": goals, "overview": overall, "school": subjects, "chemistry": chemistry_page, "biology": biology_page,
            "linearAlgebra": algebra,
            "sunday": sunday_report(schedule, goals) if measured.weekday() == 6 else None,
            "root": root, "sprints": schedule, "refreshing": False, "stale": False}


# Delivery

def fetch(remote, extra=()):
    """Fetch into dashboard refs. A missing PR must never prevent an update of main."""
    try:
        subprocess.run(["git", "-C", str(ROOT), "-c", "credential.helper=", "fetch", "--quiet", "--no-tags", remote,
                        f"+refs/heads/main:{REF}", *extra], check=True, capture_output=True, timeout=120,
                       env={**os.environ, "GIT_TERMINAL_PROMPT": "0"})
        return time.time()
    except (subprocess.SubprocessError, OSError) as error:
        if extra:
            return None
        print(f"main could not be fetched, the last known state is shown: {error}", flush=True)
        return None


def measure_current(arguments):
    plan = json.loads(PLAN.read_text(encoding="utf-8"))
    flow = plan["learningFlow"]
    fetched = None
    refreshed = False
    if not arguments.no_fetch:
        ref = f"refs/skillpilot-dashboard/pull/{int(flow['pull'])}"
        extra = [f"+refs/pull/{int(flow['pull'])}/head:{ref}"]
        if subprocess.run(["git", "-C", str(ROOT), "cat-file", "-e", flow["dossierCommit"]],
                          capture_output=True).returncode:
            extra.append("+refs/pull/462/head:refs/skillpilot-dashboard/dossier")
        fetched = fetch(arguments.remote, extra)
        if fetched:
            flow["branch"] = ref
            refreshed = True
        else:
            fetched = fetch(arguments.remote)
    ensure_reference()
    main = git("rev-parse", "--verify", REF + "^{commit}").decode().strip()
    home = report(plan, main)
    home["stale"] = not arguments.no_fetch and not fetched
    if home["stale"]:
        home["error"] = "Die Messung verwendet den letzten lokal verfügbaren Stand."
    save_snapshot("home", home)
    if home.get("sunday"):
        output = OUTPUT / f"wochenbericht-{home['measuredAt'][:10]}.txt"
        output.with_suffix(".part").write_text(home["sunday"] + "\n", encoding="utf-8")
        output.with_suffix(".part").replace(output)
    # A slow or unavailable preview must not hold back the product page.
    data = {"generated": time.time(), "fetched": fetched, "previewFetched": refreshed,
            **learning_flow(flow, main, git, Objects, ROOT if arguments.working_tree else None)}
    if fetched and arguments.remote == REMOTE:
        actions = cli_actions if arguments.github_cli else public_actions
        data["main"]["ci"] = ci_status(data["main"]["sha"], read=actions)
        if refreshed and data["preview"]:
            data["preview"]["ci"] = ci_status(data["preview"]["sha"], flow["pull"], read=actions)
    save_snapshot("flow", {"data": data, "error": None})
    return home, data


def ensure_reference():
    """Start from the checkout's own origin/main when main was never fetched for the dashboard."""
    known = subprocess.run(["git", "-C", str(ROOT), "rev-parse", "--verify", "--quiet", REF], capture_output=True)
    if known.returncode:
        git("update-ref", REF, git("rev-parse", "origin/main").decode().strip())


def page(data, source=HOME_PAGE):
    return source.read_text(encoding="utf-8").replace(
        "/*DATA*/null", json.dumps(data, ensure_ascii=False).replace("<", "\\u003c"))


def save_snapshot(name, data):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    temporary = OUTPUT / f"{name}.part"
    temporary.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    temporary.replace(OUTPUT / f"{name}.json")


def saved_snapshot(name):
    try:
        return json.loads((OUTPUT / f"{name}.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def snapshot(name, refreshing=False, error=None):
    data = saved_snapshot(name) or (
        {"root": None, "measuring": saved_snapshot("measuring")} if name == "home" else {"data": None})
    if name == "home":
        data["refreshing"] = refreshing
        data["stale"] = bool(data.get("stale") or error)
    if error:
        data["error"] = error
    return data


@contextmanager
def measurement_lock():
    """Serialize a Vite refresh, the local server and offline exports across processes."""
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with (OUTPUT / "measure.lock").open("a+b") as lock:
        if os.name == "nt":
            import msvcrt
            lock.seek(0)
            msvcrt.locking(lock.fileno(), msvcrt.LK_LOCK, 1)
        else:
            import fcntl
            fcntl.flock(lock, fcntl.LOCK_EX)
        yield


def refresh(arguments, allow_cached=True):
    started = time.time()
    with measurement_lock():
        # A concurrent worker may just have completed the same measurement.
        if allow_cached and all((OUTPUT / f"{key}.json").exists()
                                and (OUTPUT / f"{key}.json").stat().st_mtime >= started
                                for key in ("home", "flow")):
            return snapshot("home"), snapshot("flow")["data"]
        return measure_current(arguments)


def serve(arguments):
    state = {"running": True, "error": None}

    def update():
        while True:
            state["running"] = True
            try:
                refresh(arguments)
                state["error"] = None
            except (Exception, SystemExit):
                traceback.print_exc()
                state["error"] = "Aktualisierung fehlgeschlagen. Die letzte Messung bleibt verfügbar."
            state["running"] = False
            time.sleep(arguments.minutes * 60)

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            path = urlsplit(self.path).path
            if path == "/lernfluss":
                self.send_response(302)
                self.send_header("Location", "/lernfluss/")
                self.end_headers()
                return
            if path.startswith("/katex/"):
                return self.katex(path.removeprefix("/katex/"))
            if path not in {"/", "/data.json", "/lernfluss/", "/lernfluss/data.json"}:
                return self.send_error(404)
            detail = path.startswith("/lernfluss/")
            data = snapshot("flow" if detail else "home", state["running"], state["error"])
            is_json = path.endswith(".json")
            if is_json:
                body = json.dumps(data, ensure_ascii=False)
            else:
                body = page(data.get("data"), PAGE) if detail else page(data)
            content = body.encode()
            self.send_response(202 if is_json and not detail and not data.get("root") else 200)
            self.send_header("Content-Type", ("application/json" if is_json else "text/html") + "; charset=utf-8")
            self.send_header("Content-Length", str(len(content)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(content)

        def katex(self, name):
            """The app's own KaTeX sets the formulas of the page; nothing outside its dist folder is served."""
            folder = (ROOT / "app/node_modules/katex/dist").resolve()
            file = (folder / name).resolve()
            kind = KATEX_TYPES.get(file.suffix)
            if not kind or not file.is_relative_to(folder) or not file.is_file():
                return self.send_error(404)
            content = file.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(content)))
            self.send_header("Cache-Control", "max-age=3600")
            self.end_headers()
            self.wfile.write(content)

        def log_message(self, *_):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", arguments.port), Handler)
    threading.Thread(target=update, daemon=True).start()
    print(f"Progress dashboard: http://127.0.0.1:{arguments.port} (stop with Ctrl+C)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


KATEX_TYPES = {".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
               ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--once", action="store_true", help="write both pages to tmp/progress-dashboard and stop")
    parser.add_argument("--refresh", action="store_true", help="update the Workbench snapshots in the background")
    parser.add_argument("--json", action="store_true", help="print the measured product page as JSON")
    parser.add_argument("--working-tree", action="store_true", help="include local comparisons in /lernfluss/ only")
    parser.add_argument("--github-cli", action="store_true", help="read CI status with the local gh login")
    parser.add_argument("--no-fetch", action="store_true", help="use the main that is already here")
    parser.add_argument("--port", type=int, default=8770)
    parser.add_argument("--minutes", type=float, default=5, help="time between measurements")
    parser.add_argument("--remote", default=REMOTE, help="where main is fetched from")
    arguments = parser.parse_args()
    if hasattr(os, "nice"):
        os.nice(10)
    if not (arguments.once or arguments.json or arguments.refresh):
        return serve(arguments)
    answer, sys.stdout = sys.stdout, sys.stderr
    home, detail = refresh(arguments, allow_cached=arguments.refresh)
    if arguments.json:
        json.dump(home, answer, ensure_ascii=False)
    if arguments.once:
        (OUTPUT / "lernfluss").mkdir(exist_ok=True)
        (OUTPUT / "lernfluss/index.html").write_text(page(detail, PAGE), encoding="utf-8")
        (OUTPUT / "index.html").write_text(page(home), encoding="utf-8")
        print(f"Written: {OUTPUT / 'index.html'}", file=answer)


if __name__ == "__main__":
    main()
