#!/usr/bin/env python3
"""Datenmodell der Aufgabe zu c71315c1: rechnet alle Werte der Protokolle,
der Notiz der zweiten Gruppe (Material 2) und der Musterlösung nach.

Nur Python-Standardbibliothek. Aufruf:  python3 rechnung.py

Modell
- Laser: Wellenlänge 650 nm. Der Strahl ist kollimiert (Gauß-Strahl mit der
  Taille an der Blende) und an der Blende 3,0 mm breit (Durchmesser bei 1/e^2).
- Abstand von der Blende zum Schirm: 3,00 m (Material 1); 2,00 m und 4,00 m
  (Material 2).
- Einzelspalt der Breite b: Fraunhofer-Beugung, relative Helligkeit
  (sin x / x)^2 mit x = pi*b*y/(lambda*L); Minima bei y = m*lambda*L/b.
- Doppelspalt mit Spaltabstand d und Spaltbreite b: relative Helligkeit
  (sin x / x)^2 * cos(pi*d*y/(lambda*L))^2. Die Orte der hellen Streifen sind
  die Maxima dieses Produkts, numerisch bestimmt, nicht die Maxima des
  Interferenzfaktors allein.
- Gitter mit Spaltabstand d: sin(alpha) = m*lambda/d, y = L*tan(alpha). Jede
  Ordnung ist ein Bild des Laserstrahls; ihre Helligkeit folgt der
  Einhüllenden eines Spalts der Breite 0,010 mm (Modellannahme; die Aufgabe
  sagt ausdrücklich, dass die Spaltbreite des Gitters nicht angegeben ist).
- Helligkeitsstufen gegenüber der hellsten Stelle desselben Musters:
  hell ab 0,3; mittel ab 0,03; schwach darunter.
- Ablesen: auf die nächste Teilung (0,5 mm auf Millimeterpapier, 1 mm am
  Maßband). Liegt der Modellwert genau zwischen zwei Teilungen, wird links
  vom Nullpunkt zum kleineren und rechts zum größeren Betrag abgelesen.
"""
from fractions import Fraction as F
import math

LAMBDA_MM = F(650, 10**6)   # 650 nm in mm
L_MM = F(3000)              # 3,00 m
BEAM_MM = F(3)              # Strahldurchmesser an der Blende
PAPER_MM = F(40)            # Millimeterpapier von -40 mm bis +40 mm
STEP_PAPER = F(1, 2)        # Ablesung auf 0,5 mm
STEP_TAPE = F(1)            # Ablesung auf 1 mm
B_DOUBLE = F(1, 50)         # Spaltbreite beider Doppelspalte: 0,02 mm
B_GRATING = F(1, 100)       # Spaltbreite des Gitters im Modell: 0,010 mm
# Lage der Nebenmaxima von (sin x / x)^2: Lösungen von tan x = x
SIDE_MAXIMA_X = (4.493409458, 7.725251837, 10.904121659, 14.066193913, 17.220755272)


def de(x, digits=2):
    """Zahl mit Dezimalkomma."""
    return f"{float(x):.{digits}f}".replace(".", ",")


def sinc2(x):
    x = float(x)
    return 1.0 if abs(x) < 1e-12 else (math.sin(x) / x) ** 2


def level(i):
    return "hell" if i >= 0.3 else ("mittel" if i >= 0.03 else "schwach")


def read(value, step, side):
    """Ablesewert (Betrag) auf die nächste Teilung; side = -1 links, +1 rechts."""
    q = (value if isinstance(value, F) else F(value).limit_denominator(10**7)) / step
    lower = math.floor(q)
    rest = q - lower
    if rest == F(1, 2):                       # genau zwischen zwei Teilungen
        n = lower if side < 0 else lower + 1
    else:
        n = lower + (1 if rest > F(1, 2) else 0)
    return n * step


def signed(value, digits=1):
    if value == 0:
        return "0"
    return ("-" if value < 0 else "+") + de(abs(value), digits)


def golden_max(f, a, b, tol=1e-10):
    g = (math.sqrt(5) - 1) / 2
    c, d = b - g * (b - a), a + g * (b - a)
    while abs(b - a) > tol:
        if f(c) > f(d):
            b, d = d, c
            c = b - g * (b - a)
        else:
            a, c = c, d
            d = a + g * (b - a)
    return (a + b) / 2


