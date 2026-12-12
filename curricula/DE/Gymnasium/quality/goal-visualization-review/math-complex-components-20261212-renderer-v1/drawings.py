# SPDX-License-Identifier: Apache-2.0
"""Add and subtract a pair of components on number lines with one shared scale."""
from pathlib import Path
import hashlib
import runpy

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "math-extremum-second-derivative-20261209-renderer-v1" / "drawings.py"
if hashlib.sha256(BASE.read_bytes()).hexdigest() != "38339dba5fc39f24f1e3c6368b618934fbf7f21f906aa7644aed7a872efc9e83":
    raise ValueError("Unexpected coordinate primitives")
drawing = runpy.run_path(str(BASE))
line, box, text, render = (drawing[key] for key in ("line", "box", "text", "render"))

GOAL = "22b66c1e-50b1-505f-a388-c39131a4e1c3"
Z, W = (3, 2), (-1, 4)
INK, PAPER, REAL, IMAG = "#182F39", "#FFFCF5", "#03645D", "#703E9C"
TICK, ZERO = "#7F918F", "#525E61"
STEP = 75


def signed(n):
    return str(n).replace("-", "−")


def label(x, y, value, size, color=INK):
    return text(x, y, value, size, color, "middle", "bold")


def axis(cx, y, a, end, color):
    def x(n):
        return cx + (n - 2) * STEP

    start, stop = x(a), x(end)
    direction = 1 if end > a else -1
    pieces = [line(x(-2) - 25, y, x(6) + 32, y, TICK, 4)]
    for n in range(-2, 7):
        h = 16 if n == 0 else 10
        pieces.append(line(x(n), y - h, x(n), y + h, ZERO if not n else TICK, 4))
        if n in (a, end, 0):
            pieces.append(label(x(n), y + 69, signed(n), 51, color if n == end else INK if n == a else ZERO))
    # The tip lies at the result. The unfilled circle marks the starting value on the same axis.
    pieces.extend([
        line(start, y, stop - direction * 19, y, color, 12),
        f'<path fill="{color}" d="M{stop} {y} l{-direction*31} -21 v42 Z"/>',
        f'<circle fill="{PAPER}" stroke="{INK}" stroke-width="7" cx="{start}" cy="{y}" r="12"/>',
    ])
    return "".join(pieces)


def component(cx, y, k, sign):
    a, b = Z[k], W[k]
    color, name = (REAL, "Realteil") if k == 0 else (IMAG, "Imaginärteil")
    value = a + sign * b
    term = f"({signed(b)})" if b < 0 else signed(b)
    op = "+" if sign == 1 else "−"
    return (label(cx, y, name, 49, color)
            + label(cx, y + 72, f"{a} {op} {term} = {signed(value)}", 62)
            + axis(cx, y + 124, a, value, color))


def equality(cx, y, lhs, a, b, size):
    # Attach each sign to the corresponding part. The i is not part of the imaginary coefficient.
    sign = "+" if b >= 0 else "−"
    return (f'<text x="{cx}" y="{y}" text-anchor="middle" fill="{INK}" font-weight="bold" '
            f'font-size="{size}" font-family="DejaVu Sans">{lhs} = '
            f'<tspan fill="{REAL}">{signed(a)}</tspan> '
            f'<tspan fill="{IMAG}">{sign} {abs(b)}</tspan>i</text>')


def panel(cx, sign):
    op = "+" if sign == 1 else "−"
    result = tuple(a + sign * b for a, b in zip(Z, W))
    return (box(cx - 370, 137, 740, 726, "#DBDFD7", "#FFFFFF", 45, 4)
            + label(cx, 217, "Addition" if sign == 1 else "Subtraktion", 60)
            + component(cx, 293, 0, sign)
            + component(cx, 557, 1, sign)
            + equality(cx, 833, f"z {op} w", *result, 64))


def figure():
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">'
            f'<rect width="1600" height="900" fill="{PAPER}"/>'
            + equality(477, 92, "z", *Z, 76)
            + equality(1123, 92, "w", *W, 76)
            + panel(414, 1) + panel(1186, -1) + "</svg>\n")


BUILDERS = {GOAL: figure}
