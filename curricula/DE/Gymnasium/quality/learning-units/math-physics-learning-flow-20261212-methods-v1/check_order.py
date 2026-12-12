# SPDX-License-Identifier: Apache-2.0
"""Check the unit proposal and timing of material against dossier 1.6 and both live catalogs."""

import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path("scripts").resolve()))
from learning_flow_progress import later_requirements, order_index

here = Path(__file__).resolve().parent


def load(file):
    return json.loads(file.read_bytes())


proposal = load(here / "plan.json")
source = "docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md"
revision = "ab0440ba2c0263612b077db51e518724b5b82c88"
assert proposal["dossierCommit"] == revision
text = subprocess.check_output(["git", "show", f"{revision}:{source}"]).decode()
placement, units, earlier_units, earlier_modules = order_index(text)
assert (len(placement), len(units), len(earlier_modules)) == (1220, 174, 28)
catalogs = {}
for name in ("MATHEMATIK", "PHYSIK"):
    path = Path(
        f"curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_{name}.de.json"
    )
    catalogs[name] = {goal["id"]: goal for goal in load(path)["goals"]}
by_prefix = {key[:8]: goal for cat in catalogs.values() for key, goal in cat.items()}
assert len(by_prefix) == sum(map(len, catalogs.values()))
assert not set(placement).difference(by_prefix)


def direct(goal):
    return {item.split(":")[-1][:8] for item in by_prefix[goal]["requires"]}


# Order of material preparation. Do not write an extra prerequisite between subjects.
schedule = text.split("**Vorgesehene Lieferfolge.**", 1)[1].split(
    "Der Entwurf braucht", 1
)[0]
original = {}
for group, row in re.findall(r"^(\d)\. ([^\n]+)", schedule, re.M):
    for subject, low, high in re.findall(r"`([PM]M)(\d+)`(?:–`[PM]M(\d+)`)?", row):
        for i in range(int(low), int(high or low) + 1):
            original[subject + f"{i:02}"] = int(group)
assert set(original) == set(earlier_modules)
dependencies = {}
for line in text.splitlines():
    cols = re.split(r"(?<!\\)\|", line)[1:-1]
    if len(cols) == 7 and re.fullmatch(r"[PM]M\d\d", cols[0].strip(" `")):
        dependencies[cols[0].strip(" `")] = set(re.findall(r"[PM]M\d\d", cols[5]))
assert set(dependencies) == set(original)
inversions = sorted(
    [need, module]
    for module, needs in dependencies.items()
    for need in needs
    if original[need] > original[module]
)
assert inversions == [["PM03", "PM07"], ["PM04", "PM09"]]
order = [module for batch in proposal["materialGroups"] for module in batch]
assert len(order) == len(set(order)) == 28 and set(order) == set(original)
groups = {
    module: i
    for i, batch in enumerate(proposal["materialGroups"], 1)
    for module in batch
}
assert groups == {**original, "PM03": 2, "PM04": 3}
for module, needs in earlier_modules.items():
    assert all(order.index(need) < order.index(module) for need in needs)
link = proposal["firstApplication"]
assert order.index(units[link["introduction"]]) < order.index(
    units[link["application"]]
)
assert groups[units[link["application"]]] == 1

# A move in the unit proposal preserves every ID and the order of every unchanged pair.
proposed = dict(placement)
members = {u["id"]: u["goals"] for u in proposal["proposedUnits"]}
assert set(members) == {"M0.04", "S1.12"}
moved = link["method"]
assert (moved, placement[moved], link["application"]) == ("ac25ffe3", "M0.04", "S1.12")
assert direct(link["assessment"]) == {moved}
assert direct(moved) == {"30ddb2d7", "f08d06dc"}
assert direct(link["consumer"]) == {moved, "12260012"}
for unit, goals in members.items():
    assert [g for g in goals if g != moved] == [
        g for g, u in placement.items() if u == unit and g != moved
    ]
    assert len(goals) == len(set(goals))
    for goal in goals:
        assert all(
            goals.index(need) < goals.index(goal)
            for need in direct(goal).intersection(goals)
        )
        proposed[goal] = unit
assert moved not in members["M0.04"] and moved in members["S1.12"]
assert [goal for goal in placement if placement[goal] != proposed[goal]] == [moved]


def later(assignments):
    structure = (assignments, units, earlier_units, earlier_modules)
    return {
        tuple(row)
        for goals in catalogs.values()
        for row in later_requirements(structure, goals)
    }


before, after = later(placement), later(proposed)
assert before - after == {("M0.04", moved, "S1.12", "30ddb2d7")}
assert not after - before
assert (len(before), len(after)) == (70, 69)
selected = by_prefix[link["assessment"]]
review = load(here / "tasks" / "review.actual.json")
digest = hashlib.sha256(
    json.dumps(selected["examData"], ensure_ascii=False, separators=(",", ":")).encode()
).hexdigest()
assert review["currentExamDataSha256"] == digest
print(
    f"{len(order)} modules, {len(units)} units. Later requirements {len(before)} -> {len(after)}. Two production-order conflicts resolved."
)
