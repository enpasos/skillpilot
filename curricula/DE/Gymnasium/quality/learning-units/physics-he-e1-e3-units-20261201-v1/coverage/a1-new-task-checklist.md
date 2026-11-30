# New E.1 tasks N1, N2, N3 · rules of the brief, ticked

Slice A1, 30 November 2026, base `origin/main` `4a10b10cbe`. One section per task: its bindings, the rules of section
1 of the brief with the evidence for each, and the knowledge-context reading. The tasks are candidates: two
independent markers per task score the sample answers in `../trials/`, two coverage reviewers per task decide the
coverage, and slice A5 integrates.

## Bindings

Recomputed with `readLearningUnitAssessmentSource` (`app/scripts/lib/learningUnitAssessmentSource.ts`) and
`assessmentReviewRevisions` on the parsed task, solution and scoring. The assessment ids follow the rule of
`applyLearningUnitAssessments.mjs` for the proposed `shortKey` in `../candidates/a1-assessment-declarations.json`.

| Task | Assessment id (proposed) | Source file SHA-256 | Section hash | `taskRevision` | `rubricRevision` |
|---|---|---|---|---|---|
| N1 `n1-gang-im-flur` | `ae738de0-ef12-5e93-8451-150d6adf2881` | `2a1280594736f71320ef71fa0c235e6b59316096ba944170d1f29b88702b7907` | `57e2bf17b1d4184fde93c118394f19758013ad8504f740f0849eb2a2ca1920d8` | `sha256:2f6d6e234b24966c0f2683fffe43c2c22c3c50e55dcc222eccd7632384df5bbb` | `sha256:219b65562aa3b573444f21c3b94b7b809060d16f7e5474ecfbd6c1440be8e2dd` |
| N2 `n2-fall-im-zeitlupenvideo` | `11181525-072f-53cf-8c9a-6d9e8008a443` | `91fd8eb52ae2a0dae1bebf1599152e1da61f3414790d73cfa89d25383349f114` | `6eefe29b526ff113fd12e2b17896823c27cc18280e5c18bff4c7a613bdae6e3d` | `sha256:50631295b19e192e145d26b2a625ec8b1a8bbba5b7b6912da5a28413f4b9d37b` | `sha256:248f7881b870fcd78c0ac68d042b32bc13202f314c00c557eb468e734ec4d0ca` |
| N3 `n3-kugel-und-feder` | `1445bb91-3427-5d5e-840a-852e27083eaf` | `af67ec5cbb576b5050499c66e9eb7487fd58fa8359dd34510bc2a8b921cca682` | `a9d3e3b962ff5a54373286bbf7d5a54fbeaac62514bff4e95f1c868abd2936dc` | `sha256:09823e1b2356a134e1516bab733c68c95720e25bcb92380bfc571e8bfea4988c` | `sha256:e40f195fb5856f0061cff66c08956c4682817c15407153adef01266698628187` |

Parse output (steps as `id:BE`):

```
a1-n1-gang-im-flur.md 20 17 he_e1_u1_walk_velocity_1:3 _2:3 _3:3 _4:2 _5:3 _6:3 _7:3
a1-n2-fall-im-zeitlupenvideo.md 20 17 he_e1_u2_free_fall_video_1:3 _2:2 _3:2 _4:2 _5:2 _6:3 _7:3 _8:3
a1-n3-kugel-und-feder.md 12 10 he_e1_u3_ball_and_feather_1:3 _2:3 _3:3 _4:3
```

Sealed author scores (marked blind against the sample files):

| File | SHA-256 |
|---|---|
| `../trials/a1-n1-samples.md` | `790e8aeb9bf69b91e2d29507e8ece0182a1ff5459748af0e496704062328d385` |
| `../trials/a1-n1-author-scores.md` | `743f901e5ae795a80317334993a8e5ed38e4a8313e7ac9da2815e567418d6b5d` |
| `../trials/a1-n2-samples.md` | `d93ef6855f904e2a6d92a094e328bbf8996c96eb61de1d18dd874ff1cec8656f` |
| `../trials/a1-n2-author-scores.md` | `f503ebfb3525cecb0f3525ca28cdce0233fd981af77e7e365e6b673d1a6879c1` |
| `../trials/a1-n3-samples.md` | `2f8a5cce091b6c67bfc99123c56f1e6edf6a38dab0ec88fdf4e398f5bf881ced` |
| `../trials/a1-n3-author-scores.md` | `5064eccae4a66e69540ac3d9df7d04629124dfd08eee91aa9f352de57433981b` |

