# SPDX-License-Identifier: Apache-2.0
"""The sections of a composition view as a learner gets them: regular targets, course, declared units, place of tasks.

It follows the backend's projection (`LearnerService`, `TaskUnitPlacement`) and reads the files of any commit from the
Git objects. scripts/unit_review_report.py is built on it.
"""
from collections import Counter, defaultdict
import json
from pathlib import Path
import re
import subprocess

from curriculum_learning_units import goal_kinds

ROOT = Path(__file__).resolve().parents[1]
GYMNASIUM = "curricula/DE/Gymnasium/"
MATERIALS = "curricula/unit-learning-materials.json"
NATIONAL_TARGETS = "backend/src/main/resources/curriculum-compatibility/national-course-targets.json"
MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced"  # LearnerService.CANONICAL_GYMNASIUM_MATH_ID
TASK_RULE = "app/src/utils/taskUnitPlacement.ts"  # a commit that holds it places the tasks (see `place_tasks`)
UNIT_SIZE = 8  # understanding goals of one unit, as in the linear algebra course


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

    def close(self):
        self.process.stdin.close()
        self.process.wait()


def tree(commit):
    """Return the files a reader of views needs, as path -> blob ID."""
    listing = git("ls-tree", "-r", "-z", commit, "--", *(GYMNASIUM + name for name in (
        "canonical/", "composition-views/", "mapping/", "materials/")), MATERIALS, NATIONAL_TARGETS, TASK_RULE)
    files = {}
    for entry in filter(None, listing.decode().split("\0")):
        meta, path = entry.split("\t", 1)
        if path == TASK_RULE or path.endswith(".json") and "/history/" not in path:
            files[path] = meta.split()[2]
    return files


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


class Section:
    def __init__(self, node, parent):
        self.id, self.label = node["id"], node.get("label") or node["id"]
        self.declared = bool(node.get("learningUnit"))
        self.parent, self.children, self.own = parent, [], set()

    def tree(self):
        return [self, *(section for child in self.children for section in child.tree())]


class Sections(list):
    """The sections of a view, parents before children.

    `root` holds the regular targets directly at the root of the view. They lie in no section, so they belong to no
    unit.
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
    """Use only the review table shipped in the revision that is read."""
    return objects.json(files[NATIONAL_TARGETS]) if NATIONAL_TARGETS in files else ()


class CourseOffer:
    """Tell whether a goal belongs to the course of a view, and admit the reviewed exceptions of NationalCourseTargets."""

    def __init__(self, view, reviews):
        scope = view.get("scope") or {}
        self.landscape = view.get("landscapeId")
        self.profile = scope.get("courseProfile")
        self.other = {"GK": "LK", "LK": "GK"}.get(self.profile)
        self.bavaria = scope.get("jurisdiction") == "DE-BY"
        self.blocks = {}
        if scope.get("schoolForm") == "Gymnasium" and "jurisdiction" not in scope:
            self.blocks = next((row["blockByGoal"] for row in reviews
                                if row["landscapeId"] == self.landscape and row["courseProfile"] == self.profile
                                and scope.get("stage") in row["views"]
                                and row["views"][scope["stage"]] == view.get("viewId")), {})

    # In Bavaria the view of Mathematics decides the course: for a Bavarian learner whose scope in Mathematics has a
    # view, the backend lifts the course filter for the goals of the Mathematics catalog (LearnerService, "Bavaria uses
    # GK for compulsory Mathematics").
    def __call__(self, goal):
        if self.bavaria and self.landscape == MATHEMATICS:
            return True
        tags = goal.get("tags") or []
        return not (self.other and self.other in tags and self.profile not in tags)

    def admit(self, node, goals, targets, applies):
        """Return the reviewed direct teaching entries of this block."""
        if node["id"] not in self.blocks.values():
            return set()
        entries = [child.get("goalId") for child in node.get("children") or [] if child.get("kind") == "goalEntry"
                   and child.get("projectionRole", "target") == "target"]

        def ordinary(goal):
            return goal.get("type") != "cluster" and not goal.get("contains") and goal_kinds(goal) == ["ordinary"]

        return {g for g in entries if self.blocks.get(g) == node["id"] and g in targets and g in goals
                and ordinary(goals[g]) and not self(goals[g]) and applies(goals[g])
                and (goals[g].get("release") or {}).get("courseLevel") is None}


def sections_of(view, goals, national_targets=()):
    """Place every regular target of a view in its sections, as a learner of its course sees it.

    The regular targets are those of the backend's projection (`regular_targets`). A target counts only where it
    applies in the scope of the view (`applies`) and where its course offers it (`CourseOffer`). A reviewed teaching
    exception applies only to its direct block.
    """
    scope = view.get("scope") or {}
    sections = Sections()
    targets = regular_targets(view.get("rootNodes") or [], goals)
    offered = CourseOffer(view, national_targets)

    # The backend leaves out a goal whose applicability names other values than the learner's Land or duration model
    # (`LearnerService.matchesStateFilter`, `matchesDurationModelFilter`); the course is read from the tags (`offered`).
    # A dimension counts only where the scope of the view names it: a view for all Länder or without a duration model
    # keeps every goal. The sources of a goal can add a Land to its applicability (`hasCanonicalStateCoverage`); they
    # are not read here, so a goal that names no Land is kept.
    land, duration = scope.get("jurisdiction"), scope.get("durationModel")

    def applies(goal):
        applicability = goal.get("applicability") or {}
        return ((not land or "jurisdiction" not in applicability or land in (applicability["jurisdiction"] or ()))
                and (not duration or "durationModel" not in applicability
                     or duration in (applicability["durationModel"] or ())))

    sections.root = Section({"id": view.get("viewId") or ""}, None)

    def visit(nodes, section, role):
        for node in nodes:
            here, mine = section, node.get("projectionRole") or role
            if node.get("kind") == "structure":
                here = Section(node, section)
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
    """Apply the rule of 3 December 2026: a task belongs to the unit of what it examines.

    A task in a section without understanding goals (ordinary goals and openings) examines the ordinary goals it
    requires directly; an opening is confirmed, not examined. It moves to the lowest section that holds all of them and
    that neither a learning material binds (`bound`, the reviewed cuts) nor a `learningUnit` declaration names. Where
    that section lies above its own, it stays: its section is the task group of that unit ("Abiturprüfung"). A task
    that examines no goal of the view stays as well, and so does a task that the view places twice. The application
    has the rule in app/src/utils/taskUnitPlacement.ts and the backend in `TaskUnitPlacement`; both check it against
    contracts/composition-view/v1.4/examples/task-units, and so does the test of this function. A task at the root of
    the view, in no section, is left where it is. The rule reads the regular targets of `sections_of`, the goals the
    backend gives a learner of the view: a task the runtime does not give them, because a preparation entry overrides
    it or because it applies only in another Land, does not occur here.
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
                outcome[task] = ("closesUnitAbove", unit.id)
            elif (subject and section.parent and section.parent.id == subject + "-q4"
                  and (section.id == subject + "-q4-review" or (subject == "math" and section.id == "math-abitur"))):
                outcome[task] = ("stays", section.id)
            else:
                section.own.discard(task)
                unit.own.add(task)
                outcome[task] = ("moves", unit.id)
    return outcome
