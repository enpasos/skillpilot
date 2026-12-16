# Vom eigenen Versuch zur Fläche in Sachsen-Anhalt

**Unabhängige KI-Fachprüfung.** In Sachsen-Anhalt lernen Kinder in Klasse 6, eine Fahrt zu messen. In Klasse 9 prüfen sie das Modell einer gleichförmigen Fahrt und deuten Flächen im Geschwindigkeitsdiagramm. Das gilt für die [Sek I und die beiden Gesamtkurse](motion_st.actual.json) sowie den kombinierten Kurs. Die Beispiele sind konstruiert. Menschliche Erprobung und Auslieferung im Coach bleiben offen.

## Klasse 6 · Eine Fahrt messen und erklären

`ce431132` · `cd182a3c` · `motion-measurement.json`

Eine feste Kamera erfasst die Vorderkante am Maßband mit 25 Bildern pro Sekunde. Null liegt links, rechts zählt positiv. Im Diagramm steht waagerecht die Zeit von 0 bis 7 s in Sekundenschritten, senkrecht der Ort in cm. Die Werte sind 10, 24, 38, 52, 52, 52, 31, 10. Die Pause von 3 bis 5 s passt zu den Messungen. Im XY-Diagramm muss der Abstand von 3 bis 5 s doppelt so groß sein wie der von 5 bis 6 s. Bei ±1 cm können die Orte an den Pausengrenzen bis zu 2 cm auseinanderliegen. Von 5 bis 7 s fällt die Linie steiler, als sie von 0 bis 2 s steigt. In gleicher Zeit fährt der Wagen 42 statt 28 cm. Eine umgekehrte Achse mit passender Deutung zählt ebenso.

**Die ergänzte Übung trennt zwei leicht verwechselte Größen.** Hin und zurück fährt der Wagen im Mittel 14 bzw. 21 cm/s. Über die ganze Fahrt einschließlich Pause ergeben sich trotz gleichem Start- und Endort 84 cm in 7 s, also 12 cm/s. Während des Halts zeigt der Tacho 0 cm/s. Für volle Punkte zählt auch ein grafischer Tempovergleich. Dazu müssen die Vergleichsintervalle erkennbar sein und die Messgrenze muss an zwei eigenen Ablesungen erklärt werden. Die Rechnung gehört zur Übung. Ein Prüfungserfolg allein belegt sie daher noch nicht.

In Klasse 6 üben die Kinder eine Karte zum Diagramm. In Klasse 9 kommen drei Karten zur gleichförmigen Bewegung und zur Fläche hinzu. Erst dann zählt der gemeinsame Stapel für den Abschluss der Sek I. Das frühere Ergebnis bleibt erhalten.

## Klasse 9 · Modell und Vorhersage

**Gleichförmige Fahrt** · `971beafa` · `74cc92a7` · `motion-cart.json`

Die [Übung](../../../materials/physics/motion-cart.json) bereitet die Formel auf der Karte `physics_e_cov_008` vor. Die Uhr zeigt beim Start bereits 3 s. Bei 6 s sind erst 3 s vergangen. Aus 30 cm und −4 cm/s folgen 18 cm. Als Gegenprobe startet der Wagen bei 7 s am Ort 12 cm und fährt mit +3 cm/s. Bei 9 s ist er bei 18 cm. Wer 9 s als Dauer einsetzt, erhält fälschlich 39 cm.

Auch die Gerade mit Anfangsort 111 cm und Geschwindigkeit −16,75 cm/s trifft alle Messbereiche. Bei 2, 3, 5 und 6 s ergeben sich 77,5 / 60,75 / 27,25 / 10,5 cm. Gleichförmigkeit ist möglich. Für Teil C zählt ein früheres eigenes Protokoll. Im Beispiel ergeben 52 cm bei 5 s und 10 cm bei 7 s im Mittel −21 cm/s, also 21 cm/s nach links. Zwei Punkte belegen keine konstante Geschwindigkeit.

**Kameraschlitten** · `1e459a1b` · `092df3f3` · `motion-cart.json`

Im ersten Protokoll liegen die waagerechten Mittelwerte von 1–3, 3–6 und 6–7 s bei +2, 0 und −3 m/s. Stillstand bei 4 s bleibt ungewiss. In der zweiten Fahrt wechselt die Geschwindigkeit bei 8 s das Vorzeichen. Auch mittlere Höhen mal Dauer liefern die gerichteten Flächen der geraden Abschnitte. Sie tragen +8, +8, −2 und −4 m bei. Von −5 m geht es bis 11 m und zurück auf 5 m. Die Ortsänderung beträgt +10 m. Der Zähler addiert beide Wege zu 22 m.

## Was verhindert das Bestehen?

Jede Zelle ist eine eigene Gegenprobe bei sonst voller Leistung. Fehlt der Kern in der gesamten Abgabe, gibt es für den Teil 0 von 4 und insgesamt höchstens **8 von 12 Punkten**. Erforderlich sind 10.

