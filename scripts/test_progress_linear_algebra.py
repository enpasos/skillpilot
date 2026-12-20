# SPDX-License-Identifier: Apache-2.0
"""Only evidence for this edition belongs in the algebra overview."""
from datetime import date, datetime
import json
from unittest import TestCase
from unittest.mock import Mock

import progress_linear_algebra as la


def raw(value):
    return json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode()


class AlgebraTest(TestCase):
    def setUp(self):
        self.task = dict(id="exam", nodeKind="exam", shortKey="linear-algebra-test-closing-task",
                         examData=dict(reviewStatus="released", coveredGoalIds=["goal"], scoring=dict(passingPoints=6)),
                         resourceLinks=[dict(type="practice", url="practice")])
        self.catalog = dict(landscapeId="course", courseQualityProfile={"contentSha256": "profile"}, goals=[
            dict(id="root", shortKey="linear-algebra-root", contains=["unit"]),
            dict(id="unit", title="Block", learningUnit={"promise": "?"}, contains=["goal", "exam"]),
            dict(id="goal", semanticKind="curricularAtomic"), self.task])
        self.walks = {mode: dict(autoPilot=mode == "autopilot", goalBindings={"exam": la.digest(raw(self.task))},
                                 assessments={"exam": dict(fingerprint="edition", incompleteScore=5, passingPoints=6)})
                      for mode in ("manual", "autopilot")}
        self.assertion = dict(id="goal", decision="retrieval-in-problems", assessmentId="exam", reason="in task")
        self.notes = b"## One checked omission in every assessment\n| Test | omitted |\n"
        self.feedback = dict(records=[dict(assessmentId="exam", mode="manual", materialFingerprint="edition",
                                           savedPass=dict(fingerprint="edition"))])

    def report(self, previous="edition", whole=b"checked", blocks=None, cut=False):
        logs = {la.UNITS + mode + ".json": raw(walk) for mode, walk in self.walks.items()}
        inputs = {path: la.digest(value) for path, value in logs.items()}
        inputs[la.CATALOG] = la.digest(raw(self.catalog))
        manifest = raw(dict(landscapeId="course", whole=dict(file="whole.md", result="confirmed",
                                                          sha256=la.digest(b"checked"))))
        inputs[la.MAP + "review.json"] = la.digest(manifest)
        inputs[la.MAP + "whole.md"] = la.digest(b"checked")
        status = dict(mode="standaloneCatalog", landscapeId="course", offeringId="course", awardedM8=True,
                      contentSha256="profile", inputs=inputs)
        exchange = la.UNITS + "unit-feedback"
        review = dict(exchangeSha256=la.digest(raw(self.feedback)), decisions=[dict(mode="manual", decision="supported")])
        files = {la.CATALOG: raw(self.catalog), la.STATUS: raw(dict(courses=[status])), la.OMISSIONS: self.notes,
                 la.ROOT + "reviews/recall/decisions.json": raw(dict(landscapeId="course", decisions=[self.assertion])),
                 exchange + ".json": raw(self.feedback), exchange + "-review.json": raw(review), **logs}
        files[la.MAP + "review.json"] = manifest
        if blocks is not None:
            files[la.BLOCKS] = raw(dict(courses=[blocks]))
        if whole is not None:
            files[la.MAP + "whole.md"] = whole
        data = {"main:" + path: value for path, value in files.items()}
        if previous:
            data[la.READINGS[0] + ":" + la.OMISSIONS] = self.notes
            data[la.READINGS[0] + ":" + la.UNITS + "manual.json"] = raw(dict(assessments={"exam": dict(fingerprint=previous)}))
        calls = [("\n".join(files)).encode(), b"old\n", b"change 1797508800\n"]
        if cut:
            # The first main state of the new cut: the same course, before the block report reached main.
            then = {path: value for path, value in files.items() if path != la.BLOCKS}
            data.update({"change:" + path: value for path, value in then.items()})
            calls.append(("\n".join(then)).encode())
        git = Mock(side_effect=calls)
        return la.linear_algebra("main", date(2026, 12, 18), git, Mock(read=data.get))

    def test_inventory_and_dialog_do_not_award_m9(self):
        result = self.report()
        b, = result["blocks"]
        self.assertTrue(result["m8"] and b["linked"] and b["dialog"])
        self.assertEqual((2, 0, 1), (b["state"], b["cards"], b["exceptions"]))
        self.assertEqual([None] * 6 + [0], la.totals(result))
        self.assertEqual("2026-12-17", result["reset"])
        self.assertIsNone(result["delta"])
        self.assertIsNone(result["findings"])
        self.assertEqual(["one line", "two"], la.known_points(b"## Known points\n- one\n  line\n- two\n## Next\n- other"))

    def test_runs_count_modes_not_files_and_ignore_outdated_evidence(self):
        manual = dict(file="manual.md", autoPilot=False)
        outdated = dict(met=False, findings=[dict(code=code, file=manual["file"])
                                             for code in ("contentChanged", "changedRecord")])
        self.assertIsNone(la.confirmed_runs([outdated], []))
        self.assertEqual(1, la.confirmed_runs([outdated], [manual]))
        outdated["findings"].append(dict(code="noRecord", autoPilot=True))
        self.assertEqual(0, la.confirmed_runs([outdated], [manual]))
        criteria, block, row = self.m9_report()
        block["awardedM9"] = False
        criteria["chat"] = dict(met=False, findings=[dict(code="noRecord", autoPilot=False)])
        row["walk"]["findings"] = [dict(code="noRecord", autoPilot=mode) for mode in (False, True)]
        measured = self.report(blocks=row)
        self.assertEqual((1, 0), (measured["chatRuns"], measured["walkRuns"]))
        row["inputs"] = {la.CATALOG: la.digest(b"older")}
        self.assertIsNone(self.report(blocks=row)["chatRuns"])

    def test_local_context_expires_and_cannot_override_a_measurement(self):
        now = datetime.fromisoformat("2026-12-20T08:30:00+01:00")
        note = dict(courseSha256="this", asOf="2026-12-20T08:00:00+01:00", expires="2026-12-20T09:00:00+01:00",
                    forecast="Noch offen", questions=["Ist der Weg fair?"], courseM9=True)
        path = Mock()
        path.read_bytes.return_value = raw(note)
        self.assertEqual({"asOf", "forecast", "questions"}, set(la.work_note(path, "this", now)))
        self.assertIsNone(la.work_note(path, "other", now))
        self.assertIsNone(la.work_note(path, "this", now.replace(hour=9)))
        self.assertIsNone(la.work_note(path, "this", now.replace(hour=7)))
        path.read_bytes.return_value = b"invalid"
        self.assertIsNone(la.work_note(path, "this", now))

    def test_m8_needs_current_evidence_even_when_the_catalog_is_unchanged(self):
        for review in (b"new findings", None):
            with self.subTest(review=review):
                result = self.report(whole=review)
                self.assertFalse(result["m8"])
                self.assertTrue(result["blocks"][0]["released"])

    def test_current_course_reading_supersedes_archived_findings(self):
        current = b"## Known points\nThe seven points listed on 17 December have been addressed."
        name = "whole-2026-12-18.md"
        manifest = raw(dict(landscapeId="course", whole=dict(file=name, result="confirmed", sha256=la.digest(current))))
        files = {la.MAP + "whole.md": b"## Known points\n- old", la.MAP + name: current, la.MAP + "review.json": manifest}
        inputs = {path: la.digest(content) for path, content in files.items()}
        self.assertEqual((name, []), la.course_reading(files.get, "course", inputs))
        self.assertIsNone(la.known_points(b"## Known points\nSee previous report."))
        files[la.MAP + name] = b"changed"
        self.assertEqual((None, None), la.course_reading(files.get, "course", inputs))

    def test_split_task_uses_its_own_row_and_matching_edition(self):
        notes = b"## One checked omission in every assessment\n| u14-pseudoinverse | test |\n"
        data = {la.READINGS[1] + ":" + la.OMISSIONS: notes,
                la.READINGS[1] + ":" + la.UNITS + "manual.json": raw(dict(assessments={"exam": {"fingerprint": "new"}}))}
        previous, labels = la.omissions(notes, Mock(read=data.get))
        self.assertIn("u14-compression-pseudoinverse", labels)
        self.assertNotIn("u14-compression", labels)
        self.assertEqual("new", previous["exam"]["fingerprint"])
        self.assertEqual((None, set()), la.omissions(notes + b"changed", Mock(read=data.get)))
        # A partial recheck above the historical table does not renew that table.
        recheck = b"## Recheck of the current edition\n| Part I | counterexample |\n" + notes
        self.assertEqual((None, set()), la.omissions(recheck, Mock(read=data.get)))

    def test_older_reading_or_dialog_is_not_current(self):
        self.feedback["records"][0].update(materialFingerprint="old", savedPass=dict(fingerprint="old"))
        b, = self.report("old")["blocks"]
        self.assertTrue(b["calculated"])
        self.assertFalse(b["reading"] or b["dialog"])
        self.assertFalse(self.report(None)["blocks"][0]["reading"])

    def test_both_modes_must_agree_and_fail_when_incomplete(self):
        for mode, walk in self.walks.items():
            for change in (dict(incompleteScore=6), dict(fingerprint="different"), dict(passingPoints=7)):
                with self.subTest(mode=mode, change=change):
                    record = walk["assessments"]["exam"]
                    walk["assessments"]["exam"] = {**record, **change}
                    self.assertIsNone(la.checked_task(self.task, self.walks))
                    walk["assessments"]["exam"] = record

    def test_task_coverage_and_exception_need_a_match(self):
        self.assertion["assessmentId"] = "elsewhere"
        self.assertEqual(1, self.report()["blocks"][0]["state"])
        self.task["examData"]["coveredGoalIds"].append("extra")
        b, = self.report()["blocks"]
        self.assertFalse(b["released"] or b["calculated"] or b["reading"] or b["dialog"])

    def m9_report(self):
        criteria = {c: dict(met=True, findings=[]) for c in la.CRITERIA}
        block = dict(unitId="unit", awardedM9=True, criteria=criteria, maxPoints=8, passingPoints=6, goalIds=["goal"],
                     performances=[dict(id="p", goalIds=["goal"], label="L", ceiling=5, holds=True)])
        row = dict(landscapeId="course", awardedM9=False, walk=dict(met=False, findings=[]), buildingBlocks=[block],
                   inputs={la.CATALOG: la.digest(raw(self.catalog))})
        return criteria, block, row

    def test_a_recut_compares_at_once_and_a_new_report_counts_on_main(self):
        result = self.report(blocks=self.m9_report()[2], cut=True)
        self.assertEqual(("2026-12-17", "2026-12-17"), (result["reset"], result["since"]))
        # Before the report reached main no block met a criterion; its arrival is progress on that day.
        self.assertEqual([1, 1, 1, 1, 1, 1, 0], result["delta"])
        self.assertEqual([None] * 6 + [0], self.report(cut=True)["delta"])

    def test_only_a_current_block_report_awards_m9(self):
        criteria, block, row = self.m9_report()
        result = self.report(blocks=row)
        b, = result["blocks"]
        self.assertTrue(result["m9Report"])
        self.assertEqual(3, b["state"])
        self.assertEqual({"goal": None}, {k: None for k in b["m9"]["goals"]})
        self.assertEqual([1, 1, 1, 1, 1, 1, 0], la.totals(result))
        # A report whose inputs changed after it was written awards nothing.
        row["inputs"] = {la.CATALOG: la.digest(b"another catalog")}
        result = self.report(blocks=row)
        self.assertFalse(result["m9Report"])
        self.assertEqual(2, result["blocks"][0]["state"])
        self.assertIsNone(result["blocks"][0]["m9"])
        # An open criterion keeps the block below M9, and the rows count each criterion on its own.
        block.update(awardedM9=False, criteria={**criteria, "chat": dict(met=False, findings=[dict(code="noRecord")])})
        row["inputs"] = {la.CATALOG: la.digest(raw(self.catalog))}
        result = self.report(blocks=row)
        self.assertEqual(2, result["blocks"][0]["state"])
        self.assertEqual([0, 1, 1, 1, 0, 1, 0], la.totals(result))
