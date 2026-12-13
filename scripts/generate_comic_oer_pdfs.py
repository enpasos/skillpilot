#!/usr/bin/env python3
"""Generate 1-page DIN-A4 OER classroom & study handout PDFs for SkillPilot Idea Comics.

Each generated PDF page (DIN A4 portrait, 595.28 x 841.89 pt) combines:
1. A toner-friendly curriculum & learning-path header (course, unit, goal, prerequisite -> current -> next,
   and school/university curriculum anchoring).
2. The lossless 2K (1512 x 2688, ~282 DPI on A4) Gate-V-verified comic PNG with its intact
   'Gemini Notebook' provenance badge.
3. A CC BY 4.0 + EU AI Act Art. 50 transparency footer with clickable SkillPilot URL and an
   ISO/IEC 18004 vector QR code linking directly to the interactive public comic & coach entry page.
4. Full searchable PDF document metadata (Title, Author, Subject, Keywords) plus an invisible
   searchable text layer so search engines and Ctrl+F index every formula and concept.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Sequence

import pymupdf

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
U1_COMICS_DIR = PROJECT_ROOT / "curricula" / "US" / "MIT_OCW" / "18.06-aligned" / "comics" / "u1"
HANDOUTS_JSON = U1_COMICS_DIR / "oer-handouts.json"
QA_LEDGER_JSON = U1_COMICS_DIR / "comic-qa.json"
DEFAULT_OUT_DIR = PROJECT_ROOT / "app" / "public" / "comics" / "linear-algebra" / "u1"

FONT_REGULAR = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
FONT_BOLD = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")

# ---------------------------------------------------------------------------
# Minimal Pure-Python ISO/IEC 18004 QR Code Encoder (Byte Mode, ECC Level L)
# Supports single-block versions V3-L (<=53 B), V4-L (<=78 B), V5-L (<=106 B)
# ---------------------------------------------------------------------------

_QR_VERSION_SPECS: dict[int, tuple[int, int, int, tuple[int, ...]]] = {
    # version: (size, data_codewords, ec_codewords, alignment_centers)
    2: (25, 34, 10, (6, 18)),
    3: (29, 55, 15, (6, 22)),
    4: (33, 80, 20, (6, 26)),
    5: (37, 108, 26, (6, 30)),
    6: (41, 136, 36, (6, 34)),  # note: V6-L has 2 blocks; stick to V2..V5 (all 1 block!)
}

_GF_EXP = [0] * 512
_GF_LOG = [0] * 256


def _init_gf256() -> None:
    val = 1
    for i in range(255):
        _GF_EXP[i] = val
        _GF_LOG[val] = i
        val <<= 1
        if val & 0x100:
            val ^= 0x11D
    for i in range(255, 512):
        _GF_EXP[i] = _GF_EXP[i - 255]


_init_gf256()


def _gf_mul(a: int, b: int) -> int:
    if a == 0 or b == 0:
        return 0
    return _GF_EXP[_GF_LOG[a] + _GF_LOG[b]]


def _rs_generator_poly(ec_len: int) -> list[int]:
    poly = [1]
    for i in range(ec_len):
        root = _GF_EXP[i]
        next_poly = [0] * (len(poly) + 1)
        for j, coeff in enumerate(poly):
            next_poly[j] ^= coeff
            next_poly[j + 1] ^= _gf_mul(coeff, root)
        poly = next_poly
    return poly  # degree ec_len, leading coeff 1


def _rs_remainder(data: Sequence[int], ec_len: int) -> list[int]:
    gen = _rs_generator_poly(ec_len)
    rem = [0] * ec_len
    for byte in data:
        factor = byte ^ rem[0]
        rem = rem[1:] + [0]
        if factor != 0:
            for j in range(ec_len):
                rem[j] ^= _gf_mul(gen[j + 1], factor)
    return rem


def _bch_format_bits(ecl_bits: int, mask_id: int) -> int:
    data = ((ecl_bits & 0b11) << 3) | (mask_id & 0b111)
    rem = data << 10
    for bit in range(14, 9, -1):
        if rem & (1 << bit):
            rem ^= 0x537 << (bit - 10)
    raw = ((data << 10) | (rem & 0x3FF)) ^ 0x5412
    return raw


def encode_qr_matrix(url: str) -> list[list[bool]]:
    """Encode an ASCII/UTF-8 URL (<= 106 bytes) into a QR Code boolean grid (True = dark)."""
    payload = url.encode("utf-8")
    n = len(payload)
    for version in (2, 3, 4, 5):
        size, data_cw, ec_cw, align_coords = _QR_VERSION_SPECS[version]
        if n + 2 <= data_cw:
            break
    else:
        raise ValueError(f"QR payload too long ({n} bytes; max 106 bytes for V5-L): {url}")

    # 1. Build Byte-mode bit stream: mode 0100 (4b) + count (8b) + payload + terminator + pad
    bits: list[int] = [0, 1, 0, 0]
    for shift in range(7, -1, -1):
        bits.append((n >> shift) & 1)
    for byte in payload:
        for shift in range(7, -1, -1):
            bits.append((byte >> shift) & 1)

    capacity_bits = data_cw * 8
    terminator = min(4, capacity_bits - len(bits))
    bits.extend([0] * terminator)
    while len(bits) % 8 != 0:
        bits.append(0)

    codewords: list[int] = []
    for idx in range(0, len(bits), 8):
        byte = 0
        for b in bits[idx : idx + 8]:
            byte = (byte << 1) | b
        codewords.append(byte)

    pad_bytes = (0xEC, 0x11)
    pad_idx = 0
    while len(codewords) < data_cw:
        codewords.append(pad_bytes[pad_idx % 2])
        pad_idx += 1

    ec_codewords = _rs_remainder(codewords, ec_cw)
    all_codewords = codewords + ec_codewords

    # 2. Initialize grid & reserved map
    grid = [[False] * size for _ in range(size)]
    reserved = [[False] * size for _ in range(size)]

    def set_function_module(r: int, c: int, dark: bool) -> None:
        if 0 <= r < size and 0 <= c < size:
            grid[r][c] = dark
            reserved[r][c] = True

    # Finder patterns + 1-module white separators
    for fr, fc in ((0, 0), (0, size - 7), (size - 7, 0)):
        for dr in range(-1, 8):
            for dc in range(-1, 8):
                r, c = fr + dr, fc + dc
                if not (0 <= r < size and 0 <= c < size):
                    continue
                if 0 <= dr <= 6 and 0 <= dc <= 6:
                    dark = dr in (0, 6) or dc in (0, 6) or (2 <= dr <= 4 and 2 <= dc <= 4)
                else:
                    dark = False
                set_function_module(r, c, dark)

    # Alignment patterns (skip corners overlapping finders)
    for ar in align_coords:
        for ac in align_coords:
            if (ar == 6 and ac == 6) or (ar == 6 and ac == size - 7) or (ar == size - 7 and ac == 6):
                continue
            for dr in range(-2, 3):
                for dc in range(-2, 3):
                    dist = max(abs(dr), abs(dc))
                    set_function_module(ar + dr, ac + dc, dist in (0, 2))

    # Timing patterns
    for i in range(8, size - 8):
        if not reserved[6][i]:
            set_function_module(6, i, i % 2 == 0)
        if not reserved[i][6]:
            set_function_module(i, 6, i % 2 == 0)

    # Dark module & reserve format information slots
    set_function_module(size - 8, 8, True)
    for i in range(9):
        if i != 6:
            reserved[8][i] = True
            reserved[i][8] = True
    for i in range(8):
        reserved[8][size - 1 - i] = True
    for i in range(7):
        reserved[size - 1 - i][8] = True

    # 3. Place data + EC bits in standard upward/downward 2-column zigzag
    stream_bits: list[int] = []
    for cw in all_codewords:
        for shift in range(7, -1, -1):
            stream_bits.append((cw >> shift) & 1)
    # Remainder bits (7 for V2..V5)
    stream_bits.extend([0] * 7)

    bit_idx = 0
    upward = True
    col = size - 1
    while col > 0:
        if col == 6:
            col -= 1
        rows = range(size - 1, -1, -1) if upward else range(size)
        for r in rows:
            for dc in (0, -1):
                c = col + dc
                if not reserved[r][c]:
                    dark = bool(stream_bits[bit_idx]) if bit_idx < len(stream_bits) else False
                    bit_idx += 1
                    # Apply Mask 0: (r + c) % 2 == 0
                    if (r + c) % 2 == 0:
                        dark = not dark
                    grid[r][c] = dark
        upward = not upward
        col -= 2

    # 4. Write Format Information for ECC Level L (01) and Mask 0 (000)
    # ISO/IEC 18004 Fig. 25: bit 14 is MSB (first data bit), bit 0 is LSB (last BCH bit)
    fmt = _bch_format_bits(0b01, 0)

    def fmt_bit(pos: int) -> bool:
        return bool((fmt >> pos) & 1)

    # Top-left copy (MSB bit 14 at (8,0) .. LSB bit 0 at (0,8))
    tl_coords = [
        (8, 0), (8, 1), (8, 2), (8, 3), (8, 4), (8, 5), (8, 7), (8, 8),
        (7, 8), (5, 8), (4, 8), (3, 8), (2, 8), (1, 8), (0, 8),
    ]
    for idx, (r, c) in enumerate(tl_coords):
        grid[r][c] = fmt_bit(14 - idx)

    # Bottom-left (bits 14..8 going up col 8) & top-right (bits 7..0 going right row 8)
    for i in range(7):
        grid[size - 1 - i][8] = fmt_bit(14 - i)
    for i in range(8):
        grid[8][size - 8 + i] = fmt_bit(7 - i)

    return grid


# ---------------------------------------------------------------------------
# DIN-A4 1-Page OER Handout PDF Renderer (PyMuPDF)
# ---------------------------------------------------------------------------

A4_W = 595.28
A4_H = 841.89


def _draw_qr_vector(page: pymupdf.Page, rect: pymupdf.Rect, url: str) -> None:
    matrix = encode_qr_matrix(url)
    n = len(matrix)
    quiet = 2
    total = n + 2 * quiet
    cell = min(rect.width, rect.height) / total
    ox = rect.x0 + (rect.width - cell * total) / 2.0
    oy = rect.y0 + (rect.height - cell * total) / 2.0

    shape = page.new_shape()
    shape.draw_rect(rect)
    shape.finish(color=(0.79, 0.84, 0.89), fill=(1.0, 1.0, 1.0), width=0.5)

    for r, row in enumerate(matrix):
        for c, dark in enumerate(row):
            if dark:
                x0 = ox + (c + quiet) * cell
                y0 = oy + (r + quiet) * cell
                shape.draw_rect(pymupdf.Rect(x0, y0, x0 + cell + 0.08, y0 + cell + 0.08))
    shape.finish(color=None, fill=(0.06, 0.09, 0.16), width=0)
    shape.commit()


def render_oer_handout_pdf(
    *,
    png_path: Path,
    out_pdf: Path,
    lang: str,
    course_label: str,
    order: int,
    web_url: str,
    edition: dict,
    transcript_panels: Sequence[str],
) -> None:
    de = lang == "de"
    doc = pymupdf.open()
    page = doc.new_page(width=A4_W, height=A4_H)

    font_reg = pymupdf.Font(fontfile=str(FONT_REGULAR))
    font_bold = pymupdf.Font(fontfile=str(FONT_BOLD))
    page.insert_font(fontname="dv-reg", fontbuffer=font_reg.buffer)
    page.insert_font(fontname="dv-bold", fontbuffer=font_bold.buffer)

    margin_x = 22.0
    content_w = A4_W - 2 * margin_x

    # 1. Top Curriculum & Learning-Path Header Card (y = 14 .. 84)
    header_rect = pymupdf.Rect(margin_x, 14.0, A4_W - margin_x, 84.0)
    shape = page.new_shape()
    shape.draw_rect(header_rect)
    shape.finish(color=(0.79, 0.84, 0.90), fill=(0.96, 0.98, 1.0), width=0.7)
    # Left sky-blue accent bar
    shape.draw_rect(pymupdf.Rect(margin_x, 14.0, margin_x + 4.0, 84.0))
    shape.finish(color=None, fill=(0.01, 0.52, 0.78), width=0)
    # OER Badge pill top-right
    pill_rect = pymupdf.Rect(A4_W - margin_x - 104.0, 17.5, A4_W - margin_x - 6.0, 31.5)
    shape.draw_rect(pill_rect)
    shape.finish(color=(0.01, 0.52, 0.78), fill=(0.88, 0.95, 0.99), width=0.5)
    shape.commit()

    pill_text = "OER · CC BY 4.0 · DE" if de else "OER · CC BY 4.0 · EN"
    pill_w = font_bold.text_length(pill_text, fontsize=6.9)
    page.insert_text(
        pymupdf.Point(pill_rect.x0 + (pill_rect.width - pill_w) / 2.0, 26.8),
        pill_text,
        fontname="dv-bold",
        fontsize=6.9,
        color=(0.01, 0.41, 0.63),
    )

    # Line 1: Course & Unit (sized cleanly left of pill_rect)
    max_course_w = pill_rect.x0 - (margin_x + 16.0)
    course_fs = 7.0
    while course_fs > 5.6 and font_bold.text_length(course_label, fontsize=course_fs) > max_course_w:
        course_fs -= 0.2
    page.insert_text(
        pymupdf.Point(margin_x + 10.0, 26.8),
        course_label,
        fontname="dv-bold",
        fontsize=course_fs,
        color=(0.01, 0.41, 0.63),
    )

    # Line 2: Learning Goal Title
    goal_prefix = f"Lernziel U1-{order:02d}: " if de else f"Learning Goal U1-{order:02d}: "
    page.insert_text(
        pymupdf.Point(margin_x + 10.0, 41.5),
        f"{goal_prefix}{edition['goalTitle']}",
        fontname="dv-bold",
        fontsize=9.4,
        color=(0.06, 0.09, 0.16),
    )

    # Line 3: Learning-Path Sequence (Before -> Current -> Next)
    lp = edition["learningPath"]
    lp_prefix = "Lernpfad: " if de else "Learning path: "
    lp_line = f"{lp_prefix}{lp['before']}   →   {lp['current']}   →   {lp['next']}"
    page.insert_text(
        pymupdf.Point(margin_x + 10.0, 54.0),
        lp_line,
        fontname="dv-reg",
        fontsize=7.3,
        color=(0.18, 0.23, 0.31),
    )

    # Line 4: School & University Curriculum Anchoring
    anchor_prefix = "Lehrplan-Einordnung: " if de else "Curriculum fit: "
    page.insert_textbox(
        pymupdf.Rect(margin_x + 10.0, 58.0, A4_W - margin_x - 8.0, 82.5),
        f"{anchor_prefix}{edition['curriculumAnchor']}",
        fontname="dv-reg",
        fontsize=6.6,
        color=(0.30, 0.36, 0.45),
    )

    # 2. Center Hero 2K Comic Image (y = 89 .. 769 -> height 680 pt, 9:16 width = 382.5 pt)
    img_h = 680.0
    img_w = img_h * (1512.0 / 2688.0)
    img_x0 = (A4_W - img_w) / 2.0
    img_rect = pymupdf.Rect(img_x0, 89.0, img_x0 + img_w, 89.0 + img_h)
    page.insert_image(img_rect, filename=str(png_path), keep_proportion=True)

    border_shape = page.new_shape()
    border_shape.draw_rect(img_rect)
    border_shape.finish(color=(0.78, 0.83, 0.88), fill=None, width=0.6)
    border_shape.commit()

    # 3. Bottom OER Attribution, AI Transparency & QR Code Footer (y = 774 .. 828)
    footer_rect = pymupdf.Rect(margin_x, 774.0, A4_W - margin_x, 828.0)
    fshape = page.new_shape()
    fshape.draw_rect(footer_rect)
    fshape.finish(color=(0.79, 0.84, 0.90), fill=(0.97, 0.98, 0.99), width=0.6)
    fshape.commit()

    qr_rect = pymupdf.Rect(A4_W - margin_x - 51.0, 777.0, A4_W - margin_x - 3.0, 825.0)
    _draw_qr_vector(page, qr_rect, web_url)

    short_url = web_url.removeprefix("https://")
    text_right = qr_rect.x0 - 8.0

    if de:
        f_line1 = f"Kostenloses OER-Lernblatt aus SkillPilot · Interaktiv im KI-Coach: {short_url}"
        f_line2 = (
            "Freie Lizenz CC BY 4.0 (Namensnennung: SkillPilot · skillpilot.com) – "
            "frei nutzbar für Unterricht, Arbeitsblätter, Moodle/IServ & Selbststudium."
        )
        f_line3 = (
            "KI-Transparenz (Art. 50 KI-VO): Erstellt mit Google Gemini Notebook (Nano Banana 3) "
            "aus eigenen SkillPilot-Lehrtexten, mehrstufig fachlich geprüft."
        )
    else:
        f_line1 = f"Free OER Classroom & Study Sheet from SkillPilot · Interactive AI Coach: {short_url}"
        f_line2 = (
            "Open License CC BY 4.0 (Attribution: SkillPilot · skillpilot.com) – "
            "free to print, share, and embed in classrooms, LMS courses & self-study."
        )
        f_line3 = (
            "AI Transparency (EU AI Act Art. 50): Generated with Google Gemini Notebook (Nano Banana 3) "
            "from SkillPilot teaching texts, math-QA verified."
        )

    max_footer_w = text_right - (margin_x + 8.0)
    f1_fs = 7.1
    while f1_fs > 5.6 and font_bold.text_length(f_line1, fontsize=f1_fs) > max_footer_w:
        f1_fs -= 0.2
    page.insert_text(
        pymupdf.Point(margin_x + 8.0, 787.0),
        f_line1,
        fontname="dv-bold",
        fontsize=f1_fs,
        color=(0.01, 0.41, 0.63),
    )
    f2_fs = 6.5
    while f2_fs > 5.4 and font_reg.text_length(f_line2, fontsize=f2_fs) > max_footer_w:
        f2_fs -= 0.2
    page.insert_text(
        pymupdf.Point(margin_x + 8.0, 802.0),
        f_line2,
        fontname="dv-reg",
        fontsize=f2_fs,
        color=(0.18, 0.23, 0.31),
    )
    f3_fs = 6.2
    while f3_fs > 5.2 and font_reg.text_length(f_line3, fontsize=f3_fs) > max_footer_w:
        f3_fs -= 0.2
    page.insert_text(
        pymupdf.Point(margin_x + 8.0, 816.5),
        f_line3,
        fontname="dv-reg",
        fontsize=f3_fs,
        color=(0.38, 0.45, 0.54),
    )

    # Clickable hyperlinks on header pill, footer URL line, and QR code
    for link_rect in (
        pill_rect,
        pymupdf.Rect(margin_x + 8.0, 777.0, text_right, 792.0),
        qr_rect,
    ):
        page.insert_link(
            {
                "kind": pymupdf.LINK_URI,
                "from": link_rect,
                "uri": web_url,
            }
        )

    # 4. Invisible Searchable Text Layer (render_mode=3) for Google Search / Ctrl+F / Accessibility
    searchable_lines = [
        edition["title"],
        edition["goalTitle"],
        edition["summary"],
        edition["openQuestion"],
        edition["curriculumAnchor"],
        ", ".join(edition.get("keywords", [])),
        *transcript_panels,
    ]
    page.insert_textbox(
        img_rect,
        "\n".join(searchable_lines),
        fontname="dv-reg",
        fontsize=7.0,
        render_mode=3,
    )

    # 5. Structured PDF Metadata
    doc.set_metadata(
        {
            "title": f"{edition['title']} — SkillPilot OER ({lang.upper()}, CC BY 4.0)",
            "author": "SkillPilot (https://skillpilot.com) — CC BY 4.0",
            "subject": f"{course_label} | {edition['goalTitle']} | {edition['curriculumAnchor']}",
            "keywords": ", ".join(edition.get("keywords", [])),
            "creator": "SkillPilot OER Handout Generator (CC BY 4.0)",
            "producer": "SkillPilot / PyMuPDF",
        }
    )

    out_pdf.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(out_pdf), garbage=4, deflate=True)
    doc.close()


def generate_all_u1_oer_pdfs(out_dir: Path = DEFAULT_OUT_DIR) -> int:
    if not HANDOUTS_JSON.exists():
        print(f"No OER handout manifest at {HANDOUTS_JSON}; skipping PDF generation.")
        return 0

    manifest = json.loads(HANDOUTS_JSON.read_text(encoding="utf-8"))
    storyboards_by_slug = {}
    storyboards_path = U1_COMICS_DIR / "storyboards.json"
    if storyboards_path.exists():
        for sb in json.loads(storyboards_path.read_text(encoding="utf-8")):
            storyboards_by_slug[sb["slug"]] = sb

    base_origin = manifest["baseWebOrigin"].rstrip("/")
    course_slug = manifest["courseSlug"]
    unit_slug = manifest["unitSlug"]

    out_dir.mkdir(parents=True, exist_ok=True)
    generated_names: set[str] = set()
    count = 0

    for item in manifest["handouts"]:
        asset_slug = item["assetSlug"]
        route_slug = item["routeSlug"]
        order = int(item["order"])
        sb = storyboards_by_slug.get(asset_slug, {})

        for lang in ("de", "en"):
            png_path = U1_COMICS_DIR / f"{asset_slug}.{lang}.png"
            if not png_path.exists():
                continue

            web_url = (
                f"{base_origin}/comics/{course_slug}/{unit_slug}/{route_slug}"
                if lang == "de"
                else f"{base_origin}/comics/{course_slug}/{unit_slug}/{route_slug}/en"
            )
            pdf_name = f"{asset_slug}.{lang}.oer.pdf"
            out_pdf = out_dir / pdf_name

            sb_lang = sb.get(lang, {})
            source_excerpt = [
                line.strip()
                for line in str(sb_lang.get("source", "")).splitlines()
                if line.strip() and not line.startswith("#")
            ]

            render_oer_handout_pdf(
                png_path=png_path,
                out_pdf=out_pdf,
                lang=lang,
                course_label=manifest["courseLabel"][lang],
                order=order,
                web_url=web_url,
                edition=item[lang],
                transcript_panels=source_excerpt,
            )
            generated_names.add(pdf_name)
            count += 1

    # Remove stale OER PDFs whose source PNG is absent
    for existing_pdf in out_dir.glob("*.oer.pdf"):
        if existing_pdf.name not in generated_names:
            existing_pdf.unlink()

    print(f"Generated {count} 1-page DIN-A4 OER handout PDF(s) in {out_dir}.")
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 1-page DIN-A4 OER PDFs for verified SkillPilot comics.")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR, help="Target directory for .oer.pdf files")
    args = parser.parse_args()
    generate_all_u1_oer_pdfs(args.out_dir)


if __name__ == "__main__":
    main()
