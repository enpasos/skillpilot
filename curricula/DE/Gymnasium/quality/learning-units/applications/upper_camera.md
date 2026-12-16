# Wann erreicht der Wagen die rote Linie?

Die Kamera nimmt den Wagen an fünf Stellen auf der Ebene auf. Wer von einer Aufnahme zur nächsten ein Stück weiter rechnet, muss erklären, ob das Tempo dafür hinreichend gleich bleibt und wie genau sich die Ankunft vorhersagen lässt.

## Was die Übung vorbereitet

In den [zwei Übungen](../../../materials/physics/motion-readings-and-bounds.json) unterscheiden Lernende Streuung von einem Versatz. Dann prüfen sie an zwei Marken, wie sich Ablesefehler auf den Abstand und die Fahrzeit auswirken. Verschieben sich beide Ablesungen gleich, bleibt der Abstand gleich. Verschieben sie sich entgegengesetzt, kann der Abstand um bis zu 0,4 cm vom abgelesenen Wert abweichen. Das lässt sich mit einem Zahlenstrahl, den vier Grenzen oder direkt mit den beiden Abweichungen begründen. Beim Spielzeugauto ergeben sich 2,05 bis 4,5 s.

## Unabhängige Gegenrechnung zur Aufgabe A

Für den [Prüfungsteil A](../../../materials/physics/he-e1-motion-practice.json) kann in Metern und Sekunden auch $x(t)=0{,}405+0{,}80(t-1)$ gewählt werden. Die Gerade weicht bei jeder der fünf Messungen genau 0,5 cm vom Messwert ab. Das ist innerhalb der Ablesegrenze. Andere passende Modelle bleiben möglich.

Nach 1,90 s liegt der Wagen bei 1,11 bis 1,13 m. Zur roten Linie fehlen 0,07 bis 0,09 m. Von der ersten bis zur letzten Messung auf der Ebene hat er in 0,90 s zwischen 0,70 und 0,74 m zurückgelegt. Bleibt sein Tempo gleich, folgt ein vorsichtiger Bereich für die Ankunft aus

$$
1{,}90+\frac{0{,}07\cdot 0{,}90}{0{,}74} \le t \le
1{,}90+\frac{0{,}09\cdot 0{,}90}{0{,}70}.
$$

Nach außen gerundet sind das 1,985 bis 2,016 s seit dem Start. Die inneren Messungen können den Bereich weiter einschränken. Auf rauem Untergrund könnte der Wagen langsamer werden und später ankommen. Bei der Kontrollmarke sind −1, 0 und +1 cm mit Streuung vereinbar. Die zweite Skala liegt dreimal zu hoch, um 3, 4 und 3 cm. Das spricht für einen Versatz.

## Was das Bestehen wirklich belegt

Die Gegenrechnung erreicht 17 von 17 Punkten. Bei 14 Punkten ist die Prüfung bestanden. Ein Zahlendreher nur in einer zusätzlichen Zwischenzeile, etwa 1,985153 statt 1,985135 bei weiterhin richtigem Bruch und gerundetem Ergebnis, lässt sämtliche Kriterien erfüllt. Eine fehlende gültige Gegengrenze kostet einen Punkt.

| Fehlender Beitrag | Höchstens erreichbar |
| --- | --- |
| Verlauf über den Auslauf begründen, A1 höchstens 1 | 13 |
| Plausible Ankunft mit quantitativem Einfluss der Ablesegrenzen, A2 höchstens 2 | 13 |
| Ein zutreffender Beitrag zu den Kontrollmessungen, A4 entfällt | 13 |
| Modellgrenze und konkrete Störung, A3 entfällt | 15 |

Schon eine richtige Einordnung der ersten Kontrollreihe reicht bei sonst voller Punktzahl. Die [unabhängige Prüfung der Bewertung](../physics-he-e1-planning-release-2026-11-24/independent-d17-successor-b.md) grenzt die ersten beiden Leistungen und die Modellgrenze ab. Die Kameraaufgabe weist kein ganzes Lernziel nach. Der Wagen kehrt auch nie um. Für die Unterscheidung von Ortsänderung und zurückgelegter Strecke bleibt die Schlittenaufgabe nötig. Alle vier Prüfungen der Fahrt bleiben eigenständig.

## Wie geht es nach der Kamera weiter?

Im [automatisierten Chatdurchlauf](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1MotionCameraIntegrationTest.java) bringen Lernende das Vorwissen außerhalb von E.1 mit. Dazu gehören die Achsen und der Funktionsbegriff. Bei einem gemeinsamen Zeitfenster muss die fachliche Voraussetzung zuerst erfüllt sein. Der Test zeigt keinen Fachwechsel bei fehlendem Vorwissen.

Auf demselben Konto folgt auf die gleichförmige Fahrt die Einheit zum freien Fall. Lernende üben die beiden Ablesungen, pausieren und steigen bei derselben Aufgabe wieder ein. Von den vier [Kernprüfungen](../math-physics-learning-flow-20261214-upper-motion-v1/assessment.md) bleibt nach bestandener Prognose jede offen. Die Messprüfung finden sie im Methodenabschnitt, die übrigen drei in der Einführungsphase. Sie können eine angebotene Prüfung ausdrücklich anfordern, auch bei eingeschaltetem AutoPilot. Die [Prüfschritte](chat-camera.json) verzeichnen für jede Aufgabe zwei unzureichende Punktzahlen, die Rückkehr zur offenen Aufgabe und das Bestehen auf der jeweiligen Grenze. Bei der Vorhersage werden im letzten Versuch alle 17 Punkte erreicht.

Die sechs hessischen Einzelansichten für G8, G9 und den Einstieg in die Oberstufe binden die Prognose als Teil A der E.1-Prüfung. Bei drei weiteren Prüfvarianten ohne gewählte Dauer steht dieselbe Aufgabe für sich. Das Dashboard zählt nur die neun wählbaren Angebote. Antworten, Punkte und Kartenergebnisse sind simuliert. Die Erprobung durch eine Person bleibt offen.
