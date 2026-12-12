# Was muss eine bestandene Prüfung belegen?

Beim Fadenpendel erreicht die Kugel am tiefsten Punkt die größte **kinetische** Energie. Wer daraus schließt, dort sei auch die mechanische **Gesamtenergie** größer als beim Start, hat den Energieaustausch im reibungsfreien Modell verfehlt. In der [bisherigen Aufgabenfassung](tasks/catalog-delta.actual.json) konnte die Person den zweiten Teil ganz auslassen und mit 20 von 30 Punkten bestehen.

Die [erste Auswertung](../math-physics-learning-flow-20261211-v1/README.md) hatte die beiden Energieteile zusammengerechnet. Die Summe von 16 Punkten verdeckte die Lücke. Die neue Gegenprobe lässt die Person alle Nebenrechnungen richtig lösen und genau eine zentrale Aussage bis zum Schluss falsch begründen. Dann muss das Ergebnis unter der Bestehensgrenze liegen.

[Fall A im offenen Kurs](chat.md) prüft die andere Seite desselben Problems. Die Person muss zunächst die passende Vorbereitung finden und ohne vorweggenommene Lösung erarbeiten können.

Die [Gegenprobe im Mathematikpaket](standalone-cards.md) prüft, wann nach dem Lernen die erste Karte freigegeben wird und ob die Übung dieselben Karten enthält wie in den Quelldateien.

## Vier Gegenproben aus den Lernwegen B und C

Die Punkte in der letzten Spalte gelten bei voller Leistung in jedem anderen Teil. Die jeweilige Fehlvorstellung ist fachlich eingeordnet. Die Berechnung prüft, was aus dieser Einordnung folgt.

| Prüfung | Aufrechterhaltene Fehlvorstellung | Betroffener Teil | Bisher nötig | Jetzt nötig | Höchstens erreichbar |
| --- | --- | --- | ---: | ---: | ---: |
| Pendel `1659e056` | Unten ist auch die mechanische Gesamtenergie größer. | 2 · 10 Punkte | 18/30 | 25/30 | 20/30 |
| Induktion `82feb329` | Beim Austritt aus dem Feld treibt die Induktion die Platte an. | 3 · 8 Punkte | 18/30 | 25/30 | 22/30 |
| Optik `7e2017d0` | Bei gleichen Winkelschritten nimmt die Intensität immer um gleich viel ab. | 4 · 6 Punkte | 18/30 | 25/30 | 24/30 |
| Motor und Transformator `11c964ff` | Auch während des Einschaltens eines Gleichstroms kann sekundär nie Spannung entstehen. | 3 · 5 Punkte | 14/24 | 20/24 | 19/24 |

Bei einem fehlenden Kernnachweis oder einem ausdrücklich aufrechterhaltenen Widerspruch gibt es für den betreffenden Teil null Punkte. Gleichwertige Erklärungen zählen. Bei richtigem Ansatz kostet ein kleiner Rechenfehler höchstens einen halben Punkt ohne Folgeabzüge. Eine im Gespräch korrigierte erste Vermutung ist kein Grund für einen Punktverlust.

## Was Lernende dazu brauchen

- **Pendel.** Der vorgegebene Sinusterm hat die richtige Periode, beginnt aber in der Ruhelage. Die Anfangslage und die Richtung bei den beiden Nulldurchgängen entscheiden über das passende Modell. Die Bilanz ergibt am Start und unten jeweils $0{,}03924\,\mathrm{J}$. Die spätere Messung liefert nur $0{,}03249\,\mathrm{J}$. Erst dieser Unterschied verlangt eine Erklärung über das verlustfreie Modell hinaus.
- **Induktion.** Für den bewegten Leiter sind Anordnung und Rechenregel angegeben. Bei der geschlossenen Spule müssen die Lernenden aus Zu- und Abnahme des Flusses die jeweilige Stromrichtung begründen. Beim Austritt der Platte kehrt die Stromrichtung um. Die Kraft bremst weiter. Die Schlitze in der Platte und die gegeneinander isolierten Bleche prüfen die Übertragung auf unterbrochene Strombahnen.
- **Optik.** Die Messwerte widerlegen die lineare Regel. Grenzwinkel und Durchlässigkeit der untersuchten Faser sind angegeben. Die drei ausgewiesenen Ziele betreffen Polarisation, Totalreflexion und Spektrum. Das quantitative Untersuchen des Malus-Gesetzes (`3d3e5917`) braucht einen eigenen Nachweis.
- **Motor und Transformator.** Ein eigener betreuter Schulversuch mit Beobachtungen ist für den Motorteil erforderlich. Das Protokoll und die beschriftete Beschreibung können im Chat besprochen werden. Beim Transformator begründet die Person, warum der sich ändernde Fluss kurzzeitig eine Spannung induziert und der konstante Fluss im Dauerzustand keine. Die Zahlenaufgabe legt das ideale Modell und die benötigten Beziehungen fest. Ob die Begriffe und Messverfahren im Kurs rechtzeitig erarbeitet werden, bleibt getrennt zu prüfen.

## Nachweise und Grenzen

Die vier Aufgaben, Lösungen und Bewertungsregeln wurden in beiden Sprachen unabhängig durch KI gegengelesen. Die [Änderungsnachweise](tasks/task-correction.successor.actual.json) halten die früheren und aktuellen Fassungen auseinander. Beim Pendel bleibt auch die Zwischenfassung aus dem ersten Pilotdurchgang nachvollziehbar. Die Aufgaben behalten ihre IDs, Voraussetzungen und ausgewiesenen Zielbezüge.

Die [Gegenprobe](tasks/check.mts) vergleicht 90 Physiksichten in 126 Kursvarianten vor und nach der Änderung. Die Angebote und Lernorte sind gleich. Das Pendel erscheint in 32 Grundkursvarianten und bisher in keinem Leistungskurs. Die Rechnung prüft alle 215.072 Kombinationen in Halbpunkt-Schritten, auch solche, die das Raster selten oder nie erzeugt. Unter den 3.498 rechnerisch bestandenen Kombinationen fehlt in keiner ein ganzer Teil. Zusätzlich werden die beiden Sprachfassungen, 196 Formeln, die fachlichen Voraussetzungen sowie die gespeicherten Prüfungsfassungen geprüft.

```bash
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-pilot-exams-v1/tasks/check.mts
```

Der [Backend-Test](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) legt einen erreichten Vorlauf an. Er wechselt nach dem Start die Sprache, prüft die Ablehnung der vier angegebenen Punktzahlen und unterscheidet beim Import ältere von aktuellen Belegen. Im lokalen Lauf bestanden alle 49 Fälle dieser Testklasse. Zwölf Fälle betreffen die vier hier beschriebenen Prüfungen. Acht davon prüfen die Fortsetzung mit Sprachwechsel und AutoPilot an und aus, vier den doppelten Import.

Bei der Induktionsaufgabe `82feb329` passt die frühere Fassung aus dem V9-Register nicht mehr. Die [aktuelle Qualitätsübersicht](../../../../../../docs/qa-ci/status/curriculum-quality-status.de.md) zählt daher in Physik 77 statt 78 übertragene Prüfungen. Die frühere Fachprüfung bleibt nachvollziehbar. Die maschinelle Qualitätsstufe M7 für 498 Physikziele sagt nichts darüber aus, wie gut Lernende die geänderten Aufgaben lösen.

Der Coach bewertet die freie Antwort. Das Backend prüft die übermittelte Punktzahl. Die zuverlässige Bewertung einer freien Erklärung, die Durchführung des Experiments und der Lernweg im offenen Kurs bleiben Gegenstand einer Erprobung.
