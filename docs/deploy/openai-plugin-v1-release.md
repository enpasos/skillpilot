# SkillPilot Coach: Release, Rollback und Stilllegung

**Stand:** 1. Januar 2027

**Status:** Der aktuelle Paketstand ist **1.2.3**. Er ist seit dem 21. Dezember
2026 im Git-Marketplace für die Desktop-Beta veröffentlicht, sein Backend läuft
seit dem 8. Dezember 2026 auf der Produktion. Im persönlichen Konto
funktioniert der [Einstieg über die registrierte App in ChatGPT Web](#mobile-live).
Der [Entwurf 1.2.3](openai-plugin-v1-submission.md#portal-check-123) hat die
automatischen Prüfungen für Metadaten, Skill und MCP bestanden.
Die Host-Abnahme des Verzeichnispakets steht aus.
Die offizielle Einreichung bei OpenAI ist nicht erfolgt, und das Plugin
steht nicht im OpenAI-Verzeichnis. Version 1.0.0 wurde abgelehnt; die
anschließenden Entwicklungssperren sind aufgehoben. Die offenen Schritte stehen
im [Submission-Dossier](openai-plugin-v1-submission.md), die Nachweise je
Git-Veröffentlichung im
[Verteilungsnachweis](openai-beta-distribution-assessment.md) und die frühere
Geschichte in der [Review-Historie](openai-plugin-v1-review-freeze.md).

**Arbeitsreihenfolge seit 12. September 2026:** zuerst den laufenden Claude-Beta-
Betrieb stabilisieren, dann den bewährten Kandidaten gezielt im echten ChatGPT-
Host abnehmen und anschließend einreichen. Die begrenzten späteren Aufträge vom
24. September für Archivinstallation/native CIMD und vom 5. Oktober für die
bestehende Git-/Desktop-Beta samt normalem GUI-Start ergänzen diese Reihenfolge.
Am **19. Oktober** beauftragte der Product Owner die Umstellung auf das aktuelle
Deployment-Verfahren und die Prüfung von Mobilgeräten und Web. Ziel ist das
Remote-MCP-Plugin mit gebündeltem Skill im öffentlichen Verzeichnis. Die
Git-Beta bleibt der bestehende Desktopweg. Die folgenden Release-
Schritte gelten innerhalb dieser [verbindlichen Entwicklervorgabe](claude-beta-chatgpt-release-strategy.md);
Sicherheitsprüfungen und Einreichungsnachweise bleiben unverändert.

Dieses Runbook setzt den
[Versionierungs- und Lebenszyklusplan](../concept/runtime-workflows/openai-plugin-versioning-and-lifecycle.md)
operativ um. Es gilt für die dauerhafte Identität `skillpilot-coach`; der interne Adapter und der Runtime-Vertrag bleiben V1. Die Entscheidung vom 19. Oktober ersetzt die frühere öffentliche V1-Identität. Der [neutrale Cutover](openai-stable-origin.md) wird gesondert vorbereitet und abgenommen; diese Dokumentationskorrektur meldet keinen neuen Rollout.

## 1. Feste Identität und V1-Vertrag

| Bestandteil | Verbindlicher Wert |
| --- | --- |
| Plugin-Identität | `skillpilot-coach` |
| Anzeigename | `SkillPilot Coach` |
| aktueller Paketstand | `1.2.3`; im Git-Marketplace für die Desktop-Beta veröffentlicht; im OpenAI-Portal nicht eingereicht |
| Contract Major | `1` |
| Lifecycle-Policy | `policyRevision=5` |
| öffentlicher MCP-Endpunkt und OAuth Resource/Audience | `https://mcp-openai.skillpilot.com/mcp` |
| Protected Resource Metadata | `https://mcp-openai.skillpilot.com/.well-known/oauth-protected-resource/mcp` |
| Domain-Challenge | `https://mcp-openai.skillpilot.com/.well-known/openai-apps-challenge` |
| aktive MCP-Apps-UIs | genau zwei: Lernzielbild und Karteikartenlernen |
| Support-URL | `https://skillpilot.com/imprint` |
| Historisches Reviewvideo | `https://skillpilot.com/api/public/openai/review/skillpilot-coach-v1/1.0.0/sha256-20f5327535513df8b1c088b553195baf6ae339d57fc417b303488ae597644deb.mp4` (keine Abnahme des aktuellen Kandidaten) |
| Veröffentlichungsstatus | Git-Beta `1.2.3` veröffentlicht. Im Portal steht der unveröffentlichte Entwurf `1.2.3`. Der lokale Snapshot heißt `1.2.3-SNAPSHOT`. Frühere veröffentlichte Git-Pakete und Snapshots bleiben erhalten. |
| Quellpaket | `ai/openai plugin/skillpilot-coach/` |

Permanente SkillPilot-ID, CREATE/EXISTING, Providerhinweis sowie Curriculum,
Stage, Subjects, Profile und Personalisierung werden ausschließlich im
First-Party-WebGUI konfiguriert. Der normale Einstieg **Lernen starten** /
**Start learning** und der Cockpit-Einstieg führen zur Anbieterauswahl.
Für **ChatGPT Desktop (Beta)** erzeugt **Lernen mit ChatGPT starten** eine
frische opake `learningSessionId`; die vorbereitete Nachricht wird über den
App-Link in den Entwurf eines neuen lokalen Desktop-Chats übergeben und lässt
sich ersatzweise kopieren. `?coach=chatgpt-desktop` ist eine optionale
Vorauswahl, `?chatgptTest=1` bleibt eine kompatible Vorauswahl ohne separaten
Startkasten. OAuth autorisiert die feste App, wählt aber keinen Lernenden aus.

Ohne aktuelle Startnachricht ruft der Coach kein SkillPilot-Werkzeug auf. Er
gibt nur einen kurzen Hinweis in der Unterhaltungssprache mit dem festen Link
`https://skillpilot.com/` aus und stoppt. Zu Beginn jedes Learner-Turns muss
`get_skillpilot_context` im aktuellen Assistant-Turn erfolgreich sein. Nach
einer erfolgreichen Mutation ist ihr vollständiger Nachfolgerzustand für den
Rest desselben Assistant-Turns autoritativ und wird nicht neu geladen. Auf
`SESSION_REQUIRED`, `SESSION_RENEWAL_REQUIRED` und
`SESSION_VERSION_UNAVAILABLE` gibt der Coach `instruction` unverändert aus.
Fehlt es, verwendet er den exakten Eintrag aus `instructions` für die letzte
autoritative `communicationLocale`, andernfalls für die aktuelle
Unterhaltungssprache. Die exakte `startUrl` wird nur ergänzt, wenn sie nicht
bereits in der Instruktion steht. Es folgen keine Fachantwort, kein Retry der
alten Session und kein OAuth-Reconnect; die Fortsetzung erfolgt über die
WebGUI und die neu vorbereitete Nachricht in einem neuen Chat.

Der Draft bindet genau zwei aktive content-addressierte MCP-Apps-Ressourcen:

- `render_skillpilot_goal_visualization` bindet ausschließlich die aktive
  bild-only Lernzielressource;
- `start_skillpilot_memory_practice` bindet ausschließlich die aktive
  Karteikartenressource; die Kartenbewertung bleibt app-only und ungebunden.

Das aktuelle Paket 1.2.3 hat 16 Werkzeuge, darunter
`choose_skillpilot_completion_route` und
`confirm_skillpilot_completion_contract`. Vollständige Kontextantworten
enthalten den fertigen Lernplanstatus als `learningPlanToday` für die dauerhaft
gewählte Tages- oder Wochenbasis; jedes Fach wird unabhängig ausgewertet.
`resume_skillpilot_learning_plan` und `switch_skillpilot_learning_plan_subject`
ergänzen die planorientierte Fortsetzung beziehungsweise den expliziten Fachwechsel.
Der [verbindliche Lernplanstatus](../concept/didactic/unified-learning-plan-status.md)
legt die gemeinsame Mengenbilanz und Formulierung fest. Der Coach übernimmt
`learningPlanToday.text` wörtlich und die separate `activeGoalAnnouncement`
einmal beim Unterrichtseinstieg. Nach erfülltem Periodenpensum stoppt die
automatische Zielauswahl; zulässige aktive Ziele bleiben erhalten und weiteres
Lernen ist auf ausdrücklichen Wunsch möglich. Export und tatsächlich gesendete
Tool-Ergebnisse enthalten keine eigene Gesamtampel, Gesamtsummen oder alten
Plan-Zählfelder wie `extraCompletedToday`; das gilt auch für vollständige
Folgeantworten nach Zustandsänderungen.
Der früher nur lokal entworfene `get_skillpilot_daily_plan`-Aufruf gehört
nicht zur aktuellen Oberfläche. Für die neue Einreichung müssen genau dieser
Export, die aktuellen Testfälle und das tatsächliche Verhalten übereinstimmen.

Alle bereits an reale Test-Clients beworbenen Bild-Hash-URIs bleiben mit ihren
exakten Bytes passiv lesbar. Bei einer frischen `goalVisualization` plus
Renderer-Freigabe läuft der Renderer einmal als unmittelbar nächster
Werkzeugaufruf mit der unveränderten `goalId`; die
Top-Level-`stateVersion` wird in dessen Eingabe `expectedStateVersion`
kopiert. Eine alte oder bereits versuchte Freigabe wird nicht wiederverwendet.
Der Textpfad bleibt vollständig, auch wenn der Host die optionale UI nicht
darstellt.

Sessiongebundene Operationen und Write-Replays benötigen mindestens `PT1H`
Restlaufzeit; exakt eine Stunde ist gültig. Ein bereits committeter identischer
Write darf sein gespeichertes Resultat nur bei verfügbaren gepinnten
Workflow-/Curriculumversionen und unveränderter kanonischer Learner-Revision
replayen und führt keine Mutation erneut aus.

Für den kontrollierten Live-Test darf nur der First-Party-Launch das optionale
`diagnosticSessionTtlSeconds` akzeptieren. Das Feld ist ausschließlich bei
aktivem Diagnose-Gate, als ganze Zahl von `3601..86400` und höchstens bis zur
normalen `PT24H`-Laufzeit zulässig. Es gilt nur für die von diesem Request
erzeugte Session. Bereits der nächste Launch ohne Feld verwendet automatisch
wieder `PT24H`; die globale TTL wird für den Test nicht geändert.

Maschinenlesbare Quellen der Wahrheit sind:

- `.codex-plugin/plugin.json` für Paket-SemVer und Listing;
- `release/line.json` für Contract Major, Endpoint und Zustandsversionen;
- `release/lifecycle.json` für Support-, Publikations- und Startstatus sowie
  die monotone `policyRevision`;
- `contracts/drafts/openai/skillpilot-coach/<version>-SNAPSHOT/` für den
  fortschreibbaren aktuellen Draft; das abgelehnte `1.0.0-SNAPSHOT` bleibt
  unter der früheren Identität als historische Evidenz separat unveränderlich;
- `contracts/published/openai/skillpilot-coach/<version>/` und
  `contracts/openai/skillpilot-coach/release-index.json` ausschließlich für
  tatsächlich im OpenAI-Portal veröffentlichte Versionen.

Der Product Owner hat die Review-Sperre nach der Ablehnung ausdrücklich
beendet. `1.2.3` besitzt einen eigenen kohärenten Draft; `1.0.0` wird nicht
umetikettiert oder überschrieben. Eine künftige reale Veröffentlichung
versiegelt genau die veröffentlichte Version dauerhaft. Aktuelle fachliche,
Sicherheits- und Kompatibilitätstests ersetzen keine echte Client-Abnahme.

## 1.1 Zieloberflächen und der aktuelle ZIP-Weg

Der [aktuelle Submission-Guide](https://developers.openai.com/plugins/deploy/submission)
unterstützt unser Codex-Paketformat mit `.codex-plugin/plugin.json`,
`.mcp.json` und gebündeltem Skill. Ein neues Agent-Plugins-Format ist dafür
nicht nötig. Review-Fälle und Release Notes werden im ZIP-Manifest unter
`extensions.com.openai.review` beziehungsweise `publication` importiert.

| Weg | Verfügbarkeit und aktueller Nachweis |
| --- | --- |
| Bestehender Git-Marketplace | Desktop; Windows-Installation und Lernstart vom Owner bestätigt, vollständige Voice-Bildfolge weiter offen |
| Persönliches Plugin „SkillPilot Coach Web QA“ | [Im Handybrowser verbunden und im Chat ausgewählt](#mobile-live). Lernstand und Bild über die verbundene App in Codex abgerufen. Die Abnahme im mobilen Chat und in Live steht aus. |
| Persönliches Plugin „SkillPilot Coach“ 1.2.3 | [In ChatGPT Web verbunden und getestet](#mobile-live). Die private Variante nutzt die registrierte App. Am Handy und in Live noch zu prüfen. |
| Benutzerdefiniertes Remote-MCP-Plugin im eigenen Konto | Dokumentierter Weg für gezielte Web-Verbindungstests; Kontoberechtigung, exaktes hosted OAuth-Profil und tatsächlich geladene Skillbytes prüfen |
| Veröffentlichtes Remote-MCP-Verzeichnis-Plugin | Ziel für Desktop, Web und mobile ChatGPT-App; erst nach Review, Veröffentlichung und eigener Abnahme anbieten |
| Lokale schmale Browseransichten | Technische Vorprüfung der UI, keine Abnahme von iOS, Android oder ChatGPT Web |

OpenAI kann über Git importierte Plugins mit einer direkten MCP-Deklaration
als **Desktop only** markieren, auch bei einer HTTPS-URL. Ein Workspace-Import desselben
Git-Pakets erweitert diesen Weg nicht auf Web oder Mobilgeräte. Die bestehende
GUI-Auswahl bleibt deshalb bis zu nachgewiesener Verfügbarkeit
**ChatGPT Desktop (Beta)**. Siehe
[Pluginverwaltung](https://learn.chatgpt.com/docs/enterprise/plugin-management#desktop-only-plugins)
und [öffentliche Plugin-Oberflächen](https://learn.chatgpt.com/docs/plugins).

Die aktuelle deterministische Vorbereitung lautet vom Repository-Root aus:

```bash
node scripts/openai_plugin_release.mjs prepare
node scripts/openai_plugin_submission.mjs prepare
node scripts/openai_plugin_submission.mjs check
node scripts/openai_plugin_submission.mjs package --out-dir tmp/openai-submission-package
node scripts/openai_plugin_submission.mjs audit-zip --zip tmp/openai-submission-package/skillpilot-coach-1.2.3-submission.zip
```

Das ZIP und `submission-package.json` sind die konkreten Übergabeartefakte.
Der Bericht bindet alle acht Mitglieder und ihre Quellen mit SHA-256 und
benennt offene Schritte. Eine fehlende aktuelle Demo leert den importierten
Demo-Link ausdrücklich, damit das alte Video des abgelehnten Kandidaten nicht
unbemerkt erhalten bleibt. CI baut und prüft dasselbe ZIP und stellt es als
Artefakt bereit; die öffentliche Verzeichnis-Einreichung erfolgt dadurch nicht.

<a id="mobile-live"></a>

### Auf dem Handy mit ChatGPT Live testen

**Aktueller Stand im persönlichen Konto.** Am 1. Januar 2027 hat das private
Plugin **SkillPilot Coach** unter derselben Plugin-ID Version 1.2.3 erhalten.
Es nutzt die verbundene App von **SkillPilot Coach Web QA**. Beide
MCP-Konfigurationsdateien des privaten Vorgängers und die zusätzliche
MCP-Abhängigkeit des Skills sind entfernt. Name, Startvorschlag und private
Sichtbarkeit blieben erhalten. Web QA ist weiterhin auf 1.2.1.

Die automatisierte Prüfung in ChatGPT Web (Firefox) ergab Folgendes.

- Die Detailseite bot „Verbinden“ und danach „Im Chat ausprobieren“ an.
  Im vorher leeren Eingabefeld stand `@SkillPilot Coach` mit einer englischen
  Frage. Die Antwort darauf verlinkte SkillPilot, war aber länger als der im
  Skill geforderte Ein-Satz-Hinweis.
- In einem neuen Chat ersetzte die P2-Startnachricht die Frage. Der Coach
  lud „Warum Mathematik? – Denken, Muster & Zukunft“ und zeigte das
  eingebettete Lernbild im breiten und im schmalen Fenster. Das Bild trägt
  den App-Namen „SkillPilot Coach Web QA“. Daneben erschien ein zweiter
  Bildverweis mit dem Hinweis „Nicht verifiziertes Bild“.
- Auf eine eingetippte Nachfrage folgte ein neuer Abruf des Lernstands.
  „Sprachchat starten“ war bei leerem Eingabefeld in beiden Fenstergrößen
  verfügbar. Mikrofon und Live blieben aus. Das Beispielprofil wurde
  gelöscht und der anschließende Abruf ergab HTTP 404.
- Ein weiterer Versuch mit einem frischen Beispielprofil prüfte den
  Gerätewechsel bis zum Öffnen des Chats. Der QR-Code enthielt nur die
  private Chatadresse ohne Parameter. Im selben Konto öffnete sie in einem
  zweiten Firefox-Fenster die Frage zur Ankunftszeit beim Navigieren.
  Frage und Taste „Sprachchat starten“ waren bei 500 CSS-Pixeln sichtbar.
  Die Prüfung des Gerätewechsels auf ein echtes Handy steht aus.
- Zwei [weitere Webchats mit Kontrolle des Lernstands](../qa-ci/openai-portal-cases-on-production.md#web-20270101)
  liefen ohne Neustart. Im deutschen Beispiel P2 wechselte das Ziel erst
  nach der Bestätigung. Im englischen Beispiel P1 speicherte der Coach zu
  früh. Nach dem Ausrollen der geänderten Anweisung beide Fälle wiederholen.

**Ausgangslage vor dem Update.**
Am 1. Januar 2027 fand der Product Owner beide privaten Pakete über die
Plugin-Suche am Handy. Einen Filter „Persönlich“ sah er dort nicht. Die
Detailseiten wurden zusätzlich im selben angemeldeten Konto in Firefox
automatisch ausgelesen. Das breite und das schmale Fenster zeigten dieselben
Aktionen.

| Privates Paket 1.2.1 | Handy | Automatische Prüfung in ChatGPT Web |
| --- | --- | --- |
| SkillPilot Coach | Sichtbar, nicht auswählbar | Ein MCP-Server. „In der Desktop-App öffnen“ führt zu `/codex/open-app`. Kein Einstieg in den Webchat. |
| SkillPilot Coach Web QA | „Verbinden“ und „Im Chat testen“ separat. Verbunden und im Handybrowser ausgewählt. | Eine registrierte App. „Im Chat ausprobieren“ fügt die passende @-Auswahl ein. Lese- und Schreibrechte sowie alle 15 Modellwerkzeuge sind vorhanden. |

Der direkte Coach deklariert HTTPS und fordert keine lokale Ausführung.
Die interne Einstufung durch ChatGPT bleibt offen. Beim leeren Eingabefeld
bot der Browser „Sprachchat starten“ an, mit der noch ungesendeten @-Auswahl
„Senden“. Die Prüfung endete ohne Nachricht und ohne Mikrofonzugriff.
Ein neuer Abruf in Live und die native App bleiben separat nachzuweisen.

Am selben Tag las Codex über die verbundene Web-QA-App bei zwei frischen
P2-Beispielprofilen auf Produktion (Build `36711af4f00c`) den Lernstand aus.
Nach der Empfangsbestätigung kam jeweils „Warum Mathematik? – Denken, Muster
& Zukunft“ zurück. Ein weiterer Abruf bestätigte Ziel und Stand. Im zweiten
Lauf lieferte das Bildwerkzeug die Bildreferenz für dieses Ziel. Die Anzeige
im Chat bleibt offen. Beide Profile wurden gelöscht und beim Nachlesen mit
HTTP 404 bestätigt.

Für den privaten Test bleibt Web QA verbunden. Für das öffentliche
Verzeichnis verlangt [OpenAI](https://developers.openai.com/plugins/deploy/submission#automatically-provide-submission-and-review-information)
den direkt konfigurierten MCP-Server. Die Web-QA-Referenz auf eine bestehende
App ist dafür nicht zulässig. Die Verzeichnisversion 1.2.3 braucht einen
eigenen Test.

**Gerätetest für die jeweilige Version.**

1. **Zugang prüfen.** Zuerst die Aktionen der Detailseite im angemeldeten
   Browser vergleichen. Bei ausschließlichem Verweis auf die Desktop-App
   entfällt der Handytest dieser privaten Variante. Für den Chat die
   registrierte App verwenden und bei Bedarf „Verbinden“ wählen.
2. **Beispiel starten.** [P2](https://skillpilot.com/review/P2) im Handybrowser
   in einem zweiten Tab mit dem Prüfzugang öffnen. „Beispielprofil vorbereiten“
   und „Lernen starten“ wählen, die private Nachricht kopieren. Mit „Im Chat
   testen“ einen neuen Chat öffnen oder den bereits geöffneten leeren Chat
   nutzen. `@SkillPilot Coach` beibehalten, eine etwaige vorausgefüllte
   Frage durch die Startnachricht ersetzen und absenden.
   Das erwartete Ziel ist der Mathematik-Einstieg. Den erfolgreichen
   Kontextabruf und das sichtbare Lernbild einzeln prüfen.
3. **Live einschalten.** Im selben Chat sagen „Lies meinen Lernstand bitte
   noch einmal aus SkillPilot.“ Einen **neuen** erfolgreichen Abruf prüfen.
   Eine Wiederholung aus dem Chatverlauf lässt das Ergebnis offen.
   [Live](https://help.openai.com/en/articles/20001274-chatgpt-voice) verlangt
   für erforderliche Freigaben einen Tipp auf dem Bildschirm. Fehlt Live im
   Handybrowser, denselben Chat in der ChatGPT-App öffnen und die Ergebnisse
   für Browser und App getrennt festhalten.
4. **Speichern prüfen.** Den Einstieg im Gespräch abschließen und den
   gespeicherten Stand in einer frischen Sitzung mit demselben Beispiel
   kontrollieren. Danach „Beispielprofil löschen“ wählen.

Für den Test mit eigenem Lernprofil öffnet nach dem Frontend-Deployment
`/?start=coach&coach=chatgpt-mobile-test` die manuelle Übergabe.
„Startnachricht kopieren“ und „ChatGPT öffnen“ sind getrennte Aktionen.
Der Link führt immer zu `https://chatgpt.com/` und überträgt keine
Startnachricht. Bei gesperrter Zwischenablage kann die markierte Nachricht
von Hand kopiert werden. Der Weg über das Cockpit zurück zum Coach erhält
die Auswahl für den Handytest. Der normale Desktop-Start bleibt unverändert.

Pro Versuch Plattform, App-Version, Plugin und Version, Kontotyp,
Verbindungsstatus, Textabruf, Live-Abruf und gespeicherten Stand getrennt
festhalten. Keine IDs, Startnachrichten oder Zugangsdaten aufzeichnen.
Mit der Verzeichnisversion auf iOS und Android über unabhängige persönliche
Konten wiederholen, bei ausgeschaltetem Desktop.

### Von SkillPilot zur öffentlichen Plugin-Seite

1. Bis zur Veröffentlichung bleibt `VITE_CHATGPT_PUBLIC_PLUGIN_URL` leer.
   Die normale Coachwahl bietet dann weiter die Desktop-Beta an.
   Den Link des privaten Kontos auch ohne `?view=personal` weglassen.
2. Sobald OpenAI den Kandidaten freigegeben und der Product Owner ihn
   veröffentlicht hat, die Detailadresse aus dem öffentlichen Verzeichnis
   in einem unabhängigen Konto am Handy öffnen. Installation, Verbindung
   und Auswahl von „SkillPilot Coach“ im Chat prüfen. Die Form einer URL
   allein sagt nichts über die Zugriffsrechte aus.
3. Die geprüfte Adresse beim Frontend-Build als `VITE_CHATGPT_PUBLIC_PLUGIN_URL`
   setzen. Erlaubt ist `https://chatgpt.com/plugins/<Kennung>` mit optionalem
   Schrägstrich am Ende und optionalem `?open_in_app`. Gleichzeitig die
   [freigegebenen Texte](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/submission/approved-directory-wording.md)
   für den Veröffentlichungstag übernehmen und die öffentlich sichtbaren
   Zugangshinweise prüfen. Zum Zurückschalten ohne Adresse neu bauen.
4. „Jetzt lernen“ mit einer neuen und einer vorhandenen ID prüfen. Nach
   abgeschlossener Personalisierung „ChatGPT“ wählen. `/?start=coach&coach=chatgpt`
   wählt denselben Weg vor. Der Einrichtungslink öffnet nur die Plugin-Seite.
   Nach der Rückkehr zur SkillPilot-Seite bereitet „Lernen mit ChatGPT starten“
   die Nachricht vor. Wer schon verbunden ist, kann diesen Knopf sofort nutzen.
   Für den bisherigen Desktop-Test bleiben `/?start=coach&coach=chatgpt-desktop`
   und `/?start=coach&chatgptTest=1` erhalten.

`npm --prefix app run test:chatgpt-mobile-start` prüft beide Konfigurationen
mit simulierten Serverantworten in Chromium. Für die Abnahme von ChatGPT
und Live gelten die Gerätetests oben.

### Hosted OAuth für Web und Mobil prüfen

Das Paket erklärt OAuth mit `client.mode=cimd`. Diese Registrierungspräferenz
wählt keinen Lernenden, erzeugt keinen neuen Client und lockert keine
serverseitige Bindung. Der native Client unter `/oauth/codex/...` mit
Loopback-Callback bleibt sein eigener Public-Client mit PKCE. Für den hosted
Client gelten dessen exakt konfigurierte CIMD-Identität, JWKS und Callback.

Die [aktuelle Auth-Anleitung](https://developers.openai.com/plugins/build/auth)
beschreibt für hosted CIMD OpenAIs verwaltete Signierschlüssel und öffentliche
JWKS. Die fehlende Schlüssel-Eingabemaske für einen manuell vorregistrierten
JWT-Client ist damit keine grundsätzliche Sperre für automatisches CIMD.

Für die tatsächliche Verbindung:

1. Im vorgesehenen Konto den dokumentierten
   [Remote-MCP-Testweg](https://developers.openai.com/plugins/deploy/connect-chatgpt#add-the-mcp-server)
   verwenden, beziehungsweise den Remote-Server des hochgeladenen ZIPs verbinden.
   Der Endpunkt bleibt exakt `https://mcp-openai.skillpilot.com/mcp`.
2. Die tatsächlich angezeigte hosted CIMD-URL und Redirect-URI mit der
   geschützten Serverkonfiguration vergleichen. Aktuelle Verbindungen können
   callback-spezifische URLs besitzen. Weder eine neue ID erraten noch den
   nativen Desktop-Pin dafür verwenden. Öffentliche Discovery beweist nicht,
   welcher konkrete hosted Client im Betrieb konfiguriert ist.
   Weist der offizielle Entwurf eine eigene Identität aus, ergänzt das
   [Portalprofil](oauth-client-authentication.md#zweite-gehostete-verbindung-für-den-offiziellen-portalentwurf)
   den bisherigen Hosted-Client.
3. OAuth-Verbindung und Erneuerung, tatsächlich geladenen Coach-Skill,
   Werkzeugaufrufe, bestätigte Speicherung und Fortsetzung mit zwei Bildern
   gegen den real deployten Kandidaten prüfen. Erst ein geladener Remote-Server
   ohne den richtigen Skill belegt noch keinen vollständigen Coach.
4. Web, iOS und Android jeweils separat protokollieren. Text und Voice sind
   getrennte Prüfungen; lokale Browsergrößen ersetzen sie nicht. Keine echten
   Lernendenkonten oder Session-Capabilities in öffentliche Nachweise übernehmen.

Die technische Voraussetzung ist weiter ein einziger öffentlicher MCP-Endpunkt
mit getrennten, exakt gebundenen OAuth-Profilen und unabhängiger Lernsession.
Portalzugänge, Geheimnisse, Produktionseinstellungen und die eigentliche
Veröffentlichung bleiben explizite operative Schritte nach den lokalen Prüfungen.

## 2. Release vorbereiten

Die folgenden lokalen Vorbereitungsschritte sind für den neuen Nachfolger
freigegeben. Der maschinelle Guard schützt weiterhin die abgelehnte Historie
und tatsächlich veröffentlichte Versionen, nicht alte Live-Dateihashes.

1. Release Notes, Lifecycle, Listing, Skill, Policy, Serververtrag, aktuelle
   Testfälle und zentrale Dokumentation gemeinsam für den aktuellen Kandidaten
   `1.2.3` prüfen. Bereits veröffentlichte Git-Paketbytes bleiben unverändert;
   weitere Paketkorrekturen benötigen eine neue Version.
   Die aktuelle Veröffentlichung verwendet ausschließlich den MCP-Server;
   die frühere `.app.json`-Referenz gehört nicht in das neue Installationspaket.
   Das Installationsarchiv behält seine eigene Allowlist. Der neue Submission-
   ZIP enthält dieselben Installationsdateien sowie `LICENSE`; allein sein
   Manifest erhält die aus den geprüften Quellen abgeleiteten öffentlichen
   Review-Felder und Release Notes. Private Review-Zugänge gehören nicht hinein.
2. Die V1-URLs bleiben feste Vertragswerte im Backend-Artefakt. Geheimnisse und
   OAuth-Clientwerte bleiben ausschließlich in geschützter Konfiguration.
3. Generische und versionsspezifische Gates ausführen:

   ```bash
   ./scripts/verify_openai_v1_mtls_edge.sh --static
   npm --prefix "ai/openai app" test
   node scripts/check_openai_plugin_review_freeze.mjs
   node scripts/check_openai_plugin_versioning.mjs
   node scripts/check_skillpilot_coach_plugin.mjs
   node scripts/openai_plugin_release.mjs candidate
   ```

4. Den internen Draft erzeugen oder aktualisieren:

   ```bash
   node scripts/openai_plugin_release.mjs prepare
   ```

   `prepare` ersetzt nur den aktuellen unveröffentlichten Portal-Draft-Snapshot.
   Es ändert weder SemVer noch Published-Index und stoppt bei der abgelehnten
   `1.0.0`, tatsächlich im OpenAI-Portal veröffentlichten Versionen, fehlenden versionierten
   Installationsdateien oder Symlinks. Alte Snapshot-/Video-Bytes bleiben exakt.
5. Quellen und Draft reproduzierbar prüfen:

   ```bash
   node scripts/openai_plugin_release.mjs verify
   npm --prefix app run check:docs-links
   npm --prefix app run check:docs-indexes
   git diff --check
   ```

6. Nur nach separater Rollout-Freigabe Backend und V1-Edge geordnet ausrollen:
   Die aktuelle Entwicklungsfreigabe umfasst dies nicht. In der geschützten
   Backend-EnvironmentFile zunächst `observe` vorbereiten; CA-Bundle,
   root-eigene Modusdatei und Loopback-Verifier mit
   `install_openai_v1_mtls_edge.sh --mode observe` staged installieren und
   prüfen; anschließend die Nginx-Vorlage installieren. Der Installer editiert,
   testet oder reloadet Nginx niemals. Vor der Aktivierung folgen als root
   `verify_openai_v1_mtls_edge.sh --preflight --expected-mode observe` und ein
   explizites `nginx -t`; danach zuerst das Backend neu starten und erst dann
   Nginx reloaden. Abschließend den Runtime-Smoke und einen realen
   ChatGPT-Toolaufruf nachweisen. Der spätere Wechsel auf `enforce` folgt
   derselben EnvironmentFile → Installer → Preflight → `nginx -t` →
   Backend-Restart → Nginx-Reload →
   Runtime-/ChatGPT-Evidence-Reihenfolge.
7. Erst nach diesen Nachweisen die App-Metadaten aktualisieren und in einem
   frischen Chat erneut scannen.

## 3. Release-Acceptance

Vor einer Portalaktualisierung sind mindestens folgende Nachweise erforderlich:

1. Discovery, Domain-Challenge, OAuth/PKCE, Resource-/Audience-Prüfung,
   Callback-Allowlist, Scope-Fehler und Revocation sind grün; Geheimnisse
   erscheinen weder in Antworten noch Logs.
2. Der root-eigene und der Backend-mTLS-Modus stehen beide auf `enforce`.
   Ein externer `/mcp`-Aufruf ohne Clientzertifikat endet mit `403`; ein realer
   ChatGPT-Toolaufruf erhöht `mtls_edge_verified`, ohne einen Reject im
   Journal des mTLS-Verifiers oder einen Backend-Assertion-Reject
   (`mtls_edge_rejected`) für diesen Aufruf zu erzeugen. Metadata und
   Domain-Challenge bleiben ohne Clientzertifikat
   erreichbar.
3. CREATE und EXISTING, Providerhinweis und alle Level-2-Dimensionen
   funktionieren ausschließlich im First-Party-WebGUI.
4. Zwei aufeinanderfolgende WebGUI-Starts erzeugen verschiedene Sessionwerte
   und jeweils einen neuen Chat. Permanente SkillPilot-ID, OAuth-Werte und
   interne Lernziel-ID erscheinen nicht in der Startnachricht.
5. Ohne aktuelle Startnachricht erfolgt kein Toolaufruf, sondern nur der feste
   WebGUI-Hinweis. Mit Startnachricht läuft zu Beginn jedes Learner-Turns ein
   erfolgreicher aktueller Kontextabruf. Nach einer erfolgreichen Mutation
   wird ihr vollständiger Nachfolgerzustand im selben Assistant-Turn ohne
   redundanten Kontextabruf verwendet.
6. Die drei Session-Recovery-Codes ergeben ausschließlich die servereigene
   Instruktion und nötigenfalls die nicht duplizierte `startUrl`; Fachantwort,
   OAuth-Neuverbindung und Weiterarbeit mit der alten Session bleiben aus.
7. Chatseitig funktionieren nur die ausdrücklichen Level-3-Änderungen von Fokus
   und aktivem Ziel. Level 2 wird weder abgefragt noch mutiert.
8. `resources/list` enthält genau zwei aktiv gebundene UI-Ressourcen und alle
   beworbenen Vorgänger byte-identisch passiv. Bild- und Kartenwerkzeug binden
   ausschließlich ihre jeweilige aktive Ressource.
9. Das Lernzielbild erscheint nur bei frischer passender Projektion und
   Freigabe. Ohne Bild, bei Clusterzielen oder nach veralteter Freigabe gibt es
   keinen Renderer-Aufruf und keine leere UI; der Text bleibt vollständig.
10. Normales Karteikartenlernen verändert nur die Wiederholungsplanung und bleibt
   vom strengen Verified Recall getrennt. Orientierung, dialogisches Lernen,
   Mastery und Prüfung erfüllen ihre jeweiligen Evidenz- und Feedbackregeln.
11. Der Session-Guard akzeptiert exakt `PT1H`, lehnt Operationen und Replays
    darunter ab und replayt einen zulässigen identischen Write nur bei
    unveränderter kanonischer Learner-Revision ohne neue Mutation.
12. Der requestlokale Test mit `3660` Sekunden oder optional `5400` Sekunden
    zeigt den Guard-Übergang. `3600`, `86401`, Werte über der normalen Laufzeit
    und das Feld bei deaktiviertem Gate scheitern fail-closed. Der unmittelbar
    folgende Launch ohne Feld liefert wieder `PT24H`.
13. Sicherheits-, Datenschutz-, Rechts-, Client- und Verhaltensabnahme sind
    dokumentiert. Dieses Runbook behauptet keinen zusätzlichen
    ID-in-Komponente-Submission-Blocker; die V1-Identitätsverarbeitung liegt im
    First-Party-WebGUI.
14. Das historische 1.0.0-Reviewvideo bleibt ohne Anmeldung unter
    `https://skillpilot.com/api/public/openai/review/skillpilot-coach-v1/1.0.0/sha256-20f5327535513df8b1c088b553195baf6ae339d57fc417b303488ae597644deb.mp4`
    erreichbar und byte-identisch. Es ist keine Verhaltensabnahme des
    aktuellen Kandidaten. Vor einer erneuten Einreichung muss eine passende aktuelle
    Aufnahme gesondert erstellt, geprüft und unter eigener content-addressierter
    URL bereitgestellt werden; Größe, SHA-256, `video/mp4`, Byte-Range-Abruf und
    OpenAI-Origin/CORS-Preflight für `GET` und `Range` sind erneut nachzuweisen.

Erst nach erfolgreichem **Publish** im OpenAI-Portal wird der geprüfte Draft
unveränderlich registriert:

> Die jetzige Entwicklungsfreigabe enthält ausdrücklich keine
> Publikationsregistrierung. `record-published` bleibt auch mit beiden Flags
> gesperrt. Erst nach realem Portal-Publish und separater Autorisierung darf
> der Status mit dem aktuellen Kandidaten und Nachweisen fortgeschrieben werden.

```bash
node scripts/openai_plugin_release.mjs record-published \
  --confirm-openai-published \
  --confirm-mtls-enforced-and-verified
```

Vorher darf `release-index.json` die Version nicht als veröffentlicht führen.

## 4. mTLS-Betrieb und CA-Pflege

Mindestens alle 90 Tage werden die offiziellen OpenAI-Root- und Connectors-
Intermediate-Dateien gegen die gepinnten Repositorydateien, Hashes,
Fingerprints, Gültigkeitszeiträume und die dokumentierte Kette geprüft. Es gibt
keinen automatischen Download in Produktion. Eine Änderung wird als
reviewpflichtige CA-Rotation gemäß der
[CA-Provenienz](https://github.com/enpasos/skillpilot/blob/main/deploy/openai-mtls/PROVENANCE.md) mit statischem Gate,
Preflight, Runtime-Smoke und realem ChatGPT-Positivtest ausgerollt; bei
überlappenden OpenAI-Ketten wird ein überlappender Trust-Cutover geplant.
Spätestens 90 Tage vor CA-Ablauf muss die Nachfolgestrategie bestätigt sein.
Im Regelbetrieb werden `mtls_edge_verified`, `mtls_edge_observed_no_cert` und
der Backend-Assertion-Counter `mtls_edge_rejected` überwacht. Zertifikats- und
No-Certificate-Rejects entstehen bereits vor Spring und werden deshalb über
das begrenzte Journal des mTLS-Verifiers sowie den öffentlichen `403`-Edge-
Status beobachtet. Fehlende verifizierte Aufrufe oder steigende Reject-Signale
werden vor dem nächsten Release geklärt.

## 5. Rollback innerhalb von V1

Ein Rollback ändert weder Plugin-Identität noch Contract Major, MCP-Origin oder
OAuth-Resource.

1. Schreiboperationen bei Datenintegritätsrisiko über den Kill-Switch
   deaktivieren.
2. Den letzten grünen Backend-/Edge-Build wiederherstellen.
3. Für eine veröffentlichte Version nur den unveränderten Snapshot unter
   `contracts/published/` verwenden.
4. Fehlerhafte veröffentlichte Skill- oder Listing-Metadaten mit einer neuen
   kompatiblen Patchversion beheben; eine publizierte Version nie neu befüllen.
5. OAuth-Tokens oder Lernsessionen nur bei einem konkreten Sicherheits- oder
   Datenintegritätsgrund pauschal widerrufen.

## 6. Deprecation, Unpublish und Löschung

Die Zustandsänderung beginnt in `release/lifecycle.json`:

- `SUPPORTED`: funktionsfähig und sicherheitsgepflegt, aber nicht empfohlen;
- `DEPRECATED`: funktionsfähig mit Nachfolger und veröffentlichten Fristen;
- `UNPUBLISHED`: keine Neuinstallation, bestehende Installationen bleiben bis
  zum dokumentierten Supportende funktionsfähig;
- `RETIRED`: kontrollierte Ablehnung ohne Verlust globalen Lernstands.

Unpublish ist kein technischer Shutdown. Eine Linie wird erst gelöscht, wenn
Support-, Unpublish- und Löschfristen abgelaufen sind, keine unterstützten
Installationen oder Migrationspfade verbleiben und globale Mastery unabhängig
erhalten bleibt. Veröffentlichte Snapshots, Release Notes und Auditnachweise
bleiben unveränderlich. MCP-Origin, OAuth-Resource und UI-Artefakte werden erst
nach dem letzten unterstützten Client entfernt.

Eine zukünftige V2 überschreibt V1 nie still. Beide Linien besitzen getrennte
Identitäten, Origins, Resources, Skills, Snapshots, Telemetrie und
Lebenszyklen.
