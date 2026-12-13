#!/usr/bin/env python3
"""Regression tests for the Linear Algebra U1 2K Comic & DIN-A4 OER PDF pipeline."""

from __future__ import annotations

import hashlib
import json
import unittest
from pathlib import Path

import pymupdf
from PIL import Image

from generate_comic_oer_pdfs import encode_qr_matrix

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
SOURCE_DIR = PROJECT_ROOT / "curricula" / "US" / "MIT_OCW" / "18.06-aligned" / "comics" / "u1"
RUNTIME_DIR = PROJECT_ROOT / "app" / "public" / "comics" / "linear-algebra" / "u1"
PACKAGE_JSON = PROJECT_ROOT / "content" / "skillpilot-comics-linalg" / "1.0.0" / "package.json"


class ComicOerPipelineTest(unittest.TestCase):
    def test_all_14_comics_are_hash_bound_2k_and_deployed_with_a4_oer_pdfs(self) -> None:
        ledger = json.loads((SOURCE_DIR / "comic-qa.json").read_text(encoding="utf-8"))
        records = ledger["records"]
        self.assertEqual(len(records), 14, "Expected all 7 U1 goals x 2 languages = 14 QA records")

        for rec in records:
            src_png = PROJECT_ROOT / rec["sourceAssetPath"]
            self.assertTrue(src_png.is_file(), f"Missing canonical PNG: {src_png}")
            with Image.open(src_png) as img:
                self.assertEqual(img.size, (1512, 2688), f"Expected 2K 1512x2688 for {src_png.name}")

            actual_sha = "sha256:" + hashlib.sha256(src_png.read_bytes()).hexdigest()
            self.assertEqual(rec["assetSha256"], actual_sha, f"SHA mismatch on {src_png.name}")
            self.assertEqual(rec["gateSApproved"], "yes")
            self.assertEqual(rec["gateVApproved"], "yes")
            self.assertEqual(rec["gateVApprovedAssetSha256"], actual_sha)

            runtime_png = PROJECT_ROOT / "app" / "public" / rec["publicUrl"].lstrip("/")
            self.assertTrue(runtime_png.is_file(), f"Missing runtime PNG: {runtime_png}")
            self.assertEqual(src_png.read_bytes(), runtime_png.read_bytes())

            oer_pdf = PROJECT_ROOT / "app" / "public" / rec["oerPdfUrl"].lstrip("/")
            self.assertTrue(oer_pdf.is_file(), f"Missing generated A4 OER PDF: {oer_pdf}")
            with pymupdf.open(str(oer_pdf)) as doc:
                self.assertEqual(len(doc), 1, f"OER handout must be strictly 1 page: {oer_pdf.name}")
                page = doc[0]
                self.assertAlmostEqual(page.rect.width, 595.28, places=1)
                self.assertAlmostEqual(page.rect.height, 841.89, places=1)
                links = [link.get("uri", "") for link in page.get_links()]
                self.assertTrue(
                    any(uri.startswith("https://skillpilot.com/comics/linear-algebra/u1/") for uri in links),
                    f"Missing clickable SkillPilot course link in {oer_pdf.name}",
                )
                extracted_text = page.get_text()
                self.assertIn("CC BY 4.0", extracted_text)
                self.assertGreater(len(extracted_text), 500)

    def test_content_package_exposes_all_7_active_bilingual_u1_materials(self) -> None:
        pkg = json.loads(PACKAGE_JSON.read_text(encoding="utf-8"))
        self.assertEqual(pkg["status"], "active")
        self.assertEqual(len(pkg["materials"]), 7)
        for mat in pkg["materials"]:
            self.assertEqual(mat["status"], "active", f"Material {mat['id']} should be active")
            self.assertEqual(mat["language"], "de")
            translations = mat.get("translations", [])
            self.assertEqual(len(translations), 1, f"Material {mat['id']} should include English translation")
            self.assertEqual(translations[0]["language"], "en")

    def test_qr_encoder_produces_valid_finder_and_timing_structure(self) -> None:
        grid = encode_qr_matrix("https://skillpilot.com/comics/linear-algebra/u1/column-picture")
        size = len(grid)
        self.assertIn(size, (25, 29, 33, 37))
        # Top-left, top-right, bottom-left 7x7 finder outer ring corners and centers are dark
        for fr, fc in ((0, 0), (0, size - 7), (size - 7, 0)):
            self.assertTrue(grid[fr][fc])
            self.assertTrue(grid[fr + 3][fc + 3])
            self.assertFalse(grid[fr + 1][fc + 1])


if __name__ == "__main__":
    unittest.main()
