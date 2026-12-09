#!/usr/bin/env python3
"""Exactly computed SVG precision drawings for package 1 (extremum test with the second derivative).

Every point is computed from the polynomials; nothing is placed by eye. The SVG is rendered to PNG with
librsvg (librsvg-2.so.2 through ctypes and cairo) at the size the SVG states. Both drawings are 1200 pixels
wide, so that a goal card of 360 pixels shows them at 0.3 of their size: body text of 30 to 32 pixels stays
about 9 to 10 pixels high there.

Imported by replay.py, which checks the SVG against the archived bytes in svg/ before rendering.
"""
import ctypes
import math
import re

FONT = "DejaVu Sans"
RED, BLUE, GRAY, INK, GRID = "#c0392b", "#1f5fa8", "#5f6b7a", "#1d2733", "#dde3ea"
GREEN, VIOLET = "#2e7d32", "#6a3d9a"

# Every text placed in a bounded area is recorded with its width limit; the author's check measures it
# with the font metrics before the drawing is accepted. Replay does not read this list.
WIDTH_LIMITS = []


def fmt(value):
    return f"{value:.2f}".rstrip("0").rstrip(".")


def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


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


def text(x, y, content, size=30, color=INK, anchor="start", weight="normal", style="normal", limit=None):
    if limit is not None:
        WIDTH_LIMITS.append((content, size, weight, limit))
    return (f'<text x="{fmt(x)}" y="{fmt(y)}" font-family="{FONT}" font-size="{size}" fill="{color}" '
            f'text-anchor="{anchor}" font-weight="{weight}" font-style="{style}">{esc(content)}</text>')


def line(x1, y1, x2, y2, color=INK, width=2, dash=None, marker=None):
    extra = f' stroke-dasharray="{dash}"' if dash else ""
    extra += f' marker-end="url(#{marker})"' if marker else ""
    return (f'<line x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}" stroke="{color}" '
            f'stroke-width="{width}"{extra}/>')


def dot(x, y, color, r=9):
    return f'<circle cx="{fmt(x)}" cy="{fmt(y)}" r="{r}" fill="{color}" stroke="#ffffff" stroke-width="2"/>'


def box(x, y, width, height, color, fill="#ffffff", radius=12, stroke=3):
    return (f'<rect x="{fmt(x)}" y="{fmt(y)}" width="{fmt(width)}" height="{fmt(height)}" rx="{radius}" '
            f'fill="{fill}" stroke="{color}" stroke-width="{stroke}"/>')


def label_box(x, y, content, color, size, width, anchor="start"):
    """A bold label on a white box of the given width (checked against the font metrics)."""
    WIDTH_LIMITS.append((content, size, "bold", width - 20))
    left = x - 10 if anchor == "start" else x - width + 10 if anchor == "end" else x - width / 2
    return (box(left, y - size - 6, width, size + 18, color, "#ffffff", 8, 2)
            + text(x, y, content, size, color, anchor, "bold"))


def defs(clips):
    markers = []
    for name, color in (("arrowInk", INK), ("arrowRed", RED), ("arrowBlue", BLUE)):
        markers.append(f'<marker id="{name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" '
                       f'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{color}"/></marker>')
    return "<defs>" + "".join(markers) + "".join(clips) + "</defs>"


def clip(identifier, plot):
    return (f'<clipPath id="{identifier}"><rect x="{fmt(plot.left)}" y="{fmt(plot.top)}" '
            f'width="{fmt(plot.right - plot.left)}" height="{fmt(plot.bottom - plot.top)}"/></clipPath>')


def svg(width, height, body, clips):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
            f'viewBox="0 0 {width} {height}">' + defs(clips)
            + f'<rect width="{width}" height="{height}" fill="#ffffff"/>' + "".join(body) + "</svg>\n")


