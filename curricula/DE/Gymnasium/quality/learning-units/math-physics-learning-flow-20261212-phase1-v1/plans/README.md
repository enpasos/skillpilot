# Bestehende Lernpläne nach dem Wechsel eines Lernorts

Ein früherer Lernplan behält seine Ziele. Wer denselben Abschnitt heute neu auswählt, erhält die Ziele am heutigen Lernort. In Sachsen kann deshalb die Stromstärke im alten Plan zur Relativitätstheorie noch offen sein, obwohl sie heute zur elektromagnetischen Induktion gehört. Beim Fortsetzen setzt das Backend den Fokus auf die Stromstärke. Ein früherer Erfolg zur Kraft am Leiter bleibt erhalten.

## Acht gespeicherte Abschnitte

Die Testdaten stammen aus dem Backend auf `bf966ea812`. Es speicherte für die Woche vom 7. bis 11. Dezember 2026 jeweils die vollständige damalige Abschnittsauswahl. Die Zahlen geben die Anzahl der Ziele an. In Sachsen steht jeweils der Grundkurs zuerst, dann der Leistungskurs und zuletzt die gemeinsame Sicht.

| Abschnitt | Im gespeicherten Plan | Bei neuer Auswahl desselben Abschnitts |
| --- | --- | --- |
| Berlin, Prüfungen Jahrgangsstufe 8 | 16 | 15 |
| Berlin, Prüfungen Jahrgangsstufe 10 | 10 | 9 |
| Sachsen, Einblick in die Relativitätstheorie, Sekundarstufe II | 131 / 161 / 163 | 128 / 158 / 160 |
| Sachsen, gleicher Abschnitt über beide Stufen | 99 / 129 / 131 | 97 / 127 / 129 |

Der [Backendtest](../../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsPlanReplayIntegrationTest.java) prüft Lesen, Sicherung und Wiederherstellung, erneutes Speichern, Fortschritt, Fokus und beide neuen Abschnittsauswahlen. Für Berlin sind die versetzten Vorbereitungen bereits bestanden. In Sachsen bleiben Stromstärke und ihre Aufgabe offen. Nur in der Sekundarstufe II wechselt auch die Vorbereitung zur Ladung den Abschnitt.

[Die Trainerprobe](check.mts) liest dieselben Blöcke für [Berlin](../../../../../../../backend/src/test/resources/fixtures/be-math-before-placement-20261212.json) und [Sachsen](../../../../../../../backend/src/test/resources/fixtures/sn-physics-before-placement-20261212.json) mit der App ein. Ohne lokalen Entwurf muss die Anfrage zur gemeinsamen Aktivierung den vollständigen Block mit Fokus, Reihenfolge und Terminen enthalten. Die Antwortdaten außerhalb der Blöcke sind Testwerte. Die Probe sendet keine Anfrage. Ein lokaler Entwurf kann heute andere Ziele umfassen. In diesem Fall weist die gemeinsame Aktivierung auf die Änderung hin, bevor der Nutzer sie übernimmt.

## Grenzen der Anzeige

[Der Vergleich der Lerneinheiten](compare.mts) liest frühere und aktuelle Ansichten mit demselben aktuellen Katalog und derselben App-Logik. In 21 Einzelsichten und acht zusammengeführten Kursen bleiben Abschnittskennungen, Titel, übergeordnete Abschnitte, Zielmengen und Rollen erhalten. Nur die beiden Mathematikvorbereitungen, Stromstärke, ihre Aufgabe und die Ladung wechseln den Lernort.

Der persönliche Kurs kann mehr Vorbereitungen enthalten als die nach Kurs gefilterte Ansicht. Diese vier Beispiele gab es schon vor dem Wechsel des Lernorts.

- Im sächsischen Grundkurs setzt die Untersuchung von Planetenatmosphären voraus, dass die Lernenden Spektrallinien deuten können. Dieses Ziel ist im Katalog dem Leistungskurs zugeordnet.
- Im sächsischen Leistungskurs baut die Reflexion über astronomische Weltbilder auf drei Grundkurszielen auf. Die Lernenden ordnen die Modelle zeitlich ein, vergleichen das geozentrische und das heliozentrische Weltbild und erläutern Newtons Beitrag.

Die gespeicherten Blöcke enthalten diese Vorbereitungen weiterhin. Die statische Prüfung der Kursansichten gibt die abweichenden Kennungen aus. Der Backendtest prüft die fachlichen Pfade und schließt für diese Ziele eine eigene Abschlusspflicht aus. Die Bildschirmdarstellung und die Erprobung mit Lernenden sind offen.

## Nachprüfen

Im Projektstamm mit installierten App-Abhängigkeiten ausführen. Für den zweiten Aufruf muss der frühere Git-Stand `bf966ea812` lokal vorhanden sein.

```sh
plans=curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/plans
app/node_modules/.bin/tsx "$plans/check.mts"
app/node_modules/.bin/tsx "$plans/compare.mts"
(cd backend && ./gradlew test --tests '*MathPhysicsPlanReplayIntegrationTest')
```
