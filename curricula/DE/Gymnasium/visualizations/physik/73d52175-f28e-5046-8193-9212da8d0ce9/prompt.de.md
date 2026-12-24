# Lernzielvisualisierung: Laden und Entladen eines Kondensators mit Exponentialfunktionen beschreiben

## SkillPilot-Ziel

- SkillPilot-ID: `73d52175-f28e-5046-8193-9212da8d0ce9`
- Titel: Laden und Entladen eines Kondensators mit Exponentialfunktionen beschreiben
- Beschreibung: Die lernende Person kann für einen RC-Kreis die Kondensatorspannung beim Laden eines anfangs ungeladenen Kondensators mit der konstanten Quellenspannung $U_0$ durch $U_C(t)=U_0\cdot\left(1-e^{-\frac{t}{RC}}\right)$ und beim Entladen von der Anfangsspannung $U_0$ aus durch $U_C(t)=U_0\cdot e^{-\frac{t}{RC}}$ beschreiben und daraus die Stromstärke samt ihrer Richtung bestimmen. Sie begründet, warum sich der Abstand zur jeweiligen Endspannung in beiden Fällen nach der Zeit $RC\cdot\ln 2$ halbiert hat, und bestimmt aus einer Messkurve die Zeitkonstante.

## Generator

- Provider: Claude Code / drawn with Python
- Status: pilot
- Quellbild: `73d52175-f28e-5046-8193-9212da8d0ce9.m9-20261224.png`
- Public Asset: `/assets/goal-visualizations/physik/73d52175-f28e-5046-8193-9212da8d0ce9/73d52175-f28e-5046-8193-9212da8d0ce9.m9-20261224.png`

## Prompt

```text
Zeichne ein Bild zu diesem Lernziel mit einem selbst geschriebenen Zeichenprogramm. Es zeigt den einen Gedanken des Ziels mit nachgerechneten Werten.
Ergebnis: Lade- und Entladekurve mit U₀ = 8,4 V und RC = 3,0 s stehen in einem Diagramm, der Abstand zur jeweiligen Endspannung ist nach einer und nach zwei Halbierungszeiten markiert. Daneben zeigt ein kleines Diagramm den gleich großen, entgegengesetzt gerichteten Strom.
```

## Herkunft

- Werkzeug: Python mit matplotlib, NumPy und Pillow (dreifache Überabtastung)
- Bild: `sha256:fc07fdf6cf0a8d23b3f181fa29c265bbdb6098d77c33186aee3e59b7e02ea8e9`