def axes(plot, grid_x, grid_y, labels_x, labels_y, size=28):
    """Grid, axes with arrows, and tick labels. labels_x maps a tick to its anchor (start, middle, end)."""
    out = []
    for x in grid_x:
        out.append(line(plot.px(x), plot.top, plot.px(x), plot.bottom, GRID, 1))
    for y in grid_y:
        out.append(line(plot.left, plot.py(y), plot.right, plot.py(y), GRID, 1))
    out.append(line(plot.left, plot.py(0), plot.right + 16, plot.py(0), INK, 2.5, marker="arrowInk"))
    out.append(line(plot.px(0), plot.bottom, plot.px(0), plot.top - 16, INK, 2.5, marker="arrowInk"))
    for x, anchor in labels_x.items():
        shift = {"start": 8, "middle": 0, "end": -8}[anchor]
        out.append(line(plot.px(x), plot.py(0) - 7, plot.px(x), plot.py(0) + 7, INK, 2.5))
        out.append(text(plot.px(x) + shift, plot.py(0) + 36, fmt(x).replace("-", "−"), size, GRAY, anchor))
    for y in labels_y:
        out.append(line(plot.px(0) - 7, plot.py(y), plot.px(0) + 7, plot.py(y), INK, 2.5))
        out.append(text(plot.px(0) - 14, plot.py(y) + 10, fmt(y).replace("-", "−"), size, GRAY, "end"))
    out.append(text(plot.right + 22, plot.py(0) + 10, "x", 30, INK, "start", "normal", "italic"))
    out.append(text(plot.px(0) + 14, plot.top - 4, "y", 30, INK, "start", "normal", "italic"))
    return out


def image_e():
    """E: the extreme points of f lie straight above the zeros of f'; f'' is the slope of the graph of f' there."""
    width, height = 1200, 1225
    f = lambda x: x ** 3 - 3 * x
    df = lambda x: 3 * x ** 2 - 3
    ddf = lambda x: 6 * x
    assert f(-1) == 2 and f(1) == -2 and df(-1) == 0 and df(1) == 0 and ddf(-1) == -6 and ddf(1) == 6
    left, right = 90, 1110
    top = Plot(-2.2, 2.2, -3.2, 3.2, left, right, 95, 440)
    bottom = Plot(-2.2, 2.2, -4.0, 8.0, left, right, 490, 790)
    assert top.px(-1) == bottom.px(-1) and top.px(1) == bottom.px(1)
    body = [text(30, 58, "Hoch- und Tiefpunkte mit der zweiten Ableitung", 38, INK, "start", "bold", limit=1140)]
    body += axes(top, [-2, -1, 1, 2], [-3, -2, -1, 1, 2, 3], {-2: "middle", -1: "end", 1: "start", 2: "middle"},
                 [-2, 2])
    body += axes(bottom, [-2, -1, 1, 2], [-3, 3, 6], {-2: "middle", 2: "middle"}, [3])
    body.append(f'<path d="{top.path(f)}" fill="none" stroke="{INK}" stroke-width="5" clip-path="url(#clipTop)"/>')
    body.append(f'<path d="{bottom.path(df)}" fill="none" stroke="{VIOLET}" stroke-width="5" '
                f'clip-path="url(#clipBottom)"/>')
    # The same x lies straight below: dashed guides from the extreme points to the zeros of f'.
    for x0, color in ((-1, RED), (1, BLUE)):
        body.append(line(top.px(x0), top.py(f(x0)), bottom.px(x0), bottom.py(0), color, 2.5, "10 8"))
        body.append(line(top.px(x0 - 0.35), top.py(f(x0)), top.px(x0 + 0.35), top.py(f(x0)), color, 4))
    body.append(text(top.px(0.3), top.py(2.45), "f(x) = x³ − 3x", 34, INK, "start", "bold", limit=480))
    body.append(dot(top.px(-1), top.py(2), RED))
    body.append(dot(top.px(1), top.py(-2), BLUE))
    body.append(label_box(top.px(-1) - 26, top.py(2) - 24, "H(−1 | 2)", RED, 34, 200, "end"))
    body.append(label_box(top.px(1) + 26, top.py(-2) + 50, "T(1 | −2)", BLUE, 34, 200, "start"))
    body.append(label_box(bottom.px(0), bottom.py(5.4), "f′(x) = 3x² − 3", VIOLET, 34, 330, "middle"))
    # Arrows along the tangent of the graph of f' through its zeros, in the direction of growing x.
    for x0, color, marker in ((-1, RED, "arrowRed"), (1, BLUE, "arrowBlue")):
        dx_px = bottom.px(1) - bottom.px(0)
        dy_px = bottom.py(ddf(x0)) - bottom.py(0)
        norm = math.hypot(dx_px, dy_px)
        ux, uy = dx_px / norm, dy_px / norm
        cx, cy = bottom.px(x0), bottom.py(0)
        body.append(line(cx - 80 * ux, cy - 80 * uy, cx + 80 * ux, cy + 80 * uy, color, 6, marker=marker))
    body.append(dot(bottom.px(-1), bottom.py(0), RED))
    body.append(dot(bottom.px(1), bottom.py(0), BLUE))
    for x, y, sign in ((-1.8, 1.2, "f′ > 0"), (0.45, -1.3, "f′ < 0"), (1.8, 1.2, "f′ > 0")):
        body.append(text(bottom.px(x), bottom.py(y), sign, 30, GREEN, "middle", "bold"))
    body.append(text(20, bottom.py(-2.6), "Steigung", 30, RED, "start", "bold"))
    body.append(text(20, bottom.py(-3.85), "f″(−1) = −6", 30, RED, "start", "bold", limit=260))
    body.append(text(1180, bottom.py(-2.6), "Steigung", 30, BLUE, "end", "bold"))
    body.append(text(1180, bottom.py(-3.85), "f″(1) = 6", 30, BLUE, "end", "bold", limit=260))
    # Four boxes below the graphs.
    rows = [
        (20, 815, RED, "Bei x = −1:", ["f′(−1) = 0, f″(−1) = −6 < 0",
                                             "f′ wechselt von + nach −",
                                             "→ Hochpunkt H(−1 | 2)"]),
        (610, 815, BLUE, "Bei x = 1:", ["f′(1) = 0, f″(1) = 6 > 0",
                                        "f′ wechselt von − nach +",
                                        "→ Tiefpunkt T(1 | −2)"]),
        (20, 1020, INK, "Warum das reicht:", ["f″(x₀) ist die Steigung des",
                                              "Graphen von f′ in x₀: Er fällt",
                                              "oder steigt durch null."]),
        (610, 1020, GRAY, "Ist f″(x₀) = 0:", ["Dann entscheiden die",
                                                         "Vorzeichen von f′ links und",
                                                         "rechts von x₀."]),
    ]
    for x, y, color, head, lines_ in rows:
        body.append(box(x, y, 570, 190, color))
        body.append(text(x + 20, y + 44, head, 34, color, "start", "bold", limit=530))
        for i, content in enumerate(lines_):
            body.append(text(x + 20, y + 88 + 40 * i, content, 31, INK, limit=530))
    return svg(width, height, body, [clip("clipTop", top), clip("clipBottom", bottom)])


