# SPDX-License-Identifier: Apache-2.0
"""Product boundaries, roll-ups, sprint cutoffs and the server's last good measurement."""

from collections import Counter
from copy import deepcopy
from datetime import datetime
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import progress_dashboard as dashboard
from progress_products import BERLIN, WEEK, history_trees, node, products, summarize, walk, window
from progress_sprint_evidence import QUESTION, RUBRIC, UNIT, needs_every_part, opening


class AcceptanceTest(unittest.TestCase):
    def test_application_needs_both_course_profiles_and_the_exact_reviewed_inputs(self):
        from progress_sprint_evidence import (APPLICATIONS, CATALOG, GYM, UNITS, REVIEWS,
                                              application_cases, exam_digest, review_digest)
        for _, _, subject, key in APPLICATIONS:
            def results():
                return [result for _, result, _ in application_cases(files.get, subject, key)]
            material = f"{GYM}/assessments/{subject}/material.md"
            task = {"id": key, "requires": ["a"], "examData": {"reviewStatus": "released", "sourceArtifactPath": material,
                    "scoring": {"steps": [{"points": 4}] * 5, "maxPoints": 20, "passingPoints": 17}}}
            goals = [task, {"id": "a", "requires": ["m"] if subject == "physik" else []}, {"id": "unrelated"}]
            catalog = CATALOG + subject.upper() + ".de.json"
            files = {catalog: json.dumps({"goals": goals})}
            self.assertEqual(results(), [False] * 3)
            proof = f"{UNITS}/applications/{key}"
            files[proof + ".md"] = b"review"
            files[material] = b"task"
            foreign = {}
            if subject == "physik":
                math = {"id": "m", "title": "Geradensteigung"}
                files[CATALOG + "MATHEMATIK.de.json"] = json.dumps({"goals": [math]})
                foreign = {"mathematik": {"m": exam_digest(math)}}
            views = ["de-he-sekii-gk", "de-he-sekii-lk", "de-by-seki", "de-be-sekii-gk"]
            for view in views:
                files[f"{GYM}/composition-views/{subject}/{view}.view.json"] = view.encode()
            files[proof + ".actual.json"] = json.dumps({
                "review": hashlib.sha256(b"review").hexdigest(),
                "files": {material: hashlib.sha256(b"task").hexdigest()}, "foreignGoals": foreign,
                "goals": {g["id"]: exam_digest(g) for g in goals[:2]},
                "offers": {v: hashlib.sha256(v.encode()).hexdigest() for v in views}})
            receipt = json.loads(files[proof + ".actual.json"])
            files[REVIEWS] = json.dumps({key: review_digest(exam_digest(task), receipt["review"], receipt["files"])})
            self.assertEqual(results(), [True, subject == "physik", False])
            # Re-hashing a negative review or a different material cannot confer approval.
            invalid = b"NO APPROVAL"
            for change in ({"review": hashlib.sha256(invalid).hexdigest()},
                           {"files": {material: hashlib.sha256(invalid).hexdigest()}}):
                with patch.dict(files, {proof + ".actual.json": json.dumps({**receipt, **change}),
                                        (material if "files" in change else proof + ".md"): invalid}):
                    self.assertFalse(any(results()))
            if foreign:
                decoy = {"id": "decoy"}
                wrong = {"mathematik": {"decoy": exam_digest(decoy)}}
                with patch.dict(files, {CATALOG + "MATHEMATIK.de.json": json.dumps({"goals": [math, decoy]}),
                                        proof + ".actual.json": json.dumps({**receipt, "foreignGoals": wrong})}):
                    self.assertFalse(any(results()))
            goals[-1]["title"] = "Unrelated change"
            files[catalog] = json.dumps({"goals": goals})
            self.assertTrue(results()[0])
            if foreign:
                with patch.dict(files, {CATALOG + "MATHEMATIK.de.json": b"{}"}):
                    self.assertFalse(any(results()))
            for path in (proof + ".md", material, f"{GYM}/composition-views/{subject}/de-he-sekii-lk.view.json"):
                with patch.dict(files, {path: b"changed"}):
                    self.assertFalse(results()[0])
            goals[1]["title"] = "Changed prerequisite"
            files[catalog] = json.dumps({"goals": goals})
            self.assertEqual(results(), [False] * 3)

    def test_skip_a_whole_part_or_ignore_a_misconception_prevents_credit(self):
        points = {"maxPoints": 10, "passingPoints": 8,
                  "steps": [{"points": n, "description": RUBRIC} for n in (4, 3, 3)]}
        self.assertTrue(needs_every_part(points))
        self.assertFalse(needs_every_part({**points, "passingPoints": 7}))
        self.assertFalse(needs_every_part({**points, "passingPoints": 11}))
        points["steps"][1]["description"] = "Die Rechnung genügt."
        self.assertFalse(needs_every_part(points))

    def test_only_the_reviewed_opening_in_its_actual_position_counts(self):
        goal = {"id": "start", "semanticKind": "orientation"}
        material = {"unit": {"orientationGoalId": "start", "compositionNodeId": UNIT, "viewIds": ["GK"]},
                    "intro": {"de": {"question": QUESTION, "promise": "Eine neue Zahl verstehen."}}}
        first = {"kind": "goalEntry", "goalId": "start"}
        entries = [first, {"kind": "goalEntry", "goalId": "add"}]
        view = {"viewId": "GK", "rootNodes": [{"id": UNIT, "children": entries}]}
        self.assertTrue(opening(view, material, goal))
        self.assertFalse(opening({**view, "viewId": "LK"}, material, goal))
        self.assertFalse(opening(view, material, {**goal, "semanticKind": "understanding"}))
        entries.reverse()
        self.assertFalse(opening(view, material, goal))
        entries.insert(0, first)
        self.assertFalse(opening(view, material, goal))
        entries.pop()
        material["intro"]["de"]["question"] = "Wie addiert man?"
        self.assertFalse(opening(view, material, goal))


