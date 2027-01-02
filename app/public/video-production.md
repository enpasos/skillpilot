# Film und Bilder des Quickstarts

## Stand seit dem 1. Januar 2027

Die Anleitung unter `skillpilot.com/quickstart/de` und `/quickstart/en` steht im
Design der Startseite. Text, Bilder und Film zeigen dieselben vier Schritte, und
der Film nennt sie wie die Überschriften der Anleitung.

- **Text.** [Deutsch](story.de.md) und [Englisch](story.en.md). Die App liest diese
  beiden Dateien und baut daraus die Seite (`app/src/views/StoryView.tsx` und
  `app/src/components/quickstart/`). Auf GitHub und in der Dokumentation stehen sie
  als gewöhnliche Anleitung.
- **Bilder.** Ausschnitte der heutigen Seiten mit einem Ring um den nächsten Klick.
  Dazu kommen drei Standbilder aus Claude Web und ein Auszug aus einer Lernstunde.
- **Film.** Eine Videodatei gibt es nicht mehr. Der Browser zeichnet den Film aus
  Fotos der Seiten (`app/src/components/quickstartFilm/`) und spielt ihn mit dem
  Abspieler der Lernszene von der Startseite (`app/src/components/coachFilm/`). Eine
  künstliche Stimme spricht seine Sätze, und der Film sagt das. Die Sätze stehen auch
  groß im Bild, deshalb läuft er ohne Ton genauso.

Die englische Fassung führt zur ersten Aufgabe der Linearen Algebra, die deutsche
zur ersten Aufgabe am Gymnasium. Beide nennen die Quelle ihrer Bilder:

- Die Seiten von SkillPilot sind echt und stammen vom lokalen Aufnahmeserver. Das
  Profil und die Sitzung darin sind künstlich. Der Film nennt den Tag der Aufnahme.
- Die Standbilder aus Claude Web sind vom 13. September 2026. In der Anleitung
  steht dieses Datum unter jedem Bild, die Sitzungskennung ist verdeckt.
- Die Chats sind gekürzte Auszüge aus zwei Testsitzungen vom 26. Dezember 2026 mit
  Claude als Coach an einem lokalen Backend. Auch die lernende Person war simuliert.
  Sie stehen in unserer eigenen Darstellung und zeigen nicht die Oberfläche von
  Claude. Die Fundstellen nennt `tools/demo-video/assets/quickstart/quickstart-sheets.html`.

### Nach einer Änderung an den Seiten

Ändert sich die Startseite oder die Einrichtung, veraltet der Film zusammen mit den
Bildern. Eine neue Aufnahme bringt beides auf den aktuellen Stand:

```bash
cd app
npx tsx scripts/serveQuickstartCapture.ts          # läuft weiter, Port 4177
npx tsx scripts/captureQuickstartImages.ts         # in einem zweiten Terminal, beide Sprachen
python3 ../scripts/deploy_story.py
npm run test:quickstart
```

Die Aufnahme geht den Weg einmal pro Sprache und fotografiert dabei die Anleitung und
den Film. In `quickstartShots.ts` notiert sie, wo der Film in jedem Bild hinzeigt und
von welchem Tag die Bilder sind. Sie braucht ffmpeg und die Schrift Lato
(`fonts-lato`).

- Was der Film sagt und zeigt, steht in `quickstartScript.ts`. Jeder Satz bleibt so
  lange stehen, wie er gesprochen wird und wie man zum Hinsehen braucht. Ändert sich
  dadurch die Länge des Films, passt du „Film ansehen · 70 Sek.“ in der Anleitung an.
  Der Test meldet es.
- Die Tafeln mit Claude und mit den Chats entstehen aus
  `tools/demo-video/assets/quickstart/quickstart-sheets.html`.
- `deploy_story.py` kopiert den ganzen Ordner `docs/quickstart/` nach `app/public/`.
  Führe es nach jeder Änderung in diesem Ordner aus und nimm die Kopien mit in den
  Commit.

### Nach einer Änderung an den Sätzen

Ein geänderter Satz wird neu gesprochen. Alle anderen bleiben, wie sie sind:

