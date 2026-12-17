## Quality, review, and governance {#sec:quality-governance}

### Curriculum Champion {unnumbered=true}

*DE: Curriculum-Champion* — see [Champion Guide](repo:docs/qa-ci/champion-guide.md)

A subject specialist taking responsibility for the practical trial of a curriculum or a clearly scoped topic area: working through goals as a learner, reporting stumbling blocks directly on the goal or via GitHub, and supporting subject-matter refinement.

### Four-level champion model {unnumbered=true}

*DE: Vier-Stufen-Champion-Modell* — see [Four-Level Champion Model](repo:docs/qa-ci/four-level-champion-model.md)

The four levels distinguish automated CI checks (`1a`), static AI review of materials (`1b`), AI trials of the learning workflow (`1c`) and independent human trials (`2`).

### QA scope {unnumbered=true}

*DE: QA-Scope* — see [Curriculum Quality](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md)

An explicitly configured check profile covering one learner-facing curriculum section, defined by curriculum, label (such as `Sekundarstufe I`), motivation anchors, selected atomic goals, terminal autonomy areas, and cluster selector. A QA scope counts registered check profiles — neither paths in the graph nor exercise counts. The earlier label "Routen" has been retired.

### CQR rule {unnumbered=true}

*DE: CQR-Regel* — see [Curriculum Quality](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md)

A curriculum quality rule with a stable dashboard ID. `CQR-001` checks, among other things, that `requires` links atomic goals and is transitively minimal. `CQR-101` checks whether the relevant goals lie on paths from an opening to independent application.

### GVR rule {unnumbered=true}

*DE: GVR-Regel* — see [Graph Validation Rules](repo:docs/qa-ci/graph-validation-rules.md)

A *Graph-Validation-Rollout* rule with a stable ID enforced by the CI validator, for example `GVR-001` (no goal may require its own `contains` ancestor). GVR rules enforce structural graph integrity.

### Maturity level {unnumbered=true}

*DE: Reifegrad* — see [Curriculum Quality](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md) and [Quality and Human-Trial Concept](repo:docs/concept/curriculum-quality-and-human-trial.md)

A maturity level applies to a named scope and content revision. The scale runs from `M0` to `M4` for a single QA scope and from `M0` to `M7` for a curriculum. For a whole course, M8 “The map stands” and M9 “The learning holds” are added, M9 first for the single building block. Linear Algebra holds M8 under an earlier version of the criteria; the award under the current version is not built yet. `M5` marks completion of the core quality checks. `M6` adds flashcard review. `M7` also requires the in-depth automated checks of descriptions, understanding profiles, atomicity, flashcard decisions and visualizations, together with the required subject checks.

`M7` reports the status of machine quality assurance. Practical trials by Curriculum Champions are documented separately. Whether learners make greater progress is a further question that requires evidence of effectiveness.

### Semantic atomicity {unnumbered=true}

*DE: semantische Atomarität* — see [Semantic Atomicity Review](repo:docs/qa-ci/semantic-atomicity-review.md)

The subject-matter review question of whether a learning goal truly expresses a single assessable competence rather than bundling multiple skills. Structural atomicity (no `contains` children) is necessary but not sufficient.

### Generated artifact {unnumbered=true}

*DE: generiertes Artefakt* — see [Documentation Guidelines](repo:docs/dev/documentation-guidelines.md)

A report, status snapshot, or documentation output produced by a script and carrying an explicit notice naming its generator, regeneration command, and source of truth. Substantive decisions belong in the canonical source files, never as manual edits to the generated artifact.

---

## Distinctions that are easy to get wrong {#sec:key-distinctions}

:::table{longtable=true cols="5.4cm,X"}
| Terms | Why the distinction matters |
| --- | --- |
| `contains` and `requires` | `contains` groups content. `requires` identifies prior knowledge needed for a specific step. |
| `contains` vs `goalPlacement` | Content composition vs program membership. A placement never re-parents the content tree. |
| `requires` and `after` | A prerequisite can extend the learning basis. Ordering siblings leaves it unchanged. |
| Preparation and assessment coverage | A prerequisite path describes what learners need. Reviewing the task, solution and rubric establishes whether passing requires them to use it. |
| Atomic goal vs cluster goal | Mastery, frontier, and coverage counts are defined on atomic goals; clusters only aggregate. |
| Structural vs semantic atomicity | A leaf node without `contains` children can still bundle multiple competences. |
| `applicability` vs `projectionRole` | `applicability` decides *whether* a goal is visible in a scope; `projectionRole` decides whether it is a `target` or `prerequisiteOnly`. |
| `applicability` vs node type | `applicability` is contextual view metadata, not a fourth learning mode. |
| Entry scope vs personal curriculum | Entry scope narrows a query; the personal curriculum is the learner's durably committed scope. |
| Learning scope vs focus | Scope defines what is relevant overall; focus selects the active working corridor. |
| Frontier, recommendation and AutoPilot | The frontier identifies eligible goals. The selection strategy ranks them. AutoPilot determines who chooses. |
| Optimistic vs strict mode | Same candidate goals, different prerequisite reach — strict mode is a diagnostic, not a stricter curriculum. |
| Card practice and verified recall | Practice updates the review schedule. Unaided recall provides evidence of performance. |
| SkillPilot ID vs learning session | Permanent backend-only pseudonymous identity vs fresh 24-hour key sent to the provider integration. |
| OAuth binding vs learning session | OAuth authenticates the app/integration; the learning session selects the learner context. |
| `phase` vs program unit | `phase` is compatibility metadata; only an explicit program unit forms a structural node. |
| Subject unit and plan unit | A shared learning promise connects the goals in a subject unit. A plan unit places them in the teaching sequence. |
| Learning unit vs goal difficulty | A unit of acquisition and completion vs the demand level of one goal (`level`). |
| Unit completion and goal availability | Completion follows from meeting the obligations. The frontier determines which goals are within reach next. |
| Unit and unit with assessments | E1–E4 concern structure and sequence. Recognition requires a valid assessment contract under R1–R5 with complete, current `coverageReviews`. |
| Unit qualification vs individual result | In the proposal for expert review, representative performance can demonstrate a unit while individually unassessed details remain open. Required evidence and individual exams actually taken remain visible. |
| Planning release vs mastery | Proposed release concerns reviewed whole content goals owned by the passed unit for subsequent planning. It writes neither individual mastery nor new period events; the product decision remains pending. |
| Carried in vs placed in | Evidenced official source assignment (`officialSource`) vs didactic learning placement inside a plan unit (including justified preparation and derived earliest need in $L$). |
| Goal tree vs learner map | Full tree including non-unit subject clusters vs `contains`-contracted view showing only units and atomic goals with aggregated child arrows. |
| QA scope vs learning route | A QA scope is a registered check profile, not a single path walked by a learner. |
| CQR and GVR rules | CQR rules assess curriculum quality, including graph structure. GVR rules check individual graph properties. |
| Curriculum vs skill graph | Normative external document vs versioned operative graph model derived from it. |
| Skill graph vs skill landscape | Formal model and semantics vs one delimited, published subject instance with `landscapeId`, Champion, and maturity level. |
:::

---

## Maintenance {unnumbered=true shortMark="Maintenance"}

- `cd app && npm run check:terminology` rejects retired synonyms; add a rule there whenever a term is consolidated here.
- Add a term here once it is used across documents and its meaning is not immediately obvious from the code.
- Keep each entry to a concise definition plus delimitation; detailed rules belong in the linked normative document.
- If a summary here and a linked normative document ever disagree, the normative document wins and this entry must be updated.
