# Berichtigte Bilder und eine Übung rund um die Wagenfahrt

Seit der letzten Abnahme der Wagenfahrt sind Bilder von Zielen berichtigt
worden, die zur Einheit gehören oder die sie voraussetzt, dazu eine Übung und
die Zeichensetzung eines Zieltexts. Alles andere ist gleich geblieben. Das hat
ein Programm am 24. Dezember 2026 an allen 115 Lernwegen von S1.06 geprüft.

- **Bilder:** Die Bilder zur Durchschnitts- und Momentangeschwindigkeit
  (`bf8517a9`, 114 Lernwege) und zu Messabweichungen (`8aff7aac`,
  38 Lernwege) sind berichtigt. In höchstens sechs Lernwegen betrifft das
  auch Bilder zu `1730c01d`, `741774ef`, `9f59a088`, `a94cfe1c`,
  `09029573`, `4a2bf015` und `d6dc0e02`. Bei `31a2ef52` und `89a8cf15` ist nur der
  Alternativtext neu.
- **Übung zur Messgenauigkeit** (`ec183d9d`, 25 Lernwege): Aufgabe und Lösung
  sind auf Deutsch und Englisch genauer gefasst.
- **Zieltext** (`1730c01d`, 6 Lernwege): Kommas stehen anstelle von
  Gedankenstrichen.

Ein unabhängiger Leser (Claude Sonnet 5.6) hat jede Änderung zusammen mit den
Zielen, Karten, Aufgaben, Lösungen und Bewertungen der Einheit geprüft, die
Bilder angesehen und die Zahlen der Übung nachgerechnet. Er bestätigte alle
vier Punkte.

| Prüfpunkt | Befund |
| --- | --- |
| Versprechen | Bilder und Aufgabe sind physikalisch richtig: Die Tangente in P ist flacher als die Sekante AB, die Pfeil- und Zahlenwerte (U_BA = φ_B − φ_A, 2 mN, 6 N und 3 m/s² bei 2 kg, g ≈ 9,8 m/s², 14 m + 14 m) stimmen, und die Aufgabe rechnet mit 3,0 s und 3,3 s gegen 3,0 bis 3,4 s (höchstens 0,4 s bzw. 0,3 s Abweichung). Deutsch und Englisch der Aufgabe und des Zieltexts zu |U| = E·d sagen dasselbe; die Bilder zu Trägheitsprinzip und waagerechtem Wurf lagen nicht am genannten Ort und wurden unter app/public gelesen. |
| Lernweg | Die neue Unsicherheitsangabe (0,1 s je Zeitpunkt, im ungünstigsten Fall 0,2 s für die Zeitdifferenz) steht vollständig im Aufgabentext und verlangt kein zusätzliches Vorwissen. Das neue Sekanten-Tangenten-Bild und die übrigen Bilder setzen nichts voraus, was die Einheit und ihre Vorziele nicht lehren. |
| Bewertung | Die 3,2-s-Kontrolle und die Zahlen 36, 24 und 12 cm kommen in keiner Prüfungsaufgabe der Einheit vor, und das Bild mit kleinerer Momentan- als Durchschnittsgeschwindigkeit verrät weder die Werte −2 m/s und 4 m/s noch −1 m/s und 1,5 m/s. Das Bild zu systematischer und zufälliger Abweichung passt zur Lösung der Kontrollmessungen, ohne die Zahlenreihen der Aufgabe zu zeigen. |
| Chat | Orte, Zeiten, Unsicherheiten, Genauigkeitsziel (halbe Sekunde) und die Kontrollzeit 3,2 s stehen im Text, eine Zeichnung ist zum Antworten nicht nötig. Die Antworten (−12 cm/s und 3,0 s, etwa −11 cm/s und 3,3 s, kein belegtes Bremsen) sind eindeutig prüfbar. |

Die [Quittung](wagenfahrt-bilder.actual.json) bindet für jeden der 114
Lernwege vier Befunde an den neuen Stand. Die bisherigen automatisierten
Chatproben bleiben Teil des Nachweises. Die menschliche Erprobung ist offen.
