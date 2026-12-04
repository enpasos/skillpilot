# Composition view 1.4 · learning units on structure nodes

Format 1.4 is [format 1.3](../v1.3/README.md) plus two fields. A structure node becomes a learning unit through one object, and the view root states whether its units cover every target:

```json
{ "kind": "structure", "id": "bewegung", "label": "Bewegung", "labelEn": "Motion",
  "learningUnit": { "promise": "…", "promiseEn": "…", "revision": "2026-12-01-v1" },
  "children": [ … ] }
```

`learningUnitCoverage` (`"partial"` or `"complete"`) is a required root field. `electionGroups` stays required and may be empty. Either new field in a lower format is refused. The units belong to the view's course; the goals stay shared in the canonical catalog. [Schema](composition-view.schema.json)

## Note of 3 December 2026: every section is a unit

Since the Product Owner's decision of 3 December 2026, every `structure` node that holds a regular target below it is a learning unit, in every view format (1.0 to 1.4) and without any field. Its id, label, parent (the nearest section above), order and own goals are read as the table below reads them for a declared node, with "declared" read as "section". A `learningUnit` object only adds authored facts (promise, revision). `learningUnitCoverage` is computed for a view below format 1.4, which does not state it. In format 1.4 the schema still requires the field: a stated `"complete"` stays a checked assurance, and a stated `"partial"` may come from the earlier model and stays as stated even when the derived coverage is complete. The opening is the unit's own orientation goal as first child, or the one a learning material binds; a unit without an opening is valid.

Among the unit rules only rule 3 (one place) stays an error; an invalid `learningUnit` declaration and a wrong or missing coverage statement of a 1.4 view fail as the unchanged schema and checks require, and the Linear Algebra course keeps all its rules hard. Rule 1 (connected) holds by construction, since a section above a unit has the unit's targets below it. Rules 2 and 4 are no longer load errors of a view: a missing opening is a level 3 finding, a family that places a shared goal or section differently and merged views that disagree are level 2 findings. `validate:learning-units` reports them as levels and writes them to `tmp/learning-unit-findings/findings.json`, and `validate:composition-views` counts and prints them; see `AGENTS.md`, the decision of 3 December 2026. The rest of this README describes format 1.4 as built on 30 November 2026; the schema is unchanged.

## What is read from the view

Nothing is stored twice. The rest of the unit is read from the view, as the Linear Algebra course reads it from `programUnits`:

| Field of a course unit | In a view |
|---|---|
| `id`, `label`, `labelEn` | The node's own. The `id` is a lowercase slug; `labelEn` is required on a declared node. |
| `parentUnitId` | The nearest declared ancestor node. |
| `order`, `after` | The position among the declared siblings, and the parent's `childOrder.after` projected onto them. |
| Own goals | The atomic targets under the node and under no deeper declared node. Undeclared nodes and clusters in between only group. A preparation (`prerequisiteOnly` with `acquisitionPlacement`) stands on the unit's board and counts there for cards and focus, but is no own goal. |
| Opening | The unit's one own orientation goal, the node's first child as authored (a `goalEntry` or a `canonicalSubtree` naming that atomic goal). A preparation or a group before it breaks the rule. There is no field. |
| `learningUnitCoverage` | The view's statement; `"complete"` means every atomic target lies under a declared node. Readers check it, also in a view without any declaration. |

## Rules

`validate:composition-views` and the backend, when it loads the views, check four rules:

1. **Connected.** The parent of a declared node is declared. Only the topmost declared nodes have an undeclared parent, and they are siblings.
2. **Opening.** A unit has at most one own orientation goal, as its first child, and needs one once it has another own goal. This holds under every stored extension choice: deselecting an extension can turn a goal it held as a preparation into a target of a unit.
3. **One place.** A goal is a target under at most one declared node of a view; a canonical subtree counts with its atoms.
4. **Family.** The views of a subject and Land (`landscapeId`, `scope.jurisdiction`) carry one format once one of them is 1.4. On node IDs they share, they agree on the declaration and labels, the declared parent, the opening, the order of the declared siblings (their `after` and their relative place), and the owner of every goal that is a target in both, an owner outside every unit included. Own goals may differ by course profile. A view may leave a shared node undeclared (a goal it then holds under that very node, outside every unit, may belong to that node's unit in the other view), unless the two views are merged for one learner. Two views merged for one learner also place a shared unit alike: the same structure nodes above it with the same extensions, and its own extension equal, or elective in one view and regular in the other when the elective placement holds nothing that the regular one lacks. Placements are compared by their atomic targets and their preparations: a canonical subtree equals its atoms, and a preparation only in the elective placement would enter the merged base.

`validate:learning-units` turns each view into the course model and runs the unchanged unit validator (E1 to E4, R1, R3, R4 and `LU-E2`) per view, per merged pair of course profiles and per stored extension choice (field absent, `[]`, `"maximum"`). R4 counts the view's targets, not the catalog's atoms.

Units are read after the learner's extension choice. An extension may be a unit, hold units or lie inside one. Deselecting it removes them whole; it cannot cut off an opening, which is a direct child of its unit. Coverage is judged on the whole authored view.

## Readers

| Reader | Format 1.4 |
|---|---|
| Unit validator, `validate:composition-views` | Accept, with the rules above. |
| Cockpit projection, learner map, goal tree, `report:board-order` | Accept. A declared node keeps its map entry, loses the stand-in mark, gets its opening and draws the order of its board (`app/src/utils/boardOrder.ts`). Declared boards leave the board-order report. Since 3 December 2026 every section with a target does the same; a board whose order has a cycle keeps its earlier order, as do the boards a learning plan, the stage plan or a learning material binds, and a single atomic goal of an undeclared section is shown directly (details in `AGENTS.md`). A view whose derived coverage is complete qualifies for the learner map like a course that states it; Mathematics and Physics keep what they have. |
| Backend views and profile merge | Accept. Loading checks rules 1, 3 and 4, and rule 2 under every stored choice where the catalog's orientation goals are known (the repository backend), with the roles of goal entries and canonical subtrees as in the TypeScript projection. The merge keeps a declared unit once, with its id; where one profile makes it an extension and the other a regular part, it is regular. Every merged or selected view is checked again. |
| Backend unit access | Accept. Openings, the card step, the focus through the guided descent and the coach's unit introduction read the learner's filtered view through the same path as course units (`DeclaredCourseUnits`); a learning material of the same node cannot name another opening. |
| Goal book | Refuses a partial view as before (`GBU-001`). |
| Packages (release-model compiler and its validators, subject ZIP, standalone DPK, FWU-OWL, backend package loader), stage-plan materializer, view editor | Refuse, by header and by either field, also under a relabelled header. |

Before Mathematics declares units, the package profiles need a lossless transport of the declaration, because the required curriculum job compiles every Mathematics view through package profile 1.3.

## Example

The [artificial family](examples/units) has a Grundkurs and a Leistungskurs view of one synthetic subject: a parent unit `mechanik` with its opening, a closing task and a deck, two child units `bewegung` and `kraft` (an extension in the Grundkurs, regular in the Leistungskurs), an undeclared grouping node, a preparation, two goals of the Leistungskurs only and an undeclared section outside the units in the Grundkurs. [`expected-units.json`](examples/units/expected-units.json) lists the units per view, merged pair and stored choice, with the arrows of each board written down by hand; the projection of the unit validator, the learner map and the backend assert this one fixture.

The [task family](examples/task-units) is the fixture of the rule of 3 December 2026 that a task belongs to the unit of what it examines, as reworked the same day after its independent review. A task examines the ordinary goals among its direct atomic requires that are regular targets of a unit in the learner's tree; an orientation goal opens a unit and is confirmed, not assessed, so it is never examined (correction of the same day: 27 Mathematics tasks named only the subject's opening and would have moved to the end of the Einführungsphase). Its Grundkurs and Leistungskurs views of format 1.3, one with an extension, hold a task that stays in a section with an understanding goal, two that close the unit above them, tasks that move into a unit with own goals and into one with only child units, a task without an examined goal and one whose goals have no common section, a required cluster, two sections the rule leaves without a goal, the order of several moved tasks, a task whose examined goals come from different course profiles, and an extension choice that removes an examined goal. Two views of format 1.4 add the cases of the rework: a declared unit that the rule passes over, the nested order S = [N[T1], T2] that gives T1, T2, two top-level sections of which the task's section is left without a goal, a task whose only direct require is the orientation goal of another section (it examines nothing and stays, and its section stays shown), and, through the view closure of the Personal Curriculum, a `goalEntry` of a cluster whose atom a task examines. [`expected-task-places.json`](examples/task-units/expected-task-places.json) lists, written down by hand, the learner's tree after the rule per view, merged pair and stored choice, with the sections the Cockpit does not show and the nearest shown section above each; the backend keeps those sections and reads a stored focus on one of them, for the frontier and the coach context, as that section above. The app (`app/src/utils/taskUnitPlacement.ts`) and the backend assert this one file. The view files and the authored units stay unchanged.

The [catalog family](examples/catalog-units) is the fixture of the rule of 3 December 2026 for a Gymnasium subject delivered without a view, whose catalog clusters are its units: one artificial catalog and one view of the same subject for another scope. [`expected-catalog-units.json`](examples/catalog-units/expected-catalog-units.json) lists, written down by hand, the second places with the place each keeps (the lowest, otherwise the first in catalog order), the clusters left without children or without a goal, which stay in the learner's tree and which the Cockpit does not show, the nearest shown cluster above each, the task rule's decisions with the clusters as sections (among them a task whose only require is the subject's opening: it examines nothing and stays), the units and the findings by level; under the view's scope the view's units stay as they are. The app (`app/scripts/testCatalogUnitsByRule.ts`) and the backend (`CatalogUnitsByRuleTest`) assert this one file.

The [learner-scope fixture](examples/learner-scope) is the fixture of the decision of 4 December 2026, decided under the Product Owner's standing approval: in the upper stage and across both stages a subject whose stored Personal Curriculum names no course profile asks for both course profiles (`GK+LK`), exactly like a stored `ALL`; the lower stage has no course profile, and without a stage no view matches. [`expected-learner-scopes.json`](examples/learner-scope/expected-learner-scopes.json) lists, written down by hand, the scope that a stored Personal Curriculum requests for one subject in every Land: stored courses, a Land in the subject's filter, a stage stored on the subject, the legacy stage flags, a duration model, and nothing stored. Only stored data counts; the Cockpit's display filter is no input. The app (`app/scripts/testLearnerScopeFixture.ts`, `deriveLearnerCompositionScope`) and the backend (`LearnerScopeFixtureTest`, `PersonalCurriculumScope` for the learner's projection and the champion counts) assert this one file, and the backend test finds the same view for both over the 960 combinations of subject, Land and stage.

No view under `curricula/` declares units yet.
