# SPDX-License-Identifier: Apache-2.0
"""Evidence for the six phases of the mathematics and physics dossier, from immutable Git objects."""

import hashlib
import http.client
import json
import re
import subprocess
import urllib.request
from collections import Counter
from graphlib import TopologicalSorter

GYM = "curricula/DE/Gymnasium"
Q43_OPENING = "d21d3651-bec2-5511-a63b-379438f8d648"
CHAT = "com.skillpilot.backend.connectors.claude.v1.mcp.MathPhysicsChatIntegrationTest"
REVISION_TEST = "com.skillpilot.backend.connectors.claude.v1.mcp.MathPhysicsAssessmentRevisionIntegrationTest"
PLAN_TEST = "com.skillpilot.backend.connectors.claude.v1.mcp.MathPhysicsPlanReplayIntegrationTest"
MANIFEST = "backend/backend-assessment-tests.tsv"
W1 = "scripts/config/w1-scored-payload-successors.json"
FROZEN = f"{GYM}/quality/learning-units/w1-goal-scoped-reading-20261130-v1/frozen-goal-index.actual.json"
SHORT_ID = re.compile(r"(?<![a-z0-9])[a-f0-9]{8}(?![a-z0-9])")


def public_actions(path):
    """Only public workflow metadata. Never send local files, branch names or credentials."""
    url = "https://api.github.com/repos/enpasos/skillpilot/actions/" + path
    with urllib.request.urlopen(url, timeout=5) as response:
        return json.load(response)


def cli_actions(path):
    """Opt in to the local GitHub CLI quota for the same read-only Actions metadata."""
    result = subprocess.run(
        ["gh", "api", "--hostname", "github.com", "--method", "GET",
         "repos/enpasos/skillpilot/actions/" + path],
        stdin=subprocess.DEVNULL, capture_output=True, timeout=10, check=True,
    )
    return json.loads(result.stdout)


def ci_status(sha, pull=None, read=public_actions):
    """Match one CI workflow to its Git revision and event. Check jobs even on a green workflow."""
    event = "push" if pull is None else "pull_request"
    try:
        source = "workflows/ci.yml/runs" if pull is None else "runs"
        listing = read(f"{source}?head_sha={sha}&event={event}&per_page=100")
        runs = [r for r in listing["workflow_runs"] if r["head_sha"] == sha and r["event"] == event and (
            r["head_branch"] == "main" if pull is None else
            any(pr["number"] == pull and pr["base"]["ref"] == "main" for pr in r["pull_requests"])
        )]
        # A PR can have a green CI run and a failed independent connector or documentation workflow.
        # Keep the latest run per workflow. Only CI contributes to the job counts.
        separate = {}
        if pull is not None:
            latest = {}
            for r in sorted(runs, key=lambda row: int(row["id"])):
                latest[r["path"]] = r
            run = latest.pop(".github/workflows/ci.yml", None)
            separate["additional"] = [
                {"run": int(r["id"]), "name": r["name"],
                 "status": "pending" if r["status"] != "completed" else
                 "failure" if r["conclusion"] in ("failure", "timed_out", "action_required", "startup_failure") else
                 "success" if r["conclusion"] == "success" else "incomplete"}
                for r in latest.values()
            ]
            if listing.get("total_count", 0) > len(listing["workflow_runs"]):
                separate["partial"] = True
        else:
            run = next(iter(runs), None)
        if not run:
            return {"status": "missing", **separate}
        number = int(run["id"])
        report = read(f"runs/{number}/jobs?filter=latest&per_page=100")
        jobs = report["jobs"]
        if not jobs and report["total_count"] == 0 and run["status"] in ("queued", "pending", "waiting", "in_progress"):
            return {"status": "queued", "run": number, **separate}
        if (not jobs or len(jobs) != report["total_count"]
                or any(job["run_id"] != number or job["head_sha"] != sha for job in jobs)):
            return {"status": "unavailable", "run": number, **separate}
        counts = Counter(job["conclusion"] if job["status"] == "completed" else "pending" for job in jobs)
        failures = [job for job in jobs if job["status"] == "completed" and
                    job["conclusion"] in ("failure", "timed_out", "action_required", "startup_failure")]
        failed = len(failures)
        if failures:
            separate["failures"] = [
                {"id": job["id"], "name": job["name"]}
                for job in failures if isinstance(job.get("id"), int) and job.get("name")
            ]
        passed, skipped, pending = counts["success"], counts["skipped"], counts["pending"]
        other = len(jobs) - passed - skipped - pending - failed
        if failed or run["conclusion"] == "failure":
            state = "failure"
        elif run["status"] != "completed" or pending:
            state = "pending"
        elif run["conclusion"] == "success" and passed and not other:
            state = "success"
        else:
            state = "incomplete"
        return {"status": state, "run": number, "passed": passed, "skipped": skipped,
                "pending": pending, "failed": failed, "other": other, **separate}
    except (OSError, http.client.HTTPException, subprocess.SubprocessError, ValueError, TypeError, KeyError):
        return {"status": "unavailable"}


