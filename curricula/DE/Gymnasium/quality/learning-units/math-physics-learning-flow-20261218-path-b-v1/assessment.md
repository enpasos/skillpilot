# Vom Losgewinn zur Zahl der Versuche

Zwei KI-Prüfer lösten am 18. Dezember 2026 nach der Korrektur des Formelsatzes alle fünf Aufgaben unabhängig voneinander. Sie sahen jeweils nur das Vorwissen, die Lerntexte, [Übungen](../../../materials/mathematik/winnings-and-success-counts.json), Karten und Aufgaben einer Sprache. Die Rechnungen auf Deutsch und Englisch stimmen überein. Kein späterer Teil verrät den Lösungsweg des ersten. Die Lerntexte der Folgebausteine greifen frühere Verfahren auf. Für eine unabhängige Prüfung zählt daher die Reihenfolge der Bausteine. Die Liste der zehn Lernblätter dieser ersten Fassung hat den SHA-256-Wert `9b39a958539c3dd5146f2a42e375c338b608c3aef53bd27fa5e0c26559e5c0a6`.

Zur ersten Fassung bewerteten zwei weitere KI-Prüfer neun anonymisierte Antworten übereinstimmend. Sechs mit fehlender Kernleistung erhielten je 16 Punkte, zwei alternative Lösungen 20 und eine mit Rechenfehler 19,5. Jeder der fünf Bereiche ist vier Punkte wert. Ohne einen bleiben höchstens 16. Der SHA-256-Wert der Aufgaben, Raster und Antworten lautet `53f91184cb04ea61e1a58c8c17e90f7c8a6920cddd23b30c625ac4e69ca27d79`. Die Abnahme des Lernwegs und die menschliche Erprobung bleiben offen.