| Aufgabe | Teil A | Teil B | Teil C |
|---|---|---|---|
| Fahrt messen | Nur sieben eigene Wertepaare | Pause unbegründet | Messgrenze an zwei Ablesungen fehlt |
| Modell prüfen | Gerade als Merkmal unerklärt | Nur Endpunkte geprüft | Nur Fremddaten |
| Kameraschlitten | Mittelwerte ohne Zeitintervalle | Nur Nettofläche ohne Aufteilung an der Umkehr | Zähler zieht Rückfahrt ab |

Bei sonst richtiger Lösung bleiben für eine fehlende Achseneinheit, einen Übertragungsfehler oder einen Additionsfehler jeweils mindestens 11,5 Punkte. Folgefehler kosten keine weiteren Punkte.

## Wie geht es nach einem Fehler weiter?

Drei Beispiele für eine Rückmeldung zu Teil C, wenn A und B vollständig sind. Das sind fachlich geprüfte Beispiele. Die automatische Chatprobe prüft die verfügbaren Kriterien und den Wiedereinstieg mit offener Leistung.

| Aussage | Rückfrage des Coachs |
| --- | --- |
| „Auf dem Rückweg ist der Wagen langsamer, weil die Linie fällt.“ | „Wähle auf beiden Fahrten gleich lange Zeitabschnitte. Wie viele Zentimeter legt der Wagen jeweils zurück? Was sagt die fallende Linie über die Richtung?“ |
| „Aus den vorgegebenen Punkten kenne ich nun meine Geschwindigkeit.“ | „Welche zwei Orte und Zeiten aus deinem eigenen Versuch kannst du vergleichen? Erkläre, was das Vorzeichen deiner Rechnung bedeutet.“ |
| „Der Zähler zeigt die Ortsänderung von 10 m.“ | „Was macht ein Kilometerzähler, wenn du zurückfährst? Prüfe deinen Wert am Beispiel einer Fahrt, die genau am Start endet.“ |

## Was der Tacho anzeigt

Die [Übung](../../../materials/physics/motion-tangent.json) gehört zum Ziel `bf8517a9`. Für die ganze Fahrt ergeben 9 m in 3 s im Mittel 3 m/s. Für den Augenblick bei 1 s zählt die Richtung der Kurve an dieser Stelle. Die Hilfsgerade steigt in 1 s um 2 m. Im Geschwindigkeitsdiagramm liegt der Punkt daher bei 1 s und 2 m/s. Bei umgekehrter Ortsachse liest man im Diagramm −2 m/s ab. Der Tacho zeigt weiter 2 m/s. H ist ein Hilfspunkt auf der Tangente. Als Ortsmessung würde er einen zusätzlichen Messwert vortäuschen.

Die Sek I braucht diesen Vergleich als Vorbereitung für die beschleunigte Bewegung. Im Gesamtkurs gehört er zum regulären Stoff. Die Übung folgt dem Lernziel in allen Kursen, die es anbieten. Sie fügt dem Lernweg keine Prüfung oder Karte hinzu.

## Quellen und Grenzen

Die Aufgaben, Lösungen und Bewertungen stimmen mit den Vorlagen für [Messung](../../../assessments/physik/motion-graphs-20261213-v1/position-and-velocity.md), [gleichförmige Bewegung](../../../assessments/physik/motion-graphs-20261213-v1/uniform.md) und [Ortsänderung](../../../assessments/physik/motion-graphs-20261213-v1/displacement.md) überein.

- [Physik, S. 28–29](../../../input/ST/FLP_Physik_Gym_01082022_swd.pdf#page=28) verlangt Messungen nach Vorgabe, Berechnung, Vergleich und Diagramme auch mit digitalen Werkzeugen. Die [Übung](../../../materials/physics/motion-measurement.json) erklärt die Darstellung als XY-Diagramm. Wer die Achsen und Messpunkte im Chat beschreibt, kann die fachliche Aufgabe lösen. Ob jemand selbst eine Tabellenkalkulation bedienen kann, bleibt dabei offen.
- [Physik, S. 45–46](../../../input/ST/FLP_Physik_Gym_01082022_swd.pdf#page=45) fordert die Flächendeutung. Das eigene Experiment zur gleichmäßig beschleunigten Bewegung bleibt eine weitere Leistung.
- In Mathematik gehen [Koordinaten im ersten Quadranten](../../../input/ST/Mathematik_FLP_Gym_01_07_2019.pdf#page=33) und [Proportionalität](../../../input/ST/Mathematik_FLP_Gym_01_07_2019.pdf#page=37) den [linearen Funktionen in Klasse 7/8](../../../input/ST/Mathematik_FLP_Gym_01_07_2019.pdf#page=47) voraus. Deshalb prüft SkillPilot die Gerade mit Messbereichen erst in Klasse 9. Die erste Rechnung mit Weg und Zeit bleibt in Klasse 6.

**Gemeinsame Lernkarte.** Vor der Messung lernen die Kinder in 5/6, Achsen und Skalen zu lesen. Für die Fahrt in Klasse 9 brauchen sie zusätzlich [Flächen und das Einsetzen in Terme](axes_st.md). Die mittlere Beschleunigung beschreibt, wie stark sich die Geschwindigkeit pro Sekunde im Mittel ändert. Erst bei konstanter Beschleunigung lässt sich daraus der Verlauf vorhersagen. Die Prüfung kontrolliert die Lernorte in der Sek I und in allen vier Kombinationen der beiden Fachkurse.
