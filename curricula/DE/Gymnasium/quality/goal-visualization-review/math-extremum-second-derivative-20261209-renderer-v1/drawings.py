#!/usr/bin/env python3
"""Exactly computed SVG precision drawings for package 1 (extremum test with the second derivative).

Every point is computed from the polynomials; nothing is placed by eye. The SVG is rendered to PNG with
librsvg (librsvg-2.so.2 through ctypes and cairo) at the size the SVG states. Both drawings are 1200 pixels
wide. Every text is at least 48 pixels high, so that a goal card of 360 pixels shows it at about 14 pixels.

Formula markup in the texts: a run of apostrophes after a letter is a run of primes, set in the math font
at 125 percent with their own letter spacing, so that f', f'' and f''' stay countable at card size; _0 is a
lowered, ^3 a raised digit at 70 percent of the text size.

Imported by replay.py, which checks the SVG against the archived bytes in svg/ before rendering.
"""
import ctypes
import math
import re

FONT = "DejaVu Sans"
# The primes come from the math font: a slanted wedge at superscript height, larger than the prime of the
# text font, so that one, two and three primes stay countable at card size.
PRIME_FONT, PRIME = "DejaVu Math TeX Gyre", "′"
RED, BLUE, GRAY, INK, GRID = "#c0392b", "#1f5fa8", "#5f6b7a", "#1d2733", "#dde3ea"
GREEN, VIOLET = "#2e7d32", "#6a3d9a"
BODY = 48

# Every text placed in a bounded area is recorded with its markup, size, weight and width limit; the
# author's check measures it with the font metrics before the drawing is accepted. Replay does not read it.
WIDTH_LIMITS = []


def fmt(value):
    return f"{value:.2f}".rstrip("0").rstrip(".")


def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


TOKEN = re.compile(r"('+)|_(\d)|\^(\d)")


def markup(content, size):
    """Formula markup to SVG tspans: primes, lowered and raised digits."""
    out, shift, last = [], 0.0, 0
    def run(piece):
        nonlocal shift
        if not piece:
            return
        dy = f' dy="{fmt(-shift)}"' if shift else ""
        shift = 0.0
        out.append(f"<tspan{dy}>{esc(piece)}</tspan>" if dy else esc(piece))
    for match in TOKEN.finditer(content):
        run(content[last:match.start()])
        last = match.end()
        if match.group(1):
            back = f' dy="{fmt(-shift)}"' if shift else ""
            shift = 0.0
            out.append(f'<tspan{back} font-family="{PRIME_FONT}" font-size="{fmt(1.25 * size)}" '
                       f'dx="{fmt(0.06 * size)}" letter-spacing="{fmt(0.15 * size)}">'
                       f"{PRIME * len(match.group(1))}</tspan>")
        else:
            digit = match.group(2) or match.group(3)
            target = 0.2 * size if match.group(2) else -0.38 * size
            out.append(f'<tspan dy="{fmt(target - shift)}" font-size="{fmt(0.7 * size)}">{digit}</tspan>')
            shift = target
    run(content[last:])
    if shift:
        out.append(f'<tspan dy="{fmt(-shift)}"> </tspan>')
    return "".join(out)


def text(x, y, content, size=BODY, color=INK, anchor="start", weight="normal", limit=None, style="normal"):
    if limit is not None:
        WIDTH_LIMITS.append((content, size, weight, limit))
    return (f'<text x="{fmt(x)}" y="{fmt(y)}" font-family="{FONT}" font-size="{size}" fill="{color}" '
            f'text-anchor="{anchor}" font-weight="{weight}" font-style="{style}" xml:space="preserve">'
            f"{markup(content, size)}</text>")


def line(x1, y1, x2, y2, color=INK, width=2, dash=None, marker=None):
    extra = f' stroke-dasharray="{dash}"' if dash else ""
    extra += f' marker-end="url(#{marker})"' if marker else ""
    return (f'<line x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}" stroke="{color}" '
            f'stroke-width="{width}"{extra}/>')


def dot(x, y, color, r=11):
    return f'<circle cx="{fmt(x)}" cy="{fmt(y)}" r="{r}" fill="{color}" stroke="#ffffff" stroke-width="3"/>'


