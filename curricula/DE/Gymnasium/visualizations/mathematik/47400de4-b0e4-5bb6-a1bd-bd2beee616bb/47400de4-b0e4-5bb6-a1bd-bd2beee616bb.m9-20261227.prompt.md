# Lernzielvisualisierung: Regula falsi zur Nullstellennäherung anwenden

## SkillPilot-Ziel

- SkillPilot-ID: `47400de4-b0e4-5bb6-a1bd-bd2beee616bb`
- Titel: Regula falsi zur Nullstellennäherung anwenden
- Beschreibung: Die lernende Person kann das Regula-falsi-Verfahren aus einem Vorzeichenwechselintervall heraus durchführen, die Sekanten-Nullstelle berechnen und das neue Einschließungsintervall begründen.

## Generator

- Provider: Claude Code / drawn with Python
- Status: pilot
- Quellbild: `47400de4-b0e4-5bb6-a1bd-bd2beee616bb.m9-20261227.png`
- Public Asset: `/assets/goal-visualizations/mathematik/47400de4-b0e4-5bb6-a1bd-bd2beee616bb/47400de4-b0e4-5bb6-a1bd-bd2beee616bb.m9-20261227.png`

## Prompt

```text
Zeichne ein Bild zu diesem Lernziel mit einem selbst geschriebenen Zeichenprogramm. Es zeigt den einen Gedanken des Ziels mit nachgerechneten Werten.
Ergebnis: Das Bild zeigt zwei Schritte der Regula falsi für f(x) = x³ + x² − 10 mit dem Startintervall [1; 2]. Links führt die Sekante mit der Steigung 10 von f(1) = −8 aus um 8 nach oben und um 0,8 nach rechts zu ihrer Nullstelle s = 1,8. Rechts entscheiden die Vorzeichen: Wegen f(1,8) = −0,928 bleibt [1,8; 2], und nach der nächsten Sekante mit der Steigung 14,64 und der Nullstelle s ≈ 1,8634 bleibt wegen f(1,8634) ≈ −0,058 das Intervall [1,8634; 2].
```

## Herkunft

- Werkzeug: Python mit matplotlib und Pillow (dreifache Überabtastung)
- Bild: `sha256:2b20d95904bd4215e9b7d6832590ca155f2836136554b2b50f9f170c906b8105`
