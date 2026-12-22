# Understanding reviews for Linear Algebra

This folder holds the M7 evidence for the 115 understanding goals of the course. For each goal it records an independent reading of the description (D), positive understanding evidence from transfer cases (P), an atomicity decision (A), a recall decision (M, in the [recall folder](../recall/README.md)) and a visual review of the images in both languages (V). M7 holds for a goal when all five are current.

## Files

The goals were read in batches. A batch is named after the unit of the edition of 13 December 2026 that it read: `u0` to `u15` and `u6b`, or `part-1` to `part-3` for the integrating goals that today form the connecting building block of each part. The batch `u12-split` read the two goals into which positive definiteness was split on 18 December 2026: testing a given matrix (`567c2eec`) and building one (`0f09b12e`). The [course README](../../README.md#notes-on-the-edition-of-13-december-2026) gives the building blocks of each unit. For a batch `<b>`:

- `<b>-review-a.md` and `<b>-review-b.md` are the two independent readings,
- `<b>-synthesis.md` resolves them and records the score limits of the closing tasks,
- `<b>-transfer-reading.md` and `<b>-visuals.md` are the readings of the transfer cases and of the figures,
- `<b>.jsonl` holds the positive evidence profile of each goal and `<b>-atomicity.jsonl` its atomicity decision.

A few batches have further readings, such as `u6-final-reading.md`, `part-3-child-context-reading.md` or `u12-split-correction-reading.md`. [`integrated-course-books.md`](integrated-course-books.md) reviews both printed goal books.

The [review index](review-index.json) maps each batch to the goals it read (`batch` and `goalIds`) and binds the files of its readings by digest. Its `followUp` lists, in order, the further independent readings of goals whose text or prerequisites changed after their batch was read, each bound to the wording it confirmed. A later reading binds a goal anew. The rounds are the [reading after the cut into building blocks](building-blocks-reading.md), the [reading after the findings fix of 18 December 2026](findings-fix-reading.md) (`d02a25f0`, `dc750adf`), the [correction reading of the cards](cards-and-pivots-correction-reading.md), which confirmed the final wording of `567c2eec`, the [correction reading after the reading of the whole course](whole-course-correction-reading.md), which confirmed the wording of `f462f7d5`, and the [second correction reading](whole-course-second-correction-reading.md) with its re-reading, which confirmed the final wording of `4603a52f` (counting eigenvalue signs from the pivots).

## Report

From the repository root run the following command to see the goal IDs reviewed and open.

    (cd app && npx tsx scripts/reportLinearAlgebraUnderstanding.ts --json)

The reporter enumerates the goals from the served catalog, validates the supporting materials, builds both book editions and intersects the five sets by goal ID using the same operation as the central M7 report.
