#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Tests for the findings, the source rows and the first cut of scripts/unit_review_report.py."""

from argparse import Namespace
import json
import unittest

import progress_dashboard as dashboard
import unit_review_report as review

CATALOG = dashboard.GYMNASIUM + "canonical/DE_DEU_S_GYM_CANONICAL_X.de.json"
VIEW = dashboard.GYMNASIUM + "composition-views/x/one.view.json"
REVIEW = (dashboard.GYMNASIUM
          + "mapping/DE-XX/upper-secondary/xx_x_upper_secondary_source_extraction_to_canonical_x.review.json")
PLAN = {"subjects": {"x": {"catalog": "X", "views": "x"}}, "taskRule": {"marker": "tasks.ts"}}


def goal(goal_id, requires=(), contains=(), **fields):
    return {"id": goal_id, "title": goal_id.upper(), "requires": list(requires), "contains": list(contains), **fields}


def task(goal_id, covers, requires=None):
    return goal(goal_id, requires if requires is not None else covers, examData={"coveredGoalIds": list(covers)})


def structure(name, *children, **fields):
    return {"kind": "structure", "id": name, "label": name.capitalize(), "children": list(children), **fields}


def entries(*goal_ids, **fields):
    return [{"kind": "goalEntry", "goalId": goal_id, **fields} for goal_id in goal_ids]


def decisions(*pairs):
    """A mapping review of the catalog `L`: one decision per (topic code, canonical goal IDs)."""
    return {"targetLandscapeId": "L", "decisions": [{"sourceGoalId": f"s{index}", "topicCode": topic,
                                                     "canonicalGoalIds": list(ids)} for index, (topic, ids) in
                                                    enumerate(pairs)]}


class Files:
    """Stands in for the files of a commit and for the reader of their contents."""

    def __init__(self):
        self.files, self.documents = {}, {}

    def add(self, path, document):
        self.files[path], self.documents[path] = path, document

    def json(self, blob):
        return self.documents[blob]

    def read(self, blob):
        return json.dumps(self.documents[blob]).encode()


def by_id(report):
    return {section["id"]: section for section in report["sections"]}


