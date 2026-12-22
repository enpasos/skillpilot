# Reading of the path · Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$

| | |
|---|---|
| Block | Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$ (`d093d65a-097b-59c9-8b24-87fd37b76b4f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:eb6ff66117f80559fe0b86e6c709755df1b8d5adc56043137f81f6a631bd7176` |
| priorKnowledgeSha256 | `sha256:8a57f9e43fd023b292e0ff845a56c001264c4f58b4d5aee6a1d72858612820fb` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 30: positive definite matrices, ellipses and A^T A

## 1. The path

**Big question.** When is x^T A x > 0 for every x ≠ 0, and what shape belongs to it? The three goals answer in order: how to test it, how to build such matrices, and what the level curve looks like.

**Goal 1: testing positive definiteness (pivots, minors, eigenvalues, x^T A x).**
- **What it teaches.** Four equivalent criteria, completing the square as elimination, and the semidefinite and indefinite cases.
- **What carries it.** The symbolic 2×2 identity ax² + 2bxy + cy² = a(x + (b/a)y)² + ((ac − b²)/a)y² is the central step. The numerical example [[7,14],[14,52]] checks every criterion (pivots 7 and 24, minors 7 and 168, eigenvalues 56 and 3). The goal image repeats the same identity. Contrast examples cover:
  - semidefinite: [[4,14],[14,49]];
  - indefinite: [[7,14],[14,20]];
  - positive determinant with negative pivot: [[−5,2],[2,−4]];
  - a 3×3 matrix K;
  - the family 2x² − 8xy + ty², which models "parameter and boundary case".
- **What the learner can do afterwards.** Decide definiteness by pivots or minors, write the form as a sum of weighted squares, and refute definiteness with one vector. The learner can also recognise the boundary case (a zero weight and a nullspace vector with energy 0) and the saddle.
- **From example to method.** This is mostly explicit. The 2×2 case is symbolic. For n×n the text states A = LDL^T and x^T A x = (L^T x)^T D (L^T x). The 3×3 example only states the three squares, but L^T x gives them, so a learner can reproduce them.
- **Weakness.** The goal is very dense. It also carries a proof of LDU uniqueness, a limiting argument phrased as "Matrizenfamilie", and a tangential eigenbasis argument.

**Goal 2: A^T A, sums and inverses.**
- **What it teaches.** x^T A^T A x = ‖Ax‖², so A^T A is PD iff the columns are independent. Sums are PD by adding the energies. A sum of two semidefinite matrices is PD iff the nullspaces meet only in 0, equivalently the stacked matrix T has independent columns. The inverse of a PD matrix has eigenvalues 1/λ.
- **What carries it.** The G and C example, C^T C + 2I, C^T C + Y^T Y with the two lines through (4,−1) and (3,−5), and the goal image.
- **What the learner can do afterwards.** Argue PD without computing pivots or eigenvalues. This is explicit and general, because ‖Ax‖² is the method itself.
- **Order.** It correctly follows goal 1, since the energy criterion is needed.

**Goal 3: axes of x^T A x = 1.**
- **What it teaches.** With A = QΛQ^T and y = Q^T x, the form is λ₁y₁² + λ₂y₂². The ellipse has semi-axes 1/√λᵢ along qᵢ, with √(c/λᵢ) for level c. A mixed-sign pair gives a hyperbola, and equal eigenvalues give a circle. The inverse construction is A = Σ qᵢqᵢ^T / hᵢ².
- **What carries it.** The 7-28-52 example with a verified endpoint, the hyperbola [[3,14],[14,48]], and a worked reverse construction with u, v and λ₂ = 3/4.
- **What the learner can do afterwards.** Compute axes and lengths, rebuild the matrix from the geometry, and spot hyperbolas. The method is explicit.
- **Order.** It depends on goal 1 and on the prior goal on A = QΛQ^T. It does not use goal 2. The order is natural and does not hurt, apart from the heavy first goal.

## 2. My solution of the closing task

### Task 1

**V = [[3,−6],[−6,10]].**
- Pivots: 3 and 10 − 12 = −2. Minors: 3 and 30 − 36 = −6.
- The second pivot is negative and the determinant is negative, so **V is not PD** (indefinite).
- Check: x = (2,1) gives 3·4 − 12·2 + 10 = −2 < 0.

**W = [[−4,2],[2,−3]].**
- The first pivot (and first minor) is −4 < 0, so **W is not PD**. Its determinant is 12 − 4 = 8 > 0, so it is negative definite.
- Check: x = (1,0) gives −4.

**K_c.**
- Elimination: R2 − 3R1 = (0,6,1). Then R3 − (1/6)R2 = (0,0,c − 1/6).
- Pivots: 1, 6, c − 1/6. Minors: 1, 6, 6c − 1 (confirmed by cofactor expansion: (15c − 1) − 9c).
- **K_c is PD iff c > 1/6.**
- **K₂:** pivots 1, 6, 11/6, minors 1, 6, 11, all positive, so PD.

**Boundary c = 1/6.**
- det = 0, so 0 is an eigenvalue. U has rows (1,3,0), (0,6,1), (0,0,0).
- Take x₃ = 6. Then 6x₂ + 6 = 0 gives x₂ = −1, and x₁ = 3.
- Eigenvector **(3,−1,6)** for λ = 0.
- Check: row 1 gives 3 − 3 = 0, row 2 gives 9 − 15 + 6 = 0, row 3 gives −1 + 6·(1/6) = 0.

**Semidefinite at c = 1/6.**
- x^T K_c x = (x₁ + 3x₂)² + 6(x₂ + x₃/6)² + (c − 1/6)x₃². Expanding gives x₁² + 6x₁x₂ + 9x₂² + 6x₂² + 2x₂x₃ + x₃²/6 + (c − 1/6)x₃² = x₁² + 15x₂² + cx₃² + 6x₁x₂ + 2x₂x₃, which is correct.
- At c = 1/6 the last weight is 0, so the form is ≥ 0 for every x. The matrix is singular, and the form is 0 at (3,−1,6). Hence **PSD but not PD**.
- For c < 1/6, the vector (3,−1,6) gives 36(c − 1/6) < 0.

**x^T K₂ x.**
- x^T K₂ x = 1·(x₁ + 3x₂)² + 6·(x₂ + x₃/6)² + (11/6)·x₃².

**Why x = 0 is the only minimiser.**
- All three weights are positive, so the form is ≥ 0, and it equals 0 at x = 0, so 0 is the minimum value.
- The form is 0 only if all three squares are 0. That means x₃ = 0, then x₂ = 0, then x₁ = 0, by back substitution.

**Comparison with the boundary.**
- At c = 1/6 the third square drops out, so the two remaining equations x₁ + 3x₂ = 0 and x₂ + x₃/6 = 0 leave one free variable. The nullspace is the line through (3,−1,6), where the energy is 0.
- With three positive squares the nullspace is {0}.

**N.**
- x² + 8xy + 6y² = x^T N x with **N = [[1,4],[4,6]]**, since 2b = 8.
- Pivots: 1 and 6 − 16 = −10. det = −10 < 0. So the second pivot and the second minor are not positive. The first criterion is met.
- Negative value: (1,−1) gives 1 − 8 + 6 = −1. Also (−4,1) gives −10, from (x + 4y)² − 10y².
- **(0,0) is not the minimum**, because negative values exist. The origin is a saddle and there is no minimum at all: t(−4,1) gives −10t². No derivatives were used.

### Task 2

**A^T A.**
- Columns (1,3,3) and (4,4,1). The entries are 1 + 9 + 9 = 19, 4 + 12 + 3 = 19, and 16 + 16 + 1 = 33.
- A^T A = [[19,19],[19,33]].
- x^T A^T A x = ‖Ax‖² ≥ 0, and it is 0 only if Ax = 0. The columns are independent, since neither is a multiple of the other, so N(A) = {0}. Hence A^T A is PD.
- Cross-check: ‖Ax‖² = (x + 4y)² + (3x + 4y)² + (3x + y)² = 19x² + 38xy + 33y². The minors are 19 and 627 − 361 = 266.

**B_k.**
- Columns (2,6,k) and (5,15,15). The first is (2/5)·(5,15,15) = (2,6,6) iff k = 6.
- **B_k^T B_k is PD iff k ≠ 6.**
- For k = 6: 5b₁ − 2b₂ = 0, so **x = (5,−2)** gives B₆x = 0. Check: 10 − 10 = 0, 30 − 30 = 0, 30 − 30 = 0.

**B₆^T B₆ + cI.**
- x^T(B₆^T B₆ + cI)x = ‖B₆x‖² + c‖x‖².
- For c > 0 this is positive for every x ≠ 0, so PD.
- For c ≤ 0, the vector (5,−2) gives 29c ≤ 0, so not PD.
- **PD iff c > 0.**

**B₆^T B₆ + C^T C.**
- The energy is ‖B₆x‖² + (2x₁ + 7x₂)².
- It is 0 only if B₆x = 0, so x = t(5,−2), and 2x₁ + 7x₂ = 0. The second condition gives 10t − 14t = −4t = 0, so t = 0.
- The two nullspaces are the lines through (5,−2) and (7,−2). They meet only in 0, so the sum is PD.
- Equivalently, the stacked columns (2,6,6,2) and (5,15,15,7) are independent.
- Private check, not part of the learner's route: the sum is [[80,204],[204,524]] with determinant 41920 − 41616 = 304 > 0.

**M⁻¹ − cI.**
- M is symmetric with eigenvalues 1, 4, 9 and is invertible, since 0 is not an eigenvalue. M⁻¹ is symmetric with eigenvalues 1, 1/4, 1/9, on the same eigenvectors.
- M⁻¹ − cI has eigenvalues 1 − c, 1/4 − c, 1/9 − c.
- **PD iff c < 1/9.**

### Task 3

**E = [[5,5],[5,29]].**
- Trace 34, det 145 − 25 = 120. λ² − 34λ + 120 = 0 gives (λ − 17)² = 169, so λ = 30 and λ = 4.
- λ = 30: [[−25,5],[5,−1]] gives y = 5x, direction **(1,5)**.
- λ = 4: [[1,5],[5,25]] gives x = −5y, direction **(5,−1)**.
- Check: E(1,5) = (30,150) and E(5,−1) = (20,−4). The directions are orthogonal, since 5 − 5 = 0, and both have length √26.
- Semi-axes: **1/√30 along (1,5)** (short) and **1/2 along (5,−1)** (long).
- Endpoints of the long axis: ±(1/2)(5,−1)/√26 = **±(5,−1)/√104**.
- Probe: 5·25/104 + 10·(−5)/104 + 29/104 = (125 − 50 + 29)/104 = 1.

**x^T E x = 4.**
- The semi-axes are √(4/30) = 2/√30 along (1,5) and √(4/4) = 1 along (5,−1).

**F.**
- Semi-axis 1/3 gives λ = 9 along (2,7). Semi-axis 1/2 gives λ = 4 along (−7,2). The directions are orthogonal, since −14 + 14 = 0.
- The lengths fix the eigenvalues as 1/h². The directions fix the unit eigenvectors q₁ = (2,7)/√53 and q₂ = (−7,2)/√53.
- F = 9q₁q₁^T + 4q₂q₂^T = (1/53)[[36 + 196, 126 − 56],[126 − 56, 441 + 16]] = **(1/53)[[232,70],[70,457]]**.
- Check: F(2,7) = (18,63) = 9(2,7) and F(−7,2) = (−28,8) = 4(−7,2). The trace is 689/53 = 13 and the determinant is 36.

**H = [[−11,5],[5,13]].**
- Trace 2, det −143 − 25 = −168. λ = 14 and λ = −12, so opposite signs and a hyperbola.
- The eigenvector for −12 is (5,−1). Along t(5,−1), x^T H x = −312t² ≤ 0 ≠ 1. So the **line through 0 in direction (5,−1)** never meets the curve.
- The x-axis also works, since −11x² = 1 has no solution.

**Circle.**
- The semi-axes 1/√λ₁ and 1/√λ₂ must be equal and positive, so λ₁ = λ₂ = λ > 0.
- Then R = QΛQ^T = λQQ^T = λI. So **R = rI with r > 0**, and the radius is 1/√r.
- Conversely, rI gives r(x² + y²) = 1.

**Why the axes lie along the eigenvectors.**
- Any symmetric PD R = QΛQ^T. With y = Q^T x we get x^T R x = λ₁y₁² + λ₂y₂² = 1, which has no mixed term, so the ellipse is in standard position in y-coordinates. Its axes are the y-coordinate axes, which are the directions q₁ and q₂. Q preserves lengths and angles.
- If λ₁ ≠ λ₂, the axes are fixed: the eigenvectors are unique up to sign and scale, and the semi-axes are unequal.
- If λ₁ = λ₂, then R = λI is a circle and any orthonormal pair is an eigenbasis, so the axes are free.

## 3. Gaps

No blocking gaps. A learner who followed the path can do every item with methods from the block or the prior knowledge. These are minor:

1. **Task 3, circle item (which R give a circle).**
   - The path covers ellipse (both eigenvalues positive), hyperbola (mixed signs) and, in a side paragraph, parallel lines (one eigenvalue zero).
   - It does not say that two non-positive eigenvalues make the level set empty, nor does it spell out the chain "circle ⇒ equal axes ⇒ λ₁ = λ₂ ⇒ R = λI".
   - A learner can bridge this from the sign of λ₁y₁² + λ₂y₂² and from A = QΛQ^T. Minor.
2. **Task 3, last item.**
   - "Axis" of an ellipse is not defined. It is school geometry that a standard-position ellipse has its axes along the coordinate axes.
   - The length and angle preservation of y = Q^T x comes from an earlier goal (orthogonal matrices), not from goal 3. Minor.
3. **Task 3, F ("how the geometry determines the matrix").**
   - The path gives the construction formula, but not why no other symmetric matrix gives the same ellipse. A learner can argue it from the eigenvalues and eigenvectors being forced. Minor.
4. **Goal 2 and the M⁻¹ item.**
   - The text says "Alle Eigenwerte der Inversen auf dieser Basis sind positiv". It never states that these n values are all the eigenvalues of A⁻¹.
   - A learner can bridge it: n independent eigenvectors each give one eigenvalue, and an n×n matrix has n. Minor.
5. **Task 1, boundary case c = 1/6 (semidefinite).**
   - The goal justifies "weight 0 for the last square" with a vaguely phrased limit argument ("Matrizenfamilie"). The LDU uniqueness proof assumes n nonzero pivots.
   - The learner can sidestep this by completing the square directly with the symbol c, which I did. Minor.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 30: positive definite matrices, ellipses and A^T A (part B)

## 1. Comparison with the official solution

My first solution and the official one agree on every result.

| Item | Result in both |
|---|---|
| V, W | Not positive definite. V has minors 3 and −6; W has first minor −4 and determinant 8. |
| K_c | Minors 1, 6, 6c−1, so positive definite exactly for c > 1/6. K₂ has pivots 1, 6, 11/6. |
| Boundary c = 1/6 | Eigenvector (3,−1,6), form (x₁+3x₂)² + 6(x₂+x₃/6)² ≥ 0, positive semidefinite. |
| N | [[1,4],[4,6]], determinant and second pivot −10, value −10 at (−4,1), origin is a saddle. |
| A^T A | [[19,19],[19,33]], positive definite because the columns are independent. |
| B_k | Positive definite exactly for k ≠ 6. For k = 6 the kernel vector is (5,−2) and B₆^T B₆ + cI needs c > 0. |
| B₆^T B₆ + C^T C | Kernel lines (5,−2) and (7,−2) meet only in 0, or the stacked columns (2,6,6,2) and (5,15,15,7) are independent. |
| M⁻¹ − cI | c < 1/9. |
| E | Eigenvalues 30 and 4. The short semi-axis 1/√30 lies along (1,5) and the long one 1/2 along (5,−1). |
| Long-axis endpoints | ±(5,−1)/√104, and the probe equals 1. |
| Level 4 | Semi-axes 2/√30 and 1. |
| F | (1/53)[[232,70],[70,457]]. |
| H | Eigenvalues 14 and −12, and the line through (5,−1) never meets the curve. |
| Circle and axes | Circles come from aI with a > 0. Axes lie along the eigenvectors, and for a circle they are free. |

I rechecked every number in part B: the eigenvectors, F(2,7) = 9(2,7), E = 4I + vv^T, F = 4I + 5ww^T/53, the sum matrix [[80,204],[204,524]] with determinant 304, and the −312 on the H line. **I found no mathematical error in the official solution or in any scoring step.** The steps also fit the task text; every asked item carries points, and the weights sum to 20.

Two differences are about completeness, not correctness:
- **The boundary comparison is missing.** The task asks to compare the null space at the boundary with the case of three positive squares, and `pd-three` requires "Unterscheidung der beiden Nullmengen". The official text never states it. It gives the vector (3,−1,6) and the zero coefficient, and it shows that x₃=x₂=x₁=0 is forced for K₂. It never says the form vanishes on a line at the boundary and only at 0 for K₂. By its own rule the official solution would earn at most 0.25 of the 3.5 points in `pd-three`.
- **E = 4I + vv^T is not in the step texts.** The official solution mentions this route for E and F, but the step texts do not cover it (see 3a).

## 2. Grading my first solution

| Step | Result | Points |
|---|---|---|
| pd-decide | V, W and K₂ decided with named criteria | 0.25 |
| pd-param | c > 1/6 | 0.5 |
| pd-border-pair | (3,−1,6) checked | 0.25 |
| pd-border-semi | complete squares with symbolic c | 0.5 |
| pd-three | Weights 1, 6, 11/6 with concrete linear forms, and an explicit line-versus-{0} comparison | 3.5 |
| pd-energy | Back-substitution | 0.5 |
| pd-fails | N and determinant −10 | 0.25 |
| pd-negative | (1,−1) and (−4,1) | 0.25 |
| build-ata | | 0.5 |
| build-dependent | k = 6, (5,−2) | 0.25 |
| build-shift | c > 0 | 0.25 |
| build-two | Kernel lines and stacked matrix | 3.5 |
| build-inverse | c < 1/9 | 0.25 |
| ell-axes | | 3.75 |
| ell-ends | | 0.5 |
| ell-scale | | 0.5 |
| ell-backward | | 3.5 |
| ell-hyperbola | | 0.25 |
| ell-circle | | 0.25 |
| ell-reason | Principal-axis form derived. The relation semi-axis = 1/√λ is used but not derived in the general paragraph. | 0.25–0.5 |

- **Total:** 19.75 to 20 of 20 on a strict reading.
- **Pass:** yes, a learner who followed the path and worked this way passes.
- **Caveat on build-two:** I computed the sum as a labelled "private check" although the task says not to. The kernel argument stands alone, so I give full credit, but a strict grader could object (see 3a and the findings).

## 3. Fair grading

**(a) Other correct methods.**
- **Alternatives that are accepted:**
  - the pivot/minor/energy routes for K_c;
  - a limit argument for the boundary;
  - the stacked-Gram, kernel-line or action-of-C routes for the sum;
  - rank-one decomposition for E, because `ell-axes` names it;
  - any line with d^T H d ≤ 0.
- **Penalised although correct, or ambiguous:**
  - **K₂ decision:** deciding K₂ by the minor criterion alone is correct and is what the task asks ("Nenne das Kriterium"). The `pd-decide` text, however, demands "strikte Positivität für alle Nichtnullvektoren begründet", which a strict grader can read as requiring the energy argument.
  - **I + rank-one route for F:** F = 4I + 5ww^T/53 is used by the model solution, but `ell-backward` lists only outer products "mit diesen Gewichten" (9, 4), factorisations, or matrices derived from both basis actions. The rank-one route is named for E in `ell-axes` but not here.
  - **Violating a method constraint:** computing the forbidden sum or using derivatives as an extra is not priced. `pd-decide` only allows equivalent proofs "innerhalb der ausdrücklichen Methodenanforderungen".

**(b) Small calculation errors.** The task text caps a slip at 0.5 points "genau einmal" and charges no follow-on errors, which is good. The wording is ambiguous: "genau einmal" can mean once per error, or once per script. Under the second reading a script with several slips is shielded; under the first it can lose several half points near the pass line.

**(c) Skipping an indispensable performance.**
- The four listed performances each have a ceiling of 16.75, which I verified (20 − 3.5 + 0.25 = 16.75, and 20 − 3.75 + 0.5 = 16.75). No script can pass without any one of them.
- Every goal has such a performance:
  - goal 1: the weighted squares of K₂;
  - goal 2: the sum of two Gram matrices;
  - goal 3: the axes of E and the construction of F.
- **Cliff in `pd-three`:** omitting only the null-space comparison fails a script that decomposed K₂ correctly (3.5 → 0.25).
- **Skippable performances:** many sub-outcomes carry 0.25 or 0.5 and can be dropped as a bundle. These are:
  - the indefinite N part (0.5);
  - the hyperbola (0.25);
  - the circle (0.25);
  - the general axis reasoning (0.5);
  - the inverse (0.25);
  - the shift (0.25);
  - the dependent case k = 6 (0.25);
  - the classification of V, W and K₂ (0.25).
- Together these are 2.75 points, so the script still scores 17.25 and passes. The goal-level statements "indefinit erkennen" and "Hyperbel erkennen" are therefore not enforced.

## 4. Gaps again

Part B resolves four of my five earlier gaps:
- **Circle chain:** the prior-knowledge goal on symmetric 2×2 matrices states that equal eigenvalues mean A = aI. The chain is closed, and the rubric asks only for a > 0.
- **Axes and length preservation:** the prior-knowledge goal on orthonormal columns gives ‖Qx‖ = ‖x‖, so the transformation to y-coordinates is justified. "Axis" of a standard-form ellipse is school geometry.
- **Uniqueness of F:** neither the task nor the rubric asks for it.
- **Eigenvalues of M⁻¹:** the official solution uses reciprocals on the same eigenvectors, which is supported by Ax = λx ⇒ A⁻¹x = x/λ and the n eigenvalues of an n×n matrix.

The fifth gap remains: the boundary case in goal 1 is justified only through the vague "Grenzfall einer Matrizenfamilie" sentence (note). The official solution uses exactly that sentence, so a learner can follow it.

The official solution and rubric use nothing else beyond the path and the prior knowledge:
- E = 4I + vv^T uses the shift by cI and the rank-one eigenvalue v^T u, both prior knowledge.
- The stacked Gram matrix is taught.
- The limit argument is school mathematics.

## 5. Cards

All three cards are mathematically correct and match the path:
- Card 1: the second weight is the second pivot only if it is nonzero, as in the goal text.
- Card 2: the semi-axes 1/√λᵢ along qᵢ.
- Card 3: positive definite iff the columns are independent. The back also covers the dependent case, so "Wenn" is acceptable.

They do not cover several tested outcomes: sums and inverses, semidefinite and indefinite cases, the hyperbola, the reverse construction, and the circle with free axes.

## Findings
- **fix** · Positive Definitheit prüfen / `pd-three` (model solution) · The official solution never states the comparison of the boundary null space (the line through (3,−1,6)) with {0} for K₂, although the task asks for it and the step needs it. Without it the step is capped at 0.25, so the model would not earn its own points.
- **fix** · `pd-three` · A 3.5-point step bundles three performances (decomposition, positivity argument, boundary comparison) with a cliff to 0.25. A correct decomposition with a correct positivity argument but no comparison fails the pass mark. Split the step.
- **fix** · `pd-decide` · For K₂ the text demands "strikte Positivität für alle Nichtnullvektoren begründet". The task only asks to decide and name the criterion, so the Sylvester criterion alone is correct and should be explicitly sufficient.
- **fix** · `ell-backward` · The route F = 4I + 5ww^T/53, which the model solution itself uses, is not named in the step. "Mit diesen Gewichten" (9, 4) can make a grader reject it. Name the identity-plus-rank-one route as `ell-axes` does.
- **fix** · general · The error rule says a slip costs 0.5 "genau einmal". This can mean once per error (no follow-on) or once per script, and the difference decides borderline scripts. State which.
- **note** · `pd-decide` · The general rules (equivalent proofs allowed, caps for omissions) sit inside a 0.25-point step. Violating an explicit method constraint, such as computing the forbidden sum as an extra, is not priced. Move the rules to a general header.
- **note** · general · About 2.75 points of small steps (N and the indefinite case, hyperbola, circle, general reasoning, inverse, shift, k = 6) can be dropped without failing. Consider more weight for the hyperbola and the indefinite case, which the goals name.
- **note** · general · The closing task has about 30 sub-answers across three blocks, which is a lot for one sitting.
- **note** · Positive Definitheit einer symmetrischen Matrix prüfen · The boundary justification ("Grenzfall einer Matrizenfamilie", with LDU uniqueness assuming nonzero pivots) is hard to read. The official solution depends on it.
- **note** · cards · Three cards leave out sums and inverses, semidefinite and indefinite cases, the hyperbola, the reverse construction and the circle with free axes.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared the following item by item and found no content differences:
- the big question
- all three goals
- the goal images and lecture links, including timestamps
- the closing task (matrices V, W, K_c, A, B_k, C, E, F, H and every question asked)
- the model solution
- all 20 scoring steps, with the same point values and caps and the same total of 20
- the pass mark of 17
- the four indispensable performances, with the same partial points and the 16.75 ceiling
- the three cards

I checked these numbers and formulas in both editions:
- the minors 3 and −6 for V, and 1, 6, 6c−1 for K_c
- the border value c = 1/6 and the eigenvector (3, −1, 6)
- the weights 1, 6 and 11/6
- the vector (−4, 1) giving −10
- A^T A = [[19, 19], [19, 33]]
- k = 6, the kernel vectors (5, −2) and (7, −2), and c > 0
- c < 1/9
- E with eigenvalues 30 and 4, and the axes (1, 5) and (5, −1)
- the level-4 half-lengths 2/√30 and 1
- F = (1/53)[[232, 70], [70, 457]]
- H with eigenvalue −12 along (5, −1)
- the decompositions E = 4I + vv^T and F = 4I + 5ww^T/53

English edition: equivalent
