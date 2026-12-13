# Bewegungsmessung und gleichförmige Bewegung

Unabhängiges KI-Fachreview vom 13. Dezember 2026 für die vier unten aufgeführten Dateien. Die deutschen und englischen Aufgaben tragen den jeweiligen Anspruch für neu erbrachte Leistungen. Der früheren Messaufgabe wird keine neue Leistung zugeschrieben.

| Geprüfte Datei | SHA-256 der Bytes |
|---|---|
| messung.json | 0da6d6289586c1eb0fb16fab9d6e7e6b6c2b6b7a73e2f0a997e6dfa6f58b254f |
| position-and-velocity.md | 46b068822c5df67912918908280c63db8504d985acb469b511aaa70768abbc84 |
| Vorfassung `gleichfoermig.json` | 73d1afe4b286470caaa44c2c105d4eb979dc182d091c4548181a9b7350dec4de |
| Vorfassung `uniform.md` | d6f507b142f528eced68a56f24491f261a2abdda63a470ae5b4c01d797e9d491 |

Ich habe die Aufgaben zunächst unabhängig von den Lösungen gerechnet. Dann habe ich in beiden Sprachen nach zulässigen Lösungen und Gegenbeispielen zum Raster gesucht. Die Markdown-Dateien enthalten in beiden Sprachen die vollständigen Titel, Aufgaben, Lösungen und alle drei Bewertungsanweisungen der entsprechenden JSON-Datei. Alle folgenden Messreihen sind konstruierte Bewertungsfälle. Eine echte Versuchsdurchführung, eine Erprobung mit Lernenden und die automatische Bewertung im Coach bleiben eigene Fragen.

## Eine Bewegung messen · cd182a3c

Die Aufgabe verlangt und bewertet genau die Messung und ihre Deutung im Zeit-Ort-Diagramm bei ce431132. Sie braucht weder einen Geschwindigkeitsgraphen noch die formale Definition der Geschwindigkeit. Die eigene Messung bleibt erforderlich.

Als Kontrollfall diene eine feste Kamera mit Zeitmarken im Sekundenabstand. Abgelesen wird die Vorderkante eines Wagens an einem Lineal mit bekannter positiver Richtung, Ortsgrenze ±0,5 cm und gegenüber einer Sekunde kleiner Zeitunsicherheit. Zu den Zeiten 0 bis 7 s gehören die Orte 0, 10, 20, 30, 30, 30, 15, 0 cm. Im Diagramm steigt die Kurve bis 3 s, ist während der geplanten Pause bis 5 s waagerecht und fällt anschließend steiler. In jeweils zwei Sekunden geht es auf der Hinfahrt um 20 cm nach vorn und bei der Rückfahrt um 30 cm zurück. Die Rückfahrt ist schneller. Die beiden Anzeigen von 30 cm bei 3 und 5 s lassen noch eine Differenz von bis zu 1 cm zu. Über die Bewegung zwischen zwei Einzelbildern sagen sie allein nichts Sicheres aus. Eine entgegengesetzte Achse kehrt die Richtungszeichen um und erhält den Vergleich der Steilheiten. Gleiche Steilheiten oder überlappende Messgrenzen tragen ein entsprechend begründetes anderes Urteil.

## Gleichförmige Bewegung · 74cc92a7

Für 971beafa muss die Person Gleichförmigkeit am Diagramm beurteilen, die Geschwindigkeit erklären und einen Betrag experimentell bestimmen. Zwei Punkte können den letzten Schritt erlauben, ohne den ersten zu belegen.

Für t in Sekunden und s in Zentimetern liegen die Messbereiche zu den Zeitpunkten 2, 3, 5 und 6 Sekunden bei [77,79], [59,61], [27,29] und [9,11]. Die Gerade mit s(t) = 112 − 17t schneidet die Bereiche bei 78, 61, 27, 10. Die Gerade mit s(t) = 110 − 16,5t schneidet sie bei 77, 60,5, 27,5, 11. Auch jede Gerade zwischen diesen beiden im Sinne einer festen gewichteten Mischung passt. Zwischen 3 und 5 s ist keine Steigung unter −17 cm/s möglich, zwischen 2 und 6 s keine über −16,5 cm/s. Die beiden Lösungen bilden damit sogar die Randfälle. Eine Fahrt mit abschnittsweise −18, −16 und −18 cm/s würde genau die vier Anzeigen treffen und wäre nicht gleichförmig. Die gemeinsame Gerade ist möglich, die tatsächliche Gleichförmigkeit bleibt unbewiesen.

