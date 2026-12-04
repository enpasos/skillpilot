"""Exact pedagogical plot. SVG authored from coordinate transform; Chromium rasterization."""
from pathlib import Path
import subprocess, os
p=Path(__file__).parent
a=['''<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
<rect width="1600" height="900" rx="28" fill="#e9f3ef"/>
<rect x="35" y="34" width="1530" height="832" rx="36" fill="#e8f4fc" stroke="#304c63" stroke-width="5"/>
<rect x="63" y="62" width="1474" height="76" rx="24" fill="#244968"/>
<circle cx="102" cy="100" r="8" fill="#9fd9c5"/><circle cx="130" cy="100" r="8" fill="#f6d18b"/><circle cx="158" cy="100" r="8" fill="#cfddeb"/>
<g font-family="DejaVu Sans" fill="#18334a">
<text x="190" y="112" font-size="32" font-weight="bold" fill="#fff">Einstellungen zum Untersuchungsziel</text>
<rect x="65" y="156" width="714" height="656" rx="28" fill="#fff" stroke="#9eb9ce" stroke-width="3"/>
<text x="105" y="211" font-size="34" font-weight="bold">Einstellungen</text>
<rect x="100" y="240" width="644" height="94" rx="18" fill="#edf5fc"/>
<text x="125" y="273" font-size="30" fill="#395a75">Eingabe</text>
<text x="125" y="312" font-size="33" font-weight="bold">f(x) = 0,5x² − 2</text>
<rect x="100" y="352" width="644" height="94" rx="18" fill="#edf5fc"/>
<text x="125" y="385" font-size="30" fill="#395a75">Fenster x</text>
<text x="125" y="424" font-size="33" font-weight="bold">−4 bis 4</text>
<rect x="100" y="464" width="644" height="94" rx="18" fill="#edf5fc"/>
<text x="125" y="497" font-size="30" fill="#395a75">Fenster y</text>
<text x="125" y="536" font-size="33" font-weight="bold">−3 bis 6</text>
<rect x="100" y="576" width="644" height="94" rx="18" fill="#edf5fc"/>
<text x="125" y="609" font-size="30" fill="#395a75">Gitterschritt</text>
<text x="125" y="648" font-size="33" font-weight="bold">1 auf beiden Achsen</text>
<rect x="100" y="694" width="644" height="92" rx="18" fill="#e3f3e8"/>
<path d="M124 738 L139 753 L167 721" fill="none" stroke="#27794b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
<text x="185" y="735" font-size="26" font-weight="bold" fill="#205b39">Ziel: Tiefsten Punkt erkennen</text>
<text x="185" y="766" font-size="25" fill="#205b39">Fenster und Raster passen.</text>
<rect x="805" y="156" width="730" height="656" rx="28" fill="#fff" stroke="#9eb9ce" stroke-width="3"/>
<text x="1499" y="196" text-anchor="end" font-size="30" font-weight="bold">Graph</text>
''']
# Scale exactly 60px/unit, range x[-4,4], y[-3,6].
X=lambda x: 1174+60*x
Y=lambda y: 570-60*y
# visible plot 934..1414 y210..750. axis labels outside to avoid data collisions.
a+=['<g stroke="#c6d7e4" stroke-width="2">']
for x in range(-4,5): a+=[f'<path d="M{X(x)} {Y(6)} V{Y(-3)}"/>']
for y in range(-3,7): a+=[f'<path d="M{X(-4)} {Y(y)} H{X(4)}"/>']
a+=['</g><g stroke="#34536b" stroke-width="3">',f'<path d="M{X(-4)} {Y(0)} H{X(4)} M{X(0)} {Y(-3)} V{Y(6)}"/>','</g>']
for x in range(-4,5):
    a += [f'<text x="{X(x)}" y="787" text-anchor="middle" font-size="30">{str(x).replace("-", "−")}</text>']
for y in range(-3,7):
    a += [f'<text x="915" y="{Y(y)+8}" text-anchor="end" font-size="30">{str(y).replace("-", "−")}</text>']
a += ['<text x="1450" y="787" font-size="27" font-weight="bold">x</text>','<text x="858" y="218" font-size="27" font-weight="bold">y</text>']
# An exact quadratic Bézier: endpoint heights 6, control ordinate -10;
# quadratic interpolation at midpoint yields -2; linear x.
a += [f'<path d="M{X(-4)} {Y(6)} Q{X(0)} {Y(-10)} {X(4)} {Y(6)}" fill="none" stroke="#1972b8" stroke-width="5" stroke-linecap="round"/>','</g></svg>']
svg='\n'.join(a)
(p/'repo-native-geometry-v1.svg').write_text(svg)
subprocess.run([os.environ["CHROMIUM"], "--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1600,900", "--screenshot="+str(p/"879f9c84-d6fb-58c3-b219-696e0070d67f.png"), (p/"repo-native-geometry-v1.svg").resolve().as_uri()],check=True)