def double_slit_maxima(d_mm, b_mm, l_mm, y_limit):
    """Maxima des Produkts aus Einhüllender und Interferenzfaktor für y >= 0.

    Rückgabe: Liste (Ordnung, m*lambda*L/d, Ort des Maximums, relative Helligkeit).
    """
    lam_l = float(LAMBDA_MM * l_mm)
    period = lam_l / float(d_mm)

    def intensity(y):
        return sinc2(math.pi * float(b_mm) * y / lam_l) * math.cos(math.pi * float(d_mm) * y / lam_l) ** 2

    out, m = [], 0
    while m * period <= y_limit + period / 2:
        nominal = m * period
        y = 0.0 if m == 0 else golden_max(intensity, nominal - 0.49 * period, nominal + 0.49 * period)
        if y <= y_limit:
            out.append((m, nominal, y, intensity(y)))
        m += 1
    return out


def heading(text):
    print()
    print(text)
    print("-" * len(text))


def single_slit(name, b_mm):
    heading(f"{name}: Einzelspalt, b = {de(b_mm)} mm, L = {de(L_MM / 1000)} m")
    unit = LAMBDA_MM * L_MM / b_mm
    print(f"lambda*L/b = {de(unit, 3)} mm; zentrales Maximum im Modell {de(2 * unit, 2)} mm breit")
    minima = []
    while (len(minima) + 1) * unit <= PAPER_MM:
        minima.append((len(minima) + 1) * unit)
    left = [read(v, STEP_PAPER, -1) for v in minima]
    right = [read(v, STEP_PAPER, +1) for v in minima]
    print("Minima im Modell (mm):  " + "; ".join("±" + de(v, 2) for v in minima))
    print("abgelesen links (mm):   " + "; ".join(signed(-v) for v in left))
    print("abgelesen rechts (mm):  " + "; ".join(signed(v) for v in right))
    regions = []
    for k in range(len(minima) - 1, 0, -1):
        regions.append((-left[k], -left[k - 1], k))
    regions.append((-left[0], right[0], 0))
    for k in range(1, len(minima)):
        regions.append((right[k - 1], right[k], k))
    print("Helle Bereiche: von, bis, Breite, relative Helligkeit des Maximums, Stufe")
    for lo, hi, k in regions:
        inten = 1.0 if k == 0 else sinc2(SIDE_MAXIMA_X[k - 1])
        label = "zentrales Maximum" if k == 0 else f"{k}. Nebenmaximum"
        print(f"  {signed(lo):>6} bis {signed(hi):>6}   {de(hi - lo, 1):>4} mm   {de(inten, 4)}   {level(inten):8} {label}")
    beyond = len(minima)
    inten = sinc2(SIDE_MAXIMA_X[beyond - 1])
    print(f"jenseits von ±{de(minima[-1], 1)} mm: {beyond}. Nebenmaximum mit {de(inten, 4)} ({level(inten)}), nicht vermessen")
    width = right[0] + left[0]
    print(f"Kennwert: Breite des zentralen Maximums aus den Grenzen = {de(width, 1)} mm")
    if len(minima) > 1:
        widths = sorted({hi - lo for lo, hi, k in regions if k > 0})
        span = de(widths[0], 1) if widths[0] == widths[-1] else de(widths[0], 1) + " bis " + de(widths[-1], 1)
        print("Kennwert: Breite der Nebenmaxima aus den Grenzen = " + span + " mm")
    if len(minima) >= 3:
        print(f"Kennwert: Abstand der dritten Minima = {de(right[2] + left[2], 1)} mm"
              f" = {de((right[2] + left[2]) / width, 2)} mal die Breite des zentralen Maximums")
    print(f"Fresnel-Zahl b^2/(lambda*L) = {de(float(b_mm) ** 2 / float(LAMBDA_MM * L_MM), 3)}")
    return width


