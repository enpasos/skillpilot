# Demoaufnahme für den ChatGPT-Eintrag von SkillPilot Coach

Die Aufnahmevorbereitung ist automatisierbar; eine echte Aufnahme in ChatGPT
und die abschließende menschliche Freigabe bleiben eigene Nachweise.
Das historische Video für 1.0.0 wird weder überschrieben noch wiederverwendet.

Der Kandidat **1.2.3** läuft in der Produktion und ist seit dem 21. Dezember
2026 in der Git-Beta. Hostabnahme und Aufnahme stehen aus. Bei der letzten
Portalbeobachtung am 4. Dezember lag dort ein Entwurf für 1.2.1.

## Weg für 1.2.3: ChatGPT Desktop

Abnahme und Aufnahme finden in der Desktop-App statt. Laut
[OpenAI-Hilfe](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)
(gelesen am 22. Dezember 2026) lassen sich eigene MCP-Server nur in ChatGPT im
Web mit Business, Enterprise oder Edu verbinden, mobil gar nicht. Ein solches
Konto gibt es für SkillPilot nicht. In der Desktop-App ist das vollständige
Plugin über den Marketplace installierbar.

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
   Nachricht einfügen und ab hier aufnehmen. Die weiteren Nachrichten stehen in
   `review-cases.json`.
4. Eine Rückfrage vor dem Speichern zulassen und im Bild lassen.
5. Danach „Beispielprofil löschen“ wählen. Die sichtbare Lernsession ist damit
   unbrauchbar.

Seitenleiste, Kontoname und fremde Chats gehören nicht ins Bild. Web und
Mobilgerät bleiben bis zur Veröffentlichung im Verzeichnis ungeprüft; die
Abnahme in der Desktop-App belegt sie nicht. Für die Freigabe gilt der letzte
Abschnitt dieser Seite.

## Zurückgestellt: automatische Aufnahme im Browser

Die folgenden Abschnitte bis zur Freigabe gelten erst, wenn ein Webchat mit
Schreibzugriff zur Verfügung steht. Die Beispieldaten legt dieser Aufnahmelauf
selbst an und löscht sie wieder.

### Inhalt

Sechs Kapitel zeigen ausschließlich ChatGPT im Webbrowser:

| Kapitel | Sichtbarer Nachweis |
| --- | --- |
| P1 | Englische Sitzung im Kurs zur linearen Algebra starten. „Start Linear Algebra“ ist bereits aktiv. Nach der gesonderten Abschlussbestätigung den Wechsel zu „Start the vector refresher“ zeigen. |
| P2 | In einer neuen deutschen Sitzung den Einstieg in die Mathematik-Oberstufe mit persönlicher Rückfrage und Lernzielbild zeigen. |
| P3 | Mit Fokus auf „Impuls und Stöße“ und ausgeschaltetem AutoPilot den Einstieg „Zwei Gleiter vor dem Zusammenstoß“ und danach „Einzelimpulse und Gesamtimpuls auf einer Geraden bestimmen“ abschließen. Die eine freigegebene Karte aufdecken, mit „Gewusst“ bewerten und anschließend die Kartenprüfung mit getrennter Abschlussbestätigung zeigen. |
| P4 | Abgabe einer Prüfungsantwort und vollständige Bewertung |
| P5 | Ohne aktives Ziel in der hessischen Mathematikansicht die „Einführungsphase“ als übergeordneten Fokus für „E.1 Funktionen und ihre Darstellung“ anzeigen lassen und erst nach Zustimmung dorthin wechseln. |
| D1 | Gemeinsamer Tagesplan für Mathematik und Physik, Weiterlernen und ausdrücklicher Fachwechsel |

