# Reading of the path · Kleinste Quadrate

| | |
|---|---|
| Block | Kleinste Quadrate (`454f042d-d860-5ce6-bce2-c7883585301e`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:6b10e755bcaa96d4e0f8797f52e485bf4f95c37fb448b0bc93962acf2783e366` |
| priorKnowledgeSha256 | `sha256:462a3d014ca85c10cae1fcd1ecdc3d3550fc61f73801baa84435ffebbe708029` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards), together with the items of the previous reading (path and English comparison) and the block's lines of the fix log, round 2, and asked for the comparison, a grade of the reader's own solution, fair grading, whether each previous item is resolved or declined with a reason that holds (a declined item reopened only by answering that reason), findings decided one by one with a reason, and a verdict. Labels: blocking for categories A to D, for a path that cannot be walked, and for an ambiguity or unstated convention (E, F) that would lead a learner or grader to a wrong result; listed for other E and F items; note for the rest. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 19, "Kleinste Quadrate"

## 1. The path

**Big question.** What is the best answer when a system has no solution?

**Goal 1: least-squares solution for an unsolvable system**
- **What it teaches.** For an unsolvable `Ax = b`, minimize `‖Ax − b‖²`. The minimizer `x̂` solves `AᵀAx̂ = Aᵀb`. `Ax̂ = p` is the projection of `b` onto `C(A)`, and `e = b − p` lies in `N(Aᵀ)`.
- **Carrying example.** The 3×2 system `x₁+x₂=6, x₁−x₂=2, 2x₁+x₂=3`. It gives `AᵀA = [[6,2],[2,3]]`, `Aᵀb = (14,7)`, `x̂ = (2,1)`, `p = (3,1,5)`, `e = (3,1,−2)`, and minimum 14.
- **Optimality.** The example compares `x = (4,2)`, which solves two equations exactly, and gets 49 = 14 + 35. The general proof is the identity `b − Ax = e + A(x̂ − x)` plus Pythagoras, which is spelled out as a formula.
- **Dependent columns.** The third column `a₁ − 2a₂` shows that `p` and the minimum stay the same, and the minimizers form the family `(2−s, 1+2s, s)`. The text also states that `AᵀA` is singular here but the normal equations stay solvable, without proof.
- **After this goal the learner can:**
  - compute `x̂`, `p` and `e`;
  - prove minimality for arbitrary `x`;
  - describe the full set of minimizers.
- **From example to general method.** This step is explicit. The numbers come first, then the general identity, then the uniqueness condition `Ax = Ax̂`.
- **Weak spot.** One goal text carries three things: the basic method, the proof, and the singular case. That is dense.

**Goal 2: best-fit line**
- **What it teaches.** The points `(tᵢ,bᵢ)` give `A = [1 | t]`, and the normal equations take the explicit sum form.
- **Carrying example.** The four points `(0,−1), (1,3), (2,5), (5,5)`. They give `4C+8D=12` and `8C+30D=38`, so `b = 1+t`, with heights `(1,2,3,6)`, errors `(−2,1,2,−1)` and sum of squares 10.
- **Two pictures.** The text also covers the two pictures (plane and ℝᵐ) and the consequences `Σeᵢ = 0`, `Σtᵢeᵢ = 0`. These come from `e ⟂` both columns.
- **New point.** The criterion for a new point that leaves the line unchanged is spelled out: its error must be 0, because the error sum has to stay 0.
- **After this goal the learner can:**
  - set up and solve the line fit;
  - read off `p`, `e`, and the two orthogonality sums;
  - name `b ↦ p` as a projection onto `C(A)`;
  - decide when an added point leaves the line unchanged.
- **From example to general method.** The sum-form normal matrix is given in general, and the example applies it. This is explicit.

**Order.** Goal 1 then goal 2 is the right order, because goal 2 is the special case `A = [1 | t]` of goal 1. The learner can recycle the proof and the singular-case reasoning. Nothing in the order hurts, apart from the density of goal 1.

## 2. My solution of the closing task

### Task 1

Columns: `a₁ = (1,0,2,−1)`, `a₂ = (2,1,1,0)`, `b = (1,−3,3,−1)`.

**No solution.** Suppose `x₁a₁ + x₂a₂ = b`.
- Row 2 gives `x₂ = −3`.
- Row 4 gives `−x₁ = −1`, so `x₁ = 1`.
- Row 1 then gives `1 + 2(−3) = −5 ≠ 1`.

So `b ∉ C(A)`. Alternative check: the `e` found below lies in `N(Aᵀ)` and satisfies `eᵀb = 1+6+0−1 = 6 ≠ 0`. This is the "orthogonal pairs" test from the prior knowledge.

**Normal equations.**
- `a₁·a₁ = 1+0+4+1 = 6`
- `a₁·a₂ = 2+0+2+0 = 4`
- `a₂·a₂ = 4+1+1+0 = 6`
- `a₁·b = 1+0+6+1 = 8`
- `a₂·b = 2−3+3+0 = 2`

So `AᵀA = [[6,4],[4,6]]`, `Aᵀb = (8,2)`.

**Elimination.** Subtract (2/3) times equation 1 from equation 2: `(6 − 8/3)x̂₂ = 2 − 16/3`, which is `(10/3)x̂₂ = −10/3`. So `x̂₂ = −1`. Then `6x̂₁ = 8 + 4 = 12`, so `x̂₁ = 2`.

**Result.** `x̂ = (2,−1)`.
- `p = 2a₁ − a₂ = (2,0,4,−2) − (2,1,1,0) = (0,−1,3,−2)`
- `e = b − p = (1,−2,0,1)`
- Check: `a₁·e = 1+0+0−1 = 0` and `a₂·e = 2−2+0+0 = 0`. ✓

**Proof of optimality.** Take any `x ∈ ℝ²`.
- `b − Ax = (b − Ax̂) + A(x̂ − x) = e + A(x̂ − x)`.
- `e ∈ N(Aᵀ)` is orthogonal to `C(A)`, and `A(x̂ − x) ∈ C(A)`.
- By Pythagoras, `‖Ax − b‖² = ‖e‖² + ‖A(x − x̂)‖² ≥ ‖e‖²`.

**Minimum and minimizers.**
- The minimum is `‖e‖² = 1+4+0+1 = 6`.
- Equality holds exactly when `A(x − x̂) = 0`.
- `a₂` is not a multiple of `a₁`, so the columns are independent and `N(A) = {0}`.
- Hence `x = x̂ = (2,−1)` is the only minimizer.

**Third column.** `a₃ = a₁ + a₂ = (3,1,3,−1)`. ✓
- `C(A')` is unchanged, so `p = (0,−1,3,−2)` is unchanged, and the minimum is still 6.
- For weights `(u,v,s)` the prediction is `(u+s)a₁ + (v+s)a₂`.
- Since `a₁, a₂` are independent, this equals `p` exactly when `u+s = 2` and `v+s = −1`.
- All minimizers are `(2−s, −1−s, s)` for any real `s`, that is `(2,−1,0) + s(−1,−1,1)`.
- The direction `(−1,−1,1)` spans `N(A')`, since `A'(1,1,−1) = a₁ + a₂ − a₃ = 0`.

Check against the singular normal equations:
- `A'ᵀA' = [[6,4,10],[4,6,10],[10,10,20]]` and `A'ᵀb = (8,2,10)`.
- `(2,−1,0)` gives `(8,2,10)`. ✓

**Method note.** I used the column-space and `Ax = p` argument rather than solving the singular 3×3 normal system. The path teaches both. The extension example in goal 1 does exactly this with `a₁ − 2a₂`.

### Task 2

Points `(1,2), (3,5), (4,5), (8,6)`.

**Sums.**
- `m = 4`
- `Σt = 16`
- `Σt² = 1+9+16+64 = 90`
- `Σb = 18`
- `Σtb = 2+15+20+48 = 85`

**Normal equations.** `4Ĉ + 16D̂ = 18` and `16Ĉ + 90D̂ = 85`. Subtracting 4 times the first from the second gives `26D̂ = 13`, so `D̂ = 1/2`. Then `4Ĉ = 18 − 8 = 10`, so `Ĉ = 5/2`.

**Line.** `b = 5/2 + t/2`.

**Heights and errors.**

| `t` | 1 | 3 | 4 | 8 |
|---|---|---|---|---|
| `pᵢ` | 3 | 4 | 4.5 | 6.5 |
| `eᵢ` | −1 | 1 | 0.5 | −0.5 |

- `Σe = −1+1+0.5−0.5 = 0`. ✓
- `Σte = −1+3+2−4 = 0`. ✓
- `‖e‖² = 1+1+0.25+0.25 = 2.5`.

**Orthogonality.** `Σeᵢ = 0` says `e ⟂` the ones column `(1,1,1,1)`. `Σtᵢeᵢ = 0` says `e ⟂` the time column `(1,3,4,8)`. Together, `e ∈ N(Aᵀ)`, so `e ⟂ C(A)`.

**Vector picture.**
- `b = (2,5,5,6) ∈ ℝ⁴` is projected onto `C(A) = span{(1,1,1,1), (1,3,4,8)}`, a plane in ℝ⁴.
- `p = (3,4,4.5,6.5)` is the vector of line heights.
- `e = (−1,1,0.5,−0.5)`.

**Fifth measurement at `t = 6`.**
- The line has height `5/2 + 3 = 5.5` there, so `b₅ = 5.5`.
- *Necessity.* If the line stays the same, the old errors stay, and their sum is 0. The new error sum for the new best line must also be 0, so `e₅ = 0`, which means `b₅ = 5.5`.
- *Sufficiency.* With `e₅ = 0`, the extended error vector `(e, 0)` is still orthogonal to both extended columns:
  - `Σe = 0`;
  - `Σte = 0 + 6·0 = 0`.
- So `(Ĉ, D̂) = (5/2, 1/2)` still solves the normal equations. The extended columns are independent, so this solution is unique.
- Check with the new sums `m=5, Σt=22, Σt²=126, Σb=23.5, Σtb=118`:
  - `5·2.5 + 22·0.5 = 23.5`. ✓
  - `22·2.5 + 126·0.5 = 118`. ✓

## 3. Gaps

I found no blocking gaps. Two minor points:

1. **Task 1, "why no solution".**
   - *Assumed:* a way to show `b ∉ C(A)` for a rectangular 4×2 system.
   - *Where the path stands:* the block's example does this only through its three-equation system. The classification goal is limited to square systems. The path does supply the column picture, the "lösbar iff `b` in span" statement, and the `N(Aᵀ)` test (prior knowledge).
   - *Severity:* minor. The row-by-row check above is school-level.

2. **Task 2, "why exactly this value" and Task 1 third column.**
   - *Assumed:* the converse direction (`e₅ = 0` really keeps the line) and uniqueness of the extended solution. The goal text compresses this, and the learner must reconstruct the converse.
   - *Related:* the claim that the normal equations remain solvable when `AᵀA` is singular is asserted without proof. It is not needed if the learner uses `Ax = p`.
   - *Severity:* minor.

## Call 2 · part A, the answer of call 1 and part B

# Second reading of block 19, "Kleinste Quadrate"

## 1. Comparison with the official solution

I recomputed every number independently.

**Task 1**
- Unsolvability: the official route (rows 2 and 4 force x = (1, −3), then row 1 gives −5 ≠ 1) matches mine.
- Normal equations: AᵀA = [[6,4],[4,6]] and Aᵀb = (8,2) are identical. The elimination with multiplier 2/3 and pivot 10/3 gives x̂ = (2, −1), p = (0, −1, 3, −2) and e = (1, −2, 0, 1), as in my solution.
- Optimality proof: both use b − Ax = e + A(x̂ − x), e ∈ N(Aᵀ) ⟂ C(A), and Pythagoras. The minimum is 6. Uniqueness follows because the columns are independent. The official example x = (1, −3) gives 52 = 6 + 46, which I verified (Ax − b = (−6, 0, −4, 0), and A(x − x̂) has squared length 46).
- Sum-of-squares form: the official alternative 6 + 6(u + 2v/3)² + (10/3)v² is correct. Expanding 6u² + 8uv + 6v² and completing the square reproduces it.
- Third column: my minimizer set (2 − s, −1 − s, s) equals the official (2, −1, 0) + s(1, 1, −1), with s replaced by −s. p is unchanged.

**Task 2**
- Sums 4, 16, 90, 18, 85 and the normal equations are identical. D̂ = 1/2 and Ĉ = 5/2.
- Heights (3, 4, 9/2, 13/2) and errors (−1, 1, 1/2, −1/2) are identical. Σe = 0 and Σte = −1 + 3 + 2 − 4 = 0.
- b₅ = 11/2. I checked the extended sums (5, 22, 126, 23.5, 118): 5·2.5 + 22·0.5 = 23.5 and 22·2.5 + 126·0.5 = 118.

I found no mathematical error in the official solution, and it matches the task text. All items asked for in the task carry a scoring step. Part A's worked numbers (3×2 example, the four-point line, the dependent-column family) are also correct.

## 2. My grade

| Step | Points |
|---|---|
| ls-normal | 0.75 (unsolvability, x̂, p and e) |
| ls-split | 1.25 |
| ls-inequality | 1.5 |
| ls-minimum | 0.5 |
| ls-equality | 0.75 |
| ls-dependent | 0.75 |
| fit-normal | 1 |
| fit-errors | 0.5 |
| fit-sums | 3.5 (both checks, each with its interpretation) |
| fit-picture | 0.25 |
| fit-backward | 0.25 (both directions argued) |

The total is **11 of 11**, so a learner who worked as I did passes with room to spare.

## 3. Fair grading

**(a) Alternative methods.** The rubric is generous and fits the task text.
- The completed-square route, the direct expansion, centred times, and solving the new normal equations with unknown b₅ are all named as accepted.
- "Oder auf einem anderen gültigen Lösungsweg" covers other elimination routes.
- My column-space route for the dependent third column fits ls-dependent.
- My justification of unsolvability through e ∈ N(Aᵀ) and eᵀb ≠ 0 fits "etwa so".
- Equivalent parametrizations of the minimizer family are covered by the grading principle.
- Only a route that skips the normal equations for x̂ is penalised, and the task demands them explicitly.

**(b) Small errors.** The grading principle caps a slip at 0.5 in its own step. Follow-on steps are graded with the learner's own x̂, e, line and heights. A slip therefore costs little. One edge case in `fit-sums` is raised as a finding below.

**(c) Indispensable performances.**
- The ceilings are consistent with the points: 11 − 4 = 7 for `minimality-proof` and 11 − 3.5 + 0.25 = 7.75 for `fitted-residual-checks`.
- Both are below the pass mark of 9, so a script cannot pass while omitting either entirely.
- Each goal has such a performance: goal 1 has the proof, goal 2 has the residual checks.
- The "backward" parts carry little weight. `ls-dependent`, `fit-picture` and `fit-backward` together are 1.25 points, so a script can fail all three and still reach 9.75. This is a note, not a failure of the rule.

## 4. Gaps again

My two first-round gaps close with part B.
1. "Why no solution": the official solution uses only school-level substitution, so this is not a gap.
2. "Converse of the new-point question": goal 2's text teaches both directions, and the rubric asks for nothing beyond it. Uniqueness of the extended line follows from the taught independence of the columns.
3. The solvability of singular normal equations is asserted but not proved in part A. It is not needed for the closing task.

The only new point is that the rubric names "positiv definiten Gramterm", "Konvexitätsbeweis" and "stationären Punkt". These are not taught, and the lecture note says positive definite comes later. They appear only as accepted alternatives, so no learner needs them.

## 5. Cards

Both cards are mathematically correct and match the path.
- Card 1 states the minimized quantity, the normal equations and that Ax̂ = p.
- Card 2 gives the two line normal equations with the correct sums.

Neither card covers the Pythagoras identity or the two orthogonality sums, which are the two indispensable performances. That is a coverage wish only.

## 6. Earlier items

**E1** (`fit-errors`): the current text grades with the learner's own line. It accepts the centred form b = 9/2 + (t − 4)/2 explicitly and excludes only models of another form, such as a line through the origin. This is resolved.

**E2** (`fit-sums`): the nonzero-sum rule now covers both causes, "früheren Rechenfehler" and a line that is not the least-squares line. A false 0 from a mis-addition is a small slip, capped at 0.5, with the interpretation still counting. This is resolved.

## Earlier items
- **resolved** · `fit-errors` · the step grades with the learner's own line, accepts the centred form b = 9/2 + ½(t − 4) with the same heights, and excludes only models of a different form such as a line through the origin.
- **resolved** · `fit-sums` · the rule covers a nonzero sum from any cause (earlier slip or a line that is not the least-squares line). A mis-addition that wrongly gives 0 is explicitly a small slip (at most 0.5) and the interpretation still counts.

## Findings
- **listed (E)** · step `fit-sums` · The rule treats a mis-addition that wrongly gives 0 as a small slip, but it is silent on the mirror case. There the learner's own errors are correct and an addition slip gives a nonzero sum that the learner then reads as orthogonality. The wording "ausgerechnete, von 0 verschiedene Summe … keinen Punkt" could cost up to 1.75 instead of 0.5. · Reason for the label: the step text itself says it does not override the grading principle, so a careful grader applies the 0.5 cap to a plain slip, and no wrong result is forced.
- **listed (E)** · step `ls-dependent` · The text says "für alle Zahlen s aus der Nullraumgeraden der Vielfachen von (1,1,−1)", which mixes the scalar s with the null-space line. It is unclear whether the null space must be stated explicitly. · Reason for the label: the intended content is clear (family (2,−1,0) + s(1,1,−1) plus p unchanged because C(A) is the same), and equivalent writings are accepted by the grading principle.
- **note** · general · The "apply backwards" skills carry little weight. `ls-dependent` 0.75, `fit-picture` 0.25 and `fit-backward` 0.25 together are 1.25 of 11, while `fit-sums` carries 3.5. A script can fail all of these and still reach 9.75. · Reason for the label: this is about distribution of points. Each goal still has a performance whose omission fails, so the pass rule is not violated.
- **note** · steps `ls-split` and `ls-inequality` · The rubric names "positiv definiter Gramterm", "Konvexitätsbeweis" and "stationärer Punkt" as accepted alternatives. These concepts are not taught by the path, and positive definite is explicitly deferred. · Reason for the label: no learner needs them, and the taught Pythagoras and completed-square routes earn full credit, so it is a wording point only.
- **note** · cards · The two cards are correct, but neither covers the Pythagoras decomposition or the facts Σeᵢ = 0 and Σtᵢeᵢ = 0, although these carry the two indispensable performances. · Reason for the label: this is a coverage wish, not an error or an inconsistency.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared every formula, number, condition, scoring step, and card. They match across the two editions:

- **Goal 1:** the worked example (A, b, AᵀA, Aᵀb, x̂ = (2, 1), p = (3, 1, 5), e = (3, 1, −2), 14, 49 = 14 + 35), the third-column extension (2−s, 1+2s, s), the image, and all four comic panels, including the x = (3, 1) answer of 20 and the (2−2s, 1, s) family.
- **Goal 2:** the normal-equation matrix, the four-point example (sums 8, 30, 12, 38; line 1 + t; heights 1, 2, 3, 6; errors −2, 1, 2, −1; minimum 10), the extra observation at t = 3 (height 4), the (3,1) and (3,5) example (mean 3, minimum 8), and the three-point comic (line 3t, e = (1, −2, 1)).
- **Closing task:**
  - Item 1 uses the same matrix A, the same b, and the third column (3, 1, 3, −1).
  - Item 2 uses the same points (1, 2), (3, 5), (4, 5), (8, 6), and the fifth measurement is at t = 6 in both.
  - The pass mark is 9 of 11 in both, and the practice links and problem numbers match.
- **Model solution and scoring:** x̂ = (2, −1), p, e, the minimum 6, 52 = 6 + 46, the solutions (2, −1, 0) + s(1, 1, −1), and Ĉ = 5/2, D̂ = 1/2 with heights, errors, and b₅ = 11/2. The step points (0.75, 1.25, 1.5, 0.5, 0.75, 0.75, 1, 0.5, 3.5, 0.25, 0.25) sum to 11 in both. The fit-sums partial-credit rules (0.25, 0.75 and 1 per sum, 1.75 and 1.5), the follow-through rules, the two indispensable performances (partial points 0 and 0.25, ceilings 7 and 7.75), and both cards are the same.

English edition: equivalent
