# SPDX-License-Identifier: Apache-2.0
"""Only independently checked results of the measured main may advance the home page."""
import hashlib
import json
from pathlib import Path
import unittest
from unittest.mock import patch
from zoneinfo import ZoneInfo

import progress_learning_goals as goals

DOSSIER = (Path(__file__).resolve().parents[1] / goals.DOSSIER).read_bytes()
UNITS = {"A": ("MM01",), "B": ("PM01",)}


def record(name, unit):
    projections = [{"key": code + ":GK", "jurisdiction": code, "accepted": True}
                   for code in goals.COUNTRIES]
    projections.append({"key": "DE-HE:LK", "jurisdiction": "DE-HE", "accepted": True})
    for p in projections:
        p["offeringIds"] = [p["key"]]
    return {"landscapeId": goals.SUBJECTS[name][1], "maturity": "M7", "learningFlow": {
        "schemaVersion": 1, "pathsComplete": True, "projectionsComplete": True,
        "units": [{"id": unit, "projections": projections, "accepted": True, "blockers": []}],
        "paths": [{"id": "p", "label": "Transfer", "unitIds": [unit], "accepted": True, "blockers": []}]}}


class LearningProgress(unittest.TestCase):
    def setUp(self):
        self.rows = [record("Mathematik", "A"), record("Physik", "B")]
        self.flow = self.rows[0]["learningFlow"]
        self.unit = self.flow["units"][0]

    def summary(self):
        return goals.summarize(UNITS, {"curricula": self.rows})

    def test_missing_evidence_has_no_credit_or_invented_path_denominator(self):
        result = goals.summarize(goals.inventory(DOSSIER.decode())[1], {})
        self.assertEqual([s["total"] for s in result["subjects"]], [89, 85])
        self.assertEqual((result["done"], result["pathCount"], result["pathTotal"]), (0, 0, None))
        self.assertFalse(result["known"])
        self.assertEqual(result["places"], [])

    def test_count_only_once_and_only_when_both_subjects_and_all_courses_pass(self):
        self.assertTrue(self.summary()["placesKnown"])
        self.assertEqual(self.summary()["places"], list(goals.COUNTRIES))
        self.assertEqual(self.summary()["done"], 2)
        self.unit["projections"][-1]["accepted"] = False
        result = self.summary()
        self.assertEqual((result["done"], result["pathCount"], result["pathTotal"]), (1, 1, 2))
        self.assertEqual(set(result["places"]), set(goals.COUNTRIES) - {"DE-HE"})

    def test_one_reviewed_idea_does_not_count_once_per_course_or_require_a_complete_unit(self):
        profile = self.unit["projections"][0]
        block = {"goalId": "g", "taskId": "t", "title": "Die Fahrt messen", "projectionKey": profile["key"]}
        self.unit.update(accepted=False, blockers=["another-offer:chat"], reviewedBlocks=[block])
        self.unit["projections"][-1]["accepted"] = False
        result = self.summary()
        self.assertEqual((result["blockCount"], result["offerCount"], result["offerTotal"]), (1, 35, 36))
        self.assertEqual((result["done"], result["pathCount"]), (1, 1))
        profile["accepted"] = False
        self.assertEqual(self.summary()["blockCount"], 0)
        profile["accepted"] = True
        self.unit["reviewedBlocks"].append(dict(block))
        with self.assertRaises(ValueError):
            self.summary()

    def test_offers_count_selectable_durations_and_never_count_internal_controls(self):
        shared, internal = self.unit["projections"][:2]
        shared.update(offeringIds=["G8", "G9"], accepted=False)
        internal.update(offeringIds=[], accepted=True)
        result = self.summary()
        self.assertEqual((result["offerCount"], result["offerTotal"]), (34, 36))
        internal["offeringIds"] = ["G9"]
        with self.assertRaises(ValueError):
            self.summary()

    def test_a_legacy_report_does_not_invent_offered_courses(self):
        for row in self.rows:
            for p in row["learningFlow"]["units"][0]["projections"]:
                del p["offeringIds"]
        result = self.summary()
        self.assertEqual((result["offerCount"], result["offerTotal"]), (0, 0))

    def test_partial_inventory_and_missing_or_obsolete_proof(self):
        self.flow.update(pathsComplete=False, projectionsComplete=False)
        self.assertTrue(self.summary()["known"])
        self.assertFalse(self.summary()["placesKnown"])
        self.unit["blockers"] = ["stale"]
        result = self.summary()
        self.assertEqual((result["done"], result["pathCount"], result["pathTotal"]), (1, 1, None))
        self.assertEqual(result["places"], [])
        self.unit.update(blockers=[], projections=[])
        self.assertEqual(self.summary()["done"], 1)
        self.unit["id"] = "retired"
        self.assertFalse(self.summary()["known"])

    def test_ambiguous_evidence_is_never_silently_counted(self):
        self.unit["projections"].append(dict(self.unit["projections"][0]))
        with self.assertRaises(ValueError):
            self.summary()
        self.unit["projections"].pop()
        self.flow["paths"][0]["unitIds"] = ["other"]
        with self.assertRaises(ValueError):
            self.summary()

    def test_no_automatic_transfer_credit_from_complete_units(self):
        self.flow["paths"][0]["accepted"] = False
        result = self.summary()
        self.assertEqual((result["done"], result["pathCount"], result["pathTotal"]), (2, 1, 2))

    def test_change_in_another_goal_leaves_a_finding_valid(self):
        target = {"id": "T", "title": "Höhe"}
        source = {"goals": [{"id": "U"}, target]}
        digest = hashlib.sha256(json.dumps(target, ensure_ascii=False, sort_keys=True,
                                           separators=(",", ":")).encode()).hexdigest()
        def read(ref):
            self.assertTrue(ref.startswith("head:"))
            return json.dumps(source, indent=2).encode()
        with patch.object(goals, "EXAMPLES", [("Physik", "T", digest, "topic", "finding", "action")]):
            original = goals.obstacles("head", read)
            self.assertIn("blob/head/", original[0]["url"])
            source["goals"][0]["id"] = "other"
            self.assertEqual(original, goals.obstacles("head", read))
            target["title"] = "Änderung"
            self.assertEqual(goals.obstacles("head", read), [])

    def test_average_uses_only_recorded_first_parent_results(self):
        def read(ref):
            sha, path = ref.split(":")
            if path == goals.DOSSIER:
                return DOSSIER
            if path == goals.STATUS:
                self.unit["accepted"] = sha != "start"
                return json.dumps({"curricula": self.rows}).encode()
            return None

        def git(*args):
            self.assertEqual(args, ("log", "--first-parent", "--format=%H", "start..head", "--",
                                    goals.DOSSIER, goals.STATUS))
            return b"head\n"

        with patch.object(goals, "inventory", return_value=({}, UNITS)):
            result = goals.learning_goals([{"sha": "start", "time": 0}, {"sha": "head", "time": 1}],
                                          read, git, 2, ZoneInfo("Europe/Berlin"))
        self.assertEqual(result["forecast"]["sample"], 1)
        self.assertEqual(result["head"], "head")
