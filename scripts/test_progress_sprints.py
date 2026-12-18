# SPDX-License-Identifier: Apache-2.0
"""Boundary cases for the weekly overview. No catalog measurement is needed."""

from datetime import datetime
import json
from pathlib import Path
import unittest

from progress_sprints import BERLIN, sprints, sunday_report


def at(day, hour=0):
    return datetime(2026, 12, day, hour, tzinfo=BERLIN).timestamp()


GOAL = {"node": "1.1.E", "kind": "openings", "title": "Jede Einheit in Physik E hat einen Einstieg.", "target": "alle", "acceptance": "Der Nachweis liegt auf main."}
SPRINT = {"start": "2026-12-14", "end": "2026-12-20", "confirmed": "2026-12-13",
          "contribution": "Die Einheiten bekommen verständliche Einstiege.", "goals": [GOAL]}
KICKOFF = dict(SPRINT, start="2026-12-12", end="2026-12-14", confirmed="2026-12-12")
RATE = {"early": 6, "late": 1, "days": 3, "items": 18, "first": "2026-11-29", "last": "2026-12-01"}


def count(kind, done, total, group, order, week=0, pace=RATE, by_open=False):
    return {"kind": kind, "group": group, "done": done, "total": total, "open": total - done,
            "week": week, "pace": pace, "order": order, "byOpen": by_open}


def node(key, label, rows=(), children=(), percent=50, units=1):
    return {"id": key, "label": label, "units": units, "percent": percent, "finished": percent == 100,
            "rows": list(rows), "children": list(children), "eta": None, "unknown": []}


def state(when, done, total=10, *, extra=(), percent=50, units=10, merge=True, title="Titel"):
    e = node("1.1.E", "Mechanik", children=[
        node("1.1.E.openings", "Einstiege", [count("openings", done, total, "openings", 4, week=2)])])
    hesse = node("1", "Hessen", children=[node("1.1", "Physik", children=[e]), *extra],
                 percent=percent, units=units)
    flow = node("2", "Gemeinsamer Lernfluss", percent=percent / 10)
    return {"time": when, "sha": "abc", "title": title, "merge": merge, "root": node("all", "Gesamt", children=[hesse, flow])}


def report(log, when, spec=SPRINT):
    return sprints({"sprints": [spec]}, log, when)


def example():
    return {"sprints": [dict(SPRINT, confirmed=None, goals=[
        {"title": "Der Zuschnitt ist fertig.", "node": "1", "group": "structure", "target": "alle", "acceptance": "Der Nachweis liegt auf main."},
        dict(GOAL, title="Jedes Ziel hat ein Bild.", node="1", kind="images"), GOAL,
        dict(GOAL, title="Alle Einheiten in Q1 haben einen Einstieg.", node="1.1.Q1"),
    ])]}


