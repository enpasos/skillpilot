# S1.06 · Unabhängige fachliche Prüfung am 13. Dezember 2026

**Ergebnis.** Die drei Aufgaben verlangen in den hier geprüften Fassungen die jeweils beanspruchten Leistungen. Die korrigierte Messaufgabe trägt auch die Zuordnung zu 971beafa. Die erste Fassung ließ genau diese Leistung teilweise umgehen. Für frühere Ergebnisse gibt es keine Freigabe zur Übertragung.

Ich habe zuerst die deutschen und englischen Aufgaben und die Zielaussagen gelesen, eigene Lösungen und Gegenbeispiele gebildet und anschließend mit den Lösungen und Rastern beider Sprachfassungen verglichen. Dies ist ein unabhängiges KI-Fachreview. Die nachfolgenden Daten für den eigenen Versuch sind konstruierte Bewertungsfälle. Eine wirkliche Versuchsdurchführung, Erprobung mit Lernenden, Abiturkalibrierung, technische Freigabe oder Prüfung des gesamten Kurswegs ist damit nicht belegt.

| Datei | SHA-256 der geprüften Bytes |
|---|---|
| Vorfassung `flaechen.json` | 17ea15cc0a19e3c367cece83ebe57ea9fd72634ec0a77dd89fef652c07bcb8d5 |
| Vorfassung `momentan.json` | ebed3a4632848ce53b791f8c7181e5555d47e7621d70ccd63e69a13db1d73acd |
| messung.json | bd6a9aeb52e4001f721a5fe7b845dc349ebc1a1c0b5a48cd9ef81849ee02e1ab |
| ziele.json | f81eb202fa21c26e18f47dc47b91ad5772adc54d339cfd2011586ef6d04be356 |

Zielvergleich mit dem Physikkatalog auf main bei 604cefa02bc1e0968c5a91f3276dd3959053d558 sowie der vorliegenden Präzisierung von 1e459a1b. Die Gegenproben unterstellen jeweils, dass alle übrigen Leistungen vollständig gezeigt wurden. Eine gleichwertige Begründung an anderer Stelle zählt.

## Kameraschlitten · 092df3f3 · Ziel 1e459a1b

Aus den Positionen ergeben sich nacheinander (+4 m)/(2 s), (0 m)/(3 s) und (−3 m)/(1 s). Die Höhen +2, 0 und −3 m/s gehören als waagerechte Mittelwerte über 1–3, 3–6 und 6–7 s. Zwischen 3 und 6 s ist sowohl Ruhe bei 3 m als auch eine Fahrt von 3 m bei 3 s zu 5 m bei 5 s und zurück zu 3 m bei 6 s möglich. Im zweiten Beispiel bewegt sich der Wagen bei 4 s.

Im zweiten Protokoll sinkt die Geschwindigkeit ab 4 s um 1 m/s pro Sekunde. Nach 4 von 6 Sekunden liegt der Nulldurchgang bei 8 s. Die beiden Rechtecke liefern +8 m und −4 m, die Dreiecke +8 m und −2 m, denn s mal m/s ergibt m. Alternativ liefern die Teiltrapeze über 4–8 s und 8–10 s dieselben Beiträge über die mittleren Höhen (4+0)/2 und (0−2)/2. Das ungeteilte Trapez über 4–10 s ergibt korrekt +6 m, genügt allein aber nicht für die getrennten Strecken. Vom Startort −5 m gelangt der Schlitten über 3 m und 11 m an der Umkehr zu 9 m und schließlich 5 m. Die Ortsänderung beträgt +10 m, der Zähler addiert 16 m und 6 m zu 22 m.

