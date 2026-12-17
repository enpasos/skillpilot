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
from math_course_predecessor import HARMONIC_ASSESSMENT, catalog_before_math_course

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


def _retired_math_places(view):
    """The first reference was the acquisition. Keep all later references as published."""
    expected = {"26f668a0-6425-5466-9cf7-6295dd189005", "e331a425-e9c6-46eb-89cb-dedf72857974"}
    # Natural exponents still serve the centripetal force derivation. All upper courses
    # include it. In Sek I it occurs only as a direct target or an active preparation.
    if view["scope"]["stage"] == "SekI" and not any(
        row.get("goalId") == "e918b31f-6f39-5dee-ade6-3617080fb24f"
        and (row.get("projectionRole") != "prerequisiteOnly" or row.get("acquisitionPlacement"))
        for row in walk(view["rootNodes"])
    ):
        expected.add("d658e26a-e351-4bca-824e-f346deaa87c5")
    places = {}
    for row in walk(view["rootNodes"]):
        key = row.get("goalId")
        if key in expected:
            if row["kind"] != "goalEntry" or row.get("projectionRole") != "prerequisiteOnly":
                raise ValueError("Unexpected Mathematics reference in " + view["viewId"])
            places.setdefault(key, row)
    if places.keys() != expected:
        raise ValueError("Missing Mathematics reference in " + view["viewId"])
    return places


def _national_math_order(view, restore=False):
    """Place arithmetic before bracketed expressions. The old number edge becomes transitive."""
    if view["scope"].get("jurisdiction"):
        return
    stage = "e-phase" if view["scope"]["stage"] == "SekII" else "seki"
    parent = "physics-required-preparation-physics-" + stage
    section, = (row for row in walk(view["rootNodes"]) if row.get("id") == parent)
    prefix = "physics-canonical-board-topic-" + parent + "-"
    earlier = {"unit": prefix + "de39c9fe-5940-4320-aca8-2be85d6ada8f",
               "after": prefix + "86862fe1-d1cc-40b6-b250-0858df508abc-262ab3b436"}
    current = {"unit": prefix + "8dd5199b-f614-4ebd-8819-b5ff37326524-4bc7e415bf",
               "after": prefix + "8dd5199b-f614-4ebd-8819-b5ff37326524-d014778ab1"}
    old, new = (current, earlier) if restore else (earlier, current)
    pairs = section["childOrder"]["after"]
    if pairs.count(old) != 1 or new in pairs:
        raise ValueError("Unexpected national arithmetic preparation order in " + view["viewId"])
    pairs[pairs.index(old)] = new


def physics_view_before_math_course(view):
    """Invert only the Mathematics prerequisite change, before the circuit replay."""
    previous = deepcopy(view)
    for row in _retired_math_places(previous).values():
        if "acquisitionPlacement" in row:
            raise ValueError("Unexpected Mathematics placement in " + view["viewId"])
        row["acquisitionPlacement"] = True
    _national_math_order(previous, restore=True)
    return previous


class CircuitProjection:
    def __init__(self, goals, role_atoms, basis=None):
        self.basis = basis if basis is not None else json.loads(BASIS.read_text())
        self.goals = goals.copy()
        self.current_requires = closure(goals.copy())
        root = BASIS.parents[2]
        math = json.loads((root / "curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json").read_text())
        prior = catalog_before_math_course(math, root)
        # The replay verified the one appended exam. Compare every earlier row in its original position.
        del self.goals[HARMONIC_ASSESSMENT]
        self.math_changes = {g["id"] for g, current in zip(prior["goals"], math["goals"][:-1], strict=True)
                             if g != current}
        self.goals.update({g["id"]: g for g in prior["goals"] if g["id"] in self.math_changes})
        self.roles = role_atoms
        self.previous = self.goals.copy()
        for key, fields in self.basis["earlierGraph"].items():
            self.previous[key] = dict(self.goals[key], **fields)
        self.requires = closure(self.goals)
        self.old_requires = closure(self.previous)

    @contextmanager
    def source_graph(self, goals, prerequisites):
        """Reproduce the signed source placements before applying the new lesson and first-use delta."""
        prior = goals.copy()
        try:
            del goals[HARMONIC_ASSESSMENT]
            goals.update({key: self.previous[key] for key in self.math_changes | self.basis["earlierGraph"].keys()})
            prerequisites.cache_clear()
            yield
        finally:
            goals.clear()
            goals.update(prior)
            prerequisites.cache_clear()

    def author(self, previous, trace=None):
        """Retain the circuit edition, then retire only preparations no longer demanded."""
        view = self._author_circuit(previous, trace)
        raw = self.roles(view)["target"]
        seeds = course_seeds(raw, self.goals, view["scope"])
        support = {p for key in seeds for p in self.current_requires(key)} - raw
        places = {row["goalId"]: row for row in walk(view["rootNodes"]) if row.get("acquisitionPlacement")}
        retired = _retired_math_places(view)
        if (not support <= places.keys() or places.keys() - support != retired.keys()
                or any(places[key] is not row for key, row in retired.items())):
            raise ValueError("Unexpected Mathematics demand after circuits in " + view["viewId"])
        for key in retired:
            del places[key]["acquisitionPlacement"]
        _national_math_order(view)
        return view

    def _author_circuit(self, previous, trace):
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
        result = physics_view_before_math_course(view)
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
