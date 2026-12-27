# Lernzielvisualisierung: Formeln mit Zellbezügen aufstellen

## SkillPilot-Ziel

- SkillPilot-ID: `f63e01b5-2719-5f4b-8755-9faaee9e1743`
- Titel: Formeln mit Zellbezügen aufstellen
- Beschreibung: Die lernende Person kann in einer Tabellenkalkulation Formeln mit Zellbezügen aufstellen und kopieren, damit Größen wie Flächen, Rauminhalte, Mittelwerte und Anteile für viele Fälle berechnen und ihr Tabellenblatt an einem selbst gerechneten Fall prüfen.

## Generator

- Provider: Claude Code / drawn with Python
- Status: pilot
- Quellbild: `f63e01b5-2719-5f4b-8755-9faaee9e1743.m9-20261226.png`
- Public Asset: `/assets/goal-visualizations/mathematik/f63e01b5-2719-5f4b-8755-9faaee9e1743/f63e01b5-2719-5f4b-8755-9faaee9e1743.m9-20261226.png`

## Prompt

```text
Zeichne ein Bild zu diesem Lernziel mit einem selbst geschriebenen Zeichenprogramm. Es zeigt den einen Gedanken des Ziels mit nachgerechneten Werten.
Ergebnis: Links steht ein Tabellenblatt für drei runde Gläser mit den Radien 3, 4, 5 cm und den Höhen 10, 10, 8 cm. Weil jede Zeile gleich gebaut ist, genügt die Formel =PI()*B2*B2*C2: Beim Kopieren wandern die Bezüge mit, und es erscheinen gerundet 283, 503 und 628 cm³; eine Rechnung von Hand bestätigt die 628 in Zeile 4. Rechts wird =PI()*3*3*10 mit festen Zahlen kopiert und liefert in jeder Zeile 283, was nur in Zeile 2 stimmt.
```

## Herkunft

- Werkzeug: Python mit matplotlib und Pillow (dreifache Überabtastung)
- Bild: `sha256:08d05e4ab78ee127996f24bfd097898479765fef282022a56e9ffc93908b33be`
