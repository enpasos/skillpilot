"""Draws the 41 goal pictures of the course "Planck's radiation law" as PNG, in German and in English.

    python3 render_figures.py [name ...]

Curves, counts, lengths and areas are computed, so that a picture never contradicts its lesson. Needs the font Lato,
matplotlib and Pillow.
"""
import io
import sys
from pathlib import Path

import matplotlib as mpl
mpl.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from PIL import Image
from matplotlib.patches import Arc, Circle, FancyArrowPatch, FancyBboxPatch, Polygon, Rectangle, Wedge

OUT = Path(__file__).resolve().parent / "static/assets/goal-visualizations/planck"
H, K, C = 6.62607015e-34, 1.380649e-23, 299792458
GAS = 4.6e-26  # mass in kg of the particles in the example gas of Part I, almost that of a nitrogen molecule
INK, GREY, GRID = "#173651", "#455f76", "#cfdee4"
TEAL, ORANGE, VIOLET = "#00796f", "#b44c1f", "#594b99"
LIGHT, PEACH, LILAC = "#ccece6", "#fbe3d3", "#e4e0f5"
W, HT = 1200, 675
mpl.rcParams.update({
    "font.family": "Lato", "font.size": 20, "text.color": INK, "axes.labelcolor": INK,
    "xtick.color": GREY, "ytick.color": GREY, "axes.spines.top": False, "axes.spines.right": False,
    "axes.edgecolor": GREY, "axes.linewidth": 1.4, "axes.axisbelow": True, "lines.linewidth": 4,
    "lines.solid_capstyle": "round", "legend.frameon": False,
    "mathtext.fontset": "custom", "mathtext.rm": "Lato", "mathtext.it": "Lato:italic", "mathtext.bf": "Lato:bold",
    "figure.facecolor": "white", "savefig.facecolor": "white",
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


def num(x, digits=None):
    s = f"{x:.{digits}f}" if digits is not None else f"{x:g}"
    return s.replace(".", ",") if L == "de" else s


def canvas():
    fig = plt.figure(figsize=(W/100, HT/100))
    ax = fig.add_axes((0, 0, 1, 1), xlim=(0, W), ylim=(0, HT))
    ax.axis("off")
    return ax


def chart(rect=(.085, .15, .88, .72), **kw):
    ax = plt.gcf().add_axes(rect) if plt.get_fignums() else plt.figure(figsize=(W/100, HT/100)).add_axes(rect)
    ax.set(**kw)
    return ax


def say(ax, x, y, s, col=INK, size=20, bold=False, ha="center", va="center", **kw):
    return ax.text(x, y, s, color=col, fontsize=size, weight="bold" if bold else "normal", ha=ha, va=va, **kw)


def title(s, col=INK):
    plt.gcf().text(.5, .957, s, ha="center", va="center", fontsize=25, weight="bold", color=col)


def arrow(ax, a, b, col=INK, lw=4, head=22, style="-|>", rad=0, ls="-", z=5):
    if ls != "-":
        # a dashed line with a solid head
        a, b = np.array(a, float), np.array(b, float)
        px = ax.transData.transform
        cut = 1-head*.55*ax.figure.dpi/72/np.hypot(*(px(b)-px(a)))
        ax.plot(*zip(a, a+(b-a)*cut), color=col, lw=lw, ls=(0, (3, 2)), zorder=z, solid_capstyle="butt")
        a = a+(b-a)*cut*.985
        ls = "-"
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle=style, mutation_scale=head, lw=lw, color=col, ls=ls, zorder=z,
                                 shrinkA=0, shrinkB=0, connectionstyle=f"arc3,rad={rad}"))


def box(ax, x, y, w, h, fc="white", ec=INK, lw=2.4, r=14, z=1):
    ax.add_patch(FancyBboxPatch((x+r, y+r), w-2*r, h-2*r, boxstyle=f"round,pad={r}", fc=fc, ec=ec, lw=lw, zorder=z))


def dot(ax, x, y, r=12, fc=ORANGE, ec="none", lw=2.4, z=4):
    ax.add_patch(Circle((x, y), r, fc=fc, ec=ec, lw=lw, zorder=z))


def spectrum(f, temp=1000, kind="planck"):
    """Energy per volume and bandwidth in µJ/(m³ THz) at a frequency given in THz."""
    f = np.asarray(f, float)*1e12
    x = H*f/(K*temp)
    e = K*temp if kind == "classical" else H*f*np.exp(-x) if kind == "wien" else H*f/np.expm1(x)
    return 8*np.pi*f**2/C**3*e*1e18


# --- Part I ---------------------------------------------------------------------------------------------------------

@figure("boltzmann-factor")
def _():
    ax = chart(xlim=(0, 15), ylim=(0, 1.04), xticks=range(0, 16, 3), yticks=[0, .25, .5, .75, 1])
    ax.set_yticklabels([num(v) for v in (0, .25, .5, .75, 1)])
    ax.grid(axis="y", color=GRID)
    e = np.linspace(0, 15, 400)
    for temp, col in ((300, TEAL), (600, ORANGE)):
        s = K*temp*1e21
        h = s*np.log(2)
        ax.plot(e, np.exp(-e/s), color=col)
        ax.vlines(h, 0, .5, col, ls="--", lw=2)
        ax.plot(h, .5, "o", ms=14, color=col)
        say(ax, h+.2, .57, num(h, 2), col, 21, True, "left")
    ax.hlines(.5, 0, K*600*1e21*np.log(2), GREY, ls=":", lw=2)
    say(ax, 11.3, .13+.04, "300 K", TEAL, 24, True)
    say(ax, 12.6, .30, "600 K", ORANGE, 24, True)
    title(t("Wie viel seltener ist der obere Zustand?", "How much rarer is the upper state?"))
    ax.set_xlabel(t("Energieabstand in $10^{-21}$ J", "Energy gap in $10^{-21}$ J"), loc="right")
    plt.gcf().text(.085, .878, t("Verhältnis der Wahrscheinlichkeiten", "Ratio of the probabilities"), color=GREY)


@figure("state-probabilities")
def _():
    ax = canvas()
    title(t("Aus drei Gewichten werden sieben gleiche Teile", "Three weights become seven equal parts"))
    cols, fills = (TEAL, VIOLET, ORANGE), (LIGHT, LILAC, PEACH)
    names, weights = ("0", "$\\varepsilon$", "$2\\varepsilon$"), ("1", "½", "¼")
    say(ax, 105, 565, t("Energie", "Energy"), GREY)
    say(ax, 330, 565, t("Gewicht", "Weight"), GREY)
    say(ax, 860, 565, t("Wahrscheinlichkeit", "Probability"), GREY)
    n = (4, 2, 1)
    for i in range(3):
        y = 145+i*140
        ax.plot([50, 160], [y+20, y+20], color=cols[i], lw=7)
        say(ax, 105, y+50, names[i], cols[i], 24, True)
        for j in range(n[i]):
            ax.add_patch(Rectangle((215+j*42, y-6), 40, 52, fc=fills[i], ec=cols[i], lw=2))
        say(ax, 215+n[i]*42+34, y+20, weights[i], cols[i], 28, True)
        arrow(ax, (490, y+20), (590, y+20), GREY, 3)
        for j in range(7):
            on = j < n[i]
            ax.add_patch(Rectangle((630+j*62, y-10), 58, 60, fc=cols[i] if on else "white", ec=cols[i] if on else GRID, lw=2))
        say(ax, 1125, y+20, f"$\\frac{{{n[i]}}}{{7}}$", cols[i], 40, True)
    say(ax, 330, 62, t("Summe  1 + ½ + ¼ = $\\frac{7}{4}$", "Sum  1 + ½ + ¼ = $\\frac{7}{4}$"), INK, 25, True)
    say(ax, 860, 62, t("Summe  $\\frac{4}{7}+\\frac{2}{7}+\\frac{1}{7}$ = 1", "Sum  $\\frac{4}{7}+\\frac{2}{7}+\\frac{1}{7}$ = 1"), INK, 25, True)


@figure("equal-energy-states")
def _():
    ax = canvas()
    title(t("Kohlenmonoxid in einer Gaswolke mit 10 K", "Carbon monoxide in a gas cloud at 10 K"))
    q = np.exp(-7.64e-23/(1.38e-23*10))
    s = 230
    say(ax, 330, 590, t("jeder Zustand einzeln", "each state on its own"), INK, 22, True)
    say(ax, 930, 590, t("das ganze Niveau", "the whole level"), INK, 22, True)
    say(ax, 600, 30, t("Höhe: wie häufig, verglichen mit dem unteren Zustand", "height: how common, compared with the lower state"), GREY, 20)
    ax.plot([80, 580], [110, 110], color=GREY, lw=2)
    ax.plot([760, 1100], [110, 110], color=GREY, lw=2)
    ax.add_patch(Rectangle((100, 110), 90, s, fc=TEAL))
    say(ax, 145, 110+s+26, "1", TEAL, 24, True)
    say(ax, 145, 75, t("unten", "lower"), TEAL, 21, True)
    for i in range(3):
        ax.add_patch(Rectangle((290+i*100, 110), 86, s*q, fc=ORANGE))
        say(ax, 333+i*100, 110+s*q+26, num(q, 2), ORANGE, 24, True)
    say(ax, 433, 75, t("drei Zustände oben", "three upper states"), ORANGE, 21, True)
    arrow(ax, (620, 260), (720, 260), GREY, 3)
    ax.add_patch(Rectangle((790, 110), 110, s, fc=TEAL))
    say(ax, 845, 110+s+26, "1", TEAL, 24, True)
    for i in range(3):
        ax.add_patch(Rectangle((960, 110+i*s*q), 110, s*q-3, fc=ORANGE))
    say(ax, 1015, 110+3*s*q+26, num(3*q, 1), ORANGE, 24, True)
    say(ax, 845, 75, t("unten", "lower"), TEAL, 21, True)
    say(ax, 1015, 75, t("oben", "upper"), ORANGE, 21, True)


def atoms(ax, x, y, on, r=15, gap=38, col=ORANGE, names=False):
    for i, c in enumerate("ABCDE"):
        dot(ax, x+i*gap, y, r, fc=col if c in on else "white", ec=col, lw=2.4)
        if names:
            say(ax, x+i*gap, y, c, "white" if c in on else col, 17, True, zorder=6)


@figure("reservoir-counting")
def _():
    ax = canvas()
    title(t("Zwei Portionen, ein Atom, fünf Speicheratome", "Two portions, one atom, five reservoir atoms"))
    sets = (["AB", "AC", "AD", "AE", "BC", "BD", "BE", "CD", "CE", "DE"], list("ABCDE"), [""])
    for i, (x, cfg, col, fill) in enumerate(((40, sets[0], TEAL, LIGHT), (560, sets[1], VIOLET, LILAC), (880, sets[2], ORANGE, PEACH))):
        w = (480, 280, 280)[i]
        box(ax, x, 120, w, 460, fc="white", ec=col)
        say(ax, x+w/2, 545, t("Atom hält", "atom holds"), GREY, 19)
        ax.add_patch(Circle((x+w/2, 500), 25, fc="white", ec=INK, lw=3, zorder=4))
        for j in range(i):
            dot(ax, x+w/2+(j-(i-1)/2)*22, 500, 8.5, INK, z=6)
        for j, on in enumerate(cfg):
            col_, row = divmod(j, 5)
            atoms(ax, x+(52+col_*225 if i == 0 else 64), 435-row*62, on, 14, 38, col)
        say(ax, x+w/2, 72, t(("10 Möglichkeiten", "5 Möglichkeiten", "1 Möglichkeit")[i], ("10 ways", "5 ways", "1 way")[i]), col, 26, True)
    plt.gcf().text(.5, .035, t("oben das Atom mit seinen Portionen, darunter die fünf Speicheratome: gefüllt heißt, es hält eine Portion", "top: the atom with its portions; below: the five reservoir atoms, filled means it holds one portion"), ha="center", color=GREY, fontsize=18)


