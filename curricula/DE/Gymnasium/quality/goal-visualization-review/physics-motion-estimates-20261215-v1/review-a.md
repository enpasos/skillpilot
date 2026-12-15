# Bildprüfung zu Vorhersage und Grenzgeraden

**Entscheidung vom 15.12.2026 · Beide Bilder sind als erklärende Beispiele fachlich geeignet.**

Unabhängige KI-Gegenprüfung durch OpenAI Codex. Ich habe beide gerenderten PNGs in 1440 × 960 Pixeln mit `view_image` betrachtet, mit den Lernzielen in der kanonischen Physikdatei verglichen und die Werte separat nachgerechnet. Die Prüfung umfasst die sichtbaren Fassungen in Originalgröße. Eine Erprobung mit Lernenden und eine Kontrolle im jeweiligen mobilen Client stehen aus.

## Eine Ankunft vorhersagen und die Messgenauigkeit beurteilen

Ziel `ec183d9d-9d14-534c-a106-b788f3c8844a` · `ec183d9d-9d14-534c-a106-b788f3c8844a.png`
SHA-256 `3e9fd499d77a804a38b70fd3bdac25a0607f8ca855efc09a78191bc973207240`

**Freigabeempfehlung.** Die drei Messpunkte bei 0, 1 und 2 s liegen bei 0, 10 und 20 cm. Beide Abschnitte ergeben 10 cm/s. Bei unveränderter Geschwindigkeit dauert der restliche Weg von 10 cm eine weitere Sekunde. Die Vorhersage für 30 cm lautet 3,0 s. Erst beim Blick auf den zurückgehaltenen Videoteil ergibt sich 3,4 s. Die Abweichung von +0,4 s liegt innerhalb der Toleranz von ±0,5 s. Bis zum oberen Toleranzrand bleiben 0,1 s. Die Schlusszeile begrenzt das Urteil zutreffend auf diesen Fall.

Die Zeitachse hat etwa 200 Pixel pro Sekunde, die Ortsachse 160 Pixel pro 10 cm. Die beiden Marken auf der 30-cm-Linie liegen entsprechend um 80 Pixel auseinander. Die gestrichelte Verlängerung beginnt erst beim letzten Messpunkt. Offener Kreis und ausgefüllter Kontrollpunkt sind auch über die Form unterscheidbar. Die Beschriftungen 3 und 3,4 bleiben voneinander getrennt. Zahlen, Einheiten und Legende sind gut lesbar.

**Grenze des Beispiels.** Eine einzige Kontrolle sagt wenig über die Zuverlässigkeit weiterer Fahrten oder die Ursache der Abweichung. Im Unterricht sollte die Toleranz vor der Kontrolle feststehen. Die eigenständige digitale Messplanung und das Durchspielen einer anderen plausiblen Ablesung bleiben Teile des Lernziels. Das Bild führt diese beiden Schritte nicht vor.

## Mögliche Geschwindigkeiten mit Grenzgeraden eingrenzen

Ziel `fb45c7a0-61e2-553b-aeac-5c815b1870b7` · `fb45c7a0-61e2-553b-aeac-5c815b1870b7.png`
SHA-256 `c91edf0beb76f3da04419d0fab8023e5395824174ea0a7195d929f369c4b0588`

**Freigabeempfehlung.** Die Ortsbereiche betragen zu den Zeitpunkten 1, 2 und 3 s jeweils [1, 3], [3, 5] und [5, 7] cm. Aus erstem und letztem Bereich folgen die notwendigen Grenzen (5 − 3) cm / 2 s = 1 cm/s und (7 − 1) cm / 2 s = 3 cm/s. Beide Geraden treffen den mittleren Bereich bei 4 cm. Auch jede Zwischensteigung ist möglich. Wählt man bei 2 s den Ort 4 cm, ergeben sich eine Sekunde davor und danach die Orte 4 cm − v · 1 s und 4 cm + v · 1 s. Für alle Geschwindigkeiten von 1 bis 3 cm/s liegen diese Orte in den beiden äußeren Bereichen.

Die Zeitmarken liegen jeweils etwa 220 Pixel auseinander, die Ortsmarken 64 Pixel. Die Messbereiche sind entsprechend 128 Pixel hoch. Blaue Volllinie und braune Strichlinie steigen über dieselbe Zeitspanne um 128 und 384 Pixel und schneiden sich bei 2 s und 4 cm. Die Endpunkte aller drei Bereiche, die Steigungsrechnungen, die Einheiten und die Zuordnung der Linien bleiben lesbar. Die Breite der senkrechten Balken dient der Sichtbarkeit. Maßgeblich sind ihre Mittellinien bei festen Zeitmarken.

**Grenze des Beispiels.** Die mittlere Messung schränkt die beiden äußeren Grenzen hier nicht weiter ein. In anderen Messreihen kann sie eine Gerade ausschließen. Der Hinweis auf alle drei Bereiche ist daher wichtig. Das Intervall gilt für die angenommene gleichförmige Bewegung bei den gezeigten Ortsgrenzen. Es belegt weder eine tatsächlich gleichförmige Fahrt noch eine statistische Sicherheit.

Bei starker Verkleinerung könnten insbesondere die beiden eng benachbarten Zeitangaben im ersten Bild und der Schnittpunkt im zweiten Bild schwerer lesbar werden. In den geprüften PNGs sehe ich keine abgeschnittenen Texte oder fachlich störenden Überdeckungen.
