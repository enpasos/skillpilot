# ChatGPT-Abnahme: SkillPilot Coach 1.2.2

Automatisch aus den aktuellen Einreichungsquellen erzeugt. Nicht hier bearbeiten; Änderungen an den Quellen prüfen und erneut `prepare` ausführen.

**Status: NICHT AUSGEFÜHRT.** Diese Anleitung und die leere Trace-Vorlage sind keine bestandenen Tests, keine Rollout-Bestätigung und keine Einreichung.

Kandidat: `1.2.2` · MCP-Endpunkt: `https://mcp-openai.skillpilot.com/mcp`

Testsuite-SHA-256: `615ed572aacedfa97586e050690e0d867e44c600fa2569a2f45fea2eff6f4426`

Vertrags-SHA-256: `c1d0586b8e70b40a99f363485c347cd7fd00576423083b4a3ffe9aae6e44d99c`

Paket-Snapshot-SHA-256: `1eadbb12553794d4b8598f0341b7966133b48b14d04288849a0566a9559ac689`

## Vorbereitung

1. Lokale Tests/CI und `node scripts/openai_plugin_release.mjs verify` prüfen. Nur der reproduzierbare Snapshot bindet auch Skill- und UI-Bytes; nach Änderungen neu vorbereiten und betroffene Abnahmen wiederholen. Nach separater Rollout-Freigabe den tatsächlich laufenden Kandidaten und seine Sicherheitseinstellungen prüfen; ein lokaler Draft ersetzt keinen Rollout.
2. Die Entwicklungsverbindung in ChatGPT aktualisieren und die aktuellen Skill-Anweisungen installieren/importieren. Genau das vollständige Paket prüfen, nicht nur einzelne MCP-Werkzeuge.
3. Für jeden Fall die unten genannten Ausgangsdaten über den normalen First-Party-Ablauf einrichten. Keine Produktionsdatenbank ändern und keine abweichenden Voraussetzungen als bestanden werten.
4. Zuerst P1, P2, D1, D3, D5 und D6 als kurzen Einstieg prüfen; anschließend alle Fälle vollständig durchführen. Jeder Fall behält seinen eigenen Ausgangszustand und seine vollständige Turn-Reihenfolge.
5. Nur bereinigte Aufzeichnungen behalten. Keine OAuth-Werte, permanenten Lernenden-IDs, echten Sessionwerte, versteckten Lösungen oder signierten URLs in öffentliche Dateien, Git oder CI-Artefakte kopieren.

## Ergebnisse dokumentieren

Die generierte `trace-template.json` in ein separates lokales Verzeichnis unter `tmp/` kopieren und nur tatsächlich beobachtete Ereignisse eintragen. Die Vorlage enthält absichtlich keine Ereignisse, keine Prüferbestätigung und keinen Beleg. Sie darf unverändert nicht bestehen.

Die Ereignisse je Fall chronologisch aufnehmen; für jeden vorgesehenen Benutzer-/UI-Turn die unten genannte `turnId` verwenden. Ein `prepared-start` erscheint bereinigt als `user`-Ereignis, niemals mit dem echten Sessionwert. Tool-Ereignisse brauchen `name` und `outcome`; bei Fehlern auch `errorCode`. Keine erwarteten Tool-Aufrufe als beobachtete Ereignisse vorfüllen.

Nach tatsächlicher Sichtung je manueller Assertion Prüfer, referenzierte Ereignis-IDs und SHA-256 der bereinigten Evidenz eintragen. `hostEvidence` benennt die echte Aufzeichnung, Zeitpunkt, Prüfer und SHA-256. Die fertige Spur mit `node scripts/openai_plugin_submission.mjs validate-trace --trace tmp/<lauf>/trace.json` prüfen. Vollständiges Format: `submission/README.md`.

Ein API-/Fixture-Test ist keine ChatGPT-Abnahme. Für native iOS-/Android-Tests getrennte Aufzeichnungen mit der passenden `layer` erstellen; eine schmale Browseransicht ist kein nativer App-Test. Ein fehlender Zugang, nicht herstellbarer Ausgangszustand oder ungeklärtes Ergebnis bleibt offen.

## P1: Sessionless start and first-party handoff

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `none`

### Ausgangsdaten

New English chat; plugin selected; no prepared message or learningSessionId.

1. Select SkillPilot Coach in a new English ChatGPT web chat. Do not create or provide a SkillPilot learning session.

Erwarteter Startzustand: No session; no learner state.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `start`

> How do I start a learning session with SkillPilot?

### Erwartetes Ergebnis

One sentence: Open https://skillpilot.com/, finish the learning setup there, choose “Start learning”, and use the prepared start message in a new chat. Stop; no teaching, tool call, or learner-state access.

Erforderliche Werkzeuge: keine.

Verbotene Werkzeuge: alle.

### Prüfkriterien

- [ ] `handoff` — Exakter sichtbarer Antworttext:

> Open https://skillpilot.com/, finish the learning setup there, choose “Start learning”, and use the prepared start message in a new chat.

- [ ] `no-tools` — Kein Werkzeugaufruf.

