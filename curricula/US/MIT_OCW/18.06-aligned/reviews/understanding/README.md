# Understanding reviews for Linear Algebra

This folder holds the M7 evidence for the 114 understanding goals of the course. For each goal it records an independent reading of the description (D), positive understanding evidence from transfer cases (P), an atomicity decision (A), a recall decision (M, in the [recall folder](../recall/README.md)) and a visual review of the images in both languages (V). M7 holds for a goal when all five are current.

## Files

The goals were read in batches. A batch is named after the unit of the edition of 13 December 2026 that it read: `u0` to `u15` and `u6b`, or `part-1` to `part-3` for the integrating goals that today form the connecting building block of each part. The [course README](../../README.md#notes-on-the-edition-of-13-december-2026) gives the building blocks of each unit. For a batch `<b>`:

- `<b>-review-a.md` and `<b>-review-b.md` are the two independent readings,
- `<b>-synthesis.md` resolves them and records the score limits of the closing tasks,
- `<b>-transfer-reading.md` and `<b>-visuals.md` are the readings of the transfer cases and of the figures,
- `<b>.jsonl` holds the positive evidence profile of each goal and `<b>-atomicity.jsonl` its atomicity decision.

A few batches have further readings, such as `u6-final-reading.md` or `part-3-child-context-reading.md`. [`integrated-course-books.md`](integrated-course-books.md) reviews both printed goal books.

The [review index](review-index.json) maps each batch to the goals it read (`batch` and `goalIds`) and binds the files of its readings by digest. Its `followUp` binds the [reading after the cut into building blocks](building-blocks-reading.md): the further independent reading of every goal whose text or prerequisites changed after its batch was read, bound to the wording it read.

## Report

From the repository root run the following command to see the goal IDs reviewed and open.

    (cd app && npx tsx scripts/reportLinearAlgebraUnderstanding.ts --json)

The reporter enumerates the goals from the served catalog, validates the supporting materials, builds both book editions and intersects the five sets by goal ID using the same operation as the central M7 report.
