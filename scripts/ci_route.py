"""Select supplemental pull-request checks from the merge actually being tested."""

import json
import re
import subprocess
import sys
from pathlib import Path, PurePosixPath

UNIT_COURSE_REGISTRY = "scripts/config/unit-courses.json"
UNIT_COURSE_DIRS = tuple(course["directory"] + "/" for course in
                         json.loads((Path(__file__).resolve().parents[1] / UNIT_COURSE_REGISTRY).read_text()))

BOOK = {"goal-book-publication", "goal-book-contracts"}
CURRICULUM = BOOK | {
    "quick-checks", "graph-validation", "curriculum-assessment-proofs",
    "curriculum-integrated-build", "curriculum-package-contracts", "backend-ci",
}
COMPLETION = {"authoring-and-ui", "backend-and-postgres"}
FRONTEND = {"frontend-ci", "goal-book-publication", "quick-checks"}
BACKEND = {"backend-ci", "backend-quick-checks"} | COMPLETION
OPENAI = {"openai-mcp-app-ci", "openai-v1-public-edge-ci", "action-regression-ci"}
OPTIONAL = {"package-ci", "fwu-owl-ci", "subject-export-release-gate"}
ALL = CURRICULUM | FRONTEND | BACKEND | OPENAI | OPTIONAL | {"claude-connector-v1-ci"}
FOCUS_VIEW = re.compile(r"curricula/DE/Gymnasium/composition-views/(mathematik|physik)/de-he-[\w-]+\.view\.json")
FOCUS_CATALOG = re.compile(r"curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_(MATHEMATIK|PHYSIK)\.de\.json")
FOCUS_PLATFORM = {
    "backend/src/main/java/com/skillpilot/backend/service/LearnerService.java",
    "backend/src/main/java/com/skillpilot/backend/service/LearnerLearningPlanService.java",
    "app/src/views/LearnerView.tsx", "app/src/views/LearnerViewPresentation.tsx",
    "app/src/views/GoalBookView.tsx", "app/src/components/LearnerMapBoundary.tsx",
    "app/src/components/PersonalCurriculumEditor.tsx", "app/src/components/PersonalCurriculumSetup.tsx",
}
AWARD_STATUS = "docs/qa-ci/status/learning-unit-quality-status.json"
# M9 of the building blocks: a separate report with its own inputs, checked in the same job.
BLOCK_STATUS = "docs/qa-ci/status/building-block-quality-status.json"
# The Mathematics and Physics report names no inputs. Its evidence needs the report check and, because the learning flow
# of the course without a Land reads the M9 of its blocks, the committed curriculum quality status.
SCHOOL_BLOCK_STATUS = "docs/qa-ci/status/school-building-block-quality-status.json"
SCHOOL_BLOCK_EVIDENCE = "curricula/DE/Gymnasium/quality/building-blocks/"
AWARD_REPORTS = (AWARD_STATUS, BLOCK_STATUS)
# The list of all comic manifests. A course report names only the manifests of its course, so a new entry shows here.
COMIC_SETS = "scripts/config/comic-sets.json"
AWARD_PROOF = "curriculum-assessment-proofs"
AWARD_MARKER = "learning-unit-award-input"
AWARD_CONSUMERS = {
    "backend/src/main/java/com/skillpilot/backend/" + path for path in (
        "api/CourseQualityProfile.java", "controller/CurriculaController.java", "service/CurriculaService.java",
        "service/CourseQualityProfileService.java", "service/LearningUnitQualityAward.java",
        "service/RepositoryCurriculumQualitySnapshotProvider.java", "service/RepositoryLearningUnitQualityAwards.java",
    )
} | {
    "backend/src/test/java/com/skillpilot/backend/service/" + name
    for name in ("CourseQualityProfileServiceTest.java", "RepositoryLearningUnitQualityAwardsTest.java")
}
PROTECTED_DOCS = ("docs/qa-ci/status/", "docs/concept/skill-graph/examples/")


def whitepaper_raster(path):
    file = PurePosixPath(path)
    return file.parent == PurePosixPath("docs/whitepaper") and file.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}


def legacy_ci(path):
    if whitepaper_raster(path):
        return True
    if path.startswith(PROTECTED_DOCS) or path in {"docs/legal/ai-transparency-inventory.json", "docs/dev/assessment-gated-completion-implementation-plan.md"}:
        return True
    return path not in {"README.md", "AGENTS.md"} and not path.startswith(("docs/", "tmp/", "sandbox/"))