NOW = datetime(2026, 12, 12, 12, tzinfo=BERLIN).timestamp()
PLAN = json.loads(dashboard.PLAN.read_bytes())


def fixture():
    # Use the real plan, including all splits, country exceptions and shared content.
    counts = {}
    kinds = {kind: [2, 4] for kind in PLAN["kinds"]}
    for subject in PLAN["subjects"]:
        counts[subject] = {"views/all": {"sections": [3, 3], "views": [2, 2]},
                           "lands/all": {"scopes": [4, 4]}, "findings/all": {"corrected": [5, 5]},
                           "catalog/all": kinds, "catalog/beyond-hesse": kinds,
                           "DE-HE/all": kinds, "DE-SH/all": kinds, "DE-BY/all": kinds}
        for stage, names in (("SekII", ["e-phase", "q1"]), ("SekI", ["j7-g9"])):
            counts[subject][f"DE-HE/{stage}"] = kinds
            for name in names:
                counts[subject][f"DE-HE/{stage}/{name}"] = {**kinds, "label": name, "formulas": [-3, 0]}
    return {"time": NOW, "sha": "a", "merge": True, "title": "Arbeit", "rules": list(dashboard.RULES),
            "counts": counts}


def leaf(key, units, done, total, eta=None):
    item = node(key, key, units)
    item["rows"] = [{"kind": "images", "label": "Bilder", "group": "media",
                     "done": done, "total": total, "open": total - done, "eta": eta}]
    return item