**Was davon verlangt das Abitur?** Zwei weitere KI-Prüfer verglichen am 18. Dezember die fünf deutschen Lernblätter unabhängig vom Bau mit je einer Prüfung. In [NRW 2020, GK, B5 CAS b–c, S. 51–52](https://media.frag-den-staat.de/files/docs/46/b7/dd/46b7dd41eaa9489ab737d9b7185b9dff/m_20_c_g_ht_gg.pdf#page=51) war ein CAS erlaubt. In [Bayern 2026, erhöhtes Niveau, Teil B, S. 1 und 6–9](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Mathematik/1607_Abiturpruefung_Mathematik_2026_-_Teil_B.pdf#page=6) war ein wissenschaftlicher Taschenrechner zugelassen. Die [Auswahl und weiteren Hilfsmittel](https://github.com/enpasos/skillpilot/blob/main/docs/dev/weg-b-vom-zufall-zum-schluss.md) unterscheiden sich. Die Lernblätter legen weder Hilfsmittel noch Einzelzeiten fest. Die Vergleiche betreffen die selbstständige Denkleistung.

| Baustein | Gemeinsame Leistung | Was darüber hinaus offen ist |
| --- | --- | --- |
| Gewinnverteilung | Wie in NRW b(2) verbinden Lernende Fälle, Geldbeträge und Wahrscheinlichkeiten. Bei der einfacheren Losziehung erstellen sie selbst die ganze Verteilung. | Das Original liefert keinen Maßstab für die mehrdeutige Rückrechnung. |
| Erwartungswert und Streuung | In NRW b(3) und beim Spiel gewichten Lernende Geldbeträge mit Wahrscheinlichkeiten. | In NRW müssen sie den Erwartungswert als Mittel für ein wirtschaftliches Urteil selbst wählen. Die Streuung einer stetigen Größe in Bayern B3.3 folgt später. |
| Trefferfolgen | Wie in Bayern B3.1a bestimmen Lernende die Chance einer exakten Trefferzahl. Die Farben müssen sie selbst zu zwei Fällen zusammenfassen. | Benachbarte Treffer und die Umkehrung haben dort kein Gegenstück. |
| Trefferbereiche | Die Paketaufgabe verlangt wie NRW b(1) und c(1) das selbstständige Übersetzen der Grenze. Die beiden gleich wahrscheinlichen Randbereiche in C entsprechen der Symmetrie in Bayern B3.1b. | In Bayern entsteht die Grenze aus einer Abweichung vom Erwartungswert. Im Lernblatt erfinden Lernende ein passendes Ereignis. |
| Versuchszahl | Die Suche nach der kleinsten Trefferchance in B passt zu Bayern B3.1c. Das Blatt verlangt ganze Prozentstufen, das Original eine gerundete Angabe. | Für die kleinste Versuchszahl fehlt ein direkter Vergleich. Die eigene Entscheidungsregel und das zweite Fehlerrisiko aus [Bayern B4.2](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Mathematik/1607_Abiturpruefung_Mathematik_2026_-_Teil_B.pdf#page=9) folgen im weiteren Weg. |

Entscheidend für die nächste Aufgabe ist die Trennung von Rechnung und Urteil. Die [Bewertung in NRW c(2), S. 55–57](https://media.frag-den-staat.de/files/docs/46/b7/dd/46b7dd41eaa9489ab737d9b7185b9dff/m_20_c_g_ht_gg.pdf#page=55) vergibt eigene Punkte dafür, die Fehlentscheidung unter einem geänderten Anteil zu erklären.

## 4c5ee925 · [Vom Zufallsergebnis zur Gewinnverteilung](../../../assessments/mathematik/harbour-raffle-20261218-v4/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Aus zwei Wahrscheinlichkeiten die Loszahlen erschließen. Die vier Modellwahrscheinlichkeiten in C beschreiben einen einzelnen Zug. Mias Liste enthält fünf Beobachtungen. Sie liefert keine Anleitung zum Zusammenfassen der Lose in A.

**Unabhängige Rechnung** · Vom Einsatz aus gerechnet sind die Gewinne −2, 0 und 5 Marken mit den Chancen 2/8, 5/8 und 1/8. Die Chance auf mindestens den Einsatz ist 3/4. Von 64 geordneten Paaren verliert nur eines zweimal. Ein Mond und drei Leuchttürme lassen für Boot und Fisch die drei Aufteilungen (1, 3), (2, 2) und (3, 1) zu. Bei jedem Zug wird neu gemischt. Mias Folge ist mit Wahrscheinlichkeit 0,00096 möglich.

**Kleiner Fehler** · Wer die sechs günstigen Lose richtig zählt und 6/8 falsch kürzt, verliert einmal einen halben Punkt.

**Fehlende Leistung** · Wer Boot und Fisch je zwei Lose zuteilt und ihre Gleichverteilung voraussetzt, übersieht zwei mögliche Aufteilungen und verfehlt B. Die Unterscheidung zwischen Modell und Beobachtung und die Multiplikation entlang eines Pfades sind Vorwissen. Die Aufgabe belegt nur die drei Ziele zur Verteilung.

## daa79c05 · [Erwartungswert und Streuung beim Spielen](../../../assessments/mathematik/game-spread-20261218-v7/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Den Einsatz aus dem gewünschten Überschuss zurückgewinnen. Die Grenzen in C als eine Standardabweichung unter und über dem Mittelwert lesen und an einer anderen Verteilung prüfen.

**Unabhängige Rechnung** · Beide Spiele bringen im Mittel 0,25 Euro. Blau hat die geringere Verlustchance, Rot die kleinere Standardabweichung mit rund 1,41 gegenüber 1,50 Euro. Das garantiert keinen einzelnen Gewinn. Ein Einsatz von 4 Euro liefert den gewünschten Überschuss. Die beiden Änderungen ergeben je −0,80 Euro Erwartungswert und etwa 2,29 bzw. 1,83 Euro Standardabweichung. In C liegt ein Viertel der Ergebnisse außerhalb von [−2, 4].

**Kleiner Fehler** · Die falsche Näherung 1,31 für die Wurzel aus 2 kostet bei richtigem Ansatz 0,5 Punkte. Beide Korrekturen gaben 19,5. Auch ein begründeter Vergleich der mittleren absoluten Abweichungen für die Entscheidung zählt. Eine später genannte passende Einheit ist gültig.

**Fehlende Leistung** · Wer aus dem Erwartungswert einen sicheren Gewinn in der nächsten Runde ableitet, verfehlt A3.

**Nachprüfung von A3** · Die Aufgabe verlangt jetzt ausdrücklich ein Beispiel oder einen weiteren Vergleich. Zwei neue KI-Prüfer lösten das geänderte Blatt unabhängig auf Deutsch und Englisch. Beide verglichen zusätzlich die größten Abstände vom Mittelwert von zwei Euro bei Rot und drei Euro bei Blau. Die aktuelle Liste der zehn Lernblätter hat den SHA-256-Wert `1fd44c42e70509943ec6f4d282e6efa67b36167f30e92930ad2550e394229c4b`.

Danach bewerteten beide mit dem unveränderten Raster vier anonymisierte Antworten gleich. K erhielt 20 Punkte, J wegen der Gewinngarantie 16 und F wegen des Rechenfehlers 19,5. Die vierte Antwort D aus dem früheren Dialog begründet beide Empfehlungen und lässt die nächste Runde offen. Ohne die zusätzliche Begründung erhielt sie 3,5 von 4 Punkten in A3 und insgesamt 19,5 von 20. Der SHA-256-Wert für Aufgabe, Raster und vier Antworten lautet `54f6bc79b1333330b1a03a092a6799f9ce7118257a28d93725d10d8d2eee8214`.

## 46414402 · [Von Trefferfolgen zur Binomialformel](../../../assessments/mathematik/colour-patterns-20261218-v4/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Aus der Wahrscheinlichkeit für vier Züge ohne Blau die Zahl blauer Kugeln bestimmen. In C die Multiplikation der Lampenwahrscheinlichkeiten auf ihre Voraussetzung prüfen.

**Unabhängige Rechnung** · Jedes feste Paar blauer Plätze hat die Chance 0,021609. Genau zwei blaue Plätze ergeben 15 solcher Folgen, zwei benachbarte fünf, der erste und letzte Platz nur eine. Die Chance 81/256 entspricht viermal einem Anteil von 15/20 für die anderen Farben. Es bleiben fünf blaue Kugeln. Beide Lampen leuchten jeweils mit Chance 3/5. Gemeinsam leuchten sie bei genau einer der fünf Anweisungen.

**Kleiner Fehler** · Wer beim richtigen Produkt für die fünf Nachbarpaare eine Ziffer vertauscht, verliert einmal 0,5 Punkte.

**Fehlende Leistung** · Die gleichen Einzelchancen begründen keine Unabhängigkeit. Wer für beide Lampen 9/25 behauptet und den gemeinsamen Fall nicht prüft, verfehlt C.

## 5061ee84 · [Trefferbereiche und ihre Wahrscheinlichkeiten](../../../assessments/mathematik/late-packets-20261218-v6/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Die fehlende Grenze aus der angegebenen Wahrscheinlichkeit rekonstruieren. Für den Summenausdruck in C ein eigenes Experiment angeben und erklären, warum der Faktor zwei zulässig ist.

**Unabhängige Rechnung** · Für genau vier Verspätungen ergeben sich rund 0,132876 und für mindestens vier rund 0,205431. Beim Wechsel vom Bereich 2 bis 4 auf 3 bis 5 sinkt die Chance von rund 0,652567 auf 0,422249. Drei bis sechs ergeben 210/256. Jede mögliche Anzahl hat positive Wahrscheinlichkeit. Deshalb ist die Untergrenze eindeutig. Bei zehn fairen Münzwürfen sind höchstens zwei und mindestens acht Köpfe gleich wahrscheinlich und disjunkt. Zusammen ergeben sie 7/64.

**Kleiner Fehler** · Ein Additionsfehler bei vollständig gezählten Fällen kostet einmal 0,5 Punkte.

**Fehlende Leistung** · Wer nur die Grenze drei einsetzt, belegt ihre Eindeutigkeit noch nicht. B fehlt. Wer in C dieselben Ergebnisse zweimal zählt, verfehlt die Deutung. Jeder der beiden Fehler allein verhindert das Bestehen.

## 3b2c7b6c · [Die nötige Zahl von Versuchen bestimmen](../../../assessments/mathematik/seedling-trays-20261218-v5/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Aus der gewünschten Sicherheit die kleinste Samenzahl und die minimale Keimchance bestimmen. Den Protokollwert in C auf die Zahl der Äpfel mit Flecken beziehen und die strengste zulässige Freigabe begründen.

**Unabhängige Rechnung** · Die Chance auf mindestens drei Keimlinge steigt von rund 0,894177 bei 17 auf 0,915805 bei 18 Samen. Vier Tüten genügen, höchstens zwei Samen dürfen übrig bleiben. Bei sieben Samen steigt die Chance auf mindestens einen Keimling von rund 0,790285 bei 20 Prozent auf 0,807961 bei 21 Prozent. Rund 92,307 Prozent der Stichproben haben höchstens neun Äpfel mit Flecken. Bis zehn sind es 97,4534 Prozent und bis elf 99,3673 Prozent. Jede Erhöhung der Grenze lässt weitere Fälle zu.

**Kleiner Fehler** · Ein kleiner Rechenfehler bei korrektem Verfahren kostet einmal 0,5 Punkte. Die beiden komplementären Wahrscheinlichkeiten für eine weitere Untersuchung begründen dieselbe Entscheidung.

**Fehlende Leistung** · Die Freigabe bis zwölf erfüllt die Mindestchance, ist aber zu großzügig. Wer die strengste Grenze verfehlt, besteht C nicht.