| Auslassung oder bleibender Fehler | A / B / C | Urteil bei 10 von 12 |
|---|---|---|
| Drei korrekte Geschwindigkeiten stehen nur als Zahlen da. Die Zuordnung zu Intervallen im Diagramm fehlt. | 0 / 4 / 4 | 8, offen |
| Die Umkehr wird genannt, die beiden gerichteten Dreiecke werden ohne gleichwertige Begründung durch eine Nettofläche ersetzt. | 4 / 0 / 4 | 8, offen |
| Trotz korrekter Flächen soll der Zähler beim Rückweg abziehen. | 4 / 4 / 0 | 8, offen |
| Einmal 8+8=15 gerechnet, dann folgerichtig Umkehrort 10 m, Endort 4 m, Änderung +9 m und Strecke 21 m. | 4 / 4 / 3,5 | 11,5, bestanden |

Auch wenn alle drei Ergänzungen fehlen und ein weiterer kleiner Fehler auftritt, reichen 12−1,5−0,5=10 BE. Die Modellrechnung verwendet keine Integralrechnung. Der Wechsel zwischen beiden Protokollen ist in beiden Sprachen ausdrücklich markiert. „Average velocity“ und „distance travelled“ erhalten den Unterschied von gerichteter Änderung und Strecke.

## Tacho · 235a6d5f · Ziel bf8517a9

Die Sekante über das vollständige Intervall hat die Steigung (2−10)/(5−1)=−2 m/s. Die Tangente durch die Hilfspunkte hat die Gleichung s=13−4t in Metern bei t in Sekunden. Bei t=2 ergibt sich der vorgegebene Ort 5 m. Alternativ ergibt auch der Abschnitt vom Berührpunkt zum rechten Hilfspunkt (−3−5)/(4−2)=−4 m/s. Der Tacho zeigt +4 m/s als Betrag. Die lokale Abnahme ist doppelt so steil wie die Abnahme über das gesamte Intervall.

Zur unabhängigen Kontrolle passen alle drei Messpunkte auf die glatte Kurve p(t)=t²−8t+17. Addiert man (t−1)(t−2)(t−5)/3, bleiben alle drei Punkte erhalten, die Steigung bei 2 s wird −5 statt −4. Dieser Nachweis prüft nur die Eindeutigkeit. Von Lernenden genügt die begründete Beschreibung verschiedener möglicher Kurven durch die drei Punkte. Die Tangentenhilfspunkte dürfen nicht als zusätzliche Ortsmessungen gelten.

| Auslassung oder bleibender Fehler | A / B | Urteil bei 6 von 8 |
|---|---|---|
| Nur die Sekante zwischen 1 und 2 s wird ausgewertet. Das gesamte Intervall fehlt. | 0 / 4 | 4, offen |
| Korrekte Tachoanzeige, aber keine gerichtete Tangentensteigung oder kein begründeter Vergleich. Jede dieser Auslassungen genügt einzeln. | 4 / 0 | 4, offen |
| Einmal −3−13 als −15 ausgerechnet, daraus −3,75 m/s und 3,75 m/s folgerichtig bestimmt und verglichen. | 4 / 3,5 | 7,5, bestanden |

DE und EN trennen die gerichtete Geschwindigkeit von der Anzeige. Die Abweichung zwischen Sekante und Tangente ist kein allgemeines Muss. Die Begründung bezieht sich auf diese Fahrt und lässt Gleichheit bei gleichförmiger Fahrt zu.

## Eigener Versuch · cd182a3c · Ziele ce431132 und 971beafa

### Eigene Rechenprobe für die Bewertung

Für den Prüfstand diene ein gefilmter Gegenstand an einer Skala mit nach rechts positiver Achse. Die Zeitwerte in Sekunden seien 0, 1,5, 3, 4,5, 5,5, 6,5, 7,5 und 8,5. Dazu gehören die Ortswerte in cm −12, −6, 0, 6, 6, 6, 0 und −6. Angenommene Ablesegrenzen je Einzelwert sind 0,1 cm und 0,025 s. Das Beispiel ersetzt kein eigenes Messprotokoll der lernenden Person.

