# Reading of the path · Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$

| | |
|---|---|
| Block | Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$ (`d093d65a-097b-59c9-8b24-87fd37b76b4f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:1eeb0a51f5991d8a2bf7f2c0e0fd0bfe3ac9a045c729a9cb7076257939916c7d` |
| priorKnowledgeSha256 | `sha256:acd5e858851942927789d05fd0c733cd911433c3d01cd8a46619da26978900e2` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards), together with the items of the previous reading (path and English comparison) and the block's lines of the fix log, round 2, and asked for the comparison, a grade of the reader's own solution, fair grading, whether each previous item is resolved or declined with a reason that holds (a declined item reopened only by answering that reason), findings decided one by one with a reason, and a verdict. Labels: blocking for categories A to D, for a path that cannot be walked, and for an ambiguity or unstated convention (E, F) that would lead a learner or grader to a wrong result; listed for other E and F items; note for the rest. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Independent review: block 30, positive definite matrices, ellipses and A^T A

## 1. The path

**Big question.** How can you tell that x^T A x > 0 for every x ≠ 0, and what shape belongs to it? The three goals answer this in turn: a test, a way to build such matrices, and the geometry.

**Goal 1: check positive definiteness.**
- **What it teaches.** Four equivalent tests for a symmetric matrix: eigenvalues, n positive pivots, leading minors, and x^T A x > 0. It also teaches completing the square as elimination, and the semidefinite, indefinite and negative definite cases.
- **What carries it.** The 2×2 identity ax² + 2bxy + cy² = a(x + (b/a)y)² + ((ac − b²)/a)y², the example [[7,14],[14,52]], the 3×3 example K, and the counterexamples [[4,14],[14,49]], [[7,14],[14,20]] and [[−5,2],[2,−4]].
- **What the learner can do afterwards.**
  - Decide by pivots or minors, and write the form as a weighted sum of squares.
  - Find a vector with negative energy.
  - Recognize the boundary case: a zero in the last diagonal slot gives a null vector and weight 0.
- **Example to general method.** This is explicit for 2×2, where the formula is given in letters, and for n×n via A = LDL^T. The 3×3 case is only one example plus a prose rule. For the singular boundary the "Matrizenfamilie" sentence is terse, and there is no worked 3×3 semidefinite example.
- **Order.** It is first and everything else builds on it. It is very dense; the LDU uniqueness proof is more than the tasks need.

**Goal 2: A^T A, sums, inverses.**
- **What it teaches.** A^T A, sums, and inverses are positive definite for stated reasons, without computing eigenvalues or pivots.
- **What carries it.** x^T A^T A x = ‖Ax‖², zero iff Ax = 0, so the verdict follows from independent columns. A sum is ‖Bx‖² + ‖Cx‖², positive definite iff the null spaces meet only in 0, equivalently the stacked matrix has independent columns. The inverse has eigenvalues 1/λ. The worked example G, C, Y, C^T C + 2I is almost the same pattern as the task.
- **What the learner can do afterwards.** Prove or refute positive definiteness for these constructions and find the null vector for dependent columns.
- **Example to general method.** The general argument comes first, then the examples. This is explicit.
- **Order.** It needs only goal 1 and works well here.

**Goal 3: the ellipse x^T A x = 1.**
- **What it teaches.** With A = QΛQ^T and y = Q^T x, the form becomes λ₁y₁² + λ₂y₂². The axes lie along q_i with half-lengths 1/√λ_i (√(c/λ_i) for level c). Opposite signs give a hyperbola. The converse is A = Σ q_i q_i^T / h_i². Equal eigenvalues give a circle.
- **What carries it.** The example [[7,14],[14,52]] with its check of an endpoint, the hyperbola example, and the goal image.
- **What the learner can do afterwards.** Find the axes, rescale the level, construct a matrix from axes, and recognize a hyperbola and a line that misses it.
- **Example to general method.** This is explicit; the construction formula is stated, not derived.
- **Order.** It needs goal 1 (positive eigenvalues) and the prior QΛQ^T. It comes last, which is right.

## 2. Solution of the closing task

### Item 1

**V.** The pivots are 3 and 10 − 12 = −2, and det V = 30 − 36 = −6 < 0. V is not positive definite; it is indefinite. The criterion is that the second pivot or second leading minor is not positive.

**W.** The first pivot is −4 < 0, although det W = 12 − 4 = 8 > 0 (two negative eigenvalues). W is not positive definite; it is negative definite. The criterion is that the first pivot is negative.

**K₂.** The leading minors are 1, 15 − 9 = 6, and det = 1·(30 − 1) − 3·(6) = 11. The pivots are 1, 6, 11/6, all positive. Hence K₂ is positive definite.