def jobs_for(path):
    # The focus runs on every PR, also for the empty set of supplemental jobs.
    if path == SCHOOL_BLOCK_STATUS or path.startswith(SCHOOL_BLOCK_EVIDENCE):
        return {AWARD_PROOF, "graph-validation"}
    if path in AWARD_REPORTS:
        return {AWARD_PROOF}
    if FOCUS_CATALOG.fullmatch(path):
        return {AWARD_PROOF}
    if path in FOCUS_PLATFORM or FOCUS_VIEW.fullmatch(path):
        return set()
    if path.startswith(UNIT_COURSE_DIRS):
        return set()
    lower = path.lower()
    if path.startswith("curricula/"):
        return CURRICULUM
    if path.startswith("app/src/packageConsumer/"):
        return FRONTEND | OPTIONAL | {"curriculum-package-contracts"}
    if path.startswith("contracts/"):
        if path.startswith("contracts/curriculum-package/"):
            return OPTIONAL | {"curriculum-package-contracts", "curriculum-integrated-build", "goal-book-publication"}
        if path.startswith("contracts/goal-book/"):
            return BOOK | FRONTEND
        if path.startswith("contracts/openai/"):
            return OPENAI | BACKEND
        return CURRICULUM | FRONTEND | BACKEND
    if path.startswith("backend/"):
        result = BACKEND.copy()
        if "openai" in lower or "action" in lower:
            result |= OPENAI
        if "gemini" in lower:
            result.add("action-regression-ci")
        return result
    if path.startswith(("ai/openai", "app/public/plugins/openai", "deploy/openai")):
        return OPENAI | FRONTEND
    if path.startswith(("ai/gemini/", "app/public/plugins/gemini", "deploy/gemini")):
        return {"action-regression-ci"} | FRONTEND
    if path.startswith("ai/claude/"):
        return {"claude-connector-v1-ci"}
    if path.startswith(("app/scripts/config/goal-books/", "app/scripts/config/goal-book")):
        return BOOK | FRONTEND
    if path.startswith("docs/") and any(k in lower for k in ("openai", "custom-gpt", "gemini", "claude")):
        return ALL
    if path.startswith(("app/src/", "app/public/")) or whitepaper_raster(path):
        return FRONTEND
    if not legacy_ci(path):
        return set()
    # CI definitions, shared tools, lockfiles and unrecognized inputs can span lanes.
    return ALL


def select(paths, award_inputs=()):
    if not paths:
        return ALL | {"legacy-ci", "*"}
    selected = set()
    for path in paths:
        if not path or path.startswith("/") or ".." in PurePosixPath(path).parts:
            return ALL | {"legacy-ci", "*"}
        selected.update(jobs_for(path))
        if path in AWARD_REPORTS or path == COMIC_SETS or path in award_inputs or path in AWARD_CONSUMERS:
            selected.update((AWARD_PROOF, AWARD_MARKER))
        if legacy_ci(path):
            selected.add("legacy-ci")
    if selected & {"frontend-ci", "goal-book-contracts", "curriculum-integrated-build"}:
        selected.add("goal-book-publication")
    return selected


def git(*args):
    return subprocess.check_output(["git", *args])


def registered_award_inputs(merge):
    # The route checkout is sparse. Read the registers from the actual tested merge.
    # A branch predating a register has no inputs in it; a deletion still changes the report itself.
    paths = set()
    registry = UNIT_COURSE_REGISTRY
    if git("ls-tree", "-z", merge, "--", registry):
        # A first catalog with an authored profile must trigger the report before it appears in its inputs.
        courses = json.loads(git("show", merge + ":" + registry))
        paths.update(f"{course['directory']}/{course['catalog']}" for course in courses)
    for report in AWARD_REPORTS:
        if not git("ls-tree", "-z", merge, "--", report):
            continue
        status = json.loads(git("show", merge + ":" + report))
        if not isinstance(status, dict) or status.get("schemaVersion") != 1 or not isinstance(status.get("courses"), list) or not status["courses"]:
            raise ValueError("unrecognized award register " + report)
        for course in status["courses"]:
            inputs = course.get("inputs") if isinstance(course, dict) else None
            if not isinstance(inputs, dict) or not inputs:
                raise ValueError("missing course award inputs")
            for path, digest in inputs.items():
                if (not path or path.startswith("/") or "\\" in path or path != str(PurePosixPath(path))
                        or ".." in PurePosixPath(path).parts or not isinstance(digest, str)
                        or not re.fullmatch(r"sha256:[0-9a-f]{64}", digest)):
                    raise ValueError("invalid course award input")
            paths.update(inputs)
    return paths


def committed_paths(base, head, merge):
    if not all(re.fullmatch(r"[a-f0-9]{40}", sha) for sha in (base, head, merge)):
        raise ValueError("the event must supply three Git commit IDs")
    if git("rev-parse", "HEAD").decode().strip() != merge:
        raise ValueError("checkout does not match the event")
    if git("show", "-s", "--format=%P", merge).decode().split() != [base, head]:
        raise ValueError("the tested merge does not have the event's parents")
    # Disabling rename detection includes both filenames in moves across scopes.
    diff = git("diff", "--no-ext-diff", "--no-renames", "--name-only", "-z", base, merge, "--")
    return [p.decode("utf-8") for p in diff.split(b"\0") if p]


if __name__ == "__main__":
    try:
        if len(sys.argv) != 4:
            raise ValueError("expected base, head and tested merge")
        changed = committed_paths(*sys.argv[1:])
        jobs = select(changed, registered_award_inputs(sys.argv[3]))
    except (ValueError, subprocess.CalledProcessError) as error:
        print(f"Using full CI because the changed paths could not be verified ({error}).", file=sys.stderr)
        jobs = ALL | {"legacy-ci", "*"}
    print(json.dumps(sorted(jobs), separators=(",", ":")))
