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
8. **G9 Sek-I reference grid & canonical superset with Land projection:** Canonical Sek-I authoring normalizes onto the shared `Jahrgang 5`–`Jahrgang 10` reference grid while preserving `G8`/`G9` source truth and explicit *carried in* vs. *placed in* provenance; the canonical catalog forms the subject-ordered superset of learning units cut once (decision of 13 December 2026), from which each Land projects its time-ordered subset — through building blocks with one idea and their own closing task each, in Sek I without a core/addition split, from Q1 with GK, LK core and extensions with their own task and cards (decision of 16 December 2026, not yet built), unexamined preparations (`prerequisiteOnly`) for unnamed intermediate steps, and sparse `requires` edges restricted to what the next action needs.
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

Adoption cuts subject units once in the canonical superset along coherent learning paths (securing mathematical foundations from lower to upper secondary school by first use), uses Hessen as the reference projection, and checks embeddings early across Länder with differing goal roles or course scopes before projecting all remaining Länder. The GK can be completed without the additions of the LK, and the LK core without extensions. Direct attempts at available assessments remain possible under B9. Recognition of own goals follows R1–R5. The proposal of 19 November would additionally introduce a representative overall judgement about a unit version, requiring separate task design, subject review and trials. Its planning releases are not an adopted rollout rule.
