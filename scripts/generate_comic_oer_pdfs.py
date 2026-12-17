#!/usr/bin/env python3
"""Generate the printable sheet (PDF) of every SkillPilot idea comic.

Python standard library only, so `npm run deploy:assets` and the deployment run the same on a bare
CI runner, a developer machine and the production server.

A sheet has two pages. Both keep their content inside the area that DIN A4 and US Letter share, so
the sheet prints unscaled in either format.

1. The comic, as large as the page allows, with the frame signature of its manifest, and below it
   the invitation that continues the comic's last panel: the QR code and the address of the comic's
   page, where the closing question is resolved and the next comic waits.
2. Notes for teachers: goal, idea, what students should know, a ten-minute routine, the closing
   question with its answer, where the comic fits and where it goes on.

The reviewed image is embedded without recompression. The file carries an XMP record (title,
language, licence, attribution, source) and the text of the comic as an invisible layer.
"""

from __future__ import annotations

import argparse
import struct
import zlib
from pathlib import Path
from typing import Sequence

from comic_sets import ComicSet, load_comic_sets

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
        "₊": "+",
        "₋": "-",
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
        "ℂ": "C",
        "ℤ": "Z",
        "∈": "in",
        "∉": "not in",
        "⊆": "<=",
        "⊂": "<",
        "✗": "X",
        "ⁿ": "^n",
        "ᵐ": "^m",
        "ₚ": "_p",
        "ₙ": "_n",
        "ₘ": "_m",
        "ᵣ": "_r",
        "ₖ": "_k",
        "ᵢ": "_i",
        "ⱼ": "_j",
        "∩": "cap",
        "∪": "cup",
        "⊥": "^perp",
        "‖": "||",
        "⇔": "<=>",
        "⊕": "+",
        "∑": "sum",
        "∏": "prod",
    }
)

def _normalize_winansi_text(text: str) -> str:
    text = (
        text.replace("⁻¹", "^-1")
        .replace("e⁰", "e^0")
        .replace("ᵃ", "^a")
        .replace("ᵇ", "^b")
        .replace("ᶜ", "^c")
        .replace("(λt)", "(lambda*t)")
        .replace("(Λt)", "(Lambda*t)")
        .replace("(λ₁t)", "(lambda_1*t)")
        .replace("(λ₂t)", "(lambda_2*t)")
        .replace("(λₙt)", "(lambda_n*t)")
        .replace("(λᵢt)", "(lambda_i*t)")
        .replace("⁻²", "^-2")
        .replace("⁻³", "^-3")
        .replace("⁻⁴", "^-4")
        .replace("⁻⁵", "^-5")
        .replace("⁻⁶", "^-6")
        .replace("⁻ᴬᵗ", "^(-At)")
        .replace("ᴬᵗ", "^(At)")
        .replace("⁻²ᵗ", "^(-2t)")
        .replace("⁻³ᵗ", "^(-3t)")
        .replace("⁻⁴ᵗ", "^(-4t)")
        .replace("⁻ᵗ", "^(-t)")
        .replace("²ᵗ", "^(2t)")
        .replace("³ᵗ", "^(3t)")
        .replace("⁴ᵗ", "^(4t)")
        .replace("⁵ᵗ", "^(5t)")
        .replace("ᵗ", "^t")
        .replace("′", "'")
        .replace("″", "''")
        .replace("↦", "|->")
        .replace("ⁿ⁻¹", "^(n-1)")
        .replace("ⁿ⁻²", "^(n-2)")
        .replace("ⁱ⁺ʲ", "^(i+j)")
        .replace("²⁺³", "^(2+3)")
        .replace("²⁺²", "^(2+2)")
        .replace("³⁺¹", "^(3+1)")
        .replace("ₙ₋₁", "_(n-1)")
        .replace("ₙ₋₂", "_(n-2)")
        .replace("ₖ₊₁", "_(k+1)")
        .replace("ₖ₊₂", "_(k+2)")
        .replace("⁻", "^-")
        .replace("⁺", "+")
        .replace("ⁱ", "^i")
        .replace("ʲ", "^j")
        .replace("ᵏ", "^k")
        .replace("ᵀ", "^T")
        .replace("ᵢⱼ", "_ij")
        .replace("ⱼᵢ", "_ji")
        .replace("\u0108", "C_hat")
        .replace("C\u0302", "C_hat")
        .replace("D\u0302", "D_hat")
        .replace("x\u0302", "x_hat")
        .replace("\u0302", "_hat")
        .replace("t\u0304", "t_bar")
        .replace("b\u0304", "b_bar")
        .replace("\u0304", "_bar")
        .replace("θ", "theta")
        .replace("α", "alpha")
        .replace("β", "beta")
        .replace("γ", "gamma")
        .replace("ω", "omega")
        .replace("λ", "lambda")
        .replace("Λ", "Lambda")
        .replace("π", "pi")
        .replace("σ", "sigma")
        .replace("Σ", "Sigma")
        .replace("⋯", "...")
        .replace("√", "sqrt")
        .replace("ℓ", "l")
        .replace("≈", "~")
        .replace("✓", "OK")
    )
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