@figure("large-reservoir")
def _():
    ax = canvas()
    title(t("Dieselben Übergänge, von zwei Seiten gezählt", "The same transitions, counted from both sides"))
    box(ax, 30, 90, 540, 500, ec=TEAL)
    box(ax, 630, 90, 540, 500, ec=ORANGE)
    say(ax, 300, 550, t("abgeben: 2 Wege", "give away: 2 ways"), TEAL, 24, True)
    say(ax, 900, 550, t("Nur A bleibt besetzt: 4 Wege", "Only A stays occupied: 4 ways"), ORANGE, 24, True)
    atoms(ax, 212, 450, "AB", 21, 45, TEAL, True)
    for x, on in ((70, "B"), (350, "A")):
        atoms(ax, x+12, 200, on, 19, 41, TEAL, True)
    arrow(ax, (230, 412), (165, 235), TEAL)
    arrow(ax, (370, 412), (435, 235), TEAL)
    say(ax, 140, 330, t("A gibt ab", "A gives"), GREY, 19)
    say(ax, 465, 330, t("B gibt ab", "B gives"), GREY, 19)
    atoms(ax, 965, 320, "A", 19, 41, ORANGE, True)
    for i, c in enumerate("BCDE"):
        y = 470-i*100
        atoms(ax, 665, y, "A"+c, 17, 38, ORANGE, True)
        arrow(ax, (845, y), (932, 320+(1.5-i)*14), ORANGE, 3, 18)
    say(ax, 600, 48, t("Anteil, der bleibt:  2 Geber geteilt durch 4 Abnehmer = ½", "Share that remains:  2 givers divided by 4 takers = ½"), INK, 24, True)


@figure("exponential-law")
def _():
    ax = chart(xlim=(0, 4.1), ylim=(0, 1.06), xticks=[0, .5, 1, 1.5, 2, 3, 4], yticks=[0, .25, .5, .75, 1])
    ax.set_xticklabels(["0", "½ε", "ε", "1½ε", "2ε", "3ε", "4ε"])
    ax.set_yticklabels([num(v) for v in (0, .25, .5, .75, 1)])
    ax.grid(axis="y", color=GRID)
    x = np.linspace(0, 4.1, 300)
    ax.fill_between(x, .5**x, color=LIGHT, alpha=.55)
    ax.plot(x, .5**x, color=TEAL)
    for e, s in ((0, "1"), (1, "½"), (2, "¼"), (3, "⅛")):
        if e:
            ax.vlines(e, 0, .5**e, TEAL, lw=2, ls="--")
        ax.plot(e, .5**e, "o", ms=15, color=TEAL, clip_on=False, zorder=6)
        if e:
            say(ax, e+.07, .5**e+.055, s, TEAL, 29, True, "left")
    for e in (.5, 1.5):
        ax.vlines(e, 0, .5**e, ORANGE, lw=2, ls="--")
        ax.plot(e, .5**e, "o", ms=13, color=ORANGE)
        say(ax, e+.07, .5**e+.05, num(.5**e, 2), ORANGE, 22, True, "left")
    for a in range(3):
        arrow(ax, (a+.06, .94-.13*a), (a+.98, .94-.13*a), GREY, 2.5, 18, rad=-.18)
        say(ax, a+.52, 1.03-.13*a, "× ½", GREY, 22, True)
    title(t("Gleiche Schritte, immer derselbe Faktor", "Equal steps, always the same factor"))
    ax.set_xlabel(t("abgegebene Energie", "energy given away"), loc="right")
    plt.gcf().text(.085, .878, t("Anteil der Möglichkeiten, der bleibt", "Share of the ways that remains"), color=GREY)


@figure("gas-column")
def _():
    ax = canvas()
    title(t("Stickstoff, überall 273 K", "Nitrogen, 273 K everywhere"))
    rng = np.random.default_rng(7)
    h, top, bot = 5.7, 570, 70
    ykm = lambda z: bot+(top-bot)*z/19
    ax.add_patch(Rectangle((60, bot), 330, top-bot, fc="#f6fafb", ec=INK, lw=2.4))
    z = -h/np.log(2)*np.log(1-rng.random(330)*(1-.5**(19/h)))
    x = rng.uniform(70, 380, 330)
    boxes = ((95, 0.35), (95, 11.75))
    bh = ykm(3.2)-ykm(0)
    keep = [not any(bx-8 < xx < bx+148 and ykm(bz)-8 < ykm(zz) < ykm(bz)+bh+8 for bx, bz in boxes) for xx, zz in zip(x, z)]
    ax.scatter(x[keep], np.clip(ykm(z[keep]), bot+8, top-8), s=34, color="#7fbdb6", zorder=2)
    for (bx, bz), n in zip(boxes, (8, 2)):
        ax.add_patch(Rectangle((bx, ykm(bz)), 140, bh, fc="white", ec=ORANGE, lw=3, zorder=3))
        spots = [(25, 22), (62, 60), (100, 22), (122, 42), (28, 62), (66, 20), (88, 44), (45, 42)][:n]
        for sx, sy in spots:
            dot(ax, bx+sx, ykm(bz)+sy, 7, TEAL)
        sx, sy = spots[1]
        arrow(ax, (bx+sx, ykm(bz)+sy), (bx+sx+48, ykm(bz)+sy+10), VIOLET, 3, 15)
        say(ax, bx+sx+60, ykm(bz)+sy+14, "v", VIOLET, 20, True, style="italic", zorder=6)
    say(ax, 330, ykm(11.75)+bh/2, "+ mgz", GREY, 22, True, zorder=6, bbox=dict(fc="white", ec="none", pad=4))
    arrow(ax, (262, ykm(.35)+60), (262, ykm(11.75)+60), GREY, 3, 18, "<|-|>")
    say(ax, 280, (ykm(.35)+ykm(11.75))/2+60, "z", GREY, 24, True, style="italic", zorder=6, bbox=dict(fc="white", ec="none", pad=3))
    ax2 = chart((.45, .13, .51, .72), xlim=(0, 1.05), ylim=(0, 19), xticks=[0, .25, .5, 1], yticks=[0, 5.7, 11.4, 17.1])
    ax2.set_xticklabels([num(v) for v in (0, .25, .5, 1)])
    ax2.set_yticklabels([num(v) for v in (0, 5.7, 11.4, 17.1)])
    zz = np.linspace(0, 19, 200)
    ax2.plot(.5**(zz/h), zz, color=TEAL)
    for i, s in ((0, "1"), (1, "½"), (2, "¼"), (3, "⅛")):
        ax2.hlines(i*h, 0, .5**i, TEAL, ls="--", lw=2)
        ax2.plot(.5**i, i*h, "o", ms=14, color=TEAL, clip_on=False)
        if i:
            say(ax2, .5**i+.045, i*h+.35, s, TEAL, 28, True, "left")
    ax2.set_ylabel(t("Höhe in km", "height in km"))
    ax2.set_xlabel(t("Teilchendichte, Boden = 1", "number density, ground = 1"), loc="right")


@figure("beta-is-temperature")
def _():
    ax = canvas()
    title(t("Zwei Rechnungen, dieselbe Steigung des Drucks", "Two calculations, the same pressure slope"))
    ax.add_patch(Rectangle((70, 80), 400, 490, fc="#eef6f7", ec=INK, lw=2.4))
    ax.add_patch(Rectangle((70, 262), 400, 136, fc=PEACH, ec=ORANGE, lw=3))
    say(ax, 92, 330, t("Schicht", "layer"), ORANGE, 20, True, "left")
    # all three forces act along the middle of the layer; lengths: upward 160 = 98 (gas above) + 62 (weight)
    arrow(ax, (235, 98), (235, 258), TEAL, 9, 32)
    say(ax, 265, 160, t("Kraft des Gases\ndarunter", "force of the gas\nbelow"), TEAL, 20, True, "left")
    arrow(ax, (235, 500), (235, 402), VIOLET, 9, 32)
    say(ax, 265, 465, t("Kraft des Gases\ndarüber", "force of the gas\nabove"), VIOLET, 20, True, "left")
    arrow(ax, (235, 330), (235, 268), ORANGE, 9, 32)
    say(ax, 265, 322, t("Gewicht", "weight"), ORANGE, 20, True, "left")
    for y, col, fill, head, form in ((410, TEAL, LIGHT, t("aus dem Boltzmann-Faktor", "from the Boltzmann factor"), "$p' = -\\beta\\,mg\\,n\\;k_BT$"),
                                     (240, ORANGE, PEACH, t("aus dem Gewicht der Schicht", "from the weight of the layer"), "$p' = -mg\\,n$")):
        box(ax, 560, y, 570, 145, fill, col)
        say(ax, 845, y+107, head, col, 21, True)
        say(ax, 845, y+50, form, INK, 33)
    arrow(ax, (845, 232), (845, 180), INK, 4, 26)
    say(ax, 845, 118, "$\\beta\\,k_BT = 1$      $\\beta = \\frac{1}{k_BT}$", INK, 38, True)


