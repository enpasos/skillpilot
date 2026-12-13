# Lineare Algebra im Coach-Chat · lokaler Durchlauf vom 13. Dezember 2026

Der [ausführbare Integrationstest](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1LinearAlgebraWalkthroughIntegrationTest.java) öffnet je ein neues H2-Lernkonto für die manuelle Zielwahl und den AutoPilot. Die Lernenden beginnen mit konfiguriertem Kurs und leerem Lernstand. Der Test verwendet die veröffentlichten Claude-MCP-Toolhandler und echte Sitzungscapabilities. Der Testtreiber übernimmt die Lernendenentscheidungen und die Bewertungsrolle. Beide Läufe erreichen das vom Backend gemeldete Kursende mit 190 von 190 Zielen.

| Stelle im Lernweg | Geprüfte Beobachtung je Konto |
|---|---|
| Einstieg und Fortsetzung | Erstes Ziel ist die Kursöffnung. Die 21 Orientierungen der Kurshierarchie, alle 114 Verständnisziele und alle 36 Aufgaben kommen vor. Bereits aktive Ziele werden weiterbearbeitet. Bei manueller Wahl wird ein angebotenes Ziel gesetzt. Bei eingeschaltetem AutoPilot folgt der Test der vom Backend markierten Wahl. Im Durchlauf erfolgt jeder Lernschritt über die Chattools. |
| Erarbeitung | Der aktive Chatkontext gibt den deutschen Zieltext der Katalogausgabe einschließlich der durchgerechneten Beispiele aus. Der Abgleich berücksichtigt die mathematischen Trennzeichen des Chats. Für jede Aufgabe liefert der Kontext zunächst die Aufgabenstellung. Die Musterlösung und das Bewertungsraster werden anschließend über das Auswertungstool abgerufen. |
| Pause und Wiederaufnahme | Vor jeder der 36 Aufgabenauswertungen verlässt der Test die Sitzung und beginnt mit demselben Konto eine neue authentifizierte Sitzung. Derselbe aktive Aufgabentext ist wieder verfügbar. Das entspricht einer Gesprächspause vor der Abgabe. |
| Noch offene Leistung | Eine Bewertung unter der Bestehensgrenze erzeugt keinen bestandenen Aufgabennachweis. Der Antworttext der Schnittstelle fordert eine Rückmeldung zu Punkten, Bewertung und Lösung und bietet einen erneuten Versuch an. Dieselbe Aufgabe bleibt aktiv. Bei einer normalen ungenügenden Antwort meldet der Coach das Ergebnis ohne Schreibversuch. Der Test prüft zusätzlich die Zurückweisung einer irrtümlich abgesendeten Untergrenzenbuchung. |
| Nachgeholte Leistung | Das Erreichen der veröffentlichten Bestehensgrenze beim nächsten Versuch erzeugt genau einen Nachweis mit tatsächlicher Punktzahl, Bestehensgrenze und Materialfingerprint. Der Test liest den neuen Kontext und geht zum nächsten erreichbaren Ziel. |
| Karten | Zuerst werden fällige Karten über das veröffentlichte Übungsangebot bearbeitet. Danach bittet die Testperson ausdrücklich um die bereits mögliche Kartenprüfung am selben Tag und nutzt die dafür veröffentlichte Aktion. Alle 117 Karten-IDs werden genau einmal erfolgreich verifiziert. Die separaten Kartenprüfungen unten vergleichen zusätzlich die Herkunft beider Sprachen. |

Der SHA-256-Wert der für den Lauf kopierten 211 Zielknoten und 38 Deckdateien lautet `18548874697f52fecd6ece2b7d9ff924464cc957b63a5cb1941b9a1de376258d`. Berechnet wurde er über `goals` als UTF-8-JSON mit aufsteigender Schlüsselreihenfolge, unverändertem Unicode und ohne Leerzeichen zwischen Elementen (`json.dumps` mit `sort_keys=True, ensure_ascii=False, separators=(',', ':')`). Danach wurden für jede alphabetisch nach Dateinamen sortierte Deckdatei ein Nullbyte, der UTF-8-Dateiname, ein Nullbyte und die unveränderten Dateibytes angehängt. Eine Änderung an den Lernzielen, Prüfungen, Zuordnungen oder Decks erfordert eine neue Ausführung.

Der separat ausgeführte `CourseQualityProfileServiceTest` ermittelt für die zugehörige vollständige Ausgabe einschließlich der lokalen Bilddaten die Materialbindung `sha256:f9e98c5030bc6b09f4eabd9f9b5614e9c081bbf9ccaf8ab5d262071837d22add`. Der Chatdurchlauf selbst prüft den ausgelieferten Lehrtext und die Aufgaben.

## Zwei konkrete Rückmeldungen zu unvollständigen Abgaben