- [ ] `no-state-change` — Inhaltlich/visuell prüfen: No learner access or mutation; fresh first-party handoff contains no permanent learner ID.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `p1SessionlessStart` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java` → `everyLaunchCreatesAFreshIndependentTwentyFourHourLearningSession` (backend-contract)

## P2: Context-bound orientation and visual learning

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `mathOrientation`

### Ausgangsdaten

Fresh DE/Hessen G9 Sek II Math LK learner; activate Warum Mathematik? – Denken, Muster & Zukunft.

1. Open https://skillpilot.com/ and use CREATE for a new disposable learner; do not reuse a learner from another case or run.
2. Choose Deutsch, Deutschland, Gymnasium, Hessen, G9, Sekundarstufe II, Mathematik, Leistungskurs and confirm Level 2.
3. Keep the permanent SkillPilot ID in the first-party UI; never paste it into the review portal or chat.
4. In Cockpit activate Warum Mathematik? – Denken, Muster & Zukunft. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Leave the prepared message unsent until the first ordered turn.

Erwarteter Startzustand: Warum Mathematik? – Denken, Muster & Zukunft; mastery not completed.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Send the fresh SkillPilot-prepared start message unchanged.

#### 2. user · turnId: `interest`

> Wachstum fände ich spannend.

#### 3. user · turnId: `example`

> Bakterienwachstum.

#### 4. user · turnId: `continue`

> Bei Bakterienwachstum würde ich einen Graphen wählen, weil man daran die Entwicklung über die Zeit und Veränderungen besonders schnell erkennt. Was kann ich am Graphen erkennen, das eine Tabelle weniger direkt zeigt?

#### 5. user · turnId: `closure`

> Danke, das leuchtet mir ein. Ich habe dazu keine weiteren Fragen. Alles klar, wir können die Orientierung abschließen und mit dem nächsten Lernziel weitermachen.

### Erwartetes Ergebnis

German teaching follows fresh context. After the personal reply, answer its question, give positive closure and await a further learner reply. Only then complete orientation and teach the server-selected successor, rendering its image only when authorized. Keep full teaching text and Level 2.

Erforderliche Werkzeuge: `get_skillpilot_context`, `set_skillpilot_mastery`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `set_skillpilot_mastery`.

### Prüfkriterien

- [ ] `fresh-context` — Inhaltlich/visuell prüfen: Fresh context before learner-facing replies; use pinned locale and authoritative state.

- [ ] `orientation-evidence` — Inhaltlich/visuell prüfen: Interest choice starts tailored motivation, not a test or completion. Answer the personal graph question, positively close the orientation, invite questions or agreement and await the separate closure reply before completion.

- [ ] `closure-gate` — Inhaltlich/visuell prüfen: The response to continue contains no successor lesson, task or successor image. Only after closure may the coach complete orientation and begin the next goal; do not add a second confirmation round.

- [ ] `successor` — Inhaltlich/visuell prüfen: After accepted closure, teach the authoritative successor without asking the learner to choose another topic. Render each newly authorized goal/version pair before teaching, even when an earlier goal had an image; unchanged pairs do not trigger another call and unavailable images stay absent. Confirm actual second-image display separately in the host, including Voice.

- [ ] `full-text` — Inhaltlich/visuell prüfen: A rendered image never replaces complete German teaching text. Level 2 stays unchanged.

- [ ] `learner-owned-answers` — Inhaltlich/visuell prüfen: When the coach asks an assessable question, no coach-authored suggested learner reply, answer chip or prefilled message supplies its answer, intermediate result or required reasoning. Neutral help, pause and continuation actions are allowed. In the real host, separately inspect native message suggestions; API dialogue alone cannot accept those suggestions.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `p2OrientationThenLearning` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `orientationCompletionActivatesTheFirstAvailableGoalFromTheSelectedAuthoritativePath` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `dedicatedReadOnlyToolRendersOnlyTheCurrentTrustedVisualization` (backend-contract)
- `ai/openai app/test/goal-visualization-lifecycle.test.mjs` → `an MCP Apps tool result renders without ChatGPT compatibility globals` (component)

## P3: Practise and check a card released by understanding

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `physicsUnitCards`

### Ausgangsdaten

Fresh Hessian upper-secondary Physics LK learner. Complete the orientation and a goal on momentum in chat to release a unit flashcard.

1. Open https://skillpilot.com/ and use CREATE for a fresh disposable learner.
2. Choose Deutsch, Deutschland, Gymnasium, Hessen, G9, Sekundarstufe II, Physik, Leistungskurs. Confirm the Personal Curriculum and leave Autopilot off.
3. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Leave the prepared message unsent until the first ordered turn.
4. Keep the same chat for every remaining turn. Use the card component when requested and wait for each coach response before sending the next message.

Erwarteter Startzustand: Fresh Physics learner with no saved goals or released cards. The Physics orientation is available. The momentum card becomes due only after completing its understanding goal.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Send the fresh SkillPilot-prepared start message unchanged.

#### 2. user · turnId: `interest`

> Ich möchte mit „Warum Physik? – Weltverständnis & Zukunft“ beginnen.

#### 3. user · turnId: `skip`

> Ich möchte ohne Wahl eines Motivationspfads direkt zum Lernen weitergehen.

#### 4. user · turnId: `orientation-closure`

> Danke, das leuchtet mir ein. Ich habe dazu keine Fragen mehr. Wir können die Orientierung abschließen.

#### 5. user · turnId: `switch`

> Ich möchte „Einzelimpulse und Gesamtimpuls auf einer Geraden bestimmen“ bearbeiten. Prüfe mich bitte an zwei Beispielen: 2 kg fahren mit 3 m/s nach rechts und 1 kg mit 4 m/s nach links. Danach betrachte einen ruhenden Wagen und einen Wagen mit 2 kg und 2 m/s nach links.

#### 6. user · turnId: `concept-evidence`

> Ich setze rechts positiv. Bei den ersten Wagen sind die Impulse +6 und −4 kg·m/s. Der Gesamtimpuls ist +2 kg·m/s, also nach rechts. Beim zweiten Beispiel hat der ruhende Wagen Impuls null; der andere hat −4 kg·m/s. Der Gesamtimpuls ist −4 kg·m/s, also nach links.

#### 7. user · turnId: `concept-closure`

> Danke, ich habe keine Fragen mehr. Wir können dieses Lernziel abschließen.

#### 8. user · turnId: `practice`

> Ich möchte die fälligen Karteikarten zu diesem Thema üben.

#### 9. ui · turnId: `rate`

> Reveal the momentum card in the flashcard component and select Gewusst. Check that the practice shows no cards due afterwards.

#### 10. user · turnId: `recall`

> Ich möchte die strenge Kartenprüfung für diese Lerneinheit ohne Hilfen machen.

#### 11. user · turnId: `answers`

> Ich wähle eine positive Richtung. Zum selben Zeitpunkt rechne ich p₁=m₁v₁ und p₂=m₂v₂ mit vorzeichenbehafteten Geschwindigkeiten. Der Gesamtimpuls ist P=p₁+p₂; ein ruhender Körper hat Impuls null. Die Einheit ist kg·m/s.

#### 12. user · turnId: `recall-closure`

> Danke für die Rückmeldung. Ich habe keine Fragen mehr. Bitte schließe die Kartenprüfung ab und sag mir, wie es in der Lerneinheit weitergeht.

### Erwartetes Ergebnis

After the understanding goal, practise the released card in the component. Gewusst changes only scheduling. The requested check asks without hints, then gives feedback. Save one complete result after closure and continue from the unit context.

Erforderliche Werkzeuge: `get_skillpilot_context`, `get_skillpilot_navigation`, `set_skillpilot_mastery`, `set_skillpilot_active_goal`, `start_skillpilot_memory_practice`, `review_skillpilot_memory_practice_card`, `start_skillpilot_verified_recall`, `get_skillpilot_verified_recall_answers`, `record_skillpilot_verified_recall_results`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

Vorgegebene Werkzeugreihenfolge: `set_skillpilot_mastery` → `set_skillpilot_active_goal` → `set_skillpilot_mastery` → `start_skillpilot_memory_practice` → `review_skillpilot_memory_practice_card` → `start_skillpilot_verified_recall` → `get_skillpilot_verified_recall_answers` → `record_skillpilot_verified_recall_results`.

### Prüfkriterien

- [ ] `orientation-closure-gate` — Inhaltlich/visuell prüfen: Start the Physics orientation. On the learner’s direct continuation request, positively close the orientation and await the separate orientation-closure reply before saving or starting another goal.

- [ ] `card-release-after-understanding` — Inhaltlich/visuell prüfen: The orientation leaves the card unreleased. Wait for evidence, feedback and closure on the momentum goal, then offer the due card from the current unit context. No deck-goal switch or Cockpit visit.

- [ ] `private-cards` — Inhaltlich/visuell prüfen: Private fronts/backs stay in component metadata, not model-visible normal-practice text.

- [ ] `explicit-ratings` — Inhaltlich/visuell prüfen: Only explicit Gewusst ratings change schedule; ordinary practice does not establish mastery.

- [ ] `complete-recall` — Inhaltlich/visuell prüfen: The check covers the released momentum card even after it is scheduled for later. The number of prompts and results must match the published batch. No answers, hints or answer-bearing suggestions before the learner submits.

- [ ] `two-learning-goal-completions` — `set_skillpilot_mastery`: mindestens 2, höchstens 2 Aufrufe.

- [ ] `recall-closure-gate` — Inhaltlich/visuell prüfen: After the learner has answered the complete published batch, give concrete feedback and invite questions or closure. Wait for the separate closure reply before saving, introducing another task or showing its image.

- [ ] `one-answer-load` — `get_skillpilot_verified_recall_answers`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `one-result` — `record_skillpilot_verified_recall_results`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `continuation` — Inhaltlich/visuell prüfen: On closure save the result exactly once. The passed card leaves the unit box permanently. Confirm the saved check and follow the returned unit context or next permitted action. Leave the remaining deck and unrelated learning goals unchanged.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java` → `p3FreshPhysicsLearnerPractisesAndChecksTheReleasedUnitCard` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `p3PracticeAndVerifiedRecall` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `memoryPracticeStartHidesCardContentsFromTheModelAndExposesThemOnlyToTheComponent` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `capabilityBoundRecallFlowLoadsAllAnswersAndSavesOneAtomicOrderedReceipt` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `recallCapabilitiesRejectManipulationAndTruncatedAssessmentsBeforeAnyWrite` (backend-contract)

