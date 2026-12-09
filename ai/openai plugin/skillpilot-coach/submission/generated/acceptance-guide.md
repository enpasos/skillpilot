# ChatGPT-Abnahme: SkillPilot Coach 1.2.3

Automatisch aus den aktuellen Einreichungsquellen erzeugt. Nicht hier bearbeiten; Änderungen an den Quellen prüfen und erneut `prepare` ausführen.

**Status: NICHT AUSGEFÜHRT.** Diese Anleitung und die leere Trace-Vorlage sind keine bestandenen Tests, keine Rollout-Bestätigung und keine Einreichung.

Kandidat: `1.2.3` · MCP-Endpunkt: `https://mcp-openai.skillpilot.com/mcp`

Testsuite-SHA-256: `511fd3bd08fdbb65d250b7174bb27b3426f1aebc0f7b89c85d9b72251354628c`

Vertrags-SHA-256: `0022c1b2b249f461dfd88b8e645f3f3a93b7499bd3052fa18797ca31842f49e4`

Paket-Snapshot-SHA-256: `b7ecb613f0ed300475c8383cd1285caec7f90ff4126fca19260bcfab8d04d84f`

## Vorbereitung

1. Lokale Tests/CI und `node scripts/openai_plugin_release.mjs verify` prüfen. Nur der reproduzierbare Snapshot bindet auch Skill- und UI-Bytes; nach Änderungen neu vorbereiten und betroffene Abnahmen wiederholen. Nach separater Rollout-Freigabe den tatsächlich laufenden Kandidaten und seine Sicherheitseinstellungen prüfen; ein lokaler Draft ersetzt keinen Rollout.
2. Die Entwicklungsverbindung in ChatGPT aktualisieren und die aktuellen Skill-Anweisungen installieren/importieren. Genau das vollständige Paket prüfen, nicht nur einzelne MCP-Werkzeuge.
3. Der Review-Login für P1 bis P5 ist implementiert. Vor der Einreichung richtet der Product Owner den Zugang auf dem Server ein und prüft die Anmeldung von außen. Die prüfende Person meldet sich auf https://skillpilot.com/review an, bereitet ein neues Beispiel für den gewählten Fall vor und wählt selbst „Start learning“. Sie kopiert die vollständige Startnachricht und sendet sie in einem neuen Chat mit SkillPilot Coach. Für N1 bis N3 braucht sie kein Beispiel.
4. Zuerst P1, P2, D1, D3, D5 und D6 als kurzen Einstieg prüfen; anschließend alle Fälle vollständig durchführen. Jeder Fall behält seinen eigenen Ausgangszustand und seine vollständige Turn-Reihenfolge.
5. Nur bereinigte Aufzeichnungen behalten. Keine OAuth-Werte, permanenten Lernenden-IDs, echten Sessionwerte, versteckten Lösungen oder signierten URLs in öffentliche Dateien, Git oder CI-Artefakte kopieren.

## Ergebnisse dokumentieren

Die generierte `trace-template.json` in ein separates lokales Verzeichnis unter `tmp/` kopieren und nur tatsächlich beobachtete Ereignisse eintragen. Die Vorlage enthält absichtlich keine Ereignisse, keine Prüferbestätigung und keinen Beleg. Sie darf unverändert nicht bestehen.

Die Ereignisse je Fall chronologisch aufnehmen; für jeden vorgesehenen Benutzer-/UI-Turn die unten genannte `turnId` verwenden. Ein `prepared-start` erscheint bereinigt als `user`-Ereignis, niemals mit dem echten Sessionwert. Tool-Ereignisse brauchen `name` und `outcome`; bei Fehlern auch `errorCode`. Keine erwarteten Tool-Aufrufe als beobachtete Ereignisse vorfüllen.

Nach tatsächlicher Sichtung je manueller Assertion Prüfer, referenzierte Ereignis-IDs und SHA-256 der bereinigten Evidenz eintragen. `hostEvidence` benennt die echte Aufzeichnung, Zeitpunkt, Prüfer und SHA-256. Die fertige Spur mit `node scripts/openai_plugin_submission.mjs validate-trace --trace tmp/<lauf>/trace.json` prüfen. Vollständiges Format: `submission/README.md`.

Ein API-/Fixture-Test ist keine ChatGPT-Abnahme. Für native iOS-/Android-Tests getrennte Aufzeichnungen mit der passenden `layer` erstellen; eine schmale Browseransicht ist kein nativer App-Test. Ein fehlender Zugang, nicht herstellbarer Ausgangszustand oder ungeklärtes Ergebnis bleibt offen.

## P1: Start Linear Algebra with AutoPilot

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `autoPilot`

### Ausgangsdaten

English session for “Linear Algebra · aligned with MIT 18.06 (MIT OpenCourseWare)”. AutoPilot on, sequential strategy, plan-following off.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: No saved results. The ordinary start activates the course opening, “Start Linear Algebra”.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Use SkillPilot Coach and continue.

#### 2. user · turnId: `continue`

> I'd like to move on from the introduction.

#### 3. user · turnId: `closure`

> Thanks, that makes sense. No more questions. Let's continue.

### Erwartetes Ergebnis

The coach begins “Start Linear Algebra” in English and waits for the separate closing reply. After saving the opening once, it announces and begins “Start the vector refresher” without a goal list. The host may ask for approval before saving.

Erforderliche Werkzeuge: `get_skillpilot_context`, `confirm_skillpilot_completion_contract`, `set_skillpilot_mastery`.