Die drei getrennten Phasen liefern +18/4,5=+4 cm/s, 0/2=0 und −12/2=−6 cm/s. Die waagerechten Abschnitte im Geschwindigkeitsdiagramm gelten über genau diese Intervalle. Die abfallende Rückfahrt ist nach dem Betrag schneller. Selbst bei konservativen Differenzfehlern von 0,2 cm und 0,05 s sind die Tempobereiche getrennt. Hinweg 17,8/4,55 bis 18,2/4,45, also etwa 3,91–4,09 cm/s. Rückweg 11,8/2,05 bis 12,2/1,95, also etwa 5,76–6,26 cm/s. Ein kleiner Ortswechsel während der Pause oder ein zwischen zwei Ablesungen zurückgelegter Umweg ist nicht ausgeschlossen.

Auf dem Hinweg trifft die Gerade s=−12+4t alle vier Punkte. Ihre konstante Steigung liefert den gerichteten Wert +4 cm/s und den Betrag 4 cm/s. Das belegt Vereinbarkeit mit gleichförmiger Bewegung. Ein Beweis für jede Zwischenzeit wäre überzogen. Bei umgekehrter Achse bleiben die Beträge und das Urteil über die Steilheit erhalten.

**Gegenbeispiel zur ersten Fassung.** Bei 1,5 s stehe im selben Protokoll −7 statt −6 cm. Dann sind die Geschwindigkeiten der ersten beiden Teilintervalle mit etwa 3,10–3,59 und 4,39–4,97 cm/s unvereinbar. Eine Person kann B korrekt am Diagramm erledigen und in C allein mit dieser Tabelle die Gleichförmigkeit widerlegen, ohne die Bedeutung einer gemeinsamen Geraden im Diagramm zu erklären. Die erste Fassung mit SHA-256 8dc055666258808b55c496b29c38ad889866ff76b09b03a01616d7170d1b0f02 ließ dafür 20/20 zu. Ziel 971beafa verlangt ausdrücklich das Erkennen im Diagramm.

**Nachprüfung.** In der oben gebundenen Fassung verlangen Aufgabe und Bewertung in C in beiden Sprachen den Bezug zur gemeinsamen Geraden konstanter Steigung. Die bloße Tabelle erhält damit höchstens 16/20. Wer erklärt, dass die getrennten Steigungsbereiche eine gemeinsame Gerade durch die Messbereiche ausschließen, erfüllt den Anspruch auch rechnerisch. Das Verfehlen eines Messbereichs durch eine einzige gewählte Gerade widerlegt nur diese Gerade. Die Lösung berücksichtigt auch unsichere Endpunkte. Mit der Definition über gerichtete Ortsänderung je Zeit und dem experimentell ermittelten Betrag ist damit der gesamte Anspruch von 971beafa in dieser Fassung erfasst.

### Unabhängige zweite Fahrt

Ab t=2 s ergeben die Rechtecke +4, 0 und −3 m. Das Ortsdiagramm verbindet (2,4), (4,8), (5,8), (8,5) geradlinig, Zeit in s und Position in m. Die Ortsänderung ist +1 m, der Zähler zeigt 7 m. Die Kamera weicht um +0,02, −0,02 und +0,02 m ab. Alle drei Beträge liegen unter 0,05 m. Der Vergleich stützt das Modell an den drei Zeitpunkten. Bei Achsenumkehr ergeben sich −4, −8, −8 und −5 m, dazu −2, 0 und +1 m/s. Die Ortsänderung beträgt −1 m, der Zähler zeigt weiter 7 m.