class Findings(unittest.TestCase):
    """One section with every kind of finding; g1 to g4 have direct rows, g5 to g7 none."""

    def setUp(self):
        self.goals = {g["id"]: g for g in [
            goal("g1", ["g5", "o2"]), goal("g2", ["c1"]), goal("g3", ["p1"]), goal("g4", ["zz-foreign"]),
            goal("g5", ["g7"]), goal("g6"), goal("g7"), goal("o2", ["g6"]), goal("c1"), goal("p1"),
            task("t1", ["g1", "g2", "g3", "g4", "g5", "g7"])]}
        self.view = {"rootNodes": [structure("root", structure(
            "field", *entries("g1", "g2", "g3", "g4", "g5", "g6", "g7", "t1"), structure("child", *entries("c1"))),
            structure("prep", *entries("p1", projectionRole="prerequisiteOnly")))]}
        store = Files()
        store.add(REVIEW, decisions(("T1", ["g1"]), ("T1", ["g1", "g2"]), ("T1", ["g3", "c1"]), ("T2", ["g4"])))
        self.rows, _ = review.source_rows(store.files, store, "DE-XX", "L")

    def report(self, rows="default", bound=8):
        return review.build(self.view, self.goals, self.rows if rows == "default" else rows, bound)

    def test_each_kind_of_finding(self):
        field = by_id(self.report())["field"]
        self.assertEqual(field["counts"], {"goals": 7, "tasks": 1, "openings": 0, "decks": 0})
        self.assertEqual(field["topicFields"], ["T1"])  # T1 carries three of the four goals with a direct row
        found = field["findings"]
        self.assertEqual(found["otherField"], [{"goal": "g4", "rows": {"T2": 1}}])
        # g7 is needed through g5; g6 only through o2, which is no goal of the view
        self.assertEqual(found["noDirectRow"]["neededByGoalWithRow"],
                         [{"goal": "g5", "by": ["g1"]}, {"goal": "g7", "by": ["g1"]}])
        self.assertEqual(found["noDirectRow"]["notNeeded"], ["g6"])
        self.assertEqual(found["parentNeedsChild"],
                         [{"goal": "g2", "requires": [{"id": "c1", "section": "child", "label": "Child"}]}])
        self.assertEqual(found["noTask"], ["g6"])
        self.assertEqual(by_id(self.report())["child"]["findings"]["noTask"], ["c1"])

    def test_empty_coverage_leaves_prerequisites_without_a_task(self):
        self.goals["t1"]["nodeKind"] = "exam"
        self.goals["t1"]["examData"]["coveredGoalIds"] = []
        field = by_id(self.report(bound=6))["field"]
        self.assertEqual(len(field["findings"]["noTask"]), 7)
        self.assertTrue(all(not entry["tasks"] for entry in field["goals"]))
        self.assertEqual(field["firstCut"]["tasksCoveringNoGoalHere"], ["t1"])
        del self.goals["t1"]["examData"]["coveredGoalIds"]
        self.assertEqual(by_id(self.report())["field"]["findings"]["noTask"], ["g6"])

    def test_rows_requires_and_tasks_of_a_goal(self):
        goals = {entry["id"]: entry for entry in by_id(self.report())["field"]["goals"]}
        self.assertEqual(goals["g1"]["rows"], {"T1": 2})
        self.assertEqual(goals["g1"]["requires"], [{"id": "g5", "in": "section"}, {"id": "o2", "in": "outside"}])
        self.assertEqual(goals["g3"]["requires"], [{"id": "p1", "in": "otherSection", "section": "prep",
                                                    "label": "Prep", "preparation": True}])
        self.assertEqual(goals["g4"]["requires"], [{"id": "zz-foreign", "otherSubject": True, "in": "outside"}])
        self.assertEqual(goals["g1"]["tasks"], ["t1"])
        self.assertEqual(goals["g6"]["tasks"], [])

    def test_totals(self):
        totals = self.report()["totals"]
        self.assertEqual((totals["sections"], totals["goals"], totals["directRowInItsField"]), (2, 8, 4))
        self.assertEqual((totals["directRowInAnotherField"], totals["noDirectRowNeeded"],
                          totals["noDirectRowNotNeeded"]), (1, 2, 1))
        self.assertEqual((totals["goalsWithoutTask"], totals["parentNeedsChild"], totals["sectionsAboveBound"]),
                         (2, 1, 0))
        self.assertEqual(self.report(bound=6)["totals"]["sectionsAboveBound"], 1)

    def test_without_a_mapping_the_rows_and_their_findings_are_left_out(self):
        report = self.report(rows=None)
        field = by_id(report)["field"]
        self.assertIsNone(field["topicFields"])
        self.assertIsNone(field["findings"]["otherField"])
        self.assertIsNone(field["findings"]["noDirectRow"])
        self.assertNotIn("rows", field["goals"][0])
        self.assertEqual(field["findings"]["noTask"], ["g6"])  # everything else is reported
        self.assertEqual(field["findings"]["parentNeedsChild"][0]["goal"], "g2")
        self.assertIsNone(report["totals"]["directRowInItsField"])
        self.assertEqual(report["totals"]["goals"], 8)

    def test_a_section_is_chosen_by_its_id_or_the_start_of_its_label(self):
        self.assertEqual([s["id"] for s in review.build(self.view, self.goals, self.rows, section="Fie")["sections"]],
                         ["field", "child"])
        self.assertEqual([s["id"] for s in review.build(self.view, self.goals, self.rows, section="child")["sections"]],
                         ["child"])
        with self.assertRaises(SystemExit):
            review.build(self.view, self.goals, self.rows, section="nothing")


