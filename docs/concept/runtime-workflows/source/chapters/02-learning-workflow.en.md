## Learning Workflow {#sec:learning-workflow}

“I want to understand what a distance–time graph tells me about a journey.” The coach takes up the question and checks the latest backend state for a suitable goal. At the next session the coach reads that state to see where the learner left off.

:::principle{title="Learning entirely in coach chat"}

**Binding Product Owner decision of 23 November 2026.** Once the general learning scope is configured in the Personal Curriculum, the entire learning path must be possible in coach chat alone. The learning map and Cockpit are optional ways to access learning.

AutoPilot determines only who chooses the next goal from the frontier. The frontier contains the goals available now for regular study. With AutoPilot off, the coach offers these goals in chat and the learner chooses. With AutoPilot on, the backend chooses from the same set and the coach guides the learner to that goal in chat.

**Acceptance in both settings requires zero mandatory Cockpit visits.** The learner must be able to enter units and nested units, change goals, practise and use flashcards, attempt an assessment directly, return to study before submission, pause and resume, complete the assignment and choose to pursue voluntary study afterwards. Even a single mandatory Cockpit handoff fails this criterion.
:::

This criterion applies across subjects, providers and plan settings. Where voluntary study or assessment selection still requires a Cockpit visit, acceptance remains open (@ref{sec:coach-boundary-matrix}).

**Starting a session.** For ChatGPT, a registered OAuth client authenticates the integration. Each click on **Start learning** creates a fresh `learningSessionId` that expires 24 hours after issue. The launch message supplies it for every subject-related MCP call to pass unchanged. The permanent SkillPilot ID stays in the backend (@ref{sec:openai-mcp-oauth-session}). The [Visible Session Flow](repo:docs/concept/runtime-workflows/chatgpt-visible-session-flow.md) remains an isolated rollback path. The Claude adapter uses the same state projection, with full client acceptance still pending.

### Data foundation: landscapes, structure, and filters {#sec:workflow-data-foundation}

In the skill landscapes under `curricula/`, `contains` groups goals. The `requires` edges identify the preparation a goal needs. During migration, the backend includes prerequisites inherited from parent clusters. It resolves prerequisite chains before restricting work to the focus. The `after` order between sibling units describes the intended sequence. It adds no goals to the learning scope and never blocks a direct assessment attempt.

### Lifecycle steps 1–3: Base Curriculum, Personal Curriculum, and Focus {#sec:workflow-steps-1-to-3}

1. The learner selects a published **Base Curriculum** from the catalog.
2. In SkillPilot’s web interface the learner sets up the **Personal Curriculum** (@ref{sec:personalization-level2}). It determines the scope for progress, completion and teacher course planning.
3. In chat the learner can choose a **focus** and work on at most one active goal within it. Once setup is complete, the first visible root is the default in the absence of a selection. Multiple focus roots are possible. A proposed widening requires the learner’s agreement (@ref{sec:personalization-level3}).

**Entering a unit.** Guided study begins with the unit’s own opening if it has one that is still open. The coach shows what the learner will learn and why it matters. For motion, the coach might ask what the learner would like to find out about their last bus journey. The answer starts the conversation. All the topic areas presented belong to the unit. SkillPilot records completion of the orientation. The interest expressed leaves the learner free to continue with any eligible goal.

