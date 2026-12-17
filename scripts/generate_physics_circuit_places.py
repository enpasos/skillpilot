#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Project the shared circuit blocks after the established source and duration cuts."""
from contextlib import contextmanager
from copy import deepcopy
from functools import cache
import hashlib
import json
from pathlib import Path
from generate_physics_partial_orders import calendar_barrier, course_seeds, partial_order

BASIS = Path(__file__).with_name("config") / "physics-circuit-predecessor.json"
VOLTAGE = "53196a71-9dbd-4835-b2f9-ff21b8a8962c"
CAPACITOR = "0b4f2020-8486-5372-9cb9-6e59f698ac2d"
EQUATION = "330808f6-789a-583d-86df-e271a7683d8b"
RESISTANCE = "14fc5a25-0c9b-510f-8bdc-b3ec14704d07"
CHARGE = "6d9cfc4f-2464-5ca6-9e50-361fa4cf658e"
# One teaching place per regular performance. A prerequisite never brings its deck or its exam.
AFTER = {
    VOLTAGE: (RESISTANCE, "616e5896-9ad0-53a4-96ca-4c941aebe431", "af4ed192-0202-509a-8e01-8c23844aa54c"),
    CAPACITOR: (CHARGE, "3701f1c3-aa3d-59e9-8cfc-cac6df053f0c", "bba51b09-e00f-5ee2-ad45-64b88327d54e"),
    EQUATION: ("940f7db8-a810-5aca-9a11-a612c8ba00b7",),
}
FLASH = "cf93e0c9-f911-5305-af90-07dbb5c9f6fa"
PREPARATION = "physics-change-and-accumulation-preparation"
FLASH_SECTION = "physics-change-and-accumulation"
NEW_IDS = frozenset(i for ids in AFTER.values() for i in ids) | {FLASH}


def place_transfer(roots, extra):
    """Use the last teaching window of this course. The joint task needs more maths than the RC lab."""
    stages = [row for row in walk(roots) if "children" in row and any(
        item.get("goalId") == CHARGE and item.get("projectionRole") != "prerequisiteOnly"
        for item in walk(row["children"]))]
    paths = [[item for item in by_order(parent["children"], parent.get("childOrder", {}).get("after", ()))
              if item["kind"] == "structure" and calendar_barrier(item["id"]) and not item["id"].endswith("-abitur")]
             for parent in stages]
    windows = [path for path in paths if any(item in stages for item in path)]
    if not windows:
        raise ValueError("Missing teaching window for the transfer problem")
    last = windows[-1][-1]
    section = {"kind": "structure", "id": FLASH_SECTION, "label": "Änderung und Bestand",
               "children": [{"kind": "goalEntry", "goalId": FLASH}]}
    last["children"].append(section)
    extra.add(id(section))


def walk(items):
    for item in items:
        yield item
        yield from walk(item.get("children", ()))


def fingerprint(view):
    payload = (json.dumps(view, ensure_ascii=False, indent=2) + "\n").encode()
    return hashlib.sha256(payload).hexdigest()


def by_order(items, pairs):
    """Use declared precedence first. Independent references keep their presentation order."""
    needs = {}
    for pair in pairs:
        needs.setdefault(pair["unit"], set()).add(pair["after"])
    pending, done = list(items), set()
    while pending:
        for index, item in enumerate(pending):
            if item.get("id") not in needs or needs[item["id"]] <= done:
                done.add(item.get("id"))
                yield pending.pop(index)
                break
        else:
            raise ValueError("Invalid circuit source order")


def closure(goals):
    @cache
    def requires(key):
        return frozenset(i for p in goals[key].get("requires", ()) for i in (p, *requires(p)))
    return requires


