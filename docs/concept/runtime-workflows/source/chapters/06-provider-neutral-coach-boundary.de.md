## Kommunikationsvertrag zwischen ChatClient und SkillPilot-Backend {#sec:provider-neutral-coach-boundary}

:::note{title="Status und Geltungsbereich"}
Kanonische, providerneutrale Kommunikationsnorm für alle SkillPilot-Lerncoaches (OpenAI MCP App, Claude Connector V1, Gemini Connector V1, künftige Provideradapter und neue Coach-Werkzeuge). Sicherheits-, Session-, Didaktik- und Deploymentdokumente konkretisieren diese Grenze, dürfen sie aber nicht abweichend neu definieren. Eine erfolgreich getestete Provider-Lane (wie Geminis kontrollierter Web-Test im [Gemini-Integrationsrunbook](repo:docs/deploy/gemini-integration.md)) belegt keine Abnahme anderer Hosts, Konten oder Oberflächen.
:::

### Kernsatz, Verantwortungsmatrix und minimaler Turn-Vertrag {#sec:coach-boundary-matrix}

:::principle{title="Ein Satz legt die Grenze fest"}
Der ChatClient versteht und formuliert; das Backend weiß, entscheidet, validiert, speichert und liefert den nächsten technischen Schritt.
:::

Ein Sprachmodell ist stark beim Verstehen freier Sprache, beim Erkennen fachlicher Muster, beim dialogischen Erklären und beim semantischen Vergleich gleichwertiger Lösungswege; das Backend ist stark bei Identität, aktuellem Zustand, exakten Mengen und Reihenfolgen, Berechtigungen, Transaktionen, Nebenläufigkeit, Persistenz und reproduzierbaren Entscheidungen.

:::table{cols="3.2cm,6.0cm,X"}
| Beteiligter | Besitzt | Besitzt ausdrücklich nicht |
| --- | --- | --- |
| **Lernende Person** | Lernabsicht, Antworten, freie Formulierungen, ausdrückliche Zustimmung | technische IDs, Zustandsversionen, Retry-Schlüssel, Toolreihenfolgen |
| **ChatClient / Modell** | Sprachverstehen, eindeutige Intent-Zuordnung zu frischen Optionen, didaktischen Dialog, fachlich-semantischen Vergleich, Formulierung | autoritativen Lernzustand, Auswahlmengen, Workflowfortschritt, Persistenzerfolg, Berechtigung |
| **Provideradapter** | kleine use-case-orientierte Werkzeugoberfläche, sichere Projektion, lokalisierte Darstellung, Transportbindung | eigene Fachdatenbank, rohe Domain-DTOs, promptbasierte Sicherheitsgarantien |
| **SkillPilot-Backend** | Identität, Session, Curriculum, Personalisierung, Fokus, aktives Ziel, Frontier, Mastery, Recall, Prüfungsfreigabe, IDs/Capabilities, Mengen, Reihenfolge, State, Concurrency, Idempotenz, Persistenz, Fortsetzung | freie Sprachinterpretation oder semantische Beurteilung sichtbarer Lernendenarbeit |
| **App-Widget** | direkte deterministische Interaktion innerhalb seines engen UI-Workflows | Ersatz für Backendzustand oder allgemeine Chat-Orchestrierung |
:::

Die Sitzungssprache (`communicationLocale` des jüngsten autoritativen Vollergebnisses) ist Backendzustand und wird nie aus Toolnamen, Hostlocale oder Curriculumsprache erraten. Mit ihr beginnt das Gespräch. Spricht oder schreibt die lernende Person erkennbar eine andere Sprache oder wünscht sie eine, folgt der Coach ihr. Lerninhalte in einer anderen Sprache übersetzt er treu in die Gesprächssprache; Formeln, Zahlen, Einheiten und die Nummerierung von Teilaufgaben bleiben unverändert, und einen übersetzten Zieltitel nennt er einmal mit dem Originaltitel in Klammern (Entscheidung des Product Owners vom 29. November 2026). Gibt es einen verfassten Text der Sitzungssprache, gibt das Backend stattdessen diesen aus, in jedem Fach und jeder Spur: Eine englische Sitzung liest die englischen Felder (`titleEn`, `descriptionEn`, Aufgabe, Lösung und Bewertungsschritte einer Prüfung, Linktexte) und sonst das Hauptfeld; eine deutsche Sitzung liest das Hauptfeld (Entscheidung des Product Owners vom 30. November 2026). Der Coach übersetzt nur, was in dieser Sprache keinen verfassten Text hat.

