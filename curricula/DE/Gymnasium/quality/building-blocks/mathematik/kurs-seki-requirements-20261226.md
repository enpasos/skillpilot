# Vergleich der Anforderungsliste mit den Dokumenten: Mathematik, Klassen 5 bis 10

Verglichen am 26. Dezember 2026 von Codex (Modell gpt-6.2-astra, hoher Denkaufwand), das weder die Liste noch den Kurs geschrieben hat. Es las den Text der Dokumente, alle Zeilen der Liste, die Lernziele dazu und die Abschlussaufgaben im Wortlaut, dazu die Übungen. Gefragt war, ob eine Anforderung fehlt, ob eine Zeile etwas anderes sagt als das Dokument, ob wenigstens ein Lernziel die Leistung wirklich verlangt und ob ein Grund trägt.

Die Liste steht in `scripts/config/canonical-course-mathematik.requirements.json`. Für diesen Kurs zählen 133 Zeilen. 132 nennen Lernziele, 4 einen Grund.

## Quellen

- KMK: Bildungsstandards für das Fach Mathematik, Erster Schulabschluss und Mittlerer Schulabschluss, Fassung vom 23. Juni 2022 (`curricula/DE/Gymnasium/input/KMK/msa_mathe_2022.pdf`)

## Ergebnis je Teil

### P1-P4

38 Zeilen gelesen. Die 38 Zeilen erfassen alle Anforderungen des vorgelegten Auszugs auf der jeweils genannten Stufe. Auch die Rückschau auf das Finden einer Lösungsidee ist belegt: In der Übung zu e4b354d0 erklären die Lernenden, wie sie auf ihre erste Tabellenzeile kamen und woran sie die Richtung für das weitere Probieren erkannten. Die Hinweise zur mündlichen Kommunikation benennen zutreffend die Grenze der schriftlichen Prüfung im Chat.

- **MSA-P2.I.1** danach geändert; Lernziele vorher 8cb18560, 4a53a441 | dazu: Im Chat formulieren die Lernenden schriftlich oder, wenn sie die Spracheingabe nutzen, mündlich. Geprüft wird die schriftliche Fassung., jetzt 8cb18560, 4a53a441
- **MSA-P2.III.1** danach geändert; Lernziele vorher 487ec508, f84ea3d8 | dazu: Geprüft wird die schriftliche Darstellung. Der mündliche Vortrag vor einer Gruppe gehört in den Unterricht, denn der Kurs wird allein im Chat gelernt., jetzt 487ec508, f84ea3d8

### P4-P7

29 Zeilen gelesen. Die 29 Zeilen erfassen alle Anforderungen des vorgelegten Ausschnitts auf der jeweils passenden Stufe. Auch Teilanforderungen sind konkret belegt. So verlangt die Übung zu MSA-P6.III.1 ausdrücklich, das Einsetzen und das Wiederholen der Rechnung nach Zeitaufwand und Aussagekraft zu vergleichen. Für MSA-P7.II.2 trägt die Begründung, weil die Lernenden ihren nächsten Lernschritt selbst wählen und mit Lektion, Übung und Karten anhand der Rückmeldung weiterarbeiten.

- **MSA-P7.I.2** danach geändert; Lernziele vorher f52e9d72, 955c8fa3 | dazu: Digitale Lernumgebung ist im ganzen Kurs der Chat mit Lektion, Übung und Karten. Als Beispiel für Lernen mit Material zum Anfassen steht der Bau der Schachtel, als Beispiel für Lernen am Bildschirm das Ziehen im Geometrieprogramm., jetzt f52e9d72, 955c8fa3

### L1-L2

28 Zeilen gelesen. Die Liste deckt alle Anforderungen der MSA-Spalte für die beiden vorgelegten Leitideen ab. MSA-L2.7a bündelt den Werkzeugbezug aus drei Spiegelpunkten. Dazu gehören die Tabellenformeln für Beetumfang und Folienfläche, die Volumenrechnung in der Kerzenwerkstatt und die Prüfung des vom Taschenrechner angezeigten Winkels in der Bojenaufgabe. Auch die eigene Messung nach MSA-L2.6 ist belegt, denn in der Buchübung messen die Lernenden die dickste Stelle dreimal, recherchieren die Öffnungshöhe eines Briefkastens und beurteilen anhand beider Angaben, wie sicher das Buch hindurchpasst.

### L3

18 Zeilen gelesen. Alle Anforderungen der MSA-Spalte sind in der Liste enthalten. MSA-L3.14a bündelt den Einsatz digitaler Mathematikwerkzeuge, den das Dokument bei mehreren Tätigkeiten nennt. Auch das systematische Probieren in MSA-L3.08b ist konkret belegt: In der Schulfestübung bleibt bei 15 Tischen nur eine Anzahl frei, mit der die Lernenden die geforderte Platzzahl durch Probieren finden. Beim Dreisatz sollte die Liste die Einschränkung „gegebenenfalls“ übernehmen.