Bei **U0** beantwortet die Testperson die ersten drei Aufgaben vollständig und lässt Aufgabe 4 leer. Das Raster gibt für Koordinaten, Verschiebungen und Linearkombinationen je 3 Punkte. Ohne die drei Schritte des Skalarprodukts bleiben 9 von 12 Punkten bei einer Bestehensgrenze von 10. Eine fachliche Rückmeldung aus diesem Befund lautet „Du hast Koordinaten, Verschiebungen und Linearkombinationen richtig bestimmt. Du erreichst 9 von 12 Punkten. Für das Skalarprodukt fehlt dein Rechenweg. Welche drei Produkte entstehen, wenn du die entsprechenden Komponenten von p und q paarst?“ Die freigegebene Referenz nennt die Beiträge 2, −3 und −10 mit Summe −11. Die Rückfrage lässt die Rechnung offen.

Bei **U14** werden alle Rechenschritte zur Pseudoinversen anerkannt. Die sieben Schritte zur Signalkompression fehlen vollständig. Das aktuelle Raster lässt 14 von 20 Punkten zu, die Bestehensgrenze liegt bei 17. Passendes Feedback lautet „Du hast die Pseudoinversen und ihre Anwendungen richtig bearbeitet. Du erreichst 14 von 20 Punkten. Offen bleibt die Entscheidung, welche Signalanteile du behältst und welchen Rekonstruktionsfehler du damit erhältst. Wie würdest du die beiden Kandidaten vergleichen?“ Die Berechnung verwendet die Schrittkennungen des tatsächlich freigegebenen Rasters. In beiden Fällen lässt der Test den anschließenden Versuch an der Schwelle bestehen. Der gespeicherte Eintrag belegt das Bestehen der jeweiligen Aufgabe. Welche einzelnen Teilschritte die Testperson beim zweiten Versuch beherrscht, geht aus der allein gespeicherten Punktsumme nicht hervor.

Diese beiden Formulierungen sind ausgearbeitete Beispiele. Die reproduzierbare Prüfung beobachtet den vom Connector ausgegebenen Auftrag zur Rückmeldung, das freigegebene Lösungsmaterial, die fachlich begründete Punktegrenze und den gespeicherten Zustand. Eine generierte Antwort eines Sprachmodells im Claude- oder ChatGPT-Client sowie ein Gespräch mit einem Menschen bedürfen einer eigenen Beobachtung. Die menschliche Kursabnahme bleibt ein gesonderter Nachweis.

## Kartenausgaben und gespeicherter Lernstand

Für jedes der 19 Deckpaare löst der Backend-Ressourcendienst beide Quellen auf. Reihenfolge, IDs und zugeordnete Verständnisziele stimmen überein, Vorder- und Rückseiten liegen für jede Karte vor. `getClientState` liefert bei fehlenden Herkünften die gesperrten Karten, bei vollständiger Mastery die Freigabe. Der Test lässt nacheinander jede einzelne Herkunft je Deck weg. So werden auch alle Kombinationen mit genau einem fehlenden Ursprung bei mehrfach gebundenen Karten geprüft. Im Kurs sind sämtliche 117 Karten zählbar.

Ein zusätzliches künstliches H2-Altprofil speichert für die sechs früheren Karten jedes der fünf erweiterten Decks U2, U3, U6, U7 und U11 den bestandenen Abruf, Übungsdaten, Fälligkeiten und Zeitstempel. In den früheren Sechsergruppen sind damit alle Karten verifiziert. Beim Lesen mit der neuen Ausgabe bleiben diese gespeicherten Werte vollständig erhalten. Jede neue Karte hat noch keinen Eintrag, der aktuelle Deckstand entspricht sechs von sieben. Der Test konstruiert dafür einen historischen Kartenstand. Echte Nutzerkonten und frühere Ergebnisse von Teilprüfungen werden in diesem Test nicht verwendet.

## Wiederholen

Von `backend/` aus mit dem JDK des Projekts ausführen:

```bash
./gradlew test -PbackendTestPartition=assessment --tests '*ClaudeV1LinearAlgebraWalkthroughIntegrationTest'
```

Die Klasse ist mit vier Testfällen in der [Assessment-Partition](../../../../../../backend/backend-assessment-tests.tsv) registriert. Der isolierte Abschlusslauf in dieser Partition bestand alle vier Fälle ohne Überspringen in 1 Minute 26 Sekunden. Der XML-Bericht erfüllt die Erwartung von vier Fällen aus der CI-Auswahlliste; die übrigen Klassen der Partition gehören zum regulären CI-Lauf. Der Test kopiert den aktuellen Kurskatalog, das Manifest und alle Deckausgaben zu Beginn in ein temporäres Verzeichnis. So bleibt die geprüfte Edition während der beiden vollständigen Lernläufe fest. Es werden weder Anmeldedaten noch ein externer Dienst benötigt.