| Auslassung oder bleibender Fehler | A / B / C / D / E | Urteil bei 17 von 20 |
|---|---|---|
| Die Werte der zweiten Fahrt ersetzen den eigenen Versuch. Schon A allein kostet vier BE. | 0 / höchstens 4 / höchstens 4 / 4 / 4 | höchstens 16, offen |
| Die Tempoabschnitte werden im eigenen Diagramm nicht verglichen, selbst bei richtigen Vorzeichen. | 4 / 0 / 4 / 4 / 4 | 16, offen |
| In C fehlt nur der begründete Bezug zur gemeinsamen Geraden. Dasselbe gilt jeweils einzeln beim Weglassen des gemessenen Betrags, der gerichteten Definition, der Prüfung mit innerem Messpunkt oder der Darstellung der Intervallmittel. | 4 / 4 / 0 / 4 / 4 | 16, offen |
| Der Zähler soll bei der Rückfahrt subtrahieren. | 4 / 4 / 4 / 0 / 4 | höchstens 16, offen |
| Die Achsenumkehr soll auch das Vorzeichen der gefahrenen Strecke ändern. | 4 / 4 / 4 / 4 / 0 | 16, offen |
| Die letzte Position im Diagramm ist einmal versehentlich als 5 cm statt 5 m beschriftet. Rechnung und Auswertung sind stimmig. | 4 / 4 / 4 / 3,5 / 4 | 19,5, bestanden |

Fehlt die konkrete Messgrenze im Zeit-Ort-Diagramm und auch sonst in der Abgabe, fällt B ebenfalls aus. Bei durch eigene Daten begründetem Gleichstand oder echter Unentscheidbarkeit bleibt volle Punktzahl möglich. Beide Sprachen erlauben eine eindeutige textliche Darstellung der Diagramme und des Aufbaus. Eine Zeichnung auf Papier wird damit im Chat entbehrlich. Rohdaten aus einem eigenen Versuch bleiben erforderlich.

## Grenzen des Urteils

Die Halbpunktraster wurden zusätzlich vollständig durchgezählt. Bei den Flächen bestehen 35 von 729 Vektoren, beim Tacho 15 von 81 und bei der Messung 462 von 59 049. Keiner enthält einen Nullteil. Die Schwellen betragen 83⅓ %, 75 % und 85 %. Diese Rechnung prüft die Gewichtung. Die Gegenfälle oben prüfen die fachliche Notwendigkeit.

Die Messung verwendet nur Rechteckflächen und beansprucht keine eigene vollständige Abdeckung der Dreiecksflächen aus 1e459a1b. Dafür steht die eigene Schlittenaufgabe. Im bisherigen Katalog trägt cd182a3c dieselbe ID, erfordert direkt ce431132 und nennt nur ce431132 als geprüft. Die neue Messung verlangt direkt 1e459a1b und beansprucht zusätzlich 971beafa. Ein altes Ergebnis von 20/20 stellt keinen Beleg der neuen Leistung dar. Vor Auslieferung braucht der geänderte Anspruch gemäß R5 eine neue Prüfungsidentität oder eine ausdrücklich geprüfte Migration, welche die historische Bedeutung erhält. Die hier geprüfte fachliche Fassung allein erbringt diesen Nachweis nicht.

## Formelsatz vom 13. Dezember 2026

Ein unabhängiges KI-Fachreview hat die neu gesetzten Koordinaten und Rechnungen in beiden Sprachen mit der Fassung `efbe837c12` verglichen und nachgerechnet. Die vier Flächen ergeben zusammen +10 m Ortsänderung und 22 m Strecke. Die Steigungen der Sekante und der Tangente betragen −2 und −4 m/s. Der Tacho zeigt 4 m/s. Aufgabenblatt, Entwurf und Katalog stimmen überein. Die Bewertung und die Ergebnisse der Auslassungsproben bleiben gleich. Für die neu gesetzten Fassungen gelten diese Prüfsummen.

| Datei | SHA-256 |
|---|---|
| displacement.md | 38f9a0fa21569214fe7ca101868185209169ed49bc13b263db368969691e8bae |
| flaechen.json | 5ab5c1bdb8d6d4a09ae4308ad77918446bd881394faccda74e59c4a52ea9df4a |
| instant.md | c2e039ae9b002d4fd8b267522a2886e3391571187631b1b88aaf885bf6b4f66c |
| momentan.json | eddfc96880991564ac85d546dedbf8f5de8a9d93b178ba3189adf28342ee55be |
