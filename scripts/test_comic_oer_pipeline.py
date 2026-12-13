#!/usr/bin/env python3
"""Regression tests for the Linear Algebra U1 2K Comic & DIN-A4 OER PDF pipeline.

Uses 100% Python 3 standard library so the test suite runs identically on bare CI runners
without third-party packages such as PyMuPDF or Pillow.
"""

from __future__ import annotations

import hashlib
import json
import re
import struct
import unittest
import zlib
from pathlib import Path

from generate_comic_oer_pdfs import encode_qr_matrix

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
SOURCE_DIR = PROJECT_ROOT / "curricula" / "US" / "MIT_OCW" / "18.06-aligned" / "comics" / "u1"
RUNTIME_DIR = PROJECT_ROOT / "app" / "public" / "comics" / "linear-algebra" / "u1"
PACKAGE_JSON = PROJECT_ROOT / "content" / "skillpilot-comics-linalg" / "1.0.0" / "package.json"


def _read_png_dimensions(png_bytes: bytes) -> tuple[int, int]:
    if png_bytes[:8] != b"\x89PNG\r\n\x1a\n" or png_bytes[12:16] != b"IHDR":
        raise ValueError("Not a valid PNG with leading IHDR chunk")
    width, height = struct.unpack(">II", png_bytes[16:24])
    return width, height


def _extract_pdf_content_text(pdf_bytes: bytes) -> str:
    # Find non-Image FlateDecode stream(s) and decode PDF literal strings
    decoded_chunks: list[str] = []
    for match in re.finditer(rb"<<(.*?)>>\s*stream\r?\n", pdf_bytes, re.S):
        header = match.group(1)
        if b"/Subtype /Image" in header or b"/Filter /FlateDecode" not in header:
            continue
        length_match = re.search(rb"/Length\s+(\d+)", header)
        if not length_match:
            continue
        length = int(length_match.group(1))
        raw_stream = zlib.decompress(pdf_bytes[match.end() : match.end() + length])
        decoded_chunks.append(raw_stream.decode("latin-1"))
    return "\n".join(decoded_chunks)


class ComicOerPipelineTest(unittest.TestCase):
    def test_all_14_comics_are_hash_bound_2k_and_deployed_with_a4_oer_pdfs(self) -> None:
        ledger = json.loads((SOURCE_DIR / "comic-qa.json").read_text(encoding="utf-8"))
        records = ledger["records"]
        self.assertEqual(len(records), 14, "Expected all 7 U1 goals x 2 languages = 14 QA records")

        for rec in records:
            src_png = PROJECT_ROOT / rec["sourceAssetPath"]
            self.assertTrue(src_png.is_file(), f"Missing canonical PNG: {src_png}")
            png_bytes = src_png.read_bytes()
            self.assertEqual(_read_png_dimensions(png_bytes), (1512, 2688), f"Expected 2K 1512x2688 for {src_png.name}")

            actual_sha = "sha256:" + hashlib.sha256(png_bytes).hexdigest()
            self.assertEqual(rec["assetSha256"], actual_sha, f"SHA mismatch on {src_png.name}")
            self.assertEqual(rec["gateSApproved"], "yes")
            self.assertEqual(rec["gateVApproved"], "yes")
            self.assertEqual(rec["gateVApprovedAssetSha256"], actual_sha)

            runtime_png = PROJECT_ROOT / "app" / "public" / rec["publicUrl"].lstrip("/")
            self.assertTrue(runtime_png.is_file(), f"Missing runtime PNG: {runtime_png}")
            self.assertEqual(png_bytes, runtime_png.read_bytes())

            oer_pdf = PROJECT_ROOT / "app" / "public" / rec["oerPdfUrl"].lstrip("/")
            self.assertTrue(oer_pdf.is_file(), f"Missing generated A4 OER PDF: {oer_pdf}")
            pdf_bytes = oer_pdf.read_bytes()
            self.assertTrue(pdf_bytes.startswith(b"%PDF-1.4\n"), f"Invalid PDF header in {oer_pdf.name}")

            # Strictly 1 page, DIN A4 portrait MediaBox, lossless 2K image XObject, and clickable links
            pages = re.findall(rb"/Type\s+/Page\b", pdf_bytes)
            self.assertEqual(len(pages), 1, f"OER handout must be strictly 1 page: {oer_pdf.name}")
            self.assertRegex(pdf_bytes, rb"/MediaBox\s+\[0(?:\.00)?\s+0(?:\.00)?\s+595\.28\s+841\.89\]")
            self.assertRegex(pdf_bytes, rb"/Subtype\s+/Image\s+/Width\s+1512\s+/Height\s+2688")

            uris = [m.group(1).decode("ascii") for m in re.finditer(rb"/URI\s+\(([^)]+)\)", pdf_bytes)]
            self.assertGreaterEqual(len(uris), 3, f"Expected header, footer, and QR links in {oer_pdf.name}")
            self.assertTrue(
                all(uri.startswith("https://skillpilot.com/comics/linear-algebra/u1/") for uri in uris),
                f"Unexpected clickable link URI(s) in {oer_pdf.name}: {uris}",
            )

            content_stream = _extract_pdf_content_text(pdf_bytes)
            self.assertIn("CC BY 4.0", content_stream)
            self.assertGreater(len(content_stream), 1500)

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
        for fr, fc in ((0, 0), (0, size - 7), (size - 7, 0)):
            self.assertTrue(grid[fr][fc])
            self.assertTrue(grid[fr + 3][fc + 3])
            self.assertFalse(grid[fr + 1][fc + 1])


if __name__ == "__main__":
    unittest.main()
