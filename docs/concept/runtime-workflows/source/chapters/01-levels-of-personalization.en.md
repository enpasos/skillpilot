## Levels of Personalization {#sec:levels-of-personalization}

“I’d like to start with motion in physics today.” The Personal Curriculum determines which goals belong to the learner’s programme. The focus selects the part to work on today. Results show what the learner has already demonstrated. The four levels connect the initial choice of curriculum to work on a single goal.

[Learning units](repo:docs/concept/skill-graph/learning-units.md) organise the material. Choosing a unit as the focus gives the learner a place to start. That choice provides no evidence of achievement.

### Before Level 1: catalog navigation {#sec:personalization-catalog}

Catalog areas such as **school**, **higher education** and **languages and continuing education** help learners find a curriculum. Browsing leaves the learner record unchanged.

### Level 1: Base Curriculum {#sec:personalization-level1}

The learner selects one published root curriculum providing the complete goal universe from which subsequent levels narrow without copying or altering canonical goals (for example `Gymnasium (DE)`, a university degree catalog, or a CEFR language skill landscape).

A learner works with one Base Curriculum at a time and selects one or more subjects within it. The backend keeps the Personal Curriculum and the focus for each Base Curriculum. A learner who moves from the Gymnasium to Linear Algebra and returns later finds the federal state, subjects, course profiles and focus again. What is under way ends with the change, for example the active goal or an exam. Goals that have been passed are kept.

Only root curricula explicitly listed in `curricula/curriculum_manifest.json` are selectable in the UI and eligible for Champion registration:

```json
{
  "curricula": [
    { "id": "a0e13c56-c25f-4742-9272-3a1a603ee52e", "title": "Gymnasium (DE)" }
  ]
}
```

Every manifest ID must exist under `curricula/`, must never point to a module or contained sub-landscape, and is verified by CI against the computed root set.

### Level 2: Personal Curriculum {#sec:personalization-level2}

The Personal Curriculum defines the learner’s longer-term scope within the Base Curriculum. For German school curricula the choices build on one another in this order.

1. **Federal state** or an explicitly available canonical view
2. **Duration model** such as G8 or G9 where relevant
3. **Stage** covering lower secondary, upper secondary or explicitly both
4. **Subjects**
5. **Course profile** for each selected subject where applicable

**Learn now** first asks for the subjects and their level and then for the federal state, because that is easier for learners. The answers are stored in the order above.

A learner can take advanced Mathematics (`LK`) and basic Physics (`GK`) at the same time. The stored profile applies to one subject. An `LK` selection implies no particular stage. If the stage is missing, it stays unspecified.

The selection supplies the atomic seed goals $S$. The personal learning basis $L$ includes them and their direct and indirect prerequisites. Tasks are subject to the [course rule](repo:docs/concept/skill-graph/context-and-views.en.md#sec-four-levels) first. A prerequisite chain cannot bring back an excluded task. For example, a physics goal may bring reading function values from a graph into scope as a mathematics goal. Other goals in that unit and its assessment enter scope only if independently required.

Learners edit these settings exclusively in SkillPilot’s web interface, under **Learn now** before launch and in the Cockpit later. The backend validates and saves them. Changes trigger a new check of the focus and active goal (`activeGoal`). Goal IDs and recorded achievements remain intact. The coach reads the confirmed selection. If setup is incomplete, it directs the learner to the web interface before teaching. Once setup is complete, the learner must be able to study entirely in chat (@ref{sec:learning-workflow}).

### Level 3: Learning Focus and Active Goal {#sec:personalization-level3}

The focus can change during the conversation. The personal learning basis $L$ stays the same.

- **Focus (3a)** covers one or more roots, such as a school year or the unit on motion. A structural grouping such as a school year has no subject achievement of its own.
- **Active goal (3b)** is at most one atomic goal, such as finding the average speed of a journey. A learner can select a subject and leave the goal open.

Once the focus is complete, the coach can offer a broader focus. In strict mode even an **unfinished** focus can require a change when a prerequisite lies outside it. The backend then offers suitable choices. An empty frontier alone never proves completion.

The backend lists the nearest visible ancestor that adds open `target` goals first. It preserves independent roots in `goalIds`. The coach switches to the learner’s confirmed choice. Section~@ref{sec:workflow-step4} describes how to work on a goal or attempt an offered assessment directly.

### Level 4: Mastery and the orthogonal timeline axis {#sec:personalization-level4}

A durable learner result belongs to the stable UUID of the atomic goal and survives changes to subject view, Personal Curriculum and focus. An individual goal has a binary outcome contract. Aggregate progress needs a stated scope and counting rule. The current learning plan can be set to credit only explicitly achieved goals. Work waived in a particular scope creates no stored success for the atom. [Learning-plan status](repo:docs/concept/didactic/unified-learning-plan-status.md)

**Contract in force, 4/11 November.** Effective mastery $M_{\mathrm{eff}}=M\cup I$ combines stored results $M$ with derived recognition $I$. Recognition originates in the owning unit and continues to apply after a focus change. Step 4 describes implementation status and the proposal of 19 November. See @ref{sec:workflow-step4}.

A dated course or exam plan schedules **when** to work on goals in the Personal Curriculum. Scheduling complements the four levels. [Curriculum Time Axis and Pacing](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)
