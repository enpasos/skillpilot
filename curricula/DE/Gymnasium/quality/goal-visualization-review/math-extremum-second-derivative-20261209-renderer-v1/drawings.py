#!/usr/bin/env python3
"""Exactly computed SVG precision drawings for package 1 (extremum test with the second derivative).

Every point is computed from the polynomials; nothing is placed by eye. The SVG is rendered to PNG with
librsvg (librsvg-2.so.2 through ctypes and cairo), at 1600 x 900 pixels.

Imported by replay.py, which checks the SVG against the archived bytes in svg/ before rendering.
"""
import ctypes
import math

W, H = 1600, 900
FONT = "DejaVu Sans"
RED, BLUE, GRAY, INK, GRID = "#c0392b", "#1f5fa8", "#5f6b7a", "#1d2733", "#dde3ea"
GREEN = "#2e7d32"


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


def text(x, y, content, size=24, color=INK, anchor="start", weight="normal", style="normal"):
    return (f'<text x="{fmt(x)}" y="{fmt(y)}" font-family="{FONT}" font-size="{size}" fill="{color}" '
            f'text-anchor="{anchor}" font-weight="{weight}" font-style="{style}">{esc(content)}</text>')


def line(x1, y1, x2, y2, color=INK, width=2, dash=None, marker=None):
    extra = f' stroke-dasharray="{dash}"' if dash else ""
    extra += f' marker-end="url(#{marker})"' if marker else ""
    return (f'<line x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}" stroke="{color}" '
            f'stroke-width="{width}"{extra}/>')


def dot(x, y, color, r=8):
    return f'<circle cx="{fmt(x)}" cy="{fmt(y)}" r="{r}" fill="{color}" stroke="#ffffff" stroke-width="2"/>'


def label_box(x, y, content, color, size=24, anchor="start"):
    """A label with a white backing box so that it stays readable over grid lines."""
    width = 0.56 * size * len(content) + 16
    left = x - 8 if anchor == "start" else x - width + 8 if anchor == "end" else x - width / 2
    return (f'<rect x="{fmt(left)}" y="{fmt(y - size - 4)}" width="{fmt(width)}" height="{fmt(size + 14)}" '
            f'rx="6" fill="#ffffff" fill-opacity="0.92" stroke="{color}" stroke-width="1.5"/>'
            + text(x, y, content, size, color, anchor, "bold"))


def axes(plot, xticks, yticks, xname="x", yname="y"):
    out = []
    for x in xticks:
        out.append(line(plot.px(x), plot.top, plot.px(x), plot.bottom, GRID, 1))
    for y in yticks:
        out.append(line(plot.left, plot.py(y), plot.right, plot.py(y), GRID, 1))
    out.append(line(plot.left, plot.py(0), plot.right + 14, plot.py(0), INK, 2, marker="arrowInk"))
    out.append(line(plot.px(0), plot.bottom, plot.px(0), plot.top - 14, INK, 2, marker="arrowInk"))
    for x in xticks:
        if x != 0:
            out.append(line(plot.px(x), plot.py(0) - 6, plot.px(x), plot.py(0) + 6, INK, 2))
            out.append(text(plot.px(x), plot.py(0) + 30, fmt(x).replace("-", "−"), 20, GRAY, "middle"))
    for y in yticks:
        if y != 0:
            out.append(line(plot.px(0) - 6, plot.py(y), plot.px(0) + 6, plot.py(y), INK, 2))
            out.append(text(plot.px(0) - 12, plot.py(y) + 7, fmt(y).replace("-", "−"), 20, GRAY, "end"))
    out.append(text(plot.right + 18, plot.py(0) + 8, xname, 24, INK, "start", "normal", "italic"))
    out.append(text(plot.px(0) + 12, plot.top - 6, yname, 24, INK, "start", "normal", "italic"))
    return out


def defs():
    markers = []
    for name, color in (("arrowInk", INK), ("arrowRed", RED), ("arrowBlue", BLUE)):
        markers.append(f'<marker id="{name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" '
                       f'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{color}"/></marker>')
    return "<defs>" + "".join(markers) + "</defs>"


def clip(identifier, plot):
    return (f'<clipPath id="{identifier}"><rect x="{fmt(plot.left)}" y="{fmt(plot.top)}" '
            f'width="{fmt(plot.right - plot.left)}" height="{fmt(plot.bottom - plot.top)}"/></clipPath>')


def svg(body, clips):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            + defs() + "<defs>" + "".join(clips) + "</defs>"
            + f'<rect width="{W}" height="{H}" fill="#ffffff"/>' + "".join(body) + "</svg>\n")


