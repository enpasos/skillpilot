# Vom Losgewinn zur Zahl der Versuche

**Was können Lernende selbst lösen?** Sie bestimmen, wie viel sie bei einer Verlosung gewinnen können, und vergleichen das Risiko zweier Spiele. Dann zählen sie Trefferfolgen, berechnen Wahrscheinlichkeiten für ganze Bereiche und begründen, wie viele Samen eine Gärtnerei mindestens aussäen muss.

**Was änderte die Prüfung?** Die [Freiwurfübung](../../../materials/mathematik/winnings-and-success-counts.json) verlangt nach einem Beispiel mit fünf Würfen jetzt sieben. In der Paketaufgabe bewies eine lernende Modellrolle, dass jede kleinere und jede größere Grenze scheitert. Für zwei fehlende Einzelwerte verlor sie trotzdem einen halben Punkt. Die neuen Raster erkennen gleichwertige Beweise an. Aufgaben und Lösungen der [vorigen Fassungen](https://github.com/enpasos/skillpilot/tree/3793f8c88d8a3dbb3a72d878421b1ddbb17c4f05/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261218-path-b-v1) bleiben gleich. Die [älteren Nachweise](https://github.com/enpasos/skillpilot/tree/cc910a420d9dcc7521d4fe02dcb7a8e053dbfe65/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261218-path-b-v1) bleiben erhalten.

**Was trägt die Bewertung?** Ein unabhängiger KI-Prüfer löste die fünf Aufgaben mit dem Lernmaterial und bestätigte alle fünf Bausteine fachlich. Bei 35 Antworten stimmten die getrennten Korrekturen anhand der deutschen und englischen Raster in jedem Teil überein. 19 Lösungen erhielten 20 Punkte, sechs mit kleinem Fehler 19,5 und zehn ohne eine unverzichtbare Leistung 16. In beiden Kursen blieben bei 16 und 16,5 Punkten alle fünf Prüfungen offen. Nach dem Wiedereinstieg wurden im Grundkurs 17 und im Leistungskurs 19,5 Punkte anerkannt.

**Rechnerprobe vom 19. Dezember.** Vor der Theateraufgabe zeigt ein Münzbeispiel, wie sich „genau zwei“ und „höchstens zwei“ am Rechner unterscheiden. Zwei unabhängige KI-Prüfer lösten die Theaterübung und die Paketaufgabe auf Deutsch und Englisch allein mit den Lerntexten und Übungsfragen. Bei neuen Teilnehmerzahlen zogen sie für 21 bis 29 Anwesende die Wahrscheinlichkeit für höchstens 20 ab, für 31 bis 37 die für höchstens 30. Die Erprobung am Gerät steht aus.

**Was erreicht den Coach?** Der lokale Test mit dem Claude-Adapter begann mit 54 bereits nachgewiesenen Voraussetzungen. Im Grund- und Leistungskurs, jeweils mit und ohne AutoPilot, erhielt der Coach das Münzbeispiel mit der Theateraufgabe auch nach einem Neustart des Chats. Hinweis und Musterlösung blieben verborgen. Diese Probe erfasst den Einstieg in die Übung.

**Was passiert, wenn eine Leistung fehlt?** Die fünf Raster verlangen je fünf [Kernleistungen](../../../assessments/mathematik/indispensable-performances.json). Fehlt eine davon ganz, bleiben höchstens 16 von 20 Punkten. Zum Bestehen braucht es 17. Der Prüfer `evaluateClosingTask` bestätigte alle 25 Grenzen und erkannte in allen 25 Gegenproben, dass ein einziger unverdienter Teilpunkt das Bestehen ermöglichen würde.

**Wie weit reicht die Chatprobe?** Im lokalen Ausschnitt mit der früheren Theaterübung, 74 bekannten Zielen und 13 Karten bearbeiteten zwei Modellrollen je zwölf Übungen, fünf Karten und fünf Prüfungen. Im Grundkurs wählte die lernende Rolle, im Leistungskurs AutoPilot. Die Kartenprüfung begann jeweils auf Wunsch. Nach jeder Pause stand dieselbe Aufgabe wieder bereit. Die neuen Raster wurden mit denselben zehn Abgaben im Backend erneut geprüft. Bei vier weiteren Testkonten mit vollständiger Sek II und gesetzten Vorleistungen gelang nach der letzten Aufgabe der Wechsel über „Gewinne und Trefferzahlen“ zur Streuung, in beiden Kursen mit und ohne AutoPilot.

Die Lernkarte bietet bei gemeinsamer Auswahl beider Schulstufen eine zusätzliche leere Kartenübung an. Die vollständige Prüfung des Wegs, das Erinnern nach längerer Zeit, die menschliche Erprobung und M9 bleiben offen.

| Lokaler Nachweis | SHA-256 |
| --- | --- |
| Unabhängige fachliche Schlussprüfung der fünf Bausteine | `d57a0121b0a0cbb9c2ec3ce61acbceaac2bca40aa680ae0b12bfc22c276cc6cd` |
| Deutsche und englische Rechnerprobe, Lernblätter und 25 geprüfte Punktgrenzen vom 19. Dezember | `cfabd8bf0d150be3fcc55076ab0d44bff4e151522de1e8034c8948e4da47eafa` |
| Verzeichnis der Lernblätter, Korrekturen, Dialoge und Laufzeitprüfungen | `c3b851b8014be8650fb535abf05037162a320e30616aebceeaba9d14336c718c` |

**Was davon verlangt das Abitur?** Ein weiterer KI-Prüfer verglich alle fünf aktuellen Aufgaben mit tatsächlich gestellten Abituraufgaben. In [NRW 2020, GK, A1 d(3), S. 3 und 6](https://media.frag-den-staat.de/files/docs/46/b7/dd/46b7dd41eaa9489ab737d9b7185b9dff/m_20_c_g_ht_gg.pdf#page=3) rechneten die Prüflinge ohne Hilfsmittel. In [NRW 2020, GK, B5 CAS b–c, S. 51–52](https://media.frag-den-staat.de/files/docs/46/b7/dd/46b7dd41eaa9489ab737d9b7185b9dff/m_20_c_g_ht_gg.pdf#page=51) war ein CAS erlaubt. In [Bayern 2026, erhöhtes Niveau, Teil B, S. 1 und 6–9](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Mathematik/1607_Abiturpruefung_Mathematik_2026_-_Teil_B.pdf#page=6) war ein wissenschaftlicher Taschenrechner zugelassen. Die [Auswahl und weiteren Hilfsmittel](https://github.com/enpasos/skillpilot/blob/main/docs/dev/weg-b-vom-zufall-zum-schluss.md) unterscheiden sich. Die bayerischen Vergleiche aus 2018 bis 2020 stammen aus Teil B ohne getrennte Kursstufen, 2018 mit CAS, 2019 und 2020 mit wissenschaftlichem Taschenrechner. Die Lernblätter legen weder Hilfsmittel noch Einzelzeiten fest. Die Vergleiche betreffen die selbstständige Denkleistung.

| Baustein | Gemeinsame Leistung | Was darüber hinaus offen ist |
| --- | --- | --- |
| Gewinnverteilung | Wie in NRW b(2) verbinden Lernende Fälle, Geldbeträge und Wahrscheinlichkeiten. Bei der einfacheren Losziehung erstellen sie selbst die ganze Verteilung. | Wie in NRW A1 d(3) erschließen Lernende aus der Wahrscheinlichkeit zweier Fehlversuche die Zusammensetzung. Beim Glücksrad genügt ein Beispiel. Bei den Losen müssen sie alle drei Möglichkeiten begründen. |
| Erwartungswert und Streuung | [Bayern 2020, Stochastik 1, S. 6–7, 3c](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Mathematik/2020/abiturpruefung_mathematik_2020_pruefungsteil_b.pdf#page=7) verlangt bei gleichem Mittelwert einen Vergleich der Varianzen. [Bayern 2019, Stochastik 2, S. 10, 2](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Mathematik/2019/abiturpruefung_mathematik_2019_pruefungsteil_b.pdf#page=10) fragt beim Zielgewinn nach dem Losanteil, Blatt 2B nach dem Einsatz. | Die beiden Leistungen sind getrennt belegt. Aus der Varianz fehlende Wahrscheinlichkeiten zu rekonstruieren wie in 3b von 2020 verlangt Blatt 2 nicht. |
| Trefferfolgen | Wie in [Bayern 2018, Stochastik 2, S. 8, 2a](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Mathematik/2018/abiturpruefung_mathematik_cas_2018_pruefungsteil_b.pdf#page=8) müssen Lernende die passenden Farbfolgen zählen. [NRW B5 a(1), S. 49 und 54](https://media.frag-den-staat.de/files/docs/46/b7/dd/46b7dd41eaa9489ab737d9b7185b9dff/m_20_c_g_ht_gg.pdf#page=49) verlangt die Voraussetzungen des Binomialmodells. | In A ist die Unabhängigkeit gegeben. Erst in C müssen Lernende erkennen, warum die Multiplikation der Einzelchancen scheitert. |
| Trefferbereiche | Wie in NRW B5 a(2) wechseln Lernende beim Zählen die Perspektive. Höchstens acht pünktliche Pakete entsprechen mindestens vier verspäteten. Die beiden gleich wahrscheinlichen Randbereiche in C entsprechen der Symmetrie in Bayern B3.1b. | In Bayern entsteht die Grenze aus einer Abweichung vom Erwartungswert. Im Lernblatt erfinden Lernende ein passendes Ereignis. |
| Versuchszahl | [Bayern 2018, Stochastik 1, S. 6–7, 2a](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Mathematik/2018/abiturpruefung_mathematik_cas_2018_pruefungsteil_b.pdf#page=6) sucht wie Blatt 5A die kleinste Versuchszahl für eine Mindestzahl an Treffern. Wie in Bayern 2026 B3.1c sucht Blatt 5B die kleinste Trefferchance. | In derselben Gruppe von 2018 fragt [1c, S. 7](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Mathematik/2018/abiturpruefung_mathematik_cas_2018_pruefungsteil_b.pdf#page=7) wie Blatt 5C nach einer oberen Grenze. Im Original muss der Rest unter der vorgegebenen Grenze liegen. Auf dem Lernblatt ist Gleichheit erlaubt. In Blatt 5B muss die Gärtnerei zusätzlich entscheiden, ob eine lieferbare Behandlung genügt. |

Entscheidend für die nächste Aufgabe ist die Trennung von Rechnung und Urteil. Die [Bewertung in NRW c(2), S. 55–57](https://media.frag-den-staat.de/files/docs/46/b7/dd/46b7dd41eaa9489ab737d9b7185b9dff/m_20_c_g_ht_gg.pdf#page=55) vergibt eigene Punkte dafür, die Fehlentscheidung unter einem geänderten Anteil zu erklären.

**Nachlesung vom 22. Dezember.** Unabhängige KI-Leser lösten alle fünf Aufgaben allein mit den neuen Lerntexten auf Deutsch und Englisch und prüften die Bewertung. Danach wurden Raster präzisiert, in denen eine Leistung zu umgehen oder ungefragt verlangt war. Eine zweite Lesung bestätigte die Korrekturen. Im [Vergleich mit Aufgaben des gemeinsamen Pools](../../building-blocks/mathematik/) auf grundlegendem Niveau trugen vier Aufgaben. Bei der Gewinnverteilung fehlte eine Verteilung über zwei Stufen. Die Losaufgabe erhielt deshalb eine neue Fassung mit eigener ID. Die [frühere Fassung](../../../assessments/mathematik/harbour-raffle-20261218-v5/author-assessment.json) und ihre Ergebnisse bleiben erhalten.

**Neue Fassung vom 26. Dezember.** Die Bildungsstandards verlangen, Summen mit dem Summenzeichen zu schreiben. Die Paketaufgabe ließ es nur lesen. Die neue Fassung mit eigener ID verlangt beides. Statt einer einzelnen fehlenden Grenze sucht sie alle passenden Regeln. Unabhängige KI-Leser lösten sie auf Deutsch und Englisch und prüften die Bewertung. Die [frühere Fassung](../../../assessments/mathematik/late-packets-20261218-v7/author-assessment.json) und ihre Ergebnisse bleiben erhalten.

## 4c5ee925 · [Vom Zufallsergebnis zur Gewinnverteilung](../../../assessments/mathematik/harbour-raffle-20261222-v6/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Aus zwei Wahrscheinlichkeiten die Loszahlen erschließen. Die vier Modellwahrscheinlichkeiten in C beschreiben einen einzelnen Zug. Mias Liste enthält fünf Beobachtungen. Sie liefert keine Anleitung zum Zusammenfassen der Lose in A.

**Unabhängige Rechnung** · Vom Einsatz aus gerechnet sind die Gewinne −2, 0 und 5 Marken mit den Chancen 2/8, 5/8 und 1/8. Nach zwei Runden sind es −4, −2, 0, 3, 5 und 10 Marken mit 4, 20, 25, 4, 10 und 1 von 64 Lospaaren. Die Chance auf mindestens so viele Marken wie vorher ist 40/64. Von 64 geordneten Paaren verliert nur eines zweimal. Ein Mond und drei Leuchttürme lassen für Boot und Fisch die drei Aufteilungen (1, 3), (2, 2) und (3, 1) zu. Bei jedem Zug wird neu gemischt. Mias Folge ist mit Wahrscheinlichkeit 0,00096 möglich.

**Kleiner Fehler** · Wer die 40 günstigen Paare richtig zählt und 40/64 falsch kürzt, verliert einmal einen halben Punkt.

**Fehlende Leistung** · Wer bei zwei verschiedenen Veränderungen nur eine Reihenfolge zählt, verfehlt A2. Wer Boot und Fisch je zwei Lose zuteilt und ihre Gleichverteilung voraussetzt, übersieht zwei mögliche Aufteilungen und verfehlt B. Die Unterscheidung zwischen Modell und Beobachtung und die Multiplikation entlang eines Pfades sind Vorwissen. Die Aufgabe belegt nur die drei Ziele zur Verteilung.

## daa79c05 · [Erwartungswert und Streuung beim Spielen](../../../assessments/mathematik/game-spread-20261218-v9/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Vier Euro Einsatz sichern dem Betreiber im Mittel 50 Cent. Beide Änderungen kosten die Spielerin im Mittel 80 Cent. Bei Standardabweichungen von rund 2,29 und 1,83 Euro unterscheiden sich die Risiken. Im vierten Spiel liegt ein Viertel der Ergebnisse außerhalb der vermeintlichen Schranken.

**Unabhängige Rechnung** · Beide Tische bringen im Mittel 25 Cent. Bei Rot gehen die quadrierten Abstände 1 und 4 mit den Gewichten 2/3 und 1/3 ein. Die Varianz beträgt 2 gegenüber 2,25 Euro zum Quadrat bei Blau. Lea verliert bei Blau seltener. Jo wählt nach Standardabweichung Rot. Beim mittleren absoluten Abstand spricht der kleinere Wert für Blau mit 1,20 gegenüber 4/3 Euro. K begründet die andere Gewichtung und erhält 20 Punkte.

**Kleiner Fehler** · F nähert die Wurzel aus 2 mit 1,31 an. Der Fehler kostet auch bei Wiederholung nur einmal einen halben Punkt. Es bleiben 19,5.

**Fehlende Leistung** · W rechnet mit dem Verschiebungssatz richtig, erklärt aber an keinem Spiel, was die Varianz mittelt. A2 fehlt. Eine in eigenen Worten erläuterte Rechnung genügt. J behauptet einen sicheren Gewinn in der nächsten Runde und verfehlt A3. Es genügt, dass die nächste Runde offen bleibt. Beide erhalten 16 Punkte.

## 46414402 · [Von Trefferfolgen zur Binomialformel](../../../assessments/mathematik/colour-patterns-20261218-v5/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Aus der Wahrscheinlichkeit für vier Züge ohne Blau die Zahl blauer Kugeln bestimmen. In C die Multiplikation der Lampenwahrscheinlichkeiten auf ihre Voraussetzung prüfen.

**Unabhängige Rechnung** · Jedes feste Paar blauer Plätze hat die Chance 0,021609. Genau zwei blaue Plätze ergeben 15 solcher Folgen, zwei benachbarte fünf, der erste und letzte Platz nur eine. Die Chance 81/256 entspricht viermal einem Anteil von 15/20 für die anderen Farben. Es bleiben fünf blaue Kugeln. Beide Lampen leuchten jeweils mit Chance 3/5. Gemeinsam leuchten sie bei genau einer der fünf Anweisungen.

**Kleiner Fehler** · Wer beim richtigen Produkt für die fünf Nachbarpaare eine Ziffer vertauscht, verliert einmal 0,5 Punkte.

**Fehlende Leistung** · Die gleichen Einzelchancen begründen keine Unabhängigkeit. Wer für beide Lampen 9/25 behauptet und den gemeinsamen Fall nicht prüft, verfehlt C.

## 5061ee84 · [Trefferbereiche und ihre Wahrscheinlichkeiten](../../../assessments/mathematik/late-packets-20261226-v8/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Aus der Wahrscheinlichkeit einer Prüfung alle Regeln mit drei aufeinanderfolgenden Anzahlen zurückgewinnen. Für den Summenausdruck in C ein eigenes Experiment angeben und erklären, warum der Faktor zwei zulässig ist.

**Unabhängige Rechnung** · Für genau vier Verspätungen ergeben sich rund 0,132876, für mindestens vier rund 0,205431 und für zwei bis vier rund 0,652567. Eine weitere Anzahl genügt nur, wenn sie wahrscheinlicher ist als der Unterschied zwischen 0,283468 und 0,053150, also als rund 0,230318. Das gilt allein für zwei und führt zu rund 0,705717. Drei aufeinanderfolgende Anzahlen von acht Paketen erfassen der Reihe nach 37, 92, 154, 182, 154, 92 und 37 der 256 Folgen. Zu 92 passen also genau zwei Regeln. In C ergeben sich 7/64.

**Kleiner Fehler** · Ein Rechenfehler bei richtigem Verfahren kostet einmal 0,5 Punkte.

**Fehlende Leistung** · Wer nur zählt, wie viele Anzahlen eine Regel erfasst, verfehlt A3. Wer nach der ersten passenden Regel aufhört, verfehlt B. Wer in C dieselben Ergebnisse zweimal zählt, verfehlt die Deutung. Jeder der drei Fehler allein verhindert das Bestehen.

## 3b2c7b6c · [Die nötige Zahl von Versuchen bestimmen](../../../assessments/mathematik/seedling-trays-20261218-v7/author-assessment.json)

Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · Wie viele Samen und welche Keimchance genügen? Das Protokoll erfasst die Stichproben mit höchstens neun fleckigen Äpfeln. Bis elf gibt es die direkte Freigabe. Bei zehn blieben rund 2,55 Prozent zur Nachprüfung, bei elf nur 0,63 Prozent.

**Unabhängige Rechnung** · Von 17 auf 18 Samen steigt die Chance auf mindestens drei Keimlinge von 89,42 auf 91,58 Prozent. Vier Tüten lassen zwei Samen übrig. Bei sieben Samen mit derselben Behandlung steigt die Chance auf mindestens einen Keimling von 79,03 auf 80,80 Prozent, wenn die Einzelchance von 20 auf 21 Prozent steigt. Selbst 19 Prozent ergeben nur rund 77,12 Prozent für wenigstens einen Keimling. L gewinnt aus der Unabhängigkeit die exakte Schwelle $1-\sqrt[7]{0{,}2}$ und vergleicht sie mit dem besten Angebot. Das ergibt 20 Punkte. Alle drei Angebote einzeln zu prüfen zählt ebenso.

**Kleiner Fehler** · R berechnet bei zehn die Nachprüfungswahrscheinlichkeit mit 0,02557 statt 0,02547. Die Entscheidung bleibt richtig. Es bleiben 19,5 Punkte.

**Fehlende Leistung** · P begründet die Grenze von 21 Prozent und lässt das Lieferangebot offen. N hält 19 Prozent für ausreichend, weil es das beste Angebot ist. Beiden fehlt die begründete Entscheidung in B. Beide erhalten 16 Punkte.