def double_slit(name, d_mm, b_mm):
    lam_l = LAMBDA_MM * L_MM
    period = lam_l / d_mm
    heading(f"{name}: Doppelspalt, d = {de(d_mm)} mm, b = {de(b_mm)} mm, L = {de(L_MM / 1000)} m")
    print(f"lambda*L/d = {de(period, 3)} mm; erste Nullstelle der Einhüllenden bei ±{de(lam_l / b_mm, 2)} mm")
    print("Ordnung  m*lambda*L/d  Maximum des Produkts  Verschiebung  abgelesen  rel. Helligkeit")
    rows = double_slit_maxima(d_mm, b_mm, L_MM, float(PAPER_MM))
    readings = []
    for m, nominal, y, inten in rows:
        r = read(y, STEP_PAPER, +1)
        readings.append(r)
        print(f"  {m:2d}      {de(nominal, 3):>7}        {de(y, 3):>7}          {de(y - nominal, 3):>7}     ±{de(r, 1):>4}    {de(inten, 3)} {level(inten)}")
    n = len(rows) - 1
    diffs = [readings[k + 1] - readings[k] for k in range(n)]
    spacing = 2 * readings[-1] / (2 * n)
    print("einzelne abgelesene Abstände (mm): " + "; ".join(de(v, 1) for v in diffs))
    print(f"Kennwert: Abstand benachbarter Maxima = {de(2 * readings[-1], 1)} mm : {2 * n} = {de(spacing, 2)} mm")
    print(f"Breite eines hellen Streifens (halbe Periode) = {de(period / 2, 2)} mm")
    print(f"größte Verschiebung gegenüber m*lambda*L/d = {de(max(abs(y - nom) for _, nom, y, _ in rows), 3)} mm (Ablesung auf 0,5 mm)")
    outer = double_slit_maxima(d_mm, b_mm, L_MM, float(lam_l / b_mm))
    faint = [(y, i) for m, _, y, i in outer if y > float(PAPER_MM)]
    print("jenseits des Papiers, nicht vermessen: " + "; ".join(f"±{de(y, 1)} mm {de(i, 2)}" for y, i in faint[:: max(1, len(faint) // 5)]))
    print(f"Fresnel-Zahl der ganzen Öffnung = {de(float(d_mm + b_mm) ** 2 / float(lam_l), 3)}")
    return spacing


def grating():
    heading("G: Gitter, 40 Spalte je mm, d = 0,025 mm, L = 3,00 m")
    d = F(1, 40)
    lam = float(LAMBDA_MM)
    w0 = float(BEAM_MM) / 2
    z_r = math.pi * w0 ** 2 / lam
    at_screen = float(BEAM_MM) * math.sqrt(1 + (float(L_MM) / z_r) ** 2)
    print(f"Strahl an der Blende {de(BEAM_MM, 1)} mm breit, kollimiert: Rayleigh-Länge {de(z_r / 1000, 1)} m,"
          f" Durchmesser am Schirm {de(at_screen, 2)} mm")
    print(f"beleuchtete Spalte = {de(BEAM_MM, 1)} mm * 40 je mm = {int(BEAM_MM * 40)}")
    print(f"Fresnel-Zahl der beleuchteten Breite = {de(float(BEAM_MM) ** 2 / float(LAMBDA_MM * L_MM), 2)}"
          " (über 1: jede Ordnung ist ein Bild des Strahls)")
    print("Ordnung  Ort im Modell  abgelesen  rel. Helligkeit bei Spaltbreite 0,010 mm")
    readings = []
    for m in range(0, 4):
        s = m * lam / float(d)
        y = float(L_MM) * math.tan(math.asin(s))
        inten = sinc2(math.pi * float(B_GRATING) * s / lam)
        r = read(y, STEP_TAPE, +1)
        inside = y <= 200
        print(f"  {m}      {de(y, 3):>8} mm    ±{int(r):3d}     {de(inten, 4)} {level(inten)}"
              + ("" if inside else "   außerhalb von ±200 mm, nicht im Protokoll"))
        if inside:
            readings.append(r)
    n = len(readings) - 1
    spacing = F(2 * readings[-1], 2 * n)
    print(f"Kennwert: Abstand benachbarter Maxima = {int(2 * readings[-1])} mm : {2 * n} = {de(spacing, 1)} mm")
    print(f"Kennwert: Breite einer hellen Stelle etwa 3 mm; dunkler Bereich dazwischen etwa {int(spacing) - 3} mm;"
          f" Breite zu Abstand = 1 : {int(spacing) // 3}")
    return spacing


def second_group(s_d1):
    heading("Material 2: zweite Gruppe; im Modell derselbe Doppelspalt wie D1 (d = 0,50 mm, b = 0,02 mm)")
    d = F(1, 2)
    note = {}
    for metres in (2, 3, 4):
        l_mm = F(metres * 1000)
        period = float(LAMBDA_MM * l_mm / d)
        rows = double_slit_maxima(d, B_DOUBLE, l_mm, 5.4 * period)
        y5 = [y for m, _, y, _ in rows if m == 5][0]
        spacing = 2 * y5 / 10
        note[metres] = spacing
        role = "in der Notiz" if metres != 3 else "nicht gemessen; von den Lernenden zu bestimmen"
        print(f"L = {metres},00 m: 5. Maximum bei ±{de(y5, 3)} mm; Abstand über zehn Abstände = {de(spacing, 3)} mm"
              f" -> {de(round(spacing, 1), 1)} mm ({role})")
    print("Quotient aus Abstand und Schirmabstand (mm je m): " + "; ".join(de(note[k] / k, 3) for k in (2, 3, 4)))
    print(f"Mitte zwischen 2,6 mm und 5,2 mm = {de(F(26, 10) / 2 + F(52, 10) / 2, 1)} mm; Wert aus D1 = {de(s_d1, 1)} mm")
    print(f"Fresnel-Zahl der ganzen Öffnung bei 2,00 m = {de(float(d + B_DOUBLE) ** 2 / float(LAMBDA_MM * 2000), 3)}")


def main():
    print("Datenmodell der Aufgabe zu c71315c1")
    print(f"lambda = 650 nm, L = 3,00 m, lambda*L = {de(LAMBDA_MM * L_MM, 2)} mm^2")

    w_e1 = single_slit("E1", F(1, 5))
    w_e2 = single_slit("E2", F(1, 10))
    s_d1 = double_slit("D1", F(1, 2), B_DOUBLE)
    s_d2 = double_slit("D2", F(1, 4), B_DOUBLE)
    s_g = grating()
    second_group(s_d1)

    heading("Kennwerte der Musterlösung")
    print(f"C (a): zentrales Maximum {de(w_e1, 1)} mm bei 0,20 mm und {de(w_e2, 1)} mm bei 0,10 mm:"
          f" Faktor {de(w_e2 / w_e1, 2)} beim Faktor 0,5 der Spaltbreite")
    print(f"C (b): Abstand der Maxima {de(s_d1, 1)} mm bei 0,50 mm und {de(s_d2, 1)} mm bei 0,25 mm:"
          f" Faktor {de(s_d2 / s_d1, 2)} beim Faktor 0,5 des Spaltabstands")
    print(f"C (c): Abstand der Maxima {de(s_d2, 1)} mm bei 0,25 mm und {de(s_g, 0)} mm bei 0,025 mm:"
          f" Faktor {de(s_g / s_d2, 2)} beim Faktor 0,1 des Spaltabstands")
    print("Produkt aus Spaltabstand und Abstand der Maxima (mm^2): "
          f"D1 {de(F(1, 2) * s_d1, 3)}; D2 {de(F(1, 4) * s_d2, 3)}; G {de(F(1, 40) * s_g, 3)}")
    print("Produkt aus Spaltbreite und Breite des zentralen Maximums (mm^2): "
          f"E1 {de(F(1, 5) * w_e1, 2)}; E2 {de(F(1, 10) * w_e2, 2)}")
    print(f"C (c): Breite zu Abstand: D2 etwa 4 mm zu {de(s_d2, 1)} mm; G etwa 3 mm zu {de(s_g, 0)} mm")
    print(f"D (a): erwarteter Abstand bei 3,00 m = 2,6 mm * 3/2 = {de(F(26, 10) * F(3, 2), 1)} mm"
          f" = 5,2 mm * 3/4 = {de(F(52, 10) * F(3, 4), 1)} mm")

    heading("Teil E: Beispielpläne der Musterlösung")
    lam_l = LAMBDA_MM * L_MM
    print("Einzelspalt, Breite des zentralen Maximums im Modell (Millimeterpapier 80 mm breit):")
    for b in (F(1, 10), F(1, 5), F(3, 10), F(2, 5)):
        width = 2 * lam_l / b
        print(f"  b = {de(b)} mm: {de(width, 2)} mm; Produkt {de(b * width, 2)} mm^2;"
              f" Abstand der dritten Minima {de(3 * width, 2)} mm")
    print("Doppelspalt mit Spaltbreite 0,02 mm, Abstand benachbarter Maxima im Modell:")
    for d in (F(1, 5), F(1, 4), F(1, 2), F(1)):
        period = lam_l / d
        print(f"  d = {de(d)} mm: {de(period, 2)} mm; Produkt {de(d * period, 2)} mm^2")

    heading("Gegenprobe zum Review: Doppelspalte mit der früheren Spaltbreite 0,10 mm")
    for name, d in (("D1", F(1, 2)), ("D2", F(1, 4))):
        rows = double_slit_maxima(d, F(1, 10), L_MM, 17.0)
        print(f"{name}: " + "; ".join(f"{de(nom, 2)} -> {de(y, 2)}" for m, nom, y, _ in rows if m > 0))
    print("Das sind die Werte, die das Review nennt. Mit 0,02 mm bleibt die Verschiebung unter 0,1 mm.")


if __name__ == "__main__":
    main()
