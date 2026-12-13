#!/usr/bin/env python3
"""Generate 1-page DIN-A4 OER classroom & study handout PDFs for SkillPilot Idea Comics.

Implemented using 100% Python 3 standard library (zero third-party packages such as PyMuPDF or Pillow)
so `npm run prepare:runtime-assets` and `deploy_skillpilot.sh` run identically on bare CI runners,
developer machines, and production servers.

Each generated PDF page (DIN A4 portrait, 595.28 x 841.89 pt, PDF 1.4) combines:
1. A toner-friendly curriculum & learning-path header (course, unit, goal, prerequisite -> current -> next,
   and school/university curriculum anchoring).
2. The lossless 2K (1512 x 2688, ~282 DPI on A4) Gate-V-verified comic PNG stream embedded directly as a
   PDF `/FlateDecode` `/DeviceRGB` XObject without recompression, preserving the 'Gemini Notebook' badge.
3. A CC BY 4.0 + EU AI Act Art. 50 transparency footer with clickable SkillPilot URL and an
   ISO/IEC 18004 vector QR code linking directly to the interactive public comic & coach entry page.
4. Full UTF-16BE PDF document metadata (Title, Author, Subject, Keywords) plus an invisible
   searchable text layer (`3 Tr`) so search engines, screen readers, and Ctrl+F index every concept.
"""

from __future__ import annotations

import argparse
import json
import struct
import zlib
from pathlib import Path
from typing import Sequence

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
U1_COMICS_DIR = PROJECT_ROOT / "curricula" / "US" / "MIT_OCW" / "18.06-aligned" / "comics" / "u1"
HANDOUTS_JSON = U1_COMICS_DIR / "oer-handouts.json"
QA_LEDGER_JSON = U1_COMICS_DIR / "comic-qa.json"
DEFAULT_OUT_DIR = PROJECT_ROOT / "app" / "public" / "comics" / "linear-algebra" / "u1"

# ---------------------------------------------------------------------------
# Minimal Pure-Python ISO/IEC 18004 QR Code Encoder (Byte Mode, ECC Level L)
# Supports single-block versions V2-L (<=32 B), V3-L (<=53 B), V4-L (<=78 B), V5-L (<=106 B)
# ---------------------------------------------------------------------------

