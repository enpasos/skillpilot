# SPDX-License-Identifier: Apache-2.0
"""The M9 view of the school subjects: states, honest forecasts and the local note."""
from datetime import datetime, timedelta
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import Mock

from progress_linear_algebra import CRITERIA
from progress_overview import BERLIN, COURSES
from progress_school import (BIOLOGY, BIOLOGY_PARTS, CHEMISTRY, CHEMISTRY_PARTS, COMPLETE, EMPTY, M9, PACKAGES, READ, STAGES, STARTED, STATUS,
                             biology, chemistry, school, state, work_note)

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

    def test_chemistry_has_a_page_and_a_pace_of_its_own(self):
        self.confirm(8)
        alone = self.get()
        terms = (("8", "I"), ("8", "I"), ("E1", "E"), ("Q1", "G"), ("Q1", "L"), ("frei", "X"))
        course = dict(subject="chemie", blocks=[
            dict(id=f"C{i}", title=f"C{i}", question="?", goalIds=["g"], term=term, level=level)
            for i, (term, level) in enumerate(terms * 5)])
        # All blocks are read. The walk in the chat is confirmed for the first six.
        report = dict(subject="chemie", buildingBlocks=[
            dict(unitId=b["id"], met=list(CRITERIA if i < 6 else FOUR), missing=[])
            for i, b in enumerate(course["blocks"])])
        files = {STATUS: dict(courses=[*self.reports.values(), report]), PACKAGES: self.plan, CHEMISTRY["C"]: course,
                 **{COURSES[c]: self.courses[c] for c in COURSES}}
        objects = Mock(read=lambda k: json.dumps(files[k.split(":", 1)[1]]).encode())
        page = chemistry("now", self.now, objects)
        self.assertEqual((30, 30, 6, 24), tuple(page["total"][k] for k in ("total", "read", "m9", "left")))
        self.assertEqual((6, 4), (page["pace"]["done"], page["pace"]["days"]))
        self.assertEqual((self.now.date() + timedelta(days=round(24*4/6))).isoformat(), page["total"]["eta"])
        self.assertEqual([("Klasse 8", "", 10), ("E1", "", 5), ("Q1", "Grundkurs 5, Leistungskurs 5", 10),
                          ("Erweiterungen", "", 5)], [(m["name"], m["note"], m["total"]) for m in page["stages"]])
        self.assertEqual([*CHEMISTRY_PARTS.values()], [m["name"] for m in page["packages"]])
        # Neither forecast changes the other, and a commit without the course has no page.
        self.assertEqual(alone, school("now", self.now, objects))
        self.assertIsNone(chemistry("old", self.now, Mock(read=lambda _: None)))

    def test_biology_counts_the_readings_until_all_blocks_are_read(self):
        course = dict(subject="biologie", blocks=[
            dict(id=f"B{i}", title=f"B{i}", question="?", goalIds=["g"], term="5", level="I") for i in range(12)])
        report = dict(subject="biologie", buildingBlocks=[
            dict(unitId=b["id"], met=list(FOUR if i < 6 else ()), missing=[]) for i, b in enumerate(course["blocks"])])
        files = {STATUS: dict(courses=[report]), BIOLOGY["B"]: course}
        objects = Mock(read=lambda k: json.dumps(files[k.split(":", 1)[1]]).encode())
        page = biology("now", self.now, objects)
        self.assertEqual((READ, 6, 6, 0), (page["pace"]["goal"], page["pace"]["done"], page["total"]["left"], page["total"]["m9"]))
        self.assertEqual("Klassen 5 bis 10", page["packages"][0]["name"])
        for block in report["buildingBlocks"]:
            block["met"] = list(FOUR)
        page = biology("now", self.now, objects)
        self.assertEqual((M9, 0, 12), (page["pace"]["goal"], page["pace"]["done"], page["total"]["left"]))

    def test_a_course_that_is_not_on_main_shows_only_the_local_note(self):
        empty, note = Mock(read=lambda _: None), dict(asOf="2026-12-25T07:00:00+01:00", package=0, steps=["Lesung läuft."])
        self.assertIsNone(biology("now", self.now, empty))
        self.assertEqual(dict(subjects={"B": "Biologie"}, blocks=[], work=note), biology("now", self.now, empty, note))

    def test_every_published_biology_block_belongs_to_one_part(self):
        path = Path(__file__).resolve().parents[1] / BIOLOGY["B"]
        if path.exists():
            self.assertEqual(set(BIOLOGY_PARTS), {b["level"] for b in json.loads(path.read_bytes())["blocks"]})

    def test_every_published_chemistry_block_belongs_to_one_part(self):
        root = Path(__file__).resolve().parents[1]
        levels = [b["level"] for b in json.loads((root / CHEMISTRY["C"]).read_bytes())["blocks"]]
        self.assertEqual(set(CHEMISTRY_PARTS), set(levels))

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
