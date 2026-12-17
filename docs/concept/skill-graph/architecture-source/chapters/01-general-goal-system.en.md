## General Goal System and Incremental Migration {#sec:sga-goal-system}

SkillPilot's long-term goal model follows two governing principles: **"As much semantics as necessary, as little ontology as possible"** and **"Goals are stable. Structure is contextual."** The formal mathematical graph core is specified in [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md); projection rules live in @ref{sec:sga-view-projection}, and runtime fallback mechanics live in [Minimal Schema & Runtime Fallback](repo:docs/dev/skill-graph-minimal-schema-runtime-fallback-and-math-pilot.md).

**What the curriculum determines and how we teach.** In every subject the curriculum sets the topics in scope and their place on the timeline. Both govern the course wherever they allow a coherent learning path. We choose how to develop an idea, which examples to use and which intermediate steps will help learners understand it.

When a task reveals a gap, we close it. Consider a history class comparing two newspaper reports. To explain why the accounts of an event differ, learners need to recognise whom each text addresses. If this skill is missing, we practise it before the comparison, even if the curriculum mentions it later or never names it separately. The rest of a later unit can stay in place.

### Four Semantic Layers Plus Projection and Map Views {#sec:sga-gs-layers}

A question such as “When does the ball change direction?” connects several learning goals. In [designing the learning path](repo:docs/concept/skill-graph/learning-unit-design-and-examples.md#sec-sga-ud-foundation), we distinguish subject prerequisites, grouping into units, placement in a course and skills that recur across topics. The personal view brings them together.

| Layer | JSON / Artifact Carrier | Role and Invariants |
| --- | --- | --- |
| **Goal layer** | `goals[]`, `contains`, `requires` | Stable IDs connect uses of the same goal. Clusters organise goals. Atomic goals carry learning outcomes and subject prerequisites. |
| **Units and programmes** | View sections, catalogue nodes, legacy `programUnits[]` | A [building block](repo:docs/concept/skill-graph/learning-units.md#sec-building-blocks) teaches one idea, and folders and the course bring blocks together. Plan units organise stages and periods. Recognition relies on the unit’s own assessments and their reviewed coverage. |
| **Placement layer** | Land-plan bindings (*carried in* vs. *placed in*) plus `goalPlacements[]` (`goalId`, `unitId`, `relation`, `context`) | Separates evidenced official source assignment (*carried in*) from didactic learning placement (*placed in*, including justified earlier preparation and derived earliest need in the closed scope $L$); `goalPlacements` attaches goals (`primary`, `secondary`, `assessed`) to program containers and temporarily carries `own` under contract 1.2. |
| **Competency-axis layer** | `competencyCatalog[]` (`id`, `label`, `dimension`), `competencyRefs[]` | Orthogonal capability taxonomies (for example `K1`–`K6` process competencies); never main content parents unless assessable. |
| **Projection & map layer** | Shared Land plans, `*.view.json` (`structure`, `canonicalSubtree`, `goalEntry`) | Drives, without duplicating goal payloads, both the **goal tree** (all clusters, units, and goals) and the **learner map** (units and atomic goals only by contracting non-unit clusters along `contains`, with subjects acting as filters). |
{cols="22%,32%,46%"}

Three distinctions help keep the structure simple.

- **The same skill in several places.** G8 and G9 may call for the same performance at different times. When the claim and evidence match, a single goal with different placements suffices. Similar titles alone justify neither merging two goals nor transferring a result. Reorganising the structure preserves the original goal identity of each recorded result.
- **A competency or a goal in its own right?** Reasoning is a process competency used in many tasks. A specific step in the rubric shows whether an argument holds. Checking a solution by substitution can be a goal of its own if learners must independently test and explain whether a result satisfies the original equation. This keeps competency families `K1`–`K6` useful across subject content. They justify [no arrow between building blocks](repo:docs/concept/skill-graph/learning-units.md#sec-block-dependencies).
- **A course or a new goal?** Land, school type, stage, duration and course profile narrow the [personal selection](repo:docs/concept/levels-of-personalization.md) through the Land plan, placements, views and `applicability`. Years and semesters belong in the plan. The legacy `phase` field supports display and at most a provisional `canonicalDefault` placement. An official placement requires a source.

### Recursive Learning Units and Incremental Migration {#sec:sga-gs-migration}

[Learning units](repo:docs/concept/skill-graph/learning-units.md) and [time planning](repo:docs/concept/skill-graph/planning-and-budget.en.md) use the same canonical goals. Four principles guide their design.

1. In a resolved course each atomic acquisition target belongs directly to one unit. Its parent groups the targets of its children. A directly demonstrated goal retains its canonical identity across units and subjects.
2. A cluster organises goals. All units follow [ordering rules E1–E4](repo:docs/concept/skill-graph/learning-unit-progression.md). Only a unit with assessments of its own and complete, valid `coverageReviews` can recognise its own goals under [rules R1–R5](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough).
3. `after` orders entire sibling units on the learning map and in [Unit by Unit](repo:docs/concept/skill-graph/learning-unit-progression.md#sec-unit-by-unit) mode. Prerequisites, frontier and progress stay the same. In the target model exams are endpoints. No `requires` edge points to them.
4. When a learner passes a synthesis exam, required child exams and card recall remain open until supported by their own evidence. A building block should fit intact within a single plan unit in each of the 16 Länder.

> [!NOTE]
> **Implementation status.** The three subject units declared under package contract 1.2 in mathematics and physics have goals and assessments of their own. The [stage-plan foundation](repo:contracts/curriculum-package/v1.3/README.md) describes placement by Land and school track. Projection and completion rules determine which tasks a course offers and what work is still required in a learner’s scope. Waiving work alone creates no new individual evidence.
