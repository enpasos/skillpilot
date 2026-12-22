#!/usr/bin/env python3
"""Check independent validation of optional language fields and separate asset editions."""
import copy
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import unittest

from validate_curriculum_release_model import ValidationError, bind_expected_book_reviews, expected_resource_edition
from validate_full_standalone_curriculum_package import ValidationFailure, renderer_review_document_version, validate_english_resource_link

SOURCE = Path(__file__).resolve().parents[1] / "contracts/curriculum-package/v1.5/fixtures/language-editions/source.json"


class LanguageEditionReaderTests(unittest.TestCase):
    def setUp(self):
        goal = json.loads(SOURCE.read_bytes())["goals"][0]
        self.link, self.reference = goal["resourceLinks"]
        resource_id = f"goal-resource:{goal['id']}:0"
        self.primary = {
            "resourceId": resource_id, "ownerGoalId": goal["id"], "landscapeId": "language-edition-example",
            "order": 0, "resourceKind": "goal-visualization", "delivery": "embedded", "publicUrl": self.link["url"],
            "englishResourceId": resource_id + ":en", **{k: v for k, v in self.link.items() if k.endswith("En")},
        }
        self.edition = {
            "resourceId": resource_id + ":en", "ownerGoalId": goal["id"], "landscapeId": self.primary["landscapeId"],
            "order": 0, "resourceKind": "goal-visualization", "delivery": "embedded", "edition": "en",
            "runtimeRequired": True, "publicUrl": self.link["urlEn"], "artifactPath": self.link["urlEn"][1:],
            "reviewStatus": self.link["reviewStatusEn"],
            **{field: self.link[field + "En"] for field in ("title", "description", "altText")},
        }

    def test_language_edition_preserves_previous_reviews_and_requires_its_profile(self):
        root = Path(__file__).resolve().parents[1]
        directory = root / "curricula/DE/Gymnasium/quality/package-redistribution"
        for edition, candidate, expected in (
                ("v1.3-derivative-20261211", "v13", "ledgers are immutable"),
                ("v1.5", "v15", "ledgers are immutable"),
                ("v1.5-tangent-20261212", "v15", "ledgers are immutable"),
                ("v1.5-table-placement-20261212", "v15", "ledgers are immutable"),
                ("v1.5-preparations-20261212", "v15", "ledgers are immutable"),
                ("v1.5-complex-20261212", "v15", "ledgers are immutable"),
                ("v1.5-card-origins-20261212", "v15", "ledgers are immutable"),
                ("v1.5-complex-entry-20261212", "v15", "ledgers are immutable"),
                ("v1.5-cistern-20261213", "v15", "ledgers are immutable"),
                ("v1.5-cistern-coverage-20261213", "v15", "ledgers are immutable"),
                ("v1.5-balance-20261214", "v15", "ledgers are immutable"),
                ("v1.5-matrix-20261214", "v15", "ledgers are immutable"),
                ("v1.5-st-20261214", "v15", "ledgers are immutable"),
                ("v1.5-upper-20261214", "v15", "ledgers are immutable"),
                ("v1.5-motion-20261215", "v15", "ledgers are immutable"),
                ("v1.5-cart-axes-20261215", "v15", "ledgers are immutable"),
                ("v1.5-journey-timing-20261215", "v15", "ledgers are immutable"),
                ("v1.5-cart-measurement-20261216", "v15", "ledgers are immutable"),
                ("v1.5-motion-model-20261216", "v15", "ledgers are immutable"),
                ("v1.5-path-a-20261216", "v15", "ledgers are immutable"),
                ("v1.5-course-map-20261217", "v15", "ledgers are immutable"),
                ("v1.5-path-b-20261218", "v15", "ledgers are immutable"),
                ("v1.5-statistics-20261219", "v15", "ledgers are immutable"),
                ("v1.5-deck-homes-20261219", "v13", "requires its exact candidate profile")):
            with self.subTest(edition=edition):
                ledger = directory / f"de-gymnasium-mathematik-{edition}.review.json"
                before = ledger.read_bytes()
                result = subprocess.run([
                    sys.executable, "-B", str(root / "scripts/generate_curriculum_package_redistribution_review.py"),
                    "--generate", f"--runtime-{candidate}-candidate", "--ledger", str(ledger),
                    "--release-root", str(root / "tmp/nonexistent-edition-fixture"),
                ], cwd=root, capture_output=True, text=True)
                self.assertEqual(result.returncode, 2)
                self.assertIn(expected, result.stderr)
                self.assertEqual(ledger.read_bytes(), before)

    def test_redistribution_review_is_bound_to_the_manifest_runtime(self):
        for version in ("1.3", "1.5"):
            directory = f"https://skillpilot.com/schemas/curriculum-package/v{version}/"
            review = {"$schema": directory + "package-redistribution-review-v2.schema.json", "schemaVersion": 2}
            self.assertEqual(renderer_review_document_version(review, version), 2)
            with self.assertRaises(ValidationFailure):
                renderer_review_document_version(review, "1.3" if version == "1.5" else "1.5")
            legacy = {"$schema": directory + "package-redistribution-review.schema.json"}
            if version == "1.3":
                self.assertEqual(renderer_review_document_version(legacy, version), 1)
            else:
                with self.assertRaises(ValidationFailure):
                    renderer_review_document_version(legacy, version)
            with self.assertRaises(ValidationFailure):
                renderer_review_document_version({**review, "schemaVersion": True}, version)

    def test_native_image_and_partial_link_translation(self):
        validate_english_resource_link(self.link, self.primary, self.edition, set())
        only_title = {"resourceKind": "tool", "delivery": "external", "titleEn": self.reference["titleEn"]}
        validate_english_resource_link(self.reference, only_title, None, set())
        with self.assertRaises(ValidationFailure):
            validate_english_resource_link(self.reference, {**only_title, "descriptionEn": "Added by reader"}, None, set())

    def test_edition_must_keep_its_own_status_location_and_owner(self):
        for field, value in (("publicUrl", self.link["url"]), ("artifactPath", self.link["url"][1:]),
                             ("reviewStatus", self.link["reviewStatus"]), ("ownerGoalId", "another-goal"),
                             ("resourceId", self.primary["resourceId"]), ("order", 1), ("edition", "de")):
            with self.subTest(field=field), self.assertRaises(ValidationFailure):
                validate_english_resource_link(self.link, self.primary, {**self.edition, field: value}, set())
        with self.assertRaises(ValidationFailure):
            validate_english_resource_link(self.link, self.primary, None, set())

    def test_reconstruct_localized_bytes_from_authored_source(self):
        record = {**self.primary, "runtimeRequired": True, "mediaType": "image/png", "title": self.link["title"]}
        del record["englishResourceId"]
        rebuilt = expected_resource_edition(self.link, record, SOURCE.parent, set())
        payload = (SOURCE.parent / self.link["urlEn"][1:]).read_bytes()
        self.assertEqual(len(payload), rebuilt["bytes"])
        self.assertEqual(hashlib.sha256(payload).hexdigest(), rebuilt["sha256"])
        self.assertEqual(self.link["reviewStatusEn"], rebuilt["reviewStatus"])
        validate_english_resource_link(self.link, self.primary, rebuilt, set())
        with self.assertRaises(ValidationFailure):
            validate_english_resource_link(self.link, self.primary, {**rebuilt, "altText": self.link["altText"]}, set())
        with self.assertRaises(ValidationError):
            expected_resource_edition({**self.link, "urlEn": self.link["url"]}, record, SOURCE.parent, set())
        blank = {**self.link, "titleEn": " "}
        rebuilt_blank = expected_resource_edition(blank, record, SOURCE.parent, set())
        self.assertEqual(self.link["title"], rebuilt_blank["title"])
        self.assertIsNone(expected_resource_edition(self.reference, record, SOURCE.parent, set()))

    def test_book_review_is_bound_to_the_english_bytes_independent_of_primary_approval(self):
        entry = {**self.edition, "sha256": hashlib.sha256((SOURCE.parent / self.link["urlEn"][1:]).read_bytes()).hexdigest()}
        main = {"landscapeId": entry["landscapeId"], "goalId": entry["ownerGoalId"],
                "visualizationState": "available", "imageUrl": self.link["url"],
                "assetSha256": "sha256:" + entry["sha256"], "humanApproved": "yes", "humanIssueIdentified": "no"}
        english = {**main, "language": "en", "imageUrl": self.link["urlEn"], "humanApproved": "no"}
        def bind(*rows):
            edition = dict(entry)
            bind_expected_book_reviews([self.primary, edition], {"records": list(rows)}, entry["landscapeId"])
            return edition
        self.assertNotIn("goalBookQa", bind(main))
        self.assertNotIn("goalBookQa", bind(main, {**english, "assetSha256": "sha256:" + "f" * 64}))
        for invalid in ({"visualizationState": "unknown"}, {"visualizationState": None}, {"assetSha256": "missing"}):
            with self.subTest(invalid=invalid), self.assertRaises(ValidationError):
                bind(main, {**english, **invalid})
        reviewed = bind(main, english)
        self.assertEqual("no", reviewed["goalBookQa"]["humanApproved"])
        expected_hash = hashlib.sha256(json.dumps(english, ensure_ascii=False, sort_keys=True,
                                                  separators=(",", ":")).encode()).hexdigest()
        self.assertEqual("sha256:" + expected_hash, reviewed["goalBookQa"]["sourceRecordSha256"])
        validate_english_resource_link(self.link, self.primary, reviewed, set())
        for field in ("goalId", "assetSha256", "imageUrl", "sourceRecordSha256", "language"):
            with self.subTest(field=field), self.assertRaises(ValidationFailure):
                altered = {**reviewed, "goalBookQa": {**reviewed["goalBookQa"], field: "another"}}
                validate_english_resource_link(self.link, self.primary, altered, set())
        with self.assertRaises(ValidationError):
            bind(main, english, english)
        with self.assertRaises(ValidationError):
            bind(main, {**english, "imageUrl": self.link["url"]})

    def test_external_and_assessment_images_use_the_declared_alternative(self):
        for kind, delivery, url in (("reference", "external", "https://example.org/diagram-en.png"),
                                    ("assessment-material", "embedded", "/assets/assessment-materials/test/diagram-en.png")):
            link = {"resourceType": "image", "url": "https://example.org/diagram.png",
                    "urlEn": url, "reviewStatusEn": "pending"}
            entry = {"delivery": delivery, "resourceKind": kind, "urlEn": url, "reviewStatusEn": "pending"}
            with self.subTest(kind=kind):
                validate_english_resource_link(link, entry, None, {url})
                if delivery == "embedded":
                    with self.assertRaises(ValidationFailure):
                        validate_english_resource_link(link, entry, None, set())

    def test_missing_translation_and_missing_review_status_are_distinct(self):
        link = {k: v for k, v in self.link.items() if not k.endswith("En")}
        primary = {k: v for k, v in self.primary.items() if not k.endswith("En") and k != "englishResourceId"}
        validate_english_resource_link(link, primary, None, set())
        with self.assertRaises(ValidationFailure):
            validate_english_resource_link(link, primary, self.edition, set())
        for field in ("urlEn", "reviewStatusEn"):
            row, record = copy.copy(self.link), copy.copy(self.primary)
            del row[field], record[field]
            with self.subTest(field=field), self.assertRaises(ValidationFailure):
                validate_english_resource_link(row, record, self.edition, set())


if __name__ == "__main__":
    unittest.main()
