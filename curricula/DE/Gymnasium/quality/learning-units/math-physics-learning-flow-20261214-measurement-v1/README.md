# Vom eigenen Messversuch zur Fläche im Diagramm

Ein Wagen fährt zurück. Zeigt die fallende Linie, dass er langsamer wird? Die [Aufgabe mit eigenen Messwerten](../applications/early_motion.md) verlangt drei Leistungen. Lernende müssen eine Fahrt messen, ein Zeit-Ort-Diagramm erstellen und damit ihre Aussage über die Bewegung begründen. Wer eine Leistung auslässt, erreicht höchstens 8 der nötigen 10 Punkte.

| Kurs | Erste Messung | Spätere Anwendung |
|---|---|---|
| Sachsen | Klasse 6 | In Klasse 9 aus dem Verlauf der Geschwindigkeit auf den Ort schließen. |
| Saarland | Klasse 7 | Die Flächenaufgabe folgt in der Einführungsphase. Die Sek I endet für diesen Teil mit der Messung. |

Im Fachkatalog gehört der Einstieg zur Messung. Diesen Inhalt kann der Kurs in allen 16 Ländern nutzen. Wo die frühe Messeinheit tatsächlich beginnt, legen hier die sechs Kursansichten für Sachsen und das Saarland fest. Der Einstieg schafft keine neue Lehrplananforderung.

## Was stand dem im Weg?

Über die Einordnung von Licht in das Spektrum geriet die gesamte Lehre der harmonischen Wellen in den frühen Lernweg. Das zog auch die Beschleunigung vor. Für die Einordnung genügt ein Vergleich. Ein Bild zeigt den Abstand benachbarter Wellenberge. An einem festen Ort zählt man die Schwingungen pro Sekunde. Im Vakuum hat das Licht mit der kürzeren Wellenlänge die höhere Frequenz. Die Frage aus dem Physikeinstieg, warum Sterne leuchten, gibt dem Vergleich einen Anlass. Das Umrechnen von Längen gehört zum Vorwissen. Den Zusammenhang zwischen Wellenlänge und Frequenz lernt die Klasse beim Vergleich selbst. Die [beiden Prüfungen des Lernziels](goal-reviews/physik-spektrum-20261214-v4/synthesis-authoring.json) bestätigen, dass die Lernenden die Reihenfolge selbst begründen und damit zum Beispiel den passenden Kamerakanal auswählen müssen.

Beim Rechnen mit Beschleunigungen müssen Lernende weiterhin Funktionswerte bestimmen können. Die Lernkarte zeigt diese Voraussetzung in allen vier saarländischen Kombinationen von Grund- und Leistungskurs innerhalb der Oberstufe. [Zwei bisherige Anforderungen an Mathematik in der Sek I](math-foreign-demand-retirements.actual.json) entfallen dort. In Sachsen werden dieselben beiden Fähigkeiten zur Untersuchung des freien Falls in Klasse 9 gebraucht. Der Funktionsbegriff und das Berechnen von Funktionswerten bleiben im Mathematikangebot. Die bisherigen Abschnittskennungen bleiben erhalten. In Bayern und Rheinland-Pfalz entfallen ausschließlich überflüssig gewordene Vorbereitungen. Die Prüfung zur Momentangeschwindigkeit bleibt dort, wo die eigene Leistung verlangt wird.

## Bleibt der Weg zu den Spektrallinien erhalten?

In [Bayern, Klasse 9](../../../composition-views/physik/de-by-seki.view.json) sollen Lernende Spektrallinien durch die Abgabe und Aufnahme von Energie erklären. Davor werden Energie und Impuls von Photonen sowie das elektromagnetische Spektrum erarbeitet. Bisher führte die automatische Prüfung über den Umweg der harmonischen Welle zum Physikeinstieg. Jetzt verfolgt sie für diese Aufgabe die tatsächlich in Bayern unterrichteten Schritte. Die [Gegenprobe](../../../../../../app/scripts/testSemanticRouteInventory.ts) nimmt jeden Schritt einzeln aus den regulären Zielen heraus und unterbricht jede Verbindung einzeln. Dann muss der Nachweis scheitern. Die bundesweite Zuordnung bleibt gleich.

## Was passiert mit bestehenden Plänen?

In Sachsen lernen die Jugendlichen die drei Ziele zu Schwingungen und Wellen im stufenübergreifenden Kurs jetzt in Jahrgang 11. Ein [Test mit gespeicherten Plänen](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsPlanReplayIntegrationTest.java) prüft, dass alte Pläne ihre Auswahl, die erreichten Ziele und den Wiedereinstieg behalten. Nur neu gewählte Abschnitte folgen der neuen Zuordnung.

Im Grundkurs dient der Impuls als Vorbereitung. Im Leistungskurs hat er einen eigenen Lernort. Wer beide Kurse zusammen auswählt, findet ihn dort genau einmal. Die [Gegenprobe](../../../../../../backend/src/test/java/com/skillpilot/backend/composition/CourseProfileCompositionViewMergerTest.java) vertauscht die Reihenfolge der Kurse und prüft auch den Fall, dass der zweite Lernort abwählbar ist. Dann muss die Vorbereitung erhalten bleiben.

## Was belegen die Prüfungen?

- Der [Exporttest](../../../../../../app/scripts/testSubjectExportPackageContracts.ts) vergleicht die sechs Abschnittsbäume vor und nach dem Verpacken, einschließlich der Einstiege, der Reihenfolge und der Verweise auf Mathematik. Das Lernversprechen des späteren Abschnitts steht im [Material zum Wagen](../../../materials/physics/motion-cart.json). Damit verwenden alle 90 Physikansichten das für den Fachexport freigegebene Format 1.2. Gegenüber dem [ersten Stand](k4-current-offer.successor.actual.json) ändern sich im [aktuellen K4-Beleg](k4-export.successor.actual.json) nur die sechs Prüfsummen der Ansichten.
- Die [Kursprüfung](../applications/early_motion.actual.json) prüft in beiden Ländern die Sek I und die beiden stufenübergreifenden Kurse. Sie verfolgt die ursprüngliche Abhängigkeit von der Änderungsrate bis zur Beschleunigung. Der [Vergleich der Lernkarten](boards.actual.json) erfasst zusätzlich alle 350 Einzel- und Fächerkombinationen. Vier Rückwärtspfeile entfallen, keiner kommt hinzu.
- Die Messung gilt als eigenständiger Abschluss. Die [Zuordnung zur Bewegungslehre](strang.md) lässt Aufgabe, Bewertung und vorhandene Ergebnisse unverändert. Der gemeinsame Kartenstapel bietet in der Sek I nur die Karten zu den dort behandelten Teilen der Einheit an.
- Die lokalen Coach-Tests prüfen den Einstieg, die Übung, den Kartenabruf, Pause und Wiedereinstieg sowie die Prüfung mit und ohne AutoPilot. Die Antworten und Bewertungen sind simuliert. Ob Lernende selbstständig eine brauchbare Messreihe aufnehmen, bleibt in der Erprobung zu beobachten.

Den Vergleich aus dem Projektstamm mit dem im Beleg genannten Git-Vorgänger ausführen.

```sh
node --import ./app/node_modules/tsx/dist/loader.mjs \
  curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/compare-boards.mts \
  --early-measurement
```