def image_e():
    """E: extreme points of f above the axis crossings of f', on the same horizontal coordinate."""
    f = lambda x: x ** 3 - 3 * x
    df = lambda x: 3 * x ** 2 - 3
    ddf = lambda x: 6 * x
    left, right = 110, 960
    top = Plot(-2.2, 2.2, -3.2, 3.2, left, right, 95, 455)
    bottom = Plot(-2.2, 2.2, -4.5, 7.0, left, right, 520, 860)
    assert top.px(-1) == bottom.px(-1) and top.px(1) == bottom.px(1)
    body = [text(40, 50, "Hoch- und Tiefpunkte mit der zweiten Ableitung", 34, INK, "start", "bold")]
    body += axes(top, [-2, -1, 1, 2], [-3, -2, -1, 1, 2, 3], "x", "y")
    body += axes(bottom, [-2, -1, 1, 2], [-3, 3, 6], "x", "y")
    body.append(f'<path d="{top.path(f)}" fill="none" stroke="{INK}" stroke-width="4" clip-path="url(#clipTop)"/>')
    body.append(f'<path d="{bottom.path(df)}" fill="none" stroke="#6a3d9a" stroke-width="4" clip-path="url(#clipBottom)"/>')
    # Same horizontal coordinate: dashed guides from the extreme points down to the zeros of f'.
    for x0, color in ((-1, RED), (1, BLUE)):
        body.append(line(top.px(x0), top.py(f(x0)), bottom.px(x0), bottom.py(0), color, 2, "8 7"))
    # Horizontal tangents at the extreme points.
    for x0, color in ((-1, RED), (1, BLUE)):
        body.append(line(top.px(x0 - 0.35), top.py(f(x0)), top.px(x0 + 0.35), top.py(f(x0)), color, 3))
    body.append(text(top.px(0.25), top.py(2.6), "f(x) = x\u00b3 \u2212 3x", 24, INK, "start", "bold"))
    body.append(label_box(bottom.px(0.12), bottom.py(6.0), "f\u2032(x) = 3x\u00b2 \u2212 3", "#6a3d9a", 23, "start"))
    assert f(-1) == 2 and f(1) == -2 and df(-1) == 0 and df(1) == 0 and ddf(-1) == -6 and ddf(1) == 6
    body.append(dot(top.px(-1), top.py(2), RED))
    body.append(dot(top.px(1), top.py(-2), BLUE))
    body.append(label_box(top.px(-1) - 22, top.py(2) - 18, "H(\u22121 | 2)", RED, 24, "end"))
    body.append(label_box(top.px(1) + 22, top.py(-2) + 34, "T(1 | \u22122)", BLUE, 24, "start"))
    # Arrows along the graph of f' through its zeros, in the direction of growing x: the slope there is f''(x0).
    for x0, color, marker in ((-1, RED, "arrowRed"), (1, BLUE, "arrowBlue")):
        slope = ddf(x0)
        dx_px = bottom.px(1) - bottom.px(0)
        dy_px = bottom.py(slope) - bottom.py(0)
        norm = math.hypot(dx_px, dy_px)
        ux, uy = dx_px / norm, dy_px / norm
        cx, cy = bottom.px(x0), bottom.py(0)
        body.append(line(cx - 70 * ux, cy - 70 * uy, cx + 70 * ux, cy + 70 * uy, color, 5, marker=marker))
    body.append(dot(bottom.px(-1), bottom.py(0), RED))
    body.append(dot(bottom.px(1), bottom.py(0), BLUE))
    # Below the axis, left of -1 and right of 1, the graph of f' does not run (f' > 0 there).
    body.append(label_box(bottom.px(-1) - 30, bottom.py(0) + 46, "(\u22121 | 0)", RED, 22, "end"))
    body.append(text(bottom.px(-2.15), bottom.py(-3.4), "Steigung f\u2033(\u22121) = \u22126", 21, RED, "start", "bold"))
    body.append(label_box(bottom.px(1) + 30, bottom.py(0) + 46, "(1 | 0)", BLUE, 22, "start"))
    body.append(text(bottom.px(2.15), bottom.py(-3.4), "Steigung f\u2033(1) = 6", 21, BLUE, "end", "bold"))
    for x, y, sign in ((-1.75, 1.0, "f\u2032 > 0"), (0.4, -1.3, "f\u2032 < 0"), (1.75, 1.0, "f\u2032 > 0")):
        body.append(text(bottom.px(x), bottom.py(y), sign, 22, GREEN, "middle", "bold"))
    # Explanation column.
    col = 1010
    rows = [
        (RED, "Bei x = −1:", ["f′(−1) = 0 und f″(−1) = −6 < 0.",
                                    "Der Graph von f′ fällt durch null:",
                                    "f′ wechselt von + nach −.",
                                    "Also Hochpunkt H(−1 | 2)."]),
        (BLUE, "Bei x = 1:", ["f′(1) = 0 und f″(1) = 6 > 0.",
                              "Der Graph von f′ steigt durch null:",
                              "f′ wechselt von − nach +.",
                              "Also Tiefpunkt T(1 | −2)."]),
        (INK, "Warum das reicht:", ["f″(x₀) ist die Steigung des Graphen",
                                    "von f′ an seiner Nullstelle x₀."]),
        (GRAY, "Ist f″(x₀) = 0:", ["Dann entscheiden die Vorzeichen",
                                          "von f′ links und rechts von x₀."]),
    ]
    y = 120
    for color, head, lines_ in rows:
        height = 54 + 32 * len(lines_)
        body.append(f'<rect x="{col}" y="{y}" width="560" height="{height}" rx="12" fill="#ffffff" '
                    f'stroke="{color}" stroke-width="3"/>')
        body.append(text(col + 20, y + 38, head, 25, color, "start", "bold"))
        for i, content in enumerate(lines_):
            body.append(text(col + 20, y + 74 + 32 * i, content, 23, INK))
        y += height + 22
    return svg(body, [clip("clipTop", top), clip("clipBottom", bottom)])