def panel(identifier, x, y, head, curves, lines_, y_range=(-1.4, 1.4), extra=None, tangent=False):
    """A panel of 570 x 545 pixels: heading, one coordinate system around the point 0, text lines."""
    plot = Plot(-1.3, 1.3, y_range[0], y_range[1], x + 20, x + 550, y + 70, y + 300)
    out = [box(x, y, 570, 545, "#b8c2cf", "#ffffff", 14, 2.5),
           text(x + 20, y + 46, head, 34, INK, "start", "bold", limit=530),
           f'<rect x="{fmt(plot.left)}" y="{fmt(plot.top)}" width="530" height="230" fill="#fbfcfe" '
           f'stroke="{GRID}" stroke-width="1"/>',
           line(plot.left, plot.py(0), plot.right, plot.py(0), GRAY, 2),
           line(plot.px(0), plot.bottom, plot.px(0), plot.top, GRAY, 2)]
    if tangent:
        # f'(0) = 0 for both curves of this panel: the tangent at 0 is horizontal.
        out.append(line(plot.px(-0.6), plot.py(0), plot.px(0.6), plot.py(0), INK, 4, "12 8"))
    for f, color, dash, label, lx, ly, anchor in curves:
        dashing = f' stroke-dasharray="{dash}"' if dash else ""
        out.append(f'<path d="{plot.path(f, 400)}" fill="none" stroke="{color}" stroke-width="5"{dashing} '
                   f'clip-path="url(#{identifier})"/>')
        out.append(text(plot.px(lx), plot.py(ly), label, 30, color, anchor, "bold"))
    if extra:
        out += extra(plot)
    out.append(dot(plot.px(0), plot.py(0), INK, 8))
    for i, content in enumerate(lines_):
        out.append(text(x + 20, y + 346 + 40 * i, content, 30, INK, limit=530))
    return out, clip(identifier, plot)