def dossier(text):
    """The proposals define the workload. Their presence is never an acceptance."""
    units = {"mathematik": {}, "physik": {}}
    for line in text.splitlines():
        match = re.match(r"^\| `([MS][\w.]+)` \| `([MP]M\d+)`", line)
        if match:
            name, module = match.groups()
            subject = "physik" if module.startswith("P") else "mathematik"
            units[subject][name] = module
    transitions, merges = {}, {}
    for line in text.splitlines():
        if re.match(r"^\| \d+ \| `", line):
            cells = line.split("|")
            if "→" in cells[2]:
                transitions["C" + cells[1].strip()] = SHORT_ID.findall(cells[4])
            elif "`MA" in cells[2]:
                target = SHORT_ID.search(cells[3])
                for key in SHORT_ID.findall(cells[4]):
                    merges[key] = target[0] if target else None
    if not all(units.values()) or not transitions or not merges:
        raise ValueError("Das Dossier enthält keine auswertbaren Einheiten oder Übergänge.")
    return {
        "subjects": {key: {"units": len(items), "modules": len(set(items.values()))}
                     for key, items in units.items()},
        "bridges": len(set(re.findall(r"^\| \*\*(B\d+) ·", text, re.M))),
        "process": len({goal for line in text.splitlines() if re.match(r"^- \*\*\d+–\d+\*\*", line)
                        for goal in SHORT_ID.findall(line)}),
        "transitions": len(transitions), "pairs": [ids for ids in transitions.values() if len(ids) == 2],
        "merges": len(set(merges.values())), "candidates": sorted(merges),
        "mergesById": merges, "transitionsById": transitions,
    }


def order_index(text):
    """Expand only stated precedence. Parallel branches do not acquire an order from table positions."""
    modules, units, before, placements = {}, {}, {}, {}
    for line in text.splitlines():
        # Escaped bars occur inside formulas, e.g. the probability density in MA4.06.
        cells = re.split(r"(?<!\\)\|", line)[1:-1]
        if len(cells) != 7:
            continue
        key = cells[0].strip(" `")
        if re.fullmatch(r"[MP]M\d+", key):
            modules[key] = set(re.findall(r"[MP]M\d+", cells[5]))
        elif re.fullmatch(r"[MS]A?\d+\.\d+[a-z]?", key):
            units[key] = re.search(r"[MP]M\d+", cells[1])[0]
            before[key] = set(re.findall(r"[MS]A?\d+\.\d+[a-z]?", cells[4]))
            for goal in SHORT_ID.findall(cells[6]):
                if placements.setdefault(goal, key) != key:
                    raise ValueError(f"{goal} ist mehreren Einheiten zugewiesen.")

    def ancestors(graph):
        result = {}
        for node in TopologicalSorter(graph).static_order():
            result[node] = set(graph[node])
            for parent in graph[node]:
                result[node].update(result[parent])
        return result

    # Across units in different modules the ordering of their parent modules is decisive.
    for key in before:
        before[key] = {other for other in before[key] if units[other] == units[key]}
    return placements, units, ancestors(before), ancestors(modules)


def later_requirements(order, goals):
    """Look up direct requirements of mapped goals in the same subject. Keep the concrete witnesses."""
    placements, units, earlier_units, earlier_modules = order
    conflicts = []
    for key, goal in goals.items():
        current = placements.get(key[:8])
        if not current:
            continue
        for ref in goal.get("requires", []):
            required = ref.split(":")[-1]
            other = placements.get(required[:8])
            if required not in goals or not other or other == current:
                continue
            if current in earlier_units[other] or units[current] in earlier_modules[units[other]]:
                conflicts.append([current, key[:8], other, required[:8]])
    return sorted(conflicts)


def exercises(text, case):
    tasks, _, rubrics = text.partition("## Nur für die Auswertung")
    prompts = re.findall(rf"^### ({case}\d+) · .+", tasks, re.M)
    scored = set()
    for line in rubrics.splitlines():
        if line.startswith("| ") and line.endswith("|"):
            cells = line[1:-1].split(" | ")
            if len(cells) >= 3 and all(cell.strip() for cell in cells):
                scored.add(cells[0].strip())
    return sorted(set(prompts) & scored)


def check_math(record, goals):
    goal = goals.get(record.get("goalId"))
    return bool(goal and isinstance(record.get("previousRequires"), list)
                and isinstance(record.get("currentRequires"), list)
                and goal.get("requires") == record.get("currentRequires")
                and record.get("previousRequires") != record.get("currentRequires")
                and all(goal.get(key) and goal[key] == record.get("currentText", {}).get(key)
                        for key in ("description", "descriptionEn")))


