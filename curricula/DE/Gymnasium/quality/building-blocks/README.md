# Evidence for M9 in Mathematics, Physics, Chemistry and Biology

One folder per subject for the building blocks of the canonical courses in `scripts/config/canonical-course-<subject>.json`. The criteria are defined in [M9 · The learning holds](../../../../../docs/concept/curriculum-quality-and-human-trial.en.md#sec-qa-learning-quality-m9), the working plans are [Mathematics and Physics up to M9 (German)](../../../../../docs/dev/m9-mathematik-physik.md), [Chemistry up to M9 (German)](../../../../../docs/dev/m9-chemie.md) and [Biology up to M9 (German)](../../../../../docs/dev/m9-biologie.md).

- `../../assessments/<subject>/indispensable-performances.json` names what a learner cannot leave out and still pass. Criterion 2 is computed from it.
- `review.json` registers the recorded readings, chat runs and approvals. `app/scripts/recordBuildingBlockEvidence.ts --course <landscapeId>` writes it. The file appears with the first record.
- A record binds its file and the block that was read: goals, exercises, closing task with scoring, performances and cards. A changed block loses its evidence.
- `npm --prefix app run report:building-block-quality` writes the report `docs/qa-ci/status/school-building-block-quality-status.json`.

Keep it small: one reading, one approval and the chat record per block. Packets, logs and tables stay outside the repository.