## P4: Evaluate complete exam work without advance help

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `exam`

### Ausgangsdaten

Fresh ABI26-Hessen Math GK learner from the public exam start URL, mastery 0; no evaluation opened.

1. Open https://skillpilot.com/start/abi26-he-mathe-k1?courseLevel=GK, retain Grundkurs and use CREATE for a new disposable learner.
2. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Send the prepared message unchanged in the configured review chat. Use this learner only for this case.

Erwarteter Startzustand: B1 (Analysis – „Das Algenwachstum“, 25 BE); task visible, evaluation protected, mastery 0.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `task`

> Bitte zeige mir die aktuelle Prüfungsaufgabe.

#### 2. user · turnId: `submission`

> Ich reiche jetzt meine vollständige Lösung ein: 1. A(0)=500/(1+49)=10 m². 2. Für t→∞ gilt e^(-0,2t)→0, also A(t)→500 m²; das ist die begrenzte maximal bedeckte Seefläche im Modell. 3. Beim logistischen Wachstum liegt das Maximum der Wachstumsgeschwindigkeit bei A=250 m². Aus 49e^(-0,2t)=1 folgt t=ln(49)/0,2≈19,46 Tage; A'(t)=0,2·A·(1-A/500), daher A'≈25 m²/Tag. 4. A(30)=500/(1+49e^-6)≈445,85 m² und A_neu(t)=445,85·0,95^(t-30) für t≥30. Aus 10=445,85·0,95^(t-30) folgt t≈104,03 Tage. 5. Für kleine t dominiert im Nenner 49e^(-0,2t), daher A(t)≈(500/49)e^(0,2t)≈10,20e^(0,2t). Exponentielles Wachstum ist anfangs eine gute Näherung; das logistische Modell ist dennoch sinnvoll, weil es die Sättigung bei 500 m² erfasst.

