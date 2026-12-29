#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Project the shared circuit blocks after the established source and duration cuts."""
from contextlib import contextmanager
from copy import deepcopy
import fcntl
from functools import cache
import gzip
import hashlib
import json
from pathlib import Path
from generate_physics_partial_orders import calendar_barrier, course_seeds, partial_order
from goals_before_english_images import goals_before_english_images
from math_course_predecessor import former_math_requires, math_course_editions
from physics_course_predecessor import catalog_before_physics_course, former_physics_requires

BASIS = Path(__file__).with_name("config") / "physics-circuit-predecessor.json"
REVISIONS = Path(__file__).with_name("config") / "physics-prerequisite-revisions.json"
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
# The essentials deck closes the first stage that teaches one of its goals, as in the national course.
ESSENTIALS = "d01eab0c-35d5-5b3f-b683-4e591dc19b00"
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


def undo(view, receipt):
    """Take out the places of one edition and give the earlier places and orders back."""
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
    if fingerprint(result) != receipt["beforeSha256"]:
        raise ValueError("Invalid circuit edition in " + view["viewId"])
    return result


def revisions():
    """One receipt per Land view whose preparations changed with a corrected prerequisite."""
    return json.loads(REVISIONS.read_text())["views"]


def settle_revisions(authored, write=False):
    """Keep one receipt per authored view. A view without a change needs none. Two Laender may be written at once."""
    with REVISIONS.open("r+") as handle:
        fcntl.flock(handle, fcntl.LOCK_EX)
        saved = json.load(handle)["views"]
        receipts = {key: receipt for key, receipt in sorted({**saved, **authored}.items()) if receipt}
        if receipts != saved:
            if not write:
                raise ValueError("Stale receipts of corrected Physics prerequisites")
            handle.seek(0)
            handle.write(json.dumps({"schemaVersion": 1, "views": receipts}, ensure_ascii=False, indent=1) + "\n")
            handle.truncate()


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
    previous = _restore_places(view, _retired_math_places)
    _national_math_order(previous, restore=True)
    return previous


def _restore_places(view, retired):
    previous = deepcopy(view)
    for row in retired(previous).values():
        if "acquisitionPlacement" in row:
            raise ValueError("Unexpected preparation in " + view["viewId"])
        row["acquisitionPlacement"] = True
    return previous


def _foreign_preparations(view, former=False):
    """In Bavaria Physics prepares nerve signals with seven Chemistry goals. Their places called them targets of Physics."""
    for row in walk(view["rootNodes"]):
        if row.get("placementEvidence", {}).get("role") == "reviewedPreparation":
            row["projectionRole"] = "target" if former else "prerequisiteOnly"
            row.pop("acquisitionPlacement", None)
            if not former:
                row["acquisitionPlacement"] = True
    return view


def _retired_physics_places(view):
    """Only direct consumers in the preceding Land courses brought in these preparations."""
    former_uses = {
        "727d0946-7019-50ed-8fc6-85db12508733": "b05da028-65e4-5cd1-a13c-6c1a95b6dfdf",
        "d7244ce4-5409-58d1-a1b4-bfae35f391e1": "ce89fa04-bbd8-53b2-be01-812e3b3044ed",
        "6d323d54-0aee-55d0-a9e1-ef2efdea0346": "ad62f563-4fee-5399-8d9c-03a214658aa9",
    }
    active = {row["goalId"] for row in walk(view["rootNodes"]) if "goalId" in row
              and (row.get("projectionRole") != "prerequisiteOnly" or row.get("acquisitionPlacement"))}
    retired = {former_uses[key] for key in active & former_uses.keys()}
    places = {}
    for row in walk(view["rootNodes"]):
        if row.get("goalId") in retired and row.get("projectionRole") == "prerequisiteOnly":
            places.setdefault(row["goalId"], row)
    return places


