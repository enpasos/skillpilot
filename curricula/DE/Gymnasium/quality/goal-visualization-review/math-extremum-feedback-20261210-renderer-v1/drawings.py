"""Landscape teaching figures. Reuse the December 9 renderer and its spaced derivative marks."""
from pathlib import Path
import hashlib
import math
import runpy

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "math-extremum-second-derivative-20261209-renderer-v1" / "drawings.py"
# The replay depends on the earlier coordinate map, typesetter and librsvg wrapper.
# Pin that immutable source as part of this driver as well as recording it in the manifest.
if hashlib.sha256(BASE.read_bytes()).hexdigest() != "38339dba5fc39f24f1e3c6368b618934fbf7f21f906aa7644aed7a872efc9e83":
    raise ValueError("The archived drawing primitives differ from the December 9 source")
drawing = runpy.run_path(str(BASE))
Plot, fmt, clip, text, line, dot, render = (
    drawing[name] for name in ("Plot", "fmt", "clip", "text", "line", "dot", "render")
)

WIDTH, HEIGHT = 1200, 800
PAPER, INK, SOFT = "#fffdf6", "#1a343a", "#425858"
CURVE, DERIVATIVE = "#174b5c", "#64469a"
MAXIMUM, MINIMUM, TURN = "#ac432a", "#116a61", "#675195"
AXIS, GUIDE, NOTE = "#788985", "#a9b5b0", "#efefe3"


def canvas(body, clips):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" '
            f'viewBox="0 0 {WIDTH} {HEIGHT}"><defs>' + "".join(clips) + "</defs>"
            + f'<rect width="{WIDTH}" height="{HEIGHT}" fill="{PAPER}"/>'
            + "".join(body) + "</svg>\n")


def label(x, y, value, size=44, color=INK, anchor="start", bold=False):
    return text(x, y, value, size, color, anchor, "bold" if bold else "normal")


def band(x, y, width, height, fill, radius=20):
    return f'<rect x="{x}" y="{y}" width="{width}" height="{height}" rx="{radius}" fill="{fill}"/>'


def arrow(x1, y1, x2, y2, color, width, tip):
    """Use a fixed-size triangular tip; no autoscaling marker with exaggerated arrowheads."""
    dx, dy = x2 - x1, y2 - y1
    length = math.hypot(dx, dy)
    ux, uy = dx / length, dy / length
    bx, by = x2 - tip * ux, y2 - tip * uy
    wing = tip * 0.45
    return (line(x1, y1, bx + ux, by + uy, color, width)
            + f'<path d="M {fmt(x2)} {fmt(y2)} L {fmt(bx - wing*uy)} {fmt(by + wing*ux)} '
              f'L {fmt(bx + wing*uy)} {fmt(by - wing*ux)} Z" fill="{color}"/>')


def axes(p):
    return [arrow(p.left, p.py(0), p.right, p.py(0), AXIS, 2.8, 13),
            arrow(p.px(0), p.bottom, p.px(0), p.top, AXIS, 2.8, 13),
            label(p.right + 4, p.py(0) + 10, "x", 31, SOFT)]


def curve(p, f, color, clip_id):
    return (f'<path d="{p.path(f, 480)}" clip-path="url(#{clip_id})" fill="none" '
            f'stroke="{color}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>')


