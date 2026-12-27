## Node Types {#sec:sga-node-types}

SkillPilot classifies learning goals into four pedagogical goal kinds that are orthogonal to the structural atomic/cluster distinction ([Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)) and to program-unit kinds (@ref{sec:sga-view-projection}).

### Outcome Contract and Compiled Applicability {#sec:sga-nt-summary}

| Node Type | Pedagogical Purpose | Typical Content & Completion Basis |
| --- | --- | --- |
| **Orientation** | Show what the learner will study and why it matters | At the end of the conversation the learner confirms they are ready to move on. |
| **Understanding** | Conceptual or procedural subject mastery (default) | Assessable `"The learner can ..."` competencies governed by `requires`. |
| **Memorize** | Durable recall of facts, vocabulary, and formulas | SM-2 spaced-repetition practice plus a mandatory coach-led **verified hard recall** check over all required cards. |
| **Exam** | Realistic scored assessment simulation | Verbatim `examData` tasks graded strictly by `scoring.steps` under neutral AI Exam Mode supervision. |
{cols="18%,34%,48%"}

For an atomic goal the [learning workflow](repo:docs/concept/runtime-workflows/learning-workflow.md) records direct success as a binary `1` or `1.0`. An open goal can describe a skill for which individual evidence is still missing. An ordinary cluster view counts its distinct atomic descendants. Declared units follow completion derived from mastery or recognition of their own goals and completion of their children under the recognition contract in force, R1–R5. The proposal for expert review would additionally show a representative judgement about the unit and its planning effect. Compiled `applicability` and `extendedData.applicabilityOverrides` govern visibility in scope.

### Orientation, Understanding, and Memorize Semantics {#sec:sga-nt-orientation-memorize}

**Orientation (`semanticKind: "orientation"`):** Checked by `GVR-014` ([Graph Validation Rules](repo:docs/qa-ci/graph-validation-rules.md)) to carry zero `requires` and no exam, memory, example, or assessment metadata. Orientation never tests prior knowledge or terminology. In a complete Land plan, orientation goals likewise carry a justified placement inside `SekI` or `SekII` (never floating beside the root stages) and may belong directly to outer units.

