## Curriculum Quality: QA Maturity Levels and Human Trials {#sec:qa-quality-human-trial}

:::note{title="Status and companion specifications"}
Binding overall specification for Issue #49. Technical dashboard derivation is specified in @ref{sec:qa-maturity-scopes-cqr} and operational Curriculum Champion workflows in @ref{sec:qa-champion-guide}. Implementation builds directly on existing quality reports, review ledgers, Champion assignments, and completion records without introducing a parallel QA pipeline or general certification engine.
:::

### Objective, Guiding Principles, and QA Maturity Levels `M0`–`M7` {#sec:qa-human-trial-levels}

SkillPilot communicates the quality of a skill landscape through two **orthogonal** dimensions:

1. **QA maturity `M0`–`M7`:** Which mandatory quality gates are completely satisfied for the current content snapshot?
2. **Human trial:** Does an assigned Champion's learning progress show an active trial, has the Champion explicitly confirmed starting a trial, or has one Champion worked through and confirmed the entire advertised scope?

> **Maturity describes the verified inspection stage. Champion status describes practical human trial.** (Example: *Physics · M7 · Human-tested* — never a blanket guarantee of zero defects.)

The maturity levels currently awarded form a cumulative ladder based on current central verification evidence. Two milestones are added for whole courses and their blocks: M8 “The map stands” (@ref{sec:qa-unit-quality-m8}) and M9 “The learning holds” (@ref{sec:qa-learning-quality-m9}).

:::table{cols="1.8cm,X"}
| Level | Domain statement |
| --- | --- |
| **`M0`** | No reliable baseline QA state established yet. |
| **`M1`** | Sources and extracted syllabus goals are ingested and traceable to official URLs. |
| **`M2`** | Source coverage, state/jurisdiction views, and course-level mappings are consistent. |
| **`M3`** | Required learning routes are closed and cleanly modeled at the atomic goal layer. |
| **`M4`** | Required learning routes including their terminal practice/exam endpoints are verified. |
| **`M5`** | School-ready core QA stage: all mandatory core checks pass. |
| **`M6`** | `M5` plus reviewed memory-learning decisions, deck traces, and view visibility. |
| **`M7`** | `M6` plus strictly completed deep curriculum QA across every current `curricularAtomic` goal of the subject. |
:::

### Normative Definition of `M7` and Image Governance {#sec:qa-human-trial-m7}

**Decided expansion target, not yet fully activated (13 November 2026):** `GVR-012` shall become mandatory from subject maturity M7 for every registered QA scope of subjects obligated to meet M7. Today four of seven M7 scopes are secured; the other three need current classification and route evidence before the complete obligation is activated. The five M6 scopes remain in the full inventory of twelve and become mandatory on later promotion to M7. The formula below describes the currently activated closeout contract, not yet complete evidence of the expanded M7 target. Existing required scopes and pins remain unchanged and `GVR-012` stays PARTIAL; this decision waives neither missing evidence nor floors.

`M7` requires **every** current `curricularAtomic` goal of the subject to satisfy the **strict intersection of all five gates** simultaneously (never summing or averaging gate counters or accepting rounded percentages; partial progress renders e.g. as *M6 · Deep QA: 472 of 478 learning goals completed*):

:::table{cols="3.8cm,X"}
| Gate | Required evidence |
| --- | --- |
| **D – Descriptions** | Two independent description reviews with resolved synthesis bound to current content and context. |
| **P – Understanding evidence** | Current, fully validated `positive-understanding-evidence-v2` profile with truthful approval status. |
| **A – Atomicity** | Current domain decision confirming semantic atomicity and scope (@ref{sec:qa-semantic-atomicity}). |
| **M – Memory** | Current justified decision on memorization necessity plus card and view-visibility traces. |
| **V – Visualizations** | Current domain AI image inspection bound to the exact active asset hash and content bindings (technical deferrals never count as exceptions). |
:::

```text
M7 achieved =
    M6 still satisfied
    AND current goal denominator uniquely determined and non-empty
    AND every current curricularAtomic goal passes all 5 gates (D/P/A/M/V)
    AND required closeout checks pass
    AND zero open M7-relevant blockers
```