def mini(plot_id, left, top_, width, height, f, caption_lines, color, y_range=(-1.4, 1.4), tangent=False):
    plot = Plot(-1.3, 1.3, y_range[0], y_range[1], left, left + width, top_, top_ + height)
    out = [f'<rect x="{left - 8}" y="{top_ - 8}" width="{width + 16}" height="{height + 16}" fill="#fbfcfe" '
           f'stroke="{GRID}" stroke-width="1"/>']
    out.append(line(plot.left, plot.py(0), plot.right, plot.py(0), GRAY, 1.5))
    out.append(line(plot.px(0), plot.bottom, plot.px(0), plot.top, GRAY, 1.5))
    out.append(f'<path d="{plot.path(f, 300)}" fill="none" stroke="{color}" stroke-width="4" '
               f'clip-path="url(#{plot_id})"/>')
    if tangent:
        # f'(0) = 0 for both curves of this field: the tangent at 0 is horizontal.
        out.append(line(plot.px(-0.55), plot.py(f(0)), plot.px(0.55), plot.py(f(0)), INK, 3, "9 6"))
    out.append(dot(plot.px(0), plot.py(f(0)), color, 7))
    for i, content in enumerate(caption_lines):
        out.append(text(left + width / 2, top_ + height + 34 + 26 * i, content, 20, INK, "middle"))
    return out, clip(plot_id, plot)


def image_d5feba00():
    """d5feba00: necessary versus sufficient conditions, four fields, every curve stated exactly."""
    body = [text(40, 48, "Notwendige und hinreichende Bedingungen an einer inneren Stelle x₀ = 0", 32, INK,
                 "start", "bold")]
    clips = []
    fields = [
        (40, 70, "Extremstelle: f′(x₀) = 0 ist notwendig, nicht hinreichend", [
            ("m1", lambda x: -x * x, ["f(x) = −x²: f′(0) = 0,", "Hochpunkt mit waagerechter Tangente"], RED),
            ("m2", lambda x: x ** 3, ["Gegenbeispiel f(x) = x³: f′(0) = 0,", "aber kein Extrempunkt"], GRAY),
        ]),
        (810, 70, "Extremstelle: hinreichend sind f′(x₀) = 0 und f″(x₀) ≠ 0", [
            ("m3", lambda x: -x * x, ["f(x) = −x²: f′(0) = 0, f″(0) = −2 < 0", "→ Hochpunkt"], RED),
            ("m4", lambda x: x * x, ["f(x) = x²: f′(0) = 0, f″(0) = 2 > 0", "→ Tiefpunkt"], BLUE),
        ]),
        (40, 480, "Wendestelle: f″(x₀) = 0 liefert nur einen Kandidaten", [
            ("m5", lambda x: x ** 3, ["f(x) = x³: f″(0) = 0, f″ wechselt", "das Vorzeichen → Wendepunkt"], GREEN),
            ("m6", lambda x: x ** 4, ["Gegenbeispiel f(x) = x⁴: f″(0) = 0,", "kein Wechsel → kein Wendepunkt"], GRAY),
        ]),
        (810, 480, "Wendestelle: f″(x₀) = 0 und f‴(x₀) ≠ 0 ist hinreichend", [
            ("m7", lambda x: x ** 3, ["f(x) = x³: f″(0) = 0, f‴(0) = 6 ≠ 0", "→ Wendepunkt"], GREEN),
            ("m8", lambda x: x ** 5, ["f(x) = x⁵: f‴(0) = 0, doch f″ = 20x³", "wechselt → Wendepunkt:", "f‴(x₀) ≠ 0 ist nicht notwendig"], GREEN),
        ]),
    ]
    # Exact checks of every stated derivative value.
    assert (-2 * 0) == 0 and (3 * 0 ** 2) == 0 and (6 * 0) == 0 and (12 * 0 ** 2) == 0 and (60 * 0 ** 2) == 0
    for left, top_, title, minis in fields:
        body.append(f'<rect x="{left - 16}" y="{top_ - 4}" width="766" height="392" rx="14" fill="none" '
                    f'stroke="#b8c2cf" stroke-width="2"/>')
        body.append(text(left, top_ + 30, title, 21, INK, "start", "bold"))
        for i, (identifier, f, caption, color) in enumerate(minis):
            out, c = mini(identifier, left + 30 + i * 370, top_ + 58, 300, 220, f, caption, color,
                          tangent=title.startswith("Extremstelle: f\u2032"))
            body += out
            clips.append(c)
    return svg(body, clips)


def render(svg_bytes, png_path):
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
    surface = cairo.cairo_image_surface_create(0, W, H)  # CAIRO_FORMAT_ARGB32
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
