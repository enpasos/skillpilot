# SPDX-License-Identifier: Apache-2.0
"""The level of every subject and the state of its building blocks come from the central reports, and from nothing else."""

from collections import Counter
from datetime import date
import json
from pathlib import Path
import unittest

import progress_subjects as progress
from progress_subjects import CHAT, EMPTY, M9, STARTED

ROOT = Path(__file__).resolve().parents[1]
TODAY = date(2026, 12, 26)
ALL = list(progress.CRITERIA)


def row(key, met=(), missing=(), awarded=False):
    return {"unitId": key, "title": f"Titel {key}", "met": list(met), "missing": list(missing), "awardedM9": awarded}


def whole(course, blocks, done, **open_points):
    """One course of a subject in the school report. What is not named is fulfilled."""
    points = {**{key: [] for key in (*progress.CONDITIONS, "papers", "walk")}, **open_points}
    learning = {"buildingBlocks": [{"code": "blocksOpen"}] if done < blocks else [], "papers": points.pop("papers"), "walk": points.pop("walk")}
    return {"course": course, "blocks": blocks, "awardedBlocks": done, "folders": 2, "walks": 8, "map": points, "learning": learning}


def fixture():
    """Physics in two parts, a finished Chemistry, a course of its own and two subjects without building blocks."""
    physics = [row("p1", ALL, awarded=True), row("p2", [c for c in ALL if c != "chat"]), row("p3", missing=["lesson"]),
               row("p4", missing=["exercise", "lesson", "goal", "closingTask"])]
    levels = [("Musik", "M0", 9), ("Physik", "M7", 9), ("Gymnasium (Deutschland)", "M7", 0), ("Deutsch", "M6", 9),
              ("Chemie", "M7", 9), ("Politik und Wirtschaft", "M6", 9)]
    levels_of = {"Physik": {"level": "M7", "courses": [{"course": "seki", "level": "M8"}, {"course": "gk", "level": "M7"}, {"course": "lk", "level": "M7"}]},
                 "Chemie": {"level": "M9", "courses": [{"course": key, "level": "M9"} for key in ("seki", "gk", "lk")]}}
    course = {"id": "course", "title": "Eigener Kurs · angelehnt an eine Vorlesung"}
    return {
        progress.SUBJECTS: {"curricula": [{"landscapeId": name, "subject": name, "maturity": level, "atomicGoals": goals, **levels_of.get(name, {})}
                                          for name, level, goals in levels]},
        progress.SCHOOL: {"courses": [
            {"landscapeId": "Physik", "subject": "physik", "awardedBlocks": 1, "buildingBlocks": physics, "wholeCourses": [
                whole("seki", 1, 0, folders=[{"code": "notConnected", "title": "Ordner", "items": ["Titel p2"]}]),
                whole("gk", 2, 1, complete=[{"code": "noRequirements"}]),
                whole("lk", 3, 1, walk=[{"code": "notWalked", "autoPilot": True, "items": ["route"]}])]},
            {"landscapeId": "Chemie", "subject": "chemie", "awardedBlocks": 1, "buildingBlocks": [row("c1", ALL, awarded=True)],
             "wholeCourses": [whole(course, 1, 1) for course in ("seki", "gk", "lk")]}]},
        "scripts/config/canonical-course-physik.json": {"blocks": [
            {"id": "p2", "term": "5", "level": "S", "question": "Warum?"}, {"id": "p1", "term": "E1", "level": "S", "question": "Wie?"},
            {"id": "p3", "term": "Q1", "level": "L", "question": "Wozu?"}, {"id": "p4", "term": "frei", "level": "G", "question": "Was?"}]},
        "scripts/config/canonical-course-chemie.json": {"blocks": [{"id": "c1", "term": "8", "level": "S", "question": "Wer?"}]},
        'curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json': {"landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b", "title": course["title"], "goals": [
            {"id": "course", "title": "Eigener Kurs"}, {"id": "part", "title": "Teil I · Anfang"}]},
        progress.COURSE: {"courses": [{"landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b", "awardedM8": True, "verifiedGoals": 3, "expectedGoals": 3,
                                       "openConditions": [], "folders": 1}]},
        progress.COURSE_BLOCKS: {"courses": [{"landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b", "awardedM9": True, "awardedBlocks": 2, "walk": {"met": True}, "buildingBlocks": [
            {"unitId": key, "title": key, "promise": "Wohin?", "partId": part, "awardedM9": True,
             "criteria": {c: {"met": True} for c in ALL}} for key, part in (("u0", "course"), ("u1", "part"))]}]},
    }


def report(files, earlier=None):
    return {s["key"]: s for s in progress.report(files.get, (earlier or {}).get, TODAY)}


