## Learning-Goal Book and Local Time Planning for Teachers {#sec:teacher-goal-book-planning}

:::note{title="Status and Scope Boundary"}
The first stage, approved on 5 September 2026, has been implemented locally. Teachers open it under **Teachers → Class → Planning → Edit Plan**. The class stays in the teacher’s browser. [Curriculum Time Axis and Pacing](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md) explains how schedules relate to stored learner outcomes.
:::

### Product goal {#sec:goal-book-planning-goal}

A teacher is planning two weeks on kinematics. In the course’s learning-goal book, the teacher selects goals such as interpreting motion graphs and calculating acceleration. After assigning dates, the teacher can see which goals remain unscheduled and distinguish a missing prerequisite from one scheduled too late.

Stage 1 connects existing course planning with the learning-goal book without introducing a second schedule model or centralized class storage. Existing plan sections, local revisions, date checks, and explicit handoff into learner-owned schedules are reused. The learning focus (@ref{sec:exam-preparation-planning}) adds a freely chosen set of learning goals as a plan on its own, and individually toggleable plan sections.

A section called “Kinematics” records which goals are scheduled and when. A unit assignment explicitly identifies the unit revision and the evidence required. Stored results show what the learner has demonstrated. The Hessian pilot in @ref{sec:implicit-completion} illustrates both kinds of plan.

### Stage 1 capabilities {#sec:goal-book-planning-stage1}

1. **Course-projected goal selection:** Within the active course context, the teacher selects learning goals using their descriptions and book layout. The authoritative course projection bounds selectable goals; a publicly visible book goal is not automatically part of a specific course, and subject, state, stage, track, and course profile are never re-guessed.
2. **Explicit draft adoption:** Selected goals populate the local section draft while start date, end date, and optional custom title remain teacher choices. Saving updates only the browser-local plan; only confirmed Cockpit activation updates the learner's personal schedule.
3. **Accessible timeline:** A compact timeline visualizes learning sections, buffers, and milestones alongside full text/date form inputs so neither mouse interaction nor drag-and-drop is required.
4. **Visible planning basis and prerequisite hints:** Scheduled and unscheduled goals within the planning basis are highlighted together with concrete prerequisite hints distinguishing out-of-plan goals from out-of-order dates, without claiming individual learner mastery.
5. **Non-destructive source navigation:** Teachers can jump from any scheduled goal to its book entry and primary curriculum sources without losing unsaved draft edits.

### Security and semantic boundaries {#sec:goal-book-planning-boundaries}

- **Browser-local privacy boundary:** Class names, memberships, and legacy local notes remain exclusively in browser storage; public goal-book fetches never transmit class or learner identifiers.
- **No silent schedule rewrites:** Book or curriculum updates never silently rewrite plans or dates; incompatible goals surface as explicit conflicts (see @ref{sec:course-plan-update-continuity}).
- **Single source of outcomes:** Stored learner goal results remain the sole source of achieved goals. Former manual teaching coverage and completeness attestations are retired as a progress workflow (legacy local entries remain intact without generating mastery).
- **Read-only progress and immutable baseline:** Per-learner subject progress is read-only from the backend's personal target scope and stored results (counting completed orientation goals in scope without claiming subject mastery, and reporting missing/stale reads as unavailable rather than zero). Plan set $G$ stays fixed once captured, and learner plan status follows @ref{sec:unified-plan-status}.
- Goal counts alone tell us little about the teaching time required. When the plan cannot be evaluated, the number of goals still to schedule is also unknown.
- The first stage adds no AI or calendar services and publishes nothing externally. Any future AI suggestions would need to let teachers inspect and adjust assumptions about time, prior knowledge, practice and buffers.

UI implementation resides in `CoursePlanLearningBook.tsx` and `CoursePlanTimeline.tsx` wired into `CoursePlanPilotView.tsx`; `testTrainerCoursePlanUi.ts` covers selection bounds, privacy, draft protection, keyboard focus, timeline proportions, and narrow viewports.

### Acceptance criteria {#sec:goal-book-planning-acceptance}

- A realistic Mathematics or Physics unit can be created inside an existing course, populated from the learning-goal book, dated, saved, and reopened; goals outside the course projection cannot be added.
- Switching views, cancelling, and navigating back never lose saved plans or unconfirmed edits without warning; timeline, date inputs, and goal pickers work via keyboard and on narrow screens.
- Stored goal completions match across goal tree, Cockpit, and planning for identical learner/subject/scope; progress reads stay strictly read-only, and model/UI regressions, TypeScript, and build checks pass.
