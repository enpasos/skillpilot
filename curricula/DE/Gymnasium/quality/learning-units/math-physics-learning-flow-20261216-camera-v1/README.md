# S1.06 · Eine Fahrt messen und eine Aufnahme planen

Die Kamera soll am Ende einer Szene an einer bestimmten Stelle stehen. Wo muss sie starten? Wer eine eigene Fahrt misst und die Richtung bei der Rückfahrt berücksichtigt, kann den Startort aus dem Geschwindigkeitsdiagramm zurückgewinnen. Dasselbe Prinzip hilft später, aus Zu- und Abfluss auf einen früheren Füllstand zu schließen.

## Ein Lernweg, ein Abschluss

1. An der [eigenen Fahrt](../../../materials/physics/motion-measurement.json) Messpunkte gewinnen. Ein Messwert zu Beginn und derselbe am Ende lassen offen, was dazwischen geschah.
2. In der [gemeinsamen Übung](../../../materials/physics/motion-cart.json) prüfen, welche Bewegung mit den Messungen vereinbar ist. Eine waagerechte Sekante kann auch Hin- und Rückfahrt bedeuten. Im Geschwindigkeitsdiagramm unterscheiden wir die Ortsänderung von der Strecke.
3. Am Tacho klären, was für einen einzelnen Zeitpunkt gilt. Bei rein vorbereitender Behandlung bleibt die Übung verfügbar.
4. In der [Kameraaufgabe](../../../assessments/physik/motion-camera-20261216-v1/camera.md) die vier Leistungen verbinden. Teil D fragt vom Schlussbild zurück zum Start. Teil E verlangt die Deutung einer fremden Zeitrechnung. Das [Raster](assessment.md) macht die eigene Messung und beide Denkweisen zum Bestehen nötig.

## Wann die gemeinsame Aufgabe zählt

Der vollständige Auftrag umfasst vier reguläre Lernziele und die neue Prüfung. Die vier Einzelprüfungen bleiben dort freiwillig. In Teilaufträgen, bei ausdrücklich gewählten Einzelprüfungen und in gespeicherten Aufträgen ohne die neue Prüfung bleiben die bisherigen Anforderungen bestehen. Eine früher bestandene Einzelprüfung bleibt belegt. Aus ihr entsteht kein Ergebnis für die Kameraaufgabe. Auch in umgekehrter Richtung wird kein Prüfungsergebnis übertragen.

Die [automatische Prüfung](../../../../../../app/scripts/testLearningFlowInventory.ts) vergleicht 115 Prüfprofile und ihre Vorgänger. 49 Profile enthalten den Gesamtabschluss. Auf der Lernseite zählen die wählbaren Angebote. Von 115 Angeboten mit einem Anteil an S1.06 enthalten 45 die vier regulären Lernziele und die gemeinsame Prüfung. Die übrigen 70 behalten ihren jeweiligen Teilumfang. Die Zahlen für die gesamte Physik umfassen zusätzlich zwölf Angebote ohne diesen Baustein.

Der [Coach-Prüffall](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1MotionClosingIntegrationTest.java) verwendet simulierte Antworten und Bewertungen im kanonischen Kurs mit und ohne AutoPilot. Er prüft Karten, Unterbrechung, Wiedereinstieg, einen gescheiterten Versuch und die Fortsetzung nach dem Bestehen. Eine echte Messung und der vollständige [Weg A](../../../../../../docs/dev/weg-a-aenderung-und-bestand.md) im Chat mit einer Person stehen aus.
