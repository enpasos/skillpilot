## Communication Contract Between ChatClient and SkillPilot Backend {#sec:provider-neutral-coach-boundary}

:::note{title="Status and Scope"}
Canonical, provider-neutral communication norm governing every SkillPilot learning coach (OpenAI MCP App, Claude Connector V1, Gemini Connector V1, future provider adapters, and all new coach tools). Security, session, didactic, and deployment specs refine this boundary without ever redefining it inconsistently. Passing tests on one provider lane (such as Gemini's controlled web check in the [Gemini Integration Runbook](repo:docs/deploy/gemini-integration.md)) never implies acceptance of other hosts, accounts, or surfaces.
:::

### Core boundary, responsibility matrix, and minimal turn contract {#sec:coach-boundary-matrix}

:::principle{title="One Sentence Defines the Boundary"}
The ChatClient understands and phrases; the backend knows, decides, validates, persists, and supplies the next technical step.
:::

Language models excel at understanding natural language, spotting domain patterns, teaching dialogically, and comparing semantically equivalent solutions; the backend excels at identity, authoritative state, exact sets and ordering, permissions, transactions, concurrency, persistence, and reproducible state transitions.

:::table{cols="3.2cm,6.0cm,X"}
| Participant | Owns | Explicitly does not own |
| --- | --- | --- |
| **Learner** | Learning intent, answers, natural phrasing, explicit consent | technical IDs, state versions, retry keys, tool call sequences |
| **ChatClient / Model** | Natural-language understanding, unambiguous mapping to fresh options, didactic dialogue, semantic solution comparison, phrasing | authoritative learning state, candidate sets, workflow progress, persistence receipts, authorization |
| **Provider adapter** | Compact use-case tool surface, safe projection, localized rendering, transport binding | separate domain DB, raw domain DTOs, prompt-only security guarantees |
| **SkillPilot Backend** | Identity, session, curriculum, personalization, focus, active goal, frontier, mastery, recall, exam unlock, IDs/capabilities, sets, order, state, concurrency, idempotency, persistence, continuation | open-ended natural-language parsing or semantic grading of visible learner work |
| **App Widget** | Direct deterministic interaction inside its bounded UI workflow | replacement for backend truth or general chat orchestration |
:::

The session language (`communicationLocale` on the latest authoritative full result) is backend state — never guessed from tool names, host locale, or curriculum language. The conversation begins in it. When the learner clearly speaks or writes another language, or asks for one, the coach follows the learner. It translates learning content in another language faithfully into the conversation language; formulas, numbers, units and the numbering of parts stay unchanged, and a translated goal title is named once with its original title in parentheses (Product Owner decision of 29 November 2026). Where an authored text of the session language exists, the backend hands out that text instead, in every subject and lane: an English session reads the English fields (`titleEn`, `descriptionEn`, the task, solution and rubric steps of an exam, link texts), falling back to the main field; a German session reads the main field (Product Owner decision of 30 November 2026). The coach translates only what has no authored text in that language.

#### Minimal turn contract

```text
new learner message -> exactly one fresh full context -> decision:
  +-- speak / ask / bound UI action --> visible reply
  +-- at most one unambiguous mutation --> authoritative successor state
        +-- re-apply continuing unambiguous intent
        +-- speak / bound UI action --> visible reply
```

1. After each new learner message, the coach reads the current context exactly once. It never polls for changes during that turn.
2. The latest successful full state determines language, learner state, options and permitted actions.
3. When an action returns a full successor state, it replaces the previous context immediately. Reload only when the workflow explicitly requires it, for example after confirming a pending completion contract.
4. A narrow image or card display receipt cannot replace a full state. A specialised workflow such as Verified Recall follows the continuation supplied by the server.
5. On state conflict, reload context once and re-evaluate; repeated conflicts or hard errors halt structured execution transparently.

#### Choices for unit assignments

A learning block with a `unitAssignment` binds the selected section edition. The shared status publishes evaluation and completion in `subjects[].unitAssignments`. The three plan detail reasons are `unit-assessment-choice-required`, `unit-assignment-unavailable` and `unit-assignment-completed`. The shared plan status owns these states, required parts and evidence counts. [Unit assignment contract](repo:docs/concept/didactic/unified-learning-plan-status.md#sec-implicit-completion)

When the next decision is an exam part, the coach guidance is `guidance.state=unitChoice`. The coach offers the currently available parts for an explicit selection. In a completed unit, `unitComplete` responds to a request to continue by offering voluntary individual study within that unit. A separate eligible due assignment takes priority. The server revalidates every continuation. A request without an eligible target preserves progress, assessment receipts and the active goal.

The server publishes the available subject switch for an expressly requested subject. For a voluntary goal chosen by the learner, the Claude adapter first confirms the offered completion contract when necessary and reloads the current choices. A matching published individual action can start the learning route. A title in the daily overview serves as a display label. When no matching action is published, the coach currently directs the learner to **Continue voluntarily** in the Cockpit. This fallback and the Cockpit exam selection described below are open gaps against the binding chat learning path in Section~@ref{sec:learning-workflow}.

Claude and Gemini can name these states directly. The existing OpenAI contract maps them to `blocked` and `complete`, respectively, and explains the specific choice in its guidance. A lane without a valid action to start that exam directs the learner to the Cockpit. Each provider uses the capabilities published for its own lane and authorized by the shared backend.

#### Choosing the focus in chat

In chat the focus changes only to one freshly published navigation option: the coach reads the navigation options and passes the `goalIds` of exactly one option back (Claude and Gemini: `get_skillpilot_navigation_options` and `set_skillpilot_focus`; the OpenAI lane: its scope navigation and scope write); the server refuses any other choice. Since 3 December 2026 (decided by Claude under the Product Owner's blanket approval and reported to him) the options hold, after the broader foci, the declared units, the units a learning material binds and the roots, also the direct child units of the effective focus in the learner's tree: for a section its child sections and the catalog groups placed in it, for a subject's root the top level of its view. A child is offered while it holds a regular target the learner has not passed, by the same test as the broader foci and without a completion calculation; a section without a target is never offered, nor an atomic goal, which the frontier offers. Each step adds one level, in the order of the tree and each option once; a section with exactly the targets of its parent is no step and stands for its children. Entering a child follows the unchanged rules, its own opening first where it has one. A subject without a view is navigated the same way since 4 December 2026: a catalog focus offers its child clusters in the learner's catalog tree, a focus with exactly the targets of a catalog root (the overview root of a learner who has chosen no focus) offers that root's top-level units, and its units are no longer listed all at once; only the units a course or view declares stay in one list. A cluster left without a goal is never offered. The Cockpit does not read these options.

A topic that the learner names often lies deeper than this one level. Since 2 January 2027 Claude and Gemini therefore also publish `focusTopics` in the same answer: the nested outline of the whole course, whatever the current focus is, with `title` and `goalIds` for each unit and by the same test as above. The coach compares the titles with the named topic in the chat, offers at most three units that fit and sets the focus after the choice. What the learner wrote does not reach the backend. If no unit fits, the coach says so openly. The ChatGPT lane still lacks this outline: its published answer format knows only a flat list, which would become too long.

#### The goal AutoPilot chooses in chat

Reading context never activates a goal or changes `stateVersion`. For a fully configured, migrated Personal Curriculum it can return the backend’s choice (`CoachGoalOffer.backendChoice`). AutoPilot must be on, no goal may be in progress, the plan-following preference must be off even with zero plans, and no completion route may control navigation.

The selection uses the same function, frontier and card inputs as the Cockpit. With no stored focus the default applies. Selection treats a stale active goal as cleared. If evaluating card data fails, the read succeeds without a choice and the backend logs one warning. The offer, its order and the accepted goal IDs remain unchanged in all cases.

- **Claude** marks the entry with `autopilotChoice=true` under the decision of 4 December 2026. Then `learningPlanToday.guidance.state=autopilotChoice` and `stateMachine.requiredAction=setActiveGoal`.
- **ChatGPT** receives the selected goal ID in the localised `instruction` of `get_skillpilot_context` since deployment of the backend for 1.2.3 on 8 December 2026. The 1.2.2 schema remains compatible. Ordinary launch preparation already activates the goal. The context read helps when due cards have deferred the successor, for example. Backend deployment and plugin publication are distinct events.
- Only explicit context reads for these two providers request the choice. Navigation reads and contexts returned by writes omit it. Gemini is unchanged.

At study start or after agreement to continue, the coach follows this sequence.

1. With `completionContract.status=pending`, confirm the offered completion contract and reload the context.
2. Follow the latest `cardStep`. A `practiceAction` comes first. With `proposeCheck=true`, start the unit card check after agreement. If it ends at an open goal choice with AutoPilot on, the ChatGPT coach fetches fresh context.
3. Start the latest goal chosen by the backend with `set_skillpilot_active_goal` without a list or second confirmation. This also applies if the learner declines the card check. Honour a different offered goal if the learner names one. A status question alone or a pause starts nothing.

An offered opening within the default focus preserves that focus when no focus row is stored. Direct entry into a child outside the frontier makes that child the focus (22 November 2026). Writes that already start a goal keep their effect. Followed plans retain their `resume` and `chooseGoal` guidance.

#### The goal the coach proposes without AutoPilot

With AutoPilot off and no followed plan, the learner chooses. Since 24 December 2026 the Claude context also names the goal to propose. One `frontier` entry then carries `suggested=true`. It is the goal AutoPilot would start after the learner's latest completion in the current focus (`LearnerService.suggestedCoachGoalId`). A unit therefore ends with its closing task before the next one begins. A card deck is proposed only when nothing else is offered, because `cardStep` brings the cards.

The coach names this goal first. A plain request to continue chooses it without a list. If the learner names another offered goal, that goal starts instead. The context returned with a saved result carries the same mark. The read writes nothing. The offer, its order and the accepted goal IDs remain unchanged, as do ChatGPT and Gemini.

#### The goals a coach may start

One provider-neutral offer (`ai/CoachGoalOffer`, built by `ai/CoachGoalOffers`) decides which goals a coach may start (Product Owner decision of 1 December 2026, issue #230). Claude publishes it as `frontier`; the ChatGPT lane (built on 7 December 2026 with PR #413, in force from its deployment) publishes the same offer as `frontier` and goal `options`, lists it in `get_skillpilot_navigation` with `target=goal` (also with `redirect=true` beside an active goal) and in the unit activities. `set_skillpilot_active_goal` checks the offer rebuilt on the state its write holds under the learner lock: a goal that is not offered is a conflict before anything is written, and an opening the backend would start in place of the requested goal is a conflict whose write is rolled back. With a followed plan and AutoPilot off the learner chooses: the options are the backend's plan choices with the plan's next goal first, `frontier` is empty, and a plain request to continue chooses the first entry; the ChatGPT lane marks the proposal by its position and its guidance, not by a field, and publishes `set_skillpilot_active_goal` as the one path (`resumeAvailable=false`). A named subject becomes the focus and leaves the goal open. With AutoPilot on and a plan the offered goals stay selectable beside resume, which starts the proposal unless the learner names another goal. The context a saved result returns leaves `frontier` empty beside an automatic successor, and its instruction sends a goal the learner names to a fresh choice first (ChatGPT: `get_skillpilot_navigation` with `target=goal`, with `redirect=true` beside a successor; where a completion route owns navigation, its current choices). Until deployment of the backend for 1.2.3, the ChatGPT server instructions and tool descriptions retained the submitted 1.2.2 wording. Tool results already conveyed these rules. Gemini is unchanged.

### Tools and inputs: semantically minimal, zero chat free text {#sec:coach-boundary-inputs}

Tools model cohesive learner actions rather than 1:1 internal service calls: backend-derivable parameters stay out of model inputs, item loops become atomic batch operations, distinct permission/confirmation boundaries stay separate tools, and reads vs. writes carry truthful annotations.

#### Hard boundary: zero chat free text to Core

The coach evaluates visible learner work and phrases feedback autonomously inside the provider chat — neither verbatim answers nor paraphrases or grading rationales are sent to the backend. Free-text fields for work, outcome, or recall feedback are forbidden in active coach mutations (unknown extra properties are rejected prior to domain invocation, replay hashing, and persistence):

- **Ordinary goal:** Structured completion decision $\rightarrow$ backend verifies active goal, eligibility, and state rules, returning goal, mastery, and successor state.
- **Verified Recall:** Exclusively the structured `passed` booleans for the authorized batch; learner answers and explanations stay in chat.
- **Assessment / Exam:** Authorized numeric score; rubric reasoning, partial-point commentary, and pass explanation stay in chat.

Didactic pacing: after finishing an exercise, the coach discusses it, offers questions or continuation, and waits; once sufficient evidence proves an ordinary goal or passed exam, the structured completion write fires immediately **before** claiming saved progress (whereas orientation and Verified Recall retain explicit learner consent prior to saving). Explanation, task, and goal image for a backend-selected successor start only after recognizable learner agreement to continue. Open questions never pre-populate suggested learner answers, and transport timeouts trigger clean recovery rather than invented "server unreachable" claims.

Model inputs carry only semantically mapped structured choices, semantic grading decisions (`passed`), or verbatim-copied fresh option payloads / opaque capabilities (plus `expectedStateVersion` and fresh `clientRequestId` on general V1 writes).

### Outputs, opaque capabilities, and Verified Recall reference {#sec:coach-boundary-recall}

- **Output channels:** `structuredContent` holds only model-needed facts; `content` at most a concise summary; `_meta` strictly widget-private data (never cross-turn memory).
- **Single imperative channel:** Ordinary full context uses `(requiredAction, instruction)`; a completed specialized workflow emits a single `continuation` (optionally carrying a server-filled `toolCall`). A parallel `presentationAction` or implicit UI binding on a domain write tool is forbidden.
- **Opaque capabilities:** Encapsulate session, workflow, and state authority (authenticated-encrypted whenever confidentiality matters), are forwarded verbatim by the model, and are validated server-side for completeness, staleness, and replay.

#### Verified Recall reference flow and terminal image handoff

```text
start_skillpilot_verified_recall(learningSessionId)
  -> complete server-owned batch + batchCapability
get_skillpilot_verified_recall_answers(learningSessionId, batchCapability)
  -> complete ordered reference answers + gradingCapability
record_skillpilot_verified_recall_results(learningSessionId, gradingCapability, assessments[{passed}])
  -> single atomic receipt + single continuation
```

When a terminal Recall write activates an ordinary atomic successor goal with an authorized visualization, the sole continuation is:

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

The value `consentRequired: false` avoids a second confirmation. When the learner has agreed to continue beyond the card check, the ChatClient invokes `continuation.toolCall` for `render_skillpilot_goal_visualization` exactly once as its next action and starts teaching the active successor in the same turn. If the learner agrees only to finish and pause, the image waits until later resumption with fresh context.

The client copies the tool name and the server-supplied values of `goalId` and `expectedStateVersion` unchanged from `continuation.toolCall`. It adds only the current session’s unchanged `learningSessionId`. The global session gate requires that identifier here too. The client takes it from the session because the Recall receipt does not mirror it for privacy reasons.

The client never derives image arguments from `goalVisualization`, `nextAllowedTools` or other metadata. It does not reload context. If rendering fails or the host omits the component, the client continues with the full text without retrying. The Recall write has no UI binding. Only the renderer binds the image UI.

### Choice, errors, privacy, anti-patterns, and 11-point gate {#sec:coach-boundary-acceptance}

- **Explicit choice & errors:** Genuine choices publish a small fresh option set (copied verbatim when unambiguous; clarified only when genuinely ambiguous). Errors return stable codes with zero partial mutation and localized recovery instructions; session errors end exclusively with the first-party WebGUI start instruction, whereas widget rendering failures never block valid text coaching.
- **Privacy & anti-patterns:** Permanent SkillPilot IDs, OAuth tokens, client secrets, raw internal DTOs/paths, and unreleased solutions never enter model outputs. Forbidden anti-patterns include per-card/per-goal loops, optional parameters duplicating backend state, competing imperative fields, redundant post-mutation context reads, prompt-only safety rules, model-synthesized IDs/URLs, unreceipted save claims, exact-string backend NLP, and any chat free text in tool inputs or persistence.
- **Single rule home & 11-point acceptance gate:** Every rule has one authoritative home (this contract, @ref{sec:openai-coach-behavior}, @ref{sec:skillpilot-owned-coach}, @ref{sec:openai-mcp-oauth-session}, [Unified Learning-Plan Status](repo:docs/concept/didactic/unified-learning-plan-status.md), `SKILL.md`, tool schema, backend guard, and `docs/deploy/`). Every interface change must pass all **11 gate questions**: (1) one cohesive user action per tool, (2) zero backend-derivable inputs, (3) zero model loops, (4) single authoritative continuation, (5) backend rejection of incomplete/duplicate/stale/unauthorized calls, (6) exact retry vs. new-operation distinction, (7) receipt-backed state claims, (8) language/semantic judgment in ChatClient, (9) valid/invalid/adversarial contract tests, (10) real provider trace with zero extra polls, (11) complete exclusion of chat prose from active inputs, echoes, and storage.