```bash
cd app
npx tsx scripts/recordQuickstartVoice.ts <Ordner> de/home en/home   # ohne Namen: alle Sätze
npx tsx scripts/makeCoachFilmSound.ts quickstart <Ordner>           # mischt die Tonspuren
npm run test:quickstart
```

- Die Stimme ist „Sulafat“ von Gemini, dieselbe wie die Erzählerin der Lernszene. Das
  Skript liest den Gemini-Schlüssel `GEMINI_API_KEY` aus der Umgebung oder aus
  `app/.env.local` und schickt nur die Sätze des Films an Google. Alle Sätze zusammen
  kosten wenige Cent.
- **Jemand muss die Aufnahme anhören**, bevor sie veröffentlicht wird. Dieselben Worte
  klingen jedes Mal anders, manchmal wird eine Aussage zur Frage. Dann hilft eine
  weitere Aufnahme, und wenn sich das wiederholt, ein anderer Satz. Ein Modell, das
  hören kann, trifft eine gute Vorauswahl. Am 1. Januar 2027 war das Codex mit
  `gpt-6.3-astra`.
- Fehlt ein Satz im Ordner, schneidet das Mischskript ihn aus der fertigen Tonspur. Jede
  solche Kopie klingt etwas schlechter. Hebe die Aufnahmen deshalb auf und lege sie beim
  nächsten Mal mit in den Ordner.
- `app/public/media/quickstart-film/provenance.json` nennt Modell, Stimme, den Tag der
  letzten Aufnahme und die Stelle jedes Satzes in der Tonspur.
- **Erneuere danach den Eintrag des Films** unter `filmVoices` in
  `docs/legal/ai-transparency-inventory.json`: Größe und Prüfsumme der Tonspur, Tag der
  Aufnahme und Tag der Prüfung. Bei einer anderen Stimme ändern sich auch Modell, Stimme
  und vielleicht die Begründung. Unsere Regel verlangt den Eintrag vor der
  Veröffentlichung, und ohne ihn schlägt `npm run check:ai-transparency-inventory` in der
  CI fehl.

### Aufnahme und Vorschaubilder der README

`npx tsx scripts/renderLinearAlgebraSession.ts` in `app/` baut drei Bilder in
`docs/readme/`. Aus `linear-algebra-session.html` im selben Ordner wie die Tafeln
entsteht die Aufnahme der Lernstunde. Sie stellt SkillPilot mit einem beliebigen Coach
vor, deshalb nennt ihre erste Zeile „The coach“ statt „Claude“. Ihr Hinweis sagt, dass
die lernende Person simuliert ist. Ihre Karten sind wörtliche Auszüge aus der Sitzung
vom 26. Dezember 2026, Auslassungen in den Texten des Coachs stehen als „…“. Der Coach
war Claude Opus 5.5 in Claude Code mit dem Plugin 1.2.2 und einem Testprofil.

Aus `repository-preview.html` daneben entstehen das Bild zum nächsten Lernschritt und
das Vorschaubild des Repositorys. Das Vorschaubild erscheint auch, wenn jemand einen
Link zu skillpilot.com teilt, deshalb liegt eine Kopie in `app/public/images/`.

## Abgelöste Videos

Alle folgenden Abschnitte beschreiben frühere Fassungen. Ihre Dateien unter
`app/public/media/quickstart/` behalten ihre Adressen, damit Links darauf weiter
funktionieren. Die Seite zeigt sie nicht mehr.

Das englische Video vom 1. Januar 2027 (`learning/2027-01-01/en/`) führte ohne Ton zur
ersten Aufgabe der Linearen Algebra. Es bestand aus Standbildern der Einrichtung und
den Karten der Lernstunde, die heute noch in der README stehen.

## Deutsche Fassung vom 24. November 2026

Dieses Video zeigt die Einrichtung in drei Schritten, wie sie bis Ende 2026 aussah.
Sein englischer Teil ist seit dem 26. Dezember 2026 abgelöst, der deutsche seit dem
1. Januar 2027.

