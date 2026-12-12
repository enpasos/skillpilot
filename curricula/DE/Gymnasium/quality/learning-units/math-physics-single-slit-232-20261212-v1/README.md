# Beugung am Einzelspalt in S4.12

Warum ist der Schirm in der Mitte hell, obwohl dort der Zähler des Intensitätsterms null ist? In der Mitte kommt jede Elementarwelle mit gleicher Phase an. Der Mittelwert der Kosinusanteile ist eins. Wer die Mitte mit den dunklen Minima gleichsetzt, kann diese Beobachtung anhand des eigenen Modells prüfen.

## Lernort und erste selbstständige Anwendung

[Fall 3 aus #232](https://github.com/enpasos/skillpilot/issues/232) betrifft das Verständnisziel `f6a3a602` und die Aufgabe `e1abfda1`. Das [hessische Kerncurriculum Physik, Q3.1, S. 41](../../../input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf#page=41) nennt für den Leistungskurs die Orte der Maxima und Minima und die Bedingung für die Kleinwinkelnäherung. Die skalare Modellierung ist die hier gewählte Methode.

Am Ziel arbeiten die Lernenden mit Huygens, Kohärenz und Bogenmaß. Ein Gangunterschied von einer halben Wellenlänge verschiebt die Phase um eine halbe Periode. Beim ersten Minimum unterscheiden sich entsprechende Punkte der beiden Spalthälften genau so. Ihre Beiträge heben sich paarweise auf. Im Zentrum addieren sich alle Beiträge gleichphasig. Daraus lässt sich erklären, weshalb erst die gemeinsame Amplitude quadriert wird.

Für die anschließende Aufgabe bestimmen die Lernenden die Phasendifferenz für jeden Ort im Spalt selbst. Die Rechenhilfe gibt die allgemeine Mittelwertbildung auf einem Intervall der Länge eins und die Auswertung eines Kosinusintegrals mit beliebigen Grenzen für einen von null verschiedenen Faktor an. Die Lernenden wählen Faktor und Grenzen und behandeln die Mitte gesondert. Auf diese Weise bleiben Vektorrechnung im Raum, eine selbst hergeleitete Stammfunktion und ein formaler Grenzwert außerhalb der vorausgesetzten Leistung.

## Gegenproben und Bestehensentscheidung

| Unverändert vertretene Aussage | Fachliche Gegenprobe | Höchstens erreichbar |
| --- | --- | ---: |
| „Ich addiere die Intensitäten jedes Spaltelements.“ | Positive Summanden erklären keine vollständige Auslöschung. Im Zentrum haben alle Beiträge denselben Phasenwinkel. | 6/10 |
| „Die 400. Ordnung trifft noch den Schirm.“ | Dort verliefe die Welle parallel zum Schirm. Die 401. Ordnung verlangte einen Sinusbetrag größer als eins. Die ersten dunklen Stellen liegen rund 5,0 mm links und rechts vom Zentrum, die volle Breite beträgt etwa 10,0 mm. | 7/10 |
| „Die Nebenmaxima liegen exakt auf halben Ordnungen.“ | Die erste positive Lösung liegt bei 1,4303. Ihre Lage beträgt etwa 7,15 mm, die relative Intensität rund 4,72 Prozent. Die erste halbe Ordnung jenseits des ersten Minimums ergäbe 7,50 mm. | 7/10 |

Eine fachlich korrigierte erste Vermutung darf zum Erfolg führen. Bei richtigem Kern kostet ein kleiner Fehler einmal höchstens einen halben Punkt. Das Raster behält 4, 3 und 3 Punkte. Bisher waren 6 Punkte ausreichend. Bei der neuen Grenze von 8 Punkten erfüllen 35 von 441 möglichen Halbpunktkombinationen die Bedingung. Keine davon überspringt einen der drei Teile. Die Gegenprobe setzt die fachlich korrekte Zuordnung einer Antwort zum Raster voraus.

Die [Erstprüfung](tasks/task-correction.successor.actual.json) hält den Stand beim Erstellen der Aufgabe fest. In einer zweiten KI-Lesung der dort gebundenen Endfassung wurden beide Sprachen, die Lösung und die Punktevergabe verglichen. Die Lernenden müssen den Gangunterschied selbst in eine Phase übersetzen. Die Rechenhilfe verrät weder die Phase noch die Lage der dunklen Stellen. Als unabhängige Rechenprobe ergeben 100.000 gleich gewichtete Spaltabschnitte im Zentrum 100 Prozent, beim ersten Minimum praktisch null, beim ersten Nebenmaximum 4,72 Prozent und bei der halben Ordnung 1,5 nur 4,50 Prozent. Eine Erprobung mit Lernenden steht aus.

## Was weiter gilt

- **Frühere Ergebnisse.** Ziel, Prüfungskennung, einzige deklarierte Leistung und Maximalpunktzahl bleiben erhalten. Die [frühere Ausgabe](tasks/catalog-delta.actual.json) und der [Übergang](tasks/task-correction.successor.actual.json) trennen Aufgabentext, Musterlösung, Raster und Bestehensgrenze. Ein früheres Bestehen mit 6/10 bleibt ein Bestehen dieser Ausgabe. Daraus lässt sich kein selbstständiger Nachweis jedes neu abgesicherten Teils ableiten. Im [Backend-Test](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) prüft der Fall `SINGLE_SLIT` die Wiederherstellung sowie den Wiedereinstieg mit Sprachwechsel und AutoPilot an und aus.
- **Vorwissen.** Die beiden Vektorziele `571793bd` und `c63bbffd` entfallen als direkte Voraussetzungen. Aus zehn Wissenshüllen verschwinden jeweils dieselben fünf Atome. Keine Hülle wächst. Sechs Prüfungen sind betroffen. Neben dem Einzelspalt werden für Doppelspalt und Instrumente, das Auflösungsvermögen des Auges und die zwei Aufgaben zur Röntgenprüfung keine Raumvektoren verlangt. Im Q3-Sammelbogen `a94f9b05` steht keine konkrete Messreihe. Seine Leistungsabdeckung bleibt separat zu prüfen.
- **Lernorte von Ziel und Aufgabe.** Aus den 90 Physikansichten ergeben sich 127 Kurskonfigurationen einschließlich der Zusammenführungen und der abweichenden Kursfilter. In 36 Einzelansichten und 36 zusammengeführten Ansichten stehen Verständnisziel und Aufgabe jeweils in derselben Einheit. In den Einzelansichten steht das Ziel stets vor der Aufgabe. Hessen führt beide in `physics-q3-light-interference`, Bayern in `physics-by-ph12-ga-3`. Der Vergleich beider Katalogfassungen bei festgehaltenen Ansichten prüft die Auswirkung der geänderten Voraussetzungen. Der Vergleich der Ansichten selbst folgt unten.
- **Mathematik.** Von 1.336 belegten Bedarfen aus 100 Mathematikansichten ändern zwei ihren fachlichen Beleg. Für `06194412` trägt in der bayerischen Sekundarstufe II jetzt die Überlagerung elektrischer Felder die Vorbereitung, im GK `4ca83b3f`, im LK `455c65ca` über `4ca83b3f`. Beide liegen weiter im Jahrgang 12.

## Wo das Vorwissen jetzt gebraucht wird

Für die Beugung am Einzelspalt genügt die Überlagerung skalarer Beiträge. Das Quanteninterferometer `52b6722a` nutzt dagegen die Addition und Skalierung von Vektoren. Wo beides im Kurs liegt, kann die Vorbereitung zum Interferometer rücken. In Baden-Württemberg entfallen im LK drei Vorbereitungen, in Bayern im GK vier, jeweils für die Oberstufe und die stufenübergreifende Ansicht. Zusammen entfallen 14 Markierungen. Die Inhalte anderer Fächer bleiben dort erhalten, wo sie weiterhin gebraucht werden.

Der [Abgleich der 90 Physikansichten](reference-place-successor.actual.json) hält 70 Änderungen in Ansichten mit Oberstufe und sieben Folgeänderungen in der Sekundarstufe I fest. 233 Markierungen für den Erwerb wechseln den Ort. Alle 39.410 Vorkommen regulärer Physikziele behalten ihre Rolle. Die Reihenfolge der regulären Ziele bleibt in allen 5.527 Abschnitten mit solchen Zielen gleich. In 28 Ansichten mit Oberstufe ändert sich zusätzlich die Reihenfolge der Verweise auf Voraussetzungen direkt an der Wurzel. Die Sekundarstufe I übernimmt solche Verweise aus der stufenübergreifenden Ansicht. In Berlin, Brandenburg, Hamburg, Rheinland-Pfalz, Sachsen und Thüringen ändert sich dort nur die Reihenfolge. In Bayern entfällt für vier Vektorziele je ein doppelter Verweis. Alle vier bleiben je einmal eingetragen. Diese Verweise setzen keinen Lernort. Der [Vergleich der Abschnitte](../../../../../../scripts/test_generate_laender_physics_stage_views.py) prüft ihren Bestand und die Reihenfolge der regulären Ziele getrennt.

### Was ein gespeicherter Plan weiterhin finden muss

Ein Mathematikplan kann auf zwei Rechenoperationen in einer Vorbereitung der Physik verweisen. In einem ersten Entwurf fehlte nach dem Verschieben der bisherige Abschnitt. Damit war der hessische Plan veraltet, obwohl beide Rechenoperationen noch im Kurs lagen.

Die elf betroffenen Vektorgruppen in Hessen und den bundesweiten Ansichten ziehen deshalb mit ihrer Kennung zum Quanteninterferometer in Q4. Dort ist zum ersten Mal die Addition und Skalierung von Amplituden nötig. Die Koordinatendarstellung bleibt im LK bereits in der E-Phase verfügbar. Alle 5.998 bisherigen Abschnittskennungen bleiben erhalten. Im bundesweiten Sek-II-LK kommt eine Gruppe hinzu. Zuvor blieb dort beim Zusammenführen mit dem GK eine leere Gruppe zurück. Für jedes der sechs betroffenen Paare wurden beide Reihenfolgen geprüft. Jedes der drei später benötigten Ziele erhält in der gemeinsamen Ansicht genau einen Erwerbsort in Q4.

Die [Backend-Tests](../../../../../../backend/src/test/java/com/skillpilot/backend/service/CourseTaskScopeIntegrationTest.java) prüfen den Fokus und den Wiederimport des hessischen Mathematikplans sowie vier gespeicherte Physikpläne. In einer ergänzenden Gegenprobe blieb ein alter bayerischer Mathematikblock gültig. Eine neue Auswahl der beiden entfallenen Vorbereitungen über diesen Physikabschnitt wurde abgelehnt. Der in Rheinland-Pfalz geprüfte Physikabschnitt war schon vor der Änderung für einen Mathematikplan unzulässig.

Der [Vergleich der Lernkarten](boards.actual.json) umfasst 350 Kurskombinationen. In 70 ändern sich die Zuordnung oder die Reihenfolge innerhalb eines Abschnitts. Alle 35.834 Teilansichten, 763 Rückpfeile und 374 weiteren Hinweise bleiben erhalten. Die [Kartenfreigabe in 220 simulierten Profilen](course-cards.actual.json) wurde getrennt am Backend geprüft. Zehn verschiedene Lernkarten sind in insgesamt 276 Kombinationen von Karte und Profil weiterhin sofort verfügbar, obwohl ihre Ziele nur zum jeweils anderen Kurs gehören. Ihre fachliche Prüfung bleibt offen.

## Reproduktion

Die [reproduzierbare Prüfung](tasks/check.mts) vergleicht beide Fassungen, die Wissenshüllen und die Projektionen, rechnet Positionen und Intensitäten nach, prüft beide Sprachfassungen und setzt die Formeln mit KaTeX.

```bash
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-single-slit-232-20261212-v1/tasks/check.mts
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/compare-boards.mts --single-slit
```
