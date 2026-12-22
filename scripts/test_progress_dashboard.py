#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Test the live dossier, workflow results and the shared historical counting rules."""

from datetime import datetime
from pathlib import Path
import hashlib
import json
import subprocess
import unittest
from unittest.mock import Mock, patch

import learning_flow_progress as flow
import progress_dashboard as dashboard

DAY = dashboard.DAY


def at(day, hour=12):
    return datetime(2026, 12, day, hour, tzinfo=dashboard.BERLIN).timestamp()


def catalog(**kinds):
    goals = {}
    for goal_id, kind in kinds.items():
        goals[goal_id] = {"id": goal_id, "contains": [], "requires": []}
        if kind == "opening":
            goals[goal_id]["semanticKind"] = "orientation"
        if isinstance(kind, list):
            goals[goal_id]["examData"] = {"coveredGoalIds": kind}
    return goals


def structure(name, *children, **fields):
    return {"kind": "structure", "id": name, "label": name.upper(), "children": list(children), **fields}


def entries(*goal_ids, **fields):
    return [{"kind": "goalEntry", "goalId": goal_id, **fields} for goal_id in goal_ids]


def count(goals, *roots, profile=None, live=False):
    sections = dashboard.sections_of({"rootNodes": list(roots), "scope": {"courseProfile": profile}}, goals)
    return dashboard.unit_counter(sections, goals, live)([s for s in sections if s.parent is None]), sections


class Files:
    """Stands in for the files of a commit and for the reader of their contents."""

    def __init__(self):
        self.files, self.documents = {}, {}

    def add(self, path, document):
        self.files[path], self.documents[path] = path, document

    def json(self, blob):
        return self.documents[blob]


