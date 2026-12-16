# Was verraten zwei Geschwindigkeiten über die Fahrt?

Ein Wagen fährt nach einer Sekunde mit 3 m/s nach rechts, nach drei Sekunden mit 1 m/s nach links. Dazwischen muss er umgekehrt sein. Geschah das nach genau 2,5 Sekunden? Bei gleichmäßiger Beschleunigung ja. Wer nur die beiden Messwerte kennt, kann das noch nicht entscheiden.

## Zwei verschiedene Leistungen

| Was selbstständig gelingen soll | Vorbereitung | Aufgabe und unabhängige KI-Prüfung |
| --- | --- | --- |
| Die Änderung je Sekunde bestimmen und erklären, was zwischen zwei Messungen offenbleibt. | [Aufzug mit Vorzeichen](../../../materials/physics/motion-mean-acceleration.json) und [eigene Messung](../../../materials/physics/motion-windows.json) | [Zeitpunkt für einen Filmschnitt](../../../assessments/physik/motion-acceleration-20261216-v1/film.md) · [Prüfung](assessment/film-review.md) |
| Berechnen, ob zwei Wagen gleichzeitig am gleichen Ort sind und sich dabei gleich schnell in dieselbe Richtung bewegen. | [Umkehr auf der Rampe](../../../materials/physics/motion-acceleration.json) und [Bewegungsgesetze mit zwei Zeitursprüngen](../../../materials/physics/motion-laws.json) | [Übergabe zwischen den Wagen](../../../assessments/physik/motion-acceleration-20261216-v1/handover.md) · [Prüfung](assessment/handover-review.md) |

Teil A verlangt jeweils eine selbstständige Lösung. Teil B fragt von einem Ergebnis zurück zum Anfang. In Teil C ist eine fremde Rechnung zu deuten. Jede Aufgabe hat fünf unverzichtbare Leistungen zu je vier Punkten. Zum Bestehen sind 17 von 20 Punkten nötig. Die [Aufgabenbelege](assessment/graded-additions.actual.json) verbinden die Bewertung mit der jeweiligen Fassung. Der Film belegt keinen selbst durchgeführten Versuch. Die bisherige Bremsaufgabe `a8dc0290` lässt einen geometrischen Lösungsweg zu. Das Aufstellen der Bewegungsgesetze lässt sich daraus allein nicht ableiten.

## Wann welches Vorwissen hilft

Die Steigung im Ortsdiagramm und die vorzeichenrichtige Fläche im Geschwindigkeitsdiagramm reichen für die Rückfahrt. Für den Filmschnitt kommt die mittlere Beschleunigung hinzu. Erst für eine Vorhersage mit einer Formel müssen Lernende die Zeit als Variable erkennen und einen Wert einsetzen. Der allgemeine Funktionsbegriff bleibt im Mathematikkurs erhalten.

- In Bayern passt der [angeleitete Versuch in Ph8.3.1](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/8/physik) vor die [Bewegungsfunktionen in Ph10.3](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/10/physik). Das Pendel erhält seinen Lernort bei den [Schwingungen in Ph11.2](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/11/physik).
- In Baden-Württemberg genügen für die frühe [Verkehrsaufgabe](../../../materials/physics/motion-stopping.json) der Reaktionsweg und gemessene Bremswege. Für die spätere Kinematik unterscheiden sich [Bildungsplan 2016, 3.3.5.1](https://www.bildungsplaene-bw.de/%2CLde/BP2016BW_ALLG_GYM_PH_IK_9-10_05_01) und [Physik V3.0, 3.3.1.1](https://www.bildungsplaene-bw.de/%2CLde/DE_BW_BILDUNGSPLAENE_GEN2X_BPBW_ALLG_GYM_PH%28V3.0%29). Die gemeinsame Sicht legt das Modell in 9/10. Für G9 mit diesem Stoff in Klasse 11 steht die eigene Zeitzuordnung noch aus.
- In Sachsen-Anhalt gehört das Modell zu Jahrgang 9. Diagramme, Flächendeutung und die eigene Untersuchung gehören zusammen. Siehe [Fachlehrplan Physik Gymnasium, 1. August 2022, S. 45–46](../../../input/ST/FLP_Physik_Gym_01082022_swd.pdf#page=45). Die Zuordnung gilt auch bei alleiniger Auswahl des Leistungskurses.

Schon nach der Einführung ins Fach lässt sich vergleichen, wie eine Kugel und eine Feder in Luft und im Vakuum fallen. Die Beobachtung und die Erklärung mit dem Luftwiderstand gehören in diesen ersten Vergleich. Den Zahlenwert der Fallbeschleunigung im eigenen Versuch zu bestimmen, ist ein späteres Ziel.

Bei der Kreisfahrt lernen die Schülerinnen und Schüler zuerst an zwei Geschwindigkeitspfeilen, warum sich die Geschwindigkeit auch bei gleichem Tempo ändert. In der Prüfung zeichnen sie die Pfeile selbst. Dieses Vorwissen steckt bereits in der Herleitung der Zentripetalkraft. Ohne den doppelten direkten Verweis bleiben alle 69 Voraussetzungen einschließlich der Mathematik erreichbar.

## Wie der Coach die Vorbereitung erklärt

Im bayerischen Kurs über beide Schulstufen führt die Tangente zur Beschleunigung auf der Rampe. Später braucht man sie noch einmal für die Tabellenkalkulation. Der [Coach](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1SectionWalkSupport.java) nennt bei der Vorbereitung die unmittelbar folgende Anwendung im Kurs. Das erklärt den Nutzen der Tangente. Welches Ziel als Nächstes ansteht, kann sich bei einem eigenen Lernplan unterscheiden.

Ein [gespeicherter Plan](../../../../../../backend/src/test/java/com/skillpilot/backend/service/LearningPlanMotionPlacementIntegrationTest.java) kann bereits das Modell vorsehen, obwohl die mittlere Beschleunigung noch fehlt. In diesem Fall soll der Coach auf die fehlende Vorbereitung führen. Die Termine und bisherigen Ergebnisse bleiben erhalten.

## Was die Prüfungen abdecken

Die [Kursprüfung](../../../../../../app/scripts/testMathPhysicsNativeInventory.ts) unterscheidet 127 wählbare Kombinationen. Ein Angebot umfasst die gewählte Stufe und gegebenenfalls Land, Dauer und Kurs. Die beiden Zeilen zählen dieselben Angebote aus zwei Perspektiven.

| Leistung | Reguläres Ziel mit Aufgabe | Nur Vorbereitung | Außerhalb |
| --- | ---: | ---: | ---: |
| Mittlere Beschleunigung | 8 | 107 | 12 |
| Bewegungsgesetze | 107 | 7 | 13 |

In der Sek I ohne Land gehört der Versuch dazu. Die vollständigen Bewegungsgesetze kommen dort später. Die Zahl der Angebote mit einer bestimmten Leistung sagt nichts darüber aus, ob der ganze Kurs abgenommen ist.

Die automatisierten Coach-Proben prüfen die Filmaufgabe in Bayern und die Übergabe im hessischen und im bundesweiten Grundkurs jeweils mit und ohne AutoPilot. Sie verwenden simulierte Antworten und gesetztes Vorwissen. Die Erprobung mit einer erwachsenen Person und die vollständige Abnahme von S1.07 bleiben offen.
