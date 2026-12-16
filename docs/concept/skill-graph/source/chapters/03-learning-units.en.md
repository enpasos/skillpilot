## Declared Units: Structure, Order, and Evidence {#sec:learning-units}

**Applicable structure and recognition contract.** Completion Equation~@eqref{eq:unit-complete} and recognition before full completion remain in force. The separate proposal of 19 November appears in Section~@ref{sec:proposal-unit-completion} and in Section~@ref{sec:proposal-unit-assessment}. “Target model” here means confirmed target requirements. The Product Owner adopted the guided unit opening on 22 November.

A learning unit connects a learning promise to a coherent path through its goals. Design starts with a question learners will be able to answer on their own by the end. The flight of a ball illustrates [how learning progresses across mathematics and physics](repo:docs/concept/skill-graph/learning-unit-design-and-examples.md#sec-sga-ud-foundation).

Four questions connect the design of a subject to an individual learner’s experience.

:::table {cols="52mm,X"}
| Question | What determines the answer |
| --- | --- |
| What do I need to know already? | In the canonical graph, `requires` connects goals to their prerequisites, including those in other subjects. |
| How can I make sense of the topic? | Learning units bring related ideas together. `after` describes the intended sequence of sibling units. |
| What belongs to my course? | The view for the Land, programme and course specifies the regular targets and where they are taught. The Personal Curriculum adds the necessary preparation. |
| What can I do now? | Scope, focus and progress determine the frontier. In coach chat the learner chooses from it, or the backend chooses when AutoPilot is on. |
:::

:::principle {title="Cluster, Unit, Unit With Assessments"}
A **cluster** groups goals. A declared **unit** can be studied as one continuous block in the intended learning flow. A **unit with assessments** demonstrates independent application of its own content goals through its own assessments with reviewed coverage. An assessment-free unit can order goals and child units. Subjects serve as filters on the learning map.
:::

:::principle {title="Subject Units and Plan Units"}
A **subject unit** describes a conceptual step that can be shared across Länder. **Plan units** organise the selected subjects into stages, years and phases in the shared plan for a Land and duration model. The same subject requirements may arise at different times. In a resolved course the applicable view determines where learners encounter the unit.
:::

### Motivation and Distinct Domain Claims {#sec:unit-claims}

The **learning promise** names the new idea that makes a question answerable and what learners can do with it independently. In the target model each unit with assessments of its own has exactly one **motivation goal** of its own. This orientation goal opens the unit. The coach draws on the learning promise supplied by the backend and illustrates its purpose with a concrete situation. For the dot product, the coach might ask “Your path leads northeast. How far east does it take you?” The new idea is projection onto a direction. By the end, learners can use the dot product to find and explain that component.

Once the Personal Curriculum is set up, the entire learning journey must be possible in coach chat, including entry, practice, assessment, pausing and resuming. Learners who open the Cockpit see a scene, the guiding question, the topics and the learning promise. The learning map shows the current location in its header and the unit’s own motivation goal as the first node in reading order. It is labelled **Introduction** and connects to the first steps on the guided path. Opening a child unit shows its own introduction first. The opening is the first step on the guided path. Content goals, exercises and card practice follow personal completion or valid credit for this orientation. Opening a unit leaves the learner’s results intact. On return the saved progress and next step suffice. Section~@ref{sec:orientation} describes how the coach offers closure.

Learners can ask for a short review during the conversation. If the current unit has suitable flashcards, the coach can also offer them once a concept has been explored. The learner can practise the cards or carry on with their question. After practice the coach returns to the open question at the same learning goal. Learners who ask for an explanation get one in the conversation. Practice updates the card review schedule. A unit that expressly requires verified recall has a separate check for it.

A simplified example with two content goals shows how the graph represents a learning path. In Figure~@ref{fig:unit-entry-paths}, assessment $\nd{q}$ requires content goal $\nd{b}$, which requires $\nd{a}$, which in turn requires the opening $\nd{m}$. Each arrow points from a goal to its prerequisite. A learner following the intended order starts at $\nd{m}$ and works through $\nd{a}$ and $\nd{b}$ towards the assessment. The subject-matter coverage review establishes whether the tasks and their grading actually demonstrate application of $\nd{a}$ and $\nd{b}$.

::figure{id="fig:unit-entry-paths"}

**Proposed edge rule.** Every atomic goal the unit owns, apart from orientation goals, reaches its motivation goal along a prerequisite path. This also applies to exercises represented as own goals. The motivation goal requires no content goals. Direct references to it come from within its unit. Starting from the other prerequisites, a tool adds the desired connections and writes direct motivation edges only where no other path provides the connection. This lets the first content goal require both the opening and prior knowledge from a child unit or another subject. The complete graph must be acyclic and transitively minimal.

**Nested units.** A learner starting the parent and then descending into a child on the guided path encounters both openings in that order and keeps the parent as focus, with or without AutoPilot. When entering the child directly, its own opening explains the connection to the parent in one sentence, and the child becomes the focus. This adds no prerequisite between the two orientation goals. Pure groupings show their location and children. Assessments may be attempted directly. After leaving before submission, guided study resumes with the chosen unit’s outstanding opening.

The conceptual step defines the unit boundary. In the design, the **core** is the shared learning promise. An **extension** asks for an additional performance, such as deriving a method. The course determines whether it is compulsory. As a check, set the extension aside. Can learners still complete the core and its assessments with the intended prior knowledge? A missing step calls for a review of the promise, the preparation or the assessment.

At full rollout each content goal, including an experimental one, belongs as an own goal to a unit with motivation and assessments. Its assessments sit in its cluster and cover its own content goals under R1 to R5. A parent synthesis assessment can also require learners to combine content from several children. An aggregate without assessments of its own can connect its children through order alone. During rollout assessment-free units may also order content goals of their own.

Tasks and rubrics should reveal essential misconceptions. A learner who encounters a gap practises that skill. An equivalent task on a later attempt can show whether they can apply it in a new situation. Section~@ref{sec:exams} describes the rules for retakes. An **assessment gap** exists if coverage of a content goal lacks subject-matter evidence. Repair requires appropriate tasks, solutions and rubrics with independent review.

### Own Goals, Child Units, and Total Scope {#sec:unit-own-children}

All the atomic goals beneath a unit $U$'s cluster form its **total scope** $T(U)$. The units immediately below it form $\Children(U)$. Each atom in its scope that belongs to none of these child units is an **own goal** of $U$. These goals form $\Own(U)$. Direct child units and own goals together are the unit's **children**. An intervening cluster used purely for grouping is skipped when assigning goals to units.

:::equation {#eq:unit-targets}
T(U) = \Own(U) \cup \bigcup_{V \in \Children(U)} T(V).
:::

Total scope is non-empty. An aggregate may have no own goals when its children carry the scope. E1 makes each contained atom's smallest unit unique. Overlapping references create neither extra goals nor duplicate progress points. Goals and units without a parent unit are children of an imaginary root. In a full Land plan every goal lies inside one of the two stages; the nationwide canonical structure is no Land plan and may carry goals beside its top units.

#### Representation in the Unit Entry {#sec:unit-representation}

In a view the section forms the unit (Section~@ref{sec:view-declared-units}). In a course organised by its catalogue the cluster does (Section~@ref{sec:catalog-declared-units}). Goals and assessments keep their canonical identities. The table compares the older representation of the three subject units with the target model.

:::table {#tab:unit-representation caption="Unit entry under the compatibility contract and in the target model." cols="30mm,46mm,X"}
| Item | Contract 1.2 | Target model |
| --- | --- | --- |
| Subject unit | `programUnits`, kind `learningUnit`, `promise`, `promiseEn`, `revision` | Learning promise and revision on the view section or catalogue node. |
| Own goals and children | `goalPlacements` with `relation: own`, no `context`, and `parentUnitId` | Derived from the view structure or from `contains` and nested units. |
| Guided opening (22 November decision) | The three existing subject units already carry a learning promise. | A reference to exactly one own motivation goal per unit with assessments of its own. |
| Coverage reviews | `coverageReviews`, at most one per own assessment, bound to task and rubric hashes and a review record | Required for units with assessments. |
| Plan units | Stage-plan foundation under `v1.3`, without an activated Land plan | One shared plan per Land and duration model; views are derived excerpts. |
| Completion and results | No stored unit mastery | Still derived; no writing back to goals and no recognition from `after`. |
:::

**Implementation status.** The three subject units in [package contract 1.2](repo:contracts/curriculum-package/v1.2/README.md) use `learningUnitsV1`. E.1 and its free-fall child identify their own canonical orientation through `unit.orientationGoalId`, available from [unit material version 2](repo:contracts/unit-learning-material/v2/material.schema.json) on. Existing version 1 materials remain readable. The validator checks R1, R3 and unique assignment through `own`, among other requirements. The [stage-plan foundation](repo:contracts/curriculum-package/v1.3/README.md) is separate. Before a subject-wide anchor is replaced, the route checks must recognise unit openings within the relevant scope.

**Building blocks of the canonical course (decided, not built).** Under the product decision of 13 December 2026, the canonical catalogue for a subject contains the full set of building blocks organised by subject matter. Each Land selects and schedules the blocks for its course. The [course design of 16 December 2026](repo:docs/dev/kanonischer-kurs-konzept.md) explains how learners revisit a topic in stages over the years. Each stage forms a **building block**. It teaches one idea and has its own learning goals and closing task. The topic links the blocks through a shared attribute. The tree shows the learning sequence without an extra level for topics.

In “Data and chance”, learners first read frequencies from a two-by-two table. Later they use those frequencies to calculate conditional probabilities. A course can schedule the two building blocks separately. Each has exactly one place in the course. Learners acquire the prerequisite knowledge before they first need it, even across subjects.

Where a course distinguishes between a core and extensions, the core remains complete without the extensions. Its closing task and flashcards require only core goals. Each extension has its own task and flashcards. Necessary steps that a Land's syllabus leaves implicit stay on the path as preparation (`prerequisiteOnly`) without a separate assessment. `requires` lists only direct prerequisites, and `after` gives the recommended order among siblings.

Until the change takes effect, the runtime continues to read units under the rules of 3 December 2026 below. The earlier preparatory items F8 to F13 and K1 to K13 merge into this canonical unit rollout along coherent learning paths. Changing a goal listed in the frozen V9 registry ends the historical review transfer for that goal.

#### Nested Units in a Course {#sec:nested-course-units}

**Built on 30 November 2026.** A course whose own data place every atomic goal in exactly one learning unit (`learningUnitCoverage: "complete"`) may nest its units. A unit lies inside its parent at any depth: the unit its `parentUnitId` names, or, for a unit declared on a cluster, the nearest enclosing declared cluster. A parent owns goals of its own beside its child units. The learner map and the goal tree show a parent's own opening first, then its child units in their declared `order`, then its other own goals, such as integrating goals, the deck and the part exam. A parent's progress counts every atom of its total scope $T(U)$ (Equation~@eqref{eq:unit-targets}); no unit result is stored. A [learning-goal book](repo:docs/concept/skill-graph/learning-goal-book-and-evidence-review-pipeline.md#sec-sga-gb-bookmodel) built from such units has one chapter per unit at any depth, in the same declared order.

At the start, a course whose units own all its goals offers only its top-level units; every unit stays reachable as a navigation option. Guided descent and direct entry follow Section~@ref{sec:unit-claims}. A course may itself be one unit. The Linear Algebra course aligned with MIT 18.06 is one unit, declared on its root cluster, with the opening “Start Linear Algebra”. It contains U0 and Parts I to III, which contain U1 to U6b, U7 to U10 and U11 to U15. Its learner map opens directly on the course board, and the coach begins with this one opening before offering U0 and the three parts. Until the conversion to canonical catalog units (decision of 13 December 2026), the Gymnasium maps read the sections of the Land views as transitional units (rule of 3 December 2026).

#### Units Declared in a View {#sec:view-declared-units}

**Built on 30 November 2026 (composition view 1.4).** A structure node of a view becomes a learning unit through one object, `learningUnit` with `promise`, `promiseEn` and `revision`; the view root states `learningUnitCoverage`. Everything else is read from the view, so no fact is stored twice: the node's `id`, `label` and `labelEn`, the nearest declared ancestor as parent, the position among the declared siblings with the parent's `childOrder.after` projected onto them, the atomic targets under the node and under no deeper declared node as own goals, and the first child as the opening when it is the unit's one own orientation goal. Undeclared nodes and clusters in between only group. A preparation stands on the unit's board and counts there for cards and focus, but is no own goal. Four view rules hold: the parent of a declared node is declared and the topmost declared nodes are siblings; a unit has at most one own orientation goal, as its first child, and needs one once it has another own goal, under every stored extension choice; a goal is a target under at most one declared node; and the views of a subject and Land carry one format and agree on the nodes they share (declaration, labels, parent, opening, owning unit of a shared target, order), where placements are compared by their atomic goals and preparations; a family whose merged profiles would need part of a unit to stay elective inside a regular unit is refused. One projection turns a view into $\Own$, $\Children$ and the order of Section~@ref{sec:unit-progression}, and the unchanged unit validator runs on it per view, per merged pair of course profiles and per stored extension choice; R4 counts the view's targets. The learner map, the goal tree and the backend's unit access read the same projection. Package formats refuse such a view until a lossless transport exists ([contract](repo:contracts/composition-view/v1.4/README.md)). No view of the catalog declares units yet.

**Decided and built on 3 December 2026: every section is a unit.** In a view of any format, every structure node that holds a regular target below it is a learning unit, without any field. The paragraph above holds for it with "declared node" read as "section": the nearest section above is the parent, and the targets under the node and under no deeper section are its own goals. A `learningUnit` object only adds the promise and revision. `learningUnitCoverage` is computed for a view below format 1.4, which does not state it; in format 1.4 the published schema still requires the field, a stated `complete` stays a checked assurance, and a stated `partial` may come from the earlier model and stays as stated even when the derived coverage is complete. The opening is the unit's own orientation goal as first child, or the one a learning material binds; a unit without an opening is valid. Among the unit findings only a target under two units is an error; an invalid `learningUnit` declaration and a wrong or missing coverage statement of a 1.4 view fail as the unchanged schema and checks require, and the Linear Algebra course keeps all its rules hard. Every other unit finding is measured with a level and refuses no view: level 2 for a board whose order cannot be built (E2 to E4), a unit without a task, a unit above eight goals, a task outside every unit with goals, a family that places a shared goal or section differently and merged views that disagree; level 3 for a missing opening, R1, a missing English label, a missing promise and R3. Rule 1 holds by construction; rules 2 and 4 are such levels. The learner map draws each such board in the order of Section~@ref{sec:unit-progression}, and a board whose order has a cycle keeps its earlier order, as do the boards a learning plan, the stage plan or a learning material binds; a single atomic goal of an undeclared section is shown directly. A view whose derived coverage is complete qualifies for the learner map like a course that states it; Mathematics and Physics keep the map in every view. Package formats will export a view without its units (decided, not built).

**Decided and built on 3 December 2026: a task belongs to the unit of what it examines** (decided by Claude under the Product Owner's blanket approval and reported to him, reworked the same day after an independent review). A task examines the atomic goals of kind ordinary among the atomic goals it requires directly (its own requires and those of its catalog ancestors, a required cluster with its atoms) that are regular targets of a unit in the learner's tree; orientation goals, preparations, memory goals and other tasks do not count, and where course profiles are merged a goal that is a regular target in one of them is regular. An orientation goal opens a unit and is confirmed, not assessed: 27 Mathematics tasks named only the subject's opening and would have moved to the end of the Einführungsphase (correction of the same day). A task whose section holds an understanding goal, an atomic goal of kind ordinary or orientation, stays where the view puts it. Otherwise its unit is the lowest section that holds every goal it examines: if that unit lies above the task's section, the task stays in its labelled group and closes that unit; otherwise it moves to the end of that unit, after the unit's goals and child units, several moved tasks in the order in which the learner's tree listed them before the rule. A declared unit and a unit that a learning material binds take no moved task, because their cut and their opening are reviewed, and the rule passes over them to the next common section above; so the reviewed Hessian units E.1 to E.3 keep their cut. A task that examines no such goal, or whose goals lie under no common section, stays where it is and remains a level 2 finding. The rule shapes the tree the learner gets, after the merge of Grundkurs and Leistungskurs, the extension choice and every projection step, in the backend and in the Cockpit alike, and so the frontier, the goal tree, the learner map and the unit validator. It changes only the place of moved tasks (their parent and their order in the unit), never a prerequisite, a mastery result, a section or an ID; that place is runtime data that no authored field can carry, and an entry that requires a moved task still comes after it. A section the rule leaves without a goal stays in the learner's tree like any section without targets; the Cockpit does not show it and shows a focus on it on the nearest shown section above. No stored learner data is reinterpreted, except that a stored focus on such a section is read, for the frontier and the coach only, as the nearest section above that still holds a goal, without rewriting it; a plan captured before the rule keeps its goals, and a moved task in progress stays active. The view as authored, the trainer, the goal books, the packages and the view checks stay as they are.

**When would an assessment come too early?** Lower secondary students learn to describe forces. To solve the problem about a car rounding a bend, they also need centripetal force. The national Physics course introduces it in upper secondary school, so the task stays there. Before moving a task, SkillPilot checks whether the proposed unit would precede the explicit learning place of any directly required preparation. The check follows `after` links, including indirect links between ancestor sections. If the move would put the task first, it stays in its original section. The skills assessed remain unchanged.

**Decided on 3 December 2026: all subjects of the Gymnasium belong to phase 1, and a subject without a view takes its catalog clusters as units** (the Product Owner included every subject; the rule for a subject without a view was decided by Claude under his blanket approval and reported to him). Where no view exists for a subject the learner selected, in the learner's Land and stage, the learner gets the subject's catalog, and the catalog is the structure. A subject that only supplies prerequisites of a selected one gets no units: its prerequisites wait among the necessary foundations, as before. Every catalog cluster that holds a regular target below it is a learning unit, without any field: its goal ID is the unit's identity and focus, its title and English title are the unit's labels, the nearest cluster above is the parent unit, the atomic goals directly under it are its own goals, its own orientation goal as first child is its opening, and its board follows the order of Section~@ref{sec:unit-progression}, ties keeping the catalog order. A goal or cluster that the catalog places several times keeps one place: the lowest where one of its places lies below another, otherwise the first in catalog order, a depth-first walk from the subject's root. So no target lies under two units, and every target that the subject's root reaches lies in a unit. An atomic goal that no root of the catalog reaches has no unit, and the folder of necessary foundations, a presentation folder, gives none; the unit validator reports each such goal as a finding of level 2 (seven retired goals over the 20 catalogs on 3 December 2026). The rule that a task belongs to the unit of what it examines applies as in a view, the clusters being its sections; no cluster of this tree is a declared unit or one that a learning material binds, so none is passed over. Every unit finding has the level it has in a view; nothing is refused. A cluster left without a goal, by the one-place rule or by the task rule, stays in the learner's tree and is not shown; it selects no current goal and is not offered as a focus, a plan keeps the goals it captured on it, and a focus on it shows the nearest shown cluster above. Focus, plans and navigation read a cluster's containment in the learner's tree, not in the catalog's `contains`, so a task the rule moved to another unit leaves the focus of its old cluster. The rule changes no identity, prerequisite or mastery result and no catalog file; a view, the course Linear Algebra, the goal books and the packages stay as they are. It is built in the app (the learner's tree, the learner map and the unit validator, where the legacy phase hints of the tree never prune such a catalog) and in the backend (focus, navigation, plans, card scope and the coach read its units); both count the same units and task places.

#### Units Declared on a Catalog Cluster {#sec:catalog-declared-units}

**Decided on 1 December 2026, readers built in step S1, the Linear Algebra course converted in step S2.** A course unit is declared on its catalog cluster, the way a view declares a unit on a structure node: the cluster goal carries `learningUnit` with `promise`, `promiseEn`, `revision` and, optionally, `after` with the goal IDs of sibling unit clusters (B9: order only; a present empty list is refused). The cluster's goal ID is the unit's only ID, for the focus and the card scope alike. Everything else is read from the catalog: the cluster's `title` and `titleEn` as the unit's name with its number, the nearest enclosing declared cluster as parent, the position among the declared siblings in `contains` order together with `after`, the atomic goals under the cluster and under no deeper declared cluster as own goals in `contains` order, and the first child as the opening when it is the unit's one own orientation goal. Three rules hold: a declared cluster stands in at most one `contains` and, inside a unit, under a declared parent; the opening rule of views; and every path from a declared cluster to a goal reaches the same owning unit. One projection turns the catalog into $\Own$, $\Children$ and the order of Section~@ref{sec:unit-progression}; the unchanged unit validator, the learner map, the goal tree, the goal book and the backend read it. The Linear Algebra course declares its 21 units on its clusters; the map, the goal book and the backend give the boards, chapters and units they gave in the old form, with the clusters' titles as names. The form with `programUnits` and `goalPlacements` stays readable only for the three Gymnasium catalog units until step S3 converts them to `learningUnit` declarations on canonical catalog clusters (under the decision of 13 December 2026, superseding the move into the Hessian views planned on 1 December); the validator refuses every other declaration in that form. The computed focus and card-scope IDs that the backend gave the 21 units of the Linear Algebra course from 27 November to 1 December 2026 are translated by a frozen table without an expiry date, so stored foci, plan blocks, issued card checks and learner backups stay valid; only cluster IDs are written. Package formats refuse the field until a lossless transport exists ([concept](repo:docs/dev/course-units-on-clusters-concept-2026-12-01.md)). Reviewed coverage (R2) and planning releases are not regulated for such a unit yet.

### Completion Without Additional Stored Unit Mastery {#sec:unit-completion}

The full unit is complete exactly when its own goals are satisfied and all required child units are complete:

:::equation {#eq:unit-complete}
\Complete(U) \iff \bigl(\Own(U) \subseteq \Meff\bigr) \;\land\; \bigwedge_{V \in \Children(U)} \Complete(V).
:::

Figure~@ref{fig:unit-entry-paths} illustrates the distinction between a **required portion** and a **whole unit**. Suppose a physics goal needs only $\nd{a}$ from this mathematics unit. The introduction $\nd{m}$ and the external prerequisite $\nd{p}$ then also enter the Personal Curriculum. Once both and $\nd{a}$ are satisfied, this part of the mathematical preparation is complete. Completing the mathematics unit also requires $\nd{b}$ and assessment $\nd{q}$.

A course can require regular assessment of a goal or use it solely as preparation (Section~@ref{sec:projection-roles}). Needing it for another subject brings in neither the entire unit nor its assessment automatically. The coach can explain the purpose of that preparation in terms of the next task.

Figure~@ref{fig:recursive-unit} shows two learner states in mechanics. In the first, kinematics and dynamics are complete and the shared synthesis assessment is open. In the second, the synthesis assessment is passed while assessments and card recall in the child units remain open. In both cases the mechanics unit as a whole is still open. Its status follows from the goal outcomes.

::figure{id="fig:recursive-unit"}

#### Proposal of 19 November: representative unit completion {#sec:proposal-unit-completion}

**Proposal not yet adopted.** A declared subject unit could demonstrate a bounded learning promise at a named level through representative final performances. This differs from complete atomic satisfaction under applicable Equation~@eqref{eq:unit-complete}. Required work on this route would end without recording skipped individual activities as performed. Existing atomic learning assignments retain their scope.

The proposed contract binds identity, learning promise, level, revision $\rho$, own required evidence $\operatorname{OwnEvidence}(U,\rho)$ and required children $\Children_{\mathrm{req}}(U,\rho)$. **Only for this proposal**:

:::equation {#eq:unit-complete-proposal}
\begin{aligned}
\Complete(U,\rho) \iff {}& \operatorname{Valid}(U,\rho)\land\operatorname{OwnEvidence}(U,\rho)\\
&\land\!\bigwedge_{V\in\Children_{\mathrm{req}}(U,\rho)}\Complete(V,\rho_V).
\end{aligned}
:::

In the proposal, $\operatorname{Valid}$ requires an expressly declared, subject-approved contract with real obligations; an empty list is insufficient. $\rho_V$ binds the child's revision. Pure aggregates can bundle real required children. Without an approved direct assessment route, scheduled individual obligations remain necessary. Every independent required exam needs its own valid pass; expressly declared practical or recall obligations apply on both routes. Performing an experiment is no general extra obligation for every unit. Where an individual atom's claim requires own performance, however, neither dialogue nor assessment can evidence that whole atom solely through analysis of supplied data.

In the Hessian E.1 pilot, passing all four parts A–D of the selected version completes the unit assignment. Credit for an individual goal depends on the evidence reviewed for the responsible unit. For example, A and D both appear under “Free fall of heavy balls”. Only D with the appropriate binding can release accelerated motion for planning. Section~@ref{sec:proposal-unit-assessment} distinguishes this pilot rule from the general proposal.


### Recognition Before Overall Completion {#sec:unit-early-recognition}

Before the whole unit is complete, a content goal of its own can already count as independently applied and its motivation goal as a completed opening. The valid contract of the responsible unit determines this (Section~@ref{sec:assessment}). A child therefore retains recognition of its goals while the parent synthesis assessment is still open.

Figure~@ref{fig:orientation-outcome} shows how an open assessment or memory goal affects this inference. Section~@ref{sec:global-effect} specifies the binding to a contract revision.

### `after`, Atomic Demand, and Rules E1 to E4 {#sec:unit-progression}

**What must the learner already be able to do?** For a subject prerequisite expressed by `requires`, identify the specific action at the dependent goal that needs it. An existing path covering that need suffices. A synthesis assessment may require content from its child units. Their assessment results count as independent obligations for overall completion.

**What should come first?** `U after V` places all atoms of U after all atoms of V in the intended learning flow. This order connects sibling units, including children of the imaginary root. For goals in different course modules, inspect the two relevant children of their lowest common ancestor. Declare the necessary sibling order there only if the existing order does not already imply it. A later opening can recall a familiar idea. That reference alone creates no edge.

:::table {#tab:unit-ordering caption="Binding ordering rules; each structure is checked separately." cols="14mm,X"}
| Rule | Requirement |
| --- | --- |
| E1 Tree | Units are nested or share no atoms; each contained goal has at most one smallest unit. In the full Land plan every goal has exactly one learning placement. R4 expresses this uniqueness in local assessment-contract terms. |
| E2 Learnable in one block | An ordering of all atoms exists that respects every direct and transitive demand and every `after`, with each unit forming one continuous block. |
| E3 Complete | If a requires b, inspect their smallest common unit, or the imaginary root. If a and b lie in two different child units there, the child of a must lie after the child of b through the declared `after` closure. If at least one child is an own atom, demand itself orders it. |
| E4 Sparse | Among the children of the same unit, no declared `after` follows already from the other `after` declarations there. Canonical and Land structures are checked separately. |
:::

For E2, inspect the children of each unit, including the children of the imaginary root. Child $X$ depends on child $Y$ if $X$ declares `after` $Y$ or an atom in $X$ requires one in $Y$. This graph must be acyclic at every level; Section~@ref{sec:declared-unit-order} states it as the order of a board. To see why this is a separate check, take $a\to b\to c$. The learning order is $c,b,a$. If $a$ and $c$ belong to one unit and $b$ to another, learners must leave the first unit and return to it later. The grouping then needs subject review.

E3 checks the order against the goals’ actual prerequisites. E4 checks each hierarchy separately for redundant ordering. A subject order can still be needed even when two years already follow the same order in a Land plan. Minimality of atomic prerequisites has its own check (G17).

:::principle {title="Selection Among Reachable Goals"}
`after` orders suggestions among already reachable goals. Explicit learner choice and the dated learning plan retain priority. Focus rules and direct assessment access continue to apply. B9 thereby supersedes the former access profile `GD-U14` with `Open` and `Cleared`.
:::

#### The Order of a Board {#sec:declared-unit-order}

A **board** is a unit $P$ with its children $N(P)=\Children(P)\cup\Own(P)$ (Section~@ref{sec:unit-own-children}); the children of the imaginary root form a board too. $T(n)$ is the set of atoms beneath a child $n$, with $T(g)=\{g\}$ for an own goal $g$. Four relations on $N(P)$ generate the order of the board:

:::equation {#eq:board-order}
\begin{aligned}
D_P &= \{(m,n)\mid m\neq n,\ \exists a\in T(n),\,b\in T(m):(a,b)\in\Rat\},\\
A_P &= \{(m,n)\mid n\ \mathrm{after}\ m\},\\
S_P &= \{o\}\times\bigl(N(P)\setminus\{o\}\bigr),\\
Z(P) &= \{g\in\Own(P)\setminus\{o\}\mid \nexists c\in\Children(P):(g,c)\in(A_P\cup D_P)^{+}\},\\
C_P &= \Children(P)\times Z(P),\\
{\le_P} &= (A_P\cup D_P\cup S_P\cup C_P)^{*},\\
H_P &= \{(m,n)\mid m<_P n,\ \nexists k: m<_P k<_P n\}.
\end{aligned}
:::

$D_P$ is the **lifted demand**: a requirement between goals of two different children counts between these children. $A_P$ is the **declared order**, authored between child units only. $S_P$ puts the unit's own opening $o$ first as a rule, without demand; it is empty unless the unit has exactly one own opening. $Z(P)$ holds the **closing goals**: the own goals, other than the opening, that no child unit follows through declared order and demand. $C_P$ puts every child unit before them, again as a rule. $X^{*}$ is the reflexive and transitive closure. $\le_P$ is the **board order**. Its Hasse diagram $H_P$ is the **modelled order**: the pairs with nothing between them. The order of an own goal is derived, and no field stores it.

The rules read as follows on a board. E2 holds when $A_P\cup D_P\cup S_P\cup C_P$ has no cycle; $\le_P$ is then a partial order. $C_P$ closes no cycle of its own, because a goal that a child unit needs is no closing goal. E3 holds when demand between two child units follows from the declared order alone. E4 holds when no pair of $A_P$ follows from the others. A pair that follows from a longer path is neither declared nor drawn: exactly $H_P$ is modelled. Direct requirements suffice for $D_P$. Where every board is acyclic, a chain of requirements between two goals of $T(P)$ stays inside $T(P)$, since a goal outside would close a cycle on the board where the chain leaves and returns. Demand lifted from $\Rat^{+}$ therefore already lies in $\le_P$.

**Example of demand.** On the board of Part I of the Linear Algebra course, let A be U3, C be U5 and B the integrating goal “Solve through an invertible factor without multiplying out”, an own goal of the part. C comes after A through the declared steps from U3 to U4 and from U4 to U5. B requires a goal of A and a goal of C, so B comes after A and after C. Because A already precedes C, “B after A” follows from the path through C. Of these two only “B after C” would be modelled. B is also a closing goal of the part, and U6 and U6b come after U5. So B hangs on the last unit U6b, and “B after C” follows too.

**Example of the closing rule.** On the board of Part II the goal “Measure areas and volumes with the orthogonal vectors of Gram–Schmidt” requires a goal of U8 and a goal of U9 “Determinants”, and no goal of the last unit U10. Demand alone would hang it on U9, which would then have two arrows. As a closing goal it comes after every unit of the part. It hangs on U10, “after U9” follows from the declared step from U9 to U10, and exactly one arrow leaves U9.

**Built for course units on 30 November 2026.** A learning unit in `programUnits` may list the sibling units it comes `after`: units with the same `parentUnitId`, or both at the top level. The unit validator rejects unknown, self, duplicate, non-sibling, cyclic and transitively redundant entries and an `order` that is not a topological order of `after` (`LU-ORDER`). On every board of a landscape with learning units, also among its top-level units, it reports each cycle of declared order, lifted demand, opening rule and closing rule with a `requires` that lies on it (`LU-E2`). Where a set of siblings declares `after`, it also rejects demand between them that runs against the order or that the order does not cover (`LU-E3`). A set of siblings without `after` is not yet checked against E3. The learning-goal book refuses an `after` that names no sibling or contradicts `order` (`GBU-010`), and a page order that is not a linear extension of $\le_P$ on every board (`GBU-011`). One function derives $D_P$, $\le_P$ and $H_P$ for the validator, the book and the learner map ([source](repo:app/src/utils/boardOrder.ts)). B9 holds: `after` changes neither frontier, mastery nor access. Composition views express the same concept as `structure.childOrder.after` pairs of direct structure children ([schema](repo:contracts/composition-view/v1.2/composition-view.schema.json)). Package contract 1.2 does not carry `after` yet, so a 1.2 package build of a landscape with `after` fails closed until a later package version adds the field.

An `after` without demand between its two units needs a didactic reason, such as the order of the lectures or the course plan, recorded in a quality card. The Linear Algebra course declares 16 steps: three among U0 and the parts, six in Part I, three in Part II and four in Part III. Three steps carry no direct demand: U3 to U4 and U11 to U12 follow the lectures, U14 to U15 the course plan. The [Part I card](repo:curricula/US/MIT_OCW/18.06-aligned/part-1-quality.md) justifies each of its steps. All 21 boards of the course are acyclic, and the learner map draws $H_P$ on each of them (Section~@ref{sec:goal-tree-learner-map}). For the Gymnasium the rule runs as a report only (`report:board-order`). On 30 November 2026 it names, on the maps of the 20 Hessian views, 16 implied arrows in Mathematics and 204 in Physics, 407 and 221 steps of the closing rule that have no arrow, one cycle and nine demands between units that the declared order does not cover.

#### “Unit by unit” learning mode. {#sec:unit-by-unit}

When suggesting the next goal, the “unit by unit” mode considers only reachable goals. Three terms describe which of these to offer first.

- A child is **done** once all its atomic goals in the Personal Curriculum $L$ are effectively mastered. For a child unit $V$ this means $T(V)\cap L\subseteq\Meff$. Any outstanding assessments and card recalls within that portion count.
- A unit is **started** when at least one goal in this portion is satisfied and at least one remains open.
- An open child is **up next** once its predecessors among its siblings are done. Declared `after` relations and atomic prerequisites crossing between children determine these predecessors.

Selection starts at the imaginary root. At each level it considers children with at least one reachable goal, in the following order:

1. an open child unit that is both **up next** and already **started** (finish an already started unit coherently);
2. otherwise an open child (child unit or own atom) that is **up next**;
3. otherwise an open **started** child unit (when prior skipping left a predecessor open);
4. otherwise any child still containing a reachable frontier goal.

When the selected child is a unit, selection continues inside it by the same rule until it reaches an atomic goal.

For this learning mode, the proposal is to recommend the opening of the unit that is up next when the learner starts it. Section~@ref{sec:orientation} describes entry with a narrower focus, deliberate direct assessment selection or no prior progress. Implementation of the “unit by unit” learning mode is pending.

In a complete Land plan the two units at the root are lower and upper secondary education, in that order. If an atom from the later stage is already required in the earlier one, the dependency needs subject review and the preparation must be placed appropriately. Parent units are ordered first. Each subject leaf unit must then be shown to fit entirely within one plan unit in each of the 16 Länder. The children of a larger unit may span several plan units. In that case the larger unit appears as a whole only in the nationwide subject view. Appendix~@ref{sec:implementation} records progress in enforcing these rules.

:::sources
[Units and their wiring](repo:docs/concept/skill-graph/learning-unit-wiring-concept-2026-11-14.md), [Unit motivation proposal](repo:docs/concept/skill-graph/learning-unit-motivation-concept-2026-11-17.md), [Stage decisions and handover](repo:docs/dev/stage-plan-units-handover-2026-11-15.md), [Stage-plan foundation](repo:contracts/curriculum-package/v1.3/README.md), [Recognition and global completion](repo:docs/concept/skill-graph/assessment-gated-completion.md).
:::