class ClusterRows(unittest.TestCase):
    def test_a_row_of_a_cluster_is_never_a_direct_row(self):
        goals = {g["id"]: g for g in [goal("area", contains=["topic"]), goal("topic", contains=["h1", "h2"]),
                                      goal("h1"), goal("h2")]}
        store = Files()
        store.add(REVIEW, decisions(("T5", ["topic"]), ("T6", ["h1", "topic"]), ("T7", ["area"])))
        rows, reviews = review.source_rows(store.files, store, "DE-XX", "L")
        self.assertEqual(reviews, [REVIEW])
        report = review.build({"rootNodes": [structure("s", *entries("topic"))]}, goals, rows)
        section, = report["sections"]
        h1, h2 = section["goals"]
        self.assertEqual(h1["rows"], {"T6": 1})
        # the decision that names h1 and its cluster is shown once, as a direct row
        self.assertEqual(h1["rowsThroughCluster"], [{"cluster": "topic", "title": "TOPIC", "rows": {"T5": 1}},
                                                    {"cluster": "area", "title": "AREA", "rows": {"T7": 1}}])
        self.assertEqual(h2["rows"], {})
        self.assertEqual(h2["rowsThroughCluster"][0]["rows"], {"T5": 1, "T6": 1})
        self.assertEqual(section["topicFields"], ["T6"])  # only direct rows make a field
        self.assertEqual(section["findings"]["noDirectRow"],
                         {"neededByGoalWithRow": [], "notNeeded": ["h2"], "withClusterRow": ["h2"]})
        self.assertEqual(report["totals"]["noDirectRowWithClusterRow"], 1)


class FirstCut(unittest.TestCase):
    def cut(self, goals, members, bound, tasks=()):
        graph = review.Graph({g["id"]: g for g in goals})
        order = {g: index for index, g in enumerate(members)}
        covers = {t["id"]: review.coverage(t, graph.goals) for t in goals if t.get("examData")}
        result = review.first_cut(members, graph, order, bound, list(tasks), covers)
        group_of = {g: index for index, group in enumerate(result["groups"]) for g in group["goals"]}
        for member in members:  # the invariants of every cut
            self.assertTrue(all(group_of[r] <= group_of[member] for r in graph.before(member) if r in group_of))
        self.assertEqual(sorted(group_of), sorted(members))
        self.assertTrue(all(len(group["goals"]) <= bound for group in result["groups"]))
        return result

    def test_an_oversized_block_is_split_in_order_and_blocks_are_packed(self):
        members = ["a1", "a2", "a3", "a4", "a5", "b1"]
        goals = [goal("pa", contains=members[:5]), goal("pb", contains=["b1"]), *(goal(g) for g in members)]
        result = self.cut(goals, members, 3)
        self.assertEqual([group["goals"] for group in result["groups"]], [["a1", "a2", "a3"], ["a4", "a5", "b1"]])
        self.assertEqual([group["label"] for group in result["groups"]], ["PA", "PA / PB"])
        self.assertTrue(result["orderHolds"])
        self.assertIn("heuristic", result["note"])
        seven = [f"c{index}" for index in range(7)]  # split evenly, so no group of one goal is left over
        result = self.cut([goal("pc", contains=seven), *(goal(g) for g in seven)], seven, 3)
        self.assertEqual([len(group["goals"]) for group in result["groups"]], [3, 2, 2])

    def test_no_goal_comes_before_the_group_of_its_prerequisite(self):
        # a2 requires b1 and b1 requires a1: packing the block of a1 and a2 first would put a2 before b1
        members = ["a1", "a2", "b1"]
        goals = [goal("pa", contains=["a1", "a2"]), goal("pb", contains=["b1"]), goal("a1"), goal("a2", ["b1"]),
                 goal("b1", ["a1"]), task("ta", ["a1", "b1"]), task("tb", ["a1", "a2"]), task("tc", ["elsewhere"])]
        result = self.cut(goals, members, 2, ["ta", "tb", "tc"])
        self.assertEqual([group["goals"] for group in result["groups"]], [["a1", "b1"], ["a2"]])
        self.assertEqual([group["tasks"] for group in result["groups"]], [["ta"], ["tb"]])  # a tie goes to the later
        self.assertEqual(result["tasksCoveringNoGoalHere"], ["tc"])
        self.assertEqual([group["noTask"] for group in result["groups"]], [False, False])
        self.assertTrue(self.cut(goals, members, 2, ["ta"])["groups"][1]["noTask"])

    def test_a_prerequisite_through_a_goal_outside_the_section_orders_too(self):
        goals = [goal("x", ["outside"]), goal("outside", ["y"]), goal("y")]
        result = self.cut(goals, ["x", "y"], 1)
        self.assertEqual([group["goals"] for group in result["groups"]], [["y"], ["x"]])


