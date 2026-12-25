# Weg A · Was die Abschlüsse nachweisen

Die drei unabhängigen KI-Prüfer lösten ihre Aufgaben jeweils vor Einsicht in die Bewertung. Danach prüften sie beide Sprachfassungen, andere Lösungswege und den Umgang mit Fehlern. Die abschließende Prüfung umfasst die präzisierten Formulierungen. Eine Erprobung mit einer Person steht aus.

In jeder Zeile fehlt bei der Gegenprobe ein wesentlicher Schritt. Alle anderen Leistungen zählen dort voll. Der kleine Fehler betrifft jeweils eine andere Abgabe. Dieselbe Abweichung kostet auch dann nur einmal Punkte, wenn sie sich auf weitere Ergebnisse auswirkt.

Die [Prüfsummen](assessments.actual.json) binden den geprüften Katalogeintrag, seine Quelle und die freigegebene Fassung. Der Entwurf lässt sich durch Rücksetzen von `examData.reviewStatus` und `examData.reviewNote` wiederherstellen. Für den Vergleich gilt die Reihenfolge der Felder im Katalog mit zwei Leerzeichen Einzug, UTF-8 und abschließendem Zeilenumbruch.

## MA2.13 · [Wie schnell füllt sich der Tank?](../../../assessments/mathematik/tank-rate-20261216-v1/author-assessment.json)

`44bfe7b6` · Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · B rekonstruiert 12/4/2 = 1,5 min je Kästchen. Bei neuer Skala sind drei Kästchen nötig. C deutet Mias Eintrag. Gleicher Mittelwert 2 bei konstantem Zufluss und bei Raten 1, 3, 1 über 2, 4, 2 Minuten, aber verschiedene Raten bei Minute 5.

**Unabhängige Rechnung** · Bei 3 min nähern sich die Sekantenraten von 2,5 und 3,5 über etwa 2,8 und 3,2 dem Wert 3 l/min. Die Rate steigt bis etwa 4, bleibt bis Minute 6 konstant und fällt dort auf 1. Bei 18 l hat der Graph einen Knick, dort fehlt die Rate. Der Anschluss bei Minute 4 bleibt eine Schätzung. Auch ein passender Knick bei Minute 5 widerlegt die zwingende Folgerung.

**Kleiner Fehler** · In B einmal 12/4 = 4 verrechnet, daraus 2 min je Kästchen und vier Kästchen folgerichtig abgeleitet. Ein Abzug von 0,5 ergibt 19,5/20.

**Fehlende Leistung** · Nur symmetrische Intervalle um Minute 3 liefern zwar 3, verschleiern aber ebenso den Knick bei 6. A1 erhält 0, höchstens 16/20.

## MA2.13 · [Darf der Druckkopf an dieser Stelle Farbe auftragen?](../../../assessments/mathematik/print-head-20261216-v3/author-assessment.json)

`27c5c260` · Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · B liefert b + 4 = 3, also b = −1. Für y(1) = a + 1 fehlt ein Ortswert. C deutet den Grenzwert 8 °C. Bei 5 s fehlt die Messung. Daneben passen sowohl 8 als auch 8 + (t − 5).

**Unabhängige Rechnung** · Gleiche Orte bei 2 und 4 s ergeben 0 cm/s trotz Umkehr. Der Quotient h − 2 ergibt links −2,1 und rechts −1,9 für h = ±0,1. Für h → 0 folgt −2 cm/s, also links mit 0,2 cm/s Reserve. Die waagerechte Sekante und die fallende Tangente passen zusammen. Auch zwei begründete einseitige Grenzwertgleichungen zählen.

**Kleiner Fehler** · In A3 bei richtiger Richtung und Entscheidung einmal 2 − 1,8 = 0,3 gerechnet. Die Ergänzung kostet insgesamt 0,5, es bleiben 19,5/20.

**Fehlende Leistung** · Richtige Geschwindigkeit, Tangente und Entscheidung ohne vollständige lim-Gleichung ergeben in A3 0, höchstens 16/20.

