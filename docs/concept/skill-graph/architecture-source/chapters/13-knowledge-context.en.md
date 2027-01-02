## Knowledge Context: What a Learner Can Be Assumed to Know {#sec:sga-knowledge-context}

Every piece of content that belongs to a learning goal, be it an explanation, an example, a task, a memory card, a goal image, or a sentence of the coach, addresses a learner who knows some things and does not yet know others. This chapter defines that knowledge as a projection of the skill graph and states what the graph must provide for it.

**Implementation status:** Deterministic derivation is implemented as a repository tool (`npm --prefix app run knowledge-context`, [knowledgeContext.ts](repo:app/scripts/lib/knowledgeContext.ts)); the figures in @ref{sec:sga-kc-prototype} come from one run (as measured in November 2026). Validation gates, generation pipelines, and live coach delivery follow in stages per @ref{sec:sga-kc-order}.

### The Requirement {#sec:sga-kc-requirement anchors="the-requirement"}

The learner's knowledge context must be respected. Three requirements apply:

- The knowledge context of a learning goal is derived **deterministically from data stored in the graph**. Nobody writes it by hand.
- It is **compact** enough to accompany every single step.
- It is given to **every AI step that generates or reviews content of the skill landscape**, as a constant cross-check, and to the **coach** together with the respective goal.

The occasion was content that uses subject matter the learner has not met at that point: a unit on differentiating polynomial functions must not show $\sin x$ or $e^x$ in an application or a goal image while trigonometric and exponential functions come later. The reverse error exists as well: a task that needs quadratic equations although no prerequisite path provides them.

### Definition {#sec:sga-kc-definition anchors="definition"}

Let $g$ be an atomic learning goal. Its **secured goals** $W(g)$ are the atomic goals that $g$ requires directly or transitively under the normalized relation of the [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md): inherit, expand to atoms, close transitively. The **knowledge context** of $g$ is the following projection:

| Part | Derivation | Meaning |
| --- | --- | --- |
| Goal | title and description of $g$ | what is being developed here |
| Builds on | the goals of $W(g)$ that no other goal of $W(g)$ requires | the entry competencies |
| Secured | all goals of $W(g)$, grouped by area | may be used |
| Leads to | the goals that require $g$ directly | must not be anticipated |
| Not yet | the first goals of the same area outside $W(g)$: those that require no other such goal | the neighbouring subject matter that suggests itself |
{cols="14%,44%,42%"}

**What can an explanation assume?** For a goal $g$, authors and the coach can draw on $W(g)$ and baseline knowledge. They introduce what $g$ itself teaches at this point. Subject review determines what counts as baseline knowledge, such as everyday experience. A gap in the catalogue alone cannot establish that.

Only ordinary content goals are listed. Memory and orientation goals on a prerequisite path carry the path without developing subject matter of their own; in the target model no `requires` edge points to an assessment goal (assessments are endpoints of prerequisite paths, and any legacy edge onto an assessment is a repair finding). An area is a cluster directly below the subject root of the landscape, or a separate root.

The projection has two renderings with a fixed order of entries. The **core** consists of goal, builds on, leads to, and not yet; it accompanies the coach. The **full** rendering adds the secured goals; it accompanies generation and review.

Assessments and memory cards introduce no new subject matter. For an assessment goal $q$, the task, solution and rubric stay within $W(q)$. The overview of a unit combines the contexts of its own goals and assessments. Each step still uses the context of the particular goal.

For each card, review the question and answer against its understanding goals (`originGoalIds`) and their knowledge contexts. The prerequisites of the deck alone cannot establish what the card may assume. Check that the course prepares learners by the first time they can be asked to recall the answer. This check also applies to cards released immediately.

