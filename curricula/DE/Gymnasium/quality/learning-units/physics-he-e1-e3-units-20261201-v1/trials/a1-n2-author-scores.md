# N2 · author scores (sealed)

Sealed by the task author (slice A1) on 30 November 2026 before any independent marking. Markers score
`a1-n2-samples.md` blind and compare afterwards; this file is not changed after the seal, a disagreement is recorded
beside it. Rubric rows 1 to 8 of `n2-fall-im-zeitlupenvideo`, each scored by its items (a), (b), (c). Pass mark 17 of 20.

| Sample | Category | Row 1 | Row 2 | Row 3 | Row 4 | Row 5 | Row 6 | Row 7 | Row 8 | Total | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| S1 | complete | 3 | 2 | 2 | 2 | 2 | 3 | 3 | 3 | 20 | pass |
| S2 | pass with two small formal errors | 2 | 2 | 1 | 2 | 2 | 3 | 3 | 3 | 18 | pass |
| S3 | fail on an indispensable part (error types) | 3 | 2 | 2 | 2 | 1 | 0 | 3 | 3 | 16 | fail |
| S4 | borderline, passes | 3 | 1 | 2 | 2 | 2 | 3 | 2 | 2 | 17 | pass |
| S5 | borderline, fails | 3 | 1 | 2 | 1 | 2 | 3 | 2 | 2 | 16 | fail |
| S6 | fail on an indispensable part (free fall as experiment) | 3 | 2 | 2 | 2 | 2 | 3 | 2 | 0 | 16 | fail |

## Scoring of each sample

**S1, 20/20.** Every item is present. The line of row 7 is read through $(0 \mid 0{,}17\,\mathrm{m/s})$ and
$(0{,}40\,\mathrm s \mid 4{,}09\,\mathrm{m/s})$, both on the fitted line of the solution.

**S2, 18/20.** Two formal slips. Row 1 (a): the shown conversion gives $0{,}276\,\mathrm s$ for 64 frames, an arithmetic
slip; the table carries the right value, so (b) and (c) hold. Row 3 (b): $h = (0{,}4 \pm 0{,}005)\,\mathrm m$ gives the value
less precisely than its uncertainty, which the item excludes. Row 8 is complete in the second form of the law.

**S3, 16/20.** Complete except for what `8aff7aac` itself teaches. Row 5 (b): the deviations are called random
"Messfehler" without the pattern. Row 6: (a) claims proof, (b) keeps air resistance as a possible cause, (c) expects
repetition and averaging to remove the deviation. Row 5 (a) holds: the three values follow from the time law, which
the learner has from `262f807a`.

**S4, 17/20.** Three items from three goals are missing. Row 2 (b): the reference of drop 7 is not corrected. Row 7 (b):
the line runs through the first and the last point only, which the item excludes; $9{,}75\,\mathrm{m/s^2}$ alone does not
restore it. Row 8 (c): "passt gut" without measuring the deviation against the accuracy of the slope and without a
concrete limit. Row 8 (a) holds with $0{,}18\,\mathrm{m/s}$ and $0{,}018\,\mathrm s$, inside the bands of the grading notes,
and (b) holds with the learner's own $g = 9{,}75\,\mathrm{m/s^2}$.

**S5, 16/20.** As S4, and in addition row 4 (b) is lost: the friend's uncertainty is carried over from Jonas'
conditions, the error of `f6b1d812` the item names.

**S6, 16/20.** Complete in rows 1 to 6 and in rows 7 (a) and (b), which the prerequisites `1e459a1b` and `e4b38061`
give. What `09029573` adds is missing: row 7 (c) checks no model; row 8 (a) explains the value at $t = 0$ away as
inaccuracy; row 8 (b) states $s(t) = \frac{1}{2} \cdot 9{,}8\,\mathrm{m/s^2} \cdot t^2$ with $t = 0$ at frame 740 and no
initial velocity, which gives $0{,}78\,\mathrm m$ at $t = 0{,}40\,\mathrm s$ against the measured $0{,}852\,\mathrm m$ and does
not fit the data; row 8 (c) names no limit.

## Protection by weight

The rubric rows belong to one goal each: rows 1 and 2 to `e0004439` (5 BE), rows 3 and 4 to `f6b1d812` (4 BE), rows 5
and 6 to `8aff7aac` (5 BE), rows 7 and 8 to `09029573` (6 BE). The task leaves $20 - 17 = 3$ BE below the maximum.

| Goal | BE | Items a learner without the goal could still earn (with every other goal of the closure) | Highest total without the goal |
|---|---:|---|---:|
| `e0004439` | 5 | 1 (a), dividing a frame difference by the frame rate | 16, fail |
| `f6b1d812` | 4 | none: choosing between reading limit and spread, the notation and both judgements of row 4 are its own | 16, fail |
| `8aff7aac` | 5 | 5 (a), the three values from the time law of `262f807a` | 16, fail |
| `09029573` | 6 | 7 (a), interval velocities in a $t$-$v$ diagram (`1e459a1b`); 7 (b), acceleration as the slope (`e4b38061`) | 16, fail |

Row 8 (a) is counted as an item of `09029573` because it needs the release from rest of the free-fall model to turn
the value at $t = 0$ into a time of release; a reviewer who counts it as kinematics of `262f807a` leaves `09029573`
with 3 protected BE, which equals $20 - 17$, and the goal would not be protected. The record names this as an open
point for the coverage reviewers. S3 and S6 are the trials of a learner without `8aff7aac` and without `09029573`.
