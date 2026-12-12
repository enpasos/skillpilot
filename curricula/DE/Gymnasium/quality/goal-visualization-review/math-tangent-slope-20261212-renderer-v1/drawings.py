# SPDX-License-Identifier: Apache-2.0
"""A fixed point, two chords and the limiting tangent. All three axes have the same scale."""
from pathlib import Path
import hashlib
import runpy

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "math-extremum-second-derivative-20261209-renderer-v1" / "drawings.py"
if hashlib.sha256(BASE.read_bytes()).hexdigest() != "38339dba5fc39f24f1e3c6368b618934fbf7f21f906aa7644aed7a872efc9e83":
    raise ValueError("Unexpected coordinate primitives")
drawing = runpy.run_path(str(BASE))
fmt, line, dot, text, render = (drawing[key] for key in ("fmt", "line", "dot", "text", "render"))

GOAL = "2143e9e8-b176-545b-b2fa-91bbb6c8cf5c"
INK, CURVE, CHORD, LOCAL = "#172F3A", "#12615F", "#B24B21", "#6F459B"
AXIS, PAPER = "#677777", "#FFFDF6"
P, SCALE, FLOOR = 1, 80, 582


def value(t):
    return 1 + t * t / 4


def slope(q):
    # Cancelling q-P gives (q+P)/4, with continuous extension P/2 at P.
    return (value(q) - value(P)) / (q - P) if q is not None else P / 2


def panel(x, q, caption):
    color = CHORD if q is not None else LOCAL
    m = slope(q)

    def xy(t, y):
        return x + t * SCALE, FLOOR - y * SCALE

    def point(t):
        return xy(t, value(t))

    def straight(t):
        return xy(t, value(P) + m * (t - P))

    # One quadratic Bézier segment traces the parabola exactly. Its first control
    # edge is horizontal because f'(0)=0. Its midpoint has parameter t=end/2.
    end = 4
    x0, y0 = point(0)
    x1, y1 = point(end)
    body = [
        text(x + 154, 137, caption, 37, INK, "middle", "bold"),
        line(x, FLOOR, x + 329, FLOOR, AXIS, 3),
        line(x, FLOOR, x, 161, AXIS, 3),
        f'<path fill="{AXIS}" d="M{x-8},174 l8,-17 8,17 z M{x+319},{FLOOR-8} l17,8 -17,8 z"/>',
        text(x + 14, 199, "f(t)", 32, INK),
        text(x + 315, FLOOR + 36, "t", 32, INK),
    ]
    if q is not None:
        for t in (P, q):
            body.append(line(*point(t), *xy(t, 0), AXIS, 3, "7 6"))
        body.append(line(*xy(P, 0), *xy(q, 0), color, 8))
    body.extend([
        f'<path fill="none" stroke="{CURVE}" stroke-width="8" stroke-linecap="round" '
        f'd="M{fmt(x0)},{fmt(y0)} Q{fmt((x0+x1)/2)},{fmt(y0)} {fmt(x1)},{fmt(y1)}"/>',
        line(*straight(0.18), *straight(end), color, 6),
        dot(*point(P), INK, 12),
        text(point(P)[0] - 14, point(P)[1] - 25, "P", 37, INK, "end", "bold"),
    ])
    if q is not None:
        body.extend([dot(*point(q), CHORD, 12),
                     text(point(q)[0] - 17, point(q)[1] - 22, "Q", 37, CHORD, "end", "bold")])
    body.append(text(x + 154, 671, "Sekante" if q is not None else "Tangente", 40, color, "middle", "bold"))
    return "".join(body)


def figure():
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">'
            f'<rect width="1200" height="800" fill="{PAPER}"/>'
            + text(600, 65, "Wie steil ist der Graph in P?", 53, INK, "middle", "bold")
            + panel(53, 3.5, "P bleibt fest")
            + panel(446, 2, "Q rückt näher")
            + panel(839, None, "Im Grenzfall")
            + text(600, 755, "Die Sekantensteigung nähert sich der Tangentensteigung.", 37, INK, "middle")
            + "</svg>\n")


BUILDERS = {GOAL: figure}

