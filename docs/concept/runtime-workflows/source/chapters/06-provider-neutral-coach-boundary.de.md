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

1. Genau **ein** frischer Kontextabruf nach einer neuen Lernendennachricht; Polling im selben Assistant-Turn ist verboten.
2. Der jüngste erfolgreiche Vollzustand ist die alleinige Autorität für Sprache, Zustand, Optionen und erlaubte Aktionen.
3. Jede erfolgreiche Mutation liefert ihren vollständigen Nachfolgerzustand, der den vorherigen Kontext für den Rest des Turns ersetzt (kein redundanter Context-Reload).
4. Schmale Renderer- oder Widget-Receipts sind kein Vollkontext.
5. Bei State-Konflikt wird genau einmal frisch geladen und neu bewertet; wiederholte Konflikte oder harte Fehler stoppen den Ablauf transparent.

#### Auswahl bei Einheitenaufträgen

Ein durch `unitAssignment` gespeicherter Lernblock bindet die gewählte Abschnittsfassung. `subjects[].unitAssignments` im gemeinsamen Status beschreibt ihre Auswertbarkeit und ihren Abschluss. Die drei Gründe im Plandetail sind `unit-assessment-choice-required`, `unit-assignment-unavailable` und `unit-assignment-completed`. Für Zustand, Pflichtteile und Belegzählung ist der gemeinsame Lernplanstatus verbindlich. [Vertrag für Einheitenaufträge](repo:docs/concept/didactic/unified-learning-plan-status.md#sec-implicit-completion)

Wenn die nächste Entscheidung die Wahl eines Prüfungsteils ist, gibt die Coachsteuerung `guidance.state=unitChoice` zurück. Der Coach bietet die aktuell zulässigen Prüfungsteile zur Wahl an. Bei einer abgeschlossenen Einheit führt `unitComplete` auf ausdrückliches „weiter“ zur freiwilligen Zielwahl innerhalb dieser Einheit. Ein eigener fälliger und erreichbarer Auftrag hat Vorrang. Der Server validiert jede Fortsetzung erneut. Ein Aufruf ohne zulässiges Ziel lässt Fortschritt, Prüfungsbelege und aktives Ziel unberührt.

Zu einem ausdrücklich genannten Fach veröffentlicht der Server die verfügbare Fachwahl. Für ein freiwillig gewähltes Ziel bestätigt der Claude-Adapter bei Bedarf zuerst den angebotenen Abschlussvertrag und lädt die aktuellen Auswahlmöglichkeiten. Eine passend veröffentlichte Einzelaktion kann den Lernweg starten. Der Titel in der Tagesübersicht allein ist ein Anzeigehinweis. Fehlt eine passende Aktion, verweist der Coach derzeit auf **Freiwillig weiterlernen** im Cockpit. Dieser Rückfall und die unten beschriebene Prüfungsauswahl im Cockpit sind offene Lücken gegenüber dem verbindlichen Chat-Lernweg in Abschnitt~@ref{sec:learning-workflow}.

Claude und Gemini können diese Auswahlzustände direkt benennen. Der bestehende OpenAI-Vertrag bildet sie auf `blocked` beziehungsweise `complete` ab und erläutert die konkrete Wahl im Handlungshinweis. Eine Lane ohne eigene gültige Prüfungsaktion verweist für die Auswahl ins Cockpit. Jeder Anbieter verwendet ausschließlich seine veröffentlichten Auswahlmöglichkeiten und die vom gemeinsamen Backend erteilten Fähigkeiten.

#### Fokuswahl im Chat

Im Chat wechselt der Fokus nur auf eine frisch veröffentlichte Navigationsoption: Der Coach liest die Navigationsoptionen und gibt die `goalIds` genau einer Option zurück (Claude und Gemini: `get_skillpilot_navigation_options` und `set_skillpilot_focus`; die OpenAI-Spur: ihre Bereichsnavigation und das Setzen des Bereichs); jede andere Wahl lehnt der Server ab. Seit dem 3. Dezember 2026 (von Claude unter der Generalfreigabe des Product Owners entschieden und ihm berichtet) enthalten die Optionen nach den umfassenderen Fokussen, den deklarierten Einheiten, den durch ein Lernmaterial gebundenen Einheiten und den Wurzeln auch die direkten Kindeinheiten des wirksamen Fokus im Baum der lernenden Person: für einen Abschnitt seine Kindabschnitte und die dort platzierten Katalogcluster, für die Wurzel eines Fachs die oberste Ebene seiner Ansicht. Eine Kindeinheit wird angeboten, solange sie ein reguläres Ziel enthält, das die lernende Person nicht bestanden hat, nach demselben Test wie bei den umfassenderen Fokussen und ohne Abschlussberechnung; ein Abschnitt ohne Ziel wird nie angeboten, ebenso wenig ein atomares Ziel, das die Frontier anbietet. Jeder Schritt fügt eine Ebene hinzu, in der Reihenfolge des Baums und jede Option nur einmal; ein Abschnitt mit genau den Zielen seines Elternteils ist kein Schritt und steht für seine Kinder. Der Eintritt in eine Kindeinheit folgt den unveränderten Regeln, zuerst ihr eigener Einstieg, wo sie einen hat. Ein Fach ohne Ansicht wird seit dem 4. Dezember 2026 ebenso navigiert: Ein Katalogfokus bietet seine Kindcluster im Katalogbaum der lernenden Person an, ein Fokus mit genau den Zielen einer Katalogwurzel (die Übersichtswurzel einer lernenden Person, die keinen Fokus gewählt hat) bietet die oberste Ebene dieser Wurzel an, und seine Einheiten werden nicht mehr alle auf einmal aufgeführt; nur die Einheiten, die ein Kurs oder eine Ansicht deklariert, bleiben in einer Liste. Ein Cluster ohne Ziel wird nie angeboten. Das Cockpit liest diese Optionen nicht.

#### Das Ziel, das AutoPilot im Chat wählt

Ein Lesezugriff des Coachs schreibt nichts: Er aktiviert kein Ziel, und seine `stateVersion` bleibt. AutoPilot entscheidet nur, wer das nächste Frontier-Ziel wählt (Abschnitt~@ref{sec:learning-workflow}). Seit dem 4. Dezember 2026 (von Claude unter der stehenden Freigabe des Product Owners entschieden und ihm berichtet, nach der unabhängigen Prüfung desselben Tages präzisiert) fragt der Kontext-Lesezugriff des Claude-Coachs das Backend nach der Wahl von AutoPilot; die Kontexte, die Claudes Schreibwerkzeuge zurückgeben, die ChatGPT- und die Gemini-Spur und jeder andere Lesezugriff fragen nicht und tragen keine Wahl. Für eine lernende Person, deren Personal Curriculum eingerichtet und migriert ist, trägt der Lesezugriff, wenn AutoPilot an ist, kein Ziel in Arbeit ist, die Einstellung, Lernplänen zu folgen, ausgeschaltet ist (auch ohne jeden Plan) und keine Abschlussroute die Navigation führt, das Frontier-Ziel, das der Lesezugriff des Cockpits starten würde, nur lesend gewählt mit derselben Funktion auf derselben Frontier und mit den Karteneingaben des Cockpits (ohne gespeicherte Fokuszeile zählt der Standardfokus, ein veraltetes gespeichertes aktives Ziel gilt als gelöscht), als Wahl des Backends im anbieterneutralen Angebot (`CoachGoalOffer.backendChoice`). Das Angebot selbst bleibt unverändert: dieselben Ziele in derselben Reihenfolge, jedes mit `set_skillpilot_active_goal` wählbar. Der Claude-Kontext markiert diesen Frontier-Eintrag mit `autopilotChoice=true`; mit einer veröffentlichten Wahl ist `learningPlanToday.guidance.state` gleich `autopilotChoice` und `stateMachine.requiredAction` gleich `setActiveGoal`. Bei einem Lernstart oder einer Bitte, zu lernen oder weiterzumachen, gibt die Anleitung eine Reihenfolge vor: zuerst bestätigt der Coach bei `completionContract.status=pending` den angebotenen Abschlussvertrag und lädt den Kontext neu; dann folgt er dem Kartenschritt, den das neueste `cardStep` veröffentlicht (zuerst `practiceAction`, oder mit `proposeCheck=true` die Kartenprüfung der Einheit, sobald die lernende Person zustimmt); dann startet er den markierten Eintrag des neuesten Kontexts sofort, ohne Liste und ohne Rückfrage. Lehnt die lernende Person die Kartenprüfung ab, führt der Coach sie zum markierten Ziel; nennt sie ein anderes in `frontier` aufgeführtes Ziel, erhält sie dieses; eine reine Statusfrage oder eine Pause startet nichts. Scheitern die eigenen Daten der Wahl (Kartenstände), entsteht keine Markierung und eine Warnung, nie ein gescheiterter Lesezugriff. Ein Schreibzugriff auf das aktive Ziel, der eine Frontier-Eröffnung unter dem Standardfokus wählt, behält diesen Fokus, wenn keine Fokuszeile gespeichert ist, wie das Cockpit; ein direkter Einstieg in ein Kind, das die Frontier nicht anbietet, macht das Kind weiterhin zum Fokus (Entscheidung vom 22. November 2026). Schreibzugriffe, die bereits ein Ziel starten, bleiben unverändert (mit AutoPilot zum Beispiel das Setzen des Fokus und der Nachfolger eines bestandenen Ziels), ebenso ein befolgter Lernplan mit seiner Steuerung `resume` und `chooseGoal`. Die ChatGPT-Spur erhält diese Wahl mit dem Plugin 1.2.3; Gemini bleibt unverändert.

#### Die Ziele, die ein Coach starten darf

Ein anbieterneutrales Angebot (`ai/CoachGoalOffer`, gebaut von `ai/CoachGoalOffers`) entscheidet, welche Ziele ein Coach starten darf (Entscheidung des Product Owners vom 1. Dezember 2026, Issue #230). Claude veröffentlicht es als `frontier`; die ChatGPT-Spur (gebaut am 7. Dezember 2026 mit PR #413, in Kraft ab seiner Bereitstellung) veröffentlicht dasselbe Angebot als `frontier` und als Ziel-`options`, führt es in `get_skillpilot_navigation` mit `target=goal` (auch mit `redirect=true` neben einem aktiven Ziel) und in den Aktivitäten der Einheit. `set_skillpilot_active_goal` prüft das Angebot, neu gebildet auf dem Zustand, den sein Schreibzugriff unter der Sperre der lernenden Person hält: Ein nicht angebotenes Ziel ist ein Konflikt, bevor etwas geschrieben wird, und eine Eröffnung, die das Backend anstelle des verlangten Ziels starten würde, ist ein Konflikt, dessen Schreibzugriff zurückgerollt wird. Mit einem befolgten Lernplan und ausgeschaltetem AutoPilot wählt die lernende Person: Die Optionen sind die Planwahlen des Backends mit dem nächsten Ziel des Plans zuerst, `frontier` ist leer, und eine bloße Bitte um Fortsetzung wählt den ersten Eintrag; die ChatGPT-Spur kennzeichnet den Vorschlag durch seine Stellung und ihre Anleitung, nicht durch ein Feld, und veröffentlicht `set_skillpilot_active_goal` als einzigen Weg (`resumeAvailable=false`). Ein genanntes Fach wird zum Fokus und lässt das Ziel offen. Mit eingeschaltetem AutoPilot und einem Plan bleiben die angebotenen Ziele neben der Wiederaufnahme wählbar, die den Vorschlag startet, wenn die lernende Person kein anderes Ziel nennt. Der Kontext, den ein gespeichertes Ergebnis zurückgibt, lässt `frontier` neben einem automatischen Nachfolger leer, und seine Anweisung führt ein Ziel, das die lernende Person nennt, zuerst zu einer frischen Wahl (ChatGPT: `get_skillpilot_navigation` mit `target=goal`, neben einem Nachfolger mit `redirect=true`; besitzt ein Abschlussweg die Navigation, dessen aktuelle Auswahl). Die Serveranweisungen und Werkzeugbeschreibungen der ChatGPT-Spur behalten bis zum Plugin 1.2.3 den Wortlaut, den das eingereichte Plugin 1.2.2 bindet; die Werkzeugergebnisse tragen diese Regeln. Gemini bleibt unverändert.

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

Der ChatClient kopiert Name, `goalId` und `expectedStateVersion` unverändert und ergänzt ausschließlich die bereits aktuelle unveränderte `learningSessionId` gemäß dem globalen Session-Gate. Das Receipt spiegelt diese Session-Capability aus Datenschutzgründen nicht. Der Client ruft den servergefüllten `continuation.toolCall` für `render_skillpilot_goal_visualization` genau einmal unmittelbar auf und beginnt danach im selben Antwortturn das bereits aktive Folgeziel. Er rekonstruiert die bildspezifischen Argumente nicht aus `goalVisualization`, `nextAllowedTools` oder Top-Level-Metadaten und lädt keinen neuen Context. Scheitert das Rendering oder lässt der Host die Komponente weg, gibt es keinen Retry; der vollständige Textunterricht beginnt trotzdem. Der dedizierte Renderer bleibt das einzige an die Bild-UI gebundene Werkzeug; das Recall-Write selbst erhält keine UI-Bindung.

### Auswahl, Fehler, Datenschutz, Anti-Patterns und 11-Punkte-Abnahme {#sec:coach-boundary-acceptance}

- **Freie Auswahl & Fehler:** Mehrere sinnvolle Wege werden als kleine frische Optionsmenge veröffentlicht (nur bei Eindeutigkeit unverändert kopiert, bei echter Mehrdeutigkeit nachgefragt). Fehler liefern stabile Codes ohne Teilmutation und lokalisierte Recovery-Hinweise; Sessionfehler enden ausschließlich mit der WebGUI-Startanweisung, während UI-Renderingfehler den Textpfad niemals blockieren.
- **Datenschutz & Anti-Patterns:** Permanente SkillPilot-ID, OAuth-Tokens, Secrets, interne DTOs/Pfade und ungeprüfte Lösungen erscheinen nie in Modellergebnissen. Verboten sind Item-Schleifen, optionale Modellparameter für Backendwissen, konkurrierende Imperativkanäle, redundante Context-Reads nach Mutationen, reine Prompt-Sicherheitsregeln, modellkonstruierte IDs/URLs, unbelegte Save-Behauptungen, Wortlaut-NLP im Backend sowie jeglicher Chat-Freitext in Toolinputs oder Persistenz.
- **Verbindliche Regelorte & 11-Punkte-Gate:** Jede Regel hat genau einen primären Ort (dieser Vertrag, @ref{sec:openai-coach-behavior}, @ref{sec:skillpilot-owned-coach}, @ref{sec:openai-mcp-oauth-session}, [Einheitlicher Lernplanstatus](repo:docs/concept/didactic/unified-learning-plan-status.md), `SKILL.md`, Toolschema, Backendguard und `docs/deploy/`). Jede Schnittstellenänderung muss alle **11 Abnahmefragen** erfüllen: (1) eine Nutzerhandlung je Tool, (2) keine ableitbaren Parameter, (3) keine Modellschleifen, (4) genau eine Fortsetzung, (5) Backend-Ablehnung ungültiger/staler Aufrufe, (6) saubere Retry-Unterscheidung, (7) Receipt-belegte Aussagen, (8) Sprach-/Semantikarbeit beim ChatClient, (9) Contracttests inkl. Adversarial-Inputs, (10) realer Provider-Trace ohne Polls, (11) vollständiger Ausschluss von Chat-Freitexten aus Inputs, Echos und Persistenz.
