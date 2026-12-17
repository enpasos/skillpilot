## Curricula, skill graphs, and provenance {#sec:curricula-and-provenance}

### Curriculum {unnumbered=true}

*DE: Curriculum, Lehrplan* — see [Whitepaper](repo:docs/whitepaper/whitepaper.en.md)

The external, authority-defined body of rules SkillPilot docks onto: a state syllabus, a module handbook, or a standard such as CEFR. The curriculum remains the **normative source**; SkillPilot does not create standards, it makes existing ones operational.

Not the same as the skill graph derived from it. In the quality dashboard, "Curriculum" is used more narrowly for one canonical skill landscape file.

### Skill graph {unnumbered=true}

*DE: Skill-Graph* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

A versioned, machine-readable model of a curriculum. `contains` groups related content. `requires` links a goal to the prior knowledge it needs. `after` orders sibling units. SkillPilot uses the graph and the learner’s progress to determine which goals are within reach in the current focus.

### Skill landscape {unnumbered=true}

*DE: Skill-Landschaft* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

One delimited, published instance of a skill graph: a single subject-and-school-type unit identified by a `landscapeId`, owned by champions, rated with a maturity level, and shipped as a release package. A skill landscape may be serialized into several locale files that share its ID.

Use *skill graph* when the point is the model, *skill landscape* when the point is **which** one.

### Canonical landscape {unnumbered=true}

*DE: kanonische Landschaft* — see [Canonical Gymnasium Rollout Policy](repo:docs/concept/skill-graph/canonical-gymnasium-rollout.md)

SkillPilot maintains a shared catalog for each subject and school type. It is to unite the content of all Länder, and each Land selects from it. Different Länder may teach the same goal in different years or courses. Applicability metadata (`applicability`) and composition views express these differences. The goal ID stays the same.

### Root curriculum and curriculum manifest {unnumbered=true}

*DE: Wurzelcurriculum, Curriculum-Manifest* — see [Levels of Personalization](repo:docs/concept/levels-of-personalization.md)

A root curriculum is a skill landscape that is selectable in the UI and valid for champion registration. The set of root curricula is declared explicitly in [curricula/curriculum_manifest.json](repo:curricula/curriculum_manifest.json); CI fails if the manifest and the computed set of roots disagree.

### Source snapshot {unnumbered=true}

*DE: Quellen-Snapshot* — see [Curriculum Quality](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md)

A captured, parseable extract of an official curriculum document, kept in the repository together with an official HTTP(S) link to the original. Coverage claims are only ever proven against the snapshots present in the repository.

### Source goal and source registry {unnumbered=true}

*DE: Originalziel, Source-Ziel; Source-Registry* — see [Curriculum Quality](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md)

A source goal is a learning objective as written in the original curriculum. The source registry records which source goals exist and how their **atomic source closure** maps onto canonical goals. Coverage is checked in both directions: every visible atomic goal needs source evidence, and every registered source goal must map completely into the view.

### `sourceRef` vs `resourceLinks` {unnumbered=true}

*DE: Herkunftsnachweis vs. Lernressourcen* — see [Source And Resource Links](repo:docs/concept/skill-graph/source-and-resource-links.md)

`sourceRef`, mappings, and provenance answer "Why does this goal exist?" Official curriculum references remain evidence, not optional study material.

The [Content Integration Architecture](repo:docs/concept/skill-graph/content-integration.md) puts optional external learning materials in separate packages that reference goal IDs; the learner selects packages independently of the curriculum. `resourceLinks` remains the compatibility field for existing resources and the separately governed SkillPilot-owned goal visualizations. Direct external didactic links in canonical goals are migration debt, not the target authoring model.

Learning material must never be smuggled in as provenance, and provenance is not a study link.

### Runtime package and ontology package {unnumbered=true}

*DE: Runtime-Paket, Ontologie-Paket* — see [Dual Curriculum Package Releases](repo:docs/concept/skill-graph/dual-curriculum-package-releases.md)

The two equivalent release artifacts of one curriculum release: a JSON runtime package consumed by the application, and an FWU-style ontology package for semantic interchange. Both are produced from the same reviewed release unit.

---

## Inside the skill graph {#sec:inside-skill-graph}

### Goal {unnumbered=true}

*DE: Lernziel* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

A node of the skill graph: a learnable, assessable competence, usually phrased as "Die lernende Person kann …". Every goal has a stable UUID `id`, a `title`, and a positive `weight`.

A year, semester, module, phase, or track is **not** a goal.

### Atomic goal {unnumbered=true}

*DE: atomares Lernziel* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