def image_d5feba00():
    """d5feba00: necessary versus sufficient conditions at the interior point 0, every curve stated exactly."""
    width, height = 1200, 1400
    # Exact derivative values at 0 that the drawing states.
    assert all(v == 0 for v in (-2 * 0, 3 * 0 ** 2, 2 * 0, 6 * 0, 12 * 0 ** 2, 20 * 0 ** 3, 60 * 0 ** 2))
    body = [text(30, 58, "Notwendige und hinreichende Bedingungen", 40, INK, "start", "bold", limit=1140),
            text(30, 104, "Alle Beispiele an der inneren Stelle x₀ = 0; f ist differenzierbar,", 28, GRAY,
                 limit=1140),
            text(30, 140, "für das Wendekriterium dreimal stetig differenzierbar.", 28, GRAY, limit=1140)]
    clips = []

    def triangle(plot):
        # Slope triangle on f''(x) = 6x: one unit to the right, six units up.
        x1, x2 = 0.2, 1.2
        return [line(plot.px(x1), plot.py(6 * x1), plot.px(x2), plot.py(6 * x1), INK, 3),
                line(plot.px(x2), plot.py(6 * x1), plot.px(x2), plot.py(6 * x2), INK, 3),
                text(plot.px(0.8), plot.py(6 * x1) - 6, "1", 30, INK, "middle", "bold"),
                text(plot.px(x2) - 12, plot.py(6 * (x1 + x2) / 2) + 11, "6", 30, INK, "end", "bold")]

    panels = [
        ("pA", 20, 165, "Extremstelle: notwendig", [
            (lambda x: -x * x, RED, None, "−x²", 0.98, -0.45, "start"),
            (lambda x: x ** 3, GRAY, None, "x³", 0.9, 0.95, "end"),
        ], ["f′(0) = 0 bei −x² und bei x³.",
            "Nur −x² hat in 0 einen Hochpunkt:",
            "f′(x₀) = 0 ist notwendig,",
            "aber nicht hinreichend."], (-1.4, 1.4), None, True),
        ("pB", 610, 165, "Extremstelle: hinreichend", [
            (lambda x: -x * x, RED, None, "−x²", 0.98, -0.45, "start"),
            (lambda x: x * x, BLUE, None, "x²", 0.98, 0.3, "start"),
        ], ["f′(x₀) = 0 und f″(x₀) ≠ 0:",
            "−x²: f″(0) = −2 < 0 → Hochpunkt",
            "x²: f″(0) = 2 > 0 → Tiefpunkt"], (-1.4, 1.4), None, False),
        ("pC", 20, 725, "Wendestelle: notwendig", [
            (lambda x: x ** 3, GREEN, None, "x³", -1.25, -0.55, "start"),
            (lambda x: x ** 4, GRAY, None, "x⁴", -0.98, 0.5, "end"),
        ], ["f″(0) = 0 bei x³ und bei x⁴.",
            "Nur bei x³ wechselt f″ in 0",
            "das Vorzeichen: Wendepunkt.",
            "f″(x₀) = 0 allein genügt nicht."], (-1.4, 1.4), None, False),
        ("pD", 610, 725, "Wendestelle: hinreichend", [
            (lambda x: 6 * x, GREEN, None, "f″(x) = 6x", -1.25, 5.0, "start"),
        ], ["f″(x₀) = 0 und f‴(x₀) ≠ 0:",
            "x³: f″(0) = 0, f‴(0) = 6 ≠ 0.",
            "f‴ ist die Änderungsrate von f″:",
            "f″ = 6x steigt durch 0 und wechselt",
            "das Vorzeichen: Wendepunkt."], (-9.0, 9.0), triangle, False),
    ]
    for identifier, x, y, head, curves, lines_, y_range, extra, tangent in panels:
        out, c = panel(identifier, x, y, head, curves, lines_, y_range, extra, tangent)
        body += out
        clips.append(c)
    body.append(box(20, 1285, 1160, 100, "#b8c2cf", "#f2f4f7", 14, 2))
    body.append(text(40, 1325, "x⁵: f″(0) = 0 und f‴(0) = 0, doch f″(x) = 20x³ wechselt in 0",
                     30, INK, limit=1120))
    body.append(text(40, 1365, "das Vorzeichen → Wendepunkt. f‴(x₀) ≠ 0 ist also nicht notwendig.",
                     30, INK, limit=1120))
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