def extrema():
    def f(x): return x**3 - 3*x
    def df(x): return 3*x**2 - 3
    def ddf(x): return 6*x

    top = Plot(-2.22, 2.22, -3.2, 3.2, 64, 685, 188, 405)
    lower = Plot(top.x0, top.x1, -3.8, 4.8, top.left, top.right, 483, 651)
    body = [label(50, 80, "Hochpunkt oder Tiefpunkt?", 62, bold=True),
            label(50, 139, "Welche Steigung hat f' an seinen Nullstellen?", 46, DERIVATIVE)]
    body += axes(top) + axes(lower)
    for x, color in [(-1, MAXIMUM), (1, MINIMUM)]:
        assert top.px(x) == lower.px(x) and df(x) == 0
        body.append(line(top.px(x), top.py(f(x)), lower.px(x), lower.py(0), color, 3, "8 10"))
        body.append(line(top.px(x - 0.38), top.py(f(x)), top.px(x + 0.38), top.py(f(x)), color, 5))
    body.extend([curve(top, f, CURVE, "function"), curve(lower, df, DERIVATIVE, "derivative"),
                 label(67, 207, "f(x) = x³ − 3x", 38, CURVE, bold=True),
                 band(58, 428, 326, 50, PAPER, 0),
                 label(67, 470, "f'(x) = 3x² − 3", 38, DERIVATIVE, bold=True)])
    for x, color, initial, y in [(-1, MAXIMUM, "H", 235), (1, MINIMUM, "T", 467)]:
        assert (f(x), ddf(x)) == ((2, -6) if x < 0 else (-2, 6))
        body.extend([dot(top.px(x), top.py(f(x)), color, 10),
                     label(top.px(x) + 52 if x < 0 else top.px(x) - 13, top.py(f(x)) + 46 if x < 0 else top.py(f(x)) + 42,
                           initial, 36, color, "end", True)])
        # Project the data-space tangent (1, f″(x)) at the root of f′.
        dx, dy = lower.px(1) - lower.px(0), lower.py(ddf(x)) - lower.py(0)
        norm = math.hypot(dx, dy)
        dx, dy = 56*dx/norm, 56*dy/norm
        cx, cy = lower.px(x), lower.py(0)
        body += [arrow(cx - dx, cy - dy, cx + dx, cy + dy, color, 8, 24),
                 dot(cx, cy, color, 9),
                 label(cx - 29 if x < 0 else cx + 29, cy + 47, "−1" if x < 0 else "1",
                       34, color, "end" if x < 0 else "start")]
        body += [label(751, y, "Hochpunkt" if x < 0 else "Tiefpunkt", 49, color, bold=True),
                 label(751, y + 52, "H(−1 | 2)" if x < 0 else "T(1 | −2)", 43, color),
                 label(751, y + 105, "f''(−1) = −6" if x < 0 else "f''(1) = 6", 43),
                 label(751, y + 154, "f' fällt durch 0." if x < 0 else "f' steigt durch 0.", 40)]
    body += [band(35, 677, 1130, 104, NOTE),
             label(62, 721, "Ist die Steigung von f' an der Nullstelle gleich 0?", 40),
             label(62, 767, "Prüfe, ob f' dort sein Vorzeichen wechselt.", 40, bold=True)]
    return canvas(body, [clip("function", top), clip("derivative", lower)])


def derivatives():
    body = [label(50, 80, "Drei Kurven, drei Verläufe", 62, bold=True),
            label(50, 147, "Bei allen gilt: f'(0) = f''(0) = 0.", 47)]
    clips = []
    # f″ and f‴ are the exact polynomial derivatives; both extrema/turning tests
    # refer to the interior point 0. Keep common scales in all three windows.
    for index, (degree, color, shade, result) in enumerate([
        (3, TURN, "#f1ecf8", "Wendepunkt"),
        (4, MINIMUM, "#e5f2e9", "Tiefpunkt"),
        (5, MAXIMUM, "#faeee4", "Wendepunkt"),
    ]):
        center = 222 + 378*index
        p = Plot(-1.12, 1.12, -1.23, 1.23, center - 125, center + 125, 245, 389)
        clip_id = f"power{degree}"
        clips.append(clip(clip_id, p))
        def f(x): return x**degree
        def second(x): return degree*(degree-1)*x**(degree-2)
        def third(x): return degree*(degree-1)*(degree-2)*x**(degree-3)
        assert f(0) == second(0) == 0
        assert (second(-0.5)*second(0.5) < 0) == (result == "Wendepunkt")
        body += [band(center - 172, 175, 344, 280, shade, 32),
                 label(center - 146, 234, "x" + {3: "³", 4: "⁴", 5: "⁵"}[degree],
                       55, color, bold=True)]
        body += axes(p) + [curve(p, f, color, clip_id), dot(p.px(0), p.py(0), color, 9),
                           label(center, 435, result, 43, color, "middle", True),
                           label(center, 515, f"f'''(0) = {third(0)}", 45, INK, "middle")]
    body += [line(52, 549, 1148, 549, GUIDE, 2),
             label(442, 603, "Extremstelle", 44, MINIMUM, "middle", True),
             label(895, 603, "Wendestelle", 44, TURN, "middle", True),
             label(54, 658, "Notwendig", 40, SOFT),
             label(442, 658, "f'(0) = 0", 46, INK, "middle"),
             label(895, 658, "f''(0) = 0", 46, INK, "middle"),
             label(54, 720, "Dazu genügt", 40, SOFT),
             label(442, 720, "f''(0) ≠ 0", 46, INK, "middle"),
             label(895, 720, "f'''(0) ≠ 0", 46, INK, "middle"),
             label(600, 781, "f''' ist die Steigung von f''.", 43, SOFT, "middle")]
    return canvas(body, clips)


BUILDERS = {"d2b8f4e7-2418-412b-881f-917f04d26fca": extrema,
            "d5feba00-4336-4f26-8dba-0537a797eddb": derivatives}
