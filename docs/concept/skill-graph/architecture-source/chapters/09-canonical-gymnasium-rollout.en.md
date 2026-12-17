## Canonical Gymnasium Rollout Policy {#sec:sga-gymnasium-rollout}

This chapter specifies the durable target architecture and rollout rules for converging German Gymnasium curricula across all 16 Bundesländer into one shared canonical skill graph per subject without duplicating competencies per state (execution plans and migration ledgers live in [Canonical Gymnasium Implementation Plan](repo:docs/dev/canonical-gymnasium-implementation-plan.md) and [Migration Status](repo:docs/dev/canonical-gymnasium-migration-status.md)).

### Nine Core Decisions and Scope Vocabulary {#sec:sga-gr-decisions}

1. **Canonical subject layer first:** One continuous `SkillLandscape` per subject under `curricula/DE/Gymnasium/canonical/` spanning Sekundarstufe I through Abitur readiness.
2. **Legacy continuity during transition:** Retired state trees survive as state-scoped audit/source inputs under `curricula/DE/Gymnasium/input/<STATE>/` (enforced by retirement validators in [Graph Validation Rules](repo:docs/qa-ci/graph-validation-rules.md)) while compatibility mappings bridge learner progress.
3. **Minimal mapping layer:** Explicit `legacyGoalId -> canonicalGoalId` mapping files (`matchType: "exact" | "partial"`) instead of a second content universe.
4. **ISO 3166-2 state identifiers:** Metadata and filters standardize on `DE-HE`, `DE-BY`, ..., `DE-TH` (`ALL` is a query-only sentinel, never serialized).
5. **Stable coach/MCP APIs:** Backend/runtime code hides legacy-vs-canonical translation so AI coaches always see one learner state, one frontier, and one mastery model.
6. **Controlled cross-subject `requires`:** Canonical subject landscapes may author cross-subject edges directly (for example Physics goals requiring Mathematics atoms by their stable IDs) without cloning foreign subtrees; graph validators resolve these references across loaded landscapes, and `CQR-001` includes required foreign goals and their inheriting ancestors in its atomic-normal-form and transitive-minimality audit.
7. **Shared `Gymnasium (DE)` root, Land-plan authority & scope vocabulary:** One DE-level composition root exposes child subject landscapes governed by `jurisdiction` (`DE-*`), `schoolForm` (`Gymnasium`), `stage` (`SekI`, `SekII`), `durationModel` (`G8`, `G9`), and `courseProfile` (`GK`, `LK`, `GK+LK` union without duplicated IDs). Per Land and duration model, one shared Land plan (`SekI` and `SekII` with `SekII after SekI`, nesting years and `E`/`Q1`–`Q4`) acts as the placement authority from which single-stage excerpts and `.view.json` compatibility projections are derived (@ref{sec:sga-view-projection}).
8. **One canonical course from which every Land selects:** The catalog of a subject contains every [building block](repo:docs/concept/skill-graph/learning-units.md#sec-canonical-course) once. A Land selects from it and orders the blocks in time. Without a Land, the course has its own timeline for G9 on the grid `Jahrgang 5` to `Jahrgang 10`. A Land's assignment comes from its official source for `G8` or `G9`, never from the timeline of the canonical course or the view of another Land. *Carried in* and *placed in* stay separate.
9. **State-scoped retained inputs:** Non-canonical source extracts, Abitur blueprints (`curricula/DE/Gymnasium/input/HE/abi/`), and audit records remain strictly state-scoped under `input/<STATE>/`.

### Subtree Migration State Machine and Adoption Sequence {#sec:sga-gr-states}

The unit of convergence is a **didactically closed subtree** (never a forced big-bang rewrite), progressing monotonically through four states:

| State | Meaning & Learner-State Contract |
| --- | --- |
| `1. legacy_frozen` | Existing state curriculum JSON is read-only source input; runtime/mapping fixes allowed without rewriting legacy trees. |
| `2. subtree_adopted` | Closed `contains` subtree reconstructed in `canonical/` with explicit `exact`/`partial` mappings and bound prerequisites. |
| `3. cutover_ready` | Learner-state continuity, frontier coherence, and mapping coverage verified so canonical navigation can become default. |
| `4. legacy_view_retained` | Canonical subtree is the primary learner-facing route; compatibility views remain temporarily until formal retirement. |
{cols="26%,74%"}

For mathematics and physics the canonical course comes about in this order:

1. The whole course is cut into building blocks and read as a map before individual tasks are written. This shows early where the path does not hold together.
2. The view without a Land follows this cut. It is the first course learners see in the new form.
3. The blocks are completed along continuous learning paths. A learning path carries one idea from lower secondary school to the Abitur and brings in the necessary mathematics in time.
4. At the end of a learning path all Länder select together. Hesse serves as the first trial, and Länder with a different course structure follow early.

A course counts as cut when it reaches [M8](repo:docs/concept/curriculum-quality-and-human-trial.md#sec-qa-unit-quality-m8). [M9](repo:docs/concept/curriculum-quality-and-human-trial.md#sec-qa-learning-quality-m9) checks the learning in each block. Recognition of individual goals follows R1–R5.