A goal with no `contains` children. Atomic goals are the assessable units: mastery is recorded on them, the frontier is computed over them, and in the target state all authored `requires` edges connect atomic goals.

The classification is derived from the graph structure, not authored. Stored classification metadata must agree with the derived one.

### Cluster goal {unnumbered=true}

*DE: Cluster-Ziel* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

A goal with at least one `contains` child. Clusters serve navigation, filtering, and aggregated progress. Their satisfaction is derived from their atomic descendants rather than recorded directly.

### Atomic basis {unnumbered=true}

*DE: atomare Basis* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

Written $\mathrm{Atoms}(g)$: the goal itself if it is atomic, otherwise its atomic `contains` descendants. It is the set whose mastery witnesses satisfaction of a cluster.

### `contains` {unnumbered=true}

*DE: enthält* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

The authored hierarchy relation $C$: $(p, c)$ means parent $p$ directly contains child $c$ in **content** terms. Its arrow points from parent to child. `contains` must be acyclic but allows multiple parents (polyhierarchy).

Ancestor/descendant relationships are derived through paths of one or more `contains` edges. `contains` is not a prerequisite and not a program placement.

### `requires` {unnumbered=true}

*DE: setzt voraus* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

`g requires p` means that a specific step in $g$ calls for prior knowledge $p$. The arrow points from the goal to its prerequisite. For example, calculating average speed from distance and time requires the ability to form a quotient. The frontier takes these needs into account according to the selected mode. A learner may also attempt an assessment directly.

In the target model, the acyclic relation $R$ connects only atomic goals. Assessments are endpoints of the learning sequence. If another prerequisite path already connects $g$ to $p$, the direct edge is redundant (G17). The task, solution and scoring rubric determine what passing an assessment demonstrates.

### Inherited prerequisites {unnumbered=true}

*DE: vererbte Voraussetzungen* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

Additional prerequisites derived from the `requires` of a goal's `contains` ancestors, excluding pairs already authored on the goal itself: $R_{\mathrm{inherited}} = R_{\mathrm{eff}} \setminus R$. With multiple parents, all ancestor paths contribute. Inheritance through containment is distinct from following a chain of prerequisites.

### Effective prerequisites {unnumbered=true}

*DE: effektive Voraussetzungen* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

The derived prerequisite relation $R_{\mathrm{eff}} = R \cup R_{\mathrm{inherited}}$, combining a goal's own `requires` with prerequisites inherited from its `contains` ancestors and expanded onto atomic basis goals ($R_{\mathrm{at}}$). In a fully atomic-authored prerequisite graph, authored and effective atomic prerequisites coincide.

### Prerequisite reachability {unnumbered=true}

*DE: Erreichbarkeit von Voraussetzungen* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

Goals connected by one or more edges of the specified prerequisite relation, written $R^+$ or $R_{\mathrm{at}}^+$. This transitive closure includes single edges and longer chains. A learning-flow view uses the inverse direction and labels it explicitly.

### Weight {unnumbered=true}

*DE: Gewicht* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md) and [AGENTS.md](repo:AGENTS.md)

A positive weight determines a goal’s contribution to progress. For a subject or cluster, each atomic goal counts once even if several paths lead to it.

### Goal ID and `shortKey` {unnumbered=true}

*DE: Lernziel-ID, Kurzschlüssel* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

`id` is the canonical UUID identity of a goal; it may be shown to learners and coaches and is not an access credential. `shortKey` is an optional stable ASCII identifier for exports, APIs, and cross-layer references; it is unique per logical landscape and never replaces `id`.

### Graph validity {unnumbered=true}

*DE: Graphgültigkeit* — see [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md)

Validation checks that goal IDs are unique, references resolve and `contains`, `requires` and effective atomic prerequisites are acyclic. Two rules govern prerequisite edges.

- **Local minimality** rules out restating a prerequisite that a goal already inherits from an ancestor.
- **Transitive minimality** rules out a direct edge when another path already implies the same prerequisite.

### Motivation anchor {unnumbered=true}

*DE: Motivationsanker* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

An orientation goal opens a course or a folder with a larger question of its own. Many courses today still have an opening for each unit. It uses a concrete question to show why the topic matters. All topic areas in the coach’s overview are part of what lies ahead. A learner’s curiosity can start the conversation without committing them to a direction. Route checks examine which goals connect to this opening.

### Terminal autonomy goal {unnumbered=true}

*DE: terminales Autonomieziel* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

An atomic goal at which the learner performs independently, typically an exam-mode exercise goal such as the atomic tasks under `Übungen Q2`. It closes a didactic route.

### Route coverage {unnumbered=true}

