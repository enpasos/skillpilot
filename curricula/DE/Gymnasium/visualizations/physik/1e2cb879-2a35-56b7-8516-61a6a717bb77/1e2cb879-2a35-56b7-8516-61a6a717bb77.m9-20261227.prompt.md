# Lernzielvisualisierung: Einen Generator als Umkehrung des Elektromotors erklären

## SkillPilot-Ziel

- SkillPilot-ID: `1e2cb879-2a35-56b7-8516-61a6a717bb77`
- Titel: Einen Generator als Umkehrung des Elektromotors erklären
- Beschreibung: Die lernende Person kann erklären, wie in einem einfachen Generator durch Drehung eine Wechselspannung entsteht, und Generator und Elektromotor anhand ihrer Energieumwandlung vergleichen.

## Generator

- Provider: Claude Code / drawn with Python
- Status: pilot
- Quellbild: `1e2cb879-2a35-56b7-8516-61a6a717bb77.m9-20261227.png`
- Public Asset: `/assets/goal-visualizations/physik/1e2cb879-2a35-56b7-8516-61a6a717bb77/1e2cb879-2a35-56b7-8516-61a6a717bb77.m9-20261227.png`

## Prompt

```text
Zeichne ein Bild zu diesem Lernziel mit einem selbst geschriebenen Zeichenprogramm. Es zeigt den einen Gedanken des Ziels mit nachgerechneten Werten.
Ergebnis: Links steht der Magnet des Dynamo-Modells in fünf Augenblicken einer Umdrehung vor der festen Spule, genau darunter verläuft die Spannung als Sinuskurve: 0 V bei 0 ms, +6 V bei 5 ms, 0 V bei 10 ms, −6 V bei 15 ms und 0 V bei 20 ms. Während der Nordpol weggeht und der Südpol kommt, ist die Spannung positiv, in der zweiten halben Umdrehung ist es umgekehrt; steht ein Pol vor der Spule, ändert sich das Feld gerade nicht und die Spannung ist null. Rechts laufen die Energiepfeile von Motor und Generator in entgegengesetzter Richtung zwischen elektrischer Energie und Bewegungsenergie, und beide geben auch Wärme ab.
```

## Herkunft

- Werkzeug: Python mit matplotlib und Pillow (dreifache Überabtastung)
- Bild: `sha256:15dbceb9b8b29e76d7251621bdfd56dea54592ab719acadf340362f92a20eb31`