class Subjects(unittest.TestCase):
    def test_every_subject_appears_once_with_its_level(self):
        subjects = report(fixture())
        # First the courses with building blocks, then the others by level and name. The frame of all subjects is none.
        self.assertEqual([(key, s["name"], s["level"]) for key, s in subjects.items()], [
            ("physik", "Physik", "M7"), ("chemie", "Chemie", "M9"), ("lineare-algebra", "Eigener Kurs", "M9"),
            ("deutsch", "Deutsch", "M6"), ("politik-und-wirtschaft", "Politik und Wirtschaft", "M6"), ("musik", "Musik", "M0")])
        self.assertEqual([len(s["blocks"]) for s in subjects.values()], [4, 1, 2, 0, 0, 0])
        self.assertEqual([key for key, s in subjects.items() if not s["school"]], ["lineare-algebra"])

    def test_a_second_unit_course_keeps_its_own_awards_and_history(self):
        files = fixture()
        definition = progress.UNIT_COURSES[1]
        course_id = definition["landscapeId"]
        files[f"{definition['directory']}/{definition['catalog']}"] = {
            "landscapeId": course_id, "title": "Planck", "goals": []}
        files[progress.COURSE]["courses"].append(dict(files[progress.COURSE]["courses"][0], landscapeId=course_id))
        files[progress.COURSE_BLOCKS]["courses"].append(dict(files[progress.COURSE_BLOCKS]["courses"][0],
            landscapeId=course_id, awardedBlocks=0, awardedM9=False, buildingBlocks=[]))
        subjects = report(files)
        self.assertEqual((subjects["planck"]["school"], subjects["planck"]["level"]), (False, "M8"))
        self.assertEqual(progress.awarded(files.get)["lineare-algebra"], 2)
        self.assertEqual(progress.awarded(files.get)["planck"], 0)

    def test_the_course_file_may_have_a_shorter_name_than_the_subject(self):
        files = fixture()
        next(row for row in files[progress.SUBJECTS]["curricula"] if row["subject"] == "Chemie")["subject"] = "Chemie und Technik"
        self.assertEqual({key: s["name"] for key, s in report(files).items() if "chemie" in key}, {"chemie": "Chemie und Technik"})

    def test_the_level_of_the_own_course_needs_both_awards(self):
        for map_stands, learning_holds, verified, level in ((True, True, 3, "M9"), (True, False, 3, "M8"),
                                                            (False, True, 3, "M7"), (False, False, 2, None)):
            files = fixture()
            files[progress.COURSE]["courses"][0].update(awardedM8=map_stands, verifiedGoals=verified)
            files[progress.COURSE_BLOCKS]["courses"][0]["awardedM9"] = learning_holds
            self.assertEqual(report(files)["lineare-algebra"]["level"], level)

    def test_every_course_says_what_it_still_lacks(self):
        subjects = report(fixture())
        seki, gk, lk = subjects["physik"]["courses"]
        self.assertEqual([(c["name"], c["short"], c["level"], c["blocks"], c["done"]) for c in (seki, gk, lk)], [
            ("Klassen 5 bis 5", "5–5", "M8", 1, 0), ("Grundkurs", "GK", "M7", 2, 1), ("Leistungskurs", "LK", "M7", 3, 1)])
        self.assertEqual(seki["map"]["folders"], [{"code": "notConnected", "title": "Ordner", "items": ["Titel p2"]}])
        self.assertEqual((gk["map"]["complete"], gk["learning"]["buildingBlocks"]), ([{"code": "noRequirements"}], [{"code": "blocksOpen"}]))
        self.assertEqual((lk["learning"]["walk"][0]["items"], lk["walks"]), (["route"], 8))
        self.assertEqual([subjects["deutsch"]["courses"], len(subjects["chemie"]["courses"])], [[], 3])

    def test_the_own_course_speaks_the_same_words(self):
        for closed in (True, False):
            files = fixture()
            files[progress.COURSE]["courses"][0]["openConditions"] = [] if closed else ["folders", "whole"]
            files[progress.COURSE_BLOCKS]["courses"][0]["walk"]["met"] = closed
            if not closed:
                files[progress.COURSE_BLOCKS]["courses"][0]["buildingBlocks"][0]["awardedM9"] = False
            [course] = report(files)["lineare-algebra"]["courses"]
            self.assertEqual([key for key, points in course["map"].items() if points], [] if closed else ["folders", "whole"])
            self.assertEqual([key for key, points in course["learning"].items() if points], [] if closed else ["buildingBlocks", "walk"])
            self.assertIsNone(course["learning"]["papers"])  # a course without an Abitur

    def test_blocks_follow_the_course_and_name_what_is_open(self):
        blocks = report(fixture())["physik"]["blocks"]
        self.assertEqual([(b["id"], b["part"], b["course"], b["state"]) for b in blocks], [
            ("p2", "Klasse 5", None, CHAT), ("p1", "E1", None, M9), ("p3", "Q1", "Leistungskurs", STARTED),
            ("p4", "Erweiterungen", "Grundkurs", EMPTY)])
        self.assertEqual((blocks[0]["name"], blocks[0]["question"], blocks[0]["open"]), ("Titel p2", "Warum?", ["chat"]))
        self.assertEqual((blocks[2]["missing"], blocks[3]["missing"]),
                         (["lesson"], ["closingTask", "exercise", "goal", "lesson"]))
        self.assertEqual([b["part"] for b in report(fixture())["lineare-algebra"]["blocks"]],
                         ["Auffrischung", "Teil I · Anfang"])

    def test_only_the_report_awards_m9(self):
        self.assertEqual(progress.state(False, ALL, []), CHAT)  # every criterion met, but no award
        self.assertEqual(progress.state(False, ["path"], []), STARTED)
        self.assertEqual(progress.state(False, [], ["goal", "lesson", "exercise"]), STARTED)  # its closing task is there
        self.assertEqual(progress.state(False, [], ["lesson", "exercise", "closingTask"]), EMPTY)

    def test_a_report_of_another_course_stops_the_measurement(self):
        files = fixture()
        files["scripts/config/canonical-course-physik.json"]["blocks"].pop()
        with self.assertRaisesRegex(ValueError, "physik"):
            report(files)


