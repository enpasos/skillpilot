## Learner runtime {#sec:learner-runtime}

### Levels of personalization {unnumbered=true}

*DE: Personalisierungsstufen* — see [Levels of Personalization](repo:docs/concept/levels-of-personalization.md)

SkillPilot distinguishes four levels. The base curriculum (1) provides the starting point for the confirmed personal curriculum (2). Within it, the learner selects a focus (3a) and works on at most one active goal (3b). Stored results (4) apply across changes of focus.

### Base curriculum {unnumbered=true}

*DE: Basiscurriculum* — see [Learning Workflow](repo:docs/concept/runtime-workflows/learning-workflow.md)

The skill landscape chosen before learning starts; it provides the full goal universe for that learner.

### Personal curriculum {unnumbered=true}

*DE: Persönliches Curriculum* — see [Learning Workflow](repo:docs/concept/runtime-workflows/learning-workflow.md)

A learner’s longer-term selection within the base curriculum can include a jurisdiction, program duration, stage, subjects and courses. It determines the regular starting goals $S$. When the learner selects a single course, the backend takes the tasks offered in that course into account. Where course filtering applies, it omits a task that directly requires a goal exclusive to the other course in the same subject. Existing results are preserved.

The **personal learning basis** $L$ comprises $S$ and all prerequisites needed directly or through further steps, including those from other subjects. Learners set up their personal curriculum in the web interface. They can then complete the entire learning journey in the coach chat.

### Personalization {unnumbered=true}

*DE: Personalisierung* — see [Behavioral Integration of the MCP Coach](repo:docs/concept/runtime-workflows/openai-mcp-coach-behavioral-integration.md)

The learner's authored validity choices such as jurisdiction or course profile. Personalization is never inferred from `contains` or `requires`. Selectable options always come from the latest backend state as opaque IDs. Course profiles apply per subject so Mathematik LK and Physik GK can coexist.

### Learning scope and focus {unnumbered=true}

*DE: Lernumfang und Fokus* — see [Behavioral Integration of the MCP Coach](repo:docs/concept/runtime-workflows/openai-mcp-coach-behavioral-integration.md)

Changing focus leaves the learning scope intact.

- The **learning scope** follows from the personal curriculum and the necessary foundations.
- The **focus** (Level 3a, `plannedGoals`) narrows the current work to an area such as a unit or year. Without a valid explicit selection, the first visible root serves as the starting point.

Frontier and goal recommendations are offered only once scope and focus are resolved.

### Active goal {unnumbered=true}

*DE: aktives Ziel* — see [Learning Workflow](repo:docs/concept/runtime-workflows/learning-workflow.md)

The atomic goal the backend confirms as the learner’s current work (Level 3b). The choice may remain open between goals. Changing the active goal alone leaves all learning results intact.

### Frontier {unnumbered=true}

*DE: Frontier, nächste erreichbare Lernziele* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

The **frontier** is the set of open atomic goals the learner can tackle next in the current focus. The backend takes account of the learner’s progress, remaining work and the prerequisites that apply in the selected mode. This set provides the basis for ranking recommendations and choosing a goal.

### Satisfaction {unnumbered=true}

*DE: Erfüllung* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

$\mathrm{Sat}(g)$ holds iff the atomic basis of $g$ is non-empty and fully mastered. An atomic goal is satisfied iff it is mastered; a cluster iff all its atomic descendants are mastered.

### Optimistic mode {unnumbered=true}

*DE: optimistischer Modus* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

The runtime derives prerequisites and computes reachability in the full graph, including paths through hidden intermediate goals. It then restricts blocking prerequisites to the chosen scope, including its designated foundations. This is the default mode.

### Strict mode (pessimistic mode) {unnumbered=true}

*DE: strikter Modus, pessimistischer Modus* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Candidates still come from the filtered scope, but prerequisites are enforced globally across the entire graph. Used diagnostically to surface missing foundations outside the active filter (`strictMode`).

### Missing prerequisites {unnumbered=true}

