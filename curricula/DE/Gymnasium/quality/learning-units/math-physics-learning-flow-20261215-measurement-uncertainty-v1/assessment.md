# Wie belastbar ist die Vorhersage?

Für alle neun Kursvarianten gelten die [drei geprüften Aufgaben des Wagenversuchs](../math-physics-learning-flow-20261214-upper-motion-v1/assessment.md). Die Tangente bereitet hier auf die Beschleunigung vor. Die folgenden Aufgaben prüfen, wie sicher die Aussage über eine Fahrt ist. Sie verlangen keine Tangentenrechnung.

Eine unabhängige KI-Fachprüfung hat Aufgabe, Musterlösung und Bewertung in beiden Sprachen nachgerechnet. Die Prüfsummen beziehen sich auf die [geprüften Fassungen](assessment/graded-additions.actual.json). Der Test `testPhysicsGoalBookInputs.ts` vergleicht den vollständigen Inhalt mit dem Prüfkandidaten. Dazu setzt er Freigabestatus, Prüfvermerk und die damalige Länderliste zurück. Heute übernimmt jede Aufgabe die Länder ihres einzigen Lernziels. Der Test prüft, dass die Zuordnung für beide Aufgaben gleich geblieben ist. Eine Erprobung mit Lernenden steht aus.

## Vorhersage in Niedersachsen, Nordrhein-Westfalen und Bremen

Im Chat sehen Lernende in der [Übung](../../../materials/physics/motion-prediction.json) die Messwerte eines Teams. Es hat seine Vorhersage vor der Kontrollmessung festgehalten. Die Kontrollzeit von 3,2 s mit einer Unsicherheit von 0,1 s steht im Aufgabentext. Lernende rekonstruieren die Vorhersage und prüfen sie am ganzen Kontrollbereich. In der Prüfung führen sie den Versuch selbst durch.

`13f07a51-71a4-5d5e-aa41-f50efa800590` → `ec183d9d-9d14-534c-a106-b788f3c8844a`

SHA-256 `cf0c0682feaf99ac5f854d5e626d625ed79966bfa0ef3c6c43f72ebf5e427346`

| Unverzichtbare Leistung | Gegenabgabe bei sonst voller Leistung |
|---|---|
| A. Eigener Plan mit Zweck, vorab begründeter Zeit- oder Ortstoleranz, geeigneten Marken, Bezugspunkt und digitalem Messverfahren | Toleranz erst nach Kenntnis der Kontrolle festgelegt |
| B. Drei eigene frühe Zeit-Ort-Paare derselben Fahrt, Zeitbasis, Ortsachse, begründete absolute Unsicherheit beider Größen in Zahlen | Nur die Unsicherheit der Position genannt |
| C. Rekonstruierbare Gerade, Abgleich mit den früheren Messungen einschließlich eines inneren Punkts, gerichtete Geschwindigkeit mit begründeter Stellenzahl | Gerade durch die äußeren Punkte ohne Prüfung am inneren Punkt |
| D. Vorher festgehaltene Prognose, plausible Änderung einer verwendeten Ablesung, Auswirkung und Prüfung an übrigen früheren Werten | Nur einen Punkt verändert, der in die Geradenwahl gar nicht eingeht |
| E. Zurückgehaltener vierter Wert derselben Fahrt, Differenz zur ursprünglichen Prognose, Eignung und Grenzen anhand beider Unsicherheitsbeiträge und der ursprünglichen Toleranz | Sicheres Ja trotz möglicher Überschreitung der Toleranz |

Jede Gegenabgabe verliert den jeweiligen Vierpunktteil. Höchstens 16/20 bei einer Schwelle von 17. Gleichwertige Belege können in der ganzen Abgabe stehen.

Bei fester Endmarke 3 m liefern die Punkte (1 s, 0 m), (2 s, 1 m), (3 s, 2 m) eine Prognose von 4,000 s. Für 2,996 statt 3,000 s folgen 3,994 s. Der innere Punkt läge zeitlich um 0,002 s versetzt. Bei einer Kontrolle von 4,090 ± 0,005 s ergibt sich mit der verschobenen Prognose eine mögliche Abweichung von 0,101 s. Für ±0,100 s ist ein begründet offenes Urteil angemessen. Ein sicheres Ja allein aufgrund der ursprünglichen Differenz von 0,090 s scheitert an E. Eine einzelne Variation ist keine garantierte Unsicherheitsgrenze.

