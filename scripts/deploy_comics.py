"""Deploy the idea comics into the web application's public folder.

The comic sets are read from their manifests (`comic_sets.py`). `--extract-pdf` is the separate
developer step that takes the lossless image out of a downloaded comic PDF.
"""

import argparse
import hashlib
import re
import shutil
import struct
import zlib
from pathlib import Path

from comic_sets import load_comic_sets
from generate_comic_oer_pdfs import generate_all_oer_pdfs
from generate_comic_pages import generate_all_pages

WEB_IMAGE_SUFFIXES = (".webp", ".jpg")


def _png_chunk(tag: bytes, data: bytes) -> bytes:
    crc = zlib.crc32(tag + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)


def extract_lossless_2k_png(pdf_path: Path, out_png: Path) -> str:
    pdf_bytes = pdf_path.read_bytes()
    best_image = None
    for match in re.finditer(rb"<<(.*?)>>\s*stream\r?\n", pdf_bytes, re.S):
        header = match.group(1)
        if b"/Subtype /Image" not in header or b"/ColorSpace /DeviceRGB" not in header:
            continue
        width_match = re.search(rb"/Width\s+(\d+)", header)
        height_match = re.search(rb"/Height\s+(\d+)", header)
        length_match = re.search(rb"/Length\s+(\d+)", header)
        if not (width_match and height_match and length_match):
            continue
        width = int(width_match.group(1))
        height = int(height_match.group(1))
        length = int(length_match.group(1))
        idat = pdf_bytes[match.end() : match.end() + length]
        if best_image is None or width * height > best_image[0] * best_image[1]:
            best_image = (width, height, idat)

    if best_image is None:
        raise ValueError(f"No RGB Flate image stream found in {pdf_path}")

    width, height, idat = best_image
    png_bytes = (
        b"\x89PNG\r\n\x1a\n"
        + _png_chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0))
        + _png_chunk(b"IDAT", idat)
        + _png_chunk(b"IEND", b"")
    )
    out_png.parent.mkdir(parents=True, exist_ok=True)
    out_png.write_bytes(png_bytes)
    digest = hashlib.sha256(png_bytes).hexdigest()
    print(f"Extracted {width}x{height} PNG -> {out_png} (sha256:{digest})")
    return digest


def _mirror(sources: list[Path], dest_dir: Path, patterns: tuple[str, ...]) -> int:
    """Copy `sources` into `dest_dir` and remove what matches `patterns` there and is no source any more."""
    expected = {src.name for src in sources}
    removed = 0
    for pattern in patterns:
        for existing in dest_dir.glob(pattern):
            if existing.name not in expected:
                existing.unlink()
                removed += 1
    for src in sources:
        shutil.copy2(src, dest_dir / src.name)
    return removed


def deploy_comics() -> None:
    """Put every comic set into `app/public/comics`: originals, web images, sheets, pages, sitemap."""
    for comic_set in load_comic_sets():
        dest_dir = comic_set.public_dir
        dest_dir.mkdir(parents=True, exist_ok=True)
        originals = sorted(
            p for p in comic_set.source_dir.glob("*.png") if p.is_file() and ":Zone.Identifier" not in p.name
        )
        web_images = sorted(
            p for p in (comic_set.source_dir / "web").iterdir() if p.suffix in WEB_IMAGE_SUFFIXES
        )
        removed = _mirror(originals, dest_dir, ("*.png",))
        removed += _mirror(web_images, dest_dir, tuple(f"*{suffix}" for suffix in WEB_IMAGE_SUFFIXES))
        print(
            f"Deployed {len(originals)} comic original(s) and {len(web_images)} web image(s) "
            f"to {dest_dir} ({removed} stale removed)."
        )
    generate_all_oer_pdfs()
    generate_all_pages()


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract lossless 2K PNGs from Gemini Notebook PDFs and deploy comic assets.")
    parser.add_argument("--extract-pdf", type=Path, help="Path to downloaded Gemini Notebook Comic PDF")
    parser.add_argument("--out", type=Path, help="Output PNG path when using --extract-pdf")
    args = parser.parse_args()

    if args.extract_pdf:
        if not args.out:
            parser.error("--out is required when --extract-pdf is specified")
        extract_lossless_2k_png(args.extract_pdf, args.out)
    else:
        deploy_comics()


if __name__ == "__main__":
    main()