The opening of a unit poses a question drawn from its learning promise. In future only the course and folders with a larger question of their own will have an opening; this is not built yet. The coach shows the topic areas, all of which belong to the unit. Curiosity can shape the starting point and leaves later choices open. Completion of the orientation is recorded. The [Graph Definition](repo:docs/concept/skill-graph/context-and-views.en.md#sec-orientation) describes guided entry and direct assessment attempts.

If any orientation goals are open in the selected working scope, ordinary entry offers only those goals while the learner has neither curricular progress nor an active curricular goal there. The learner can also choose an available assessment directly.

**Understanding through conversation.** The coach can build on an idea the learner already has. They might invite an example, listen and explain the missing connection. If the concept is entirely new, the coach introduces it. Learners can then explain it in their own words, ask a question or try a suitable task. The conversation informs teaching. An independent explanation or application can contribute evidence under the outcome contract in force. [Example conversation for the local Claude skill (German)](repo:docs/concept/didactic/claude-beta-erklaeren-2026-11-19.de.md)

**Memorize (SM-2 + Verified Recall):** Each card maintains two process-data lanes that determine the single goal outcome:

- **SRS practice lane:** `interval` (days), `repetition`, `ef` (easiness factor, clamped to $\ge 1.3$), and `nextReview` (ms). On review, `quality >= 3` increments `repetition`, sets `interval` to `1`, `6`, or `round(lastInterval * ef)`, updates `ef`, and schedules `now + interval * 24h`; `quality < 3` resets `repetition = 0` and `interval = 1` with unchanged `ef`. Only cards in the box (see below) can be due: those whose `nextReview <= now` or that have no practice state yet; they are shuffled per session (up to 20 cards). Interactive MCP practice components translate **known** / **not known yet** into SM-2 updates; flipping cards never writes state, and completing an SRS practice queue **never** proves mastery.
- **Verified recall lane (`verifiedRecall`):** Tracks `status` (`passed` | `failed`), `attempts`, `failures`, `lastTestedAt`, `passedAt`, and `lastFailedAt`. Learners may trigger **Verify** without prior practice, for each card from the calendar day after its understanding goals were passed: the coach fetches only the prompt first, waits for an unassisted answer, then fetches the expected answer and records `passed` or `failed` (re-queuing as due). A passed card leaves the box for good and never becomes due again. Controlled recall of **all required cards** in a fully resolved, valid deck establishes permanent goal completion (the current flag derivation is in [`LearnerService.java`](repo:backend/src/main/java/com/skillpilot/backend/service/LearnerService.java) `isSrsMasteredByVerifiedRecall` and [`useSrsMastery.ts`](repo:app/src/hooks/useSrsMastery.ts)).

**Card box and learning units.** A card names its subject goals in `originGoalIds`. It has its own learning record and does not form a goal in the graph.

Which cards count depends on the topics in the course and what learners need for the work ahead. Solving individual complex equations does not in itself require constructing regular polygons from roots of unity. If later work depends on dividing the circle into equal arcs, the course must teach that skill in time, even where the syllabus leaves the intermediate step implicit. Changing course preserves earlier results.

The backend then determines release. Every understanding goal of the card that counts in the Personal Curriculum must be passed or credited. If none counts, a card included in the course is available immediately. The box holds released cards until successful recall. A released card can be practised at once; independent recall opens on the next calendar day, because a check right after the lesson shows only what is still in short-term memory. The coach goes on with other goals meanwhile. Each unit includes the cards of its atomic goals, including those in nested units. The coach proposes independent recall only once the learner knew the cards on at least two days. The deck is complete when every card that counts in the current scope has passed. [Runtime rules](repo:AGENTS.md)

### Exam Goals, Unit Qualification and Scoring {#sec:sga-nt-scoring anchors="scoring-and-mastery"}

An `Exam` carries its task, solution and scoring rubric in `examData` (`taskContent`, `solutionContent`, optional English versions and `scoring` with `maxPoints`, `passingPoints` and `steps`). In the target graph an assessment is an endpoint in learning order. Its `requires` describe preparation. Learners can choose a direct attempt. A passed practice task or school-leaving examination initially supports the claim warranted by that task.

**Proposal for expert review.** A subject unit would specify its final assessments, required child units and other required performances for each version. The same standard would apply to evidence for an ordinary goal it owns, whether demonstrated during an assessment or individually. If the goal calls for taking measurements, analysing supplied data cannot demonstrate that performance on either route. A unit with a narrower learning promise can leave it open. Only a fully passed unit would release its own expressly reviewed content goals for planning. [Discussion paper](repo:docs/concept/skill-graph/unit-assessment-discussion-2026-11-19.de.md)

The same task may be attempted again. Under the proposal for expert review, another qualifying attempt after seeing the solution would require an equivalent new version. This additional rule remains open.

- **Formulas:** $\text{total} = \min(\sum \text{stepPointsAwarded}, \text{scoring.maxPoints})$ and $\text{passed} = (\text{total} \ge \text{scoring.passingPoints})$ (logic errors yield `0` step points; arithmetic slips allow partial step points).
- **Binary persistence.** On `passed == true`, the backend immediately stores `1.0`. The coach confirms success once the write is acknowledged. On `passed == false`, prior mastery is preserved and neither the failed attempt nor its score is stored. Learners may retry the same task any number of times, including after seeing the solution. [Grading and retakes (§8.4)](repo:docs/concept/skill-graph/context-and-views.en.md#sec-exams)
- **AI Exam Supervisor workflow:** (1) Show a neutral 2–4 line exam header, deliver `examData.taskContent` **verbatim** without chunking or hints, and append one fixed submission line; (2) accept only readability clarifications until a single complete submission or explicit give-up arrives; (3) grade strictly against `scoring.steps`; (4) persist mastery on pass only; (5) report score, pass/fail, and step feedback, reveal `solutionContent`, switch back to learning-coach mode, and wait for an explicit learner choice before starting new content.
