# SPDX-License-Identifier: Apache-2.0
"""A displacement and its opposite from one point in the complex plane."""
from pathlib import Path
import hashlib
import math
import runpy

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "math-extremum-second-derivative-20261209-renderer-v1" / "drawings.py"
if hashlib.sha256(BASE.read_bytes()).hexdigest() != "38339dba5fc39f24f1e3c6368b618934fbf7f21f906aa7644aed7a872efc9e83":
    raise ValueError("Unexpected coordinate primitives")
drawing = runpy.run_path(str(BASE))
line, box, text, render = (drawing[key] for key in ("line", "box", "text", "render"))

GOAL = "f198e1c7-2c58-4c41-a444-7b3b4040b07e"
INK, PAPER, PLUS, MINUS = "#182F39", "#FFFCF5", "#03645D", "#703E9C"
X, Y, STEP = 329, 612, 125
Z, U = 1+2j, 2+1j


def formula(z):
    sign = "+" if z.imag >= 0 else "−"
    coefficient = str(int(abs(z.imag))) if abs(z.imag) != 1 else ""
    return f"{int(z.real)} {sign} {coefficient}i".replace("-", "−")


def label(x, y, value, size, color=INK):
    return text(x, y, value, size, color, "middle", "bold")


def point(z):
    return X + int(STEP * z.real), Y - int(STEP * z.imag)


def arrow(end, color):
    x, y = point(Z)
    a, b = point(end)
    scale = math.hypot(a-x, b-y)
    dx, dy = (a-x)/scale, (b-y)/scale
    tip = (a - 20*dx, b - 20*dy)
    t, v = a - 64*dx, b - 64*dy
    corners = [tip, (t + 24*dy, v - 24*dx), (t - 24*dy, v + 24*dx)]
    points = " ".join(f"{i:.2f},{j:.2f}" for i, j in corners)
    return line(x, y, round(t), round(v), color, 12) + f'<polygon points="{points}" fill="{color}"/>'


def figure():
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">',
             f'<rect width="1600" height="900" fill="{PAPER}"/>']
    for i in range(-2, 5):
        parts.append(line(*point(i-1j), *point(i+4j), "#D8DEDD", 3))
    for j in range(-1, 5):
        parts.append(line(*point(-2+j*1j), *point(4+j*1j), "#D8DEDD", 3))
    parts += [
        line(X-2*STEP-12, Y, X+4*STEP+6, Y, INK, 6),
        line(X, Y+STEP+12, X, Y-4*STEP-12, INK, 6),
        f'<path fill="{INK}" d="M{X+4*STEP+31} {Y} l-35 -19 v38 Z"/>',
        f'<path fill="{INK}" d="M{X} {Y-4*STEP-35} l-19 35 h38 Z"/>',
        label(801, Y-33, "Re", 54), label(X+78, 105, "Im", 54),
        label(X-36, Y+65, "0", 51), label(X+STEP, Y+65, "1", 51), label(X+36, Y-STEP+17, "1", 51),
        arrow(Z+U, PLUS), arrow(Z-U, MINUS),
        label(558, 256, "u", 67, PLUS), label(246, 381, "−u", 67, MINUS),
        label(119, 446, "z − u", 58, MINUS), label(746, 183, "z + u", 58, PLUS),
        label(480, 442, "z", 63),
    ]
    for z, color in [(Z, INK), (Z+U, PLUS), (Z-U, MINUS)]:
        a, b = point(z)
        parts.append(f'<circle fill="{color}" stroke="{PAPER}" stroke-width="4" cx="{a}" cy="{b}" r="18"/>')
    parts += [
        box(898, 87, 643, 706, "#DBDFD7", "#FFFFFF", 45, 4),
        label(1220, 214, "z = " + formula(Z), 78), label(1220, 324, "u = " + formula(U), 78),
        line(963, 412, 1477, 412, "#DBDFD7", 4),
        label(1220, 550, "z + u = " + formula(Z+U), 65, PLUS),
        label(1220, 699, "z − u = " + formula(Z-U), 65, MINUS),
        "</svg>\n",
    ]
    return "".join(parts)


BUILDERS = {GOAL: figure}
