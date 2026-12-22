# Reading of the path · Gram-Schmidt-Verfahren und $A = QR$

| | |
|---|---|
| Block | Gram-Schmidt-Verfahren und $A = QR$ (`f79ba00e-9ff6-5e49-b51e-a11dd07b4841`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:a046d2f877759c4607ed0a01e92dd331d0dc99c69e6f42d0807d9ec22ac61ead` |
| priorKnowledgeSha256 | `sha256:0ba38393e32b1b35d5dc50f19066be1784633fa05fe556b99eb489e804ca3c91` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 21: Gram-Schmidt and A = QR

## 1. The path

**Big question → Goal 1 (orthonormalise by Gram-Schmidt).**
- **What it teaches.** The recipe is A = a, B = b − (AᵀbAᵀA)A, C = c − … − …, and q_i = (vector)/‖vector‖ at the end. It builds on the line-projection goal and the orthonormal-columns goal.
- **What carries it.**
  - The general formulas are given first, with the check AᵀB = 0.
  - The explicit worked example uses a = (1,2,0,2), b = (3,2,1,1) and c = (1,0,0,0). It shows the projection coefficients, the check of orthogonality, and the normalisation. I re-checked its arithmetic and it is correct.
  - The span argument is stated: each new vector is a combination of the given ones, and vice versa.
  - Breakdown is shown with a parametric example, the columns (1,0,1), (0,2,0), (h,2,3). The remainder is (h−3)(1,0,−1)/2, so it vanishes only at h = 3. I re-checked this and it is correct.
- **What the learner can do afterwards.** Run the procedure for three vectors in R⁴, justify the unchanged span, and find the parameter value at which the remainder is 0.
- **General method made explicit?** Yes. The formulas come before the example, and the example follows the formulas step by step. The hint to keep integers until the end of the procedure helps the arithmetic.
- **Order.** Good. Projection onto a line and orthonormal columns are already available. The parametric breakdown example prepares the "replace c" part of the closing task directly.

**Goal 2 (A = QR, R = QᵀA, least squares).**
- **What it teaches.**
  - r_ij = q_iᵀa_j, so R is upper triangular because q_i was built orthogonal to the earlier columns.
  - The diagonal entries are the lengths of the unnormalised vectors, hence positive, and R is invertible.
  - Scaling a column of A by a positive number scales the same column of R and leaves Q unchanged (in matrix form, A·D = Q(RD)).
  - Aᵀ A = RᵀR gives the system Rx̂ = Qᵀb, which is solved by back substitution.
- **What carries it.**
  - The 4×2 example reuses the vectors of Goal 1 and includes a column check.
  - The new 3×2 example computes R, solves Rx̂ = Qᵀd, gives the prediction and the residual, and checks that the residual is orthogonal to the columns.
  - The last sentence of that example gives the geometric reading. Ax̂ = Q(Rx̂) has the weights Rx̂ in the orthonormal basis, and the nearest point to d has the weights Qᵀd.
- **What the learner can do afterwards.** Read off R, justify the zeros and the positive diagonal, derive and solve the triangular system, and predict how Q and R change when a column is rescaled.
- **General method made explicit?** Yes, in the running text. The step from example to method is clear. Two points are only stated rather than proved:
  - that Gram-Schmidt "finds the same directions" after rescaling a column;
  - that the nearest point to d has weights Qᵀd, i.e. the display formula Q Qᵀ y. This appears only in the final sentence of the worked example.
- **Order.** Good. Goal 2 needs the Goal 1 output and the normal-equations material. It is dense (triangularity, positivity, invertibility, scaling, least squares and the Q-only projection), but the order itself is sensible.

## 2. My solution of the closing task

### Task 1

a = (1,1,0,1), b = (2,0,1,1), c = (2,1,2,3).

**A.** A = a = (1,1,0,1) and AᵀA = 3.

**B.**
- Aᵀb = 2 + 0 + 0 + 1 = 3.
- The coefficient is 3/3 = 1, so B = b − A = (1,−1,1,0).
- Check: AᵀB = 1 − 1 + 0 + 0 = 0. Also BᵀB = 3.

**C.**
- Aᵀc = 2 + 1 + 0 + 3 = 6, so the coefficient is 6/3 = 2.
- Bᵀc = 2 − 1 + 2 + 0 = 3, so the coefficient is 3/3 = 1.
- C = c − 2A − B = (2,1,2,3) − (2,2,0,2) − (1,−1,1,0) = (−1,0,1,1).

**Orthogonality check.**
- AᵀB = 0.
- AᵀC = −1 + 0 + 0 + 1 = 0.
- BᵀC = −1 + 0 + 1 + 0 = 0.

**Normalisation.** All three have squared length 3, so ‖·‖ = √3.
- q₁ = (1,1,0,1)/√3
- q₂ = (1,−1,1,0)/√3
- q₃ = (−1,0,1,1)/√3

**Same span.**
- A = a, B = b − a and C = c − 2a − B = c − 2a − (b − a) = c − a − b. Each new vector is a combination of the given ones.
- Conversely a = A, b = A + B and c = 2A + B + C.
- Dividing by non-zero lengths does not change the span, so span(q₁,q₂,q₃) = span(a,b,c).

**Replace c by (s,1,2,3).**
- Aᵀc = s + 4 and Bᵀc = s − 1 + 2 = s + 1.
- C = c − ((s+4)/3)A − ((s+1)/3)B. Componentwise:
  - first: s − (s+4)/3 − (s+1)/3 = (s−5)/3
  - second: 1 − (s+4)/3 + (s+1)/3 = 0
  - third: 2 − (s+1)/3 = (5−s)/3
  - fourth: 3 − (s+4)/3 = (5−s)/3
- So C = ((s−5)/3)(1,0,−1,−1).
- C = 0 exactly for **s = 5**. The process then stops at the third step, because no unit vector can be made from 0.
- Reason: (5,1,2,3) = 3A + 2B = a + 2b, so c is a combination of its predecessors.

### Task 2

**R.** R = QᵀA, with r_ij = q_iᵀa_j.

| Column | Entries | Check |
|---|---|---|
| 1 | q₁ᵀa = 3/√3 = √3; q₂ᵀa = (1−1+0+0)/√3 = 0; q₃ᵀa = (−1+0+0+1)/√3 = 0 | a = √3 q₁ |
| 2 | q₁ᵀb = 3/√3 = √3; q₂ᵀb = (2+0+1+0)/√3 = √3; q₃ᵀb = (−2+0+1+1)/√3 = 0 | b = √3 q₁ + √3 q₂ = (1,1,0,1) + (1,−1,1,0) = (2,0,1,1) ✓ |
| 3 | q₁ᵀc = 6/√3 = 2√3; q₂ᵀc = 3/√3 = √3; q₃ᵀc = (−2+0+2+3)/√3 = √3 | 2√3 q₁ + √3 q₂ + √3 q₃ = (2,2,0,2) + (1,−1,1,0) + (−1,0,1,1) = (2,1,2,3) ✓ |

R = √3·[[1,1,2],[0,1,1],[0,0,1]].

**The three zeros.** The zeros are r₂₁, r₃₁ and r₃₂.
- q₂ ⟂ a, because B was built orthogonal to A = a.
- q₃ is orthogonal to A and B, hence to everything in span(a,b) = span(A,B). That gives r₃₁ = q₃ᵀa = 0 and r₃₂ = q₃ᵀb = 0.
- Row 3, column 2: r₃₂ = q₃ᵀb. It is 0 because q₃ ⟂ q₁, q₂, and b = √3 q₁ + √3 q₂ lies in their span. Equivalently, q₃ ⟂ A, B and b = A + B.

**Positive diagonal.**
- a_j = A_j + (earlier directions), and q_j ⟂ those earlier directions. So r_jj = q_jᵀa_j = q_jᵀA_j = ‖A_j‖.
- Here the diagonal is √3 three times.
- It is positive because A_j ≠ 0 (the columns are independent) and q_j = A_j/‖A_j‖.

**Invertibility of R.** R is triangular with non-zero diagonal, so it has 3 pivots and back substitution of Rx = 0 gives x = 0. Hence R is invertible.

**Triangular system.**
- Aᵀ A = RᵀQᵀQR = RᵀR, because QᵀQ = I (orthonormal columns).
- Aᵀy = RᵀQᵀy.
- The normal equations become RᵀRx̂ = RᵀQᵀy. Multiply by (Rᵀ)⁻¹, which exists because Rᵀ is invertible (the transpose of an invertible matrix). The result is **Rx̂ = Qᵀy**.
- This is equivalent to the normal equations, since Rᵀ is invertible. So it has the same unique solution, and that solution is the least-squares solution.
- No entry of AᵀA is computed.

**For d = (2,2,0,−1).**
- Qᵀd: q₁ᵀd = 3/√3 = √3, q₂ᵀd = (2−2+0+0)/√3 = 0, q₃ᵀd = (−2+0+0−1)/√3 = −√3.
- After cancelling √3 the system is [[1,1,2],[0,1,1],[0,0,1]]x̂ = (1,0,−1).
- Back substitution: x̂₃ = −1; x̂₂ = 0 − x̂₃ = 1; x̂₁ = 1 − x̂₂ − 2x̂₃ = 1 − 1 + 2 = 2.
- **x̂ = (2,1,−1).**
- Prediction: 2a + b − c = (2,2,0,2) + (2,0,1,1) − (2,1,2,3) = (2,1,−1,0).
- Error e = d − p = (0,1,1,−1).
  - eᵀa = 0 + 1 + 0 − 1 = 0.
  - eᵀb = 0 + 0 + 1 − 1 = 0.
  - eᵀc = 0 + 1 + 2 − 3 = 0.

**Recalibration to 2a, b, c.**
- A' = AD with D = diag(2,1,1).
- Q' = Q and R' = RD = √3·[[2,1,2],[0,1,1],[0,0,1]]. The first column of R is doubled.
- Why Gram-Schmidt gives exactly these (without repeating it):
  - A' = Q(RD), where RD is upper triangular with positive diagonal (as stated in the goal).
  - Directly: the line through 2A is the line through A, so all projections are unchanged. B and C are therefore unchanged, and so are q₂, q₃.
  - Only q₁ᵀ(2a) = 2·√3 changes, i.e. only column 1 of R is doubled.
- Weights from R'x' = Qᵀd: [[2,1,2],[0,1,1],[0,0,1]]x' = (1,0,−1).
  - x'₃ = −1 and x'₂ = 1.
  - 2x'₁ + 1 − 2 = 1, so x'₁ = 1.
  - **x' = (1,1,−1).**
- Prediction: 1·(2a) + b − c = (2,1,−1,0), the same as before. This is consistent, because the weight of the first signal halves.

**Display.**
- Formula: **p = QQᵀy**.
- Justification: Q has orthonormal columns and C(Q) = C(A). The normal equations for Q alone read QᵀQx̂ = Qᵀy, so x̂ = Qᵀy and p = QQᵀy. Equivalently p = Ax̂ = QRx̂ = Q Qᵀy.
- It holds for both calibrations, because Q' = Q and C(A') = C(A).
- At d: QQᵀd = √3 q₁ + 0·q₂ − √3 q₃ = (1,1,0,1) − (−1,0,1,1) = (2,1,−1,0).
- This equals both predictions.
- Error vector: (0,1,1,−1).

## 3. Gaps

I found **no blocking gaps**. Minor points:

1. **Task 2, the scaled calibration** ("why Gram-Schmidt gives exactly Q', R'").
   - Goal 2 states this (the column-scaling rule and the matrix form Q(RD)) without proof.
   - The learner can bridge it with a short argument from the line-projection goal, namely that a non-zero multiple of the direction gives the same line and the same projection. Both a matrix argument and a direct argument are available.
   - Severity: **minor**.

2. **Task 2, the display p = QQᵀy.**
   - No goal states QQᵀ as the projection formula. It appears only in the final sentence of the Goal 2 example ("nearest point has the weights Qᵀd").
   - The learner can derive it from the normal equations with Q in place of A (a goal-listed skill), or from Ax̂ = Q(Rx̂) = QQᵀy.
   - Severity: **minor**. Both derivations use only taught material.

3. **Task 2, "why r_jj = ‖A_j‖".**
   - The goal asserts the diagonal equals the lengths but does not spell out that q_jᵀa_j = q_jᵀA_j.
   - The last sentence of the Goal 1 example (add the remainder and the subtracted projections to get back the input column) supplies the missing step.
   - Severity: **minor**.

4. **Task 2, invertibility of R.**
   - The goal states "triangular with non-zero diagonal ⇒ invertible". The prior goal on invertibility gives "n pivots ⇒ invertible", and the back-substitution goal covers the case of non-zero diagonal.
   - The link is easy to make, so this is not a gap.

5. **Task 1, the Gram-Schmidt steps themselves.**
   - The Gram-Schmidt steps, the span argument and the breakdown at a parameter value are all covered by Goal 1 and its parametric example.
   - The task's checks ("show how you determine the projections", orthogonality checks) use only the goal's method.
   - No gap.

## Call 2 · part A, the answer of call 1 and part B

# Second-stage review of block 21, Gram-Schmidt and A = QR

## 1. Comparison of my first solution with the official one

I checked the official solution independently. All its numbers are correct:
- B = (1,−1,1,0).
- C = (−1,0,1,1), with the coefficients 6/3 and 3/3.
- The parametric C = ((s−5)/3)(1,0,−1,−1), which is zero exactly at s = 5.
- The dependence (5,1,2,3) = a + 2b.
- R = √3·[[1,1,2],[0,1,1],[0,0,1]].
- Qᵀd = √3(1,0,−1), x̂ = (2,1,−1), x̂′ = (1,1,−1).
- p = (2,1,−1,0) and e = (0,1,1,−1).

I also verified that e is orthogonal to a, b and c.

My first solution agrees with the official one item by item. The only differences are in wording:
- I wrote (5,1,2,3) = 3A + 2B = a + 2b. Both forms are correct and equal, since A + 2(A+B) = 3A + 2B.
- I justified Q′ = Q both directly and through A·D = Q(RD). The official solution gives the same two routes.
- I gave p = QQᵀy through the normal equations for Q. The official solution gives the same formula.

The rubric's point sum is 0.5 + 2.25 + 0.5 + 0.25 + 0.25 + 3 + 0.25 + 0.25 + 1.5 + 2.25 = 11. The three declared ceilings are arithmetically correct:
- gram-schmidt-process: 11 − 3.25 + 1 = 8.75.
- triangular-factor: 11 − 3.25 + 0.5 = 8.25.
- triangular-least-squares: 11 − 3.75 + 1.5 = 8.75.

I found no mathematical error in the official solution or in any step text.

## 2. My grade

| Step | Points | Basis |
|---|---|---|
| `gs-second` | 0.5 | B = b − (3/3)A, with the coefficient derived |
| `gs-third` | 2.25 | 1.75 for C with coefficients 6/3 and 3/3, plus 0.5 for the three orthogonality checks |
| `gs-unit` | 0.5 | |
| `gs-span` | 0.25 | Both directions of the identities |
| `gs-backward` | 0.25 | s = 5, C = 0, the dependence, and no unit vector from 0 |
| `qr-r` | 3 | Source of the entries stated (R = QᵀA); zeros 1; entry (3,2) 0.5 |
| `qr-diagonal` | 0.25 | |
| `qr-scale` | 0.25 | Both the direct argument and the A·D = Q(RD) argument |
| `qr-derive` | 1.5 | 0.5 for the derivation, 1 for the concrete system |
| `qr-least` | 2.25 | 1.75 for back substitution; 0.25 for the display formula; 0.25 for the new weights, comparison and error vector |

Total: 11/11. A learner who followed the path and worked as I did would pass.

## 3. Fair grading

### (a) Alternative correct methods

- **Immediate normalisation** (q₁ = a/√3, then subtract (q₁ᵀb)q₁, and so on) is expressly credited in `gs-unit`.
  - Ledger: gs-second 0.5, gs-third 2.25, gs-unit 0.5, rest unchanged, total 11.
- **Projection onto the plane of a and b** by normal equations:
  - [[3,3],[3,6]]x = (6,9) gives x = (1,1) and C = c − a − b.
  - This route is taught through prior knowledge and gives the same C, but no step text names it.
  - A grader who reads the task as "apply Gram-Schmidt" literally could withhold the 1.75 for the derivation, and the group cap would then bring the three gs steps down to ≤ 1.
  - The general equivalence sentence and the task wording ("wie du die Projektionen bestimmst") support full credit, but it is unnamed (see Findings).
- **R by decomposition or by Rückweg coefficients** is credited in full in `qr-r`.
- **Invertibility of R via Rx = 0 ⇒ Ax = 0** is credited in `qr-diagonal`.
- **Derivation by minimisation in orthonormal coordinates** is credited in `qr-derive`.
- **Solving through AᵀA** is not credited, which is consistent with the task wording.

### (b) Small slips

All three slip probes are single errors propagated correctly. None is a persistent misconception, and none simplifies later work.

- **gs slip:** the fourth component of C is written as 2 instead of 1, so C′ = (−1,0,1,2).
  - The own checks honestly give AᵀC′ = 1 ≠ 0.
  - Ledger: gs-third 2.25 − 0.5 = 1.75; all other steps unchanged by the "own values" rules.
  - Total: 10.5.
  - Residual doubt: with such a Q, QᵀA is no longer triangular. The rubric allows the triangular factor to be taken from the residual equations, so back substitution stays possible. The clause is only just sufficient.
- **R slip:** r₂₃ = 2√3 instead of √3.
  - Ledger: qr-r entries 1.5 − 0.5 = 1.0; qr-scale, qr-derive and qr-least follow with the own R, all unchanged.
  - Total: 10.5.
- **Back-substitution slip:** x̂₁ = 1 − 1 − 2 = −2.
  - Ledger: qr-least 1.75 − 0.5 = 1.25. The probe is evaluated with own values, so it stays 0.5.
  - Total: 10.5.

For the 0.25 and 0.5 steps, a slip costs the whole step. This is harsh but consistent with the stated cap.

### (c) Omitting an indispensable performance

For each performance I built the omission script and scored it with the actual step texts.

**gram-schmidt-process.**
- Script: bare correct A, B, C with the orthogonality checks and normalisation, the span identities, and s = 5 explained by dependence and C = 0 without any projection calculation; item 2 complete.
- Ledger:
  - gs-second 0 (no derivation).
  - gs-third 0.5 (checks only).
  - gs-unit 0.5.
  - These three are capped together at 1.0.
  - gs-span 0.25 and gs-backward 0.25.
  - qr-r 3, qr-diagonal 0.25, qr-scale 0.25, qr-derive 1.5, qr-least 2.25.
- Total: 1 + 0.25 + 0.25 + 3 + 0.25 + 0.25 + 1.5 + 2.25 = 8.75.
- This equals the declared ceiling, is attainable, and is below 9.
- If the projections for general s are derived, the rest C for s = 2 is the original C, and "in der gesamten Abgabe" then credits it. The ceiling is therefore only reachable by really omitting the mechanism everywhere.
- The cited partial evidence (checks plus b = A + B and c = 2A + B + C) is close to the Rückweg. The rubric expressly withholds the credit without the sentence identifying the summands as projections. This is a deliberate rule, not an ambiguity.

**triangular-factor.**
- Script: bare correct R with no source for the entries; scaling to R′ justified; everything else complete.
- Ledger:
  - qr-r ≤ 0.25 (bare R).
  - qr-scale 0.25.
  - All other steps are worth 7.75 and are fully earned.
- Total: 8.25. This equals the declared ceiling and is below 9.
- The zero justifications cannot be added to this script without supplying the source of the entries, because the cap overrides them.

**triangular-least-squares.**
- Script: derivation, concrete system with Qᵀd, and stop.
- Ledger:
  - qr-derive 0.5 + 1 = 1.5.
  - qr-least 0, including the probe (whole step zero without back substitution).
  - All other steps are worth 7.25 and are fully earned.
- Total: 8.75. This equals the declared ceiling and is below 9.
- The inverse variant (back substitution present, derivation missing) gives at most 0.5 across both steps, so 1.5 really is the strongest partial work.
- A scoring script for the opposite omission (back substitution done only on R′) is discussed in the findings.

All three ceilings are exact and attainable, and a script missing an indispensable performance cannot pass. Every goal has such a performance: goal 1 has `gram-schmidt-process`, and goal 2 has `triangular-factor` and `triangular-least-squares`.

Sub-skills inside the goals can still be dropped while passing. For example, a numerically complete script that omits the justification of the zeros (1.5) and the diagonal and invertibility argument (0.25) scores 9.25 and passes. The same script that also omits the span argument and the breakdown explanation scores 8.75 and fails. See the general finding.

## 4. Gaps again

- **Eindeutigkeit der QR-Zerlegung** is accepted in `qr-scale` but is taught nowhere. The taught scaling rule in goal 2 suffices, so the path can be walked without it.
- **p = QQᵀy** is only derivable. It follows from the normal equations of the prior-knowledge projection goal with Q in place of A, and from the last sentence of goal 2's worked example. No goal states it, but nothing else is missing.
- **My first-answer gap about the scaling rule** is resolved. Goal 2 states the rule and the matrix form, and the rubric accepts it.
- **My first-answer gap about r_jj = ‖A_j‖** is resolved. Goal 2 states it, and the goal 1 sentence about adding back the subtracted parts supplies the missing step.
- **My first-answer gap about invertibility of R** was already a non-gap.
- **Nothing else** in the rubric goes beyond the path. Transposing an invertible matrix, the dimension argument and the orthonormal-columns facts are all available.

## 5. Cards

Both cards are mathematically correct and consistent with the goal texts.
- The sequential-normalisation remark on card 1 matches goal 1.
- The orthogonality statement on card 2 matches goal 2.

The origin goals and release conditions are not shown in part B, so the release condition cannot be checked. Card 2 rests on goal 1's output, which is available earlier in the same block.

## Findings

- **listed (E)** · step `gs-third` · The plane-projection route (normal equations for span(a,b), giving C = c − a − b) is correct and taught through prior knowledge, but no step text names it. A literal reader of "apply Gram-Schmidt" could withhold the 1.75 and trigger the cap. · Reason for the label: the general equivalence sentence, the goal text ("Projektionen auf die Geraden") and the task wording "wie du die Projektionen bestimmst" lead a careful grader to credit it, so no wrong result is forced.
- **listed (E)** · step `gs-backward` · The text ties the 0.25 to C = 0 "weil (5,1,2,3) = a + 2b". A script that finds s = 5 from the parametric C and explains the abort by "no unit vector from 0" but never mentions the dependence is not clearly covered. · Reason for the label: the step text and goal 1 present the dependence as the reason for the zero remainder, and the task's "warum" is met by the zero remainder, so a careful grader credits it. The effect is at most 0.25.
- **listed (E)** · step `qr-least` · The performance text says back substitution "am konkreten System", while the step text zeros the whole step, including the probe, if back substitution is missing "im ursprünglichen System mit R". A script that back-substitutes fully only on R′ gets 0. · Reason for the label: the task orders the original system first ("Löse es für d"), so a careful learner solves it first and a careful grader reads "ursprünglich" as that system.
- **note** · step `qr-scale` · The step accepts a reference to the "Eindeutigkeit der QR-Zerlegung", which no goal teaches. Credit is given for an untaught fact, though the taught scaling rule alone is sufficient. · Reason for the label: it affects no learner path and at most 0.25 points, and it is only an accepted alternative, not a requirement.
- **note** · general · Explanatory sub-skills carry little weight. A script that omits the zero justification (1.5) and the positivity and invertibility argument (0.25) still scores 9.25 and passes. One that omits the span argument and the breakdown (0.25 each) scores 10.5 and passes. The central question of goal 2 ("why triangular") and the breakdown of goal 1 therefore cannot decide the pass on their own. · Reason for the label: no declared ceiling is wrong, and the weights are a design choice about the distribution of points, not an error.
- **note** · steps `gs-second`, `gs-third`, `gs-unit` · The cap of 1 point for a missing derivation of any rest is steep, since it removes up to 2.25 points at once. For example, a derived C with a bare B (or the reverse) loses everything beyond 1 point. · Reason for the label: it matches the declared ceiling of 8.75 and the stated rule; it is a wish about proportion.
- **note** · step `qr-least` · The p = QQᵀy formula is credited, but no goal states QQᵀ as the projection. It is only derivable from the normal equations for Q and from one closing sentence of goal 2's example. · Reason for the label: the derivation uses only taught material, so the path can be walked.
- **note** · card 2 and the card set · Card 2's back never states the conclusion "r_ij = 0 for i > j". Only two cards exist, so the breakdown, the positive diagonal and the triangular least-squares system have none. The origin goals cannot be checked in part B. · Reason for the label: both cards are correct, and the gaps concern only completeness.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1, Gram–Schmidt orthonormalisation.**
- The formulas for B and C, the check A^T B = 0, the normalisation and the span argument are the same in both editions.
- The worked example is the same: a=(1,2,0,2), b=(3,2,1,1), A^T b = A^T A = 9, B=(2,0,1,−1), lengths 3 and √6.
- The third vector gives A^T c = 1, B^T c = 2 and C = (1/9)(2,−2,−3,1). I recomputed this, and both orthogonality sums (2−4+0+2 and 4+0−3−1) come out 0 in both editions.
- The breakdown example is the same: columns (1,0,1), (0,2,0), (h,2,3). I recomputed the residual (h−3)(1,0,−1)/2, and both editions state the same dependence at h=3, 3·first + second, and the same sign remark.
- The goal image, the comic panels, the alt text (a=(1,2,2), b=(3,3,0), c=(5,1,1), all lengths 3) and the pilot question are the same. The answer to the pilot question is k=8 in both, since (6,2,8)=2(3,0,4)+2(0,1,0).
- The lecture segment times are the same in both editions.
- Comic panel 3 says the double-counting point as "doppelt treffen" in German and "spoil orthogonality" in English. This is wording only, because the panel title and the content (A ⊥ B, dependent input leaves 0) agree.

**Goal 2, A = QR.**
- Upper triangularity, positive diagonal, invertibility of R, positive column scaling (A·D = Q(RD)) and the reduction to Rx̂ = Q^T b are the same in both editions.
- The 4×2 example has the same Q and R=[[3,3],[0,√6]]. Both editions give the same inner products, and the same column-2 check (3,2,1,1).
- The second calculation is the same. Columns (1,0,1), (1,2,1) give R rows (√2,√2) and (0,2). With d=(4,4,2), Q^T d=(3√2,4), weights (1,2), prediction (3,4,3) and residual (1,0,−1). I recomputed all of these, and both editions agree.
- The comic alt text and panels are the same: R=[[3,3],[0,3]], Q^T b=(9,6) with x̂=(1,2) for b=(9,6,3), and (1,1) for the pilot system with right side (6,3).

**Closing task.**
- Item 1 asks the same things: the projections for B and C, the orthogonality check, normalising, the span argument, and the value of s with the reason.
- Item 2 has the same sub-requests: R per column, three zeros, entry (3,2), positive diagonal, invertibility, the triangular system without A^T A, why it is the least squares solution, d=(2,2,0,−1), the factors for 2a,b,c with new weights, and the display formula with the comparison and residual vector.
- The slip rule is the same: at most 0.5 points, only in the step where it arises. The follow-through rule and the rule for a maintained misconception are the same.

**Model solution (numbers recomputed).**
- A=(1,1,0,1), B=(1,−1,1,0), C=(−1,0,1,1).
- For c=(s,1,2,3), C=(s−5)/3·(1,0,−1,−1), so s=5 and (5,1,2,3)=a+2b.
- R=√3·[[1,1,2],[0,1,1],[0,0,1]], Q^T d=√3(1,0,−1), x̂=(2,1,−1).
- R′ has first row √3·(2,1,2), the new weights are (1,1,−1), and R′x̂′=Q^T d.
- The display is (2,1,−1,0)=A−C=2a+b−c, and the residual is (0,1,1,−1).
- All of these are identical in both editions.

**Scoring rules, with the numerical and ceiling checks.**
- The step points are identical in both editions: gs-second 0.5, gs-third 2.25 (1.75 + 0.5), gs-unit 0.5, gs-span 0.25, gs-backward 0.25, qr-r 3 (1.5 + 1 + 0.5), qr-diagonal 0.25, qr-scale 0.25, qr-derive 1.5 (0.5 + 1), qr-least 2.25 (1.75 + 0.25 + 0.25). These sum to 11, and the pass mark is 9 in both.
- The caps are identical:
  - gs-third: at most 1 point for the remainder steps plus normalisation when a derivation is missing.
  - qr-r: 0.25 when the source of the R entries is missing.
  - qr-derive: derivation plus back substitution together at most 1.5, or at most 0.5 if the derivation is missing.
  - qr-least: zero without back substitution through the first row, and at most 0.25 for the check if the derivation is missing.
- The rules for an omitted performance, an equivalent alternative route and a minor slip read the same in both editions.

**Indispensable performances.** The ceilings follow from the step sums in both editions, and the three performances are identical.

| Performance | Step sum | Ceiling |
|---|---|---|
| gram-schmidt-process | 3.25 | 11 − 3.25 + 1 = 8.75 |
| triangular-factor | 3.25 | 11 − 3.25 + 0.5 = 8.25 |
| triangular-least-squares | 3.75 | 11 − 3.75 + 1.5 = 8.75 |

**Cards.** Both cards have the same content in both editions: normalising at the end or after each step with (q_1^T b)q_1, and the orthogonality of each q_i to the earlier columns for the triangular R.

**Prior knowledge (37 goals).**
- The list and the texts are the same. I checked every number, equation and negation in the examples, including pivots, special solutions, projections, least squares and orthonormal completion.
- Examples checked include the least squares values (p=(3,1,5), e=(3,1,−2), squared error 14), the normal equation data ((17,4) and (14,7)), and the orthogonal 3×3 Q example.
- The parameter cases in the later paragraphs, such as h=−1, h=0, h=2, h=3 and t=−1/2, are also the same.
- I found no divergence.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:a046d2f877759c4607ed0a01e92dd331d0dc99c69e6f42d0807d9ec22ac61ead`, priorKnowledgeSha256 `sha256:dbfe21d84eaa945ca2831c5f8272c49104864486017e986def22878fdb61853a`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