class Outlook(unittest.TestCase):
    def test_a_date_needs_a_pace_that_reaches_that_far(self):
        for done, before, total, recent, eta in (
                (50, 43, 57, 7, "2027-01-02"),  # seven in a week, seven open
                (50, 40, 57, 10, "2026-12-31"),  # 4.9 days, rounded up
                (50, 46, 57, 4, None),  # too few to forecast from
                (50, 45, 100, 5, "2027-03-06"), (50, 45, 101, 5, None),  # at most ten times the measured amount
                (57, 40, 57, 17, None),  # nothing is open
                (40, 43, 57, 0, None)):  # blocks lost M9
            with self.subTest(done=done, before=before, total=total):
                self.assertEqual(progress.outlook(done, before, total, TODAY), {"recent": recent, "eta": eta})

    def test_before_the_first_report_no_block_had_m9(self):
        earlier = fixture()
        earlier[progress.SCHOOL]["courses"][0]["awardedBlocks"] = 0
        self.assertEqual({key: s["recent"] for key, s in report(fixture(), earlier).items() if s["blocks"]},
                         {"physik": 1, "chemie": 0, "lineare-algebra": 0})
        self.assertEqual({key: s["recent"] for key, s in report(fixture()).items() if s["blocks"]},
                         {"physik": 1, "chemie": 1, "lineare-algebra": 2})


    def test_a_shared_block_counts_where_it_is_built(self):
        """Chemistry takes one block from Physics and builds five of its own. The shared one is no work of the last days there."""
        files, earlier = fixture(), fixture()
        chemistry = files[progress.SCHOOL]["courses"][1]
        chemistry["buildingBlocks"] = [row("p1", ALL, awarded=True) | {"from": "physik"}, *(row(f"c{i}", ALL, awarded=i < 5) for i in range(6))]
        chemistry["awardedBlocks"] = 6
        files["scripts/config/canonical-course-chemie.json"]["blocks"] = [
            {"id": "p1", "from": "physik", "term": "8", "level": "I"},
            *({"id": f"c{i}", "term": "Q1", "level": "G", "question": "Wer?"} for i in range(6))]
        earlier[progress.SCHOOL]["courses"][1]["awardedBlocks"] = 0
        subject = report(files, earlier)["chemie"]
        self.assertEqual([(b["owner"], b["part"], b["question"]) for b in subject["blocks"][:2]], [("physik", "Klasse 8", "Wie?"), (None, "Q1", "Wer?")])
        self.assertEqual((subject["recent"], subject["eta"]), (5, "2026-12-28"))


class CurrentReports(unittest.TestCase):
    """The reports of this checkout. Their numbers change with every delivery, so none is written down here."""

    def test_the_dashboard_says_what_the_reports_say(self):
        def read(path):
            return json.loads((ROOT / path).read_bytes())

        subjects = progress.report(read, read, TODAY)
        self.assertEqual([key for key, count in Counter(s["key"] for s in subjects).items() if count > 1], [])
        levels = {s["name"]: s["level"] for s in subjects if s["school"]}
        self.assertEqual(levels, {c["subject"]: c.get("level", c["maturity"]) for c in read(progress.SUBJECTS)["curricula"] if c["atomicGoals"]})
        self.assertTrue(all(level in {f"M{i}" for i in range(10)} for level in [s["level"] for s in subjects]))
        done = {s["key"]: sum(b["state"] == M9 and not b["owner"] for b in s["blocks"]) for s in subjects if s["blocks"]}
        self.assertEqual(done, progress.awarded(read))
        for subject in subjects:
            self.assertEqual(len(subject["courses"]), 0 if not subject["blocks"] else 3 if subject["school"] else 1)
            for course in subject["courses"]:
                self.assertEqual(tuple(course["map"]), progress.CONDITIONS)
                # The level and the open points come from two reports of the same state.
                self.assertEqual(int(course["level"][1]) >= 8, not any(course["map"].values()) and int(subject["level"][1]) >= 7)
            for block in subject["blocks"]:
                self.assertTrue(block["name"] and block["question"] and block["part"], block)


if __name__ == "__main__":
    unittest.main()