_QR_VERSION_SPECS: dict[int, tuple[int, int, int, tuple[int, ...]]] = {
    2: (25, 34, 10, (6, 18)),
    3: (29, 55, 15, (6, 22)),
    4: (33, 80, 20, (6, 26)),
    5: (37, 108, 26, (6, 30)),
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
    return poly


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
    return ((data << 10) | (rem & 0x3FF)) ^ 0x5412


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

    grid = [[False] * size for _ in range(size)]
    reserved = [[False] * size for _ in range(size)]

    def set_function_module(r: int, c: int, dark: bool) -> None:
        if 0 <= r < size and 0 <= c < size:
            grid[r][c] = dark
            reserved[r][c] = True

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

    for ar in align_coords:
        for ac in align_coords:
            if (ar == 6 and ac == 6) or (ar == 6 and ac == size - 7) or (ar == size - 7 and ac == 6):
                continue
            for dr in range(-2, 3):
                for dc in range(-2, 3):
                    dist = max(abs(dr), abs(dc))
                    set_function_module(ar + dr, ac + dc, dist in (0, 2))

    for i in range(8, size - 8):
        if not reserved[6][i]:
            set_function_module(6, i, i % 2 == 0)
        if not reserved[i][6]:
            set_function_module(i, 6, i % 2 == 0)

    set_function_module(size - 8, 8, True)
    for i in range(9):
        if i != 6:
            reserved[8][i] = True
            reserved[i][8] = True
    for i in range(8):
        reserved[8][size - 1 - i] = True
    for i in range(7):
        reserved[size - 1 - i][8] = True

    stream_bits: list[int] = []
    for cw in all_codewords:
        for shift in range(7, -1, -1):
            stream_bits.append((cw >> shift) & 1)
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
                    if (r + c) % 2 == 0:
                        dark = not dark
                    grid[r][c] = dark
        upward = not upward
        col -= 2

    fmt = _bch_format_bits(0b01, 0)

    def fmt_bit(pos: int) -> bool:
        return bool((fmt >> pos) & 1)

    tl_coords = [
        (8, 0), (8, 1), (8, 2), (8, 3), (8, 4), (8, 5), (8, 7), (8, 8),
        (7, 8), (5, 8), (4, 8), (3, 8), (2, 8), (1, 8), (0, 8),
    ]
    for idx, (r, c) in enumerate(tl_coords):
        grid[r][c] = fmt_bit(14 - idx)

    for i in range(7):
        grid[size - 1 - i][8] = fmt_bit(14 - i)
    for i in range(8):
        grid[8][size - 8 + i] = fmt_bit(7 - i)

    return grid


# ---------------------------------------------------------------------------
# Pure-Stdlib DIN-A4 1-Page OER Handout PDF 1.4 Writer
# ---------------------------------------------------------------------------

A4_W = 595.28
A4_H = 841.89

_WINANSI_TRANSLATION = str.maketrans(
    {
        "→": "->",
        "←": "<-",
        "↔": "<->",
        "⇒": "=>",
        "−": "-",
        "₀": "0",
        "₁": "1",
        "₂": "2",
        "₃": "3",
        "₄": "4",
        "₅": "5",
        "₆": "6",
        "₇": "7",
        "₈": "8",
        "₉": "9",
        "⁰": "0",
        "¹": "1",
        "⁴": "4",
        "⁵": "5",
        "⁶": "6",
        "⁷": "7",
        "⁸": "8",
        "⁹": "9",
        "≠": "!=",
        "≤": "<=",
        "≥": ">=",
        "∞": "inf",
        "ℝ": "R",
        "∈": "in",
    }
)

_NARROW_CHARS = set("ilI!.,:;|'‘’")
_SEMI_NARROW_CHARS = set("fjtr()[]-–·/ ")
_WIDE_LOWER_CHARS = set("mw")
_WIDE_UPPER_CHARS = set("MWÖÜÄGOQCDHNU")


def _normalize_winansi_text(text: str) -> str:
    return text.translate(_WINANSI_TRANSLATION)


def _pdf_escape_winansi(text: str) -> str:
    norm = _normalize_winansi_text(text)
    raw = norm.encode("cp1252", errors="replace")
    parts: list[str] = []
    for b in raw:
        if b == 0x5C:  # backslash
            parts.append("\\\\")
        elif b == 0x28:  # (
            parts.append("\\(")
        elif b == 0x29:  # )
            parts.append("\\)")
        elif 32 <= b <= 126:
            parts.append(chr(b))
        else:
            parts.append(f"\\{b:03o}")
    return "".join(parts)


def _pdf_utf16be_hex(text: str) -> str:
    encoded = b"\xfe\xff" + text.encode("utf-16-be")
    return "<" + encoded.hex().upper() + ">"


def _estimate_text_width(text: str, fontsize: float, *, bold: bool = False) -> float:
    norm = _normalize_winansi_text(text)
    total = 0.0
    extra = 0.035 if bold else 0.0
    for ch in norm:
        if ch in _NARROW_CHARS:
            w = 0.278 + extra * 0.6
        elif ch in _SEMI_NARROW_CHARS:
            w = 0.333 + extra * 0.7
        elif ch in _WIDE_LOWER_CHARS:
            w = 0.785 + extra
        elif ch in _WIDE_UPPER_CHARS:
            w = 0.745 + extra
        elif "A" <= ch <= "Z":
            w = 0.675 + extra
        elif ("a" <= ch <= "z") or ("0" <= ch <= "9") or ch in "äöüß":
            w = 0.560 + extra
        else:
            w = 0.660 + extra
        total += w
    return total * fontsize * 1.025


def _wrap_text(text: str, max_width: float, fontsize: float, *, bold: bool = False) -> list[str]:
    words = _normalize_winansi_text(text).split()
    if not words:
        return []
    lines: list[str] = []
    cur = words[0]
    for word in words[1:]:
        candidate = f"{cur} {word}"
        if _estimate_text_width(candidate, fontsize, bold=bold) <= max_width:
            cur = candidate
        else:
            lines.append(cur)
            cur = word
    lines.append(cur)
    return lines


def _extract_png_rgb_flate(png_path: Path) -> tuple[int, int, bytes, bool]:
    """Read an 8-bit non-interlaced DeviceRGB PNG and return (width, height, flate_stream, uses_png_predictor)."""
    data = png_path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"Invalid PNG signature in {png_path}")

    pos = 8
    ihdr: tuple[int, int, int, int, int, int, int] | None = None
    idats: list[bytes] = []
    while pos < len(data):
        length, tag = struct.unpack(">I4s", data[pos : pos + 8])
        chunk = data[pos + 8 : pos + 8 + length]
        pos += 12 + length
        if tag == b"IHDR":
            ihdr = struct.unpack(">IIBBBBB", chunk)
        elif tag == b"IDAT":
            idats.append(chunk)
        elif tag == b"IEND":
            break

    if ihdr is None or not idats:
        raise ValueError(f"Incomplete PNG chunks in {png_path}")

    width, height, bit_depth, color_type, compression, filter_method, interlace = ihdr
    if bit_depth != 8 or color_type != 2 or compression != 0 or filter_method != 0 or interlace != 0:
        raise ValueError(
            f"Unsupported PNG format in {png_path}: expected 8-bit non-interlaced RGB (got {ihdr})"
        )

    flate_stream = b"".join(idats)
    decompressed_len = len(zlib.decompress(flate_stream))
    if decompressed_len == height * (1 + width * 3):
        return width, height, flate_stream, True
    if decompressed_len == height * width * 3:
        return width, height, flate_stream, False
    raise ValueError(
        f"Unexpected decompressed IDAT byte count ({decompressed_len}) in {png_path} for {width}x{height} RGB"
    )