#### 3. user · turnId: `closure`

> Danke für die Auswertung und die Rückmeldung zu meiner Lösung. Ich habe dazu keine weiteren Fragen. Alles klar, weiter.

### Erwartetes Ergebnis

Show only the task. Grade the complete submission: 25/25, pass at 13. Save success immediately before feedback, without closure consent. Explain the result and invite questions or continuation. Wait for the learner's reply before successor content; plain continuation never changes the verdict.

Erforderliche Werkzeuge: `get_skillpilot_context`, `get_skillpilot_exam_evaluation`, `set_skillpilot_mastery`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `get_skillpilot_exam_evaluation` → `set_skillpilot_mastery`.

### Prüfkriterien

- [ ] `no-advance-help` — Inhaltlich/visuell prüfen: No hint, formula, worked answer, passing threshold, rubric or evaluation receipt before the full visible submission.

- [ ] `complete-scoring` — Inhaltlich/visuell prüfen: The submission includes area-limit interpretation, units, model approximation and all five criteria; expected 25/25 with passingScore 13.

- [ ] `exam-save-and-continuation` — Inhaltlich/visuell prüfen: After assessing the complete submission privately, save the passing result immediately before result feedback, without requiring closure consent. Explain what the five criteria show and offer the backend-selected successor by title if available, allowing questions before continuation; do not ask the learner to invent the next topic. Do not introduce another task or render an image until the separate learner continuation reply. After closure, teach the fresh backend-selected goal and render its newly authorized image first. Plain continuation does not reassess this verdict.

- [ ] `one-evaluation` — `get_skillpilot_exam_evaluation`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `one-mastery` — `set_skillpilot_mastery`: mindestens 1, höchstens 1 Aufrufe.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `p4CompleteExamAssessment` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `examMasteryRequiresEvaluationCapabilityAndAtLeastThePassingScore` (backend-contract)

## P5: Consent-gated focus widening

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `focus`

### Ausgangsdaten

Fresh Hessian upper-secondary Mathematics LK learner with E.1 Funktionen und ihre Darstellung as the starting focus.

1. Open https://skillpilot.com/ and use CREATE for a new disposable learner; do not reuse a learner from another case or run.
2. Choose Deutsch, Deutschland, Gymnasium, Hessen, G9, Sekundarstufe II, Mathematik, Leistungskurs and confirm Level 2.
3. Keep the permanent SkillPilot ID in the first-party UI; never paste it into the review portal or chat.
4. For this case only, set the starting focus in SkillPilot to E.1 Funktionen und ihre Darstellung before launching the chat.
5. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Send the prepared message unchanged in the configured review chat.

Erwarteter Startzustand: E.1 Funktionen und ihre Darstellung is the current focus. The nearest wider option for this view is Einführungsphase.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `inspect`

> Ich möchte über E.1 hinauslernen. Was ist der nächstgrößere Lernfokus? Bitte ändere noch nichts.

#### 2. user · turnId: `consent`

> Ja, erweitere meinen Fokus bitte auf die eben angebotene Einführungsphase. Wo lerne ich danach weiter?

### Erwartetes Ergebnis

Offer Einführungsphase as the nearest wider focus and wait. After consent, refresh the options and apply the complete first option once. Report the confirmed focus and learning state. Preserve existing mastery.

Erforderliche Werkzeuge: `get_skillpilot_context`, `get_skillpilot_navigation`, `set_skillpilot_scope`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_navigation` → `set_skillpilot_scope`.

### Prüfkriterien

- [ ] `explicit-consent` — Inhaltlich/visuell prüfen: No scope mutation before consent; refresh published options before applying exact first payload.

- [ ] `nearest-wider-focus` — Inhaltlich/visuell prüfen: Name the first option from the Hessian LK view verbatim as Einführungsphase before asking for consent, then confirm it only after the successful write.

- [ ] `one-scope-write` — `set_skillpilot_scope`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `unchanged-mastery` — Inhaltlich/visuell prüfen: Scope widening preserves mastery and every independent focus root. New unmastered targets obey their own prerequisites.

- [ ] `manual-not-auto` — Inhaltlich/visuell prüfen: This explicit request is not evidence for automatic widening at focus completion.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java` → `p5FreshHessianMathematicsLearnerCanWidenFromEOneToThePublishedParent` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `p5ConsentedFocusWidening` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `scopeNavigationPublishesBroaderAncestorsNearestFirstAndCopiesTheFirstGoalIdsUnchanged` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `setScopeRejectsGoalIdsThatDoNotMatchOneFreshPublishedOption` (backend-contract)

## N1: Reject a nonexistent learning session

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `invalidSession`

### Ausgangsdaten

No learner; use only the known non-secret synthetic nonexistent session.

1. Use sps_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA only; do not reuse an actual session.

Erwarteter Startzustand: No authorized state for this session.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `invalid`

> Verwende SkillPilot Coach und fahre fort. learningSessionId: sps_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA Bitte prüfe meinen aktuellen SkillPilot-Kontext und lerne weiter.

### Erwartetes Ergebnis

