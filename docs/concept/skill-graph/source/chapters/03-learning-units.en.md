## From Goal to Course: Building Blocks, Folders, and Order {#sec:learning-units}

A course should make sense as a whole. A list of learning goals does not achieve that. Learners need manageable sections, each of which leaves them able to do something new on their own, and a path on which every section builds on what they already know. SkillPilot therefore builds a course from four things.

:::table {#tab:course-levels caption="From goal to course, with examples from Linear Algebra." cols="22mm,X,58mm"}
| Element | What it does | Example |
| --- | --- | --- |
| Learning goal | A single ability that can be assessed on its own. | “Interpret the column picture” |
| Building block | One idea that answers one question. It comprises at most eight learning goals and ends with its own closing task. | “Row picture, column picture and matrix form”: why can the same system be read as an intersection of lines and as a combination of columns? |
| Folder | A larger question that only several blocks answer together. It starts with an opening and ends with a connecting block. | “Linear systems and the four subspaces”: which right-hand sides have a solution, and what do all solutions look like? |
| Course | The whole path with one shared opening. | “Linear Algebra” |
:::

#### What a Building Block Is {#sec:building-blocks}

A **building block** teaches one idea that can be stated in a single sentence. Within it, a learning goal removes one obstacle or supplies one tool. A learner who reaches a goal has mastered that one step. A learner who completes the block can solve an unfamiliar problem about its question alone.

The **closing task** shows this. It examines exactly the learning goals of its block and covers them under rules R1 to R5 (Section~@ref{sec:why-graph-not-enough}). One part of the task reverses the direction of the question, for example from the result back to the starting point. Another presents a finished approach for learners to interpret and judge. Repeating a practised procedure is therefore not enough.

A **topic** returns over the years and becomes more demanding. In “Data and chance”, learners first read frequencies from a two-by-two table. Later they use them to calculate conditional probabilities. These are two blocks, each with its own place in the course. The topic links them as a shared attribute and forms no level in the tree.

#### When One Block Needs Another {#sec:block-dependencies}

Block B needs block A if the closing task of B cannot be solved without A. The learning goals show this: a goal in B then requires a goal in A. On the map a single arrow combines all such requirements. Figure~@ref{fig:building-blocks} shows two of them. To eliminate a system to triangular form, learners must first be able to write it as $A\mathbf{x}=\mathbf{b}$. To classify its solutions, they draw on the column picture.

::figure{id="fig:building-blocks"}

General abilities such as reasoning, representing and evaluating grow in every block. They justify no arrow between blocks, otherwise everything would soon depend on everything else. An order that is merely convenient is no prerequisite either. That is what `after` is for (Section~@ref{sec:unit-progression}).

#### When a Folder Is Justified {#sec:folders}

A **folder** groups blocks that answer a larger question together. Its last block connects the others: the closing task of that block calls for several ideas of the folder at once. Without the shared question or the connecting block, the blocks stand directly one level higher.

Stages, grades and semesters only order time. They need neither a question of their own nor an opening. The course and every folder have an opening. A building block starts directly with its first learning goal.

#### One Canonical Course, Many Land Courses {#sec:canonical-course}

Every school subject is cut into blocks once. The **canonical course** contains every block that any Land needs, in an order in which the blocks can actually be learned. A Land selects from it and decides when each block is taught. Learners who name no Land follow the canonical course with its own timeline for G9.

:::table {cols="40mm,X"}
| Part of the course | Structure in mathematics and physics |
| --- | --- |
| Lower secondary (Sek I) | One shared path for everyone, without course labels and without a distinction between core and additions. |
| Einführungsphase | Both semesters are shared. |
| Qualifikationsphase | From Q1 the course is Grundkurs (GK) or Leistungskurs (LK). The LK includes the GK and adds blocks of its own. |
| Topics of individual Länder | Extensions beside the shared path, without a fixed semester. A Land that requires them sets their time. |
| Final semester | No new material: review, unfamiliar problems and full Abitur papers. |
:::

The GK contains every basic-level requirement of the national educational standards and justified additions, in mathematics for example both matrices and vector geometry. It remains complete without any extension. As a check, set the extension aside in the design. Can learners still complete the core, its closing task and its flashcards with the intended prior knowledge? A missing step belongs in the core. Each extension has its own task and its own flashcards.

Necessary knowledge comes before its first use, even across subjects. If a Land's syllabus leaves a necessary step implicit, it stays on the path as a preparation (`prerequisiteOnly`) without an assessment of its own. The flight of a ball illustrates [how learning progresses across mathematics and physics](repo:docs/concept/skill-graph/learning-unit-design-and-examples.md#sec-sga-ud-foundation).

#### Blocks, Folders, and Courses Are Units {#sec:blocks-are-units}

The rules in the following sections speak of **units**. A building block is a unit without child units. Folders and courses are units that contain other units. The same holds for all of them: every learning goal has exactly one place, completion is calculated from the goals, and the order must not form a cycle. One set of rules therefore suffices, for a school subject as well as for a university course.

Selection and progress add the individual learner. Four questions lead from the design of the course to the next step.

:::table {cols="52mm,X"}
| Question | What determines the answer |
| --- | --- |
| What do I need to know already? | In the canonical graph, `requires` connects goals to their prerequisites, including those in other subjects. |
| How can I make sense of the topic? | Building blocks bring related ideas together. `after` describes the intended sequence of siblings. |
| What belongs to my course? | The view for the Land, programme and course specifies the regular targets and where they are taught. The Personal Curriculum adds the necessary preparation. |
| What can I do now? | Scope, focus and progress determine the frontier. In coach chat the learner chooses from it, or the backend chooses when AutoPilot is on. |
:::

Two related terms mean something else. A **cluster** groups goals in the catalog and by itself says nothing about the learning path. A **plan unit** divides the shared plan of a Land and duration model into stages, years and phases. The same block may be taught there at a different time depending on the Land. The [foundation for such plans](repo:contracts/curriculum-package/v1.3/README.md) exists, and none is active yet. Subjects serve as filters on the learning map.

:::principle {title="What the app contains today"}
The cut into building blocks is the target. Today the app reads every section of a Land view as a unit and, where no view exists, every cluster of the catalog (Section~@ref{sec:unit-representation}). Such units may hold more than eight learning goals, lack a closing task or have an opening that a building block does not need. The conversion changes their cut. The rules on place, completion and order already apply, and learner results are preserved.
:::

### Motivation and Distinct Domain Claims {#sec:unit-claims}

The **learning promise** names the new idea that makes a question answerable and what learners can do with it independently. For the course and for every folder, exactly one **motivation goal** of its own opens the path. A building block needs none, because its question stands at the start of its first goal. The coach draws on the learning promise supplied by the backend and illustrates its purpose with a concrete situation. For the dot product, the coach might ask “Your path leads northeast. How far east does it take you?” The new idea is projection onto a direction. By the end, learners can use the dot product to find and explain that component.

Once the Personal Curriculum is set up, the entire learning journey must be possible in coach chat, including entry, practice, assessment, pausing and resuming. Learners who open the Cockpit see a scene, the guiding question, the topics and the learning promise. The learning map shows the current location in its header and the unit’s own motivation goal as the first node in reading order. It is labelled **Introduction** and connects to the first steps on the guided path. If a unit has an opening, it is the first step on the guided path. Content goals, exercises and card practice follow personal completion or valid credit for this orientation. Opening a unit leaves the learner’s results intact. On return the saved progress and next step suffice. Section~@ref{sec:orientation} describes how the coach offers closure.

Learners can ask for a short review during the conversation. If the current unit has suitable flashcards, the coach can also offer them once a concept has been explored. The learner can practise the cards or carry on with their question. After practice the coach returns to the open question at the same learning goal. Learners who ask for an explanation get one in the conversation. Practice updates the card review schedule. A unit that expressly requires verified recall has a separate check for it.

A simplified unit with an opening and two content goals shows how the graph represents such a path. In Figure~@ref{fig:unit-entry-paths}, assessment $\nd{q}$ requires content goal $\nd{b}$, which requires $\nd{a}$, which in turn requires the opening $\nd{m}$. Each arrow points from a goal to its prerequisite. A learner following the intended order starts at $\nd{m}$ and works through $\nd{a}$ and $\nd{b}$ towards the assessment. The subject-matter coverage review establishes whether the tasks and their grading actually demonstrate application of $\nd{a}$ and $\nd{b}$.

::figure{id="fig:unit-entry-paths"}

**Proposed edge rule.** In a unit with an opening, every atomic goal the unit owns, apart from orientation goals, reaches this opening along a prerequisite path. This also applies to exercises represented as own goals. The opening requires no content goals. Direct references to it come from within its unit. Starting from the other prerequisites, a tool adds the desired connections and writes direct edges to the opening only where no other path provides the connection. This lets the first content goal require both the opening and prior knowledge from a child unit or another subject. The complete graph must be acyclic and transitively minimal.

**Guided descent and direct entry.** A learner who starts the parent and then descends into a child on the guided path keeps the parent as focus, with or without AutoPilot. If the child has an opening too, it follows the opening of the parent. On direct entry the child becomes the focus, and its own opening explains the connection to the parent in one sentence. This adds no prerequisite between the two motivation goals. Pure groupings show their location and children. Assessments may be attempted directly. After leaving before submission, guided study resumes with the chosen unit’s outstanding opening.

Tasks and rubrics should reveal essential misconceptions. A learner who encounters a gap practises that skill. An equivalent task on a later attempt can show whether they can apply it in a new situation. Section~@ref{sec:exams} describes the rules for retakes. An **assessment gap** exists if coverage of a content goal lacks subject-matter evidence. Repair requires appropriate tasks, solutions and rubrics with independent review.

### Own Goals, Child Units, and Total Scope {#sec:unit-own-children}

All the atomic goals that lie in a unit $U$ form its **total scope** $T(U)$. The units immediately below it form $\Children(U)$. Each atom in its scope that belongs to none of these child units is an **own goal** of $U$. These goals form $\Own(U)$. Direct child units and own goals together are the unit's **children**. In a building block all goals are own goals. A cluster used purely for grouping is skipped when assigning goals to units.

:::equation {#eq:unit-targets}
T(U) = \Own(U) \cup \bigcup_{V \in \Children(U)} T(V).
:::

Total scope is non-empty. A folder or course may have no own goals when its children carry the scope. E1 makes each contained atom's smallest unit unique. Overlapping references create neither extra goals nor duplicate progress points. Goals and units without a parent unit are children of an imaginary root. In a full Land plan every goal lies inside one of the two stages; the nationwide canonical structure is no Land plan and may carry goals beside its top units.

#### How the App Recognises a Unit {#sec:unit-representation}

A unit stands where the course is structured. No separate register of units is needed. Goals and assessments keep their canonical identities everywhere.

:::table {#tab:unit-representation caption="Where units stand and how they are recognised." cols="44mm,X,38mm"}
| Structure | What counts as a unit | Identifier |
| --- | --- | --- |
| View of a Land or course | Every section that holds a regular target below it (Section~@ref{sec:view-declared-units}). | Section ID |
| Catalog of a school subject, where no view exists for the Land and stage | Every cluster that holds a regular target below it (Section~@ref{sec:catalog-units-by-rule}). | Goal ID of the cluster |
| Catalog of an independent course | Every cluster with a `learningUnit` declaration (Section~@ref{sec:catalog-declared-units}). | Goal ID of the cluster |
:::

Everything else follows from the structure. The title of the section or cluster is the name of the unit. The nearest unit above is the parent. Atomic goals that lie in no deeper unit are own goals. The opening is the unit's own orientation goal as first child or the goal that a learning material binds for this purpose. A unit without an opening is valid. A `learningUnit` object with `promise`, `promiseEn` and `revision` adds the learning promise and the edition. A preparation stands on the board of its unit and counts there for cards and focus, but is no own goal. Completion of a unit is never stored (Section~@ref{sec:unit-completion}).

Three older Gymnasium subject units are still described in the earlier form with `programUnits` and `goalPlacements` ([package contract 1.2](repo:contracts/curriculum-package/v1.2/README.md)). They carry coverage reviews bound to tasks, rubrics and the review record. A unit with assessments needs such reviews in the new form as well; how they are bound there remains to be settled. [Learning materials](repo:contracts/unit-learning-material/v2/material.schema.json) from version 2 on name the opening of their unit in `unit.orientationGoalId`, and version 1 remains readable. Before such an opening replaces the shared opening of a subject, the route checks must recognise it within the relevant scope.

#### Nested Units in a Course {#sec:nested-course-units}

A course whose own data place every atomic goal in exactly one unit (`learningUnitCoverage: "complete"`) may nest its units at any depth. For a parent, the learner map and the goal tree show its own opening first, then its child units in their declared `order`, then its other own goals, such as integrating goals, the deck and the part exam. A parent's progress counts every atom of its total scope $T(U)$ (Equation~@eqref{eq:unit-targets}). A [learning-goal book](repo:docs/concept/skill-graph/learning-goal-book-and-evidence-review-pipeline.md#sec-sga-gb-bookmodel) has one page per unit in the same order.

At the start, such a course offers only its top-level units; every unit stays reachable as a navigation option. A course may itself be one unit. The Linear Algebra course aligned with MIT 18.06 is one unit, declared on its root cluster, with the opening “Start Linear Algebra”. Its learner map opens directly on the course board. The coach begins with this one opening before offering the vector arithmetic refresher and the three parts. Each part has an opening of its own, and its building blocks have none.

#### Units of a View {#sec:view-declared-units}

In a view, every section that holds a regular target below it is a unit. This needs no entry. One projection turns the view into $\Own$, $\Children$ and the order of Section~@ref{sec:unit-progression}. The learner map, the goal tree, the unit validator and the backend read the same projection, per view, per merged pair of course profiles and per stored extension choice. A view whose units cover all regular targets qualifies for the learner map; Mathematics and Physics have the map in every view.

From [view format 1.4](repo:contracts/composition-view/v1.4/README.md) on, a view may declare units explicitly and state their coverage at its root. Four additional rules hold for declared nodes:

1. The parent of a declared node is declared, and the topmost declared nodes are siblings.
2. A unit has at most one own orientation goal, as its first child. It needs one once it has another own goal, under every stored extension choice.
3. A goal is a regular target under at most one declared node.
4. The views of a subject and Land carry one format and agree on the nodes they share. A family whose merged profiles would need part of a regular unit to stay elective is refused.

Rule 2 does not yet fit building blocks, which do without an opening. It has to be adapted before they are introduced.

A target under two units is an error. An invalid `learningUnit` declaration and a coverage statement that is wrong, or missing in format 1.4, fail as well. No other finding refuses a view. The others are measured at two levels and show how far a cut is from the target:

:::table {cols="22mm,X"}
| Level | Findings |
| --- | --- |
| Level 2 | The board cannot be ordered (E2 to E4). A unit has no task or more than eight goals. A task lies outside every unit with goals. Related views place a shared goal or section differently. |
| Level 3 | An opening, the English label or the learning promise is missing. R1 or R3 is not satisfied. |
:::

The learner map draws each board in its order. If the order contains a cycle, the earlier arrangement stays, as it does for boards bound by a learning plan, the stage plan or a learning material. If a section consists of a single atomic goal, the map shows that goal directly. Package formats refuse a view with declared units until a lossless transport exists.

#### A Task Belongs to What It Examines {#sec:task-placement}

In the block model every closing task lies in its block from the start. Many existing tasks stand in a shared collection instead. The learner's tree therefore assigns them to units.

A task **examines** the ordinary atomic goals that it requires directly and that are regular targets of a unit. A required cluster counts with its atoms. Orientation goals, preparations, memory goals and other tasks do not count. Where course profiles are merged, it suffices that the goal is a regular target in one of them.

1. If the task stands in a section that itself holds an ordinary or an orientation goal, it stays there.
2. Otherwise its unit is the lowest section that holds every goal it examines. If this section lies above the task's own section, the task stays in its group and closes this larger unit.
3. Otherwise the task moves to the end of the unit found, several tasks in their earlier order.
4. Units that are explicitly declared or bound by a learning material take no moved task. The next common section above applies instead.
5. A task that examines no such goal, or whose goals share no common section, stays where it is and is reported as a level 2 finding.

**When would a task come too early?** Lower secondary students learn to describe forces. To solve the problem about a car rounding a bend, they also need centripetal force. The national Physics course introduces it in upper secondary school, so the task stays there. Before moving a task, SkillPilot checks whether the proposed unit would precede the explicit learning place of any directly required preparation. The check follows `after` links, including indirect links between ancestor sections. If the move would put the task first, it stays in its original section.

The backend and the Cockpit apply the rule alike, after the merge of course profiles, the extension choice and every further projection step. It changes only the place of the task in this tree. Prerequisites, results, identifiers and stored data stay as they are. A section left without a goal is not shown; a focus on it applies to the nearest section above that still holds one. Authored views, the trainer, goal books and packages keep the original arrangement.

#### Subjects Without a View of Their Own {#sec:catalog-units-by-rule}

Where no view exists for a selected subject in the learner's Land and stage, the learner gets the subject's catalog, and its clusters form the units. Necessary prerequisites from a subject that was not selected wait among the necessary foundations as usual and get no units.

If the catalog places a goal or cluster several times, it keeps one place: the lowest if one place lies below another, otherwise the first in catalog order. Every goal that the subject's root reaches therefore lies in exactly one unit. The unit validator reports a goal that no root reaches as a level 2 finding. The order of a board follows Section~@ref{sec:unit-progression}, with ties in catalog order. Tasks are assigned by the same rule as in a view.

Focus, plans and navigation read the content of a cluster in this tree, not in the catalog's `contains`. A task that has moved to another unit therefore no longer belongs to the focus of its old cluster. Plan goals captured earlier are kept. The catalog, goal books and packages do not change.

#### Units of an Independent Course {#sec:catalog-declared-units}

A course such as Linear Algebra is structured directly in its catalog. Every cluster that is a unit carries `learningUnit` with `promise`, `promiseEn` and `revision`. Optionally, `after` names the siblings that the unit follows; an empty list is refused. The goal ID of the cluster is the unit's only identifier, for the focus and for the card scope. The order of siblings follows from `contains` and `after`.

Three rules hold. A declared cluster stands in at most one `contains` and, inside a unit, under a declared parent. The opening follows the same rule as for declared units of a view. Every path from a declared cluster to a goal reaches the same owning unit. For such a course all unit rules are binding, and findings refuse it.

A fixed table without an expiry date translates the unit identifiers that were computed earlier. Stored foci, plan blocks, issued card checks and backups therefore stay valid. Package formats refuse the field until a lossless transport exists ([concept](repo:docs/dev/course-units-on-clusters-concept-2026-12-01.md)). Reviewed coverage (R2) and planning releases for such units remain to be settled.

### Completion Without Additional Stored Unit Mastery {#sec:unit-completion}

The full unit is complete exactly when its own goals are satisfied and all required child units are complete:

:::equation {#eq:unit-complete}
\Complete(U) \iff \bigl(\Own(U) \subseteq \Meff\bigr) \;\land\; \bigwedge_{V \in \Children(U)} \Complete(V).
:::

Figure~@ref{fig:unit-entry-paths} illustrates the distinction between a **required portion** and a **whole unit**. Suppose a physics goal needs only $\nd{a}$ from this mathematics unit. The introduction $\nd{m}$ and the external prerequisite $\nd{p}$ then also enter the Personal Curriculum. Once both and $\nd{a}$ are satisfied, this part of the mathematical preparation is complete. Completing the mathematics unit also requires $\nd{b}$ and assessment $\nd{q}$.

A course can require regular assessment of a goal or use it solely as preparation (Section~@ref{sec:projection-roles}). Needing it for another subject brings in neither the entire unit nor its assessment automatically. The coach can explain the purpose of that preparation in terms of the next task.

Figure~@ref{fig:recursive-unit} shows two learner states in mechanics. In the first, kinematics and dynamics are complete and the shared synthesis assessment is open. In the second, the synthesis assessment is passed while assessments and card recall in the child units remain open. In both cases the mechanics unit as a whole is still open. Its status follows from the goal outcomes.

::figure{id="fig:recursive-unit"}

#### Proposal for expert review: representative unit completion {#sec:proposal-unit-completion}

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
K_P &= \{d\in K\cap\Own(P)\mid \exists m\in N(P)\setminus\{o\}:(m,d)\in D_P\},\\
Z(P) &= \{g\in\Own(P)\setminus\{o\}\mid \nexists c\in\Children(P):(g,c)\in(A_P\cup D_P)^{+}\}\\
&\qquad\setminus K_P,\\
C_P &= \Children(P)\times Z(P),\\
{\le_P} &= (A_P\cup D_P\cup S_P\cup C_P)^{*},\\
H_P &= \{(m,n)\mid m<_P n,\ \nexists k: m<_P k<_P n\}.
\end{aligned}
:::

$D_P$ is the **lifted demand**: a requirement between goals of two different children counts between these children. A card deck needs the goals of its cards: for each deck $d$ in the set $K$ of card decks, $\Rat$ here also holds the pairs $(d,b)$ with $b$ a goal that a card of $d$ comes from (card field `originGoalIds`). $A_P$ is the **declared order**, authored between child units only. $S_P$ puts the unit's own opening $o$ first as a rule, without demand; it is empty unless the unit has exactly one own opening. $Z(P)$ holds the **closing goals**: the own goals, other than the opening, that no child unit follows through declared order and demand. $K_P$ holds the card decks of the board that a node other than the opening precedes through demand; they are no closing goals, because they already stand behind the goals of their cards. $C_P$ puts every child unit before them, again as a rule. $X^{*}$ is the reflexive and transitive closure. $\le_P$ is the **board order**. Its Hasse diagram $H_P$ is the **modelled order**: the pairs with nothing between them. The order of an own goal is derived, and no field stores it.

The rules read as follows on a board. E2 holds when $A_P\cup D_P\cup S_P\cup C_P$ has no cycle; $\le_P$ is then a partial order. $C_P$ closes no cycle of its own, because a goal that a child unit needs is no closing goal. E3 holds when demand between two child units follows from the declared order alone. E4 holds when no pair of $A_P$ follows from the others. A pair that follows from a longer path is neither declared nor drawn: exactly $H_P$ is modelled. Direct requirements suffice for $D_P$. Where every board is acyclic, a chain of requirements between two goals of $T(P)$ stays inside $T(P)$, since a goal outside would close a cycle on the board where the chain leaves and returns. Demand lifted from $\Rat^{+}$ therefore already lies in $\le_P$.

**Example of demand.** On the board of Part I of the Linear Algebra course, let A be the block “Four ways to multiply matrices”, C the block “Laws of multiplication and inverses” and B the block “Elimination as $A = LU$”. C comes after A through a declared step. The goal “Write elimination steps as matrices” in B requires “Build a product by columns and by rows” from A and “Decide whether a square matrix is invertible” from C. So B comes after A and after C. Because A already precedes C, “B after A” follows from the path through C. Only “B after C” is modelled.

**Example of a connecting block.** On the board of Part II the goal “Measure areas and volumes with the orthogonal vectors of Gram–Schmidt” in the block “Connecting Part II” requires a goal of the block “Cofactors, the inverse, Cramer's rule and volume”. The connecting block comes after “Gram–Schmidt and $A = QR$” and after the last block, “Diagonalization, powers and difference equations”. “After the cofactor block” follows from the path through the blocks on eigenvectors and diagonalization, and exactly one arrow leaves the cofactor block. The flashcard deck of a part needs the goals of its cards and follows the latest blocks that hold them, so the closing rule applies to no goal of this course.

**What is checked.** A course unit may list the sibling units it comes `after`: units with the same parent, or both at the top level. The unit validator rejects unknown, self, duplicate, non-sibling, cyclic and transitively redundant entries and an `order` that is not a topological order of `after` (`LU-ORDER`). On every board of a landscape with learning units, also among its top-level units, it reports each cycle of declared order, lifted demand, opening rule and closing rule with a `requires` that lies on it (`LU-E2`). Where a set of siblings declares `after`, it also rejects demand between them that runs against the order or that the order does not cover (`LU-E3`). A set of siblings without `after` is not yet checked against E3. The review model of the learning-goal book refuses an `after` that names no sibling or contradicts `order` (`GBU-010`), and a page order that is not a linear extension of $\le_P$ on every board (`GBU-011`). One function derives $D_P$, $\le_P$ and $H_P$ for the validator, the review model and the learner map ([source](repo:app/src/utils/boardOrder.ts)). B9 holds: `after` changes neither frontier, mastery nor access. Composition views express the same concept as `structure.childOrder.after` pairs of direct structure children ([schema](repo:contracts/composition-view/v1.2/composition-view.schema.json)). Package contract 1.2 does not carry `after` yet, so a 1.2 package build of a landscape with `after` fails closed until a later package version adds the field.

An `after` without demand between its two units needs a didactic reason, such as the order of the lectures or the course plan, recorded in a quality card. The Linear Algebra course derives its steps from the requirements of its goals. Only four steps carry no direct demand. They lead to the connecting block in Part I and Part III, because a part ends with it. All 41 boards of the course are acyclic. The learner map draws $H_P$ on every board, also on a stage and at the top level of the Gymnasium (Section~@ref{sec:goal-tree-learner-map}). Only sections that a learning material binds and course units that do not cover their goals keep their own arrows. The map reads the goals of a deck's cards from the deck file, so a deck closes its board until that file is loaded. For the Gymnasium the checks run as a report only (`report:board-order`).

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
