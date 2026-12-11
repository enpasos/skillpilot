## Node types (learning modes) {#sec:node-types}

A goal’s structure tells us whether it contains other goals. Its learning mode describes what the learner does. See [Node Types](repo:docs/concept/skill-graph/node-types.md).

### Understanding {unnumbered=true}

*DE: Verstehen*

The learner explores and practises a concept or procedure in conversation. A separately marked orientation goal introduces the topic, sparks interest and shows why it matters.

### Memorize {unnumbered=true}

*DE: Sich merken*

A spaced-repetition goal for facts, vocabulary, notation, or selected formulas. Learners complete the goal by recalling **all required cards** in the deck without help during Verified Recall. Completion stands when the cards come up for review again.

### Exam {unnumbered=true}

*DE: Selbstständig Probleme lösen, Prüfungsknoten*

An assessment or practice task that the learner solves independently. In the target model, assessments are endpoints of the learning sequence. [Rules R1 to R5](repo:docs/concept/skill-graph/assessment-gated-completion.md) govern recognition of a unit’s own content goals through assessment. A unit with its own assessment contract needs complete, valid `coverageReviews`. A standalone exercise or Abitur exam alone confers no such credit.

### `examData` and scoring {unnumbered=true}

*DE: Prüfungsdaten, Bewertung* — see [Node Types](repo:docs/concept/skill-graph/node-types.md)

`examData` contains the task, model solution and scoring rubric. The score is the sum of step scores, capped at `maxPoints`. A score of at least `passingPoints` earns a pass and records mastery of the assessment goal. `coveredGoalIds` lists the goals the authors intend the task to assess. A subject review checks whether passing actually requires learners to use those skills.

### Exam Mode {unnumbered=true}

*DE: Prüfungsmodus* — see [Node Types](repo:docs/concept/skill-graph/node-types.md)

The runtime mode in which the AI coach acts as a strict, neutral exam supervisor: the task is delivered verbatim, no hints are given during work, one complete submission is graded step by step, and only afterwards does the coaching role resume.

### SRS and SM-2 {unnumbered=true}

*DE: Kartei, Wiederholungsplanung* — see [Node Types](repo:docs/concept/skill-graph/node-types.md)

Spaced-repetition scheduling following the SuperMemo-2 algorithm. Each card stores `interval`, `repetition`, easiness factor `ef`, and `nextReview`. A card is **due** when `nextReview <= now` or when it has no state yet.

### Verified recall {unnumbered=true}

*DE: geprüfter Abruf* — see [Node Types](repo:docs/concept/skill-graph/node-types.md)

The coach shows the front of a card. The learner answers without help. Only then does the coach retrieve the expected answer and record `passed` or `failed`. This check provides evidence of recall. Practice updates the review schedule.

---

## Structure layers and projection {#sec:structure-layers}

### Layer model {unnumbered=true}

*DE: Schichtenmodell* — see [General Goal System and Migration](repo:docs/concept/skill-graph/general-goal-system-and-migration.md)

Five layers answer different questions about the structure of a curriculum.

:::table{cols="3.6cm,5.2cm,X"}
| Layer | Holds | Example |
| --- | --- | --- |
| Goal layer | assessable competences and content clusters | "lineare Funktionen verknüpfen" |
| Unit & program layer | canonical unit clusters, shared Land plan units, and `programUnits` | `SekI`/`SekII`, `Jahrgang 8`, `Q1`, subject unit |
| Placement layer | Land-plan bindings (*carried in* vs. *placed in*) and `goalPlacements` | "carried in Q1, prepared at earliest need" |
| Competency-axis layer | taxonomy entries | `K1 Mathematisch argumentieren` |
| Projection & map layer | goal tree and learner map from Land plans / `.view.json` | `DE-BY / Gymnasium / G9 / SekII / Mathematik / LK` |
:::

### Program unit {unnumbered=true}

*DE: Programmeinheit* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

A program unit divides a program into sections such as years, terms or modules. `parentUnitId` and `order` specify its place and order in the program tree. The older 1.2 package contract also allows a `programUnits` entry of kind `learningUnit` to declare a learning unit.

### Learning unit {unnumbered=true}

*DE: Lerneinheit* — see [Learning Units](repo:docs/concept/skill-graph/learning-units.md) and [Unit Ordering (§11.5)](repo:docs/concept/skill-graph/learning-unit-progression.md)

A learning unit forms a coherent part of the learning sequence. It can contain goals of its own and child units. Completion follows from the obligations of the unit and its children within the relevant scope. SkillPilot stores no separate mastery value for the unit.