## MA2.14 · [Wann ist das Foto entstanden?](../../../assessments/mathematik/polynomial-rules-20261216-v1/author-assessment.json)

`7d059b8f` · Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · A2 rekonstruiert aus m′ = 24 die Zeiten 1 und 3 s. Von 56 und 112 g erfüllt nur die zweite Aufnahme die Bedingung. B deutet −4 ml/s als Ratendifferenz. Am Ende ist die Entnahme schneller, insgesamt sind es 30 ml und im Mittel 10 ml/s.

**Unabhängige Rechnung** · Für h ≠ 0 geht 2t + h gegen 2t und 12(2t + h) + 6 gegen 24t + 6. Damit folgt mit der Potenzregel m′(t) = −6t² + 24t + 6 in g/s. Auch die Scheitelform 30 − 6(t − 2)² liefert beide Zeiten. Die Waage unterscheidet sie unabhängig von der Rechnung in B.

**Kleiner Fehler** · Ein Additionsfehler bei m(3) mit 111 statt 112 g lässt die begründete Auswahl bestehen. Ein Abzug von 0,5 ergibt 19,5/20.

**Fehlende Leistung** · Wer die Quadratregel nur nennt, kann trotz richtiger Rate und Fotozeit A3 nicht erfüllen. A3 erhält 0, höchstens 16/20.

## MA2.14 · [Arbeitsbühne und Energiespeicher](../../../assessments/mathematik/slope-graphs-20261216-v1/author-assessment.json)

`061a2dea` · Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · A2 rekonstruiert den Start bei 11,5 − 6 = 5,5 m. B3 liefert für eine Rate ≤ −2 kJ/s das Intervall [1, 3] mit Dauer 2 s. B2 deutet H als schnellsten Zuwachs von 3 kJ/s bei 8 s. Die Energie steigt noch bis 11 s.

**Unabhängige Rechnung** · Nach 1, 4, 7 s sind die Geschwindigkeiten +2, 0, −2 m/s. Die Energie fällt am stärksten bei 2 s. Die Vorzeichenwechsel ergeben bei 5 s ein Minimum und bei 11 s ein Maximum mit waagerechten Tangenten. Die Verschiebung um +3,5 m erhält alle Steigungen. Der Nulldurchgang ist eindeutig. Eine begründete Skizze ohne exakte Energiewerte genügt.

**Kleiner Fehler** · In A2 einmal 11,5 − 6 = 5 gerechnet und daraus +3 m Verschiebung gefolgert. Bei sonst richtiger Erklärung insgesamt 0,5 Abzug, also 19,5/20.

**Fehlende Leistung** · Wer H trotz richtiger Koordinaten als Energiemaximum bestätigt, erhält in B2 0, höchstens 16/20.

## MA2.16 · [Wie voll darf der Mehlbehälter zu Beginn sein?](../../../assessments/mathematik/mill-20261216-v1/author-assessment.json)

`a025cf8a` · Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · B rückwärts 60−40 = 20 kg. C Mittel 1 kg/min von 5 bis 7, w′ = 3(t−6)². Waagrechter Wendepunkt ohne Richtungswechsel.

**Unabhängige Rechnung** · A Rate 25 kg/min bei Minute 4, Bestand maximal bei 9. B g′ = 6(t−1)(t−3), Änderungen bei 0, 1, 3, 5 min jeweils 0, 8, 0, 40 kg. Wendepunkt (2, 4), kleinste Rate −6 kg/min. Zwischen 4 und 9 fällt die positive Rate. In B entscheidet der Endwert. C gibt keinen Hinweis auf B.

**Kleiner Fehler** · Maximum der Rate über Monotonie richtig begründet, aber 9+32−16 als 24 addiert. Mindestens 19,5/20 BE.

**Fehlende Leistung** · Nur den örtlichen Hochpunkt nutzen und 52 kg zulassen. `mill_3` 0 BE, 16/20 < 17.

## MA2.18 · [Wie viel Wasser war vor der Probe im Speicher?](../../../assessments/mathematik/fountain-20261216-v1/author-assessment.json)

