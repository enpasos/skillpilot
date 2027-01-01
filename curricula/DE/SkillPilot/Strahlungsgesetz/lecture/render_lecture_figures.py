"""Draws the 18 pictures of the lecture "Planck's radiation law" as SVG, in German and in English.

    python3 render_lecture_figures.py [name ...]

Curves, counts and positions are computed from the formulas of the lecture. The solar spectrum comes from
solar-10THz.csv. Needs the font Lato and matplotlib. The letters are drawn as paths, so that every reader sees the same
picture without the font.
"""
import io
import sys
from pathlib import Path

import matplotlib as mpl
mpl.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Circle, Polygon, Rectangle, Wedge

HERE = Path(__file__).resolve().parent
OUT = HERE / "figures"
SOLAR_BANDS = HERE / "solar-10THz.csv"
RIGHTS = "enpasos - Enterprise Patterns & Solutions GmbH, CC BY 4.0"
H, K, C = 6.62607015e-34, 1.380649e-23, 299792458
WIEN = 2.82143937  # position of the maximum of x³/(eˣ−1)
INK, GREY, GRID = "#173651", "#455f76", "#cfdee4"
TEAL, ORANGE, VIOLET = "#00796f", "#b44c1f", "#594b99"
LIGHT, PEACH, PALE = "#ccece6", "#fbe3d3", "#f2f6f7"
mpl.rcParams.update({
    "font.family": "Lato", "font.size": 13, "text.color": INK,
    "xtick.color": GREY, "ytick.color": GREY, "axes.labelcolor": INK,
    "axes.spines.top": False, "axes.spines.right": False, "axes.edgecolor": GREY,
    "axes.axisbelow": True, "lines.solid_capstyle": "round", "lines.linewidth": 2.6,
    "legend.frameon": False, "svg.hashsalt": "planck", "svg.fonttype": "path",
})
L = "de"
FIGURES = {}


def figure(name):
    def deco(fn):
        FIGURES[name] = fn
        return fn
    return deco


def t(de, en):
    return de if L == "de" else en


def num(s):
    """A decimal number, written with a point in this file."""
    return s.replace(".", ",") if L == "de" else s


def canvas(height):
    fig = plt.figure(figsize=(9, height/100))
    ax = fig.add_axes((0, 0, 1, 1), xlim=(0, 900), ylim=(0, height))
    ax.axis("off")
    return ax


def label(ax, x, y, text, col=INK, size=13, bold=True, **kw):
    ax.text(x, y, text, color=col, ha="center", va="center",
            fontsize=size, weight="bold" if bold else "normal", **kw)


def spectrum(f, temp=1000, classical=False):
    """Energy in µJ per m³ and THz at a frequency given in THz."""
    f = f*1e12
    energy = K*temp if classical else H*f/np.expm1(H*f/(K*temp))
    return 8*np.pi*f**2/C**3*energy*1e18


def peak_of(temp):
    """Frequency of the maximum in THz."""
    return WIEN*K*temp/H*1e-12


# --- Chapters 1 to 9 --------------------------------------------------------------------------------------------------

def thermal_curves(classic):
    xmax, ymax, step = (150, 12, 25) if classic else (250, 25, 50)
    fig, ax = plt.subplots(figsize=(9, 3.65))
    fig.subplots_adjust(left=.062, right=.97, top=.83, bottom=.2)
    ax.set(xlim=(0, xmax), ylim=(0, ymax), xticks=np.arange(0, xmax+1, step),
           yticks=np.linspace(0, ymax, 5 if classic else 6))
    ax.grid(axis="y", color=GRID)
    fig.text(.01, .925, t("Energiedichte in µJ / (m³ THz)", "Energy density in µJ / (m³ THz)"), weight="bold")
    ax.set_xlabel(t("Frequenz in THz", "Frequency in THz"), loc="right", weight="bold")
    f = np.linspace(.001, xmax, 501)
    if classic:
        ax.plot(f, spectrum(f, classical=True), "--", color=ORANGE, label="Rayleigh-Jeans")
        ax.text(36, 11, t("wächst weiter", "keeps rising"), color=ORANGE)
    else:
        band = np.linspace(50, 60, 25)
        ax.fill_between(band, spectrum(band), color="#8cd8c8")
        ax.annotate(t("50 bis 60 THz", "50 to 60 THz"), (55, 3.5), (86, 1.1), color=TEAL,
                    arrowprops={"arrowstyle": "-", "color": TEAL})
    for temp, color in [(1000, TEAL)] if classic else [(1000, TEAL), (1200, VIOLET), (1400, ORANGE)]:
        ax.plot(f, spectrum(f, temp), color=color, label=f"Planck · {temp} K" if classic else f"{temp} K")
        ax.scatter(peak_of(temp), spectrum(peak_of(temp), temp), color=color, s=42, zorder=4)
    fig.legend(loc="upper right", ncol=3, bbox_to_anchor=(.995, 1.005),
               columnspacing=1.5, handlelength=1.7, handletextpad=.5, labelcolor="linecolor")