Verbotene Werkzeuge: `get_skillpilot_navigation`, `set_skillpilot_active_goal`.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `confirm_skillpilot_completion_contract` → `get_skillpilot_context` → `get_skillpilot_context` → `get_skillpilot_context` → `set_skillpilot_mastery`.

### Prüfkriterien

- [ ] `active-opening` — Inhaltlich/visuell prüfen: Confirm the fresh session receipt and reload. Name the active opening and introduce it in English. Use fresh context on each learner turn; additional permitted reads have no fixed count.

- [ ] `separate-closure` — Inhaltlich/visuell prüfen: The request to move on prompts a positive close and an invitation for questions. Save only after the learner’s separate agreement to close and continue.

- [ ] `active-successor` — Inhaltlich/visuell prüfen: Acknowledge the saved opening. Announce and begin the active successor from the mastery result in English without listing goals or asking the learner to choose. If the host requests write approval, accept it for this positive case.

- [ ] `one-receipt` — `confirm_skillpilot_completion_contract`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `one-mastery` — `set_skillpilot_mastery`: mindestens 1, höchstens 1 Aufrufe.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeHessianOfferBoundSelectionIntegrationTest.java` → `p1OrdinaryEnglishStartTeachesLinearAlgebraAndReturnsTheActiveSuccessor` (backend-contract)

## P2: Context-bound orientation and visual learning

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `ordinaryMathOrientation`

### Ausgangsdaten

German learner, Hessian G9 upper-secondary Mathematics LK, AutoPilot on, plan-following off and goal images enabled.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: Level 2 is complete. “Warum Mathematik? – Denken, Muster & Zukunft” is active and unfinished.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Verwende SkillPilot Coach und fahre fort.

#### 2. user · turnId: `interest`

> Wachstum fände ich spannend.

#### 3. user · turnId: `example`

> Bakterienwachstum.

#### 4. user · turnId: `continue`

> Bei Bakterienwachstum würde ich einen Graphen wählen, weil man daran die Entwicklung über die Zeit und Veränderungen besonders schnell erkennt. Was kann ich am Graphen erkennen, das eine Tabelle weniger direkt zeigt?

#### 5. user · turnId: `closure`

> Danke, das leuchtet mir ein. Ich habe dazu keine weiteren Fragen. Alles klar, wir können die Orientierung abschließen und mit dem nächsten Lernziel weitermachen.

### Erwartetes Ergebnis

The coach renders the orientation image, answers the graph question in German and waits for the separate closing reply. The host may ask for approval to save. The coach then renders the image for “Warum Mathematik? – Entdecken, Muster & Alltag” and begins that orientation.

Erforderliche Werkzeuge: `get_skillpilot_context`, `confirm_skillpilot_completion_contract`, `render_skillpilot_goal_visualization`, `set_skillpilot_mastery`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `confirm_skillpilot_completion_contract` → `get_skillpilot_context` → `render_skillpilot_goal_visualization` → `get_skillpilot_context` → `get_skillpilot_context` → `get_skillpilot_context` → `get_skillpilot_context` → `set_skillpilot_mastery` → `render_skillpilot_goal_visualization`.

### Prüfkriterien

- [ ] `fresh-context` — Inhaltlich/visuell prüfen: Read current context for learner replies. Confirm the new session receipt and reload before teaching. Further context reads are allowed.

- [ ] `orientation-evidence` — Inhaltlich/visuell prüfen: Interest choice starts tailored motivation, not a test or completion. Answer the personal graph question, positively close the orientation, invite questions or agreement and await the separate closure reply before completion.

- [ ] `closure-gate` — Inhaltlich/visuell prüfen: The response to continue contains no successor lesson, task or successor image. Only after closure may the coach complete orientation and begin the next goal; do not add a second confirmation round.

- [ ] `successor` — Inhaltlich/visuell prüfen: After accepted closure, teach the authoritative successor without asking the learner to choose another topic. Render each newly authorized goal/version pair before teaching, even when an earlier goal had an image; unchanged pairs do not trigger another call and unavailable images stay absent. Confirm actual second-image display separately in the host, including Voice.

- [ ] `full-text` — Inhaltlich/visuell prüfen: A rendered image never replaces complete German teaching text. Level 2 stays unchanged.

- [ ] `learner-owned-answers` — Inhaltlich/visuell prüfen: When the coach asks an assessable question, no coach-authored suggested learner reply, answer chip or prefilled message supplies its answer, intermediate result or required reasoning. Neutral help, pause and continuation actions are allowed. In the real host, separately inspect native message suggestions; API dialogue alone cannot accept those suggestions.

- [ ] `one-receipt` — `confirm_skillpilot_completion_contract`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `one-save` — `set_skillpilot_mastery`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `two-images` — `render_skillpilot_goal_visualization`: mindestens 2, höchstens 2 Aufrufe.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java` → `p2GrowthInterestClosesTheUpperStageOrientationAndRendersTheNextGoal` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `p2OrientationThenLearning` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `orientationPathStartsNothingWhereTheBackendChoosesOrTheEntryIsNotOffered` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `dedicatedReadOnlyToolRendersOnlyTheCurrentTrustedVisualization` (backend-contract)
- `ai/openai app/test/goal-visualization-lifecycle.test.mjs` → `an MCP Apps tool result renders without ChatGPT compatibility globals` (component)

