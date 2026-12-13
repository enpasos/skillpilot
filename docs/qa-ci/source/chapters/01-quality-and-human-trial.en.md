## Curriculum Quality: QA Maturity Levels and Human Trials {#sec:qa-quality-human-trial}

:::note{title="Status and companion specifications"}
Binding overall specification for Issue #49. Technical dashboard derivation is specified in @ref{sec:qa-maturity-scopes-cqr} and operational Curriculum Champion workflows in @ref{sec:qa-champion-guide}. Implementation builds directly on existing quality reports, review ledgers, Champion assignments, and completion records without introducing a parallel QA pipeline or general certification engine.
:::

### Objective, Guiding Principles, and QA Maturity Levels `M0`–`M7` {#sec:qa-human-trial-levels}

SkillPilot communicates the quality of a skill landscape through two **orthogonal** dimensions:

1. **QA maturity `M0`–`M7`:** Which mandatory quality gates are completely satisfied for the current content snapshot?
2. **Human trial:** Does an assigned Champion's learning progress show an active trial, has the Champion explicitly confirmed starting a trial, or has one Champion worked through and confirmed the entire advertised scope?

> **Maturity describes the verified inspection stage. Champion status describes practical human trial.** (Example: *Physics · M7 · Human-tested* — never a blanket guarantee of zero defects.)

The maturity levels currently awarded form a cumulative ladder based on current central verification evidence. The additional milestone for the quality of whole learning units is specified in @ref{sec:qa-unit-quality-m8}.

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

For Gymnasium subjects the Champion page shows the attained maturity, and the legend also explains the planned M8 milestone (@ref{sec:qa-unit-quality-m8}). A unit-based course with its own review profile shows the eight stages for its course scope. In Linear Algebra, M1 and M2 refer to university sources and their coverage in the course. M3 and M4 cover learning paths and their assessments. M5 covers the course’s reviewed core requirements, M6 its recall decisions and M7 the deep review of all subject goals. Each stage has its own evidence status. The highest course level shown requires current, complete evidence for that stage and every preceding stage. For Linear Algebra, a current central award extends the verified course level to M8. Its evidence link opens the published award for this edition. Champion progress and practice evidence continue to describe the human trial.

:::table{cols="4.3cm,X"}
| Acceptance area | Normative verification requirement |
| --- | --- |
| **`M7` award & counters** | Granted solely on valid `M6` plus strict 5-gate intersection across all current goals; zero averaging, rounding, or deferred-work exemptions. |
| **Approval authority** | AI records never masquerade as human approvals; explicit human defect findings remain active. |
| **Trial start & closeout** | In-scope progress (date-independent) or explicit start triggers "in progress"; completion requires one full individual pass, zero blockers, and final confirmation. |
| **Scope, UI & collections** | Partial scopes stay bounded, edits invalidate only affected stations, uniform gray-to-green palette everywhere, zero blanket collection promotion. |
:::

### Milestone M8 · Didactically reviewed learning units {#sec:qa-unit-quality-m8}

The milestone requested on 12 December 2026 asks whether learners can work through a unit with the knowledge available to them and then independently demonstrate what it promises. For a canonical Gymnasium subject, an award requires current M7 and current evidence for **every** unit across all learning paths the subject offers. The same unit criteria apply to other school types and university courses. Each offering must satisfy its applicable QA baseline. Linear Algebra provides the first comparison for units declared in a catalog. For Gymnasium subjects, the product decision of 13 December 2026 likewise stipulates that learning units are cut once with core and extensions in the canonical catalog and projected into the 16 Länder (decided, not built). A numerical award depends on the domain covered by the central evaluator.

1. **Learning promise and instruction.** The opening names the subject question, the prior knowledge and the performance learners can attain. A subject reviewer works through an example from introduction to independent application and records what the unit teaches, what it presupposes and what help is available during assessment. Each course identifies its core and extensions. A unit that only groups other units lists its children and the performances they cover.
2. **Learning path in the actual offering.** Each required preparation has a reachable path through atomic goals before its first use. The order of sibling units and the subject prerequisites each have their own justification. For school curricula, the review covers the actual projection, including nested units, for each applicable state, programme, year or phase and course profile. The source comparison preserves the official placement. Reviewers investigate backward arrows and unreachable prerequisites on the actual path and correct the underlying curriculum.
3. **Meaning of completion.** An independent subject review compares the promised performance with the task, accepted solution methods, rubric and pass mark. For each performance explicitly claimed as indispensable, the reviewer tests a submission that omits it entirely and solves everything else correctly. Its score must fall below the pass mark. A valid alternative earns the credit due and a minor slip with a correct method receives the applicable partial credit. A representative unit assessment specifies the level it establishes. In Sek II, a common standard applies to the same skill at the same level. Reviewers justify their choice of the most demanding comparable Abitur task among the states examined. The reference, materials and aids show what candidates must decide independently. Equivalent work must receive equivalent credit across the courses compared. Preparatory units identify the later application and organisational units the relevant assessments. Without evidence the comparison remains open. Any additional recognition of individual goals requires its own evidence.
4. **Working through the unit in the product.** A repeatable walkthrough in coach chat covers entry, instruction, a pause, resumption, assessment with feedback, and the next reachable step. Learners can complete the entire path in chat with AutoPilot both on and off. It also exercises a performance that is still outstanding. The map, coach and stored progress must reflect the same course scope. Records identify automated walkthroughs as such.
5. **Verifiable status.** The central QA process should identify every expected unit from the catalog and actual views. It binds independent findings to the goals, prerequisites, assessment editions and projections reviewed. An empty or incomplete inventory, a missing or stale review, or an open blocking finding keeps the subject below M8. Partial reports give reviewed and expected unit counts for each scope. Offerings may share evidence for a unit when its learning path, assessment claims and content coincide. A change requires renewal of the evidence it affects.

**Two acceptance cases.** In school physics, learners can determine displacement on a journey with a change of direction by combining the rectangular areas above and below the time axis with their respective signs. This demonstrates that they can interpret signed areas in a velocity–time graph. Independent symbolic integration requires an additional performance. In U14 of university Linear Algebra, a learner can find the representation matrix correctly without choosing a single signal coefficient. The second task requires compression. Omitting all compression work left 13 of 20 points in the 12 December 2026 edition and leaves 14 of 20 in the 13 December edition. Both require 17 points to pass. [Mathematics and physics learning path](https://github.com/enpasos/skillpilot/blob/main/docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md) · [U14 assessment split](https://github.com/enpasos/skillpilot/pull/467)

**Award status.** The central evaluator awards M8 to the standalone Linear Algebra course for its current edition. Its M7 baseline covers 114 understanding goals. Every one of its 21 units has a current review, and all 36 assessments are covered by the two course walkthroughs. The evaluator enumerates 127 school physics offerings as a separate control. None has a complete unit review, so physics retains M7. The public course profile checks the evidence and material bindings when it reads the award. Practical trials by Champions and personal learner results keep their own records. [Central award and school control](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/learning-unit-quality-status.json)