@figure("spectrum")
def _():
    thermal_curves(classic=False)


@figure("modes")
def _():
    ax = canvas(220)
    for x, name, count in [(148, t("Saite", "String"), "2"), (450, t("Membran", "Membrane"), "(2, 1)"),
                           (750, t("Hohlraum", "Cavity"), "(2, 1, 1)")]:
        label(ax, x, 203, name, size=15)
        label(ax, x, 17, count+t(" Halbwellen", " half waves"), GREY, bold=False)
    ax.vlines([300, 600], 10, 210, GRID)
    ax.hlines(108, 24, 272, GREY)
    for i, (col, bg, sign) in enumerate([(TEAL, LIGHT, "+"), (ORANGE, PEACH, "−")]):
        x = np.arange(125)
        y = 108+(-1)**i*49*np.sin(x*np.pi/124)
        ax.fill_between(x+24+124*i, 108, y, color=bg)
        ax.plot(x+24+124*i, y, color=col)
        a = 338+i*112
        ax.add_patch(Rectangle((a, 52), 112, 112, fc=bg, ec=INK, lw=1.6))
        label(ax, a+56, 108, sign, col, 24)
        a = 635+i*92
        ax.add_patch(Rectangle((a, 49), 92, 87, fc=bg, ec=INK, lw=1.6))
        ax.add_patch(Polygon([(a, 136), (a+45, 172), (a+137, 172), (a+92, 136)], fc=bg, ec=INK, lw=1.6))
        label(ax, a+46, 108, sign, col, 23, bbox=dict(fc=bg, ec="none", pad=0))
    ax.scatter([24, 148, 272], [108]*3, color=INK, zorder=4)
    ax.plot([819, 864, 864], [49, 85, 172], color=INK, lw=1.6)
    ax.plot([635, 680, 864], [49, 85, 85], color=GREY, lw=1.1, ls="--")
    ax.plot([680, 680], [85, 172], color=GREY, lw=1.1, ls="--")
    ax.plot([727, 772], [49, 85], color=GREY, lw=1.2, ls="--")
    ax.plot([772, 772], [85, 172], color=GREY, lw=1.2, ls="--")


@figure("projection")
def _():
    """The projection of an edge, and the similar triangle of the numbers of half waves."""
    ax = canvas(194)
    ax.vlines([300, 600], 7, 188, GRID, lw=1.2)
    for x, title in [(150, t("Eine laufende Welle", "A traveling wave")),
                     (450, t("Projektion der x-Kante", "Projection of the x edge")),
                     (750, t("Halbwellen zählen", "Counting half waves"))]:
        label(ax, x, 179, title, size=14)

    def line(*points, color=INK, width=2, style="-"):
        ax.plot(*np.transpose(points), color=color, lw=width, ls=style)

    # Snapshot of cos(π(2x + y)/L). Each line joins the places of largest or smallest displacement.
    x, y, side = 52, 33, 124
    ax.add_patch(Rectangle((x, y), side, side, ec=INK, fc="#f7fafb", lw=1.4))
    for i, col in enumerate([TEAL, ORANGE, TEAL, ORANGE]):
        # 2x + y = i L. Two of the lines only touch the square at its corners.
        lo, hi = max(0, i-2)*side-10, min(1, i)*side+10
        line((x+(i*side-lo)/2, y+lo), (x+(i*side-hi)/2, y+hi), color=col, style=(0, (3, 2)) if i % 2 else "-")
    ax.annotate("", (x+side+23, y+side/2+11.5), (x, y), arrowprops=dict(arrowstyle="-|>", color=VIOLET, lw=2.3))
    for i, col in enumerate([TEAL, ORANGE, TEAL]):
        ax.scatter(x+i*side/2, y, s=34, color=col, zorder=5)
    ax.scatter(x, y+side, s=34, color=ORANGE, zorder=5)
    label(ax, x+side/2, 12, t("x-Kante L", "x edge L"), GREY)
    label(ax, x-25, y+side/2, t("y-Kante L", "y edge L"), GREY, rotation=90)
    for yy, name, col, style in [(122, t("Berg", "Crest"), TEAL, "-"), (92, t("Tal", "Trough"), ORANGE, "--")]:
        line((207, yy), (t(237, 231), yy), color=col, style=style)
        label(ax, 265, yy, name, col)

    # The direction (2,1) and the direction perpendicular to it.
    d = np.array([2, 1])/np.sqrt(5)
    normal = np.array([-d[1], d[0]])
    angle = np.degrees(np.arctan(.5))
    for x0 in (x, 335, 635):
        ax.add_patch(Wedge((x0, 33), 32, 0, angle, fc="#e7e2f5", ec="none"))
        label(ax, x0+43, 43, "α", VIOLET, 13)

    o, end = np.array([335, 33]), np.array([565, 33])
    p = o+d*np.dot(end-o, d)
    line(o, end)
    line(end, p, color=GREY, width=1.6, style="--")
    line(p-12*d, p-12*d-12*normal, p-12*normal, color=GREY, width=1.4)
    ax.annotate("", p+38*d, o, arrowprops=dict(arrowstyle="-|>", color=VIOLET, lw=2.3))
    for s, col in [(0, TEAL), (.5, ORANGE), (1, TEAL)]:
        ax.scatter(*(o+s*(p-o)), s=38, color=col, zorder=5)
    for s in (.25, .75):
        label(ax, *(o+s*(p-o)+17*normal), "λ/2", VIOLET, 14, rotation=angle)
    label(ax, 450, 12, t("x-Kante L", "x edge L"))

    line((635, 33), (855, 33), (855, 143))
    line((843, 33), (843, 45), (855, 45), color=GREY, width=1.4)
    ax.annotate("", (855, 143), (635, 33), arrowprops=dict(arrowstyle="-|>", color=VIOLET, lw=2.3))
    label(ax, 745, 12, "2", size=14)
    label(ax, 874, 88, "1", size=14)
    label(ax, 738, 104, "r = 2L/λ", VIOLET, 14, rotation=angle)


