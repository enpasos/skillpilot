# Lernzielvisualisierung: Einen unbekannten Anteil aus einer Stichprobe schätzen

## SkillPilot-Ziel

- SkillPilot-ID: `e712d450-9fd7-5f99-8148-4ae27f4f777e`
- Titel: Einen unbekannten Anteil aus einer Stichprobe schätzen
- Beschreibung: Die lernende Person kann aus einer Zufallsstichprobe vom Umfang $n$ mit $k$ Treffern den unbekannten Anteil in der Grundgesamtheit durch $h=\frac{k}{n}$ schätzen und auf die Grundgesamtheit hochrechnen. Sie gibt an, unter welcher Bedingung diese Schätzung gerechtfertigt ist, und erklärt mit dem Binomialmodell, warum Schätzwerte aus gleich großen Stichproben streuen und warum ihre Standardabweichung bei vierfachem Umfang nur noch halb so groß ist.

## Generator

- Provider: Claude Code / drawn with Python
- Status: pilot
- Quellbild: `e712d450-9fd7-5f99-8148-4ae27f4f777e.m9-20261224.png`
- Public Asset: `/assets/goal-visualizations/mathematik/e712d450-9fd7-5f99-8148-4ae27f4f777e/e712d450-9fd7-5f99-8148-4ae27f4f777e.m9-20261224.png`

## Prompt

```text
Zeichne ein Bild zu diesem Lernziel mit einem selbst geschriebenen Zeichenprogramm. Es zeigt den einen Gedanken des Ziels mit nachgerechneten Werten.
Ergebnis: Links wird aus 8 defekten von 100 ausgelosten Teilen der Schätzwert h = 0,08 und die Hochrechnung auf 1600 von 20 000 Teilen. Rechts zeigen zwei Stabdiagramme zum gedachten Anteil 0,1, dass die Standardabweichung der Schätzwerte bei vierfachem Umfang von 0,03 auf 0,015 fällt.
```

## Herkunft

- Werkzeug: Python mit matplotlib, NumPy und Pillow (dreifache Überabtastung)
- Bild: `sha256:405a1b3bb1769e8e37cfa93fd3066e50739db6a9d177ab8491fb1a83b05b126b`
