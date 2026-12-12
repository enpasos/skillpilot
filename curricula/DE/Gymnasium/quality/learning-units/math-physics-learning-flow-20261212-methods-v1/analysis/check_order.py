# SPDX-License-Identifier: Apache-2.0
"""Compare the B3/B4 unit proposal with dossier 1.6 and the separate B10 proposal."""

import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path("scripts").resolve()))
from learning_flow_progress import later_requirements, order_index

gym = Path("curricula/DE/Gymnasium")
plan = json.loads(Path(__file__).with_name("plan.json").read_bytes())
b10_file = gym / "quality/learning-units/math-physics-learning-flow-20261212-methods-v1/plan.json"
prior = json.loads(b10_file.read_bytes())
revision = "ab0440ba2c0263612b077db51e518724b5b82c88"
assert plan["dossierCommit"] == prior["dossierCommit"] == revision
source = "docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md"
text = subprocess.check_output(["git", "show", f"{revision}:{source}"]).decode()
if len(sys.argv) > 1:
    assert text == Path(sys.argv[1]).read_text()
original, units, earlier, modules = order_index(text)
assert (len(original), len(units), len(modules)) == (1220, 174, 28)
catalogs = []
for name in ("MATHEMATIK", "PHYSIK"):
    path = gym / f"canonical/DE_DEU_S_GYM_CANONICAL_{name}.de.json"
    catalogs.append({g["id"]: g for g in json.loads(path.read_bytes())["goals"]})
goals = {key[:8]: g for cat in catalogs for key, g in cat.items()}
assert len(goals) == sum(map(len, catalogs)) and original.keys() <= goals.keys()
needs = {k: {r.split(":")[-1][:8] for r in g["requires"]} for k, g in goals.items()}


def later(p):
    return {
        tuple(row) for c in catalogs for row in later_requirements((p, units, earlier, modules), c)
    }


def assign(p, order):
    pairs = [(g, unit) for unit, ids in order.items() for g in ids]
    assert Counter(g for g, _ in pairs) == Counter(g for g in p if p[g] in order)
    for ids in order.values():
        for i, g in enumerate(ids):
            assert needs[g].isdisjoint(ids[i:]), (g, needs[g].intersection(ids[i:]))
    return p | dict(pairs)


b10 = assign(original, {r["id"]: r["goals"] for r in prior["proposedUnits"]})
assert b10 == original | {"ac25ffe3": "S1.12"}
assert later(original) == later(b10) | {("M0.04", "ac25ffe3", "S1.12", "30ddb2d7")}
scope = "MA2.15b MA2.16 MA2.17 MA2.18 MA2.18b MA2.19 MA2.19b MA2.20 MA2.21".split()
assert plan["order"].keys() <= set(scope)
ordered = {u: plan["order"].get(u, [k for k in b10 if b10[k] == u]) for u in scope}
proposal = assign(b10, ordered)
moves = {k: v for k, v in proposal.items() if v != b10[k]}
assert moves == {
    "58d2f963": "MA2.15b",
    "5042fd2b": "MA2.18b",
    "23589682": "MA2.18b",
    "0d21097c": "MA2.18b",
    "649b673c": "MA2.19",
    "23c8b5f9": "MA2.19",
}
before, after = later(b10), later(proposal)
removed = {(req, goal) for _, goal, _, req in before - after}
assert removed == {
    ("58d2f963", "6acd79f5"),
    ("58d2f963", "23589682"),
    ("90662398", "5042fd2b"),
    ("a9ed219d", "23589682"),
    ("b9bbd2a8", "649b673c"),
    ("b9bbd2a8", "23c8b5f9"),
}
assert not after - before and (len(before), len(after)) == (69, 63)
assert len(later_requirements((proposal, units, earlier, modules), catalogs[0])) == 56


# Inspect every direct link touching these nine units, including those now in the same unit.
def status(p, req, goal):
    a, b = p[req], p[goal]
    if a == b:
        return "inside"
    if a in earlier[b] or units[a] in modules[units[b]]:
        return "before"
    if b in earlier[a] or units[b] in modules[units[a]]:
        return "later"
    return "parallel"


links = [(r, g) for g in b10 for r in needs[g] if r in b10 and (b10[g] in scope or b10[r] in scope)]
math = [pair for pair in links if all(b10[k].startswith("MA") for k in pair)]
for p, expected in [(b10, (56, 41, 7)), (proposal, (58, 45, 1))]:
    counts = Counter(status(p, *edge) for edge in math)
    assert counts == Counter(dict(zip(("before", "inside", "later"), expected)))
    assert set(p.values()) == set(units)
for a, b in sorted(math):
    old, new = status(b10, a, b), status(proposal, a, b)
    if old != new:
        print(f"{a} -> {b}: {old} -> {new}")
assert {(a, b) for a, b in math if status(proposal, a, b) == "later"} == {("1511b39a", "46166788")}

# Material groups, never extra learner prerequisites.
group = {m: n for n, row in enumerate(prior["materialGroups"], 1) for m in row}


def when(p, g):
    return group[units[p[g]]]


foreign = set(links) - set(math)
assert len(foreign) == 9
assert all(status(proposal, *pair) == status(b10, *pair) == "parallel" for pair in foreign)
assert {
    (r, g, when(b10, r), when(proposal, r), when(proposal, g))
    for r, g in foreign
    if when(b10, r) != when(proposal, r)
} == {
    ("58d2f963", g, 5, 2, n)
    for g, n in [("d18d4190", 3), ("ef0f2391", 3), ("b2fb9a25", 3), ("215f5558", 4)]
}
# Counterexamples: no follow-on, bringing rules forward, collapsing the two units.
first = b10 | {"58d2f963": "MA2.15b"}
assert len(later(first)) == 67
assert later(proposal | {"0d21097c": "MA2.18"}) == after | {
    ("MA2.18", "0d21097c", "MA2.18b", "23589682")
}
early = first | dict.fromkeys(["90662398", "a9ed219d", "b9bbd2a8"], "MA2.18")
assert later(early) == after | {("MA2.18", "b9bbd2a8", "MA2.18b", "31be24f0")}
merged = {k: "MA2.18" if u == "MA2.18b" else u for k, u in first.items()}
assert later(merged) == after and len(set(merged.values())) == 173
all_early = early | {"31be24f0": "MA2.18"}
assert later(all_early) == after and list(all_early.values()).count("MA2.18") == 16
for k in moves:
    assert later(proposal | {k: b10[k]}) - after, k
print("B10 70 -> 69. B3/B4 69 -> 63 (56 mathematics, 7 physics). No additions.")