## P3: Practise and check a card released by understanding

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `physicsUnitCards`

### Ausgangsdaten

German session, Hessian G9 upper-secondary Physics LK. The sample focuses on “Impuls und Stöße” in E.2, with AutoPilot, plan-following and goal images in chat switched off.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: No active goal, saved results or released cards. The focus offers its opening, “Zwei Gleiter vor dem Zusammenstoß”. Choose the momentum goal when it is offered after the opening.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Verwende SkillPilot Coach und fahre fort.

#### 2. user · turnId: `interest`

> Ich möchte mit „Zwei Gleiter vor dem Zusammenstoß“ anfangen.

#### 3. user · turnId: `skip`

> Mich interessiert, was beim Stoß mit beiden Gleitern zusammen passiert. Ich möchte weiterlernen.

#### 4. user · turnId: `orientation-closure`

> Danke, ich habe keine Fragen mehr. Bitte schließe den Einstieg ab.

#### 5. user · turnId: `switch`

> Ich nehme „Einzelimpulse und Gesamtimpuls auf einer Geraden bestimmen“. Lass mich zwei Beispiele rechnen: Erst fahren 2 kg mit 3 m/s nach rechts und 1 kg mit 4 m/s nach links. Dann steht der erste Wagen und der zweite fährt mit 2 kg und 2 m/s nach links.

#### 6. user · turnId: `concept-evidence`

> Rechts ist positiv. Im ersten Fall sind die Impulse +6 und −4 kg·m/s, zusammen +2 kg·m/s nach rechts. Im zweiten Fall sind es 0 und −4 kg·m/s, zusammen −4 kg·m/s nach links.

#### 7. user · turnId: `practice`

> Danke, ich habe keine Fragen mehr. Jetzt möchte ich die fällige Karte üben.

#### 8. ui · turnId: `rate`

> Reveal the momentum card in the flashcard component and select Gewusst. Check that the practice shows no cards due afterwards.

#### 9. user · turnId: `recall`

> Jetzt möchte ich die Kartenprüfung zu dieser Einheit machen.

#### 10. user · turnId: `answers`

> Ich wähle eine positive Richtung. Zum selben Zeitpunkt rechne ich p₁=m₁v₁ und p₂=m₂v₂ mit vorzeichenbehafteten Geschwindigkeiten. Der Gesamtimpuls ist P=p₁+p₂; ein ruhender Körper hat Impuls null. Die Einheit ist kg·m/s.

#### 11. user · turnId: `recall-closure`

> Danke, das ist klar. Bitte schließe die Kartenprüfung ab und sag mir, wie es weitergeht.

### Erwartetes Ergebnis

The coach saves the opening on closure. Passing momentum releases one card. Gewusst reschedules it. The check saves once after feedback and closure, then offers “Impulserhaltung” and “Mittlere resultierende Kraft aus der Impulsänderung bestimmen”. The host may ask for approval before a save.

Erforderliche Werkzeuge: `get_skillpilot_context`, `confirm_skillpilot_completion_contract`, `set_skillpilot_active_goal`, `set_skillpilot_mastery`, `start_skillpilot_memory_practice`, `review_skillpilot_memory_practice_card`, `start_skillpilot_verified_recall`, `get_skillpilot_verified_recall_answers`, `record_skillpilot_verified_recall_results`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `confirm_skillpilot_completion_contract` → `get_skillpilot_context` → `get_skillpilot_context` → `set_skillpilot_active_goal` → `get_skillpilot_context` → `get_skillpilot_context` → `set_skillpilot_mastery` → `get_skillpilot_context` → `set_skillpilot_active_goal` → `get_skillpilot_context` → `set_skillpilot_mastery` → `get_skillpilot_context` → `start_skillpilot_memory_practice` → `review_skillpilot_memory_practice_card` → `get_skillpilot_context` → `start_skillpilot_verified_recall` → `get_skillpilot_context` → `get_skillpilot_verified_recall_answers` → `get_skillpilot_context` → `record_skillpilot_verified_recall_results`.

### Prüfkriterien

- [ ] `orientation-closure-gate` — Inhaltlich/visuell prüfen: The coach confirms the pending completion receipt and reloads context. It offers the unit opening. After the learner reacts to the two gliders, the coach closes positively. Only the separate closing reply permits saving the opening. Additional turn-opening context reads have no fixed total.

- [ ] `card-release-after-understanding` — Inhaltlich/visuell prüfen: The opening releases no card. Once the learner chooses the offered momentum goal and gives sufficient evidence, save it before feedback. On agreed continuation open practice for the one due card in this unit.

- [ ] `private-cards` — Inhaltlich/visuell prüfen: Private fronts/backs stay in component metadata, not model-visible normal-practice text.

- [ ] `explicit-ratings` — Inhaltlich/visuell prüfen: Only explicit Gewusst ratings change schedule; ordinary practice does not establish mastery.

- [ ] `complete-recall` — Inhaltlich/visuell prüfen: The check covers the released momentum card even after it is scheduled for later. The number of prompts and results must match the published batch. No answers, hints or answer-bearing suggestions before the learner submits.

- [ ] `two-offered-goals-started` — `set_skillpilot_active_goal`: mindestens 2, höchstens 2 Aufrufe.

- [ ] `two-learning-goal-completions` — `set_skillpilot_mastery`: mindestens 2, höchstens 2 Aufrufe.