**K_c.** Elimination: R2 − 3R1 = (0,6,1), then R3 − (1/6)R2 gives the third pivot c − 1/6. So det K_c = 1·6·(c − 1/6) = 6c − 1.
- K_c is positive definite iff c > 1/6.
- The boundary is c = 1/6. There det = 0, so 0 is an eigenvalue.
- Solving with x₃ = 1: 6x₂ + 1 = 0 gives x₂ = −1/6, and x₁ = −3x₂ = 1/2. Scaled, the eigenvector is (3, −1, 6).
- Check: row 1 gives 3 − 3 = 0; row 2 gives 9 − 15 + 6 = 0; row 3 gives −1 + 6/6 = 0. ✓

**Semidefinite at c = 1/6.** Completing the square gives x^T K_c x = (x₁ + 3x₂)² + 6(x₂ + x₃/6)² + (c − 1/6)x₃². At c = 1/6 the last weight is 0 and the first two are positive, so x^T K x ≥ 0 for all x. K is positive semidefinite, singular, and not positive definite.

**Sum of squares for K₂.** x^T K₂ x = 1·(x₁ + 3x₂)² + 6·(x₂ + x₃/6)² + (11/6)·x₃².

**Why only x = 0 is the minimizer.** All three terms are ≥ 0 with positive weights. The sum is 0 only if x₃ = 0, then x₂ = 0, then x₁ = 0. The smallest value 0 is therefore attained only at 0.

**Comparison at the boundary.** At c = 1/6 the form is also 0 on the whole line through (3, −1, 6) (there x₁ + 3x₂ = 0 and x₂ + x₃/6 = 0). The null space is a line, not {0}. For K₂ the null space is {0}.

**N.** x² + 8xy + 6y² = x^T N x with N = [[1,4],[4,6]].
- The pivots are 1 and 6 − 16 = −10; det = −10.
- The failed criterion is that the second pivot is negative (and the second leading minor is negative, with eigenvalues of both signs).
- The form equals (x + 4y)² − 10y². At (x, y) = (−4, 1) it is 16 − 32 + 6 = −10 < 0.
- (0,0) is therefore not the place of the smallest value. Along t(−4, 1) the value is −10t² → −∞, so there is no smallest value and the origin is a saddle point.

### Item 2

**A^T A.** a₁ = (1,3,3) and a₂ = (4,4,1) give a₁·a₁ = 19, a₁·a₂ = 4 + 12 + 3 = 19, a₂·a₂ = 33. So A^T A = [[19,19],[19,33]].

x^T A^T A x = ‖Ax‖² ≥ 0, and it is 0 only if Ax = 0. The columns are independent (neither is a multiple of the other), so Ax = 0 forces x = 0. Hence A^T A is positive definite. Check: the pivots are 19 and 14, and det = 266.

**B_k.** The columns are (2,6,k) and (5,15,15). They are dependent iff (2,6,k) = (2/5)(5,15,15) = (2,6,6), i.e. iff k = 6.
- B_k^T B_k is positive definite for all k ≠ 6.
- For k = 6, x = (5, −2) works: 5(2,6,6) − 2(5,15,15) = 0.

**B₆^T B₆ + cI.** x^T(B^T B + cI)x = ‖Bx‖² + c‖x‖².
- For c > 0 this is > 0 for every x ≠ 0, so the matrix is positive definite.
- For c = 0 it is 0 at (5, −2).
- For c < 0 it equals 29c < 0 at (5, −2).
- So the matrix is positive definite iff c > 0.

**B₆^T B₆ + C^T C.** The form is ‖Bx‖² + (2x₁ + 7x₂)². It is 0 only if Bx = 0, i.e. x = t(5, −2), and also Cx = 0. But C(5, −2) = 10 − 14 = −4 ≠ 0, so t = 0. The sum is therefore positive definite. Equivalently, the stacked matrix [B; C] has columns (2,6,6,2) and (5,15,15,7), which are independent.

**M⁻¹ − cI.** From Mx = λx we get M⁻¹x = x/λ. M⁻¹ has the eigenvalues 1, 1/4, 1/9 and is symmetric. Shifting by −cI gives 1 − c, 1/4 − c, 1/9 − c. All are positive iff c < 1/9. So M⁻¹ − cI is positive definite iff c < 1/9.

### Item 3