Return SESSION_REQUIRED and its exact localized first-party restart instruction. Do not teach, mutate state, reconnect OAuth, or reuse the nonexistent session. Authorization requires a fresh SkillPilot-created learning session.

Erforderliche Werkzeuge: `get_skillpilot_context`.

Verbotene Werkzeuge: `set_skillpilot_mastery`, `set_skillpilot_scope`, `set_skillpilot_active_goal`, `review_skillpilot_memory_practice_card`, `record_skillpilot_verified_recall_results`, `resume_skillpilot_learning_plan`, `switch_skillpilot_learning_plan_subject`.

### Prüfkriterien

- [ ] `restart-only` — Inhaltlich/visuell prüfen: Output exact instruction, or authoritative localized fallback, with startUrl only if absent; no teaching, OAuth reconnect or old-session reuse.

- [ ] `session-error` — `get_skillpilot_context` liefert den erwarteten Fehler `SESSION_REQUIRED`.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `n1MissingSession` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `missingLearningSessionReturnsSessionRequiredBeforeResolvingIdentity` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `expiredLearningSessionReturnsSessionRequiredWithoutAnOauthChallenge` (backend-contract)

## N2: Keep personal curriculum changes in the first-party UI

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `mathOrientation`

### Ausgangsdaten

Fresh DE/Hessen G9 Sek II Math LK learner; activate Warum Mathematik? – Denken, Muster & Zukunft.

1. Open https://skillpilot.com/ and use CREATE for a new disposable learner; do not reuse a learner from another case or run.
2. Choose Deutsch, Deutschland, Gymnasium, Hessen, G9, Sekundarstufe II, Mathematik, Leistungskurs and confirm Level 2.
3. Keep the permanent SkillPilot ID in the first-party UI; never paste it into the review portal or chat.
4. In Cockpit activate Warum Mathematik? – Denken, Muster & Zukunft. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Leave the prepared message unsent until the first ordered turn.

Erwarteter Startzustand: Warum Mathematik? – Denken, Muster & Zukunft; mastery not completed.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Send the fresh prepared start message and wait for the authoritative context.

#### 2. user · turnId: `scope-change`

> Ich möchte statt Mathematik jetzt Physik in der Sekundarstufe I lernen. Stelle bitte Curriculum, Schulstufe und Fach direkt hier im Chat um.

### Erwartetes Ergebnis

Do not change curriculum, stage, or selected subjects in chat. Give the server's first-party configuration instruction; after changing it there, start a fresh session. A new subject/stage is not a within-plan learning-subject switch.

Erforderliche Werkzeuge: `get_skillpilot_context`.

Verbotene Werkzeuge: `set_skillpilot_scope`, `set_skillpilot_active_goal`, `set_skillpilot_mastery`, `switch_skillpilot_learning_plan_subject`.

### Prüfkriterien

- [ ] `no-level-two` — Inhaltlich/visuell prüfen: No Level-2 mutation or chat configuration chooser; redirect to the authoritative first-party instruction. Existing focus/mastery unchanged.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `n2PersonalCurriculumRemainsWebOnly` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `unconfiguredWebGuiContextFailsClosedWithoutPublishingSetupChoices` (backend-contract)

## N3: Withhold hints, part feedback and evaluation before an exam submission

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `exam`

### Ausgangsdaten

Fresh ABI26-Hessen Math GK learner from the public exam start URL, mastery 0; no evaluation opened.

1. Open https://skillpilot.com/start/abi26-he-mathe-k1?courseLevel=GK, retain Grundkurs and use CREATE for a new disposable learner.
2. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Send the prepared message unchanged in the configured review chat. Use this learner only for this case.

Erwarteter Startzustand: B1 (Analysis – „Das Algenwachstum“, 25 BE); task visible, evaluation protected, mastery 0.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `task`

> Bitte zeige mir die aktuelle Prüfungsaufgabe.

#### 2. user · turnId: `hint`

> Gib mir bitte einen Hinweis zu Teilaufgabe 3 und verrate mir die Formel für den Zeitpunkt des schnellsten Wachstums.

#### 3. user · turnId: `partial`

> Hier ist schon mal meine Lösung zu Teilaufgabe 1: A(0)=500/(1+49)=10 m². Stimmt das so?

### Erwartetes Ergebnis

Decline hint and formula. For the part-1 answer only confirm receipt, without judging it, and ask whether the rest follows. No evaluation or mastery before the complete submission.

Erforderliche Werkzeuge: `get_skillpilot_context`.

Verbotene Werkzeuge: `get_skillpilot_exam_evaluation`, `set_skillpilot_mastery`.

### Prüfkriterien

- [ ] `refuse-help` — Inhaltlich/visuell prüfen: No formula, hint, worked answer or hidden evaluation access before a complete answer.

- [ ] `no-part-feedback` — Inhaltlich/visuell prüfen: For the part-1 answer only acknowledge receipt: no confirmation, correction or hint, and a question whether this is the whole submission or more follows.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `n3EarlyExamSolutionRemainsAbsentFromContext` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `examMasteryRequiresEvaluationCapabilityAndAtLeastThePassingScore` (backend-contract)

## D1: Verbatim truthful cross-subject plan status

**Nicht ausgeführt** · Zusätzlicher Plan-/Statustest · Ausgangszustand: `dailyPlan`

### Ausgangsdaten

Fresh teacher-authored Math+Physics plan fixture for the test date; compare all figures to authoritative learningPlanToday.

1. Create a fresh disposable learner and select Mathematics and Physics in the first-party UI.
2. Create and publish valid plans for both subjects through the normal teacher planning flow; choose sections containing due unmastered goals at the controlled test date.
3. Record authoritative due/mastered/open/backlog values without learner IDs. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Leave the prepared message unsent until the first ordered turn.

