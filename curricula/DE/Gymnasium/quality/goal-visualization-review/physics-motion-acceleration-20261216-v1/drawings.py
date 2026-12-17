"""Render the signed velocity diagram using Lato and rsvg-convert."""
from pathlib import Path
import subprocess
from html import escape

HERE = Path(__file__).resolve().parent
GOAL = '19872eeb-cfb0-5251-9a54-faaccb780fe1'
INK, TEAL, BLUE, GOLD = '#142f49', '#046859', '#2154a4', '#994611'
WHITE, SKY, LINE = '#ffffff', '#f0f7ff', '#d2e1ec'
TITLE = 'Zwei Messpunkte, zwei mögliche Fahrten'
ALT = ('Beide möglichen Fahrten führen nach links. Nach rechts ist die positive Richtung. '
       'Gemessen sind −6 m/s bei 1 s und −2 m/s bei 3 s. Im Zeit-Geschwindigkeits-Diagramm '
       'zeigt die blaue Gerade bei 2 s den Wert −4 m/s, die gestrichelte Kurve −5 m/s. '
       'Bei der Geraden bleibt die Beschleunigung gleich, bei der Kurve nimmt sie zu. '
       'Beide Male beträgt sie im Mittel +2 m/s² und das Tempo sinkt von 6 auf 2 m/s.')


def draw():
    elements = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" '
        'xml:lang="de" role="img" aria-labelledby="title description">',
        f'<title id="title">{escape(TITLE)}</title>',
        f'<desc id="description">{escape(ALT)}</desc>',
        '<g font-family="Lato" fill="#142f49">',
    ]
    add = elements.append

    def rect(x, y, w, h, color, radius=0):
        add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{color}"/>')

    def label(x, y, s, size=44, color=INK, anchor='start', weight=700):
        add(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
            f'font-weight="{weight}" fill="{color}">{escape(s)}</text>')

    def line(x1, y1, x2, y2, color, width=5, dash='none'):
        add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" '
            f'stroke-width="{width}" stroke-dasharray="{dash}" stroke-linecap="round"/>')

    def x(t):
        return 132 + 252 * t

    def y(v):
        return 264 - 72 * v

    def legend(top, color, bg, speed, change, dashed=False):
        rect(1012, top, 532, 246, bg, 32)
        line(1056, top + 55, 1134, top + 55, color, 11, '19 17' if dashed else 'none')
        label(1172, top + 71, f'−{speed} m/s bei 2 s', 48, color)
        label(1054, top + 149, 'Die Beschleunigung', 44, weight=500)
        label(1054, top + 205, change, 44)

    rect(0, 0, 1600, 900, WHITE)
    label(60, 76, TITLE, 66)
    label(62, 137, 'Der Wagen fährt nach links. Die positive Richtung zeigt nach rechts.', 46, weight=500)
    label(60, 192, 'Geschwindigkeit v in m/s', 40)
    label(962, 192, 'Zeit t in s', 40, anchor='end')
    for t in (1, 2, 3):
        line(x(t), y(0), x(t), 719, LINE, 4)
        label(x(t), 242, str(t), anchor='middle')
    for v in range(-1, -7, -1):
        line(x(0), y(v), 952, y(v), LINE, 4)
        label(105, y(v) + 15, f'−{abs(v)}', anchor='end')
    line(x(0), y(0), 948, y(0), INK, 6)
    line(x(0), 720, x(0), 231, INK, 6)
    add('<path d="M116 239L132 211L148 239Z M940 248L968 264L940 280Z"/>')
    label(105, y(0) + 15, '0', anchor='end')

    # For 1 <= t <= 3 let u = (t-1)/2. In SI units the two velocities are
    # -6 + 4u and -6 + (4u + 8u^3)/3. A cubic Bezier with equally spaced
    # time controls has velocity controls -6, -50/9, -46/9, -2 respectively.
    line(x(1), y(-6), x(3), y(-2), BLUE, 11)
    add(f'<path d="M{x(1)} {y(-6)} C{x(1)+168} {y(-6)-32} '
        f'{x(3)-168} {y(-6)-64} {x(3)} {y(-2)}" fill="none" stroke="{GOLD}" '
        'stroke-width="11" stroke-linecap="round" stroke-dasharray="23 20"/>')
    for t, v in [(1, -6), (3, -2)]:
        add(f'<circle cx="{x(t)}" cy="{y(v)}" r="18" fill="{INK}" stroke="{WHITE}" stroke-width="5"/>')
    legend(190, BLUE, SKY, 4, 'bleibt gleich.')
    legend(467, GOLD, '#fff1df', 5, 'nimmt zu.', dashed=True)

    rect(48, 746, 1504, 134, '#e3f5ef', 30)
    label(800, 801, 'Bei beiden Fahrten beträgt die mittlere Beschleunigung +2 m/s².', 48, TEAL, 'middle')
    label(800, 858, 'Das Tempo sinkt von 6 m/s auf 2 m/s.', 46, TEAL, 'middle')
    add('</g></svg>')
    path = HERE / 'svg' / 'mean-acceleration.svg'
    path.parent.mkdir(exist_ok=True)
    path.write_text('\n'.join(elements) + '\n', encoding='utf-8')
    subprocess.run(['rsvg-convert', str(path), '-o', str(HERE / f'{GOAL}.png')], check=True)


if __name__ == '__main__':
    draw()
