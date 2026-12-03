"""Portable exact field diagram, extracted from the retained 1 Dec Pillow author source.
Only the field function and helpers it uses are retained; save to explicit output.
"""
from PIL import Image, ImageDraw, ImageFont
import math
navy = '#183946'
equiv = '#355967'
muted = '#54707a'
teal = '#08776f'
blue = '#246b94'
red = '#b64836'
paper = '#fffaed'
orange = '#d7832a'
sky = '#e4f2f1'
white = '#fffdf7'
gold = '#f5dfac'
lightly = '#d7e5df'
fontpath = '/usr/share/fonts/truetype/dejavu/DejaVuSans'
fonts = {}

def ff(s, b=False):
    k = (s, b)
    if k not in fonts:
        fonts[k] = ImageFont.truetype(fontpath + ('-Bold' if b else '') + '.ttf', s)
    return fonts[k]

def txt(x, y, s, fs=42, color=navy, b=False, a='lm'):
    d.text((x, y), s, font=ff(fs, b), fill=color, anchor=a, stroke_width=0)

def line(points, fill=navy, w=5):
    d.line(points, fill=fill, width=w, joint='curve')

def rect(box, fill=white, outline=navy, w=3, r=0):
    if r:
        d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=w)
    else:
        d.rectangle(box, fill=fill, outline=outline, width=w)

def circ(x, y, r, fill=white, outline=navy, w=3):
    d.ellipse((x - r, y - r, x + r, y + r), fill=fill, outline=outline, width=w)

def arr(x, y, X, Y, c=navy, width=9, h=25):
    dx, dy = (X - x, Y - y)
    n = math.hypot(dx, dy)
    ux, uy = (dx / n, dy / n)
    line([(x, y), (X - 0.8 * h * ux, Y - 0.8 * h * uy)], c, width)
    d.polygon([(X, Y), (X - h * ux - 0.44 * h * uy, Y - h * uy + 0.44 * h * ux), (X - h * ux + 0.44 * h * uy, Y - h * uy - 0.44 * h * ux)], fill=c)

def dash(x, y, X, Y, c=muted, width=3, ds=13):
    dx, dy = (X - x, Y - y)
    n = math.hypot(dx, dy)
    if not n:
        return
    for q in range(0, int(n), 2 * ds):
        e = min(q + ds, n)
        line([(x + q * dx / n, y + q * dy / n), (x + e * dx / n, y + e * dy / n)], c, width)

def ref(x, y, n, label, c):
    line([(x, y), (x + n, y)], c, 9)
    line([(x, y - 13), (x, y + 13)], c, 5)
    line([(x + n, y - 13), (x + n, y + 13)], c, 5)
    txt(x + n + 25, y, label, 38, c, True)

def title(t):
    global im, d
    im = Image.new('RGB', (1600, 900), paper)
    d = ImageDraw.Draw(im)
    txt(63, 68, t, 58, navy, True)
    line([(64, 120), (1536, 120)], teal, 4)

def bot(a, b=None):
    rect((54, 751, 1545, 864), sky, None, 0, 20)
    txt(88, 807, a, 41, navy, True)
    if b:
        txt(1512, 807, b, 40, teal, True, 'rm')

def field(output):
    title('Zwei Feldbeiträge am selben Punkt')
    o = (335, 661)
    k = 109
    X = o[0] + 3 * k
    Y = o[1] - 4 * k
    for j in range(4):
        line([(o[0] + j * k, Y), (o[0] + j * k, o[1])], lightly, 2)
    for j in range(5):
        line([(o[0], o[1] - j * k), (X, o[1] - j * k)], lightly, 2)
    dash(o[0], Y, X, Y, muted, 3)
    dash(X, Y, X, o[1], muted, 3)
    arr(*o, X, o[1], blue, 12, 31)
    arr(*o, o[0], Y, red, 12, 31)
    arr(*o, X, Y, teal, 12, 33)
    circ(*o, 9, navy, None, 0)
    txt(301, 688, 'P', 50, navy, True, 'mm')
    txt(487, 706, '3 N/C', 45, blue, True, 'mm')
    txt(300, 440, '4 N/C', 44, red, True, 'rm')
    txt(534, 350, '5 N/C', 42, teal, True, 'rm')
    rect((881, 206, 1511, 662), white, lightly, 3, 22)
    txt(929, 279, 'Feldstärke in P', 48, navy, True)
    txt(929, 371, 'Beide Beiträge stehen', 39)
    txt(929, 427, 'senkrecht aufeinander.', 39)
    ref(930, 523, k, '1 N/C', teal)
    txt(929, 592, 'Gleicher Pfeilmaßstab', 34)
    bot('Betrag der Summe', '√(3² + 4²) N/C = 5 N/C')
    im.save(output, optimize=True)