## Rules of section 1, per task

| Rule | N1 | N2 | N3 |
|---|---|---|---|
| Nothing named, placed or marked voluntary | yes; no such word in the slice's files | yes | yes |
| No byte of an existing goal or task changes | yes; `git diff --stat origin/main` shows only the two folders | yes | yes |
| Pass mark at most 85 %, whole points | 17 of 20 | 17 of 20 | 10 of 12 (83 %) |
| Every covered goal protected by its weight, $\text{points}(g) > \text{max} - \text{pass}$ | `ce431132` 6, `971beafa` 5, `bf8517a9` 9; each $> 3$ | `e0004439` 5, `f6b1d812` 4, `8aff7aac` 5, `09029573` 6; each $> 3$ | `d9a6ea85` 12 $> 2$ |
| A learner without the goal fails (protection table in `../trials/`) | highest totals 16, 16, 14 | 16, 16, 16, 16; row 8 (a) of `09029573` is open, see below | at most 4 |
| At most five goals | 3 | 4 | 1 |
| `requires` reach every covered goal | `bf8517a9` reaches `971beafa` and `ce431132` | `09029573` reaches `f6b1d812` and `8aff7aac`; `e0004439` covers itself | `d9a6ea85` |
| `requires` transitively minimal | one entry | neither of `09029573` and `e0004439` lies in the closure of the other | one entry |
| TeX: `formula_findings` returns nothing | 0 findings in task, solution, grading notes and rubric | 0 | 0 |
| Arrows of directed quantities | none drawn or read; velocities are signed numbers on one axis | none; the axis direction is stated in words | none |
| Experimental goals | own recording allowed in parts 1 and 2; otherwise Lena's raw video readings | own drops allowed in parts 1, 2, 7 and 8; otherwise Jonas' raw notes; the rubric credits the same items on both routes, and the source is named as own or supplied | own home experiment in part 4, or the stated observation |
| German, English titles and descriptions | declaration candidate | declaration candidate | declaration candidate |
| Four sample answers or more with sealed scores | 5 (complete, two slips, missing goal, borderline pass, borderline fail) | 6 (as N1, and a second missing goal) | 5 |

The goal-to-row assignment is: N1 rows 1 and 2 `ce431132`, rows 3 and 4 `971beafa`, rows 5 to 7 `bf8517a9`; N2 rows 1
and 2 `e0004439`, rows 3 and 4 `f6b1d812`, rows 5 and 6 `8aff7aac`, rows 7 and 8 `09029573`; N3 all rows `d9a6ea85`.

The transitive check ran on the catalog of the base with a closure over `requires`; no entry of a `requires` list lies
in the closure of another.

## Knowledge context, read for every covered goal

Command for each goal: `npm --prefix app run knowledge-context -- <goalId> --full` on the base. A task is taken after
all goals of its `requires` closure, so its context is the union of the contexts of its covered goals.

**N1.**
- `ce431132` (rows 1 and 2). Secured: points and lines in a coordinate system, axes, scales and units (Mathematics),
  distance-time diagrams (Sek I `ae67bcf1`). Own: experimental recording, position-time data, rest, direction, faster
  and slower sections, measurement resolution. Terms checked: Bildnummer and Bildrate (division, basic knowledge),
  Ablesegenauigkeit (own: resolution), Ortsnullpunkt and positive Richtung (own), $t$-$s$-Diagramm (own). Decimal numbers
  are not in the context of `ce431132` itself but in that of `bf8517a9`, which the task requires.
- `971beafa` (rows 3 and 4). Secured: `ce431132`, linear functions. Own: uniform motion in a diagram, definition of
  velocity, its magnitude. Terms checked: $v = \frac{\Delta s}{\Delta t}$, Vorzeichen, Betrag, Steigung. No time-position
  law: the law of uniform motion belongs to `262f807a`, not secured, so part 4 asks for slopes only.
- `bf8517a9` (rows 5 to 7). Secured: `971beafa`, `ce431132`, proportional and linear functions, rational numbers. Own:
  average velocity over an interval, instantaneous velocity at an instant, secant and tangent slopes. Not secured and
  not used: "Messabweichungen und Fehlerarten unterscheiden", uncertainty notation with $\pm$ (Mia's judgement is in
  words), derivatives and limits of Mathematics (the shrinking secants are numbers that stay equal, with no limit).

**N2.**
- `e0004439` (rows 1 and 2). Secured: SI units in examples. Own: pairs of height and time with units, data source,
  height references, start and end of timing. Terms checked: Bildrate, Freigabebild, Bezugspunkt, Durchmesser.