class WholeReport(unittest.TestCase):
    def store(self):
        store = Files()
        goals = [goal("g1"), goal("g2", ["g1"]), task("t1", ["g2"], requires=["g2"])]
        store.add(CATALOG, {"landscapeId": "L", "goals": goals})
        store.add(VIEW, {"viewId": "v-one", "landscapeId": "L", "scope": {"jurisdiction": "DE-XX"},
                         "rootNodes": [structure("root", structure("unit", *entries("g1", "g2")),
                                                 structure("exercises", *entries("t1")))]})
        return store

    def assemble(self, store, **fields):
        arguments = Namespace(**{"view": "v-one", "section": None, "bound": 8, "ref": "HEAD", **fields})
        return review.assemble(store.files, store, PLAN, arguments, "c0ffee")

    def test_a_land_without_a_source_mapping_is_named_once_and_everything_else_is_reported(self):
        store = self.store()
        store.add(REVIEW.replace("DE-XX", "DE-YY"), decisions(("T1", ["g1"])))  # another Land
        store.add(REVIEW.replace("upper", "lower"), {**decisions(("T1", ["g1"])), "targetLandscapeId": "other"})
        store.add(dashboard.GYMNASIUM + "mapping/DE-XX/xx-material.review.json", decisions(("T1", ["g1"])))
        report = self.assemble(store)
        self.assertEqual((report["sourceMapping"], report["notes"]), (None, ["no source mapping for DE-XX"]))
        text = review.markdown(report)
        self.assertEqual(text.count("no source mapping for DE-XX"), 1)
        self.assertIn("| 1 | 2 | n/a |", text)  # one section with two goals; the counts of rows are not known
        self.assertIn("- no-task: `g1`", text)
        self.assertNotIn("other-field", text)
        store.add(REVIEW, decisions(("T1", ["g1"])))
        report = self.assemble(store)
        self.assertEqual((report["sourceMapping"]["reviews"], report["notes"]), ([REVIEW], []))
        self.assertEqual(by_id(report)["unit"]["findings"]["noDirectRow"]["neededByGoalWithRow"], [])
        self.assertEqual(by_id(report)["unit"]["findings"]["noDirectRow"]["notNeeded"], ["g2"])

    def test_national_teaching_exceptions_come_from_the_selected_revision(self):
        store = self.store()
        store.documents[VIEW]["scope"] = {"schoolForm": "Gymnasium", "stage": "SekII", "courseProfile": "GK"}
        store.documents[CATALOG]["goals"][0]["tags"] = ["LK"]
        self.assertEqual(by_id(self.assemble(store))["unit"]["counts"]["goals"], 1)
        store.add(dashboard.NATIONAL_TARGETS, [{"landscapeId": "L", "courseProfile": "GK", "views": {"SekII": "v-one"},
                                                "blockByGoal": {"g1": "unit"}}])
        self.assertIn(dashboard.NATIONAL_TARGETS, dashboard.inputs(PLAN["subjects"]["x"], store.files))
        self.assertEqual(by_id(self.assemble(store))["unit"]["counts"]["goals"], 2)

    def test_tasks_follow_their_goals_only_where_the_commit_carries_the_rule(self):
        store = self.store()
        self.assertEqual(by_id(self.assemble(store))["unit"]["counts"]["tasks"], 0)
        store.add("tasks.ts", None)
        report = self.assemble(store)
        self.assertTrue(report["tasksFollowTheirGoals"])
        self.assertEqual(by_id(report)["unit"]["goals"][1]["tasks"], ["t1"])

    def test_an_unknown_view_stops(self):
        with self.assertRaises(SystemExit):
            self.assemble(self.store(), view="v-two")

    def test_the_json_is_the_same_data(self):
        report = self.assemble(self.store())
        self.assertEqual(json.loads(json.dumps(report)), report)


class Output(unittest.TestCase):
    def test_a_report_goes_outside_the_repository_or_under_tmp(self):
        self.assertFalse(review.output_allowed(dashboard.ROOT / "scripts" / "report.md"))
        self.assertTrue(review.output_allowed(dashboard.ROOT / "tmp" / "unit-review" / "report.md"))
        self.assertTrue(review.output_allowed("/tmp/unit-review-report.md"))


if __name__ == "__main__":
    unittest.main()
