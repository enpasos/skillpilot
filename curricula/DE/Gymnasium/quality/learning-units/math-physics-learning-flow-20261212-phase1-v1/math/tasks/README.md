# D3 und D7 · Zwei Prüfungen der E-Phase

Zwei falsche Lösungsschlüssel und Lücken in der Bewertung sind korrigiert. Die Aufgaben zu Wachstum und zur Höhe einer Gondel behalten ihre bisherigen Zielbezüge. In 80 der 100 Mathematiksichten bleiben beide Aufgaben reguläre Ziele. Die Auswertung vergleicht die redaktionelle Zuordnung mit der Projektion für Lernende. Sie misst keinen Lernerfolg.

Die fachliche Grundlage bilden [E.4 und E.5 im hessischen Kerncurriculum, Seite 33](https://github.com/enpasos/skillpilot/blob/c724778f9b8758ca575b3f7d7a25ede5df78ec0d/curricula/DE/Gymnasium/input/HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf#page=33). Beide Aufgaben, die konkreten Zahlen und das Raster sind redaktionell gestaltet. Die 80 Angebote ergeben sich aus dem jeweiligen Katalog.

## D3 · Wachstum mit und ohne Kapazitätsgrenze

Bei `c87597fd` geben 500 und 980 Anmeldungen im Abstand von vier Stunden den Faktor 1,96 vor. Das erste Modell erreicht 2000 nach rund 8,24017 Stunden. Ein striktes Überschreiten in kontinuierlicher Zeit hat keinen ersten Zeitpunkt. Bei stündlicher Beobachtung liegt der Wert nach neun Stunden erstmals darüber. Die Verdopplungszeit beträgt rund 4,12009 Stunden. Die bisherigen Werte 8,22 und 4,11 sind falsch.

Der Vergleich mit einer Veranstaltung mit 1500 Plätzen macht begrenztes Wachstum prüfbar. Die 1000 und 520 noch freien Plätze ergeben den Vierstundenfaktor 0,52. Nach acht Stunden prognostiziert das zweite Modell 1229,6 Anmeldungen. Eine Verdopplung von 980 auf 1960 ist hier unmöglich.

Die unabhängige KI-Prüfung fand im ersten Entwurf eine Antwort, die mit 17 Punkten bestanden hätte, obwohl der eigene Ansatz zur Restkapazität fehlte. Das endgültige Raster verlangt den aus beiden Restbeständen entwickelten exponentiellen Ansatz und den begründeten Vergleich. Auch eine gleichwertige Rechnung mit dem Vierstundenfaktor zählt. Die erneute Gegenprobe ergibt für die unvollständige Antwort höchstens 15 Punkte.

## D7 · Offener Zeitbereich am Riesenrad

Bei `3b1f0646` liegt die Gondel im ersten Umlauf genau zwischen rund 10,90334 und 19,09666 Sekunden oberhalb von 20 Metern. Die exakten Grenzen liegen symmetrisch zum Maximum bei 15 Sekunden. Die frühere obere Grenze von 29,10 Sekunden ist falsch. Dort ist die Gondel nur knapp sechs Meter hoch.

Teil 4 verlangt die Herleitung mit beiden Lösungszweigen am Einheitskreis. Ein bloßes Paar gerundeter Zahlen reicht dafür nicht aus. Bei 10,901 Sekunden liegt die Gondel noch unterhalb der Grenze. Die erneute sprachliche Prüfung bestätigt auch die Ergänzung der E-Phase in der englischen Zielbeschreibung.

## Bewertung, alte Ergebnisse und Nachweise

Die vier Teile jeder Aufgabe zählen jeweils fünf Punkte. Die neue Bestehensgrenze liegt bei 16 von 20 Punkten. Wer eine Kernleistung auslässt, erreicht höchstens 15. Ein kleiner Rechen-, Vorzeichen-, Rundungs-, Einheiten- oder Beschriftungsfehler bei erkennbarem Verständnis kostet einmalig höchstens einen halben Punkt. Die Beurteilung einer Kernleistung erfolgt anhand des Rasters. Ein Punktestand allein zeigt keine einzelne Teilleistung.

Frühere Ergebnisse bleiben mit der damaligen Grenze von 10 Punkten bestehen. Sie liefern keinen Beleg dafür, dass die neue Aufgabe gelöst wurde. Die Prüfungsschritte behalten ihre IDs. Die Voraussetzungen und die ausgewiesenen Zielbezüge bleiben gleich. Die 41 fachlichen Vorbereitungen bei D3 und die 55 bei D7 enthalten alle fünf Zielbezüge. Die [J10-Berichtigung](erratum-j10.md) erläutert einen weiteren Rechenfehler der alten Sek-I-Aufgabe. Die historische Fassung bleibt unverändert und ausgeschlossen.

Die [Prüfprotokolle](task-correction.successor.actual.json) verbinden die ersten und überarbeiteten Entwürfe mit den Nachrechnungen, Gegenbeispielen und Fassungen. Die Prüfung des Textes und des Rasters erfolgte durch eine vom Entwurf getrennte KI. Eine Erprobung mit Lernenden steht aus. Die [Katalogänderung](catalog-delta.actual.json) enthält die früheren Aufgaben für die Wiederherstellung des Vorgängers im Generator. Für D7 endet die frühere Übertragung aus dem V9-Register. Beide aktuellen Aufgaben sind unmittelbar an ihren semantischen Eintrag gebunden. Das eingefrorene Register bleibt unverändert.

Der [lokale Test](check.mts) prüft in beiden Sprachen die rechnerischen Ergebnisse sowie die Bindungen der Fassungen und die tatsächlichen Angebote. Vom Projektstamm aus läuft er mit dem folgenden Befehl.

~~~sh
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/math/tasks/check.mts
~~~
