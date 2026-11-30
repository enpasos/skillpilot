# N1 · author scores (sealed)

Sealed by the task author (slice A1) on 30 November 2026 before any independent marking. Markers score
`a1-n1-samples.md` blind and compare afterwards; this file is not changed after the seal, a disagreement is recorded
beside it. Rubric rows 1 to 7 of `n1-gang-im-flur`, each scored by its items (a), (b), (c). Pass mark 17 of 20.

| Sample | Category | Row 1 | Row 2 | Row 3 | Row 4 | Row 5 | Row 6 | Row 7 | Total | Result |
|---|---|---|---|---|---|---|---|---|---|---|
| S1 | complete | 3 | 3 | 3 | 2 | 3 | 3 | 3 | 20 | pass |
| S2 | pass with two small formal errors | 3 | 3 | 3 | 1 | 2 | 3 | 3 | 18 | pass |
| S3 | fail on an indispensable part (instantaneous velocity) | 3 | 3 | 3 | 2 | 3 | 0 | 1 | 15 | fail |
| S4 | borderline, passes | 2 | 3 | 2 | 2 | 2 | 3 | 3 | 17 | pass |
| S5 | borderline, fails | 2 | 2 | 2 | 2 | 2 | 3 | 3 | 16 | fail |

## Scoring of each sample

**S1, 20/20.** Every item is present. Row 6 uses its own tangent points $(1{,}2\,\mathrm s \mid 47\,\mathrm{cm})$ and
$(1{,}8\,\mathrm s \mid 83\,\mathrm{cm})$; they lie on the tangent of the solution, so (a) and (b) hold.

**S2, 18/20.** Two slips, each charged once where it arises. Row 4 (a) is lost: Tom's velocity is computed as
$110\,\mathrm{cm/s}$, and "fast so schnell" does not recognise equal velocities; (b) holds, because the reason given is
the slope and not the height of the line. Row 5 (a) is lost for the unit slip $27{,}5\,\mathrm{m/s}$; (b) and (c) do not
depend on it. Nothing else follows from either slip.

**S3, 15/20.** The work is complete up to row 5, then misses what `bf8517a9` itself teaches. Row 6: a single secant
starting at $1{,}5\,\mathrm s$ is excluded from (a) by the rubric, $0{,}90\,\mathrm{m/s}$ lies outside the band of (b), and
the comparison in (c) is void because the sample compares the secant with itself. Row 7: Ben's claim is accepted, so
(a) and (b) are lost; Mia's claim is judged with the reading accuracy, so (c) holds, as it rests on `ce431132`. Row 5 (b)
holds: "Steigungen der Verbindungsgeraden von Anfangs- und Endpunkt" names the secant.

**S4, 17/20.** Three items are missing, each from a different goal. Row 1 (c): the accuracy of the position is stated
without its reason and the time is not discussed. Row 3 (a): "ungefähr gleich" without relating the spread of
$59\,\mathrm{cm}$ to $61\,\mathrm{cm}$ to the reading accuracy. Row 5 (c): the zero average is explained with "weil Lena in
dieser Zeit steht", which is false for $4{,}0\,\mathrm s$ to $5{,}0\,\mathrm s$ and $6{,}0\,\mathrm s$ to $7{,}0\,\mathrm s$.

**S5, 16/20.** As S4, and in addition row 2 (c) is lost: the falling graph after $6{,}0\,\mathrm s$ is read as slowing
down, the misconception the rubric names, and the negative direction and the slower return are missing. One more lost
item than S4 turns the borderline pass into a fail.

## Protection by weight

The rubric rows belong to one goal each: rows 1 and 2 to `ce431132` (6 BE), rows 3 and 4 to `971beafa` (5 BE), rows
5 to 7 to `bf8517a9` (9 BE). The task leaves $20 - 17 = 3$ BE below the maximum, so a goal is protected when a learner
without it cannot earn more than its BE minus 4.

| Goal | BE | Items a learner without the goal could still earn (with every other goal of the closure) | Highest total without the goal |
|---|---:|---|---:|
| `ce431132` | 6 | 1 (a), the arithmetic of the table; 2 (a), plotting points (Mathematics: points in a coordinate system, axes and scales) | 16, fail |
| `971beafa` | 5 | 3 (a), recognising equal changes in equal times (Sek I `ae67bcf1`), only if the reading accuracy is also used, which `ce431132` gives | 16, fail |
| `bf8517a9` | 9 | 5 (a), quotients computed mechanically with the velocity definition of `971beafa`; 5 (b), if "slope of the connecting line" is carried over from uniform motion; 7 (c), which rests on the reading accuracy | 14, fail |

S3 is the trial of a learner without `bf8517a9` in otherwise complete work and reaches 15. S5 shows that the
misconception of the falling graph together with two other single losses fails.