#### Der minimale Turn-Vertrag

```text
neue Lernendennachricht -> genau ein frischer Vollzustand -> Entscheidung:
  +-- sprechen / fragen / gebundene UI-Aktion --> sichtbare Antwort
  +-- hoechstens eine eindeutige Mutation --> autoritativer Nachfolgerzustand
        +-- fortbestehende eindeutige Absicht erneut anwenden
        +-- sprechen / gebundene UI-Aktion --> sichtbare Antwort
```

1. Nach einer neuen Nachricht liest der Coach genau einmal den aktuellen Kontext. Er fragt im selben Zug nicht wiederholt nach Änderungen.
2. Der jüngste erfolgreiche Vollzustand bestimmt Sprache, Lernstand, Optionen und zulässige Aktionen.
3. Liefert eine Aktion einen vollständigen Nachfolgerzustand, ersetzt er sofort den bisherigen Kontext. Ein erneuter Abruf erfolgt nur auf ausdrückliche Anweisung des Ablaufs, etwa nach Bestätigung eines ausstehenden Abschlussvertrags.
4. Eine knappe Bestätigung einer Bild- oder Kartenanzeige ersetzt keinen Vollzustand. Für einen eigenen Ablauf wie Verified Recall gilt die vom Server angegebene Fortsetzung.
5. Bei State-Konflikt wird genau einmal frisch geladen und neu bewertet; wiederholte Konflikte oder harte Fehler stoppen den Ablauf transparent.

#### Auswahl bei Einheitenaufträgen