*DE: Routenabdeckung* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

The property that every route-relevant atomic goal lies on at least one prerequisite path from a motivation anchor to a terminal autonomy goal. The intended learning direction runs from orientation through understanding (and parallel memorization where needed) to independent application.

### Plan unit {unnumbered=true}

*DE: Planeinheit* — see [Learning Units](repo:docs/concept/skill-graph/learning-units.md) and [View Projection](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

A plan unit organizes content in the shared plan for a Land and a given program duration. Examples include a school year or a term such as Q1. Plan units can span subjects. Their order follows E1–E4. Placement alone confers no credit.

### Building block {unnumbered=true}

*DE: Baustein* — see [From Goal to Course](repo:docs/concept/skill-graph/learning-units.md#sec-building-blocks)

A building block teaches one idea and answers one question. It holds at most eight learning goals and ends with its own closing task, which assesses exactly these goals. A block needs another one if its closing task cannot be solved without the goals of that other block. Building blocks contain no further building blocks.

### Folder {unnumbered=true}

*DE: Ordner* — see [From Goal to Course](repo:docs/concept/skill-graph/learning-units.md#sec-folders)

A folder groups building blocks that answer a larger question together. It starts with an opening and ends with a connecting block. A shared topic alone makes no folder; it is an attribute of the blocks.

### Subject unit {unnumbered=true}

*DE: Fachliche Einheit* — see [Learning Units](repo:docs/concept/skill-graph/learning-units.md)

A subject unit groups goals around a question learners will be able to answer independently. Unit is the common term for building block, folder and course. A unit in the shared subject catalog holds together even when different Länder schedule it at different times. It may have goals of its own and child units. Its own goals are those that belong to none of its child units.

### Learning promise {unnumbered=true}

*DE: Lernversprechen* — see [Learning Units](repo:docs/concept/skill-graph/learning-units.md)

The learning promise (`promise`, `promiseEn`) names the new idea and what learners will be able to do with it independently. For example, “You can use the dot product to work out how far east you travel along a diagonal path and explain your answer.” In unit design, the **core** is what all learners should achieve. An **extension** adds a skill for a particular course. Learners with the intended prior knowledge should be able to solve the core tasks without the extension.

### `after` {unnumbered=true}

*DE: `after`* — see [Unit Ordering](repo:docs/concept/skill-graph/learning-unit-progression.md)

`U after V` puts the goals of V before those of U in the intended sequence. This applies to sibling units, including those at the top level. For units in separate modules, order the corresponding siblings under their nearest common ancestor. `after` leaves the frontier, learning scope, knowledge context and mastery unchanged.

### Backflow {unnumbered=true}

*DE: Rückgriff* — see [Unit Ordering](repo:docs/concept/skill-graph/learning-unit-progression.md)

A goal in an earlier unit or plan unit requires, directly or transitively, a goal placed in a later one. That violates E2/E3 (including preparation); display, learner map, and focus must never hide backflows.

### Preparation {unnumbered=true}

*DE: Vorbereitung* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

A learner may need a goal as preparation even when the selected view does not list it as a regular target. In the target model, its place in the sequence is where the learner first needs it. If a regular target needs to be introduced ahead of its official position, `reviewedPreparation` records the reason for the earlier placement. Its source assignment stays intact.

### Additional demand {unnumbered=true}

*DE: Zusatzbedarf* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Additional demand comprises all necessary prerequisites outside the selected targets, $L \setminus S$. If a Physics goal calls for one Mathematics skill, that skill and its prerequisites count. Other goals in the Mathematics unit enter the scope only if needed. Skills already mastered remain part of the learning basis.

### Carried in / placed in {unnumbered=true}

*DE: Geführt in / steht in* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

*Carried in* identifies where the official curriculum lists a goal (`officialSource`). *Placed in* identifies where the learner encounters it in the plan. A goal can appear in the official curriculum for two stages and have a single place in the combined learning sequence.

### Default assignment {unnumbered=true}

*DE: Standardzuordnung* — see [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Explicitly labeled provisional didactic assignment (`canonicalDefault`) derived from a canonical marker such as `dimensionTags.phase` while Land source evidence is absent. Replaces neither source evidence nor coverage checks and never overrides an authoritative view.

### Assessment gap {unnumbered=true}

*DE: Prüfungslücke* — see [Assessment evidence and recognition contract](repo:docs/concept/skill-graph/assessment-gated-completion.md)

A unit with its own assessment contract lacks the evidence required for one of its own content goals. For example, learners might be able to pass the assessment without using the skill. Closing the gap requires a suitable task, solution, scoring rubric and independent subject review (R1 and R2).