Bei festen Zeiten ergeben 0,100, 0,500 und 0,900 m bei 0, 2 und 4 s für 6 s eine Prognose von 1,300 m. Mit 0,904 m bei 4 s folgen 0,502 m bei 2 s und 1,306 m bei 6 s. Bei ±5 mm Ortsunsicherheit ist die Änderung plausibel. Der Ort bei 6 s bleibt bis E verdeckt. Das Urteil erfolgt in Längeneinheiten.

**Abweichende reale Daten.** Eine ungleichmäßige Fahrt mit widersprechenden Messwerten, eine verfehlte Prognose oder eine umgekehrte Achsenrichtung sind zulässig. Alle Messungen bleiben sichtbar. Die vorläufige Gerade, Abweichungen und Grenzen der Aussage sind zu begründen. Auch eine kleine Wirkung der geänderten Ablesung zählt. Eine Textabgabe mit zwei Geradenpunkten ist möglich. Die eigene Messung benötigt ein Gerät und eine Fahrt oder ein vorab geführtes Protokoll. In einer Schlussnachricht bleibt die tatsächliche Reihenfolge eine Selbstauskunft.

## Grenzgeraden in Bremen

Die [Übung](../../../materials/physics/motion-limits.json) beginnt mit der Geraden genau zwischen zwei passenden Geraden. Dann begründen Lernende, warum jede Zwischensteigung möglich ist. In der Prüfung übertragen sie diesen Gedanken auf eine andere Messreihe.

`7837d03e-8ab8-5b59-bb0b-db4eb3f83e91` → `fb45c7a0-61e2-553b-aeac-5c815b1870b7`

SHA-256 `ebf6a526446ff3c544c1c074e1048db3027f9de0dea2d92f4c8af9fae0ccc99c`

| Unverzichtbare Leistung | Gegenabgabe bei sonst voller Leistung |
|---|---|
| A. Vier Messbereiche und daraus unabhängig von der Anzeige begründete Gerade mit Schätzung | Nur den Startort passend zur Anzeige gewählt |
| B. Erreichbare Untergrenze, Prüfung an allen vier Bereichen und Ausschluss flacherer Geraden | Beliebige zulässige Gerade mit 4,375 cm/s als flachste behauptet |
| C. Erreichbare Obergrenze, Prüfung an allen vier Bereichen und Ausschluss steilerer Geraden | Aus den äußeren Messungen allein 4,75 cm/s gefolgert |
| D. Möglicher Bereich mit Beleg für die Zwischenwerte, zutreffendes begründetes Urteil zur Anzeige und Grenze der Aussage zur Fahrt | Nur eine zulässige Gerade mit 4,4 cm/s für den angegebenen Bereich belegt |

Jede Gegenabgabe verliert den jeweiligen Dreipunktteil. Höchstens 9/12 bei einer Schwelle von 10. Die sechs paarweisen Schranken ergeben 4,25 cm/s aus 0 und 8 s und 4,5 cm/s aus 2 und 4 s. Die zugehörigen Ortsfolgen (11, 19,5, 28, 45) und (10, 19, 28, 46) cm treffen jeweils alle vier Bereiche. Jede Mischung mit einem festen Anteil bleibt durchgehend in den vier Bereichen. Damit sind sämtliche Zwischenwerte möglich. Bei 4,4 cm/s passt jeder Startort von 10,2 bis 10,4 cm. Weder der exakte Wert noch gleichförmige Fahrt zwischen den Messungen ist bewiesen. Gleichungen, Ortsfolgen oder beschriebene Randberührungen reichen im Chat. Eine grafisch mit passenden Berührungen abgelesene Untergrenze von etwa 4,3 cm/s gilt.

## Kontrolle der Fehlerregel

Wer 4,140 s als 4,040 s oder die Anzeige 4,4 als 4,6 cm/s in den Vergleich überträgt und dadurch die Eignung bejaht bzw. die Anzeige ausschließt, verfehlt E bzw. D. Das gilt auch bei einem Rechenfehler oder unbegründeter Sicherheit. Der auslösende Fehler wird nur dort gewertet. Ein einzelner Einheitenfehler bei eindeutiger Rechnung und weiterhin tragfähigem Urteil kostet 0,5 BE. Die zuvor gefundenen Umgehungen sind in beiden Sprachen geschlossen.