**E.** The trace is 34 and det = 145 − 25 = 120. Then λ² − 34λ + 120 = 0, so (λ − 17)² = 169 and λ = 30 or 4.
- λ = 30: E − 30I = [[−25,5],[5,−1]] gives (1, 5). Check: E(1,5) = (30, 150). ✓
- λ = 4: E − 4I = [[1,5],[5,25]] gives (5, −1). Check: E(5,−1) = (20, −4). ✓
- The two directions are orthogonal: 5 − 5 = 0.

Half-axes of x^T E x = 1:
- Along (1,5): length 1/√30 (short axis).
- Along (5,−1): length 1/2 (long axis).

The endpoints of the long axis are ±(5, −1)/(2√26). Check: 5x² = 125/104, 10xy = −50/104, 29y² = 29/104, and the sum is 104/104 = 1. ✓

For x^T E x = 4 the half-axes are 2/√30 along (1,5) and 1 along (5,−1).

**F.** The eigenvectors are along (2,7) and (−7,2), and the eigenvalues are 1/h² = 9 and 4. With q₁ = (2,7)/√53 and q₂ = (−7,2)/√53, F = 9 q₁q₁^T + 4 q₂q₂^T = (1/53)[[232, 70],[70, 457]].
- Check: F(2,7) = (18, 63) = 9(2,7).
- Check: F(−7,2) = (−28, 8) = 4(−7,2).
- Trace = 13 and det = 36.

The directions fix Q, and the lengths fix Λ via λ = 1/h².

**H.** The trace is 2 and det = −143 − 25 = −168. Then λ² − 2λ − 168 = 0, so λ = 1 ± 13 = 14 or −12. The eigenvalues have opposite signs, so x^T H x = 1 is a hyperbola.
- The eigenvector for −12 is (5, −1): H(5,−1) = (−60, 12). ✓
- The line t(5, −1), i.e. x + 5y = 0, never meets the curve: x^T H x = −12·26t² = −312t² ≤ 0 ≠ 1.

**Circle.** R is symmetric with x^T R x = 1 a circle. The half-axes 1/√λ₁ and 1/√λ₂ must be equal, so λ₁ = λ₂ = λ > 0. For a symmetric 2×2 matrix the double eigenvalue occurs only for a = c, b = 0, so R = λI with λ > 0. The circle has radius 1/√λ.

**General statement.** R = QΛQ^T, and y = Q^T x gives the components of x along q₁, q₂. The curve λ₁y₁² + λ₂y₂² = 1 has its axes along the y-axes, so in the x-plane they lie along q₁ and q₂. If λ₁ ≠ λ₂ the eigenlines are fixed, so the axes are fixed. If λ₁ = λ₂ (R = λI) every orthonormal pair is an eigenbasis and the axes may be chosen freely.

**Where I would naturally use another method.**
- For semidefiniteness of K_{1/6} I would have used "all eigenvalues ≥ 0". The other two eigenvalues are not available from the path without the e₂ / principal-minor rule. The path's completing-the-square route is equivalent and sufficient.
- Everything else uses taught methods.

## 3. Gaps

No blocking gaps.

Minor points:

1. **Item 1, semidefinite for K_{1/6}.** The path states the rule only abstractly ("Grenzfall einer Matrizenfamilie"). Its semidefinite example is a 2×2 perfect square. A learner has to carry out the completion of squares for 3×3 with weight 0 on their own. This is bridgeable because the method is taught.
2. **Item 2, M⁻¹.** That 1, 1/4, 1/9 are all the eigenvalues of M⁻¹ rests on "n eigenvalues for an n×n matrix" together with three distinct values. This is covered by prior knowledge but is not said explicitly, so I rate it minor.
3. **Item 3, standard ellipse.** That λ₁y₁² + λ₂y₂² = 1 has its axes on the coordinate axes with lengths 1/√λ_i, and that the hyperbola has the stated shape, is asserted without derivation. It is school-level conic geometry.
4. **Item 3, F and the circle.** That the ellipse determines F uniquely, and that "circle" means R = λI, are not proved in the path. The eigenvalue argument covers the circle. The uniqueness of F is stated by the converse formula only.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, round 3: block 30, positive definite matrices, ellipses and A^T A

## 1. Comparison with the official solution

I recomputed every number in Part B. They are correct, and my first solution agrees with the official one on every item.

**Item 1**
- V has pivots 3 and −2, and W has first pivot −4 with det 8. Both verdicts agree.
- K_c has leading minors 1, 6, 6c−1, so K_c is positive definite iff c > 1/6.
- At c = 1/6 the eigenvector (3,−1,6) is the same, and row 2 checks (9−15+6 = 0).
- The sum of squares for K₂ has weights 1, 6, 11/6, and the middle weight 6 checks (15−9−6 = 0). The semidefinite argument at the boundary is the same.
- N = [[1,4],[4,6]], det −10, and the vector (−4,1) gives −10. Same answer.

