# Lernzielvisualisierung: Wahrnehmung und Sensoren für Licht und Wärmestrahlung vergleichen

## SkillPilot-Ziel

- SkillPilot-ID: `cde54e89-4550-5655-a37f-9204fe99b4b7`
- Titel: Wahrnehmung und Sensoren für Licht und Wärmestrahlung vergleichen
- Beschreibung: Die lernende Person kann an Beispielen beschreiben, welche Strahlung Lebewesen mit Augen oder Haut wahrnehmen und welche ihnen entgeht, und erklären, wie ein Sensor Licht oder Wärmestrahlung erfasst und als Messwert oder Bild ausgibt.

## Generator

- Provider: Claude Code / drawn with Python
- Status: pilot
- Quellbild: `cde54e89-4550-5655-a37f-9204fe99b4b7.m9-20261227.png`
- Public Asset: `/assets/goal-visualizations/physik/cde54e89-4550-5655-a37f-9204fe99b4b7/cde54e89-4550-5655-a37f-9204fe99b4b7.m9-20261227.png`

## Prompt

```text
Zeichne ein Bild zu diesem Lernziel mit einem selbst geschriebenen Zeichenprogramm. Es zeigt den einen Gedanken des Ziels mit nachgerechneten Werten.
Ergebnis: Dieselbe Tasse (55 °C, Umgebung 20 °C) im Dunkeln: Für den Menschen bleibt alles schwarz, die Wärmebildkamera zeigt sie gelb auf blauem Grund. Dazwischen steht die Kette von der Strahlung über den wärmeren Sensor und den geänderten Widerstand bis zum Messwert, und aus 20 °C, 55 °C, 55 °C, 20 °C wird mit der Regel „unter 30 °C blau, sonst gelb“ die Farbfolge blau, gelb, gelb, blau. Unten zeigt eine Wellenlängenskala, dass das Auge nur auf 400 bis 700 nm anspricht, die Tasse aber vor allem um 10 000 nm strahlt.
```

## Herkunft

- Werkzeug: Python mit matplotlib und Pillow (dreifache Überabtastung)
- Bild: `sha256:e02843b2b486449a7cd3ebd13a93f38e0caad05c554c58eeaa49a640566a2280`
