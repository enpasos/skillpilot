#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Tests for the counting rules, the pace and the ETA of scripts/progress_dashboard.py."""

from datetime import datetime
import json
import unittest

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


def count(goals, *roots, profile=None):
    sections = dashboard.sections_of({"rootNodes": list(roots), "scope": {"courseProfile": profile}}, goals)
    return dashboard.unit_counter(sections, goals)([s for s in sections if s.parent is None]), sections


class Counting(unittest.TestCase):
    def test_small_neighbours_share_a_unit_and_a_large_section_is_cut(self):
        goals = catalog(**{f"g{i}": "goal" for i in range(30)})
        ids = [f"g{i}" for i in range(30)]
        counts, _ = count(goals, structure("root", structure("a", *entries(*ids[:3])), structure("b", *entries(*ids[3:8])),
                                           structure("c", *entries(*ids[8:13])), structure("d", *entries(*ids[13:30]))))
        # root, a with b, c, d as a parent and its 17 goals in three units
        self.assertEqual(counts["units"], [0, 1 + 1 + 1 + 4])

    def test_an_authored_cut_counts_as_it_is(self):
        goals = catalog(o1="opening", o2="opening", g1="goal", g2="goal")
        counts, _ = count(goals, structure("root", structure("a", *entries("o1", "g1"), learningUnit={"revision": 1}),
                                           structure("b", *entries("o2", "g2"))))
        self.assertEqual(counts["units"], [1, 3])
        self.assertEqual(counts["openings"], [2, 3])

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

    def test_a_phase_with_its_own_pace_waits_and_hides_what_comes_after(self):
        log = self.log((at(1), 0, 0), (at(2), 5, 0), (at(3), 10, 0))
        plan = self.plan(ownPace=True)
        plan["phases"].append({**plan["phases"][1], "id": "three", "ownPace": False})
        _, two, three = dashboard.forecast(log, plan, at(4, 0))[0]
        self.assertIsNone(two["eta"])
        self.assertEqual(two["unknown"], ["units"])
        self.assertTrue(three["waits"])
        self.assertIsNone(three["eta"])
        self.assertEqual(three["days"]["early"], 2)

    def test_finished_work_is_ticked_off(self):
        log = self.log((at(1), 0, 0), (at(2), 10, 10), (at(3), 20, 20))
        one = dashboard.forecast(log, self.plan(), at(4))[0][0]
        self.assertTrue(one["finished"])
        self.assertEqual(one["share"], 1)

    def test_open_counts_get_the_largest_open_number_as_total(self):
        self.assertEqual(dashboard.with_baselines([(1, -4, 0), (2, -7, 0), (3, 0, 0)]), [(1, 3, 7), (2, 0, 7), (3, 7, 7)])


class Plan(unittest.TestCase):
    def test_the_plan_names_only_known_subjects_and_kinds(self):
        plan = json.loads(dashboard.PLAN.read_text(encoding="utf-8"))
        tasks = [task for phase in plan["phases"] for task in phase["tasks"]]
        self.assertEqual(len({task["id"] for task in tasks}), len(tasks))
        for task in tasks:
            self.assertIn(task["subject"], plan["subjects"])
            self.assertLessEqual(set(task["kinds"]), set(plan["kinds"]))
        self.assertIn("/*DATA*/null", dashboard.PAGE.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
