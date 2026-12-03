"""Portable exact Millikan precision layer and composition.
Original author drawing retained; only required helper functions and the original
Millikan block are included. The supplied raw source is the exact provider return.
"""
from PIL import Image
import math, io, html, cairosvg
ink = '#23394c'
teal = '#007c79'
red = '#b94732'
blue = '#285a91'
orange = '#e68a30'
pale = '#cad8d5'
paper = '#fffaf1'
muted = '#526371'
purple = '#65428c'

def esc(v):
    return html.escape(str(v), quote=True)

def rect(x, y, W, H, fill, edge='none', sw=0, r=0):
    el.append(f'<rect x="{x}" y="{y}" width="{W}" height="{H}" rx="{r}" fill="{fill}" stroke="{edge}" stroke-width="{sw}"/>')

def circ(x, y, r, fill, edge='none', sw=0):
    el.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{edge}" stroke-width="{sw}"/>')

def line(x, y, x2, y2, c=ink, sw=4, dash=''):
    el.append(f'<line x1="{x:.2f}" y1="{y:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{c}" stroke-width="{sw}" stroke-linecap="round"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>')

def path(d, c, sw=4, fill='none', dash=''):
    el.append(f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>')

def txt(x, y, s, sz=37, c=ink, b=False, align='start'):
    el.append(f'<text x="{x}" y="{y}" text-anchor="{align}" font-family="DejaVu Sans" font-size="{sz}" font-weight="{(700 if b else 400)}" fill="{c}">{esc(s)}</text>')

def arr(x, y, X, Y, c=teal, sw=9, head=23):
    dx = X - x
    dy = Y - y
    ll = math.hypot(dx, dy)
    u = dx / ll
    v = dy / ll
    ax = X - head * u
    ay = Y - head * v
    line(x, y, X - 0.73 * head * u, Y - 0.73 * head * v, c, sw)
    path(f'M{X:.3f},{Y:.3f} L{ax - head * 0.41 * v:.3f},{ay + head * 0.41 * u:.3f} L{ax + head * 0.41 * v:.3f},{ay - head * 0.41 * u:.3f} Z', c, 1, c)

def ball(x, y, sign, r=35):
    fill = {'＋': '#f9b59f', '−': '#b8d7e9', '+': '#f9b59f'}.get(sign, '#f3d683')
    circ(x, y, r, fill, ink, 5)
    txt(x, y + r * 0.37, sign, r * 1.4, ink, True, 'middle')

def sb(x, y, n, label, col):
    line(x, y, x + n, y, col, 7)
    line(x, y - 11, x, y + 11, col, 5)
    line(x + n, y - 11, x + n, y + 11, col, 5)
    txt(x + n + 18, y + 12, label, 33, col, True)

def gear(raw_path, xy):
    src = Image.open(raw_path).convert('RGB')
    small = src.copy()
    small.thumbnail((1000, 1000))
    m = small.convert('L').point(lambda p: 255 if p < 210 else 0)
    box = m.getbbox()
    if box:
        x0, y0, x1, y1 = box
        sx = src.width / small.width
        sy = src.height / small.height
        src = src.crop((max(0, int((x0 - 18) * sx)), max(0, int((y0 - 12) * sy)), min(src.width, int((x1 + 18) * sx)), min(src.height, int((y1 + 12) * sy))))
    x, y, W, H = xy
    src.thumbnail((W, H), Image.Resampling.LANCZOS)
    back.paste(src, (x + (W - src.width) // 2, y + (H - src.height) // 2))

def base(i, title, sub, notes, wide=False):
    global el, box, back
    el = []
    box = (1295, 1, 285, 156) if wide else (53, 209, 309, 246)
    rect(0, 0, 1600, 900, paper)
    rect(0, 0, 1600, 14, teal)
    txt(50, 84, title, 59, ink, True)
    txt(52, 142, sub, 33, muted)
    if not wide:
        rect(29, 176, 355, 544, '#ffffff', '#d8ccad', 3, 20)
        line(63, 467, 350, 467, '#e1ccac', 3)
        for j, st in enumerate(notes):
            txt(56, 515 + j * 48, st, 31, ink, j == 0)
        rect(401, 176, 1169, 544, '#fffefd', '#cbdad6', 3, 20)
    else:
        rect(29, 176, 1542, 544, '#fffefd', '#cbdad6', 3, 20)
    rect(30, 746, 1540, 121, '#e8f4ef', '#9fbcb4', 2, 19)

def scales(a, b=None):
    txt(62, 796, 'Pfeilmaßstab', 30, muted, True)
    if b:
        sb(405, 819, *a)
        sb(995, 819, *b)
    else:
        sb(446, 811, *a)

def milli():
    base(4, 'Wann schwebt der Öltropfen?', 'Im elektrischen Feld zeigt die Kraft auf einen negativ geladenen Tropfen zur Plusplatte.', ['Öl im Plattenfeld', 'q = −3 e', 'E = 100 kV/m', 'Auftrieb hier', 'vernachlässigt'])
    rect(487, 198, 965, 32, '#f0b6a3', red, 3, 8)
    rect(487, 664, 965, 32, '#bed2e5', blue, 3, 8)
    for x in [584, 812, 1190, 1380]:
        txt(x, 225, '+', 29, red, True, 'middle')
        txt(x, 692, '−', 29, blue, True, 'middle')
    for x in [560, 769, 1214, 1390]:
        arr(x, 250, x, 638, '#9bb2bf', 4, 13)
    X, Y = (995, 448)
    ball(X, Y, '−', 43)
    arr(X, Y, X, Y - 168, teal)
    arr(X, Y, X, Y + 168, red)
    circ(X, Y, 7, ink)
    rect(1032, 286, 372, 56, '#fffefd', r=6)
    rect(1032, 566, 390, 56, '#fffefd', r=6)
    txt(1040, 325, 'elektrisch: 48 fN', 36, teal, True)
    txt(1040, 605, 'Gewicht: 48 fN', 36, red, True)
    txt(594, 485, 'Feldlinien', 30, muted)
    scales((84, '24 fN Kraft', teal))
    txt(960, 824, 'Beim Schweben: Summe null.', 33, ink, True)

def render(raw_path, output):
    """Rasterize native SVG at 1600x900 and paste the cropped provider vignette."""
    global back
    milli()
    raster = cairosvg.svg2png(bytestring=('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">' + ''.join(el) + '</svg>').encode(), output_width=1600, output_height=900)
    back = Image.open(io.BytesIO(raster)).convert('RGB')
    gear(raw_path, box)
    back.save(output, optimize=True)
