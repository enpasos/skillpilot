#!/usr/bin/env python3
"""Exercise the runtime 1.5 producer on the small, authored language-edition example."""
import argparse
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import tempfile
import unittest

import compile_curriculum_release_model as compiler
import curriculum_package_v15_contracts as language


ROOT = Path(__file__).resolve().parents[1]
CONTRACT = ROOT / "contracts/curriculum-package/v1.5"
FIXTURE = CONTRACT / "fixtures/language-editions"


def export_fixture(source, directory, qa=None):
    profile = json.loads((CONTRACT / "profiles" / (language.BUILD_PROFILE_ID + ".profile.json")).read_bytes())
    profile["resources"]["publicAssetRoot"] = FIXTURE.relative_to(ROOT).as_posix()
    profile["resources"]["assessmentMaterials"] = []
    landscape = {"$schema": language.LANDSCAPE_SCHEMA_ID, "landscapeFormatVersion": "1.5", **deepcopy(source)}
    compiler.validate_schema(landscape, "compiled-landscape", "fixture landscape")
    if qa is None:
        qa = json.loads((FIXTURE / "image-qa.json").read_bytes())
    index, binaries, uses = compiler.compile_resource_index(profile, landscape, source["goals"], qa)
    if uses:
        raise AssertionError("Unexpected assessment media")
    compiler.write_json(directory, "data/canonical/example.landscape.json", landscape)
    compiler.write_json(directory, "data/resources/resource-index.json", index)
    for record in binaries:
        payload = (ROOT / record["sourcePath"]).read_bytes()
        if sha256(payload).hexdigest() != record["sha256"] or len(payload) != record["bytes"]:
            raise AssertionError("Resource bytes changed during export")
        target = directory / record["artifactPath"]
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(payload)
    return index