class WeeklySprints(unittest.TestCase):
    def test_block_goal_needs_every_named_block(self):
        goal = dict(GOAL, kind="test_blocks", blocks=["a", "b"])
        report([], at(15), dict(SPRINT, goals=[goal]))
        for changes in (dict(blocks=[]), dict(blocks=["a", "a"]), dict(target=1), dict(kind="openings")):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                report([], at(15), dict(SPRINT, goals=[dict(goal, **changes)]))

    def test_goal_view_keeps_an_active_sunday_report_short(self):
        data = report([state(at(11), 0), state(at(13), 1)], at(13, 12), KICKOFF)
        text = sunday_report(data, {"pathCount": 0, "done": 1, "total": 174,
                                    "places": [], "placesTotal": 17})
        self.assertIn("Zwischenstand", text)
        self.assertIn("1 von 174", text)
        self.assertIn("0 von 17", text)
        self.assertNotIn("Prozentpunkte", text)
        self.assertNotIn("je Arbeitstag", text)
        self.assertLessEqual(len(text.splitlines()), 5)

    def test_live_sprint_file_has_a_valid_structure_without_pinning_owner_decisions(self):
        path = Path(__file__).parent / "config/progress-dashboard-sprints.json"
        sprints(json.loads(path.read_text()), [], at(12))

    def test_confirmed_successor_starts_at_success_and_freezes_the_same_day_review(self):
        opening = dict(KICKOFF, end="2026-12-13", goals=[dict(GOAL, target=5)])
        log = [state(at(11), 0), state(at(13, 8), 5), state(at(13, 10), 3), state(at(14), 7)]
        config = {"sprints": [opening, SPRINT]}
        self.assertEqual(sprints(config, log, at(13, 7))["current"]["start"], "2026-12-12")
        sunday = sprints(config, log, at(13, 11))
        done, active = sunday["review"][0], sunday["current"]
        self.assertTrue(done["closed"])
        self.assertEqual((done["end"], done["reached"], done["goals"][0]["current"]), ("2026-12-13", 1, 5))
        self.assertEqual((active["start"], active["plannedStart"], active["end"]),
                         ("2026-12-13", "2026-12-14", "2026-12-20"))
        self.assertEqual((active["goals"][0]["start"], active["goals"][0]["current"]), (5, 3))
        self.assertEqual((len(done["deliveries"]), len(active["deliveries"])), (1, 1))
        self.assertIsNone(sunday["proposal"])
        text = sunday_report(sunday)
        self.assertIn("12. bis 13. Dezember 2026 · 1 von 1 Ziel erreicht", text)
        self.assertIn("Bestätigter Sprint · 13. bis 20. Dezember 2026", text)
        self.assertNotIn("Bestätigter Sprint · 13. bis 20.", sunday_report(sprints(config, log, at(20))))
        monday = sprints(config, log, at(14))
        self.assertEqual(monday["review"][0]["goals"][0]["current"], 5)
        self.assertEqual((monday["current"]["day"], monday["current"]["reached"]), (2, 0))

    def test_early_start_requires_real_evidence_and_the_owners_confirmation(self):
        first = dict(SPRINT, confirmed="2026-12-14")
        second = dict(SPRINT, start="2026-12-21", end="2026-12-27", confirmed="2026-12-16")
        log = [state(at(15), 10)]
        def active(left, right, day):
            return sprints({"sprints": [left, right]}, log, at(day))["current"]["start"]
        self.assertEqual(active(first, second, 15), "2026-12-14")
        self.assertEqual(active(first, second, 16), "2026-12-16")
        self.assertEqual(active(first, dict(second, confirmed=None), 16), "2026-12-14")
        for goals in ([GOAL, dict(GOAL, kind="missing")], [dict(GOAL, withdrawn="2026-12-15")]):
            self.assertEqual(active(dict(first, goals=goals), second, 16), "2026-12-14")

    def test_owner_can_withdraw_on_the_actual_first_day_of_an_early_sprint(self):
        first = dict(KICKOFF, end="2026-12-13")
        second = dict(SPRINT, goals=[GOAL, dict(GOAL, kind="missing", withdrawn="2026-12-13")])
        log = [state(at(13, 8), 10)]
        report = sprints({"sprints": [first, second]}, log, at(13, 9))["current"]
        self.assertEqual((report["start"], report["total"]), ("2026-12-13", 1))
        self.assertEqual(report["goals"][1]["withdrawn"], "2026-12-13")
        with self.assertRaises(ValueError):
            sprints({"sprints": [first, dict(second, confirmed="2026-12-14")]}, log, at(14))

    def test_two_handoffs_on_one_day_keep_each_result_and_the_new_baseline(self):
        first = dict(KICKOFF, end="2026-12-13", goals=[dict(GOAL, target=3)])
        second = dict(SPRINT, goals=[dict(GOAL, target=6)])
        third = dict(SPRINT, start="2026-12-21", end="2026-12-27")
        log = [state(at(11), 0), state(at(13, 9), 3), state(at(13, 12), 6), state(at(13, 15), 7)]
        report = sprints({"sprints": [first, second, third]}, log, at(13, 16))
        active = report["current"]
        self.assertEqual((active["start"], active["end"]), ("2026-12-13", "2026-12-27"))
        self.assertEqual((active["goals"][0]["start"], active["goals"][0]["current"]), (6, 7))
        self.assertEqual([s["goals"][0]["current"] for s in report["review"][:2]], [6, 3])
        self.assertEqual([len(s["deliveries"]) for s in [active, *report["review"][:2]]], [1, 1, 1])
        self.assertIn("Rückblick 13. Dezember 2026 · 1 von 1 Ziel erreicht", sunday_report(report))

    def test_estimate_starts_at_actual_handoff_and_missing_work_stays_visible(self):
        weekly = dict(SPRINT, start="2027-01-11", end="2027-01-17", goals=[dict(GOAL, target=5)])
        opening = dict(KICKOFF, end="2026-12-13", goals=[dict(GOAL, target=2)])
        rolling = dict(confirmed="2026-12-15", estimateDays=2, goals=[dict(GOAL, target=8)],
                       contribution="Eine Fahrt messen.")
        successor = dict(rolling, goals=[GOAL])
        config = {"sprints": [opening, weekly, rolling, successor]}
        log = [state(at(13, 9), 2), state(at(15, 3), 5), state(at(17, 8), 7), state(at(17, 10), 8)]
        data = sprints(config, log, at(15, 7))
        active = data["current"]
        self.assertEqual((active["start"], active["end"], active["days"]), ("2026-12-15", "2026-12-16", 2))
        self.assertTrue(active["estimated"])
        self.assertFalse(active["overdue"])
        self.assertIn("Rückblick 13. bis 15. Dezember 2026 · 1 von 1 Ziel erreicht", sunday_report(data))
        self.assertIn("Bestätigter Sprint · seit 15.12.2026 · Abschluss geschätzt 16.12.2026", sunday_report(data))
        late = sprints(config, log, at(17, 9))["current"]
        self.assertTrue(late["overdue"])
        self.assertFalse(late["closed"])
        self.assertEqual((late["end"], late["goals"][0]["current"]), ("2026-12-16", 7))
        after = sprints(config, log, at(17, 11))
        self.assertEqual(after["review"][0]["end"], "2026-12-17")
        self.assertNotIn("estimated", after["review"][0])
        self.assertEqual((after["current"]["start"], after["current"]["end"]), ("2026-12-17", "2026-12-18"))
        self.assertEqual(after["current"]["goals"][0]["start"], 8)

    def test_final_result_is_frozen_until_a_successor_is_confirmed(self):
        spec = dict(confirmed="2026-12-15", estimateDays=2, goals=[GOAL], contribution="Kurzer Weg.")
        history = [state(at(15), 4), state(at(16), 10), state(at(17), 8)]
        done = report(history, at(18), spec)["current"]
        self.assertTrue(done["closed"])
        self.assertEqual((done["end"], done["reached"]), ("2026-12-16", 1))
        self.assertNotIn("overdue", done)
        self.assertEqual(done["goals"][0]["current"], 10)

    def test_estimate_is_separate_from_a_fixed_week(self):
        estimate = dict(confirmed="2026-12-20", estimateDays=2, goals=[GOAL], contribution="Kurzer Weg.")
        self.assertEqual(report([], at(20), estimate)["current"]["end"], "2026-12-21")
        for bad in (dict(estimateDays=0), dict(estimateDays=True), dict(estimateDays=1.5),
                    dict(start="2026-12-15"), dict(end="2027-01-24"), dict(confirmed=None)):
            with self.assertRaises(ValueError):
                report([], at(20), dict(estimate, **bad))

    def test_completed_start_and_withdrawal_need_no_new_commit(self):
        second = dict(SPRINT, start="2026-12-21", end="2026-12-27", confirmed="2026-12-14")
        log = [state(at(13), 10)]
        third = dict(SPRINT, start="2026-12-28", end="2026-12-31", confirmed="2026-12-14")
        result = sprints({"sprints": [SPRINT, second, third]}, log, at(14, 8))
        self.assertEqual(result["current"]["plannedStart"], "2026-12-28")
        self.assertEqual([item["reached"] for item in result["review"][:2]], [1, 1])
        removed = dict(GOAL, kind="missing", withdrawn="2026-12-16")
        first = dict(SPRINT, goals=[dict(GOAL, withdrawn="2026-12-18"), removed])
        config = {"sprints": [first, second]}
        self.assertNotIn("plannedStart", sprints(config, log, at(15))["current"])
        result = sprints(config, log, at(19))
        self.assertEqual(result["current"]["start"], "2026-12-16")
        self.assertEqual((result["review"][0]["total"], result["review"][0]["reached"]), (1, 1))
        self.assertIsNone(result["review"][0]["goals"][0]["withdrawn"])

    def test_owner_kickoff_bridges_sunday_once_then_resumes_weekly_cadence(self):
        log = [state(at(11, 23), 2), state(at(12), 3), state(at(14, 23), 7), state(at(15), 8)]
        for day in (12, 13, 14):
            data = report(log, at(day), KICKOFF)
            current, proposal = data["current"], data["proposal"]
            self.assertEqual((current["day"], current["days"]), (day - 11, 3))
            self.assertEqual(current["contribution"], KICKOFF["contribution"])
            self.assertEqual(current["goals"][0]["acceptance"], GOAL["acceptance"])
            self.assertEqual((proposal["start"], proposal["end"], proposal["days"]), ("2026-12-15", "2026-12-20", 6))
            self.assertIsNone(proposal["confirmed"])
            self.assertTrue(proposal["contribution"])
            self.assertEqual(proposal["goals"][0]["acceptance"], GOAL["acceptance"])
            self.assertIn("Im laufenden Sprint", proposal["goals"][0]["note"])
            self.assertEqual([(w["start"], w["end"], w["closed"]) for w in data["review"]],
                             [("2026-12-05", "2026-12-11", True), ("2026-11-28", "2026-12-04", True)])
        self.assertIn(KICKOFF["contribution"], sunday_report(data))
        later = report(log, at(15), KICKOFF)
        self.assertEqual(later["proposal"]["start"], "2026-12-15")
        self.assertEqual(later["review"][0]["goals"][0]["current"], 7)
        self.assertEqual(later["proposal"]["goals"][0]["start"], 7)
        self.assertEqual(later["proposal"]["goals"][0]["current"], 8)
        next_sprint = dict(SPRINT, start="2026-12-15")
        following = sprints({"sprints": [KICKOFF, next_sprint]}, log, at(16))
        self.assertEqual(following["current"]["days"], 6)
        self.assertEqual(following["proposal"]["start"], "2026-12-21")

    def test_only_the_designated_first_dates_can_cross_the_weekend(self):
        for bad in ([KICKOFF, SPRINT], [dict(SPRINT, start="2026-12-11", end="2026-12-14")],
                    [dict(SPRINT, start="2026-12-07", end="2026-12-08", confirmed=None), KICKOFF]):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                sprints({"sprints": bad}, [], at(12))

    def test_each_recorded_sprint_needs_contribution_and_acceptance(self):
        for confirmed in (None, "2026-12-13"):
            for value in (None, "", "  ", 42):
                with self.assertRaises(ValueError):
                    report([], at(15), dict(SPRINT, contribution=value, confirmed=confirmed))
                with self.assertRaises(ValueError):
                    report([], at(15), dict(SPRINT, goals=[dict(GOAL, acceptance=value)], confirmed=confirmed))
        missing = dict(GOAL)
        del missing["acceptance"]
        with self.assertRaises(ValueError):
            report([], at(15), dict(SPRINT, goals=[missing]))

    def test_acceptance_checks_are_visible_without_changing_measured_product_counts(self):
        check = dict(GOAL, kind="intro_mapped", title="Der Einstieg ist sichtbar.",
                     acceptance="Beide Ansichten zeigen denselben Einstieg.")
        log = [state(at(5), 4), state(at(11), 4), state(at(12), 4), state(at(13), 4)]
        for timeline, hits in zip(log, (0, 1, 1, 2)):
            timeline["root"]["children"][0]["children"][0]["children"][0]["checks"] = [
                {"kind": "intro_mapped", "label": "sichtbare Einstiege", "group": "proof",
                 "done": hits, "total": 2, "open": 2 - hits,
                 "criteria": [{"label": "Beide Ansichten", "met": hits == 2}]}]
            timeline["sha"] = "a" * 40
        result = report(log, at(13, 12), dict(KICKOFF, goals=[check, GOAL]))
        current = result["current"]
        proof, ordinary = current["goals"]
        self.assertEqual((proof["start"], proof["current"], proof["total"], proof["done7"]), (1, 2, 2, 2))
        self.assertEqual(proof["status"], "erreicht")
        self.assertEqual(proof["criteria"], [{"label": "Beide Ansichten", "met": True}])
        self.assertNotIn("criteria", ordinary)
        self.assertEqual((ordinary["start"], ordinary["current"], ordinary["total"]), (4, 4, 10))
        self.assertEqual(current["delta1"], 0)
        self.assertEqual(current["forGoals"], 1)
        self.assertEqual(current["deliveries"][1]["effect"], "Physik E · sichtbare Einstiege +1")
        self.assertEqual(current["deliveries"][1]["url"], "https://github.com/enpasos/skillpilot/commit/" + "a" * 40)
        self.assertFalse(current["deliveries"][0]["forGoals"])
        self.assertEqual(result["proposal"]["goals"][0]["kind"], "openings")
        self.assertEqual(len(result["proposal"]["goals"]), 1)

    def test_explicit_follow_up_keeps_its_order_until_tuesday_then_takes_only_real_remainders(self):
        def measured(day, proof):
            entry = state(at(day), 2)
            entry["root"]["id"] = "0"
            entry["root"]["checks"] = [
                {"kind": "seen", "group": "proof", "done": proof, "open": 2 - proof, "total": 2,
                 "label": "Sichtbare Bausteine"}]
            return entry

        proof = dict(GOAL, node="0", kind="seen", title="Die Bausteine sind sichtbar.")
        kickoff = dict(KICKOFF, decision="Diese beiden Ergebnisse haben Vorrang.", goals=[proof, GOAL])
        planned = [dict(GOAL, kind=kind, title=kind) for kind in ("labels", "cards", "images", "sources")]
        next_week = dict(SPRINT, start="2026-12-15", confirmed=None, goals=planned)
        config = {"sprints": [kickoff, next_week]}
        log = [measured(11, 0), measured(12, 1), measured(14, 1), measured(16, 2)]
        ongoing = sprints(config, log, at(14, 23))
        self.assertEqual(ongoing["current"]["decision"], kickoff["decision"])
        first = ongoing["current"]["goals"][0]
        self.assertEqual((first["start"], first["current"], first["total"]), (0, 1, 2))
        self.assertEqual(ongoing["current"]["forGoals"], 1)
        self.assertEqual([g["kind"] for g in ongoing["proposal"]["goals"]], [g["kind"] for g in planned])
        tuesday = sprints(config, log, at(15))
        self.assertEqual([g["kind"] for g in tuesday["proposal"]["goals"]],
                         ["seen", "openings", "labels", "cards", "images"])
        self.assertIn("offen geblieben", tuesday["proposal"]["goals"][0]["note"])
        wednesday = sprints(config, log, at(16))
        self.assertEqual([g["kind"] for g in wednesday["proposal"]["goals"]],
                         ["openings", "labels", "cards", "images", "sources"])
        self.assertIn("nach Sprintende", wednesday["review"][0]["goals"][0]["note"])
        explicit = sprints({"sprints": [kickoff, dict(next_week, confirmed="2026-12-15")]}, log, at(15))
        self.assertEqual([g["kind"] for g in explicit["current"]["goals"]], [g["kind"] for g in planned])

    def test_cancelled_and_duplicate_goals_do_not_return_in_the_proposal(self):
        cancelled = dict(GOAL, kind="labels", withdrawn="2026-12-13")
        first = dict(KICKOFF, goals=[GOAL, cancelled])
        second = dict(SPRINT, start="2026-12-15", confirmed=None,
                      goals=[dict(GOAL, kind="labels"), dict(GOAL, kind="cards"), GOAL])
        config = {"sprints": [first, second]}
        data = sprints(config, [state(at(11), 0), state(at(14), 3)], at(15))
        self.assertEqual([g["kind"] for g in data["proposal"]["goals"]], ["openings", "cards"])
        self.assertEqual(data["review"][0]["goals"][1]["withdrawn"], "2026-12-13")

    def test_completed_repeat_is_removed_but_a_new_higher_target_is_eligible(self):
        first = dict(KICKOFF, goals=[dict(GOAL, target=4)])
        second = dict(SPRINT, start="2026-12-15", confirmed=None,
                      goals=[dict(GOAL, target=4), dict(GOAL, target=8)])
        log = [state(at(11), 0), state(at(14), 3), state(at(15), 4)]
        result = sprints({"sprints": [first, second]}, log, at(15))
        self.assertEqual([g["target"] for g in result["proposal"]["goals"]], [8])

    def test_calendar_week_and_measured_target_are_enforced(self):
        for bad in (dict(end="2026-12-21"), dict(end="2026-12-13"), dict(start="2026-12-13", end="2026-12-15"),
                    dict(goals=[GOAL] * 6), dict(goals=[]), dict(goals=[dict(GOAL, target="80%")]),
                    dict(goals=[dict(GOAL, status="erreicht")]), dict(goals=[dict(GOAL, group="structure")]),
                    dict(confirmed="2026-12-21"), dict(goals=[dict(GOAL, withdrawn="2026-12-23")])):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                report([], at(15), dict(SPRINT, **bad))
        with self.assertRaises(ValueError):
            sprints({"sprints": [SPRINT, SPRINT]}, [], at(15))
        self.assertEqual(report([], at(15), dict(SPRINT, end="2026-12-16"))["current"]["days"], 3)

    def test_first_proposal_is_not_a_promise_and_two_prior_weeks_remain_visible(self):
        config = example()
        data = sprints(config, [state(at(1), 0), state(at(12), 1)], at(12, 12))
        self.assertIsNone(data["current"])
        proposal = data["proposal"]
        self.assertFalse(proposal["confirmed"])
        self.assertEqual((proposal["start"], proposal["end"]), ("2026-12-14", "2026-12-20"))
        self.assertEqual([g["kind"] for g in proposal["goals"]], ["structure", "images", "openings", "openings"])
        self.assertTrue(all(g["status"] is None for g in proposal["goals"]))
        self.assertIn("Lernfluss", data["choice"])
        self.assertEqual([r["start"] for r in data["review"]], ["2026-12-07", "2026-11-30"])
        self.assertFalse(data["review"][0]["closed"])
        self.assertIsNone(data["review"][1]["delta1"])

    def test_first_proposal_uses_the_four_measured_rows_without_multiplying_a_shared_rate(self):
        config = example()
        common = dict(RATE, early=41, late=18, last="2026-12-11")
        extra = [
            node("1.2.Q2.structure", "Zuschnitt", [count("placed", 30, 37, "structure", 0, week=63)]),
            node("1.1.E.structure", "Zuschnitt", [count("sized", 11, 12, "structure", 1, pace=None),
                                                    count("incourse", 10, 21, "structure", 2, pace=None)]),
            node("1.1.Q1", "Feld", [count("openings", 4, 12, "openings", 5)]),
            node("1.1.Q2.media", "Bilder", [count("images", 5, 40, "media", 6, week=1, pace=common)]),
            node("1.2.E.media", "Bilder", [count("images", 1, 25, "media", 7, week=1, pace=common)]),
        ]
        data = sprints(config, [state(at(12), 14, 29, extra=extra)], at(12, 12))
        goals = data["proposal"]["goals"]
        self.assertEqual([g["open"] for g in goals], [19, 59, 15, 8])
        self.assertEqual([g["done7"] for g in goals[:2]], [63, 2])
        self.assertEqual([g["pace"] for g in goals[:2]], ["nur für einen Teil gemessen", "41 je Arbeitstag"])

    def test_shared_rate_has_a_combined_warning_even_when_neither_part_is_over_budget(self):
        first, second = example()["sprints"][0]["goals"][2:]
        second_node = node("1.1.Q1", "Feld", [count("openings", 4, 8, "openings", 5)])
        log = [state(at(12), 5, extra=[second_node])]

        def proposed(goals):
            return report(log, at(12), dict(SPRINT, confirmed=None, goals=goals))["proposal"]

        both = proposed([first, second])
        self.assertFalse(any(g["ambitious"] for g in both["goals"]))
        self.assertEqual(both["notices"], [
            "Zusammen 9 Einstiege. Mit bisherigen Pausen wären in einer Woche rund 7 zu erwarten."])
        self.assertEqual(proposed([first, first])["notices"], [])
        self.assertEqual(proposed([first, dict(second, target=5)])["notices"], [])
        self.assertEqual(proposed([first, dict(second, withdrawn="2026-12-17")])["notices"], [])

    def test_an_achieved_goal_reopened_later_does_not_displace_unfinished_work(self):
        another = node("1.2.E.media", "Bilder", [count("images", 0, 4, "media", 0)])
        log = [state(at(13), 1), state(at(19), 10), state(at(21), 10, 12, extra=[another])]
        result = report(log, at(21, 12))
        self.assertEqual(result["review"][0]["reached"], 1)
        self.assertEqual(result["proposal"]["goals"][0]["node"], "1.2.E.media")

    def test_missing_confirmation_during_the_week_stays_a_proposal(self):
        for confirmation in (None, "2026-12-17"):
            data = report([state(at(13), 1), state(at(15), 10)], at(16), dict(SPRINT, confirmed=confirmation))
            self.assertIsNone(data["current"])
            self.assertIsNone(data["proposal"]["goals"][0]["status"])

    def test_midnight_is_berlin_local_and_the_next_monday_is_too_late(self):
        log = [state(at(14)-1, 2), state(at(14), 3), state(at(21)-1, 9), state(at(21), 10)]
        result = report(log, at(21))["review"][0]
        goal = result["goals"][0]
        self.assertEqual((goal["start"], goal["current"], goal["total"]), (2, 9, 10))
        self.assertEqual(goal["status"], "nicht erreicht")
        self.assertEqual(result["reached"], 0)
        self.assertIn("nach Sprintende erreicht", goal["note"])
        self.assertIsNone(report(log, at(21))["proposal"])
        self.assertEqual(len(result["deliveries"]), 2)

    def test_growing_all_follows_the_new_scope_and_numeric_targets_stay_fixed(self):
        log = [state(at(12), 2), state(at(16), 10, 15), state(at(19), 15, 15)]
        numeric = dict(GOAL, target=10)
        before = report(log, at(16), dict(SPRINT, goals=[GOAL, numeric]))["current"]
        self.assertEqual(before["day"], 3)
        self.assertEqual([g["status"] for g in before["goals"]], ["im Plan", "erreicht"])
        self.assertEqual([g["open"] for g in before["goals"]], [5, 0])
        self.assertEqual(before["goals"][0]["startTotal"], 10)
        self.assertEqual(before["reached"], 1)
        self.assertEqual(report(log, at(19))["current"]["reached"], 1)

    def test_status_uses_elapsed_time_from_baseline(self):
        for done, status in ((5, "hinter dem Plan"), (6, "im Plan"), (10, "erreicht")):
            current = report([state(at(13), 2), state(at(17), done)], at(17, 12))["current"]
            self.assertEqual(current["goals"][0]["status"], status)

    def test_removed_goal_remains_dated_without_counting_towards_the_commitment(self):
        log = [state(at(13), 1), state(at(18), 9)]
        spec = dict(SPRINT, goals=[dict(GOAL, withdrawn="2026-12-16")])
        self.assertEqual(report(log, at(15), spec)["current"]["total"], 1)
        data = report(log, at(21), spec)
        result = data["review"][0]
        self.assertEqual(result["total"], 0)
        self.assertEqual(result["goals"][0]["withdrawn"], "2026-12-16")
        self.assertIsNone(result["goals"][0]["status"])
        self.assertEqual(result["forGoals"], 0)

    def test_review_uses_only_merges_for_deliveries_but_all_states_for_effects(self):
        log = [state(at(13), 0, percent=44.6, units=187), state(at(14), 2, merge=False),
               state(at(15), 6, title="Vier Einstiege (#123)"), state(at(16), 6, title="Textpflege"),
               state(at(17), 6, percent=44.5, units=262, merge=False)]
        review = report(log, at(24))["review"][0]
        self.assertEqual((review["delta1"], review["delta2"], review["unitsAdded"]), (-0.1, -0.01, 75))
        self.assertEqual(review["forGoals"], 1)
        first, second = review["deliveries"]
        self.assertEqual(first["title"], "Vier Einstiege")
        self.assertEqual(first["effect"], "4 Einstiege in Physik E")
        self.assertEqual(second["effect"], "kein Knoten bewegt")

    def test_grouped_work_pools_measurements_once_and_keeps_partial_pace_visible(self):
        columns = [count("placed", 1, 4, "structure", 0, week=2), count("sized", 0, 1, "structure", 1, pace=None)]
        scope = node("1.2", "Mathematik", rows=columns)
        group = {"title": "Der Zuschnitt ist fertig.", "node": "1", "group": "structure", "target": "alle", "acceptance": "Der Nachweis liegt auf main."}
        spec = dict(SPRINT, confirmed=None, goals=[group, GOAL])
        proposal = report([state(at(12), 0, extra=[scope])], at(12), spec)["proposal"]
        structure, openings = proposal["goals"]
        self.assertEqual((structure["current"], structure["total"], structure["open"], structure["done7"]), (1, 5, 4, 2))
        self.assertEqual(structure["pace"], "nur für einen Teil gemessen")
        self.assertTrue(openings["ambitious"])
        self.assertIn("6 je Arbeitstag", openings["pace"])
        self.assertIn("01.12.", openings["pace"])

    def test_unfinished_objective_goes_first_then_other_parts_in_plan_order(self):
        extra = [node(f"1.2.{i}", "Bilder", [count("images", 0, 1, "media", i)]) for i in reversed(range(6))]
        data = report([state(at(12), 1), state(at(18), 3, extra=extra)], at(20, 12))
        proposal = data["proposal"]
        self.assertEqual(proposal["start"], "2026-12-21")
        self.assertEqual([g["node"] for g in proposal["goals"]], ["1.1.E", "1.2.0", "1.2.1", "1.2.2", "1.2.3"])
        self.assertIsNone(proposal["confirmed"])
        self.assertTrue(proposal["contribution"])
        self.assertTrue(all(g["acceptance"].strip() for g in proposal["goals"]))

    def test_review_ignores_scope_growth_as_progress_for_open_issue_counters(self):
        def at_size(day, done, total):
            scope = node("1.1.E.structure", "Zuschnitt", [count("sized", done, total, "structure", 1, by_open=True)])
            return state(at(day), 5, extra=[scope], title="Merge pull request #123 from org/branch\n\nEinheiten (PR #123)")

        goal = {"node": "1", "title": "Der Zuschnitt ist fertig.", "group": "structure", "target": "alle", "acceptance": "Der Nachweis liegt auf main."}
        log = [at_size(12, 4, 6), at_size(14, 5, 7), at_size(17, 7, 7)]
        result = report(log, at(21), dict(SPRINT, goals=[goal]))["review"][0]
        self.assertEqual(result["forGoals"], 1)
        self.assertEqual(result["deliveries"][0]["effect"], "Umfang in Physik E +1")
        self.assertEqual(result["deliveries"][1]["title"], "Einheiten")

    def test_dossier_objectives_may_have_no_forecast(self):
        log = [state(at(4), 2), state(at(12), 2)]
        for done, snapshot in enumerate(log):
            snapshot["root"]["children"][1]["rows"].append(
                {"kind": "flow_chat", "group": "flow", "done": done, "total": 3, "open": 3 - done})
        flow = {"node": "2", "title": "Alle Durchläufe sind belegt.", "group": "flow", "target": "alle", "acceptance": "Der Nachweis liegt auf main."}
        result = report(log, at(12), dict(SPRINT, confirmed=None, goals=[flow]))["proposal"]["goals"][0]
        self.assertEqual((result["done7"], result["pace"]), (1, "noch nicht gemessen"))
        self.assertIsNotNone(report(log, at(15))["proposal"])

    def test_review_period_keeps_its_own_scope_after_later_expansion(self):
        spec = dict(SPRINT, end="2026-12-16")
        log = [state(at(12), 3), state(at(16), 10), state(at(17), 10, 40)]
        goal = report(log, at(19), spec)["review"][0]["goals"][0]
        self.assertEqual((goal["total"], goal["status"]), (10, "erreicht"))

    def test_sunday_before_sprint_one_reports_the_week_so_far_and_the_unapproved_proposal(self):
        log = [state(at(6), 0), state(at(11), 4), state(at(13, 11), 8)]
        text = sunday_report(sprints(example(), log, at(13, 12)))
        self.assertIn("7. bis 13. Dezember 2026 · ohne Sprintziele · 2 Lieferungen", text)
        self.assertIn("Stand bis heute", text)
        self.assertIn("Vorschlag, noch nicht bestätigt · 14. bis 20. Dezember", text)
        self.assertIn("2 offen · 6 je Arbeitstag", text)
        self.assertLessEqual(len(text.splitlines()), 10)

    def test_sunday_report_has_room_for_five_remainders_and_five_proposals(self):
        goals = [dict(GOAL, title=f"Ergebnis {i}\nmit Umbruch.", target=i) for i in range(6, 11)]
        spec = dict(SPRINT, goals=goals)
        future = dict(spec, start="2026-12-21", end="2026-12-27", confirmed=None)
        data = sprints({"sprints": [spec, future]}, [state(at(12), 1), state(at(20), 5)], at(20, 17))
        text = sunday_report(data)
        self.assertIn("0 von 5 Zielen erreicht", text)
        self.assertIn("Noch offen", text)
        self.assertIn("5 von 10", text)
        self.assertEqual(text.count("mit Umbruch."), 5)
        self.assertLessEqual(len(text.splitlines()), 10)

    def test_outlook_uses_the_last_forecast_only_within_the_next_three_weeks(self):
        log = [state(at(1), 1)]
        hesse, flow = log[0]["root"]["children"]
        hesse["eta"] = {"early": at(21), "late": at(22)}
        flow["eta"] = {"early": at(22), "late": at(23)}
        flow["unknown"] = ["cards"]
        self.assertEqual(report(log, at(18))["outlook"], [{"id": "1", "title": "Hessen", "date": "2026-12-22"}])
        hesse["eta"]["late"] = datetime(2027, 1, 11, tzinfo=BERLIN).timestamp()
        self.assertEqual(report(log, at(18))["outlook"], [])


if __name__ == "__main__":
    unittest.main()
