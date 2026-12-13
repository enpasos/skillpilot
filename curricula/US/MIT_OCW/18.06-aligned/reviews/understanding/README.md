# Understanding reviews for Linear Algebra

The 13 December edition has 114 understanding goals. For **36 of them**, the course review records a resolved independent reading of the descriptions (D), current positive understanding evidence (P), a semantic atomicity decision (A), reviewed recall (M) and a visual review of the images in the offered languages (V). These are the four goals in U0, seven each in U1 and U2, eight in U3 and five each in U4 and U5. M6 is the highest complete course milestone.

| Unit | Independent work | Reviews |
|---|---|---|
| U0 · Vector arithmetic | Interpret signed components and work forwards and backwards with displacements, weights and dot products. The 12-point task requires 10 points. | [Synthesis and score limits](u0-synthesis.md) · [Reader A](u0-review-a.md) · [Reader B](u0-review-b.md) · [Visuals](u0-visuals.md) |
| U1 · Linear systems | Construct and check a line, change matrix representations, compare the methods of multiplication, and determine solutions of a fresh regular system and its singular variant. | [Synthesis and score limits](u1-synthesis.md) · [Reader A](u1-review-a.md) · [Reader B](u1-review-b.md) · [Visuals](u1-visuals.md) |
| U2 · Matrix products and inverses | Construct and compare matrix products, use inner block order, decide invertibility and compute the inverse by whole-row operations. | [Synthesis and score limits](u2-synthesis.md) · [Reader A](u2-review-a.md) · [Reader B](u2-review-b.md) · [Visuals](u2-visuals.md) |
| U3 · Factorization and permutations | Undo elimination, construct and check factors with a later pivot exchange, compare reuse costs and prove Gram symmetry. | [Synthesis and score limits](u3-synthesis.md) · [Reader A](u3-review-a.md) · [Reader B](u3-review-b.md) · [Visuals](u3-visuals.md) |
| U4 · Vector spaces | Decide closure of a set, intersect subspaces, construct generators of a prescribed plane, characterize attainable right-hand sides and derive an entire kernel. | [Synthesis and score limits](u4-synthesis.md) · [Reader A](u4-review-a.md) · [Reader B](u4-review-b.md) · [Visuals](u4-visuals.md) |
| U5 · Rectangular systems | Find skipped and parameter-dependent pivots, normalize free coordinates, read and recover reduced form, characterize an affine solution set and distinguish existence from uniqueness. | [Synthesis and score limits](u5-synthesis.md) · [Reader A](u5-review-a.md) · [Reader B](u5-review-b.md) · [Visuals](u5-visuals.md) |

The [review index](review-index.json) identifies the texts that each pair of readers checked and the final synthesis for each unit. Its content binding includes the enclosing openings, the unit, its own lessons, assessment editions, the prerequisite closure and localized figure bytes. The two published book configurations must select exactly the indexed positive profiles. Each unit also has an explicit per-goal atomicity decision. The [course recall review](../recall/README.md) supplies the verified retrieval choices for all 114 goals. These reviews describe observable performances in the course. Scores and human approvals come from the corresponding learner and reviewer records.

The course opening and the overview of Part III were revised after the U5 reading. A comparison with the reviewed U5 edition found two changed texts in the dependency and book context of each of U0–U5, the course overview and its opening. They now explain the four offered entries and the role of AutoPilot. The Part III edit distinguishes continuous projection from the finite Fourier transform and lies outside all six contexts. The comparison covered goal IDs and edges, assessment editions, both book languages, figure bytes and the goal-specific review material. The [independent follow-up](../units/root-followup-b.md) records the scope of the revised statements.

From the repository root run the following command to see the goal IDs reviewed and open in each course unit.

    (cd app && npx tsx scripts/reportLinearAlgebraUnderstanding.ts --json)

The reporter enumerates the goals from the served catalog, validates the supporting materials, builds both book editions and intersects the five sets by goal ID using the same operation as the central M7 report. The output covers this standalone course. The national Gymnasium report uses its own scopes.
