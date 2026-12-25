# Chemie · Jede amtliche Zeile einzeln gelesen

Bis zum 25. Dezember 2026 waren viele amtliche Zeilen der Länder nur grob an ein Lernziel oder an einen Sammelknoten geknüpft. Jetzt ist jede Zeile der 36 Quellenfassungen einzeln gelesen und einem Lernziel zugeordnet, das dieselbe Leistung verlangt.

## Was sich geändert hat

- **Zuordnung.** 6186 Zeilen sind entschieden. Die Dateien liegen bei den [Ländern](../../../../mapping/) und enden auf `row-reading-20261225.review.json`. Deckt kein Lernziel eine Zeile ganz ab, steht das bei der Zeile als `openRequirement`. Das betrifft 450 Zuordnungen.
- **Pflicht in den Ländern.** Ein Lernziel ist dort Pflicht, wo eine amtliche Zeile es verlangt. Braucht es nur ein anderes Lernziel, ist es Vorbereitung. Gespeicherte Lernpläne behalten ihre Lernziele.
- **Geltung.** Kein Lernziel verliert durch die neue Zuordnung ein Land. Lernziele und Kartenstapel, die ein anderes Lernziel in einem Land braucht, gelten jetzt auch dort. Zwölf Lernziele hatten Bayern oder Hessen nur über eine alte Aufgabe, die sie voraussetzte, ohne sie zu prüfen. Sie bleiben dort Vorbereitung, jedes mit einer [begründeten Ausnahme](../../../../../../../docs/qa-ci/applicability-accepted-warnings.json).
- **Aufgaben.** Die Abschlussaufgaben der Bausteine stehen jetzt auch in den Ansichten der Länder.
- **Lernkarten.** Gilt ein Lernziel mit Lernkarten in einem weiteren Land, steht dort auch ein passender Kartenstapel.
- **Abiturvorschläge.** Acht ältere Vorschläge verlangen nur noch Lernziele, die sie wirklich prüfen.

## Wie geprüft wurde

- **Weitere Geltung.** 203 Lernziele gelten in mehr Ländern als zuvor. Zwei unabhängige KI-Leser haben ihre Texte blind gelesen, Claude Sonnet 5.6 und GPT-6.3 Astra. Die Entscheidungen stehen bei den Paketen [v37 bis v42](../zeilen-20261225-1/) und [v43 bis v48](../zeilen-20261225-2/). 192 Texte bleiben, bei elf war ein Einwand berechtigt.
- **13 berichtigte Texte.** Zu den elf kommen zwei Texte mit falsch gesetzter Formel für Kohlenstoffdioxid. Alle 13 wurden mit dem neuen Wortlaut [noch einmal gelesen](../zeilen-20261225-2/chemie-zeilen-20261225-v49/synthesis-decisions.json). Bei der energetischen Kopplung wollte ein Leser auch von außen zugeführte elektrische Arbeit ausschließen. In diesem Lernziel treibt eine Reaktion die andere an, deshalb bleibt der Text.
- **Geltung aus Voraussetzungen.** Bei 40 Lernzielen kam danach noch ein Land hinzu, weil dort ein anderes Lernziel sie braucht. Auch sie wurden blind doppelt gelesen, Pakete [v50 bis v52](../zeilen-20261225-3/). 39 Texte bleiben. Drei Einwände gegen sie überzeugten nicht, der Grund steht jeweils bei der Entscheidung. „Peptidbindungen erklären“ reihte drei Leistungen aneinander. Der Text verlangt jetzt eine zusammenhängende Erklärung, und beide Leser haben ihn im [Paket v53](../zeilen-20261225-3/chemie-zeilen-20261225-v53/synthesis-decisions.json) bestätigt.
- **Verständnisprofile.** Die [Profile](positive-evidence/unchanged.review.jsonl) entsprachen dem berichtigten Wortlaut schon. Sie sind unverändert neu gebunden, dazu drei Profile von Lernzielen mit weiterer Geltung.
- **Umfang und Lernkarten.** Die Entscheidungen zu [Umfang](recall-and-atomicity/A.current.review.jsonl) und [Lernkarten](recall-and-atomicity/M.current.review.jsonl) sind gleich geblieben.
- **Bausteine.** 15 Bausteine sind vollständig neu gelesen, 14 davon auch im Chat neu durchlaufen, jeweils mit und ohne AutoPilot. Fünf hat die erste Lesung beanstandet. Berichtigt sind drei Lektionen (Kopplung, Treibhauseffekt, Biotreibstoffe) und die Punkteregeln von vier Aufgaben: „Gehirn und Titanwerk“, „Zwei Aufnahmen ohne Beschriftung“, „Zu welchem Ion gehört die Karte?“ und „Altes Brot im Tank“. Danach hat eine neue Lesung alle fünf bestätigt. Bei zehn weiteren Bausteinen setzt der Weg die Peptidbindung voraus. Ihr Weg ist mit dem neuen Zieltext noch einmal gelesen und bestätigt.

Eine menschliche Abnahme steht aus.