@figure("spherical-shell")
def _():
    """From a point in the lattice of half waves by way of the octant to the thin shell."""
    ax = canvas(273)
    ax.vlines([300, 600], 10, 265, GRID, lw=1.2)
    for x, name in [(150, t("Ein Gitterpunkt", "A lattice point")),
                    (450, t("Ein Achtel der Kugel", "One eighth of the sphere")),
                    (750, t("Schnitt durch die Schale", "Cut through the shell"))]:
        label(ax, x, 256, name, size=14)

    # Parallel projection of the three axes onto the plane of the drawing.
    phi, theta = np.radians([20, 33])
    ex = np.array([np.cos(theta), -np.sin(theta)*np.sin(phi)])
    ey = np.array([-np.sin(theta), -np.cos(theta)*np.sin(phi)])
    ez = np.array([0, np.cos(phi)])
    basis = [ex, ey, ez]
    o = np.array([121, 112])
    step = 49
    start = o.copy()
    for vec, n in zip(basis, [2, 1, 1]):
        end = start+step*n*vec
        ax.plot(*np.transpose([start, end]), lw=2, color=GREY, ls="--")
        start = end
    for a, length, name in zip(basis, [3.05, 2.95, 2.1], ["x", "y", "z"]):
        end = o+step*length*a
        ax.annotate("", end, o, arrowprops=dict(arrowstyle="->", color=GREY, lw=1.3))
        label(ax, *(end+13*a), name, GREY, 12, False)
    for i in range(3):
        for j in range(2):
            for k in range(2):
                ax.scatter(*(o+step*(i*ex+j*ey+k*ez)), s=22, color=GRID, zorder=3)
    ax.plot(*np.transpose([o, start]), color=TEAL, lw=3, zorder=4)
    ax.scatter(*start, color=TEAL, s=58, zorder=5)
    ax.scatter(*o, color=INK, s=32, zorder=4)
    label(ax, 144, 132, "r", TEAL, 14)
    label(ax, 213, 152, "(2, 1, 1)", TEAL)
    label(ax, 150, 15, t("Halbwellen zählen", "Counting half waves"), GREY, 12, False)

    o = np.array([450, 133])
    radius = 94
    angles = np.linspace(0, 2*np.pi, 181)[:, None]
    quadrant = np.linspace(0, np.pi/2, 61)[:, None]
    ax.add_patch(Circle(o, radius, fc=PALE, ec=GREY, lw=1.2))
    octant = []
    for u, v in [(ex, ey), (ey, ez), (ez, ex)]:
        loop = o+radius*(np.cos(angles)*u+np.sin(angles)*v)
        ax.plot(*loop.T, color="#a6bdc7", lw=1.2)
        octant.extend(o+radius*(np.cos(quadrant)*u+np.sin(quadrant)*v))
    ax.add_patch(Polygon(octant, fc=LIGHT, ec=TEAL, lw=2.2, zorder=3))
    for a in basis:
        ax.plot(*np.transpose([o, o+radius*a]), ls="--", color=TEAL, lw=1, zorder=4)
    ax.scatter(*o, color=INK, s=22, zorder=5)
    label(ax, 450, 15, t("Drei Zahlen, alle ≥ 0", "Three numbers, all ≥ 0"), GREY, 12, False)

    cx, cy = 658, 52
    ax.add_patch(Wedge((cx, cy), 169, 0, 90, width=31, facecolor=PEACH, edgecolor=ORANGE))
    x, y = np.meshgrid(np.arange(1, 12)*16, np.arange(1, 12)*16)
    rho = np.hypot(x, y)
    inside = (rho >= 138) & (rho <= 169)
    ax.scatter(cx+x, cy+y, s=10, color=GRID, lw=0)
    ax.scatter(cx+x[inside], cy+y[inside], s=18, color=ORANGE, lw=0)
    ax.plot([cx, cx, 850], [230, cy, cy], color=GREY, lw=1.2)
    ax.annotate("", (cx+153, cy), (cx, cy), arrowprops=dict(arrowstyle="->", color=INK, lw=2))
    label(ax, cx+76, 35, "r")
    ax.annotate("", (cx-9, cy+169), (cx-9, cy+138),
                arrowprops=dict(arrowstyle="<->", color=ORANGE, lw=1.5, shrinkA=0, shrinkB=0))
    label(ax, cx-30, cy+153, "Δr", ORANGE, 12)
    label(ax, 753, 15, t("Nur Punkte im Band", "Only points in the band"), GREY, 12, False)


