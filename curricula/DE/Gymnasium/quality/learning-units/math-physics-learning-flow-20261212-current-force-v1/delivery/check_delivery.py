# SPDX-License-Identifier: Apache-2.0
"""Rebuild the five batches from the pinned proposal, then compare the dashboard with a prefix walk."""

import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path("scripts").resolve()))
from learning_flow_progress import method_trial, order_index

gym = Path("curricula/DE/Gymnasium")
config = json.loads(Path("scripts/config/progress-dashboard-plan.json").read_bytes())["learningFlow"]
plan = json.loads(Path(__file__).with_name("plan.json").read_bytes())
revision = "ab0440ba2c0263612b077db51e518724b5b82c88"
assert revision == plan["dossierCommit"] == config["dossierCommit"]
doc = subprocess.check_output(["git", "show", f"{revision}:{config['dossier']}"]).decode()
lines = doc.split("**Vorgesehene Lieferfolge.**")[1].split("Der Entwurf braucht")[0].splitlines()
batches = []
for line in lines:
    if re.match(r"^\d+\. ", line):
        assert int(line.split(".")[0]) == len(batches) + 1
        modules = []
        for prefix, start, end in re.findall(r"`([MP]M)(\d+)`(?:–`\1(\d+)`)?", line):
            modules.extend(f"{prefix}{i:02}" for i in range(int(start), int(end or start) + 1))
        batches.append(modules)
assert batches == plan["original"]
slots = {m: i for i, batch in enumerate(batches, 1) for m in batch}
order = order_index(doc)
original, units, earlier, modules = order
assert len(original) == 1220 and len(units) == 174 and len(slots) == 28 and slots.keys() == modules.keys()
schedule = slots | plan["earlier"]
assert plan["earlier"] == {"PM03": 2, "PM04": 3}
assert all(schedule[m] >= schedule[req] for m in modules for req in modules[m])

# Check every explicit unit predecessor, even those subsumed under parent modules in the dashboard.
cross = set()
for line in doc.splitlines():
    cells = re.split(r"(?<!\\)\|", line)[1:-1]
    if len(cells) == 7 and (unit := cells[0].strip(" `")) in units:
        for req in re.findall(r"[MS]A?\d+\.\d+[a-z]?", cells[4]):
            if units[unit] != units[req]:
                cross.add((unit, req))
                assert units[req] in modules[units[unit]]
                assert schedule[units[req]] <= schedule[units[unit]]
assert len(cross) == 105
assert {(a, b) for a, b in cross if slots[units[a]] < slots[units[b]]} == {
    ("S2.08", "S3.04"), ("S4.05", "S4.04")}

math, physics, chemistry = [
    {g["id"]: g for g in json.loads((gym / f"canonical/DE_DEU_S_GYM_CANONICAL_{name}.de.json").read_bytes())["goals"]}
    for name in ("MATHEMATIK", "PHYSIK", "CHEMIE")]
all_ids = {**math, **physics, **chemistry}
keys = {k[:8]: k for k in all_ids}
assert len(keys) == len(math) + len(physics) + len(chemistry)
needs = {(k, r.split(":")[-1]) for k in original for r in all_ids[keys[k]]["requires"]}
assert all(r in all_ids for _, r in needs)
outside = Counter(r[:8] for _, r in needs if r[:8] not in original)
assert outside == Counter({"5c44b9ba": 30, "71cec9fb": 17, "65365dce": 11,
                           "50b9426f": 1, "04118376": 1, "a41761f2": 1, "dd582580": 1,
                           "8dd9f210": 1, "56f9632d": 1, "14af09c2": 1, "5dd180f1": 1})
assert keys["5dd180f1"] in chemistry
edges = {(k, r[:8]) for k, r in needs if r[:8] in original}


def sweep(groups, places):
    available = set()
    gaps = set()
    for i in range(1, 6):
        group = {k for k in places if groups[units[places[k]]] == i}
        available.update(group)
        gaps.update((k, req) for k, req in edges if k in group and req not in available)
    assert available == original.keys()
    return gaps


methods = Path(config["methods"])
changes = json.loads((methods / "analysis/plan.json").read_bytes())["order"]
analysis = original | {"ac25ffe3": "S1.12"} | {k: unit for unit, ids in changes.items() for k in ids}
final = analysis | {"0f6b798b": "S3.06"}
initial = sweep(slots, original)
middle = sweep(slots, analysis)
early = sweep(schedule, analysis)
last = sweep(schedule, final)
assert [len(x) for x in (initial, middle, early, last)] == [38, 32, 32, 31]
assert middle < initial and {req for _, req in initial - middle} == {"58d2f963"}
assert middle - early == {("aed9161b", "cbb26ed2")}
assert early - middle == {("eb30189c", "0f6b798b")}
assert last == early & middle
assert Counter(schedule[units[final[k]]] for k, _ in last) == {1: 19, 2: 4, 3: 8}
assert Counter((units[final[k]][0], units[final[r]][0]) for k, r in last) == {("M", "M"): 22, ("P", "M"): 9}

# Compare to the live code, including each goal, prerequisite, unit and batch number.
trial = method_trial(config, lambda p: Path(p).read_bytes(), order, math, physics, {"tasks": ["3791c574"]})
probe = trial["delivery"]
assert probe["start"] == [["PM07", "PM03"], ["PM09", "PM04"]] and not probe["end"]
assert probe["outside"] == sum(outside.values()) and probe["intermediate"] == len(middle)
for label, gaps, places, groups in [("before", initial, original, slots), ("after", last, final, schedule)]:
    assert probe[label] == sorted([groups[units[places[k]]], places[k], k, groups[units[places[r]]], places[r], r]
                                  for k, r in gaps)
prior = trial["analysis"]["later"]
assert prior["mathematik"] == probe["later"]["mathematik"]
assert prior["physik"] == sorted(probe["later"]["physik"] + [["S3.06", "eb30189c", "S3.11", "0f6b798b"]])
assert list(map(len, probe["later"].values())) == [56, 6]
print("28 modules, 105 cross-module unit references, 1220 goals. Later batches 38 → 32 → 32 → 31.")
print("Same-subject order 63 → 62. Outside the unit list:", sum(outside.values()))
if "--details" in sys.argv:
    for row in probe["after"]:
        print(*row, probe["titles"][row[2]], "←", probe["titles"][row[5]])