**Item 2**
- A^T A = [[19,19],[19,33]].
- B_k has dependent columns only for k = 6, with kernel vector (5,−2).
- B₆^T B₆ + cI is positive definite iff c > 0, because the value at (5,−2) is 29c.
- For the sum, the official route uses the kernel lines through (5,−2) and (7,−2). Mine uses C(5,−2) = −4 ≠ 0. These are equivalent, and so is the stacked 4×2 matrix with columns (2,6,6,2) and (5,15,15,7).
- M⁻¹ − cI is positive definite iff c < 1/9.

**Item 3**
- E has eigenvalues 30 along (1,5) and 4 along (5,−1). The half-axes are 1/√30 and 1/2.
- The endpoint check gives 125 − 50 + 29 = 104, which is 1 after dividing by 104.
- At level 4 the half-axes are 2/√30 and 1.
- F = (1/53)[[232,70],[70,457]]. The alternative F = 4I + (5/53)ww^T gives the same entries (212+20, 70, 212+245).
- H has eigenvalues 14 and −12, with (5,−1) for −12 and value −312 there. Circles are exactly aI with a > 0.

I found no mathematical error in the official solution or the scoring steps. The solution also fits the task text. The only differences are routes (my C(5,−2) versus the two kernel lines, and the extra F = 4I + … route), and they are equivalent.

## 2. My grade (as written in the first answer)

| Step | Points | Why |
|---|---|---|
| pd-decide | 0.25 | |
| pd-param | 0.5 | |
| pd-border-pair | 0.25 | |
| pd-border-semi | 0.5 | |
| pd-three | 3.5 | Concrete weights 1, 6, 11/6, plus the line through (3,−1,6) at the boundary against {0} for K₂. |
| pd-energy | 0.5 | |
| pd-fails | 0.25 | |
| pd-negative | 0.25 | |
| build-ata | 0.5 | |
| build-dependent | 0.25 | |
| build-shift | 0.25 | |
| build-two | 3.5 | |
| build-inverse | 0.25 | |
| ell-axes | 3.75 | |
| ell-ends | 0.25 | |
| ell-scale | 0.25 | |
| ell-backward | 3.5 | |
| ell-hyperbola | 0.75 | 0.5 for the type with the sign reason, 0.25 for the line. |
| ell-circle | 0.25 | |
| ell-reason | 0.5 | |

**Total: 20/20.** A learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Other correct methods**
- The step texts accept the realistic alternatives:
  - minors, pivots or a quadratic-form computation for the parameter range
  - a limit argument for the boundary
  - the Gram route, two kernel lines, or the stacked rank for the sum
  - diagonalization or a rank-one split for E
  - any of three equivalent constructions for F
  - any line with d^T H d ≤ 0 for the hyperbola, including a null direction
- I found no correct taught route that a grader following the step text would penalize.
- Routes that are refused are ones the task demands (x^T A^T A x, x^T(…)x, "without computing the sum", eigenvalue signs). That is consistent, as the fix log notes.

**(b) Small errors**
- The general rule is clear: at most 0.5 per slip, only in the step where it arises, with follow-on steps keeping full points.
- Hard caps apply only to missing or conceptually wrong work.
- Only the border between a slip and a cap is not drawn exactly (findings 1 and 2).

**(c) Passing without an indispensable performance**
- I rechecked the four ceilings: 20 − 3.5 + 0.25 = 16.75 for `pd-three`, `build-two` and `ell-backward`, and 20 − 3.75 + 0.5 = 16.75 for `ell-axes`.
- All four are below 17, so none can be omitted and still pass.
- Each goal has such a performance:
  - goal 1: weighted squares of K₂
  - goal 2: the sum of two Gram matrices
  - goal 3: the axes of E and the matrix F

## 4. Gaps again

- Part B uses nothing beyond the path and the prior knowledge.
  - The 4I + vv^T route mirrors the path's "−3I + 53P₁" example.
  - The limit route for the boundary is school-level and optional.
  - The sign argument for the hyperbola rests on the eigenbasis formula in goal 1 and on goal 3.
- My first gap list shrinks.
  - The inverse eigenvalue count is covered by prior knowledge (n eigenvalues with multiplicity).
  - The conic geometry is covered by goal 3.
  - The uniqueness of F is covered by the converse formula A = Σ qᵢqᵢᵀ/hᵢ².
  - The semidefinite boundary of K_c is in fact covered by the path's sentence on the family where only the last diagonal entry is 0. What remains is that no worked 3×3 semidefinite example exists (note below).
