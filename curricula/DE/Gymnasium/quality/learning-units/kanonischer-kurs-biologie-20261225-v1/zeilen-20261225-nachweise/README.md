# Biologie · Jede amtliche Zeile einzeln gelesen

Bis zum 25. Dezember 2026 waren viele amtliche Zeilen der Länder nur grob an ein Lernziel oder an einen Sammelknoten geknüpft. Jetzt ist jede verbindliche Zeile einzeln gelesen und den Lernzielen zugeordnet, die dieselbe Leistung verlangen.

## Was sich geändert hat

- **Zuordnung.** 6611 Zeilen sind entschieden. Die Dateien liegen bei den [Ländern](../../../../mapping/) und enden auf `row-reading-20261225.review.json`. Bei 950 Zeilen passt kein Lernziel ganz. Was dort fehlt, steht bei der Zeile als `openRequirement`.
- **Pflicht in den Ländern.** Ein Lernziel ist dort Pflicht, wo eine amtliche Zeile es verlangt. Braucht es nur ein anderes Lernziel, ist es Vorbereitung. Gespeicherte Lernpläne behalten ihre Lernziele.
- **Geltung.** Kein Lernziel verliert durch die neue Zuordnung ein Land.
- **Ansichten.** 40 Ansichten sind neu. Damit hat jedes Land außer dem Saarland auch eine Ansicht für den Leistungskurs und für die reine Oberstufe. Über alle Stufen haben Grundkurs und Leistungskurs eines Landes dieselbe Gliederung, damit für beide Kurse zusammen nichts doppelt erscheint.
- **Aufgaben.** Die Abschlussaufgaben der Bausteine stehen in den Ansichten der Länder, wenn dort alle Lernziele des Bausteins Pflicht sind.
- **Saarland.** Neu gelesen sind nur die Klassen 5 und 6. Die Lehrpläne ab Klasse 7 gibt die amtliche Seite nicht für den automatischen Abruf frei.

## Wie geprüft wurde

- **Weitere Geltung.** 307 Lernziele gelten in mehr Ländern als zuvor. Zwei unabhängige KI-Leser haben ihre Texte blind gelesen, Claude Sonnet 5.6 und GPT-6.3 Astra. Die Entscheidungen stehen bei den Paketen v29 bis v44 in [Teil 1](../zeilen-20261225-1/), [Teil 2](../zeilen-20261225-2/) und [Teil 3](../zeilen-20261225-3/). 281 Texte bleiben, bei 26 Lernzielen war ein Einwand berechtigt.
- **26 überarbeitete Lernziele.** Alle wurden mit dem neuen Wortlaut [noch einmal gelesen](../zeilen-20261225-3/), Pakete v45 und v46. Beim Lernziel zur Gesundheit von Lunge und Kreislauf überzeugte auch der neue Text noch nicht. Er verlangt jetzt eine Wirkungskette, und beide Leser haben ihn in [v47](../zeilen-20261225-3/biologie-zeilen-20261225-v47/synthesis-decisions.json) bestätigt.
- **Ein Bild.** Das Bild zu den Stammzellen nannte alle Stammzellen pluripotent. Das stimmt nur für embryonale. Zwei unabhängige Prüfungen haben die berichtigte Fassung bestätigt, danach wurde das Lernziel in [v48](../zeilen-20261225-3/biologie-zeilen-20261225-v48/synthesis-decisions.json) noch einmal gelesen.
- **Verständnisprofile.** Die [Profile](profile/unchanged.review.jsonl) entsprachen dem neuen Wortlaut bis auf eines schon. Das Profil zu Lunge und Kreislauf fragt jetzt ausdrücklich nach der Wirkungskette.
- **Bausteine.** 20 Bausteine sind ganz oder in den geänderten Teilen neu gelesen, bei den übrigen betroffenen nur der Weg. Drei Bausteine hat die Lesung beanstandet, weil ihre Abschlussaufgabe nicht alles prüfte, was die Lernziele verlangen: Stammzellen, Lunge und Kreislauf, Nervenimpulse. Die Aufgaben sind ergänzt. Nach einer oder zwei weiteren Überarbeitungen hat eine neue Lesung alle drei bestätigt.

Eine menschliche Abnahme steht aus.
