# Understanding reviews for Planck's Radiation Law

This folder holds the M7 evidence for the 41 understanding goals of the course. M7 holds for a goal when five checks are current: an independent reading of the lesson by two readers with a synthesis (D), positive understanding evidence from two transfer cases (P), an atomicity decision (A), a recall decision (M, in the [recall folder](../recall/README.md)) and a visual review of the picture in both languages (V).

## Files

There are two batches, `part-1` with 14 goals and `part-2` with 27 goals. For a batch `<b>`:

| File | Content |
|---|---|
| `<b>-review-a.md` | reading A by Codex (GPT-6.2 Astra), read-only |
| `<b>-review-b.md` | reading B by Claude Sonnet 5.6, without tools, one call per building block |
| `<b>-synthesis.md` | what both readings found, what was changed, and what was decided against a reader |
| `<b>-transfer-reading.md` | independent solutions of the transfer cases by Claude Sonnet 5.6 |
| `<b>-visuals.md` | review of both pictures of each goal by Codex, bound to the SHA-256 of every file |
| `<b>.jsonl`, `<b>-atomicity.jsonl` | the profile with the transfer cases and the atomicity decision of each goal, bound to its text |
| `source/<b>.json` | the authored profiles from which the two files above are built |

The [review index](review-index.json) binds every file by digest to the goals it covers. Claude Opus 5.6 wrote the lessons and the pictures. Codex wrote the first version of the profiles; Claude Opus 5.6 revised 38 of them when the lessons changed on 31 December 2026 and wrote three. Neither reviewer wrote what it reviewed: Codex read lessons and pictures, and Claude Sonnet 5.6 read lessons and transfer cases.

## Reproduction

```sh
cd app
npx tsx scripts/buildUnitCourseUnderstanding.ts --course planck --check
npx tsx scripts/reportLinearAlgebraUnderstanding.ts --course planck --json
```

The first command checks that the profiles and decisions fit the current text of every goal. The second builds both goal books and counts the goals for which all five checks hold.