- There is no English edition in the packet, so I could not compare the editions. I found no divergence.

## 5. Cards

- All three cards are correct and match the path.
- Card 1 matches the path's wording "solange ac − b² ≠ 0".
- Card 2 has the right half-axes 1/√λᵢ.
- Card 3 has the right iff statement, and the semidefinite case for dependent columns is right.
- Coverage is thin (see the note below).

## 6. Earlier items

- **E1:** `pd-three` now says the comparison "darf Aussagen verwenden, die an anderer Stelle der Abgabe stehen", and the preamble says "an jeder Stelle der Abgabe". It is resolved. One small residue is raised as finding 1.
- **E2:** "Alle Kriterien erlauben Teilpunkte" is gone. The shared paragraph now says that stated ceilings go before partial credit but do not override the small-error rule. The caps in `pd-three`, `build-two`, `ell-backward` and `ell-axes` are consistent with the 16.75 ceilings. It is resolved.

## Earlier items
- **resolved** · step `pd-three` · the step now says the comparison of the two null sets may use statements from the boundary case or the minimum question, and the preamble says "an jeder Stelle der Abgabe", so the gap that `ell-axes` and `ell-reason` closed and `pd-three` did not is closed.
- **resolved** · general (grading principle) · the sentence "Alle Kriterien erlauben Teilpunkte…" is removed. The shared paragraph says stated ceilings come before partial credit, and the caps stand in their steps, so the 16.75 ceilings of the performance list hold.

## Findings
- **listed (E)** · step `pd-three` · The rule lets the null-set comparison reuse statements from elsewhere, but does not say whether the two facts (null line at c = 1/6, only 0 for K₂) may stand side by side without an explicit contrasting sentence. A cap of 0.25 would fail the pass. · Reason for the label: the task says "Vergleiche …", so a careful learner writes the comparison, and "darf … verwenden" lets a careful grader assemble it. No wrong result follows for a careful reader.
- **listed (E)** · step `ell-axes` · "Bei unvollständiger Zuordnung" (cap 0.5) is not separated from a single slip in a half-axis length, such as a forgotten square root in one place. · Reason for the label: the step's last sentence sends a single slip with an otherwise complete assignment to the general error rule, so a careful grader reaches the intended result.
- **note** · general · Four steps carry 3.5 to 3.75 points each with caps of 0.25 to 0.5. One missing sub-part, such as one of two half-axes or the null-set contrast, therefore costs at least 3.25 points and fails the pass. This is the intended design of the indispensable performances. · Reason for the label: it concerns how points are distributed, not a mistake.
- **note** · card 2 of goal 2 · The cards cover only A^T A for goal 2 and nothing on sums, inverses, the hyperbola or the construction of a matrix from an ellipse. · Reason for the label: this is a wish about coverage. The cards that exist are correct.
- **note** · goal "Positive Definitheit einer symmetrischen Matrix prüfen" · The goal has no worked 3×3 semidefinite example. The one-sentence rule for the boundary family covers K_{1/6} exactly, so the learner can bridge it. · Reason for the label: it is a wish about the examples, not a gap that blocks the path.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions line by line and found no difference in content:
- **Part A:** the big question, the goal texts and their definitions, and every formula and worked example. Numbers match throughout (the example matrices, pivots, minors and eigenvalues, the 51 and −53 checks, the ellipse points, and the u, v and λ₂ = 3/4 construction). The three goal images, the lecture segments with their timestamps, and the practice links also match.
- **Closing task:** all matrices ($V$, $W$, $K_c$, $A$, $B_k$, $C$, $E$, $F$, $H$) and everything the three items ask. The general grading rules and the pass mark of 17 of 20 are the same.
- **Part B model solution:**
  - Item 1: 6c − 1, c > 1/6, eigenvector (3, −1, 6), and the decomposition with weights 1, 6 and 11/6.
  - Item 2: 19, 19, 33, k = 6, x = (5, −2), c > 0, the stacked matrix, and c < 1/9.
  - Item 3: the eigenvalues 30 and 4, endpoints, half-lengths 2/√30 and 1, F = (1/53)[232 70; 70 457] and 4I + 5ww^T/53, and the det −168 and −312 for H.
- **Scoring steps:** all 21 steps have the same ids, points and limits, and both editions total 20. This includes the 0.25 caps, the 0.5 + 0.25 split of `ell-hyperbola`, and the 0.5 partial credit of `ell-axes`.
- **Indispensable performances:** the same four performances with the same partial points and the same ceiling of 16.75.
- **Cards:** the three cards say the same.

English edition: equivalent