@figure("three-scales")
def _():
    """One and the same band on three scales, with c ≈ 3·10⁸ m/s."""
    ax = canvas(210)
    left, right = 320, 837
    # In the middle of the frequency band, the wavelength is 300/55 µm.
    mid = (left+right)/2
    wl_mid = left+(6-300/55)*(right-left)
    rows = [(176, t("Wellenlänge λ", "Wavelength λ"), ["6 µm", num("5.45 µm"), "5 µm"], wl_mid, VIOLET),
            (105, t("Frequenz f", "Frequency f"), ["50 THz", "55 THz", "60 THz"], mid, TEAL),
            (34, t("Radius r", "Radius r"), ["1000", "1100", "1200"], mid, INK)]
    for x in (left, right):
        ax.plot([x, x], [34, 176], color=GRID, lw=1.8)
    ax.plot([mid, mid, wl_mid], [34, 105, 176], color=GREY, lw=1.3, ls="--")
    for y, title, labels, center, color in rows:
        ax.text(22, y, title, weight="bold", color=color, va="center", size=15)
        ax.plot([left, right], [y, y], color=color, lw=1.8)
        for x, val in zip([left, center, right], labels):
            label(ax, x, y, val, color, 14, bbox=dict(fc="white", ec=color, lw=1.2, boxstyle="round,pad=.34"))


@figure("energy-levels")
def _():
    ax = canvas(257)
    for start, stop in [(61, 108), (315, 368), (575, 838)]:
        ax.hlines(76, start, stop, color=GREY, ls="--", lw=1.4)
    label(ax, 18, 76, "k", size=14)
    label(ax, 29, 70, "B", size=10)
    label(ax, 41, 76, "T", size=14)
    label(ax, 32, 24, "0", size=14)
    for i, (step, col, title) in enumerate([(.5, TEAL, num("x = 0.5")), (1, VIOLET, "x = 1"), (3, ORANGE, "x = 3")]):
        x = 206+260*i
        label(ax, x, 239, title, col, 15)
        for n in range(int(3.5/step)+1):
            y = 24+n*step*52
            ax.plot([x-98, x+45], [y, y], color=col, lw=2.1)
            label(ax, x+79, y, f"n = {n}", col, 11.5, False)
        ax.annotate("", (x-47, 24+52*step), (x-47, 24),
                    arrowprops=dict(arrowstyle="<->", color=col, lw=1.6, shrinkA=1, shrinkB=1))


@figure("photon-numbers")
def _():
    ax = canvas(206)
    label(ax, 450, 193, t("Wahrscheinlichkeit für die jeweilige Photonenzahl", "Probability of each number of photons"),
          size=14)
    ax.hlines(35, 18, 882, GREY, lw=1)
    for i, p in enumerate(["50 %", "25 %", "12.5 %", "6.25 %", "3.125 %", "3.125 %"]):
        x, y = 90+144*i, 103/(2**min(i, 4))
        ax.bar(x, y, bottom=35, width=95, color=TEAL if i < 5 else VIOLET)
        label(ax, x, y+54, num(p))
        label(ax, x, 14, str(i) if i < 5 else t("5 oder mehr", "5 or more"), GREY, 13, False)


