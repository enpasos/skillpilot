"""Reproduce the two scaled teaching diagrams using Lato and rsvg-convert."""
from pathlib import Path
import subprocess
from html import escape

HERE = Path(__file__).parent
INK, TEAL, BLUE, GOLD = '#142f49', '#046859', '#2154a4', '#994611'
WHITE, SKY, LINE = '#ffffff', '#f0f7ff', '#d2e1ec'


def draw(limits):
    elements = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="960" viewBox="0 0 1440 960">',
        '<g font-family="Lato" fill="#142f49">',
    ]
    add = elements.append

    def rect(x, y, w, h, color, radius=0):
        add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{color}"/>')

    def label(x, y, s, size=34, color=INK, anchor='start', weight=700):
        add(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
            f'font-weight="{weight}" fill="{color}">{escape(s)}</text>')

    def line(x1, y1, x2, y2, color, width=4, dash='none'):
        add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" '
            f'stroke-width="{width}" stroke-dasharray="{dash}" stroke-linecap="round"/>')

    def dot(x, y, color, r=12, border=WHITE):
        add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}" stroke="{border}" stroke-width="4"/>')

    def x(t):
        return 132 + (220 if limits else 200) * t

    def y(p):
        return 728 - (64 if limits else 16) * p

    def result(top, color, bg, title, first, second, dashed=False):
        rect(945, top, 445, 222, bg, 32)
        if not limits and color == GOLD:
            dot(1016, top + 50, GOLD, 14)
        else:
            line(982, top + 50, 1050, top + 50, color, 9, '17 15' if dashed else 'none')
        label(1074, top + 62, title, 36, color)
        label(980, top + 132, first, 40)
        label(980, top + 185, second, 33, INK, 'start', 500)

    rect(0, 0, 1440, 960, WHITE)
    title = 'Wie schnell kann der Wagen sein?' if limits else 'Wann erreicht der Wagen die 30-cm-Marke?'
    label(64, 86, title, 58)
    subtitle = ('Bei gleichförmiger Fahrt muss eine Gerade alle drei Messbereiche treffen.'
                if limits else 'Wir messen bis 20 cm. Den Rest des Videos heben wir für die Kontrolle auf.')
    label(66, 149, subtitle, 37, INK, 'start', 500)
    label(64, 218, 'Ort in cm', 32)
    for t in range(1, 4):
        line(x(t), 250, x(t), y(0), LINE, 3)
        label(x(t), 773, str(t), 32, INK, 'middle')
    for p in ([1, 2, 3, 4, 5, 6, 7] if limits else [10, 20, 30]):
        line(x(0), y(p), 886, y(p), LINE, 3)
        label(99, y(p) + 10, str(p), 32, INK, 'end')
    line(x(0), y(0), 890, y(0), INK, 5)
    line(x(0), y(0), x(0), 246, INK, 5)
    add('<path d="M118 254L132 229L146 254Z M882 714L907 728L882 742Z"/>')
    label(99, 745, '0', 32, INK, 'end')
    label(902, 821, 'Zeit in s', 32, INK, 'end')
    if limits:
        for t in [1, 2, 3]:
            high, low = y(2 * t + 1), y(2 * t - 1)
            rect(x(t) - 13, high, 26, low - high, '#b4e1d6')
            for pos in [high, low]:
                line(x(t) - 23, pos, x(t) + 23, pos, TEAL, 6)
        for rate, color in [(1, BLUE), (3, GOLD)]:
            a, b = 4 - rate, 4 + rate
            line(x(1), y(a), x(3), y(b), color, 9, '22 17' if rate == 3 else 'none')
            for t, pos in [(1, a), (3, b)]:
                dot(x(t), y(pos), color)
        label(157, 307, 'Messbereich', 32, TEAL)
        line(239, 326, 239, y(2), TEAL, 4)
        line(239, y(2), x(1) - 24, y(2), TEAL, 4)
        result(233, BLUE, SKY, 'Flachste Gerade', 'Von 3 auf 5 cm', '2 cm in 2 s → 1 cm/s')
        result(489, GOLD, '#fff1df', 'Steilste Gerade', 'Von 1 auf 7 cm', '6 cm in 2 s → 3 cm/s', True)
        conclusion = 'Jede Geschwindigkeit von 1 bis 3 cm/s passt zu diesen Messungen.'
    else:
        line(x(0), y(0), x(2), y(20), BLUE, 9)
        line(x(2), y(20), x(3), y(30), BLUE, 9, '18 17')
        for t in [0, 1, 2]:
            dot(x(t), y(t * 10), BLUE)
        dot(x(3), y(30), WHITE, 13, BLUE)
        line(x(3.4), y(30), x(3.4), y(0), GOLD, 5, '8 14')
        dot(x(3.4), y(30), GOLD, 14)
        label(x(3.4), 773, '3,4', 32, GOLD, 'middle')
        label(202, 393, 'Messpunkte', 32, BLUE)
        line(303, 414, x(1) - 3, y(10) - 28, BLUE, 4)
        result(233, BLUE, SKY, 'Vorhersage', 'Nach 3,0 s', 'Bei konstant 10 cm/s', True)
        result(489, GOLD, '#fff1df', 'Kontrolle', 'Nach 3,4 s', 'Im Video 0,4 s später')
        conclusion = 'Die Abweichung von 0,4 s liegt hier innerhalb der Toleranz von ±0,5 s.'
    rect(48, 849, 1344, 92, '#e3f5ef', 27)
    label(720, 909, conclusion, 38, TEAL, 'middle')
    add('</g></svg>')
    name = 'limits' if limits else 'prediction'
    path = HERE / 'svg' / f'{name}.svg'
    path.parent.mkdir(exist_ok=True)
    path.write_text('\n'.join(elements) + '\n', encoding='utf-8')
    subprocess.run(['rsvg-convert', str(path), '-o', f'{name}.png'], check=True)


if __name__ == '__main__':
    draw(False)
    draw(True)
