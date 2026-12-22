"""Draw two electricity examples. Render with rsvg-convert and the Lato font."""
from html import escape
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
RESISTANCE = '14fc5a25-0c9b-510f-8bdc-b3ec14704d07'
DISCHARGE = '6d9cfc4f-2464-5ca6-9e50-361fa4cf658e'
INK, BLUE, TEAL, GOLD = '#142f49', '#2154a4', '#046859', '#994611'
WHITE, SKY, MINT, SAND, GRID = '#ffffff', '#f0f7ff', '#e3f5ef', '#fff1df', '#c4d6e5'


class Diagram:
    def __init__(self, title, caption, alt):
        self.items = [
            '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" '
            'xml:lang="de" role="img" aria-labelledby="title description">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="description">{escape(alt)}</desc>',
            '<g font-family="Lato" fill="#142f49">',
            '<rect width="1600" height="900" fill="white"/>',
        ]
        self.text(56, 83, title, 66)
        self.text(58, 148, caption, 46, weight=500)

    def text(self, x, y, s, size=48, color=INK, anchor='start', weight=700):
        self.items.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
                          f'font-weight="{weight}" fill="{color}">{escape(s)}</text>')

    def box(self, x, y, w, h, color):
        self.items.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="30" fill="{color}"/>')

    def line(self, x1, y1, x2, y2, color=INK, width=8):
        self.items.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" '
                          f'stroke-width="{width}" stroke-linecap="round"/>')

    def dot(self, x, y, radius=14, fill=INK, stroke='none', width=0):
        self.items.append(f'<circle cx="{x}" cy="{y}" r="{radius}" fill="{fill}" '
                          f'stroke="{stroke}" stroke-width="{width}"/>')

    def write(self, name, goal_id, output):
        path = HERE / 'svg' / f'{name}.svg'
        path.parent.mkdir(exist_ok=True)
        path.write_text('\n'.join(self.items + ['</g></svg>']) + '\n', encoding='utf-8')
        subprocess.run(['rsvg-convert', str(path), '-o', str(output / f'{goal_id}.png')], check=True)


def resistance():
    d = Diagram('Zwei Messwerte für ein Bauteil',
                'Beide Messgeräte sind ideal. Wir lesen sie gleichzeitig ab.',
                'Schaltbild mit idealen Messgeräten. Das Voltmeter liegt parallel zum Bauteil '
                'und zeigt 5,0 Volt. Das Amperemeter in Reihe misst gleichzeitig 0,25 Ampere. '
                'Teilt man 5,0 Volt durch 0,25 Ampere, erhält man für diesen Messpunkt 20 Ohm.')
    # The long positive plate is on the left. The ideal voltmeter draws zero current.
    d.line(122, 300, 872, 300)
    d.line(122, 300, 122, 641)
    d.line(872, 300, 872, 641)
    d.line(122, 641, 456, 641)
    d.line(486, 641, 872, 641)
    d.line(456, 580, 456, 702)
    d.line(486, 610, 486, 672, width=14)
    d.text(391, 604, '+', 54)
    d.text(517, 604, '−', 54)
    d.items.append('<rect x="348" y="257" width="246" height="86" fill="white" '
                   'stroke="#142f49" stroke-width="9"/>')
    d.text(471, 316, 'Bauteil', 46, anchor='middle')
    for x in (259, 683):
        d.line(x, 300, x, 466)
        d.dot(x, 300)
    d.line(259, 466, 683, 466)
    for x, y, letter, color, bg in [(471, 466, 'V', BLUE, SKY), (872, 466, 'A', GOLD, SAND)]:
        d.dot(x, y, 65, bg, color, 9)
        d.text(x, y + 23, letter, 66, color, 'middle')
    d.box(1001, 202, 548, 236, SKY)
    d.text(1042, 266, 'Spannung', 48, BLUE)
    d.text(1042, 320, 'am Bauteil', 44, weight=500)
    d.text(1042, 403, '5,0 V', 72, BLUE)
    d.box(1001, 469, 548, 236, SAND)
    d.text(1042, 533, 'Stromstärke', 48, GOLD)
    d.text(1042, 587, 'durch das Bauteil', 44, weight=500)
    d.text(1042, 670, '0,25 A', 72, GOLD)
    d.box(48, 738, 1504, 140, MINT)
    d.text(95, 801, 'Widerstand an diesem', 46, TEAL)
    d.text(95, 855, 'Messpunkt', 46, TEAL)
    d.text(767, 830, 'R =', 62, TEAL)
    d.text(1023, 796, '5,0 V', 50, TEAL, 'middle')
    d.line(913, 810, 1133, 810, TEAL, 5)
    d.text(1023, 861, '0,25 A', 50, TEAL, 'middle')
    d.text(1176, 830, '= 20 Ω', 62, TEAL)
    return d