Ein durch `unitAssignment` gespeicherter Lernblock bindet die gewählte Abschnittsfassung. `subjects[].unitAssignments` im gemeinsamen Status beschreibt ihre Auswertbarkeit und ihren Abschluss. Die drei Gründe im Plandetail sind `unit-assessment-choice-required`, `unit-assignment-unavailable` und `unit-assignment-completed`. Für Zustand, Pflichtteile und Belegzählung ist der gemeinsame Lernplanstatus verbindlich. [Vertrag für Einheitenaufträge](repo:docs/concept/didactic/unified-learning-plan-status.md#sec-implicit-completion)

Wenn die nächste Entscheidung die Wahl eines Prüfungsteils ist, gibt die Coachsteuerung `guidance.state=unitChoice` zurück. Der Coach bietet die aktuell zulässigen Prüfungsteile zur Wahl an. Bei einer abgeschlossenen Einheit führt `unitComplete` auf ausdrückliches „weiter“ zur freiwilligen Zielwahl innerhalb dieser Einheit. Ein eigener fälliger und erreichbarer Auftrag hat Vorrang. Der Server validiert jede Fortsetzung erneut. Ein Aufruf ohne zulässiges Ziel lässt Fortschritt, Prüfungsbelege und aktives Ziel unberührt.

Zu einem ausdrücklich genannten Fach veröffentlicht der Server die verfügbare Fachwahl. Für ein freiwillig gewähltes Ziel bestätigt der Claude-Adapter bei Bedarf zuerst den angebotenen Abschlussvertrag und lädt die aktuellen Auswahlmöglichkeiten. Eine passend veröffentlichte Einzelaktion kann den Lernweg starten. Der Titel in der Tagesübersicht allein ist ein Anzeigehinweis. Fehlt eine passende Aktion, verweist der Coach derzeit auf **Freiwillig weiterlernen** im Cockpit. Dieser Rückfall und die unten beschriebene Prüfungsauswahl im Cockpit sind offene Lücken gegenüber dem verbindlichen Chat-Lernweg in Abschnitt~@ref{sec:learning-workflow}.

Claude und Gemini können diese Auswahlzustände direkt benennen. Der bestehende OpenAI-Vertrag bildet sie auf `blocked` beziehungsweise `complete` ab und erläutert die konkrete Wahl im Handlungshinweis. Eine Lane ohne eigene gültige Prüfungsaktion verweist für die Auswahl ins Cockpit. Jeder Anbieter verwendet ausschließlich seine veröffentlichten Auswahlmöglichkeiten und die vom gemeinsamen Backend erteilten Fähigkeiten.

#### Fokuswahl im Chat

Im Chat wechselt der Fokus nur auf eine frisch veröffentlichte Navigationsoption: Der Coach liest die Navigationsoptionen und gibt die `goalIds` genau einer Option zurück (Claude und Gemini: `get_skillpilot_navigation_options` und `set_skillpilot_focus`; die OpenAI-Spur: ihre Bereichsnavigation und das Setzen des Bereichs); jede andere Wahl lehnt der Server ab. Seit dem 3. Dezember 2026 (von Claude unter der Generalfreigabe des Product Owners entschieden und ihm berichtet) enthalten die Optionen nach den umfassenderen Fokussen, den deklarierten Einheiten, den durch ein Lernmaterial gebundenen Einheiten und den Wurzeln auch die direkten Kindeinheiten des wirksamen Fokus im Baum der lernenden Person: für einen Abschnitt seine Kindabschnitte und die dort platzierten Katalogcluster, für die Wurzel eines Fachs die oberste Ebene seiner Ansicht. Eine Kindeinheit wird angeboten, solange sie ein reguläres Ziel enthält, das die lernende Person nicht bestanden hat, nach demselben Test wie bei den umfassenderen Fokussen und ohne Abschlussberechnung; ein Abschnitt ohne Ziel wird nie angeboten, ebenso wenig ein atomares Ziel, das die Frontier anbietet. Jeder Schritt fügt eine Ebene hinzu, in der Reihenfolge des Baums und jede Option nur einmal; ein Abschnitt mit genau den Zielen seines Elternteils ist kein Schritt und steht für seine Kinder. Der Eintritt in eine Kindeinheit folgt den unveränderten Regeln, zuerst ihr eigener Einstieg, wo sie einen hat. Ein Fach ohne Ansicht wird seit dem 4. Dezember 2026 ebenso navigiert: Ein Katalogfokus bietet seine Kindcluster im Katalogbaum der lernenden Person an, ein Fokus mit genau den Zielen einer Katalogwurzel (die Übersichtswurzel einer lernenden Person, die keinen Fokus gewählt hat) bietet die oberste Ebene dieser Wurzel an, und seine Einheiten werden nicht mehr alle auf einmal aufgeführt; nur die Einheiten, die ein Kurs oder eine Ansicht deklariert, bleiben in einer Liste. Ein Cluster ohne Ziel wird nie angeboten. Das Cockpit liest diese Optionen nicht.

Nennt die lernende Person ein Thema, liegt es oft tiefer als diese eine Ebene. Deshalb veröffentlichen Claude und Gemini in derselben Antwort seit dem 2. Januar 2027 auch `focusTopics`: die verschachtelte Gliederung des ganzen Kurses, unabhängig vom aktuellen Fokus, mit `title` und `goalIds` je Einheit und nach demselben Maßstab wie oben. Der Coach vergleicht die Titel im Chat mit dem genannten Thema, bietet höchstens drei passende Einheiten an und setzt nach der Wahl den Fokus. Was die Person geschrieben hat, erreicht das Backend dabei nicht. Passt keine Einheit, sagt der Coach das offen. Im ChatGPT-Weg fehlt diese Gliederung noch: Sein veröffentlichtes Antwortformat kennt nur eine flache Liste, die zu lang würde.

#### Das Ziel, das AutoPilot im Chat wählt

Ein Kontextabruf aktiviert kein Ziel und ändert die `stateVersion` nicht. Bei eingerichtetem und migriertem Personal Curriculum kann er die Wahl des Backends mitliefern (`CoachGoalOffer.backendChoice`). Dafür muss AutoPilot eingeschaltet sein, es darf kein Ziel in Arbeit sein, die Einstellung zum Befolgen von Plänen muss aus sein, auch bei null Plänen, und keine Abschlussroute darf die Navigation steuern.

Die Auswahl verwendet dieselbe Funktion, Frontier und Kartenstände wie das Cockpit. Ohne gespeicherten Fokus gilt der Standardfokus. Ein veraltetes aktives Ziel gilt für die Auswahl als gelöscht. Scheitert die Auswertung der Kartenstände, bleibt der Abruf erfolgreich und liefert keine Wahl. Das Backend protokolliert eine Warnung. Angebot, Reihenfolge und zulässige Ziel-IDs bleiben in jedem Fall gleich.

- **Claude** kennzeichnet seit der Entscheidung vom 4. Dezember 2026 den Eintrag mit `autopilotChoice=true`. Dann gilt `learningPlanToday.guidance.state=autopilotChoice` und `stateMachine.requiredAction=setActiveGoal`.
- **ChatGPT** erhält die gewählte Ziel-ID seit der Bereitstellung des Backends für 1.2.3 am 8. Dezember 2026 in der lokalisierten `instruction` von `get_skillpilot_context`. Das Schema von 1.2.2 bleibt lesbar. Beim gewöhnlichen Start aktiviert bereits die Startvorbereitung das Ziel. Der Kontextabruf greift etwa dann, wenn fällige Karten den Nachfolger aufgeschoben haben. Die Bereitstellung des Backends ist von der Veröffentlichung des Plugins zu unterscheiden.
- Nur die ausdrücklichen Kontextabrufe dieser beiden Anbieter fordern die Wahl an. Navigationsabfragen und zurückgegebene Schreibkontexte enthalten sie nicht. Gemini bleibt unverändert.

Beim Lernstart oder nach vereinbarter Fortsetzung gilt folgende Reihenfolge.

1. Bei `completionContract.status=pending` bestätigt der Coach den angebotenen Abschlussvertrag und lädt den Kontext neu.
2. Er folgt dem neuesten `cardStep`. Eine `practiceAction` hat Vorrang. Bei `proposeCheck=true` beginnt der Kartenabruf der Einheit nach Zustimmung. Endet er bei offener Zielwahl, holt der ChatGPT-Coach mit AutoPilot einen frischen Kontext.
3. Der Coach startet das zuletzt vom Backend gewählte Ziel mit `set_skillpilot_active_goal`, ohne Liste oder zweite Bestätigung. Das gilt auch bei abgelehntem Kartenabruf. Nennt die Person ein anderes angebotenes Ziel, erhält sie dieses. Eine reine Statusfrage oder Pause startet nichts.

Bei einem angebotenen Auftakt im Standardfokus bleibt dieser ohne gespeicherte Fokuszeile erhalten. Beim Direkteinstieg in ein Kind außerhalb der Frontier wird das Kind zum Fokus (22. November 2026). Schreibzugriffe, die bereits ein Ziel starten, behalten ihre Wirkung. Für befolgte Pläne gelten weiterhin `resume` und `chooseGoal`.

#### Das Ziel, das der Coach ohne AutoPilot vorschlägt

Ohne AutoPilot und ohne befolgten Plan wählt die lernende Person. Seit dem 24. Dezember 2026 nennt der Claude-Kontext auch das Ziel, das der Coach vorschlägt. Ein Eintrag in `frontier` trägt dann `suggested=true`. Es ist das Ziel, das AutoPilot nach dem letzten Abschluss im aktuellen Fokus starten würde (`LearnerService.suggestedCoachGoalId`). So endet eine Einheit mit ihrer Abschlussaufgabe, bevor die nächste beginnt. Ein Kartenstapel wird nur vorgeschlagen, wenn nichts anderes angeboten ist, denn die Karten bringt der `cardStep`.

Der Coach nennt dieses Ziel zuerst. Eine bloße Bitte um Fortsetzung wählt es ohne Liste. Nennt die lernende Person ein anderes angebotenes Ziel, beginnt stattdessen dieses. Der Kontext, den ein gespeichertes Ergebnis zurückgibt, trägt dieselbe Kennzeichnung. Der Abruf schreibt nichts. Angebot, Reihenfolge und zulässige Ziel-IDs bleiben gleich, ebenso ChatGPT und Gemini.

#### Die Ziele, die ein Coach starten darf

Ein anbieterneutrales Angebot (`ai/CoachGoalOffer`, gebaut von `ai/CoachGoalOffers`) entscheidet, welche Ziele ein Coach starten darf (Entscheidung des Product Owners vom 1. Dezember 2026, Issue #230). Claude veröffentlicht es als `frontier`; die ChatGPT-Spur (gebaut am 7. Dezember 2026 mit PR #413, in Kraft ab seiner Bereitstellung) veröffentlicht dasselbe Angebot als `frontier` und als Ziel-`options`, führt es in `get_skillpilot_navigation` mit `target=goal` (auch mit `redirect=true` neben einem aktiven Ziel) und in den Aktivitäten der Einheit. `set_skillpilot_active_goal` prüft das Angebot, neu gebildet auf dem Zustand, den sein Schreibzugriff unter der Sperre der lernenden Person hält: Ein nicht angebotenes Ziel ist ein Konflikt, bevor etwas geschrieben wird, und eine Eröffnung, die das Backend anstelle des verlangten Ziels starten würde, ist ein Konflikt, dessen Schreibzugriff zurückgerollt wird. Mit einem befolgten Lernplan und ausgeschaltetem AutoPilot wählt die lernende Person: Die Optionen sind die Planwahlen des Backends mit dem nächsten Ziel des Plans zuerst, `frontier` ist leer, und eine bloße Bitte um Fortsetzung wählt den ersten Eintrag; die ChatGPT-Spur kennzeichnet den Vorschlag durch seine Stellung und ihre Anleitung, nicht durch ein Feld, und veröffentlicht `set_skillpilot_active_goal` als einzigen Weg (`resumeAvailable=false`). Ein genanntes Fach wird zum Fokus und lässt das Ziel offen. Mit eingeschaltetem AutoPilot und einem Plan bleiben die angebotenen Ziele neben der Wiederaufnahme wählbar, die den Vorschlag startet, wenn die lernende Person kein anderes Ziel nennt. Der Kontext, den ein gespeichertes Ergebnis zurückgibt, lässt `frontier` neben einem automatischen Nachfolger leer, und seine Anweisung führt ein Ziel, das die lernende Person nennt, zuerst zu einer frischen Wahl (ChatGPT: `get_skillpilot_navigation` mit `target=goal`, neben einem Nachfolger mit `redirect=true`; besitzt ein Abschlussweg die Navigation, dessen aktuelle Auswahl). Bis zur Bereitstellung des Backends für 1.2.3 blieben die Serveranweisungen und Werkzeugbeschreibungen an den eingereichten Stand 1.2.2 gebunden. Die Werkzeugergebnisse vermittelten bereits diese Regeln. Gemini bleibt unverändert.

### Werkzeuge und Eingaben: semantisch klein, frei von Chat-Freitexten {#sec:coach-boundary-inputs}

Werkzeuge bilden zusammenhängende Nutzerhandlungen ab (keine 1:1-Service-APIs): ableitbare technische Parameter fehlen im Modellinput, Item-Schleifen werden gebatcht, unterschiedliche Risiken/Bestätigungen bleiben getrennte Tools, und Reads vs. Writes sind klar annotiert.

#### Unverrückbare Grenze: keine Chat-Freitexte zum Core

Der Coach beurteilt sichtbare Arbeit und formuliert Rückmeldungen selbstständig im Provider-Chat — weder wörtliche Antworten noch Paraphrasen oder Bewertungsbegründungen gehen an das Backend. Insbesondere sind Freitextfelder für Arbeits-, Ergebnis- oder Recall-Feedback in aktiven Coach-Mutationen verboten (unbekannte Zusatzfelder werden vor Domain-Aufruf, Replay-Hashbildung und Persistenz abgelehnt):

- **Normales Lernziel:** Strukturierte Abschlussentscheidung $\rightarrow$ Backend prüft aktives Ziel, Berechtigung und Regeln und bestätigt mit Ziel, Mastery-Wert und Folgezustand.
- **Verified Recall:** Ausschließlich die zum freigegebenen Batch gehörenden strukturierten `passed`-Booleans; Antworten und Begründungen bleiben im Chat.
- **Prüfung:** Autorisierte numerische Bewertung; Erläuterungen zu Lösungsweg, Punkten und Bestehen bleiben im Chat.

Didaktische Taktung: Abgeschlossene Aufgaben werden zuerst fachlich besprochen mit Angebot für Rückfragen oder Weitergehen; bei ausreichender Evidenz für ein gewöhnliches Lernziel oder eine bestandene Prüfung übermittelt der Coach die strukturierte Abschlussentscheidung sofort **vor** jeder Speicherbehauptung (Orientierung und Verified Recall behalten ihre gesonderte Zustimmung vor dem Speichern). Erst nach erkennbarer Zustimmung zur Fortsetzung beginnen Erklärung, Aufgabe und Lernbild des Backend-Nachfolgers. Lösungen offener Lernfragen werden nie als vorgefertigte Antwortvorschläge vorweggenommen, und Transportabbrüche/Timeouts werden sauber technisch aufgelöst statt als „Server nicht erreichbar“ erfunden.

Modellinputs enthalten ausschließlich semantisch zugeordnete Strukturwerte, fachlich-semantische Modellentscheidungen (`passed`) oder unverändert kopierte frische Optionspayloads/opake Capabilities (plus bei allgemeinen V1-Writes `expectedStateVersion` und frische `clientRequestId`).

### Ergebnisse, opake Capabilities und Referenz Verified Recall {#sec:coach-boundary-recall}

- **Ergebnisstruktur:** `structuredContent` enthält nur modellrelevante Fakten; `content` höchstens eine knappe Zusammenfassung; `_meta` ausschließlich widget-private Daten (kein Cross-Turn-Gedächtnis).
- **Ein einziger imperativer Kanal:** Normaler Vollkontext nutzt `(requiredAction, instruction)`; ein Spezialworkflow nutzt genau eine `continuation` (optional mit servergefülltem `toolCall`). Ein paralleles `presentationAction` oder eine implizite UI-Bindung an ein fachliches Write-Werkzeug ist nicht zulässig.
- **Opake Capabilities:** Kapseln Session-, Workflow- und Zustandsautorität (bei Vertraulichkeitsbedarf authentifiziert verschlüsselt), werden vom Modell unverändert durchgereicht und serverseitig auf Vollständigkeit, Stale State und Wiederverwendung geprüft.

#### Referenzablauf Verified Recall und terminaler Bild-Handoff

```text
start_skillpilot_verified_recall(learningSessionId)
  -> kompletter serverseitiger Batch + batchCapability
get_skillpilot_verified_recall_answers(learningSessionId, batchCapability)
  -> komplette geordnete Sollantworten + gradingCapability
record_skillpilot_verified_recall_results(learningSessionId, gradingCapability, assessments[{passed}])
  -> ein atomarer Receipt + genau eine continuation
```

Aktiviert ein terminaler Recall-Write ein gewöhnliches atomares Folgeziel mit autorisiertem Bild, lautet die einzige Fortsetzung:

```json
{
  "continuation": {
    "action": "renderGoalVisualizationThenTeachActiveGoal",
    "consentRequired": false,
    "toolCall": {
      "name": "render_skillpilot_goal_visualization",
      "arguments": {
        "goalId": "<server-filled successor goal>",
        "expectedStateVersion": 11
      }
    }
  }
}
```

Die Angabe `consentRequired: false` erspart eine zweite Nachfrage. Hat die Person dem Weiterlernen nach dem Kartenabruf zugestimmt, ruft der ChatClient als nächsten Schritt genau einmal `continuation.toolCall` für `render_skillpilot_goal_visualization` auf und beginnt danach im selben Zug mit dem aktiven Folgeziel. Bei Zustimmung nur zum Abschluss mit Pause wartet die Anzeige bis zur späteren Fortsetzung mit frischem Kontext.

Der Client übernimmt den Werkzeugnamen und die serverseitig gesetzten Werte für `goalId` und `expectedStateVersion` unverändert aus `continuation.toolCall`. Er ergänzt nur die unveränderte `learningSessionId` der laufenden Sitzung. Das globale Session-Gate verlangt diese Kennung auch hier. Sie kommt aus der Sitzung, weil das Recall-Receipt sie aus Datenschutzgründen nicht zurückspiegelt.

Der Client leitet keine Bildargumente aus `goalVisualization`, `nextAllowedTools` oder anderen Metadaten ab. Er ruft den Context nicht erneut ab. Scheitert die Anzeige oder lässt der Host die Komponente weg, folgt der vollständige Text ohne zweiten Aufruf. Der Recall-Write hat keine UI-Bindung. Nur der Renderer bindet die Bildoberfläche.

### Auswahl, Fehler, Datenschutz, Anti-Patterns und 11-Punkte-Abnahme {#sec:coach-boundary-acceptance}

- **Freie Auswahl & Fehler:** Mehrere sinnvolle Wege werden als kleine frische Optionsmenge veröffentlicht (nur bei Eindeutigkeit unverändert kopiert, bei echter Mehrdeutigkeit nachgefragt). Fehler liefern stabile Codes ohne Teilmutation und lokalisierte Recovery-Hinweise; Sessionfehler enden ausschließlich mit der WebGUI-Startanweisung, während UI-Renderingfehler den Textpfad niemals blockieren.
- **Datenschutz & Anti-Patterns:** Permanente SkillPilot-ID, OAuth-Tokens, Secrets, interne DTOs/Pfade und ungeprüfte Lösungen erscheinen nie in Modellergebnissen. Verboten sind Item-Schleifen, optionale Modellparameter für Backendwissen, konkurrierende Imperativkanäle, redundante Context-Reads nach Mutationen, reine Prompt-Sicherheitsregeln, modellkonstruierte IDs/URLs, unbelegte Save-Behauptungen, Wortlaut-NLP im Backend sowie jeglicher Chat-Freitext in Toolinputs oder Persistenz.
- **Verbindliche Regelorte & 11-Punkte-Gate:** Jede Regel hat genau einen primären Ort (dieser Vertrag, @ref{sec:openai-coach-behavior}, @ref{sec:skillpilot-owned-coach}, @ref{sec:openai-mcp-oauth-session}, [Einheitlicher Lernplanstatus](repo:docs/concept/didactic/unified-learning-plan-status.md), `SKILL.md`, Toolschema, Backendguard und `docs/deploy/`). Jede Schnittstellenänderung muss alle **11 Abnahmefragen** erfüllen: (1) eine Nutzerhandlung je Tool, (2) keine ableitbaren Parameter, (3) keine Modellschleifen, (4) genau eine Fortsetzung, (5) Backend-Ablehnung ungültiger/staler Aufrufe, (6) saubere Retry-Unterscheidung, (7) Receipt-belegte Aussagen, (8) Sprach-/Semantikarbeit beim ChatClient, (9) Contracttests inkl. Adversarial-Inputs, (10) realer Provider-Trace ohne Polls, (11) vollständiger Ausschluss von Chat-Freitexten aus Inputs, Echos und Persistenz.