def box(x, y, width, height, color, fill="#ffffff", radius=14, stroke=3):
    return (f'<rect x="{fmt(x)}" y="{fmt(y)}" width="{fmt(width)}" height="{fmt(height)}" rx="{radius}" '
            f'fill="{fill}" stroke="{color}" stroke-width="{stroke}"/>')


class Plot:
    """Linear map from data coordinates to pixels inside a rectangle."""

    def __init__(self, x0, x1, y0, y1, left, right, top, bottom):
        self.x0, self.x1, self.y0, self.y1 = x0, x1, y0, y1
        self.left, self.right, self.top, self.bottom = left, right, top, bottom

    def px(self, x):
        return self.left + (x - self.x0) / (self.x1 - self.x0) * (self.right - self.left)

    def py(self, y):
        return self.bottom - (y - self.y0) / (self.y1 - self.y0) * (self.bottom - self.top)

    def path(self, f, steps=600):
        points = []
        for i in range(steps + 1):
            x = self.x0 + (self.x1 - self.x0) * i / steps
            points.append(f"{fmt(self.px(x))},{fmt(self.py(f(x)))}")
        return "M" + " L".join(points)


def defs(clips):
    markers = []
    for name, color in (("arrowInk", INK), ("arrowRed", RED), ("arrowBlue", BLUE)):
        markers.append(f'<marker id="{name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" '
                       f'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{color}"/></marker>')
    return "<defs>" + "".join(markers) + "".join(clips) + "</defs>"


def clip(identifier, plot):
    return (f'<clipPath id="{identifier}"><rect x="{fmt(plot.left)}" y="{fmt(plot.top)}" '
            f'width="{fmt(plot.right - plot.left)}" height="{fmt(plot.bottom - plot.top)}"/></clipPath>')


def svg(width, height, body, clips):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
            f'viewBox="0 0 {width} {height}">' + defs(clips)
            + f'<rect width="{width}" height="{height}" fill="#ffffff"/>' + "".join(body) + "</svg>\n")


def axes(plot, grid_x, grid_y, labels_x, labels_y, letters=True):
    """Grid, axes with arrows, and tick labels. labels_x maps a tick to its anchor (start, middle, end)."""
    out = []
    for x in grid_x:
        out.append(line(plot.px(x), plot.top, plot.px(x), plot.bottom, GRID, 1.5))
    for y in grid_y:
        out.append(line(plot.left, plot.py(y), plot.right, plot.py(y), GRID, 1.5))
    out.append(line(plot.left, plot.py(0), plot.right + 18, plot.py(0), INK, 3, marker="arrowInk"))
    out.append(line(plot.px(0), plot.bottom, plot.px(0), plot.top - 18, INK, 3, marker="arrowInk"))
    for x, anchor in labels_x.items():
        shift = {"start": 10, "middle": 0, "end": -10}[anchor]
        out.append(line(plot.px(x), plot.py(0) - 9, plot.px(x), plot.py(0) + 9, INK, 3))
        out.append(text(plot.px(x) + shift, plot.py(0) + 54, fmt(x).replace("-", "−"), BODY, GRAY, anchor))
    for y in labels_y:
        out.append(line(plot.px(0) - 9, plot.py(y), plot.px(0) + 9, plot.py(y), INK, 3))
        out.append(text(plot.px(0) - 18, plot.py(y) + 17, fmt(y).replace("-", "−"), BODY, GRAY, "end"))
    if letters:
        out.append(text(plot.right + 26, plot.py(0) + 16, "x", BODY, INK, style="italic"))
        out.append(text(plot.px(0) + 18, plot.top + 8, "y", BODY, INK, style="italic"))
    return out