`eba9f2b4` · Bestanden ab 13 von 16 Punkten.

**Rückwärtsfrage und Deutung** · A rückwärts 27−3 = 24 l. B Rate bei 3 min um 4 kg/min geringer als bei 1 min. q(t) = 8−2t bleibt dazwischen positiv.

**Unabhängige Rechnung** · A −6, +12, −3 l ergeben netto +3 l. Vorrat 24 → 18 → 30 → 27 l, Minimum nach 2 min. Insgesamt 21 l bewegt. Flussrichtungen sichern das Minimum. B trennt Rate und Bestand unabhängig von A. Auch gleicher Bestand widerlegt den Schluss.

**Kleiner Fehler** · 6+12+3 als 20 l addiert, beide Richtungen richtig gewertet. Mindestens 15,5/16 BE.

**Fehlende Leistung** · In B nur die Ratendifferenz nennen, ohne widerlegenden Verlauf. `fountain_4` 0 BE, 12/16 < 13.

## MA2.18 · [Reicht die Farbe für den Auftrag?](../../../assessments/mathematik/weighing-20261216-v1/author-assessment.json)

`8c523d15` · Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · A2 rückwärts 8/n ≤ 0,1 ergibt mindestens 80 Intervalle, bei 80 Gleichheit. B 12 kg beim linearen Ersatzverlauf, tatsächlich weniger.

**Unabhängige Rechnung** · A links und rechts 0,75 und 2,75 kg Änderung. Mindestens 8,75 kg reichen. Innere Höhen fallen weg, Abstand 8/n → 0. Endmenge 8 + ∫₀² r(t) dt = 29/3 kg. Beide Summen schließen die Änderung ein. Die Trapezrechnung in B liefert keinen Ansatz für die kleinste Anzahl.

**Kleiner Fehler** · Aus korrekter Obersumme 8+2,75 als 10,65 kg addiert. Mindestens 19,5/20 BE.

**Fehlende Leistung** · 80 nur ausprobieren, ohne allgemeine Differenz oder Ausschluss kleinerer Zahlen. `weighing_2` 0 BE, 16/20 < 17.

**Neue Fassung vom 25. Dezember 2026** · Die Bewertung verlangte Bedeutung und Einheit eines Produkts, die Aufgabe fragte aber nicht danach. Sie fragt jetzt ausdrücklich nach beidem und nach den Einheiten der Endmenge und des geschätzten Werts. Die Bewertung lässt die obere Grenze für die Änderung oder für die Endmenge gelten und zählt einen Zuwachs aus negativen Raten nicht als kleinen Vorzeichenfehler. Zahlen, Lösung und Punkte sind unverändert. Eine unabhängige Lesung hat den Baustein mit dieser Fassung bestätigt.

## MA2.18b · [Welche Startmenge verträgt der neue Behälter?](../../../assessments/mathematik/pellet-store-20261216-v1/author-assessment.json)

`9d59ab5b` · Bestanden ab 17 von 20 Punkten.

**Rückwärtsfrage und Deutung** · A4 rückwärts 46−32 = 14 kg. B gemeinsamer Abschnitt entfällt, netto +12 kWh Einspeisung zwischen zwei und fünf Stunden nach Sonnenaufgang. Konstant +4 kW genügt.

**Unabhängige Rechnung** · A Beiträge getrennt summierbar. Der orientierte Streifen liefert D′ = z−a = 3t(4−t). Aus D(0) = 0 folgt D = 6t²−t³. Bestand 15 → 47 → 15 kg. Vorzeichenwechsel bei 4 min und beide Randwerte sichern 14 bis 46 kg. B verrät keine Grenze für A.

**Kleiner Fehler** · 96−64 als 31 kg berechnet, daraus schlüssig 15 kg Startmenge. Fehler samt Folgen nur einmal, mindestens 19,5/20 BE.

**Fehlende Leistung** · Aus dem Minus in B zwingend Netzbezug ableiten. `pellet_store_5` 0 BE, 16/20 < 17.

## MA2.15 · [Wie hell leuchtete das Schild zu Beginn?](../../../assessments/mathematik/fading-glow-20261216-v1/author-assessment.json)