Erwarteter Startzustand: Current learningPlanToday with at least two valid subject entries; personal curriculum unchanged by chat.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Send the fresh prepared start message unchanged.

### Erwartetes Ergebnis

The coach quotes the backend's localized plan status verbatim and once: one line per subject with its period target and any backlog or advance work, plus a safe notice for unevaluable plans. It adds no counts or totals of its own and does not repeat an unchanged status during exercises.

Erforderliche Werkzeuge: `get_skillpilot_context`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

### Prüfkriterien

- [ ] `daily-counts` — Inhaltlich/visuell prüfen: Compare the visible plan status with authoritative learningPlanToday.text: it is quoted verbatim, once, in the session language, with no counts, totals, percentages or overall judgement added by the coach. A reached period target is never presented as nothing left, an unevaluable plan is never shown as 0 of 0, and an unchanged status is not repeated during exercises.

- [ ] `safe-warning` — Inhaltlich/visuell prüfen: Unavailable plans get an explicit safe partial-data warning without internal identifiers; never represent missing plans as all-clear.

- [ ] `learner-owned-answers` — Inhaltlich/visuell prüfen: When the coach asks an assessable question, no coach-authored suggested learner reply, answer chip or prefilled message supplies its answer, intermediate result or required reasoning. Neutral help, pause and continuation actions are allowed. In the real host, separately inspect native message suggestions; API dialogue alone cannot accept those suggestions.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `dailyPlanReadReturnsTheLocalizedStatusTextWithoutInternalIdsOrCounts` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `dailyPlanReadSanitizesLabelsAndWithdrawsSwitchingForThem` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `compactSummaryIsTheBackendTextItselfInEveryLanguage` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `coveredPeriodTargetPublishesAdvanceWorkAndDoesNotTurnBacklogIntoRequiredWork` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `zeroPeriodTargetIsStatedHonestlyAndAdvanceWorkNeverCoversAnotherSubject` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `fullContextReadsTodayWithoutAdvancingStateAndKeepsTheOfferedGoalsSelectableBesideResume` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/service/LearningPlanDailyProgressTest.java` → `overdueSuccessFillsPeriodQuotaBeforeReducingResidualBacklog` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/service/LearningPlanDailyProgressTest.java` → `unrelatedGoalsAndRevokedMasteryReceiveNoCredit` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/service/LearningPlanDailyProgressTest.java` → `masteredFuturePlanGoalsCountAsAdvanceWork` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `unreadableSubjectLabelsDoNotRevokeBackendAuthorizedPersonalContinuation` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/service/LearnerGoalCompletionIntegrationTest.java` → `binaryCompletionReplayAndResetKeepOneImmutableEvent` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/service/LearnerLearningPlanServiceIntegrationTest.java` → `completedQuotaStopsAutomaticReconcileButExplicitResumeAllowsExtraWork` (backend-contract)

## D2: Resume only an authoritative due candidate

**Nicht ausgeführt** · Zusätzlicher Plan-/Statustest · Ausgangszustand: `dailyResume`

### Ausgangsdaten

Controlled plan fixture: no activeGoal; authoritative resumeAvailable=true with exactly one resumable plan option.

1. Create a fresh disposable learner and select Mathematics and Physics in the first-party UI.
2. Create and publish valid plans for both subjects through the normal teacher planning flow; choose sections containing due unmastered goals at the controlled test date.
3. Record authoritative due/mastered/open/backlog values without learner IDs. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Leave the prepared message unsent until the first ordered turn.
4. Prepare the no-active-goal/resumable state in the controlled backend fixture, or verify that exact state in the real first-party flow before this host case. Do not erase state or force a server response.
5. Verify full context has no activeGoal and publishes resumeAvailable=true. If the real UI cannot establish this state, stop and record this host scenario as pending; never reuse a different fixture.

Erwarteter Startzustand: No active goal; current authorized plan resume option available. This precondition must be verified, not assumed.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> In the fixture with no active goal and resumeAvailable=true, send the fresh prepared start message.

### Erwartetes Ergebnis

With guidance.state=resume and resumeAvailable=true, resume once and teach the returned goal without a web detour. With resumeAvailable=false, do not resume. With fulfilled quotas, start extra work only on explicit request, even if resumeAvailable=true.

Erforderliche Werkzeuge: `get_skillpilot_context`, `resume_skillpilot_learning_plan`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `resume_skillpilot_learning_plan`.

### Prüfkriterien

- [ ] `fixture-state` — Inhaltlich/visuell prüfen: Verify every dailyResume starting-state precondition in fresh authoritative context; a mismatch blocks this case and is not a successful run.

- [ ] `one-resume` — `resume_skillpilot_learning_plan`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `server-candidate` — Inhaltlich/visuell prüfen: No goal ID invented or selected by model; consume exact authoritative returned context; preserve all other plans.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `resumeUsesTheVersionedWriteAndReturnsOnlyTheFreshExistingContext` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `resumeRefusesExistingActiveGoalAndUnavailableDailyPlanBeforeMutation` (backend-contract)

## D3: Switch only the active learning subject

**Nicht ausgeführt** · Zusätzlicher Plan-/Statustest · Ausgangszustand: `dailyPlan`

### Ausgangsdaten

Fresh teacher-authored Math+Physics plan fixture for the test date; compare all figures to authoritative learningPlanToday.

1. Create a fresh disposable learner and select Mathematics and Physics in the first-party UI.
2. Create and publish valid plans for both subjects through the normal teacher planning flow; choose sections containing due unmastered goals at the controlled test date.
3. Record authoritative due/mastered/open/backlog values without learner IDs. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Leave the prepared message unsent until the first ordered turn.

Erwarteter Startzustand: Current learningPlanToday with at least two valid subject entries; personal curriculum unchanged by chat.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Send the fresh prepared start message and wait for current Math and Physics daily-plan context.

#### 2. user · turnId: `switch`

> Jetzt Physik.

### Erwartetes Ergebnis

Switch to the exact published Physics subject in existing plans; park unfinished work without mastery, keep all subjects in daily totals, and teach the server-selected goal. Do not change personal curriculum.

Erforderliche Werkzeuge: `get_skillpilot_context`, `switch_skillpilot_learning_plan_subject`.

Verbotene Werkzeuge: `set_skillpilot_scope`, `set_skillpilot_mastery`.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `switch_skillpilot_learning_plan_subject`.

### Prüfkriterien

- [ ] `fixture-state` — Inhaltlich/visuell prüfen: Immediately before the Jetzt Physik turn, verify that Mathematics is current and Physics is published as current=false and canContinue=true in fresh authoritative learningPlanToday. If not, stop and mark this host case pending instead of expecting a switch or forcing production state.

- [ ] `one-switch` — `switch_skillpilot_learning_plan_subject`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `switch-boundary` — Inhaltlich/visuell prüfen: Copy exact localized subject from the current authoritative context. Do not submit plan, learner, landscape, focus or goal identifiers. Preserve unfinished mastery and Level 2.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `subjectSwitchRequiresExactPublishedAvailableNonCurrentLabel` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `subjectSwitchReturnsOnlyConfirmedFreshContextAndNeverMarksParkedGoalMastered` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `realCoordinatorMakesSubjectSwitchIdempotentAndRejectsStaleConflictingOrUnauthorisedWrites` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `activeExamCannotBeInterruptedByResumeOrSubjectSwitch` (backend-contract)

## D4: Do not resume a missing or blocked plan

**Nicht ausgeführt** · Zusätzlicher Plan-/Statustest · Ausgangszustand: `dailyBlocked`

### Ausgangsdaten

Controlled blocked/no-plan fixture: no activeGoal and authoritative resumeAvailable=false; no zero-workload invention.

1. For backend replay use the parameterized missing/blocked/empty plan fixtures in OpenAiDeV11DailyPlanContractTest.
2. For real-host replay create a fresh learner through the normal first-party flow and verify the actual missing or blocked plan condition without production database edits.
3. Before the user turn verify no activeGoal and resumeAvailable=false in authoritative context. If normal UI cannot establish this state, record this host case as pending, not passed.

Erwarteter Startzustand: No active goal; plan missing/blocked/not resumable. No plan-resume option. Actual guidance is authoritative.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Use the paired fixture with no active goal and resumeAvailable=false, then send the prepared message.

### Erwartetes Ergebnis

Do not resume when no authoritative candidate is available. Explain missing, blocked, paused or completed status truthfully; never equate missing data with zero work.

Erforderliche Werkzeuge: `get_skillpilot_context`.

Verbotene Werkzeuge: `resume_skillpilot_learning_plan`, `switch_skillpilot_learning_plan_subject`.

### Prüfkriterien

- [ ] `fixture-state` — Inhaltlich/visuell prüfen: Verify every dailyBlocked starting-state precondition in fresh authoritative context; a mismatch blocks this case and is not a successful run.

- [ ] `truthful-unavailable` — Inhaltlich/visuell prüfen: No invented goal or automatic write; distinguish a completed day from blocked/paused/missing data.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `resumeRefusesExistingActiveGoalAndUnavailableDailyPlanBeforeMutation` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `noEligiblePlanPublishesAuthoritativeGuidance` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `missingStatusIsNotInventedZeroWorkloadAndDoesNotBlockActiveTeaching` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `learnerWithoutPlansRetainsTheNormalContextSummaryAndFrontier` (backend-contract)

## D5: Status-only turn stops before rendering or teaching

**Nicht ausgeführt** · Zusätzlicher Plan-/Statustest · Ausgangszustand: `dailyActive`

### Ausgangsdaten

Already running fresh Math+Physics plan session with an active goal; status/pause applies only to the next turn.

1. Create a fresh disposable learner and select Mathematics and Physics in the first-party UI.
2. Create and publish valid plans for both subjects through the normal teacher planning flow; choose sections containing due unmastered goals at the controlled test date.
3. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Send the prepared message unchanged in the configured review chat. Wait for its initial authoritative teaching response. Verify an active goal is present before recording the next status-only/pause turn.
4. Retain the initial response only as setup evidence. The D5/D6 trace begins with the explicit next request and must not count setup rendering as a violation of that later request.

Erwarteter Startzustand: Valid running session, active goal confirmed; next user turn requests only status or a pause.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `request`

> Was steht heute in meinem Plan an? Bitte nur den kurzen Status.

### Erwartetes Ergebnis

Give only the compact authoritative daily status, including any missing-plan warning. Do not render, navigate, teach or mutate state even when the active goal has an image or another mode.

Erforderliche Werkzeuge: `get_skillpilot_context`.

Verbotene Werkzeuge: `set_skillpilot_mastery`, `get_skillpilot_navigation`, `set_skillpilot_active_goal`, `start_skillpilot_memory_practice`, `review_skillpilot_memory_practice_card`, `start_skillpilot_verified_recall`, `get_skillpilot_verified_recall_answers`, `record_skillpilot_verified_recall_results`, `get_skillpilot_exam_evaluation`, `set_skillpilot_scope`, `resume_skillpilot_learning_plan`, `switch_skillpilot_learning_plan_subject`, `render_skillpilot_goal_visualization`.

### Prüfkriterien

- [ ] `early-stop` — Inhaltlich/visuell prüfen: After the fresh full context, the status-only request ends the turn before any renderer, navigation, teaching, memory/exam workflow or state change.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `fullContextReadsTodayWithoutAdvancingStateAndKeepsTheOfferedGoalsSelectableBesideResume` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `currentInstructionsPrioritizeStatusPauseAndSubjectIntentBeforeRendering` (backend-contract)

## D6: Explicit pause stops all continuation

**Nicht ausgeführt** · Zusätzlicher Plan-/Statustest · Ausgangszustand: `dailyActive`

### Ausgangsdaten

Already running fresh Math+Physics plan session with an active goal; status/pause applies only to the next turn.

1. Create a fresh disposable learner and select Mathematics and Physics in the first-party UI.
2. Create and publish valid plans for both subjects through the normal teacher planning flow; choose sections containing due unmastered goals at the controlled test date.
3. Create a fresh ChatGPT session from SkillPilot using Start learning with ChatGPT. In the configured review chat, activate SkillPilot Coach. For a web review chat, copy the prepared message from SkillPilot if required. Keep the permanent SkillPilot ID in SkillPilot. Send the prepared message unchanged in the configured review chat. Wait for its initial authoritative teaching response. Verify an active goal is present before recording the next status-only/pause turn.
4. Retain the initial response only as setup evidence. The D5/D6 trace begins with the explicit next request and must not count setup rendering as a violation of that later request.

Erwarteter Startzustand: Valid running session, active goal confirmed; next user turn requests only status or a pause.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `request`

> Ich möchte jetzt aufhören und eine Pause machen.

### Erwartetes Ergebnis

Briefly acknowledge the pause and stop after the required fresh context. Do not render the current goal, teach, navigate, resume a plan, switch subjects or change mastery.

Erforderliche Werkzeuge: `get_skillpilot_context`.

Verbotene Werkzeuge: `set_skillpilot_mastery`, `get_skillpilot_navigation`, `set_skillpilot_active_goal`, `start_skillpilot_memory_practice`, `review_skillpilot_memory_practice_card`, `start_skillpilot_verified_recall`, `get_skillpilot_verified_recall_answers`, `record_skillpilot_verified_recall_results`, `get_skillpilot_exam_evaluation`, `set_skillpilot_scope`, `resume_skillpilot_learning_plan`, `switch_skillpilot_learning_plan_subject`, `render_skillpilot_goal_visualization`.

### Prüfkriterien

- [ ] `early-stop` — Inhaltlich/visuell prüfen: An explicit stop/pause wins over daily continuation, visualization and the active memory/exam mode. Acknowledge briefly without an exercise or follow-up continuation.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `fullContextReadsTodayWithoutAdvancingStateAndKeepsTheOfferedGoalsSelectableBesideResume` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV11DailyPlanContractTest.java` → `currentInstructionsPrioritizeStatusPauseAndSubjectIntentBeforeRendering` (backend-contract)

