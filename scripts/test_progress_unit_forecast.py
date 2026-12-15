# SPDX-License-Identifier: Apache-2.0
"""Use completed units, with stable IDs across measurements and course changes."""

from datetime import datetime
import unittest
from zoneinfo import ZoneInfo

import progress_dashboard as dashboard
import progress_unit_forecast as forecast
from progress_unit_forecast import unit_forecast

BERLIN = ZoneInfo("Europe/Berlin")
EMPTY = frozenset()
UNITS = tuple(f"unit-{n}" for n in range(111))
SCOPE = frozenset(UNITS[:30])


def at(day, hour=12):
    return int(datetime(2026, 1, day, hour, tzinfo=BERLIN).timestamp())


def point(day, count, scope=SCOPE):
    return at(day), scope, frozenset(UNITS[:count])


class UnitForecastTests(unittest.TestCase):
    def test_existing_limits(self):
        self.assertEqual((forecast.MINIMUM_ITEMS, forecast.MINIMUM_DAYS, forecast.REACH),
                         (dashboard.MINIMUM_ITEMS, dashboard.MINIMUM_DAYS, dashboard.REACH))

    def test_empty_incomplete_and_baseline_only_do_not_imply_a_rate(self):
        for history in ([], [(at(1), EMPTY, EMPTY)], [point(1, 0)], [point(1, 15), point(2, 15)],
                        [point(1, 0), point(2, 31)], [point(1, 0), point(4, 10)]):
            with self.subTest(history=history):
                result = unit_forecast(history, at(3), BERLIN)
                self.assertEqual(result["label"], "Noch keine Prognose")
                self.assertEqual(result["sample"], 0)
                self.assertTrue(result["reason"])

    def test_minimum_items_and_distinct_local_days(self):
        base = [point(1, 0), point(2, 5)]
        for last in (point(3, 9), (at(2, 23), SCOPE, frozenset(UNITS[:10]))):
            result = unit_forecast(base + [last], at(3), BERLIN)
            self.assertEqual(result["label"], "Noch keine Prognose")
        # Two Berlin days even though both commits are on the same UTC date.
        history = [point(1, 0), (at(2, 23), SCOPE, frozenset(UNITS[:5])),
                   (at(3, 0), SCOPE, frozenset(UNITS[:10]))]
        self.assertEqual(unit_forecast(history, at(3), BERLIN)["label"], "Januar 2026")
        self.assertEqual(unit_forecast(history, at(3), ZoneInfo("UTC"))["label"], "Noch keine Prognose")

    def test_pauses_count_even_without_new_commits(self):
        history = [point(1, 0), point(2, 4), point(3, 10)]
        result = unit_forecast(history, at(18), BERLIN)
        self.assertEqual(result["sample"], 10)
        self.assertEqual(result["label"], "Februar 2026")
        self.assertIn("17 Kalendertagen", result["reason"])
        self.assertEqual(unit_forecast(history, at(31), BERLIN)["label"], "April 2026")

    def test_reopening_does_not_inflate_either_count(self):
        history = [point(1, 0), point(2, 10), point(3, 0)]
        self.assertEqual(unit_forecast(history, at(3), BERLIN)["sample"], 0)
        result = unit_forecast(history + [point(4, 10)], at(4), BERLIN)
        self.assertEqual(result["sample"], 10)
        self.assertEqual(result["label"], "Noch keine Prognose")
        self.assertEqual(unit_forecast([point(1, 10), point(2, 0), point(3, 10)],
                                       at(3), BERLIN)["sample"], 0)

    def test_lost_baseline_units_reduce_net_progress(self):
        history = [point(1, 5), point(2, 10), (at(3), SCOPE, frozenset(UNITS[5:15]))]
        self.assertEqual(unit_forecast(history, at(3), BERLIN)["sample"], 5)

    def test_replacement_at_equal_size_starts_a_new_baseline(self):
        changed = SCOPE - {UNITS[29]} | {UNITS[30]}
        history = [point(1, 0), point(2, 5), point(3, 10), point(4, 10, changed)]
        result = unit_forecast(history, at(4), BERLIN)
        self.assertEqual(result["sample"], 0)
        self.assertEqual(result["label"], "Noch keine Prognose")
        history.extend([point(5, 15, changed), point(6, 20, changed)])
        self.assertEqual(unit_forecast(history, at(6), BERLIN)["sample"], 10)

    def test_reach_limits_remaining_work_and_complete_has_no_eta(self):
        for size, label in ((110, "Januar 2026"), (111, "Noch keine Prognose"), (10, "Alle Einheiten geprüft")):
            scope = frozenset(UNITS[:size])
            history = [point(1, 0, scope), point(2, 5, scope), point(3, 10, scope)]
            self.assertEqual(unit_forecast(history, at(3), BERLIN)["label"], label)


class SprintPlanningTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 15, 6, tzinfo=BERLIN).timestamp()
        self.goals = {"total": 174, "known": True, "done": 0, "forecast": {"sample": 0}}

        def sprint(start, end):
            return {"confirmed": f"2026-12-{start}", "start": f"2026-12-{start}", "end": f"2026-12-{end}",
                    "reached": 2, "total": 2, "closed": True}

        self.review = [sprint(14, 15), sprint(14, 14), sprint(14, 14), sprint(13, 14), sprint(13, 13), sprint(12, 13)]
        self.schedule = {"review": self.review, "current": dict(sprint(15, 16), closed=False, reached=0)}

    def model(self):
        return forecast.sprint_scenarios(self.goals, self.schedule, self.now, BERLIN)

    def test_calendar_days_include_pauses_and_each_handoff_day_once(self):
        planning = self.model()
        self.assertEqual((planning["sprints"], planning["days"], planning["remaining"]), (6, 4, 174))
        self.assertEqual([row["label"] for row in planning["scenarios"]],
                         ["November 2027", "November 2028", "Oktober 2030"])
        self.assertEqual([row["days"] for row in planning["scenarios"]], [348, 696, 1392])
        self.assertEqual(planning["daysPerExtraSprint"], 116)
        self.assertEqual(self.goals["forecast"], {"sample": 0})
        self.assertEqual(self.goals["done"], 0)
        self.now += 2 * 86400
        self.goals["done"] = 2
        self.assertEqual(self.model()["scenarios"][0]["days"], 516)

    def test_only_confirmed_closed_achievements_and_no_double_count_at_handoff(self):
        self.schedule["current"] = self.review.pop(0)
        self.assertEqual(self.model()["sprints"], 6)
        self.review.extend([dict(self.review[0], confirmed=None), dict(self.review[0], reached=1),
                            dict(self.review[0], end="2026-12-17"), dict(self.review[0], reached=0, total=0)])
        self.assertEqual(self.model()["sprints"], 6)
        self.schedule = {"review": [], "current": None}
        self.assertIsNone(self.model())

    def test_measured_unit_forecast_has_priority_and_unknown_or_finished_scope_has_no_scenario(self):
        self.goals["known"] = False
        self.assertIsNone(self.model())
        self.goals.update(known=True, done=174)
        self.assertIsNone(self.model())
        scope = frozenset(range(174))
        baseline = [(at(1), scope, EMPTY), (at(2), scope, frozenset(range(8)))]
        self.assertIn("16 neue Abschlüsse", unit_forecast(baseline, at(2), BERLIN)["reason"])
        for n in (15, 16):
            raw = unit_forecast(baseline + [(at(3), scope, frozenset(range(n)))], at(3), BERLIN)
            self.goals.update(done=n, forecast=raw)
            self.assertEqual(self.model() is None, n == 16)


if __name__ == "__main__":
    unittest.main()