def exam_digest(exam):
    return hashlib.sha256(json.dumps(exam, ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()


def reviewed_pairs(scope, revision, document, math, physics):
    """Match actual counterprobes to the proposed pairs. A decision creates no credit or prerequisite."""
    choices = document("annex-c/decisions.json")
    results = document("annex-c/transitions.actual.json")
    reviewed = {}
    if choices.get("revision") == results.get("revision") == revision:
        present = {key[:8] for key in physics}
        for row in choices.get("decisions", []):
            name = row["id"]
            trial = results["transitions"].get(name, {})
            pair = scope["transitionsById"].get(name)
            if (pair is None or not row.get("summary", "").strip()
                    or not all(isinstance(trial.get(k), list) for k in ("forward", "reverse"))):
                continue
            if pair and (trial.get("trial", {}).get("edits") != [">".join(pair)] or not present.issuperset(pair)):
                continue
            if row["decision"] in ("order", "candidate", "reverse", "defer", "local"):
                reviewed[name] = row["decision"]
    comparisons = document("annex-d/comparisons.actual.json")
    retained = set()
    if comparisons.get("source") == revision and any(
            row.get("name") == "redirect" and row.get("displaced") for row in comparisons.get("probes", [])):
        present = {key[:8] for key in math}
        for row in comparisons["pairs"]:
            a, b = row["from"], row["to"]
            if (scope["mergesById"].get(a) == b and a in present and b in present
                    and row["decision"] == "retain" and row["differingRoles"] > 0):
                retained.add(a)
    return {"transitions": len(reviewed), "candidates": list(reviewed.values()).count("candidate"),
            "retained": len(retained)}


def mathematics_changes(document, goals):
    """Only count each change while the reviewed values still agree with the catalog."""
    result = set()
    delta = document("math/catalog-delta.actual.json")
    goal = goals.get(delta.get("goalId"))
    if (goal and goal.get("requires") != delta.get("previous", {}).get("requires")
            and all(goal.get(k) and goal[k] == delta.get("current", {}).get(k)
                    for k in ("requires", "description", "descriptionEn", "resourceLinks"))):
        result.add(goal["id"][:8])
    tasks = document("math/tasks/task-correction.successor.actual.json")
    rows = {r["goalId"]: r for r in tasks.get("rows", [])}
    for change in document("math/tasks/catalog-delta.actual.json").get("changes", []):
        key = change["goalId"]
        task = goals.get(key, {}).get("examData")
        row = rows.get(key, {})
        if (task and change.get("previousExamData") and task != change["previousExamData"]
                and exam_digest(task) == change["currentExamDataSha256"] == row.get("currentExamDataSha256")
                and exam_digest(change["previousExamData"]) == row.get("previousExamDataSha256")):
            result.add(key[:8])
    return sorted(result)



def check_physics(raw, path, registry, goals, frozen=None):
    """A changed exam counts only with a matching W1 entry, record and live payload."""
    if not raw:
        return []
    receipt = {"path": path, "sha256": hashlib.sha256(raw).hexdigest()}
    bindings = {(row["goalId"], row["frozenExamDataSha256"], row["currentExamDataSha256"])
                for row in registry.get("successors", []) if row.get("successorRecord") == receipt}
    verified = set()
    for row in json.loads(raw)["rows"]:
        goal = row["goalId"]
        exam = goals.get(goal, {}).get("examData")
        if not exam:
            continue
        digest = exam_digest(exam)
        previous = row["previousExamDataSha256"]
        if not re.fullmatch(r"[a-f0-9]{64}", previous) or frozen is not None and frozen.get(goal) != previous:
            continue
        if (goal, previous, digest) in bindings and previous != digest and row["currentExamDataSha256"] == digest:
            verified.add(goal[:8])
    return sorted(verified)


def pathways(pairs, goals):
    """Count reachability separately. A path is neither a decision nor a reason to add an edge."""
    index = {}
    for key in goals:
        if key[:8] in index:
            raise ValueError(f"Mehrdeutige Ziel-ID {key[:8]}")
        index[key[:8]] = key
    result = Counter()
    for source, target in pairs:
        if source not in index or target not in index:
            result["unknown"] += 1
            continue
        required = index[source]
        stack = list(goals[index[target]].get("requires", []))
        direct = required in stack
        seen = set()
        while stack:
            key = stack.pop()
            if key not in seen:
                seen.add(key)
                stack.extend(goals.get(key, {}).get("requires", []))
        result["direct" if direct else "indirect" if required in seen else "absent"] += 1
    return dict(result)


def arrow_groups(groups, regions, goals):
    """Keep the per-map arrow as the counting unit even when it represents multiple pairs."""
    totals, seen, result = Counter(), set(), []
    for group in groups:
        pairs = tuple(sorted({tuple(pair) for pair in group["pairs"]}))
        if not pairs or pairs in seen:
            return None
        seen.add(pairs)
        examples = []
        for need, goal in pairs:
            if need not in goals or need not in goals.get(goal, {}).get("requires", []):
                return None
            examples.append([goals[goal]["title"], goals[need]["title"], goal[:8], need[:8]])
        counts = {key.lower().split("-")[-1]: n for key, n in group["counts"].items()}
        if not counts or any(k not in regions or type(n) is not int or n <= 0 for k, n in counts.items()):
            return None
        totals.update(counts)
        result.append({"examples": examples, "counts": counts, "total": sum(counts.values())})
    return result if totals == Counter(regions) else None


def board_counts(record, read, views, goals=None):
    """Report the measured learner maps only for the exact catalog and view inputs."""
    if not record.get("inputsSha256"):
        return None
    files = [f"{GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{name}.de.json"
             for name in ("MATHEMATIK", "PHYSIK", "CHEMIE")]
    if record.get("unitMaterials"):
        index = "curricula/unit-learning-materials.json"
        materials = json.loads(read(index) or b"{}").get("materials")
        if not isinstance(materials, list) or not materials or any(
                not isinstance(path, str) or not path.startswith("DE/Gymnasium/materials/") or ".." in path
                or not path.endswith(".json") for path in materials):
            return None
        files.append(index)
        files.extend("curricula/" + path for path in materials)
    digest = hashlib.sha256()
    for path in sorted([*files, *views]):
        source = read(path)
        if not source:
            return None
        digest.update(path.encode() + b"\0")
        digest.update(hashlib.sha256(source).digest())
    if digest.hexdigest() != record["inputsSha256"]:
        return None
    regions = {r["jurisdiction"].lower().split("-")[-1]: r["after"]["backflows"] for r in record["regions"]}
    if sum(regions.values()) != record["after"]["backflows"]:
        return None
    counts = {"byRegion": regions, "prior": record["before"]["backflows"], **record["after"]}
    if "arrowGroups" in record and goals is not None:
        groups = arrow_groups(record["arrowGroups"], regions, goals)
        if groups is not None:
            counts["groups"] = groups
            removed = record.get("removedIn", [])
            if removed and len(set(removed)) == len(removed) == counts["prior"] - counts["backflows"]:
                # One physical placement also affects combinations of its math view with physics.
                known = {json.loads(read(path))["viewId"] for path in views}
                single = {name for name in removed if "|" not in name}
                if (single == {name.split("|")[0] for name in removed}
                        and all(part in known for name in removed for part in name.split("|"))):
                    counts["removed"] = {"single": len(single), "combined": len(removed) - len(single)}
    return counts



def checked_placements(record, read, views):
    """Count reordered views, including neither new requirements nor presumed map fixes."""
    def parents(nodes):
        for node in nodes:
            if node.get("id") == row["parentId"]:
                yield [child.get("goalId") for child in node.get("children", [])]
            yield from parents(node.get("children", []))

    moved = set()
    for row in record.get("views", []):
        path = row["path"]
        if path not in views or row["previousIndex"] <= row["currentIndex"]:
            continue
        data = read(path)
        if not data or hashlib.sha256(data).hexdigest() != row["currentSha256"]:
            continue
        view = json.loads(data)
        groups = list(parents(view["rootNodes"]))
        position = row["currentIndex"]
        if (len(groups) == 1 and view["viewId"] == row["viewId"] and position >= 0
                and groups[0][position:position+2] == [record["unitsGoalId"], record["massGoalId"]]):
            moved.add(view["viewId"])
    return sorted(moved)


def current_before_force(record, read, views):
    """Count a change of order only when the old and new view both match their evidence."""
    current = "bbee4c52-4e95-5529-990f-706aa99316a3"
    force = "c6355a22-24cf-5d8b-88af-ea11711460fb"

    def targets(nodes):
        for node in nodes:
            if node.get("projectionRole", "target") == "target" and node.get("goalId") in (current, force):
                yield node["goalId"]
            yield from targets(node.get("children", []))

    moved = set()
    for row in record.get("views", []):
        path = row["path"]
        data = read(path) if path in views else None
        if not data or hashlib.sha256(data).hexdigest() != row["currentSha256"]:
            continue
        view = json.loads(data)
        if view["viewId"] != row["viewId"] or list(targets(view["rootNodes"])) != [current, force]:
            continue
        lines = data.decode().splitlines(keepends=True)
        for edit in reversed(row["reverseLineHunks"]):
            start = edit["newStart"]
            end = start + len(edit["newLines"])
            if start < 0 or start > len(lines) or lines[start:end] != edit["newLines"]:
                break
            lines[start:end] = edit["oldLines"]
        else:
            previous = "".join(lines).encode()
            if hashlib.sha256(previous).hexdigest() == row["previousSha256"]:
                prior = json.loads(previous)
                if prior["viewId"] == row["viewId"] and list(targets(prior["rootNodes"])) == [force, current]:
                    moved.add(view["viewId"])
    return sorted(moved)


def registered_tests(read, name):
    manifest = (read(MANIFEST) or b"").decode()
    count = re.search(rf"^assessment\t(\d+)\t{re.escape(name)}$", manifest, re.M)
    return int(count[1]) if count and read(f"backend/src/test/java/{name.replace('.', '/')}.java") else 0


def physics_review(plan, read, physics, views):
    directory = plan.get("physicsReview")
    if not directory:
        return {"tasks": [], "placements": [], "tests": 0}
    frozen = dict(json.loads(read(FROZEN) or b"{}").get("scoredPhysicsPayloads", []))
    registry = json.loads(read(W1) or b"{}")
    sources = {}
    for step in ("physicsReview", "methods", "conductor", "pilotExams", "singleSlit"):
        if plan.get(step):
            path = f"{plan[step]}/tasks/task-correction.successor.actual.json"
            ids = check_physics(read(path), path, registry, physics, frozen)
            if ids:
                sources[step] = ids
    tasks = {key for group in sources.values() for key in group}
    placement = json.loads(read(f"{directory}/c2/reference-place-successor.actual.json") or b"{}")
    result = {"tasks": sorted(tasks), "sources": sources, "placements": checked_placements(placement, read, views),
              "tests": registered_tests(read, REVISION_TEST)}
    if plan.get("currentForce"):
        path = plan["currentForce"] + "/c14/reference-place-successor.actual.json"
        result["currentBeforeForce"] = current_before_force(json.loads(read(path) or b"{}"), read, views)
    return result


def representation_changes(record, views, read):
    """Two arrows may disappear in a single view. Count occurrences separately from placements."""
    identifiers = {"f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0", "3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6"}
    known = {json.loads(read(path))["viewId"] for path in views}
    changes = {}
    for row in record.get("removals", []):
        view = row["view"]
        keys = set(row["preparations"])
        if (view in changes or not keys or not keys <= identifiers or len(keys) != len(row["preparations"])
                or len(view.split("|")) > 2 or not set(view.split("|")) <= known):
            return None
        changes[view] = keys
    single = {name: keys for name, keys in changes.items() if "|" not in name}
    if not single or any(keys != single.get(name.split("|")[0]) for name, keys in changes.items()):
        return None
    total = sum(map(len, changes.values()))
    if total != record["before"]["backflows"] - record["after"]["backflows"]:
        return None
    return {"prior": record["before"]["backflows"], "single": len(single), "combined": len(changes) - len(single),
            "placements": sum(map(len, single.values())), "arrows": total}


def complex_changes(plan, read):
    """Reconstruct both measured catalogs. Exclude the parent cluster's list of children."""
    if not plan.get("complex"):
        return []
    from curriculum_learning_units import project_out_learning_units

    catalog = json.loads(read(f"{GYM}/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json") or b"{}")
    current = project_out_learning_units(catalog)
    # Replay the latest catalog change first. The earlier claims still need their exact inputs.
    recorded = set()
    for step in ("complexEntry", "complex"):
        raw = read(f"{plan[step]}/view-catalog-delta.actual.json") if plan.get(step) else None
        if step == "complexEntry" and raw is None:
            continue
        changes = undo_math_delta(current, json.loads(raw or b"{}"))
        if not changes or (step == "complexEntry" and changes != {Q43_OPENING}):
            return []
        recorded.update(changes)
    return sorted(key[:8] for key in recorded)


def undo_math_delta(current, delta):
    """Reconstruct the predecessor in the private projection and return changed goal IDs."""
    if not delta.get("addedGoalIds") or not delta.get("changes"):
        return None

    def digest(doc):
        body = json.dumps(doc, ensure_ascii=False, indent=2) + "\n"
        return hashlib.sha256(body.encode()).hexdigest()

    if digest(current) != delta.get("currentCatalogSha256WithoutLearningUnits"):
        return None
    goals = {g["id"]: g for g in current["goals"]}
    new = set(delta["addedGoalIds"])
    if not new.issubset(goals) or len(new) != len(delta["addedGoalIds"]):
        return None
    recorded = set(new)
    for row in delta["changes"]:
        key = row["goalId"]
        if key not in goals or key in recorded:
            return None
        goal = goals[key]
        previous = row["previous"]
        if any(goal.get(field) == value for field, value in previous.items()):
            return None
        if previous.keys() != {"contains"}:
            recorded.add(key)
        for field in row["addedFields"]:
            if field not in goal:
                return None
            del goal[field]
        goal.update(previous)
    current["goals"] = [g for g in current["goals"] if g["id"] not in new]
    if digest(current) != delta.get("previousCatalogSha256WithoutLearningUnits"):
        return None
    return recorded


def card_observations(record, board_digest, read):
    """Keep the synthetic course scan tied to its views, decks and release rules."""
    if not board_digest or record.get("boardInputsSha256") != board_digest:
        return None
    inputs = record.get("inputs", {})
    if not inputs or not record.get("profiles") or not record.get("cards"):
        return None
    for path, digest in inputs.items():
        if not path.startswith((GYM + "/memory-decks/", "backend/src/main/java/")) or ".." in path:
            return None
        data = read(path)
        if not data or hashlib.sha256(data).hexdigest() != digest:
            return None
    profiles = {(p["subject"], p["course"], p["name"]) for p in record["profiles"]}
    if len(profiles) != len(record["profiles"]):
        return None
    rows = record["cards"]
    if len({(r["subject"], r["course"], r["card"]) for r in rows}) != len(rows):
        return None
    counts = {"profiles": len(profiles)}
    for stage in ("before", "after"):
        by_subject = Counter()
        distinct = set()
        for row in rows:
            names = row[stage]
            subject = row["subject"]
            if names != sorted(set(names)) or any((subject, row["course"], n) not in profiles for n in names):
                return None
            if names:
                distinct.add((subject, row["card"]))
                by_subject[subject] += len(names)
        counts[stage] = {"cards": len(distinct), "total": sum(by_subject.values()), **by_subject}
    return counts


def same_pilot_locations(record, prior):
    """The pilot exercises must preserve every measured location and every regional result."""
    after = prior.get("after", {})
    regions = prior.get("regions")
    return (record.get("unitMaterials") is True and record.get("diff") == []
            and (after.get("combinations") or 0) > 0
            and record.get("checkedLocations") == after["combinations"]
            and record.get("before") == record.get("after") == after
            and record.get("arrowGroups") == prior.get("arrowGroups")
            and bool(regions) and record.get("regions") == [
                {**item, "before": item["after"]} for item in regions])


def single_slit_locations(record, pilot):
    """The vector groups move intact. All displayed sections and arrows remain."""
    if not same_pilot_locations(record, pilot) or record.get("checkedLocations") != 350:
        return False
    # Bind the reviewed child lists as well. A preparation may move without changing any total.
    locations = json.dumps(record.get("locationChanges"), sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(locations.encode()).hexdigest() == "b098cf355c96edd6fdd8c22cfcf7f734688c96a2609b778688ca3c50de4dae4a"


def q43_entry(record, historical, read, goals):
    """Compare only effective maps. The old, unfiltered count documents a change of method."""
    effective = record.get("effective", {})
    old = historical.get("after", {})
    before = effective.get("beforeOrderedSha256", "")
    after = effective.get("afterOrderedSha256", "")
    # Older checks only removed the opening. The successor also restores the
    # former location of the coordinate preparation before comparing the two trees.
    restored = [effective[key] for key in ("withoutOpeningSha256", "restoredBeforeSha256") if key in effective]
    if (record.get("unitMaterials") is not True or record.get("checkedLocations") != 350
            or record.get("diff") != [] or effective.get("historical") != old
            or effective.get("method") != "atomic-learning-basis-with-selected-structure-and-visible-references"
            or old.get("combinations") != 350 or effective.get("changedReadings") != 24
            or not all(re.fullmatch(r"[a-f0-9]{64}", digest) for digest in (before, after))
            or before == after or restored != [before]):
        return None
    # The new entry changes the contents of a board, without moving or removing any arrow.
    regions, counts = record["regions"], record["after"]
    if (record["before"] != counts or counts.get("combinations") != 350 or not counts.get("digest")
            or len(regions) != 17 or any(r["before"] != r["after"] for r in regions)
            or {r["jurisdiction"] for r in regions} != {r["jurisdiction"] for r in historical["regions"]}
            or any(counts[key] != sum(r["after"][key] for r in regions)
                   for key in ("combinations", "boards", "backflows", "diagnostics"))):
        return None
    goal = goals.get(Q43_OPENING, {})
    if goal.get("semanticKind") != "orientation" or goal.get("requires") != []:
        return None
    path = "DE/Gymnasium/materials/mathematik/he-q4-complex-numbers.json"
    if path not in json.loads(read("curricula/unit-learning-materials.json") or b"{}").get("materials", []):
        return None
    material = json.loads(read("curricula/" + path) or b"{}")
    unit = material.get("unit", {})
    if (unit.get("orientationGoalId") != Q43_OPENING
            or unit.get("compositionNodeId") != "he-upper-4-q4-3-forms-arithmetic-equations"
            or any(not material.get("intro", {}).get(lang, {}).get("question") for lang in ("de", "en"))):
        return None
    single = unit.get("viewIds", [])
    pairs = {tuple(pattern.format(course) for course in ("gk", "lk")) for pattern in (
        "de-he-gym-math-{}", "de-he-gym-math-{}-g8", "de-he-gym-math-{}-g9", "de-he-gym-sekii-math-{}")}
    if len(single) != 8 or {v for pair in pairs for v in pair} != set(single):
        return None
    rows = effective.get("hessianUnits", [])
    if len(rows) != 12 or {tuple(sorted(row["views"])) for row in rows} != pairs | {(v,) for v in single}:
        return None
    for row in rows:
        lk = any("-lk" in name for name in row["views"])
        if (row.get("opening") != Q43_OPENING or row.get("translation") is not True
                or row.get("exam") is not lk or row.get("matrix") is not lk
                or row.get("before") != (10 if lk else 8) or row.get("after") != row["before"] + 1):
            return None
    return {"single": len(single), "combined": len(pairs), "historical": old["backflows"]}


def current_boards(plan, read, views, goals):
    for step in ("complexEntry", "singleSlit", "pilotExams", "complex", "currentForce", "representations", "tables", "methods", "physicsReview", "phase1"):
        if plan.get(step):
            raw = read(f"{plan[step]}/boards.actual.json")
            if raw is None:
                continue
            record = json.loads(raw or b"{}")
            valid = board_counts(record, read, views, goals)
            if step == "complexEntry":
                historical = json.loads(read(plan["singleSlit"] + "/boards.actual.json") or b"{}")
                entry = q43_entry(record, historical, read, goals) if valid and valid.get("groups") else None
                if not entry:
                    return None
                valid["entry"] = entry
            if step in ("singleSlit", "pilotExams"):
                # Never replace stale evidence with an older report that omitted the material files.
                prior = json.loads(read(plan["complex"] + "/boards.actual.json") or b"{}")
                pilot = (json.loads(read(plan["pilotExams"] + "/boards.actual.json") or b"{}")
                         if step == "singleSlit" else record)
                if valid is None or not same_pilot_locations(pilot, prior):
                    return None
                if step == "singleSlit":
                    if not single_slit_locations(record, pilot):
                        return None
                    valid["locationChanges"] = len(record["locationChanges"])
            if valid is not None:
                if step in ("complexEntry", "singleSlit", "pilotExams", "complex"):
                    scan = json.loads(read(f"{plan[step]}/course-cards.actual.json") or b"{}")
                    cards = card_observations(scan, record["inputsSha256"], read)
                    if cards:
                        valid["cards"] = cards
                if step in ("singleSlit", "pilotExams", "complex", "currentForce", "representations") and plan.get("representations"):
                    earlier = json.loads(read(plan["representations"] + "/boards.actual.json") or b"{}")
                    reference = record["before"] if step == "complex" else record["after"]
                    if step in ("singleSlit", "pilotExams"):
                        reference = prior["before"]
                    if (earlier.get("after") == reference and earlier.get("arrowGroups") == record.get("arrowGroups")
                            and (step == "representations" or record["before"]["backflows"] == record["after"]["backflows"])):
                        moves = representation_changes(earlier, views, read)
                        if moves:
                            valid["representations"] = moves
                return valid
    return None


def reordered_units(original, catalog, groups, prefix):
    """Keep every goal once and check local order before counting a move within one unit as resolved."""
    goals = {key[:8]: goal for key, goal in catalog.items()}
    placed = {}
    for unit, ids in groups.items():
        if not ids or not unit.startswith(prefix) or unit not in original.values():
            return None
        for i, key in enumerate(ids):
            if key in placed or key not in goals:
                return None
            needs = {ref.split(":")[-1][:8] for ref in goals[key].get("requires", [])}
            if needs.intersection(ids[i:]):
                return None
            placed[key] = unit
    if set(placed) != {key for key, unit in original.items() if unit in groups}:
        return None
    return original | placed


def analysis_placements(original, math, proposal):
    if proposal.get("order") and proposal.get("bridges") == ["B3", "B4"]:
        return reordered_units(original, math, proposal["order"], "MA2.")


def delivery_trial(order, placements, math, physics, proposal):
    """Compare production batches, including direct needs across subjects. Same-batch order is separate."""
    original, units, earlier, modules = order
    batches = proposal.get("original", [])
    entries = [(mod, i) for i, batch in enumerate(batches, 1) for mod in batch]
    schedule = dict(entries)
    if (len(batches) != 5 or any(not batch for batch in batches) or len(entries) != len(schedule)
            or schedule.keys() != modules.keys() or proposal.get("earlier") != {"PM03": 2, "PM04": 3}
            or schedule.get("PM03") != 3 or schedule.get("PM04") != 4):
        return None
    planned = schedule | proposal["earlier"]
    groups = proposal.get("order", {})
    if set(groups) != {"S3.06", "S3.11"} or groups["S3.06"] != ["f778a659", "0f6b798b", "eb30189c"]:
        return None
    final = reordered_units(placements, physics, groups, "S3.")
    if placements.get("0f6b798b") != "S3.11" or final != placements | {"0f6b798b": "S3.06"}:
        return None
    catalog = {**math, **physics}
    ids = {key[:8]: key for key in catalog}
    if len(ids) != len(math) + len(physics) or not original.keys() <= ids.keys():
        return None
    pairs, outside = [], 0
    for key in original:
        for ref in catalog[ids[key]].get("requires", []):
            need = ref.split(":")[-1]
            if need[:8] in original and ids[need[:8]] == need:
                pairs.append((key, need[:8]))
            else:
                outside += 1

    def conflicts(table, mapping):
        slot = {key: table[units[unit]] for key, unit in mapping.items()}
        return sorted([slot[k], mapping[k], k, slot[n], mapping[n], n] for k, n in pairs if slot[k] < slot[n])

    def late_modules(table):
        return sorted([k, p] for k in modules for p in modules[k] if table[k] < table[p])

    before, after = conflicts(schedule, original), conflicts(planned, final)
    cited = {row[i] for row in before + after for i in (2, 5)}
    return {"start": late_modules(schedule), "end": late_modules(planned), "before": before,
            "intermediate": len(conflicts(schedule, placements)), "after": after, "outside": outside,
            "titles": {k: catalog[ids[k]]["title"] for k in sorted(cited)},
            "later": {"mathematik": later_requirements((final, units, earlier, modules), math),
                      "physik": later_requirements((final, units, earlier, modules), physics)}}


def method_trial(plan, read, order, math, physics, revised):
    """Recalculate proposed unit changes independently of the actual course maps."""
    if not order or not plan.get("methods") or "3791c574" not in revised["tasks"]:
        return None
    proposal = json.loads(read(f"{plan['methods']}/plan.json") or b"{}")
    if proposal.get("dossierCommit") != plan["dossierCommit"] or proposal.get("bridge") != "B10":
        return None
    original, *structure = order
    proposed = original.copy()
    move = "ac25ffe3"
    if original.get(move) != "M0.04":
        return None
    proposed[move] = "S1.12"
    units = proposal.get("proposedUnits", [])
    identifiers = {unit["id"] for unit in units}
    pairs = [(key, unit["id"]) for unit in units for key in unit["goals"]]
    if (len(units) != 2 or identifiers != {"M0.04", "S1.12"} or len(dict(pairs)) != len(pairs)
            or dict(pairs) != {key: unit for key, unit in proposed.items() if unit in identifiers}
            or not set(dict(pairs)).issubset({key[:8] for key in physics})):
        return None
    before = later_requirements(order, physics)
    after = later_requirements((proposed, *structure), physics)
    fixed = later_requirements(order, math)
    trial = {"before": len(fixed) + len(before), "after": len(fixed) + len(after)}
    analysis = json.loads(read(f"{plan['methods']}/analysis/plan.json") or b"{}")
    if analysis.get("dossierCommit") == plan["dossierCommit"]:
        placements = analysis_placements(proposed, math, analysis)
        if placements:
            later = later_requirements((placements, *structure), math)
            trial["analysis"] = {
                "moves": sum(placements[key] != proposed[key] for key in proposed),
                "later": {"mathematik": later, "physik": after},
                "original": {"mathematik": fixed, "physik": before},
            }
            if plan.get("currentForce"):
                sequence = json.loads(read(f"{plan['currentForce']}/delivery/plan.json") or b"{}")
                if sequence.get("dossierCommit") == plan["dossierCommit"]:
                    probe = delivery_trial(order, placements, math, physics, sequence)
                    if probe:
                        trial["delivery"] = probe
    return trial


def pilot_metrics(plan, raw, math, physics):
    """Apply the same checks to each source independently, including local drafts."""
    def document(path):
        return json.loads(raw(path) or b"{}")

    pilot = plan["pilot"]
    cases = {}
    for item in plan["cases"]:
        key = item["id"]
        path = f"{pilot}/fall-{key.lower()}.md"
        cases[key] = exercises((raw(path) or b"").decode(), key)
    record = document(f"{pilot}/math/mathematik-katalogaenderung.actual.json")
    successor = f"{pilot}/lc/task-correction.successor.actual.json"
    frozen = dict(document(FROZEN).get("scoredPhysicsPayloads", []))
    revisions = check_physics(raw(successor), successor, document(W1), physics, frozen)
    return {"cases": cases, "chat": registered_tests(raw, CHAT), "complex": complex_changes(plan, raw),
            "planTests": registered_tests(raw, PLAN_TEST),
            "math": check_math(record, math), "physics": revisions}


def working_review(root, report, order=None):
    """Show unpublished comparison evidence separately. Never include it in either Git measurement."""
    plan = report["plan"]
    if not plan.get("phase1"):
        return None
    directory = root / plan["phase1"]
    if not directory.is_dir():
        return None

    def document(path):
        source = directory / path
        return json.loads(source.read_bytes()) if source.exists() else {}

    def catalog(subject):
        path = root / GYM / "canonical" / f"DE_DEU_S_GYM_CANONICAL_{subject}.de.json"
        return {goal["id"]: goal for goal in json.loads(path.read_bytes())["goals"]}

    def raw(path):
        file = root / path
        return file.read_bytes() if file.is_file() else None

    math, physics = catalog("MATHEMATIK"), catalog("PHYSIK")
    review = reviewed_pairs(report["scope"], plan["dossierCommit"], document, math, physics)
    changes = mathematics_changes(document, math)
    latest = report.get("preview") or report["main"]
    views = [path.relative_to(root).as_posix() for subject in ("mathematik", "physik")
             for path in (root / GYM / "composition-views" / subject).glob("de-*.view.json")]
    boards = current_boards(plan, raw, views, {**math, **physics})
    revised = physics_review(plan, raw, physics, views)
    trial = method_trial(plan, raw, order, math, physics, revised)
    pilot = pilot_metrics(plan, raw, math, physics)
    if (review == latest["review"] and changes == latest["mathChanges"] and boards == latest["boards"]
            and revised == latest["physicsReview"] and trial == latest.get("methodTrial")
            and all(value == latest.get(key, []) for key, value in pilot.items())) or not (
            sum(review.values()) or changes or any(revised.values()) or boards or pilot["chat"] or pilot["planTests"]
            or pilot["math"] or pilot["physics"] or pilot["complex"] or any(pilot["cases"].values())):
        return None
    return {**review, **pilot, "mathChanges": changes, "physicsReview": revised, "boards": boards,
            "methodTrial": trial}



def snapshot(plan, scope, order, sha, read, git):
    def raw(path):
        return read(f"{sha}:{path}")

    def document(path):
        return json.loads(raw(path) or b"{}")

    def catalog(subject):
        path = f"{GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{subject}.de.json"
        return {goal["id"]: goal for goal in document(path)["goals"]}

    physics, math = catalog("PHYSIK"), catalog("MATHEMATIK")
    def phase1(path):
        return document(f"{plan['phase1']}/{path}") if plan.get("phase1") else {}

    views, names = {}, []
    for subject in scope["subjects"]:
        files = git("ls-tree", "-r", "--name-only", sha, "--", f"{GYM}/composition-views/{subject}/")
        names.extend(name for name in files.decode().splitlines() if name.endswith(".view.json"))
        views[subject] = dict(Counter(re.findall(r"/de-([a-z]{2})-[^/]+\.view\.json$", files.decode(), re.M)))
    later = {"mathematik": later_requirements(order, math), "physik": later_requirements(order, physics)}
    revised = physics_review(plan, raw, physics, names)
    cited = {row[i] for rows in later.values() for row in rows for i in (1, 3)}
    return {
        "sha": sha, **pilot_metrics(plan, raw, math, physics),
        "review": reviewed_pairs(scope, plan["dossierCommit"], phase1, math, physics),
        "mathChanges": mathematics_changes(phase1, math),
        "physicsReview": revised, "methodTrial": method_trial(plan, raw, order, math, physics, revised),
        "boards": current_boards(plan, raw, names, {**math, **physics}),
        "later": later, "titles": {key[:8]: goal["title"] for subject in (physics, math)
                                   for key, goal in subject.items() if key[:8] in cited},
        "paths": pathways(scope["pairs"], physics),
        "existing": len({key[:8] for key in math} & set(scope["candidates"])), "views": views,
        "hasReport": bool(raw(f"{plan['pilot']}/README.md")),
        "hasDelivery": f"pull/{plan['pull']})" in (raw("docs/dev/stage-plan-management-summary.md") or b"").decode(),
    }


def matching_main_comparison(source, main, git):
    """A later report can measure the main inputs even if main has no report of its own."""
    record = json.loads(source or b"{}")
    base = record.get("base")
    before = record.get("before", {})
    if not base or not re.fullmatch(r"[a-f0-9]{40}", base) or not before.get("digest"):
        return None
    inputs = [f"{GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{name}.de.json"
              for name in ("MATHEMATIK", "PHYSIK", "CHEMIE")]
    inputs.extend(f"{GYM}/composition-views/{subject}" for subject in ("mathematik", "physik"))
    inputs.extend(["curricula/unit-learning-materials.json", f"{GYM}/materials"])
    try:
        git("diff", "--quiet", "--no-ext-diff", base, main, "--", "app/src", *inputs)
    except subprocess.CalledProcessError:
        return None
    regions = {item["jurisdiction"].lower().split("-")[-1]: item["before"]["backflows"]
               for item in record.get("regions", [])}
    if not regions or sum(regions.values()) != before.get("backflows"):
        return None
    return {"byRegion": regions, "backflows": before["backflows"], "measuredBase": base}


def learning_flow(config, main, git, objects, worktree=None):
    """Always measure main first. A local remote-tracking ref can supply a separate preview."""
    reader = objects()
    try:
        for commit in (config["dossierCommit"], main):
            text = reader.read(f"{commit}:{config['dossier']}")
            if text and b"Fassung 1.6" in text:
                break
        else:
            raise ValueError("Fassung 1.6 fehlt im lokalen Git-Verlauf. Bitte PR #462 oder main abrufen.")
        scope = dossier(text.decode())
        order = order_index(text.decode())
        baseline = snapshot(config, scope, order, main, reader.read, git)
        result = {"scope": scope, "main": baseline, "preview": None, "plan": config}
        def finish():
            if worktree is not None:
                try:
                    result["working"] = working_review(worktree, result, order)
                except (OSError, ValueError, KeyError, TypeError):
                    result["workingError"] = True  # Preserve remote evidence during local edits.
            return result

        try:
            head = git("rev-parse", "--verify", "--quiet", config["branch"] + "^{commit}").decode().strip()
        except subprocess.CalledProcessError:
            return finish()
        if head == main:
            return finish()
        try:
            git("merge-base", "--is-ancestor", head, main)
        except subprocess.CalledProcessError as error:
            if error.returncode != 1:
                raise
            preview = snapshot(config, scope, order, head, reader.read, git)
            if any(value != baseline[key] for key, value in preview.items() if key != "sha"):
                result["preview"] = preview
                if not baseline.get("boards") and preview.get("boards") and config.get("phase1"):
                    report = reader.read(f"{head}:{config['phase1']}/boards.actual.json")
                    result["mainComparison"] = matching_main_comparison(report, main, git)
        return finish()
    finally:
        reader.close()