def _widths(ascii_widths: str, extra: dict[str, int]) -> dict[str, int]:
    table = {chr(32 + index): int(width) for index, width in enumerate(ascii_widths.split())}
    table.update(extra)
    return table


# Advance widths of the two standard fonts (Adobe font metrics, per 1000 units of the font size),
# for the characters from space to tilde and the further ones the sheets use.
_HELVETICA = _widths(
    "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 "
    "556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 "
    "1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 "
    "667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 "
    "333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 "
    "556 556 333 500 278 556 500 722 500 500 500 334 260 334 584",
    {"ä": 556, "ö": 556, "ü": 556, "Ä": 667, "Ö": 778, "Ü": 722, "ß": 611, "é": 556, "·": 278, "–": 556,
     "—": 1000, "„": 333, "“": 333, "”": 333, "‘": 222, "’": 222, "‚": 222, "×": 584, "…": 1000,
     "²": 333, "³": 333},
)
_HELVETICA_BOLD = _widths(
    "278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 "
    "556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 "
    "975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 "
    "667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 "
    "333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 "
    "611 611 389 556 333 611 556 778 556 556 500 389 280 389 584",
    {"ä": 556, "ö": 611, "ü": 611, "Ä": 722, "Ö": 778, "Ü": 722, "ß": 611, "é": 556, "·": 278, "–": 556,
     "—": 1000, "„": 500, "“": 500, "”": 500, "‘": 278, "’": 278, "‚": 278, "×": 584, "…": 1000,
     "²": 333, "³": 333},
)


def _estimate_text_width(text: str, fontsize: float, *, bold: bool = False) -> float:
    table = _HELVETICA_BOLD if bold else _HELVETICA
    return sum(table.get(ch, 600) for ch in _normalize_winansi_text(text)) * fontsize / 1000.0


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



# ---------------------------------------------------------------------------
# Page layout. Everything sits inside the area that DIN A4 and US Letter share,
# so the sheet prints unscaled on both: A4 page, content within 43 pt of the top
# and bottom edge and 36 pt of the sides.
# ---------------------------------------------------------------------------

SAFE_X0 = 36.0
SAFE_X1 = A4_W - 36.0
SAFE_TOP = 43.0
SAFE_BOTTOM = A4_H - 43.0

COMIC_H = 640.0
CARD_TOP = SAFE_TOP + COMIC_H + 12.0

INK = (0.06, 0.09, 0.16)
MUTED = (0.30, 0.36, 0.45)
FAINT = (0.42, 0.48, 0.56)
ACCENT = (0.01, 0.41, 0.63)
CARD_FILL = (0.96, 0.98, 1.0)
CARD_STROKE = (0.79, 0.84, 0.90)