Die deutschen und englischen Videos zeigen den Einstieg von der SkillPilot-ID
über das persönliche Curriculum und die Wahl des Claude-Coachs bis zur ersten
Lernfrage am Zahlenstrahl. Die SkillPilot-Oberflächen einschließlich der
Marketplace- und Konnektor-Anleitung stammen aus dem lokalen WebGUI. Die
Profile und Sitzungen der lokalen Oberfläche sind synthetisch. Aufnahmen aus
Claude Web vom 13. September 2026 zeigen den Marketplace-Dialog, den Status
des Konnektors und die vorbereitete Startnachricht mit verdeckter Kennung. Die
Videos kennzeichnen diese Standbilder mit Datum und die Gespräche mit und ohne
Autopilot als Beispiele. Die Export-Provenienz bindet jedes verwendete Bild.
Autopilot entscheidet, wer das nächste Ziel auswählt. Cockpit und Lernkarte
stehen zur Übersicht zur Verfügung. Die Aufnahme prüft den Einrichtungsweg im
WebGUI. Anbieteranmeldung, Plugininstallation im Host und Lernbetrieb im Host
haben eigene Prüfungen.

So entstanden Aufnahme und Export. Die Szenarien zeigten die SkillPilot-Oberfläche
auf Port 4177 und bezogen für die Sprecherstimme ausschließlich den Skripttext über
die vorhandene Gemini-Konfiguration. Ihre Klicks und Sprechtexte folgen der früheren
Einrichtung und passen nicht mehr zu den heutigen Seiten.

```bash
cd app
npx tsx scripts/serveQuickstartCapture.ts
```

```bash
cd tools/demo-video
npx tsx src/quickstart-build.ts --scenario scenarios/skillpilot-learning-quickstart.de.yaml
npx tsx src/quickstart-build.ts --scenario scenarios/skillpilot-learning-quickstart.en.yaml
npx tsx src/quickstart-export.ts "PFAD_ZUM_DE_ARBEITSORDNER"
npx tsx src/quickstart-export.ts "PFAD_ZUM_EN_ARBEITSORDNER"
```

Jeder Export verwendete den Ordner der unter `OUTPUT` ausgegebenen MP4-Datei.

Die Exporte liegen unter `app/public/media/quickstart/learning/2026-11-24/`.
Die sprachspezifischen Unterordner enthalten MP4, Poster, Untertitel und
Provenienz mit SHA-256-Prüfsummen. Bis zum 1. Januar 2027 las die Seite ihre
Adressen aus `app/src/config/quickstartVideo.ts`. Diese Datei gibt es seitdem nicht
mehr.

## Historische Fassung vom 13. September 2026

Die folgenden Abschnitte dokumentieren die frühere Claude-Einführung. Sie
beschreiben die damalige Fassung auf Deutsch und Englisch einschließlich der
eigenständigen Aufnahmen in Claude Web.

## Inhalt und Aufnahmegrenze

- Quelle ist die aktuelle SkillPilot-Weboberfläche auf `https://skillpilot.com`.
  Das Szenario verwendet einen frischen Browser und legt genau für die Aufnahme
  ein neues Lernprofil über die normale Oberfläche an. Bestehende Lernprofile
  werden weder verwendet noch verändert; Erfolge werden nicht künstlich gesetzt.
- Für jede Sprachfassung liegen vier eigene echte **Claude-Webaufnahmen** der
  Marketplace-Einrichtung, Repository-Synchronisierung, Plugin-Installation und
  Konnektor-Verbindung vor. Sie wurden separat im angemeldeten Windows-Firefox
  aufgenommen und nach präzisem Datenschutzschnitt bildgeprüft. Die Rohaufnahmen
  bleiben privat; der Builder importiert nur die geprüften Clips. Weitere
  Hinweise, etwa zum Lernstart und zur App, bleiben ausdrücklich
  gekennzeichnete Anleitungstafeln. Ohne Host-Clip-Import bleibt der ältere
  Kartenweg technisch verfügbar, erfüllt aber nicht den aktuellen Aufnahmeauftrag.