- **Separation from human approvals:** `M7` is a machine closeout gate and never mints human approvals (`needs_human_review` stays untouched; neither `humanApproved` nor `humanIssueIdentified` satisfies or blocks Gate V/M7, while human findings remain separately visible).
- **Image principles & separate release gate:** (1) `KEEP` by default for sound existing visuals regardless of generator/age, (2) domain accuracy over origin, (3) generation is not approval, (4) genuine content inspection rather than mechanical hash refreshes, (5) human findings remain independently effective. Separate CI check `checkGoalVisualizationQaApprovalCoverage.ts` acts as an image release gate (accepting an existing human approval or current AI approval while still blocking open human defect findings even at machine `M7`).

### Practical Human Trials by Curriculum Champions {#sec:qa-human-trial-champions}

Regular school-facing Champion trials require at least core QA stage **`M5`** (and may run in parallel with `M7` work); for a curriculum outside the maturity ladder the status **Machine QA** takes its place (@ref{sec:qa-human-trial-ui-acceptance}). A trial has three states:

:::table{cols="3.6cm,5.4cm,X"}
| State | Precondition | Visible badge |
| --- | --- | --- |
| **Not started** | Neither in-scope progress by an active Champion nor an explicit trial start | Baseline status from QA maturity |
| **In progress** | Active, unpaused Champion role with in-scope progress or confirmed start | **Human QA in progress** |
| **Completed** | One Champion's full practical run across the advertised scope + final confirmation | **Human-tested** |
:::