TEXTS = {
    "de": {
        "ctaHead": "Deine Antwort auf Pilots Frage?",
        "ctaNext": "Hier prüfen – und sehen, was {next_learner} als Nächstes fragt.",
        "ctaLast": "Hier prüfen – und mit Pilot weiterlernen.",
        "ctaPilot": "Pilot erklärt es {learner}. Auf SkillPilot erklärt er es dir.",
        "series": "Comic {index} von {total}",
        "page2Hint": "Seite 2: Hinweise für Lehrkräfte",
        "sheetLicense": "Dieses Blatt: CC BY 4.0 SkillPilot (skillpilot.com)",
        "teacherKicker": "Für Lehrkräfte",
        "goal": "Lernziel",
        "idea": "Die Idee in einem Satz",
        "prerequisites": "Vorwissen",
        "use": "Einsatz in zehn Minuten",
        "use1": "1. Panel 1 und 2 zeigen und bei {learner_possessive} Frage anhalten: {question} Zwei Minuten zu zweit überlegen lassen.",
        "use2": "2. Panel 3 zeigen und die Rechnung gemeinsam prüfen.",
        "use3": "3. Pilots Schlussfrage als Arbeitsauftrag stellen. Die Lösung steht unten.",
        "closing": "Pilots Schlussfrage",
        "answer": "Lösung",
        "fit": "Einordnung",
        "more": "Weiter",
        "nextComic": "Nächster Comic: {title}",
        "allComics": "Alle Comics dieser Einheit:",
        "course": "Der ganze Kurs mit KI-Coach:",
        "reuse": "Dieses Blatt ist frei nutzbar (CC BY 4.0). Namensnennung: „{title}“ von SkillPilot, {url}, CC BY 4.0.",
        "notesDisclosure": "Die Hinweise auf dieser Seite sind mit KI-Unterstützung entstanden.",
    },
    "en": {
        "ctaHead": "Your answer to Pilot's question?",
        "ctaNext": "Check it here – and see what {next_learner} asks next.",
        "ctaLast": "Check it here – and keep learning with Pilot.",
        "ctaPilot": "Pilot explains it to {learner}. On SkillPilot he explains it to you.",
        "series": "Comic {index} of {total}",
        "page2Hint": "Page 2: notes for teachers",
        "sheetLicense": "This sheet: CC BY 4.0 SkillPilot (skillpilot.com)",
        "teacherKicker": "For teachers",
        "goal": "Learning goal",
        "idea": "The idea in one sentence",
        "prerequisites": "What students should know",
        "use": "Use it in ten minutes",
        "use1": "1. Show panels 1 and 2 and stop at {learner_possessive} question: {question} Give pairs two minutes to think.",
        "use2": "2. Show panel 3 and check the calculation together.",
        "use3": "3. Set Pilot's closing question as the task. The answer is below.",
        "closing": "Pilot's closing question",
        "answer": "Answer",
        "fit": "Where it fits",
        "more": "Next",
        "nextComic": "Next comic: {title}",
        "allComics": "All comics of this unit:",
        "course": "The whole course with an AI coach:",
        "reuse": "This sheet is free to use (CC BY 4.0). Attribution: “{title}” by SkillPilot, {url}, CC BY 4.0.",
        "notesDisclosure": "The notes on this page were written with AI assistance.",
    },
}

DIGITAL_SOURCE_TYPE = "http://cv.iptc.org/newscodes/digitalsourcetype/compositeWithTrainedAlgorithmicMedia"


class _Page:
    def __init__(self) -> None:
        self.cmds: list[str] = []
        self.links: list[tuple[tuple[float, float, float, float], str]] = []

    def rect(self, x0: float, y0: float, x1: float, y1: float, **kwargs) -> None:
        self.cmds.append(_rect_cmd(x0, y0, x1, y1, **kwargs))

    def text(self, x: float, y: float, text: str, *, size: float, bold: bool = False,
             color: tuple[float, float, float] = INK, invisible: bool = False) -> None:
        self.cmds.append(
            _text_cmd(x, y, text, font_key="F2" if bold else "F1", fontsize=size, color=color, invisible=invisible)
        )

    def fit(self, x: float, y: float, text: str, *, size: float, min_size: float, max_width: float,
            bold: bool = False, color: tuple[float, float, float] = INK) -> float:
        """Draw one line, reduced in size until it fits. Returns the width it takes."""
        while size > min_size and _estimate_text_width(text, size, bold=bold) > max_width:
            size -= 0.2
        self.text(x, y, text, size=size, bold=bold, color=color)
        return _estimate_text_width(text, size, bold=bold)

    def paragraph(self, x: float, y: float, text: str, *, size: float, leading: float, max_width: float,
                  bold: bool = False, color: tuple[float, float, float] = INK) -> float:
        """Draw wrapped text from baseline y on. Returns the baseline after the last line."""
        for line in _wrap_text(text, max_width, size, bold=bold):
            self.text(x, y, line, size=size, bold=bold, color=color)
            y += leading
        return y

    def link(self, rect: tuple[float, float, float, float], url: str) -> None:
        self.links.append((rect, url))

    def image(self, x0: float, y_top: float, width: float, height: float) -> None:
        self.cmds.append(f"q {width:.3f} 0 0 {height:.3f} {x0:.3f} {A4_H - (y_top + height):.3f} cm /Im1 Do Q")

    def stream(self) -> bytes:
        return "\n".join(self.cmds).encode("ascii")


def _xml(text: str) -> str:
    return (
        text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
    )


