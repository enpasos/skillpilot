# SPDX-License-Identifier: Apache-2.0
"""A complete application is not evidence that a learner can reach it."""
import hashlib
import json
from unittest import TestCase
from unittest.mock import patch

from progress_sprint_evidence import (CATALOG, GYM, REVIEWED_APPLICATIONS, ROUTES, UNITS,
                                      application_cases, exam_digest, review_digest)


class SprintEvidenceTest(TestCase):
    def test_routes_need_a_separate_review_of_the_actual_course_profiles(self):
        for _, name, subject, task_id, _, profiles in ROUTES:
            with self.subTest(route=name), patch.dict(REVIEWED_APPLICATIONS):
                def results():
                    return [ok for _, ok, _ in application_cases(
                        files.get, subject, task_id, route=name, profiles=profiles)]

                base = f"{UNITS}/applications/{name}"
                material = f"{GYM}/assessments/{subject}/material.md"
                goals = [{"id": "p"}, {"id": task_id, "requires": ["p"], "examData": {
                    "reviewStatus": "released", "sourceArtifactPath": material,
                    "scoring": {"steps": [{"points": 4}] * 3, "maxPoints": 12, "passingPoints": 10}}}]
                files = {CATALOG + subject.upper() + ".de.json": json.dumps({"goals": goals}),
                         material: b"task", base + ".md": b"route review"}
                self.assertEqual(results(), [False, False])
                views = [view for _, view in profiles]
                for view in views:
                    files[f"{GYM}/composition-views/{subject}/{view}.view.json"] = view.encode()
                receipt = {"review": hashlib.sha256(files[base + ".md"]).hexdigest(),
                           "goals": {g["id"]: exam_digest(g) for g in goals},
                           "foreignGoals": {"mathematik": {}} if subject == "physik" else {},
                           "files": {material: hashlib.sha256(files[material]).hexdigest()},
                           "offers": {v: hashlib.sha256(v.encode()).hexdigest() for v in views}}
                files[base + ".actual.json"] = json.dumps(receipt)
                digest = review_digest(exam_digest(goals[1]), receipt["review"], receipt)
                REVIEWED_APPLICATIONS[task_id] = digest
                self.assertEqual(results(), [False, False])
                REVIEWED_APPLICATIONS[name] = digest
                self.assertEqual(results(), [True, True])
                files[f"{GYM}/composition-views/{subject}/{views[0]}.view.json"] = b"changed"
                self.assertEqual(results(), [False, True])
                receipt["offers"][views[0]] = hashlib.sha256(b"changed").hexdigest()
                files[base + ".actual.json"] = json.dumps(receipt)
                self.assertEqual(results(), [False, False])