@figure("entropy-route")
def _():
    ax = canvas()
    title(t("Dieselbe Energie, zwei Preise", "The same energy, two prices"))
    for x, temp, loss, left, col, fill in ((40, 150, 2, 4, VIOLET, LILAC), (620, 300, 1, 8, ORANGE, PEACH)):
        box(ax, x, 60, 540, 520, "white", col)
        say(ax, x+270, 540, t("Speicher mit ", "Reservoir at ")+f"{temp} K", col, 26, True)
        arrow(ax, (x+60, 475), (x+190, 475), INK, 5, 26)
        say(ax, x+210, 475, t("gibt dieselbe Energie ab", "gives off the same energy"), INK, 20, False, "left")
        say(ax, x+45, 400, t("Entropieverlust", "entropy loss"), GREY, 20, False, "left")
        ax.add_patch(Rectangle((x+45, 335), 220*loss, 38, fc=col))
        for i in range(1, loss):
            ax.plot([x+45+220*i]*2, [335, 373], color="white", lw=3)
        say(ax, x+45, 285, t("Möglichkeiten danach", "ways that remain"), GREY, 20, False, "left")
        for i in range(16):
            ax.add_patch(Rectangle((x+45+(i % 8)*44, 210-(i//8)*48), 38, 40, fc=col if i < left else "white", ec=col, lw=2))
        say(ax, x+460, 205, {4: "¼", 8: "½"}[left], col, 46, True)
        say(ax, x+270, 100, t("Verlust geteilt durch $k_B$:  ", "loss divided by $k_B$:  ")+num(loss*np.log(2), 2 if loss == 1 else 2), GREY, 20)


@figure("velocity-spread")
def _():
    ax = chart(xlim=(-1700, 1700), ylim=(0, 1.12), yticks=[], xticks=range(-1500, 1501, 500))
    ax.spines["left"].set_visible(False)
    v = np.linspace(-1700, 1700, 500)
    m = GAS
    for temp, col, fill in ((300, TEAL, LIGHT), (1200, ORANGE, PEACH)):
        s = np.sqrt(K*temp/m)
        a = np.sqrt(300/temp)
        y = a*np.exp(-v**2/2/s**2)
        ax.plot(v, y, color=col, zorder=4)
        inside = abs(v) <= s
        ax.fill_between(v[inside], y[inside], color=fill, alpha=.75, zorder=2 if temp == 300 else 1)
        h = a*np.exp(-.5)
        ax.vlines([-s, s], 0, h, col, ls="--", lw=2, zorder=4)
        say(ax, s+(45 if temp == 300 else 40), h+(.04 if temp == 300 else .05), f"{s:.0f} m/s", col, 22, True, "left")
    ax.vlines(0, 0, 1.06, GREY, lw=1.6, ls=":")
    say(ax, 170, 1.0, "300 K", TEAL, 25, True, "left")
    say(ax, 1010, .16+.03, "1200 K", ORANGE, 25, True, "left")
    title(t("Der Gipfel bleibt bei null, die Breite verdoppelt sich", "The peak stays at zero, the width doubles"))
    ax.set_xlabel(t("Geschwindigkeit in x-Richtung in m/s", "velocity in the x direction in m/s"), loc="right")
    plt.gcf().text(.085, .878, t("Wahrscheinlichkeitsdichte · dasselbe Gas · eingefärbt: rund 68 %", "probability density · same gas · shaded: about 68 %"), color=GREY)


@figure("equipartition")
def _():
    ax = canvas()
    title(t("Klassisch trägt jeder quadratische Beitrag im Mittel gleich viel", "Classically, every quadratic term carries the same on average"))
    data = ((40, TEAL, LIGHT, t("einatomiges Gas", "monatomic gas"), ["$v_x$", "$v_y$", "$v_z$"], "$\\frac{3}{2}k_BT$"),
            (425, VIOLET, LILAC, t("Federpendel", "mass on a spring"), [t("Geschwindigkeit", "velocity"), t("Auslenkung", "displacement")], "$k_BT$"),
            (810, ORANGE, PEACH, t("stehende Lichtwelle", "standing light wave"), [t("elektrisch", "electric"), t("magnetisch", "magnetic")], "$k_BT$"))
    for i, (x, col, fill, name, parts, total) in enumerate(data):
        box(ax, x, 50, 350, 540, "white", col)
        cx = x+175
        say(ax, cx, 552, name, col, 24, True)
        if i == 0:
            o = (cx-20, 415)
            for d in ((105, 0), (0, 95), (-62, -52)):
                arrow(ax, o, (o[0]+d[0], o[1]+d[1]), col, 4, 22)
            dot(ax, *o, 20, col)
        elif i == 1:
            xs = np.linspace(0, 1, 200)
            ax.plot([x+50, x+50], [385, 485], color=INK, lw=6)
            ax.plot(x+50+xs*150, 435+24*np.sin(xs*12*np.pi), color=INK, lw=3)
            ax.add_patch(Rectangle((x+200, 402), 66, 66, fc=col))
            arrow(ax, (x+205, 375), (x+305, 375), col, 4, 20, "<|-|>")
        else:
            xs = np.linspace(0, 1, 200)
            ax.plot([x+50, x+50], [375, 495], color=INK, lw=5)
            ax.plot([x+300, x+300], [375, 495], color=INK, lw=5)
            for s in (1, -1):
                ax.plot(x+50+xs*250, 435+s*45*np.sin(3*np.pi*xs), color=col, lw=4 if s > 0 else 2, ls="-" if s > 0 else "--")
            say(ax, cx, 325, t("zwei Momente der Welle", "two moments of the wave"), GREY, 18)
        for j, p in enumerate(parts):
            y = 125+(len(parts)-1-j)*68
            box(ax, x+20, y, 310, 58, fill, col, 2, 10)
            say(ax, x+36, y+28, p, INK, 19.5, False, "left")
            say(ax, x+278, y+28, "$\\frac{1}{2}k_BT$", col, 24, True)
        say(ax, cx, 86, (t("klassisch  ", "classically  ") if i == 2 else t("zusammen  ", "together  "))+total, col, 25, True)


@figure("speed-distribution")
def _():
    ax = canvas()
    title(t("Viele Pfeile mal kleiner Faktor", "Many arrows times a small factor"))
    cx, cy, r, d = 280, 300, 185, 26
    ax.add_patch(Wedge((cx, cy), r+d, 0, 360, width=d, fc=PEACH, ec=ORANGE, lw=2))
    for a in np.arange(12, 372, 30):
        a = np.radians(a)
        arrow(ax, (cx, cy), (cx+(r+d/2)*np.cos(a), cy+(r+d/2)*np.sin(a)), TEAL, 3, 18)
    dot(ax, cx, cy, 8, INK)
    say(ax, cx, 562, t("Alle Pfeile sind gleich lang: gleiches Tempo", "All arrows have equal length: equal speed"), INK, 20)
    say(ax, cx, 50, t("Schnitt durch die Kugelschale", "cut through the spherical shell"), GREY, 19)
    ax2 = chart((.53, .13, .43, .70), xlim=(0, 3), ylim=(0, 1.15), yticks=[], xticks=[])
    v = np.linspace(0, 3, 300)
    ax2.plot(v, v**2/3.2, color=VIOLET, lw=3, ls="--")
    ax2.plot(v, np.exp(-v**2), color=ORANGE, lw=3, ls="--")
    y = v**2*np.exp(-v**2)*np.e*.82
    ax2.fill_between(v, y, color=LIGHT)
    ax2.plot(v, y, color=TEAL, lw=5)
    ax2.vlines(1, 0, .82, TEAL, lw=2, ls=":")
    say(ax2, 1.98, 1.05, t("Zahl der\nZustände", "number\nof states"), VIOLET, 20, True, "left")
    say(ax2, .1, 1.09, t("Boltzmann-Faktor", "Boltzmann factor"), ORANGE, 20, True, "left")
    say(ax2, 1.93, .46, t("Produkt,\nvergrößert\ngezeichnet", "product,\ndrawn\nenlarged"), TEAL, 21, True, "left")
    ax2.set_xlabel(t("Tempo", "speed"), loc="right")


@figure("most-probable-speed")
def _():
    ax = chart(xlim=(0, 1250), ylim=(0, 1.2), yticks=[], xticks=range(0, 1201, 200))
    v = np.linspace(0, 1250, 500)
    vp = np.sqrt(2*K*300/GAS)
    y = lambda v: np.e*(v/vp)**2*np.exp(-(v/vp)**2)
    ax.axvspan(0, vp, color="#eef8f6", zorder=0)
    ax.axvspan(vp, 1250, color="#fdf3ec", zorder=0)
    ax.plot(v, y(v), color=INK, lw=5)
    ax.plot([vp-210, vp+210], [1, 1], color=VIOLET, lw=4)
    ax.vlines(vp, 0, 1, GREY, ls="--", lw=2)
    ax.plot(vp, 1, "o", ms=15, color=VIOLET, zorder=6)
    say(ax, vp+14, .06, f"{vp:.0f} m/s", INK, 24, True, "left")
    say(ax, vp, 1.12, t("Steigung null", "slope zero"), VIOLET, 23, True)
    say(ax, 20, .80, t("Der Gewinn\nan Zuständen\nüberwiegt", "The gain\nin states\nprevails"), TEAL, 21, True, "left", linespacing=1.35)
    say(ax, 800, .80, t("Der Verlust durch den\nBoltzmann-Faktor überwiegt", "The loss due to the\nBoltzmann factor prevails"), ORANGE, 21, True, "left", linespacing=1.35)
    title(t("Am Gipfel gleichen sich Gewinn und Verlust aus", "At the peak, gain and loss cancel"))
    ax.set_xlabel(t("Tempo in m/s", "speed in m/s"), loc="right")
    plt.gcf().text(.085, .878, t("Wahrscheinlichkeitsdichte des Tempos · ein Gas bei 300 K", "probability density of the speed · a gas at 300 K"), color=GREY)


@figure("speed-scaling")
def _():
    ax = chart(xlim=(0, 2300), ylim=(0, 1.14), yticks=[], xticks=range(0, 2001, 500))
    v = np.linspace(0, 2300, 500)
    for temp, col, fill in ((300, TEAL, LIGHT), (1200, ORANGE, PEACH)):
        vp = np.sqrt(2*K*temp/GAS)
        a = np.sqrt(300/temp)
        y = a*np.e*(v/vp)**2*np.exp(-(v/vp)**2)
        ax.fill_between(v, y, color=fill, alpha=.6)
        ax.plot(v, y, color=col)
        ax.vlines(vp, 0, a, col, ls="--", lw=2)
        ax.plot(vp, a, "o", ms=14, color=col)
        say(ax, vp+50, a+.05, f"{temp} K · {vp:.0f} m/s", col, 24, True, "left")
    title(t("Vierfache Temperatur, doppeltes Tempo", "Four times the temperature, twice the speed"))
    ax.set_xlabel(t("Tempo in m/s", "speed in m/s"), loc="right")
    plt.gcf().text(.085, .878, t("Wahrscheinlichkeitsdichte · dasselbe Gas · Gesamtfläche unter jeder Kurve: 1", "probability density · same gas · total area under each curve: 1"), color=GREY)


# --- Part II --------------------------------------------------------------------------------------------------------

UNIT = "µJ/(m³ THz)"


@figure("band-energy-from-curve")
def _():
    ax = chart(xlim=(0, 250), ylim=(0, 25), xticks=range(0, 251, 50), yticks=range(0, 26, 5))
    ax.grid(axis="y", color=GRID)
    f = np.linspace(.01, 250, 600)
    for temp, col in ((1400, ORANGE), (1200, VIOLET), (1000, TEAL)):
        ax.plot(f, spectrum(f, temp), color=col)
    b = np.linspace(50, 60, 40)
    ax.fill_between(b, spectrum(b), color=TEAL, alpha=.45)
    ax.annotate(t("50 bis 60 THz:\n79 µJ je m³", "50 to 60 THz:\n79 µJ per m³"), (56, 2.2), (70, 1.9), color=TEAL, fontsize=21, weight="bold", va="center", linespacing=1.25,
                arrowprops=dict(arrowstyle="-|>", color=TEAL, lw=3, mutation_scale=22))
    say(ax, 83, 20.1, "1400 K", ORANGE, 24, True)
    say(ax, 71, 11.9, "1200 K", VIOLET, 24, True)
    say(ax, 106, 7.0, "1000 K", TEAL, 24, True)
    title(t("Die Höhe ist eine Dichte, die Fläche ist Energie je Volumen", "The height is a density, the area is energy per volume"))
    ax.set_xlabel(t("Frequenz in THz", "frequency in THz"), loc="right")
    plt.gcf().text(.085, .878, t("spektrale Energiedichte in ", "spectral energy density in ")+UNIT, color=GREY)


@figure("cavity-radiation")
def _():
    ax = canvas()
    title(t("Gleiche Temperatur, gleich viel hin wie zurück", "Same temperature: as much goes across as comes back"))
    ax.add_patch(Circle((255, 330), 185, fc="#fde9d9", ec=ORANGE, lw=16))
    poly = np.array([(765, 160), (1110, 135), (1130, 430), (985, 525), (775, 495)])
    ax.add_patch(Polygon(poly, fc="#fde9d9", ec=GREY, lw=16, joinstyle="miter"))
    ax.add_patch(Rectangle((420, 285), 365, 90, fc="#fde9d9", ec="none", zorder=3))
    for y in (285, 375):
        ax.plot([436, 768], [y, y], color=INK, lw=6, zorder=4)
    ax.add_patch(Rectangle((585, 270), 34, 120, fc=VIOLET, zorder=6))
    say(ax, 602, 425, t("Filter 50–60 THz", "filter 50–60 THz"), VIOLET, 21, True)
    arrow(ax, (445, 350), (575, 350), TEAL, 7, 30)
    arrow(ax, (630, 350), (760, 350), TEAL, 7, 30)
    arrow(ax, (760, 310), (630, 310), ORANGE, 7, 30)
    arrow(ax, (575, 310), (445, 310), ORANGE, 7, 30)
    say(ax, 250, 345, "1000 K", ORANGE, 30, True)
    say(ax, 945, 345, "1000 K", ORANGE, 30, True)
    say(ax, 250, 300, t("Keramik, rund", "ceramic, round"), INK, 20)
    say(ax, 945, 300, t("Metall, eckig", "metal, angular"), INK, 20)
    say(ax, 600, 62, t("Sonst würde ein Ofen von selbst heißer als der andere.", "Otherwise one oven would get hotter than the other by itself."), INK, 23)


@figure("black-body-hole")
def _():
    ax = canvas()
    title(t("Hinein findet das Licht, kaum wieder hinaus", "The light finds its way in, but hardly out again"))
    c, R = np.array([745, 345]), 200
    ax.add_patch(Circle(c, R+14, fc="#f1f5f7", ec=GREY, lw=16))
    ax.add_patch(Rectangle((c[0]-R-32, c[1]-27), 60, 54, fc="#f1f5f7", ec="none", zorder=3))
    # the ray is reflected at equal angles; the wall takes 10 % each time
    p, d = np.array([c[0]-R-8., c[1]+6.]), np.array([np.cos(.33), np.sin(.33)])
    photon(ax, p-d*360, p-d*8, "#d9a016", 11, 9, 5)
    left = 1.
    for i in range(9):
        q = p-c
        s = -q@d+np.sqrt((q@d)**2-(q@q-R*R))
        e = p+s*d
        ax.plot([p[0], e[0]], [p[1], e[1]], color="#d9a016", lw=9*left+.6, zorder=4, solid_capstyle="butt")
        n = (e-c)/R
        if i < 4:
            say(ax, *(c+n*(np.array([R+66, R+50]))), f"{100*left*.9:.0f} %", INK, 21, True)
        dot(ax, *e, 9, GREY, z=5)
        d, p, left = d-2*(d@n)*n, e, left*.9
    say(ax, 215, 452, t("Loch", "hole"), INK, 23, True)
    arrow(ax, (258, 440), (c[0]-R-18, c[1]+18), INK, 3, 20)
    say(ax, 215, 130, t("Die Wand nimmt jedes Mal\n10 % auf.", "The wall absorbs 10 %\neach time."), GREY, 21, linespacing=1.4)
    say(ax, 600, 34, t("Nach 50 Treffern ist nur noch ein halbes Prozent übrig: Das Loch ist fast schwarz.", "After 50 hits, only half a percent is left: the hole is almost black."), INK, 22)


def wave(ax, x, y, w, n, amp, col, lw=3):
    xs = np.linspace(0, 1, 120)
    ax.plot(x+xs*w, y+amp*np.sin(n*np.pi*xs), color=col, lw=lw)
    ax.plot(x+xs*w, y-amp*np.sin(n*np.pi*xs), color=col, lw=lw*.5, ls="--")


@figure("three-factors")
def _():
    ax = canvas()
    title(t("Vier Moden mit zusammen vier Photonen", "Four modes with four photons in total"))
    for i, n in enumerate((0, 0, 1, 3)):
        x = 60+i*280
        box(ax, x, 340, 240, 225, "white" if not n else PEACH, ORANGE if n else GREY)
        wave(ax, x+25, 495, 190, 3, 32, TEAL)
        for j in range(n):
            dot(ax, x+120+(j-(n-1)/2)*52, 412, 19, ORANGE)
        say(ax, x+120, 368, f"{n}", ORANGE if n else GREY, 24, True)
    say(ax, 600, 300, t("im Mittel ein Photon je Mode, obwohl zwei Moden leer sind", "one photon per mode on average, although two modes are empty"), INK, 21)
    parts = ((50, 310, TEAL, LIGHT, t("Moden je Volumen\nund Bandbreite", "modes per volume\nand bandwidth"), "$g$"), (445, 310, VIOLET, LILAC, t("Energie je Photon", "energy per photon"), "$E_{Ph}$"),
             (840, 310, ORANGE, PEACH, t("Photonen je Mode", "photons per mode"), "$\\bar{n}$"))
    for x, w, col, fill, a, b in parts:
        box(ax, x, 110, w, 130, fill, col)
        say(ax, x+w/2, 200, a, col, 20 if "\n" in a else 21, True)
        say(ax, x+w/2, 140 if "\n" in a else 150, b, INK, 32)
    say(ax, 402, 172, "×", INK, 36, True)
    say(ax, 797, 172, "×", INK, 36, True)
    say(ax, 600, 55, t("= Energie je Volumen und Bandbreite", "= energy per volume and bandwidth"), INK, 26, True)


@figure("standing-waves-in-cube")
def _():
    ax = canvas()
    title(t("Zwei Halbwellen breit, eine Halbwelle hoch", "Two half waves wide, one half wave high"))
    x0, y0, s = 90, 110, 430
    g = np.linspace(0, 1, 160)
    X, Y = np.meshgrid(g, g)
    cm = mpl.colors.LinearSegmentedColormap.from_list("w", [LILAC, "#ffffff", "#ffd9bf"])
    ax.contourf(x0+X*s, y0+Y*s, np.cos(np.pi*(2*X+Y)), 14, cmap=cm)
    ax.add_patch(Rectangle((x0, y0), s, s, fc="none", ec=INK, lw=5))
    d = np.array([2, 1])/np.sqrt(5)
    p = np.array([x0+s*.2, y0+s*.32])
    arrow(ax, p, p+d*250, TEAL, 6, 30)
    say(ax, x0+s*.52, y0+s*.66, t("Laufrichtung", "direction of travel"), TEAL, 21, True)
    for i in range(2):
        arrow(ax, (x0+i*s/2+4, y0-24), (x0+(i+1)*s/2-4, y0-24), VIOLET, 3, 16, "<|-|>")
        say(ax, x0+s/4+i*s/2, y0-54, t("Halbwelle", "half wave"), VIOLET, 19)
    arrow(ax, (x0-24, y0+4), (x0-24, y0+s-4), ORANGE, 3, 16, "<|-|>")
    say(ax, x0-52, y0+s/2, t("Halbwelle", "half wave"), ORANGE, 19, rotation=90)
    a, u = np.array([640, 190]), 205
    ax.add_patch(Polygon([a, a+[2*u, 0], a+[2*u, u]], fc=LIGHT, ec="none"))
    arrow(ax, a, a+[2*u, 0], VIOLET, 6, 26)
    arrow(ax, a+[2*u, 0], a+[2*u, u], ORANGE, 6, 26)
    arrow(ax, a, a+[2*u, u], TEAL, 6, 28)
    say(ax, *(a+[u, -35]), "2", VIOLET, 30, True)
    say(ax, *(a+[2*u+35, u/2]), "1", ORANGE, 30, True)
    say(ax, *(a+[u-75, u/2+88]), "$r = \\sqrt{2^2+1^2} = \\frac{2L}{\\lambda}$", TEAL, 30, True, rotation=0)
    say(ax, 845, 520, t("Dieselbe Welle als Pfeil im Zahlengitter", "The same wave as an arrow in the number lattice"), INK, 21)
    say(ax, 845, 90, t("Im Würfel kommt die dritte Kante genauso dazu.", "In the cube, the third edge is added in the same way."), GREY, 20)


@figure("modes-in-shell")
def _():
    ax = canvas()
    title(t("Jeder Punkt mit drei positiven Zahlen steht für zwei Moden", "Every point with three positive numbers stands for two modes"))
    o = np.array([230, 230])
    ex, ey, ez = np.array([-118, -92])*.95, np.array([215, -42])*.95, np.array([0, 245])*.95
    P = lambda a, b, c: o+a*ex+b*ey+c*ez
    q = np.linspace(0, np.pi/2, 40)
    def octant(r):
        xy = [P(r*np.cos(a), r*np.sin(a), 0) for a in q]
        yz = [P(0, r*np.cos(a), r*np.sin(a)) for a in q]
        zx = [P(r*np.sin(a), 0, r*np.cos(a)) for a in q]
        return xy, yz, zx
    for v, n in ((ex, "$m_x$"), (ey, "$m_y$"), (ez, "$m_z$")):
        arrow(ax, o, o+v*1.35, GREY, 2.5, 18)
        say(ax, *(o+v*1.35+np.sign(v)*[22, 18]), n, GREY, 21)
    for r, fc, al in ((1.12, "#9fd3cb", .75), (1.12*9.5/11.5, "#e8f6f3", .95)):
        a, b, c = octant(r)
        ax.add_patch(Polygon(a+b+c, fc=fc, ec=TEAL, lw=2.5, alpha=al, zorder=3 if r > 1 else 4))
    say(ax, 250, 62, t("Achtel einer Kugelschale", "one eighth of a spherical shell"), TEAL, 21, True)
    x0, y0, u, r1, r2 = 640, 90, 34, 9.5, 11.5
    ax.add_patch(Wedge((x0, y0), r2*u, 0, 90, width=(r2-r1)*u, fc=LIGHT, ec=TEAL, lw=2.5))
    for i in range(0, 14):
        for j in range(0, 14):
            r = np.hypot(i, j)
            if i and j and r < 12.9:
                on = r1 <= r <= r2
                dot(ax, x0+i*u, y0+j*u, 8 if on else 4.5, TEAL if on else "#a9bcc8", z=5)
    arrow(ax, (x0, y0), (x0+13.6*u, y0), GREY, 2.5, 18)
    arrow(ax, (x0, y0), (x0, y0+13.6*u), GREY, 2.5, 18)
    a = np.radians(38)
    arrow(ax, (x0, y0), (x0+r1*u*np.cos(a), y0+r1*u*np.sin(a)), INK, 3, 20)
    say(ax, x0+4.4*u, y0+4.5*u, "r", INK, 27, True, style="italic")
    a = np.radians(60)
    arrow(ax, (x0+r1*u*np.cos(a), y0+r1*u*np.sin(a)), (x0+r2*u*np.cos(a), y0+r2*u*np.sin(a)), ORANGE, 4, 18)
    say(ax, x0+12.7*u*np.cos(a)+4, y0+12.7*u*np.sin(a)+20, "Δr", ORANGE, 25, True, "left", zorder=8, bbox=dict(fc="white", ec=ORANGE, lw=1.5, boxstyle="round,pad=.18"))
    say(ax, 870, 48, t("Schnitt: Der Abstand wählt die Punkte aus", "cut: the distance selects the points"), TEAL, 21, True)


@figure("mode-density")
def _():
    ax = canvas()
    title(t("Doppelter Radius, vierfache Fläche", "Twice the radius, four times the area"))
    apex = np.array([70, 330])
    def patch(r):
        # square patch of a sphere seen at an angle: corners at depth r
        return np.array([[r, -.30*r], [r+.14*r, -.13*r], [r+.14*r, .36*r], [r, .19*r]])
    S = 235
    p1, p2 = apex+S*patch(1), apex+S*patch(2)
    for a, b in zip(p1, p2):
        ax.plot([apex[0], b[0]], [apex[1], b[1]], color=GREY, lw=1.6, ls="--", zorder=1)
    ax.add_patch(Polygon(p1, fc=LIGHT, ec=TEAL, lw=3, zorder=3))
    ax.add_patch(Polygon(p2, fc=PEACH, ec=ORANGE, lw=3, zorder=2, alpha=.95))
    m = lambda a, b: (a+b)/2
    ax.plot(*zip(m(p2[0], p2[1]), m(p2[2], p2[3])), color=ORANGE, lw=2.4, zorder=3)
    ax.plot(*zip(m(p2[0], p2[3]), m(p2[1], p2[2])), color=ORANGE, lw=2.4, zorder=3)
    dot(ax, *apex, 8, INK)
    say(ax, 330, 175, t("Frequenz f", "frequency f"), TEAL, 22, True)
    say(ax, 565, 100, t("Frequenz 2f", "frequency 2f"), ORANGE, 22, True)
    ax2 = chart((.60, .16, .36, .62), xlim=(0, 2.7), ylim=(0, 4.9), yticks=[1, 4], xticks=[1, 2])
    ax2.set_xticklabels(["f", "2f"], fontsize=24)
    x = np.linspace(0, 2.3, 100)
    ax2.plot(x, x**2, color=GREY, lw=3)
    ax2.add_patch(Rectangle((.88, 0), .24, 1, fc=TEAL))
    ax2.add_patch(Rectangle((1.88, 0), .24, 4, fc=ORANGE))
    ax2.hlines([1, 2, 3], 1.88, 2.12, "white", lw=2.5)
    ax2.set_xlabel(t("Frequenz", "frequency"), loc="right")
    ax2.set_title(t("Moden in gleich schmalen Bändern,\nbezogen auf das Band bei f", "modes in equally narrow bands,\nrelative to the band at f"), loc="left", fontsize=20, color=GREY, pad=12)


@figure("rayleigh-jeans")
def _():
    ax = chart(xlim=(0, 150), ylim=(0, 12), xticks=range(0, 151, 25), yticks=range(0, 13, 3))
    ax.grid(axis="y", color=GRID)
    f = np.linspace(.01, 150, 400)
    p, c = spectrum(f), spectrum(f, kind="classical")
    ax.fill_between(f, p, np.minimum(c, 12), color=PEACH, alpha=.8)
    ax.plot(f, p, color=TEAL)
    k = c <= 10.7
    ax.plot(f[k], c[k], color=ORANGE, ls=(0, (4, 2)))
    arrow(ax, (28.6, 10.43), (30.45, 11.85), ORANGE, 4, 26)
    say(ax, 37, 10.9, t("klassische Vorhersage", "classical prediction"), ORANGE, 24, True, "left")
    say(ax, 92, 6.9, t("wirklicher\nVerlauf", "actual\ncurve"), TEAL, 24, True, "left")
    ax.annotate(t("bei kleinen Frequenzen\nfast gleich", "almost equal at\nlow frequencies"), (7, .45), (30, 1.0), color=GREY, fontsize=19, arrowprops=dict(arrowstyle="-|>", color=GREY, lw=2.4, mutation_scale=18))
    title(t("Klassisch steigt die Kurve ohne Ende", "Classically the curve rises without end"))
    ax.set_xlabel(t("Frequenz in THz", "frequency in THz"), loc="right")
    plt.gcf().text(.085, .878, t("1000 K · Höhe in ", "1000 K · height in ")+UNIT, color=GREY)


@figure("octave-catastrophe")
def _():
    ax = canvas()
    title(t("Jedes Band bis zur doppelten Frequenz: das Achtfache", "Each band up to twice the frequency: eight times as much"))
    # classical energy between f1 and 2 f1 at 1000 K, 8 pi k T (8 f1^3 - f1^3)/(3 c^3), in µJ/m³
    e = [8*np.pi*K*1000*7*(f*1e12)**3/3/C**3*1e6 for f in (10, 20, 40)]
    unit = 430/e[2]
    for i, (f, col, fill) in enumerate(((10, TEAL, LIGHT), (20, VIOLET, LILAC), (40, ORANGE, PEACH))):
        x, h = 150+i*300, e[i]*unit
        ax.add_patch(Rectangle((x, 110), 170, h, fc=fill, ec=col, lw=3))
        for j in range(1, 8 if i == 2 else 1):
            ax.plot([x, x+170], [110+j*h/8]*2, color=col, lw=1.8)
        say(ax, x+85, 110+h+24, f"{e[i]:.0f} µJ/m³", col, 24, True)
        say(ax, x+85, 78, t(f"{f} bis {2*f} THz", f"{f} to {2*f} THz"), INK, 22, True)
    ax.plot([110, 1130], [110, 110], color=GREY, lw=2.5)
    for i in range(2):
        a = (330+i*300, 110+e[i]*unit+45)
        arrow(ax, a, (440+i*300, 110+e[i]*unit+45+(40 if not i else 75)), GREY, 3.5, 22, rad=-.2)
        say(ax, 370+i*300, 110+e[i]*unit+(108 if not i else 135), "× 8", INK, 27, True)
    arrow(ax, (965, 330), (1085, 470), ORANGE, 5, 30)
    say(ax, 1085, 510, t("und so weiter,\nohne Ende", "and so on,\nwithout end"), ORANGE, 23, True)
    say(ax, 600, 32, t("Klassische Vorhersage bei 1000 K, Werte gerundet", "Classical prediction at 1000 K, values rounded"), GREY, 20)


@figure("energy-steps")
def _():
    ax = canvas()
    title(t("Vier Frequenzen, überall 1000 K", "Four frequencies, all at 1000 K"))
    kt, y0 = 128, 95
    ax.add_patch(Rectangle((40, y0), 1120, kt, fc=PEACH, zorder=0))
    ax.plot([40, 1160], [y0+kt]*2, color=ORANGE, lw=3, ls="--")
    say(ax, 1158, y0+kt+22, "$k_BT$", ORANGE, 27, True, "right")
    for i, (f, s) in enumerate(((5, t("0,24 $k_BT$", "0.24 $k_BT$")), (10.4, "½ $k_BT$"), (K*1000/H/1e12, "1 $k_BT$"), (62.5, "3 $k_BT$"))):
        x = 62+i*268
        h = kt*H*f*1e12/(K*1000)
        n = 0
        while y0+n*h < 545:
            ax.plot([x, x+190], [y0+n*h]*2, color=TEAL if n else INK, lw=5 if i else 3.6, zorder=3)
            n += 1
        say(ax, x+95, 588, f"{num(f, 1) if f > 5 else num(f)} THz", TEAL, 25, True)
        say(ax, x+95, 50, t("Stufe: ", "step: ")+s, INK, 21)
        if i == 3:
            arrow(ax, (x+212, y0+4), (x+212, y0+h-4), VIOLET, 3, 18, "<|-|>")
            say(ax, x+228, y0+h*.62, "$hf$", VIOLET, 26, True, "left")


@figure("photon-number-distribution")
def _():
    ax = chart(xlim=(-.6, 6.6), ylim=(0, 56), xticks=range(7), yticks=[0, 10, 20, 30, 40, 50])
    ax.grid(axis="y", color=GRID)
    v = [50*.5**n for n in range(7)]
    ax.bar(range(7), v, .62, color=[GREY]+[ORANGE]*6)
    for n, y in enumerate(v[:4]):
        say(ax, n, y+2.4, num(y)+" %", GREY if not n else ORANGE, 24, True)
    for n in range(3):
        arrow(ax, (n+.36, v[n]*(.93, .93, 1)[n]), (n+.93, v[n+1]+(5.6, 5.6, 4.8)[n]), TEAL, 3, 20, rad=-.25)
        say(ax, n+1.02, max(v[n]*.93+1.5, v[n+1]+9), "× ½", TEAL, 23, True, "left")
    title(t("Jedes weitere Photon halb so oft", "Each further photon half as often"))
    ax.set_xlabel(t("Photonen in der Mode", "photons in the mode"), loc="right")
    plt.gcf().text(.085, .878, t("Anteil der Momentaufnahmen in % bei q = ½", "share of the snapshots in % for q = ½"), color=GREY)


@figure("mean-photon-number")
def _():
    ax = canvas()
    title(t("Nach jedem Photon beginnt das Spiel von vorn", "After every photon the game starts afresh"))
    ax.add_patch(Circle((235, 350), 100, fc=LILAC, ec=VIOLET, lw=5))
    say(ax, 235, 365, t("Münze", "toss"), VIOLET, 27, True)
    say(ax, 235, 325, t("werfen", "a coin"), VIOLET, 22)
    box(ax, 640, 400, 470, 130, PEACH, ORANGE)
    dot(ax, 700, 465, 24, ORANGE)
    say(ax, 745, 485, t("ein Photon", "one photon"), ORANGE, 25, True, "left")
    say(ax, 745, 442, t("und noch einmal von vorn", "and start again"), INK, 22, False, "left")
    box(ax, 640, 180, 470, 110, "#f1f5f7", GREY)
    say(ax, 875, 235, t("Schluss, kein weiteres Photon", "stop, no further photon"), GREY, 23, True)
    arrow(ax, (330, 392), (632, 462), ORANGE, 5, 28)
    arrow(ax, (330, 308), (632, 238), GREY, 5, 28)
    say(ax, 470, 462, t("Kopf: q", "heads: q"), ORANGE, 24, True)
    say(ax, 470, 238, t("Zahl: 1 − q", "tails: 1 − q"), GREY, 24, True)
    arrow(ax, (875, 536), (235, 456), ORANGE, 4, 28, rad=.24)
    say(ax, 330, 82, "$\\bar{n} = q\\,(1+\\bar{n})$", INK, 36, True)
    arrow(ax, (480, 82), (550, 82), INK, 4, 24)
    say(ax, 855, 82, "$\\bar{n} = \\frac{q}{1-q} = \\frac{1}{e^{hf/(k_BT)}-1}$", INK, 40, True)
    say(ax, 105, 82, t("im Mittel", "on average"), GREY, 23)


@figure("derive-law")
def _():
    plt.figure(figsize=(W/100, HT/100))
    f = np.linspace(.5, 200, 400)
    x = H*f*1e12/(K*1000)
    data = ((f**2, TEAL, LIGHT, t("Moden je Volumen\nund Bandbreite", "modes per volume\nand bandwidth"), "$\\frac{8\\pi f^2}{c^3}$"), (f, VIOLET, LILAC, t("Energie je Photon", "energy per photon"), "$hf$"),
            (1/np.expm1(x), ORANGE, PEACH, t("Photonen je Mode", "photons per mode"), "$\\frac{1}{e^{hf/(k_BT)}-1}$"))
    for i, (y, col, fill, name, form) in enumerate(data):
        ax = chart((.05+i*.325, .58, .25, .23), xlim=(0, 200), ylim=(0, 2.4 if i == 2 else max(y)*1.02), xticks=[], yticks=[])
        ax.set_xlabel("$f$", loc="right", fontsize=20, labelpad=2)
        ax.fill_between(f, y, color=fill)
        ax.plot(f, y, color=col)
        plt.gcf().text(.175+i*.325, .865, name, color=col, fontsize=19 if i == 0 else 22, weight="bold", ha="center", va="center", linespacing=1.1)
        ax.text(.62 if i == 2 else .5, .72, form, transform=ax.transAxes, fontsize=27 if i < 2 else 30, ha="center", va="center")
        if i < 2:
            plt.gcf().text(.336+i*.325, .69, "×", fontsize=38, weight="bold", ha="center", va="center")
    ax = chart((.085, .12, .87, .37), xlim=(0, 200), ylim=(0, 9.6), xticks=range(0, 201, 50), yticks=[0, 4, 8])
    p = spectrum(f)
    ax.fill_between(f, p, color="#dff2ee")
    ax.plot(f, p, color=INK, lw=5)
    ax.vlines(58.8, 0, spectrum(58.8), GREY, ls="--", lw=2)
    say(ax, 61.5, 1.1, num(58.8)+" THz", GREY, 21, True, "left")
    say(ax, 100, 7.9, t("Energie je Volumen und Bandbreite", "energy per volume and bandwidth"), INK, 23, True, "left")
    say(ax, 126, 5.7, t("1000 K, in ", "1000 K, in ")+UNIT, GREY, 19, False, "left")
    plt.gcf().text(.035, .31, "=", fontsize=40, weight="bold", ha="center", va="center")
    ax.set_xlabel(t("Frequenz in THz", "frequency in THz"), loc="right")
    title(t("Zwei Faktoren steigen, einer fällt", "Two factors rise, one falls"))


@figure("limits-of-law")
def _():
    ax = chart(xlim=(0, 7), ylim=(0, 2.5), xticks=range(8), yticks=[0, .5, 1, 1.5, 2])
    ax.set_yticklabels([num(v) for v in (0, .5, 1, 1.5, 2)])
    ax.grid(axis="y", color=GRID)
    x = np.linspace(.001, 7, 500)
    ax.axhline(1, color=TEAL, lw=5)
    c, w = np.expm1(x)/x, -np.expm1(-x)
    ax.plot(x[c < 2.5], c[c < 2.5], color=ORANGE)
    ax.plot(x, w, color=VIOLET)
    say(ax, 1.62, 2.2, t("klassische Formel", "classical formula"), ORANGE, 24, True, "left")
    say(ax, 1.3, .5, t("Wiensche Formel", "Wien's formula"), VIOLET, 24, True, "left")
    say(ax, 4.6, 1.17, t("Plancksches Gesetz", "Planck's law"), TEAL, 24, True, "left")
    say(ax, 1.62, 2.02, t("trifft bei kleinem x", "right for small x"), ORANGE, 20, False, "left")
    say(ax, 1.3, .32, t("trifft bei großem x", "right for large x"), VIOLET, 20, False, "left")
    title(t("Jede Näherung passt an einem Ende der Kurve", "Each approximation fits one end of the curve"))
    ax.set_xlabel("$x = hf/(k_BT)$", loc="right", fontsize=23)
    plt.gcf().text(.085, .878, t("Näherung geteilt durch das Plancksche Gesetz", "approximation divided by Planck's law"), color=GREY)


@figure("compute-band")
def _():
    ax = canvas()
    title(t("Von der Temperatur zur Energie und zurück", "From the temperature to the energy and back"))
    m = lambda z, e: f"${num(z).replace(',', '{,}')}\\cdot 10^{{{e}}}\\,/\\mathrm{{m^3}}$"
    steps = ((t("Vergleichen", "Compare"), "$x = \\frac{hf}{k_BT}$", num(2.64), VIOLET, LILAC),
             (t("Besetzen", "Occupy"), "$\\bar{n} = \\frac{1}{e^x-1}$", num(.077), ORANGE, PEACH),
             (t("Moden zählen", "Count modes"), "$g\\,\\Delta f$", m(2.8, 16), TEAL, LIGHT),
             (t("Photonen", "Photons"), "$g\\,\\Delta f\\cdot\\bar{n}$", m(2.2, 15), TEAL, LIGHT),
             (t("Energie", "Energy"), "$\\cdot\\,hf$", "79 µJ/m³", INK, "#eaf0f4"))
    for i, (a, b, c, col, fill) in enumerate(steps):
        x = 22+i*236
        box(ax, x, 270, 208, 250, fill, col)
        dot(ax, x+104, 520, 24, col)
        say(ax, x+104, 519, str(i+1), "white", 23, True, zorder=6)
        say(ax, x+104, 468, a, col, 22, True)
        say(ax, x+104, 398, b, INK, 27)
        say(ax, x+104, 312, c, col, 21 if "mathrm" in c else 24, True)
        if i < 4:
            arrow(ax, (x+209, 395), (x+235, 395), GREY, 3.5, 20)
    arrow(ax, (1060, 258), (380, 258), ORANGE, 4, 26, rad=-.17)
    say(ax, 720, 152, t("gemessene Energie je m³ geteilt durch $g\\,\\Delta f\\cdot hf$", "measured energy per m³ divided by $g\\,\\Delta f\\cdot hf$"), ORANGE, 20)
    arrow(ax, (330, 258), (140, 258), ORANGE, 4, 26, rad=-.35)
    say(ax, 235, 175, "$e^x = 1+\\frac{1}{\\bar{n}}$", ORANGE, 25)
    arrow(ax, (70, 262), (70, 120), ORANGE, 4, 26)
    say(ax, 24, 88, t("Temperatur", "temperature")+"  $T = \\frac{hf}{k_B\\,x}$", ORANGE, 23, True, "left")
    say(ax, 760, 45, t("Beispiel: 50 bis 60 THz bei 1000 K, gerechnet mit 55 THz", "Example: 50 to 60 THz at 1000 K, calculated at 55 THz"), GREY, 20)


@figure("scaling")
def _():
    ax = chart(xlim=(0, 420), ylim=(0, 72), xticks=range(0, 401, 100), yticks=range(0, 61, 20))
    ax.grid(axis="y", color=GRID)
    f = np.linspace(.1, 420, 700)
    for temp, col, fill in ((2000, ORANGE, PEACH), (1000, TEAL, LIGHT)):
        y = spectrum(f, temp)
        ax.fill_between(f, y, color=fill, alpha=.7)
        ax.plot(f, y, color=col)
    for f0 in (58.8, 110):
        a, b = (f0, float(spectrum(f0))), (2*f0, float(spectrum(2*f0, 2000)))
        ax.plot(*a, "o", ms=13, color=TEAL, zorder=6)
        ax.plot(*b, "o", ms=13, color=ORANGE, zorder=6)
        arrow(ax, (a[0]+1.5, a[1]+1.4), (b[0]-2.2, b[1]-1.8), INK, 3, 20, ls="--")
    say(ax, 128, 66.6, t("Gipfel bei 117,6 THz", "peak at 117.6 THz"), ORANGE, 22, True, "left")
    say(ax, 235, 45, "2000 K", ORANGE, 25, True, "left")
    say(ax, 122, 5.6, "1000 K", TEAL, 22, True, "left")
    say(ax, 268, 30, t("doppelte Frequenz,\nachtfache Höhe", "twice the frequency,\neight times the height"), INK, 21, False, "left")
    title(t("Doppelte Temperatur: Jeder Punkt folgt derselben Regel", "Twice the temperature: every point follows the same rule"))
    ax.set_xlabel(t("Frequenz in THz", "frequency in THz"), loc="right")
    plt.gcf().text(.085, .878, t("spektrale Energiedichte in ", "spectral energy density in ")+UNIT, color=GREY)


# ASTM G173-03, extraterrestrial spectrum, power in bands of 10 THz in W/m², from the first band given below
SOLAR_START, SOLAR = 80, [
    5.7, 7.0, 8.3, 9.6, 11.4, 13.0, 14.6, 16.3, 17.9, 19.5, 21.0, 21.8, 22.2, 22.5, 22.9, 23.6,
    23.9, 24.0, 24.0, 23.9, 24.2, 24.5, 24.8, 24.7, 24.9, 24.7, 24.4, 24.1, 24.4, 24.2, 24.3, 24.1,
    23.7, 23.4, 23.4, 23.2, 23.0, 22.2, 22.3, 22.0, 21.5, 21.4, 20.8, 20.7, 20.0, 19.2, 18.8, 18.1,
    17.6, 16.6, 16.6, 16.2, 16.0, 14.9, 15.7, 15.0, 14.6, 14.2, 13.7, 12.5, 11.2, 9.3, 10.3, 10.2,
    10.0, 9.3, 9.5, 6.4, 5.5, 5.1, 4.8, 5.7, 5.0, 5.6, 4.6, 3.9, 4.4, 4.0, 3.8, 3.8,
    3.7, 3.5, 3.7, 3.5, 2.7, 2.6, 2.3, 2.3, 2.1, 1.9, 1.9, 1.4,
]


@figure("temperature-from-spectrum")
def _():
    ax = chart(xlim=(0, 1000), ylim=(0, 1.14), xticks=range(0, 1001, 200), yticks=[0, .5, 1])
    ax.set_yticklabels(["0", "50", "100"])
    ax.axvspan(430, 750, color=LILAC, zorder=-1)
    say(ax, 640, 1.06, t("sichtbares Licht", "visible light"), VIOLET, 20, True)
    p = np.array(SOLAR)
    mid = SOLAR_START+5+10*np.arange(len(p))
    ax.bar(mid, p/p.max(), 9, color="#f1b48f")
    i = p.argmax()
    ax.bar(mid[i], 1, 9, color=ORANGE)
    ax.axvspan(0, 75, ymax=.30, fc="white", ec=GREY, hatch="//", lw=0, alpha=.55, zorder=-1)  # the table ends at 4000 nm
    say(ax, 8, .70, t("Tabelle endet\nbei 75 THz", "table ends\nat 75 THz"), GREY, 18, True, "left", linespacing=1.2)
    ax.annotate("", (38, .36), (38, .62), arrowprops=dict(arrowstyle="-|>", color=GREY, lw=2, mutation_scale=16, shrinkA=0, shrinkB=0))
    f = np.linspace(1, 1000, 600)
    # black body of 5772 K with the size and the distance of the Sun: solid angle of the disc from 1361 W/m²
    solid = 1361/(5.670374e-8*5772**4)
    flux = C/4*spectrum(f, 5772)*1e-6*10*solid
    ax.plot(f, flux/p.max(), color=TEAL)
    say(ax, 14, 1.03, t("stärkstes Band:\n325 THz", "strongest band:\n325 THz"), ORANGE, 22, True, "left", linespacing=1.3)
    ax.annotate("", (mid[i], 1.0), (224, 1.065), arrowprops=dict(arrowstyle="-|>", color=ORANGE, lw=3, mutation_scale=20, shrinkA=0))
    say(ax, 560, .87, t("schwarzer Körper, 5772 K", "black body, 5772 K"), TEAL, 22, True, "left")
    title(t("Das Sonnenlicht folgt fast der Planck-Kurve", "Sunlight almost follows the Planck curve"))
    ax.set_xlabel(t("Frequenz in THz", "frequency in THz"), loc="right")
    plt.gcf().text(.085, .878, t("Leistung je 10-THz-Band, stärkstes Band = 100 · Daten: ASTM G173-03", "power per 10 THz band, strongest band = 100 · data: ASTM G173-03"), color=GREY)


@figure("effective-temperature")
def _():
    ax = canvas()
    title(t("Halbe Temperatur, gleiche Leistung", "Half the temperature, the same power"))
    small, big = 52, 208
    ax.add_patch(Circle((215, 350), small, fc="#f7c97a", ec="#d9a016", lw=4))
    ax.add_patch(Circle((890, 350), big, fc="#f3b39b", ec=ORANGE, lw=4))
    for x, rad, temp, n in ((215, small, "5800 K", 16), (890, big, "2900 K", 1)):
        for j in range(16):
            a = 2*np.pi*(j+.5)/16
            u = np.array([np.cos(a), np.sin(a)])
            arrow(ax, np.array([x, 350])+u*(rad+8), np.array([x, 350])+u*(rad+48), "#d9a016", 3.5, 17)
    say(ax, 215, 350, "5800 K", INK, 20, True, zorder=6)
    say(ax, 890, 400, "2900 K", INK, 30, True, zorder=6)
    ax.plot([890, 890+big], [350, 350], color=INK, lw=3, zorder=6)
    say(ax, 890+big/2, 325, t("Radius 4 R", "radius 4 R"), INK, 22, True, zorder=6)
    dot(ax, 890, 350, 6, INK, z=7)
    say(ax, 215, 215, t("Sonne, Radius R", "Sun, radius R"), INK, 21, True)
    say(ax, 515, 470, t("je Quadratmeter\nnur noch", "per square meter\nonly"), GREY, 21)
    say(ax, 510, 385, "$\\left(\\frac{1}{2}\\right)^4 = \\frac{1}{16}$", ORANGE, 34, True)
    arrow(ax, (380, 330), (610, 330), GREY, 4, 26)
    say(ax, 500, 285, t("also 16-fache Fläche", "so 16 times the area"), INK, 21, True)
    say(ax, 335, 88, "$P = \\sigma A\\,T^4$", INK, 36, True)
    say(ax, 335, 38, t("16 gleiche Pfeile auf beiden Seiten: gleiche Leistung", "16 equal arrows on both sides: equal power"), GREY, 19)


@figure("per-wavelength")
def _():
    ax = canvas()
    title(t("Zwei Bänder, beide 100 nm breit", "Two bands, both 100 nm wide"))
    xl = lambda nm: 90+(nm-350)*1020/800
    xf = lambda th: 90+(th-250)*1020/600
    yl, yf = 470, 200
    ax.plot([xl(350), xl(1150)], [yl]*2, color=INK, lw=4)
    ax.plot([xf(250), xf(850)], [yf]*2, color=INK, lw=4)
    for nm in range(400, 1101, 100):
        ax.plot([xl(nm)]*2, [yl-9, yl+9], color=INK, lw=2.5)
        say(ax, xl(nm), yl+92, str(nm), GREY, 20)
    for th in range(300, 801, 100):
        ax.plot([xf(th)]*2, [yf-9, yf+9], color=INK, lw=2.5)
        say(ax, xf(th), yf-92, str(th), GREY, 20)
    say(ax, 1150, yl+128, t("Wellenlänge in nm", "wavelength in nm"), INK, 21, True, "right")
    say(ax, 1150, yf-128, t("Frequenz in THz", "frequency in THz"), INK, 21, True, "right")
    for a, b, col, fill in ((450, 550, TEAL, LIGHT), (829, 929, ORANGE, PEACH)):
        fa, fb = C/a*1e-3, C/b*1e-3
        ax.add_patch(Rectangle((xl(a), yl), xl(b)-xl(a), 62, fc=fill, ec=col, lw=3, zorder=3))
        ax.add_patch(Rectangle((xf(fb), yf-62), xf(fa)-xf(fb), 62, fc=fill, ec=col, lw=3, zorder=3))
        ax.add_patch(Polygon([(xl(a), yl), (xl(b), yl), (xf(fb), yf), (xf(fa), yf)], fc=fill, alpha=.45, ec=col, lw=1.6, ls="--", zorder=2))
        say(ax, (xl(a)+xl(b))/2, yl+31, "100 nm", col, 23, True, zorder=6)
        wide = fa-fb > 60
        say(ax, (xf(fa)+xf(fb))/2 if wide else xf(fa)+12, yf-31, f"{fa-fb:.0f} THz", col, 23, True, "center" if wide else "left", zorder=6)


def levels(ax, x, w, y1, y2):
    ax.plot([x, x+w], [y1]*2, color=INK, lw=6)
    ax.plot([x, x+w], [y2]*2, color=INK, lw=6)


def photon(ax, a, b, col=ORANGE, n=5, amp=11, lw=3.5):
    a, b = np.array(a, float), np.array(b, float)
    d = b-a
    ln = np.hypot(*d)
    u, v = d/ln, np.array([-d[1], d[0]])/ln
    s = np.linspace(0, 1, 160)
    e = a+u*(ln-20)
    pts = a+np.outer(s*(ln-20), u)+np.outer(amp*np.sin(2*np.pi*n*s), v)
    ax.plot(pts[:, 0], pts[:, 1], color=col, lw=lw, zorder=5)
    arrow(ax, e-u*2, b, col, lw, 22)


@figure("rate-balance")
def _():
    ax = canvas()
    title(t("Ein Weg hinauf, zwei Wege hinab", "One way up, two ways down"))
    y1, y2 = 170, 450
    data = ((40, TEAL, t("Absorption", "absorption"), t("braucht Licht", "needs light"), "$B_{12}\\,u_f\\,N_1$"), (430, GREY, t("spontane Emission", "spontaneous emission"), t("geschieht von selbst", "happens by itself"), "$A\\,N_2$"),
            (820, ORANGE, t("stimulierte Emission", "stimulated emission"), t("braucht Licht", "needs light"), "$B_{21}\\,u_f\\,N_2$"))
    for i, (x, col, name, how, rate) in enumerate(data):
        levels(ax, x+60, 230, y1, y2)
        cx = x+175
        say(ax, cx, 575, name, col, 24, True)
        say(ax, cx, 540, how, GREY, 19)
        up = i == 0
        arrow(ax, (cx, y1+16 if up else y2-16), (cx, y2-10 if up else y1+10), col, 7, 32)
        dot(ax, cx, y1 if up else y2, 17, col)
        if up:
            photon(ax, (x-10, 310), (cx-22, 310), ORANGE)
        elif i == 1:
            photon(ax, (cx+22, 310), (cx+156.4, 310), ORANGE, 4)
        else:
            photon(ax, (x+18.6, 310), (cx-22, 310), ORANGE, 4)
            photon(ax, (cx+22, 340), (cx+185, 340), ORANGE)
            photon(ax, (cx+22, 280), (cx+185, 280), ORANGE)
        say(ax, cx, 92, rate, col, 31, True)
    say(ax, 88, y1-28, t("unten", "lower"), GREY, 18, ha="left")
    say(ax, 88, y2+26, t("oben", "upper"), GREY, 18, ha="left")
    say(ax, 600, 38, t("Übergänge je Sekunde. Im Gleichgewicht: hinauf = hinab.", "Transitions per second. In equilibrium: up = down."), INK, 21)


@figure("einstein-coefficients")
def _():
    ax = canvas()
    title(t("Je Atom, gemessen an der spontanen Emission: hinauf $\\bar{n}$, hinab $1+\\bar{n}$", "Per atom, relative to spontaneous emission: up $\\bar{n}$, down $1+\\bar{n}$"))
    y1, y2 = 200, 500
    levels(ax, 70, 560, y1, y2)
    say(ax, 645, y2, t("oben: $N_2$", "upper: $N_2$"), INK, 22, False, "left")
    say(ax, 645, y1, t("unten: $N_1$", "lower: $N_1$"), INK, 22, False, "left")
    for i in range(2):
        arrow(ax, (150+i*50, y1+8), (150+i*50, y2-8), TEAL, 9, 32)
    arrow(ax, (400, y2-8), (400, y1+8), GREY, 9, 32)
    for i in range(2):
        arrow(ax, (490+i*50, y2-8), (490+i*50, y1+8), ORANGE, 9, 32)
    say(ax, 175, 548, "$\\bar{n}$", TEAL, 34, True)
    say(ax, 400, 548, "1", GREY, 32, True)
    say(ax, 515, 548, "$\\bar{n}$", ORANGE, 34, True)
    say(ax, 455, 548, "+", INK, 30, True)
    say(ax, 175, 158, t("Absorption", "absorption"), TEAL, 20, True)
    say(ax, 372, 158, t("spontan", "spontaneous"), GREY, 20, True)
    say(ax, 535, 158, t("stimuliert", "stimulated"), ORANGE, 20, True)
    box(ax, 830, 160, 340, 390, "#f4f8fa", INK)
    say(ax, 1000, 505, t("Bilanz", "balance"), GREY, 21)
    say(ax, 1000, 450, "$N_1\\,\\bar{n} = N_2\\,(1+\\bar{n})$", INK, 26, True)
    arrow(ax, (1000, 415), (1000, 375), INK, 4, 22)
    say(ax, 1022, 395, "$q = N_2/N_1$", GREY, 20, False, "left")
    say(ax, 1000, 335, "$\\bar{n} = q\\,(1+\\bar{n})$", INK, 28, True)
    arrow(ax, (1000, 300), (1000, 260), INK, 4, 22)
    say(ax, 1022, 281, "$q = e^{-hf/(k_BT)}$", GREY, 20, False, "left")
    say(ax, 1000, 208, "$\\bar{n} = \\frac{1}{e^{hf/(k_BT)}-1}$", INK, 30, True)
    say(ax, 600, 72, t("Im Mittel zwei Photonen je Mode, also $N_1$ : $N_2$ = 3 : 2.\nDie Raten sind dann 3 · 2$A$ hinauf und 2 · 3$A$ hinab.", "With two photons per mode on average, $N_1$ : $N_2$ = 3 : 2.\nThe rates are then 3 · 2$A$ up and 2 · 3$A$ down."), GREY, 20, linespacing=1.4)


@figure("amplification-condition")
def _():
    ax = canvas()
    title(t("Wo mehr Atome sind, entscheidet", "What matters is where more atoms are"))
    for y0, up, low, wi, wo, col, fill, head in ((345, 2, 6, 5, 2, TEAL, LIGHT, t("mehr unten: das Licht wird schwächer", "more atoms down: the light gets weaker")),
                                                 (60, 6, 2, 2, 5, ORANGE, PEACH, t("mehr oben: das Licht wird stärker", "more atoms up: the light gets stronger"))):
        box(ax, 340, y0, 520, 215, fill, col)
        for yy, n in ((y0+162, up), (y0+52, low)):
            ax.plot([380, 820], [yy-19]*2, color=INK, lw=4, zorder=3)
            for j in range(n):
                dot(ax, 600+(j-(n-1)/2)*66, yy, 17, col, z=5)
        for n, xa, xb in ((wi, 60, 325), (wo, 875, 1140)):
            for j in range(n):
                photon(ax, (xa, y0+108+(j-(n-1)/2)*34), (xb, y0+108+(j-(n-1)/2)*34), "#d9a016", 6, 8, 3)
        say(ax, 600, y0+238, head, col, 23, True)


# ASTM G173-03, mean height in hundredths of W/(m² nm) for strips of 10 nm from 280 nm on, outside the atmosphere
# (extraterrestrial) and at the ground (global tilt)
OUTSIDE = [
    28, 54, 57, 70, 86, 96, 95, 99, 112, 114, 101, 116, 172, 173, 167, 164, 192, 203, 202, 203, 193, 195, 192, 183,
    187, 189, 185, 185, 184, 183, 181, 178, 175, 170, 168, 164, 160, 152, 156, 151, 147, 145, 141, 136, 134, 131, 128, 127,
    123, 121, 119, 114, 112, 110, 107, 105, 102, 97, 97, 96, 94, 93, 91, 89, 87, 86, 83, 81, 79, 78, 77, 75,
    73, 72, 70, 68, 67, 65, 63, 62, 61, 59, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50, 49, 49, 48, 47,
    46, 45, 44, 44, 42, 42, 41, 40, 39, 38, 38, 37, 36, 36, 35, 35, 34, 34, 33, 33, 32, 31, 31, 30,
    30, 30, 29, 29, 28, 28, 27, 27, 26, 26, 25, 25, 25, 24, 24, 23, 23, 23, 22, 22, 21, 21, 20, 20,
    20, 19, 19, 18, 18, 18, 17, 17, 17, 16, 16, 16, 15, 15, 15, 14, 14, 14, 14, 14, 13, 13, 12, 13,
    12, 12, 12, 12, 12, 11, 11, 11, 11, 10, 10, 10, 10, 10, 10, 9, 9, 9, 9, 9, 8, 9, 8, 8,
    8, 8, 8, 8, 8, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6,
    6, 5, 5, 5, 5, 5,
]
GROUND = [
    0, 0, 2, 13, 32, 43, 48, 53, 64, 68, 63, 75, 115, 120, 119, 120, 143, 154, 156, 158, 153, 157, 154, 149,
    153, 155, 153, 153, 151, 148, 149, 145, 147, 145, 142, 143, 142, 136, 141, 140, 128, 127, 130, 120, 109, 119, 124, 118,
    72, 117, 115, 109, 108, 93, 91, 97, 100, 96, 96, 95, 93, 79, 71, 66, 69, 27, 34, 36, 52, 63, 71, 74,
    72, 71, 69, 68, 66, 64, 62, 61, 58, 54, 46, 25, 12, 18, 19, 26, 40, 44, 42, 45, 43, 45, 46, 47,
    46, 44, 38, 41, 41, 40, 35, 31, 26, 18, 9, 0, 0, 0, 0, 0, 0, 1, 3, 3, 5, 9, 8, 8,
    12, 19, 22, 25, 27, 27, 27, 27, 26, 24, 25, 25, 23, 23, 24, 23, 22, 22, 21, 21, 21, 20, 20, 19,
    18, 17, 16, 16, 14, 12, 9, 5, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1,
    3, 7, 8, 7, 3, 3, 7, 9, 8, 6, 6, 8, 9, 9, 9, 9, 9, 9, 9, 8, 8, 8, 8, 8,
    7, 8, 8, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 5, 5, 5, 4, 4, 4, 4, 4, 3, 3, 3,
    2, 2, 2, 1, 1, 0,
]


@figure("dark-lines")
def _():
    ax = canvas()
    title(t("In der Linie sieht man höheres, kühleres Gas", "In the line you see higher, cooler gas"))
    # four layers of gas, the hottest at the bottom
    layers = (("#efa27f", 6600), ("#f4bd9f", 5800), ("#f8d5c0", 5000), ("#fcebe0", 4400))
    for i, (fill, temp) in enumerate(layers):
        ax.add_patch(Rectangle((40, 80+i*90), 500, 90, fc=fill, ec="white", lw=2))
        say(ax, 222, 125+i*90, f"{temp} K", INK, 22, True)
    ax.plot([40, 540], [440, 440], color=GREY, lw=2, ls=(0, (5, 3)))
    say(ax, 290, 52, t("Photosphäre der Sonne, schematisch", "photosphere of the Sun, schematic"), GREY, 19)
    photon(ax, (125, 215), (125, 545), ORANGE, 7, 11, 4.5)
    dot(ax, 125, 215, 11, ORANGE)
    say(ax, 125, 578, t("neben der Linie", "beside the line"), ORANGE, 22, True)
    photon(ax, (455, 105), (455, 222), GREY, 2.5, 11, 3.5)
    for a, b in (((439, 228), (471, 260)), ((439, 260), (471, 228))):
        ax.plot(*zip(a, b), color=GREY, lw=5, zorder=6)
    say(ax, 426, 246, t("verschluckt", "absorbed"), GREY, 20, False, "right")
    photon(ax, (455, 305), (455, 545), VIOLET, 5, 11, 4.5)
    dot(ax, 455, 305, 11, VIOLET)
    say(ax, 455, 578, t("in der Linie", "in the line"), VIOLET, 22, True)
    ax = chart((.565, .155, .40, .645), xlim=(485, 515), ylim=(0, 1.16), xticks=[490, 500, 510], yticks=[0, .5, 1])
    ax.set_yticklabels(["0", num(.5), "1"])
    f = np.linspace(485, 515, 1201)
    hot, cool = (spectrum(f, temp)/spectrum(500, 5800) for temp in (5800, 5000))
    line = hot-(hot-cool)*np.exp(-((f-500)/1.6)**2)
    ax.fill_between(f, line, color="#f4f8fa")
    ax.plot(f, hot, color=ORANGE, lw=2.6, ls="--")
    ax.plot(f, cool, color=VIOLET, lw=2.6, ls="--")
    ax.plot(f, line, color=INK, lw=4.5)
    low = float(spectrum(500, 5000)/spectrum(500, 5800))
    ax.plot(500, low, "o", ms=13, color=VIOLET, zorder=6)
    say(ax, 500, low-.095, num(low, 2), VIOLET, 24, True)
    say(ax, 486, 1.075, t("Planck-Kurve für 5800 K", "Planck curve for 5800 K"), ORANGE, 20, True, "left")
    say(ax, 486, low-.075, "5000 K", VIOLET, 20, True, "left")
    say(ax, 500, .07, t("Linie stark verbreitert gezeichnet", "line drawn much wider than it is"), GREY, 18)
    ax.set_xlabel(t("Frequenz in THz", "frequency in THz"), loc="right")
    plt.gcf().text(.565, .845, t("Helligkeit, 5800 K bei 500 THz = 1", "brightness, 5800 K at 500 THz = 1"), color=GREY, fontsize=19)


@figure("atmospheric-windows")
def _():
    ax = chart((.075, .15, .885, .70), xlim=(280, 2500), ylim=(0, 2.35), xticks=[280, *range(500, 2501, 500)], yticks=[0, 1, 2])  # the table begins at 280 nm
    ax.axvspan(400, 700, color=LILAC, zorder=-2)
    say(ax, 550, 2.25, t("sichtbar", "visible"), VIOLET, 20, True)
    edges = 280+10*np.arange(len(OUTSIDE)+1)
    ax.stairs(np.array(OUTSIDE)/100, edges, fill=True, color="#f1b48f", zorder=1)
    ax.stairs(np.array(GROUND)/100, edges, fill=True, color=TEAL, zorder=2)
    for y, fill, col, name in ((2.06, "#f1b48f", ORANGE, t("außerhalb der Atmosphäre", "outside the atmosphere")), (1.83, TEAL, TEAL, t("am Boden", "at the ground"))):
        ax.add_patch(Rectangle((1330, y-.07), 52, .14, fc=fill, lw=0))
        say(ax, 1410, y, name, col, 22, True, "left")

    def gap(name, label, *tips):
        say(ax, *label, name, INK, 20)
        for a, b in tips:
            ax.annotate("", b, a, arrowprops=dict(arrowstyle="-|>", color=INK, lw=2, mutation_scale=16, shrinkA=0, shrinkB=0), zorder=6)
    gap(t("Streuung", "scattering"), (915, 1.87), ((765, 1.80), (610, 1.62)))
    gap(t("Ozon", "ozone"), (364, 1.94), ((338, 1.85), (302, .50)))
    gap(t("Sauerstoff", "oxygen"), (880, 1.55), ((850, 1.46), (767, .80)))
    gap(t("Wasserdampf", "water vapor"), (1230, 1.14), ((1150, 1.05), (942, .47)), ((1200, 1.05), (1130, .30)), ((1290, 1.05), (1380, .10)))
    gap(t("Fenster", "window"), (1640, .58), ((1640, .50), (1640, .26)))
    gap(t("Wasserdampf", "water vapor"), (1890, .43), ((1880, .35), (1875, .05)))
    title(t("Manche Wellenlängen kommen gut durch, andere fast gar nicht", "Some wavelengths get through well, others hardly at all"))
    ax.set_xlabel(t("Wellenlänge in nm", "wavelength in nm"), loc="right")
    plt.gcf().text(.075, .878, t("Leistung je Quadratmeter und Nanometer in W/(m² nm) · klarer Tag · ASTM G173-03", "power per square meter and nanometer in W/(m² nm) · clear day · ASTM G173-03"), color=GREY)


@figure("visible-range")
def _():
    ax = canvas()
    title(t("In gewöhnlichem Licht zählt jedes Photon für sich", "In ordinary light, every photon counts on its own"))
    y0, s = 120, 78
    red = H*C/700e-9*1e19
    # no sharp limit: the band fades out downward
    for i in range(12):
        ax.add_patch(Rectangle((60, y0+s*(red-.45+i*.0375)), 1080, s*.0375+.6, fc="#e4e0f5", alpha=(i+1)/12, lw=0, zorder=0))
    ax.add_patch(Rectangle((60, y0+s*red), 1080, 545-y0-s*red, fc="#e4e0f5", lw=0, zorder=0))
    say(ax, 1128, 522, t("genug Energie für eine Sehzelle", "enough energy for a photoreceptor"), VIOLET, 21, True, "right")
    ax.plot([60, 1140], [y0, y0], color=INK, lw=3)
    for x, nm, col, name in ((110, 400, "#6a43b5", t("violett", "violet")), (315, 550, "#2b8a4b", t("grün", "green")), (520, 700, "#c4342b", t("rot", "red")), (738, 1000, GREY, t("infrarot", "infrared"))):
        e = H*C/(nm*1e-9)*1e19
        ax.add_patch(Rectangle((x, y0), 120, s*e, fc=col, zorder=3))
        say(ax, x+60, y0+s*e-24, num(e, 1), "white", 23, True, zorder=5)
        say(ax, x+60, y0-28, f"{nm} nm", INK, 21, True)
        say(ax, x+60, y0-60, name, col, 20, True)
    e = s*H*C/1e-6*1e19
    for i in range(2):
        ax.add_patch(Rectangle((968, y0+i*(e+3)), 120, e, fc="white", ec=GREY, lw=2.6, ls=(0, (4, 2)), zorder=3))
        say(ax, 1028, y0+i*(e+3)+e/2, num(H*C/1e-6*1e19, 1), GREY, 23, True, zorder=5)
    top = y0+2*e+3
    for a, b in (((963, y0-4), (1093, top+4)), ((963, top+4), (1093, y0-4))):
        ax.plot(*zip(a, b), color=ORANGE, lw=6, zorder=6)
    say(ax, 1028, y0-28, t("2 × 1000 nm", "2 × 1000 nm"), INK, 21, True)
    say(ax, 1028, y0-60, t("nicht ansparbar", "cannot be saved up"), ORANGE, 20, True)
    say(ax, 60, 578, t("Energie je Photon in $10^{-19}$ J", "energy per photon in $10^{-19}$ J"), GREY, 20, False, "left")


@figure("other-worlds")
def _():
    ax = canvas()
    title(t("Im Raum und in der Ebene: nur das Zählen ändert sich", "In space and in a plane: only the counting changes"))
    for x, col, fill, head, g, total in ((40, TEAL, LIGHT, t("Licht im Raum", "light in space"), "$\\frac{8\\pi f^2}{c^3}$", "$T^4$"), (620, ORANGE, PEACH, t("Licht in der Ebene", "light in a plane"), "$\\frac{2\\pi f}{c^2}$", "$T^3$")):
        box(ax, x, 60, 540, 530, "white", col)
        say(ax, x+270, 552, head, col, 26, True)
        c = np.array([x+75, 335])
        if x < 100:
            q = np.linspace(0, np.pi/2, 30)
            ex, ey, ez = np.array([-50, -40]), np.array([130, -20]), np.array([0, 150])
            for r, fc in ((1.2, "#9fd3cb"), (1.0, "#e8f6f3")):
                pts = [c+[20, 0]+r*(np.cos(a)*ex+np.sin(a)*ey) for a in q]+[c+[20, 0]+r*(np.cos(a)*ey+np.sin(a)*ez) for a in q]+[c+[20, 0]+r*(np.cos(a)*ez+np.sin(a)*ex) for a in q]
                ax.add_patch(Polygon(pts, fc=fc, ec=col, lw=2.5))
            say(ax, x+390, 455, t("Achtel einer\nKugelschale", "one eighth of a\nspherical shell"), INK, 20)
        else:
            ax.add_patch(Wedge(c-[20, 40], 209, 0, 90, width=41, fc=fill, ec=col, lw=2.5))
            for i in range(0, 6):
                for j in range(0, 6):
                    r = np.hypot(i, j)*38
                    if i and j and r < 209:
                        dot(ax, c[0]-20+i*38, c[1]-40+j*38, 7 if r > 168 else 4.5, col if r > 168 else "#a9bcc8")
            arrow(ax, c-[20, 40], c+[195, -40], GREY, 2.5, 16)
            arrow(ax, c-[20, 40], c+[-20, 175], GREY, 2.5, 16)
            say(ax, x+400, 455, t("Viertel eines\nKreisrings", "one quarter of\na ring"), INK, 20)
        say(ax, x+400, 370, g, col, 40, True)
        say(ax, x+400, 292, t("Moden je m³ und Hz", "modes per m³ and Hz") if x < 100 else t("Moden je m² und Hz", "modes per m² and Hz"), GREY, 18)
        box(ax, x+30, 160, 230, 90, "#f4f8fa", GREY, 2, 10)
        box(ax, x+280, 160, 230, 90, "#f4f8fa", GREY, 2, 10)
        say(ax, x+145, 222, t("Besetzung gleich", "same occupation"), GREY, 18)
        say(ax, x+145, 188, "$1/(e^x-1)$", INK, 23)
        say(ax, x+395, 222, t("Portion gleich", "same portion"), GREY, 18)
        say(ax, x+395, 188, "$hf$", INK, 25)
        say(ax, x+270, 108, t("gesamte Energie wächst wie ", "total energy grows like ")+total, col, 23, True)


@figure("check-derivation")
def _():
    ax = canvas()
    title(t("Vier Prüfungen für ein Strahlungsgesetz im dreidimensionalen Raum", "Four checks for a radiation law in three-dimensional space"))
    box(ax, 330, 480, 540, 100, "#f4f8fa", INK)
    say(ax, 600, 530, "$u_f = g(f)\\cdot hf\\cdot\\bar{n}$   ?", INK, 33, True)
    say(ax, 1010, 530, "$x = \\frac{hf}{k_BT}$", INK, 30)
    data = ((TEAL, LIGHT, t("Einheiten", "Units"), t("Energie je Volumen\nund je Frequenz?\nx ohne Einheit?", "energy per volume\nand per frequency?\nx without a unit?"), t("fehlende Frequenz", "a missing frequency")),
            (ORANGE, PEACH, t("Kleines x", "Small x"), t("bleibt\n$8\\pi f^2k_BT/c^3$ ?", "does $8\\pi f^2k_BT/c^3$\nremain?"), t("Besetzung,\nZahlenfaktor", "occupation,\nnumerical factor")),
            (VIOLET, LILAC, t("Großes x", "Large x"), t("fällt sie wie $e^{-x}$,\nVorfaktor $8\\pi hf^3/c^3$?", "does it fall like $e^{-x}$,\nprefactor $8\\pi hf^3/c^3$?"), t("Boltzmann-Faktor,\nZahlenfaktor", "Boltzmann factor,\nnumerical factor")),
            (INK, "#eaf0f4", t("Skalierung", "Scaling"), t("a-fach in $f$ und $T$:\n$a^3$-fache Höhe?", "a times $f$ and $T$:\n$a^3$ times the height?"), t("fehlende Frequenz", "a missing frequency")))
    for i, (col, fill, a, b, c) in enumerate(data):
        x = 25+i*292
        arrow(ax, (420+i*120, 476), (x+138, 408), col, 4, 24)
        box(ax, x, 205, 275, 200, fill, col)
        say(ax, x+138, 365, a, col, 25, True)
        say(ax, x+138, 276 if i == 0 else 285, b, INK, 21, linespacing=1.3 if i == 0 else 1.5)
        arrow(ax, (x+138, 200), (x+138, 150), col, 4, 24)
        say(ax, x+138, 118, c, col, 19, True, linespacing=1.15)
    say(ax, 600, 42, t("Keine Prüfung findet jeden Fehler. Nutze deshalb mehrere.", "No single check finds every error. So use several."), INK, 23)


def main(names):
    global L
    OUT.mkdir(parents=True, exist_ok=True)
    for name in names or FIGURES:
        for L in ("de", "en"):
            plt.close("all")
            FIGURES[name]()
            raw = io.BytesIO()
            plt.savefig(raw, dpi=400/3, metadata={"Software": None})
            image = Image.open(raw).convert("RGB").quantize(160, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
            image.save(OUT / f"{name}{'.de' if L == 'de' else ''}.png", optimize=True)


if __name__ == "__main__":
    main(sys.argv[1:])
