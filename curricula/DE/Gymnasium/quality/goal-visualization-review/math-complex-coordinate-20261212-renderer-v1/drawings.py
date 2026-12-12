# SPDX-License-Identifier: Apache-2.0
"""One point and its signed horizontal and vertical coordinates in the complex plane."""
from pathlib import Path
import hashlib
import runpy

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "math-extremum-second-derivative-20261209-renderer-v1" / "drawings.py"
if hashlib.sha256(BASE.read_bytes()).hexdigest() != "38339dba5fc39f24f1e3c6368b618934fbf7f21f906aa7644aed7a872efc9e83":
    raise ValueError("Unexpected coordinate primitives")
drawing = runpy.run_path(str(BASE))
line, box, text, render = (drawing[key] for key in ("line", "box", "text", "render"))

GOAL = "b2fab23f-4b80-5f94-97a8-4e821a1bb642"
INK, PAPER, REAL, IMAG = "#182F39", "#FFFCF5", "#03645D", "#703E9C"
X, Y, STEP = 310, 397, 121
A, B = 3, -2


def signed(value):
    return str(value).replace("-", "−")


def label(x, y, value, size, color=INK):
    return text(x, y, value, size, color, "middle", "bold")


def formula(y, left, a, between, b, right, size):
    return (f'<text x="1210" y="{y}" text-anchor="middle" fill="{INK}" font-weight="bold" '
            f'font-size="{size}" font-family="DejaVu Sans">{left}'
            f'<tspan fill="{REAL}">{a}</tspan>{between}<tspan fill="{IMAG}">{b}</tspan>{right}</text>')


def figure():
    def x(i):
        return X + STEP * i

    def y(j):
        return Y - STEP * j

    pieces = ['<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">',
              f'<rect width="1600" height="900" fill="{PAPER}"/>']
    for i in range(-2, 5):
        pieces.append(line(x(i), y(2), x(i), y(-3), "#D8DEDD", 3))
    for j in range(-3, 3):
        pieces.append(line(x(-2), y(j), x(4), y(j), "#D8DEDD", 3))
    pieces += [
        line(x(-2)-17, Y, x(4)+14, Y, REAL, 7),
        line(X, y(-3)+17, X, y(2)-14, IMAG, 7),
        f'<path fill="{REAL}" d="M{x(4)+32} {Y} l-35 -19 v38 Z"/>',
        f'<path fill="{IMAG}" d="M{X} {y(2)-32} l-19 35 h38 Z"/>',
        label(x(4)-6, Y-34, "Re", 57, REAL),
        label(X, y(2)-60, "Im", 57, IMAG),
        label(X-36, Y+71, "0", 54), label(x(1), Y+71, "1", 53, REAL), label(X-40, y(1)+20, "1", 53, IMAG),
        line(x(A), Y, x(A), y(B), REAL, 7, "17 13"),
        line(X, y(B), x(A), y(B), IMAG, 7, "17 13"),
        label(x(A), Y-35, str(A), 68, REAL), label(X-75, y(B)+24, signed(B), 68, IMAG),
        f'<circle fill="{INK}" stroke="{PAPER}" stroke-width="5" cx="{x(A)}" cy="{y(B)}" r="20"/>',
        label(x(A)+57, y(B)-30, "z", 68),
        box(890, 77, 640, 745, "#DBDFD7", "#FFFFFF", 45, 4),
        formula(221, "z = ", str(A), " ", ("− " if B < 0 else "+ ") + str(abs(B)), "i", 90),
        line(963, 288, 1457, 288, "#DBDFD7", 4),
        label(1210, 400, f"Re(z) = {A}", 72, REAL),
        label(1210, 524, f"Im(z) = {signed(B)}", 72, IMAG),
        line(963, 593, 1457, 593, "#DBDFD7", 4),
        formula(735, "(", str(A), ", ", signed(B), ")", 102),
        "</svg>\n",
    ]
    return "".join(pieces)


BUILDERS = {GOAL: figure}