def build_xmp_packet(*, title: str, description: str, keywords: Sequence[str], lang: str,
                     page_url: str, license_url: str, rights: str, producer: str) -> bytes:
    """The machine-readable record of the sheet: what it is, whose it is and how it may be used."""
    subjects = "".join(f"<rdf:li>{_xml(word)}</rdf:li>" for word in keywords)
    packet = (
        '<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>\n'
        '<x:xmpmeta xmlns:x="adobe:ns:meta/">\n'
        ' <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">\n'
        '  <rdf:Description rdf:about=""\n'
        '    xmlns:dc="http://purl.org/dc/elements/1.1/"\n'
        '    xmlns:xmp="http://ns.adobe.com/xap/1.0/"\n'
        '    xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"\n'
        '    xmlns:cc="http://creativecommons.org/ns#"\n'
        '    xmlns:pdf="http://ns.adobe.com/pdf/1.3/"\n'
        '    xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/">\n'
        "   <dc:format>application/pdf</dc:format>\n"
        f'   <dc:title><rdf:Alt><rdf:li xml:lang="x-default">{_xml(title)}</rdf:li></rdf:Alt></dc:title>\n'
        "   <dc:creator><rdf:Seq><rdf:li>SkillPilot</rdf:li></rdf:Seq></dc:creator>\n"
        f'   <dc:description><rdf:Alt><rdf:li xml:lang="x-default">{_xml(description)}</rdf:li></rdf:Alt></dc:description>\n'
        f"   <dc:subject><rdf:Bag>{subjects}</rdf:Bag></dc:subject>\n"
        f"   <dc:language><rdf:Bag><rdf:li>{_xml(lang)}</rdf:li></rdf:Bag></dc:language>\n"
        f'   <dc:rights><rdf:Alt><rdf:li xml:lang="x-default">{_xml(rights)}</rdf:li></rdf:Alt></dc:rights>\n'
        f"   <dc:identifier>{_xml(page_url)}</dc:identifier>\n"
        "   <xmpRights:Marked>True</xmpRights:Marked>\n"
        f"   <xmpRights:WebStatement>{_xml(license_url)}</xmpRights:WebStatement>\n"
        f'   <cc:license rdf:resource="{_xml(license_url)}"/>\n'
        "   <cc:attributionName>SkillPilot</cc:attributionName>\n"
        f'   <cc:attributionURL rdf:resource="{_xml(page_url)}"/>\n'
        f"   <Iptc4xmpExt:DigitalSourceType>{DIGITAL_SOURCE_TYPE}</Iptc4xmpExt:DigitalSourceType>\n"
        f"   <pdf:Keywords>{_xml(', '.join(keywords))}</pdf:Keywords>\n"
        f"   <pdf:Producer>{_xml(producer)}</pdf:Producer>\n"
        f"   <xmp:CreatorTool>{_xml(producer)}</xmp:CreatorTool>\n"
        "  </rdf:Description>\n"
        " </rdf:RDF>\n"
        "</x:xmpmeta>\n"
        '<?xpacket end="w"?>'
    )
    return packet.encode("utf-8")


