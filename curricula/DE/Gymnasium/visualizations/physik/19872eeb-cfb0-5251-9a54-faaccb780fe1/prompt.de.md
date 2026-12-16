# Lernzielvisualisierung: Aus zwei Geschwindigkeiten die mittlere Beschleunigung bestimmen

## SkillPilot-Ziel

- SkillPilot-ID: `19872eeb-cfb0-5251-9a54-faaccb780fe1`
- Titel: Aus zwei Geschwindigkeiten die mittlere Beschleunigung bestimmen
- Beschreibung: Die lernende Person kann aus zwei vorzeichenbehafteten Geschwindigkeiten auf einer geraden Bahn und den zugehörigen Zeitpunkten die mittlere Beschleunigung bestimmen und daraus umgekehrt einen fehlenden Geschwindigkeitswert gewinnen. Sie erklärt die Änderung des Tempos, unterscheidet den Mittelwert von der Beschleunigung in einem Augenblick und begründet Vorhersagen für Zwischenzeiten unter der Annahme konstanter Beschleunigung, auch bei einer Umkehr.

## Generator

- Provider: Codex · eigene SVG-Präzisionszeichnung (librsvg)
- Status: pilot
- Quellbild: `19872eeb-cfb0-5251-9a54-faaccb780fe1.png`
- Public Asset: `/assets/goal-visualizations/physik/19872eeb-cfb0-5251-9a54-faaccb780fe1/19872eeb-cfb0-5251-9a54-faaccb780fe1.png`

## Prompt

```text
Zeichne zwei mögliche Fahrten eines Wagens nach links in ein maßstäbliches Zeit-Geschwindigkeits-Diagramm. Nach rechts ist die positive Richtung. Markiere nur die beiden Messpunkte bei 1 s und 3 s mit −6 m/s und −2 m/s. Verbinde sie durch eine blaue Gerade und eine gestrichelte, glatt ansteigende Kurve, die immer steiler wird. Bei 2 s liegt die Gerade bei −4 m/s, die Kurve bei −5 m/s. Unterscheide die konstante von der zunehmenden Beschleunigung. Zeige, dass bei beiden Fahrten die mittlere Beschleunigung +2 m/s² beträgt und das Tempo von 6 m/s auf 2 m/s sinkt. Beschrifte Achsen und Einheiten in gut lesbarer deutscher Schrift.
```

## Präzision und Grenzen

Nur die beiden Endpunkte sind gemessen. Die beiden gezeichneten Verläufe müssen exakt dieselben Messpunkte und bei 2 s unterschiedliche Gitterkreuze treffen. Eine kubische Bézierkurve gibt den Verlauf ohne Knick wieder. Dies begründet die eigene SVG-Zeichnung. Das Bild dient der Orientierung. Es zeigt weder eine Umkehr noch die Auswertung einer Prüfungsfahrt.