@figure("coin-toss")
def _():
    """What tells at least two hits from exactly two?"""
    ax = canvas(158)
    ax.vlines(450, 4, 154, GRID, lw=1.5)
    coin = {"heads": (LIGHT, TEAL, "#006f68", t("K", "H"), "-"),
            "tails": (PEACH, ORANGE, "#a1421e", t("Z", "T"), "-"),
            "any": ("#f3f6f7", GREY, GREY, "?", (0, (2.8, 2.8)))}
    for x0, title, last, result, note in [
        (0, t("Mindestens zwei Photonen", "At least two photons"), "any", "¼ = 25 %",
         t("Der dritte Wurf ist beliebig.", "The third toss does not matter.")),
        (450, t("Genau zwei Photonen", "Exactly two photons"), "tails", "⅛ = "+num("12.5 %"),
         t("Beim dritten Wurf muss Zahl fallen.", "The third toss must be tails.")),
    ]:
        label(ax, x0+225, 141, title, size=15)
        for x, side in zip((91, 152, 213), ("heads", "heads", last)):
            fc, ec, col, letter, style = coin[side]
            ax.add_patch(Circle((x0+x, 82), 23, fc=fc, ec=ec, lw=1.5, ls=style))
            label(ax, x0+x, 82, letter, col, 16.5)
        label(ax, x0+336, 82, result, size=15)
        label(ax, x0+225, 25, note, GREY, 13, False)


@figure("factors-and-product")
def _():
    """The three factors and their product over the same frequency axis."""
    fig, axes = plt.subplots(4, 1, figsize=(9, 3.88), sharex=True)
    fig.subplots_adjust(left=.338, bottom=.172, right=.965, top=.971, hspace=.26)
    f = np.linspace(0, 160, 641)
    temp = 1000
    peak = peak_of(temp)
    modes = 8*np.pi*(f*1e12)**2/C**3*1e12/1e15
    photon = H*(f*1e12)*1e21
    # The occupation has no finite value at zero. Its product with the density of modes and the photon energy tends to
    # zero there.
    occupancy = np.r_[np.nan, 1/np.expm1(H*f[1:]*1e12/(K*temp))]
    density = np.r_[0., spectrum(f[1:], temp)]
    np.testing.assert_allclose((modes*photon*occupancy)[1:], density[1:])
    data = [(modes, ORANGE, t("1   Modendichte", "1   Density of modes"), "in 10¹⁵ / (m³ THz)", 24),
            (photon, VIOLET, t("2   Energie je Photon", "2   Energy per photon"), "in 10⁻²¹ J", 100),
            (occupancy, INK, t("3   Mittlere Besetzung", "3   Mean occupation"),
             t("Photonen je Mode", "photons per mode"), 2),
            (density, TEAL, t("Spektrale Energiedichte", "Spectral energy density"), "in µJ / (m³ THz)", 8)]
    for ax, (values, col, title, unit, top) in zip(axes, data):
        ax.set(xlim=(0, 160), ylim=(0, top*1.08), yticks=[0, top])
        ax.grid(axis="x", color=GRID)
        ax.axvline(peak, ls="--", color=GREY, lw=1.2)
        ax.plot(f, values, color=col)
        ax.scatter(peak, np.interp(peak, f, values), s=33, color=col, zorder=5)
        ax.text(-.525, .61, title, color=col, weight="bold", transform=ax.transAxes)
        ax.text(-.525, .22, unit, color=GREY, fontsize=12, transform=ax.transAxes)
    axes[2].annotate(t("steigt weiter", "keeps rising"), (9.3, 1.8), (31, 1.36), color=INK, fontsize=11,
                     arrowprops={"arrowstyle": "->", "color": INK, "lw": 1})
    axes[-1].text(-.525, -.84, t("Ofen · 1000 K", "Oven · 1000 K"), transform=axes[-1].transAxes,
                  color=GREY, weight="bold")
    axes[-1].set_xticks(range(0, 161, 40))
    axes[-1].set_xlabel(t("Frequenz in THz", "Frequency in THz"), loc="right", weight="bold")


