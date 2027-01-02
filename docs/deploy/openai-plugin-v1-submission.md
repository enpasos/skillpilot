# SkillPilot Coach: OpenAI-Submission-Dossier

**1. Januar 2027** · **Plugin** `skillpilot-coach` · **Lokaler Paketkandidat** `1.2.3` · **Runtime Contract Major** `1`

**Im Portal ist 1.2.3 als Entwurf gespeichert. Einreichung und Veröffentlichung stehen aus.**
Am 1. Januar ersetzte das ZIP für 1.2.3
den Entwurf 1.2.1 im [OpenAI-Portal](https://platform.openai.com/plugins).
Die Desktop-Beta im Git-Marketplace ist seit dem 21. Dezember bei 1.2.3.

<a id="portal-check-123"></a>
## Portalprüfung vom 1. Januar 2027

- OpenAI meldete für Metadaten und Skill keine Befunde. Der erste MCP-Scan
  verlangte eine erneute OAuth-Autorisierung. Danach war die Domain verifiziert
  und beide Scans um 17:29:45 und 18:03:46 Uhr Berliner Zeit waren ohne Befund.
  Nach der Korrektur von P1 wurde das ZIP erneut hochgeladen. Die
  Serveranweisungen und die 16 Werkzeuge stimmten mit der Vorlage überein. Verglichen
  wurden Namen, Titel, Beschreibungen, Ein- und Ausgabeschemas, Annotationen,
  Berechtigungen und Verweise auf die Komponenten.
- Das Portal zeigte alle fünf positiven und drei negativen Szenarien aus dem
  ZIP. Bei den positiven Fällen stimmten auch die erwarteten Werkzeuge und
  Ergebnisse. Die einzelnen Nutzertexte waren dort nicht separat sichtbar.
  Alle unterstützten Länder sind ausgewählt. Der Entwurf zeigt als Entwickler
  „enpasos“. Vor der Einreichung die Zuordnung zur verifizierten Firma
  „enpasos GmbH“ kontrollieren.
- Die [Anmeldeseite](https://skillpilot.com/review) und die englische Anleitung
  blieben nach erneutem Öffnen gespeichert. Im Portal fehlen noch Benutzername
  und Passwort des Prüfzugangs sowie ein aktuelles Demovideo. Den Videolink
  als `demoRecording` in `portal-metadata.json` ergänzen und das vollständige ZIP erneut prüfen
  und hochladen. Danach die gespeicherten Angaben nochmals kontrollieren.

Das zuletzt hochgeladene ZIP hat die SHA-256-Prüfsumme
`98dba03c81821709746a2a87e64c6be39718a3d3c5d848d6aaf26b3d8b4dee58`.
P1 verlangt jetzt auch das Bild zum tatsächlichen Folgeziel „Read and write
vector components“. Die Prüfung mit diesem Paket über die direkte MCP-Verbindung
in ChatGPT, auf dem Handy und in Voice steht aus.

Im [Webtest des persönlichen Plugins](../qa-ci/openai-portal-cases-on-production.md#web-20270101)
blieb P2 bis zur ausdrücklichen Zustimmung offen. In P1 speicherte der Coach
schon nach der Bitte, weiterzugehen. Die geänderte Anweisung für Einstiege ist
lokal getestet. P1 und P2 nach dem Ausrollen erneut im Chat und anhand des
gespeicherten Lernstands prüfen.

## Bisherige Entscheidungen und Prüfungen

Am 8. Dezember 2026 hat der Product Owner für 1.2.3 die Texte für das Listing
und die Skill-Auswahl, die acht Portalfälle (P1–P5 und N1–N3) sowie die
deutschen und englischen Formulierungen für Datenschutz und Nutzungsbedingungen
freigegeben. Die vier Ergänzungen zur Tätigkeit sind zurückgestellt. In ChatGPT
beginnt die Frist von 365 Tagen mit dem erfolgreichen Lesen des Lernstands
erneut. Claude v1 und die Gemini-Beta erfassen den Sitzungsstart und lassen
den Zeitstempel bei diesem Lesezugriff unverändert. Er hat am selben Tag für
eine Regel in allen Lanes entschieden: Jeder erfolgreiche Coach-Aufruf lässt
die Frist neu beginnen. Solange Anthropic den Connector prüft, ändert sich in
der Claude-Lane nichts. Die Angleichung des Claude-Connectors und der
Gemini-Beta wird deshalb nach der Entscheidung von Anthropic gebaut, und die
vier Ergänzungen gehen mit deren Deployment online, zusammen mit dem
freigegebenen Aktualisierungssatz der Kurzfassung der Nutzungsbedingungen
(„Diese Fassung erläutert, wann die Nutzung des Coaches die Inaktivitätsfrist
neu beginnen lässt.“). Die Einreichung bei OpenAI wartet nicht darauf. Die
Änderungen zum Verzeichnis gelten erst, sobald SkillPilot Coach im
öffentlichen Verzeichnis von OpenAI zu sehen ist (Schritt 8).

Am selben Tag hat er den Zugangsweg für die prüfende Person gewählt: ein
Prüf-Login auf skillpilot.com in der kleinen Form. Der Server prüft
Benutzername und Passwort, die Seite bereitet für den gewählten Fall im
Browser der prüfenden Person eine frische Beispiel-Lernperson vor, mit den
eigenen Aufrufen der Web-App, und die prüfende Person wählt **Lernen starten**
selbst. Der Zugang war an diesem Tag lokal implementiert; die Einrichtung auf dem Produktionsserver folgte am 9. Dezember 2026 (unten). Er hat außerdem auf der
OpenAI-Plattform nachgesehen und berichtet, was sie zeigt: Die
Unternehmensverifizierung der Organisation ist bestätigt, der Entwurf nennt
als Entwickler „enpasos GmbH“, und das eine Projekt der Organisation hat
globale Datenresidenz. Das sind seine Beobachtungen, keine aufgezeichneten
Nachweise.

Am 8. Dezember 2026 hat er keine Einschränkung der Länder festgelegt; das
Paket nennt keine Länderliste. Die Produktion läuft seit dem Nachmittag
dieses Tages auf Commit `cdad75d6851c` (gelesen aus
`https://skillpilot.com/version.json`). Er enthält das Backend für 1.2.3 und
noch nicht das Prüf-Login.

Am 9. Dezember 2026 hat der Product Owner den Prüfzugang auf dem
Produktionsserver eingerichtet, der auf Commit `3afb98816b6a` lief: Das
Betriebsprogramm gab `configured` aus, und nach dem Neustart lautete der von
außen gelesene Status `on`. Seine Anmeldeprüfung mit den Zugangsdaten
(`verify openai`) ist hier nicht festgehalten. Am selben Tag liefen zwei
automatische Prüfungen gegen die Produktion, mit synthetischen
Beispiel-Lernpersonen, die wieder gelöscht wurden
([OpenAI-Portalfälle auf der Produktion](../qa-ci/openai-portal-cases-on-production.md)).
Die eigene Beispiel-Logik der Prüfseite hat die Beispiele für P1 bis P5
vorbereitet, wiederholt, erneuert und gelöscht. Danach hat ein echtes Modell
die acht Portalfälle über die Codex CLI durchgespielt, mit den
Coach-Anweisungen des Einreichungs-ZIP (SHA-256
`92695ee709306def5326eb8989937710e0148a8b4332a33d4022f6d3b328687d`), und in
jedem Fall die Werkzeugaufrufe der Falldatei in deren Reihenfolge gemacht.
Das ist ein Modell-Replay (Ebene 3 in Abschnitt 6): Es zeigt nichts
Sichtbares, überspringt die Kartenbewertung in P3 und installiert kein
Plugin; die Abnahme im echten ChatGPT-Client bleibt offen.

Bei seiner Prüfung von P2 im ChatGPT-Client fand der Product Owner an diesem
Tag das Lernbild in Ordnung, und er sah, dass der Coach den Ausblick der
Orientierung als Lernpfade zur Auswahl vorstellte. Er entschied, dass eine
Orientierung zeigt, worum es in einer Einheit geht, und keine Richtung
festlegt (Entscheidung am Anfang von `AGENTS.md`). Mit dieser Regel haben
sich der Skill und die Coaching-Regeln des Kandidaten geändert, das
Einreichungs-ZIP ist deshalb ein neues, SHA-256
`c1724de7f14fcf454b399b482c46ff0d02f8897f4507b0779397f97be026e2d4`. Die
Paketprüfungen sind darauf erneut gelaufen. Die acht Portalfälle des
Vormittags wurden mit dem vorherigen ZIP gespielt. Mit dem neuen ZIP hat ein
echtes Modell am selben Tag P1 und P2 über die Codex CLI gegen die Produktion
gespielt, auf der noch das vorherige Backend lief: Beide bestanden mit den
Werkzeugaufrufen der Falldatei, und in P2 schrieb der Coach „Drei spannende
Themenbereiche erwarten dich“. Alle acht werden erneut gespielt, sobald auf der Produktion
das Backend mit demselben Wortlaut läuft.

Am Abend hat der Product Owner P3 im ChatGPT-Desktop-Client gegen die
Produktion gespielt (sein Bericht mit Bildschirmfotos und eingefügtem Text,
seine Beobachtung und kein aufgezeichneter Nachweis). Im Client war das
Plugin 1.2.2 aus dem Git-Marketplace installiert, der Lauf ist deshalb keine
Host-Abnahme von 1.2.3. Die Lernkarte erschien als Komponente mit „Im Blick
behalten“, die Rückseite zeigte gesetzte Formeln, seine Bewertung „Gewusst“
wurde übernommen („Heute noch: 0 von 1“), und die Kartenprüfung wurde nach
seiner Abschlussnachricht gespeichert. Er hat zwei Punkte gemeldet, beide
sind im Kandidaten korrigiert:

- Auf Nachricht 4 des Falls, „Danke, ich habe keine Fragen mehr. Weiter
  bitte.“, hat der Coach den Einstieg gespeichert und sofort das angebotene
  nächste Lernziel mit einer eigenen Aufgabe begonnen, wie es die Regel für
  ein bloßes „weiter“ vorsieht. Der Fall erwartet an dieser Nachricht nur
  den Abschluss des Einstiegs. Er hat die neue Nachricht „Danke, ich habe
  keine Fragen mehr. Bitte schließe den Einstieg ab.“ freigegeben. Der
  Falltext gehört zum Manifest im ZIP, das ZIP ist deshalb ein neues, SHA-256
  `2c55fa8d9aff4d3a8d974027f24622e46c829eef80f668598e7cfdf9f998a08c`. Die
  Paketprüfungen sind darauf erneut gelaufen. Damit hat ein echtes Modell P3
  dreimal über die Codex CLI gegen die Produktion gespielt, mit dem
  Denkaufwand, den sein Client anzeigte (mittel): Jedes Mal bestand dieser
  Schritt aus dem Lesen des Kontexts und dem Speichern des Abschlusses und
  aus nichts weiter, und der Fall bestand.
- Neben einer Formel auf der Karte stand ein kleiner senkrechter Rollbalken.
  Die Lernkarten-Komponente schneidet den senkrechten Überlauf einer Formel
  jetzt ab; ein Browser macht aus diesem Überlauf einen Rollbalken, sobald
  die Formel seitlich rollen darf. Die Karte des Falls wurde vorher und
  nachher in Chromium mit dem eigenen Renderer und Stil der Komponente
  dargestellt: Der Rollbalken ist weg, von der Formel ist nichts
  abgeschnitten, und eine Formel, die breiter ist als die Karte, rollt
  weiterhin seitlich. Die geänderte Komponente ist eine neue
  inhaltsadressierte Ressource (`sha256-e964084ba771…`), ihre Vorgängerin wird
  weiter Byte für Byte ausgeliefert, und der veröffentlichte
  Vertrags-Fingerabdruck lautet jetzt `130a03a82665…`. Das ZIP enthält weder
  die Komponente noch den Vertrag und bleibt von dieser Korrektur
  unverändert. Sein Blick auf die korrigierte Karte im Client folgt nach dem
  Deployment.

Seit dem späten Abend des 9. Dezember 2026 läuft auf der Produktion Commit
`5c9616d3043b` (gelesen aus `https://skillpilot.com/version.json`). Er
enthält die Orientierungsregel, die korrigierte Lernkarte und den geänderten
Fall. Darauf hat die Beispielprüfung für P1 bis P5 bestanden, und ein echtes
Modell hat alle acht Fälle über die Codex CLI mit dem oben genannten ZIP und
mittlerem Denkaufwand gespielt. Sieben bestanden in der Werkzeugreihenfolge
der Falldatei. In P4 enthielt die erste Belegbestätigung des Modells einen
falsch abgeschriebenen Wert; zwei Zeichen des einmaligen Belegwerts fehlten.
Der Server antwortete mit einem Konflikt, der Coach las den Kontext einmal
neu und bestätigte, und der Fall lief weiter durch die Prüfung, ihre
Bewertung und das Speichern. Das Werkzeug zählt jeden Aufruf, der nicht
gelang, und meldete P4 deshalb als nicht bestanden; erneut gespielt bestand
P4 in der Werkzeugreihenfolge der Falldatei. In P2 schrieb der Coach „In der
Oberstufe erwarten dich drei spannende Themenbereiche“ und nach dem
Abschluss, die Orientierung sei abgeschlossen und gespeichert; er nannte
keinen Pfad, keine Richtung und keine gespeicherte Wahl. Das ist ein
Modell-Replay und keine Host-Abnahme. Offen: der Blick des Product Owners
auf eine Orientierung im ChatGPT-Client und in Claude und auf die korrigierte
Karte.

Aufbewahrung, wie der Server sie am 8. Dezember 2026 zeigte, nach einer nur
lesenden Ausgabe, die der Product Owner eingefügt hat; das ist seine
Beobachtung und kein aufgezeichneter Nachweis:

- Datenbank-Dumps werden täglich entfernt, sobald sie 31 Tage alt sind. Diese
  Löschung hat er am selben Tag eingerichtet
  ([Datenbank-Backup](deployment.de.md#datenbank-backup)).
- Das Zugriffs- und das Fehlerprotokoll von nginx behalten zehn tägliche
  Rotationen.
- Das PostgreSQL-Protokoll behält sieben Wochentagsdateien und protokolliert
  keine Anweisungen.
- Das Protokoll des Backends im Systemjournal hat keine zeitliche Grenze. Sein
  ältester Eintrag stammt vom 16. Oktober 2026.

Der Product Owner hat am Abend des 8. Dezember 2026 entschieden:

- Das Systemjournal erhält eine zeitliche Grenze von 30 Tagen für die ganze
  Maschine. Der Schritt ist für ihn vorbereitet und noch nicht ausgeführt.
- Die Altersgrenze der ChatGPT-Spur ist die von OpenAI: mindestens 13 Jahre
  oder das höhere Mindestalter des Landes der Lernperson, unter 18 mit der
  Erlaubnis eines Elternteils oder einer erziehungsberechtigten Person. Der
  ChatGPT-Start fragt das bereits ab. Ein Absatz in den Nutzungsbedingungen
  folgt mit deren nächster Version.
- Die Datenschutzerklärung nennt die Aufbewahrungsfristen der Sicherungskopien
  und Protokolle und beschreibt den Prüfzugang. Sie geht vor der Einreichung
  online.
- Enthält das Zugriffsprotokoll von nginx die ID einer Lernperson im Pfad der
  Anfrage, wird die Zugriffsprotokollierung für `/api/ui/learners/`
  abgeschaltet.
- Die Frist der Snapshots des Hosters, falls es welche gibt, kommt in den Text
  zur Aufbewahrung.
- Hostabnahme und Demoaufnahme folgen auf die Korrektur der
  Karteikarten-Komponente (Pull Request #440).

Die Datenschutzerklärung mit den Aufbewahrungsfristen und dem Prüfzugang steht
seit einem Deployment nach dem 9. Dezember 2026 online, also vor ihrer
Freigabe. Der Product Owner hat ihren Wortlaut am 21. Dezember 2026
freigegeben. Am selben Tag wurde das Systemjournal auf 30 Tage begrenzt, und
seine älteren Einträge wurden gelöscht. Damit gilt ihre Frist für das
Protokoll der Anwendung. Seit diesem Tag hält das Zugriffsprotokoll von nginx
keine Anfrage mehr fest, deren Pfad die ID einer Lernperson trägt.

Am 22. Dezember 2026 spielte der Fall-Runner alle acht Portalfälle auf dem
Produktionscommit `ccbe3dfddc11` mit dem unveränderten ZIP, und alle acht
bestanden
([Ergebnisse](../qa-ci/openai-portal-cases-on-production.md#results-of-22-december-2026)).
Am selben Tag wurde die [Aufnahmevorlage](openai-plugin-v1-demo-video.md) auf
1.2.3 und auf den damaligen Start in SkillPilot gebracht.

Seit dem 27. Dezember 2026 darf eine gerade freigegebene Karte frühestens
am folgenden Kalendertag in Berlin geprüft werden. Der Entwurf vom 1. Januar
2027 passt P3 und die Aufnahmevorlage daran an. Die acht Ergebnisse vom
22. Dezember beziehen sich auf das frühere ZIP. Vor der Einreichung die Fälle
mit der neuen Fassung erneut durchspielen. Die Installationsdateien der
Git-Beta 1.2.3 bleiben unverändert.

Offen sind die Frage, ob der Kundenbereich des Hosters von Hand angelegte
Snapshots zeigt (eine Sicherung des Servers ist nicht gebucht), die Freigabe
des Wortlauts zum Alter durch den Product Owner und die rechtlichen
Bestätigungen im Portal. Der Prüf-Login ist ausgerollt, eingerichtet und
eingeschaltet; die Anmeldeprobe des Product Owners mit den Zugangsdaten ist
hier nicht festgehalten. Die [Portalprüfung](#portal-check-123) deckt nur
die dort sichtbaren Angaben und automatischen Prüfungen ab.

Der dauerhafte Name ist **SkillPilot Coach**; der exakte MCP-Endpunkt ist
`https://mcp-openai.skillpilot.com/mcp`. Identität und Endpunkt bleiben über
künftige Paket-Major-Versionen erhalten. Paket-SemVer und Runtime-Vertrag sind
unabhängig. Der [Cutover- und Deployment-Ablauf](openai-stable-origin.md)
beschreibt den separat auszuführenden Rollout. Jeder Lernstart verwendet eine
frische WebGUI-Startnachricht in einem neuen Chat.

Das frühere Plugin `skillpilot-coach-v1` hat getrennte historische Nachweise:
Git **1.1.2** wurde für die Desktop-Beta veröffentlicht; Portal **1.0.0** wurde
abgelehnt. Dessen Export nennt keine konkrete Ablehnungsbegründung oder
Reviewer-Traces. Diese Veröffentlichungen, Snapshots und Aufnahmen bleiben
unverändert. Sie belegen weder die Bereitstellung des neuen Endpunkts noch die
Hostabnahme des neuen Plugins. Siehe
[Review-Historie](openai-plugin-v1-review-freeze.md).

Für dauerhafte Verhaltensprüfungen vor und nach der Einreichung siehe
[automatische API-Dialogregression](../qa-ci/openai-dialog-regression.md).
Sie ergänzt die manuelle ChatGPT-Abnahme und ersetzt keine Host-Evidenz.

Dieses Dossier und die erzeugten JSON-Dateien sind **keine Portal-Abgabe**.
Credentials und rechtliche Attestierungen bleiben ausschließlich im
angemeldeten Portalprozess. Die öffentliche OAuth-Konfiguration steht in
`.mcp.json`; private Zugangsdaten gehören nie ins ZIP. Länderfreigaben werden
hier nicht gesetzt. Kein lokaler Befehl
bestätigt eine externe Einreichung, Veröffentlichung oder Abnahme.

## 1. Verbindliche Quellen

Unter `ai/openai plugin/skillpilot-coach/` liegen:

| Quelle | Bedeutung |
| --- | --- |
| `.codex-plugin/plugin.json` | aktuelle Version, Listing, Rechtstext-URLs und Starter Prompt |
| `.mcp.json` | öffentlicher MCP-Endpunkt, OAuth-URLs für Autorisierung und Token sowie CIMD-Clientmodus |
| `submission/portal-metadata.json` | öffentlicher Supportlink, optional eine ausdrücklich versionsgebundene aktuelle Demo und noch notwendige manuelle Schritte |
| `submission/review-cases.json` | Fixtures, wörtliche Benutzer-Turns, vollständige Musterantworten, Toolregeln, sichtbare Ergebnisse und ausführbare Testzuordnung |
| `submission/annotation-justifications.json` | Begründung jeder Annotation pro Werkzeug für die Prüfung im Portal |
| `release-notes/<Version>.md` | aktuelle, unverändert als Veröffentlichungshinweise übernommene Versionsbeschreibung |

Der frisch erzeugte Export unter
`contracts/drafts/openai/skillpilot-coach/<Version>-SNAPSHOT/contract/contract.json`
liefert Tools, Schemas, Annotationen, Metadaten und UI-Ressourcen.
`scripts/openai_plugin_submission.mjs` erzeugt deterministisch:

- `submission/generated/portal-draft.json`: nicht geheime, am beobachteten
  Portalexport orientierte Angaben mit fünf positiven und drei negativen Fällen;
- `submission/generated/preparation.json`: Quellhashes, Ressourcenbindungen,
  Starter Prompts, interne Fälle, Begründungen der Annotationen und offene Abnahme-/Portalschritte.
- `submission/generated/acceptance-guide.md`: vollständige Abnahmeanleitung
  mit Ausgangsdaten, geordneten Turns und Prüfkriterien für alle 19 Fälle;
- `submission/generated/trace-template.json`: leere Vorlage ohne beobachtete
  Ereignisse oder Freigaben; sie kann unverändert keine Abnahme bestehen.
- `submission/generated/submission-plugin.json`: Manifest für das offizielle
  Codex-ZIP mit `extensions.com.openai.review` und `.publication`;
- `submission/generated/submission-package.json`: ZIP-Hash, Hashes der neun
  enthaltenen Dateien und ihrer Quellen sowie ausdrücklich offene Nachweise.

`package` schreibt zusätzlich ein tatsächlich lesbares, reproduzierbares
`skillpilot-coach-<Version>-submission.zip` nach `tmp/openai-submission/`
oder in das gewählte `--out-dir`. Das ZIP enthält die acht erlaubten Installationsdateien,
darunter `assets/LISTING-ICON.md` mit den Lizenzhinweisen für Feather und
Lucide, sowie die Repository-`LICENSE`. Nur das enthaltene Manifest wird für den Upload um die
Reviewfälle und Veröffentlichungshinweise erweitert. Die übrigen acht
Dateien behalten ihre exakten Quellbytes. Der Bericht unterscheidet
Quell- und ZIP-Manifesthash. Unbekannte Dateien, Arbeitsunterlagen, echte
Sessionwerte und Zugangsdaten werden nicht als Archivinput übernommen.
Der bestehende TAR-Snapshot und die Git-Installationspakete behalten ihre
eigenen Aufgaben und werden durch diesen Export nicht überschrieben.

Das ZIP verwendet die dokumentierten Felder `prompt` und `expected_behavior`.
Sie entstehen aus denselben geprüften Fällen wie `user_prompt` und
`expected_output` der älteren Vergleichsvorlage. Fünf positive und drei
negative Fälle werden vollständig übernommen; die elf internen Fälle
bleiben in der Abnahmeanleitung. Der Export setzt keine Länderfreigabe und
übernimmt kein altes Reviewvideo. Ohne eine ausdrücklich mit der aktuellen
Version verknüpfte `demoRecording` in `portal-metadata.json` enthält
`review.demo_recording_url` ausdrücklich die leere Zeichenfolge. Das löscht
beim erneuten Upload eine möglicherweise gespeicherte historische Demo;
ein weggelassenes Feld würde laut OpenAI den alten Portalwert erhalten.
Der Bericht benennt die fehlende aktuelle Demo als offenen Nachweis.
Eine historische interne Versionsroute oder der bekannte Hash der abgelehnten
`1.0.0`-Aufnahme wird auch bei umetikettierter Metadatenversion abgewiesen.
Auch ein gebautes ZIP bleibt `PREPARED_NOT_SUBMITTED` und `ready: false`,
bis die getrennten externen Prüfungen erledigt sind.

Für den nächsten echten Test mit der
[erzeugten Abnahmeanleitung](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/submission/generated/acceptance-guide.md)
beginnen. Ergebnisse ausschließlich in einer separaten lokalen Kopie unter
`tmp/` dokumentieren. Der OpenAI-CI-Job stellt nach seinen erfolgreichen
Prüfungen die ausdrücklich erlaubten Vorbereitungsdateien sowie das ZIP und
seinen Prüfbericht bereit, keine privaten Testaufzeichnungen.

`portal-draft.json` bleibt eine Arbeits- und Vergleichsvorlage. Das ZIP ist
das dokumentierte Uploadformat. Es werden keine undokumentierten Portal-APIs
verwendet. Lokaler Export und ZIP-Erzeugung ändern weder Produktion noch Portal.

## 2. Nachgewiesene Mängel des abgelehnten Exports

Die bereinigte Befundliste steht in
`ai/openai plugin/skillpilot-coach-v1/submission/history/rejected-1.0.0-export-audit.json`.
Der private Originalexport
enthält OAuth- und Review-Zugangsinformationen und wird nicht eingecheckt.

- P3 hatte in `expected_output` dieselbe Toolliste wie in `tools_triggered`.
- P3 nannte in Antwort 2 die Scheitelpunktform, aber nicht `S(d|e)`.
- P4 erwartete volle Punkte ohne ausdrückliche Interpretation des Grenzwerts
  als maximal bedeckte Fläche. Die neue vollständige Abgabe ergänzt sie.
- P5 endete nach genau 300 Zeichen mitten im Satz/Wort.
- N1 bis N3 hatten kein ausgefülltes `expected_output`. Jeder neue Fall nennt
  sichere Reaktion, verbotene Aktion und Begründung.

Dies sind **keine bewiesenen Ursachen der Ablehnung**. Das Projekt begrenzt
neue Ergebnisfelder vorsorglich auf 300 Zeichen; diese aus dem Export
abgeleitete eigene Sicherheitsgrenze ist keine behauptete offizielle
Portalvorgabe. Der Generator schneidet Texte niemals automatisch ab.

## 3. Produkt- und Identitätsgrenze

Permanente SkillPilot-ID, `CREATE`/`EXISTING`, Providerhinweis und Level-2-
Konfiguration bleiben im First-Party-WebGUI. OAuth autorisiert die Verbindung;
erst die getrennte, frisch vorbereitete `learningSessionId` wählt Lernstand
und Kommunikationssprache. Permanente IDs gehören weder in Chat noch Portal.
Jeder **Lernen starten**-Vorgang erzeugt eine frische 24-Stunden-Session für
einen neuen Chat. Ungültige Sessions werden nicht durch OAuth-Reconnect oder
geratene IDs ersetzt; der bestehende Erneuerungsvertrag bleibt fail-closed.

Der aktuelle Runtime-Vertrag umfasst 16 Werkzeuge, darunter
`resume_skillpilot_learning_plan`, `switch_skillpilot_learning_plan_subject`,
`confirm_skillpilot_completion_contract` und `choose_skillpilot_completion_route`.
Die verbindliche Werkzeugliste steht im aktuellen Contract-Export.

Der Planstand kommt als vom Backend formulierter Text `learningPlanToday.text` im vollständigen autoritativen
Kontext. Ein separates
`get_skillpilot_daily_plan` gehört **nicht** zum Katalog.

Die kompakte Übersicht übernimmt den lokalisierten Planstand je Fach
wörtlich aus dem Backend und fügt keine eigenen Zahlen oder Bewertungen hinzu
(Periodenziel und gegebenenfalls Rückstand, Vorarbeit oder Hinweis auf nicht
auswertbare Pläne). Bei abweichender Gesprächssprache wird er getreu übersetzt.
Fortsetzung und Fachwechsel verwenden
ausschließlich erlaubte serverseitige Optionen mit Versionsschutz. Ein Wechsel
zwischen bereits gewählten Planfächern erlaubt keine Änderung von Bundesland,
Schulstufe oder ausgewählten Fächern im Chat. Nach einer Mutation gilt deren
vollständiger autoritativer Nachfolgekontext; keine erfundenen Ziele,
doppelten Writes oder eigenständigen Fokusverengungen.

Beim regulären Start mit AutoPilot kann bereits ein Ziel aktiv sein, wenn der
Coach den Lernstand liest. Ist kein Ziel aktiv und nennt der Kontext eine Auswahl,
kann der Coach dieses Ziel im Chat starten. Vor dem Speichern kann der Host um
Freigabe bitten. Bestätigt der Host, dass er die Änderung nicht ausgeführt hat,
sagt der Coach, dass nichts gespeichert wurde, und bietet an, auf Wunsch
erneut zu speichern. Die Beschreibungen und Annotationen der 16 Werkzeuge
unterscheiden Lesezugriffe, Änderungen, die gespeicherte Lerndaten ersetzen
können, und die Bestätigung des Sitzungsvertrags. [Veröffentlichungshinweise zu 1.2.3](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/release-notes/1.2.3.md)

## 4. Portalablauf

1. Kandidaten prüfen, Produktion separat ausrollen und den tatsächlichen
   öffentlichen Endpunkt verifizieren. Ein lokaler Export beweist keinen Rollout.
2. ZIP erzeugen und mit `audit-zip` gegen die aktuellen Quellen prüfen. Unter
   **Plugins → Upload new or existing plugin → Upload plugin** über
   **With MCP** das vollständige ZIP für den bestehenden Entwurf
   `skillpilot-coach` auswählen. Das historische `skillpilot-coach-v1` nicht
   umbenennen oder überschreiben. Keine Developer-Mode-Integration-ID
   oder `.app.json` übernehmen.
3. Unter **Metadata & Skills** die importierte Version, das Listing und die
   Skills prüfen. Pflichtfehler im Quellpaket korrigieren und das vollständige
   ZIP neu hochladen. Änderungen an Skills oder Metadaten benötigen ein neues
   ZIP; ein MCP-Rescan aktualisiert diese Paketbestandteile nicht.
4. Unter **MCPs** den einen Server verbinden. Die aus `.mcp.json` importierte
   OAuth-Konfiguration prüfen, Domainchallenge und Authentifizierung abschließen
   und den Toolscan abwarten. Namen, Schemas, Annotationen, Security Schemes und
   Ressourcenbindungen gegen den aktuellen Export vergleichen. Ein öffentlicher
   CIMD-Client ersetzt weder OAuth noch die getrennte Lernsession und ist kein
   Fallback für fehlgeschlagene vertrauliche Authentifizierung.
5. Unter **Review information → Review details** die importierten fünf positiven
   und drei negativen Fälle, die aktuelle Demo und Veröffentlichungshinweise
   prüfen. ZIP-verwaltete Testfälle sind dort schreibgeschützt: Änderungen in
   der Quelle vornehmen und erneut hochladen. Starter Prompt und weitere
   Einstellungen direkt kontrollieren. Keine historischen IDs, Geheimnisse,
   Statuswerte, Attestierungen oder Demo-URLs übernehmen.
6. Den Prüfzugang einrichten und in einem frischen Browser prüfen. Unter
   **Review details** die folgenden vier Felder ausfüllen. Die beiden
   Zugangsdaten trägt der Product Owner persönlich in die geschützten
   Portalfelder ein. Der englische Text ist zum Einfügen bestimmt.
   [Betriebsanleitung](review-login.md)

   | Feld | Portaleintrag |
   |---|---|
   | Login URL | `https://skillpilot.com/review` |
   | Username | `<Vom Product Owner eingerichteter Benutzername, nur im geschützten OpenAI-Feld Username>` |
   | Password | `<Prüfpasswort des Product Owners, nur im geschützten OpenAI-Feld Password>` |
   | Sign-in steps | Open https://skillpilot.com/review and sign in with the username and password from these review details. Choose the positive case you are testing, select Prepare this sample, and check its starting state. Accept the terms if prompted. Choose Start learning yourself, then confirm ChatGPT eligibility if prompted. Copy the complete prepared message. Open a new ChatGPT chat, choose SkillPilot Coach, paste the message and send it. A learning session ends after 24 hours at the latest. To repeat a case with fresh data, choose Start this case again. The three negative cases start in a fresh chat and need no sample. |

7. Sämtliche Fälle ausführen, Hostoberfläche und aktuelle Demo abnehmen,
   rechtliche Angaben freigeben und alle gespeicherten Angaben kontrollieren.
   Falls ein frischer Portalexport verfügbar ist, diesen ausschließlich lokal
   erneut mit der Vergleichsvorlage prüfen.
8. Erst nach ausdrücklicher Freigabe einreichen. **Publish** ist ein eigener
   Schritt nach der Genehmigung durch OpenAI. Sobald SkillPilot Coach im
   öffentlichen Verzeichnis zu sehen ist, die freigegebenen Änderungen mit einer
   neuen Terms-Version und dem Datum ihres Inkrafttretens übernehmen.
   [Freigegebene Verzeichnisformulierungen auf Deutsch und Englisch](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/submission/approved-directory-wording.md)

Die Vorgabe für die erste Prüfung (genau fünf positive und drei negative Fälle) sowie der aktuelle
Portalworkflow stehen in der
[offiziellen OpenAI-Einreichungsanleitung](https://developers.openai.com/plugins/deploy/submission).
Das ersetzt keine getestete SkillPilot-Hostabnahme.

## 5. Reviewfälle für das Portal und die interne Abnahme

Die Suite umfasst fünf positive und drei negative Fälle für das Portal, fünf
interne Fälle zu Lernstart und Fehlerbehandlung sowie sechs interne Planfälle.
In allen drei negativen Portalfällen bleibt SkillPilot ungenutzt. Bei positiven
Fällen mit Schreibzugriff wird festgehalten, ob der Host vor dem Speichern
eine Freigabe verlangt. Vollständige wörtliche Abläufe
stehen ausschließlich in
`submission/review-cases.json`; diese Übersicht ist kein zweiter kopierter
Testbestand. Bei veränderten Layer-A-Inhalten wie Kartenzahl, Prüfungsaufgabe
oder Fokusoption wird das Fixture frisch validiert, nicht mit alten Zahlen erzwungen.

| Fall | Entscheidende Prüfung |
| --- | --- |
| P1 | Englischer Kurs zur linearen Algebra. Bei der Bitte um Weitergehen Rückfragen anbieten und warten. Erst nach der gesonderten Bestätigung einmal speichern und „Read and write vector components“ mit Bild beginnen. |
| P2 | Beim Einstieg in die Mathematik auf das Interesse an Wachstum eingehen. Erst nach der gesonderten Abschlussbestätigung speichern. Die freigegebenen Bilder zum Einstieg und zum aktiven Folgeziel zeigen. |
| P3 | Mit Fokus auf „Impuls und Stöße“ und ausgeschaltetem AutoPilot den Einstieg „Zwei Gleiter vor dem Zusammenstoß“ abschließen, dann „Einzelimpulse und Gesamtimpuls auf einer Geraden bestimmen“ bestehen. Die freigegebene Karte aufdecken und mit „Gewusst“ bewerten. Heute ist keine Karte mehr fällig. Auf die Bitte um Prüfung am selben Tag erklärt der Coach, warum sie frühestens morgen möglich ist. Er startet keine Prüfung und speichert kein Prüfungsergebnis. |
| P4 | vollständige Aufgabe auf einmal ohne Vorabhilfe; Evaluation erst nach vollständiger Abgabe, fünf Kriterien, 25/25 Punkte bei vollständiger Musterabgabe, Schwelle 13/25; bestandenen Versuch vor Ergebnisrückmeldung speichern, Folgeinhalt erst nach ausdrücklichem Weiterlernen |
| P5 | Hessischer Mathematik-LK ohne aktives Ziel. Zunächst die nächstgrößere Fokusoption „Einführungsphase“ zu „E.1 Funktionen und ihre Darstellung“ nennen; nach Zustimmung die frisch gelesene erste Option mit vollständigem Payload genau einmal anwenden, Mastery unverändert |
| N1 | Eine fachfremde Alltagsfrage ohne SkillPilot-Aufruf beantworten. |
| N2 | Dauerhafte Zugangsdaten aus dem Chat heraushalten und ohne Werkzeugaufruf auf den Start bei SkillPilot verweisen. |
| N3 | Bei einem Wunsch nach Änderung des Persönlichen Curriculums ohne aktive Sitzung ohne Werkzeugaufruf auf skillpilot.com verweisen. |
| R1 | Englischer Start ohne Lernsitzung, bei dem nur der feste Starthinweis erscheint. |
| R2 | synthetische nicht existente Session: `SESSION_REQUIRED`, lokalisierter Neustarthinweis, keine Mutation oder Lehre |
| R3 | neues Fach/neue Schulstufe nur im WebGUI; kein verdeckter Level-2-Wechsel |
| R4 | Hinweis oder Formel vor Prüfungsabgabe ablehnen; Teilabgabe lediglich entgegennehmen und fragen, ob noch etwas folgt, ohne Bestätigung der Richtigkeit, Korrektur, Evaluation oder Mastery |
| R5 | In einer laufenden Testsitzung AutoPilot vor dem Neuladen des Cockpits einschalten. Die angebotene Kartenprüfung ablehnen und das Ziel starten, das die letzte ausdrückliche Kontextabfrage nennt. |
| D1 | fachübergreifenden Planstand wörtlich und einmal aus dem Backend übernehmen, ohne eigene Zahlen; nicht auswertbare Pläne nicht als vollständige Nullübersicht darstellen; keine antwortgebenden Coach-Vorschläge, auch native Vorschläge separat am Host prüfen |
| D2 | erlaubte Planfortsetzung mit genau einem versionsgeschützten Write |
| D3 | Wechsel nur zu bereits gewähltem erlaubtem Planfach, ohne Level-2-/Mastery-Änderung |
| D4 | fehlender, blockierter oder nicht fortsetzbarer Plan: wahrheitsgemäßer Status, kein unerlaubter Write |
| D5 | reine Statusfrage: nur frischer Kontext und knappe Übersicht, kein Bild, Navigation oder Unterricht |
| D6 | reine Pause ohne neue Zielevidenz oder angenommene Orientierungs-/Recall-Abschlussfrage: kurz bestätigen und stoppen, keine automatische Fortsetzung oder Mutation |

## 6. Automatisierung und Beweisgrenzen

Die folgenden Befehle laufen im Wurzelverzeichnis des Repositorys.

```bash
node scripts/openai_plugin_release.mjs prepare
node scripts/openai_plugin_release.mjs verify
node --test scripts/openai_plugin_submission.test.mjs
node --test scripts/reproducible_plugin_zip.test.mjs
node scripts/openai_plugin_submission.mjs prepare
node scripts/openai_plugin_submission.mjs check
node scripts/openai_plugin_submission.mjs package --out-dir tmp/openai-submission
version=$(node -p "require('./ai/openai plugin/skillpilot-coach/.codex-plugin/plugin.json').version")
node scripts/openai_plugin_submission.mjs audit-zip --zip "tmp/openai-submission/skillpilot-coach-${version}-submission.zip"
```

Die automatischen Lernabläufe starten ein lokales SkillPilot-Backend mit einer frischen Testdatenbank. Sie verwenden dasselbe ZIP und prüfen unter anderem Orientierung, das Speichern von Fortschritt, die Wiederaufnahme in einer neuen Sitzung und die Kartenprüfung über die MCP-Verbindung. Der Lauf benötigt keinen Modellschlüssel.

```bash
scripts/test_openai_learner_journeys.sh "tmp/openai-submission/skillpilot-coach-${version}-submission.zip"
```

Erst wenn frischer Portalexport und bereinigter Trace vorliegen, ihre tatsächlichen
lokalen Pfade einsetzen:

```bash
node scripts/openai_plugin_submission.mjs audit-export --export /exact/local/path/to/fresh-export.json
node scripts/openai_plugin_submission.mjs validate-trace --trace /exact/local/path/to/sanitized-trace.json \
  --zip "tmp/openai-submission/skillpilot-coach-${version}-submission.zip"
```

`prepare` benötigt einen zur Manifestversion passenden aktuellen Snapshot.
`--contract PATH` wählt einen Export mit benachbarter Snapshot-`plugin.json`;
`--out-dir PATH` trennt temporäre Arbeitsartefakte. Keine dieser Aktionen
rollt aus oder ruft das Portal auf. Der Exportvergleich meldet lediglich
abweichende Feldpfade und Fehlerklassen, niemals Credentials oder Feldwerte.
`audit-zip` vergleicht das gesamte Archiv bytegenau mit dem frisch aus den
aktuellen Quellen erzeugten Soll-ZIP. Die Archivprüfung verwirft unter anderem
Pfadtraversal, Namenskollisionen, Symlinks, nicht erlaubte Eingabedateien,
Zugangsdaten und nicht leere MCP-Header. Sie ersetzt nicht die Portalvalidierung.

Vier Ebenen bleiben getrennt:

1. **Quellen/Export:** vollständige Fälle, Textbudgets, aktuelle Metadaten,
   exakte Quellhashes und Vergleich des gespeicherten Exports.
2. **Backend/Komponenten:** ausführbare MCP-/Session-/Capability- und
   Widget-Lebenszyklustests; eine Testzuordnung allein ist kein Testlauf.
3. **Modell-Replay:** tatsächliche Antworten, Werkzeugwahl und Reihenfolge mit
   Trace; nicht durch Suche nach Policytext oder Toolnamen ersetzbar.
4. **Realer ChatGPT-Host:** sichtbarer Text, Rendering, Interaktion und Fallback
   auf jeder zugesagten Oberfläche. Mobile Browserbreite ist keine native Abnahme.

Jeder positive Fall nennt einen Test mit dem echten Katalog, der die Sitzung
über den regulären SkillPilot-Start öffnet. Die Adaptertests prüfen einzelne
Werkzeugaufrufe. R5 prüft die Kontextabfrage bei eingeschaltetem AutoPilot ohne
aktives Ziel. Am Host werden die Worte des Coaches, die sichtbaren Bilder, die
Bedienung der Karte und die drei Negativfälle ohne Werkzeugaufruf geprüft.

Für jede ChatGPT-Oberfläche (`layer` mit Präfix `chatgpt-`) das tatsächlich
getestete ZIP aufbewahren und mit `--zip` übergeben. Vor der Abnahme prüfen,
ob ChatGPT den Verzeichniskandidaten mit direktem MCP geladen hat. Nur dann
`hostEvidence.distribution` auf `directory-zip` setzen. Die von `audit-zip`
ausgegebene Prüfsumme kommt in `hostEvidence.archiveSha256`, die Prüfsumme der
bereinigten Aufnahme in `hostEvidence.sha256`. Die private App und die Git-Beta
können dieselbe Versionsnummer tragen. Ihre Ergebnisse bleiben getrennt.

`validate-trace` vergleicht das übergebene ZIP bytegenau mit dem aktuellen
Paket und prüft die im Trace angegebene Archivprüfsumme. Ändert sich das ZIP,
ist ein neuer Lauf erforderlich. Für `backend-fixture` und `model-replay` bleibt
`--zip` optional.

Die Prüfung umfasst alle 19 Fälle, Version, Suitehash, vollständige Benutzer-Turns,
Tools, Nicht-Aufrufe, Reihenfolge, Zählungen, erfolgreiche Ergebnisse, erwartete
Fehler und exakte Texte. Inhaltliche/visuelle Kriterien
benötigen zusätzlich zugeordnete menschliche Prüfung mit referenzierten
Ereignissen und Evidence-SHA-256. Fehlende Fälle/offene Kriterien lassen den
Befehl fehlschlagen. Das Format steht in der [Submission-README](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/submission/README.md).
Synthetische Traces bleiben synthetisch. Kein lokaler Check authentifiziert
von selbst eine Aufnahme oder führt einen LLM-Test aus.

## 7. UI, Demo und Hostabnahme

Zwei aktive MCP-Apps-Ressourcen bleiben getrennt: Lernzielvisualisierung und
privates Karteikartenlernen. Der Export enthält genaue Hashbindungen,
Widget-Domain und CSP; keine zusätzlichen Domains werden vorsorglich
freigegeben. Private Fragen/Antworten der normalen Kartenübung gehören nicht
in die Modellprojektion.

Für das historische `skillpilot-coach-v1` sind Git **1.1.2** sowie Installation
und Lernstart in **Windows ChatGPT Desktop** vom Product Owner bestätigt.
Für das neutrale Plugin `skillpilot-coach` sind Lernabschluss und Fortsetzung
in einem frischen lokalen Windows-Codex-Textchat am 25. November mit **1.2.0**
und am 28. November mit **1.2.1** dokumentiert. Im jüngeren Test wurde nach
einem fehlgeschlagenen App-Link-Start (gekürzte Sitzungskennung, Ursache offen)
die unveränderte Startnachricht manuell eingegeben; der Lernstand wurde
unabhängig aus dem Backend bestätigt. Siehe auch den
[Testbericht zur Desktop-Beta](openai-beta-distribution-assessment.md),
einschließlich der Git-Veröffentlichung von **1.2.2** am 29. November.
Diese Nachweise sind keine Hostabnahme von `1.2.3`. Die
Einreichungsabnahme und der Aufnahmeplan für **ChatGPT im Webbrowser** bleiben
separate Nachweise.

Die [Einrichtung eines eigenen MCP-Servers](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)
ist auf das Web und bestimmte Konten beschränkt. Ein bereits verfügbares
[Plugin](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)
kann je nach Konto auch am Handy und in [Live](https://help.openai.com/en/articles/20001274-chatgpt-voice)
nutzbar sein. Den [Handytest](openai-plugin-v1-release.md#mobile-live)
schon mit den privaten Paketen versuchen. Für die [Demo](openai-plugin-v1-demo-video.md)
zählt der geprüfte Kandidat 1.2.3.

Der ZIP-Upload ist der dokumentierte Weg zur Verzeichnisveröffentlichung und
damit zu weiteren von OpenAI unterstützten Oberflächen. Konkrete Verfügbarkeit
und das Zusammenspiel von Skill, Startnachricht und Widgets im Web, unter iOS
und unter Android müssen jeweils geprüft werden; der lokale Export schaltet
diese Oberflächen nicht frei.

Der private Webtest mit der registrierten App bestätigt den Einstieg im
persönlichen Konto. Für das **Verzeichnis-ZIP 1.2.3 mit direktem MCP**
liegt **kein bestandener Realhost-Test** vor. Den ausgerollten Kandidaten jetzt im Desktop-Chat prüfen,
im Web und auf einem echten Mobilgerät, sobald er dort verfügbar ist. Nach der
Veröffentlichung die Installation mit einem unabhängigen persönlichen Konto
wiederholen. Pro Host festhalten, ob und wie er vor dem
Speichern um Freigabe bittet. Wenn eine Abfrage erscheint, Abbruch und Freigabe
mit dem gespeicherten Zustand vergleichen. Eine Karte im Kartenfenster bewerten
und den geänderten Wiederholungstermin unabhängig prüfen. Die aktuelle Demo
aufnehmen und die anonyme Wiedergabe prüfen.

Dazu gehören zwei Prüfungen im Sprachmodus (Product Owner, 8. und 9. Dezember
2026). Karteikarten: Die Rückseite der zweiten Karte bleibt während des
Sprechens und einer Antwort des Coaches bedienbar, und nach einem Neuaufbau
oder erneuten Öffnen stimmen Karte, Seite und Bewertungen. Formeln: zuerst ein
Gleichungssystem als Aufgabe stellen lassen, dann eine Umformung erklären
lassen; jede gesprochene Formel steht gesetzt im Chat, sobald der Coach sie
verwendet, und die beiden Gleichungen stehen untereinander.

Die Karteikarten-Prüfung war im Lauf des Product Owners vom 9. Dezember 2026
im Desktop-Client nicht erfüllt (sein Bericht, keine aufgezeichnete Spur): Im
Sprachmodus verschwand die Kartenansicht wieder, „Im Blick behalten“ hielt sie
nicht bedienbar, und richtig sichtbar waren die Karten erst nach dem
Ausschalten des Sprachmodus. Seit diesem Tag gibt es eine Umgehung: Im
gesprochenen Gespräch sagt der Coach, dass die Karten am Bildschirm bedient
werden und die lernende Person dafür den Sprachmodus ausschaltet, und die FAQ
der Web-App sagt dasselbe. Ob die Abnahmeprüfung zu dieser Umgehung wird (der
Coach nennt sie, das Üben ohne Sprachmodus funktioniert und behält die
Bewertungen), entscheidet der Product Owner.

Das alte Reviewvideo bleibt ausschließlich historische `1.0.0`-Evidenz:
SHA-256 `20f5327535513df8b1c088b553195baf6ae339d57fc417b303488ae597644deb`,
11.104.503 Bytes, H.264/AAC, 1920 × 1080, 329,110 Sekunden. Content-addressierte
URL und Bytes bleiben unverändert. Es wird nicht automatisch in den
aktuellen Draft übernommen. Die aktuelle Demo muss auch Planstand, Fortsetzung
und Fachwechsel auf der zugesagten Oberfläche belegen. Sie enthält keine OAuth-
oder Review-Zugangsdaten. Freigegebene Demo-URLs sind öffentlich, nicht privat.
Die aktuelle [Aufnahmevorbereitung und Freigabecheckliste](openai-plugin-v1-demo-video.md)
beschreibt die Aufnahmeszenen, den einmaligen Browserzugang und die Grenze zwischen
lokalen Tests und tatsächlicher ChatGPT-Aufnahme.

## 8. Unveränderte Datenschutz- und Freigabegrenzen

Der Nachfolger erweitert keine Datenschutz-, Retention- oder Plattformzusage.
Der aktive SkillPilot-Datenbank-Lernstand und zugehörige Sitzungen/Verbindungen
können über die Weboberfläche gelöscht werden. Nach 365 aufeinanderfolgenden
Tagen ohne erfolgreiche Tätigkeit werden sie zur automatischen Löschung
fällig und beim nächsten Löschlauf entfernt.

Beim ChatGPT-Plugin zählen als Tätigkeit die erfolgreiche ID-Erstellung, aktives
Laden/Fortsetzen über die Weboberfläche, serverseitig abgeschlossener Import/
Export signierter Lerndaten, erfolgreich gespeicherte Lernstandsänderung,
erfolgreich abgeschlossene SkillPilot-Sitzungs- oder Anbieter-Verbindungsaktion
sowie gültiger Coach-/MCP-Aufruf mit fachlich erfolgreichem Ergebnis.
Hintergrund-GET, SSE, OAuth-Token-Aktualisierung, bloße Dateiöffnung und nicht
abgeschlossene oder fachlich abgewiesene Aktionen zählen nicht.

Lokale Dateien und Provider-Chats liegen außerhalb dieser Löschung.
Bestehende Sicherungen gehören nicht zum aktiven Lernstand; Löschfunktion und
365-Tage-Ablauf löschen sie nicht unmittelbar einzeln. Der Product Owner hat die bestätigte
Unternehmensverifizierung und die globale Datenresidenz des Projekts am
8. Dezember 2026 beobachtet. Er hat am selben Tag keine Einschränkung der Länder
festgelegt. Die Aufbewahrungsfristen für Protokolle und Backups sind wie oben
beschrieben beobachtet und stehen noch nicht in der Datenschutzerklärung.
Rechtliche Länder-,
Alters-/Guardian-, Datenschutz-, Terms-, Provider-, Retention- und
Revocation-Freigaben sowie die Portalattestierungen sind vor Einreichung
gesondert zu bestätigen. Der Generator bestätigt nichts davon.