def image_e():
    """E: the extreme points of f lie straight above the zeros of f'; f'' is the slope of the graph of f' there."""
    width, height = 1200, 1500
    f = lambda x: x ** 3 - 3 * x
    df = lambda x: 3 * x ** 2 - 3
    ddf = lambda x: 6 * x
    assert f(-1) == 2 and f(1) == -2 and df(-1) == 0 and df(1) == 0 and ddf(-1) == -6 and ddf(1) == 6
    left, right = 90, 1100
    top = Plot(-2.3, 2.3, -3.3, 3.3, left, right, 110, 480)
    bottom = Plot(-2.3, 2.3, -4.0, 8.0, left, right, 560, 870)
    assert top.px(-1) == bottom.px(-1) and top.px(1) == bottom.px(1)
    body = [text(30, 66, "Hoch- und Tiefpunkte mit f''", 54, INK, "start", "bold", limit=1140)]
    body += axes(top, [-2, -1, 1, 2], [-3, -2, -1, 1, 2, 3], {-1: "end", 1: "start"}, [2, -2])
    body += axes(bottom, [-2, -1, 1, 2], [-3, 3, 6], {}, [3, 6], letters=False)
    body.append(f'<path d="{top.path(f)}" fill="none" stroke="{INK}" stroke-width="6" clip-path="url(#clipTop)"/>')
    body.append(f'<path d="{bottom.path(df)}" fill="none" stroke="{VIOLET}" stroke-width="6" '
                f'clip-path="url(#clipBottom)"/>')
    # The same x lies straight below: dashed guides from the extreme points to the zeros of f'.
    for x0, color in ((-1, RED), (1, BLUE)):
        body.append(line(top.px(x0), top.py(f(x0)), bottom.px(x0), bottom.py(0), color, 3, "12 10"))
        body.append(line(top.px(x0 - 0.4), top.py(f(x0)), top.px(x0 + 0.4), top.py(f(x0)), color, 5))
    body.append(text(top.px(1.62), top.py(2.75), "f", 56, INK, "start", "bold", style="italic"))
    body.append(dot(top.px(-1), top.py(2), RED))
    body.append(dot(top.px(1), top.py(-2), BLUE))
    body.append(text(top.px(-1) - 30, top.py(2) - 26, "H(−1 | 2)", BODY, RED, "end", "bold", limit=330))
    body.append(text(top.px(1) + 30, top.py(-2) + 60, "T(1 | −2)", BODY, BLUE, "start", "bold", limit=330))
    body.append(text(bottom.px(-1.62), bottom.py(6.3), "f'", 56, VIOLET, "start", "bold", style="italic"))
    # Arrows along the tangent of the graph of f' through its zeros, in the direction of growing x.
    for x0, color, marker in ((-1, RED, "arrowRed"), (1, BLUE, "arrowBlue")):
        dx_px = bottom.px(1) - bottom.px(0)
        dy_px = bottom.py(ddf(x0)) - bottom.py(0)
        norm = math.hypot(dx_px, dy_px)
        ux, uy = dx_px / norm, dy_px / norm
        cx, cy = bottom.px(x0), bottom.py(0)
        body.append(line(cx - 85 * ux, cy - 85 * uy, cx + 85 * ux, cy + 85 * uy, color, 7, marker=marker))
    body.append(dot(bottom.px(-1), bottom.py(0), RED))
    body.append(dot(bottom.px(1), bottom.py(0), BLUE))
    body.append(text(30, bottom.py(-3.3), "f''(−1) = −6", BODY, RED, "start", "bold", limit=380))
    body.append(text(1170, bottom.py(-3.3), "f''(1) = 6", BODY, BLUE, "end", "bold", limit=340))
    # Two case boxes and the reason below the graphs.
    for x, color, head, lines_ in ((30, RED, "x = −1", ["f'(−1) = 0", "f''(−1) < 0", "→ Hochpunkt"]),
                                   (610, BLUE, "x = 1", ["f'(1) = 0", "f''(1) > 0", "→ Tiefpunkt"])):
        body.append(box(x, 925, 560, 290, color))
        body.append(text(x + 26, 985, head, 52, color, "start", "bold", limit=510))
        for i, content in enumerate(lines_):
            body.append(text(x + 26, 1050 + 62 * i, content, BODY, INK, limit=510))
    body.append(box(30, 1240, 1140, 236, GRAY, "#f2f4f7"))
    for i, content in enumerate(["f''(x_0) ist die Steigung von f' in x_0.",
                                 "Ist f''(x_0) = 0, entscheidet das Vorzeichen",
                                 "von f' links und rechts von x_0."]):
        body.append(text(56, 1302 + 64 * i, content, BODY, INK, limit=1090))
    return svg(width, height, body, [clip("clipTop", top), clip("clipBottom", bottom)])


