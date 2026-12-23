# SPDX-License-Identifier: Apache-2.0
"""The M9 view of both school subjects: states, honest forecasts and the local note."""
from datetime import datetime, timedelta
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import Mock

from progress_linear_algebra import CRITERIA
from progress_overview import BERLIN, COURSES
from progress_school import (COMPLETE, EMPTY, M9, PACKAGES, READ, STAGES, STARTED, STATUS, school, state,
                             work_note)

ALL = {"closingTask", "lesson", "exercise"}
FOUR = [c for c in CRITERIA if c != "chat"]


class SchoolTest(TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 26, 12, tzinfo=BERLIN)
        self.courses, self.reports = {}, {}
        for code, subject in (("M", "mathematik"), ("P", "physik")):
            blocks = [dict(id=f"{code}{i}", title=f"{code}{i}", question="?", level="E", goalIds=["g"],
                           term=("E1", "E1", "E2", "7", "frei")[i % 5]) for i in range(100)]
            self.courses[code] = dict(subject=subject, blocks=blocks)
            self.reports[code] = dict(subject=subject, buildingBlocks=[
                dict(unitId=b["id"], met=[], missing=sorted(ALL)) for b in blocks])
        self.plan = dict(started="2026-12-22", packages=[
            dict(title="Eins", subject="mathematik", blocks=["M0", "M1"]),
            dict(title="Zwei", subject="physik", blocks=["P0"])])

    def get(self, note=None):
        files = {STATUS: dict(courses=list(self.reports.values())), PACKAGES: self.plan,
                 **{COURSES[c]: self.courses[c] for c in COURSES}}
        return school("now", self.now, Mock(read=lambda k: json.dumps(files[k.split(":", 1)[1]]).encode()), note)

    def confirm(self, count, met=FOUR):
        for row in self.reports["M"]["buildingBlocks"][:count]:
            row.update(met=list(met), missing=[])

    def test_states(self):
        self.assertEqual(EMPTY, state(set(), ALL | {"goal"}))
        self.assertEqual(STARTED, state(set(), {"lesson"}))
        self.assertEqual(COMPLETE, state({"closing"}, set()))
        self.assertEqual(READ, state(set(FOUR), set()))
        self.assertEqual(M9, state(set(CRITERIA), set()))

    def test_no_date_from_a_small_sample_and_never_beyond_ten_times_the_amount(self):
        self.confirm(4)
        result = self.get()
        self.assertFalse(result["pace"]["known"])
        self.assertTrue(all(m["eta"] is None for m in result["stages"] + result["packages"]))
        self.confirm(8)
        result = self.get()
        first, second = result["stages"][:2]
        # 80 blocks in the first half-year. The sample is spread over the terms: M0, M1, M5, M6 count here.
        self.assertEqual("Mathematik 40, Physik 40", first["note"])
        self.assertEqual((80, 4, 76), (first["total"], first["read"], first["left"]))
        self.assertEqual((self.now.date() + timedelta(days=round(76*5/8))).isoformat(), first["eta"])
        self.assertIsNone(second["eta"])
        # 114 open blocks up to this stage and 8 finished ones: 12 finished blocks reach ten times as far.
        self.assertEqual(12, second["needs"])
        self.assertEqual(19, result["total"]["needs"])
        self.assertIsNone(result["total"]["eta"])
        self.assertEqual("Zwei", result["packages"][1]["name"])
        self.assertIsNotNone(result["packages"][1]["eta"])
        self.now = datetime(2026, 12, 23, 12, tzinfo=BERLIN)
        self.assertFalse(self.get()["pace"]["known"])

    def test_m9_counts_apart_and_nothing_is_left_when_all_is_read(self):
        self.confirm(2, CRITERIA)
        package = self.get()["packages"][0]
        self.assertEqual((2, 2, 0, None, None), tuple(package[k] for k in ("m9", "read", "left", "eta", "needs")))

    def test_the_plan_and_the_report_must_match_the_courses(self):
        self.plan["packages"][1]["blocks"] = ["M0"]
        with self.assertRaisesRegex(ValueError, "Zwei"):
            self.get()
        self.plan["packages"].pop()
        self.reports["P"]["buildingBlocks"].pop()
        with self.assertRaisesRegex(ValueError, "physik"):
            self.get()
        self.assertIsNone(school("old", self.now, Mock(read=lambda _: None)))

    def test_the_local_note_expires_and_never_counts(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "note.json"
            self.assertIsNone(work_note(path, self.now))
            note = dict(asOf="2026-12-26T10:00:00+01:00", expires="2026-12-27T10:00:00+01:00", package=1, steps=["x"])
            path.write_text(json.dumps(note))
            seen = work_note(path, self.now)
            self.assertEqual(["x"], seen["steps"])
            self.assertIsNone(work_note(path, self.now + timedelta(days=2)))
        with_note, without = self.get(seen), self.get()
        self.assertEqual({**without, "work": seen}, with_note)

    def test_the_published_plan_names_blocks_of_the_core_courses_once(self):
        root = Path(__file__).resolve().parents[1]
        plan = json.loads((root / PACKAGES).read_bytes())
        known = {s: {b["id"]: b["level"] for b in json.loads((root / COURSES[c]).read_bytes())["blocks"]}
                 for c, s in (("M", "mathematik"), ("P", "physik"))}
        blocks = [key for p in plan["packages"] for key in p["blocks"]]
        self.assertEqual(len(blocks), len(set(blocks)))
        for p in plan["packages"]:
            self.assertLessEqual(len(p["blocks"]), 5)
            self.assertLessEqual({known[p["subject"]][key] for key in p["blocks"]}, set("EGL"))