def _assemble_pdf_document(*, pages: Sequence[_Page], img_w_px: int, img_h_px: int, img_flate: bytes,
                           img_predictor: bool, info: dict[str, str], xmp: bytes, lang: str) -> bytes:
    objects: dict[int, bytes] = {}
    next_id = [1]

    def allocate() -> int:
        next_id[0] += 1
        return next_id[0] - 1

    catalog_id, pages_id, font_regular_id, font_bold_id, image_id = (allocate() for _ in range(5))
    metadata_id, info_id = allocate(), allocate()

    objects[font_regular_id] = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"
    objects[font_bold_id] = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"
    decode_parms = (
        f" /DecodeParms << /Predictor 15 /Colors 3 /BitsPerComponent 8 /Columns {img_w_px} >>" if img_predictor else ""
    )
    image_header = (
        f"<< /Type /XObject /Subtype /Image /Width {img_w_px} /Height {img_h_px} "
        f"/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode{decode_parms} "
        f"/Length {len(img_flate)} >>\nstream\n"
    ).encode("ascii")
    objects[image_id] = image_header + img_flate + b"\nendstream"

    page_ids: list[int] = []
    for page in pages:
        page_id, content_id = allocate(), allocate()
        annot_ids: list[int] = []
        for (x0, y0, x1, y1), url in page.links:
            annot_id = allocate()
            annot_ids.append(annot_id)
            objects[annot_id] = (
                f"<< /Type /Annot /Subtype /Link /Rect [{x0:.2f} {A4_H - y1:.2f} {x1:.2f} {A4_H - y0:.2f}] "
                f"/Border [0 0 0] /A << /Type /Action /S /URI /URI ({_pdf_escape_winansi(url)}) >> >>"
            ).encode("ascii")
        compressed = zlib.compress(page.stream(), level=9)
        objects[content_id] = (
            f"<< /Filter /FlateDecode /Length {len(compressed)} >>\nstream\n".encode("ascii")
            + compressed
            + b"\nendstream"
        )
        annots = " ".join(f"{annot_id} 0 R" for annot_id in annot_ids)
        objects[page_id] = (
            f"<< /Type /Page /Parent {pages_id} 0 R /MediaBox [0 0 {A4_W:.2f} {A4_H:.2f}] "
            f"/Resources << /Font << /F1 {font_regular_id} 0 R /F2 {font_bold_id} 0 R >> "
            f"/XObject << /Im1 {image_id} 0 R >> >> /Contents {content_id} 0 R /Annots [{annots}] >>"
        ).encode("ascii")
        page_ids.append(page_id)

    kids = " ".join(f"{page_id} 0 R" for page_id in page_ids)
    objects[pages_id] = f"<< /Type /Pages /Kids [{kids}] /Count {len(page_ids)} >>".encode("ascii")
    objects[catalog_id] = (
        f"<< /Type /Catalog /Pages {pages_id} 0 R /Metadata {metadata_id} 0 R /Lang ({lang}) "
        f"/ViewerPreferences << /DisplayDocTitle true >> >>"
    ).encode("ascii")
    objects[metadata_id] = (
        f"<< /Type /Metadata /Subtype /XML /Length {len(xmp)} >>\nstream\n".encode("ascii") + xmp + b"\nendstream"
    )
    info_entries = " ".join(
        f"/{key} {_pdf_utf16be_hex(info[key.lower()])}"
        for key in ("Title", "Author", "Subject", "Keywords", "Creator", "Producer")
    )
    objects[info_id] = f"<< {info_entries} >>".encode("ascii")

    buf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    total = next_id[0]
    offsets = [0] * total
    for obj_id in range(1, total):
        offsets[obj_id] = len(buf)
        buf.extend(f"{obj_id} 0 obj\n".encode("ascii"))
        buf.extend(objects[obj_id])
        buf.extend(b"\nendobj\n")
    xref_offset = len(buf)
    buf.extend(f"xref\n0 {total}\n".encode("ascii"))
    buf.extend(b"0000000000 65535 f \n")
    for obj_id in range(1, total):
        buf.extend(f"{offsets[obj_id]:010d} 00000 n \n".encode("ascii"))
    buf.extend(
        f"trailer\n<< /Size {total} /Root {catalog_id} 0 R /Info {info_id} 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n".encode(
            "ascii"
        )
    )
    return bytes(buf)


def _plain(text: str) -> str:
    """Teaching texts are written in Markdown; the sheet shows them as plain text."""
    return text.replace("**", "").replace("`", "")


def _possessive(name: str, lang: str) -> str:
    if lang == "de":
        return f"{name}'" if name.endswith(("s", "ß", "x", "z")) else f"{name}s"
    return f"{name}'" if name.endswith("s") else f"{name}'s"