- Voraussetzung ist ein bereits eingerichtetes **Claude-Pro-Konto**. Der Ablauf
  ist: Marketplace und Plugin vorbereiten → ID anlegen oder laden und sichern →
  Curriculum wählen → Claude-Start erklären → Cockpit und Feedback zeigen.
  Die Plugin-Einrichtung wird vor der Profilanlage gezeigt, damit der danach
  ausgefüllte SkillPilot-Formzustand ohne zwischenzeitliche Navigation erhalten
  bleibt. Im frischen Cockpit zunächst die Orientierung und null Erfolge zeigen.
- Die aufgezeichnete Installation folgt dem Weg **Einstellungen → Plugins →
  Hinzufügen → Marketplace hinzufügen → Aus einem Repository hinzufügen**,
  Repository `enpasos/skillpilot-claude-marketplace`, **Automatisch synchronisieren
  an**, anschließend **Synchronisieren**. Im Marketplace wurde **SkillPilot Coach
  v1** über **Hinzufügen** installiert; Version **1.1.5** war aktiviert. Der
  enthaltene Konnektor wurde verbunden und zeigte anschließend **Verbunden**.
- `/quickstart/de` und `/quickstart/en` verwenden jeweils ein eigenes Video,
  Poster und WebVTT-Untertitel in der Seitensprache. Auch die Tonspur,
  Anleitungstafeln und aufgezeichneten Claude-Menüs sind sprachspezifisch;
  die englische Fassung verwendet keine deutschsprachige Aufnahme als Ersatz.
  Der KI-Hinweis wird vorab **sichtbar angezeigt, nicht gesprochen**:
  **KI-generierte Sprecherstimme** beziehungsweise **AI-generated voice**.
- Die Stimme wird in natürlichem Sprechtempo erzeugt. Technische oder
  modellgestützte Audioprüfung und eine direkte Hörprobe sind getrennt auszuweisen.
  Die fertigen Manifeste belegen `Sulafat` mit `gemini-3.1-flash-tts-preview`
  für Deutsch und `gemini-2.5-flash-preview-tts` für Englisch.
  Keine nachträgliche Beschleunigung von Ton oder Bild: bei Überlänge Text kürzen
  und neu erzeugen, statt Sprechertext oder Untertitel zeitlich zu stauchen.

## Redaktion: konkrete positive Handlungsschritte

Die Benutzeranleitung und der Sprechertext nennen jeweils die nächste konkrete
Handlung und den sichtbaren Zielzustand. Zusätzliche Alternativen, ausgelassene
Arbeitsschritte und technische Abgrenzungen gehören nur dann in die Anleitung,
wenn sie ein tatsächlich auftretendes Problem lösen.

Sicherheitsinformationen werden als hilfreiche Handlung formuliert: ID und
Passwort privat aufbewahren, die Startnachricht vertraulich halten, persönliche
Angaben auf Fotos verdecken und Feedback in eigenen Worten beschreiben.
Versions-, Aufnahme- und Abnahmenachweise bleiben davon getrennte technische
Dokumentation. Ihr ausgewiesener Stand wird erst nach der tatsächlich
durchgeführten und geprüften Aufnahme aktualisiert.

## Deutscher Aufnahmestand: echte Marketplace-Ersteinrichtung

Für die überarbeitete Videofassung hat der Product Owner am 13. September 2026
eine echte Bildschirmaufnahme mit seinem Claude-Konto verlangt. Die vier Kapitel
Marketplace hinzufügen, Repository synchronisieren, Plugin installieren und
Konnektor verbinden wurden in seinem vorhandenen Windows-Firefox aufgezeichnet.
Der Kontoinhaber war bereits angemeldet; die Anmeldung selbst gehört nicht zur
Aufnahme. Der separate Bildschirmrekorder erfasst zugeschnittene Ausschnitte
dieses Browsers. Das ist eine Webaufnahme, keine Aufnahme der nativen Claude-App.