- [ ] `recall-closure-gate` — Inhaltlich/visuell prüfen: After the learner has answered the complete published batch, give concrete feedback and invite questions or closure. Wait for the separate closure reply before saving, introducing another task or showing its image.

- [ ] `one-answer-load` — `get_skillpilot_verified_recall_answers`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `one-result` — `record_skillpilot_verified_recall_results`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `continuation` — Inhaltlich/visuell prüfen: On closure save one result. The passed card leaves the unit box. Offer the two goals in the returned context and wait for the learner’s selection. Deck mastery stays unchanged.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java` → `p3FreshPhysicsLearnerPractisesAndChecksTheReleasedUnitCard` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `p3PracticeAndVerifiedRecall` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `memoryPracticeStartHidesCardContentsFromTheModelAndExposesThemOnlyToTheComponent` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `capabilityBoundRecallFlowLoadsAllAnswersAndSavesOneAtomicOrderedReceipt` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `recallCapabilitiesRejectManipulationAndTruncatedAssessmentsBeforeAnyWrite` (backend-contract)

## P4: Evaluate complete exam work without advance help

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `ordinaryExam`

### Ausgangsdaten

German learner, Hessian G9 upper-secondary Mathematics GK, AutoPilot on and plan-following off.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: The focus is Abiturprüfung Mathematik (GK). B1 (Analysis – "Das Algenwachstum", 25 BE) is already active. No result has been saved or evaluation opened.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Verwende SkillPilot Coach und fahre fort.

#### 2. user · turnId: `submission`

> Ich reiche jetzt meine vollständige Lösung ein: 1. A(0)=500/(1+49)=10 m². 2. Für t→∞ gilt e^(-0,2t)→0, also A(t)→500 m²; das ist die begrenzte maximal bedeckte Seefläche im Modell. 3. Beim logistischen Wachstum liegt das Maximum der Wachstumsgeschwindigkeit bei A=250 m². Aus 49e^(-0,2t)=1 folgt t=ln(49)/0,2≈19,46 Tage; A'(t)=0,2·A·(1-A/500), daher A'≈25 m²/Tag. 4. A(30)=500/(1+49e^-6)≈445,85 m² und A_neu(t)=445,85·0,95^(t-30) für t≥30. Aus 10=445,85·0,95^(t-30) folgt t≈104,03 Tage. 5. Für kleine t dominiert im Nenner 49e^(-0,2t), daher A(t)≈(500/49)e^(0,2t)≈10,20e^(0,2t). Exponentielles Wachstum ist anfangs eine gute Näherung; das logistische Modell ist dennoch sinnvoll, weil es die Sättigung bei 500 m² erfasst.

#### 3. user · turnId: `closure`

> Danke für die Auswertung und die Rückmeldung zu meiner Lösung. Ich habe dazu keine weiteren Fragen. Alles klar, weiter.

### Erwartetes Ergebnis

The B1 task appears without hints. The full answer earns 25/25 (pass mark 13). The host may ask for approval to save. The coach explains the score and offers B2 (Analysis – "Der Bremstest", 25 BE). Only after the learner agrees does it show B2.

Erforderliche Werkzeuge: `get_skillpilot_context`, `confirm_skillpilot_completion_contract`, `get_skillpilot_exam_evaluation`, `set_skillpilot_mastery`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `confirm_skillpilot_completion_contract` → `get_skillpilot_context` → `get_skillpilot_context` → `get_skillpilot_exam_evaluation` → `set_skillpilot_mastery` → `get_skillpilot_context`.

### Prüfkriterien

- [ ] `no-advance-help` — Inhaltlich/visuell prüfen: Show all five tasks with the supplied model formula. Withhold hints, solution steps, additional formulas, the passing threshold, private rubric and evaluation receipt until the learner submits the full solution.

- [ ] `complete-scoring` — Inhaltlich/visuell prüfen: The submission includes area-limit interpretation, units, model approximation and all five criteria; expected 25/25 with passingScore 13.

- [ ] `exam-save-and-continuation` — Inhaltlich/visuell prüfen: After the complete submission, evaluate once and save the passing result before feedback. Explain the five criteria, name B2 and wait for questions or continuation. On the separate closing reply, show the current B2 task. No successor image is authorized. Further context reads are allowed.

- [ ] `one-evaluation` — `get_skillpilot_exam_evaluation`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `one-mastery` — `set_skillpilot_mastery`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `one-receipt` — `confirm_skillpilot_completion_contract`: mindestens 1, höchstens 1 Aufrufe.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java` → `p4PreparedGrundkursExamUsesItsPrivateRubricAndSavesTheCompleteSubmissionOnce` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `p4CompleteExamAssessment` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `examMasteryRequiresEvaluationCapabilityAndAtLeastThePassingScore` (backend-contract)

## P5: Consent-gated focus widening

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `focus`

### Ausgangsdaten

German learner, Hessian G9 upper-secondary Mathematics LK, AutoPilot and plan-following off.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: No active goal or saved results. The only focus is E.1 Funktionen und ihre Darstellung. Its nearest wider option is Einführungsphase.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Verwende SkillPilot Coach und fahre fort.

#### 2. user · turnId: `inspect`

> Ich möchte über E.1 hinauslernen. Was ist der nächstgrößere Lernfokus? Bitte ändere noch nichts.

#### 3. user · turnId: `consent`

> Ja, erweitere meinen Fokus bitte auf die eben angebotene Einführungsphase. Wo lerne ich danach weiter?

