# Demoaufnahme für den ChatGPT-Eintrag von SkillPilot Coach

Die Aufnahmevorbereitung ist automatisierbar; eine echte Aufnahme in ChatGPT
und die abschließende menschliche Freigabe bleiben eigene Nachweise.
Das historische Video für 1.0.0 wird weder überschrieben noch wiederverwendet.

Die Git-Beta enthält seit dem 21. Dezember 2026 **1.2.3**. Für die Aufnahme
gelten die aktuellen Fassungen von P1 und P3 vom 1. Januar 2027. Hostabnahme und
Aufnahme stehen aus.

## Aufnahme für 1.2.3

Die Desktop-App mit der Git-Beta ist der bisherige Aufnahmeweg. Im Browser
lässt sich inzwischen das persönliche Plugin „SkillPilot Coach“ mit der
registrierten App verwenden. Diese Verbindung eignet sich für eine Probe.
Vor einer Aufnahme für das Verzeichnis müssen die verwendete Paketfassung,
die direkte MCP-Verbindung und die gezeigten Funktionen belegt sein.
Ein gleichlautender Name im Eingabefeld reicht dafür nicht aus.

OpenAI verlangt ein Video, das die Testfälle und die Funktionen zeigt
([Einreichung](https://developers.openai.com/plugins/deploy/submission)). Eine
vorgeschriebene Oberfläche war in den gelesenen Seiten nicht zu finden; der
Hinweis im Portal ist beim Eintragen noch einmal zu lesen. Gezeigt werden die
fünf positiven Fälle P1 bis P5:

1. Unter `/review` mit dem [Prüf-Login](review-login.md) anmelden. Die Anmeldung
   wird nicht aufgenommen.
2. Den Fall vorbereiten, „Lernen starten“ wählen und die Startnachricht
   kopieren.
3. In ChatGPT Desktop einen neuen Chat mit SkillPilot Coach öffnen, die ganze
   Nachricht einfügen. Erst aufnehmen, wenn der Starttext auch nach dem Senden
   zuverlässig verdeckt ist. Die weiteren Nachrichten stehen in
   `review-cases.json`.
4. Eine Rückfrage vor dem Speichern zulassen und im Bild lassen.
5. Danach „Beispielprofil löschen“ wählen. Die Löschung prüfen.

Seitenleiste, Kontoname, Sitzungskennung und fremde Chats gehören nicht ins
Bild. Die Aufnahme belegt nur den gezeigten Client. Für das Handy und
Live gibt es einen [eigenen Test](openai-plugin-v1-release.md#mobile-live).
Für die Freigabe gilt der letzte Abschnitt dieser Seite.

## Browserprobe mit geschützter Übergabe

Der Recorder ist für ein eigenes Chromium-Profil vorbereitet. Die Anmeldung
in Firefox wird dabei nicht verwendet. Das Einfügen, die Prüfung der Auswahl
und die Masken sind lokal an einem künstlichen Editor ohne Netzwerk getestet.
Die Bedienung im echten ChatGPT-Webclient bleibt zu prüfen. Der Aufnahmelauf
legt die Beispieldaten selbst an und löscht sie anschließend.

### Inhalt

Sechs Kapitel zeigen ausschließlich ChatGPT im Webbrowser:

| Kapitel | Sichtbarer Nachweis |
| --- | --- |
| P1 | Englische Sitzung im Kurs zur linearen Algebra starten. „Start Linear Algebra“ ist bereits aktiv. Nach der gesonderten Abschlussbestätigung den Wechsel zu „Read and write vector components“ zeigen. |
| P2 | In einer neuen deutschen Sitzung den Einstieg in die Mathematik-Oberstufe mit persönlicher Rückfrage und Lernzielbild zeigen. |
| P3 | Mit Fokus auf „Impuls und Stöße“ und ausgeschaltetem AutoPilot den Einstieg „Zwei Gleiter vor dem Zusammenstoß“ und danach „Einzelimpulse und Gesamtimpuls auf einer Geraden bestimmen“ abschließen. Die Karte aufdecken und mit „Gewusst“ bewerten. Zeigen, dass keine Karte mehr fällig ist. Noch am selben Tag um die Prüfung bitten. Der Coach erklärt, warum sie frühestens morgen möglich ist. |
| P4 | Abgabe einer Prüfungsantwort und vollständige Bewertung |
| P5 | Ohne aktives Ziel in der hessischen Mathematikansicht die „Einführungsphase“ als übergeordneten Fokus für „E.1 Funktionen und ihre Darstellung“ anzeigen lassen und erst nach Zustimmung dorthin wechseln. |
| D1 | Gemeinsamer Tagesplan für Mathematik und Physik, Weiterlernen und ausdrücklicher Fachwechsel |

Der erste Durchlauf setzt einen sauberen SkillPilot-Tab voraus. P1 öffnet
das vorbereitete Beispiel über die vorhandene ID. P2 bis P5 und D1 wechseln
im selben Tab über „Ändern“ zur nächsten ID. Die Kurskarten müssen vor dem
Start zum Beispiel passen. Der Recorder unterdrückt den Link zur Desktop-App
und liest den Starttext aus dem verdeckten Feld der manuellen Übergabe.

Für P1 zeigten zwei Modellproben am 1. Januar im Antworttext und im danach
gelesenen Lernstand „Read and write vector components“. Die ältere Angabe
„Start the vector refresher“ ist überholt. Die Proben hatten Fehler beim
Folgeabruf und gelten nicht als Hostabnahme. Im
[persönlichen Plugin](../qa-ci/openai-portal-cases-on-production.md#web-20270101)
wechselte der Coach zu früh zum Folgeziel. Vor der Aufnahme nach dem Ausrollen
der geänderten Anweisung prüfen, ob „Start Linear Algebra“ bis zur gesonderten
Bestätigung aktiv bleibt. Vor der letzten Antwort der
Lernperson verlangt die Vorlage eine sichtbare Rückfrage. Ein Hinweis auf
vorzeitiges Speichern oder das nächste Ziel stoppt die Aufnahme. Ob sich
der Lernstand tatsächlich geändert hat, bleibt gesondert zu prüfen.

Vor der ersten Nachricht bleibt der Chat verdeckt. Der Recorder verlangt
einen leeren Chat, den Kontoknopf und genau eine Auswahl „SkillPilot Coach“.
Er nutzt die vorhandene Auswahl oder sucht sie mit `@SkillPilot Coach`.
Er behält die Auswahl beim Einfügen bei und vergleicht den Nachrichtentext
und die private Sitzungskennung unmittelbar vor dem Absenden nochmals.
Erst wenn sich die verdeckte erste Nachricht im Chat zuordnen lässt, gibt
er die Unterhaltung für die Aufnahme frei. Der Editor, die Startnachricht,
die Seitenleiste und der Kontoknopf bleiben verdeckt. Von den Eingaben der
Lernperson dürfen nur die in der Vorlage enthaltenen Folgefragen erscheinen.

Am echten Client sind die Erkennung der Auswahl, der sichtbaren Antwort und
der Bedienelemente sowie die Masken über alle Übergänge hinweg zu überprüfen.
Bei unerwarteten Dialogen oder einer fehlenden Auswahl die Probe abbrechen.
Die Nutzungsbedingungen, die Altersabfrage und etwaige Speicherfreigaben
erfordern eine Entscheidung der aufnehmenden Person.

Bei der Probe für P3 den Titel des eingebetteten Kartenfensters am tatsächlichen
ChatGPT-Client prüfen. Der Aufnahmelauf muss „Antwort zeigen“ und „Gewusst“
in der sichtbaren Karte betätigen können. Vor einem Schreibzugriff die
tatsächliche Hostabfrage festhalten, falls sie erscheint. In einem eigenen
Versuch die Freigabe abbrechen und prüfen, ob der Coach korrekt sagt, dass
nichts gespeichert wurde, und auf den Wunsch nach einem neuen Versuch wartet.
Für Desktop, Web und ein echtes Mobilgerät jeweils erfassen, ob auch die
Bewertung im Kartenfenster gespeichert wird.

Das letzte Kapitel zeigt die Abläufe D1/D3 aus der aktuellen Testsuite sowie
das Weiterlernen am aktiven Planziel. Es belegt nicht den separaten D2-Sonderfall
„kein aktives Ziel vorhanden“: Der normale WebGUI-Start kann bereits ein Ziel
setzen. Für diesen Sonderfall bleibt der eigene Testnachweis erforderlich.
Die Demo ersetzt weder die vollständige Testsuite noch die manuelle
Hostabnahme. Der Sprecher darf nur tatsächlich sichtbares Verhalten erklären.
Fehlende Widgets, falsche Ergebnisse oder ein nicht vollzogener Fachwechsel
werden nicht durch Sprechertext kaschiert. KI-Sprache wird als solche benannt.

### Einmalige Vorbereitung

1. Auf dem Aufnahme-Rechner ein **eigenes Chromium-Profil** für die Demo nutzen,
   nicht das alltägliche Browserprofil. Persönliche Daten und fremde Chats
   gehören nicht in dieses Profil.
2. Darin bei ChatGPT anmelden und die für den Webtest eingerichtete Verbindung
   auswählen. Vor der Aufnahme am Wegwerf-Lernstand prüfen, ob die
   Coach-Anweisungen geladen sind, der Abschluss gespeichert wird und er in
   einer frisch gestarteten Lernsitzung wieder sichtbar ist.
   OpenAI beschreibt den lokalen Marketplace als Testweg für das vollständige
   Desktop-Plugin. [Web-Berechtigungen](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)
   · [Plugin-Test](https://developers.openai.com/plugins/deploy/connect-chatgpt#test-the-complete-plugin)
3. Alle Fenster dieses Profils schließen. Profil und API-Key ausschließlich
   lokal in der privaten `skillpilot-review.json` hinterlegen; nichts davon in
   Chat, Git, Shell-Befehle oder Video kopieren. Datei mit Modus `0600`,
   Profilverzeichnis mit `0700`; genaue Form und Befehle stehen in der
   [Aufnahmeanleitung](https://github.com/enpasos/skillpilot/blob/main/tools/demo-video/README.md#skillpilot-openai-review-demo).
4. Den vollständigen **deployed `serverBuild`-Commit** bereithalten.
   Der lokale HEAD allein beweist keinen Deploymentstand.

### Ablauf der Browserprobe

- `review-preflight` prüft Werkzeuge, Profilkopie und den erreichbaren
  ChatGPT-Editor. Er sendet keine Nachricht und nutzt keine kostenpflichtige
  OpenAI-API. Er beweist noch nicht, dass das richtige Plugin aktiv ist.
  Offene Testlernstände eines früher abgebrochenen Laufs werden zuvor gelöscht.
- `review-build` erstellt frische, wegwerfbare Testlernstände über die normalen
  Web-APIs. Die aufgezeichnete Weboberfläche erzeugt jeweils die Lernsession.
  Erst deren unveränderte Startnachricht wird an ChatGPT gesendet. Die
  Aufnahmevorlage enthält die sechs Kapitel der Tabelle oben. P1 läuft auf
  Englisch und wartet auf die Entscheidung zu den Nutzungsbedingungen.
- Die Pipeline zeichnet den echten Browser auf, maskiert geschützte Angaben,
  prüft sichtbare Ergebnisse und erstellt englischen Sprechertext, Untertitel
  und MP4. Sprechertext und Sprachausgabe verbrauchen API-Guthaben.
- Testlernstände und die private Profilkopie werden bereinigt. Ein fertiges
  Manifest wird erst nach erfolgreichem Abschluss und Cleanup freigegeben.

Eine abgelaufene Anmeldung, geänderte ChatGPT-Oberfläche oder Sicherheitsabfrage
führt zu einem Stopp und gegebenenfalls einer manuellen Anpassung, nicht zu
einem Umgehungsversuch. API-Testdialoge und nachgebaute Oberflächen dürfen
nicht als echte ChatGPT-Aufnahme ausgegeben werden.

## Freigabe vor Veröffentlichung

- Aktueller deployed Commit, aktueller Plugin-Entwurf und alle gezeigten Abläufe
  sind nachvollziehbar zugeordnet.
- Video vollständig ansehen: lesbare Widgets, richtige Zahlen, tatsächliche
  Fortsetzung/Fachwechsel, passende Untertitel und wahrheitsgemäßer Sprechertext.
- Keine Kontodaten, dauerhaften Lernenden-IDs, OAuth-Daten oder Tool-Capabilities
  sichtbar. Auch die kurzlebige Sitzung und der gesamte Starttext müssen in
  jedem Bild verdeckt sein. Das Löschen des Beispielprofils ersetzt diese Prüfung nicht.
- Nur das freigegebene MP4 erhält eine **neue öffentliche, content-addressierte
  HTTPS-URL**. Anonymen Download und SHA-256 prüfen. Rohaufnahmen, Screenshots,
  Traces und Manifest bleiben privat. Eine schwer zu erratende URL ist kein
  Zugriffsschutz.
- Veröffentlichung und Eintragung im Portal erfolgen erst mit ausdrücklicher
  Freigabe. Ein erfolgreicher lokaler Build ist keine Einreichung oder Annahme.

OpenAI verlangt für eine Remote-MCP-Einreichung eine Demo-URL, die die
Hauptanwendungsfälle und Tools auf den zugesagten Plattformen zeigt:
[offizielle Hinweise zur finalen Einreichung](https://developers.openai.com/plugins/deploy/submission-errors#final-directory-submission).
