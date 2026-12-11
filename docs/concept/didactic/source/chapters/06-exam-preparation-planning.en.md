## Learning Focus: Freely Chosen Learning Goals {#sec:exam-preparation-planning}

Before an exam, a learner wants to revisit motion graphs and practise horizontal launches. A **learning focus** can include both. It groups freely chosen goals from one subject, even across topics. A date indicates when the learner aims to finish. Only dated learning sections set daily or weekly targets. Use **Course Planning → Open Course → Planning → Set a learning focus** to choose the goals.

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

The `coveredGoalIds` list helps identify matching tasks. Whether a pass counts towards a unit assignment depends on the selected revision and its required parts. See @ref{sec:implicit-completion} for the broader credit proposed on 19 November.

For kinematics under **Physics → Phase E → Exercises**, two tasks can be selected (*Vertical Throw: Signs, Apex, and Return* and *Horizontal Launch: Two Motions, One Shared Time*), each with six sub-tasks (36 credit points) and full DE/EN solutions and rubrics covering equations of motion, diagrams, and vector-free reasoning (without claiming hands-on lab skill).

### A learning focus is a plan on its own {#sec:learning-focus-own-plan}

An active learning focus can form a subject plan on its own. A plan can also include open goals in a learning section or a unit assignment. When saving the plan, the backend checks the selected goals against the Personal Curriculum. A date alone is insufficient.

When such a plan is applied for a subject, it replaces the previous plan of that subject together with its learning sections. A learning section that should remain beside the learning focus belongs in the same plan.

Without a learning section, planning shows **Learning focus set · no daily or weekly target**. The backend status reports the progress in the learning focus ("Learning focus: 2 of 6") alongside **Scheduling pending**.

### Active and inactive sections {#sec:learning-focus-active-inactive}

Every learning section, buffer, learning focus, and date can be toggled active or inactive individually (omitted `active` defaults to active for existing records). Inactive items remain visible, editable, and reactivatable, but are excluded prior to goal expansion and deduplication: they generate neither due targets nor backlog, protect no buffer days, never act as the next date, and bind no learning goals as a learning focus.

Deactivating mutates neither stored mastery nor personal course targets nor a manually active goal; reactivating retains dates and evaluates against current mastery. A plan whose learning sections and learning foci are all inactive is the explicit pause of that plan: it may be handed off to the Cockpit to pause a previously active plan cleanly.

### Progress, focus, and coach launch {#sec:learning-focus-scope-and-launch}

Learning focus and dated scheduling remain distinct sets: the scope of an active learning focus contains the exact visible atomic goals of its selected learning goals, topics, and tasks (retaining already mastered goals in the denominator; prerequisites do not expand it). The Cockpit renders overall progress and the expandable goal list without inventing weekly quotas or balance dials (whereas a zero-quota week inside an active dated schedule keeps its balance gauge).

The backend uses the same scope for display, plan start and coaching. Among several active learning focuses, the one with the earliest date comes first. The section ID breaks ties. Each focus retains its own set of goals. A focus stays in effect beyond its date until the learner pauses it, removes it or starts another. The active goal marks just the current step within it.

If the plan or a goal in the focus can no longer be resolved, ordinary study remains open in that subject. The status continues to show that the plan cannot currently be evaluated.

In standard (*optimistic*) mode, effective prerequisites apply within the learning focus (starting kinematics at *"Investigate motion using diagrams"*), without marking external foundations mastered or adding them to the focus; only explicit strict mode blocks on open external prerequisites. Without an active learning focus, free study across the Personal Curriculum remains unrestricted.

Study in chat follows @ref{sec:autopilot-mode}. Learners who prefer to enter through the Cockpit can choose **Start Learning**. Once the server verifies the stored ID and curriculum selection, they choose a provider and explicitly start a new session. This entry step records no learning outcomes.
