# SPDX-License-Identifier: Apache-2.0
"""Evidence for the six phases of the mathematics and physics dossier, from immutable Git objects."""

import hashlib
import json
import re
import subprocess
from collections import Counter

GYM = "curricula/DE/Gymnasium"
CHAT = "com.skillpilot.backend.connectors.claude.v1.mcp.MathPhysicsChatIntegrationTest"
MANIFEST = "backend/backend-assessment-tests.tsv"
W1 = "scripts/config/w1-scored-payload-successors.json"
FROZEN = f"{GYM}/quality/learning-units/w1-goal-scoped-reading-20261130-v1/frozen-goal-index.actual.json"
SHORT_ID = re.compile(r"(?<![a-z0-9])[a-f0-9]{8}(?![a-z0-9])")


def dossier(text):
    """The proposals define the workload. Their presence is never an acceptance."""
    units = {"mathematik": {}, "physik": {}}
    for line in text.splitlines():
        match = re.match(r"^\| `([MS][\w.]+)` \| `([MP]M\d+)`", line)
        if match:
            name, module = match.groups()
            subject = "physik" if module.startswith("P") else "mathematik"
            units[subject][name] = module
    transitions, merges = [], []
    for line in text.splitlines():
        if re.match(r"^\| \d+ \| `", line):
            cells = line.split("|")
            if "→" in cells[2]:
                transitions.append(SHORT_ID.findall(cells[4]))
            elif "`MA" in cells[2]:
                merges.append(SHORT_ID.findall(cells[4]))
    if not all(units.values()) or not transitions or not merges:
        raise ValueError("Das Dossier enthält keine auswertbaren Einheiten oder Übergänge.")
    return {
        "subjects": {key: {"units": len(items), "modules": len(set(items.values()))}
                     for key, items in units.items()},
        "bridges": len(set(re.findall(r"^\| \*\*(B\d+) ·", text, re.M))),
        "process": len({goal for line in text.splitlines() if re.match(r"^- \*\*\d+–\d+\*\*", line)
                        for goal in SHORT_ID.findall(line)}),
        "transitions": len(transitions), "pairs": [ids for ids in transitions if len(ids) == 2],
        "merges": len(merges), "candidates": sorted({goal for row in merges for goal in row}),
    }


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
        encoded = json.dumps(exam, ensure_ascii=False, separators=(",", ":")).encode()
        digest = hashlib.sha256(encoded).hexdigest()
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


def snapshot(plan, scope, sha, read, git):
    def raw(path):
        return read(f"{sha}:{path}")

    def document(path):
        return json.loads(raw(path) or b"{}")

    def catalog(subject):
        path = f"{GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{subject}.de.json"
        return {goal["id"]: goal for goal in document(path)["goals"]}

    pilot = plan["pilot"]
    cases = {}
    for item in plan["cases"]:
        key = item["id"]
        path = f"{pilot}/fall-{key.lower()}.md"
        cases[key] = exercises((raw(path) or b"").decode(), key)
    manifest = (raw(MANIFEST) or b"").decode()
    count = re.search(rf"^assessment\t(\d+)\t{re.escape(CHAT)}$", manifest, re.M)
    chat = int(count[1]) if count and raw(f"backend/src/test/java/{CHAT.replace('.', '/')}.java") else 0
    physics, math = catalog("PHYSIK"), catalog("MATHEMATIK")
    record = document(f"{pilot}/math/mathematik-katalogaenderung.actual.json")
    successor = f"{pilot}/lc/task-correction.successor.actual.json"
    frozen = dict(document(FROZEN).get("scoredPhysicsPayloads", []))
    revisions = check_physics(raw(successor), successor, document(W1), physics, frozen)
    views = {}
    for subject in scope["subjects"]:
        files = git("ls-tree", "-r", "--name-only", sha, "--", f"{GYM}/composition-views/{subject}/")
        views[subject] = dict(Counter(re.findall(r"/de-([a-z]{2})-[^/]+\.view\.json$", files.decode(), re.M)))
    return {
        "sha": sha, "cases": cases, "chat": chat, "math": check_math(record, math), "physics": revisions,
        "paths": pathways(scope["pairs"], physics),
        "existing": len({key[:8] for key in math} & set(scope["candidates"])), "views": views,
        "hasReport": bool(raw(f"{pilot}/README.md")),
        "hasDelivery": f"pull/{plan['pull']})" in (raw("docs/dev/stage-plan-management-summary.md") or b"").decode(),
    }


def learning_flow(config, main, git, objects):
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
        baseline = snapshot(config, scope, main, reader.read, git)
        result = {"scope": scope, "main": baseline, "preview": None, "plan": config}
        try:
            head = git("rev-parse", "--verify", "--quiet", config["branch"] + "^{commit}").decode().strip()
        except subprocess.CalledProcessError:
            return result
        if head == main:
            return result
        try:
            git("merge-base", "--is-ancestor", head, main)
        except subprocess.CalledProcessError as error:
            if error.returncode != 1:
                raise
            preview = snapshot(config, scope, head, reader.read, git)
            if any(value != baseline[key] for key, value in preview.items() if key != "sha"):
                result["preview"] = preview
        return result
    finally:
        reader.close()
