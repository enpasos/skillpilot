#!/usr/bin/env python3
"""Generate the printable sheet (PDF) of every SkillPilot idea comic.

The sheet is written as HTML, its formulas set by KaTeX (`comic_tex.py`), and printed with the
Chromium of the goal-book build (`print_comic_sheets.mjs`, one browser for all sheets). Python
standard library, node and the application's `node_modules`, so `npm run deploy:assets` and the
deployment run the same on a CI runner, a developer machine and the production server.

A sheet has two pages. Both keep their content inside the area that DIN A4 and US Letter share, so
the sheet prints unscaled in either format.

1. The comic, as large as the page allows, with the frame signature of its manifest, and below it
   the invitation that continues the comic's last panel: the QR code and the address of the comic's
   page, where the closing question is resolved and the next comic waits.
2. Notes for teachers: goal, idea, what students should know, a ten-minute routine, the closing
   question with its answer, where the comic fits and where it goes on.

The reviewed image is embedded at its full size, losslessly. The file carries an XMP record
(title, language, licence, attribution, source), added by an incremental update after printing,
and the text of the comic as a layer under the image.
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import shutil
import struct
import subprocess
from pathlib import Path
from typing import Sequence
from urllib.parse import quote

import comic_tex
from comic_sets import PROJECT_ROOT, ComicSet, load_comic_sets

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
# Page layout, in points. Everything sits inside the area that DIN A4 and US Letter
# share, so the sheet prints unscaled on both: A4 page, content within 43 pt of the
# top and bottom edge and 36 pt of the sides.
# ---------------------------------------------------------------------------

A4_W = 595.28
A4_H = 841.89
SAFE_X0 = 36.0
SAFE_X1 = A4_W - 36.0
SAFE_TOP = 43.0
SAFE_BOTTOM = A4_H - 43.0

COMIC_H = 640.0
CARD_TOP = SAFE_TOP + COMIC_H + 12.0
THUMB_H = 150.0

INK = "#0f1729"
MUTED = "#4d5c73"
FAINT = "#6b7a8f"
ACCENT = "#0369a1"
CARD_FILL = "#f5faff"
CARD_STROKE = "#c9d6e6"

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
PRODUCER = "SkillPilot comic sheet generator"
PRINTER = Path(__file__).resolve().parent / "print_comic_sheets.mjs"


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


def _possessive(name: str, lang: str) -> str:
    if lang == "de":
        return f"{name}'" if name.endswith(("s", "ß", "x", "z")) else f"{name}s"
    return f"{name}'" if name.endswith("s") else f"{name}'s"


def _plain(text: str) -> str:
    """Teaching texts are written in Markdown; the sheet shows them without its marks."""
    return text.replace("**", "").replace("`", "")


def _tex(text: str) -> str:
    """A text the sheet shows: escaped prose with every formula set by KaTeX."""
    return comic_tex.html(_plain(text))


def _esc(text: object) -> str:
    return html.escape(str(text), quote=True)


def _pt(value: float) -> str:
    return f"{value:.2f}pt"


def _box(x0: float, y0: float, x1: float, y1: float) -> str:
    return f"left:{_pt(x0)};top:{_pt(y0)};width:{_pt(x1 - x0)};height:{_pt(y1 - y0)}"


def _line(content: str, *, baseline: float, size: float, min_size: float, bold: bool = False,
          color: str = INK) -> str:
    """One line from its baseline on, shrunk by the printer until it fits (as far as `min_size`)."""
    weight = "font-weight:bold;" if bold else ""
    return (f'<div class="line" data-fit-min="{min_size}" style="top:{_pt(baseline - 0.92 * size)};'
            f'font-size:{_pt(size)};{weight}color:{color}">{content}</div>')


def qr_svg(url: str) -> str:
    """The QR code of `url` as an SVG drawing with its quiet zone, dark runs slightly overlapping."""
    matrix = encode_qr_matrix(url)
    quiet = 2
    total = len(matrix) + 2 * quiet
    runs: list[str] = []
    for row, cells in enumerate(matrix):
        column = 0
        while column < len(cells):
            if not cells[column]:
                column += 1
                continue
            start = column
            while column < len(cells) and cells[column]:
                column += 1
            runs.append(f"M{start + quiet} {row + quiet}h{column - start + 0.04:g}v1.04h-{column - start + 0.04:g}z")
    return (f'<svg viewBox="0 0 {total} {total}" preserveAspectRatio="xMidYMid meet" role="img" '
            f'aria-label="QR code: {_esc(url)}"><rect width="{total}" height="{total}" fill="#fff"/>'
            f'<path fill="{INK}" d="{"".join(runs)}"/></svg>')


SHEET_CSS = f"""
@page{{size:A4;margin:0}}
*{{box-sizing:border-box}}
html,body{{margin:0;padding:0;background:#fff}}
body{{font-family:Arial,Helvetica,"Liberation Sans",sans-serif;color:{INK};-webkit-print-color-adjust:exact;print-color-adjust:exact}}
a{{color:inherit;text-decoration:none}}
.katex{{font-size:1.1em}}
.page{{position:relative;width:{_pt(A4_W)};height:{_pt(A4_H)};overflow:hidden;break-after:page}}
.page:last-child{{break-after:auto}}
.line{{position:absolute;left:0;right:0;white-space:nowrap;overflow:hidden;line-height:1.15}}
.transcript{{position:absolute;overflow:hidden;font-size:7pt;line-height:9.5pt}}
.transcript p{{margin:0}}
.comic{{position:absolute;display:block}}
.frame{{position:absolute;border:0.6pt solid {CARD_STROKE}}}
.signature{{position:absolute;display:flex;align-items:flex-end;justify-content:flex-end;padding:0 4pt 2pt 0;background:#fff;font-weight:bold;font-size:6.4pt;line-height:1}}
.card{{position:absolute;background:{CARD_FILL};border:0.7pt solid {CARD_STROKE}}}
.qr{{position:absolute;display:block;background:#fff;border:0.5pt solid #c9d6e3}}
.qr svg{{display:block;width:100%;height:100%}}
.cta,.cta-link{{position:absolute;display:block}}
.notes-area{{position:absolute}}
.top{{display:flex;align-items:flex-start;gap:16pt}}
.head{{flex:1 1 auto;min-width:0}}
.kicker{{position:static;font-size:8.4pt;font-weight:bold;color:{ACCENT}}}
h1{{margin:4pt 0 0;font-size:17pt;line-height:20pt}}
.course{{margin:1pt 0 0;font-size:8.2pt;line-height:10.5pt;color:{MUTED}}}
.notes section{{margin-top:9pt}}
.head .course+section{{margin-top:12pt}}
.notes h2{{margin:0;font-size:9.2pt;line-height:11pt;color:{ACCENT}}}
.notes p{{margin:2.5pt 0 0;font-size:10pt;line-height:13.2pt}}
.notes p+p{{margin-top:1.5pt}}
.thumb{{flex:none;position:relative;display:block;height:{_pt(THUMB_H)};margin-bottom:11pt}}
.thumb img{{display:block;width:100%;height:100%}}
.thumb .frame{{inset:0;border-width:0.5pt}}
.whiteout{{position:absolute;background:#fff}}
.more a{{font-weight:bold;color:{ACCENT};white-space:nowrap}}
footer{{position:absolute;left:0;right:0;bottom:0;padding-top:5pt;border-top:0.6pt solid {CARD_STROKE};font-size:6.8pt;line-height:8.5pt;color:{FAINT}}}
footer p{{margin:0}}
""".strip()


def _comic_page(*, texts: dict[str, str], transcript: Sequence[str], image: str, signature: str | None,
                signature_box: tuple[int, int, int, int] | None, img_w_px: int, img_h_px: int, short_url: str,
                qr_url: str, link_url: str, series_html: str, has_next: bool, image_disclosure: str,
                learner: str, next_learner: str) -> str:
    comic_w = COMIC_H * img_w_px / float(img_h_px)
    comic_x0 = (A4_W - comic_w) / 2.0
    scale = COMIC_H / float(img_h_px)
    parts = [
        # The text of the comic under the image, for search and for copying.
        f'<div class="transcript" style="{_box(comic_x0 + 8.0, SAFE_TOP + 6.0, comic_x0 + comic_w - 8.0, SAFE_TOP + COMIC_H - 8.0)}">'
        + "".join(f"<p>{_tex(paragraph)}</p>" for paragraph in transcript) + "</div>",
        f'<img class="comic" src="{_esc(image)}" alt="" style="{_box(comic_x0, SAFE_TOP, comic_x0 + comic_w, SAFE_TOP + COMIC_H)}">',
    ]
    # Frame signature in the white strip under the last panel, where the original carries the
    # mark of the image service. The reviewed image itself is embedded unchanged.
    if signature and signature_box:
        x0, y0, x1, y1 = signature_box
        strip = (comic_x0 + x0 * scale, SAFE_TOP + y0 * scale, comic_x0 + x1 * scale, SAFE_TOP + y1 * scale)
        parts.append(f'<a class="signature" href="{_esc(link_url)}" style="{_box(*strip)}">{_esc(signature)}</a>')
    parts.append(f'<div class="frame" style="{_box(comic_x0, SAFE_TOP, comic_x0 + comic_w, SAFE_TOP + COMIC_H)}"></div>')

    # The invitation, as the continuation of the comic's last panel.
    qr_size = SAFE_BOTTOM - CARD_TOP - 16.0
    text_x = SAFE_X0 + 10.0 + qr_size + 16.0
    next_line = texts["ctaNext"].format(next_learner=next_learner) if has_next else texts["ctaLast"]
    link_top, link_bottom = CARD_TOP + 8.0, CARD_TOP + 76.0
    parts += [
        f'<div class="card" style="{_box(SAFE_X0, CARD_TOP, SAFE_X1, SAFE_BOTTOM)}"></div>',
        f'<a class="qr" href="{_esc(qr_url)}" style="{_box(SAFE_X0 + 10.0, CARD_TOP + 8.0, SAFE_X0 + 10.0 + qr_size, CARD_TOP + 8.0 + qr_size)}">'
        f"{qr_svg(qr_url)}</a>",
        f'<a class="cta-link" href="{_esc(link_url)}" style="{_box(text_x, link_top, SAFE_X1 - 12.0, link_bottom)}">'
        + _line(_esc(texts["ctaHead"]), baseline=24.0 - 8.0, size=15.0, min_size=11.0, bold=True)
        + _line(_esc(next_line), baseline=40.0 - 8.0, size=10.6, min_size=8.0)
        + _line(_esc(texts["ctaPilot"].format(learner=learner)), baseline=55.0 - 8.0, size=9.4, min_size=7.6, color=MUTED)
        + _line(_esc(short_url), baseline=70.0 - 8.0, size=9.6, min_size=7.0, bold=True, color=ACCENT)
        + "</a>",
        f'<div class="cta" style="{_box(text_x, link_bottom, SAFE_X1 - 12.0, SAFE_BOTTOM)}">'
        + _line(f"{series_html} · {_esc(texts['page2Hint'])}", baseline=83.0 - 76.0, size=6.4, min_size=5.4, color=FAINT)
        + _line(f"{_esc(texts['sheetLicense'])} · {_esc(image_disclosure)}", baseline=91.5 - 76.0, size=6.4,
                min_size=4.8, color=FAINT)
        + "</div>",
    ]
    return '<section class="page">' + "".join(parts) + "</section>"


def _teacher_page(*, lang: str, texts: dict[str, str], edition: dict, kicker_html: str, course_note: str,
                  image: str, signature_box: tuple[int, int, int, int] | None, img_w_px: int, img_h_px: int,
                  short_url: str,
                  link_url: str, next_comic: tuple[str, str, str] | None, unit_link: tuple[str, str],
                  course_link: tuple[str, str], image_disclosure: str, learner: str) -> str:
    # A small copy of the comic says which sheet these notes belong to.
    whiteout = ""
    if signature_box:
        scale = THUMB_H / float(img_h_px)
        x0, y0, x1, y1 = (value * scale for value in signature_box)
        whiteout = f'<span class="whiteout" style="{_box(x0, y0, x1, y1)}"></span>'
    thumb = (f'<a class="thumb" href="{_esc(link_url)}" style="width:{_pt(THUMB_H * img_w_px / float(img_h_px))}">'
             f'<img src="{_esc(image)}" alt="">{whiteout}<span class="frame"></span></a>')

    def section(label: str, paragraphs: Sequence[str]) -> str:
        return f"<section><h2>{_esc(label)}</h2>" + "".join(f"<p>{paragraph}</p>" for paragraph in paragraphs) + "</section>"

    rows: list[tuple[str, str, str]] = []
    if next_comic is not None:
        rows.append((_esc(texts["nextComic"]).format(title=_tex(next_comic[0])), next_comic[1], next_comic[2]))
    rows.append((_esc(texts["allComics"]), unit_link[0], unit_link[1]))
    rows.append((_esc(texts["course"]), course_link[0], course_link[1]))
    more = (f'<section class="more"><h2>{_esc(texts["more"])}</h2>'
            + "".join(f'<p>{label} <a href="{_esc(url)}">{_esc(shown)}</a></p>' for label, shown, url in rows)
            + "</section>")
    use = [
        _esc(texts["use1"]).format(learner_possessive=_esc(_possessive(learner, lang)), question=_tex(edition["stumblingBlock"])),
        _esc(texts["use2"]),
        _esc(texts["use3"]),
    ]
    notes = (
        '<div class="notes" data-sheet-notes>'
        '<div class="top"><div class="head">'
        f'<div class="line kicker" data-fit-min="6.4">{kicker_html}</div>'
        f"<h1>{_tex(edition['title'])}</h1>"
        f'<p class="course">{_tex(course_note)}</p>'
        + section(texts["goal"], [_tex(edition["goalTitle"])])
        + section(texts["idea"], [_tex(edition["summary"])])
        + f"</div>{thumb}</div>"
        + section(texts["prerequisites"], [_tex(edition["prerequisites"])])
        + section(texts["use"], use)
        + section(texts["closing"], [_tex(edition["openQuestion"])])
        + section(texts["answer"], [_tex(edition["openQuestionAnswer"])])
        + section(texts["fit"], [_tex(edition["curriculumAnchor"])])
        + more
        + "</div>"
    )
    footer = (
        "<footer data-sheet-footer>"
        f'<p>{_esc(texts["reuse"]).format(title=_tex(edition["title"]), url=_esc(short_url))}</p>'
        f"<p>{_esc(image_disclosure)} {_esc(texts['notesDisclosure'])}</p>"
        "</footer>"
    )
    return (f'<section class="page"><div class="notes-area" style="{_box(SAFE_X0, SAFE_TOP, SAFE_X1, SAFE_BOTTOM)}">'
            f"{notes}{footer}</div></section>")


def _png_size(path: Path) -> tuple[int, int]:
    with path.open("rb") as handle:
        head = handle.read(24)
    if head[:8] != b"\x89PNG\r\n\x1a\n" or head[12:16] != b"IHDR":
        raise ValueError(f"{path} is no PNG with a leading IHDR chunk")
    return struct.unpack(">II", head[16:24])


def _repository_address(path: Path) -> str:
    """The address under which the printer serves a file of the repository to the sheet.

    The path is read as written, so that a linked `app/node_modules` still lies in the repository.
    """
    return "/repo/" + quote(Path(os.path.normpath(path)).relative_to(PROJECT_ROOT).as_posix())


def sheet_html(*, comic_set: ComicSet, comic: dict, lang: str) -> str:
    """The printable sheet of one comic edition as the HTML the printer turns into its PDF."""
    edition = comic[lang]
    texts = TEXTS[lang]
    manifest = comic_set.manifest
    png_path = comic_set.source_dir / f"{comic['assetSlug']}.{lang}.png"
    img_w_px, img_h_px = _png_size(png_path)
    image = _repository_address(png_path)

    editions = [item for item in comic_set.comics if comic_set.has_edition(item, lang)]
    position = editions.index(comic)
    following = editions[position + 1] if position + 1 < len(editions) else None
    page_url = comic_set.origin + comic_set.comic_page_path(comic, lang)
    short_url = page_url.removeprefix("https://")
    # A scan of the printed code and a click in the file are told apart from a visit in the web.
    qr_url = f"{page_url}?via=qr"
    link_url = f"{page_url}?via=pdf"
    series_html = (
        f"{_esc(texts['series'].format(index=position + 1, total=len(editions)))} · "
        f"{_tex(manifest['courseTitle'][lang])} · {_tex(manifest['unitTitle'][lang])}"
    )
    image_disclosure = manifest["imageDisclosure"][lang]
    learner = comic.get("learner", "Mia")
    next_learner = following.get("learner", "Mia") if following is not None else learner

    next_comic = None
    if following is not None:
        next_url = comic_set.origin + comic_set.comic_page_path(following, lang)
        next_comic = (following[lang]["title"], next_url.removeprefix("https://"), f"{next_url}?via=pdf")
    unit_url = comic_set.origin + comic_set.unit_page_path(lang)

    first = _comic_page(
        texts=texts, transcript=[str(panel) for panel in edition.get("panels", [])], image=image,
        signature=comic_set.signature, signature_box=comic_set.signature_box, img_w_px=img_w_px, img_h_px=img_h_px,
        short_url=short_url, qr_url=qr_url, link_url=link_url, series_html=series_html,
        has_next=following is not None, image_disclosure=image_disclosure, learner=learner, next_learner=next_learner,
    )
    second = _teacher_page(
        lang=lang, texts=texts, edition=edition, kicker_html=f"{_esc(texts['teacherKicker'])} · {series_html}",
        course_note=f"{manifest['courseTitle'][lang]} · {manifest['courseNote'][lang]}", image=image,
        signature_box=comic_set.signature_box, img_w_px=img_w_px, img_h_px=img_h_px, short_url=short_url, link_url=link_url,
        next_comic=next_comic, unit_link=(unit_url.removeprefix("https://"), f"{unit_url}?via=pdf"),
        course_link=(comic_set.origin.removeprefix("https://"), f"{comic_set.origin}/?via=pdf"),
        image_disclosure=image_disclosure, learner=learner,
    )
    katex_css = _repository_address(comic_tex.KATEX_DIST / "katex.min.css")
    return "\n".join([
        "<!doctype html>",
        f'<html lang="{_esc(lang)}">',
        "<head>",
        '<meta charset="utf-8">',
        f"<title>{_esc(sheet_title(edition))}</title>",
        f'<link rel="stylesheet" href="{_esc(katex_css)}">',
        f"<style>{SHEET_CSS}</style>",
        "</head>",
        f"<body>{first}{second}</body>",
        "</html>",
    ]) + "\n"


def sheet_title(edition: dict) -> str:
    """The document title: what a reader's window and a search engine name the sheet by."""
    return f"{edition['title']} – SkillPilot"


# ---------------------------------------------------------------------------
# Metadata. Chromium writes the pages; a small incremental update then gives the
# file its document information, its language and its XMP record.
# ---------------------------------------------------------------------------

def _pdf_utf16be_hex(text: str) -> str:
    return "<" + (b"\xfe\xff" + text.encode("utf-16-be")).hex().upper() + ">"


_PDF_DELIMITERS = b"()<>[]{}/%"
_PDF_WHITESPACE = b"\x00\t\n\x0c\r "


def _pdf_value_end(data: bytes, index: int) -> int:
    """The index after the PDF object that starts at `index` (a dictionary, array, string or token)."""
    if data.startswith(b"<<", index):
        index += 2
        depth = 1
        while depth:
            index = _skip_pdf_space(data, index)
            if data.startswith(b">>", index):
                depth -= 1
                index += 2
            elif data.startswith(b"<<", index):
                depth += 1
                index += 2
            else:
                index = _pdf_value_end(data, index)
        return index
    opener = data[index:index + 1]
    if opener == b"[":
        index += 1
        while True:
            index = _skip_pdf_space(data, index)
            if data[index:index + 1] == b"]":
                return index + 1
            index = _pdf_value_end(data, index)
    if opener == b"(":
        depth = 0
        while True:
            byte = data[index:index + 1]
            if byte == b"\\":
                index += 2
                continue
            if byte == b"(":
                depth += 1
            elif byte == b")":
                depth -= 1
                if depth == 0:
                    return index + 1
            index += 1
    if opener == b"<":
        return data.index(b">", index) + 1
    index += 1 if opener == b"/" else 0
    while index < len(data) and data[index] not in _PDF_WHITESPACE and data[index] not in _PDF_DELIMITERS:
        index += 1
    return index


def _skip_pdf_space(data: bytes, index: int) -> int:
    while index < len(data) and data[index] in _PDF_WHITESPACE:
        index += 1
    return index


def _pdf_dictionary(data: bytes, start: int) -> list[tuple[bytes, bytes]]:
    """The entries of the dictionary at `start`, each value as written (an `n g R` reference whole)."""
    if not data.startswith(b"<<", start):
        raise ValueError("no PDF dictionary where one was expected")
    entries: list[tuple[bytes, bytes]] = []
    index = _skip_pdf_space(data, start + 2)
    while not data.startswith(b">>", index):
        key_end = _pdf_value_end(data, index)
        key = data[index:key_end]
        value_start = _skip_pdf_space(data, key_end)
        value_end = _pdf_value_end(data, value_start)
        reference = re.match(rb"\s+(\d+)\s+R\b", data[value_end:value_end + 24])
        if re.fullmatch(rb"\d+", data[value_start:value_end]) and reference:
            value_end += reference.end()
        entries.append((key, data[value_start:value_end]))
        index = _skip_pdf_space(data, value_end)
    return entries


def _object_start(data: bytes, number: int) -> int:
    matches = list(re.finditer(rb"(?<![0-9])%d\s+0\s+obj\b" % number, data))
    if not matches:
        raise ValueError(f"object {number} is missing")
    return _skip_pdf_space(data, matches[-1].end())


def add_sheet_metadata(pdf: bytes, *, info: dict[str, str], xmp: bytes, lang: str) -> bytes:
    """Append an incremental update: the document information, the language and the XMP record.

    The pages Chromium wrote stay byte for byte; the update replaces the catalog (with `/Lang`,
    `/Metadata` and a viewer preference to show the title) and the information dictionary.
    """
    trailer_at = pdf.rindex(b"trailer")
    trailer = dict(_pdf_dictionary(pdf, _skip_pdf_space(pdf, trailer_at + len(b"trailer"))))
    previous_xref = int(re.search(rb"startxref\s+(\d+)", pdf[trailer_at:]).group(1))
    size = int(trailer[b"/Size"])
    root = int(trailer[b"/Root"].split()[0])
    catalog = [(key, value) for key, value in _pdf_dictionary(pdf, _object_start(pdf, root))
               if key not in (b"/Lang", b"/Metadata", b"/ViewerPreferences")]
    info_number = int(trailer[b"/Info"].split()[0]) if b"/Info" in trailer else size
    metadata_number = size if info_number != size else size + 1
    new_size = max(size, info_number, metadata_number) + 1

    catalog_body = b"<<" + b"".join(b"%s %s\n" % (key, value) for key, value in catalog) + (
        b"/Lang %s\n/Metadata %d 0 R\n/ViewerPreferences << /DisplayDocTitle true >>>>"
        % (_pdf_utf16be_hex(lang).encode("ascii"), metadata_number)
    )
    info_body = ("<< " + " ".join(
        f"/{key} {_pdf_utf16be_hex(info[key.lower()])}"
        for key in ("Title", "Author", "Subject", "Keywords", "Creator", "Producer")
    ) + " >>").encode("ascii")
    metadata_body = (b"<< /Type /Metadata /Subtype /XML /Length %d >>\nstream\n" % len(xmp)) + xmp + b"\nendstream"

    update = bytearray(b"" if pdf.endswith(b"\n") else b"\n")
    offsets: dict[int, int] = {}
    for number, body in sorted({root: catalog_body, info_number: info_body, metadata_number: metadata_body}.items()):
        offsets[number] = len(pdf) + len(update)
        update += b"%d 0 obj\n%s\nendobj\n" % (number, body)
    xref_at = len(pdf) + len(update)
    update += b"xref\n"
    for number in sorted(offsets):
        update += b"%d 1\n%010d 00000 n \n" % (number, offsets[number])
    extra = b" /ID %s" % trailer[b"/ID"] if b"/ID" in trailer else b""
    update += (b"trailer\n<< /Size %d /Root %d 0 R /Info %d 0 R /Prev %d%s >>\nstartxref\n%d\n%%%%EOF\n"
               % (new_size, root, info_number, previous_xref, extra, xref_at))
    return pdf + bytes(update)


def _sheet_metadata(comic_set: ComicSet, comic: dict, lang: str) -> tuple[dict[str, str], bytes]:
    edition = comic[lang]
    manifest = comic_set.manifest
    title = sheet_title(edition)
    page_url = comic_set.origin + comic_set.comic_page_path(comic, lang)
    info = {
        "title": title,
        "author": "SkillPilot (https://skillpilot.com)",
        "subject": f"{edition['goalTitle']} | {manifest['courseTitle'][lang]} · {manifest['unitTitle'][lang]}",
        "keywords": ", ".join(edition.get("keywords", [])),
        "creator": PRODUCER,
        "producer": PRODUCER,
    }
    xmp = build_xmp_packet(
        title=title, description=edition["summary"], keywords=edition.get("keywords", []), lang=lang,
        page_url=page_url, license_url=manifest["licenseUrl"],
        rights="CC BY 4.0 SkillPilot (https://skillpilot.com)", producer=PRODUCER,
    )
    return info, xmp


def print_sheets(sheets: list[dict]) -> None:
    """Print every sheet with one Chromium: [{"name", "html", "pdf"}]."""
    node = shutil.which("node")
    if node is None:
        raise RuntimeError("node is needed to print the comic sheets")
    payload = json.dumps({"root": str(PROJECT_ROOT), "sheets": sheets}, ensure_ascii=False)
    done = subprocess.run([node, str(PRINTER)], input=payload, text=True, encoding="utf-8", capture_output=True)
    if done.returncode != 0:
        raise RuntimeError(f"{PRINTER.name} failed:\n{done.stderr.strip() or done.stdout.strip()}")


def generate_all_oer_pdfs(out_root: Path | None = None, sets: list[ComicSet] | None = None) -> int:
    """Write the printable sheet of every comic edition. `out_root` replaces `app/public/comics`."""
    sets = load_comic_sets() if sets is None else sets
    # One KaTeX run sets every formula of every sheet; a formula KaTeX refuses names its text.
    comic_tex.prepare(text for comic_set in sets for text in comic_tex.visible_texts(comic_set))
    sheets: list[dict] = []
    finish: list[tuple[Path, ComicSet, dict, str]] = []
    for comic_set in sets:
        out_dir = comic_set.public_dir if out_root is None else out_root / comic_set.course_slug / comic_set.unit_slug
        out_dir.mkdir(parents=True, exist_ok=True)
        generated: set[str] = set()
        for comic in comic_set.comics:
            for lang in comic_set.languages:
                if not comic_set.has_edition(comic, lang):
                    continue
                name = f"{comic['assetSlug']}.{lang}.oer.pdf"
                sheets.append({"name": name, "html": sheet_html(comic_set=comic_set, comic=comic, lang=lang),
                               "pdf": str(out_dir / name)})
                finish.append((out_dir / name, comic_set, comic, lang))
                generated.add(name)
        for existing in out_dir.glob("*.oer.pdf"):
            if existing.name not in generated:
                existing.unlink()
    if sheets:
        print_sheets(sheets)
    for path, comic_set, comic, lang in finish:
        info, xmp = _sheet_metadata(comic_set, comic, lang)
        path.write_bytes(add_sheet_metadata(path.read_bytes(), info=info, xmp=xmp, lang=lang))
    print(f"Generated {len(sheets)} printable comic sheet(s).")
    return len(sheets)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate the printable sheets (PDF) of the idea comics.")
    parser.add_argument("--out-root", type=Path, default=None, help="Write below this folder instead of app/public/comics")
    args = parser.parse_args()
    generate_all_oer_pdfs(args.out_root)


if __name__ == "__main__":
    main()