def prepare_solar_bands(source):
    """Computes solar-10THz.csv anew from the column "extraterrestrial" of ASTM G173-03.

        python3 -c 'import render_lecture_figures as r; r.prepare_solar_bands("ASTMG173.csv")'
    """
    wavelength, flux = np.loadtxt(source, delimiter=",", skiprows=2, usecols=(0, 1), unpack=True)
    # c in nm THz. Only bands that lie completely within the reference spectrum.
    c = C*1e-3
    edges = np.arange(10*np.ceil(c/wavelength[-1]/10), 10*np.floor(c/wavelength[0]/10)+1, 10)
    power = []
    for low, high in zip(edges, edges[1:]):
        # Add up over the original wavelengths. The power stays the same when the axis changes, so that only the two
        # limits of the band are interpolated.
        a, b = c/high, c/low
        x = np.r_[a, wavelength[(wavelength > a) & (wavelength < b)], b]
        y = np.interp(x, wavelength, flux)
        power.append(np.sum(np.diff(x)*(y[1:]+y[:-1])/2))
    np.savetxt(SOLAR_BANDS, np.column_stack((edges[:-1], edges[1:], power)), delimiter=",", fmt=("%d", "%d", "%.8f"),
               header="ASTM G173-03, extraterrestrial, 10 THz bands (see prepare_solar_bands)\n"
                      "https://raw.githubusercontent.com/pvlib/pvlib-python/main/pvlib/data/ASTMG173.csv\n"
                      "lower_THz,upper_THz,irradiance_W_m-2")


@figure("oven-and-sun")
def _():
    """The oven after Planck and the measured solar spectrum, each relative to its maximum."""
    fig, ax = plt.subplots(figsize=(9, 2.45))
    fig.subplots_adjust(left=.075, right=.97, top=.8, bottom=.26)
    ax.set(xlim=(0, 1100), ylim=(0, 1.08), xticks=np.arange(0, 1100, 200),
           yticks=[0, .5, 1], yticklabels=["0", "50", "100"])
    ax.set_xlabel(t("Frequenz in THz", "Frequency in THz"), loc="right", weight="bold")
    fig.text(.01, .89, t("Anteil am jeweiligen Höchstwert in %", "Share of the respective maximum in %"), weight="bold")
    ax.grid(axis="y", color=GRID)
    ax.axvspan(430, 750, color="#eae6f8", zorder=-1)
    ax.text(590, .115, t("sichtbares Licht", "visible light"), ha="center", color=VIOLET, weight="bold")

    f = np.linspace(.001, 1100, 1600)
    peak = peak_of(1000)
    ax.plot(f, spectrum(f, 1000)/spectrum(peak, 1000), color=TEAL, label=t("Ofen · 1000 K", "Oven · 1000 K"))
    low, high, power = np.loadtxt(SOLAR_BANDS, delimiter=",", unpack=True)
    middle = (low+high)/2
    ax.plot(middle, power/power.max(), color=ORANGE, label=t("Sonne · ASTM G173", "Sun · ASTM G173"))
    for pos, color in [(peak, TEAL), (middle[power.argmax()], ORANGE)]:
        ax.vlines(pos, 0, 1, color=color, lw=1.2, ls="--")
        ax.scatter(pos, 1, color=color, s=35, zorder=4)
    fig.legend(loc="upper right", ncol=2, bbox_to_anchor=(.995, 1.025),
               columnspacing=1.3, handlelength=1.5, handletextpad=.5, labelcolor="linecolor")


# --- Supplements A to E -----------------------------------------------------------------------------------------------

@figure("classical-curve")
def _():
    thermal_curves(classic=True)


@figure("frequency-and-wavelength")
def _():
    fig, axes = plt.subplots(1, 2, figsize=(9, 2.8))
    fig.subplots_adjust(left=.077, bottom=.26, right=.965, top=.8, wspace=.37)
    f = np.linspace(.001, 1200, 900)
    wavelength = np.linspace(20, 2000, 991)
    # The frequency in THz as a function of the wavelength in nm, and the size of its derivative.
    freq = C*1e-3/wavelength
    density = spectrum(freq, 5800)*freq/wavelength
    for ax, grid, values, xmax, top, col, unit, axis, peak in [
        (axes[0], f, spectrum(f, 5800), 1200, 1600, TEAL, "THz", t("Frequenz", "Frequency"), "341 THz"),
        (axes[1], wavelength, density, 2000, 1200, ORANGE, "nm", t("Wellenlänge", "Wavelength"), "500 nm"),
    ]:
        ax.set(xlim=(0, xmax), ylim=(0, top*1.1), xticks=np.linspace(0, xmax, 5), yticks=[0, top/2, top])
        ax.grid(axis="y", color=GRID)
        ax.plot(grid, values, color=col)
        i = np.argmax(values)
        assert abs(grid[i]-float(peak.split()[0])) < 1.5
        ax.scatter(grid[i], values[i], color=col, s=35)
        ax.text(.46, .83, peak, color=col, weight="bold", transform=ax.transAxes)
        ax.set_title(t("Energie", "Energy")+f" in µJ / (m³ {unit})", loc="left", fontsize=13, weight="bold")
        ax.set_xlabel(f"{axis} in {unit}", loc="right", fontsize=13)