def discharge():
    d = Diagram('Wie viel Ladung verliert die Kondensatorplatte?',
                'Beim Entladen zählen wir Strom zur positiven Platte hin positiv.',
                'Strom zur positiven Platte zählt positiv. Bei 0, 3, 6 und 9 Sekunden misst man '
                'der Reihe nach minus 8, minus 4, minus 2 und minus 1 Milliampere. Gerade Strecken '
                'verbinden die Messpunkte. Das markierte Trapez zwischen 3 und 6 Sekunden liegt '
                'unter der Zeitachse. Die Ladung der Platte nimmt in diesen drei Sekunden um etwa '
                '9 Millicoulomb ab.')

    def point(t, current):
        return 143 + 84 * t, 300 - 56 * current

    # Charge transfer on [3, 6] s from the linear interpolant only.
    readings = [(0, -8), (3, -4), (6, -2), (9, -1)]
    corners = [(3, 0), (6, 0), readings[2], readings[1]]
    vertices = ' '.join(f'{x},{y}' for x, y in (point(*p) for p in corners))
    d.items.append(f'<polygon points="{vertices}" fill="#ffdb9c"/>')
    d.text(58, 211, 'Stromstärke I in mA', 42)
    d.text(955, 211, 'Zeit t in s', 42, anchor='end')
    for t, i in readings[1:]:
        d.line(*point(t, 0), *point(t, -8), GRID, 4)
        d.text(point(t, 0)[0], 275, str(t), 44, anchor='middle')
    for i in (-1, -2, -4, -6, -8):
        d.line(*point(0, i), 940, point(0, i)[1], GRID, 4)
        d.text(106, point(0, i)[1] + 15, f'−{abs(i)}', 44, anchor='end')
    d.line(143, 779, 143, 250, width=6)
    d.line(143, 300, 944, 300, width=6)
    d.items.append('<path d="M127 253L143 225L159 253Z M934 284L962 300L934 316Z"/>')
    d.text(106, 315, '0', 44, anchor='end')
    for t, i in readings[1:3]:
        d.line(*point(t, 0), *point(t, i), GOLD, 7)
    for a, b in zip(readings, readings[1:]):
        d.line(*point(*a), *point(*b), BLUE, 10)
    for p in readings:
        d.dot(*point(*p), 17, INK, WHITE, 5)
    d.box(1001, 205, 548, 227, SKY)
    d.text(1037, 268, 'Näherung', 48, BLUE)
    d.text(1037, 338, 'Wir verbinden die', 44, weight=500)
    d.text(1037, 393, 'Messpunkte geradlinig.', 44, weight=500)
    d.box(1001, 458, 548, 285, SAND)
    d.text(1037, 521, 'Von 3 s bis 6 s', 48, GOLD)
    d.text(1037, 588, 'Im Mittel etwa −3 mA', 46)
    d.text(1037, 651, 'für 3 s', 46)
    d.text(1037, 713, 'ΔQ ≈ −9 mC', 54, GOLD)
    d.box(48, 787, 1504, 95, MINT)
    d.text(800, 852, 'In diesen drei Sekunden verliert die Platte etwa 9 mC.', 50, TEAL, 'middle')
    return d


if __name__ == '__main__':
    output = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE
    resistance().write('resistance-pairs', RESISTANCE, output)
    discharge().write('discharge-record', DISCHARGE, output)