- **MSA-L3.07** danach geändert: „Sachprobleme mit linearen, proportionalen und antiproportionalen Zuordnungen lösen, auch mit Dreisatz.“ heißt jetzt „Realitätsnahe Probleme mit linearen, proportionalen und antiproportionalen Zuordnungen lösen, gegebenenfalls mit dem Dreisatz und auch mit digitalen Mathematikwerkzeugen.“
- Wortlaut bei **MSA-L3.07**: Die KMK nennt den Dreisatz mit „ggf. auch mit Hilfe des Dreisatzes“ als möglichen Lösungsweg. Die Zeile lässt „ggf.“ weg und verlangt damit ausdrücklich auch das Lösen mit dem Dreisatz. **Entscheidung:** Übernommen.

### L4-L5

20 Zeilen gelesen. Alle 20 Anforderungen der MSA-Spalte haben eine Entsprechung in der Liste. Bei MSA-L4.7 fehlt die Eingrenzung auf die ebene Geometrie. Für MSA-L5.10 enthält der Kurs bereits einen passenden Beleg außerhalb der Zuordnung. In Übung f63e01b5, Teil d, bestimmen die Lernenden in einer Mehrfeldertafel mit Zellformeln Anteile innerhalb vorgegebener Bezugsgruppen.

- **MSA-L4.7** danach geändert: „Geometrische Sätze, vor allem Pythagoras, Thales, Ähnlichkeit und Trigonometrie, beim Konstruieren, Rechnen, Begründen und Beweisen anwenden, auch digital.“ heißt jetzt „Sätze der ebenen Geometrie, vor allem den Satz des Pythagoras, den Satz des Thales, Ähnlichkeitsbeziehungen und trigonometrische Beziehungen, beim Konstruieren, Rechnen, Begründen und Beweisen anwenden, auch mit digitalen Mathematikwerkzeugen.“
- **MSA-L5.10** danach geändert; Lernziele vorher 2a1158e5, 5ab17678, 6bf1f69b, jetzt 2a1158e5, 5ab17678, 6bf1f69b, f63e01b5
- Wortlaut bei **MSA-L4.7**: „Geometrische Sätze“ lässt offen, aus welchem Gebiet die Sätze stammen. Das Dokument beschränkt die Anforderung ausdrücklich auf „Sätze der ebenen Geometrie“. **Entscheidung:** Übernommen.
- Nicht ganz getragen bei **MSA-L5.10**: Das Bestimmen einer Wahrscheinlichkeit aus dem Versuchsmodell mit digitaler Hilfe ist in den drei genannten Lernzielen nicht belegt. 2a1158e5 verlangt die Rechnung mit Pfadregeln, 5ab17678 das Auszählen gleich wahrscheinlicher Ergebnisse. Bei 6bf1f69b liefert das Programm Versuchszahlen und Gewinnhäufigkeiten. Aus 515 Gewinnen in 5 000 Durchgängen gewinnen die Lernenden einen Schätzwert. Eine digitale Rechnung mit den Wahrscheinlichkeiten des Modells kommt dabei nicht vor. **Entscheidung:** Das Lernziel f63e01b5 steht jetzt in der Zeile. Seine Übung verlangt in Teil d, aus einer Mehrfeldertafel mit Zellformeln Anteile zu bestimmen.

## Zeilen mit einem Grund

- **MSA-P2.I.1** Einfache mathematische Sachverhalte mündlich und schriftlich mit eigenen Worten und mit Fachbegriffen formulieren. Im Chat formulieren die Lernenden schriftlich oder, wenn sie die Spracheingabe nutzen, mündlich. Geprüft wird die schriftliche Fassung. Dazu Lernziele.
- **MSA-P2.III.1** Komplexe mathematische Sachverhalte sachgerecht mündlich vortragen und schriftlich darstellen. Geprüft wird die schriftliche Darstellung. Der mündliche Vortrag vor einer Gruppe gehört in den Unterricht, denn der Kurs wird allein im Chat gelernt. Dazu Lernziele.
- **MSA-P7.I.2** Analoge und digitale Lernumgebungen nutzen, um Mathematik zu lernen. Digitale Lernumgebung ist im ganzen Kurs der Chat mit Lektion, Übung und Karten. Als Beispiel für Lernen mit Material zum Anfassen steht der Bau der Schachtel, als Beispiel für Lernen am Bildschirm das Ziehen im Geometrieprogramm. Dazu Lernziele.
- **MSA-P7.II.2** Weitere mathematikspezifische Medien zum selbstgesteuerten Lernen und Anwenden von Mathematik nutzen. So arbeitet der ganze Kurs: Die Lernenden wählen, was sie als Nächstes lernen, erfahren nach jeder Übung und jeder Aufgabe, was noch fehlt, und arbeiten mit Lektion, Übung und Karten daran weiter, bis es sitzt. Das ist die Arbeitsweise und kein eigenes Lernziel, deshalb steht hier keines. Ob jemand ein Medium begründet auswählt, prüfen MSA-P7.II.5 und MSA-P7.III.3.
