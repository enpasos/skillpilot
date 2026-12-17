# SPDX-License-Identifier: Apache-2.0
"""The course cards define scope, Git supplies the evidence."""
from datetime import date
import hashlib
import json
from unittest import TestCase
from unittest.mock import Mock

from progress_block_evidence import inputs_sha256
from progress_overview import GYM, INVENTORY, SUBJECTS, fingerprint, overview, provisional, totals


class OverviewTest(TestCase):
    def setUp(self):
        self.rows = {}
        self.courses = {}
        self.files = {}
        self.git = Mock(return_value=b"old\n")
        for code, (name, suffix, prefix) in SUBJECTS.items():
            blocks = []
            for profile in ("seki", "gk", "lk"):
                term = "8" if profile == "seki" else "Q2"
                key = code + term
                ids = [key + "-x", key + "-y"]
                row = dict(id=key, title=key, term=term, question="?", goalIds=ids)
                if profile != "lk":
                    blocks.append(row)
                self.courses[prefix+"-"+profile] = dict(bausteine=[
                    dict(id=key, name=key, zeit=term, frage="?", ziele=[dict(id=i) for i in ids],
                         evidence={"review": {"outcome": "passed"}}, aufgabe={"id": "local"})])
            self.rows[name] = dict(complete=True, blocks=blocks)
            for rev in ("now", "old"):
                self.files[rev+":"+GYM+"/canonical/DE_DEU_S_GYM_CANONICAL_"+suffix+".de.json"] = {"goals": []}
        self.task = dict(id="exam", requires=["elsewhere"],
                         examData=dict(coveredGoalIds=["M8-x", "M8-y"], reviewStatus="released"))
        self.files["now:"+GYM+"/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json"]["goals"] += [
            self.task, dict(id="excluded", extendedData={"applicabilityProjection": "excluded"},
                            examData={"coveredGoalIds": ["P8-x", "P8-y"]}),
            dict(id="prep", requires=["MQ2-x", "MQ2-y"], examData={"coveredGoalIds": ["MQ2-x", "extra"]})]
        self.files["now:"+GYM+"/memory-decks/a.de.json"] = dict(cards=[{"originGoalIds": ["M8-x", "M8-y"]}])
        self.files["now:"+GYM+"/materials/mathematik/a.json"] = dict(
            exercises=[{"goalId": g} for g in ("M8-x", "M8-x", "M8-y")])

    def get(self, previous=None, day=17):
        preview = Mock()
        preview.read_bytes.return_value = json.dumps(self.courses).encode()
        def tree(sha):
            return {k.split(":", 1)[1]: k for k in self.files if k.startswith(sha + ":")}
        def read(k):
            return self.files.get(k)
        obj = Mock(read=read, json=read)
        return overview("now", date(2026, 12, day), previous, preview, self.git, tree, obj)

    def test_exact_coverage_deduplicates_profiles_and_exercises(self):
        result = self.get()
        self.assertEqual(4, len(result["blocks"]))
        self.assertEqual([0, 1, 1, 2], totals(result["blocks"]))
        self.assertEqual([2, 0, 0, 0], [b["state"] for b in result["blocks"]])
        self.assertEqual([0, 1, 1, 2], result["delta"])
        self.assertIn("--first-parent", self.git.call_args.args)
        self.git.return_value = b""
        self.assertIsNone(self.get()["delta"])

    def test_changes_and_reordering(self):
        first = self.get()
        b = self.courses["mathe-seki"]["bausteine"][0]
        b["ziele"].reverse()
        self.assertEqual(first["scope"], self.get(first)["scope"])
        b["ziele"][0]["id"] = "M8-z"
        reset = self.get(first)
        self.assertEqual("2026-12-17", reset["reset"])
        self.assertIsNone(self.get(reset, 23)["delta"])
        self.assertEqual([0, 0, 1, 1], self.get(reset, 24)["delta"])
        b["ziele"][0]["id"] = "MQ2-x"
        with self.assertRaises(ValueError):
            fingerprint(list(provisional(self.courses)))

    def test_publication_reads_only_main_and_never_backdates_reviews(self):
        first = self.get()
        b = self.rows["Mathematik"]["blocks"][0]
        evidence = b["evidence"] = {"author": "A", "task": {"id": "exam"}}
        evidence["review"] = dict(reviewer="B", outcome="passed", blockers=[],
                                  inputsSha256=inputs_sha256("Mathematik", b),
                                  report={"path": "report", "sha256": hashlib.sha256(b"ok").hexdigest()})
        self.files["now:report"] = b"ok"
        def publish():
            self.files["now:"+INVENTORY] = json.dumps(dict(schemaVersion=1, subjects=self.rows)).encode()
            return self.get(first)
        self.courses.clear()
        result = publish()
        self.assertFalse(result["provisional"])
        self.assertEqual([1, 1, 1, 2], result["delta"])
        self.files["now:report"] = b"changed"
        self.assertEqual(0, publish()["delta"][0])
        self.files["now:report"] = b"ok"
        evidence["review"]["reviewer"] = "a"
        self.assertEqual(0, publish()["delta"][0])
        self.rows["Physik"]["complete"] = False
        with self.assertRaises(ValueError):
            publish()