def _comic_page(*, page: _Page, lang: str, texts: dict[str, str], edition: dict, transcript: Sequence[str],
                signature: str | None, signature_box: tuple[int, int, int, int] | None, img_w_px: int, img_h_px: int,
                short_url: str, qr_url: str, link_url: str, series_line: str, has_next: bool,
                image_disclosure: str, learner: str = "Mia", next_learner: str = "Mia") -> None:
    comic_w = COMIC_H * img_w_px / float(img_h_px)
    comic_x0 = (A4_W - comic_w) / 2.0
    scale = COMIC_H / float(img_h_px)

    # The text of the comic as an invisible layer under the image, for search and for copying.
    text_y = SAFE_TOP + 14.0
    for paragraph in transcript:
        for line in _wrap_text(_plain(paragraph), comic_w - 16.0, 7.0):
            if text_y > SAFE_TOP + COMIC_H - 8.0:
                break
            page.text(comic_x0 + 8.0, text_y, line, size=7.0, invisible=True)
            text_y += 9.5

    page.image(comic_x0, SAFE_TOP, comic_w, COMIC_H)

    # Frame signature in the white strip under the last panel, where the original carries the
    # mark of the image service. The reviewed image itself is embedded unchanged.
    if signature and signature_box:
        box_x0, box_y0, box_x1, box_y1 = signature_box
        strip = (
            comic_x0 + box_x0 * scale,
            SAFE_TOP + box_y0 * scale,
            comic_x0 + box_x1 * scale,
            SAFE_TOP + box_y1 * scale,
        )
        page.rect(*strip, fill=(1.0, 1.0, 1.0))
        signature_size = 6.4
        signature_w = _estimate_text_width(signature, signature_size, bold=True)
        page.text(strip[2] - 4.0 - signature_w, strip[3] - 3.0, signature, size=signature_size, bold=True, color=INK)
        page.link(strip, link_url)
    page.rect(comic_x0, SAFE_TOP, comic_x0 + comic_w, SAFE_TOP + COMIC_H, stroke=CARD_STROKE, line_width=0.6)

    # The invitation, as the continuation of the comic's last panel.
    page.rect(SAFE_X0, CARD_TOP, SAFE_X1, SAFE_BOTTOM, stroke=CARD_STROKE, fill=CARD_FILL, line_width=0.7)
    qr_size = SAFE_BOTTOM - CARD_TOP - 16.0
    qr_rect = (SAFE_X0 + 10.0, CARD_TOP + 8.0, SAFE_X0 + 10.0 + qr_size, CARD_TOP + 8.0 + qr_size)
    page.cmds.extend(_qr_vector_cmds(*qr_rect, qr_url))
    page.link(qr_rect, qr_url)

    text_x = qr_rect[2] + 16.0
    text_w = SAFE_X1 - 12.0 - text_x
    page.fit(text_x, CARD_TOP + 24.0, texts["ctaHead"], size=15.0, min_size=11.0, max_width=text_w, bold=True)
    next_line = texts["ctaNext"].format(next_learner=next_learner) if has_next else texts["ctaLast"]
    page.fit(text_x, CARD_TOP + 40.0, next_line,
             size=10.6, min_size=8.0, max_width=text_w)
    page.fit(text_x, CARD_TOP + 55.0, texts["ctaPilot"].format(learner=learner),
             size=9.4, min_size=7.6, max_width=text_w, color=MUTED)
    page.fit(text_x, CARD_TOP + 70.0, short_url, size=9.6, min_size=7.0, max_width=text_w, bold=True, color=ACCENT)
    page.fit(text_x, CARD_TOP + 83.0, f"{series_line} · {texts['page2Hint']}",
             size=6.4, min_size=5.4, max_width=text_w, color=FAINT)
    page.fit(text_x, CARD_TOP + 91.5, f"{texts['sheetLicense']} · {image_disclosure}",
             size=6.4, min_size=4.8, max_width=text_w, color=FAINT)
    page.link((text_x - 4.0, CARD_TOP + 8.0, SAFE_X1 - 6.0, CARD_TOP + 76.0), link_url)