Vor der Aufnahme wurden nach der erteilten, eng begrenzten Freigabe ausschließlich
der vorhandene **SkillPilot-Marketplace** und das daraus installierte
**SkillPilot-Plugin** entfernt und der SkillPilot-Konnektor getrennt. Andere
Plugins, Marketplaces und Chats blieben unverändert. Im aufgezeichneten Ablauf
wurden Marketplace und Plugin erneut hinzugefügt und der Konnektor wieder
verbunden. Automatische Synchronisierung war eingeschaltet, Plugin **1.1.5**
aktiviert und der Konnektorstatus **Verbunden** sichtbar. Der Firefox-Seitenzoom
wurde anschließend wieder auf den vorherigen Wert **70 %** zurückgestellt.
Die Bereinigung ist Aufnahmevorbereitung, keine Anweisung für Neueinsteiger.

Alle **101 gespeicherten Quellframes** der vier Host-Kapitel wurden visuell
geprüft. Die Rohaufnahmen bleiben unverändert privat. Ein kurzer Übergang zur
persönlichen Claude-Startseite wurde einschließlich seiner vorhergehenden weißen
Frames vor dem Encoding vollständig ausgeschlossen. Zusätzlich wurden nur
statische Kontrollpausen gekürzt; Bedienung und Laden laufen unverändert mit
Originalgeschwindigkeit. Private Schnittlisten und Prüfsummen binden die
geprüften Ableitungen an das Clip-Manifest mit `privacyReviewed: true`.

**Lokales Ergebnis:** Import, Build und inhaltsadressierter Export sind
abgeschlossen: **292,628 Sekunden (4:53), 1920 × 1080**, deutsche Untertitel und
Gemini-Stimme **Sulafat**. Das einzige für die Aufnahme angelegte Demo-Lernprofil
wurde gelöscht. Die Bildprüfung umfasst zusätzlich alle 25 Aufnahme-Screenshots
und 22 Stichproben aus der fertigen MP4: sämtliche Kapitelenden/Haltephasen,
Datenschutzschnitt, ID-/Passwortmasken und Sprecherhinweis. Die gesamte Datei
wurde außerdem fehlerfrei decodiert.

Die 16 tatsächlich verwendeten Sprachdateien sind hashgleich mit den technisch
und modellgestützt geprüften WAVs. Es gab kein digitales Clipping; die blinde
Gemini-Audioprüfung meldete flüssige Sprache und keine gesprochenen KI-Hinweise.
**Eine direkte Hörprobe durch den Assistenten war technisch nicht möglich.**
Zwei unsichere Transkriptstellen (»Fehler« im Feedback-Kapitel und »Deinen
aktuellen Schwerpunkt« beim Lernrahmen) bleiben für eine menschliche Hörprobe;
sie sind keine bestätigten Aussprachefehler.

Die lokale Quickstart-Bindung verwendet den neuen Export. Dies ist noch kein
Deployment und keine Neuaccount-, vollständige Lernbetriebs-/Tool- oder native
App-Abnahme. Die frühere Kartenfassung und ihre Nachweise bleiben getrennt.

## Englischer Aufnahmestand

Die englische Fassung wurde separat aufgenommen: echte **englische Claude-Webmenüs**
mit **Sync automatically**, **Sync**, Plugin **1.1.5** und Konnektorstatus
**Connected**. Sie verwendet weder nachträglich übersetzte Bildpixel noch deutsche
Menüs mit englischer Tonspur. Alle **48 gespeicherten Quellframes** wurden
datenschutzbezogen visuell geprüft. Private OAuth-Übergänge und ein kurzer
deutschsprachiger Metadaten-Zwischenschritt wurden vor dem Encoding durch
Zeitschnitt ausgeschlossen; die verbleibende Bedienung läuft in Originaltempo.

Die First-Party-Aufnahme zeigt die englische SkillPilot-Oberfläche auf
`https://skillpilot.com` mit **MIT OpenCourseWare Foundations** als englischem
Curriculum-Beispiel. Ein deklarierter statischer Kameraausschnitt zeigt dort
die tatsächliche Curriculum-Auswahl; Quellbild und Bedienung bleiben unverändert,
Ausschnitt und Quell-/Ausgabezeiten werden in der Provenienz dokumentiert.
Das für diese Aufnahme neu angelegte Demo-Lernprofil wurde
gelöscht. Die deutsche Fassung mit dem Gymnasium-Beispiel bleibt unverändert.

