## Learning Velocity {#sec:learning-velocity}

:::note{title="Boundary to Cockpit History and Schedule Status"}
The Cockpit shows how many completions were recorded. Learning velocity, as defined here, asks how many goals the learner achieved for the first time. See @ref{sec:unified-plan-status} for progress against the plan and [Curriculum Time Axis and Pacing](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md) for scheduling options.
:::

### Purpose and conceptual definition {#sec:velocity-definition}

If a learner completes a goal for the first time on Monday and completes it again on Friday, the Cockpit can show two completions. That goal contributes just once to learning velocity for the week. Completing an orientation records entry into a topic without certifying subject knowledge.

For the set $A$ of atomic goals, learning velocity counts first documented completions in each calendar week $w$. Let $t_1(g)$ be the time of the first explicit completion of $g$ where that time is reliably known.

$$
\mathrm{velocity}(w) = \bigl|\{\, g \in A \mid t_1(g) \in w \,\}\bigr|.
$$

- **Atomic goals only:** Only leaf goals count (never cluster containers), preventing structural double-counting.
- **Binary goal outcome:** A goal is either mastered or not mastered; there is no partial goal credit. The current storage compatibility threshold `mastery >= 0.9` interprets persisted values and is not a grading scale or permission for partial mastery.
- **Calendar basis:** The present Cockpit implementation ("recorded completions", see [Daily Learning Progress](repo:docs/concept/runtime-workflows/daily-learning-progress.md)) groups events by `Europe/Berlin` calendar weeks, counts the same goal at most once per day, and keeps legacy undated history visible without backfilling it into the chart.
- **Units under the proposal of 19 November.** A passed final assessment counts as an actual assessment goal on its completion date. Subject-reviewed clearance for later prerequisites creates no further dated events for skipped learning activities.

### Interpretation, design principles, and caveats {#sec:velocity-caveats}

- Weekly counts show patterns over time. A week without a completion could reflect a break, work on a demanding goal or study outside SkillPilot.
- **Fairness, stability, motivation:** Counting only atomic goals across fixed weekly buckets (such as an 8–12 week bar chart alongside recent achievements) keeps the indicator transparent at a glance.
- **No import spikes:** Imports and mutable update timestamps must not fabricate completion spikes; the transactional completion ledger excludes them rather than reconstructing artificial timestamps.
- **Non-comparability across learners and calendars:** Learners have different time budgets, atomic goals vary in effort, context switches (a new subject or phase) can temporarily lower weekly counts, and raw calendar weeks do not model holidays, cancelled lessons, or explicit buffers.
- **Optional future extensions:** Moving-average trend lines, per-subject or per-phase breakdowns, and strictly opt-in inactivity reminders.
