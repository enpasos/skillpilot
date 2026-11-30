# Composition view 1.4 · learning units on structure nodes

Format 1.4 is [format 1.3](../v1.3/README.md) plus two fields. A structure node becomes a learning unit through one object, and the view root states whether its units cover every target:

```json
{ "kind": "structure", "id": "bewegung", "label": "Bewegung", "labelEn": "Motion",
  "learningUnit": { "promise": "…", "promiseEn": "…", "revision": "2026-12-01-v1" },
  "children": [ … ] }
```

`learningUnitCoverage` (`"partial"` or `"complete"`) is a required root field. `electionGroups` stays required and may be empty. Either new field in a lower format is refused. The units belong to the view's course; the goals stay shared in the canonical catalog. [Schema](composition-view.schema.json)

## What is read from the view

Nothing is stored twice. The rest of the unit is read from the view, as the Linear Algebra course reads it from `programUnits`:

| Field of a course unit | In a view |
|---|---|
| `id`, `label`, `labelEn` | The node's own. The `id` is a lowercase slug; `labelEn` is required on a declared node. |
| `parentUnitId` | The nearest declared ancestor node. |
| `order`, `after` | The position among the declared siblings, and the parent's `childOrder.after` projected onto them. |
| Own goals | The atomic targets under the node and under no deeper declared node. Undeclared nodes and clusters in between only group. A preparation (`prerequisiteOnly` with `acquisitionPlacement`) stands on the unit's board and counts there for cards and focus, but is no own goal. |
| Opening | The unit's one own orientation goal, the node's first child. There is no field. |
| `learningUnitCoverage` | The view's statement; `"complete"` means every atomic target lies under a declared node. Readers check it. |

## Rules

`validate:composition-views` and the backend, when it loads the views, check four rules:

1. **Connected.** The parent of a declared node is declared. Only the topmost declared nodes have an undeclared parent, and they are siblings.
2. **Opening.** A unit has at most one own orientation goal, as its first child, and needs one once it has another own goal.
3. **One place.** A goal is a target under at most one declared node of a view.
4. **Family.** The views of a subject and Land (`landscapeId`, `scope.jurisdiction`) carry one format once one of them is 1.4. On node IDs they share, they agree on the declaration and labels, the declared parent, the opening, the owning unit of every goal that is a target in both, and the order of the declared siblings. Own goals may differ by course profile. A view may leave a shared node undeclared, unless the two views are merged for one learner.

`validate:learning-units` turns each view into the course model and runs the unchanged unit validator (E1 to E4, R1, R3, R4 and `LU-E2`) per view, per merged pair of course profiles and per stored extension choice (field absent, `[]`, `"maximum"`). R4 counts the view's targets, not the catalog's atoms.

Units are read after the learner's extension choice. An extension may be a unit, hold units or lie inside one. Deselecting it removes them whole; it cannot cut off an opening, which is a direct child of its unit. Coverage is judged on the whole authored view.

## Readers

| Reader | Format 1.4 |
|---|---|
| Unit validator, `validate:composition-views` | Accept, with the rules above. |
| Cockpit projection, learner map, goal tree, `report:board-order` | Accept. A declared node keeps its map entry, loses the stand-in mark, gets its opening and draws the order of its board (`app/src/utils/boardOrder.ts`). Undeclared sections stay stand-ins. Declared boards leave the board-order report. |
| Backend views and profile merge | Accept. The merge carries `learningUnit` like `extension`; rule 4 runs where the election groups are compared. |
| Backend unit access | Accept. Openings, the card step and the focus through the guided descent read the learner's filtered view through the same path as course units (`DeclaredCourseUnits`). |
| Goal book | Refuses a partial view as before (`GBU-001`). |
| Packages (release-model compiler and its validators, subject ZIP, standalone DPK, FWU-OWL, backend package loader), stage-plan materializer, view editor | Refuse, by header and by either field, also under a relabelled header. |

Before Mathematics declares units, the package profiles need a lossless transport of the declaration, because the required curriculum job compiles every Mathematics view through package profile 1.3.

## Example

The [artificial family](examples/units) has a Grundkurs and a Leistungskurs view of one synthetic subject: a parent unit `mechanik` with its opening, a closing task and a deck, two child units `bewegung` and `kraft` (an extension), an undeclared grouping node, a preparation, two goals of the Leistungskurs only and an undeclared section outside the units in the Grundkurs. [`expected-units.json`](examples/units/expected-units.json) lists the units per view, merged pair and stored choice; the projection of the unit validator, the learner map and the backend assert this one fixture.

No view under `curricula/` declares units yet.