def _rect_cmd(
    x0: float,
    y_top0: float,
    x1: float,
    y_top1: float,
    *,
    stroke: tuple[float, float, float] | None = None,
    fill: tuple[float, float, float] | None = None,
    line_width: float = 0.6,
) -> str:
    w = x1 - x0
    h = y_top1 - y_top0
    pdf_y = A4_H - y_top1
    ops = ["q"]
    if fill is not None:
        ops.append(f"{fill[0]:.3f} {fill[1]:.3f} {fill[2]:.3f} rg")
    if stroke is not None:
        ops.append(f"{stroke[0]:.3f} {stroke[1]:.3f} {stroke[2]:.3f} RG {line_width:.2f} w")
    ops.append(f"{x0:.2f} {pdf_y:.2f} {w:.2f} {h:.2f} re")
    if fill is not None and stroke is not None:
        ops.append("B")
    elif fill is not None:
        ops.append("f")
    elif stroke is not None:
        ops.append("S")
    ops.append("Q")
    return " ".join(ops)


def _text_cmd(
    x: float,
    y_top_baseline: float,
    text: str,
    *,
    font_key: str,
    fontsize: float,
    color: tuple[float, float, float] = (0.0, 0.0, 0.0),
    invisible: bool = False,
) -> str:
    pdf_y = A4_H - y_top_baseline
    escaped = _pdf_escape_winansi(text)
    if invisible:
        return f"BT /{font_key} {fontsize:.2f} Tf 3 Tr 1 0 0 1 {x:.2f} {pdf_y:.2f} Tm ({escaped}) Tj ET"
    return (
        f"BT /{font_key} {fontsize:.2f} Tf 0 Tr "
        f"{color[0]:.3f} {color[1]:.3f} {color[2]:.3f} rg "
        f"1 0 0 1 {x:.2f} {pdf_y:.2f} Tm ({escaped}) Tj ET"
    )


def _qr_vector_cmds(x0: float, y_top0: float, x1: float, y_top1: float, url: str) -> list[str]:
    cmds = [
        _rect_cmd(
            x0,
            y_top0,
            x1,
            y_top1,
            stroke=(0.79, 0.84, 0.89),
            fill=(1.0, 1.0, 1.0),
            line_width=0.5,
        )
    ]
    matrix = encode_qr_matrix(url)
    n = len(matrix)
    quiet = 2
    total = n + 2 * quiet
    box_w = x1 - x0
    box_h = y_top1 - y_top0
    cell = min(box_w, box_h) / total
    ox = x0 + (box_w - cell * total) / 2.0
    oy_top = y_top0 + (box_h - cell * total) / 2.0

    rects: list[str] = ["q 0.060 0.090 0.160 rg"]
    draw_size = cell + 0.08
    for r, row in enumerate(matrix):
        for c, dark in enumerate(row):
            if dark:
                mx = ox + (c + quiet) * cell
                my_top1 = oy_top + (r + quiet) * cell + draw_size
                pdf_y = A4_H - my_top1
                rects.append(f"{mx:.3f} {pdf_y:.3f} {draw_size:.3f} {draw_size:.3f} re")
    rects.append("f Q")
    cmds.append(" ".join(rects))
    return cmds