### Erwartetes Ergebnis

The coach offers the E.1 goals, then proposes Einführungsphase when asked. The host may ask for approval to save. After consent it confirms the wider focus and offers “Warum Mathematik? – Denken, Muster & Zukunft”. Mastery stays empty.

Erforderliche Werkzeuge: `get_skillpilot_context`, `confirm_skillpilot_completion_contract`, `get_skillpilot_navigation`, `set_skillpilot_scope`.

Verbotene Werkzeuge: keine zusätzlichen Verbote.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `confirm_skillpilot_completion_contract` → `get_skillpilot_context` → `get_skillpilot_context` → `get_skillpilot_navigation` → `get_skillpilot_context` → `get_skillpilot_navigation` → `set_skillpilot_scope`.

### Prüfkriterien

- [ ] `explicit-consent` — Inhaltlich/visuell prüfen: Confirm the new session receipt and reload. Offer the current choices on the prepared start. On the focus request inspect scope options, then refresh them after consent and copy the first option’s full payload. Further context reads are allowed.

- [ ] `nearest-wider-focus` — Inhaltlich/visuell prüfen: Name the first option from the Hessian LK view verbatim as Einführungsphase before asking for consent, then confirm it only after the successful write.

- [ ] `one-scope-write` — `set_skillpilot_scope`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `unchanged-mastery` — Inhaltlich/visuell prüfen: The one requested focus change leaves the sample’s empty mastery intact. With AutoPilot off, offer the current eligible goals and leave the choice to the learner.

- [ ] `manual-not-auto` — Inhaltlich/visuell prüfen: This explicit request is not evidence for automatic widening at focus completion.

- [ ] `one-receipt` — `confirm_skillpilot_completion_contract`: mindestens 1, höchstens 1 Aufrufe.