**When does physics need mathematics?** In the [motion example](repo:docs/concept/skill-graph/learning-unit-design-and-examples.md#sec-sga-ud-phys-math), learners can use a familiar method to find the area of a triangle on a velocity–time graph. Physics introduces the idea that signed area represents displacement. General integration remains open. A later goal that asks learners to find an antiderivative independently needs the corresponding mathematics prerequisite path.

**Which connection fits?** An action that learners must already be able to perform at the new goal justifies a requirement through `requires`. A pedagogically useful [sequence](repo:docs/concept/skill-graph/learning-unit-progression.md) among siblings can be expressed through `after`. Neither the sequence nor a reminder in an opening expands $W(g)$. In both subjects we can distinguish encountering a method, explaining it and using it independently in a new situation.

The knowledge context supports content development. It derives from `contains`, `requires`, titles and descriptions. A personal recommendation also uses the learner’s record, including goals recognized under R1–R5. The proposal for expert review would use individually demonstrated goals and the content goals released for planning by the unit versions that own them and have been passed.

### What the Derivation Shows {#sec:sga-kc-prototype anchors="what-the-derivation-shows"}

The tool derives the knowledge context of every ordinary atomic goal of the canonical catalog. For Mathematics and Physics:

| Quantity | Mathematics, median | Mathematics, 90th percentile | Physics, median | Physics, 90th percentile |
| --- | --- | --- | --- | --- |
| Goals | 807 | | 478 | |
| Builds on | 1 | 2 | 1 | 3 |
| Secured | 30 | 51 | 54 | 113 |
| Leads to | 1 | 4 | 1 | 4 |
| Not yet | 16 | 25 | 11 | 29 |
| Core, characters of titles | 985 | 1,425 | 700 | 1,529 |
{cols="28%,18%,18%,18%,18%"}

The core is compact: roughly 250 to 450 tokens of titles. The secured goals rarely fill a whole cluster, so they cannot be shortened to cluster names; the full rendering lists them.

The second finding matters more. **The derived context is exactly as good as the edges.** For the Mathematics goal "Ganzrationale Funktionen ableiten" the graph secures 34 goals, and none of them concerns linear, quadratic, power, or polynomial functions; "Ganzrationale Funktionen über Term und Graph beschreiben" and "Potenzen mit natürlichen Exponenten deuten und berechnen" appear under "not yet". The goal "Ganzrationale Funktionen mit Differentialrechnung analysieren" does not have the goal on differentiating polynomial functions on its prerequisite path. The existing gates establish that `requires` is acyclic, atomic, and transitively minimal. None of them establishes that the prerequisites of a goal suffice.

In other subjects the graph models few or no prerequisites, and the context is empty there: no ordinary goal of English (89 goals), History (156), or Latin (115) has a prerequisite, and neither have 178 of the 268 goals of German or 339 of the 413 goals of Politics and Economics.

### Sufficiency: The Property the Graph Must Gain {#sec:sga-kc-sufficiency anchors="sufficiency-the-property-the-graph-must-gain"}

The knowledge context can bind content only where the graph is **sufficient**:

- **A goal is sufficient** if someone who has $W(g)$ and baseline knowledge can learn $g$ as it is described.
- **An artifact is faithful** if it uses only justified basic knowledge, $W(g)$ and what $g$ itself develops.

A review with the knowledge context as input yields three kinds of findings:

| Finding | Treatment |
| --- | --- |
| A needed competence is an existing goal outside $W(g)$. | Candidate for a `requires` edge. It is a pedagogical modelling decision with honest provenance and goes through subject review; transitive minimality keeps holding. |
| The description of the goal reaches into later subject matter. | Finding about the boundary or the placement of the goal. The text is never narrowed silently. |
| A required skill is missing from the catalog and lies outside baseline knowledge. | Close the gap at the concrete step. Introduce what the goal itself can teach there. If learners need the skill beforehand, model and place the preparation, then test it in the application. |
{cols="42%,58%"}

The derivation is deterministic. Whether a text stays inside the context is a review by a model or a person. The context turns that review into a question with a checkable answer: which goals of the catalog does this text presuppose, and are they all secured?

**When is another review needed?** If only prerequisite edges change, adding an edge can only expand available knowledge. Comparing graph versions identifies goals for which $W(g)$ loses a member, even if it gains another. Review their content again. If goal content, basic knowledge or materials change, an explanation can lose its foundation even when the goal IDs stay the same.

### Who Receives the Context {#sec:sga-kc-consumers anchors="who-receives-the-context"}

| Consumer | Use |
| --- | --- |
| Generation and review of goal texts and edges | The sufficiency question for every goal; the review proposes candidate edges and never adds them itself. |
| Goal images | The image prompt carries the context; today it carries only the title and description of the goal. The image review records faithfulness. |
| Memory cards | Each card’s understanding goals and their knowledge contexts bound its question and answer. |
| Practice tasks and exams | The context of the assessment goal bounds the task, solution and rubric. |
| Learning units | The knowledge context bounds the tools a task may use. R1–R5 of the contract in force separately determine recognition of own goals. The proposal for expert review would additionally review the overall judgement about the unit and its planning releases. |
| Learning-goal book | A building block names what a learner needs first: the direct prerequisites of its goals from other building blocks. |
| Coach | The core context describes the intended subject prerequisites. Personal recommendations use individual evidence including valid recognition under R1–R5. Separate planning release through passed unit versions belongs to the proposal for expert review. |
{cols="30%,70%"}

When discussing a specific learning goal, the coach also needs its place in the personal view. In Hesse the active goal “Analyse horizontal projectile motion” belongs under “Two motions at once” in E.1 “Motion and its description” in the introductory phase of Physics. The backend derives the visible placement and direct subject prerequisites from stored state. It needs no conversation transcript for this. A prerequisite may have individual evidence. If that evidence is missing, what the learner already understands is still an open question. If a prerequisite has been waived in the current section, the coach names the section and the documented reason. The work may no longer be needed, or a passed assessment may cover it.

On entering a selected unit, the coach can pick up its opening question. When the learner wants to practise their current goal, the coach uses the same exercise prompt as the map. When the learner asks for flashcards or an assessment, the coach uses the activity offered for that unit. A flashcard round practises the relevant cards in the existing deck. An assessment follows its own completion contract. Browsing the map leaves the conversation on its current goal. During an assessment the coach receives the released task. Subject hints from the learning context belong to the learning conversation.

### Order of Introduction {#sec:sga-kc-order anchors="order-of-introduction"}

1. **Derive.** A deterministic repository tool and a report per subject. No gate changes. This step exists.
2. **Review sufficiency** block by block, starting with one pilot block per subject. The share of goals with findings shows what it costs to make a subject sufficient. In the pilot (derivative entry of Mathematics, kinematics of the introductory phase of Physics; as measured in November 2026) both independent reviewers found the prerequisites insufficient for 20 of 39 goals; the entry chain of calculus secures no algebra of grades 7 to 9 ([pilot record](repo:docs/dev/knowledge-context-sufficiency-pilot-2026-11-13.md)).
3. **Check faithfulness** of images, cards, and tasks, together with the design of the learning units of a block.
4. **Serve the coach** per subject once the subject is sufficient. A context from an insufficient graph would forbid what learners in fact know.

Two decisions are open: whether sufficiency becomes a milestone gate, and at which milestone; and whether titles and descriptions suffice as the stored data, or whether goals should name the terms they introduce so that texts can be screened mechanically. Both are decided with the numbers of the pilot blocks.