- `f6b1d812` (rows 3 and 4). Secured: `8aff7aac`, adding and subtracting rational numbers. Own: values with suitable
  uncertainty and their notation; comparison of ranges. Not secured and not used: "Mittelwert und Streuung aus
  Messreihen bestimmen" (`f23fdfa9`), so the task uses the middle of the range and the grading notes accept a mean
  without asking for it; "Signifikante Stellen korrekt verwenden", so the rubric asks only that the value is not more
  precise than its uncertainty.
- `8aff7aac` (rows 5 and 6). Own: systematic and random deviations. Terms checked: Literaturwert (given in part 5),
  $g = \frac{2h}{t^2}$ (from $h = \frac{1}{2} g t^2$, `262f807a`, secured, and given in the task), Wiederholung,
  Luftwiderstand (named by the free-fall model of `09029573`, secured).
- `09029573` (rows 7 and 8). Secured: `262f807a`, `1e459a1b`, `e4b38061`, `f6b1d812`, `8aff7aac`. Own: free-fall
  investigation, graphical evaluation, $g$ in the model without air resistance, time-position law with initial
  conditions, deviation from the literature value (KCGO row). Not secured and not used: "Methode: Linearisierung von
  Messkurven" (`264dc31c`), so the graphical route is the $t$-$v$ diagram of `1e459a1b`, not $h$ over $t^2$; square
  roots, so no time is computed from a height. The best-fit line is described in words ("eine Gerade, die möglichst
  gut zu allen Punkten passt"); no catalog goal teaches it, the review judges it as basic knowledge.

**N3.**
- `d9a6ea85` (rows 1 to 4). Secured: `09029573` and its closure, including $h = \frac{1}{2} g t^2$, $g$, measurement
  accuracy and the model without air resistance. Own: light and heavy bodies in air and vacuum, air resistance as the
  cause, equal initial conditions. Not secured and not used: Newton's axioms, "Gravitationsgesetz und Gewichtskraft",
  "Fallbewegung mit Luftwiderstand und Grenzgeschwindigkeit". The explanations stay with "die Luft bremst" and with
  mass as a quantity; no force, no terminal velocity.

**Cards** (`../candidates/a1-cards.de.json`, `.en.json`), each read against the context of its origin goal:
`physics_e1_ts_diagram_reading` uses only reading and resolution (`ce431132`); `physics_e1_secant_tangent` uses
$\bar v = \frac{s(t_2) - s(t_1)}{t_2 - t_1}$, secant and tangent (`bf8517a9`); `physics_e1_drop_log` uses units and
references (`e0004439`); `physics_e1_uncertainty_notation` uses reading limit, spread and $\pm$ notation
(`f6b1d812`); `physics_e1_ball_feather_vacuum` uses air resistance, vacuum and $g$ (`d9a6ea85`). No card uses a force.

**Openings** (`../candidates/a1-openings.json`). An orientation goal assumes and tests no knowledge; each promise names
only goals of its unit: U1 `ce431132`, `971beafa`, `bf8517a9`; U3 `d9a6ea85`, `d6dc0e02`; U4 `89a8cf15`, with the
question of the E.1 opening as its answer. The introduction records validate against
`contracts/unit-learning-material/v4/material.schema.json`.

## Open points for the coverage reviewers and the markers

1. **N2 row 8 (a).** Counted for `09029573` because turning the value at $t = 0$ into a time of release needs the
   release from rest of the free-fall model. If it is counted as kinematics of `262f807a`, `09029573` keeps 3 protected
   BE, equal to $20 - 17$, and is not protected; the remedy would be one more own item of `09029573` in place of an
   item of `8aff7aac` or `e0004439`, not a higher pass mark.
2. **Supplied data and the experimental goals.** N1 offers Lena's raw readings and N2 Jonas' raw notes beside the own
   measurement; the brief leaves to the coverage review whether supplied data evidence `09029573` (and `ce431132`).
3. **`971beafa` in N1.** N1 protects it by weight. Declare it covered in N1 only if the review of part A does not
   confirm it there, or keep both; `ce431132` and `bf8517a9` are N1's in any case.
4. **N3 is conditional** on the review of part C; see `a1-review-inputs-kept-tasks.md`.
5. **Own data in the rubric.** Rows 1 and 2 of N1 and rows 1, 2, 7 and 8 of N2 are scored with the same items on own
   data; no sample uses own data. A marker trial with an own recording is still to do.