class CircuitProjection:
    def __init__(self, goals, role_atoms, basis=None):
        self.basis = basis if basis is not None else json.loads(BASIS.read_text())
        self.goals = goals.copy()
        self.roles = role_atoms
        self.previous = self.goals.copy()
        for key, fields in self.basis["earlierGraph"].items():
            self.previous[key] = dict(self.goals[key], **fields)
        self.requires = closure(self.goals)
        self.old_requires = closure(self.previous)

    @contextmanager
    def source_graph(self, goals, prerequisites):
        """Reproduce the signed source placements before applying the new lesson and first-use delta."""
        prior = {key: goals[key] for key in self.basis["earlierGraph"]}
        try:
            goals.update({key: self.previous[key] for key in prior})
            prerequisites.cache_clear()
            yield
        finally:
            goals.update(prior)
            prerequisites.cache_clear()

    def author(self, previous, trace=None):
        """Add one edition and recompute only the preparation changes needed by this scope."""
        view = deepcopy(previous)
        roots = view["rootNodes"]
        raw = self.roles(view)["target"]
        if raw & NEW_IDS:
            raise ValueError("Expected the preceding course edition for " + view["viewId"])
        old = course_seeds(raw, self.goals, view["scope"])
        admitted = {i for anchor in AFTER if anchor in old for i in AFTER[anchor]}
        if CAPACITOR in old:
            admitted.add(FLASH)
        if course_seeds(admitted, self.goals, view["scope"]) != admitted:
            raise ValueError("Circuit assessment does not belong to this course")
        target = old | admitted
        prior_learning = old | {p for key in old for p in self.old_requires(key)}
        learning = target | {p for key in target for p in self.requires(key)}
        previous_support = prior_learning - raw
        raw |= admitted
        support = learning - raw
        needed = support - previous_support
        retired = previous_support - support
        existing = [i["goalId"] for i in walk(roots) if i.get("acquisitionPlacement")]
        if len(set(existing)) != len(existing) or set(existing) != previous_support:
            raise ValueError("Unverified earlier placement in " + view["viewId"])
        extra, demoted, inserted = set(), set(), set()
        for parent in walk(roots):
            if "children" not in parent:
                continue
            children = parent["children"]
            for row in list(children):
                key = row.get("goalId")
                if key in AFTER and key in old and row.get("projectionRole") != "prerequisiteOnly":
                    if key in inserted:
                        raise ValueError("Duplicate circuit lesson in " + view["viewId"])
                    inserted.add(key)
                    at = children.index(row) + 1
                    items = [{"kind": "goalEntry", "goalId": i} for i in AFTER[key]]
                    extra.update(map(id, items))
                    children[at:at] = items
        if inserted != old & AFTER.keys():
            raise ValueError("No direct circuit anchor in " + view["viewId"])

        if FLASH in admitted:
            place_transfer(roots, extra)
        selected = learning & raw
        def atoms(row):
            if row.get("acquisitionPlacement"):
                return {row["goalId"]}
            if row.get("projectionRole") == "prerequisiteOnly":
                return set()
            if "children" in row:
                return {key for child in row["children"] for key in atoms(child)}
            if row["kind"] == "goalEntry" or not self.goals[row["goalId"]].get("contains"):
                return {row["goalId"]} & selected
            return self.roles({"rootNodes": [row]})["target"] & selected

        placed, promoted = set(), set()

        def prepare(wanted):
            promoted.update(wanted & previous_support)
            placed.update(wanted)
            return [{"kind": "goalEntry", "goalId": i, "projectionRole": "prerequisiteOnly", "acquisitionPlacement": True}
                    for i in sorted(wanted, key=lambda a: (len(self.requires(a)), a))]

        # In a stand-alone national Physics course the mathematical tools must be available by Q3.
        # Only move preparations still absent at the end of Q3. The Land calendars stay independent.
        national_transfer = FLASH in admitted and not view["scope"].get("jurisdiction")

        def visit(items, pairs=()):
            additions = {}
            for row in by_order(items, pairs):
                if "children" in row:
                    visit(row["children"], row.get("childOrder", {}).get("after", ()))
                    if national_transfer and row["id"] == "physics-q3":
                        pending = (self.requires(FLASH) & support) - placed
                        if pending:
                            section = {"kind": "structure", "id": PREPARATION, "label": "Änderungsraten und Bestände",
                                       "children": prepare(pending)}
                            row["children"].append(section)
                            extra.add(id(section))
                    continue
                key = row["goalId"]
                if row.get("acquisitionPlacement") and (key in promoted or key in retired):
                    # Keep the old reference and every section ID. Only the new place teaches the skill.
                    del row["acquisitionPlacement"]
                    demoted.add(id(row))
                    continue
                wanted = set()
                for atom in atoms(row):
                    demand = self.requires(atom)
                    previous_demand = self.old_requires(atom) if atom not in NEW_IDS else set()
                    wanted |= (demand & needed) | ((demand - previous_demand) & support)
                    # A formerly transitive skill can become a direct first use when an intermediate drops out.
                    if atom not in NEW_IDS:
                        wanted |= (set(self.goals[atom]["requires"]) - set(self.previous[atom]["requires"])) & support
                wanted -= placed
                if wanted:
                    # Move only as much as has to precede the newly exposed use, in prerequisite order.
                    wanted |= {p for i in wanted for p in self.requires(i) if p in support and p not in placed}
                    additions[id(row)] = prepare(wanted)
                    extra.update(map(id, additions[id(row)]))
                if row.get("acquisitionPlacement"):
                    placed.add(key)
            items[:] = [child for row in items for child in (*additions.get(id(row), ()), row)]
        visit(roots)
        places = [i["goalId"] for i in walk(roots) if i.get("acquisitionPlacement")]
        if len(set(places)) != len(places) or set(places) != support or self.roles(view)["target"] != raw:
            raise ValueError("Circuit target or single learning place drift in " + view["viewId"])

        orders = {}
        for node in walk(roots):
            if "childOrder" not in node:
                continue
            pairs = node["childOrder"]["after"]
            previous_pairs = [(p["unit"], p["after"]) for p in pairs]
            order, _ = partial_order(node["children"], atoms, lambda a: self.goals[a].get("requires", ()), previous_pairs)
            if set(previous_pairs) != {(p["unit"], p["after"]) for p in order["after"]}:
                orders[node["id"]] = node["childOrder"]
                node["childOrder"] = order
        if trace is not None:
            trace.update({
                "beforeSha256": fingerprint(previous),
                "inserted": [i for i, row in enumerate(walk(roots)) if id(row) in extra],
                "earlierAcquisitions": [i for i, row in enumerate(walk(roots)) if id(row) in demoted],
            })
            if orders:
                trace["earlierOrders"] = orders
        return view

    def source(self, view):
        """Recover the exact previous edition, including the original display order and template flags."""
        receipt = self.basis["views"][view["viewId"]]
        if fingerprint(view) == receipt["beforeSha256"]:
            return view
        result = deepcopy(view)
        rows = list(walk(result["rootNodes"]))
        if any(not (0 <= i < len(rows)) for key in ("inserted", "earlierAcquisitions") for i in receipt[key]):
            raise ValueError("Invalid circuit places in " + view["viewId"])
        extra = {id(rows[i]) for i in receipt["inserted"]}
        for index in receipt["earlierAcquisitions"]:
            rows[index]["acquisitionPlacement"] = True
        orders = receipt.get("earlierOrders", {})
        for row in rows:
            if "children" in row:
                row["children"][:] = [child for child in row["children"] if id(child) not in extra]
            if row.get("id") in orders:
                row["childOrder"] = orders[row["id"]]
        if fingerprint(result) != receipt["beforeSha256"] or self.author(result) != view:
            raise ValueError("Invalid circuit edition in " + view["viewId"])
        return result