**Lokales Ergebnis:** Build und inhaltsadressierter Export sind abgeschlossen:
**260,102 Sekunden (4:20), 1920 × 1080**, englische
Untertitel und 16 englische Sprachsegmente mit Gemini 2.5 Flash Preview TTS,
Stimme **Sulafat**. Die 16 tatsächlich eingebundenen WAVs sind hashgleich mit
den technisch und modellgestützt geprüften englischen Sprachdateien. Eine direkte
Hörprobe durch den Assistenten war weiterhin nicht möglich. Die abschließende
Bildprüfung bestand für alle 25 Aufnahme-Screenshots und 29 Stichproben aus der
fertigen MP4, einschließlich Kameraausschnitt und korrigierter Kapitelhaltephasen.
Die englische Quickstart-Seite ist lokal an ihren eigenen Export gebunden;
ein Produktionsdeployment ist damit nicht verbunden.
Die tatsächliche Wiedergabe beider Sprachfassungen wurde am Desktop und bei
390 Pixel Handybreite geprüft: Poster, HTTP-Range-Auslieferung, Spulen, passende
Untertitel und Sprachwechsel im geöffneten Player bestanden. Die englische
Seite wurde zusätzlich bei 390 und 1280 Pixel Breite visuell geprüft.

App, Fotos und Voice-Mode werden in beiden Fassungen auf gekennzeichneten
Anleitungstafeln erklärt. Diese Tafeln sind keine Aufnahmen der nativen mobilen
Claude-App. Auch die echte englische Webinstallation ersetzt keine Neuaccount-
oder vollständige Lernbetriebs-/Tool-Abnahme.

## Guide-Freigabe vom 13. September 2026

Der Product Owner hat für den überarbeiteten Quickstart ausdrücklich den
Marketplace-Weg mit eingeschalteter automatischer Synchronisierung gewählt und
den Screenshot der Einrichtung bereitgestellt. Dies ist eine **Guide-Freigabe**
für die unverändert veröffentlichte Plugin-Version **1.1.5**, keine neue
Veröffentlichung und keine Behauptung einer abgeschlossenen Client-Abnahme.

