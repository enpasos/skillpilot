# SPDX-License-Identifier: Apache-2.0
"""Which goals a view offers in which section, and where its tasks belong. As in the application and the backend."""

import json
import unittest
from unittest.mock import patch

import view_sections as views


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


class Files:
    """Stands in for the files of a commit and for the reader of their contents."""

    def __init__(self):
        self.files, self.documents = {}, {}

    def add(self, path, document):
        self.files[path], self.documents[path] = path, document

    def json(self, blob):
        return self.documents[blob]


class ViewSections(unittest.TestCase):
    def test_a_target_at_the_root_of_a_view_lies_in_no_section(self):
        goals = catalog(g1="goal", lk="goal", top="goal")
        goals["lk"]["tags"] = ["LK"]
        sections = views.sections_of({"scope": {"courseProfile": "GK"}, "rootNodes": [
            structure("root", structure("a", *entries("g1", "lk"))), *entries("top")]}, goals)
        self.assertEqual((sections.root.own, sections[-1].own), ({"top"}, {"g1"}))

    def test_the_national_course_keeps_only_the_reviewed_goal_of_the_other_course(self):
        goals = catalog(a="goal", legacy="goal")
        goals["legacy"]["tags"] = ["LK"]
        rows = [{"landscapeId": "p", "courseProfile": "GK", "views": {"SekII": "national"},
                 "blockByGoal": {"legacy": "block"}}]
        scope = {"stage": "SekII", "courseProfile": "GK", "schoolForm": "Gymnasium"}
        first, second = entries("a", "legacy")

        def kept(children=(first, second), block="block", reviews=rows, **fields):
            view = {"landscapeId": "p", "viewId": "national", "scope": scope, **fields,
                    "rootNodes": [structure(block, *children)]}
            return "legacy" in views.sections_of(view, goals, national_targets=reviews)[0].own

        self.assertTrue(kept())
        for change in (dict(reviews=()), dict(block="old"), dict(landscapeId="other"), dict(viewId="other"),
                       dict(scope={**scope, "jurisdiction": "DE-HE"}), dict(scope={**scope, "stage": "CrossStage"}),
                       dict(scope={**scope, "schoolForm": "other"}), dict(reviews=[{**rows[0], "courseProfile": "LK"}]),
                       dict(children=[first, {**second, "projectionRole": "prerequisiteOnly"}]),
                       dict(children=[first, {**second, "kind": "canonicalSubtree"}])):
            with self.subTest(change=change):
                self.assertFalse(kept(**change))
        for fields in (dict(release={"courseLevel": "LK"}), dict(nodeKind="memory"), dict(semanticKind="orientation"),
                       dict(tags=["LK", "motivation"]), dict(type="cluster"), dict(semanticKind="assessment")):
            with self.subTest(fields=fields), patch.dict(goals["legacy"], fields):
                self.assertFalse(kept())

    def test_the_bavarian_view_of_mathematics_decides_the_course(self):
        # LearnerService lifts the course filter for the Mathematics goals of a Bavarian learner.
        goals = catalog(basic="goal", advanced="goal")
        goals["advanced"]["tags"] = ["LK"]
        root = structure("root", structure("a", *entries("basic", "advanced")))

        def own(landscape, land):
            view = {"landscapeId": landscape, "scope": {"jurisdiction": land, "courseProfile": "GK"}, "rootNodes": [root]}
            return views.sections_of(view, goals)[-1].own

        self.assertEqual(own(views.MATHEMATICS, "DE-BY"), {"basic", "advanced"})
        self.assertEqual(own(views.MATHEMATICS, "DE-HE"), {"basic"})
        self.assertEqual(own("physics", "DE-BY"), {"basic"})

    def test_a_task_belongs_to_the_unit_of_what_it_examines(self):
        goals = catalog(g1="goal", g2="goal", g3="goal", inside=[], one=[], two=[], both=[], none=[], cluster=[])
        goals["topic"] = {"id": "topic", "contains": ["g2"], "requires": []}
        for task, required in {"inside": ["g1"], "one": ["g1"], "two": ["g2"], "both": ["g1", "g2"], "cluster": ["topic"],
                               "none": ["elsewhere"]}.items():
            goals[task]["requires"] = required
        roots = structure("root", structure("part", structure("a", *entries("g1", "inside")), structure("b", *entries("g2")),
                                            structure("exercises", *entries("one", "two", "both", "none", "cluster"))),
                          structure("other", *entries("g3")))
        sections = views.sections_of({"rootNodes": [roots]}, goals)
        outcome = views.place_tasks(sections, goals)
        own = {section.id: section.own for section in sections}
        self.assertEqual(own["a"], {"g1", "inside", "one"})  # `one` examines only `a`
        self.assertEqual(own["b"], {"g2", "two", "cluster"})  # a required cluster counts with the goals below it
        self.assertEqual(own["exercises"], {"both", "none"})
        self.assertEqual((outcome["both"], outcome["none"]), (("closesUnitAbove", "part"), ("staysNoExaminedGoal", None)))

    def test_an_opening_is_confirmed_not_examined(self):
        # As the 27 Mathematics tasks that named only the subject's opening: such a task examines nothing and stays.
        goals = catalog(o1="opening", g1="goal", g2="goal", opened=[], mixed=[], split=[])
        goals["opened"]["requires"], goals["mixed"]["requires"] = ["o1"], ["o1", "g1"]
        goals["split"]["requires"] = ["g1", "g2"]  # its goals lie under no common section
        roots = structure("root", structure("start", *entries("o1")), structure("a", *entries("g1")),
                          structure("exercises", *entries("opened", "mixed", "split")))
        sections = views.sections_of({"rootNodes": [roots, structure("other", *entries("g2"))]}, goals)
        outcome = views.place_tasks(sections, goals)
        self.assertEqual(outcome, {"opened": ("staysNoExaminedGoal", None), "mixed": ("moves", "a"),
                                   "split": ("staysNoCommonUnit", None)})
        self.assertEqual({s.id: s.own for s in sections}["exercises"], {"opened", "split"})

    def test_review_in_the_national_course_keeps_its_place_in_q4(self):
        goals = catalog(g="goal", exam=[])
        goals["exam"]["requires"] = ["g"]
        for subject, group in (("math", "math-abitur"), ("physics", "physics-q4-review"), ("chemistry", "chemistry-abitur"),
                               ("biology", "biology-abitur"), ("economics", "economics-abitur")):
            def place(view_id, term):
                roots = structure("root", structure("block", *entries("g")),
                                  structure(term, structure(group, *entries("exam"))))
                sections = views.sections_of({"viewId": view_id, "rootNodes": [roots]}, goals)
                return views.place_tasks(sections, goals)["exam"]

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
        sections = views.sections_of({"rootNodes": [roots]}, goals)
        self.assertEqual(views.place_tasks(sections, goals), {"one": ("closesUnitAbove", "part")})
        self.assertEqual({s.id: s.own for s in sections}["a"], {"g1"})  # its cut and its opening gate are reviewed

    def test_the_task_rule_agrees_with_the_example_the_application_and_the_backend_check(self):
        # The cases of one view without an extension choice ("absent" equals "maximum" there): the module reads one
        # authored view with every extension and merges no courses. A task at the root of a view stays where it is;
        # the example's only task without a common unit lies there (`test_an_opening_is_confirmed_not_examined`).
        folder = views.ROOT / "contracts/composition-view/v1.4/examples/task-units"
        expected = json.loads((folder / "expected-task-places.json").read_text(encoding="utf-8"))
        goals = {goal["id"]: goal for goal in json.loads((folder / expected["subject"]).read_text(encoding="utf-8"))["goals"]}
        checked = set()
        for case in expected["cases"]:
            if len(case["views"]) > 1 or "absent" not in case["selections"]:
                continue
            view = json.loads((folder / case["views"][0]).read_text(encoding="utf-8"))
            view["scope"].pop("jurisdiction", None)  # the goals of the example name no Land
            outcome = views.place_tasks(views.sections_of(view, goals), goals)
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
        sections = views.sections_of({"rootNodes": [roots]}, goals)
        outcome = views.place_tasks(sections, goals, {"a"})
        self.assertEqual({s.id: s.own for s in sections}["a"], {"g1"})  # the reviewed cut stays as it is
        self.assertEqual(outcome["one"], ("closesUnitAbove", "part"))
        self.assertEqual({s.id: s.own for s in sections}["b"], {"g2"})  # a task the view places twice stays

        store = Files()
        store.add(views.MATERIALS, {"materials": ["DE/Gymnasium/materials/x/a.json"]})
        store.add(views.GYMNASIUM + "materials/x/a.json", {"unit": {"compositionNodeId": "a", "viewIds": ["v1", "v2"]}})
        self.assertEqual(views.bound_units(store.files, store), {"v1": {"a"}, "v2": {"a"}})

    def test_the_nearer_of_two_subtrees_decides_and_a_tie_goes_to_the_target(self):
        goals = catalog(g0="goal", g1="goal")
        goals["outer"] = {"id": "outer", "contains": ["inner", "g0"], "requires": []}
        goals["inner"] = {"id": "inner", "contains": ["g1"], "requires": []}
        goals["other"] = {"id": "other", "contains": ["g1"], "requires": []}  # g1 lies below two clusters

        def targets(*nodes):
            return views.regular_targets(list(nodes), goals) & {"g0", "g1"}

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
        self.assertEqual(views.regular_targets([outer, {**entry, "projectionRole": "prerequisiteOnly"}], goals) & {"g1", "g2"},
                         set())
        self.assertEqual(views.regular_targets([{**outer, "projectionRole": "prerequisiteOnly"}, entry], goals) & {"g1", "g2"},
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
        self.assertNotIn("g1", views.regular_targets(nodes, goals))

    def test_a_goal_of_another_land_or_duration_is_no_target_of_the_view(self):
        goals = catalog(here="goal", there="goal", both="goal", anywhere="goal", eight="goal")
        goals["here"]["applicability"] = {"jurisdiction": ["DE-HE"]}
        goals["there"]["applicability"] = {"jurisdiction": ["DE-BY"]}  # another Land only, as 45b3a745 (Baden-Württemberg)
        goals["both"]["applicability"] = {"jurisdiction": ["DE-BY", "DE-HE"], "durationModel": ["G8", "G9"]}
        goals["eight"]["applicability"] = {"durationModel": ["G8"]}
        root = structure("root", structure("a", *entries(*goals)))

        def own(**scope):
            return views.sections_of({"scope": scope, "rootNodes": [root]}, goals)[-1].own

        self.assertEqual(own(jurisdiction="DE-HE", durationModel="G9"), {"here", "both", "anywhere"})
        self.assertEqual(own(jurisdiction="DE-BY", durationModel="G8"), {"there", "both", "anywhere", "eight"})

    def test_a_view_filters_only_by_what_its_scope_names(self):
        goals = catalog(there="goal", eight="goal")
        goals["there"]["applicability"] = {"jurisdiction": ["DE-BY"]}
        goals["eight"]["applicability"] = {"durationModel": ["G8"]}
        root = structure("root", structure("a", *entries("there", "eight")))

        def own(**scope):
            return views.sections_of({"scope": scope, "rootNodes": [root]}, goals)[-1].own

        self.assertEqual(own(jurisdiction="DE-HE"), {"eight"})  # a view without a duration model keeps every duration
        self.assertEqual(own(durationModel="G9"), {"there"})  # a view for all Länder keeps every Land
        self.assertEqual(own(), {"there", "eight"})


if __name__ == "__main__":
    unittest.main()
