## Learning-Goal Book and Local Time Planning for Teachers {#sec:teacher-goal-book-planning}

:::note{title="Status and Scope Boundary"}
The first stage, approved on 5 September 2026, has been implemented locally. Teachers open it under **Teachers → Course → Planning**. The course and its names stay in the teacher’s browser. [Curriculum Time Axis and Pacing](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md) explains how schedules relate to stored learner outcomes.
:::

### Product goal {#sec:goal-book-planning-goal}

A teacher is planning two weeks on kinematics. From the topics and learning goals of the course, the teacher selects what comes next, such as interpreting motion graphs and calculating acceleration. After assigning dates, the teacher can see which topics remain unscheduled. A prerequisite scheduled too late is named at the section it concerns.

Stage 1 connects existing course planning with the learning-goal book without introducing a second schedule model or centralized class storage. Existing plan sections, local revisions, date checks, and explicit handoff into learner-owned schedules are reused. The learning focus (@ref{sec:exam-preparation-planning}) adds a freely chosen set of learning goals as a plan on its own, and individually toggleable plan sections.

A section called “Kinematics” records which goals are scheduled and when. A unit assignment explicitly identifies the unit revision and the evidence required. Stored results show what the learner has demonstrated. The Hessian pilot in @ref{sec:implicit-completion} illustrates both kinds of plan.

### Stage 1 capabilities {#sec:goal-book-planning-stage1}

1. **Course-projected goal selection:** In the planning, the teacher selects topics from the topic tree of the course. Under “Learning goals”, the teacher reads the description of a goal or topic and schedules it from there. The authoritative course projection bounds selectable goals: it holds exactly the goals that the server gives the learners of this course. A publicly visible book goal is not automatically part of a specific course, and subject, state, stage, track, and course profile are never re-guessed.
2. **Explicit draft adoption:** The selection prepares the next section. It follows the last section and proposes its length by the pace of the plan so far, while start date, end date, and optional custom title remain teacher choices. Saving updates only the browser-local plan; only confirmed Cockpit activation updates the learner's personal schedule. When the teacher later changes the level, the state, or G8 and G9 of the course, the local plan goes along. A topic that the new course does not have stays and is named at its section.
3. **Accessible timeline:** The plan is a list in which every row also shows its period as a bar: learning sections, buffers, dates, and the learning focus. Every row opens for editing with text and date inputs, so neither mouse interaction nor drag-and-drop is required.
4. **Visible planning basis and prerequisite hints:** The topics that are not scheduled yet stand below the plan. A hint stands at the section it concerns, for example when the prerequisite of a goal is only scheduled afterwards. The page of a goal under “Learning goals” shows its prerequisites and when it is scheduled. None of this claims individual learner mastery.
5. **Non-destructive source navigation:** Teachers can jump from any goal to its book entry and primary curriculum sources and back to the same place without losing unsaved draft edits.

### Security and semantic boundaries {#sec:goal-book-planning-boundaries}

- **Browser-local privacy boundary:** Course names, memberships, and legacy local notes remain exclusively in browser storage; public goal-book fetches never transmit course or learner identifiers.
- **No silent schedule rewrites:** Book or curriculum updates never silently rewrite plans or dates; incompatible goals surface as explicit conflicts (see @ref{sec:course-plan-update-continuity}).
- **Single source of outcomes:** Stored learner goal results remain the sole source of achieved goals. Former manual teaching coverage and completeness attestations are retired as a progress workflow (legacy local entries remain intact without generating mastery).
- **Read-only progress and immutable baseline:** Per-learner subject progress is read-only from the backend's personal target scope and stored results (counting completed orientation goals in scope without claiming subject mastery, and reporting missing/stale reads as unavailable rather than zero). Plan set $G$ stays fixed once captured, and learner plan status follows @ref{sec:unified-plan-status}.
- Goal counts alone tell us little about the teaching time required. The planning does not deduct holidays; they can be entered as a buffer. When the plan cannot be evaluated, the number of goals still to schedule is also unknown.
- The first stage adds no AI or calendar services and publishes nothing externally. Any future AI suggestions would need to let teachers inspect and adjust assumptions about time, prior knowledge, practice and buffers.

UI implementation resides in `CoursePlanTimeline.tsx`, `CoursePlanBlockForm.tsx`, and `CoursePlanOpenTopics.tsx` wired into `CoursePlanPilotView.tsx`; the page of a goal is `trainer/CourseGoals.tsx`. In both trees a task stands at the topic it examines, as in the learner's own tree (`trainerTree.ts`). `testTrainerCoursePlanUi.ts` covers selection bounds, privacy, draft protection, keyboard focus, timeline proportions, and narrow viewports.

### Acceptance criteria {#sec:goal-book-planning-acceptance}

- A realistic Mathematics or Physics unit can be created inside an existing course, populated from its learning goals, dated, saved, and reopened; goals outside the course projection cannot be added.
- Switching views, cancelling, and navigating back never lose saved plans or unconfirmed edits without warning; timeline, date inputs, and goal pickers work via keyboard and on narrow screens.
- Stored goal completions match across goal tree, Cockpit, and planning for identical learner/subject/scope; progress reads stay strictly read-only, and model/UI regressions, TypeScript, and build checks pass.
