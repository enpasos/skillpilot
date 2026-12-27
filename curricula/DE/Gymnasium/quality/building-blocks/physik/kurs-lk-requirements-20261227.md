# Vergleich der Anforderungsliste mit den Dokumenten: Physik, Leistungskurs der Oberstufe

Verglichen am 27. Dezember 2026 von Codex (Modell gpt-6.2-astra, hoher Denkaufwand), das weder die Liste noch den Kurs geschrieben hat. Es las den Text der Dokumente, alle Zeilen der Liste, die Lernziele dazu und die Abschlussaufgaben im Wortlaut. Gefragt war, ob eine Anforderung fehlt, ob eine Zeile etwas anderes sagt als das Dokument, ob wenigstens ein Lernziel die Leistung wirklich verlangt und ob ein Grund trägt.

Die Liste steht in `scripts/config/canonical-course-physik.requirements.json`. Für diesen Kurs zählen 236 Zeilen, davon 62 auf erhöhtem Niveau. 236 nennen Lernziele, 0 einen Grund.

## Quellen

- KMK: Bildungsstandards im Fach Physik für die Allgemeine Hochschulreife, Beschluss vom 18. Juni 2020, https://www.kmk.org/fileadmin/veroeffentlichungen_beschluesse/2020/2020_06_18-BildungsstandardsAHR_Physik.pdf (`curricula/DE/Gymnasium/input/KMK/physik_ahr_2020.pdf`)
- IQB: Gemeinsame Abituraufgabenpools der Länder, Physik, inhaltliche Vereinbarungen zur Gestaltung der Aufgaben, Stand 17. Januar 2022 (`curricula/DE/Gymnasium/input/KMK/iqb_N_inhaltliche_vereinbarungen_physik.pdf`)

## Ergebnis je Teil

### KMK-SE

31 Zeilen gelesen. Die 31 Zeilen erfassen alle Anforderungen von S 1 bis S 7 und E 1 bis E 11 sinngemäß und auf dem passenden Niveau. Für jede Zeile verlangt mindestens eines der zugeordneten Lernziele die jeweilige Leistung in der Übung oder in der Abschlussaufgabe. So fordert die Fahrversuchsübung eigene Aufnahmen und ein Protokoll der selbst abgelesenen Zeiten und Orte. Beim Fotoeffekt verlangt Teil A2 eine theoriegeleitete, experimentell prüfbare Vorhersage dazu, wie sich eine Verdopplung der Intensität auf Elektronenrate und maximale Bewegungsenergie auswirkt.

### KMK-KB

29 Zeilen gelesen. Die 29 Zeilen geben K 1 bis K 10 und B 1 bis B 8 vollständig und sinngemäß wieder. Der Dokumentabschnitt weist keine dieser Anforderungen ausschließlich dem erhöhten Niveau zu. Für jede Zeile verlangen die zugeordneten Lernziele die wesentliche Leistung in einer Übung oder Abschlussaufgabe. So ist bei K 1 die Übung erst mit dem Bericht über die eigene gedruckte und digitale Suche abgeschlossen, und bei B 5 müssen die Lernenden am Ofenvergleich zwei Mängel des Bewertungsverfahrens erläutern und jeweils eine Verbesserung nennen.

### KMK-INHALTE

50 Zeilen gelesen. Die 50 Zeilen decken die Inhalte beider Spalten in 2.6.1 bis 2.6.3 auf dem jeweils vorgesehenen Anforderungsniveau ab. Für jede Zeile lässt sich die verlangte Leistung an den zugeordneten Lernzielen und ihren Aufgaben belegen. So müssen die Lernenden beim Doppelspalt die weiße Mitte und die Farbfolge aus dem Gangunterschied erklären und beim Potenzialtopf anhand der Niveauabstände beurteilen, wo die Übertragung des Modells auf Wasserstoff scheitert.

### IQB-1

58 Zeilen gelesen. Die 58 Zeilen erfassen die Anforderungen der Abschnitte 1.1 bis 1.3 vollständig und ordnen sie dem jeweils vorgesehenen Niveau zu. Für jede Zeile lässt sich die geforderte Leistung in den zugeordneten Lernzielen, Übungen oder Abschlussaufgaben belegen. So verlangt bereits die grundlegende Übung zu IQB-1.1.18 ausdrücklich, die Einflüsse von Widerstand und Kapazität vom Laden auf das Entladen zu übertragen.

### IQB-2

37 Zeilen gelesen. Die 37 Zeilen decken die Anforderungen der Abschnitte 2.1 bis 2.3 auf dem jeweils vorgesehenen Niveau ab. Für jede Zeile ist die geforderte Leistung in den zugeordneten Lernzielen, Übungen oder Abschlussaufgaben belegt. Auch die auf Seite 6 fortgesetzte Anforderung ist vollständig erfasst: Am Einzelspalt und am Doppelspalt wenden die Lernenden die Kleinwinkelnäherung an und beurteilen anhand der jeweiligen Messgenauigkeit, ob sie ausreicht.

### IQB-3

31 Zeilen gelesen. Die 31 Zeilen decken die Anforderungen der Abschnitte 3.1 und 3.2 auf dem jeweils vorgesehenen Niveau ab. Für jede Zeile verlangen die zugeordneten Lernziele die wesentliche Leistung. So fordert die Übung zur Lokalität eine Erklärung in eigenen Worten, und Teil E der Nanodraht-Aufgabe verlangt eine zeichengenaue Beschreibung der Wellenfunktion anhand ihrer Randwerte, Knoten und Vorzeichen.

## Zeilen mit einem Grund

Keine.