*DE: fehlende Voraussetzungen* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

A goal’s outstanding prerequisites inside or outside the current focus. Whether they prevent a recommendation depends on the selected mode.

### Mastery {unnumbered=true}

*DE: Beherrschung; Lernziel geschafft oder noch nicht geschafft* — see [Learning Workflow](repo:docs/concept/runtime-workflows/learning-workflow.md) and [Assessment evidence and recognition contract](repo:docs/concept/skill-graph/assessment-gated-completion.md)

For each atomic goal, SkillPilot uses the goal’s stable ID to record whether the learner has mastered it. This result applies across views. Each atomic goal contributes its weight once to progress.

Under the current contract, **effective mastery** $M_{\mathrm{eff}} = M \cup I$ combines explicit results $M$ with valid derived credit $I$. Assessments and card decks need their own evidence. The runtime implements revision-bound credit only in part. If an assignment no longer requires a preparation step, that alone gives no basis for inferring global mastery.

### Unit qualification (proposal of 19 November 2026) {unnumbered=true}

*DE: Einheitennachweis (Vorschlag)* — see [Unit completion](repo:docs/concept/skill-graph/learning-units.md#sec-proposal-unit-completion)

The proposal would allow representative work to demonstrate achievement of a named unit at its stated level. Individual results remain a separate question. A limited decision already applies when learners explicitly choose the E.1 assignment in Physics in Hesse. Passing all four parts A to D for the required version ends the compulsory work for that assignment. Separate assignments retain their own requirements.

### Planning release (proposal of 19 November 2026) {unnumbered=true}

*DE: Planungsfreigabe (Vorschlag)* — see [Planning release](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-proposal-planning-release)

In the proposal, $F_{\mathrm{plan}}$ includes only ordinary content goals owned by a fully passed unit version whose review supports their full claim. Each goal uses the same evidentiary standard as an individual result. Release can satisfy later prerequisites outside the unit. Goals owned by a different unit depend on that unit’s own evidence. This includes a child whose own releases may already apply while the parent is open. A release creates neither a mastery entry nor a dated completion event.

### Curriculum timeline and pacing plan {unnumbered=true}

*DE: Curriculum-Zeitachse, Curriculum-Zeitplan, Stoffverteilungsplan* — see [Curriculum Timeline, Buffer Planning, and Target-vs-Actual Pacing](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)

A versioned execution-plan overlay assigning resolved curriculum clusters to concrete local date ranges and teaching capacity for a class or learner. It owns calendar, buffer, plan blocks, and revisions without ever writing dates into canonical goals, program units, placements, or composition views.

### Planning unit {unnumbered=true}

*DE: Planungseinheit* — see [Curriculum Timeline, Buffer Planning, and Target-vs-Actual Pacing](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)

A plan-local unit used to distribute expected curriculum progress across available time capacity (transparent baseline: one unit per schedulable atomic target). It is neither a grade nor canonical `weight`; baseline mastery before plan start does not count as newly learned planning units.

### Plan milestone {unnumbered=true}

*DE: Planmeilenstein, konkretes Ziel bis Datum* — see [Curriculum Timeline, Buffer Planning, and Target-vs-Actual Pacing](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)

A dated commitment such as "complete the selected Mathematics Abitur tasks by 15 March". It separates subject-matter kind from deadline rigidity and scheduled workload from mastery-derived completion, driving dated goal lists, forecasts, and replanning without creating mastery on its own.

### Course plan status snapshot {unnumbered=true}

*DE: Kurs-Planlage, Plan-und-Planlage-Seite* — see [Curriculum Timeline, Buffer Planning, and Target-vs-Actual Pacing](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)

A digest-bound as-of read model of one plan revision showing textual course plan, planned block progress, confirmed teaching coverage, and separately labeled mastery distribution with input-data quality. It introduces no new source of truth alongside plan and mastery data.

### Learning velocity {unnumbered=true}

*DE: Lerngeschwindigkeit* — see [Learning Velocity](repo:docs/concept/didactic/learning-velocity.md)

The observed rate of atomic goals becoming mastered over time. The Cockpit chart counts recorded completions per calendar week; a bound pacing plan compares newly achieved planning units per effective teaching week against its target curve. Neither form is a grade or learner ranking.

### AutoPilot {unnumbered=true}

*DE: AutoPilot* — see [Frontier Goal Selection Strategies & Autopilot](repo:docs/concept/didactic/frontier-goal-selection-strategies-autopilot.md)

**AutoPilot** determines who chooses the next goal from the frontier. When it is on, the backend chooses. When it is off, the coach presents the eligible goals and the learner chooses in chat. If learners follow a plan, it sets the order of suggestions. With either setting, the learner can name another goal on offer.

### Selection strategy {unnumbered=true}

*DE: Auswahlpriorisierung* — see [Frontier Goal Selection Strategies & Autopilot](repo:docs/concept/didactic/frontier-goal-selection-strategies-autopilot.md)

The strategy ranks eligible goals. `Random` adds variety and `Sequential` follows the tree structure. The planned “Unit by unit” strategy would consider units already started and those due next under `after`. Implementation is pending.

---

## Coach, session, and identity {#sec:coach-session-identity}

### SkillPilot ID {unnumbered=true}

*DE: SkillPilot-ID* — see [Quickstart](repo:docs/quickstart/story.de.md)

The learner's permanent, pseudonymous key to their learning profile — requiring no registration with name or email address. The permanent SkillPilot ID stays strictly backend-only and never appears as a tool argument, tool result, or chat content.

### Learning session {unnumbered=true}

*DE: Lernsession* — see [OAuth and Learner Session Architecture](repo:docs/concept/runtime-workflows/openai-mcp-oauth-learner-session-architecture.md)

An opaque, randomly generated key with an absolute 24-hour lifetime addressing the exact learner context confirmed by **Start learning** (*Lernen starten*). Every start creates a fresh session; the adapter passes it unchanged on every learner-specific tool call.

### OAuth app binding {unnumbered=true}

*DE: OAuth-Verbindung* — see [OpenAI MCP Client Binding](repo:docs/security/openai-mcp-client-binding.md)

The revocable OAuth authorization authenticating an approved provider integration against the backend. It authenticates the **integration**, not the learner: OAuth alone neither selects a learner profile nor creates a learning session.

### SkillPilot Lerncoach {unnumbered=true}

*DE: SkillPilot Lerncoach* — see [ChatClient/Backend Communication Contract](repo:docs/concept/runtime-workflows/provider-neutral-coach-boundary.md)

The coach guides the conversation using the state supplied by the backend. Once the personal curriculum is set up, learners can enter nested units, practise, take or leave assessments, pause, resume and finish an assignment in chat. They can then choose to study other available goals.

### Cockpit {unnumbered=true}

*DE: Cockpit* — see [Quickstart](repo:docs/quickstart/story.de.md)

The web interface shows the learner map, progress and learning plan. Learners can also practise cards here. The Cockpit and coach use the same learning state. After setting up the personal curriculum, learners can use the Cockpit as they wish.

### Safe state projection {unnumbered=true}

*DE: sichere Zustandsprojektion* — see [ChatClient/Backend Communication Contract](repo:docs/concept/runtime-workflows/provider-neutral-coach-boundary.md)

The rule that only an explicitly allowlisted, data-minimized projection of learner state crosses the provider boundary. Internal identities, secrets, and private file paths are stripped before anything reaches model, chat, or widget.

### Provider-neutral boundary {unnumbered=true}

*DE: providerneutrale Grenze* — see [ChatClient/Backend Communication Contract](repo:docs/concept/runtime-workflows/provider-neutral-coach-boundary.md)

The strict separation between the shared SkillPilot domain core and provider-specific adapters. Domain rules, exam authorization, and state projection live in the shared core so adding or replacing an AI provider never forks learning logic.