`9c63daa7` · Bestanden ab 16 von 20 Punkten.

**Rückwärtsfrage und Deutung** · A rechnet auf 72/0,75² = 128 lx zurück. C deutet die Anzeige für e⁻⁹ ≈ 0,0001234 als gerundete Null.

**Unabhängige Rechnung** · Aus 40,5/72 = 9/16 folgt der Stundenfaktor 0,75. Verlust 25 % je Stunde, relative Momentanrate ln(0,75)/h. Nach 6 h liegen 22,78125 lx unter 24 lx. Der Differenzenquotient liefert F′(x) = F(x)F′(0). C verrät weder Stundenfaktor noch Begründung.

**Kleiner Fehler** · Abstand 2,21875 lx einmal als 2,21857 verschrieben, Urteil korrekt. Mindestens 19,5/20 BE.

**Fehlende Leistung** · In B die Ableitungsregel nur zitiert. B erhält 0 BE, höchstens 15 < 16 BE.

## MA2.15 · [Wann ist der Lichtimpuls am stärksten?](../../../assessments/mathematik/bright-pulse-20261216-v1/author-assessment.json)

`c6ed91ff` · Bestanden ab 16 von 20 Punkten.

**Rückwärtsfrage und Deutung** · B gewinnt aus 4ke = −6e den Wert k = −1,5 s⁻¹. C deutet die Tangente mit 37,95 cm² gegenüber 40,5 cm².

**Unabhängige Rechnung** · P′(t) = (1,5 − t) exp(−t/2) wechselt bei 1,5 s von + zu −. Maximum 1,889 W. Die Sekante an 0,99 und 1,01 s liefert lokal 0,30328 W/s. Die wachsende Rate erklärt die Unterschätzung. C liefert weder die Produktableitung noch die Einstellung.

**Kleiner Fehler** · Bei korrektem k fehlt allein s⁻¹. Einmal 0,5 BE Abzug ergibt 19,5/20 BE.

**Fehlende Leistung** · In A nur P′(1) in die eigene Formel eingesetzt, ohne zweite Kontrolle. A1 erhält 0 BE, höchstens 15 < 16 BE.

## S3.02 · [Welches Bauteil passt in das Prüfgerät?](../../../assessments/physik/resistance-pairs-20261216-v1/task.md)

`af4ed192` · Bestanden ab 26 von 32 Punkten.

**Rückwärtsfrage und Deutung** · A bestimmt für 12 mA durch Skalieren 3,0 V · 12/10 = 3,6 V. B deutet die 4 mA als Stromänderung.

**Unabhängige Rechnung** · U/I ergibt bei X dreimal 300 Ω, bei Y 300, 375 und 500 Ω. Zwischen den Messpunkten bleibt die Konstanz eine Annahme. 7 mA · 110 Ω und 11 mA · 70 Ω ergeben beide 0,77 V. Das Gegenbeispiel gilt ebenso und verrät die Einstellung in A nicht.

**Kleiner Fehler** · 375 Ω bei richtigem Quotienten einmal als 357 Ω abgeschrieben, Vergleich korrekt. Mindestens 31,5/32 BE.

**Fehlende Leistung** · In A die 3,6 V nur geraten, ohne Bezug zur Proportionalität. Schritt 3 erhält 0 BE, höchstens 24 < 26 BE.

## S3.09 · [Stimmt der Eintrag im Laborbuch?](../../../assessments/physik/discharge-record-20261216-v1/task.md)

`bba51b09` · Bestanden ab 42 von 50 Punkten.

**Rückwärtsfrage und Deutung** · B fordert halben Anfangsstrom bei gleichem RC, also 2R und C/2. C deutet die Summe nach Richtungswechsel als 12 + 7 = 19 mC, im Mittel +9,5 mA.

**Unabhängige Rechnung** · 8 V / 40 mA = 200 Ω. Trapeze ergeben ΔQ ≈ −132,85 µC. Bei Faktor 0,8 je ms liefert die Modellintegration Q₀ ≈ 179 µC. Die Restladung erklärt die Abweichung von 135 µC. 6,71 mA ab Start und 6,72 mA ab gerundetem Endwert sind voll gültig. C gibt weder Restladung noch Bauteilfaktoren vor.