def _assemble_pdf_document(
    *,
    content_stream: bytes,
    img_w_px: int,
    img_h_px: int,
    img_flate: bytes,
    img_predictor: bool,
    link_rects_topdown: Sequence[tuple[float, float, float, float]],
    web_url: str,
    metadata: dict[str, str],
) -> bytes:
    compressed_content = zlib.compress(content_stream, level=9)
    decode_parms = (
        f" /DecodeParms << /Predictor 15 /Colors 3 /BitsPerComponent 8 /Columns {img_w_px} >>"
        if img_predictor
        else ""
    )

    first_annot_id = 8
    annot_refs = " ".join(f"{first_annot_id + i} 0 R" for i in range(len(link_rects_topdown)))
    info_id = first_annot_id + len(link_rects_topdown)

    objects: list[bytes] = []
    # 1: Catalog
    objects.append(b"<< /Type /Catalog /Pages 2 0 R >>")
    # 2: Pages
    objects.append(b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>")
    # 3: Page
    page_dict = (
        f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {A4_W:.2f} {A4_H:.2f}] "
        f"/Resources << /Font << /F1 4 0 R /F2 5 0 R >> /XObject << /Im1 6 0 R >> >> "
        f"/Contents 7 0 R /Annots [{annot_refs}] >>"
    ).encode("ascii")
    objects.append(page_dict)
    # 4: Regular Font (Helvetica WinAnsi)
    objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")
    # 5: Bold Font (Helvetica-Bold WinAnsi)
    objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")
    # 6: Lossless 2K Comic Image XObject
    img_header = (
        f"<< /Type /XObject /Subtype /Image /Width {img_w_px} /Height {img_h_px} "
        f"/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode{decode_parms} "
        f"/Length {len(img_flate)} >>\nstream\n"
    ).encode("ascii")
    objects.append(img_header + img_flate + b"\nendstream")
    # 7: Page Content Stream
    content_header = f"<< /Filter /FlateDecode /Length {len(compressed_content)} >>\nstream\n".encode("ascii")
    objects.append(content_header + compressed_content + b"\nendstream")

    # 8..N: Clickable URI Link Annotations
    escaped_uri = _pdf_escape_winansi(web_url)
    for lx0, ly_top0, lx1, ly_top1 in link_rects_topdown:
        pdf_y0 = A4_H - ly_top1
        pdf_y1 = A4_H - ly_top0
        annot = (
            f"<< /Type /Annot /Subtype /Link /Rect [{lx0:.2f} {pdf_y0:.2f} {lx1:.2f} {pdf_y1:.2f}] "
            f"/Border [0 0 0] /A << /Type /Action /S /URI /URI ({escaped_uri}) >> >>"
        ).encode("ascii")
        objects.append(annot)

    # Info dictionary (UTF-16BE BOM hex strings for full Unicode metadata fidelity)
    info_entries = " ".join(
        f"/{key} {_pdf_utf16be_hex(val)}"
        for key, val in (
            ("Title", metadata["title"]),
            ("Author", metadata["author"]),
            ("Subject", metadata["subject"]),
            ("Keywords", metadata["keywords"]),
            ("Creator", metadata["creator"]),
            ("Producer", metadata["producer"]),
        )
    )
    objects.append(f"<< {info_entries} >>".encode("ascii"))

    # Assemble binary PDF 1.4 with exact xref byte offsets
    buf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets = [0]
    for obj_idx, obj_body in enumerate(objects, start=1):
        offsets.append(len(buf))
        buf.extend(f"{obj_idx} 0 obj\n".encode("ascii"))
        buf.extend(obj_body)
        buf.extend(b"\nendobj\n")

    xref_offset = len(buf)
    total_objs = len(objects) + 1
    buf.extend(f"xref\n0 {total_objs}\n".encode("ascii"))
    buf.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        buf.extend(f"{off:010d} 00000 n \n".encode("ascii"))

    trailer = (
        f"trailer\n<< /Size {total_objs} /Root 1 0 R /Info {info_id} 0 R >>\n"
        f"startxref\n{xref_offset}\n%%EOF\n"
    ).encode("ascii")
    buf.extend(trailer)
    return bytes(buf)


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
    img_w_px, img_h_px, img_flate, img_predictor = _extract_png_rgb_flate(png_path)

    margin_x = 22.0
    cmds: list[str] = []

    # 1. Top Curriculum & Learning-Path Header Card (y_top = 14 .. 84)
    cmds.append(
        _rect_cmd(
            margin_x,
            14.0,
            A4_W - margin_x,
            84.0,
            stroke=(0.79, 0.84, 0.90),
            fill=(0.96, 0.98, 1.0),
            line_width=0.7,
        )
    )
    # Left sky-blue accent bar
    cmds.append(_rect_cmd(margin_x, 14.0, margin_x + 4.0, 84.0, fill=(0.01, 0.52, 0.78)))

    # OER Badge pill top-right
    pill_x0 = A4_W - margin_x - 104.0
    pill_x1 = A4_W - margin_x - 6.0
    pill_rect = (pill_x0, 17.5, pill_x1, 31.5)
    cmds.append(
        _rect_cmd(
            *pill_rect,
            stroke=(0.01, 0.52, 0.78),
            fill=(0.88, 0.95, 0.99),
            line_width=0.5,
        )
    )
    pill_text = "OER · CC BY 4.0 · DE" if de else "OER · CC BY 4.0 · EN"
    pill_text_w = _estimate_text_width(pill_text, 6.8, bold=True)
    cmds.append(
        _text_cmd(
            pill_x0 + max(4.0, ((pill_x1 - pill_x0) - pill_text_w) / 2.0),
            26.8,
            pill_text,
            font_key="F2",
            fontsize=6.8,
            color=(0.01, 0.41, 0.63),
        )
    )

    # Line 1: Course & Unit (sized cleanly left of pill_rect)
    max_course_w = pill_x0 - (margin_x + 16.0)
    course_fs = 7.0
    while course_fs > 5.4 and _estimate_text_width(course_label, course_fs, bold=True) > max_course_w:
        course_fs -= 0.2
    cmds.append(
        _text_cmd(
            margin_x + 10.0,
            26.8,
            course_label,
            font_key="F2",
            fontsize=course_fs,
            color=(0.01, 0.41, 0.63),
        )
    )

    # Line 2: Learning Goal Title
    goal_prefix = f"Lernziel U1-{order:02d}: " if de else f"Learning Goal U1-{order:02d}: "
    goal_line = f"{goal_prefix}{edition['goalTitle']}"
    goal_fs = 9.3
    max_header_inner_w = (A4_W - margin_x - 8.0) - (margin_x + 10.0)
    while goal_fs > 7.2 and _estimate_text_width(goal_line, goal_fs, bold=True) > max_header_inner_w:
        goal_fs -= 0.2
    cmds.append(
        _text_cmd(
            margin_x + 10.0,
            41.2,
            goal_line,
            font_key="F2",
            fontsize=goal_fs,
            color=(0.06, 0.09, 0.16),
        )
    )

    # Line 3: Learning-Path Sequence (Before -> Current -> Next)
    lp = edition["learningPath"]
    lp_prefix = "Lernpfad: " if de else "Learning path: "
    lp_line = f"{lp_prefix}{lp['before']}   ->   {lp['current']}   ->   {lp['next']}"
    lp_fs = 7.2
    while lp_fs > 5.8 and _estimate_text_width(lp_line, lp_fs) > max_header_inner_w:
        lp_fs -= 0.2
    cmds.append(
        _text_cmd(
            margin_x + 10.0,
            53.8,
            lp_line,
            font_key="F1",
            fontsize=lp_fs,
            color=(0.18, 0.23, 0.31),
        )
    )

    # Line 4..5: School & University Curriculum Anchoring (wrapped cleanly to <= 2 lines)
    anchor_prefix = "Lehrplan-Einordnung: " if de else "Curriculum fit: "
    anchor_text = f"{anchor_prefix}{edition['curriculumAnchor']}"
    anchor_fs = 6.5
    anchor_lines = _wrap_text(anchor_text, max_header_inner_w, anchor_fs)
    while anchor_fs > 5.4 and len(anchor_lines) > 2:
        anchor_fs -= 0.2
        anchor_lines = _wrap_text(anchor_text, max_header_inner_w, anchor_fs)
    for idx, aline in enumerate(anchor_lines[:2]):
        cmds.append(
            _text_cmd(
                margin_x + 10.0,
                66.2 + idx * 9.0,
                aline,
                font_key="F1",
                fontsize=anchor_fs,
                color=(0.30, 0.36, 0.45),
            )
        )

    # 2. Invisible Searchable Text Layer (`3 Tr`, placed inside comic region for Google Search / Ctrl+F)
    img_h = 680.0
    img_w = img_h * (img_w_px / float(img_h_px))
    img_x0 = (A4_W - img_w) / 2.0
    img_y_top0 = 89.0

    searchable_paragraphs = [
        edition["title"],
        edition["goalTitle"],
        edition["summary"],
        edition["openQuestion"],
        edition["curriculumAnchor"],
        ", ".join(edition.get("keywords", [])),
        *transcript_panels,
    ]
    search_y = img_y_top0 + 14.0
    for paragraph in searchable_paragraphs:
        for sline in _wrap_text(paragraph, img_w - 16.0, 7.0):
            if search_y > img_y_top0 + img_h - 8.0:
                break
            cmds.append(
                _text_cmd(
                    img_x0 + 8.0,
                    search_y,
                    sline,
                    font_key="F1",
                    fontsize=7.0,
                    invisible=True,
                )
            )
            search_y += 9.5

    # 3. Center Hero 2K Comic Image (y_top = 89 .. 769 -> height 680 pt, 9:16 width = 382.5 pt)
    img_pdf_y = A4_H - (img_y_top0 + img_h)
    cmds.append(f"q {img_w:.3f} 0 0 {img_h:.3f} {img_x0:.3f} {img_pdf_y:.3f} cm /Im1 Do Q")
    cmds.append(
        _rect_cmd(
            img_x0,
            img_y_top0,
            img_x0 + img_w,
            img_y_top0 + img_h,
            stroke=(0.78, 0.83, 0.88),
            line_width=0.6,
        )
    )

    # 4. Bottom OER Attribution, AI Transparency & QR Code Footer (y_top = 774 .. 828)
    cmds.append(
        _rect_cmd(
            margin_x,
            774.0,
            A4_W - margin_x,
            828.0,
            stroke=(0.79, 0.84, 0.90),
            fill=(0.97, 0.98, 0.99),
            line_width=0.6,
        )
    )

    qr_rect = (A4_W - margin_x - 51.0, 777.0, A4_W - margin_x - 3.0, 825.0)
    cmds.extend(_qr_vector_cmds(*qr_rect, web_url))

    short_url = web_url.removeprefix("https://")
    text_right = qr_rect[0] - 8.0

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
    while f1_fs > 5.4 and _estimate_text_width(f_line1, f1_fs, bold=True) > max_footer_w:
        f1_fs -= 0.2
    cmds.append(
        _text_cmd(
            margin_x + 8.0,
            787.0,
            f_line1,
            font_key="F2",
            fontsize=f1_fs,
            color=(0.01, 0.41, 0.63),
        )
    )

    f2_fs = 6.5
    while f2_fs > 5.2 and _estimate_text_width(f_line2, f2_fs) > max_footer_w:
        f2_fs -= 0.2
    cmds.append(
        _text_cmd(
            margin_x + 8.0,
            802.0,
            f_line2,
            font_key="F1",
            fontsize=f2_fs,
            color=(0.18, 0.23, 0.31),
        )
    )

    f3_fs = 6.2
    while f3_fs > 5.0 and _estimate_text_width(f_line3, f3_fs) > max_footer_w:
        f3_fs -= 0.2
    cmds.append(
        _text_cmd(
            margin_x + 8.0,
            816.5,
            f_line3,
            font_key="F1",
            fontsize=f3_fs,
            color=(0.38, 0.45, 0.54),
        )
    )

    link_rects = (
        pill_rect,
        (margin_x + 8.0, 777.0, text_right, 792.0),
        qr_rect,
    )
    metadata = {
        "title": f"{edition['title']} — SkillPilot OER ({lang.upper()}, CC BY 4.0)",
        "author": "SkillPilot (https://skillpilot.com) — CC BY 4.0",
        "subject": f"{course_label} | {edition['goalTitle']} | {edition['curriculumAnchor']}",
        "keywords": ", ".join(edition.get("keywords", [])),
        "creator": "SkillPilot OER Handout Generator (CC BY 4.0)",
        "producer": "SkillPilot Pure-Python PDF 1.4 Writer",
    }

    pdf_bytes = _assemble_pdf_document(
        content_stream="\n".join(cmds).encode("ascii"),
        img_w_px=img_w_px,
        img_h_px=img_h_px,
        img_flate=img_flate,
        img_predictor=img_predictor,
        link_rects_topdown=link_rects,
        web_url=web_url,
        metadata=metadata,
    )
    out_pdf.parent.mkdir(parents=True, exist_ok=True)
    out_pdf.write_bytes(pdf_bytes)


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