- **Start signal (Product Owner decision, 20 September 2026):** Existing learning progress (>= 1 completed goal inside the active Champion role's assigned scope once `>= M5`) automatically counts as **Human QA in progress** — regardless of registration date or when progress occurred. With zero progress, **"Begin trial"** remains available; registration alone, out-of-scope progress, or paused/ended roles never trigger the status. Existing mastery is strictly a start signal, never completion proof (100 % imported or manually set mastery alone never produces "Human-tested").
- **Four conditions for "Human-tested":** (1) one complete pass across the advertised scope by **at least one individual Champion** (partial passes across multiple people are never pooled), (2) genuine content-bound practical completion evidence, (3) zero known unresolved blocking defects (completing a goal does not auto-close a reported bug), and (4) a single explicit final confirmation (*"All goals completed. Complete trial?"*).
- **Scope binding, curriculum edits & pause/resignation:** An explicit trial action binds its scope (e.g., *Physics, Hesse, Upper Secondary* never certifies all states or stages). When curriculum content changes, `M7` reverts to the proven lower milestone if current goals become open, while human trials require re-testing only new or materially changed stations. Paused or unfinished trials drop the active "Human QA in progress" badge; a validly confirmed completion remains preserved even if the Champion later resigns.

### Visual Presentation, Gray-to-Green Scale, Privacy, and Acceptance {#sec:qa-human-trial-ui-acceptance}

Every UI surface consumes the same central derivation, labels, and ordered **gray-to-green scale** from `M0` (neutral light gray) through `M1`–`M4` (progressively stronger gray-green/green) and `M5` (medium green) to `M6` (vivid green) and `M7` (deep saturated green) — always paired accessibly with milestone code and text in both light and dark modes. Beside it, the trial status badge independently shows **Experimental** (`< M5`, muted warning), **Machine QA** (`>= M5` with no active/completed human trial, orange — combinable with a green `M7` badge), **Human QA in progress** (muted green), or **Human-tested** (vivid green with check icon). **Curricula outside the maturity ladder (Product Owner decision of 3 December 2026):** The ladder `M0`–`M7` covers the canonical Gymnasium subjects. A curriculum it does not cover is **Experimental**. The exception is a course built with units whose landscape states complete unit coverage (`learningUnitCoverage: "complete"`): that statement puts it under the unit gates of CI, it carries **Machine QA** and a Champion can try it (**Human QA in progress**; a confirmed completion needs recorded findings, which do not exist for such courses yet). Today this holds for the course *Linear Algebra*; the other university offers, the Bavarian school types and the languages are experimental. Compatibility and legacy views get no judgement, and neither does any curriculum while the quality status cannot be read at all. The learning start presets "at least Machine QA"; experimental curricula appear one step lower. Collection rows such as *Gymnasium (DE)* never inherit a single subject's top milestone or trial badge, instead summarizing factually (e.g., *Human QA in 2 subjects*). Public QA artifacts exclude all private learner, session, and chat data.

For Gymnasium subjects the Champion page shows the attained maturity and how many of their blocks have M9. The legend also explains M8 (@ref{sec:qa-unit-quality-m8}) and M9 (@ref{sec:qa-learning-quality-m9}). A course built from blocks with its own review profile shows the nine stages for its course scope. In Linear Algebra, M1 and M2 refer to university sources and their coverage in the course. M3 and M4 cover learning paths and their assessments. M5 covers the course’s reviewed core requirements, M6 its recall decisions and M7 the deep review of all subject goals. Each stage has its own evidence status. The highest course level shown requires current, complete evidence for that stage and every preceding stage. The display shows M8 “The map stands” and M9 “The learning holds” only with a valid central award. Their evidence links open the central reports. As long as a course with M8 does not have all its blocks on M9, the count stands beside it. Champion progress and practice evidence continue to describe the human trial.

:::table{cols="4.3cm,X"}
| Acceptance area | Normative verification requirement |
| --- | --- |
| **`M7` award & counters** | Granted solely on valid `M6` plus strict 5-gate intersection across all current goals; zero averaging, rounding, or deferred-work exemptions. |
| **Approval authority** | AI records never masquerade as human approvals; explicit human defect findings remain active. |
| **Trial start & closeout** | In-scope progress (date-independent) or explicit start triggers "in progress"; completion requires one full individual pass, zero blockers, and final confirmation. |
| **Scope, UI & collections** | Partial scopes stay bounded, edits invalidate only affected stations, uniform gray-to-green palette everywhere, zero blanket collection promotion. |
:::

### Milestone M8 · The map stands {#sec:qa-unit-quality-m8}

M0 to M7 check the parts of a subject: sources, learning paths, learning goals and flashcards. M8 and M9 check the whole.

:::table{cols="2.2cm,X,X"}
| | M8 · The map stands | M9 · The learning holds |
| --- | --- | --- |
| **Question** | Can I see the whole path? | Can I walk it and then solve unfamiliar problems on my own? |
| **Applies to** | the course as a whole | each single block |
| **Effect** | The course appears under “Explore the learning map”. | The block counts as didactically reviewed. |
:::

A **building block**, or block for short, is a learning unit that teaches one idea and ends with its own closing task. M8 is awarded to a course, for example “Mathematics, Sek II, Leistungskurs”. M7 holds for the learning goals of this course. Six conditions are added:

1. **Complete.** Every requirement the course is meant to cover lies in a block. Each learning goal has exactly one place in the course.
2. **Real blocks.** The idea of a block can be stated in one sentence. Its closing task assesses exactly its learning goals, and there are at most eight of them. Nobody needs an extension to complete it.
3. **Folders with a reason.** A folder has a larger question of its own and ends with a connecting block. The course itself needs none, because each of its parts ends with its own. School stages, grades and semesters are exempt because they only order time.
4. **Coherent order.** No block needs anything that comes later. This also holds between subjects, for example for the mathematics used in physics.
5. **Readable map.** On every level, titles and arrows can be read on a laptop and on a phone without zooming in.
6. **One whole.** A subject reviewer who took no part in the cut reads the course once from beginning to end. The reviewer confirms that the blocks build on each other and together tell a comprehensible story.

Conditions 1 to 4 are computed. Conditions 5 and 6 are recorded readings. Each reading is bound to the fingerprint of the map it read: the titles of all goals, the big questions, the places, the order and the requirements. If any of these changes, the map has to be read again. New wording in the text of a learning goal does not change the map. It falls under the evidence of the goal in M7.

CI recomputes the award on every change. A change that would cost a course its M8 is stopped. No course therefore disappears unnoticed from the public map.

**Länder.** A Land selects from the canonical course. The review of a block remains valid there as long as the block is unchanged. For the Land, the check covers whether its selection is complete and its order works. Each course receives its level on its own.

**Status.** Today the central evaluator applies the rule to one course, the standalone Linear Algebra course (rules version `learning-unit-quality-v2`). It consists of a refresher and three parts with 38 blocks in all. Each part ends with its connecting block and its flashcard deck. Only the course and its three parts have an opening. M8 is awarded when M7 holds for all 115 understanding goals, conditions 1 to 4 are met and both readings belong to the current map. The readings lie in the course folder under `reviews/course-map/`. School courses do not receive M8 yet. The physics offering of the Hessian Grundkurs in Sek II remains in the report as a control. None of the 127 selectable physics offerings has been accepted. The course and all its 38 blocks have M9 (@ref{sec:qa-learning-quality-m9}). [Central award report](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/learning-unit-quality-status.json) · [School offering and subject controls](repo:docs/qa-ci/m8-pilot-inventory.md)

### Milestone M9 · The learning holds {#sec:qa-learning-quality-m9}

M9 is the last level of the ladder. It checks everything that can be checked without real learners. A course with M9 is therefore finished as far as machine checking goes. Whether it holds up with real learners is shown by the trial, which remains a separate sign.

M9 is first awarded to the single block:

1. **The path can be walked.** An example shows how learners get from the first question to independent application with the knowledge they have. *Evidence:* the recorded reading of a person or model that did not help build the block and assumes only the prior knowledge that the knowledge context of its goals states.
2. **The closing task proves the ability.** A learner who omits an indispensable performance entirely does not pass, even if everything else is right. Other correct methods receive full credit, and small calculation errors cost little. *Evidence:* computed. Without an indispensable performance the highest score still attainable stays below the pass mark. For this the course names the indispensable performances of each closing task, each with its scoring steps and the goals it carries. Every goal the task examines needs at least one such performance. It is also computed that the pass mark is at most 85 percent of the points. Whether other methods receive full credit is checked by the approval (criterion 5).
3. **The level is right.** In Sek II the closing task is compared with real Abitur tasks for the same skill. In grades 5 to 10 the yardstick is published central class tests, comparison tests and official sample tasks of the same grade, together with the educational standards for the intermediate school certificate (Mittlerer Schulabschluss). The same standard applies in all courses to the same skill at the same level. A connecting block sets a task that has not appeared in this form before. A course without an Abitur is measured against the published exams of the course it is aligned with (Linear Algebra: MIT 18.06). They are only linked and not quoted, also not in the comparison. *Evidence:* the recorded comparison with the linked real tasks by a person or model that did not help build the block.
4. **Walked through in chat.** A traceable walkthrough shows entry, instruction, a pause, resumption, assessment, feedback and the next step, with and without AutoPilot. *Evidence:* a recorded walkthrough with the coach and a learner model that does not know the solution.
5. **Independently reviewed.** Whoever built the block does not approve it. *Evidence:* the recorded approval by a person or a model that took no part in building the block.

Each piece of recorded evidence is bound to the fingerprint of the block. It covers the texts of its goals, the closing task with its scoring and its flashcards, for criterion 1 also the stated prior knowledge. The idea comics of a block count only for criteria 1 and 5. When a comic is added or its text changes, the path is read again and the block is approved again. The level, the chats and the walk of the whole course keep their evidence, because the coach gets the comics only when learners select them as a package. CI recomputes the award on every change.

The course receives M9 when it has M8, all its blocks have M9 and the path has been walked from beginning to end. In Sek II this includes complete Abitur tasks. Until then the course shows its interim status, for example “M8 · 12 of 38 blocks at M9”.

If a block changes, only this block is reviewed again, together with the blocks whose learning path is affected. Unlike M8, CI stops no change for this: the changed block loses M9 until its evidence is renewed.

**An example.** The block “Row picture, column picture and matrix form” in Linear Algebra shows that the same system of equations can be read as an intersection of lines and as a combination of columns. For M8 it counts that the block has this one idea, that everything it needs comes before it and that its map is readable. For M9 it counts that a learner who masters only the row picture does not pass the closing task, and that the path to it has been walked through in chat.

**No locks.** M8 only decides about the public map. M9 neither unlocks nor disables anything. Anyone learning with a course today continues to learn.

**People remain a separate sign.** Whether real learners have tried the course is shown beside the ladder and is not part of it. An automated walkthrough is always marked as such. M9 shows that the path, the tasks and the coach are built for this. Whether people then actually solve unfamiliar tasks on their own is shown only by the trial with real learners.

**Status.** The evaluation is built (rules version `building-block-quality-v2`) and today applies to the Linear Algebra course. The course names its indispensable performances in a file of their own beside the catalog, so that the M7 and M8 fingerprints stay unchanged. The evidence for criteria 1, 3, 4 and 5 and for the walk of the whole path lies in the course folder under `reviews/building-blocks/`. CI keeps the central report current, and the progress dashboard shows it per block. All 38 blocks meet the computed condition for their closing tasks. The independent readings check whether the scoring holds for alternative solutions and partially correct answers. For the current edition the report shows each criterion, both complete course walks and the M9 decision. The same rule applies to the building blocks of the canonical courses in Mathematics and Physics. Their [own report](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json) names what each block still lacks. A whole school course gets no M9 yet. [Central report](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/building-block-quality-status.json) · [Findings on the closing tasks](https://github.com/enpasos/skillpilot/blob/main/curricula/US/MIT_OCW/18.06-aligned/reviews/building-blocks/closing-tasks.md)
