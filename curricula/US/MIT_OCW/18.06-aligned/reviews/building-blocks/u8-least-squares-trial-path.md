# Reading of the path · Kleinste Quadrate

| | |
|---|---|
| Block | Kleinste Quadrate (`454f042d-d860-5ce6-bce2-c7883585301e`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:8df7b2e780bb2c846f8479e40ed3ab4747a6cb259771294b8028207e272aad9e` |
| priorKnowledgeSha256 | `sha256:462a3d014ca85c10cae1fcd1ecdc3d3550fc61f73801baa84435ffebbe708029` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review: Building block 19, "Kleinste Quadrate"

## 1. The path

**Big question.** What is the best answer when a system has no solution? The block answers with the least-squares solution, justified by Pythagoras. The closing task checks three things: proving optimality, fitting a line, and running the connections backwards.

**Goal 1: Determine a least-squares solution of an unsolvable system.**
- **What it teaches.**
  - Minimising ‖Ax−b‖² leads to the normal equations AᵀAx̂ = Aᵀb.
  - Ax̂ is the projection p of b onto C(A), and e = b−p lies in N(Aᵀ).
  - Optimality follows from b−Ax = e + A(x̂−x). The two parts are orthogonal, so ‖Ax−b‖² = ‖e‖² + ‖A(x−x̂)‖² ≥ ‖e‖².
  - Equality holds exactly when Ax = Ax̂. For independent columns x̂ is unique. For dependent columns, x̂ + N(A) gives all minimisers, with the same p.
- **Worked example.** A is 3×2 with b = (6,2,3).
  - It runs through AᵀA, Aᵀb, elimination (multiplier 1/3) and back substitution, giving x̂ = (2,1), p = (3,1,5), e = (3,1,−2) and ‖e‖² = 14.
  - It checks e ⊥ both columns.
  - It compares the "two exact equations" candidate (4,2), where 49 = 14 + 35.
  - A second worked variant adds a dependent third column a₁−2a₂ and derives all minimisers (2−s, 1+2s, s) with the same p.
- **After this goal the learner can** solve the normal equations, find p and e, prove optimality for arbitrary x, and describe the minimiser set for dependent columns.
- **Example to general method.** The general statement and proof come first, then the numbers. The dependent-column case is also worked explicitly. This is very explicit. The only compressed step is "e ∈ N(Aᵀ), hence e ⊥ A(x̂−x)". That step is covered by the prior goal on the orthogonal pairs.

**Goal 2: Determine a best-fit line.**
- **What it teaches.**
  - A = [1 t], x = (C,D), and the normal equations are written with the sums m, Σt, Σt², Σb, Σtb.
  - p holds the line heights and e the signed vertical errors.
  - Σe = 0 and Σtᵢeᵢ = 0 because e ⊥ both columns.
  - There are two pictures: points in the (t,b)-plane, and b projected onto C(A) in ℝᵐ.
  - A new point leaves the line unchanged exactly when it lies on the line. The reason is that the errors must sum to 0.
- **Worked example.** The points (0,−1), (1,3), (2,5), (5,5).
  - The sums are computed.
  - Elimination gives Ĉ = D̂ = 1, with heights (1,2,3,6) and errors (−2,1,2,−1).
  - Both sums are checked, and the minimum is 10.
  - Two more cases are worked: a fifth point at t = 3 (height must be 4), and repeated times.
- **After this goal the learner can** set up and solve the line fit, read p and e, explain the orthogonality, and decide which new point keeps the line.
- **Example to general method.** The general formula with the sums comes first, then the example. The "new point" argument is given in general form, but in a dense paragraph. The learner must reconstruct both directions of "exactly then".

**Order.** Goal 1 before goal 2 is right: goal 2 is the special case A = [1 t], and it reuses p, e and orthogonality. Nothing in goal 2 is needed earlier. The dependent-column variant at the end of goal 1 prepares the last part of task 1 directly.

## 2. My solution of the closing task

### Task 1

A = [[1,2],[0,1],[2,1],[−1,0]] with columns a₁ = (1,0,2,−1) and a₂ = (2,1,1,0). b = (1,−3,3,−1).

**No solution.**
- A combination x₁a₁ + x₂a₂ = b needs row 2: x₂ = −3, and row 4: −x₁ = −1, so x₁ = 1.
- Row 1 then gives 1 + 2(−3) = −5 ≠ 1. So b ∉ C(A) and Ax = b has no solution.
- Alternative check: e = (1,−2,0,1) from below lies in N(Aᵀ), and eᵀb = 1+6+0−1 = 6 ≠ 0. A solvable b would be orthogonal to N(Aᵀ).

**Normal equations.**
- a₁·a₁ = 1+0+4+1 = 6, a₁·a₂ = 2+0+2+0 = 4, a₂·a₂ = 4+1+1+0 = 6.
- a₁·b = 1+0+6+1 = 8 and a₂·b = 2−3+3+0 = 2.
- So AᵀA = [[6,4],[4,6]] and Aᵀb = (8,2).
- The equations are 6x̂₁ + 4x̂₂ = 8 and 4x̂₁ + 6x̂₂ = 2.
- Subtract 2/3 of the first from the second: (6 − 8/3)x̂₂ = 2 − 16/3, i.e. (10/3)x̂₂ = −10/3. So x̂₂ = −1.
- Then 6x̂₁ = 8 + 4 = 12, so x̂₁ = 2. Hence **x̂ = (2,−1)**.

**p and e.**
- p = 2a₁ − a₂ = (2,0,4,−2) − (2,1,1,0) = **(0,−1,3,−2)**.
- e = b − p = **(1,−2,0,1)**.
- Check: a₁·e = 1+0+0−1 = 0 and a₂·e = 2−2+0+0 = 0. So e ∈ N(Aᵀ).
- ‖e‖² = 1+4+0+1 = 6.

**Proof of optimality, for arbitrary x ∈ ℝ².**
- b − Ax = (b − Ax̂) + A(x̂ − x) = e + A(x̂ − x).
- e ∈ N(Aᵀ) is orthogonal to C(A), and A(x̂−x) ∈ C(A). So the two parts are orthogonal.
- Pythagoras gives ‖Ax−b‖² = ‖e‖² + ‖A(x−x̂)‖² = 6 + ‖A(x−x̂)‖² ≥ 6.

**Minimum and minimisers.**
- The minimum is **6**.
- Equality needs A(x−x̂) = 0, i.e. x−x̂ ∈ N(A).
- The columns a₁, a₂ are independent, since neither is a multiple of the other. So N(A) = {0}.
- Hence x̂ = (2,−1) is the **only** minimiser.

**Third column.**
- a₃ = a₁ + a₂ = (3,1,3,−1), as given. The column space is unchanged, so **p = (0,−1,3,−2) stays the same**.
- For weights (u,v,s): the prediction is (u+s)a₁ + (v+s)a₂.
- Since a₁, a₂ are independent, it equals p exactly when u+s = 2 and v+s = −1.
- So all least-squares solutions are **(2−s, −1−s, s)** for any real s. Equivalently (2,−1,0) + s(−1,−1,1), with N(A′) spanned by (1,1,−1).
- Each has squared error 6.
- Check with the new normal equations. A′ᵀA′ = [[6,4,10],[4,6,10],[10,10,20]] and A′ᵀb = (8,2,10). The vector (2,−1,0) gives (12−4, 8−6, 20−10) = (8,2,10). ✓

### Task 2

Points: (1,2), (3,5), (4,5), (8,6), so t = (1,3,4,8) and b = (2,5,5,6).

**Sums.**
- m = 4, Σt = 16, Σt² = 1+9+16+64 = 90.
- Σb = 18, Σtb = 2+15+20+48 = 85.

**Normal equations.**
- 4Ĉ + 16D̂ = 18 and 16Ĉ + 90D̂ = 85.
- Subtract 4 times the first from the second: 26D̂ = 13, so D̂ = 1/2.
- Then 4Ĉ = 18 − 8 = 10, so Ĉ = 5/2.
- The line is **b = 5/2 + t/2**.

**Heights and errors.**
- Heights: p = (3, 4, 4.5, 6.5).
- Errors: e = b − p = (−1, 1, 0.5, −0.5).

**Checks.**
- Σe = −1+1+0.5−0.5 = 0. ✓
- Σtᵢeᵢ = −1+3+2−4 = 0. ✓
- ‖e‖² = 1+1+0.25+0.25 = 2.5.

**Meaning of the two sums.**
- Σe = 0 says e ⊥ the ones column (1,1,1,1).
- Σtᵢeᵢ = 0 says e ⊥ the time column (1,3,4,8).
- So e is orthogonal to all of C(A), i.e. e ∈ N(Aᵀ).

**Vector picture.**
- The vector b = (2,5,5,6) ∈ ℝ⁴ is projected onto the plane C(A) = span{(1,1,1,1), (1,3,4,8)}.
- p = (3,4,4.5,6.5) ∈ C(A) is the vector of line heights.
- e = (−1,1,0.5,−0.5) ∈ N(Aᵀ) is the vector of vertical errors.

**Fifth measurement at t = 6.**
- The line has height 5/2 + 3 = **5.5** at t = 6. So b₅ = 5.5.
- Why this value:
  - With b₅ = 5.5 the new error is 0. The old errors stay orthogonal to the extended columns (1,1,1,1,1) and (1,3,4,8,6): Σe = 0 and Σtᵢeᵢ + 6·0 = 0.
  - So p′ = (p, 5.5) and e′ = (e, 0) satisfy the new normal equations, and the same (Ĉ, D̂) solves them.
  - Conversely, if the line stays the same, the old errors are unchanged and sum to 0. The new line's errors must also sum to 0, so e₅ = 0, i.e. b₅ = 5.5.
- Numeric check:
  - The new sums are Σt = 22, Σt² = 126, Σb = 23.5, Σtb = 118.
  - Then 5(2.5) + 22(0.5) = 23.5 ✓ and 22(2.5) + 126(0.5) = 118 ✓.

**Methods I would naturally use but did not.**
- I would use the 2×2 inverse formula (AᵀA)⁻¹ for the normal equations. The path teaches elimination instead, and I used that.
- I would minimise the quadratic with partial derivatives or by completing the square. The path teaches the Pythagoras argument instead, which is equivalent and sufficient.

## 3. Gaps

I found **no blocking gaps** and no real gap against the path.

- **Task 1, "why no solution" (minor, bordering on none).**
  - Goal 1 only says that b is "typically" outside C(A), and gives no explicit test for a rectangular system.
  - The learner can bridge this with direct substitution, which is school algebra, or with the test from the prior goal on the orthogonal pairs ("a y ∈ N(Aᵀ) with yᵀb ≠ 0 shows there is no solution"). Both are available.
- **Task 1, proof for arbitrary x (very minor).**
  - The step "e ∈ N(Aᵀ) therefore e ⊥ A(x̂−x)" is one line, and the learner must write it out. It is covered by the prior goal on the orthogonal pairs, and goal 1 models it.
- **Task 2, "exactly this value" (very minor).**
  - The goal 2 text gives the two directions in a compressed paragraph. The learner has to unpack it: sufficiency through orthogonality of (e,0), necessity through Σe = 0. The material is present, and there is also a worked analogue at t = 3.
- **Arithmetic.** The data lead to fractions (D̂ = 1/2, multiplier 2/3). This is general school mathematics.

I rechecked the worked examples in part A (goal 1: A(4,2)−b = (0,0,7), 49 = 14 + 35; goal 2: the sums and the heights (1,2,3,6)). I found no arithmetic errors there.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 19, "Kleinste Quadrate" (part B)

## 1. Comparison with the official solution

I recomputed everything and found no mathematical error in the official solution or the rubric.

| Item | My result | Official | Verdict |
|---|---|---|---|
| Unsolvability | rows 2 and 4 force (1, −3); row 1 gives −5 ≠ 1 | same | agree |
| AᵀA, Aᵀb | [[6,4],[4,6]], (8,2) | same | agree |
| x̂, p, e, ‖e‖² | (2,−1), (0,−1,3,−2), (1,−2,0,1), 6 | same | agree |
| Proof of optimality | b−Ax = e + A(x̂−x), Pythagoras | same | agree |
| Minimiser | unique, because the columns are independent | same | agree |
| Third column | (2−s, −1−s, s), p unchanged | (2,−1,0) + s(1,1,−1) | same set, parameter s ↔ −s |
| Line | C = 5/2, D = 1/2 | same | agree |
| Heights p | (3, 4, 4.5, 6.5) | same | agree |
| Errors e | (−1, 1, 0.5, −0.5) | same | agree |
| Sums | Σe = 0, Σtᵢeᵢ = −1+3+2−4 = 0 | same | agree |
| b₅ | 5.5 | 11/2 | agree |

Further checks:
- The comparison value 52 = 6 + 46 is correct: A(1,−3) − b = (−6,0,−4,0), and A(−1,−2) = (−5,−2,−4,1) has squared length 46.
- The sum-of-squares form 6 + 6(u+⅔v)² + (10/3)v² is correct.
- The step points add up to 5.5 + 5.5 = 11.
- Both indispensable ceilings are correct: 11 − 4 = 7, and 11 − 3.5 + 0.25 = 7.75.
- The model solution's argument for "exactly b₅ = 11/2" matches my own and covers both directions.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| ls-normal | 0.75 | substitution argument, x̂, p, e all correct |
| ls-split | 1.25 | decomposition given, e ∈ N(Aᵀ) ⊥ C(A) justified |
| ls-inequality | 1.5 | Pythagoras for arbitrary x |
| ls-minimum | 0.5 | value 6 |
| ls-equality | 0.75 | A(x−x̂) = 0 and independent columns give only x̂ |
| ls-dependent | 0.75 | solution set and unchanged p, with reason |
| fit-normal | 1 | |
| fit-errors | 0.5 | |
| fit-sums | 3.5 | both sums computed and read as e ⊥ ones column and e ⊥ time column |
| fit-picture | 0.25 | |
| fit-backward | 0.25 | both directions given |
| **Total** | **11 / 11** | |

A learner who followed the path and worked as I did passes comfortably. The pass mark of 9 leaves room for about two single slips of 0.5 each.

## 3. Fair grading

**(a) Alternative methods.**
- Elimination, or another valid way to solve the normal equations, is explicitly allowed.
- Centred times are allowed, though the link back to the original time column is only vaguely required.
- Full expansion into a sum of squares is allowed for ls-split, ls-inequality and ls-equality.
- Solving the new normal equations with unknown b₅ is allowed.
- Using eᵀb ≠ 0 for unsolvability is covered by "etwa so".
- Nothing correct is penalised by the step texts. Two gaps remain:
  - How a derived but wrong x̂ or line interacts with the orthogonality steps is not stated (see the findings).
  - The partial-credit scale in fit-sums is unclear (see the findings).

**(b) Small errors.**
- The 0.5 cap, applied once, with no follow-on deductions, works well for arithmetic slips.
- It breaks down at one point. With a wrong x̂ or line, the orthogonality claims and the Σe = 0 checks are false on the learner's own data. The rubric then says nothing about how to score a learner who reports honestly that the check fails.
- The rule that "the checks must belong to the learner's own line" makes this worse.

**(c) Omission of indispensable performances.**
- A script cannot pass without the minimality proof (ceiling 7) or without the concrete residual checks (ceiling 7.75). Both ceilings are below 9.
- Each goal has such a performance. For goal 2 it is fit-sums, which also presupposes the computed line.
- Several asked performances are not protected:
  - ls-dependent (0.75), fit-picture (0.25) and fit-backward (0.25) can all be omitted for 10.25 points.
  - The task header advertises "rückwärts anwenden", yet that part is nearly weightless.

## 4. Gaps again

- The official solution and rubric use nothing that the path or the prior knowledge does not provide for the required route.
- Some accepted alternatives in the rubric go beyond the path: "positiv definiter Gramterm" and a "Konvexitätsbeweis am stationären Punkt". Positive definiteness is explicitly deferred to later in the course. These are optional routes, so this is not a gap.
- My first-step gap list stands, with no new blocking gap:
  - The unsolvability argument is available through direct substitution or the N(Aᵀ) test.
  - The proof step "e ⊥ A(x̂−x)" is modelled in goal 1.
  - The "exactly this value" argument is unpacked from the compressed paragraph in goal 2.
- Part B confirms that the grader expects exactly these routes.

## 5. Cards

- **Card 1** is correct and consistent with goal 1.
- **Card 2** is correct and consistent with goal 2.
- Neither card covers the Pythagoras argument for optimality, Σe = 0 with Σtᵢeᵢ = 0, or the non-uniqueness for dependent columns.

## Findings
- **fix** · fit-sums · The partial-credit scale is unclear. The text gives "at most 0.25 without any concrete check", "1.75 for one fully justified direction", and "at most 1.75 for both sums without interpretation". It does not say what applies to one sum with interpretation, both sums with interpretation of only one column, or one sum without interpretation. Graders will diverge on a 3.5-point step.
- **fix** · general · The rubric says to grade with the learner's own x̂ or line and that follow-on errors cost nothing. It does not say how to score the steps that depend on orthogonality when a slip makes e not orthogonal. This affects ls-split and the "e ∈ N(Aᵀ)" claim, and fit-sums, which requires checks "that belong to the learner's own line". A learner who honestly reports Σe ≠ 0 and one who wrongly asserts orthogonality are treated unclearly.
- **fix** · ls-normal · The step bundles the explicitly requested justification of unsolvability, x̂, p and e into 0.75 points without a split. It is unclear whether leaving out the unsolvability argument costs anything.
- **note** · fit-backward · The only asked two-direction argument ("warum genau für diesen Wert") carries 0.25 points and is not protected, although the task header promises "rückwärts anwenden". The block barely tests this transfer.
- **note** · ls-dependent · A bare answer "(2,−1,0)+s(1,1,−1), p unchanged" appears to earn full credit, because no derivation through independence of a₁, a₂ is demanded. The whole part is omissible for 0.75 points and still passes at 10.25.
- **note** · ls-inequality · This step largely re-scores the conclusion of ls-split (2.75 points for one argument), while ls-minimum and ls-equality are small. The alternatives "positiv definiter Gramterm" and "Konvexität" refer to ideas the course defers.
- **note** · fit-sums · It carries 3.5 of 11 points for two short sums and one sentence, while the actual line computation (fit-normal and fit-errors) carries 1.5. The weight is strongly skewed towards a routine check.
- **note** · general · The two cards cover only the definition and the normal-equation entries. A card for e ⊥ C(A) (Σe = 0 and Σtᵢeᵢ = 0) or for the Pythagoras split would match the indispensable performances better.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared every part of the two editions and found no difference in content:
- **Goal texts and examples:** All formulas, matrices and numbers match, including the 3×2 example with the 14 + 35 = 49 split and the extended third column with minimizers (2−s, 1+2s, s). The four-point example, the extra point at t = 3 (height 4) and the repeated time (3,1)/(3,5) with minimum 8 also match.
- **Goal images and comics:** The numbers and statements are the same, including the x = (3,1) answer of 20, the (2−2s, 1, s) family, and the three-point line b = 3t with errors (1, −2, 1).
- **Closing task:** The matrix A, the vector b, the added column (3,1,3,−1), the four data points and t = 6 are identical. Both editions ask for the same things and set the same pass mark of 9 of 11.
- **Scoring:** The step points are identical in both editions (0.75, 1.25, 1.5, 0.5, 0.75, 0.75, 1, 0.5, 3.5, 0.25, 0.25), and both sum to 11. The partial-credit caps (0.25, 1.75, 1.75) and the follow-through rules also match, as do the two indispensable performances with ceilings 7 and 7.75.
- **Model solution:** All values match (x̂ = (2, −1), minimum 6, 52 = 6 + 46, Ĉ = 5/2, D̂ = 1/2, b₅ = 11/2).
- **Cards:** Both cards say the same thing.

English edition: equivalent