def _teacher_page(*, page: _Page, lang: str, texts: dict[str, str], edition: dict, kicker: str, course_note: str,
                  signature_box: tuple[int, int, int, int] | None, img_w_px: int, img_h_px: int, short_url: str,
                  link_url: str, next_comic: tuple[str, str, str] | None, unit_link: tuple[str, str],
                  course_link: tuple[str, str], image_disclosure: str, learner: str = "Mia") -> None:
    # A small copy of the comic says which sheet these notes belong to.
    thumb_h = 150.0
    thumb_w = thumb_h * img_w_px / float(img_h_px)
    thumb_x0 = SAFE_X1 - thumb_w
    thumb_scale = thumb_h / float(img_h_px)
    page.image(thumb_x0, SAFE_TOP, thumb_w, thumb_h)
    if signature_box:
        box_x0, box_y0, box_x1, box_y1 = signature_box
        page.rect(thumb_x0 + box_x0 * thumb_scale, SAFE_TOP + box_y0 * thumb_scale,
                  thumb_x0 + box_x1 * thumb_scale, SAFE_TOP + box_y1 * thumb_scale, fill=(1.0, 1.0, 1.0))
    page.rect(thumb_x0, SAFE_TOP, thumb_x0 + thumb_w, SAFE_TOP + thumb_h, stroke=CARD_STROKE, line_width=0.5)
    page.link((thumb_x0, SAFE_TOP, thumb_x0 + thumb_w, SAFE_TOP + thumb_h), link_url)

    head_w = thumb_x0 - 16.0 - SAFE_X0
    page.fit(SAFE_X0, SAFE_TOP + 9.0, kicker, size=8.4, min_size=6.4, max_width=head_w, bold=True, color=ACCENT)
    y = SAFE_TOP + 31.0
    for line in _wrap_text(edition["title"], head_w, 17.0, bold=True):
        page.text(SAFE_X0, y, line, size=17.0, bold=True)
        y += 20.0
    y = page.paragraph(SAFE_X0, y - 4.0, course_note, size=8.2, leading=10.5, max_width=head_w, color=MUTED)

    def section(label: str, paragraphs: Sequence[str], top: float, width: float) -> float:
        page.text(SAFE_X0, top, label, size=9.2, bold=True, color=ACCENT)
        cursor = top + 13.5
        for paragraph in paragraphs:
            cursor = page.paragraph(SAFE_X0, cursor, paragraph, size=10.0, leading=13.2, max_width=width)
            cursor += 1.5
        return cursor + 9.0

    full_w = SAFE_X1 - SAFE_X0
    y = max(y + 12.0, SAFE_TOP + 78.0)
    y = section(texts["goal"], [edition["goalTitle"]], y, head_w)
    y = section(texts["idea"], [edition["summary"]], y, head_w)
    y = max(y, SAFE_TOP + thumb_h + 20.0)
    y = section(texts["prerequisites"], [edition["prerequisites"]], y, full_w)
    y = section(
        texts["use"],
        [
            texts["use1"].format(
                learner_possessive=_possessive(learner, lang),
                question=edition["stumblingBlock"],
            ),
            texts["use2"],
            texts["use3"],
        ],
        y,
        full_w,
    )
    y = section(texts["closing"], [edition["openQuestion"]], y, full_w)
    y = section(texts["answer"], [edition["openQuestionAnswer"]], y, full_w)
    y = section(texts["fit"], [edition["curriculumAnchor"]], y, full_w)

    page.text(SAFE_X0, y, texts["more"], size=9.2, bold=True, color=ACCENT)
    y += 13.5
    rows: list[tuple[str, str, str]] = []
    if next_comic is not None:
        rows.append((texts["nextComic"].format(title=next_comic[0]), next_comic[1], next_comic[2]))
    rows.append((texts["allComics"], unit_link[0], unit_link[1]))
    rows.append((texts["course"], course_link[0], course_link[1]))
    for label, shown, url in rows:
        label_w = page.fit(SAFE_X0, y, label, size=10.0, min_size=8.0, max_width=full_w)
        shown_x = SAFE_X0 + label_w + 6.0
        if shown_x + _estimate_text_width(shown, 10.0, bold=True) > SAFE_X1:
            # A long address gets its own line instead of small print.
            shown_x = SAFE_X0
            y += 13.0
        shown_w = page.fit(shown_x, y, shown, size=10.0, min_size=7.0, max_width=SAFE_X1 - shown_x,
                           bold=True, color=ACCENT)
        page.link((shown_x - 2.0, y - 9.5, shown_x + shown_w + 2.0, y + 3.0), url)
        y += 15.0

    footer = [
        texts["reuse"].format(title=edition["title"], url=short_url),
        f"{image_disclosure} {texts['notesDisclosure']}",
    ]
    footer_lines = [line for text in footer for line in _wrap_text(text, full_w, 6.8)]
    footer_y = SAFE_BOTTOM - 8.5 * (len(footer_lines) - 1)
    page.rect(SAFE_X0, footer_y - 14.0, SAFE_X1, footer_y - 13.4, fill=CARD_STROKE)
    for line in footer_lines:
        page.text(SAFE_X0, footer_y, line, size=6.8, color=FAINT)
        footer_y += 8.5
    if y > SAFE_BOTTOM - 8.5 * len(footer_lines) - 18.0:
        raise ValueError(f"teacher notes of '{edition['title']}' do not fit on one page")


