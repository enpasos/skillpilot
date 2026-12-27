# Vergleich der Anforderungsliste mit den Dokumenten: Mathematik, Leistungskurs der Oberstufe

Verglichen am 26. Dezember 2026 von Codex (Modell gpt-6.2-astra, hoher Denkaufwand), das weder die Liste noch den Kurs geschrieben hat. Es las den Text der Dokumente, alle Zeilen der Liste, die Lernziele dazu und die Abschlussaufgaben im Wortlaut. Gefragt war, ob eine Anforderung fehlt, ob eine Zeile etwas anderes sagt als das Dokument, ob wenigstens ein Lernziel die Leistung wirklich verlangt und ob ein Grund trägt.

Die Liste steht in `scripts/config/canonical-course-mathematik.requirements.json`. Für diesen Kurs zählen 177 Zeilen, davon 26 auf erhöhtem Niveau. 177 nennen Lernziele, 5 einen Grund.

## Quellen

- KMK: Bildungsstandards im Fach Mathematik für die Allgemeine Hochschulreife, Beschluss vom 18. Oktober 2012, https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2012/2012_10_18-Bildungsstandards-Mathe-Abi.pdf (`curricula/DE/Gymnasium/input/KMK/mathe_ahr_2012.pdf`)
- IQB: Gemeinsame Abituraufgabenpools der Länder, Mathematik, inhaltliche Vereinbarungen zur Gestaltung der Aufgaben, Stand 17. Januar 2022 (`curricula/DE/Gymnasium/input/KMK/iqb_M_inhaltliche_vereinbarungen.pdf`)

## Ergebnis je Teil

### K1-K3

23 Zeilen gelesen. Die 23 Zeilen decken die Anforderungen des Auszugs ab. Bei K1 legt eine Zeile die Form des Verständnisnachweises enger fest, bei K2 ordnet eine Zeile das Ausführen eines Lösungswegs zu eng dem Anforderungsbereich II zu. Die zugeordneten Lernziele tragen die verlangten Leistungen. Alle Zeilen nennen Lernziele.

- **KMK-K1.0b** danach geändert: „Eine vorgegebene mathematische Aussage verstehen, mit eigenen Worten erläutern und beurteilen, was unter ihren Voraussetzungen gilt.“ heißt jetzt „Eine vorgegebene mathematische Aussage verstehen und beurteilen, ob sie unter den angegebenen Voraussetzungen gilt.“
- **KMK-K2.II.01** danach geändert: „Zu einem Problem einen Lösungsweg finden, etwa über mehrere geplante Schritte, und ihn bis zum Ergebnis ausführen.“ heißt jetzt „Zu einem Problem einen Lösungsweg finden, etwa mit einem mehrschrittigen Vorgehen, das einer Strategie folgt.“
- **KMK-K2.0b** danach geändert: „Auf der Suche nach einem Lösungsweg ein heuristisches Prinzip gezielt auswählen und anwenden.“ heißt jetzt „Auf der Suche nach einem Lösungsweg ein heuristisches Prinzip gezielt auswählen und anwenden und den gefundenen Weg ausführen.“
- Wortlaut bei **KMK-K1.0b**: Die Zeile verlangt das Erläutern in eigenen Worten als eigenen Schritt. Das Dokument verlangt, eine gegebene mathematische Aussage zu verstehen und zu bewerten. Eine Wiedergabe in eigenen Worten ist eine mögliche Form, das Verständnis zu zeigen. **Entscheidung:** Übernommen.
- Wortlaut bei **KMK-K2.II.01**: Für Anforderungsbereich II verlangt das Dokument, einen Lösungsweg zu finden. Mit „bis zum Ergebnis ausführen“ macht die Zeile eine zusätzliche Leistung für diesen Bereich verbindlich. Das Ausführen geeigneter Lösungswege steht in der allgemeinen Beschreibung von K2. **Entscheidung:** Übernommen. Das Ausführen steht jetzt in der allgemeinen Zeile KMK-K2.0b.

### K4-K6

