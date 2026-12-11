#!/usr/bin/env python3
"""The curriculum package builder refuses English link and rubric-step fields it cannot carry.

Product Owner decision 2 of 30 November 2026: an old package format refuses what it cannot carry.
The compiled-landscape contracts of packages 1.0 to 1.3 close their link and rubric-step
definitions without the English fields of the landscape runtime schema, so the builder names the
field, goal and landscape before any projection instead of failing deep in schema validation.
"""
from __future__ import annotations

import copy
import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))

from jsonschema import Draft202012Validator  # noqa: E402

import compile_curriculum_release_model as compiler  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
MATHEMATIK = ROOT / "curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json"
COMPILED_LANDSCAPE_12 = ROOT / "contracts/curriculum-package/v1.2/compiled-landscape.schema.json"


def landscape() -> dict:
    return {
        "landscapeId": "test-landscape",
        "goals": [{
            "id": "goal-1",
            "resourceLinks": [
                {"type": "concept", "title": "Lecture 1", "url": "https://example.org/1"},
                {"type": "goal-visualization", "title": "Abbildung", "url": "/assets/g.png",
                 "resourceType": "image", "altText": "Bild", "reviewStatus": "approved"},
            ],
            "examData": {"taskContent": "$x$", "solutionContent": "$x$", "scoring": {
                "maxPoints": 1, "passingPoints": 1,
                "steps": [{"id": "a", "points": 1, "description": "Ansatz"}]}},
        }],
    }


class PackageLanguageFieldRefusal(unittest.TestCase):
    def test_a_landscape_without_english_link_or_step_fields_passes(self):
        compiler.refuse_untransportable_language_fields(landscape(), "test.json")

    def test_each_english_link_field_is_refused_with_field_goal_and_landscape(self):
        for field in ("titleEn", "descriptionEn", "altTextEn", "urlEn", "reviewStatusEn"):
            with self.subTest(field=field):
                value = landscape()
                value["goals"][0]["resourceLinks"][1][field] = "English"
                with self.assertRaisesRegex(
                        compiler.CompilationError,
                        rf"Landscape test-landscape \(test\.json\): goal goal-1 resource link 1 carries {field};"):
                    compiler.refuse_untransportable_language_fields(value, "test.json")

    def test_an_english_rubric_step_is_refused(self):
        value = landscape()
        value["goals"][0]["examData"]["scoring"]["steps"][0]["descriptionEn"] = "Approach"
        with self.assertRaisesRegex(compiler.CompilationError,
                                    r"goal goal-1 rubric step a carries descriptionEn; .*lossless package successor"):
            compiler.refuse_untransportable_language_fields(value, "test.json")

    def test_the_closed_package_contract_is_why(self):
        # The refusal replaces this deep rejection with a message naming the field.
        schema = json.loads(COMPILED_LANDSCAPE_12.read_text())
        link = {"$schema": schema["$schema"], "$defs": schema["$defs"], "$ref": "#/$defs/resourceLink"}
        accepted = {"type": "concept", "title": "Lecture 1", "url": "https://example.org/1"}
        self.assertTrue(Draft202012Validator(link).is_valid(accepted))
        self.assertFalse(Draft202012Validator(link).is_valid({**accepted, "titleEn": "Lecture 1"}))

    def test_legacy_admission_agrees_with_the_current_mathematics_source(self):
        value = json.loads(MATHEMATIK.read_bytes())
        unsupported = [
            goal["id"] for goal in value["goals"]
            if any(set(link) & {"titleEn", "descriptionEn", "altTextEn", "urlEn", "reviewStatusEn"}
                   for link in goal.get("resourceLinks", []))
            or any("descriptionEn" in step for step in (goal.get("examData") or {}).get("scoring", {}).get("steps", []))
        ]
        if unsupported:
            with self.assertRaisesRegex(compiler.CompilationError, f"goal {unsupported[0]} "):
                compiler.refuse_untransportable_language_fields(value, str(MATHEMATIK))
        else:
            compiler.refuse_untransportable_language_fields(value, str(MATHEMATIK))

    def test_the_input_is_not_changed(self):
        value = landscape()
        original = copy.deepcopy(value)
        compiler.refuse_untransportable_language_fields(value, "test.json")
        self.assertEqual(value, original)


if __name__ == "__main__":
    unittest.main()