Der reguläre SkillPilot-Knopf „Lernen mit ChatGPT starten“ öffnet die
Desktop-App. Im Browser zeigt die Aufnahme deshalb den manuellen Weg: Sie
startet in SkillPilot, öffnet „Der Chat öffnet sich nicht?“, liest dort die
vollständige Startnachricht und setzt sie unverändert in einen neuen Webchat
ein. Vor dem Absenden prüft der Recorder, dass beide Texte übereinstimmen. Den
Link in die Desktop-App unterdrückt er. Die kurzlebige Lernsession in der
Nachricht ist im Video zu sehen; sie endet spätestens nach 24 Stunden, und ihre
Lernperson wird nach dem Lauf gelöscht. Die Startseite nennt dabei weiterhin
ChatGPT Desktop und sagt, dass Browser und Mobil-App noch nicht bestätigt sind.
Vor der Aufnahme ist zu entscheiden, ob das im Video so stehen darf.

Die Vorlage steht seit dem 22. Dezember 2026 auf 1.2.3. Ein Test bindet die
Nachrichten der Lernperson in P1 bis P5 an die Falldatei `review-cases.json`.
An diesem Tag lief der SkillPilot-Teil aller sechs Kapitel ohne sichtbaren
Browser gegen die Produktion, bis zur gelesenen Startnachricht. Dabei zeigten
sich ein umbenannter Startknopf und ein geändertes Format des Lernplans für D1;
beides ist angepasst. Kein Schritt in ChatGPT ist erprobt. Am echten Client
bleiben zu prüfen:

- Eingabefeld, Stopp-Knopf, Kontoknopf und Antworttext werden gefunden.
- Der Webchat ruft den Coach allein durch die Startnachricht auf. Muss er
  vorher ausgewählt werden, braucht die Vorlage dafür einen eigenen Schritt.
- Eine Rückfrage vor dem Speichern kennt die Vorlage nicht. Erscheint sie,
  braucht jede Speicherung einen Schritt zum Zulassen.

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
   einer frisch gestarteten Lernsitzung wieder sichtbar ist. OpenAI
   nennt dafür nur Business, Enterprise und Edu.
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

Danach genügt die Rückmeldung: „Browserprofil und private Datei sind bereit“
sowie deren lokale Pfade und der nicht geheime deployed Commit. Den Schlüssel
oder Zugangsdaten selbst bitte nicht mitteilen.

### Automatischer Ablauf nach dieser Übergabe

- `review-preflight` prüft Werkzeuge, Profilkopie und den erreichbaren
  ChatGPT-Editor. Er sendet keine Nachricht und nutzt keine kostenpflichtige
  OpenAI-API. Er beweist noch nicht, dass das richtige Plugin aktiv ist.
  Offene Testlernstände eines früher abgebrochenen Laufs werden zuvor gelöscht.
- `review-build` erstellt frische, wegwerfbare Testlernstände über die normalen
  Web-APIs. Die aufgezeichnete Weboberfläche erzeugt jeweils die Lernsession.
  Erst deren unveränderte Startnachricht wird an ChatGPT gesendet. Die
  Aufnahmevorlage enthält die sechs Kapitel der Tabelle oben. P1 läuft auf
  Englisch und nimmt auch die Nutzungsbedingungen an.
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
  sichtbar. Aufgezeichnete kurzlebige Sitzungen sind nach Cleanup unbrauchbar.
- Nur das freigegebene MP4 erhält eine **neue öffentliche, content-addressierte
  HTTPS-URL**. Anonymen Download und SHA-256 prüfen. Rohaufnahmen, Screenshots,
  Traces und Manifest bleiben privat. Eine schwer zu erratende URL ist kein
  Zugriffsschutz.
- Veröffentlichung und Eintragung im Portal erfolgen erst mit ausdrücklicher
  Freigabe. Ein erfolgreicher lokaler Build ist keine Einreichung oder Annahme.

OpenAI verlangt für eine Remote-MCP-Einreichung eine Demo-URL, die die
Hauptanwendungsfälle und Tools auf den zugesagten Plattformen zeigt:
[offizielle Hinweise zur finalen Einreichung](https://developers.openai.com/plugins/deploy/submission-errors#final-directory-submission).
