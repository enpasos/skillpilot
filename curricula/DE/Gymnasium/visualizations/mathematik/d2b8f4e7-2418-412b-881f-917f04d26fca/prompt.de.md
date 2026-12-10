# Lernzielvisualisierung: Hoch- und Tiefpunkte mit der zweiten Ableitung bestimmen

## SkillPilot-Ziel

- SkillPilot-ID: `d2b8f4e7-2418-412b-881f-917f04d26fca`
- Titel: Hoch- und Tiefpunkte mit der zweiten Ableitung bestimmen
- Beschreibung: Die lernende Person kann bei einer ganzrationalen Funktion mit der notwendigen Bedingung $f'(x_0)=0$ mögliche innere Extremstellen bestimmen und an einer solchen Stelle mit $f''(x_0)<0$ einen Hochpunkt, mit $f''(x_0)>0$ einen Tiefpunkt nachweisen. Sie kann dieses hinreichende Kriterium begründen, indem sie $f''(x_0)$ als Steigung des Graphen von $f'$ an seiner Nullstelle deutet, und bei $f''(x_0)=0$ anhand der Vorzeichen von $f'$ auf beiden Seiten entscheiden.

## Generator

- Provider: Claude · eigene SVG-Präzisionszeichnung (librsvg)
- Status: pilot
- Quellbild: `d2b8f4e7-2418-412b-881f-917f04d26fca.p1-20261209.png`
- Public Asset: `/assets/goal-visualizations/mathematik/d2b8f4e7-2418-412b-881f-917f04d26fca/d2b8f4e7-2418-412b-881f-917f04d26fca.p1-20261209.png`

## Prompt

```text
Oben f(x) = x³ − 3x mit H(−1 | 2) und T(1 | −2) und waagerechten Tangenten, darunter mit derselben x-Skala f′(x) = 3x² − 3; gestrichelte Linien von den Extrempunkten zu den Nullstellen von f′. Pfeile auf der Tangente an den Graphen von f′ zeigen die Steigungen f″(−1) = −6 und f″(1) = 6. Zwei Kästen mit den Fällen x = −1 und x = 1, darunter f″(x₀) als Steigung von f′ und der Fall f″(x₀) = 0 mit dem Vorzeichen von f′. Wenige, kurze Beschriftungen; Ableitungsstriche als getrennte Zeichen der Mathematikschrift. Lesbar bei 360 Pixel Kartenbreite: Bild 1200 × 1500 Pixel, Text 48 bis 54 Pixel.
```

## Review-Notiz

Dieses Asset muss vor breitem Rollout gegen die Visualisierungs-Checkliste geprüft werden: mathematische Korrektheit, Alters- und Kontextpassung, Textlesbarkeit, Barrierefreiheit und Lizenz-/Copyright-Risiko.

## Ausführung und Nachprüfung

Alle Punkte sind aus den Polynomen berechnet (Zeichenprogramm `curricula/DE/Gymnasium/quality/goal-visualization-review/math-extremum-second-derivative-20261209-renderer-v1/drawings.py`, SVG mit librsvg gerendert, Nachlauf bytegleich): H(−1 | 2) und T(1 | −2) liegen senkrecht über den Nullstellen −1 und 1 von f′. Die Pfeile folgen der Tangente an den Graphen von f′ mit den Steigungen f″(−1) = −6 und f″(1) = 6. Frühere Fassungen vom selben Tag lehnten die unabhängigen Bildprüfungen ab: die erste (1600 × 900) wegen zu kleiner Schrift, einer verdeckten Achsenzahl und eines unvollständigen Alternativtexts, die zweite (1200 × 1225) in einer der beiden Prüfungen, weil die zwei Striche von f″ bei 360 Pixel Breite verschmolzen, die dritte (1200 × 1500) in beiden Prüfungen allein wegen eines Kleinbuchstabens nach einem Doppelpunkt. Diese Fassung ersetzt sie unter demselben Dateinamen: größere Schrift, weniger Text, getrennte Ableitungsstriche und der Fall f″(x₀) = 0 als Bedingungssatz.
