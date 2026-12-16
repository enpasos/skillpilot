# Was sagt der Tacho, wenn der Wagen zurückfährt?

Zwei Bilder zeigen den Wagen bei 30 cm. Ist er stehen geblieben? Eine eigene Messung zeigt, was sich sicher sagen lässt. Später kommt der Wagen zur selben Marke zurück. Diesmal fragen wir, wie weit er gefahren ist und was sein Tacho beim Zurückfahren anzeigt.

| Angebot | Eigene Messung | Rückfahrt und Tacho |
| --- | --- | --- |
| Sachsen, Sachsen-Anhalt | Klasse 6 | Klasse 9 |
| Saarland | Klasse 7 | Einführungsphase |

Die [erste Messung](first_diagram.md) endet mit einer Aufgabe zur Ablesegenauigkeit und einer Diagrammkarte. Beim zweiten Besuch prüfen Lernende ein Modell und unterscheiden nach einer Umkehr die zurückgelegte Strecke von der Ortsänderung. Drei Karten kommen hinzu. Zuletzt vergleichen sie die Steigung über ein Intervall mit der Steigung in einem Augenblick. Dann ist auch die fünfte Karte sinnvoll.

## Wie viel Mathematik braucht die Rückfahrt?

Bei der zweiten Fahrt kennen wir zwei Orte. Nach 2 s ist der Wagen bei 26 cm, nach 6 s bei 10 cm. Die [Aufgabe zur Steigung](../../../materials/mathematik/motion-coordinates.json) gibt gleichbleibendes Tempo und dieselbe Fahrtrichtung vor. In jeder Sekunde sinkt der Ortswert also um 4 cm. Als die Uhr startete, war der Wagen bei 34 cm. Wer die Gerade durch den Ursprung zeichnet, verwechselt den Start der Zeitmessung mit dem Nullpunkt auf der Schiene.

Zum Vergleich führt die [Aufgabe zur mittleren Änderung](../../../materials/physics/motion-reading.json) zurück zur ersten Marke. Die mittlere gerichtete Geschwindigkeit ist dann null. Ob der Wagen bei der Rückkehr gerade stillsteht, lässt sich daraus wieder nicht ablesen.

Für die [Tachoaufgabe](../../../assessments/physik/motion-graphs-20261213-v1/instant.md) genügen die angegebenen Koordinaten. Die Punkte auf der Kurve liefern für vier Sekunden eine Änderung von −8 m. Die Hilfspunkte auf der Tangente ergeben für dieselbe Zeitspanne eine Höhendifferenz von −16 m. Die mittlere Geschwindigkeit beträgt −2 m/s, die momentane −4 m/s. Der Tacho zeigt den Betrag 4 m/s.

Die Hilfspunkte gehören zur Geraden. Sie sind keine weiteren Messwerte. Die Aufgabe belegt weder das Zeichnen einer Tangente noch eine eigene Messreihe zur Momentangeschwindigkeit. Der Verweis auf eine Zeichnung ist missverständlich, denn der Text liefert die Zahlen direkt.

Die [vier Aufgaben und ihre Bewertung](../math-physics-learning-flow-20261214-upper-motion-v1/assessment.md) sind dieselben wie beim direkten Einstieg in die Oberstufe. Bisher stand die letzte Aufgabe in Sachsen in Jahrgang 11, im Saarland unter Kraft und in Sachsen-Anhalt hinter der Beschleunigung. Im Gesamtkurs schließt sie jetzt den Vergleich der beiden Geschwindigkeiten ab. Alle späteren fachlichen Anwendungen bleiben erhalten. Die [Zuordnung der Lehrplanthemen](../../../../../../docs/dev/momentangeschwindigkeit.md) bleibt davon getrennt.

## Was wird im Chat geprüft?

Der [Test](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1FirstMeasurementIntegrationTest.java) legt je Kurs und AutoPilot-Einstellung ein einziges leeres Konto an. Beim zweiten Besuch gilt unter anderem die Steigung einer Ursprungsgeraden als bekannt. Neu ist die Frage, wie man aus zwei Messpunkten die Steigung und den Startort bestimmt, wenn der Wagen bei einer anderen Marke startet. Diese Aufgabe und die mittlere Änderung kommen im Chat vor der gleichförmigen Fahrt. Der Test prüft die angebotenen Aufgaben und die verbuchten Ergebnisse. Ob eine Erklärung überzeugt, muss eine Person beurteilen. Die [gemeinsame Folge](chat-two-visits.json) umfasst beide Abschnitte mit Pause, Wiedereinstieg, Korrektur und Karten. Die beiden Vorbereitungen und die Fortsetzung prüft der Test gesondert. Die Antworten sind simuliert. Der eigene Versuch mit einer Person ist offen.