**Following a learning plan.** Confirming a plan replaces all included subject plans in one step and activates plan guidance. Plan guidance takes precedence over general selection. The decision of 1 December 2026 (issue #230) governs who chooses.

- **AutoPilot on.** The backend starts the first eligible due goal for an unfinished period quota. After a pass it can activate the next goal.
- **AutoPilot off.** The coach presents the backend’s plan options with the next planned goal first. “Continue” selects that exact goal. Naming a subject sets the focus and leaves the goal open. Neither a pass nor automatic plan reconciliation by the Cockpit starts a goal on its own.

In either case the learner can choose another offered goal. Switching subjects parks the previous work without changing mastery. The backend considers unfinished subject quotas in a fixed order and respects prerequisites. Exam scopes and unit assignments keep their own continuation. [Learning-plan status](repo:docs/concept/didactic/unified-learning-plan-status.md) · [Earlier daily progress](repo:docs/concept/runtime-workflows/daily-learning-progress.md)

### Step 4: frontier calculation and evaluation modes {#sec:workflow-step4}

The runtime determines the frontier for regular goal selection. It checks the effective prerequisites of open candidates in the selected mode. `requires` describes preparation. What an assessment actually requires and what the learner demonstrated depend on the task, scoring and result. Selection strategies order goals that are already reachable. The proposed unit-by-unit mode using `after` also concerns that ordering. [Frontier selection strategies](repo:docs/concept/didactic/frontier-goal-selection-strategies-autopilot.md)

**Contract in force, 4/11 November.** The regular frontier uses effective mastery $M_{\mathrm{eff}}=M\cup I$. Alongside explicit results $M$, the set $I$ contains ordinary goals implicitly recognized by their directly owning unit under R1–R5. Such recognition also applies outside that unit. The runtime implements this contract only in part. [Validity rules and calculation](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough)

- **Optimistic mode:** Restricts prerequisite blocking to the active focus (computing transitive reachability prior to target masking so hidden intermediate nodes never sever paths), letting learners start inside their chosen scope.
- **Strict mode:** Keeps candidates inside the filtered scope while enforcing global prerequisite closure to surface foundational gaps outside the filter.

**Why do I need this?** In the Berlin basic course, the second derivative test helps learners distinguish necessary from sufficient conditions for extrema and inflection points. The coach explains this connection when offering the goal. Once they start, learners can use two graphs to explore when the test gives a definite answer. To compare extrema with inflection points they also need an understanding of curvature. Their current progress determines what they can do next.

The short list in chat follows the explicit teaching location of a preparation. An earlier reference to the same prerequisite does not establish that location. The coach names a purpose only when the learner’s own prerequisite chain leads to a regular course goal through subject knowledge alone. This adds neither an exam nor a completion requirement for the preparation.

**Working through the goal.** If the requested content goal lies outside the frontier, the backend identifies missing preparation. For a distance–time graph the coach might first help the learner read values at two times. The learner’s own work shows whether they can independently determine and interpret the average speed.

**Trying an assessment directly.** The learner can select an assessment offered by the backend at the assessment goal or in chat, even before preparation. The coach presents the task verbatim and gives no hints during the attempt. The learner can return to study before submission. After submission the coach uses the rubric and accepts equivalent methods. [Assessment access](repo:app/src/utils/levelCompletionApi.ts)

**What work remains?** Since 3 December 2026, learners need to pass a regular content target themselves when it lies outside the prerequisite chains of all required assessments and card decks in the Personal Curriculum. For a target within those chains, work can be waived once no open obligation still needs it. This calculation applies to the scope in question. It supplies no evidence of additional individual work. [Current completion calculation](repo:backend/src/main/java/com/skillpilot/backend/completion/CompletionEvaluator.java)

**Proposal for subject review, 19 November 2026.** For an assessable subject unit, a learner could choose to work through it or demonstrate it directly. Both routes would require the same evidence for the agreed version. Passing one part supplies its own assessment result. Only full qualification for the unit in question would release its own explicitly reviewed *whole* content atoms for later recommendations. A completed child could do this while the parent route remained open. The runtime would have to explain the evidence for this planning decision. The proposal awaits a product decision and runtime implementation. [Unit qualification and planning](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-proposal-planning-release)

### Step 5: mastery, aggregation, and feedback {#sec:workflow-step5 anchors="step-5-mastery-aggregation-and-feedback"}

Evidence for the active goal depends on its type. The backend stores a binary result (`0.0` or `1.0`) against its stable UUID. A pass records the result of that assessment. The coach never records skipped practice or prerequisites as additional completed work.

**After feedback** the learner can ask questions, pause or continue. Even if the backend has activated a successor, the coach waits for agreement to continue before showing its image or the next task. The latest confirmed state governs resumption. Once the assignment is complete the learner may finish or choose an available voluntary activity.

**Progress.** Recorded achievements survive changes of view, Personal Curriculum and focus. Each atom in the chosen scope counts once in the weighted share. With ten equally weighted goals, 60 percent means that six are satisfied.

**Flashcards.** The backend first checks which cards belong to the selected course. It releases each included card once all its understanding goals that count in the Personal Curriculum are passed or credited. Changing course preserves individual recall results. The backend puts due cards for the unit in a separate step before the next goal. Regular practice in the Cockpit or the card component in chat updates the review schedule. In the separate **Verified Recall** check the learner answers without help. A card can be checked at the earliest on the calendar day after its understanding goals were passed. Successfully recalled cards leave the box permanently. Confirmed recall of all required cards in a fully resolved deck completes the deck. Future due dates cannot withdraw this result. This is the [completion contract](repo:docs/concept/skill-graph/node-types.md). Full implementation needs separate evidence.

Passing an exam can discharge preparation for that exam. If a pending required card still needs the same skill, the goal and its necessary prerequisites remain reachable in ordinary study until the learner demonstrates the skill, receives credit for it or passes independent recall of the card. The coach can therefore continue in chat after a direct exam attempt. The earlier exam pass stands.

The last card in a narrowly focused section may depend on a skill from an earlier section. If no goal can start in the current focus, the coach offers to broaden the focus in chat. The section stays open. Once the learner acquires the missing skill, the card becomes available for recall. The same offer appears when the focus holds nothing but cards that can be checked from tomorrow.

**Implementation status as verified on 30 October 2026.** `LearnerService` accepts only `0.0` or `1.0` on new general mastery writes and `GoalCard.tsx` exposes binary controls, while `Mastery.java` retains `double` storage with the `>= 0.9` read compatibility threshold for historical rows. Browser SRS sync cannot fabricate verified recall, and signed imports preserve verified card state (see [Completion Pilot](repo:docs/dev/assessment-gated-completion-pilot.md)). Whenever mastery changes, unlocked prerequisites, frontier options, and progress summaries recompute immediately.