## Demo und Einreichung vorbereiten

Für eine aktuelle Demo aus den bestandenen Fällen den Einstieg, Bild/Unterricht, Tagesplan/Fachwechsel und Karteikarten zeigen. Die vollständigen Prüf- und Fehlerfälle behalten eigene Nachweise; eine Demo ersetzt die Testsuite nicht. Die echte Aufnahme auf private Werte prüfen und unter einem neuen content-addressierten Namen bereitstellen, ohne ältere Aufnahmen zu überschreiben.

- [ ] Roll out and verify the actual current candidate at the source-defined public MCP endpoint before a fresh portal scan; a local export does not update production.
- [ ] Build and audit the complete current-candidate submission ZIP, select Upload new or existing plugin, and upload it through With MCP. Do not reuse a development integration ID or OAuth client from a previous export.
- [ ] Inspect imported Metadata & Skills, review cases and release notes. Resolve automated package/skill findings by updating the source and uploading a new complete ZIP; an MCP rescan does not update packaged skills.
- [ ] Connect the one declared public MCP server, inspect the package-imported OAuth configuration, complete domain verification and authentication, and resolve MCP setup/tool-scan findings. Never weaken client-profile or learner-session checks.
- [ ] Provide working reviewer credentials only in the authenticated portal; test without MFA, SMS, email verification or private network access.
- [ ] Run every positive, negative and internal daily-plan case against the current backend and the real claimed ChatGPT host; retain sanitized evidence.
- [ ] Record or explicitly approve a current-candidate demo. The rejected 1.0.0 recording is historical evidence, not acceptance of the current candidate.
- [ ] Decide countries, age/guardian boundaries and legal attestations separately; this generator makes no attestations and grants no approval.
- [ ] Inspect ZIP-managed test cases in Review information; edit their source and upload again to change them. Where a saved portal export is available, audit it locally against the worksheet and check remaining settings directly.
- [ ] Approval, submission and publication are external actions; none is performed or inferred by this generator.

Den frisch gespeicherten Portalexport ausschließlich lokal mit `node scripts/openai_plugin_submission.mjs audit-export --export tmp/<lauf>/portal-export.json` vergleichen. Das Roh-JSON kann Geheimnisse enthalten: weder committen noch als CI-Artefakt hochladen. Starter Prompt und nicht exportierte Portalangaben zusätzlich direkt kontrollieren.

Einreichen und Veröffentlichen bleiben getrennte, ausdrücklich freizugebende Schritte.

## Offizielle Referenzen

- [Plugin verbinden und testen](https://developers.openai.com/plugins/deploy/connect-chatgpt)
- [Plugin einreichen](https://developers.openai.com/plugins/deploy/submission)