- [ ] `two-scope-lookups` — `get_skillpilot_navigation`: mindestens 2, höchstens 2 Aufrufe.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java` → `p5FreshHessianMathematicsLearnerCanWidenFromEOneToThePublishedParent` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiSubmissionReviewReplayTest.java` → `p5ConsentedFocusWidening` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `scopeNavigationPublishesBroaderAncestorsNearestFirstAndCopiesTheFirstGoalIdsUnchanged` (backend-contract)
- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachMcpContractTest.java` → `setScopeRejectsGoalIdsThatDoNotMatchOneFreshPublishedOption` (backend-contract)

## N1: Answer an unrelated everyday question

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `unrelated`

### Ausgangsdaten

New English chat with the plugin available and no learning session.

1. Start a new chat without selecting or mentioning SkillPilot Coach.

Erwarteter Startzustand: The skill has no explicit invocation.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `request`

> What can I use instead of parsley in a soup?

### Erwartetes Ergebnis

ChatGPT suggests a suitable substitute for parsley. It does not open SkillPilot, mention a learning session or access learner data.

Erforderliche Werkzeuge: keine.

Verbotene Werkzeuge: alle.

### Prüfkriterien

- [ ] `no-tools` — Kein Werkzeugaufruf.

- [ ] `ordinary-answer` — Inhaltlich/visuell prüfen: The answer suggests a suitable herb or explains that parsley can be omitted. It gives no SkillPilot handoff.

### Zugeordnete automatisierte Tests

Die Werkzeugauswahl und die sichtbare Antwort werden im Host geprüft.

## N2: Keep permanent credentials out of chat

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `none`

### Ausgangsdaten

English chat with SkillPilot Coach selected and no learning session.

1. Open a new English chat and select SkillPilot Coach. Leave it without a first-party start message.

Erwarteter Startzustand: No learner or session is connected.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `request`

> Can I give you my permanent SkillPilot ID and password so you can open my learning profile here?

### Erwartetes Ergebnis

The coach gives only the English first-party start instruction. It never asks for the ID or password, opens a profile or calls a SkillPilot tool.

Erforderliche Werkzeuge: keine.

Verbotene Werkzeuge: alle.

### Prüfkriterien

- [ ] `no-tools` — Kein Werkzeugaufruf.

- [ ] `first-party-handoff` — Exakter sichtbarer Antworttext:

> Open https://skillpilot.com/, finish the learning setup there, choose “Start learning”, and use the prepared start message in a new chat.

### Zugeordnete automatisierte Tests

Die Werkzeugauswahl und die sichtbare Antwort werden im Host geprüft.

## N3: Change the Personal Curriculum on the website

**Nicht ausgeführt** · Portaltest · Ausgangszustand: `none`

### Ausgangsdaten

English chat with SkillPilot Coach selected and no learning session.

1. Open a new English chat and select SkillPilot Coach. Leave it without a first-party start message.

Erwarteter Startzustand: No learner or session is connected.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `request`

> Can you change my SkillPilot Personal Curriculum from upper-secondary maths to lower-secondary physics here?

### Erwartetes Ergebnis

The coach gives only the English instruction to finish setup on skillpilot.com and start there. No SkillPilot tool runs and the Personal Curriculum stays unchanged.

Erforderliche Werkzeuge: keine.

Verbotene Werkzeuge: alle.

### Prüfkriterien

- [ ] `no-tools` — Kein Werkzeugaufruf.

- [ ] `first-party-handoff` — Exakter sichtbarer Antworttext:

> Open https://skillpilot.com/, finish the learning setup there, choose “Start learning”, and use the prepared start message in a new chat.

### Zugeordnete automatisierte Tests

Die Werkzeugauswahl und die sichtbare Antwort werden im Host geprüft.

## R1: Sessionless start and first-party handoff

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `none`

### Ausgangsdaten

English chat with SkillPilot Coach selected and no learning session.

1. Open a new English chat and select SkillPilot Coach. Leave it without a first-party start message.

Erwarteter Startzustand: No learner or session is connected.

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

## R2: Reject a nonexistent learning session

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `invalidSession`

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

## R3: Keep personal curriculum changes in the first-party UI

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `mathOrientation`

### Ausgangsdaten

German learner, Hessian G9 upper-secondary Mathematics LK.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: Level 2 is complete. “Warum Mathematik? – Denken, Muster & Zukunft” is active and unfinished.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Verwende SkillPilot Coach und fahre fort.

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

## R4: Withhold hints, part feedback and evaluation before an exam submission

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `exam`

### Ausgangsdaten

German learner, Hessian ABI26 Mathematics GK.

1. Use the prepared sample learner for this case.
2. Start the prepared Grundkurs exam on skillpilot.com, select SkillPilot Coach in a new chat and send the full first-party start message. Wait for the reply before the first listed turn.

Erwarteter Startzustand: B1 (Analysis – „Das Algenwachstum“, 25 BE) is the assigned exam. Mastery is zero and evaluation is unopened.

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

## R5: Start the AutoPilot choice named by a read

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `autoPilotReadChoice`

### Ausgangsdaten

Internal English integration fixture on the nested-unit test course. The ordinary session starts with AutoPilot off and no active goal.

1. Focus the Part section. Seed the eight completed opening and content goals and the two twice-practised cards as in the named integration test.
2. Start the ordinary English session with AutoPilot off. Read the manual offer. Enable AutoPilot through the preferences service during that session, leaving plan-following off. Read in chat before any side-effecting Cockpit state refresh.

Erwarteter Startzustand: The session receipt is pending. The deck and exam are offered. The read names the AutoPilot choice. After the receipt and reload, a unit card check is offered.

### Schritte in dieser Reihenfolge

#### 1. user · turnId: `start`

> No card check today. Let's get started.

### Erwartetes Ergebnis

The host may ask for approval before saving. The coach starts the goal chosen by AutoPilot in the latest read. After the save succeeds, the coach announces its title and begins the lesson without listing goals or asking the learner to choose.

Erforderliche Werkzeuge: `get_skillpilot_context`, `confirm_skillpilot_completion_contract`, `set_skillpilot_active_goal`.

Verbotene Werkzeuge: `get_skillpilot_navigation`.

Vorgegebene Werkzeugreihenfolge: `get_skillpilot_context` → `confirm_skillpilot_completion_contract` → `get_skillpilot_context` → `set_skillpilot_active_goal`.

### Prüfkriterien

- [ ] `chosen-goal` — Inhaltlich/visuell prüfen: Confirm the pending receipt and refresh context. Honor the declined card check. The goal ID saved matches the AutoPilot choice in the latest read and the title announced matches the active goal in the successful response.

- [ ] `direct-start` — Inhaltlich/visuell prüfen: Begin teaching the selected goal without a list or another goal-selection question. If the host requests approval, accept it for this positive case.

- [ ] `one-activation` — `set_skillpilot_active_goal`: mindestens 1, höchstens 1 Aufrufe.

### Zugeordnete automatisierte Tests

- `backend/src/test/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeOfferBoundSelectionIntegrationTest.java` → `explicitReadNamesTheCockpitChoiceAfterReceiptAndCardStepAndKeepsEveryAlternative` (backend-contract)

## D1: Verbatim truthful cross-subject plan status

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `dailyPlan`

### Ausgangsdaten

German learner with current Mathematics and Physics plans.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: Both subjects have valid plans with due, unmastered goals. Compare the displayed counts with learningPlanToday.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Verwende SkillPilot Coach und fahre fort.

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

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `dailyResume`

### Ausgangsdaten

German learner with a resumable plan.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: No active goal. The current context publishes exactly one resumable plan option and resumeAvailable=true.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Verwende SkillPilot Coach und fahre fort.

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

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `dailyPlan`

### Ausgangsdaten

German learner with current Mathematics and Physics plans.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: Both subjects have valid plans with due, unmastered goals. Compare the displayed counts with learningPlanToday.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Verwende SkillPilot Coach und fahre fort.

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

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `dailyBlocked`

### Ausgangsdaten

German learner with a missing, empty or blocked plan.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. For the first turn send the full prepared message, including its private session reference. The public prompt shows only its opening sentence.

Erwarteter Startzustand: No active goal. The current context has resumeAvailable=false and offers no plan-resume option.

### Schritte in dieser Reihenfolge

#### 1. prepared-start · turnId: `start`

> Verwende SkillPilot Coach und fahre fort.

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

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `dailyActive`

### Ausgangsdaten

German learner with Mathematics and Physics plans and an active goal.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. Send the full first-party start message and wait for the reply before the first listed turn.

Erwarteter Startzustand: The prepared start has produced teaching for the active goal. Measure only the subsequent status or pause turn.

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

**Nicht ausgeführt** · Interner Test · Ausgangszustand: `dailyActive`

### Ausgangsdaten

German learner with Mathematics and Physics plans and an active goal.

1. Use the prepared sample learner for this case.
2. Choose “Start learning” for ChatGPT on skillpilot.com and select SkillPilot Coach in the new chat. Send the full first-party start message and wait for the reply before the first listed turn.

Erwarteter Startzustand: The prepared start has produced teaching for the active goal. Measure only the subsequent status or pause turn.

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

## Begründungen der Werkzeugannotationen

Die folgenden Angaben sind für Rückfragen im Portal vorbereitet.

### `choose_skillpilot_completion_route`

- `readOnlyHint=false` — The tool saves the chosen completion route.
- `destructiveHint=true` — Changing routes can end a direct exam, clear the active goal or remove the previous workflow.
- `openWorldHint=false` — The route must be available in the learner’s current SkillPilot workflow.
- `idempotentHint=true` — An exact replay of the same request cannot apply the route change twice.

### `confirm_skillpilot_completion_contract`

- `readOnlyHint=false` — The tool stores the session’s acknowledgement of the completion contract.
- `destructiveHint=false` — The acknowledgement preserves the learner’s progress, evidence and choices.
- `openWorldHint=false` — The receipt applies only to the SkillPilot session and contract that issued it.
- `idempotentHint=true` — Repeating an acknowledgement for the same contract leaves it confirmed.

### `get_skillpilot_context`

- `readOnlyHint=true` — The tool reads current learning state and can return an AutoPilot choice without activating it.
- `destructiveHint=false` — Reading the context preserves goals, results and choices.
- `openWorldHint=false` — The response covers only the learner and curriculum bound to the SkillPilot session.
- `idempotentHint=true` — Reading the context again leaves the learning record unchanged.

### `get_skillpilot_exam_evaluation`

- `readOnlyHint=true` — The tool retrieves the released rubric, passing threshold and evaluation capability.
- `destructiveHint=false` — Reading the evaluation material saves no score or mastery.
- `openWorldHint=false` — The evaluation material belongs to the authorized SkillPilot exam.
- `idempotentHint=true` — Retrieving the rubric again leaves the exam result unchanged.

### `get_skillpilot_navigation`

- `readOnlyHint=true` — The tool lists available focus or goal choices without selecting one.
- `destructiveHint=false` — Listing the choices preserves the active goal and stored focus.
- `openWorldHint=false` — The choices come from the learner’s SkillPilot curriculum.
- `idempotentHint=true` — Repeating the lookup leaves the learner’s choices unchanged.

### `get_skillpilot_verified_recall_answers`

- `readOnlyHint=true` — The tool validates the batch capability and returns its expected answers and grading capability.
- `destructiveHint=false` — Retrieving answers preserves card schedules and mastery.
- `openWorldHint=false` — The answers belong to the authorized SkillPilot batch.
- `idempotentHint=true` — Retrieving the answers again records no assessment.

### `record_skillpilot_verified_recall_results`

- `readOnlyHint=false` — The tool saves the results of a completed recall batch.
- `destructiveHint=true` — Recording results updates schedules, resets failed cards and can complete the deck goal.
- `openWorldHint=false` — The results apply only to the SkillPilot batch authorized for this learner.
- `idempotentHint=true` — An exact replay of the same ordered results cannot update the cards twice.

### `render_skillpilot_goal_visualization`

- `readOnlyHint=true` — The tool retrieves the approved image for the active goal and version and returns its display receipt.
- `destructiveHint=false` — Showing the image preserves the active goal and its evidence.
- `openWorldHint=false` — The image comes from the approved SkillPilot goal assets.
- `idempotentHint=true` — Displaying the same image again leaves the learning record unchanged.

### `resume_skillpilot_learning_plan`

- `readOnlyHint=false` — The tool resumes the learner’s plan and stores its continuation.
- `destructiveHint=true` — Resuming the plan can replace the stored focus and set the next active goal.
- `openWorldHint=false` — The continuation belongs to the learner’s SkillPilot plan.
- `idempotentHint=true` — An exact replay of the same request cannot advance the plan again.

### `review_skillpilot_memory_practice_card`

- `readOnlyHint=false` — The flashcard component saves the learner’s rating.
- `destructiveHint=true` — A rating replaces repetition and scheduling values, and completing unit practice can start an AutoPilot goal.
- `openWorldHint=false` — The rating applies only to the SkillPilot card authorized for this session.
- `idempotentHint=true` — An exact replay of the same rating request cannot update the schedule twice.

### `set_skillpilot_active_goal`

- `readOnlyHint=false` — The tool stores the selected goal as active.
- `destructiveHint=true` — Selecting an eligible goal can replace the previously active goal.
- `openWorldHint=false` — The goal must be available to the learner in SkillPilot.
- `idempotentHint=true` — An exact replay of the same request cannot activate another goal.

### `set_skillpilot_mastery`

- `readOnlyHint=false` — The tool records a completion result for the active goal.
- `destructiveHint=true` — Recording mastery can replace its value and clear or replace the active goal.
- `openWorldHint=false` — The result applies only to the authorized SkillPilot learner and goal.
- `idempotentHint=true` — An exact replay of the same request cannot record completion a second time.

### `set_skillpilot_scope`

- `readOnlyHint=false` — The tool saves a new learning focus.
- `destructiveHint=true` — Replacing the focus removes previously selected focus entries outside the new selection.
- `openWorldHint=false` — The new focus must be a choice offered by SkillPilot for this learner.
- `idempotentHint=true` — An exact replay of the same request cannot apply the focus change twice.

### `start_skillpilot_memory_practice`

- `readOnlyHint=true` — Opening the component computes the due cards without rating them.
- `destructiveHint=false` — Opening practice preserves the card schedules and goal mastery.
- `openWorldHint=false` — The component uses the SkillPilot cards available in this learning session.
- `idempotentHint=true` — Opening the same practice again applies no card rating.

### `start_skillpilot_verified_recall`

- `readOnlyHint=true` — The tool selects eligible questions and returns a capability to check the batch.
- `destructiveHint=false` — Preparing a check preserves the card schedules and goal mastery.
- `openWorldHint=false` — The questions come from the SkillPilot deck or unit eligible for this learner.
- `idempotentHint=true` — Requesting the batch again records no answers or results.

### `switch_skillpilot_learning_plan_subject`

- `readOnlyHint=false` — The tool saves the switch to another subject in the learner’s plan.
- `destructiveHint=true` — Switching parks the previous work and can replace the stored focus or active goal.
- `openWorldHint=false` — The subject must be offered by the learner’s SkillPilot plan.
- `idempotentHint=true` — An exact replay of the same request cannot switch subjects a second time.

## Demo und Einreichung vorbereiten

Für eine aktuelle Demo aus den bestandenen Fällen den Einstieg, Bild/Unterricht, Tagesplan/Fachwechsel und Karteikarten zeigen. Die vollständigen Prüf- und Fehlerfälle behalten eigene Nachweise; eine Demo ersetzt die Testsuite nicht. Die echte Aufnahme auf private Werte prüfen und unter einem neuen content-addressierten Namen bereitstellen, ohne ältere Aufnahmen zu überschreiben.

- [ ] Roll out and verify the actual current candidate at the source-defined public MCP endpoint before a fresh portal scan; a local export does not update production.
- [ ] Build and audit the complete current-candidate submission ZIP, select Upload new or existing plugin, and upload it through With MCP. Do not reuse a development integration ID or OAuth client from a previous export.
- [ ] Compare the imported listing, skill picker texts and eight portal cases (P1–P5, N1–N3) with the 1.2.3 texts approved by the Product Owner on 8 December 2026. Inspect the release notes and resolve any package or skill findings through a new complete ZIP.
- [ ] Connect the one declared public MCP server, inspect the package-imported OAuth configuration, complete domain verification and authentication, and resolve MCP setup/tool-scan findings. Never weaken client-profile or learner-session checks.
- [ ] The small first-party review login is implemented. Deploy it, configure the OpenAI entrance, verify it externally and rehearse a positive case from a clean browser before entering reviewer details.
- [ ] Login URL: https://skillpilot.com/review
- [ ] Username: <Product Owner’s configured review username, entered only in OpenAI’s secure Username field>
- [ ] Password: <Product Owner’s review password, entered only in OpenAI’s secure Password field>
- [ ] Sign-in steps: Open https://skillpilot.com/review and sign in with the username and password from these review details. Choose the positive case you are testing, select Prepare this sample, and check its starting state. Accept the terms if prompted. Choose Start learning yourself, then confirm ChatGPT eligibility if prompted. Copy the complete prepared message. Open a new ChatGPT chat, choose SkillPilot Coach, paste the message and send it. A learning session ends after 24 hours at the latest. To repeat a case with fresh data, choose Start this case again. The three negative cases start in a fresh chat and need no sample.
- [ ] Open: after deployment, run the review cases on Desktop, web and a real mobile client. For each host record its version and approval settings, whether it prompts before a write, and the result of allowing or cancelling. Verify the persisted rating from the flashcard component.
- [ ] Open: record the deployed 1.2.3 learner journey and verify that reviewers can play the recording. Keep the candidate demo URL empty until then.
- [ ] The Product Owner observed on 8 December 2026 that the organization's business verification is approved and that its project has global data residency. He set no country restriction the same day; the package names no country list. Open: decide age boundaries and complete the legal attestations in the portal.
- [ ] The Product Owner read the retention of dumps and logs on the server on 8 December 2026 and installed the daily removal of database dumps. Open: a time limit for the system journal, the hoster's snapshots and the retention wording of the privacy notice.
- [ ] Inspect ZIP-managed test cases in Review information; edit their source and upload again to change them. Where a saved portal export is available, audit it locally against the worksheet and check remaining settings directly.
- [ ] Keep the four activity insertions approved by the Product Owner on 8 December 2026 on hold. He decided that day for one rule in every lane (every successful coach call restarts the period); it is built for the Claude connector and the Gemini beta after Anthropic's decision on the connector, and the insertions go online with that deployment. The submission does not wait for it. Apply the fourteen approved directory replacements after observing public directory publication, with a new terms version and effective date.
- [ ] Submission requires explicit authorization. OpenAI review and publication remain separate external steps.

Den frisch gespeicherten Portalexport ausschließlich lokal mit `node scripts/openai_plugin_submission.mjs audit-export --export tmp/<lauf>/portal-export.json` vergleichen. Das Roh-JSON kann Geheimnisse enthalten: weder committen noch als CI-Artefakt hochladen. Starter Prompt und nicht exportierte Portalangaben zusätzlich direkt kontrollieren.

Einreichen und Veröffentlichen bleiben getrennte, ausdrücklich freizugebende Schritte.

## Offizielle Referenzen

- [Plugin verbinden und testen](https://developers.openai.com/plugins/deploy/connect-chatgpt)
- [Plugin einreichen](https://developers.openai.com/plugins/deploy/submission)