@figure("laser")
def _():
    ax = canvas(220)
    ax.add_patch(Rectangle((170, 61), 330, 85, facecolor=LIGHT, edgecolor=TEAL, lw=1.6))
    label(ax, 335, 209, t("Energiezufuhr", "Energy supply"), TEAL)
    for x in [237, 335, 433]:
        ax.annotate("", (x, 151), (x, 189), arrowprops=dict(arrowstyle="->", color=TEAL, lw=1.8))
    for x, col, name in [(74, INK, t("Spiegel", "Mirror")),
                         (596, GREY, t("Teildurchlässiger Spiegel", "Partially transmitting mirror"))]:
        ax.add_patch(Rectangle((x, 41), 10, 125, fc=col))
        label(ax, x+5, 16, name, size=12)
    for start, end, y in [(85, 595, 120), (595, 85, 86), (607, 878, 120)]:
        ax.annotate("", (end, y), (start, y), arrowprops=dict(arrowstyle="->", color=ORANGE, lw=2.7))
    label(ax, 335, 35, t("Verstärkendes Medium", "Gain medium"), TEAL, 13)
    label(ax, 742, 150, t("Laserstrahl", "Laser beam"), ORANGE)


@figure("sodium-lines")
def _():
    """A schematic color band with the two sodium lines enlarged."""
    ax = canvas(238)
    colors = [(400, "#6420a5"), (450, "#2956ca"), (490, "#00aecc"), (530, "#36be49"), (570, "#dfeb2c"),
              (589, "#ffd23d"), (615, "#ff7628"), (650, "#d72425"), (700, "#961929")]
    band = mpl.colors.LinearSegmentedColormap.from_list("light", [((wl-400)/300, color) for wl, color in colors], N=301)
    label(ax, 450, 221, t("Sichtbares Sonnenlicht · Wellenlänge in nm", "Visible sunlight · wavelength in nm"))
    ax.imshow(np.linspace(0, 1, 841)[None, :], cmap=band, extent=(30, 870, 125, 173), aspect="auto",
              interpolation="bilinear")
    for wl in range(400, 701, 50):
        label(ax, 30+2.8*(wl-400), 191, str(wl), GREY, 12, False)

    # In the upper band, the two lines lie too close together to be shown separately.
    center = 30+2.8*(589.3-400)
    ax.vlines(center, 125, 173, INK, lw=2.2)
    ax.plot([center-4, 346], [124, 77], color=GREY, lw=1.3)
    ax.plot([center+4, 774], [124, 77], color=GREY, lw=1.3)
    ax.add_patch(Rectangle((346, 32), 428, 45, fc=band(189)))
    for x, wl in [(460, "589.0 nm"), (660, "589.6 nm")]:
        ax.vlines(x, 32, 77, INK, lw=5)
        label(ax, x, 14, num(wl))
    label(ax, 167, 69, t("Ausschnitt im Gelben", "Section in the yellow"))
    label(ax, 167, 43, t("schematisch vergrößert", "enlarged schematically"), GREY, 12, False)


# --- The Boltzmann factor ---------------------------------------------------------------------------------------------

@figure("boltzmann-factor")
def _():
    """The ratio of the probabilities at two temperatures."""
    fig, ax = plt.subplots(figsize=(9, 2.85))
    fig.subplots_adjust(left=.068, right=.972, top=.835, bottom=.242)
    ax.set(xlim=(0, 15), ylim=(0, 1.03), xticks=[0, 3, 6, 9, 12, 15],
           yticks=[0, .25, .5, .75, 1], yticklabels=[num(s) for s in ("0", "0.25", "0.5", "0.75", "1")])
    ax.grid(axis="y", color=GRID)
    fig.text(.01, .925, t("Verhältnis der Wahrscheinlichkeiten  P₂ / P₁", "Ratio of the probabilities  P₂ / P₁"),
             weight="bold")
    ax.set_xlabel(t("Energieabstand ΔE in 10⁻²¹ J", "Energy difference ΔE in 10⁻²¹ J"), loc="right", weight="bold")
    energy = np.linspace(0, 15, 501)
    for temp, color in [(300, TEAL), (600, ORANGE)]:
        scale = K*temp*1e21
        ax.plot(energy, np.exp(-energy/scale), color=color, label=f"{temp} K")
        half = scale*np.log(2)
        ax.vlines(half, 0, .5, color, linestyles="--", lw=1.5)
        ax.plot(half, .5, "o", ms=8, color=color)
    ax.legend(loc="upper right", ncol=2)