def render_oer_handout_pdf(*, comic_set: ComicSet, comic: dict, lang: str, out_pdf: Path,
                           transcript: Sequence[str]) -> None:
    edition = comic[lang]
    texts = TEXTS[lang]
    manifest = comic_set.manifest
    png_path = comic_set.source_dir / f"{comic['assetSlug']}.{lang}.png"
    img_w_px, img_h_px, img_flate, img_predictor = _extract_png_rgb_flate(png_path)

    editions = [item for item in comic_set.comics if comic_set.has_edition(item, lang)]
    position = editions.index(comic)
    following = editions[position + 1] if position + 1 < len(editions) else None
    page_url = comic_set.origin + comic_set.comic_page_path(comic, lang)
    short_url = page_url.removeprefix("https://")
    # A scan of the printed code and a click in the file are told apart from a visit in the web.
    qr_url = f"{page_url}?via=qr"
    link_url = f"{page_url}?via=pdf"
    series_line = (
        f"{texts['series'].format(index=position + 1, total=len(editions))} · "
        f"{manifest['courseTitle'][lang]} · {manifest['unitTitle'][lang]}"
    )
    image_disclosure = manifest["imageDisclosure"][lang]

    learner = comic.get("learner", "Mia")
    next_learner = following.get("learner", "Mia") if following is not None else learner
    first = _Page()
    _comic_page(
        page=first, lang=lang, texts=texts, edition=edition, transcript=transcript,
        signature=comic_set.signature, signature_box=comic_set.signature_box,
        img_w_px=img_w_px, img_h_px=img_h_px, short_url=short_url, qr_url=qr_url, link_url=link_url,
        series_line=series_line, has_next=following is not None, image_disclosure=image_disclosure,
        learner=learner, next_learner=next_learner,
    )

    second = _Page()
    next_comic = None
    if following is not None:
        next_url = comic_set.origin + comic_set.comic_page_path(following, lang)
        next_comic = (following[lang]["title"], next_url.removeprefix("https://"), f"{next_url}?via=pdf")
    unit_url = comic_set.origin + comic_set.unit_page_path(lang)
    _teacher_page(
        page=second, lang=lang, texts=texts, edition=edition,
        kicker=f"{texts['teacherKicker']} · {series_line}",
        course_note=f"{manifest['courseTitle'][lang]} · {manifest['courseNote'][lang]}",
        signature_box=comic_set.signature_box, img_w_px=img_w_px, img_h_px=img_h_px,
        short_url=short_url, link_url=link_url, next_comic=next_comic,
        unit_link=(unit_url.removeprefix("https://"), f"{unit_url}?via=pdf"),
        course_link=(comic_set.origin.removeprefix("https://"), f"{comic_set.origin}/?via=pdf"),
        image_disclosure=image_disclosure, learner=learner,
    )

    title = f"{edition['title']} – SkillPilot"
    producer = "SkillPilot comic sheet generator"
    info = {
        "title": title,
        "author": "SkillPilot (https://skillpilot.com)",
        "subject": f"{edition['goalTitle']} | {manifest['courseTitle'][lang]} · {manifest['unitTitle'][lang]}",
        "keywords": ", ".join(edition.get("keywords", [])),
        "creator": producer,
        "producer": producer,
    }
    xmp = build_xmp_packet(
        title=title, description=edition["summary"], keywords=edition.get("keywords", []), lang=lang,
        page_url=page_url, license_url=manifest["licenseUrl"],
        rights="CC BY 4.0 SkillPilot (https://skillpilot.com)", producer=producer,
    )
    pdf_bytes = _assemble_pdf_document(
        pages=(first, second), img_w_px=img_w_px, img_h_px=img_h_px, img_flate=img_flate,
        img_predictor=img_predictor, info=info, xmp=xmp, lang=lang,
    )
    out_pdf.parent.mkdir(parents=True, exist_ok=True)
    out_pdf.write_bytes(pdf_bytes)


def _transcript(comic_set: ComicSet, comic: dict, lang: str) -> list[str]:
    return [str(panel) for panel in comic[lang].get("panels", [])]


def generate_all_oer_pdfs(out_root: Path | None = None) -> int:
    """Write the printable sheet of every comic edition. `out_root` replaces `app/public/comics`."""
    count = 0
    for comic_set in load_comic_sets():
        out_dir = (
            comic_set.public_dir if out_root is None else out_root / comic_set.course_slug / comic_set.unit_slug
        )
        out_dir.mkdir(parents=True, exist_ok=True)
        generated: set[str] = set()
        for comic in comic_set.comics:
            for lang in comic_set.languages:
                if not comic_set.has_edition(comic, lang):
                    continue
                name = f"{comic['assetSlug']}.{lang}.oer.pdf"
                render_oer_handout_pdf(
                    comic_set=comic_set, comic=comic, lang=lang, out_pdf=out_dir / name,
                    transcript=_transcript(comic_set, comic, lang),
                )
                generated.add(name)
                count += 1
        for existing in out_dir.glob("*.oer.pdf"):
            if existing.name not in generated:
                existing.unlink()
    print(f"Generated {count} printable comic sheet(s).")
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate the printable sheets (PDF) of the idea comics.")
    parser.add_argument("--out-root", type=Path, default=None, help="Write below this folder instead of app/public/comics")
    args = parser.parse_args()
    generate_all_oer_pdfs(args.out_root)


if __name__ == "__main__":
    main()