Die Entscheidung ist in
[marketplace-publication.json](https://github.com/enpasos/skillpilot/blob/main/ai/claude/plugin/skillpilot-coach-v1/release/marketplace-publication.json)
an den bestehenden Kandidaten gebunden: Plugin-SHA-256
`8b1713178bbb289bc0b6669afa6e60328f2b362d42651353a78a869fe6aa76c1`,
Repository-Revision `228f6bd59f30fa03e3f0e44fa69ffaa122f98323` und
Tree-SHA-256 `c854f82f337200a75ee9ad1078d1f22b8c219e5e4543e0fa62da38a19b24f4b2`.
Am 13. September wurden das öffentliche Repository, dessen unveränderter
`main`-Stand, der Marketplace-Eintrag und die sieben veröffentlichten
Plugin-Dateien erneut lesend geprüft. Die Dateien entsprechen den lokalen
1.1.5-Quellen; der vorhandene vollständige Repository-Nachweis bleibt erhalten.

Damit dürfen die eigene Installationsseite und der Quickstart Marketplace-first
erklären. `published_pending_acceptance` sowie die ausstehenden Nachweise für
Neuinstallation mit frischem Konto, Migration und Marketplace-Refresh bleiben
unverändert. Weder Screenshot noch lokale Prüfung ersetzen diese Nachweise oder
aktivieren die Freigabe für eine vollständig abgenommene öffentliche Beta.

## Bauen

Voraussetzungen und technische Details stehen im
[Demo-Video-Werkzeug](https://github.com/enpasos/skillpilot/blob/main/tools/demo-video/README.md). Das verbindliche
[deutsche Claude-Quickstart-Szenario](https://github.com/enpasos/skillpilot/blob/main/tools/demo-video/scenarios/skillpilot-claude-quickstart.de.yaml)
und sein [englisches Gegenstück](https://github.com/enpasos/skillpilot/blob/main/tools/demo-video/scenarios/skillpilot-claude-quickstart.en.yaml)
enthalten Schritte, Sprechertext und Privatsphärenmasken. Vor einer neuen Aufnahme
die sichtbare Produktionsoberfläche prüfen. `sourceRevision` hält die lokale
Repository-Ausgangsbasis fest; ein lokaler Commit ist nicht automatisch die
aufgezeichnete Produktionsrevision. Die öffentliche Provenienz behauptet deshalb
keine verifizierte Produktions-Buildrevision.

```bash
cd tools/demo-video

# Erst Aufnahme und Maskierung prüfen, noch ohne kostenpflichtige Spracherzeugung:
npx tsx src/quickstart-build.ts --scenario scenarios/skillpilot-claude-quickstart.de.yaml --host-clips /absolute/private/claude-clips.json --record-only

# Dieselbe geprüfte Aufnahme mit Sprechertext, Tonspur und Untertiteln rendern:
npx tsx src/quickstart-build.ts --scenario scenarios/skillpilot-claude-quickstart.de.yaml --host-clips /absolute/private/claude-clips.json --reuse-recording

# Englisch mit den eigenen geprüften englischen Host-Clips:
npx tsx src/quickstart-build.ts --scenario scenarios/skillpilot-claude-quickstart.en.yaml --host-clips /absolute/private/claude-clips-en.json --record-only
npx tsx src/quickstart-build.ts --scenario scenarios/skillpilot-claude-quickstart.en.yaml --host-clips /absolute/private/claude-clips-en.json --reuse-recording
```

Das private Manifest enthält genau die vier geprüften Kapitelclips; Format und
Dateirechte sind im Werkzeug-README dokumentiert. Englisch erfordert ausdrücklich `language: "en"` im
Host-Clip-Manifest, Deutsch akzeptiert `"de"` oder den historischen fehlenden Wert.
Ein Sprachwiderspruch wird beim Import und beim Export abgewiesen. Der Builder
öffnet die Clips in lokalen Videoseiten, spielt jedes Kapitel vollständig bei Geschwindigkeit **1**
und ohne Quellton ab und zeichnet anschließend die First-Party-Schritte auf.
Er verwendet kein angemeldetes Claude-Browserprofil und greift nicht auf das
Firefox-Konto zu. Die echte Host-Aufnahme ist ein separater, bereits ausgeführter
Arbeitsschritt; der Importer stellt sie nicht nach.

Ohne `--reuse-recording` erstellt ein vollständiger Lauf eine neue
First-Party-/Clip-Wiedergabe-Aufnahme. Für Reuse immer dasselbe `--host-clips`
Manifest mitgeben; Clip-, Player-, Szenario- und Cleanup-Prüfsummen müssen
übereinstimmen. Eine alte Kartenaufnahme lässt sich nicht als Host-Aufnahme
weiterverwenden. TTS-Zugangsdaten werden ausschließlich über die dokumentierte
private Schlüsselkonfiguration geladen; `--secrets` erlaubt eine explizite
private Datei. Keine Schlüssel in Kommandos, Szenarien oder öffentliche
Artefakte schreiben.

Der Wrapper erfasst nur selbst erzeugte Lernprofile in einem privaten
Cleanup-Ledger und löscht sie auch nach Aufnahmefehlern. Bei ausstehender
Bereinigung keinen erfolgreichen Abschluss melden. Nach Prüfung, dass kein
anderer Lauf mehr aktiv ist, kann die dokumentierte Wiederherstellung mit
`--cleanup-only` erfolgen. Das Ledger und eine aktive Sperre nicht einfach
löschen; die Wiederherstellungsdetails stehen im Werkzeug-README.

## Prüfen und zur Veröffentlichung vorbereiten

1. Das komplette Video einschließlich aller Übergänge, Tonspur und Untertitel
   ansehen. Private IDs, Passwörter, Session-Kennungen und Kontodaten dürfen weder
   in Bild, Sprechertext, Untertiteln noch öffentlichen Metadaten auftauchen.
   Prüfen, dass Cockpit-Ansicht, aktives Ziel und tatsächlich gespeicherte Erfolge
   nicht miteinander verwechselt werden.
2. Die Dateien unter einer **neuen inhaltsadressierten Ablage** in
   `app/public/media/quickstart/` bereitstellen. MP4, Untertitel und
   Poster gemeinsam prüfen und ihre endgültigen URLs zentral in
   [quickstartVideo.ts](https://github.com/enpasos/skillpilot/blob/11a18d359079296fbc65075f359077029ca16cb2/app/src/config/quickstartVideo.ts) binden.
   Bereits veröffentlichte MP4-Dateien, insbesondere die historischen
   OpenAI-Review- und Quickstart-Artefakte, bleiben bytegenau unverändert.
3. Eine öffentliche `provenance.json` mit überprüfter Herkunft, Aufnahmegrenze
   und Dateiprüfsummen erstellen. Sie muss Anleitungstafeln und beigesteuerte
   Claude-Standbilder, echte aufgezeichnete Installationsschritte mit lokaler
   Clip-Wiedergabe und eine vollständige Lernbetriebsabnahme klar unterscheiden.
   Das private Build-Manifest nicht ungeprüft veröffentlichen:
   lokale Pfade, Zugangsdaten und Lernprofilkennungen gehören nicht hinein.
4. Deutsche und englische Anleitung mit dem jeweils passenden Video synchron halten:
   `docs/quickstart/story.de.md` beziehungsweise `story.en.md` und die jeweiligen
   Kopien in `app/public/` müssen identisch sein. Alte ChatGPT-Bilder nicht als
   aktuelle Claude-Schritte verwenden.
5. Beide Quickstart-Seiten am Desktop und in schmaler Handybreite prüfen:
   Wiedergabe, native Bedienelemente, Inline-Video, Poster, Untertitel und
   Sprachhinweise und den tatsächlichen Sprachwechsel. Englisch muss englischen
   Sprechertext und englische Untertitel verwenden, Deutsch seine eigenen
   unveränderten Medien. Der bestehende Check `npm --prefix app run test:public-overview`
   prüft auch den Quickstart-Player; tatsächliche Mediendateien zusätzlich prüfen.
   Dokumentationsindex und Links prüfen.

**Ein erfolgreicher lokaler Build ist kein Deployment.** Erst der reguläre
Anwendungsrollout veröffentlicht die neue Bindung und die statischen Dateien.
Danach die tatsächliche Auslieferung und Wiedergabe auf beiden öffentlichen
Quickstart-Seiten überprüfen. Das Tutorial ersetzt weiterhin keine echte
Claude- oder ChatGPT-Integrationsabnahme.

## Fünf-Minuten-Schnitt exportieren

Nach dem erfolgreichen Build den ausgegebenen, privaten Arbeitsordner übergeben:

```bash
cd tools/demo-video
npx tsx src/quickstart-export.ts output/skillpilot-claude-quickstart-2026-09-13-de-<build-key>
npx tsx src/quickstart-export.ts output/skillpilot-claude-quickstart-2026-09-13-en-<build-key>
```

Der Export prüft das abgeschlossene Manifest und die Quell-Prüfsummen. Ziel sind
ungefähr fünf Minuten in natürlichem Tempo, nicht exakt 300 Sekunden durch
Nachbeschleunigung. Nur einen Export verwenden, der Bild, Ton und Untertitel
ohne Tempokorrektur übernimmt. Bei Überlänge den Sprechertext überarbeiten und
neu bauen. MP4, Poster und VTT werden unter neuen SHA-256-Dateinamen erzeugt;
die ausgegebenen URLs anschließend in der zentralen Konfiguration einsetzen.
`browser.locale`, Szenario-ID und sichtbarer KI-Hinweis müssen sprachlich
zusammenpassen; die Ziele `/de/` und `/en/` bleiben getrennt. Eine fehlende
Sprachfassung fällt nicht auf das Video der anderen Sprache zurück.
`provenance.json` enthält die tatsächlichen Produktionsangaben und Hashes,
keine Lernprofil-ID. Der Export ist lokal und führt kein Deployment aus.