@figure("counting-transitions")
def _():
    """The same transition AB → A, counted once from the start and once from the end."""
    ax = canvas(237)
    ax.vlines(450, 8, 230, GRID, lw=1.6)
    label(ax, 222, 219, t("Von AB gehen zwei Pfeile aus", "Two arrows leave AB"), size=15)
    label(ax, 673, 219, t("Bei A kommen vier Pfeile an", "Four arrows arrive at A"), size=15)

    def state(x, y, name, marked=False):
        ax.add_patch(Rectangle((x-30, y-18), 60, 36, fc=LIGHT if marked else PALE, ec=TEAL if marked else GREY, lw=1.5))
        label(ax, x, y, name, TEAL if marked else INK, 14)

    def arrow(start_x, end_x, marked=False):
        ax.annotate("", (end_x, 55), (start_x, 151), arrowprops=dict(
            arrowstyle="-|>", color=TEAL if marked else GREY, lw=2.6 if marked else 1.65, mutation_scale=16))

    state(221, 172, "AB", True)
    for x, name in [(130, "A"), (312, "B")]:
        state(x, 34, name, name == "A")
        arrow(221, x, name == "A")
    state(673, 34, "A", True)
    for i, name in enumerate(["AB", "AC", "AD", "AE"]):
        x = 673+106*(i-1.5)
        state(x, 172, name, i == 0)
        arrow(x, 673+14*(i-1.5), i == 0)


def gas_curves(component):
    """One component of the velocity, or its magnitude, in the same ideal gas."""
    mass = 4.6e-26  # kg, a standard deviation of about 300 m/s at 300 K
    fig, ax = plt.subplots(figsize=(9, 2.67))
    fig.subplots_adjust(left=.044, right=.965, bottom=.26, top=.84)
    low, high = (-1800, 1800) if component else (0, 2400)
    v = np.linspace(low, high, 2401)
    ax.set(xlim=(low, high), yticks=[], xticks=np.arange(low, high+1, 600 if component else 400))
    ax.spines["left"].set_visible(False)
    fig.text(.01, .926, t("Wahrscheinlichkeitsdichte", "Probability density"), weight="bold")
    if component:
        ax.axvline(0, color=GRID, lw=1.2)
        ax.set_xlabel(t("Geschwindigkeit in x-Richtung in m/s", "Velocity in the x direction in m/s"), loc="right",
                      weight="bold")
    else:
        ax.set_xlabel(t("Tempo in m/s", "Speed in m/s"), loc="right", weight="bold")

    for temp, col in [(300, TEAL), (1200, ORANGE)]:
        sigma = np.sqrt(K*temp/mass)

        def density(speed):
            weight = np.exp(-.5*(speed/sigma)**2)
            if component:
                return weight/(np.sqrt(2*np.pi)*sigma)
            return np.sqrt(2/np.pi)*(speed/sigma)**2*weight/sigma

        ax.plot(v, density(v), color=col, lw=2.7)
        # The dots stand at ±σ, or at the maximum of the distribution of speeds.
        x_mark = sigma if component else np.sqrt(2)*sigma
        y_mark = density(x_mark)
        markers = [-x_mark, x_mark] if component else [x_mark]
        ax.vlines(markers, 0, y_mark, color=col, lw=1.35, linestyles="--")
        ax.scatter(markers, [y_mark]*len(markers), color=col, s=34, zorder=4)
        if component:
            text = f"{temp} K   ·   σ ≈ {sigma:.0f} m/s"
            loc = (640, .00115) if temp == 300 else (920, .00067)
        else:
            text = f"{temp} K   ·   {x_mark:.0f} m/s"
            loc = (715, .0019) if temp == 300 else (1270, .00112)
        ax.annotate(text, xy=(x_mark, y_mark), xytext=loc, color=col, va="center", weight="bold", fontsize=13,
                    arrowprops={"arrowstyle": "-", "color": col, "lw": 1.15, "shrinkA": 5, "shrinkB": 4})

    ax.set_ylim(0, .00144 if component else .00214)


@figure("velocity-curves")
def _():
    gas_curves(component=True)


@figure("speed-curves")
def _():
    gas_curves(component=False)


def main(names):
    global L
    unknown = [name for name in names if name not in FIGURES]
    if unknown:
        raise SystemExit("unknown picture: "+", ".join(unknown))
    OUT.mkdir(exist_ok=True)
    for name in names or FIGURES:
        for L in ("de", "en"):
            FIGURES[name]()
            # White, not transparent: the lines are dark, and a page may have a dark background.
            svg = io.StringIO()
            plt.savefig(svg, format="svg", facecolor="white",
                        metadata={"Date": None, "Creator": None, "Language": L, "Rights": RIGHTS})
            plt.close("all")
            lines = [line.rstrip() for line in svg.getvalue().splitlines()]
            (OUT / f"{name}.{L}.svg").write_text("\n".join(lines)+"\n", encoding="utf-8")
        print(name)


if __name__ == "__main__":
    main(sys.argv[1:])
