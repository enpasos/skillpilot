import argparse
import hashlib
import re
import shutil
import struct
import zlib
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
SOURCE_DIR = PROJECT_ROOT / "curricula" / "US" / "MIT_OCW" / "18.06-aligned" / "comics" / "u1"
DEST_DIR = PROJECT_ROOT / "app" / "public" / "comics" / "linear-algebra" / "u1"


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


def deploy_comics() -> None:
    if not SOURCE_DIR.exists():
        print(f"No comic source directory at {SOURCE_DIR}; skipping.")
        return

    DEST_DIR.mkdir(parents=True, exist_ok=True)
    source_pngs = sorted(p for p in SOURCE_DIR.glob("*.png") if p.is_file() and ":Zone.Identifier" not in p.name)
    expected_names = {p.name for p in source_pngs}

    removed = 0
    for existing in DEST_DIR.glob("*.png"):
        if existing.name not in expected_names:
            existing.unlink()
            removed += 1

    for src in source_pngs:
        shutil.copy2(src, DEST_DIR / src.name)

    print(f"Deployed {len(source_pngs)} U1 comic PNG(s) to {DEST_DIR} ({removed} stale removed).")

    from generate_comic_oer_pdfs import generate_all_u1_oer_pdfs

    generate_all_u1_oer_pdfs(DEST_DIR)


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
