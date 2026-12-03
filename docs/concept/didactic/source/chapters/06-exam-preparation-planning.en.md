## Learning Focus: Freely Chosen Learning Goals {#sec:exam-preparation-planning}

A **learning focus** is a freely chosen set of learning goals of one subject that a learner concentrates on for a while, for example the goals agreed with the learner before a written exam. The goals need not be connected and may come from any topics. A learning focus is a plan on its own: it needs no learning section beside it. It has a date it is meant for; daily and weekly targets arise only from dated learning sections. Entry path: **Course Planning → Open Course → Planning → Set a learning focus**.

Since 3 December 2026 the learning focus replaces the earlier exam preparation (Product Owner decision). The comparison of exam material and task coverage is gone, and so is the preview "Complete Preparation" with the learning section it created. What the learner works on is now stated by the selection itself.

### Selection and matching tasks {#sec:learning-focus-selection}

:::table{cols="4.4cm,X"}
| Area | Meaning |
| --- | --- |
| **Learning goals** | Individually ticked learning goals from any topics. Ticking a topic selects all visible learning goals of its `contains` subtree. |
| **Matching tasks** | Tasks whose explicitly assigned learning goals (`examData.coveredGoalIds`) all lie in the selection. A ticked task is part of the learning focus. |
| **Date** | The day the learning focus is meant for. It creates no quota and does not end the learning focus. |
:::

Learning goals and tasks are counted separately, and each canonical goal at most once. A task counts only once it is ticked. A `requires` edge does not make a learning goal part of the selection. When `coveredGoalIds` references a canonical cluster that the course view expands into visible goals, the reference summarizes only those visible goals; hidden goals do not enter the course this way.

Under the proposal of 19 November, whether completing a task contributes to a qualifying unit judgement depends on the subject-reviewed unit and assessment revision. A `coveredGoalIds` entry alone cannot establish that judgement.

For kinematics under **Physics → Phase E → Exercises**, two tasks can be selected (*Vertical Throw: Signs, Apex, and Return* and *Horizontal Launch: Two Motions, One Shared Time*), each with six sub-tasks (36 credit points) and full DE/EN solutions and rubrics covering equations of motion, diagrams, and vector-free reasoning (without claiming hands-on lab skill).

### A learning focus is a plan on its own {#sec:learning-focus-own-plan}

A subject plan holds when it contains something to work on: open learning goals of a learning section, a unit assignment, or an active learning focus. A plan that consists of a learning focus only is therefore checked and applied like any other. The explicit list of learning goals counts; the backend checks it against the learner's Personal Curriculum when the plan is saved. A date without learning goals is no plan.

When such a plan is applied for a subject, it replaces the previous plan of that subject together with its learning sections. A learning section that should remain beside the learning focus belongs in the same plan.

Without a learning section, planning shows **Learning focus set · no daily or weekly target**. The backend status reports the progress in the learning focus ("Learning focus: 2 of 6") alongside **Scheduling pending**.

### Active and inactive sections {#sec:learning-focus-active-inactive}

Every learning section, buffer, learning focus, and date can be toggled active or inactive individually (omitted `active` defaults to active for existing records). Inactive items remain visible, editable, and reactivatable, but are excluded prior to goal expansion and deduplication: they generate neither due targets nor backlog, protect no buffer days, never act as the next date, and bind no learning goals as a learning focus.

Deactivating mutates neither stored mastery nor personal course targets nor a manually active goal; reactivating retains dates and evaluates against current mastery. A plan whose learning sections and learning foci are all inactive is the explicit pause of that plan: it may be handed off to the Cockpit to pause a previously active plan cleanly.

### Progress, focus, and coach launch {#sec:learning-focus-scope-and-launch}

Learning focus and dated scheduling remain distinct sets: the scope of an active learning focus contains the exact visible atomic goals of its selected learning goals, topics, and tasks (retaining already mastered goals in the denominator; prerequisites do not expand it). The Cockpit renders overall progress and the expandable goal list without inventing weekly quotas or balance dials (whereas a zero-quota week inside an active dated schedule keeps its balance gauge).

One shared backend resolver determines the scope across Cockpit, plan start, and coach. With several active learning foci, a start picks the earliest upcoming date, breaking ties stably by section ID; the sets of separate learning foci are never merged. A started learning focus stays in force after its date until it is paused or removed, or until another one is started explicitly. Activating the plan sets the full atomic scope of the learning focus as focus, while `activeGoal` marks only the current step within it. Only a plan that can be evaluated today defines a scope. When the plan is outdated or a learning goal of its learning focus no longer resolves, ordinary learning in the subject stays open, also while the learner follows plans; the plan status keeps reporting the plan as not evaluable.

In standard (*optimistic*) mode, effective prerequisites apply within the learning focus (starting kinematics at *"Investigate motion using diagrams"*), without marking external foundations mastered or adding them to the focus; only explicit strict mode blocks on open external prerequisites. Without an active learning focus, free study across the Personal Curriculum remains unrestricted.

**Start Learning** jumps from the Cockpit straight to provider selection and explicit new-session launch after re-verifying the stored SkillPilot ID and curriculum server-side. This workflow writes no mastery records and infers no competence from topic metadata.