class Counting(unittest.TestCase):
    def test_a_section_with_a_target_below_is_a_unit_once_the_rule_is_there(self):
        goals = catalog(g1="goal", g2="goal", t1=["g1"])
        roots = structure("root", structure("a", *entries("g1"), learningUnit={"revision": 1}), structure("b", *entries("g2")),
                          structure("exercises", *entries("t1")), structure("empty"))
        self.assertEqual(count(goals, roots)[0]["sections"], [1, 4])  # only the declared one; the empty one is none
        self.assertEqual(count(goals, roots, live=True)[0]["sections"], [4, 4])

    def test_the_blunders_of_phase_two(self):
        ids = [f"g{i}" for i in range(11)]
        goals = catalog(**{goal_id: "goal" for goal_id in ids}, t1=["g0"], t2=["g9"])
        roots = structure("root", structure("big", *entries(*ids[:9], "t1")), structure("c", *entries("g9")),
                          structure("d", *entries("g10")), structure("exercises", *entries("t2")))
        counts, _ = count(goals, roots)
        self.assertEqual(counts["sized"], [2, 3])  # `big` has nine goals
        self.assertEqual(counts["placed"], [1, 2])  # t2 lies in a section without goals
        self.assertEqual(counts["ordered"], [1, 1])
        self.assertEqual(counts["tasked"], [1, 3])  # only `big` holds a task of its own: counted, but in phase 3
        goals["g9"]["requires"] = ["g10"]
        roots["childOrder"] = {"after": [{"unit": "d", "after": "c"}]}  # the authored step contradicts the requirement
        self.assertEqual(count(goals, roots)[0]["ordered"], [0, 1])

    def test_a_target_requires_only_goals_of_its_course(self):
        goals = catalog(g1="goal", g2="goal", g3="goal", g4="goal", g5="goal", deck="goal",
                        basic=[], advanced=[], both=[], reverse=[])
        goals["g2"]["tags"], goals["advanced"]["tags"] = ["LK"], ["LK"]
        goals["g3"]["tags"], goals["reverse"]["tags"] = ["GK"], ["LK"]
        goals["deck"]["nodeKind"] = "memory"
        for target, required in {"basic": ["g1"], "advanced": ["g2"], "both": ["g1", "g2"], "reverse": ["g3"],
                                 "g4": ["g2"], "g5": ["g4"], "deck": ["g2"]}.items():
            goals[target]["requires"] = required
        root = structure("root", structure("a", *entries("g1", "g2", "g3", "g4", "g5", "deck",
                                                         "basic", "advanced", "both", "reverse")))

        def beyond(profile):
            return dashboard.beyond_course(count(goals, root, profile=profile)[1], goals)

        # The task `both` and the goal `g4` require a goal of the Leistungskurs only. `g5` requires `g4` and is not
        # open as well: the edge is open once, where it stands. A deck is no target of this count.
        self.assertEqual(beyond("GK"), {"both", "g4"})
        self.assertEqual(beyond("LK"), {"reverse"})  # the Leistungskurs gets all of them; `reverse` requires a Grundkurs goal
        self.assertEqual(beyond(None), set())  # a view without a course has nothing open

        # A Land counts its targets once, and a target is open when the view of either course shows it beyond the
        # course. The units are counted in the largest view, the Leistungskurs.
        store = Files()
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        for profile in ("GK", "LK"):
            store.add(dashboard.GYMNASIUM + f"composition-views/x/{profile.lower()}.view.json", {
                "scope": {"jurisdiction": "DE-BY", "stage": "SekII", "courseProfile": profile}, "rootNodes": [root]})
        config = {"catalog": "X", "views": "x", "ledger": "x", "mapping": []}
        counts = dashboard.measure_subject(config, store.files, store, "rule.md")["DE-BY/all"]
        self.assertEqual(counts["incourse"], [6, 9])  # `both` and `g4` in the Grundkurs, `reverse` in the Leistungskurs
        self.assertEqual(counts["placed"], [4, 4])

    def test_the_course_rule_takes_a_task_out_of_the_open_count_from_the_commit_that_carries_it(self):
        goals = catalog(g1="goal", g2="goal", g3="goal", g4="goal", both=[], reverse=[], mixed=[], foreign=[])
        goals["g2"]["tags"], goals["g3"]["tags"], goals["reverse"]["tags"] = ["LK"], ["GK"], ["LK"]
        maths = {"m1": {"id": "m1", "contains": [], "tags": ["LK"]}}
        for target, required in {"both": ["g1", "g2"], "reverse": ["g3"], "g4": ["g2"],
                                 "mixed": ["g1", "m1"], "foreign": ["m1"]}.items():
            goals[target]["requires"] = required
        root = structure("root", structure("a", *entries("g1", "g2", "g3", "g4", "both", "reverse", "mixed", "foreign")))
        lookup = {**maths, **goals}

        def beyond(profile, course_rule):
            return dashboard.beyond_course(count(goals, root, profile=profile)[1], goals, lookup, course_rule)

        # Without the rule a task beyond its course is open like a goal.
        self.assertEqual(beyond("GK", False), {"both", "g4", "mixed", "foreign"})
        # With it, the Grundkurs does not offer `both`, which requires the Leistungskurs goal `g2` of its own subject.
        # The goal `g4` stays open, and so do the tasks whose goal of the Leistungskurs lies in another subject's
        # catalog: the rule reads only the task's own subject, and the learner still has to learn that content.
        self.assertEqual(beyond("GK", True), {"g4", "mixed", "foreign"})
        self.assertEqual(beyond("LK", False), {"reverse"})
        self.assertEqual(beyond("LK", True), set())  # the Leistungskurs does not offer `reverse`
        self.assertEqual(beyond(None, True), set())  # a view without a course has nothing open

        store = Files()
        catalog_path = dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json"
        store.add(catalog_path, {"landscapeId": "x", "goals": list(goals.values())})
        for profile in ("GK", "LK"):
            store.add(dashboard.GYMNASIUM + f"composition-views/x/{profile.lower()}.view.json", {
                "scope": {"jurisdiction": "DE-HE", "stage": "SekII", "courseProfile": profile}, "rootNodes": [root]})
        config = {"catalog": "X", "views": "x", "ledger": "x", "mapping": []}

        def incourse(land="DE-HE"):
            return dashboard.measure_subject(config, store.files, store, "rule.md", foreign=maths,
                                             course_marker="course.json")[f"{land}/all"]["incourse"]

        self.assertEqual(incourse(), [3, 8])  # `both`, `g4`, `mixed` and `foreign` in the Grundkurs, `reverse` in the other
        store.add("course.json", None)
        # The tasks stay in the total, for the course that offers them; only the goal and the foreign tasks stay open.
        self.assertEqual(incourse(), [5, 8])
        # The Bavarian Mathematics view has no course filter in the backend, so the rule leaves its tasks alone there.
        store.documents[catalog_path] = {"landscapeId": dashboard.MATHEMATICS, "goals": list(goals.values())}
        for profile in ("GK", "LK"):
            store.documents[dashboard.GYMNASIUM + f"composition-views/x/{profile.lower()}.view.json"]["scope"]["jurisdiction"] = "DE-BY"
        self.assertEqual(incourse("DE-BY"), [3, 8])

    def test_a_task_that_requires_a_task_the_course_does_not_offer_is_not_offered_either(self):
        goals = catalog(g1="goal", g2="goal", after="goal", both=[], built=[], further=[])
        goals["g2"]["tags"] = ["LK"]
        maths = {"m1": {"id": "m1", "contains": [], "tags": ["LK"]}}
        for target, required in {"both": ["g1", "g2"], "built": ["both", "m1"], "further": ["built"],
                                 "after": ["both", "m1"]}.items():
            goals[target]["requires"] = required
        root = structure("root", structure("a", *entries("g1", "g2", "after", "both", "built", "further")))
        lookup = {**maths, **goals}
        sections = count(goals, root, profile="GK")[1]

        # `both` requires the Leistungskurs goal `g2`; `built` requires `both`, and `further` requires `built`: up to the
        # fixpoint the Grundkurs offers none of them, as the backend decides (CourseTaskScope.notOffered).
        self.assertEqual(dashboard.tasks_outside_course(goals, lookup, sections.root.offered), {"both", "built", "further"})
        # `built` would be open for its Leistungskurs goal of another subject; it is no target of the Grundkurs. The
        # understanding goal `after` requires the same and stays a target, open for that goal.
        self.assertEqual(dashboard.beyond_course(sections, goals, lookup, True), {"after"})
        self.assertEqual(dashboard.beyond_course(sections, goals, lookup, False), {"both", "built", "after"})

    def test_national_course_keeps_only_the_reviewed_goal_and_its_own_complete_closing(self):
        goals = catalog(a="goal", legacy="goal", closing=["legacy", "a"], old=["legacy"], after=[])
        goals["legacy"]["tags"] = ["LK"]
        task = goals["closing"]
        task.update(nodeKind="exam", requires=["legacy"])
        task["examData"]["reviewStatus"] = "released"
        goals["old"]["requires"], goals["after"]["requires"] = ["legacy"], ["closing"]
        prep, = entries("prep", projectionRole="prerequisiteOnly")
        rows = [{"landscapeId": "p", "courseProfile": "GK", "views": {"SekII": "national"},
                 "blockByGoal": {"legacy": "block"}}]
        scope = {"stage": "SekII", "courseProfile": "GK", "schoolForm": "Gymnasium"}
        good = [*entries("a", "legacy"), prep, *entries("closing")]

        def project(children=good, block="block", reviews=rows, **fields):
            view = {"landscapeId": "p", "viewId": "national", "scope": scope, **fields,
                    "rootNodes": [structure(block, *children), structure("other", *entries("old", "after"))]}
            sections = dashboard.sections_of(view, goals, national_targets=reviews)
            excluded = dashboard.tasks_outside_course(goals, goals, sections.root.offered)
            return "legacy" in sections[0].own, excluded, dashboard.beyond_course(sections, goals, course_rule=True)

        self.assertEqual(project(), (True, {"old", "after"}, set()))
        blocked = {"closing", "old", "after"}
        for change in (dict(reviews=()), dict(block="old"), dict(landscapeId="other"), dict(viewId="other"),
                       dict(scope={**scope, "jurisdiction": "DE-HE"}), dict(scope={**scope, "stage": "CrossStage"}),
                       dict(scope={**scope, "schoolForm": "other"}), dict(reviews=[{**rows[0], "courseProfile": "LK"}]),
                       dict(children=[good[0], {**good[1], "projectionRole": "prerequisiteOnly"}, *good[2:]]),
                       dict(children=[good[0], {**good[1], "kind": "canonicalSubtree"}, *good[2:]])):
            with self.subTest(change=change):
                self.assertEqual(project(**change)[:2], (False, blocked))
        for children in (good[:-1], list(reversed(good)), [prep, *good], [good[0], *good], [structure("x"), *good],
                         [{**prep, "projectionRole": "bad"}, *entries("a", "legacy", "closing")],
                         entries("legacy", "old", "closing")):
            with self.subTest(children=children):
                self.assertEqual(project(children)[:2], (True, blocked))
        for fields in (dict(nodeKind=None), dict(requires=["legacy", "legacy"]), dict(requires=["legacy", "old"]),
                       dict(examData={"coveredGoalIds": ["legacy"], "reviewStatus": "released"}),
                       dict(examData={"coveredGoalIds": ["a", "legacy", "a"], "reviewStatus": "released"}),
                       dict(examData={"coveredGoalIds": ["a", "legacy"], "reviewStatus": "draft"})):
            with self.subTest(fields=fields), patch.dict(task, fields):
                self.assertEqual(project()[:2], (True, blocked))
        for fields in (dict(release={"courseLevel": "LK"}), dict(nodeKind="memory"), dict(semanticKind="orientation"),
                       dict(tags=["LK", "motivation"]), dict(type="cluster"), dict(semanticKind="assessment")):
            with self.subTest(fields=fields), patch.dict(goals["legacy"], fields):
                self.assertEqual(project()[:2], (False, blocked))

    def test_a_requirement_of_another_subject_is_read_in_its_own_catalog(self):
        goals = catalog(g1="goal", g2="goal", g3="goal", task=[])
        maths = {"m1": {"id": "m1", "contains": ["m2"]}, "m2": {"id": "m2", "tags": ["LK"], "requires": ["m3"]},
                 "m3": {"id": "m3", "tags": ["GK", "LK"]}}
        goals["g1"]["requires"] = ["m1"]  # a cluster of the other catalog with a goal of the Leistungskurs only below it
        goals["g2"]["requires"] = ["m3", "m2"]  # one target, however many such requirements it names
        goals["g3"]["requires"], goals["task"]["requires"] = ["m3"], ["g1"]
        foreign = dashboard.required_elsewhere(goals, {**maths, **goals}, {goal_id: "m" for goal_id in maths})
        self.assertEqual(foreign, {"m1": {"id": "m1", "contains": ["m2"], "tags": [], "landscapeId": "m"},  # only what the count reads
                                   "m2": {"id": "m2", "contains": [], "tags": ["LK"], "landscapeId": "m"},
                                   "m3": {"id": "m3", "contains": [], "tags": ["GK", "LK"], "landscapeId": "m"}})
        root = structure("root", structure("a", *entries("g1", "g2", "g3", "task")))
        _, sections = count(goals, root, profile="GK")
        self.assertEqual(dashboard.beyond_course(sections, goals), set())  # without the other catalog nothing is known
        self.assertEqual(dashboard.beyond_course(sections, goals, {**foreign, **goals}), {"g1", "g2"})
        _, sections = count(goals, root, profile="LK")
        self.assertEqual(dashboard.beyond_course(sections, goals, {**foreign, **goals}), set())

        store = Files()
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        store.add(dashboard.GYMNASIUM + "composition-views/x/gk.view.json", {
            "scope": {"jurisdiction": "DE-BY", "stage": "SekII", "courseProfile": "GK"}, "rootNodes": [root]})
        config = {"catalog": "X", "views": "x", "ledger": "x", "mapping": []}
        counts = dashboard.measure_subject(config, store.files, store, "rule.md", foreign=foreign)["DE-BY/all"]
        self.assertEqual(counts["incourse"], [2, 4])  # `task` requires `g1` only and is not open as well

    def test_a_target_at_the_root_of_a_view_counts_for_the_course_scope_only(self):
        goals = catalog(g1="goal", lk="goal", top="goal", t1=["g1"])
        goals["lk"]["tags"], goals["top"]["requires"], goals["t1"]["requires"] = ["LK"], ["lk"], ["g1"]
        store = Files()
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        for profile in ("GK", "LK"):  # `top` stands beside the sections, as two goals do in Economics in Lower Saxony
            store.add(dashboard.GYMNASIUM + f"composition-views/x/{profile.lower()}.view.json", {
                "scope": {"jurisdiction": "DE-BY", "stage": "SekII", "courseProfile": profile},
                "rootNodes": [structure("root", structure("a", *entries("g1", "lk", "t1"))), *entries("top")]})
        sections = dashboard.sections_of(store.documents[dashboard.GYMNASIUM + "composition-views/x/gk.view.json"], goals)
        self.assertEqual((sections.root.own, sections[-1].own), ({"top"}, {"g1", "t1"}))
        self.assertEqual(dashboard.beyond_course(sections, goals), {"top"})  # the Grundkurs gets `lk` for `top`
        config = {"catalog": "X", "views": "x", "ledger": "x", "mapping": []}
        counts = dashboard.measure_subject(config, store.files, store, "rule.md")["DE-BY/all"]
        self.assertEqual(counts["incourse"], [3, 4])
        # The other counts are unchanged: `top` lies in no section and so in no unit.
        self.assertEqual((counts["family"], counts["cards"], counts["placed"]), ([3, 3], [0, 2], [1, 1]))

    def test_a_task_belongs_to_the_unit_of_what_it_examines(self):
        goals = catalog(g1="goal", g2="goal", g3="goal", inside=[], one=[], two=[], both=[], none=[], cluster=[])
        goals["topic"] = {"id": "topic", "contains": ["g2"], "requires": []}
        for task, required in {"inside": ["g1"], "one": ["g1"], "two": ["g2"], "both": ["g1", "g2"], "cluster": ["topic"],
                               "none": ["elsewhere"]}.items():
            goals[task]["requires"] = required
        roots = structure("root", structure("part", structure("a", *entries("g1", "inside")), structure("b", *entries("g2")),
                                            structure("exercises", *entries("one", "two", "both", "none", "cluster"))),
                          structure("other", *entries("g3")))
        before, _ = count(goals, roots)
        self.assertEqual((before["placed"], before["tasked"]), ([1, 6], [1, 3]))
        sections = dashboard.sections_of({"rootNodes": [roots]}, goals)
        dashboard.place_tasks(sections, goals)
        own = {section.id: section.own for section in sections}
        self.assertEqual(own["a"], {"g1", "inside", "one"})  # `one` examines only `a`
        self.assertEqual(own["b"], {"g2", "two", "cluster"})  # a required cluster counts with the goals below it
        self.assertEqual(own["exercises"], {"both", "none"})  # `both` closes `part` above it, `none` examines nothing here
        after = dashboard.unit_counter(sections, goals, True)([s for s in sections if s.parent is None])
        self.assertEqual((after["placed"], after["tasked"]), ([5, 6], [2, 3]))

    def test_an_opening_is_confirmed_not_examined(self):
        # As the 27 Mathematics tasks that named only the subject's opening: such a task examines nothing and stays.
        goals = catalog(o1="opening", g1="goal", g2="goal", opened=[], mixed=[], split=[])
        goals["opened"]["requires"], goals["mixed"]["requires"] = ["o1"], ["o1", "g1"]
        goals["split"]["requires"] = ["g1", "g2"]  # its goals lie under no common section
        roots = structure("root", structure("start", *entries("o1")), structure("a", *entries("g1")),
                          structure("exercises", *entries("opened", "mixed", "split")))
        sections = dashboard.sections_of({"rootNodes": [roots, structure("other", *entries("g2"))]}, goals)
        outcome = dashboard.place_tasks(sections, goals)
        self.assertEqual(outcome, {"opened": ("staysNoExaminedGoal", None), "mixed": ("moves", "a"),
                                   "split": ("staysNoCommonUnit", None)})
        self.assertEqual({s.id: s.own for s in sections}["exercises"], {"opened", "split"})

    def test_review_in_the_national_course_keeps_its_place_in_q4(self):
        goals = catalog(g="goal", exam=[])
        goals["exam"]["requires"] = ["g"]
        for subject, group in (("math", "math-abitur"), ("physics", "physics-q4-review")):
            def place(view_id, term):
                roots = structure("root", structure("block", *entries("g")),
                                  structure(term, structure(group, *entries("exam"))))
                sections = dashboard.sections_of({"viewId": view_id, "rootNodes": [roots]}, goals)
                return dashboard.place_tasks(sections, goals)["exam"]

            q4 = subject + "-q4"
            national = "de-de-gym-sekii-" + subject + "-gk"
            self.assertEqual(place(national, q4), ("stays", group))
            self.assertEqual(place(national, subject + "-extensions"), ("moves", "block"))
            self.assertEqual(place("regional", q4), ("moves", "block"))

    def test_a_declared_unit_takes_no_moved_task(self):
        goals = catalog(g1="goal", g2="goal", one=[])
        goals["one"]["requires"] = ["g1"]
        roots = structure("root", structure("part", structure("a", *entries("g1"), learningUnit={"revision": 1}),
                                            structure("b", *entries("g2")), structure("exercises", *entries("one"))))
        sections = dashboard.sections_of({"rootNodes": [roots]}, goals)
        self.assertEqual(dashboard.place_tasks(sections, goals), {"one": ("closesUnitAbove", "part")})
        self.assertEqual({s.id: s.own for s in sections}["a"], {"g1"})  # its cut and its opening gate are reviewed

    def test_the_task_rule_agrees_with_the_example_the_application_and_the_backend_check(self):
        # The cases of one view without an extension choice ("absent" equals "maximum" there): the dashboard reads one
        # authored view with every extension and merges no courses. A task at the root of a view stays where it is;
        # the example's only task without a common unit lies there (`test_an_opening_is_confirmed_not_examined`).
        folder = dashboard.ROOT / "contracts/composition-view/v1.4/examples/task-units"
        expected = json.loads((folder / "expected-task-places.json").read_text(encoding="utf-8"))
        goals = {goal["id"]: goal for goal in json.loads((folder / expected["subject"]).read_text(encoding="utf-8"))["goals"]}
        checked = set()
        for case in expected["cases"]:
            if len(case["views"]) > 1 or "absent" not in case["selections"]:
                continue
            view = json.loads((folder / case["views"][0]).read_text(encoding="utf-8"))
            view["scope"].pop("jurisdiction", None)  # the goals of the example name no Land
            outcome = dashboard.place_tasks(dashboard.sections_of(view, goals), goals)
            for task, place in case["tasks"].items():
                if place["section"] is not None:
                    self.assertEqual(outcome.get(expected["goals"][task]), (place["rule"], place["unit"]), (case["id"], task))
                    checked.add((case["id"], place["rule"]))
        self.assertEqual({rule for _, rule in checked}, {"stays", "closesUnitAbove", "moves", "staysNoExaminedGoal"})
        self.assertEqual(len({case for case, _ in checked}), 4)

    def test_a_unit_bound_by_a_learning_material_takes_no_moved_task(self):
        goals = catalog(g1="goal", g2="goal", one=[], twice=[])
        goals["one"]["requires"], goals["twice"]["requires"] = ["g1"], ["g2"]
        roots = structure("root", structure("part", structure("a", *entries("g1")), structure("b", *entries("g2")),
                                            structure("exercises", *entries("one", "twice")),
                                            structure("more", *entries("twice"))))
        sections = dashboard.sections_of({"rootNodes": [roots]}, goals)
        dashboard.place_tasks(sections, goals, {"a"})
        self.assertEqual({s.id: s.own for s in sections}["a"], {"g1"})  # the reviewed cut stays as it is
        self.assertEqual({s.id: s.closes for s in sections}["exercises"], {"one"})  # `one` closes `part` instead
        self.assertEqual({s.id: s.own for s in sections}["b"], {"g2"})  # a task the view places twice stays

        store = Files()
        store.add(dashboard.MATERIALS, {"materials": ["DE/Gymnasium/materials/x/a.json"]})
        store.add(dashboard.GYMNASIUM + "materials/x/a.json", {"unit": {"compositionNodeId": "a", "viewIds": ["v1", "v2"]}})
        self.assertEqual(dashboard.bound_units(store.files, store), {"v1": {"a"}, "v2": {"a"}})

    def test_the_task_rule_counts_only_from_the_commit_that_carries_it(self):
        store, goals = Files(), catalog(g1="goal", t1=[])
        goals["t1"]["requires"] = ["g1"]
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        store.add(dashboard.GYMNASIUM + "composition-views/x/one.view.json", {
            "scope": {"jurisdiction": "DE-BY", "stage": "SekII"},
            "rootNodes": [structure("root", structure("a", *entries("g1")), structure("exercises", *entries("t1")))]})
        config = {"catalog": "X", "views": "x", "ledger": "x", "mapping": []}
        self.assertEqual(dashboard.measure_subject(config, store.files, store, "rule.md", "tasks.ts")["DE-BY/all"]["placed"], [0, 1])
        store.add("tasks.ts", None)
        self.assertEqual(dashboard.measure_subject(config, store.files, store, "rule.md", "tasks.ts")["DE-BY/all"]["placed"], [1, 1])

    def test_openings_labels_and_promises_are_counted_per_unit(self):
        goals = catalog(o1="opening", g1="goal", g2="goal")
        counts, _ = count(goals, structure("root", structure("a", *entries("o1", "g1"), labelEn="A", learningUnit={"promise": "p"}),
                                           structure("b", *entries("g2"))))
        self.assertEqual(counts["openings"], [1, 2])
        self.assertEqual(counts["labels"], [1, 3])
        self.assertEqual(counts["promises"], [1, 3])

    def test_a_subject_counts_its_views_by_the_rule_and_one_place_in_the_land(self):
        store, goals = Files(), catalog(g1="goal", g2="goal")
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        for name, second in (("one", "b"), ("two", "c")):
            store.add(dashboard.GYMNASIUM + f"composition-views/x/{name}.view.json", {
                "scope": {"jurisdiction": "DE-BY", "stage": "SekII"},
                "rootNodes": [structure("root", structure("a", *entries("g1")), structure(second, *entries("g2")))]})
        config = {"catalog": "X", "views": "x", "ledger": "x", "mapping": []}
        before = dashboard.measure_subject(config, store.files, store, "rule.md")
        self.assertEqual(before["views/all"], {"views": [0, 2], "sections": [0, 6]})
        store.add("rule.md", None)
        after = dashboard.measure_subject(config, store.files, store, "rule.md")
        self.assertEqual(after["views/all"], {"views": [2, 2], "sections": [6, 6]})
        self.assertEqual(after["DE-BY/all"]["family"], [1, 2])  # g2 lies in `b` in one view and in `c` in the other
        store.documents[dashboard.GYMNASIUM + "composition-views/x/two.view.json"]["rootNodes"][0]["children"].append(
            structure("twice", *entries("g1")))
        again = dashboard.measure_subject(config, store.files, store, "rule.md")
        self.assertEqual(again["views/all"], {"views": [1, 2], "sections": [3, 7]})  # a target with two places converts nothing

    def test_a_land_and_stage_has_units_through_its_view_or_through_the_catalog_rule(self):
        store, goals = Files(), catalog(g1="goal")
        goals["g1"]["applicability"] = {"jurisdiction": list(dashboard.LANDS)}
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        views = dashboard.GYMNASIUM + "composition-views/x/"
        root = structure("root", structure("a", *entries("g1")))
        store.add(views + "by.view.json", {"scope": {"jurisdiction": "DE-BY", "stage": "SekII"}, "rootNodes": [root]})
        store.add(views + "de.view.json", {"scope": {"stage": "SekI"}, "rootNodes": [root]})  # for all Länder
        config, total = {"catalog": "X", "views": "x"}, 16 * 3

        def scopes():
            return dashboard.measure_subject(config, store.files, store, "units.md", "tasks.md", "catalog.md")["lands/all"]["scopes"]

        self.assertEqual(scopes(), [0, total])  # no rule yet
        store.add("units.md", None)
        self.assertEqual(scopes(), [17, total])  # the upper stage in Bavaria and the lower stage in all 16 Länder
        store.documents[views + "by.view.json"] = {"scope": {"jurisdiction": "DE-BY", "stage": "SekII"}, "rootNodes": [
            structure("root", structure("a", *entries("g1")), structure("twice", *entries("g1")))]}
        self.assertEqual(scopes(), [16, total])  # a target with two places converts nothing
        store.add("catalog.md", None)
        self.assertEqual(scopes(), [16, total])  # the Cockpit's half of the catalog rule alone counts nothing
        store.add(dashboard.CATALOG_RULE_BACKEND, None)
        self.assertEqual(scopes(), [47, total])  # with the backend's half it covers every scope without a view, and only those

    def test_a_subject_without_any_view_waits_for_the_catalog_rule(self):
        store, goals = Files(), catalog(g1="goal")
        goals["g1"]["applicability"] = {"jurisdiction": list(dashboard.LANDS)}
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        store.add("units.md", None)
        before = dashboard.measure_subject({"catalog": "X"}, store.files, store, "units.md", None, "catalog.md")
        self.assertEqual(before["views/all"], {"views": [0, 0], "sections": [0, 0]})
        self.assertEqual(before["lands/all"], {"scopes": [0, 48], "notApplicable": 0})
        self.assertEqual(dashboard.inputs({"catalog": "X"}, store.files, ("units.md",)), store.files)
        store.add("catalog.md", None)
        after = dashboard.measure_subject({"catalog": "X"}, store.files, store, "units.md", None, "catalog.md")
        self.assertEqual(after["lands/all"], {"scopes": [0, 48], "notApplicable": 0})  # the backend's half is missing
        store.add(dashboard.CATALOG_RULE_BACKEND, None)
        after = dashboard.measure_subject({"catalog": "X"}, store.files, store, "units.md", None, "catalog.md")
        self.assertEqual(after["lands/all"], {"scopes": [48, 48], "notApplicable": 0})

    def test_a_land_and_stage_without_the_subject_is_not_applicable(self):
        # The atoms name their Länder; a Land that none names and that has no view does not hold the subject (Chinese in
        # Baden-Württemberg); a retired atom names no Land. Each named Land holds all three stages.
        store, goals = Files(), catalog(g1="goal", g2="goal", g3="goal", old="goal")
        goals["g1"]["applicability"] = {"jurisdiction": ["DE-BE", "DE-HE"]}
        goals["g2"]["applicability"] = {"jurisdiction": "DE-HE"}
        goals["old"]["applicability"] = {"jurisdiction": ["DE-BW"]}
        goals["old"]["extendedData"] = {"applicabilityProjection": "excluded"}
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        views = dashboard.GYMNASIUM + "composition-views/x/"
        goals["g3"]["applicability"] = {"jurisdiction": ["DE-BY"]}
        store.add(views + "by.view.json", {"scope": {"jurisdiction": "DE-BY", "stage": "SekII"},
                                           "rootNodes": [structure("root", structure("a", *entries("g3")))]})
        store.add("units.md", None)

        def lands():
            return dashboard.measure_subject({"catalog": "X", "views": "x"}, store.files, store, "units.md", None, "catalog.md")["lands/all"]

        # Berlin, Hesse and Bavaria in three stages; only the upper stage of Bavaria has a view
        self.assertEqual(lands(), {"scopes": [1, 9], "notApplicable": 39})
        store.add("catalog.md", None)
        store.add(dashboard.CATALOG_RULE_BACKEND, None)
        self.assertEqual(lands(), {"scopes": [9, 9], "notApplicable": 39})


    def test_one_place_is_asked_inside_a_stage_and_of_the_authored_view(self):
        store, goals = Files(), catalog(g1="goal", g2="goal", t1=[])
        goals["t1"]["requires"] = ["g1", "g2"]
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        views = dashboard.GYMNASIUM + "composition-views/x/"

        def whole(*second):  # both stages; the Grundkurs leaves g2 out
            return structure("root", structure("year7", *entries("g1")), structure("q1", *entries(*second)),
                             structure("exercises", *entries("t1")))

        store.add(views + "gk.view.json", {"scope": {"jurisdiction": "DE-BY", "stage": "CrossStage", "courseProfile": "GK"},
                                           "rootNodes": [whole()]})
        store.add(views + "lk.view.json", {"scope": {"jurisdiction": "DE-BY", "stage": "CrossStage", "courseProfile": "LK"},
                                           "rootNodes": [whole("g2")]})
        # The view of the upper stage alone has no section of year 7 and gives g1 a place of its own.
        store.add(views + "upper.view.json", {"scope": {"jurisdiction": "DE-BY", "stage": "SekII", "courseProfile": "LK"},
                                              "rootNodes": [structure("root", structure("basics", *entries("g1")),
                                                                      structure("q1", *entries("g2")))]})
        store.add("tasks.ts", None)
        config = {"catalog": "X", "views": "x", "ledger": "x", "mapping": []}
        counts = dashboard.measure_subject(config, store.files, store, "rule.md", "tasks.ts")["DE-BY/all"]
        # The rule moves t1 to `year7` in the Grundkurs, which has g1 only, and leaves it in the Leistungskurs. That
        # is no difference: both views wrote it into `exercises`. The other stage is not compared at all.
        self.assertEqual(counts["family"], [3, 3])
        store.documents[views + "lk.view.json"]["rootNodes"] = [
            structure("root", structure("year8", *entries("g1")), structure("q1", *entries("g2")),
                      structure("exercises", *entries("t1")))]
        counts = dashboard.measure_subject(config, store.files, store, "rule.md", "tasks.ts")["DE-BY/all"]
        self.assertEqual(counts["family"], [2, 3])  # g1 lies in `year7` in one course and in `year8` in the other

    def test_the_g8_arrangement_is_no_difference_inside_the_land(self):
        store, goals = Files(), catalog(g1="goal", g2="goal")
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        for name, second, model in (("nine", "year7", "G9"), ("eight", "year6", "G8")):
            store.add(dashboard.GYMNASIUM + f"composition-views/x/{name}.view.json", {
                "scope": {"jurisdiction": "DE-HE", "stage": "SekI", "durationModel": model},
                "rootNodes": [structure("root", structure("a", *entries("g1")), structure(second, *entries("g2")))]})
        config = {"catalog": "X", "views": "x", "ledger": "x", "mapping": []}
        counts = dashboard.measure_subject(config, store.files, store, "rule.md")
        self.assertEqual(counts["DE-HE/all"]["family"], [2, 2])  # G8 teaches g2 a year earlier; that is its design

    def test_a_source_row_counts_only_for_the_goal_it_names(self):
        store, goals = Files(), catalog(g1="goal", g2="goal", g3="goal")
        goals["topic"] = {"id": "topic", "contains": ["g1", "g2"], "requires": []}
        store.add(dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json", {"landscapeId": "x", "goals": list(goals.values())})
        store.add(dashboard.GYMNASIUM + "composition-views/x/one.view.json", {
            "scope": {"jurisdiction": "DE-HE", "stage": "SekII"},
            "rootNodes": [structure("root", structure("a", *entries("g1", "g2", "g3")))]})
        store.add(dashboard.GYMNASIUM + "mapping/DE-HE/upper-secondary/he_x_source_extraction_to_canonical_x.review.json",
                  {"targetLandscapeId": "x", "decisions": [{"canonicalGoalIds": ["topic"]}, {"canonicalGoalIds": ["g1"]}]})
        config = {"catalog": "X", "views": "x", "ledger": "x", "mapping": []}
        counts = dashboard.measure_subject(config, store.files, store, "rule.md")
        self.assertEqual(counts["DE-HE/all"]["sources"], [1, 3])  # g1 is named; g2 only through its cluster

    def test_only_missing_coverage_falls_back_to_prerequisites(self):
        goals = catalog(g1="goal", g2="goal", task=[])
        goals["task"].update(nodeKind="exam", requires=["g1", "g2"])
        root = structure("root", *entries("g1", "g2", "task"))
        counts, _ = count(goals, root)
        self.assertEqual(counts["closing"], [0, 2])
        self.assertEqual(counts["tasked"], [1, 1])
        goals["task"]["examData"]["coveredGoalIds"] = ["g1"]
        self.assertEqual(count(goals, root)[0]["closing"], [1, 2])
        del goals["task"]["examData"]["coveredGoalIds"]
        self.assertEqual(count(goals, root)[0]["closing"], [2, 2])

    def test_a_closing_task_counts_only_inside_its_unit_or_the_one_above(self):
        goals = catalog(g1="goal", g2="goal", g3="goal", near=["g1"], above=["g2"], far=["g3"])
        counts, _ = count(goals, structure("root", structure("part", structure("a", *entries("g1", "near")),
                                                             structure("b", *entries("g2")), *entries("above")),
                                           structure("other", *entries("g3")), structure("exercises", *entries("far"))))
        self.assertEqual(counts["closing"], [2, 3])

    def test_preparations_and_goals_of_the_other_course_are_no_targets(self):
        goals = catalog(g1="goal", g2="goal", g3="goal")
        goals["g2"]["tags"] = ["LK"]
        _, sections = count(goals, structure("root", *entries("g1", "g2"), *entries("g3", projectionRole="prerequisiteOnly")),
                            profile="GK")
        self.assertEqual(sections[0].own, {"g1"})

    def test_an_entry_that_names_a_goal_decides_over_the_subtree_above_it(self):
        # As 74a32716 in the Hessian upper stage: the subtree of the topic makes the task a target, a direct entry as a
        # preparation beside it overrides that. The backend gives no such task; it is no task of any unit.
        goals = catalog(g1="goal", g2="goal", t1=["g1"])
        goals["t1"]["requires"] = ["g1"]
        goals["topic"] = {"id": "topic", "contains": ["g1", "g2", "t1"], "requires": []}
        subtree = {"kind": "canonicalSubtree", "goalId": "topic"}
        before, sections = count(goals, structure("root", structure("a", subtree)))
        self.assertEqual((sections[-1].own, before["placed"]), ({"g1", "g2", "t1"}, [1, 1]))
        after, sections = count(goals, structure("root", structure("a", subtree)),
                                *entries("t1", "g2", projectionRole="prerequisiteOnly"))
        self.assertEqual((sections[-1].own, sections.root.own, after["placed"]), ({"g1"}, set(), [0, 0]))
        # The other way round: a direct target entry beats a preparation subtree.
        prepared = {**subtree, "projectionRole": "prerequisiteOnly"}
        self.assertEqual(count(goals, structure("root", structure("a", prepared, *entries("g2"))))[1][-1].own, {"g2"})

    def test_the_nearer_of_two_subtrees_decides_and_a_tie_goes_to_the_target(self):
        goals = catalog(g0="goal", g1="goal")
        goals["outer"] = {"id": "outer", "contains": ["inner", "g0"], "requires": []}
        goals["inner"] = {"id": "inner", "contains": ["g1"], "requires": []}
        goals["other"] = {"id": "other", "contains": ["g1"], "requires": []}  # g1 lies below two clusters

        def targets(*nodes):
            return dashboard.regular_targets(list(nodes), goals) & {"g0", "g1"}

        def tree(goal_id, role="target"):
            return {"kind": "canonicalSubtree", "goalId": goal_id, "projectionRole": role}
        self.assertEqual(targets(tree("outer", "prerequisiteOnly"), tree("inner")), {"g1"})
        self.assertEqual(targets(tree("outer"), tree("inner", "prerequisiteOnly")), {"g0"})
        self.assertEqual(targets(tree("other", "prerequisiteOnly"), tree("inner")), {"g1"})  # both one step away
        self.assertEqual(targets(tree("inner"), tree("other", "prerequisiteOnly")), {"g1"})  # the order does not matter

    def test_an_entry_of_a_cluster_reaches_the_goals_below_it_as_a_subtree(self):
        goals = catalog(g1="goal", g2="goal")
        goals["topic"] = {"id": "topic", "contains": ["g1", "g2"], "requires": []}
        goals["field"] = {"id": "field", "contains": ["topic"], "requires": []}
        outer = {"kind": "canonicalSubtree", "goalId": "field"}
        entry = {"kind": "goalEntry", "goalId": "topic"}
        # The entry of the cluster is one step nearer to g1 and g2 than the subtree of the field above it.
        self.assertEqual(dashboard.regular_targets([outer, {**entry, "projectionRole": "prerequisiteOnly"}], goals) & {"g1", "g2"},
                         set())
        self.assertEqual(dashboard.regular_targets([{**outer, "projectionRole": "prerequisiteOnly"}, entry], goals) & {"g1", "g2"},
                         {"g1", "g2"})

    def test_a_subtree_reaches_a_goal_by_its_shortest_path(self):
        goals = catalog(g1="goal")
        goals["outer"] = {"id": "outer", "contains": ["inner", "g1"], "requires": []}  # g1 one and two steps below
        goals["inner"] = {"id": "inner", "contains": ["g1"], "requires": []}
        goals["side"] = {"id": "side", "contains": ["middle"], "requires": []}  # g1 two steps below
        goals["middle"] = {"id": "middle", "contains": ["g1"], "requires": []}
        nodes = [{"kind": "canonicalSubtree", "goalId": "outer", "projectionRole": "prerequisiteOnly"},
                 {"kind": "canonicalSubtree", "goalId": "side"}]
        # One step from the preparation beats two from the target; by the longer path it would be a tie, which the
        # target wins.
        self.assertNotIn("g1", dashboard.regular_targets(nodes, goals))

    def test_a_goal_of_another_land_or_duration_is_no_target_of_the_view(self):
        goals = catalog(here="goal", there="goal", both="goal", anywhere="goal", eight="goal")
        goals["here"]["applicability"] = {"jurisdiction": ["DE-HE"]}
        goals["there"]["applicability"] = {"jurisdiction": ["DE-BY"]}  # another Land only, as 45b3a745 (Baden-Württemberg)
        goals["both"]["applicability"] = {"jurisdiction": ["DE-BY", "DE-HE"], "durationModel": ["G8", "G9"]}
        goals["eight"]["applicability"] = {"durationModel": ["G8"]}
        root = structure("root", structure("a", *entries(*goals)))

        def own(**scope):
            return dashboard.sections_of({"scope": scope, "rootNodes": [root]}, goals)[-1].own

        self.assertEqual(own(jurisdiction="DE-HE", durationModel="G9"), {"here", "both", "anywhere"})
        self.assertEqual(own(jurisdiction="DE-BY", durationModel="G8"), {"there", "both", "anywhere", "eight"})

    def test_a_view_filters_only_by_what_its_scope_names(self):
        goals = catalog(there="goal", eight="goal")
        goals["there"]["applicability"] = {"jurisdiction": ["DE-BY"]}
        goals["eight"]["applicability"] = {"durationModel": ["G8"]}
        root = structure("root", structure("a", *entries("there", "eight")))

        def own(**scope):
            return dashboard.sections_of({"scope": scope, "rootNodes": [root]}, goals)[-1].own

        self.assertEqual(own(jurisdiction="DE-HE"), {"eight"})  # a view without a duration model keeps every duration
        self.assertEqual(own(durationModel="G9"), {"there"})  # a view for all Länder keeps every Land
        self.assertEqual(own(), {"there", "eight"})

    def test_a_source_of_the_land_admits_a_goal_and_a_goal_without_land_or_source_applies_nowhere(self):
        store = Files()
        store.add(dashboard.SOURCE_LANDSCAPES, {"entries": [{"landscapeId": "by", "jurisdiction": "DE-BY"},
                                                            {"landscapeId": "ni", "jurisdiction": "DE-NI"},
                                                            {"landscapeId": "he", "jurisdiction": "DE-HE"}]})
        store.add(dashboard.PROVENANCE, {"landscapes": [{"landscapeId": "x", "goalProvenance": {
            "g1": {"sourceLandscapeId": "by"}, "g2": {"sourceLandscapeId": "by"}}}]})
        mapping = {"version": "1.0", "sourceLandscapeId": "he", "targetLandscapeId": "x",
                   "mappings": [{"legacyGoalId": "s1", "canonicalGoalId": "g4", "matchType": "exact"}]}
        store.add(dashboard.GYMNASIUM + "mapping/DE-HE/upper-secondary/he_x.json", mapping)
        store.add(dashboard.GYMNASIUM + "mapping/DE-HE/upper-secondary/quality/he_x_old.json",  # evidence, no input
                  {**mapping, "mappings": [{"legacyGoalId": "s1", "canonicalGoalId": "g5", "matchType": "exact"}]})
        store.add(dashboard.GYMNASIUM + "mapping/DE-HE/upper-secondary/he_x.review.json",
                  {"targetLandscapeId": "x", "decisions": [{"canonicalGoalIds": ["g5"]}]})
        goals = catalog(g1="goal", g2="goal", g3="goal", g4="goal", g5="goal", nameless="goal")
        for goal in goals.values():
            goal["applicability"] = {"jurisdiction": ["DE-BW"]}  # as 2f8a3a90, which a Bavarian source names
        goals["nameless"]["applicability"] = {}
        goals["g2"]["extendedData"] = {"provenance": {"sourceLandscapeId": "ni"}}  # the catalog overrides the registry
        goals["g3"]["extendedData"] = {"provenance": {"additionalSourceLandscapeIds": ["he"]}}
        goals["topic"] = {"id": "topic", "contains": ["g4"], "requires": []}
        covered = dashboard.covered_lands(goals, dashboard.sources_of_goals(store.files, store))
        self.assertEqual(covered, {"g1": ["DE-BY"], "g2": ["DE-NI"], "g3": ["DE-HE"], "g4": ["DE-HE"], "topic": ["DE-HE"]})
        root = structure("root", structure("a", *entries("g1", "g2", "g3", "g4", "g5", "nameless")))

        def own(**scope):
            return dashboard.sections_of({"scope": scope, "rootNodes": [root]}, goals, covered)[-1].own

        self.assertEqual(own(jurisdiction="DE-BY"), {"g1"})
        self.assertEqual(own(jurisdiction="DE-HE"), {"g3", "g4"})
        self.assertEqual(own(jurisdiction="DE-BW"), {"g1", "g2", "g3", "g4", "g5"})  # a goal without a Land applies in none
        self.assertEqual(own(), set(goals) - {"topic"})  # a view for all Länder keeps it
        # Without the sources (the unit review report) a goal that names no Land is kept: only they could tell.
        unread = dashboard.sections_of({"scope": {"jurisdiction": "DE-BW"}, "rootNodes": [root]}, goals)[-1].own
        self.assertEqual(unread, {"g1", "g2", "g3", "g4", "g5", "nameless"})

    def test_the_bavarian_view_of_mathematics_decides_the_course(self):
        # LearnerService lifts the course filter for the Mathematics goals of a Bavarian learner, also where a goal of
        # another subject requires them.
        goals = catalog(basic="goal", advanced="goal", t1=[])
        goals["advanced"]["tags"], goals["t1"]["requires"] = ["LK"], ["external"]
        lookup = {**goals, "external": {"id": "external", "contains": [], "tags": ["LK"], "landscapeId": dashboard.MATHEMATICS}}
        root = structure("root", structure("a", *entries("basic", "advanced", "t1")))

        def own(landscape, land):
            view = {"landscapeId": landscape, "scope": {"jurisdiction": land, "courseProfile": "GK"}, "rootNodes": [root]}
            sections = dashboard.sections_of(view, goals)
            return sections[-1].own, dashboard.beyond_course(sections, goals, lookup)

        self.assertEqual(own(dashboard.MATHEMATICS, "DE-BY"), ({"basic", "advanced", "t1"}, set()))
        self.assertEqual(own(dashboard.MATHEMATICS, "DE-HE"), ({"basic", "t1"}, {"t1"}))
        self.assertEqual(own("physics", "DE-BY"), ({"basic", "t1"}, set()))  # the required Mathematics goal is offered
        self.assertEqual(own("physics", "DE-HE"), ({"basic", "t1"}, {"t1"}))

    def test_a_requirement_of_another_land_is_no_content_of_the_other_course(self):
        goals = catalog(bavarian="goal", advanced="goal", t1=[], t2=[])
        goals["bavarian"]["applicability"] = {"jurisdiction": ["DE-BY"]}  # no target in Hesse, but no course of its own
        goals["advanced"]["tags"] = ["LK"]
        goals["t1"]["requires"], goals["t2"]["requires"] = ["bavarian"], ["advanced"]
        sections = dashboard.sections_of({"scope": {"jurisdiction": "DE-HE", "courseProfile": "GK"},
                                          "rootNodes": [structure("root", structure("a", *entries(*goals)))]}, goals)
        self.assertEqual(sections[-1].own, {"t1", "t2"})
        self.assertEqual(dashboard.beyond_course(sections, goals), {"t2"})

    def test_parts_are_the_sections_below_the_last_common_one(self):
        goals = catalog(**{f"g{i}": "goal" for i in range(10)})
        _, sections = count(goals, structure("subject", structure("stage", structure("q1", *entries("g0", "g1", "g2", "g3")),
                                                                  structure("q2", *entries("g4", "g5", "g6", "g7", "g8"))),
                                             structure("single", *entries("g9"))))
        self.assertEqual([part.id for part in dashboard.parts_of(sections, goals)], ["q1", "q2"])


class PaceAndEta(unittest.TestCase):
    def log(self, *steps):
        """One course of two tasks; each step is (time, done of a, done of b, openings)."""
        return [{"time": when, "counts": {"physik": {
            "catalog/all": {}, "x/a": {"units": [a, 20]}, "x/b": {"units": [b, 20]}, "y/all": {"units": [0, 10]}}}}
            for when, a, b in steps]

    def plan(self, **second):
        def task(scope):
            return {"id": scope, "label": scope, "subject": "physik", "scopes": [scope], "kinds": ["units"]}
        return {"subjects": {"physik": {}}, "goalKinds": [], "kinds": {"units": {}},
                "phases": [{"id": "one", "label": "One", "tasks": [task("x/a"), task("x/b")]},
                           {"id": "two", "label": "Two", "tasks": [task("y/all")], **second}]}

    def test_pace_counts_working_days_and_pauses(self):
        points = [(at(1), 0, 99), (at(2), 8, 99), (at(3), 12, 99)]
        rate = dashboard.pace([points], at(6, 0))
        self.assertEqual(rate["early"], 6)  # 12 items on 2 and 3 December
        self.assertAlmostEqual(rate["late"], 12 / 4.25)  # 2 December until the first hours of 6 December

    def test_a_side_effect_is_no_pace(self):
        self.assertIsNone(dashboard.pace([[(at(1), 0, 99), (at(2), 50, 99)]], at(3)))  # one day only
        self.assertIsNone(dashboard.pace([[(at(1), 0, 99), (at(2), 3, 99), (at(3), 6, 99)]], at(3)))  # few items

    def test_open_work_queues_in_the_order_of_the_plan(self):
        log = self.log((at(1), 0, 0), (at(2), 5, 0), (at(3), 10, 0))
        now = at(4, 0)
        (one, two), rates = dashboard.forecast(log, self.plan(), now)
        self.assertEqual(rates["units"]["early"], 5)
        self.assertEqual([task["days"]["early"] for task in one["tasks"]], [2, 6])
        self.assertAlmostEqual(one["eta"]["early"], now + 6 * DAY)
        self.assertAlmostEqual(two["eta"]["early"], now + 8 * DAY)  # it starts when the first phase is finished

    def test_a_phase_that_ends_with_one_package_holds_nothing_up(self):
        log = self.log((at(1), 0, 0), (at(2), 5, 0), (at(3), 10, 0))
        for entry in log:
            entry["counts"]["physik"]["views/all"] = {"views": [0, 3]}
        plan, now = self.plan(), at(4, 0)
        plan["kinds"]["views"] = {}
        plan["phases"].insert(0, {"id": "zero", "label": "Zero", "atOnce": True, "tasks": [
            {"id": "z", "label": "z", "subject": "physik", "scopes": ["views/all"], "kinds": ["views"]}]})
        zero, one, _ = dashboard.forecast(log, plan, now)[0]
        self.assertIsNone(zero["eta"])
        self.assertTrue(zero["atOnce"] and zero["tasks"][0]["rows"][0]["atOnce"])
        self.assertAlmostEqual(one["eta"]["early"], now + 6 * DAY)  # forecast from today, not after the package

    def test_a_phase_with_its_own_pace_counts_only_what_moved_after_it_began(self):
        def entry(when, first, second):
            return {"time": when, "counts": {"physik": {"x/a": {"units": [first, 10]}, "y/all": {"other": [second, 100]}}}}

        def task(scope, kind):
            return {"id": scope, "label": scope, "subject": "physik", "scopes": [scope], "kinds": [kind]}
        plan = {"subjects": {"physik": {}}, "goalKinds": [], "kinds": {"units": {}, "other": {}}, "phases": [
            {"id": "one", "label": "One", "tasks": [task("x/a", "units")]},
            {"id": "two", "label": "Two", "ownPace": True, "tasks": [task("y/all", "other")]}]}
        early = [entry(at(1), 0, 0), entry(at(2), 5, 20), entry(at(3), 8, 40)]
        two = dashboard.forecast(early, plan, at(4, 0))[0][1]  # the first phase is open: 40 items were a side effect
        self.assertIsNone(two["days"])
        self.assertEqual(two["unknown"], ["other"])
        late = [*early, entry(at(4), 10, 40), entry(at(5), 10, 50), entry(at(6), 10, 60)]
        two = dashboard.forecast(late, plan, at(7, 0))[0][1]  # begun on 4 December, 20 items on the two days after
        self.assertEqual(two["days"]["early"], 4)

    def test_a_kind_that_a_rule_moved_counts_only_what_moved_after_the_rules(self):
        def entry(when, views, closing):
            return {"time": when, "counts": {"physik": {"views/all": {"views": [views, 1]}, "x/a": {"closing": [closing, 600]}}}}

        def task(scope, kind):
            return {"id": scope, "label": scope, "subject": "physik", "scopes": [scope], "kinds": [kind]}
        plan = {"subjects": {"physik": {}}, "goalKinds": [], "kinds": {"views": {}, "closing": {"sinceRules": True}}, "phases": [
            {"id": "one", "label": "One", "atOnce": True, "tasks": [task("views/all", "views")]},
            {"id": "three", "label": "Three", "tasks": [task("x/a", "closing")]}]}
        # Authors write 10 closing tasks on each of two days; on 3 December the rule gives 500 goals a task at once.
        log = [entry(at(1), 0, 0), entry(at(2), 0, 10), entry(at(3), 1, 510)]
        three = dashboard.forecast(log, plan, at(4, 0))[0][1]
        self.assertEqual((three["days"], three["unknown"]), (None, ["closing"]))  # nothing moved after the rule yet
        log += [entry(at(4), 1, 520), entry(at(5), 1, 530)]
        three = dashboard.forecast(log, plan, at(6, 0))[0][1]
        self.assertEqual(three["days"]["early"], 7)  # 70 open at 10 a day, not at the 130 a day that the rule's day suggests
        del plan["kinds"]["closing"]["sinceRules"]
        self.assertLess(dashboard.forecast(log, plan, at(6, 0))[0][1]["days"]["early"], 1)

    def test_a_kind_that_names_its_rule_counts_only_what_moved_after_the_first_commit_with_its_marker(self):
        def entry(when, done, *rules):
            return {"time": when, "rules": list(rules),
                    "counts": {"physik": {"views/all": {"views": [1, 1]}, "x/a": {"incourse": [done, 200]}}}}

        def task(scope, kind):
            return {"id": scope, "label": scope, "subject": "physik", "scopes": [scope], "kinds": [kind]}
        plan = {"subjects": {"physik": {}}, "goalKinds": [], "phases": [
            {"id": "one", "label": "One", "atOnce": True, "tasks": [task("views/all", "views")]},
            {"id": "two", "label": "Two", "ownPace": True, "tasks": [task("x/a", "incourse")]}],
            "kinds": {"views": {}, "incourse": {"byOpen": True, "sinceRule": "courseRule"}}}
        # Before the rule is on main everything that moved was work: 5 and 10 on two days.
        before = [entry(at(1), 100), entry(at(2), 105), entry(at(3), 115)]
        self.assertAlmostEqual(dashboard.forecast(before, plan, at(4, 0))[0][1]["days"]["early"], 85 / 7.5)
        # On 3 December the rule takes 40 tasks out of the open count at once; then 5 a day are done.
        log = [entry(at(1), 100), entry(at(2), 105), entry(at(3), 145, "courseRule"),
               *(entry(at(day), 145 + 5 * (day - 3), "courseRule") for day in (4, 5, 6))]
        two = dashboard.forecast(log, plan, at(7, 0))[0][1]
        self.assertEqual(two["tasks"][0]["rows"][0]["open"], 40)
        self.assertEqual(two["days"]["early"], 8)  # 40 open at 5 a day, not at the 12 a day that the rule's day suggests
        del plan["kinds"]["incourse"]["sinceRule"]
        self.assertLess(dashboard.forecast(log, plan, at(7, 0))[0][1]["days"]["early"], 4)

    def test_a_cut_is_one_step_whatever_number_of_units_it_leaves(self):
        def entry(when, fitting, units):
            return {"time": when, "counts": {"physik": {"x/a": {"sized": [fitting, units]}}}}
        plan = {"subjects": {"physik": {}}, "goalKinds": [], "kinds": {"sized": {"byOpen": True}}, "phases": [
            {"id": "two", "label": "Two", "tasks": [{"id": "t", "label": "T", "subject": "physik", "scopes": ["x/a"], "kinds": ["sized"]}]}]}
        # 30 of 60 units are above 8 goals. Each day five of them are cut into four fitting units each.
        log = [entry(at(1), 30, 60), entry(at(2), 50, 75), entry(at(3), 70, 90)]
        two, rates = dashboard.forecast(log, plan, at(4, 0))
        self.assertEqual(rates["sized"]["early"], 5)  # five units a day stop being too large; twenty a day begin to fit
        self.assertEqual(two[0]["days"]["early"], 4)  # 20 are still open
        del plan["kinds"]["sized"]["byOpen"]
        self.assertEqual(dashboard.forecast(log, plan, at(4, 0))[0][0]["days"]["early"], 1)  # the date that was too good

    def test_the_last_seven_days_of_a_kind_by_open_count_what_is_open_no_longer(self):
        def entry(when, done, total):
            return {"time": when, "counts": {"physik": {"x/a": {"incourse": [done, total]}, "x/b": {"family": [done, total]}}}}

        def task(kind):
            return {"id": kind, "label": kind, "subject": "physik", "scopes": ["x/a" if kind == "incourse" else "x/b"],
                    "kinds": [kind]}
        plan = {"subjects": {"physik": {}}, "goalKinds": [], "kinds": {"incourse": {"byOpen": True}, "family": {}},
                "phases": [{"id": "two", "label": "Two", "tasks": [task("incourse"), task("family")]}]}

        def week(log):
            return {task["id"]: task["rows"][0]["week"] for task in dashboard.forecast(log, plan, at(4, 0))[0][0]["tasks"]}

        log = [entry(at(1), 9, 10), entry(at(2), 10, 11)]
        self.assertEqual(week(log), {"incourse": 0, "family": 1})  # one is still open: a new good goal is no step
        log.append(entry(at(3), 11, 11))
        self.assertEqual(week(log), {"incourse": 1, "family": 2})

    def test_a_pace_carries_only_ten_times_what_it_was_measured_on(self):
        log = self.log((at(1), 0, 0), (at(2), 5, 0), (at(3), 10, 0))  # 10 items measured at 5 a day
        for entry in log:
            entry["counts"]["physik"]["y/all"] = {"units": [0, 80]}
        (one, two), _ = dashboard.forecast(log, self.plan(), at(4, 0))
        self.assertEqual(two["tasks"][0]["rows"][0]["days"]["early"], 16)  # 80 open: within ten times the 10 measured
        for entry in log:
            entry["counts"]["physik"]["x/b"] = {"units": [0, 100]}
        (one, two), _ = dashboard.forecast(log, self.plan(), at(4, 0))
        first, second = (task["rows"][0] for task in one["tasks"])
        self.assertEqual(first["days"]["early"], 2)  # the 10 open of the first task are forecast
        self.assertNotIn("days", second)  # 110 open up to here: thirty openings say nothing about two thousand
        self.assertEqual(second["beyond"], {"measured": 10, "ahead": 110})
        self.assertEqual(one["tasks"][1]["unknown"], ["units"])
        self.assertAlmostEqual(one["eta"]["early"], at(4, 0) + 2 * DAY)  # the date of what can be forecast, marked as partial
        self.assertEqual(one["unknown"], ["units"])
        self.assertEqual(two["tasks"][0]["rows"][0]["days"]["early"], 16)  # a new phase is a new queue ...
        self.assertTrue(two["waits"] is False and two["eta"])  # ... that starts when the forecast part before it ends

    def test_a_scope_pattern_takes_every_land_but_the_excepted_one(self):
        log = [{"time": at(1), "counts": {"physik": dict.fromkeys(
            ("DE-HE/all", "DE-BY/all", "DE/all", "DE-HE/SekII", "DE-HE/SekII/all", "catalog/all"), {})}}]
        plan = {"phases": [{"id": "p", "label": "P", "tasks": [{
            "id": "t", "label": "T", "subject": "physik", "scopes": ["DE*/all"], "except": ["DE-HE/all"], "kinds": []}]}]}
        self.assertEqual(dashboard.expand(log, plan)[0]["tasks"][0]["scopes"], ["DE-BY/all", "DE/all"])

    def test_finished_work_is_ticked_off(self):
        log = self.log((at(1), 0, 0), (at(2), 10, 10), (at(3), 20, 20))
        one = dashboard.forecast(log, self.plan(), at(4))[0][0]
        self.assertTrue(one["finished"])
        self.assertEqual(one["share"], 1)

    def test_a_task_with_nothing_to_count_yet_is_open_and_no_share_of_its_phase(self):
        plan = self.plan()
        plan["phases"][0]["tasks"].append({"id": "later", "label": "Later", "subject": "physik",
                                           "scopes": ["findings/all"], "kinds": ["units"]})
        one = dashboard.forecast(self.log((at(1), 0, 0), (at(2), 10, 10), (at(3), 20, 20)), plan, at(4))[0][0]
        later = one["tasks"][-1]
        self.assertEqual((later["rows"], later["finished"], later["share"]), ([], False, 0))
        self.assertFalse(one["finished"])  # its list is still to come
        self.assertEqual(one["share"], 1)  # ... and until then the phase shows what can be counted

    def test_open_counts_get_the_largest_open_number_as_total(self):
        self.assertEqual(dashboard.with_baselines([(1, -4, 0), (2, -7, 0), (3, 0, 0)]), [(1, 3, 7), (2, 0, 7), (3, 7, 7)])


class Commit:
    """Stands in for the reader of a commit's files: path -> bytes, or a value that is written as JSON."""

    def __init__(self, **files):
        self.files = files

    def read(self, name):
        value = self.files.get(name.split(":", 1)[1])
        return value if value is None or isinstance(value, bytes) else json.dumps(value, ensure_ascii=False).encode()


class Findings(unittest.TestCase):
    REGISTER, CATALOG, REGISTRY = "register.jsonl", "catalog.json", "registry.json"

    def commit(self, image=b"old image", delivered=None, text="Alt", case="rejected", rows=None):
        link = {"type": "goal-visualization", "resourceType": "image", "role": "primary",
                "url": "/assets/goal-visualizations/physik/g1/g1.png"}
        goals = [{"id": "g1", "description": text, "descriptionEn": "Old", "resourceLinks": [link]},
                 {"id": "g2", "description": "Bleibt", "descriptionEn": "Stays"}]
        brief = {"id": "case-1", "prompt": case}
        base = {"catalogPath": self.CATALOG, "subject": "physik", "cohort": "listed42"}
        rejected = [
            {**base, "goalId": "g1", "kind": "image", "rejectedSha256": dashboard.digest(b"old image")},
            {**base, "goalId": "g1", "kind": "goalText",
             "rejectedSha256": dashboard.digest('{"description":"Alt","descriptionEn":"Old"}'.encode())},
            {**base, "goalId": "g2", "kind": "applicationCase", "caseId": "case-1", "registryPath": self.REGISTRY,
             "rejectedSha256": dashboard.digest('{"id":"case-1","prompt":"rejected"}'.encode())}]
        return Commit(**{
            self.REGISTER: "\n".join(json.dumps(row) for row in (rejected if rows is None else rows)).encode(),
            self.CATALOG: {"goals": goals},
            "app/public/assets/goal-visualizations/physik/g1/g1.png": image if delivered is None else delivered,
            dashboard.GYMNASIUM + "visualizations/physik/g1/g1.png": image,
            self.REGISTRY: {"subjects": [{"subject": "physik", "positiveEvidenceConfigPaths": ["a.json", "b.json"]}]},
            "a.json": {"scope": {"goalIds": ["g2"]}, "reviewPath": "a.jsonl"},
            "b.json": {"scope": {"goalIds": ["g1"]}, "reviewPath": "b.jsonl"},
            "a.jsonl": json.dumps({"goalId": "g2", "profile": {"applicationCaseBriefs": [brief]}}).encode()})

    def count(self, commit):
        return dashboard.measure_findings("c0ffee", self.REGISTER, {}, commit)

    def test_a_finding_is_open_while_the_rejected_content_is_active(self):
        self.assertEqual(self.count(self.commit()), {"physik": {"corrected": [0, 2]}})
        self.assertEqual(self.count(self.commit(case="new")), {"physik": {"corrected": [1, 2]}})

    def test_a_goal_is_done_when_all_its_findings_are(self):
        self.assertEqual(self.count(self.commit(image=b"new image"))["physik"]["corrected"], [0, 2])
        self.assertEqual(self.count(self.commit(image=b"new image", text="Neu"))["physik"]["corrected"], [1, 2])
        self.assertEqual(self.count(self.commit(image=b"new image", text="Neu", case="new")),
                         {"physik": {"corrected": [2, 2]}})

    def test_a_commit_without_the_register_counts_no_findings(self):
        self.assertEqual(dashboard.measure_findings("c0ffee", "other.jsonl", {}, self.commit()), {})

    def test_a_finding_that_cannot_be_read_stops_the_run(self):
        with self.assertRaises(SystemExit):  # the delivered copy differs from the copy in the catalog
            self.count(self.commit(image=b"new image", delivered=b"old image"))
        unknown = [{"catalogPath": self.CATALOG, "subject": "physik", "goalId": "g9", "kind": "goalText",
                    "rejectedSha256": "sha256:0"}]
        with self.assertRaises(SystemExit):
            self.count(self.commit(rows=unknown))

    def test_content_is_written_as_the_evidence_tools_write_it(self):
        value = {"b": [1, 2.0, True, None], "aB": "ä/\"\n", "aa": {"Z": 1, "z": 2}, "a": 1.5, "a1": 0, "a_b": 0}
        self.assertEqual(dashboard.stable(value),  # the order of JavaScript's `localeCompare`
                         '{"a":1.5,"a_b":0,"a1":0,"aa":{"z":2,"Z":1},"aB":"ä/\\"\\n","b":[1,2,true,null]}')


class WorkflowStatus(unittest.TestCase):
    def setUp(self):
        self.push = {"head_sha": "abc", "head_branch": "main", "event": "push", "id": 41,
                     "status": "completed", "conclusion": "success"}
        self.pr = dict(self.push, event="pull_request", head_branch="feature", id=42,
                       path=".github/workflows/ci.yml", name="CI",
                       pull_requests=[{"number": 463, "base": {"ref": "main"}}])

    def status(self, runs, outcomes, pull=None, count=None, **changes):
        jobs = [dict({"head_sha": "abc", "run_id": 41 if pull is None else 42,
                      "status": "completed" if value else "in_progress", "conclusion": value}, **changes)
                for value in outcomes]
        read = Mock(side_effect=[{"workflow_runs": runs},
                                 {"total_count": len(jobs) if count is None else count, "jobs": jobs}])
        return flow.ci_status("abc", pull, read)

    def test_selects_the_matching_event_branch_sha_and_pr(self):
        noisy = [dict(self.push, event="schedule"), dict(self.push, head_sha="old"),
                 dict(self.push, head_branch="other"), self.pr]
        self.assertEqual(self.status(noisy, [])["status"], "missing")
        self.assertEqual(self.status(noisy, [], 464)["status"], "missing")
        self.assertEqual(self.status(noisy, ["success"], 463)["run"], 42)
        self.assertEqual(self.status(noisy + [self.push], ["success", "skipped"]),
                         {"status": "success", "run": 41, "passed": 1, "skipped": 1,
                          "failed": 0, "other": 0, "pending": 0})

    def test_failed_focus_job_overrides_successful_summary(self):
        row = self.status([self.pr], ["success", "failure", "skipped"], 463)
        self.assertEqual((row["status"], row["failed"]), ("failure", 1))

    def test_waiting_run_before_the_first_job_is_distinct_from_missing_data(self):
        run = dict(self.pr, status="pending", conclusion=None)
        self.assertEqual(self.status([run], [], 463), {"status": "queued", "run": 42, "additional": []})
        self.assertEqual(self.status([run], [], 463, count=1)["status"], "unavailable")

    def test_failed_job_is_linked_while_another_job_is_still_running(self):
        run = dict(self.pr, status="in_progress", conclusion=None)
        row = self.status([run], ["failure", None], 463, id=35, name="Curriculum integrated build")
        self.assertEqual((row["status"], row["pending"], row["failed"]), ("failure", 1, 1))
        self.assertEqual(row["failures"], [{"id": 35, "name": "Curriculum integrated build"}])

    def test_separate_pr_workflows_cannot_overwrite_ci_or_mask_a_failure(self):
        extra = dict(self.pr, id=43, path=".github/workflows/gemini.yml", name="Gemini", conclusion="failure")
        older = dict(extra, id=37, conclusion="success")
        unrelated = dict(extra, id=45, pull_requests=[{"number": 464, "base": {"ref": "main"}}])
        runs = [extra, self.pr, older, unrelated, dict(extra, id=46, head_sha="another")]
        row = self.status(runs, ["success"], 463)
        self.assertEqual((row["status"], row["run"], row["passed"], row["failed"]), ("success", 42, 1, 0))
        self.assertEqual(row["additional"], [{"name": "Gemini", "run": 43, "status": "failure"}])
        row = self.status([dict(extra, id=48, status="in_progress", conclusion=None), extra], [], 463)
        self.assertEqual((row["status"], row["additional"][0]["status"]), ("missing", "pending"))

    def test_no_success_for_pending_skipped_cancelled_or_missing_jobs(self):
        for jobs, expected in ((["success", None], "pending"), (["skipped"], "incomplete"),
                               (["success", "cancelled"], "incomplete"), ([], "unavailable")):
            with self.subTest(jobs=jobs):
                self.assertEqual(self.status([self.push], jobs)["status"], expected)
        for mismatch in ({"count": 101}, {"head_sha": "old"}, {"run_id": 12}):
            self.assertEqual(self.status([self.push], ["success"], **mismatch)["status"], "unavailable")

    def test_cli_reads_only_workflow_metadata_and_keeps_cli_errors_private(self):
        with patch.object(subprocess, "run") as call:
            call.return_value.stdout = b'{"workflow_runs":[]}'
            self.assertEqual(flow.ci_status("abc", read=flow.cli_actions), {"status": "missing"})
            self.assertEqual(call.call_args.args[0], [
                "gh", "api", "--hostname", "github.com", "--method", "GET",
                "repos/enpasos/skillpilot/actions/workflows/ci.yml/runs?head_sha=abc&event=push&per_page=100"])
            for failure in (subprocess.CalledProcessError(1, "gh", stderr=b"private"),
                            subprocess.TimeoutExpired("gh", 10), FileNotFoundError("gh")):
                call.side_effect = failure
                self.assertEqual(flow.ci_status("abc", read=flow.cli_actions), {"status": "unavailable"})

    def test_unavailable_api_is_separate_from_a_failed_workflow(self):
        for failure in (OSError("offline"), ValueError("invalid input"), KeyError("missing")):
            self.assertEqual(flow.ci_status("abc", read=Mock(side_effect=failure)), {"status": "unavailable"})


class LearningFlow(unittest.TestCase):
    """Two independent snapshots and a fixed workload, without a checkout or network."""

    def setUp(self):
        self.plan = {"dossierCommit": "scope", "dossier": "plan.md", "pilot": "pilot", "cases": [{"id": "A"}],
                     "branch": "refs/remotes/origin/feature", "pull": 463}
        self.blobs = {"scope:plan.md": """Fassung 1.6
| `MA2.13` | `MM1` |
| `S4.05` | `PM1` |
| 1 | `S1 → S2` | Anlass | `aaaaaaaa` → `bbbbbbbb` |
| 2 | `MA2.13` | Fall | `cccccccc` |
""".encode()}
        self.goal = "aaaaaaaa-0000-0000-0000-000000000001"
        self.exam = '{"taskContent":"Prüfe die Änderung","points":30}'.encode()
        self.path = "pilot/lc/task-correction.successor.actual.json"
        self.row = {"goalId": self.goal, "previousExamDataSha256": "1" * 64,
                    "currentExamDataSha256": hashlib.sha256(self.exam).hexdigest()}
        self.receipt = json.dumps({"rows": [self.row]}).encode()
        self.binding = {"goalId": self.goal, "frozenExamDataSha256": self.row["previousExamDataSha256"],
                        "currentExamDataSha256": self.row["currentExamDataSha256"],
                        "successorRecord": {"path": self.path, "sha256": hashlib.sha256(self.receipt).hexdigest()}}
        self.physics = {"id": self.goal, "examData": json.loads(self.exam)}
        self.math = {"id": "cccccccc", "requires": ["dddddddd"], "description": "Steigung", "descriptionEn": "Slope"}
        self.record = {"goalId": self.math["id"], "currentRequires": self.math["requires"], "previousRequires": [],
                       "currentText": {key: self.math[key] for key in ("description", "descriptionEn")}}
        payloads = [[self.goal, self.row["previousExamDataSha256"]]]
        for sha in ("main", "pr"):
            self.blobs[f"{sha}:{flow.FROZEN}"] = json.dumps({"scoredPhysicsPayloads": payloads}).encode()
            for subject, goals in (("MATHEMATIK", [self.math]), ("PHYSIK", [self.physics])):
                path = f"{flow.GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{subject}.de.json"
                self.blobs[f"{sha}:{path}"] = json.dumps({"goals": goals}).encode()

    def measure(self, head="pr", merged=False):
        reader = Mock()
        reader.read.side_effect = self.blobs.get

        def git(*args):
            if args[0] == "ls-tree":
                return b""
            if args[0] == "rev-parse":
                self.assertEqual(args[-1], self.plan["branch"] + "^{commit}")
                if head is None:
                    raise subprocess.CalledProcessError(1, args)
                return head.encode()
            self.assertEqual(args, ("merge-base", "--is-ancestor", head, "main"))
            if not merged:
                raise subprocess.CalledProcessError(1, args)
            return b""

        result = flow.learning_flow(self.plan, "main", git, lambda: reader)
        reader.close.assert_called_once_with()
        return result

    def test_only_the_pr_has_the_new_evidence_even_when_main_has_the_same_goals(self):
        self.blobs.update({
            "pr:pilot/math/mathematik-katalogaenderung.actual.json": json.dumps(self.record).encode(),
            "pr:" + self.path: self.receipt,
            "pr:" + flow.W1: json.dumps({"successors": [self.binding]}).encode(),
            "pr:pilot/fall-a.md": "### A1 · Steigung\n## Nur für die Auswertung\n| A1 | Wert | Rückfrage |".encode(),
            "pr:pilot/README.md": b"Report",
            "pr:docs/dev/stage-plan-management-summary.md": b"[PR](https://github.com/x/y/pull/463)",
        })
        result = self.measure()
        main, preview = result["main"], result["preview"]
        self.assertEqual((main["sha"], main["math"], main["physics"], main["cases"]), ("main", False, [], {"A": []}))
        self.assertEqual((preview["sha"], preview["math"], preview["physics"], preview["cases"]),
                         ("pr", True, ["aaaaaaaa"], {"A": ["A1"]}))
        for flag in ("hasReport", "hasDelivery"):
            self.assertFalse(main[flag])
            self.assertTrue(preview[flag])
        # A matching main index cannot make up for a missing binding in the PR.
        self.blobs["pr:" + flow.FROZEN] = b'{"scoredPhysicsPayloads":[]}'
        self.assertEqual(self.measure()["preview"]["physics"], [])

    def test_decisions_are_bound_to_matching_pairs_and_counterprobes(self):
        scope = {"transitionsById": {"C1": ["aaaaaaaa", "bbbbbbbb"], "C2": []},
                 "mergesById": {"cccccccc": "dddddddd"}}
        c = [{"id": name, "decision": decision, "summary": "Reviewed"} for name, decision in
             (("C1", "candidate"), ("C2", "order"))]
        pair = {"from": "cccccccc", "to": "dddddddd", "decision": "retain", "differingRoles": 12}
        records = {
            "annex-c/decisions.json": {"revision": "scope", "decisions": c + c},
            "annex-c/transitions.actual.json": {"revision": "scope", "transitions": {
                "C1": {"forward": [], "reverse": [], "trial": {"edits": ["aaaaaaaa>bbbbbbbb"]}},
                "C2": {"forward": ["x>y"], "reverse": []}}},
            "annex-d/comparisons.actual.json": {"source": "scope", "pairs": [pair, pair],
                                                "probes": [{"name": "redirect", "displaced": ["x"]}]},
        }

        def counts(revision="scope"):
            return flow.reviewed_pairs(scope, revision, records.get, ["cccccccc", "dddddddd"],
                                       ["aaaaaaaa", "bbbbbbbb"])

        self.assertEqual(counts(), {"transitions": 2, "candidates": 1, "retained": 1})
        self.assertEqual(sum(counts("another").values()), 0)
        pair["to"] = "cccccccc"
        scope["transitionsById"]["C1"].reverse()
        self.assertEqual(counts(), {"transitions": 1, "candidates": 0, "retained": 0})

    def test_math_task_needs_predecessor_and_current_bytes(self):
        before, after = {"value": 29.10}, {"value": 19.10}
        goal = "12345678"
        row = {"goalId": goal, "previousExamDataSha256": flow.exam_digest(before),
               "currentExamDataSha256": flow.exam_digest(after)}
        records = {"math/tasks/task-correction.successor.actual.json": {"rows": [row]},
                   "math/tasks/catalog-delta.actual.json": {"changes": [{**row, "previousExamData": before}]}}

        def measure(exam):
            return flow.mathematics_changes(lambda p: records.get(p, {}), {goal: {"examData": exam}})

        self.assertEqual(measure(after), [goal])
        self.assertEqual(measure(before), [])
        row["previousExamDataSha256"] = "f" * 64
        self.assertEqual(measure(after), [])

    def test_complex_changes_count_new_and_revised_goals_once_and_require_both_catalogs(self):
        def encoded(doc):
            return (json.dumps(doc, ensure_ascii=False, indent=2) + "\n").encode()

        base = {"goals": [{"id": "cluster", "contains": ["sum"]}, {"id": "sum", "requires": ["matrix"]}]}
        now = {"goals": [{"id": "cluster", "contains": ["axes", "sum"]},
                         {"id": "axes"}, {"id": "sum", "requires": ["axes"], "titleEn": "Add"}]}
        record = {"previousCatalogSha256WithoutLearningUnits": hashlib.sha256(encoded(base)).hexdigest(),
                  "currentCatalogSha256WithoutLearningUnits": hashlib.sha256(encoded(now)).hexdigest(),
                  "addedGoalIds": ["axes"], "changes": [
                      {"goalId": "cluster", "previous": {"contains": ["sum"]}, "addedFields": []},
                      {"goalId": "sum", "previous": {"requires": ["matrix"]}, "addedFields": ["titleEn"]}]}

        def measure():
            return flow.complex_changes({"complex": "example"}, lambda path: encoded(
                record if path == "example/view-catalog-delta.actual.json" else now))

        self.assertEqual(measure(), ["axes", "sum"])
        now["goals"][1]["title"] = "Achsen"
        self.assertEqual(measure(), [])
        del now["goals"][1]["title"]
        record["changes"][1]["previous"]["requires"] = ["other"]
        self.assertEqual(measure(), [])

    def test_complex_entry_keeps_the_reviewed_predecessor_and_rejects_an_unrelated_change(self):
        def encoded(goals):
            return (json.dumps({"goals": goals}, ensure_ascii=False, indent=2) + "\n").encode()

        def change(before, after):
            return json.dumps({
                "previousCatalogSha256WithoutLearningUnits": hashlib.sha256(encoded(before)).hexdigest(),
                "currentCatalogSha256WithoutLearningUnits": hashlib.sha256(encoded(after)).hexdigest(),
                "addedGoalIds": [after[-1]["id"]],
                "changes": [{"goalId": "parent", "previous": {"contains": before[0]["contains"]}, "addedFields": []}]
            }).encode()

        initial = [{"id": "parent", "contains": []}]
        prior = [{"id": "parent", "contains": ["axis"]}, {"id": "axis"}]
        current = [{"id": "parent", "contains": [flow.Q43_OPENING, "axis"]}, prior[1], {"id": flow.Q43_OPENING}]
        records = {"first/view-catalog-delta.actual.json": change(initial, prior),
                   "entry/view-catalog-delta.actual.json": change(prior, current)}
        plan = {"complex": "first", "complexEntry": "entry"}

        def measure():
            return flow.complex_changes(plan, lambda name: records.get(name, encoded(current)))

        self.assertEqual(measure(), ["axis", flow.Q43_OPENING[:8]])
        current[1]["title"] = "Unbelegte Änderung"
        self.assertEqual(measure(), [])

    def test_one_map_arrow_can_represent_several_pairs_and_recur_in_another_view(self):
        goals = {key: {"title": key.upper()} for key in ["a", "b", "c"]}
        goals["c"]["requires"] = ["a", "b"]
        row = {"pairs": [["b", "c"], ["a", "c"]], "counts": {"DE-HE": 2, "DE": 1}}
        regions = {"he": 2, "de": 1, "by": 0}
        self.assertEqual(flow.arrow_groups([row], regions, goals), [
            {"examples": [["C", "A", "c", "a"], ["C", "B", "c", "b"]],
             "counts": {"he": 2, "de": 1}, "total": 3}])
        self.assertIsNone(flow.arrow_groups([row, row], {"he": 4, "de": 2}, goals))
        self.assertIsNone(flow.arrow_groups([row], {"he": 1, "de": 2}, goals))
        goals["c"]["requires"].remove("a")
        self.assertIsNone(flow.arrow_groups([row], regions, goals))

    def test_card_scan_is_bound_to_profiles_release_rules_and_map_inputs(self):
        path = flow.GYM + "/memory-decks/course.de.json"
        files = {path: b"current"}
        record = {"boardInputsSha256": "views", "inputs": {path: hashlib.sha256(files[path]).hexdigest()},
                  "profiles": [{"subject": subject, "course": "GK", "name": name}
                               for subject in ("physik", "mathematik") for name in ("he", "by")],
                  "cards": [{"subject": "mathematik", "course": "GK", "card": "roots",
                             "before": ["he"], "after": []},
                            {"subject": "physik", "course": "GK", "card": "force",
                             "before": ["by", "he"], "after": ["by", "he"]}]}

        def measure():
            return flow.card_observations(record, "views", files.get)

        self.assertEqual(measure(), {"profiles": 4,
                                     "before": {"cards": 2, "total": 3, "physik": 2, "mathematik": 1},
                                     "after": {"cards": 1, "total": 2, "physik": 2}})
        self.assertIsNone(flow.card_observations(record, "other", files.get))
        record["cards"][0]["after"] = ["he", "he"]
        self.assertIsNone(measure())
        record["cards"][0]["after"] = ["sn"]
        self.assertIsNone(measure())
        record["cards"][0]["after"] = []
        record["cards"].append(record["cards"][0])
        self.assertIsNone(measure())
        record["cards"].pop()
        files[path] = b"changed"
        self.assertIsNone(measure())

    def test_map_counts_require_the_same_view_and_catalog_inputs(self):
        names = [f"{flow.GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{x}.de.json"
                 for x in ("MATHEMATIK", "PHYSIK", "CHEMIE")]
        views = ["b.view.json", "a.view.json"]
        files = {path: path.encode() for path in names + views}
        entries = [path.encode() + b"\0" + hashlib.sha256(files[path]).digest() for path in sorted(files)]
        record = {"inputsSha256": hashlib.sha256(b"".join(entries)).hexdigest(),
                  "regions": [{"jurisdiction": "DE-BY", "after": {"backflows": 3}}],
                  "before": {"backflows": 5}, "after": {"backflows": 3}}
        self.assertEqual(flow.board_counts(record, files.get, views),
                         {"backflows": 3, "prior": 5, "byRegion": {"by": 3}})
        self.assertIsNone(flow.board_counts(record, files.get, views[1:]))
        self.assertIsNone(flow.board_counts(record, files.get, views + ["new.view.json"]))
        files[names[-1]] = b"changed"
        self.assertIsNone(flow.board_counts(record, files.get, views))

    def test_board_measurement_is_bound_to_the_material_index_and_each_exercise(self):
        names = [f"{flow.GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{x}.de.json"
                 for x in ("MATHEMATIK", "PHYSIK", "CHEMIE")]
        files = {path: path.encode() for path in names}
        prior = hashlib.sha256(b"".join(p.encode() + b"\0" + hashlib.sha256(files[p]).digest()
                                        for p in sorted(files))).hexdigest()
        index = "curricula/unit-learning-materials.json"
        path = "DE/Gymnasium/materials/mathematik/intro.json"
        files[index] = json.dumps({"materials": [path]}).encode()
        files["curricula/" + path] = b"exercise"
        entries = [p.encode() + b"\0" + hashlib.sha256(files[p]).digest() for p in sorted(files)]
        counts = {"combinations": 2, "backflows": 1}
        record = {"inputsSha256": hashlib.sha256(b"".join(entries)).hexdigest(), "unitMaterials": True,
                  "regions": [{"jurisdiction": "DE-BY", "before": counts, "after": counts}],
                  "before": counts, "after": counts, "checkedLocations": 2, "diff": []}
        self.assertIsNotNone(flow.board_counts(record, files.get, []))
        folders = {"pilotExams": "current", "complex": "previous"}
        files["previous/boards.actual.json"] = json.dumps(
            dict(record, inputsSha256=prior, unitMaterials=False)).encode()
        self.assertIsNotNone(flow.current_boards(folders, files.get, [], {}))
        for bad in [{}, dict(record, checkedLocations=0), dict(record, unitMaterials=False),
                    dict(record, regions=[], after={"combinations": 2, "backflows": 0})]:
            files["current/boards.actual.json"] = json.dumps(bad).encode()
            self.assertIsNone(flow.current_boards(folders, files.get, [], {}))
        files["current/boards.actual.json"] = json.dumps(record).encode()
        self.assertIsNotNone(flow.current_boards(folders, files.get, [], {}))
        files["curricula/" + path] = b"changed"
        self.assertIsNone(flow.board_counts(record, files.get, []))
        self.assertIsNone(flow.current_boards(folders, files.get, [], {}))
        files["curricula/" + path] = b"exercise"
        files[index] = json.dumps({"materials": []}).encode()
        self.assertIsNone(flow.board_counts(record, files.get, []))

    def test_single_slit_updates_only_the_reviewed_sections_and_preserves_every_arrow(self):
        root = Path(__file__).resolve().parents[1]
        plan = json.loads((root / "scripts/config/progress-dashboard-plan.json").read_bytes())["learningFlow"]

        def boards(step):
            return json.loads((root / plan[step] / "boards.actual.json").read_bytes())

        record, pilot = boards("singleSlit"), boards("pilotExams")
        self.assertTrue(flow.same_pilot_locations(pilot, boards("complex")))
        self.assertTrue(flow.single_slit_locations(record, pilot))
        for bad in (dict(record, checkedLocations=349), dict(record, diff=[{"view": "de-de-gym-physics-gk"}]),
                    dict(record, arrowGroups=[]), dict(record, unitMaterials=False),
                    dict(record, after=dict(record["after"], diagnostics=0)),
                    dict(record, regions=record["regions"][:-1])):
            self.assertFalse(flow.single_slit_locations(bad, pilot))
        record["locationChanges"][0]["parents"][0]["before"].reverse()
        self.assertFalse(flow.single_slit_locations(record, pilot))

    def test_hessian_entry_requires_all_twelve_actual_scopes_and_a_comparable_baseline(self):
        root = Path(__file__).resolve().parents[1]
        plan = json.loads((root / "scripts/config/progress-dashboard-plan.json").read_bytes())["learningFlow"]
        previous = json.loads((root / plan["singleSlit"] / "boards.actual.json").read_bytes())
        pairs = [[f"de-he-gym-{suffix}".format(level) for level in ("gk", "lk")]
                 for suffix in ("math-{}", "math-{}-g8", "math-{}-g9", "sekii-math-{}")]
        views = [name for pair in pairs for name in pair]
        opening = flow.Q43_OPENING
        goals = {opening: {"semanticKind": "orientation", "requires": []}}
        path = "DE/Gymnasium/materials/mathematik/he-q4-complex-numbers.json"
        unit = {"compositionNodeId": "he-upper-4-q4-3-forms-arithmetic-equations",
                "viewIds": views, "orientationGoalId": opening}
        files = {"curricula/unit-learning-materials.json": json.dumps({"materials": [path]}),
                 "curricula/" + path: json.dumps({"unit": unit, "intro": {
                     "de": {"question": "Worum geht es?"}, "en": {"question": "What is this about?"}}})}
        rows = []
        for names in [[name] for name in views] + pairs:
            lk = any("-lk" in name for name in names)
            rows.append({"views": names, "before": 10 if lk else 8, "after": 11 if lk else 9,
                         "translation": True, "opening": opening, "matrix": lk, "exam": lk})
        effective = {"historical": previous["after"], "changedReadings": 24, "hessianUnits": rows,
                     "method": "atomic-learning-basis-with-selected-structure-and-visible-references",
                     "beforeOrderedSha256": "a" * 64, "afterOrderedSha256": "b" * 64, "withoutOpeningSha256": "a" * 64}
        counts = dict(previous["after"], backflows=757, boards=35777)
        regions = []
        for item in previous["regions"]:
            numbers = dict(item["after"])
            if item["jurisdiction"] == "DE-SH":
                numbers["backflows"] -= 6
                numbers["boards"] -= 57
            regions.append({"jurisdiction": item["jurisdiction"], "before": numbers, "after": numbers})
        record = {"unitMaterials": True, "checkedLocations": 350, "diff": [],
                  "effective": effective, "before": counts, "after": counts, "regions": regions}

        def measure(doc):
            return flow.q43_entry(doc, previous, files.get, goals)

        self.assertEqual(measure(record), {"single": 8, "combined": 4, "historical": 763})
        moved = dict(effective)
        moved["restoredBeforeSha256"] = moved.pop("withoutOpeningSha256")
        self.assertEqual(measure(dict(record, effective=moved)), measure(record))
        self.assertIsNone(measure(dict(record, effective=dict(moved, restoredBeforeSha256="b" * 64))))
        self.assertIsNone(measure(dict(record, effective=dict(moved, withoutOpeningSha256="a" * 64))))
        for bad in (dict(record, before=previous["after"]), dict(record, regions=regions[1:]),
                    dict(record, unitMaterials=False), dict(record, effective=dict(effective, changedReadings=8)),
                    dict(record, effective=dict(effective, withoutOpeningSha256="b" * 64)),
                    dict(record, effective=dict(effective, historical=counts))):
            self.assertIsNone(measure(bad))
        for bad in (rows[:-1], [*rows[:-1], rows[-2]], [dict(rows[0], exam=True), *rows[1:]],
                    [dict(rows[0], opening="other"), *rows[1:]], [*rows[:-1], dict(rows[-1], matrix=False)]):
            self.assertIsNone(measure(dict(record, effective=dict(effective, hessianUnits=bad))))
        goals[opening]["requires"].append("matrix")
        self.assertIsNone(measure(record))

    def test_main_comparison_requires_matching_inputs_and_consistent_regions(self):
        source = {"base": "a" * 40, "before": {"backflows": 5, "digest": "data"},
                  "regions": [{"jurisdiction": "DE-BY", "before": {"backflows": 5}}]}

        def diff(*args):
            self.assertIn("app/src", args)
            self.assertIn("curricula/unit-learning-materials.json", args)
            self.assertIn(f"{flow.GYM}/materials", args)
            self.assertIn(f"{flow.GYM}/composition-views/physik", args)
            self.assertIn(f"{flow.GYM}/canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json", args)
            if "changed" in args:
                raise subprocess.CalledProcessError(1, args)

        self.assertEqual(flow.matching_main_comparison(json.dumps(source), "same", diff)["backflows"], 5)
        self.assertIsNone(flow.matching_main_comparison(json.dumps(source), "changed", diff))
        source["before"]["backflows"] = 6
        self.assertIsNone(flow.matching_main_comparison(json.dumps(source), "same", diff))

    def test_two_preparations_in_one_view_are_two_arrows_but_one_changed_view(self):
        keys = ["f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0", "3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6"]
        rows = [{"view": view, "preparations": keys} for view in ("math", "math|physics")]
        def result(changes):
            return flow.representation_changes(
                {"removals": changes, "before": {"backflows": 5}, "after": {"backflows": 1}},
                ["math", "physics"], lambda path: json.dumps({"viewId": path}).encode())

        self.assertEqual(result(rows), dict(single=1, combined=1, prior=5, placements=2, arrows=4))
        self.assertIsNone(result([rows[0], rows[0]]))
        self.assertIsNone(result([rows[0], dict(rows[1], view="math|unknown")]))
        self.assertIsNone(result([rows[0], dict(rows[1], preparations=keys[:1])]))
        self.assertIsNone(result([rows[0], dict(rows[1], preparations=[keys[0]] * 2)]))

    def test_current_must_really_have_moved_before_force(self):
        current = "bbee4c52-4e95-5529-990f-706aa99316a3"
        force = "c6355a22-24cf-5d8b-88af-ea11711460fb"
        def view(first, second):
            goals = [{"goalId": first}, {"goalId": second}]
            return json.dumps({"viewId": "sn", "rootNodes": [{"children": goals}]}) + "\n"

        old, new = view(force, current), view(current, force)
        def check(before, after, cut):
            row = {"path": "sn", "viewId": "sn", "currentSha256": hashlib.sha256(after.encode()).hexdigest(),
                   "previousSha256": hashlib.sha256(before.encode()).hexdigest(),
                   "reverseLineHunks": [{"newStart": 0, "oldLines": [cut], "newLines": [after]}]}
            return flow.current_before_force({"views": [row, row]}, lambda _: after.encode(), ["sn"])

        self.assertEqual(check(old, new, old), ["sn"])
        self.assertEqual(check(new, old, new), [])
        self.assertEqual(check(old, new, new), [])
        self.assertEqual(check(new, new, new), [])

    def test_only_distinct_removed_arrows_from_existing_views_get_a_breakdown(self):
        names = [f"{flow.GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{x}.de.json"
                 for x in ("MATHEMATIK", "PHYSIK", "CHEMIE")]
        views = ["a", "b"]
        files = {path: json.dumps({"viewId": path}).encode() for path in names + views}
        digest = hashlib.sha256(b"".join(k.encode() + b"\0" + hashlib.sha256(files[k]).digest()
                                         for k in sorted(files))).hexdigest()
        def result(names):
            record = {"inputsSha256": digest, "regions": [], "before": {"backflows": 2},
                      "after": {"backflows": 0}, "arrowGroups": [], "removedIn": names}
            return flow.board_counts(record, files.get, views, {}).get("removed")
        self.assertEqual(result(["a", "a|b"]), {"single": 1, "combined": 1})
        for invalid in (["a"], ["a", "a"], ["a", "a|unknown"], ["a|b", "b|a"]):
            self.assertIsNone(result(invalid))

    def test_method_trial_replays_only_the_dossier_move_with_a_current_assessment(self):
        self.plan["methods"] = "methods"
        original = {"ac25ffe3": "M0.04", "30ddb2d7": "S1.12"}
        order = (original, dict.fromkeys(original.values(), "P"), {"S1.12": {"M0.04"}}, {"P": set()})
        physics = {"ac25ffe3": {"requires": ["30ddb2d7"]}, "30ddb2d7": {}}
        proposal = {"bridge": "B10", "dossierCommit": "scope", "proposedUnits": [
            {"id": "M0.04", "goals": []}, {"id": "S1.12", "goals": list(physics)}]}
        def trial(tasks):
            read = {"methods/plan.json": json.dumps(proposal).encode()}.get
            return flow.method_trial(self.plan, read, order, {}, physics, {"tasks": tasks})
        self.assertIsNone(trial([]))
        self.assertEqual(trial(["3791c574"]), {"before": 1, "after": 0})
        self.assertEqual(original["ac25ffe3"], "M0.04")
        proposal["proposedUnits"][0]["goals"].append("ac25ffe3")
        self.assertIsNone(trial(["3791c574"]))

    def test_delivery_separates_module_order_from_cross_subject_dependencies(self):
        batches = [["MM01"], ["PM07"], ["PM03", "PM09", "PM08"], ["PM04"], ["MM14"]]
        modules = {m: set() for batch in batches for m in batch}
        modules.update(PM07={"PM03"}, PM09={"PM04"}, PM08={"PM03"})
        units = {"S3.06": "PM03", "S3.11": "PM08", "MA1.01": "MM01", "MA4.06": "MM14"}
        original = {"0f6b798b": "S3.11", "f778a659": "S3.06", "eb30189c": "S3.06",
                    "c6355a22": "S3.11", "aaaaaaaa": "MA1.01", "bbbbbbbb": "MA4.06"}
        order = original, units, {k: set() for k in units}, modules
        math = {"aaaaaaaa": {}, "bbbbbbbb": {}}
        physics = {"0f6b798b": {"title": "Field", "requires": ["outside"]}, "f778a659": {},
                   "eb30189c": {"requires": ["0f6b798b"]},
                   "c6355a22": {"title": "Force", "requires": ["0f6b798b", "math:bbbbbbbb"]}}
        math["bbbbbbbb"]["title"] = "Method"
        groups = {"S3.06": ["f778a659", "0f6b798b", "eb30189c"], "S3.11": ["c6355a22"]}
        plan = {"order": groups, "original": batches, "earlier": {"PM03": 2, "PM04": 3}}

        def replay():
            return flow.delivery_trial(order, original, math, physics, plan)

        trial = replay()
        self.assertEqual(trial["start"], [["PM07", "PM03"], ["PM09", "PM04"]])
        self.assertEqual(trial["end"], [])
        self.assertEqual(trial["outside"], 1)
        self.assertEqual(trial["before"], [[3, "S3.11", "c6355a22", 5, "MA4.06", "bbbbbbbb"]])
        self.assertEqual(trial["before"], trial["after"])
        self.assertEqual(trial["later"], {"mathematik": [], "physik": []})
        self.assertEqual(original["0f6b798b"], "S3.11")
        batches[2].append("PM03")
        self.assertIsNone(replay())
        batches[2].pop()
        physics["0f6b798b"]["requires"].append("eb30189c")
        self.assertIsNone(replay())
        physics["0f6b798b"]["requires"].pop()
        groups["S3.11"].append("0f6b798b")
        self.assertIsNone(replay())

    def test_analysis_placements_preserve_membership_and_respect_order_within_a_unit(self):
        original = {"first": "MA2.18", "rule": "MA2.18b", "use": "MA2.18", "other": "S1.12"}
        math = {"first": {}, "rule": {"requires": ["first"]}, "use": {"requires": ["math:rule"]}}
        def replay(early, later):
            proposal = {"bridges": ["B3", "B4"], "order": {"MA2.18": early, "MA2.18b": later}}
            return flow.analysis_placements(original, math, proposal)

        self.assertEqual(replay(["first"], ["rule", "use"]), {**original, "use": "MA2.18b"})
        self.assertIsNone(replay(["first"], ["use", "rule"]))
        self.assertIsNone(replay(["first"], ["use"]))
        self.assertIsNone(replay(["first", "use"], ["rule", "use"]))
        self.assertIsNone(replay([], ["first", "rule", "use"]))
        self.assertIsNone(replay(["first"], ["rule", "use", "other"]))
        self.assertEqual(original["use"], "MA2.18")

    def test_method_receipt_is_counted_once_and_requires_a_current_binding(self):
        self.plan.update(physicsReview="revised", methods="trial")
        registry = []
        for folder in ("revised", "trial"):
            path = folder + "/tasks/task-correction.successor.actual.json"
            registry.append(dict(self.binding, successorRecord={**self.binding["successorRecord"], "path": path}))
            self.blobs["pr:" + path] = self.receipt
        self.blobs["pr:" + flow.W1] = json.dumps({"successors": registry}).encode()
        self.assertEqual(self.measure()["preview"]["physicsReview"]["tasks"], [self.goal[:8]])
        del self.blobs["pr:revised/tasks/task-correction.successor.actual.json"]
        self.assertEqual(self.measure()["preview"]["physicsReview"]["tasks"], [self.goal[:8]])
        self.blobs["pr:" + path] += b" "
        self.assertIsNone(self.measure()["preview"])  # No remaining difference to main.

    def test_single_slit_counts_only_with_the_matching_task_receipt(self):
        self.plan.update(physicsReview="revised", singleSlit="slit")
        path = "slit/tasks/task-correction.successor.actual.json"
        binding = dict(self.binding, successorRecord={**self.binding["successorRecord"], "path": path})
        self.blobs["pr:" + path] = self.receipt
        self.blobs["pr:" + flow.W1] = json.dumps({"successors": [binding]}).encode()
        review = self.measure()["preview"]["physicsReview"]
        self.assertEqual(review["sources"], {"singleSlit": [self.goal[:8]]})
        self.assertEqual(review["tasks"], [self.goal[:8]])
        self.blobs["pr:" + path] += b" "
        self.assertIsNone(self.measure()["preview"])

    def test_physics_review_binds_the_revision_and_its_test_plan_separately(self):
        self.plan["physicsReview"] = "revised"
        name = "revised/tasks/task-correction.successor.actual.json"
        binding = dict(self.binding, successorRecord={**self.binding["successorRecord"], "path": name})
        self.blobs.update({"pr:" + name: self.receipt,
                           "pr:" + flow.W1: json.dumps({"successors": [binding]}).encode(),
                           "pr:" + flow.MANIFEST: f"assessment\t9\t{flow.REVISION_TEST}\n".encode()})
        result = self.measure()
        self.assertEqual(result["main"]["physicsReview"]["tasks"], [])
        self.assertEqual(result["preview"]["physics"], [])
        self.assertEqual(result["preview"]["physicsReview"], {
            "tasks": [self.goal[:8]], "sources": {"physicsReview": [self.goal[:8]]}, "tests": 0, "placements": []})
        self.blobs["pr:backend/src/test/java/" + flow.REVISION_TEST.replace(".", "/") + ".java"] = b"test"
        self.blobs["pr:" + name] += b" "
        self.assertEqual(self.measure()["preview"]["physicsReview"], {"tasks": [], "sources": {}, "tests": 9, "placements": []})

    def test_placements_check_input_order_and_count_each_view_once(self):
        children = [{"goalId": goal} for goal in ["other", "units", "mass"]]
        data = json.dumps({"viewId": "mv", "rootNodes": [{"id": "area", "children": children}]}).encode()
        path = "de-mv-gk.view.json"
        row = {"path": path, "viewId": "mv", "currentIndex": 1, "previousIndex": 3,
               "parentId": "area", "currentSha256": hashlib.sha256(data).hexdigest()}
        record = {"unitsGoalId": "units", "massGoalId": "mass", "views": [row, row]}
        self.assertEqual(flow.checked_placements(record, {path: data}.get, [path]), ["mv"])
        self.assertEqual(flow.checked_placements(record, {path: data}.get, []), [])
        self.assertEqual(flow.checked_placements(record, {path: data + b" "}.get, [path]), [])
        for change in ({"currentIndex": 0}, {"previousIndex": 1}, {"viewId": "st"}, {"parentId": "other"}):
            probe = dict(record, views=[{**row, **change}])
            self.assertEqual(flow.checked_placements(probe, {path: data}.get, [path]), [])

    def test_plan_replay_counts_require_the_registered_class_in_the_same_revision(self):
        source = "backend/src/test/java/" + flow.PLAN_TEST.replace(".", "/") + ".java"
        self.blobs["main:" + source] = b"test"
        self.blobs["pr:" + flow.MANIFEST] = f"assessment\t8\t{flow.PLAN_TEST}\n".encode()
        self.blobs["pr:pilot/README.md"] = b"Pilot"
        self.assertEqual(self.measure()["preview"]["planTests"], 0)
        self.blobs["pr:" + source] = b"test"
        result = self.measure()
        self.assertEqual(result["main"]["planTests"], 0)
        self.assertEqual(result["preview"]["planTests"], 8)

    def test_a_working_document_is_never_counted_in_a_pr(self):
        from pathlib import Path
        from tempfile import TemporaryDirectory
        self.plan["phase1"] = "work"
        self.blobs["pr:pilot/README.md"] = b"Pilot"
        measured = self.measure()
        with TemporaryDirectory() as repo:
            root = Path(repo)
            for subject in ("MATHEMATIK", "PHYSIK"):
                path = f"{flow.GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{subject}.de.json"
                (root / path).parent.mkdir(exist_ok=True, parents=True)
                (root / path).write_bytes(self.blobs["pr:" + path])
            folder = root / "work" / "math"
            folder.mkdir(parents=True)
            self.assertIsNone(flow.working_review(root, measured))
            manifest = root / flow.MANIFEST
            manifest.parent.mkdir(parents=True, exist_ok=True)
            manifest.write_text(f"assessment\t41\t{flow.CHAT}\n")
            self.assertIsNone(flow.working_review(root, measured))
            chat = root / "backend/src/test/java" / (flow.CHAT.replace(".", "/") + ".java")
            chat.parent.mkdir(parents=True)
            chat.write_text("test")
            self.assertEqual(flow.working_review(root, measured)["chat"], 41)
            self.assertEqual(measured["main"]["chat"], 0)
            self.assertEqual(measured["preview"]["chat"], 0)
            self.assertIsNone(flow.working_review(root, {**measured, "preview": {**measured["preview"], "chat": 41}}))
            manifest.write_text(f"assessment\t8\t{flow.PLAN_TEST}\n")
            chat.with_name("MathPhysicsPlanReplayIntegrationTest.java").write_text("test")
            self.assertEqual(flow.working_review(root, measured)["planTests"], 8)
            self.assertEqual(measured["preview"]["planTests"], 0)
            path = root / flow.GYM / "canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json"
            goal = {**self.math, "resourceLinks": [{"url": "/new.png"}]}
            path.write_text(json.dumps({"goals": [goal]}))
            (folder / "catalog-delta.actual.json").write_text(json.dumps({
                "goalId": goal["id"], "current": goal, "previous": {"requires": ["eeeeeeee"]}}))
            self.assertEqual(flow.working_review(root, measured)["mathChanges"], ["cccccccc"])
            self.assertEqual(measured["main"]["mathChanges"], [])
            self.assertEqual(measured["preview"]["mathChanges"], [])

    def test_order_uses_direct_requirements_and_stated_precedence_only(self):
        plan = r"""
| `MM01` | Stufe | Titel | 3 | 3 | — | `MA1.01`, `MA1.02`, `MA1.03` |
| `MM02` | Stufe | Titel | 1 | 1 | `MM01` | `MA2.01` |
| `MM03` | Stufe | Titel | 1 | 1 | `MM02` | `MA3.01` |
| `MM04` | Stufe | Titel | 1 | 1 | — | `MA4.01` |
| `MA1.01` | `MM01` | A | 1 | — | — | `aaaaaaaa` |
| `MA1.02` | `MM01` | B | 1 | `MA1.01` | — | `bbbbbbbb` |
| `MA1.03` | `MM01` | C | 1 | `MA1.02` | — | `cccccccc` |
| `MA2.01` | `MM02` | D | 1 | — | — | `dddddddd` |
| `MA3.01` | `MM03` | E \|ψ\|² | 1 | — | — | `eeeeeeee` |
| `MA4.01` | `MM04` | F | 1 | — | — | `ffffffff` |
"""
        goals = {letter * 8: {} for letter in "abcdef"}
        goals["aaaaaaaa"]["requires"] = ["cccccccc", "eeeeeeee", "ffffffff"]
        goals["dddddddd"]["requires"] = ["bbbbbbbb"]
        order = flow.order_index(plan)
        self.assertEqual(flow.later_requirements(order, goals), [
            ["MA1.01", "aaaaaaaa", "MA1.03", "cccccccc"],
            ["MA1.01", "aaaaaaaa", "MA3.01", "eeeeeeee"],
        ])
        goals["aaaaaaaa"]["requires"] = ["ffffffff"]  # modules with no stated order
        self.assertEqual(flow.later_requirements(order, goals), [])
        with self.assertRaises(ValueError):
            flow.order_index(plan.replace("`ffffffff`", "`aaaaaaaa`"))

    def test_missing_equal_or_merged_branch_has_no_preview(self):
        self.blobs["main:pilot/README.md"] = b"Newer main report"
        for head, merged in ((None, False), ("main", False), ("pr", True)):
            with self.subTest(head=head, merged=merged):
                result = self.measure(head, merged)
                self.assertTrue(result["main"]["hasReport"])
                self.assertIsNone(result["preview"])

    def test_other_commit_with_identical_measurements_has_no_preview(self):
        self.assertIsNone(self.measure()["preview"])

    def test_math_requires_a_previous_list_and_a_real_change(self):
        goals = {self.math["id"]: self.math}
        incomplete = self.record.copy()
        del incomplete["previousRequires"]
        self.assertFalse(flow.check_math(incomplete, goals))
        for previous in (None, "other", self.record["currentRequires"]):
            with self.subTest(previous=previous):
                self.assertFalse(flow.check_math({**self.record, "previousRequires": previous}, goals))
        self.assertTrue(flow.check_math(self.record, goals))

    def test_w1_requires_the_bound_receipt_and_the_current_payload(self):
        def verified(binding, receipt=self.receipt, exam=self.physics["examData"]):
            return flow.check_physics(receipt, self.path, {"successors": [binding]}, {self.goal: {"examData": exam}})

        self.assertEqual(verified(self.binding), ["aaaaaaaa"])
        self.assertEqual(verified(self.binding, receipt=self.receipt + b"\n"), [])
        self.assertEqual(verified(self.binding, exam={**self.physics["examData"], "points": 31}), [])
        for key in ("frozenExamDataSha256", "currentExamDataSha256"):
            with self.subTest(field=key):
                self.assertEqual(verified({**self.binding, key: "0" * 64}), [])
        for key, value in (("sha256", "0" * 64), ("path", "elsewhere.json")):
            with self.subTest(field=key):
                successor = {**self.binding["successorRecord"], key: value}
                self.assertEqual(verified({**self.binding, "successorRecord": successor}), [])
        # A fresh hash of the receipt cannot repair a false hash of the exam inside it.
        bad = json.dumps({"rows": [{**self.row, "currentExamDataSha256": "0" * 64}]}).encode()
        rebound = {"path": self.path, "sha256": hashlib.sha256(bad).hexdigest()}
        self.assertEqual(verified({**self.binding, "successorRecord": rebound}, receipt=bad), [])

    def test_w1_checks_the_previous_hash_even_if_receipt_and_registry_agree(self):
        def verify(previous, frozen=None):
            raw = json.dumps({"rows": [{**self.row, "previousExamDataSha256": previous}]}).encode()
            receipt = {"path": self.path, "sha256": hashlib.sha256(raw).hexdigest()}
            binding = {**self.binding, "successorRecord": receipt, "frozenExamDataSha256": previous}
            return flow.check_physics(raw, self.path, {"successors": [binding]}, {self.goal: self.physics}, frozen=frozen)

        old = self.row["previousExamDataSha256"]
        self.assertEqual(verify(old, {self.goal: old}), ["aaaaaaaa"])
        self.assertEqual(verify("wrong"), [])
        self.assertEqual(verify("2" * 64, {self.goal: old}), [])
        self.assertEqual(verify(old, {}), [])
        self.assertEqual(verify(self.row["currentExamDataSha256"]), [])

    def test_only_prompts_with_a_complete_matching_evaluation_count(self):
        prompts = """### A1 · Punkt
### A2 · Steigung
### A3 · Verlauf
### A4 · Transfer
### A6 · Betrag
### A7 · Betrag am Graphen
| A4 | Wert | Rückfrage |
"""
        self.assertEqual(flow.exercises(prompts, "A"), [])
        rubrics = """## Nur für die Auswertung
| A1 | Wert | Rückfrage |
| A1 | Wert | Rückfrage |
| A2 | Wert |   |
| A3 |   | Rückfrage |
| A5 | Wert | Rückfrage |
| A6 | $|x|$ |   |
| A7 | $|x|$ | Fehler | Rückfrage |
### A5 · Nur in der Auswertung
"""
        self.assertEqual(flow.exercises(prompts + rubrics, "A"), ["A1", "A7"])


class Plan(unittest.TestCase):
    def test_the_plan_names_only_known_subjects_and_kinds(self):
        plan = json.loads(dashboard.PLAN.read_text(encoding="utf-8"))
        tasks = [task for phase in plan["phases"] for task in phase["tasks"]]
        self.assertEqual(len({task["id"] for task in tasks}), len(tasks))
        for task in tasks:
            self.assertIn(task["subject"], plan["subjects"])
            self.assertLessEqual(set(task["kinds"]), set(plan["kinds"]))
        self.assertTrue(plan["findings"]["register"].startswith(dashboard.GYMNASIUM))
        first = [task["subject"] for task in plan["phases"][0]["tasks"]]
        self.assertEqual(sorted(first), sorted(plan["subjects"]))  # phase 1 holds every Gymnasium subject, each once
        self.assertEqual(len(first), 20)
        for rule in dashboard.RULES:
            self.assertTrue(plan[rule]["marker"])
        # The cut of 5 December 2026: a unit without a task of its own is no blunder (a task of the unit above usually
        # examines its goals, and every cut of a large unit adds such units), a task beyond its course is one.
        blunders, level = ({kind for phase in plan["phases"][1:] if bool(phase.get("ownPace")) == own
                            for task in phase["tasks"] for kind in task["kinds"]} for own in (True, False))
        self.assertEqual(blunders, {"corrected", "placed", "incourse", "sized", "ordered", "family"})
        self.assertIn("tasked", level)
        self.assertFalse(blunders & level)
        # Phases 2 and 3 come first for the focus, Mathematics and Physics in Hesse, then for everything else.
        self.assertEqual([phase["id"] for phase in plan["phases"]], ["p1", "p2", "p3", "p2-rest", "p3-rest"])
        for phase in plan["phases"][1:3]:
            self.assertTrue(all(task["subject"] in ("physik", "mathematik") for task in phase["tasks"]))
            self.assertTrue(all(scope.startswith(("DE-HE/", "findings/")) for task in phase["tasks"] for scope in task["scopes"]))
        # The count of placed tasks says which view of a Land and stage it measures and what it therefore leaves out.
        help_text = plan["kinds"]["placed"]["help"]
        self.assertIn("nur die Ansicht mit den meisten regulären Zielen in ihren Abschnitten, ohne G8, bei Gleichstand die "
                      "erste nach Dateiname", help_text)
        # Chemistry in Hesse measures de-he-gk-lk and de-he-sekii-gk-lk, views of both courses without a duration
        self.assertIn("für Mathematik und Physik in Hessen de-he-sekii-lk für die Oberstufe und de-he-lk-g9 für beide "
                      "Stufen zusammen", help_text)
        self.assertIn("nur in einer anderen Ansicht derselben Stufe", help_text)
        page = dashboard.PAGE.read_text(encoding="utf-8")
        self.assertIn("/*DATA*/null", page)
        self.assertIn("fetch('data.json'", page)  # relative: the application serves the page below its own address


if __name__ == "__main__":
    unittest.main()