In a Gymnasium view, every section containing a regular target forms a unit. Where a selected subject has no matching view, the corresponding catalog nodes serve this purpose. A subject supplying prerequisites alone contributes only the goals needed. An explicit `learningUnit` declaration adds the learning promise and revision. The Linear Algebra course declares its units directly on catalog nodes. E1–E4 describe the intended structure and order. Validation of existing views distinguishes errors from advisory findings.

### Goal placement {unnumbered=true}

*DE: Zielplatzierung* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

A placement identifies where a goal appears in a given context. For program units, `goalPlacements` records the relationship (`primary`, `secondary`, `assessed`). In package contract 1.2, `own` marks a learning unit’s own goal. Changing the placement preserves the goal ID and the content hierarchy defined by `contains`.

### Competency axis {unnumbered=true}

*DE: Kompetenzachse* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

An orthogonal taxonomy view built from `competencyCatalog` plus `competencyRefs`, for example process competencies `K1`–`K6`. Broad capability families are taxonomy entries, neither goals nor program units.

### Composition view {unnumbered=true}

*DE: Kompositionssicht* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

A composition view orders sections for a given context and references goals or subtrees in the shared catalog. The catalog defines the goals and their prerequisites. For each learner, the backend also applies the stored course selection and the rules for placing tasks.

### Canonical subtree reference {unnumbered=true}

*DE: kanonische Teilbaumreferenz* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

A pointer from a composition view to a reviewed cluster root of the canonical graph; the subtree contents stay in the canonical model. Within one compiled view tree, expanded references must be pairwise disjoint.

### Projection role {unnumbered=true}

*DE: Projektionsrolle* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

`projectionRole` defines the role of a goal referenced in a composition view. The default is `target`.

- `target` marks a regular target of the view. If selected for the learner, it belongs to the initial set of goals.
- `prerequisiteOnly` marks a prerequisite. It serves as preparation in this view. If a selected goal requires it, it enters the learner’s personal learning basis and can be studied there.

The reference determines the role. A direct `goalEntry` takes precedence over a subtree, and a nested subtree takes precedence over its parent. At equal specificity, `target` wins.

### Applicability {unnumbered=true}

*DE: Gültigkeit, Anwendbarkeit* — see [Node Types](repo:docs/concept/skill-graph/node-types.md) and [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Optional compiled goal metadata mapping filter dimensions (`jurisdiction`, `schoolForm`, `stage`, `durationModel`, `courseProfile`, …) to allowed values. An omitted dimension is unrestricted. Applicability is not a node type and never creates parent edges; it only filters visibility in scoped views.

### Applicability override {unnumbered=true}

*DE: Gültigkeits-Override* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Audit metadata under `extendedData.applicabilityOverrides` recording which active applicability values were added via an explicit, justified exception rather than ordinary source alignment. At runtime, compiled `applicability` remains authoritative.

### Entry scope {unnumbered=true}

*DE: Einstiegskontext* — see [General Goal System and Migration](repo:docs/concept/skill-graph/general-goal-system-and-migration.md)

The small set of contextual choices made before navigating content: school form, stage, jurisdiction, duration model, course profile, current year or phase. Entry scope acts as a query and navigation filter and never forces goal duplication.

### Resolved scope {unnumbered=true}

*DE: aufgelöster Kontext* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

A fully determined combination such as `DE-HE / Gymnasium / G9 / SekII / Mathematik / LK`. Default trees, single-occurrence validity, and coverage checks are always evaluated relative to one resolved scope.

### Default tree {unnumbered=true}

*DE: Standardbaum* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

The tree a learner sees for a resolved scope. Each visible goal appears at most once. The structure data and applicable placement rules determine where it appears.

### Content tree, program tree, competency view {unnumbered=true}

*DE: Inhaltsbaum, Programmbaum, Kompetenzsicht* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

The three classic view families, each with one structural source of truth (`contains` for content, `programUnits` + `goalPlacements` for program, `competencyCatalog` + `competencyRefs` for competency axes), complemented by the scope-specific goal tree and learner map.

### Goal tree and learner map {unnumbered=true}

*DE: Lernzielbaum und Lernkarte* — see [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Both displays use the same learning scope. The **goal tree** shows the structure down to individual goals. The **learner map** shows the immediate children of the open unit. Its arrows reflect sibling order and dependencies between the goals they contain.

### `phase` {unnumbered=true}

*DE: Phase* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

Compatibility metadata (`E`, `Q1`–`Q4`, …) used for badges, filtering, or provisional default assignments (`canonicalDefault`) while Land source evidence is absent. `phase` is explicitly **not** canonical graph semantics, substitutes for no source proof, and never implies parentage.

### `ALL` {unnumbered=true}

*DE: `ALL`-Platzhalter* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

A query-only sentinel meaning "do not restrict this dimension" during scope resolution. `ALL` must never be serialized as an applicability or placement value.
