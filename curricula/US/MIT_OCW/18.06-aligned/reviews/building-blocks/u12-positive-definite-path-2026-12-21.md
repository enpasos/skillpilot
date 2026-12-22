# Reading of the path · Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$

| | |
|---|---|
| Block | Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$ (`d093d65a-097b-59c9-8b24-87fd37b76b4f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:39fa540f979fc6bf92c88dc2480d90ec682064b586a9c88c95e263f377a33a33` |
| priorKnowledgeSha256 | `sha256:4b4fb6620db36634b8ec7d313a2ac3c6f260554aec21127051ae10781bcc66ab` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of block 30: positive definite matrices, ellipses and A^T A

## 1. The path

**Big question.** The block asks how to recognise that x^T A x > 0 for every x ≠ 0, and which shape belongs to it. The first half is answered by goals 1 and 2. The "shape" half (ellipse, hyperbola) only arrives in goal 3.

### Goal 1: checking positive definiteness

**What it teaches.**
- Four equivalent criteria: eigenvalues, pivots, leading minors, and the sign of x^T A x.
- Completing the square as elimination, so that pivots are the weights of squares and multipliers sit inside the brackets.
- The classification into semidefinite and indefinite.
- A single vector with x^T A x ≤ 0 refutes positive definiteness.

**What carries it.**
- The 2×2 example [7 14; 14 52] runs through every criterion and produces 7(x+2y)² + 24y².
- The general 2×2 identity with a, b, c is given before the example.
- The 3×3 matrix K is displayed with its sum of three squares.
- Contrasting 2×2 examples cover the other cases:
  - [4 14; 14 49] is semidefinite.
  - [7 14; 14 20] is indefinite.
  - [−5 2; 2 −4] has a positive determinant but is not positive definite.

**What the learner can do afterwards.**
- Decide definiteness by any criterion.
- Write a 2×2 or 3×3 form as a weighted sum of squares.
- Refute positive definiteness with one vector.
- Distinguish semidefinite from indefinite.

**Is the step from example to method explicit?** Mostly yes.
- For 2×2 the general identity is given.
- For n×n the A = LDL^T argument shows that the squares are the components of L^T x weighted by the pivots.
- The 3×3 case is only displayed as a result. The multipliers (L) are not computed in the text.
- The semidefinite boundary in 3×3 rests on one abstract sentence ("Grenzfall einer Matrizenfamilie … Gewicht 0 für das letzte Quadrat"). There is no worked 3×3 boundary example.

**Observation.** The goal text is very dense. It combines four criteria, the LDU uniqueness proof, semidefinite and indefinite handling, and minima.

### Goal 2: A^T A, sums, inverses

**What it teaches.**
- x^T A^T A x = ‖Ax‖², so A^T A is positive definite exactly when the columns are independent.
- Sums: a positive definite plus a semidefinite matrix is positive definite. Two semidefinite matrices give a positive definite sum exactly when their null spaces meet only in 0, equivalently when the stacked matrix has independent columns.
- The inverse of a positive definite matrix is positive definite, by an eigenvalue argument or an energy argument with y = A^{-1}x.

**What carries it.**
- The general proofs come first.
- The examples G, C, C^T C + 2I and C^T C + Y^T Y follow.

**What the learner can do afterwards.** Construct and justify positive definite matrices without computing eigenvalues or pivots.

**Is the step from example to method explicit?** Yes. Each statement is proved generally and then illustrated.

**Weak spots.**
- The inverse example is numerical (eigenvalues 2 and 5). The energy proof is general and sufficient.
- The shift by cI is only shown for c = 2. The case of other c, including the converse "not positive definite", is left to the learner. The tools exist: the null vector, and the prior goal on shifting eigenvalues.

### Goal 3: axes of x^T A x = 1

**What it teaches.**
- The substitution y = Q^T x gives λ₁y₁² + λ₂y₂².
- Axes lie along q_i with semi-axis lengths 1/√λ_i, and √(c/λ_i) for level c.
- The larger eigenvalue belongs to the shorter axis.
- A = λI gives a circle, and the axes are then free.
- Mixed signs give a hyperbola, and the line along the negative eigenvector never meets the curve.
- Conversely, A = q₁q₁^T/h₁² + q₂q₂^T/h₂².

**What carries it.** The example [7 14; 14 52] (λ = 56 and 3), the hyperbola example [3 14; 14 48], and the construction from half-axis data.

**What the learner can do afterwards.** All of the above.

**Is the step from example to method explicit?** Yes. The derivation is general, the construction formula is stated, and the example mirrors it.

### Order

**Where it helps.**
- Goal 1 supplies the energy language and the positive definiteness criteria that goals 2 and 3 use.
- Goal 3 then adds Q Λ Q^T from the prior knowledge.
- Goal 2 is independent of goal 3.

**Where it hurts.**
- The "shape" in the big question appears only in the last goal.
- Goal 1 is overloaded.

## 2. My solution of the closing task

### Item 1

**V = [3 −6; −6 10].**
- Pivots: 3, then 10 − 36/3 = −2.
- Leading minors: 3 and 30 − 36 = −6.
- The second pivot is negative and the determinant is negative, so V is not positive definite. It is indefinite.
- Check by energy: x^T V x = 3(x−2y)² − 2y², and (2,1) gives 12 − 24 + 10 = −2.

**W = [−4 2; 2 −3].**
- The first leading minor and first pivot are −4 < 0, so W is not positive definite.
- The determinant is 12 − 4 = 8 > 0, which does not help.
- The second pivot is −3 + 1 = −2, so both pivots are negative and W is negative definite.
- Check: (1,0) gives −4.

**K_c.**
- Elimination: row 2 minus 3·row 1 gives (0, 6, 1). Row 3 is (0, 1, c) and its multiplier is 1/6.
- Pivots: 1, 6, c − 1/6.
- Leading minors: 1, 15 − 9 = 6, and det = 1(15c − 1) − 3(3c) = 6c − 1.
- The pivot product 1·6·(c − 1/6) = 6c − 1 matches.
- So K_c is positive definite exactly for c > 1/6.

**K₂.**
- Pivots: 1, 6, 11/6.
- Minors: 1, 6, 11.
- K₂ is positive definite.

**Boundary c = 1/6.**
- The determinant is 0, so 0 is an eigenvalue.
- U = [1 3 0; 0 6 1; 0 0 0]. With x₃ = 1, x₂ = −1/6 and x₁ = 1/2. Scaled, the eigenvector is (3, −1, 6).
- Check: row 1 gives 3 − 3 = 0. Row 2 gives 9 − 15 + 6 = 0. Row 3 gives −1 + 1 = 0. So Kx = 0·x.

**Semidefinite at c = 1/6.**
- x^T K x = (x₁+3x₂)² + 6(x₂ + x₃/6)² + (c − 1/6)x₃².
- For c = 1/6 the last weight is 0, so the form is ≥ 0 for all x.
- It is 0 at (3,−1,6), and K is singular.
- Hence K is positive semidefinite but not positive definite.

**Sum of three squares for K₂.** x^T K₂ x = (x₁+3x₂)² + 6(x₂ + x₃/6)² + (11/6)x₃².
- Check by expanding: x₁² + 6x₁x₂ + (9+6)x₂² + 2x₂x₃ + (1/6 + 11/6)x₃².
- This equals x₁² + 6x₁x₂ + 15x₂² + 2x₂x₃ + 2x₃², which is correct.

**Why 0 is the only minimiser.**
- All three coefficients are positive, so the form is ≥ 0.
- It equals 0 only if all three squares vanish. Then x₃ = 0, hence x₂ = 0, hence x₁ = 0.

**Comparison with the boundary.**
- At the boundary the third weight is 0, so the whole line through (3,−1,6) = N(K) gives the minimum 0.
- K₂ has N = {0}.

**N.**
- x² + 8xy + 6y² = x^T N x with N = [1 4; 4 6]. The off-diagonal entry counts twice, so b = 4.
- Pivots: 1 and 6 − 16 = −10. Determinant: −10.
- The second pivot, the second minor and the determinant all fail the criterion. N is indefinite.
- Completing the square: (x+4y)² − 10y².
- Negative vector: (−4, 1) gives 16 − 32 + 6 = −10. Alternatively (1,−1) gives −1.
- (0,0) is not the minimiser. The form is 0 there but negative elsewhere, and scaling a negative vector by t gives −10t² with no lower bound. There is no minimum, and the origin is a saddle point.

### Item 2

**A^T A.**
- The columns are (1,3,3) and (4,4,1).
- A^T A = [19 19; 19 33].
- Check: pivots 19 and 14, determinant 627 − 361 = 266 = 19·14.

**Why it is positive definite.**
- x^T A^T A x = ‖Ax‖² ≥ 0.
- It is 0 only if Ax = 0.
- The two columns are not multiples of each other, so the rank is 2, N(A) = {0}, and x = 0.

**B_k, columns (2,6,k) and (5,15,15).**
- The first column is a multiple of the second only with factor 2/5, which forces k = 6.
- So B_k^T B_k is positive definite exactly for k ≠ 6.

**Null vector for k = 6.**
- x = (5, −2) gives B x = (10−10, 30−30, 30−30) = 0.

**B^T B + cI for k = 6.**
- x^T(B^T B + cI)x = ‖Bx‖² + c‖x‖².
- For c > 0 this is positive for x ≠ 0.
- For c = 0 it is 0 at (5,−2).
- For c < 0 it equals 29c < 0 at (5,−2).
- So the matrix is positive definite exactly for c > 0.

**B^T B + C^T C for k = 6.**
- x^T(B^T B + C^T C)x = ‖Bx‖² + ‖Cx‖².
- It is 0 only if Bx = 0 and Cx = 0.
- N(B) is the line through (5,−2). N(C) is given by 2x₁ + 7x₂ = 0, the line through (7,−2).
- These lines are different, since 5·(−2) − (−2)·7 = 4 ≠ 0. They meet only in 0.
- So the sum is positive definite.
- Equivalent check: the stacked columns (2,6,6,2) and (5,15,15,7) are independent.

**Measuring device.**
- M is symmetric and positive definite, so it is invertible, and M^{-1} is symmetric.
- For x ≠ 0 put y = M^{-1}x ≠ 0. Then x^T M^{-1} x = y^T M y > 0.
- So M^{-1} is positive definite.

**Range of c.** The device value is x^T(M^{-1} − cI)x.
- The eigenvalues of M^{-1} are 1/λ_i. Because λ_i ≤ 9, the smallest is 1/9.
- With an orthonormal eigenbasis, x = Σ z_i q_i, so x^T(M^{-1} − cI)x = Σ(1/λ_i − c)z_i² ≥ (1/9 − c)‖x‖².
- This is > 0 for every x ≠ 0 if c < 1/9.
- At c = 1/9, the eigenvector q for λ = 9 gives (1/9)‖q‖² − (1/9)‖q‖² = 0, so the value is not positive.
- For c > 1/9 the value is negative at q.
- Answer: exactly all real c < 1/9, including 0 and negative c.

### Item 3

**E = [5 5; 5 29].**
- Trace 34, determinant 120. So λ² − 34λ + 120 = 0, with discriminant 676 = 26², giving λ = 30 and 4.
- Eigenvectors:
  - (1,5) for 30. Check: E(1,5) = (30,150).
  - (−5,1) for 4. Check: E(−5,1) = (−20,4).
- They are orthogonal: −5 + 5 = 0. Both have length √26.

**Axes of x^T E x = 1.**
- Along (1,5), the short semi-axis has length 1/√30.
- Along (−5,1), the long semi-axis has length 1/2.

**Endpoints of the long axis.**
- ±(1/(2√26))(−5, 1).
- Check in 5x² + 10xy + 29y² with x = −5s, y = s, s² = 1/104: (125 − 50 + 29)s² = 104/104 = 1.

**Level 4.** Semi-axes √(4/30) = 2/√30 and √(4/4) = 1.

**F.**
- Half-axis 1/3 along (2,7) gives λ = 9. Half-axis 1/2 along (−7,2) gives λ = 4.
- Normalise: q₁ = (2,7)/√53 and q₂ = (−7,2)/√53.
- F = 9q₁q₁^T + 4q₂q₂^T = (1/53)[232 70; 70 457].
- Checks:
  - Trace 689/53 = 13.
  - Determinant 101124/2809 = 36.
  - F(2,7) = 9(2,7).

**How the data determine F.** The directions fix the eigenvectors. The lengths fix the eigenvalues through λ = 1/h².

**H = [−11 5; 5 13].**
- Trace 2, determinant −168. So λ = 1 ± 13 = 14 and −12.
- The eigenvalues have opposite signs, so x^T H x = 1 is a hyperbola.
- Eigenvector for −12: (−5,1). Check: H(−5,1) = (60,−12).
- Along the line t(−5,1), the form equals −12·26t² = −312t² ≤ 0, never 1.
- So the line through 0 and (−5,1) never meets the curve.

**Circle.**
- The curve is a circle iff both eigenvalues are equal and positive.
- Then R = QΛQ^T = λQQ^T = λI with λ > 0, and the radius is 1/√λ.
- Conversely, equal semi-axes 1/√λ₁ = 1/√λ₂ force λ₁ = λ₂, and a symmetric 2×2 matrix with a double eigenvalue is λI.

**Axes of x^T R x = 1.**
- R = QΛQ^T with y = Q^T x gives λ₁y₁² + λ₂y₂². There is no mixed term in the orthonormal coordinates along q₁ and q₂, so the axes lie along the eigenvectors.
- The axis directions are free exactly when λ₁ = λ₂. Then every vector is an eigenvector and any orthonormal pair works.
- If λ₁ ≠ λ₂, the axes are the two unique, mutually orthogonal eigenvector directions.

**Methods.** Everything above uses methods from this block or the prior knowledge. Where I used an energy argument, the path also teaches the eigenvalue equivalent. The extra route of eigenvalues via shifts for M^{-1} − cI is also available from the prior goal on shifting.

## 3. Gaps

I find no blocking gap. The additional-prior-knowledge section for the closing task is absent, and nothing in the task needs it. Minor points:

1. **Goal 1, item 1 (K_{1/6} semidefinite).** The 3×3 boundary case is covered only by one abstract sentence on a "family of matrices", and LDU is defined only for nonzero pivots. A learner can bridge it by completing the square directly with the weight 0. Minor.

2. **Goal 1, item 1 (K₂ as sum of squares).** The 3×3 example shows only the final squares, not how the multipliers (here 3, 0, 1/6) are read off from L. The 2×2 derivation and the LDL^T statement allow the bridge. Minor.

3. **Item 2 (device).**
   - The combination "inverse plus shift", M^{-1} − cI, is a transfer that is not worked anywhere.
   - It also needs the orthonormal eigenbasis of an n×n symmetric matrix. The prior goal is titled for 2×2, but its text states and uses the n×n facts.
   - The sloppy phrase "auf dieser Basis" in goal 2 might confuse, but the energy proof avoids it.
   - Minor.

4. **Item 2 (B^T B + cI).** The converse (c ≤ 0 fails) is not modelled. Only c = 2 is shown, though the null-vector tool and the one-vector refutation are available. Minor.

5. **Item 1 (origin not a minimum).** "No minimum at all" needs scaling of a negative vector. Homogeneity of degree two is mentioned in goal 1 but not linked to this use. The task only asks whether the origin is the minimiser, so this is minor.

6. **Item 3 (circle and axes).**
   - The converse "circle ⟹ R = λI" and the sign requirement λ > 0 are not stated in goal 3. They follow from equal semi-axes plus the prior goal on a double eigenvalue.
   - The claim that the axes of the curve in y-coordinates are the coordinate axes with lengths 1/√λ is coordinate geometry of school level.
   - Minor.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 30, part B: comparison, grading, ceilings and cards

## 1. Comparison with the official solution

I checked every number in the official solution and the rubric independently (minors, pivots, the null vector, both sums of squares, the Gram matrices, E, F, H). I found no mathematical error and no step that contradicts the task text.

| Item | First answer | Official | Who is right |
|---|---|---|---|
| 1: V, W, K₂ | V not PD (minors 3, −6); W not PD (first minor −4, det 8 irrelevant); K₂ PD (1, 6, 11; pivots 1, 6, 11/6) | same | agree |
| 1: K_c | c > 1/6 (det 6c−1) | same | agree |
| 1: boundary | eigenvector (3,−1,6); semidefinite via weight 0 | same | agree |
| 1: sum of squares | (x₁+3x₂)² + 6(x₂+x₃/6)² + (11/6)x₃²; expansion checked | same | agree |
| 1: N | [1 4; 4 6], det and second pivot −10, vector (−4,1) → −10 | same | agree |
| 1: origin | no minimum at all (scaling a negative vector) | origin is not the minimiser, saddle | agree; mine says slightly more, and it is true |
| 2: A^TA | [19 19; 19 33] | same | agree |
| 2: B_k | k ≠ 6, null vector (5,−2) | same | agree |
| 2: shift | c > 0 | same | agree |
| 2: sum | PD; N(B₆) = span(5,−2), C(5,−2) = −4, or stacked matrix | same | agree |
| 2: device | M⁻¹ PD by y = M⁻¹x; c < 1/9, tight at the eigenvector for 9 | same | agree |
| 3: E | λ = 30 along (1,5), λ = 4 along (5,−1) | same up to sign of the vector | agree |
| 3: long axis | endpoints ±(5,−1)/(2√26), check = 104/104 | same | agree |
| 3: level 4 | 2/√30 and 1 | same | agree |
| 3: F | (1/53)[232 70; 70 457] | same (and 4I + 5ww^T/53) | agree |
| 3: H | λ = 14 and −12, hyperbola, line through (5,−1) | same | agree |
| 3: circle and axes | aI with a > 0; axes free exactly when λ₁ = λ₂ | same | agree |

I also rechecked the intermediate claims in my first answer: the elimination multiplier 1/6, the null vector scaled from (1/2, −1/6, 1), the trace and determinant checks of F, and 5·(−2) − (−2)·7 = 4. All are correct.

## 2. My grade (rubric, step by step)

| Step | Points | Step | Points |
|---|---|---|---|
| `pd-decide` | 0.25 | `build-inverse` | 0.25 |
| `pd-param` | 0.5 | `ell-axes` | 3.75 |
| `pd-border-pair` | 0.25 | `ell-ends` | 0.25 |
| `pd-border-semi` | 0.5 | `ell-scale` | 0.25 |
| `pd-three` | 3.5 | `ell-backward` | 3.5 |
| `pd-energy` | 0.5 | `ell-hyperbola` | 0.75 |
| `pd-fails` | 0.25 | `ell-circle` | 0.25 |
| `pd-negative` | 0.25 | `ell-reason` | 0.5 |
| `build-ata` | 0.5 | | |
| `build-dependent` | 0.25 | | |
| `build-shift` | 0.25 | | |
| `build-two` | 3.5 | | |

- Item 1 gives 6.0, item 2 gives 4.75, item 3 gives 9.25. The total is **20.0 of 20**, and the pass mark is 17.
- A learner who followed the path and worked as I did passes. Every tool I used is taught or secured as prior knowledge. That includes the n×n orthonormal eigenbasis, whose prior goal states and uses the n×n facts.

## 3. Fair grading

**(a) Other correct methods.** These receive full credit under the step texts:
- `pd-three`: LDLᵀ via Lᵀx, or a general K_c decomposition specialised to c = 2.
- `build-two`: the stacked matrix, or comparing the two kernel lines.
- `ell-axes`: E = 4I + vvᵀ, or a rotation angle.
- `ell-backward`: SΛS⁻¹ with unnormalised S, solving for the entries, or 4I + 5wwᵀ/53.
- `pd-border-semi`: weight-0 squares or a limit argument.
- `pd-energy`: positive definiteness already shown.

The expressly forbidden routes (computing B₆ᵀB₆ + CᵀC, or proving A^TA positive definite by minors only) rightly lose points. The only route a literal grader might penalise is `build-dependent` done by elimination or a 2×2 minor, because the step says "verwendet die Spaltenbeziehung" (see Findings).

**(b) Small errors.** The preface rule applies: at most 0.5, only in the originating step, and follow-on work keeps its points unless it is simplified. The slips in the ledgers below behave this way. The "falscher Kern" cap in `build-two` does not trigger for a slip, because the preface says a small error triggers no such limit.

**(c) Omission and ceilings.** Each ceiling is 20 − weight + partial credit.

| Performance (step) | Without it | Declared | Result |
|---|---|---|---|
| `weighted-squares-of-k2` (`pd-three`) | 20 − 3.5 + 0.25 | 16.75 | correct |
| `sum-of-two-gram-matrices` (`build-two`) | 20 − 3.5 + 0.25 | 16.75 | correct |
| `axes-of-ellipse-e` (`ell-axes`) | 20 − 3.75 + 0.5 | 16.75 | correct |
| `matrix-of-given-ellipse` (`ell-backward`) | 20 − 3.5 + 0.25 | 16.75 | correct |

All four are below 17, so no script can pass while omitting one. Each goal has such a performance: goal 1 has `pd-three`, goal 2 has `build-two`, goal 3 has `ell-axes` and `ell-backward`. Sub-skills have none; the inverse, the hyperbola, the circle and the criteria decisions can all be skipped (see the distribution note below).

**Ledgers for the four performances**

*P1, `weighted-squares-of-k2` (`pd-three`)*
- **Omission.** Script O1 gives:
  - K₂ positive definite by minors;
  - the boundary eigenvector;
  - semidefiniteness by a limit argument (c ↓ 1/6);
  - the minimum at the origin from positive definiteness;
  - no squares at all, but a stated null-set contrast (line versus origin).

  Ledger: `pd-decide` .25 + `pd-param` .5 + `pd-border-pair` .25 + `pd-border-semi` .5 + `pd-three` .25 + `pd-energy` .5 + `pd-fails` .25 + `pd-negative` .25 = 2.75. Items 2 and 3 give 4.75 + 9.25. Total **16.75**, fails. The partial evidence (the contrast) does not show the squares.
- **Alternative.** LDLᵀ with Lᵀx = (x₁+3x₂, x₂+x₃/6, x₃). `pd-three` is 3.5, total **20.0**.
- **Slip.** 3·6 written as 16 gives det 13 and weight 13/6.
  - This is one failure, propagated correctly, with no simplification.
  - `pd-three` loses 0.5, and `pd-decide` and `pd-energy` are unaffected.
  - Total 20 − 0.5 = **19.5**.

*P2, `sum-of-two-gram-matrices` (`build-two`)*
- **Omission.** Script O2 writes ‖Bx‖² + ‖Cx‖² but never intersects the kernels. Ledger: item 1 gives 6.0, item 2 gives .5 + .25 + .25 + .25 + `build-two` .25 = 1.5, item 3 gives 9.25. Total **16.75**.
- **Alternative.** The stacked columns (2,6,6,2) and (5,15,15,7) are independent. `build-two` is 3.5, total **20.0**.
- **Computed sum.** The script computes [80 204; 204 524] with det 304. The task forbids this. Under the step text the cap is 0.25 or 0, giving **16.5 to 16.75**.
- **Slip.** The kernel of C is written as (7,2). The lines still differ and the conclusion is unchanged. This is one failure, so `build-two` is 3.0 and the total is **19.5**.
- **Misconception.** "A sum of singular matrices is singular", held to the end. `build-two` is at most 0.25, giving about **16.75**.

*P3, `axes-of-ellipse-e` (`ell-axes`)*
- **Omission.** Script O3 gives:
  - the eigenvalues 30 and 4 (partial .5);
  - bare correct endpoints with a substitution check (`ell-ends` .25);
  - the level-4 lengths (`ell-scale` .25);
  - everything else.

  Ledger: item 1 gives 6.0, item 2 gives 4.75, item 3 gives .5 + .25 + .25 + 3.5 + .75 + .25 + .5 = 6.0. Total **16.75**. The eigenvalues alone do not give the directions, so the cited evidence does not establish the core.
- **Alternative.** E = 4I + vvᵀ with v = (1,5) gives full 3.75, total **20.0**.
- **Slip.** The half-axis for λ = 30 is written 1/30. One failure; `ell-scale` continues correctly with the wrong value, so the total is 20 − 0.5 = **19.5**.

*P4, `matrix-of-given-ellipse` (`ell-backward`)*
- **Omission.** Script O4 gives λ = 9 and 4 along the given directions but no matrix (partial .25). Total **16.75**.
- **Alternative.** SΛS⁻¹ with S = [2 −7; 7 2], or solving the entries from F(2,7) = 9(2,7) and F(−7,2) = 4(−7,2), gives full 3.5, total **20.0**.
- **Slip.** The factor 1/53 is lost after a visible normalisation. This is a small error, so `ell-backward` is 3.0 and the total is **19.5**.
- **Unnormalised outer products.** Writing 9wwᵀ + 4zzᵀ with no normalisation is capped at 0.25. That is a different failure from the lost factor, and the step text separates the two cases.

## 4. Gaps again

Part B uses nothing the path does not teach or list.
- The kernel criterion for sums is taught in goal 2.
- The shift and rank-one routes come from prior goals.
- The only extra tool is the limit argument in `pd-border-semi`. It is school-level continuity and optional, since weight-0 squares are the taught route.

My first gap list stands, and part B makes it smaller:
- Gaps 1 and 2 (the 3×3 boundary and the multipliers) matter less, because `pd-border-semi` also accepts the limit argument.
- Gaps 3 to 6 sit on steps worth 0.25 to 0.5 (`build-inverse`, `build-shift`, `pd-negative`, `ell-circle` and `ell-reason`).

No new gap arises.

## 5. Cards

The three cards are correct and agree with the path.
- Card 1 matches the 2×2 completing-the-square statement, including "second weight 0 means the second pivot is missing".
- Card 2 matches goal 3.
- Card 3 matches goal 2.

No card is shared across goals, so no release condition arises.

No German/English divergence can be seen, because only the German texts were supplied.

## Findings

- **listed (E)** · steps `pd-three`, `build-two`, `ell-backward` · The 0.25 "passender/begründeter Teilansatz" is undefined. In `pd-three` the null-set sentence also earns `pd-energy`. A script that computes the forbidden explicit sum in `build-two` may get 0 or 0.25. · Reason for the label: this only matters for scripts that omit a core, and they stay below 17 with 0 or 0.25 (16.5 versus 16.75), so no pass or fail flips.
- **listed (E)** · step `pd-three` · A fully correct K₂ decomposition falls from 3.5 to at most 0.25 if the null-set contrast is "missing". · Reason for the label: the step says an own comparison sentence is dispensable and both statements may stand elsewhere. The boundary eigenvector plus `pd-energy` supply both, so a careful grader is not misled. Only a literal reading on a script with no mention of the boundary line could flip the result.
- **listed (E)** · step `ell-axes` · A single mislabelled eigenvalue–direction pair could be read as "unvollständige Zuordnung" (cap 0.5) or as a "Beschriftungsfehler" (−0.5). The two readings give 16.75 and 19.5 on a script that is otherwise perfect. · Reason for the label: the cap wording is about incomplete assignments, and the slip rule names label errors. The wording resolves it, and the `ell-ends` check exposes real swaps.
- **listed (E)** · step `build-dependent` · "Die Rechnung verwendet die Spaltenbeziehung" read literally could penalise the taught independence test (elimination or a 2×2 minor on B_k). · Reason for the label: that test yields the relation (5,−2) at k = 6, the task only says to use the columns, and the step weighs 0.25, so a careful grader accepts it.
- **note** · general · The central skills carry very little. `pd-decide`, `pd-param`, `build-inverse`, `ell-hyperbola` and `ell-circle` total 2.0 points. A script can skip all five, plus further small items up to 3.0 points, and still pass at 17. Goal 2's inverse and goal 3's hyperbola have no performance whose omission fails. · Reason for the label: a wish about the distribution of points. Each goal does have a failing performance.
- **note** · task item 3, `ell-backward` · F uses the same directions as the printed worked example, whose projectors (1/53)[4 14; 14 49] and (1/53)[49 −14; −14 4] are in the QΛQᵀ prior goal. The normalisation work is then copyable. · Reason for the label: it lowers demand but does not change the correctness of the grading.
- **note** · cards · Only three cards exist. There is no card for the sum criterion (`build-two`), for sums and inverses in general, for the matrix-from-ellipse construction (`ell-backward`) or for the hyperbola. · Reason for the label: the cards that exist are correct, so this is a coverage wish only.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (positive definiteness test).** The four criteria, the cross-links and the singular-case statements match. For the border of a family the 0 weight and the earlier-zero warning are in both. I recomputed the same example numbers in both editions and they agree:
- A = [[7,14],[14,52]]: eigenvalues 56 and 3, pivots 7 and 24, minors 7 and 168.
- [[4,14],[14,49]] with x = (7,−2), and [[7,14],[14,20]] with (−2,1) giving −8.
- [[−5,2],[2,−4]] with determinant 16, and K with minors 4, 8, 20 and pivots 4, 2, 5/2.
- The family 2x²−8xy+ty² = 2(x−2y)²+(t−8)y², whose vanishing set at t = 8 is x = 2y.

The goal image and all six lecture segments (time stamps and topics) match.

**Goal 2 (A^T A, sums, inverses).** The rank condition, the nullspace-intersection criterion for B^T B + C^T C, the stacked-matrix argument, the inverse via eigenvalues and via energy, and I + (−I) are the same.
- G^T G = [[9,8],[8,10]], 9·10−64 = 26, x = (1,−3) gives 51 and Gx = (1,−1,−7).
- C^T C = [[6,24],[24,96]] with (4,−1) in the kernel; Y = (5,3) with line (3,−5); the stacked columns (1,1,2,5) and (4,4,8,3).
- Eigenvalues 2 and 5 give inverse eigenvalues 1/2 and 1/5.
- The Gram addendum: kernel (−1,−1,1), r = (1,−1,0) keeps it, r = (0,0,1) kills it.
- The goal image: 6(x1+4x2)²+(5x1+3x2)² = 289, point (4,−1) giving 17² = 289.

All of these match.

**Goal 3 (ellipse axes).** The formulas (y = Qᵀx, half-lengths 1/√λ, √(c/λ), the A = Σ q q^T/h² construction) match. The numbers match too:
- Eigenvalues 56 and 3, endpoint check 343−392+208 = 159.
- [[3,14],[14,48]] with eigenvalues 52 and −1, and the value −53 at (−7,2).
- The measured-tip example: (6/5,8/5), λ = 1/4, λ₂ = 3/4.
- The degenerate parallel-lines remark and the image description with equal scales.

**Prior knowledge.** I compared each of the 54 texts in order. Numbers, matrices, parameters and conclusions agree; for instance det M = −126, D_n = 2^{n+1}−1, 7−2h, the three pivots of A−3I, and the 4I+vv^T cases. The task-only requirements match, including the added examples such as the h = 7/2 singularity and the −1 eigenvalue condition for the t family.

**Closing task.** The matrices V, W, K_c, A, B_k, C, E, H, the numbers 17/20 and 9, and every asked item match. I checked the sub-questions on border eigenvector, semidefiniteness, minimum, N, negative vector, B_k columns, shift c, the sum, M⁻¹ with cutoff, axes, endpoints, level 4, F, hyperbola line, circle and the general reason. The small-slip rule (0.5 only in the originating step, follow-ups full, maintained misconception costs dependent steps) matches.

**Model solution.** I recomputed and found the same values in both editions:
- K_c minors 1, 6, 6c−1, c > 1/6, eigenvector (3,−1,6) with the check vector 0, the squares with weights 1, 6, 11/6, and N with det −10 at (−4,1).
- A^T A = [[19,19],[19,33]], k = 6, kernel (5,−2), 29c, C(7,−2) = 0, stacked columns (2,6,6,2) and (5,15,15,7).
- The cutoff c < 1/9.
- E: (λ−30)(λ−4), vectors (1,5) and (5,−1), endpoints ±(5,−1)/(2√26) with check 104/104, level-4 lengths 2/√30 and 1.
- F = (1/53)[[232,70],[70,457]] with F(2,7) = 9(2,7), and the 4I+5ww^T/53 form.
- H: eigenvalues 14 and −12, det −168, value −312 at (5,−1).
- Circles from aI with a > 0 and radius 1/√a.

**Scoring steps (points and partial credit).**

| Step | Points | Partial-credit checks |
|---|---|---|
| pd-decide | 0.25 | – |
| pd-param | 0.5 | – |
| pd-border-pair | 0.25 | – |
| pd-border-semi | 0.5 | – |
| pd-three | 3.5 | cap 0.25 if either the concrete decomposition or the zero-set distinction is missing; the missing-uniqueness penalty falls only on the minimum question |
| pd-energy | 0.5 | – |
| pd-fails | 0.25 | – |
| pd-negative | 0.25 | – |
| build-ata | 0.5 | – |
| build-dependent | 0.25 | – |
| build-shift | 0.25 | – |
| build-two | 3.5 | cap 0.25 for partial or fundamentally wrong argument; C(5,−2) = −4 is the same |
| build-inverse | 0.25 | – |
| ell-axes | 3.75 | up to 0.5 for incomplete assignment, and 0 without application to E |
| ell-ends | 0.25 | – |
| ell-scale | 0.25 | – |
| ell-backward | 3.5 | cap 0.25 for formula-only or one-direction or un-normalised outer products; a lost 1/53 after normalisation is a minor slip |
| ell-hyperbola | 0.75 | 0.5 for the curve type with reason, 0.25 for the line |
| ell-circle | 0.25 | – |
| ell-reason | 0.5 | – |

The rows total 6.0 + 4.75 + 9.25 = 20 in both editions, and the pass mark is 17 in both.

**Indispensable performances.** All four match. The ceilings are 20 − 3.5 + 0.25, 20 − 3.5 + 0.25, 20 − 3.75 + 0.5 and 20 − 3.5 + 0.25, each 16.75, below 17.

**Cards (3).** Pivot weights and the "second weight zero means pivot missing" rule, axes with half-lengths 1/√λ, and A^T A with the independent-columns condition match.

**Catalog description.** It matches in both editions.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:39fa540f979fc6bf92c88dc2480d90ec682064b586a9c88c95e263f377a33a33`, priorKnowledgeSha256 `sha256:7d267c4d8264ff1cb73f924e656e12b875dd1236642abb2a74a6598b06c7ee6a`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