class LanguageEditions(unittest.TestCase):
    def setUp(self):
        self.source = json.loads((FIXTURE / "source.json").read_bytes())
        self.goal = self.source["goals"][0]

    def test_external_image_authorities_match_the_java_reader(self):
        cases = json.loads((FIXTURE / "external-images.json").read_bytes())
        for group, expected in (("accepted", True), ("rejected", False)):
            for url in cases[group]:
                with self.subTest(url=url):
                    self.assertEqual(language.external_image_url(url), expected)

    def test_roundtrip(self):
        with tempfile.TemporaryDirectory() as output:
            root = Path(output)
            main, english, tool = export_fixture(self.source, root)["resources"]
            result = json.loads((root / "data/canonical/example.landscape.json").read_bytes())
            self.assertEqual(self.source["goals"], result["goals"])
            self.assertEqual(main["englishResourceId"], english["resourceId"])
            self.assertEqual((main["reviewStatus"], english["reviewStatus"]), ("pilot", "pending"))
            self.assertEqual(english["edition"], "en")
            self.assertEqual(english["sha256"], sha256((root / english["artifactPath"]).read_bytes()).hexdigest())
            self.assertNotEqual(main["sha256"], english["sha256"])
            self.assertEqual(tool["titleEn"], "Annotation")
            self.assertNotIn("descriptionEn", tool)
            self.assertNotIn("descriptionEn", result["goals"][1]["examData"]["scoring"]["steps"][1])

    def test_separate_book_evidence(self):
        qa = json.loads((FIXTURE / "image-qa.json").read_bytes())
        main, en = qa["records"]
        self.assertNotIn("language", main)
        for label, records, expected in (
                ("both", [main, en], True), ("only main", [main], False),
                ("old English bytes", [main, {**en, "assetSha256": main["assetSha256"]}], False)):
            with self.subTest(case=label), tempfile.TemporaryDirectory() as output:
                primary, edition, _tool = export_fixture(self.source, Path(output), {"records": records})["resources"]
                self.assertNotIn("goalBookQa", primary)
                self.assertEqual("goalBookQa" in edition, expected)
                if expected:
                    row = edition["goalBookQa"]
                    self.assertEqual(row["assetSha256"], "sha256:" + edition["sha256"])
                    self.assertEqual(row["sourceRecordSha256"], "sha256:" + sha256(compiler.canonical_json_bytes(en)).hexdigest())
                    self.assertEqual(row["humanApproved"], "no")
        for bad in ([main, en, en], [main, {**en, "imageUrl": main["imageUrl"]}],
                    [main, {**en, "landscapeId": "foreign"}], [main, {**en, "language": "fr"}]):
            with tempfile.TemporaryDirectory() as output, self.assertRaises(compiler.CompilationError):
                export_fixture(self.source, Path(output), {"records": bad})

    def test_blank_english_image_text_keeps_its_source_and_uses_the_primary_label(self):
        image = self.goal["resourceLinks"][0]
        image["titleEn"] = "\u00a0"
        with tempfile.TemporaryDirectory() as output:
            resources = export_fixture(self.source, Path(output))["resources"]
            self.assertEqual(resources[0]["titleEn"], "\u00a0")
            self.assertEqual(resources[1]["title"], image["title"])

    def test_invalid_english_book_evidence_is_reported(self):
        qa = json.loads((FIXTURE / "image-qa.json").read_bytes())
        main, en = qa["records"]
        for invalid in ({"visualizationState": "unknown"}, {"visualizationState": None}, {"assetSha256": "missing"}):
            with self.subTest(invalid=invalid), tempfile.TemporaryDirectory() as output:
                with self.assertRaises(compiler.CompilationError):
                    export_fixture(self.source, Path(output), {"records": [main, {**en, **invalid}]})

    def test_optional_text_without_a_separate_image(self):
        link = self.goal["resourceLinks"][0]
        for field in ("urlEn", "reviewStatusEn"):
            del link[field]
        for field in language.TEXT_FIELDS:
            link[field + "En"] = ""
        with tempfile.TemporaryDirectory() as output:
            main, _tool = export_fixture(self.source, Path(output), {"records": []})["resources"]
            for field in language.TEXT_FIELDS:
                self.assertEqual(main[field + "En"], "")
            self.assertNotIn("englishResourceId", main)

    def test_legacy_rejects_all_fields_and_independent_rubric(self):
        for name in language.LINK_LANGUAGE_FIELDS:
            source = deepcopy(self.source)
            for link in source["goals"][0]["resourceLinks"]:
                for key in language.LINK_LANGUAGE_FIELDS:
                    if key != name:
                        link.pop(key, None)
            with self.subTest(field=name), self.assertRaisesRegex(compiler.CompilationError, name):
                compiler.refuse_untransportable_language_fields(source, "source.json")
        for link in self.goal["resourceLinks"]:
            for name in language.LINK_LANGUAGE_FIELDS:
                link.pop(name, None)
        with self.assertRaisesRegex(compiler.CompilationError, "rubric step name carries descriptionEn"):
            compiler.refuse_untransportable_language_fields(self.source, "source.json")

    def test_rejects_ambiguous_or_unbound_image(self):
        link = self.goal["resourceLinks"][0]
        for changes in ({"reviewStatusEn": None}, {"urlEn": None}, {"urlEn": link["url"]},
                        {"urlEn": link["urlEn"].replace("/test/", "/outside/")}, {"resourceType": "tool"}):
            source = deepcopy(self.source)
            source["goals"][0]["resourceLinks"][0].update(changes)
            with self.subTest(changes=changes), tempfile.TemporaryDirectory() as output:
                with self.assertRaises(compiler.CompilationError):
                    export_fixture(source, Path(output))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="write the verified example under repository tmp")
    args = parser.parse_args()
    if args.output:
        destination = args.output.resolve()
        if not destination.is_relative_to(ROOT / "tmp"):
            parser.error("Use a new repository tmp path")
        destination.mkdir(parents=True, exist_ok=False)
        export_fixture(json.loads((FIXTURE / "source.json").read_bytes()), destination)
        print(destination)
    else:
        unittest.main(argv=[__file__])
