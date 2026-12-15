# S1.06 · Kann man eine Kernleistung auslassen?

**Nein.** GK, LK und GK+LK enthalten in beiden Oberstufenkursen alle drei Kernaufgaben. Nur Sachsen-Anhalt prüft den Tacho eigens. Brandenburg nutzt die Tangente als Vorbereitung.

## Gegenprobe mit sonst voller Punktzahl

Jeden Bestandteil einzeln aus der gesamten Abgabe streichen. Fehlt der Nachweis oder bleibt eine Fehlvorstellung zum Kern bestehen, entfällt der jeweilige Vier-Punkte-Teil. Für A, B oder C bleiben jeweils höchstens 0+4+4, 4+0+4 oder 4+4+0 = **8 von nötigen 10**. Beim Tacho bleiben 0+4 oder 4+0 = **4 von nötigen 6**.

| Aufgabe | A | B | C |
| --- | --- | --- | --- |
| Messung `cd182a3c` | Mindestens acht eigene Rohdatenpaare beider Richtungen samt Pausengrenzen, Aufbau, Zeitbasis und Ortsachse | Eigenes Diagramm, Pause und beide Richtungen am Verlauf begründen | Steilheiten unabhängig von der Richtung vergleichen, Messgrenze an zwei eigenen Ablesungen zeigen |
| Gleichförmigkeit `74cc92a7` | Vier Punkte im Diagramm, konstante Steigung deuten | Gemeinsame Gerade an allen vier Messbereichen prüfen | Gerichtete Geschwindigkeit erklären, aus zwei eigenen Messpunkten mit Methode und Achse bestimmen, Vorzeichen deuten und Betrag angeben |
| Schlitten `092df3f3` | Drei gerichtete Mittelwerte den Intervallen zuordnen | Umkehr am Nulldurchgang begründen, alle vier Flächen mit Vorzeichen auswerten | Endort aus Anfangsort und Änderung, Unterschied zur Strecke aus beiden Richtungen begründen |
| Tacho `235a6d5f` | Sekante über das ganze Intervall, gerichteter Mittelwert | Tangentensteigung mit Vorzeichen, Betrag und begründeter Vergleich mit dem Mittelwert | – |

## Gleichwertige Lösungen

- **Messung.** Konstruierter Prüffall für ein eigenes Kameraprotokoll von 0 bis 7 s im Sekundentakt. Bei positiver Achse nach rechts zeigen 30, 22, 14, 6, 6, 14, 22, 30 cm eine Fahrt nach links, Pause von 3 bis 4 s und gleich steile Rückfahrt. Bei ±0,5 cm lassen die beiden 6-cm-Werte bis zu 1 cm Unterschied zu. Ein begründeter Gleichstand zählt voll.
- **Gleichförmigkeit.** Eine Gerade mit Anfangsort 111 cm und −16,75 cm/s trifft mit 77,5 / 60,75 / 27,25 / 10,5 cm alle vier Messbereiche. Für C darf die eigene Hinfahrt erneut dienen, hier −16 cm in 2 s, also −8 cm/s und Betrag 8 cm/s.
- **Schlitten.** Mittlere Höhe mal Intervallbreite, bei 8 s getrennt. Die Flächen +8, +8, −2 und −4 m ergeben vom Ort −5 m aus den Endort 5 m, die Änderung +10 m und die Strecke 22 m.
- **Tacho.** Berührpunkt und linker Hilfspunkt liefern (5−13)/(2−0) = −4 m/s, doppelt so steil fallend wie die Sekante mit −2 m/s. Anzeige 4 m/s.

Ein einzelner kleiner Rechenfehler bei korrektem Ansatz lässt ohne Folgeabzug mindestens 11,5/12 bzw. 7,5/8. Fehlt nur die Ergänzung in jedem Teil, bleiben 10,5/12 bzw. 7/8. Der Ort an der Umkehr ist beispielsweise verzichtbar, die gerichtete Flächenbilanz bleibt zwingend.

## Anschluss

Die über `goalExercises` an `bf8517a9` gebundene Übung `motion-tangent.json` liefert im Mittel 3 m/s, bei 1 s momentan +2 m/s und bei Achsenumkehr −2 m/s. Der Tacho bleibt bei 2 m/s. Zum Einstieg in die Beschleunigung (`e4b38061`) eignet sich der Rückgriff auf den Schlitten. Bei 8 s ist die Geschwindigkeit null, die Steigung des Geschwindigkeitsgraphen beträgt weiterhin −1 m/s².

Die unabhängige KI-Gegenprobe verwendet dieselben Aufgaben, Lösungen und Bewertungsraster wie die Prüfungen der [Messung und Gleichförmigkeit](../math-physics-learning-flow-20261213-motion-v1/assessment/measurement/review.de.md) und von [Schlitten und Tacho](../math-physics-learning-flow-20261213-motion-v1/assessment/review.de.md). Der automatisierte Chat setzt Punktzahlen vor. Wie ein Coach eine freie Antwort tatsächlich bewertet, bleibt zu erproben.