class ProductTest(unittest.TestCase):
    def test_forecast_rows_used_exactly_once(self):
        log = [fixture()]
        phases, _ = dashboard.forecast(log, PLAN, NOW, include_points=False)
        rows = [r for phase in phases for task in phase["tasks"] for r in task["rows"]]
        tree = products(rows, PLAN, log[0]["counts"], node("2", "Lernfluss"))
        nodes = list(walk(tree))
        self.assertEqual(len(nodes), len({n["id"] for n in nodes}))
        by_id = {n["id"]: n for n in nodes}
        self.assertEqual([n["id"] for n in tree["children"]], list("12345"))
        self.assertEqual(len(by_id["5"]["children"]), 15)
        result = [r for item in nodes for r in item["rows"]]
        self.assertCountEqual([row["order"] for row in result], range(len(rows)))
        self.assertEqual(len({(r["task"], r["kind"]) for r in rows}), len(rows))
        for row in result:
            self.assertEqual(rows[row["order"]].items() <= row.items(), True)
        self.assertEqual(len(by_id["1.1.E"]["children"]), 6)
        self.assertEqual(len(by_id["1.1.E.structure"]["rows"]), 5)
        self.assertNotIn("3.1.HE", by_id)
        self.assertIn("4.1.HE", by_id)
        for key in ("3.1", "3.2", "4.1", "4.2", "4.3"):
            common = {"images", "formulas", "passmarks", "cards"}
            self.assertEqual({r["kind"] for r in by_id[key + ".shared"]["rows"]}, common)
            for place in ("SH", "BY"):
                self.assertFalse(any(r["kind"] in common for n in walk(by_id[key + "." + place]) for r in n["rows"]))
        def values(data):
            return Counter((r["task"], r["kind"], r["done"], r["total"]) for r in data)
        self.assertEqual(values(next(dashboard.prior_counts(log, PLAN))), values(rows))

    def test_history_does_not_import_a_later_baseline(self):
        start = fixture()
        later = deepcopy(start)
        later["time"] += WEEK
        later["counts"]["physik"]["DE-HE/SekII/e-phase"]["formulas"] = [-6, 0]
        before, after = dashboard.prior_counts([start, later], PLAN)
        def formulas(rows):
            return next(r for r in rows if r["task"] == "p3-he-ph-2-e-phase" and r["kind"] == "formulas")
        self.assertEqual((formulas(before)["done"], formulas(before)["total"]), (0, 3))
        self.assertEqual((formulas(after)["done"], formulas(after)["total"]), (0, 6))

    def test_weights_and_mean_of_ratios(self):
        root = node("0", "Gesamt")
        subset = leaf("1", 2, 1, 2)
        subset["rows"].append(leaf("x", 1, 100, 100)["rows"][0])
        root["children"] = [subset, leaf("2", 500, 1, 2), leaf("3", 1, 0, 1),
                            leaf("4", 0, 1, 1), leaf("5", 400, 1, 1)]
        summarize(root, {}, NOW, NOW)
        self.assertEqual(subset["percent"], 75)
        self.assertEqual(root["units"], 3)
        self.assertEqual(root["percent"], 62.5)
        parent = node("1.1.E", "Mechanik", 17)
        parent.update(mean=True, children=[leaf("a", 9, 0, 1), leaf("b", 1, 1, 1)])
        summarize(parent, {}, NOW, NOW)
        self.assertEqual((parent["percent"], parent["units"]), (50, 17))

    def test_last_child_date_partial_forecast_and_pause(self):
        parent = node("1", "Hessen")
        first = {"early": NOW + 12 * WEEK, "late": NOW + 20 * WEEK}
        other = {"early": NOW + 14 * WEEK, "late": NOW + 17 * WEEK}
        parent["children"] = [leaf("a", 1, 0, 1, first), leaf("b", 9, 0, 1, other)]
        state = {}
        summarize(parent, state, NOW - WEEK)
        summarize(parent, state, NOW, NOW)
        self.assertEqual(parent["eta"], {"early": other["early"], "late": first["late"]})
        self.assertEqual(parent["etaLabel"], "März bis Mai 2027 · ruht")
        self.assertIn("5. Dezember 2026", parent["detail"])
        parent["children"][0]["rows"][0]["eta"] = None
        summarize(parent, state, NOW, NOW)
        self.assertTrue(parent["etaLabel"].startswith("frühestens "))
        self.assertIn("Bilder", parent["detail"])
        parent["children"][1] = leaf("b", 9, 1, 3)
        summarize(parent, state, NOW, NOW)
        self.assertEqual(parent["etaLabel"], "noch kein Termin")
        self.assertTrue(parent["detail"])
        self.assertNotIn("ruht", parent["etaLabel"])
        self.assertIn("19. Dezember", window({"early": NOW + WEEK, "late": NOW + WEEK}, NOW))

    def test_separate_scale_cannot_hide_unfinished_work_at_the_root(self):
        root = node("0", "Gesamt")
        root["children"] = [leaf("1", 1, 1, 1), leaf("2", 500, 0, 1), leaf("3", 3, 3, 3), leaf("4", 2, 1, 1)]
        summarize(root, {}, NOW, NOW)
        self.assertEqual(root["units"], 6)
        self.assertEqual(root["percent"], 99)
        self.assertFalse(root["finished"])
        self.assertEqual(root["etaLabel"], "noch kein Termin")

    def test_open_never_rounded_to_complete(self):
        parent = node("1", "Hessen")
        parent["children"] = [leaf("a", 999, 30000, 30000), leaf("b", 1, 9999, 10000)]
        summarize(parent, {}, NOW, NOW)
        self.assertEqual(parent["percent"], 99)
        self.assertFalse(parent["finished"])
        self.assertNotIn("fertig", parent["etaLabel"])
        parent["children"][1] = leaf("b", 1, 1, 1)
        summarize(parent, {}, NOW, NOW)
        self.assertEqual((parent["finished"], parent["percent"], parent["etaLabel"]), (True, 100, "fertig"))

    def test_sprint_history_does_not_share_mutable_dossier_trees(self):
        a, b = fixture(), fixture()
        a["time"] -= 2 * WEEK
        log = [a, b]
        flow = leaf("2", 1, 0, 1)
        phases, _ = dashboard.forecast(log, PLAN, NOW, include_points=False)
        result = history_trees(log, PLAN, dashboard.prior_counts(log, PLAN), phases, [flow, flow], NOW)
        self.assertNotIn("percent", flow)
        self.assertNotIn("etaLabel", result[0]["root"]["children"][1])
        self.assertEqual(result[-1]["root"]["delta"], 0)

    def test_cache_key_is_independent_of_ui_plan_and_sprint(self):
        plan = deepcopy(PLAN)
        original = dashboard.measurement_key(plan)
        plan["phases"].reverse()
        plan["learningFlow"] = {}
        plan["kinds"]["images"]["label"] = "neu"
        with patch.object(dashboard, "SPRINTS", Path("missing.json")), patch.object(dashboard, "HOME_PAGE", None):
            self.assertEqual(original, dashboard.measurement_key(plan))
        plan["taskRule"]["marker"] += "-new"
        self.assertNotEqual(original, dashboard.measurement_key(plan))

    def test_saved_snapshot_is_immediate_and_safe_to_embed(self):
        with TemporaryDirectory() as out, patch.object(dashboard, "OUTPUT", Path(out)):
            self.assertIsNone(dashboard.snapshot("home")["root"])
            dashboard.save_snapshot("measuring", {"step": 1, "done": 20, "total": 396})
            self.assertEqual(dashboard.snapshot("home")["measuring"]["done"], 20)
            data = {"root": {"label": "</script>"}, "measuredAt": "2026-12-12T12:00:00+01:00"}
            dashboard.save_snapshot("home", data)
            snapshot = dashboard.snapshot("home", True)
            self.assertEqual(snapshot["measuredAt"], data["measuredAt"])
            self.assertTrue(snapshot["refreshing"])
            self.assertNotIn('"</script>"', dashboard.page(snapshot))
            self.assertEqual(dashboard.snapshot("home", error="failed")["root"], data["root"])

    def test_a_stopped_first_measurement_goes_on_where_it_was(self):
        commits = [{"sha": f"c{i}", "time": i, "merge": False, "title": ""} for i in range(50)]
        counted = []

        def measure(sha, *_):
            if len(counted) == 45:
                raise RuntimeError("stopped")
            counted.append(sha)
            return {"counts": sha}

        plan = {"historyStart": "2026-12-01"}
        with TemporaryDirectory() as out, patch.object(dashboard, "OUTPUT", Path(out)), \
                patch.object(dashboard, "measurement_key", return_value="rules"), \
                patch.object(dashboard, "main_commits", return_value=commits), \
                patch.object(dashboard, "Objects"), patch.object(dashboard, "measure", measure):
            with self.assertRaises(RuntimeError):
                dashboard.history(plan, "main", lambda _: None)
            self.assertEqual(dashboard.snapshot("home")["measuring"], {"step": 1, "done": 40, "total": 50})
            counted.clear()
            log = dashboard.history(plan, "main", lambda _: None)
        self.assertEqual(counted, [f"c{i}" for i in range(40, 50)])
        self.assertEqual([entry["counts"] for entry in log], [c["sha"] for c in commits])


if __name__ == "__main__":
    unittest.main()