@cache
def _national_predecessors():
    path = BASIS.parents[2] / "backend/src/main/resources/curriculum-compatibility/physik-20261217.json.gz"
    archive = path.read_bytes()
    if hashlib.sha256(archive).hexdigest() != "64530bf2888b07ded1385c6640b7a441095732186f69b32572995db567ea32fe":
        raise ValueError("Unexpected national Physics archive")
    return json.loads(gzip.decompress(archive))


def physics_view_before_physics_course(view):
    """Return the course after the Mathematics changes and before the Physics changes."""
    if view["scope"].get("jurisdiction"):
        receipt = revisions().get(view["viewId"])
        published = undo(view, receipt) if receipt else view
        return _foreign_preparations(_restore_places(published, _retired_physics_places), former=True)
    # Saved plans refer to the original national tree, before either prerequisite change.
    previous = json.loads(_national_predecessors()[view["viewId"] + ".view.json"])
    if any(view[key] != previous[key] for key in ("viewId", "landscapeId", "scope")):
        raise ValueError("National Physics course changed identity")
    for row in _retired_math_places(previous).values():
        if row.pop("acquisitionPlacement", None) is not True:
            raise ValueError("Missing archived Mathematics preparation")
    _national_math_order(previous)
    return previous


class CircuitProjection:
    def __init__(self, goals, role_atoms, basis=None):
        self.graph = goals
        self.basis = basis if basis is not None else json.loads(BASIS.read_text())
        root = BASIS.parents[2]
        # The published Land courses know the prerequisites before they were corrected.
        self.live = goals.copy()
        self.current_requires = closure(self.live)
        former = {**former_math_requires(root), **former_physics_requires(root)}
        self.course = {**self.live, **{key: dict(goals[key], requires=requires) for key, requires in former.items()}}
        self.course_requires = closure(self.course)
        self.revisions = {}

        def read_catalog(subject):
            path = root / f"curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_{subject}.de.json"
            return goals_before_english_images(json.loads(path.read_text()), root)

        def replay(subject, catalog, earlier):
            prior = earlier["goals"]
            # Each catalog replay authenticates the added exams and goals with their parent entries.
            # Compare every earlier row in its original order. An added goal stands beside its siblings.
            known = {g["id"] for g in prior}
            changes = {}
            for old, live in zip(prior, (g for g in catalog["goals"] if g["id"] in known), strict=True):
                if old["id"] != live["id"]:
                    raise ValueError(f"Unexpected {subject} course goal order")
                if old != live:
                    changes[old["id"]] = old
            return changes, tuple(g["id"] for g in catalog["goals"] if g["id"] not in known)

        live_physics = read_catalog("PHYSIK")
        physics, physics_tasks = replay("PHYSIK", live_physics, catalog_before_physics_course(live_physics, root))
        live_math = read_catalog("MATHEMATIK")
        before_b, published = math_course_editions(live_math, root)
        path_b, path_b_tasks = replay("MATHEMATIK", live_math, before_b)
        math, math_tasks = replay("MATHEMATIK", before_b, published)
        self.course_changes = physics.keys() | math.keys() | path_b.keys()
        self.course_additions = physics_tasks + math_tasks + path_b_tasks
        # The intermediate edition already has the harmonic series, but predates Path B.
        before_physics = goals | physics | path_b
        for key in physics_tasks + path_b_tasks:
            del before_physics[key]
        self.math_requires = closure(before_physics)
        self.goals = before_physics | math
        for key in math_tasks:
            del self.goals[key]
        self.roles = role_atoms
        self.previous = self.goals.copy()
        for key, fields in self.basis["earlierGraph"].items():
            self.previous[key] = dict(self.goals[key], **fields)
        self.requires = closure(self.goals)
        self.old_requires = closure(self.previous)
        self.titles = {key: (old["title"], goals[key]["title"])
                       for key, old in physics.items() if key in goals and goals[key]["title"] != old["title"]}

    def _named(self, view, former=False):
        """Sections before a goal repeat its title. A corrected title changes nothing else in them."""
        view = deepcopy(view)
        for row in walk(view["rootNodes"]):
            if "children" in row and (titles := self.titles.get(row["id"][-36:])):
                # One title can contain the other, for example without a former suffix. The longer match says which it is.
                if titles[former] == max((t for t in titles if t in row["label"]), key=len, default=None):
                    row["label"] = row["label"].replace(titles[former], titles[not former])
        return view

    @contextmanager
    def source_graph(self, goals, prerequisites):
        """Reproduce the signed source placements before applying the new lesson and first-use delta."""
        prior = goals.copy()
        try:
            for key in self.course_additions:
                del goals[key]
            goals.update({key: self.previous[key] for key in self.course_changes | self.basis["earlierGraph"].keys()})
            prerequisites.cache_clear()
            yield
        finally:
            goals.clear()
            goals.update(prior)
            prerequisites.cache_clear()

    def author(self, previous, trace=None):
        """Replay the published editions in order, then settle what corrected prerequisites demand."""
        view = self._publish(previous, trace)
        return self._revise(view) if view["scope"].get("jurisdiction") else view

    def _publish(self, previous, trace=None):
        view = self._author_circuit(previous, trace)
        self._retire(view, self.math_requires, _retired_math_places)
        _national_math_order(view)
        if not view["scope"].get("jurisdiction"):
            from canonical_school_course import project
            return project(view)
        self._retire(view, self.course_requires, _retired_physics_places)
        return _foreign_preparations(self._named(view))

    @contextmanager
    def _known_essentials(self):
        """The signed source placements predate the deck. Its own entry still has to be readable there."""
        added = ESSENTIALS in self.live and ESSENTIALS not in self.graph
        if added:
            self.graph[ESSENTIALS] = self.live[ESSENTIALS]
        try:
            yield
        finally:
            if added:
                del self.graph[ESSENTIALS]

    def _revise(self, published):
        """Teach a newly required preparation before its first use. Every published section and target stays."""
        with self._known_essentials():
            return self._revised(published)

    def _revised(self, published):
        view = deepcopy(published)
        raw = self.roles(view)["target"]
        seeds = course_seeds(raw, self.live, view["scope"])
        extra, admitted = set(), set()
        if ESSENTIALS not in raw and (stage := self._essentials_stage(view, seeds)) is not None:
            stage["children"].append({"kind": "goalEntry", "goalId": ESSENTIALS})
            extra.add(id(stage["children"][-1]))
            admitted.add(ESSENTIALS)
        former = seeds | {p for key in seeds for p in self.course_requires(key)}
        learning = seeds | admitted | {p for key in seeds | admitted for p in self.current_requires(key)}
        receipt = self._settle(view, raw | admitted, former, learning, (self.course, self.course_requires),
                               (self.live, self.current_requires), extra, admitted)
        changed = any(receipt.values())
        self.revisions[view["viewId"]] = {"beforeSha256": fingerprint(published), **receipt} if changed else None
        return view

    def _essentials_stage(self, view, seeds):
        """The stage of this view that first teaches a goal with a card of the lower secondary essentials."""
        if ESSENTIALS not in self.live:
            return None
        from canonical_school_course import card_origins
        origins = card_origins(self.live[ESSENTIALS]) & seeds
        for root in view["rootNodes"]:
            for stage in root.get("children", ()):
                if stage["kind"] == "structure" and self.roles({"rootNodes": [stage]})["target"] & origins:
                    return stage
        return None

    def _retire(self, view, requires, prior_places):
        raw = self.roles(view)["target"]
        seeds = course_seeds(raw, self.goals, view["scope"])
        support = {p for key in seeds for p in requires(key)} - raw
        places = {row["goalId"]: row for row in walk(view["rootNodes"]) if row.get("acquisitionPlacement")}
        retired = prior_places(view)
        if (not support <= places.keys() or places.keys() - support != retired.keys()
                or any(places[key] is not row for key, row in retired.items())):
            raise ValueError("Unexpected course demand after circuits in " + view["viewId"])
        for key in retired:
            del places[key]["acquisitionPlacement"]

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
        extra, inserted = set(), set()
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
        # In a stand-alone national Physics course the mathematical tools must be available by Q3.
        # Only move preparations still absent at the end of Q3. The Land calendars stay independent.
        national_transfer = FLASH in admitted and not view["scope"].get("jurisdiction")
        receipt = self._settle(view, raw | admitted, prior_learning, learning, (self.previous, self.old_requires),
                               (self.goals, self.requires), extra, admitted, national_transfer)
        if trace is not None:
            trace.update({"beforeSha256": fingerprint(previous), **receipt})
        return view

    def _settle(self, view, raw, prior_learning, learning, old, new, extra, admitted=frozenset(), national_transfer=False):
        """Give every preparation of the new graph its single learning place before the first use, moving nothing else."""
        (former, old_requires), (goals, requires) = old, new
        roots = view["rootNodes"]
        previous_support = prior_learning - (raw - admitted)
        support = learning - raw
        needed = support - previous_support
        retired = previous_support - support
        existing = [i["goalId"] for i in walk(roots) if i.get("acquisitionPlacement")]
        if len(set(existing)) != len(existing) or set(existing) != previous_support:
            raise ValueError("Unverified earlier placement in " + view["viewId"])
        demoted = set()
        selected = learning & raw
        def atoms(row):
            if row.get("acquisitionPlacement"):
                return {row["goalId"]}
            if row.get("projectionRole") == "prerequisiteOnly":
                return set()
            if "children" in row:
                return {key for child in row["children"] for key in atoms(child)}
            if row["kind"] == "goalEntry" or not goals[row["goalId"]].get("contains"):
                return {row["goalId"]} & selected
            return self.roles({"rootNodes": [row]})["target"] & selected

        placed, promoted = set(), set()

        def prepare(wanted):
            promoted.update(wanted & previous_support)
            placed.update(wanted)
            return [{"kind": "goalEntry", "goalId": i, "projectionRole": "prerequisiteOnly", "acquisitionPlacement": True}
                    for i in sorted(wanted, key=lambda a: (len(requires(a)), a))]

        def visit(items, pairs=()):
            additions = {}
            for row in by_order(items, pairs):
                if "children" in row:
                    visit(row["children"], row.get("childOrder", {}).get("after", ()))
                    if national_transfer and row["id"] == "physics-q3":
                        pending = (requires(FLASH) & support) - placed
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
                    demand = requires(atom)
                    previous_demand = old_requires(atom) if atom not in admitted else set()
                    wanted |= (demand & needed) | ((demand - previous_demand) & support)
                    # A formerly transitive skill can become a direct first use when an intermediate drops out.
                    if atom not in admitted:
                        wanted |= (set(goals[atom]["requires"]) - set(former[atom]["requires"])) & support
                wanted -= placed
                if wanted:
                    # Move only as much as has to precede the newly exposed use, in prerequisite order.
                    wanted |= {p for i in wanted for p in requires(i) if p in support and p not in placed}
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
            order, _ = partial_order(node["children"], atoms, lambda a: goals[a].get("requires", ()), previous_pairs)
            if set(previous_pairs) != {(p["unit"], p["after"]) for p in order["after"]}:
                orders[node["id"]] = node["childOrder"]
                node["childOrder"] = order
        receipt = {
            "inserted": [i for i, row in enumerate(walk(roots)) if id(row) in extra],
            "earlierAcquisitions": [i for i, row in enumerate(walk(roots)) if id(row) in demoted],
        }
        if orders:
            receipt["earlierOrders"] = orders
        return receipt

    def source(self, view, verify=True):
        """Recover the exact previous edition, including the original display order and template flags.

        A writing pass skips the replay: a newly corrected prerequisite has not reached the stored view yet.
        """
        receipt = self.basis["views"][view["viewId"]]
        if fingerprint(view) == receipt["beforeSha256"]:
            return view
        result = physics_view_before_math_course(physics_view_before_physics_course(view))
        result = undo(self._named(result, former=True), receipt)
        if verify and self.author(result) != self._named(view):
            raise ValueError("Invalid circuit edition in " + view["viewId"])
        return result