23 Zeilen gelesen. Die 23 Zeilen erfassen alle Anforderungen des Auszugs im jeweiligen Anforderungsbereich. Für jede Zeile lässt sich die geforderte Leistung an mindestens einem zugeordneten Lernziel und einer Abschlussaufgabe belegen. So verlangt die Schwimmbadaufgabe in Teil E, Breite und gefärbte Höhe der Streifen gemeinsam zu deuten, um die Mehrheitsbehauptung zu prüfen. Die Kurvenkartenaufgabe verlangt in Teil E sowohl die Wiedergabe des Beweisgedankens in eigenen Worten als auch den begründeten Vergleich und die Berichtigung fremder Aussagen.

### L1-L2

28 Zeilen gelesen. Die 28 Zeilen decken die Anforderungen beider Leitideen auf den angegebenen Niveaus ab. Für die Wahl eines Lösungsverfahrens verlangt Teil C der Messvorrichtung ausdrücklich, einen günstigen Weg zu wählen, ihn auszuführen und ihn an den gegebenen Gleichungen mit einem anderen Einstieg zu vergleichen. Auch der Abstand zweier Punkte ist erfasst: Als räumliche Streckenlänge wird er bereits auf grundlegendem Niveau in Teil B des Seilparcours mit dem Skalarprodukt bestimmt.

### L3-L4

38 Zeilen gelesen. Die 38 Zeilen decken die Anforderungen des vorgelegten Ausschnitts auf dem jeweils vorgesehenen Niveau ab. Für jede Zeile tragen die zugeordneten Lernziele die verlangte Leistung. So verlangt „Zwei Profile durch die Düne“ beide Richtungen des graphischen Ableitens, und „Reicht die Farbe für den Auftrag?“ prüft, wie aus der vorzeichenbehafteten Bestandsänderung und dem Anfangsbestand die Endmenge entsteht.

### L5

15 Zeilen gelesen. Die 15 Zeilen erfassen alle sechs gemeinsamen Anforderungen und alle vier zusätzlichen Anforderungen des erhöhten Niveaus. Jede Zeile wird durch die ihr zugeordneten Lernziele fachlich getragen. Bei der Punktetrommel zeigt sich die Nutzung von Simulationen auch in der Textabgabe: Die Lernenden vergleichen zwei vorgegebene Läufe anhand relativer Häufigkeiten und prüfen an einer Gewinnchance, was ein längerer Lauf über das Modell aussagt.

### IQB

50 Zeilen gelesen. Die Liste erfasst alle im vorgelegten Pooldokument vorausgesetzten Leistungen auf dem jeweils genannten Niveau. Die Geometriezeilen entsprechen der Alternative A2. Die zugeordneten Lernziele und der Wortlaut der Abschlussaufgaben tragen alle 50 Zeilen, auch dort, wo es auf das konkrete Verfahren ankommt. So verlangt „Zeitmarken beim Bahnlauf“, Teil C, sowohl das Ablesen beider Parameter aus dem Dichteterm als auch das Ansetzen der benötigten Wahrscheinlichkeiten mit der gegebenen Dichte und passenden Grenzen.

## Zeilen mit einem Grund

- **KMK-L4.01b** Bei umgekehrter Proportionalität ein Kehrwertmodell nutzen. Gelehrt und geprüft in Klasse 8 im Baustein „Umgekehrte Proportionalität und Hyperbeln“. Die Oberstufe baut darauf auf. Dazu Lernziele.
- **IQB-2.05b** Aus Verschiebungen, Streckungen und Spiegelungen des Kehrwertgraphen die Lage seiner Äste folgern. Gelehrt und geprüft in Klasse 8 im Baustein „Umgekehrte Proportionalität und Hyperbeln“. Die Oberstufe baut darauf auf. Dazu Lernziele.
- **IQB-2.05c** Achsenschnittpunkte einfacher verschobener Hyperbeln bestimmen. Gelehrt und geprüft in Klasse 8 im Baustein „Definitionslücken und Nullstellen von Bruchfunktionen“. Die Oberstufe baut darauf auf. Dazu Lernziele.
- **IQB-2.05d** Kehrwertbeziehungen in einfachen Sachaufgaben nutzen. Gelehrt und geprüft in Klasse 8 im Baustein „Umgekehrte Proportionalität und Hyperbeln“. Die Oberstufe baut darauf auf. Dazu Lernziele.
- **IQB-1.E1** Biquadratische Gleichungen lösen. Gelehrt und geprüft in Klasse 10 im Baustein „Gleichungen durch Substitution vereinfachen“. Die Oberstufe baut darauf auf. Dazu Lernziele.