**Kleiner Fehler** · 132,85 als 132,58 µC übertragen und konsequent weitergerechnet. Ein Abzug, mindestens 49,5/50 BE.

**Fehlende Leistung** · In A die Messfläche mit der Anfangsladung gleichgesetzt, ohne Rest. Schritt 2 erhält 0 BE, höchstens 40 < 42 BE.

## S3.09 LK · [Welcher Widerstand steckt im Zeitgeber?](../../../assessments/physik/discharge-equation-20261216-v1/task.md)

`940f7db8` · Bestanden ab 26 von 32 Punkten.

**Rückwärtsfrage und Deutung** · A gewinnt aus der Halbwertszeit τ = 1,5 s / ln 2 ≈ 2,164 s und R ≈ 86,56 kΩ. B korrigiert die Messrichtung und deutet (2 − 5)/2 = −1,5 V/s als mittlere Rate.

**Unabhängige Rechnung** · −CU′ = U/R, Strom anfangs von b nach a. U(t) = −8 exp(−t/τ) V, nach 3 s −2 V. Für t in s passen 5 − 1,5t und 3,5 − 1,5(t − 1)³ in V. Bei 1 s sind die Steigungen −1,5 und 0 V/s. B liefert keinen Ansatz für die Entladung.

**Kleiner Fehler** · 86,56 kΩ einmal als 86,65 kΩ übertragen, Ansatz und Einheitenprüfung korrekt. Mindestens 31,5/32 BE.

**Fehlende Leistung** · In B die korrekte mittlere Rate als zwingende Momentanrate ausgegeben. Schritt 4 erhält 0 BE, höchstens 24 < 26 BE.

## Weg A · [Ein Lichtblitz für die Solarzelle](../../../assessments/physik/solar-flash-20261216-v1/task.md)

`cf93e0c9` · Bestanden ab 17 von 20 Punkten. Die Aufgabe verbindet die Ideen des Weges. Sie weist keine der vier Voraussetzungen in ihrem gesamten Umfang nach.

**Rückwärtsfrage und Deutung** · Aus dem Messfenster auf den kleinsten Eingriff in den Startort schließen. Den Stromterm und die Geschwindigkeitstabelle auswerten. Beide angebotenen Einstellungen treffen die Zelle, lösen aber zu früh aus.

**Unabhängige Rechnung** · Die KI-Probe erhielt die 42 vorbereiteten Lernschritte und die unbekannte Aufgabe vor der Bewertung. A ergibt 2 s, 9 mC/s und 5,5 cm. B ergibt 3 s und 6 cm. Bei maximaler Ladung nach 5 s wären es 4 cm bei 6 cm Strecke. Die Zelle muss 1 bis 2 cm weiter rechts starten. Das Minimum führt zum Start bei 3 cm. Die Ladung beträgt 130/3 mC. Auch die Näherung 43,125 mC mit zehn Trapezen liegt innerhalb der Toleranz. Der vollständige Lösungsweg erreicht 20 Punkte.

**Kleiner Fehler** · Bei korrekter Unterscheidung der Richtungen einmalig 4 + 2 = 5 cm rechnen ergibt 19,5 Punkte. Entfällt durch einen einzelnen Übertragungs- oder Ortsfehler die Rückfahrt oder der nötige Eingriff, zählt auch die Gegenprobe im Raster. Wir haben dort den ursprünglichen Startort von 2 cm ausdrücklich ergänzt. Die Zeit 5,5 s ergibt 7 cm Strecke, 3 cm Ort und mindestens 2 cm Verschiebung nach rechts.

**Fehlende Leistung** · Allein ein Nullwert des Stroms ohne Nachweis des Maximums kostet C. Wer eine Verschiebung ohne Begründung der kleinsten Änderung vorschlägt, verfehlt E. In beiden Fällen bleiben höchstens 16 Punkte.
