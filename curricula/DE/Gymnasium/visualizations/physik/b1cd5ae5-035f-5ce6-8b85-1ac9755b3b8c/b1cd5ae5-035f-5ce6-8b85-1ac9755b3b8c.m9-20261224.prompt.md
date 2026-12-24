# Lernzielvisualisierung: Die Flussdichte in einer langen Spule untersuchen

## SkillPilot-Ziel

- SkillPilot-ID: `b1cd5ae5-035f-5ce6-8b85-1ac9755b3b8c`
- Titel: Die Flussdichte in einer langen Spule untersuchen
- Beschreibung: Die lernende Person kann über die Kraft auf ein stromdurchflossenes Leiterstück untersuchen, wie die magnetische Flussdichte im Inneren einer langen Spule von der Stromstärke $I$ in der Spule, der Windungszahl $N$ und der Spulenlänge $\ell$ abhängt. Sie ändert dabei jeweils nur eine dieser Größen, hält die Stromstärke im Leiterstück fest und fasst die Messwerte zu $B\sim\frac{N\cdot I}{\ell}$ zusammen.

## Generator

- Provider: Claude Code / drawn with Python
- Status: pilot
- Quellbild: `b1cd5ae5-035f-5ce6-8b85-1ac9755b3b8c.m9-20261224.png`
- Public Asset: `/assets/goal-visualizations/physik/b1cd5ae5-035f-5ce6-8b85-1ac9755b3b8c/b1cd5ae5-035f-5ce6-8b85-1ac9755b3b8c.m9-20261224.png`

## Prompt

```text
Zeichne ein Bild zu diesem Lernziel mit einem selbst geschriebenen Zeichenprogramm. Es zeigt den einen Gedanken des Ziels mit nachgerechneten Werten.
Ergebnis: Oben misst eine Waage die Kraft auf ein Leiterstück in der Spulenmitte, daraus folgt B = 4,5 mT. Unten zeigen drei Messreihen, wie B von I, N und ℓ abhängt, wenn jeweils nur eine Größe geändert wird.
```

## Herkunft

- Werkzeug: Python mit matplotlib, NumPy und Pillow (dreifache Überabtastung)
- Bild: `sha256:7911b2f47f2a677dcdde72de3947bfa537bf632fc6e871c7d6a771b8456368fe`
