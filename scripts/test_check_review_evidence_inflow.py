import os
import subprocess
import tempfile
import unittest
from pathlib import Path

import check_review_evidence_inflow as inflow

EVIDENCE = inflow.QUALITY + "goal-evidence/2026-12-22/"
REVIEW = inflow.DESCRIPTION + "physik/example/"


class ReviewEvidenceInflowTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.addCleanup(os.chdir, os.getcwd())
        os.chdir(folder.name)
        self.git("init", "-q")
        self.write("README.md", "x")
        self.write(EVIDENCE + "old.log", "already there")
        self.base = self.commit()

    def git(self, *arguments):
        return subprocess.run(
            ["git", "-c", "user.name=t", "-c", "user.email=t@example.org", *arguments],
            check=True, capture_output=True, text=True).stdout.strip()

    def write(self, path, text):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        Path(path).write_text(text, encoding="utf-8")

    def commit(self):
        self.git("add", "-A")
        self.git("commit", "-qm", "x")
        return self.git("rev-parse", "HEAD")

    def refused(self):
        return [path for path, _ in inflow.refused(self.base, self.commit())[1]]

    def test_accepts_a_registered_config_and_the_result_it_names(self):
        self.write("curricula/register.json", f'{{"config": "{EVIDENCE}a.config.json"}}')
        self.write(EVIDENCE + "a.config.json", f'{{"reviewPath": "{EVIDENCE}a.review.jsonl"}}')
        self.write(EVIDENCE + "a.review.jsonl", "{}")
        self.assertEqual(self.refused(), [])

    def test_accepts_files_whose_folder_is_named_by_code_only(self):
        self.write("scripts/build.py", f'DIRECTORY = "{EVIDENCE}package/"')
        self.write("curricula/register.json", f'{{"folder": "{EVIDENCE}other"}}')
        self.write(EVIDENCE + "package/counts.json", "{}")
        self.write(EVIDENCE + "other/counts.json", "{}")
        self.assertEqual(self.refused(), [EVIDENCE + "other/counts.json"])

    def test_refuses_protocols_even_when_they_name_each_other(self):
        self.write(EVIDENCE + "receipt.json", EVIDENCE + "run.log")
        self.write(EVIDENCE + "run.log", EVIDENCE + "receipt.json")
        self.assertEqual(self.refused(), [EVIDENCE + "receipt.json", EVIDENCE + "run.log"])

    def test_a_document_or_a_longer_path_is_no_register(self):
        self.write("docs/note.md", EVIDENCE + "a.json")
        self.write("curricula/register.json", EVIDENCE + "a.json.snapshot")
        self.write(EVIDENCE + "a.json", "{}")
        self.assertEqual(self.refused(), [EVIDENCE + "a.json"])

    def test_description_reviews_keep_inputs_and_refuse_copies(self):
        self.write(REVIEW + "round-a/description-review-campaign.json", "{}")
        self.write(REVIEW + "resolution-index.json", "{}")
        self.write(REVIEW + "round-a/prompt.md", "copy")
        self.write(REVIEW + "bundle/book-model.json", "{}")
        self.assertEqual(self.refused(), [REVIEW + "bundle/book-model.json", REVIEW + "round-a/prompt.md"])

    def test_refuses_a_large_input_and_ignores_changes_and_deletions(self):
        self.write("curricula/register.json", EVIDENCE + "big.json")
        self.write(EVIDENCE + "big.json", "x" * (inflow.MAX_BYTES + 1))
        Path(EVIDENCE + "old.log").unlink()
        self.assertEqual(self.refused(), [EVIDENCE + "big.json"])


if __name__ == "__main__":
    unittest.main()
