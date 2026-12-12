# Drei Lernwege für Mathematik und Physik

Der erste Schritt aus [Phase 0 des Dossiers](https://github.com/enpasos/skillpilot/blob/ab0440ba2c0263612b077db51e518724b5b82c88/docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#phase-0) prüft neun vorgeschlagene Einheiten. Ausgangspunkt ist [main vom 11. Dezember 2026](https://github.com/enpasos/skillpilot/commit/245d888b522edd931b983db93230519e175687d8). Wie weit jemand ohne Hilfe kommt, entscheidet die eigene Erklärung an einem neuen Beispiel.

| Lernweg | Erste Frage | Entscheidung im Katalog |
| --- | --- | --- |
| [A · Änderungsraten und Extremstellen](fall-a.md) | Was sagt die Steigung über den Wasserstand aus? | Die Ableitungsfunktion lässt sich aus Tangentensteigungen gewinnen. Die Rechenregeln aus `858113c5` entfallen als Voraussetzung von `01acfcc8`. Acht hessische Sichten übernehmen die Folge. |
| [B · Schwingungen](fall-b.md) | Wohin geht die Energie, wenn der Kondensator entladen ist? | Neue Daten und Bewertungen für Pendel, Dämpfung und LC-Kreis. Der Vergleich mit der Mechanik bleibt ein eigener Schritt. Die vorgeschlagene Verschiebung der Voraussetzung trägt noch nicht. |
| [C · Diagramme und Feldpfeile](fall-c.md) | Wann zählt der Achsenwert, wann die Steigung und wann eine Fläche? | Die Lernenden bekommen die benötigte geometrische Hilfe direkt im Beispiel. Für die spätere Ableitungsform bei der Selbstinduktion liegt jetzt eine lösbare LK-Aufgabe vor. |

## Fachliche Ergebnisse

**A.** Im [Vergleich der sieben betroffenen Wissenskontexte](math/README.md) bleibt für jede Leistung ein tragfähiger Zugang. Wer eine Stammfunktion rechnerisch prüft, braucht weiterhin die Ableitung von Polynomen. Die Zielmengen der 100 Mathematiksichten bleiben erhalten. Die frühere Frage nach dem formalen Grenzwert ist davon unabhängig. Der grafische Zugang in A1 ist erprobbar. Im regulären Angebot steht die Grenzwertmethode weiterhin vor der Deutung der Tangentensteigung. `bc53c4e9` und `296fdd9f` eignen sich nicht als alleiniger Nachweis für den frühen grafischen Einstieg.

**B.** Wir haben die Voraussetzung `78cf6eff` auf einer Kopie von `ac4ba260` nach `a844895e` verschoben. Der Vergleich behält seinen Wissenskontext und der Versuch besteht G17. Trotzdem würden 55 Wissenskontexte kleiner. Bei `b15f3e47` entfallen 16 Ziele, darunter der Zusammenhang von Frequenz und Periode, das Einsetzen in Terme und Quadratwurzeln. Vor einem direkten Einstieg in die Rechnung müssen diese Leistungen anderweitig gesichert sein. Auch der bloße Rückgriff auf `fcf8580c` würde über `d03f1cb6` weiterhin ein mechanisches Experiment verlangen. Die elektrische Erklärung in B1 kann für sich erprobt werden.

**C.** Zu unterscheiden sind die vorzeichenbehaftete Fläche beim Geschwindigkeitsverlauf, die Steigung beim magnetischen Fluss und die geometrische Addition von Feldstärken. C2 enthält die Dreiecksregel, weil `87c55be5` im Wissenskontext fehlt. Bei C5 reicht eine Flussskizze zur Begründung aus. Ein erfolgreich bearbeitetes Messbeispiel ersetzt keinen eigenständig durchgeführten Versuch.

### Vier überarbeitete Physikprüfungen

Die drei bisherigen Aufgaben zu Pendel, Resonanz und Selbstinduktion verlangten Messwerte, die im Material fehlten. Die vierte Aufgabe verglich die Messung mit einer um rund den Faktor $\sqrt{1000}$ zu großen berechneten Periode. Beim Sensor folgen aus $12\,\mathrm{mH}$ und $220\,\mathrm{nF}$ rund $0{,}323\,\mathrm{ms}$ und $3{,}10\,\mathrm{kHz}$. Die Messung von $10{,}3\,\mathrm{ms}$ entspricht $97{,}1\,\mathrm{Hz}$ und verfehlt die Vorgabe. Für die relative Abweichung ist die Sollfrequenz maßgeblich.

| Aufgabe | Tragende Leistungen | Bisher → jetzt, jeweils von 30 Punkten |
| --- | --- | --- |
| `1659e056` · Pendel | Schwingungsverlauf und Kenngrößen in Teil 1 und 3 mit 14 Punkten, Energiebilanz in Teil 2 und 4 mit 16 Punkten | 18 → 18 |
| `d350cfa7` · Prüfstand | Freie Schwingung, exponentielles Abklingen, erzwungene Schwingung und Vergleich der Resonanzkurven | 18 → 25 |
| `acf192a8` · Spule | Einschaltverhalten, Flussableitung, gespeicherte Energie und Abgrenzung von Messzeit und vollständiger Entladung | 18 → 25 |
| `b15f3e47` · Sensor | Theoretische Frequenz, Energieaustausch und Prüfung der Frequenztoleranz. Die Formel für die zusätzliche Energieberechnung ist gegeben. | 18 → 23 |

**Nachprüfung des Pendels.** Die Tabelle dokumentiert den ersten Durchgang. Dort reichten 20 Punkte ohne den zweiten Teil. Die [erneute Gegenprobe](../math-physics-learning-flow-20261212-pilot-exams-v1/README.md) verlangt die Energiebilanz und hebt die Grenze für diese Fassung auf 25 Punkte an.

Bei den drei anderen Aufgaben wiegen die jeweils unverzichtbaren Teile mehr als der Abstand zur vollen Punktzahl. Beim Sensor bleiben sieben Punkte Spielraum. Ohne Erklärung des Energieaustauschs fehlen acht. Bei den beiden LK-Aufgaben bleiben fünf Punkte Spielraum. Der kleinste Teil zählt sechs. Ein kleiner Rechenfehler bei richtigem Verständnis kostet höchstens einen halben Punkt, ohne Folgeabzug. Ein Bestehen belegt weiterhin nicht jede einzelne Facette. [Prüfung der geänderten Aufgaben und Fassungen](lc/task-correction.successor.actual.json) · [Hessisches Kerncurriculum Physik, Q2.1 und Q2.2](https://github.com/enpasos/skillpilot/blob/245d888b522edd931b983db93230519e175687d8/curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf#page=37)

Die Ziel-IDs, Prüfungsschritte, Punktgewichte und ausgewiesenen Zielbezüge bleiben erhalten. Die neuen Bestehensgrenzen gelten für die revidierten Aufgaben. Frühere Ergebnisse bleiben an ihre frühere Fassung gebunden. Niemand bekommt rückwirkend ein neues Ergebnis.

## Was bisher erprobt wurde

- **Fachprüfung.** Die deutsch- und englischsprachigen Aufgaben und Bewertungsraster wurden jeweils von einer zweiten KI unabhängig nachgerechnet. Die Rechenwerte der Übungsfälle wurden ebenfalls geprüft.
- **Gesprächsprobe mit KI.** Ein Modell erhielt nur die 16 Aufgabentexte, zunächst A1, B1 und C1 zur Bearbeitung. Nach einer Unterbrechung bearbeitete es die weiteren Aufgaben mit B2 vor B3. Bei B1 und B4 wurden die Spannung im Augenblick maximaler Stromstärke und die Energieverteilung erst auf Nachfrage erklärt. Beide Anforderungen stehen nun ausdrücklich im Text. Eine zweite, getrennte Probe begann mit B3 und dann B1. Nach einer Pause folgten B2, B4 und B5. Das Modell löste die überarbeiteten Fragen ohne weitere Hilfen. Die unterschiedlichen Texte und das Vorwissen der Modelle lassen keinen Schluss über den besseren Einstieg zu.
- **Technische Erprobung.** Der [Claude-MCP-Test](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsChatIntegrationTest.java) legt das vorausgesetzte Wissen und einen begrenzten Lernplan als Testzustand an. Er öffnet ein Ziel, startet eine neue Sitzung und meldet anschließend eine simulierte erfolgreiche Erklärung. Bei AutoPilot aus wählt die Person im Chat, bei AutoPilot an übernimmt das Backend. Die 33 Fälle prüfen Auswahl, Zustand und Fortsetzung im Chat. Beim Übergang zur Ableitungsfunktion wird zusätzlich geprüft, dass die Rechenregeln weder vorausgesetzt noch automatisch angerechnet werden. Er bewertet keine frei formulierten Lernendenantworten.
- **Noch offen.** Reale Gespräche mit Lernenden, die Wirkung der beiden Einstiege und der durchgängige Weg jenseits der geprüften Übergänge. Bei der Erprobung verfügbare Vorbereitung, letzte eigene Erklärung vor der Pause, tatsächlich verwendete Hilfe und selbstständige Lösung des neuen Falls getrennt festhalten. Ein Vergleich der Einstiege braucht für beide Gruppen dieselben Aufgaben.

### Gegenprobe in Kursen und Lernkarten

In Hessen und Bayern gehören beim Extremkriterium Ziel und Prüfung zum regulären Angebot. Im Berliner Grundkurs ist das Kriterium eine Vorbereitung. Die zugehörige Prüfung fehlt dort im persönlichen Angebot. Umgekehrt gehört trotz GK-Kennzeichnung die Pendelprüfung `1659e056` in Hessen und Berlin zur Sek-II-GK-Sicht, in Bayern fehlt sie dort. Die bayerische Vorbereitung auf die Ortsänderung als Fläche bleibt im persönlichen Bedarf. Die vier Versuchs- und Rechenaufgaben sind deshalb keine pauschale Pflicht in allen Ländern.

Der Vergleich auf demselben Projektionsweg erfasst die zehn hessischen Mathematik- und zehn Physiksichten sowie 18 Kombinationen mit gemeinsamer Stufe und Dauer. Vor und nach der Änderung bleiben die IDs aller 7.481 erreichbaren Tafeln, die 26 Rückgriffspfeile mit ihren Belegen und die 30 Diagnoseeinträge gleich. Das ist eine eigene Messung der Standardprofile mit Kursfilter und persönlichen Vorbereitungen. Die frühere Messung zum Bell-Test zählte 7.469 Tafeln. Die beiden Zahlen dürfen nicht als Vorher-Nachher-Vergleich gelesen werden.

## Lokal nachprüfen

Die Prüfungen laufen vom Projektstamm aus. Der Kartenvergleich benötigt den Ausgangscommit im lokalen Git-Verlauf. Die Falltexte und Auswertungen sind getrennt. Das letzte Kommando zeigt beispielhaft nur C2.

~~~sh
q=curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261211-v1
app/node_modules/.bin/tsx "$q/math/check.mts"
app/node_modules/.bin/tsx "$q/check-physics.mts"
app/node_modules/.bin/tsx "$q/compare-boards.mts"
npm --prefix app run test:physics-assessment-projection
npm --prefix app run test:physics-goal-book-inputs
(cd backend && ./gradlew test --tests '*MathPhysicsChatIntegrationTest' --tests '*VerifiedExamPassIntegrationTest')
awk -v k=C2 '$1=="###" {zeigen=($2==k)} $1=="##" {zeigen=0} zeigen' "$q/fall-c.md"
~~~
