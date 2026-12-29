"""Regression cases for CI scope and the merge read by the classifier."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import ci_route

SCRIPT = Path(ci_route.__file__)
VIEWS = "curricula/DE/Gymnasium/composition-views/"


class RoutingTests(unittest.TestCase):
    def test_whitepaper_image_alone_runs_the_inventory_check(self):
        for name in ("architecture.de.png", "architecture.en.JPG", "figure.jpeg", "map.webp"):
            jobs = ci_route.select([f"docs/whitepaper/{name}"])
            self.assertIn("frontend-ci", jobs)
            self.assertIn("legacy-ci", jobs)
        self.assertNotIn("frontend-ci", ci_route.select(["docs/whitepaper/whitepaper.en.md"]))
        self.assertIn("openai-mcp-app-ci", ci_route.select(["docs/whitepaper/openai.png"]))

    def test_hessian_subjects_and_unit_courses(self):
        for subject in ("physik", "mathematik"):
            for profile in ("gk", "lk", "gk-g8", "gk-g9", "lk-g8", "lk-g9", "seki-g8", "seki-g9", "sekii-gk", "sekii-lk"):
                with self.subTest(subject=subject, profile=profile):
                    self.assertEqual(ci_route.select([f"{VIEWS}{subject}/de-he-{profile}.view.json"]), {"legacy-ci"})
        self.assertEqual(ci_route.select(["curricula/US/MIT_OCW/18.06-aligned/json/course.json"]), {"legacy-ci"})
        self.assertEqual(ci_route.select(["curricula/DE/SkillPilot/Strahlungsgesetz/json/course.json"]), {"legacy-ci"})

    def test_focus_platform_changes_keep_provider_changes_additive(self):
        for path in ci_route.FOCUS_PLATFORM:
            self.assertEqual(ci_route.select([path]), {"legacy-ci"})
            self.assertIn("openai-mcp-app-ci", ci_route.select([path, "ai/openai app/package.json"]))

    def test_award_inputs_add_only_the_proof_to_the_existing_scope(self):
        award = "curricula/US/MIT_OCW/18.06-aligned/reviews/units/u15-openai-feedback-review.json"
        historical = award.replace("-openai", "")
        self.assertEqual(ci_route.select([award], {award}), {"legacy-ci", ci_route.AWARD_PROOF, ci_route.AWARD_MARKER})
        self.assertEqual(ci_route.select([historical], {award}), {"legacy-ci"})
        self.assertEqual(ci_route.select([ci_route.AWARD_STATUS]), {"legacy-ci", ci_route.AWARD_PROOF, ci_route.AWARD_MARKER})
        self.assertEqual(ci_route.select([ci_route.BLOCK_STATUS]), {"legacy-ci", ci_route.AWARD_PROOF, ci_route.AWARD_MARKER})
        self.assertIn("openai-mcp-app-ci", ci_route.select([award, "ai/openai app/package.json"], {award}))
        # No course report names the list of all comics, but a new comic of a course has to renew its report.
        self.assertLessEqual({ci_route.AWARD_PROOF, ci_route.AWARD_MARKER}, ci_route.select([ci_route.COMIC_SETS]))

    def test_school_block_evidence_and_catalogs_check_the_report(self):
        # The curriculum status names the M9 of the blocks below the course without a Land.
        for path in (ci_route.SCHOOL_BLOCK_STATUS, ci_route.SCHOOL_BLOCK_EVIDENCE + "mathematik/review.json"):
            with self.subTest(path=path):
                self.assertEqual(ci_route.select([path]), {"legacy-ci", ci_route.AWARD_PROOF, "graph-validation"})
        catalog = "curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json"
        self.assertEqual(ci_route.select([catalog]), {"legacy-ci", ci_route.AWARD_PROOF})

    def test_award_consumers_protect_the_real_backend_read_even_for_shadow_drafts(self):
        for path in ci_route.AWARD_CONSUMERS:
            with self.subTest(path=path):
                selected = ci_route.select([path])
                self.assertIn(ci_route.AWARD_MARKER, selected)
                self.assertIn(ci_route.AWARD_PROOF, selected)
                self.assertIn("backend-ci", selected)
        other = "backend/src/main/java/com/skillpilot/backend/service/OtherService.java"
        self.assertNotIn(ci_route.AWARD_MARKER, ci_route.select([other]))

    def test_outside_changes_add_their_own_jobs(self):
        for path, required in [
            (VIEWS + "physik/de-sh-gk.view.json", "graph-validation"),
            (VIEWS + "biologie/de-he-gk.view.json", "curriculum-assessment-proofs"),
            ("ai/openai app/package.json", "openai-mcp-app-ci"),
            ("backend/src/main/java/GeminiProvider.java", "backend-ci"),
            ("app/src/packageConsumer/model.ts", "package-ci"),
            ("contracts/goal-book/v1/schema.json", "goal-book-contracts"),
            ("contracts/curriculum-package/owl/shape.ttl", "fwu-owl-ci"),
            (".github/workflows/ci.yml", "subject-export-release-gate"),
        ]:
            with self.subTest(path=path):
                self.assertIn(required, ci_route.select([path, VIEWS + "mathematik/de-he-gk.view.json"]))

    def test_all_consumers_include_publication(self):
        for path in ["app/src/example.ts", "contracts/goal-book/v2/schema.json", VIEWS + "physik/de-bw-lk.view.json"]:
            self.assertIn("goal-book-publication", ci_route.select([path]))

    def test_original_shadow_filters_and_unknowns(self):
        for path in ["README.md", "AGENTS.md", "docs/dev/proposal.md", "tmp/example", "sandbox/demo"]:
            self.assertNotIn("legacy-ci", ci_route.select([path]))
        for path in ["docs/qa-ci/status/active.json", "docs/concept/skill-graph/examples/test", "docs/legal/ai-transparency-inventory.json"]:
            self.assertIn("legacy-ci", ci_route.select([path]))
        self.assertEqual(ci_route.select([]), ci_route.ALL | {"legacy-ci", "*"})
        self.assertEqual(ci_route.select(["strange/new.input"]), ci_route.ALL | {"legacy-ci"})

    def test_actual_tested_merge_checks_both_sides_of_rename(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            def git(*args):
                return subprocess.check_output(["git", "-C", directory, *args], stderr=subprocess.DEVNULL, text=True).strip()

            def classify(*revs):
                return set(json.loads(subprocess.check_output([sys.executable, SCRIPT, *revs], cwd=root, stderr=subprocess.DEVNULL)))

            git("init", "-b", "main")
            git("config", "user.name", "CI fixture")
            git("config", "user.email", "ci@example.invalid")
            a = VIEWS + "physik/de-sh-gk.view.json"
            b = VIEWS + "physik/de-he-gk.view.json"
            (root / a).parent.mkdir(parents=True)
            (root / a).write_text("{}\n")
            status = root / ci_route.AWARD_STATUS
            status.parent.mkdir(parents=True)
            status.write_text(json.dumps({"schemaVersion": 1, "courses": [{"inputs": {b: "sha256:" + "a" * 64}}]}))
            git("add", ".")
            git("commit", "-m", "base")
            base = git("rev-parse", "HEAD")
            git("switch", "-c", "topic")
            git("mv", a, b)
            git("commit", "-m", "rename")
            head = git("rev-parse", "HEAD")
            git("switch", "main")
            git("merge", "--no-ff", "topic", "-m", "integration")
            merge = git("rev-parse", "HEAD")
            # The sparse route checkout omits status reports. Their inputs must come from the Git object.
            status.unlink()
            self.assertEqual(classify(base, head, merge), ci_route.select([a, b], {b}))
            git("switch", "-c", "broken-register", head)
            status.write_text('{"schemaVersion":1,"courses":[{"inputs":{"../outside":"bad"}}]}')
            git("add", ci_route.AWARD_STATUS)
            git("commit", "-m", "invalid award register")
            broken_head = git("rev-parse", "HEAD")
            git("switch", "main")
            git("merge", "--no-ff", "broken-register", "-m", "broken integration")
            self.assertEqual(classify(merge, broken_head, git("rev-parse", "HEAD")), ci_route.ALL | {"legacy-ci", "*"})
            for args in [(head, base, merge), (base, head, head), ("invalid", head, merge)]:
                self.assertEqual(classify(*args), ci_route.ALL | {"legacy-ci", "*"})

    def test_building_block_report_registers_its_own_inputs(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            def git(*args):
                return subprocess.check_output(["git", "-C", directory, *args], stderr=subprocess.DEVNULL, text=True).strip()

            def classify(*revs):
                return set(json.loads(subprocess.check_output([sys.executable, SCRIPT, *revs], cwd=root, stderr=subprocess.DEVNULL)))

            git("init", "-b", "main")
            git("config", "user.name", "CI fixture")
            git("config", "user.email", "ci@example.invalid")
            named = "curricula/US/MIT_OCW/18.06-aligned/indispensable-performances.json"
            (root / named).parent.mkdir(parents=True)
            (root / named).write_text("{}\n")
            registry = root / "scripts/config/unit-courses.json"
            registry.parent.mkdir(parents=True)
            planck = {"directory": "curricula/DE/SkillPilot/Strahlungsgesetz", "catalog": "json/course.json"}
            registry.write_text(json.dumps([planck]))
            report = root / ci_route.BLOCK_STATUS
            report.parent.mkdir(parents=True)
            report.write_text(json.dumps({"schemaVersion": 1, "courses": [{"inputs": {named: "sha256:" + "b" * 64}}]}))
            git("add", ".")
            git("commit", "-m", "base")
            base = git("rev-parse", "HEAD")
            git("switch", "-c", "topic")
            (root / named).write_text('{"changed": true}\n')
            git("commit", "-am", "name a performance")
            head = git("rev-parse", "HEAD")
            git("switch", "main")
            git("merge", "--no-ff", "topic", "-m", "integration")
            # Without a learning-unit report, the building-block report alone registers the input.
            self.assertIn(ci_route.AWARD_PROOF, classify(base, head, git("rev-parse", "HEAD")))
            # The first catalog triggers the proof even before either published report names its path.
            base = git("rev-parse", "HEAD")
            git("switch", "-c", "second-course")
            catalog = root / planck["directory"] / planck["catalog"]
            catalog.parent.mkdir(parents=True)
            catalog.write_text("{}")
            git("add", str(catalog))
            git("commit", "-m", "add catalog")
            head = git("rev-parse", "HEAD")
            git("switch", "main")
            git("merge", "--no-ff", "second-course", "-m", "integration")
            self.assertIn(ci_route.AWARD_PROOF, classify(base, head, git("rev-parse", "HEAD")))


if __name__ == "__main__":
    unittest.main()