def panel(identifier, y, height, head, curves, lines_, y_range=(-1.4, 1.4), extra=None, tangent=False,
          below=()):
    """A panel across the width: heading, a coordinate system around the point 0 on the left, text on the right."""
    plot = Plot(-1.3, 1.3, y_range[0], y_range[1], 56, 416, y + 96, y + 396)
    out = [box(30, y, 1140, height, "#b8c2cf", "#ffffff", 16, 3),
           text(56, y + 64, head, 52, INK, "start", "bold", limit=1090),
           f'<rect x="{fmt(plot.left)}" y="{fmt(plot.top)}" width="360" height="300" fill="#fbfcfe" '
           f'stroke="{GRID}" stroke-width="1.5"/>',
           line(plot.left, plot.py(0), plot.right, plot.py(0), GRAY, 2.5),
           line(plot.px(0), plot.bottom, plot.px(0), plot.top, GRAY, 2.5)]
    if tangent:
        # f'(0) = 0 for every curve of this panel: the tangent at 0 is horizontal.
        out.append(line(plot.px(-0.75), plot.py(0), plot.px(0.75), plot.py(0), INK, 5, "14 10"))
    for f, color, label, lx, ly, anchor in curves:
        out.append(f'<path d="{plot.path(f, 400)}" fill="none" stroke="{color}" stroke-width="6" '
                   f'clip-path="url(#{identifier})"/>')
        out.append(text(plot.px(lx), plot.py(ly), label, BODY, color, anchor, "bold"))
    if extra:
        out += extra(plot)
    out.append(dot(plot.px(0), plot.py(0), INK, 10))
    for i, content in enumerate(lines_):
        out.append(text(440, y + 150 + 60 * i, content, BODY, INK, limit=720))
    for i, content in enumerate(below):
        out.append(text(56, y + 466 + 60 * i, content, BODY, INK, limit=1090))
    return out, clip(identifier, plot)


