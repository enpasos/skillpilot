# Reading of the path · Kleinste Quadrate

| | |
|---|---|
| Block | Kleinste Quadrate (`454f042d-d860-5ce6-bce2-c7883585301e`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:110ee165d554fe86a39deae4708a6eb9fdda649934b4a1011ceb411d039fdf11` |
| priorKnowledgeSha256 | `sha256:a401d9e9c9a7a184b6e162c6f611e77c63140c01546952e052c87851f3c97161` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 19, "Kleinste Quadrate"

## 1. The path

**Big question.** "What is the best answer when a system has no solution?" The block answers it in two steps. Goal 1 gives the general least-squares method and the reason it is optimal. Goal 2 applies it to fitting a line.

**Goal 1: determine a least-squares solution for an unsolvable system.**
- **What it teaches:**
  - Why b lies outside C(A) (more equations than unknowns, noisy data).
  - Minimising ‖Ax−b‖².
  - x̂ from AᵀAx̂ = Aᵀb, with p = Ax̂.
  - The Pythagoras argument: b−Ax = e + A(x̂−x), where e ∈ N(Aᵀ) and A(x̂−x) ∈ C(A) are orthogonal, so ‖Ax−b‖² = ‖e‖² + ‖A(x−x̂)‖².
  - Equality holds exactly when Ax = Ax̂.
  - With independent columns x̂ is unique. With dependent columns every x̂ + N(A) is a minimiser and p is the same.
- **Carrying example:** the three equations x₁+x₂=6, x₁−x₂=2, 2x₁+x₂=3.
  - The example works through the normal equations, p, e and the orthogonality check.
  - It compares (4,2) against x̂ via 49 = 14 + 35.
  - A third column a₁−2a₂ shows the family of minimisers (2−s, 1+2s, s).
- **Step from example to method:**
  - The Pythagoras identity is stated generally and then instantiated on the example.
  - The "extra column" paragraph is written for the example, but its logic is explicit (same C(A), same p, minimisers = {x : Ax = p}).
  - After this goal the learner can solve normal equations, compute p and e, justify minimality for any x, and handle dependent columns.
- **Order:** the goal rests directly on the prior goal "Mit Normalgleichungen auf einen Spaltenraum projizieren", which has the same Pythagoras argument for projections. The order helps.
- **Presentation issue:** the text says "dieses x̂ löst die Normalgleichungen" before the proof, so the logic reads slightly circular. The proof itself is clear.

**Goal 2: determine a best-fit line.**
- **What it teaches:**
  - The model matrix A = [1 t].
  - The normal equations in the form m, Σt, Σt², Σb, Σtb.
  - Uniqueness when two times differ.
  - Heights pᵢ, errors eᵢ, and Σeᵢ = 0, Σtᵢeᵢ = 0 as orthogonality of e to both columns.
  - The two pictures (line in the plane and projection in ℝᵐ).
  - What happens when a new point is added: it leaves the line unchanged exactly when the sum of the five errors vanishes.
  - The through-origin and horizontal cases.
- **Carrying example:** the four points (0,−1), (1,3), (2,5), (5,5).
  - The example gives b = 1+t, p = (1,2,3,6), e = (−2,1,2,−1) and minimum 10.
  - It checks both sums.
- **Step from example to method:** the general formula is stated first, then instantiated. The step is explicit.
- **Reverse direction:** the extra paragraphs (new point, identical times) touch the reverse direction "line given, which data are possible". That direction is only treated via the one-new-point example, not as a general method.
- **Order:** goal 2 follows goal 1 naturally, since it is the special case A = [1 t]. The order helps.

## 2. My solution of the closing task

### Task 1

A has columns a₁ = (1,0,2,−1) and a₂ = (2,1,1,0). b = (1,−3,3,−1).

**Why there is no solution.**
- Row 2 gives x₂ = −3. Row 1 gives x₁ + 2x₂ = 1, so x₁ = 7.
- Row 3 would then need 2·7 + (−3) = 11, but b₃ = 3. Contradiction. So b ∉ C(A).
- Equivalently, the e found below is nonzero, and e·b = 1+6+0−1 = 6 ≠ 0 with e ∈ N(Aᵀ).

**Normal equations.**
- AᵀA = [[6,4],[4,6]], because a₁·a₁ = 6, a₁·a₂ = 2+0+2+0 = 4, a₂·a₂ = 6.
- Aᵀb = (1+0+6+1, 2−3+3+0) = (8,2).
- The system is 6x₁+4x₂ = 8 and 4x₁+6x₂ = 2.
- Subtract (2/3) times the first equation from the second: (10/3)x₂ = 2 − 16/3 = −10/3, so x̂₂ = −1.
- Then 6x̂₁ = 8+4 = 12, so x̂₁ = 2. Hence **x̂ = (2,−1)**.

**Projection and error.**
- p = 2a₁ − a₂ = (2,0,4,−2) − (2,1,1,0) = **(0,−1,3,−2)**.
- e = b − p = **(1,−2,0,1)**.
- Check: a₁·e = 1+0+0−1 = 0 and a₂·e = 2−2+0+0 = 0.
- ‖e‖² = 1+4+0+1 = 6.

**Proof of minimality for arbitrary x ∈ ℝ².**
- Write b − Ax = e + A(x̂−x).
- Aᵀe = 0 (the two checks above), so eᵀA(x̂−x) = (Aᵀe)ᵀ(x̂−x) = 0 for every x. Thus e ⟂ A(x̂−x).
- The Pythagoras result for orthogonal vectors from the prior goal then gives ‖Ax−b‖² = ‖e‖² + ‖A(x−x̂)‖² ≥ 6.

**Minimum value and where it is attained.**
- The minimum is **6**.
- Equality needs A(x−x̂) = 0. The columns are independent (neither is a multiple of the other, so N(A) = {0}). Hence x = x̂.
- The minimiser is **only (2,−1)**.

**Third column a₃ = a₁+a₂ = (3,1,3,−1).**
- C(A′) = C(A), so p is unchanged: **p = (0,−1,3,−2)**, with minimum 6.
- Minimisers are exactly the weights (u,v,s) with A′(u,v,s) = p, that is (u+s)a₁ + (v+s)a₂ = 2a₁ − a₂.
- Independence of a₁ and a₂ gives u+s = 2 and v+s = −1.
- So the least-squares solutions are **(2−s, −1−s, s), s ∈ ℝ**, that is x̂ plus s·(−1,−1,1) ∈ N(A′).
- Check: −a₁ − a₂ + a₃ = 0.

### Task 2, part 1

The points are (1,2), (3,5), (4,5), (8,6).
- m = 4, Σt = 16, Σt² = 1+9+16+64 = 90, Σb = 18.
- Σtb = 2+15+20+48 = 85.
- The normal equations are 4C+16D = 18 and 16C+90D = 85.
- Subtract 4 times the first equation from the second: 26D = 13, so D̂ = 1/2.
- Then 4C = 18−8, so Ĉ = 5/2. The line is **b = 5/2 + t/2**.
- Check: 16·2.5 + 90·0.5 = 40+45 = 85.

**Heights and errors.**
- Heights: p = (3, 4, 4.5, 6.5) at t = 1, 3, 4, 8.
- Errors: e = (2−3, 5−4, 5−4.5, 6−6.5) = **(−1, 1, 1/2, −1/2)**.

**Orthogonality checks.**
- Σeᵢ = −1+1+0.5−0.5 = 0. Geometrically, e ⟂ the column of ones.
- Σtᵢeᵢ = −1+3+2−4 = 0. Geometrically, e ⟂ the column (1,3,4,8).
- Also pᵀe = −3+4+2.25−3.25 = 0 and ‖e‖² = 2.5.

**Vector picture.**
- The vector b = (2,5,5,6) ∈ ℝ⁴ is projected onto the plane C(A) = span{(1,1,1,1), (1,3,4,8)}.
- p = (3,4,4.5,6.5) ∈ C(A) is the projection (the line's heights).
- e ∈ N(Aᵀ) is the error vector, orthogonal to C(A).

### Task 2, part 2

The times are 0, 1, 3, 5.
- A line through the predictions (2,2) and (4,0) has slope −1 and C = 4, so b = 4 − t. The times differ, so the best-fit line is unique.
- Its heights at 0, 1, 3, 5 are p = (4,3,1,−1) ∈ C(A).

**Which measurement vectors give this line.**
- A measurement vector b yields this line iff its projection is p, that is iff e = b − p ∈ N(Aᵀ). Here Aᵀ has rows (1,1,1,1) and (0,1,3,5).
- The conditions are e₁+e₂+e₃+e₄ = 0 and e₂+3e₃+5e₄ = 0.
- With e₃ = s and e₄ = u free: e₂ = −3s−5u and e₁ = 2s+4u.
- Check: the sum is 2s+4u−3s−5u+s+u = 0, and the weighted sum is −3s−5u+3s+5u = 0.
- Hence **b = (4+2s+4u, 3−3s−5u, 1+s, −1+u), s,u ∈ ℝ**. Equivalently b = (4,3,1,−1) + s(2,−3,1,0) + u(4,−5,0,1).

**Why each such b works.**
- Aᵀb = Aᵀp + Aᵀe = Aᵀp, so the normal equations have the same right-hand side as for p.
- The solution is unique because the columns are independent. It is x̂ = (4,−1), so the line is again 4 − t, with predictions 2 at t = 2 and 0 at t = 4.

**Why nothing else is possible.**
- If a b has this line as its best fit, its projection is p, and the error e = b − p lies in N(Aᵀ). Since dim N(Aᵀ) = 4−2 = 2, e has exactly the two-parameter form above.

## 3. Gaps

I found no blocking gap and no assumed skill that is unlisted. Three minor points:

1. **Task 2, part 2 (reverse direction).**
   - What is assumed: the step "given the line, find all data sets". This means reading off p from two predictions, then describing {b : projection = p} as p + N(Aᵀ).
   - What the path offers: the tools are taught. These are Σe = 0 and Σte = 0, N(Aᵀ) with dimension m−r, the prior-goal fact that adding a vector of C(A) to b adds it to p and leaves e unchanged, and school line geometry. The reverse use is only hinted at in goal 2 (the "new point" paragraphs), never taught as a method.
   - Severity: **minor**. A learner can probably bridge it.

2. **Goal 1 (dependent columns).**
   - What is asserted: "the normal equations are still solvable" when AᵀA is singular. The text gives no justification.
   - Effect on the task: the closing task's last item does not need it. The learner can argue via p ∈ C(A′) and the equality condition A′x = p, as in the goal's example paragraph.
   - Severity: **minor**.

3. **Task 1, "why no solution".**
   - What is assumed: contradiction or b ∉ C(A) for a rectangular system.
   - What the path offers: the classification goal is stated for square systems. The needed tool is still available through the e ≠ 0 / e·b ≠ 0 argument (the orthogonality goal for N(Aᵀ)) or through direct row reading (school level).
   - Severity: **minor**.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 19, "Kleinste Quadrate" (part B)

## 1. Comparison with the official solution

I checked the official solution and every number in the scoring against the task data.

| Item | My first solution | Official | Who is right |
|---|---|---|---|
| Unsolvability | rows 1, 2, 3 give x = (7, −3), and row 3 needs 11 ≠ 3 | rows 2 and 4 give (1, −3), and row 1 gives −5 ≠ 1 | Both are valid. The official data are correct. |
| AᵀA, Aᵀb, x̂, p, e | [[6,4],[4,6]], (8,2), (2,−1), (0,−1,3,−2), (1,−2,0,1) | identical | Agree. Both orthogonality checks and ‖e‖² = 6 are correct. |
| Proof | decomposition, Aᵀe = 0, Pythagoras | the same, plus a citation route and a completed-square route | Agree. I rechecked 6 + 6(u+⅔v)² + (10/3)v² and 52 = 6 + 46. Both are right. |
| Equality case | independent columns, so x = x̂ | the same (rows 2 and 4 fix both weights) | Agree. |
| Third column | (2−s, −1−s, s) | (2,−1,0) + s(1,1,−1) | Same set (s → −s). |
| Line | 5/2 + t/2, heights (3, 4, 9/2, 13/2), errors (−1, 1, ½, −½), both sums 0 | identical | Agree. |
| Vector picture | b projected onto the plane C(A), p the heights, e the errors | identical | Agree. |
| Reverse question | line 4 − t, heights (4,3,1,−1), family q + s(2,−3,1,0) + u(4,−5,0,1) | identical up to parameter names | Agree. I rechecked that both direction vectors satisfy both orthogonality equations. The official right-hand sides 7 and 1 are also correct. |

I found no mathematical error in the official solution, the rubric numbers, or the task text. The step points sum to 0.75 + 0.5 + 1.75 + 0.25 + 0.25 + 0.5 + 0.75 + 0.25 + 2.75 + 0.25 + 3 = 11.

## 2. My grade for my first solution

- `ls-normal`: 0.75/0.75. Unsolvability, x̂ from the normal equations, and p, e are all correct.
- `ls-split`: 0.5/0.5.
- `ls-inequality`: 1.75/1.75. I wrote the decomposition, justified the orthogonality via Aᵀe = 0, and wrote the Pythagoras identity.
- `ls-minimum`: 0.25/0.25.
- `ls-equality`: 0.25/0.25.
- `ls-dependent`: 0.5/0.5. I gave the unchanged p (C(A′) = C(A)) and the family.
- `fit-normal`: 0.75/0.75. The columns are named in the vector picture and the normal equations are solved.
- `fit-errors`: 0.25/0.25.
- `fit-sums`: 2.75/2.75. Both sums are computed and each is interpreted.
- `fit-picture`: 0.25/0.25.
- `fit-backward`: 3/3. I gave the line, the heights, the family, sufficiency via Aᵀb = Aᵀp, and necessity via e ∈ N(Aᵀ) with dimension 2.

**Total: 11/11. A learner who followed the path and worked like this passes.**

## 3. Fair grading

### (a) Other correct methods

Full total is 11. Each ledger lists step: earned.

- **Completed square, no normal equations** (Task 1)
  - Steps: `ls-normal` 0.5 (0.25 + 0 + 0.25), `ls-split` 0.5 (alternative preparation), `ls-inequality` 1.75, `ls-minimum` 0.25, `ls-equality` 0.25, `ls-dependent` 0.5. Task 2 gives 7.0.
  - Total 10.75. The 0.25 is lost because the task expressly demands x̂ "aus den Normalgleichungen". That is faithful to the task.
- **Citation route** ("p is the projection by the normal equations; Ax ∈ C(A) for every x")
  - `ls-split` 0.5, `ls-inequality` 1.75, `ls-equality` 0.25, everything else full. Total 11.
- **Centered times t − 4** (Task 2)
  - `fit-normal` 0.75, `fit-errors` 0.25, `fit-sums` 2.75 (a different basis counts "bei erkennbarem Zusammenhang"), `fit-backward` 3.
  - `fit-picture` is 0.25, or 0 if the grader insists on the spanning vectors (1,1,1,1), (1,3,4,8). Total 11 or 10.75. See the findings.
- **Reverse question with the free variables y3 = a, y4 = b**
  - Translating via Aᵀy = Aᵀq gives y = (6+2a+4b, 1−3a−5b, a, b). With a = 1+u and b = −1+v this equals the official family. `fit-backward` 3, total 11.

### (b) Small errors

- **Task 1 slip, Aᵀb₁ = 7 instead of 8**
  - Own results: x̂ = (17/10, −4/5), p = (0.1, −0.8, 2.6, −1.7), e = (0.9, −2.2, 0.4, 0.7), ‖e‖² = 6.3.
  - Ledger: `ls-normal` 0.5 (x̂ item lost), `ls-split` 0.5 (the argument counts despite a falsified e), `ls-inequality` 1.75, `ls-minimum` 0.25 (own value), `ls-equality` 0.25, `ls-dependent` 0.5 (own x̂). Task 2 gives 7.0.
  - Total 10.75 = 11 − 0.25. This is one failure propagated correctly, and it neither simplifies later work nor triggers a cap.
- **Task 2 slip, Σtb = 84 instead of 85**
  - Own results: D = 6/13, C = 69/26, errors (−29, 25, 13, −9)/26. Then Σe = 0 and Σte = 1.
  - Ledger: `fit-normal` 0.25 (0.5 charged at the source), `fit-errors` 0.25, `fit-sums` 2.75 (both sums are computed correctly with own errors; the interpretation must refer to the exact fit), `fit-picture` 0.25, `fit-backward` 3. Task 1 gives 4.0.
  - Total 10.5. The caps for a missing calculation or an unconfirmed line are not triggered.
- **Reverse-question slip, y₁ = 6 + 2a + 5b instead of 4b**
  - The method is right, so the cap is not triggered. `fit-backward` is 3 − 0.5 = 2.5, and the total is 4.0 + 4.0 + 2.5 = 10.5.

Small errors therefore cost 0.25 to 0.5.

### (c) Omitting an indispensable performance

**`minimality-proof` (declared ceiling 8.75).**
- The counterexample script has correct unsolvability, x̂, p and e. It writes the decomposition and justifies Aᵀe = 0 (so the two parts are orthogonal) but draws no distance conclusion. It gives only the bare "minimum 6, only (2,−1)", derives the third-column family, and has a perfect Task 2.
- Ledger:
  - `ls-normal` 0.75.
  - `ls-split` 0.5 (preparation).
  - `ls-inequality` 0.
  - `ls-minimum` 0. The rule for a missing general proof gives zero even for correct numbers.
  - `ls-equality` 0.
  - `ls-dependent` 0.5.
  - Task 2 gives 7.0.
- The total is 8.75, which equals the ceiling and is below 9. Without any decomposition the total is 8.25.
- Bare answers earn nothing, because `ls-minimum` says "Zahl allein genügt nicht".

**`fitted-residual-checks` (declared ceiling 8.75).**
- The counterexample script has the correct line, heights, errors and vector picture. It states both conditions Σe = 0 and Σte = 0 and interprets both, but shows no arithmetic.
- Ledger: Task 1 gives 4.0. `fit-normal` 0.75, `fit-errors` 0.25, `fit-sums` 0.5 (stating the conditions 0.25 plus the interpretation 0.25, capped), `fit-picture` 0.25, `fit-backward` 3.
- The total is 8.75. A script with one full calculation and its interpretation also gets 0.5, so the same 8.75.
- The `fit-backward` equations r₁+…+r₄ = 0 and r₂+3r₃+5r₄ = 0 concern other data. They can supply only the 0.5 above and do not check this line's errors.

**`fit-data-family` (declared ceiling 8.75).**
- The counterexample script has line 4 − t (0.25), heights (4,3,1,−1) (0.25), and a justified example y = q (0.25).
- Ledger: Task 1 gives 4.0. The other Task 2 steps give 4.0. `fit-backward` gives 0.75.
- The total is 8.75. A bare correct family, or a family with only the necessity argument, is capped at 0.75, so the same 8.75.
- The partial-credit evidence (line, heights, one example) does not establish the family, so there is no inverse-direction problem here.

All three ceilings are true and attainable, and each is below the pass mark. Every goal has a performance whose omission fails: goal 1 has `minimality-proof`, and goal 2 has the other two. A script cannot pass while omitting any of them entirely.

## 4. Gaps again

- **Gap 1 (reverse direction), kept.**
  - The official route uses Aᵀy = Aᵀq (the unique normal-equation solution), N(Aᵀ) with dimension m − r, and "adding a vector of C(A) leaves e unchanged". All of these are taught or listed.
  - Goal 2 trains the reverse direction only through the "new point" paragraphs. The path is walkable.
- **Gap 2 (dependent columns, "Normalgleichungen trotzdem lösbar"), withdrawn.** The official solution uses only the column-space argument and never relies on that claim.
- **Gap 3 (unsolvability of a rectangular system), withdrawn.** The official solution substitutes rows 2 and 4 into row 1, which is school-level.
- **Part B and the path.** Part B uses nothing untaught in its required routes. Calculus, convexity, the Gram term and centered times appear only as accepted optional alternatives. I found no reversed dependence on later goals.

## 5. Cards

Both cards are correct and consistent with the path.
- Card 1 states the minimised quantity, the normal equations and "Ax̂ = projection". It does not claim uniqueness.
- Card 2 gives the two sum equations correctly. "genau dann eindeutig, wenn mindestens zwei tᵢ verschieden" is exact, since all-equal times make the columns dependent.
- No card names several origin goals, so there is no release condition to check.

## Findings

- **note** · scoring step `ls-normal` (task item 1) · The task expressly demands "aus den Normalgleichungen", but that requirement is worth only 0.25 and is not an indispensable performance. A script that never uses normal equations (completed square, ledger in 3a) scores 10.75 and passes · Reason for the label: a point-distribution wish, not an error, because the rubric states the 0.25 openly and the alternative proof is mathematically valid.
- **listed (E)** · steps `ls-split` / `ls-inequality` · Decomposition plus justified orthogonality without a stated distance consequence earns only 0.5, while the same content with the identity written earns 2.25. A script that says "nach Pythagoras" without displaying the identity sits on the boundary, and there the total would be 8.75 versus about 11 · Reason for the label: the step text expressly excludes "Zerlegung mit Orthogonalität ohne Folgerung für die Abstände" and accepts a stated conclusion, so a careful grader reaches the right result.
- **listed (E)** · step `fit-picture` · The step names the plane by the spanning vectors (1,1,1,1) and (1,3,4,8). A script that uses centered times and names (1,1,1,1) and (−3,−1,0,4) describes the same plane, and a literal grader could withhold 0.25 · Reason for the label: `fit-sums` accepts another basis and the general rule gives equal points for equivalent notation, and 0.25 cannot change pass or fail.
- **listed (E)** · step `ls-dependent` · "Die dritte Spalte liegt im bisherigen Spaltenraum" is given as the reason for the unchanged p. A script that solves the singular 3×3 normal equations and computes A′x for the family gets p unchanged by calculation, and a literal grader could withhold the 0.25 · Reason for the label: the step text says any equivalent derivation counts, and the loss is at most 0.25.
- **note** · task item 2, second part / step `fit-backward` · The reverse direction (data from a given line) is taught only through hints in goal 2. The 2.25 for the complete derivation is all-or-nothing: with only one direction argued, the cap is 0.75 · Reason for the label: all tools are taught or listed and I walked the path myself, so this is not (P). The cliff is declared and matches the task's demand for both directions.
- **note** · cards · Neither card carries the Pythagoras reason for optimality or the residual conditions Σeᵢ = 0 and Σtᵢeᵢ = 0, although two of the three indispensable performances rest on them · Reason for the label: both cards are correct and consistent, so this is only a wish about coverage.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared both editions item by item, recomputing every number and checking every formula, condition and negation.

## Goals

**Goal 1, least squares solution for an inconsistent system**
- The statements, the Pythagoras identity and the cases for independent and dependent columns agree in both editions.
- The example gives the same A, AᵀA = [[6,2],[2,3]] and Aᵀb = (14,7). I recomputed these.
- Eliminating with the 1/3 multiple gives (7/3)x̂₂ = 7/3 in both. Both give x̂ = (2,1), p = (3,1,5), e = (3,1,−2).
- Both give e·a₁ = 3+1−4 = 0 and e·a₂ = 3−1−2 = 0.
- Both give ‖e‖² = 14 and A(4,2)−b = (0,0,7), so 49 = 14+35 with ‖(3,1,5)‖² = 35.
- The third column a₁−2a₂ gives the same family (2−s, 1+2s, s). I checked u+s = 2 and v−2s = 1, and both state that every member has squared error 14.
- German "genau dann ebenso gut, wenn" versus English "exactly as well only when Ax = Ax̂" is only a difference of idiom. The comic's "precisely when" agrees in both.

**Goal 2, straight-line fit**
- The normal-equation matrix, the facts on independence, the signed errors, Σeᵢ = 0 and Σtᵢeᵢ = 0, pᵀe = 0, the origin line and the horizontal line agree in both.
- The four-point example gives m = 4, Σt = 8, Σt² = 30, Σb = 12, Σtb = 38.
- Subtracting twice the first equation gives 14D̂ = 14, so Ĉ = D̂ = 1, with heights 1,2,3,6, errors −2,1,2,−1, and sum of squares 10. These match in both.
- The extra-point text (height 4 at t = 3, minimum 8 for the points (3,1) and (3,5), constraint C+3D = 3) agrees in both.

**Images and comics**
- Both images carry the same values: 14, 35 and 49 in the first, and 1,2,3,6, −2,1,2,−1 and 10 in the second.
- All panels, questions and answers agree.
  - For x = (3,1), 14+6 = 20, and the family is (2−2s,1,s).
  - For the points (0,1), (1,1), (2,7): Σt = 3, Σt² = 5, Σb = 9, Σtb = 15.
  - These give 3C+3D = 9 and 3C+5D = 15, so D = 3, C = 0, e = (1,−2,1) and Σe = 0.
- All lecture segment time stamps agree.

**Prior knowledge**
- All 34 entries have the same IDs and the same numerical examples in both editions, and the examples are consistent (I recomputed them).
- Two examples I spot-checked: P∩Q is the line through (1,−5,−3), and the orthogonal-subspace and AᵀA examples give 10, 3, 2 and 17, 4.
- The task-only requirements also agree: AᵀA invertibility, normal equations, projection of (5,4,0), the nullspace example and the four-subspace pairs.

## Closing task items

- **Item 1:** The matrix A, the vector b and the added column (3,1,3,−1) = a₁+a₂ are identical. The same sub-questions appear in the same order, including the proof for arbitrary x, the minimum with its attaining set, and the new 4×3 system with p.
- **Item 2:** The points (1,2), (3,5), (4,5), (8,6) match. The two orthogonality checks and the vector-picture question match. The backward problem (times 0,1,3,5; predictions 2 at t = 2 and 0 at t = 4) is the same.
- **Grading note:** the 0.5-point slip rule, the follow-through rule, the maintained-misconception rule and the absence of a time limit match.

## Scoring steps

Both editions state the same points and criteria for every step.

| Step | Points | What matches |
|---|---|---|
| `ls-normal` | 0.75 | 0.25 + 0.25 + 0.25 in both. Completing the square alone earns no credit for the normal-equation sub-step, but earns full credit for the proof. |
| `ls-split` | 0.5 | 0.25 + 0.25, or the alternative 0.25 + 0.25 with 6+6u²+8uv+6v². |
| `ls-inequality` | 1.75 | Same citation conditions. The quadratic sum 6+6(u+⅔v)²+(10/3)v² is the same (6 − 8/3 = 10/3). The cap is at most 0.5 in both. |
| `ls-minimum` | 0.25 | Same. |
| `ls-equality` | 0.25 | Same. |
| `ls-dependent` | 0.5 | 0.25 + 0.25 in both. |
| `fit-normal` | 0.75 | 0.25 + 0.5, pivot 26, D̂ = 1/2, Ĉ = 5/2. |
| `fit-errors` | 0.25 | Same. |
| `fit-sums` | 2.75 | 2.25 for the calculations plus 0.25 + 0.25 for the interpretations in both. Missing-calculation partials are 0.25 + 0.25 in both, and the cap is 0.5 in both. |
| `fit-picture` | 0.25 | Same. |
| `fit-backward` | 3 | 0.25 + 0.25 + 0.25 + 2.25. The cap is 0.75 in both. The conditions y₁+…+y₄ = 7 and y₂+3y₃+5y₄ = 1 check out: q sums to 4+3+1−1 = 7, and 0+3+3−5 = 1. |

- The total is 4.0 (steps up to `ls-dependent`) + 0.75 + 0.25 + 2.75 + 0.25 + 3 = 11 in both. The pass mark is 9 in both.
- **Model solutions:**
  - Item 1 matches in both: x = (1,−3) gives −5 ≠ 1, A^TA = [[6,4],[4,6]], Aᵀb = (8,2), x̂ = (2,−1), p = (0,−1,3,−2), e = (1,−2,0,1), minimum 6, 52 = 6+46, and the family (2,−1,0)+s(1,1,−1).
  - Item 2 matches in both: 26D̂ = 13, heights 3, 4, 9/2, 13/2, errors −1, 1, 1/2, −1/2, and both sums are 0.
  - The backward family matches in both: D = −1, C = 4, q = (4,3,1,−1), r₂ = −3u−5v, r₁ = 2u+4v.

## Performances

- `minimality-proof`: partial 0.5, ceiling 8.75. Steps total 0.5+1.75+0.25+0.25 = 2.75, and 11−2.75+0.5 = 8.75.
- `fitted-residual-checks`: partial 0.5, ceiling 8.75. 11−2.75+0.5 = 8.75.
- `fit-data-family`: partial 0.75, ceiling 8.75. 11−3+0.75 = 8.75.
- All three are identical in both editions, including that each ceiling lies below the pass mark of 9.

## Cards

- Card 1 gives the same minimized quantity, the same normal equations, and p as the projection onto C(A).
- Card 2 gives the same two equations and the same uniqueness condition: at least two distinct tᵢ.

I found no divergence in meaning, numbers, formulas, conditions, scoring, pass mark, tasks, solutions or cards.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:110ee165d554fe86a39deae4708a6eb9fdda649934b4a1011ceb411d039fdf11`, priorKnowledgeSha256 `sha256:f5e2cd55a5455ac2953de07a3b19d4fbc945ff68d18de307efaeddf1e8c10ab1`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