Gegenprobe für erlaubte andere Daten mit exakten Zeiten und Ortsgrenze ±1 cm. Bei 0, 1, 2 und 3 s führen die Messwerte 0, 10, 30 und 50 cm zu den unvereinbaren Steigungsbereichen [8,12] und [18,22] cm/s für die ersten beiden Sekundenabschnitte. Der begründete Ausschluss ist richtig. Die Ablehnung allein wegen einer schlecht gewählten Einzelgeraden reicht dagegen nicht.

Für Teil C kann die Person zwei eigene Werte des vorangegangenen Versuchs nutzen. In unserem Kontrollfall von 5 bis 7 s sind das −30 cm in 2 s, also −15 cm/s bzw. −0,15 m/s. Die Fahrt läuft entgegen der positiven Richtung. Der Betrag ist 15 cm/s. Eine grafische Bestimmung und die umgekehrte Achse mit passender Deutung zählen ebenso. Bei gleichförmiger Bewegung ist die gerichtete Ortsänderung pro Zeiteinheit konstant. Das Wertepaar liefert eine mittlere Geschwindigkeit und beweist diese Konstanz nicht.

## Auslassung bei sonst voller Leistung

Beide Aufgaben haben drei Teile mit je 4 BE und eine Grenze von 10/12. Gleichwertige Belege in jedem Teil der Abgabe zählen. Die folgenden Gegenfälle betreffen jeweils ausschließlich die genannte Kernleistung, alle anderen Teile bekommen 4 BE.

| Aufgabe | Fehlende oder ausdrücklich verfehlte Leistung | Obergrenze |
|---|---|---|
| Messung A | Eigenes Rohprotokoll fehlt, weniger als acht Paare, Pausengrenzen fehlen oder Aufbau samt Zeitbasis und positiver Achse nicht rekonstruierbar | 8/12 |
| Messung B | Kein rekonstruierbares Diagramm oder keine Deutung der Pause bzw. einer Fahrtrichtung aus dem Verlauf | 8/12 |
| Messung C | Negatives Vorzeichen wird mit langsamer verwechselt, kein Vergleich der Steilheiten oder keine konkrete Messgrenze an zwei eigenen Werten | 8/12 |
| Geschwindigkeit A | Vier Punkte im Diagramm fehlen oder das Kriterium der konstanten Steigung wird verkannt | 8/12 |
| Geschwindigkeit B | Nur die beiden Endpunkte geprüft, keine gemeinsame Gerade mit Bezug zu allen Messgrenzen oder unbegründeter Ausschluss | 8/12 |
| Geschwindigkeit C | Nur die vorgegebene Tabelle verwendet, eigene Messmethode oder Achse unklar, Definition, Bestimmung, Betrag oder Vorzeichendeutung fehlt | 8/12 |

In der ersten Fassung von 74cc92a7 mit SHA-256 `c509202c85c44c13c680711b23cbba9009bbf2c8c8a11b5d438b11e64fa0a0dd` konnten die gelieferten vier Messwerte 12/12 ermöglichen. In der geprüften Fassung müssen zwei eigene Ablesungen vorliegen und ausgewertet werden. Das vorhandene eigene Protokoll kann dafür erneut dienen. Wer es nicht mehr hat, kann zwei neue Werte erheben, ohne die Messaufgabe zu wiederholen.

Bei jeweils tragfähiger Idee bleibt eine falsche Einheit oder ein einmaliger Übertragungsfehler bei mindestens 11,5/12 ohne Folgeabzug. Je eine fehlende Detailangabe pro Teil kostet insgesamt 1,5 BE und lässt 10,5/12. Vier unabhängige kleine Fehler mit jeweils 0,5 BE Abzug lassen genau 10/12. Wer trotz korrekter Rechnung am negativen Betrag einer Geschwindigkeit festhält, zeigt eine inhaltliche Fehlvorstellung.

## Formelsatz vom 13. Dezember 2026

Ein unabhängiges KI-Fachreview hat die neu gesetzten Koordinaten und Rechnungen in beiden Sprachen mit der Fassung `efbe837c12` verglichen und nachgerechnet. Die Geraden mit −17 und −16,5 cm/s treffen jeweils alle vier Messbereiche. Teil C verlangt weiterhin eigene Messdaten. Aufgabenblatt, Entwurf und Katalog stimmen überein. Die Bewertung und die Ergebnisse der Auslassungsproben bleiben gleich. Für die neu gesetzten Fassungen gelten diese Prüfsummen.

| Datei | SHA-256 |
|---|---|
| uniform.md | c0eaa9c3815244a611b61acaa0d8fc7cedd54ce7843f5bdfea5d0e865d9bfe76 |
| gleichfoermig.json | f4dc0f932c291023a6941a0d127ecb65c78d261468236ad07fa5e39b61b8b86c |