def image_d5feba00():
    """d5feba00: necessary versus sufficient conditions at the interior point 0, every curve stated exactly."""
    width, height = 1200, 1980
    # Exact derivative values at 0 that the drawing states.
    assert all(v == 0 for v in (-2 * 0, 3 * 0 ** 2, 2 * 0, 6 * 0, 12 * 0 ** 2, 20 * 0 ** 3, 60 * 0 ** 2))
    body = [text(30, 66, "Notwendig oder hinreichend?", 56, INK, "start", "bold", limit=1140),
            text(30, 132, "Ganzrationale Funktionen, Stelle x_0 = 0", BODY, GRAY, limit=1140)]
    clips = []

    def triangle(plot):
        # Slope triangle on f''(x) = 6x: one unit to the right, six units up.
        x1, x2 = 0.2, 1.2
        return [line(plot.px(x1), plot.py(6 * x1), plot.px(x2), plot.py(6 * x1), INK, 4),
                line(plot.px(x2), plot.py(6 * x1), plot.px(x2), plot.py(6 * x2), INK, 4),
                text(plot.px(0.7), plot.py(6 * x1) + 50, "1", BODY, INK, "middle", "bold"),
                text(plot.px(x2) - 14, plot.py(6 * (x1 + x2) / 2) + 18, "6", BODY, INK, "end", "bold")]

    panels = [
        ("pA", 170, 440, "Extremstelle", [
            (lambda x: -x * x, RED, "−x^2", 0.05, -1.15, "start"),
            (lambda x: x * x, BLUE, "x^2", -0.62, 0.9, "start"),
            (lambda x: x ** 3, GRAY, "x^3", -1.25, -0.42, "start"),
        ], ["notwendig: f'(x_0) = 0",
            "x^3: f'(0) = 0, kein Extrem",
            "hinreichend: dazu f''(x_0) ≠ 0",
            "−x^2: f''(0) < 0, Hochpunkt",
            "x^2: f''(0) > 0, Tiefpunkt"], (-1.4, 1.4), None, True, ()),
        ("pB", 630, 440, "Wendestelle: notwendig", [
            (lambda x: x ** 3, GREEN, "x^3", 0.15, -0.75, "start"),
            (lambda x: x ** 4, GRAY, "x^4", -0.62, 0.9, "start"),
        ], ["notwendig: f''(x_0) = 0",
            "x^3 und x^4: f''(0) = 0",
            "x^3: Wendepunkt",
            "x^4: kein Wendepunkt"], (-1.4, 1.4), None, False, ()),
        ("pC", 1090, 570, "Wendestelle: hinreichend", [
            (lambda x: 6 * x, GREEN, "f'' = 6x", -1.2, 5.0, "start"),
        ], ["f''(x_0) = 0 und f'''(x_0) ≠ 0",
            "x^3: f''(x) = 6x,",
            "f''(0) = 0, f'''(0) = 6 ≠ 0",
            "→ Wendepunkt"],
            (-9.0, 9.0), triangle, False,
            ("f''' ist die Änderungsrate von f''.",
             "f'' steigt durch 0, wechselt das Vorzeichen.")),
    ]
    for identifier, y, panel_height, head, curves, lines_, y_range, extra, tangent, below in panels:
        out, c = panel(identifier, y, panel_height, head, curves, lines_, y_range, extra, tangent, below)
        body += out
        clips.append(c)
    body.append(box(30, 1680, 1140, 280, "#b8c2cf", "#f2f4f7", 16, 3))
    for i, content in enumerate(["x^5: f''(0) = 0 und f'''(0) = 0,",
                                 "doch f''(x) = 20x^3 wechselt in 0 das",
                                 "Vorzeichen: Wendepunkt. Also ist",
                                 "f'''(x_0) ≠ 0 nicht notwendig."]):
        body.append(text(56, 1740 + 60 * i, content, BODY, INK, limit=1090))
    return svg(width, height, body, clips)


def render(svg_bytes, png_path):
    match = re.match(rb'<svg [^>]*width="(\d+)" height="(\d+)"', svg_bytes)
    if not match:
        raise RuntimeError("SVG without width and height")
    width, height = int(match.group(1)), int(match.group(2))
    rsvg = ctypes.CDLL("librsvg-2.so.2")
    cairo = ctypes.CDLL("libcairo.so.2")
    rsvg.rsvg_handle_new_from_data.restype = ctypes.c_void_p
    rsvg.rsvg_handle_new_from_data.argtypes = [ctypes.c_char_p, ctypes.c_size_t, ctypes.c_void_p]
    rsvg.rsvg_handle_render_cairo.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    rsvg.rsvg_handle_render_cairo.restype = ctypes.c_int
    cairo.cairo_image_surface_create.restype = ctypes.c_void_p
    cairo.cairo_create.restype = ctypes.c_void_p
    cairo.cairo_create.argtypes = [ctypes.c_void_p]
    cairo.cairo_surface_write_to_png.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
    cairo.cairo_destroy.argtypes = [ctypes.c_void_p]
    cairo.cairo_surface_destroy.argtypes = [ctypes.c_void_p]
    handle = rsvg.rsvg_handle_new_from_data(svg_bytes, len(svg_bytes), None)
    if not handle:
        raise RuntimeError("librsvg could not parse the SVG")
    surface = cairo.cairo_image_surface_create(0, width, height)  # CAIRO_FORMAT_ARGB32
    context = cairo.cairo_create(surface)
    if not rsvg.rsvg_handle_render_cairo(handle, context):
        raise RuntimeError("librsvg could not render the SVG")
    if cairo.cairo_surface_write_to_png(surface, str(png_path).encode()) != 0:
        raise RuntimeError("cairo could not write the PNG")
    cairo.cairo_destroy(context)
    cairo.cairo_surface_destroy(surface)


BUILDERS = {
    "d2b8f4e7-2418-412b-881f-917f04d26fca": image_e,
    "d5feba00-4336-4f26-8dba-0537a797eddb": image_d5feba00,
}
