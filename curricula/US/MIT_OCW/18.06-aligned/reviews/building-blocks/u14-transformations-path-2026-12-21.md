# Reading of the path · Lineare Abbildungen, ihre Matrizen und ein Basiswechsel

| | |
|---|---|
| Block | Lineare Abbildungen, ihre Matrizen und ein Basiswechsel (`e55e49e3-f9de-5fe1-8461-81012eaeb083`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:8502fd17a4bedfe51aad7374694a3f79982b702df03c3e479a72fc7e6327fc51` |
| priorKnowledgeSha256 | `sha256:4fc703ac492ee86af42afc89d71794f2e5a3b16083f6a7e3b6a703c8089f2938` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 33: Lineare Abbildungen, ihre Matrizen und ein Basiswechsel

## 1. The path

**Big question.** "Wie wird aus einer Abbildung eine Matrix, und was ändert sich mit der Basis?" The three goals answer it in order: when a map is linear and what determines it; how it becomes a matrix in chosen bases; what happens to the matrix when the basis changes.

**Goal 1: Linearity decision and reconstruction from a basis.**
- *What it teaches.*
  - The test T(cv+dw) = cT(v)+dT(w).
  - T(0) = 0 as a quick necessary check.
  - Examples: matrices, line projection, quarter turn, transpose.
  - Counterexamples: shift, xy, |x|.
  - One numeric counterexample refutes; a proof must cover all inputs.
  - Images of a basis determine T, and they can be chosen freely.
  - Coordinates come from Wc = v.
  - The standard matrix is A = BW⁻¹.
  - Dependent data must be compatible.
- *Carrying example.* T(1,2) = (2,−1), T(4,7) = (3,1), evaluated at (6,11). It is followed by the standard matrix, a check, and an incompatible triple (5,9) = (1,2)+(4,7).
- *After the goal.* The learner can classify a rule as linear or not, find coordinates in a 2-vector basis, evaluate T, build the standard matrix, and detect incompatible data.
- *Example to general method.* The step is explicit. The general formula T(v) = Σ cᵢT(vᵢ) and A = BW⁻¹ are stated before the example, and the example is then computed with them.
- *Weak point.* The paragraph "Wenn die angegebenen Bilder keine Basis festlegen" is very compressed. "Stimmen diese beiden Daten überein" is ambiguous, and the family T(x,y) = x(2,0)+(x+y)w is stated rather than derived. The mechanism (decompose with a basis, compare the forced values) is recoverable from the main example. The step from two terms to n terms (induction) is not spelled out.

**Goal 2: Matrix in chosen bases, composition, kernel and rank, change of basis.**
- *What it teaches.*
  - The column rule: write T(vⱼ) in the output basis, and these coordinates form column j.
  - A·(input coordinates) = (output coordinates).
  - The matrix of a composition is the product.
  - The kernel is N(A) in coordinates, the image is C(A), and n = r + dim N.
  - B = W⁻¹AW for the same basis on input and output, A = WBW⁻¹, similarity and its invariants, and eigenbasis ⇒ diagonal.
  - Different bases at input and output: ZB = AW, so B = Z⁻¹AW.
  - Chaining with the intermediate basis, and the coordinate change d = Z⁻¹Wc.
- *Carrying examples.*
  - T(X) = X+Xᵀ with E-basis and S-basis, including kernel, rank and trace.
  - The reflection in the line through (1,4).
  - The W/Z/A example with B = [[2,1],[−2,2]], where S(y) = y₁+y₂ has row (2,1) in basis Z.
- *After the goal.* The learner can build a matrix column by column in arbitrary bases (including matrix spaces), apply it, read off kernel and image, compose through a matching intermediate basis, change basis in both directions, diagonalize via eigenvectors, and convert coordinates between bases.
- *Example to general method.* The step is explicit. For the column rule, the general statement and derivation come first and the example follows. For the basis change, the derivation B = W⁻¹AW precedes the reflection example.
- *Weak point.* The goal is very heavy and bundles several skills. The trace invariance is asserted in goal 2, but its reason sits in prior-knowledge goals (similar matrices have the same characteristic polynomial; trace = sum of eigenvalues). The eigenbasis step is a one-line remark with no worked eigen-computation in the block. That computation relies on the prior eigenvalue goals.

**Order.** Goal 1 before goal 2 helps. Goal 1 introduces coordinates, the standard matrix, and "images of a basis determine T", and goal 2 generalizes them (the goal-1 example's matrix reappears as a change-of-basis instance). The dependence on goal 1 is clean, with no later-goal topic used earlier. The one structural cost is that the final goal carries nearly everything the closing task tests in Parts 2–3.

## 2. My solution of the closing task

### Part 1

**Linearity.**
- **T₁** is linear. T₁(x,y) = A(x,y) with A = [[3,−1],[0,0],[1,2]], and every matrix map preserves linear combinations by the matrix rules.
- **T₂** is not linear. T₂(2,2) = (0,4), but 2·T₂(1,1) = 2·(0,1) = (0,2).
- **T₃** is not linear. T₃(0,0) = (0,1) ≠ (0,0).
- **T₄** is linear. T₄(cX+dY) = cX+dY − (cX+dY)ᵀ = c(X−Xᵀ)+d(Y−Yᵀ) = cT₄(X)+dT₄(Y), using (cX+dY)ᵀ = cXᵀ+dYᵀ. This holds for all X, Y, c, d.
- **T₅** is not linear. T₅(2I) = det(2I) = 4, but 2·T₅(I) = 2.
- **Why one counterexample suffices.** The definition demands the rule for all vectors and scalars, so a single failing instance contradicts it. A proof of linearity must cover arbitrary inputs, since examples never exhaust all inputs.

**The map T.**
- Coordinates of (2,7): c₁+c₂ = 2 and 4c₁+5c₂ = 7. Subtracting 4 times the first equation gives c₂ = −1 and c₁ = 3. Check: 3(1,4) − (1,5) = (2,7).
- T(2,7) = 3(4,6,−1) − (5,7,−2) = (7,11,−1).
- Standard matrix: W = [[1,1],[4,5]] with det 1, so W⁻¹ = [[5,−1],[−4,1]]. B = [[4,5],[6,7],[−1,−2]]. A = BW⁻¹ = [[0,1],[2,1],[3,−1]].
  - Row 1: 4·5+5·(−4) = 0 and 4·(−1)+5·1 = 1.
  - Row 2: 30−28 = 2 and −6+7 = 1.
  - Row 3: −5+8 = 3 and 1−2 = −1.
- Checks: A(1,4) = (4,6,−1), A(1,5) = (5,7,−2), A(2,7) = (7,11,−1). So T(x,y) = (y, 2x+y, 3x−y).

**The map F with three prescribed values.**
- (1,2) and (3,−1) are independent (det = −7). Solving a+3b = 4 and 2a−b = 1 gives (4,1) = 1·(1,2) + 1·(3,−1).
- Linearity would force F(4,1) = (2,1)+(0,5) = (2,6), but the data say (3,6). The data are incompatible, so **no such F exists**.

**Only the first two data points.**
- They form a basis, so exactly one linear F exists. In general F(x,y) = ((2x+6y)/7, (11x−2y)/7).
- Since (4+t, 1+2t) = (4,1) + t(1,2) = (1+t)(1,2) + (3,−1), we get F(4+t,1+2t) = (1+t)(2,1) + (0,5) = **(2+2t, 6+t)**.
- Why one F takes all these values at once: the basis images define a single linear map by T(v) = Σ cᵢT(vᵢ). Every point of the line lies in the span of the same two basis vectors, and its coordinates (1+t, 1) are determined by linearity. Check: t = 0 gives (2,6) ✓.

### Part 2

**Matrix of G.**
- G(X) = Xu = (5a−b, 5c−d) for X = [[a,b],[c,d]].
- Images: G(E₁₁) = (5,0), G(E₁₂) = (−1,0), G(E₂₁) = (0,5), G(E₂₂) = (0,−1).
- Z = [[1,3],[1,4]], det 1, Z⁻¹ = [[4,−3],[−1,1]]. Coordinates of (p,q) are (4p−3q, −p+q).
- Columns: (20,−5), (−4,1), (−15,5), (3,−1).

  M = [[20,−4,−15,3],[−5,1,5,−1]]

- Check, column 1: 20(1,1) − 5(3,4) = (5,0) ✓. Column 2: −4(1,1) + (3,4) = (−1,0) ✓. Column 3: −15(1,1) + 5(3,4) = (0,5) ✓. Column 4: 3(1,1) − (3,4) = (0,−1) ✓.

**G(X) for X = [[3,2],[−1,5]].**
- Input coordinates (3,2,−1,5). M·c = (60−8+15+15, −15+2−5−5) = (82,−23).
- G(X) = 82z₁ − 23z₂ = (82−69, 82−92) = (13,−10).
- Check: Xu = (15−2, −5−5) = (13,−10) ✓.

**Kernel.**
- Elimination: R₁+4R₂ = (0,0,5,−1), with R₂ = (−5,1,5,−1). The pivots are in columns 1 and 3, so rank r = 2. The free variables are x₂ and x₄.
- Basis solutions: x₂=1, x₄=0 gives (1/5,1,0,0); x₂=0, x₄=1 gives (0,0,1/5,1).
- Scaled by 5, the coordinate vectors are (1,5,0,0) and (0,0,1,5), i.e. the matrices [[1,5],[0,0]] and [[0,0],[1,5]].
- Check: M(1,5,0,0) = (20−20, −5+5) = 0 ✓, and M(0,0,1,5) = (−15+15, 5−5) = 0 ✓. These are exactly the X with 5a = b and 5c = d.
- Number of basis vectors: n − r = 4 − 2 = 2 (one per free variable). Equivalently n = r + dim N. The image is all of R², since r = 2.

**S after G.**
- Intermediate basis z₁, z₂. S(z₁) = 2−1 = 1 and S(z₂) = 6−4 = 2, so S has the row (1,2) in this basis.
- (1,2)·M = (20−10, −4+2, −15+10, 3−2) = **(10,−2,−5,1)**.
- Entry check: S(G(E₁₁)) = S(5,0) = 10 ✓. All four entries check: S(−1,0) = −2, S(0,5) = −5, S(0,−1) = 1.
- Full check with X: row · (3,2,−1,5) = 30−4+5+5 = 36 = 2·13−(−10) ✓.
- Using the standard basis as intermediate basis gives the same row, via (2,−1)·[[5,−1,0,0],[0,0,5,−1]].

### Part 3

**Basis change.**
- W = [[1,1],[0,1]], W⁻¹ = [[1,−1],[0,1]].
- Coordinates of x = (5,2): W⁻¹x = (3,2). Check: 3(1,0) + 2(1,1) = (5,2).
- Derivation of B: Aw₁ = (2,3) = −w₁ + 3w₂ and Aw₂ = (8,−2) = 10w₁ − 2w₂.
- **B = [[−1,10],[3,−2]]**, equal to W⁻¹AW with AW = [[2,8],[3,−2]].
- Two ways to get the coordinates of H(x):
  - Way 1: Ax = (22,5), and W⁻¹(22,5) = (17,5).
  - Way 2: B(3,2) = (−3+20, 9−4) = (17,5) ✓.
  - Check: 17(1,0) + 5(1,1) = (22,5) ✓.

**Invariants.**
- det B = det W⁻¹ · det A · det W = det A, by the product rule. Numerically, det A = −28 and det B = 2−30 = −28.
- B − λI = W⁻¹(A−λI)W, so A and B have the same characteristic polynomial. Hence the same eigenvalues, and so the same trace (sum of eigenvalues). Numerically, the trace is −3 for both.

**Diagonal basis.**
- det(A−λI) = λ²+3λ−28 = (λ−4)(λ+7).
- λ = 4: A−4I = [[−2,6],[3,−9]] gives (3,1).
- λ = −7: A+7I = [[9,6],[3,2]] gives (2,−3).
- Checks: A(3,1) = (12,4) and A(2,−3) = (−14,21).
- In the basis (3,1), (2,−3), the matrix is **diag(4,−7)**. Its trace is −3 and its determinant is −28.

**Standard matrix of the other map.**
- C = [[1,1],[4,3]]. A′ = WCW⁻¹ = [[5,4],[4,3]]·[[1,−1],[0,1]] = **[[5,−1],[4,−1]]**.
- Check: A′w₁ = (5,4) = w₁ + 4w₂ ✓. A′w₂ = (4,3) = w₁ + 3w₂ ✓. Trace 4 and det −1, matching C.

**Coordinate conversion.**
- Coordinates (2,−1) in the w-basis give the vector 2(1,0) − (1,1) = (1,−1).
- In the z-basis: Z⁻¹(1,−1) = (4+3, −1−1) = **(7,−2)**. Check: 7(1,1) − 2(3,4) = (1,−1) ✓. This is d = Z⁻¹Wc.

**Methods.** Every step uses only block or prior methods. The one alternative route, S via standard coordinates in Part 2, uses the same column rule.

## 3. Gaps

No blocking gap found. Minor points, all bridgeable:

1. **Goal 1, dependent-data paragraph.** It is terse and ambiguous ("diese beiden Daten"), and the family formula is stated rather than derived. The task item on F (three data points in R²) is solved by the main example's method, so this is a clarity issue only. Minor.
2. **Task Part 3, trace invariance.** Goal 2 asserts it, and the reason is only in the prior-knowledge goals (same characteristic polynomial; trace = eigenvalue sum). The learner must connect two goals. Minor.
3. **Task Part 2, final item, S's output space.** S maps into R¹, and its output basis (the number 1) is never named. The path's example does the same implicitly, so this is bridgeable. Minor.
4. **Task Part 2, kernel.** The learner must translate N(M) coordinates back to matrices and see that independence carries over. Goal 2 states the coordinate–input correspondence, but independence is not made explicit. Minor.
5. **Goal 1, general formula.** T(v) = ΣcᵢT(vᵢ) for n terms is stated without the step from two terms. Here n = 2, so it does not affect the task. Minor.
6. **Task wording.** "Leite die gesamte Abbildung aus den zwei vorgegebenen Bildwerten her" does not say which map it refers to (T, F, or both). Both readings are supported by the path. Minor, a wording ambiguity only.
7. **2×2 inverses.** These are needed (W⁻¹, Z⁻¹) but come from the Gauss–Jordan prior goal, with no 2×2 shortcut formula. Bridgeable by that goal or by solving two systems.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 33: Lineare Abbildungen, ihre Matrizen und ein Basiswechsel (part B)

## 1. Comparison with the official solution

I recomputed every number in the official solution and found no error. The scoring steps add up to 20: 9.75 for part 1, 5 for part 2 and 5.25 for part 3. Each four-point step splits correctly (`lin-linear` 1.25+1.25+1+0.5, `lin-standard` 2.5+0.75+0.75, `mat-matrix` 2+1+1, `mat-new` 1.5+1.5+1).

| Item | Official | My first answer | Verdict |
|---|---|---|---|
| T1–T5 | T1, T4 linear; T2, T3, T5 not, with the same counterexamples | same | agree |
| T(2,7) and matrix | coordinates (3,−1), T(2,7)=(7,11,−1), rows (0,1), (2,1), (3,−1) | same | agree |
| F | (4,1)=(1,2)+(3,−1) gives (2,6)≠(3,6), so no F; on the line F=(2+2t, 6+t) | same | agree |
| M for G | rows (20,−4,−15,3) and (−5,1,5,−1) | same | agree |
| G(X) and kernel | (82,−23) gives (13,−10); kernel basis [[1,5],[0,0]], [[0,0],[1,5]] | same | agree |
| S after G | (10,−2,−5,1) | same | agree |
| B and H(x) | B=[[−1,10],[3,−2]]; H(x) has coordinates (17,5) | same | agree |
| Invariants and eigenbasis | trace −3, det −28; (3,1) and (2,−3); diag(4,−7) | same | agree |
| Reconstruction | [[5,−1],[4,−1]]; coordinates (7,−2) | same | agree |

The first answer also includes F(x,y)=((2x+6y)/7,(11x−2y)/7). I checked it: F(1,2)=(2,1) and F(3,−1)=(0,5). The official solution is not wrong anywhere, and none of its scoring steps is contradicted by the task text.

## 2. My grade

| Steps | Earned | Reason |
|---|---|---|
| `lin-linear` | 4 | General proofs for T1 and T4, three computed refutations, explanation present |
| `lin-product`, `lin-det`, `lin-zero` | 0.75 | T3 is shown by T3(0,0)≠(0,0). I did not write "linear ⇒ T(0)=0", but a numeric counterexample suffices. |
| `lin-coords`, `lin-value` | 0.5 | |
| `lin-standard` | 4 | Derivation via A=BW⁻¹, matrix, checks at both basis vectors |
| `lin-consistent`, `lin-possible` | 0.5 | Decomposition and (2+2t, 6+t) shown. Existence is shown by "basis ⇒ exactly one F" plus the formula. No group cap applies. |
| `mat-outputs`, `mat-matrix`, `mat-use`, `mat-null`, `mat-compose` | 5 | All four images with their z-coordinates; rank 2 and n−r; entry check |
| `mat-new`, `mat-image`, `mat-similar`, `mat-eigen`, `mat-backward`, `mat-bases` | 5.25 | Columns derived from H(w_j); both ways; B−λI=W⁻¹(A−λI)W |
| **Total** | **20 / 20** | Pass |

A learner who followed the path and worked as I did passes.

## 3. Fair grading

### Ledgers per indispensable performance
Full total is 20. Every ceiling below is arithmetically correct, reachable and below 17.

**1. `linearity-proof-and-refutation` (`lin-linear`)**
- Script without the core: T1 and T4 stated as "linear" with no proof, but the three refutations and the explanation are present.
  - `lin-linear` is capped at 0.75 (loss 3.25); `lin-product`, `lin-det`, `lin-zero` keep 0.75.
  - Total 16.75, equal to the ceiling.
- A script with proofs and explanation but no numeric refutation gets 0.75+0 for these steps, total 16.0.
- Different valid solution: T2 refuted by additivity, T(1,0)+T(0,1)=(0,0) against T(1,1)=(0,1); T5 by det(E₁₁+E₂₂)=1≠0; T1 by components. Result 20.
- Slip: T2(2,2) written as (0,5). `lin-product` loses at most 0.25 (the step's whole value). The 1-point refutation share is still met by T3 and T5. Result 19.75.

**2. `transformation-from-basis-images` (`lin-standard`)**
- Script without the core: the correct matrix is written bare and checked at (1,4) and (1,5). `lin-coords` and `lin-value` come from the direct combination 3T(1,4)−T(1,5).
  - `lin-standard` 0.75 (cap), all other steps full.
  - Total 16.75, equal to the ceiling.
- The check at both basis vectors would in fact prove T=A by uniqueness. The cap rests on the task's explicit "Leite … her" (see the finding).
- Different valid solutions: a six-unknown ansatz, the coordinate formula, or the difference route T(0,1)=(1,1,−1), T(1,0)=(0,2,3) each give 4.
- Slip: a sign slip in W⁻¹ costs at most 0.5 in the matrix share, and `lin-coords` is unaffected. Result at least 19.5.

**3. `matrix-of-g-in-given-bases` (`mat-matrix`, `mat-outputs`)**
- Script without the core: M is written bare; X is applied via the standard route and then converted with Z⁻¹; the kernel is read from the standard matrix; the composition is formed with the standard intermediate basis.
  - `mat-matrix` 0.75, `mat-outputs` 0, `mat-use` 0.25, `mat-null` 0.25, `mat-compose` 0.25.
  - Total 20−4.25+0.75 = 16.5, equal to the ceiling.
- A script that never converts to z gets `mat-use` 0 as well, so 16.25.
- Different valid solutions: a coordinate formula (4p−3q, −p+q), or the product Z⁻¹·[[5,−1,0,0],[0,0,5,−1]] with a sentence of justification, give 20.
- Slip: Z⁻¹ with one wrong sign. `mat-matrix` loses at most 0.5. M stays rank 2, so the follow-on work is not simplified. Result at least 19.5.

**4. `matrix-in-new-basis` (`mat-new`)**
- Script without the core: B is written as a bare product W⁻¹AW with no link to the images; `mat-image` and the other steps are done, and `mat-similar` is earned via the characteristic polynomials.
  - `mat-new` 0.75, group cap not triggered.
  - Total 16.75, equal to the ceiling.
- Check at the single vector x does not establish B.
- Different valid solution: both coordinate systems for the columns give 4.
- Slip: H(w₂) written as (8,2). `mat-new` loses at most 0.5. `mat-image` is credited in full despite the mismatch. Result at least 19.5.

**5. `basis-images-and-consistency` (`lin-standard`, `lin-coords`, `lin-value`, `lin-consistent`, `lin-possible`)**
- Script without the core: T fully done, the F part empty or bare ("no", plus the bare formula (2+2t,6+t)).
  - `lin-coords` 0.25, `lin-value` 0.25, `lin-standard` cut to 1.25, `lin-consistent` 0, `lin-possible` 0. Group total 1.75.
  - Total 16.75.
- Different valid solution: F as a matrix, evaluated at (4,1) and at (4+t,1+2t), earns the existence credit. Result 20.
- Slip: the second component written as 6−t. `lin-possible` loses at most 0.25. Result 19.75.

**6. `kernel-and-composition` (`mat-matrix`, `mat-outputs`, `mat-use`, `mat-null`, `mat-compose`)**
- Script without the core: M and X done, kernel and composition omitted.
  - `mat-outputs` 0.25, `mat-use` 0.25, `mat-matrix` cut to 1.25. Group total 1.75.
  - Total 9.75+1.75+5.25 = 16.75.
- A bare row (10,−2,−5,1) without a product earns nothing in `mat-compose`.
- Different valid solution: standard intermediate basis, (2,−1)·Std. Result 20.
- Slip: S(z₂) written as 3. `mat-compose` loses at most 0.25. Result 19.75.

**7. `basis-change-and-reconstruction` (six steps)**
- Script without the core: all numbers present, but trace and determinant only compared numerically (−3 and −28), with no argument. A bare comparison earns nothing.
  - `mat-similar` 0, cap 2: four small steps at 0.25 plus `mat-new` cut to 1.
  - Total 9.75+5+2 = 16.75.
- Dropping only the eigenbasis or only the coordinate conversion gives the same 16.75.
- Different valid solutions: reversed eigenbasis with diag(−7,4); `A'` from columns w₁+4w₂ and w₁+3w₂. Result 20.
- Slip: W⁻¹ with a wrong sign carried into `A'`. At most 0.5 is lost in `mat-new` and the follow-on steps keep their points. Result at least 19.5.
- Reading note: if "the performance" means all of part 3, the real maximum is 14.75. 16.75 is reached only by dropping one component. This is recorded under finding 1.

### Answers to 3(a)–(c)
- **(a)** I found no correct route that the step texts would penalize. The routes I tested were alternative refutations, the matrix route for F, a coordinate-formula route for M, standard or other intermediate bases, reordered eigenbases, and solving columns instead of multiplying. Two cases remain open: a kernel found directly from Xu=0, and one bare column among four.
- **(b)** Slips cost little: at most 0.5 in the originating step, with follow-on work credited. The Bewertungsgrundsatz expressly says a small slip does not trigger the group caps.
- **(c)** No script can pass while omitting a performance. Both goals are covered. Goal 1 is covered by performances 1, 2 and 5; goal 2 by 3, 4, 6 and 7. The price is a cliff: a missing asked-for sentence costs at least 3.25 points (see finding 2).

## 4. Gaps, revised after part B

- **Dropped.**
  - Trace invariance is covered by the rubric's one-sentence route, which matches what goal 2 states.
  - The task wording "die zwei vorgegebenen Bildwerte" is settled by the rubric: `lin-standard` for T, `lin-possible` for F.
  - The n-term formula, kernel independence and 2×2 inverses are not needed for the task.
- **Kept.**
  - The terse "keine Basis" paragraph of goal 1 is not tested by the closing task.
  - The output basis of S is unstated.
- **New.** The rubric admits trace cyclicity, which is nowhere taught. It is offered only as an alternative.

## 5. Cards

The three cards are correct and consistent with the path. None needs an additional goal, so there is no release-condition issue. They omit the kernel/rank link, the input≠output basis formula B=Z⁻¹AW, and the coordinate change d=Z⁻¹Wc.

## Findings

- **listed (E)** · general · The declared ceilings of the composite performances (`basis-images-and-consistency`, `kernel-and-composition`, `basis-change-and-reconstruction`, and the proof-plus-refutation performance) are the maximum when the weakest single component is dropped, not when the whole performance is omitted. For `basis-change-and-reconstruction` whole omission would give only 14.75, against the declared 16.75. · Reason for the label: the bound is reachable and below 17, so no grader reaches a wrong pass or fail decision from it.
- **note** · general · The group caps turn a missing one-sentence element into a loss of at least 3.25 points, which fails the block. Examples are the existence argument for F, the invariants sentence, the rank sentence, or the product for the composition. The task states these demands openly ("Zum Bestehen brauchst du …"). · Reason for the label: it is a matter of how points are distributed, with no wrong result.
- **listed (E)** · `mat-null` · The task says "aus der Matrix von G", while the rubric also accepts "eine Gleichung für beliebige Eingabematrizen" and a translation back to standard coordinates. A script that finds the kernel directly from Xu=0 with the 4−2 argument gets 0.25 and no cap on the first reading. On the strict "aus der Matrix" reading it gets 0 and the 1.75 cap, about 16.75. · Reason for the label: the rubric names the standard-coordinate route explicitly, so a careful grader will not misgrade.
- **listed (E)** · `mat-matrix` and `mat-outputs` · The cap wording covers "two derived and two merely asserted columns". It is silent on one bare column among four. Strict reading: `mat-matrix` 0.75, `mat-outputs` 0, total 16.5. Share reading: about 18.75. · Reason for the label: the strict reading follows from "Fehlt … die Herleitung für alle Eingaben", and the learner is told to show the working.
- **listed (E)** · `lin-possible` · "Die vier kleinen Schritte behalten ihre Punkte" conflicts with `lin-possible` itself containing the existence argument. A script with only the existence missing gets 16.5 or 16.75. · Reason for the label: both outcomes are below 17.
- **listed (F)** · closing task part 2, last item · The output basis of S, which maps to R, is unstated. The rubric fixes the basis (1) and also accepts a named other basis with a converted row. · Reason for the label: the path's own example uses (1) implicitly, and the rubric covers alternatives.
- **note** · `lin-standard` · A guessed bare matrix verified at (1,4) and (1,5) is a complete proof by uniqueness, yet it is capped at 0.75 by the explicit "Leite … her". · Reason for the label: the required method is stated expressly in the task, so no error arises.
- **note** · `mat-similar` · The rubric accepts the cyclic property of the trace, which is not taught anywhere in the path. · Reason for the label: it is only an optional alternative, and the taught routes suffice.
- **note** · goal 1 ("Wenn die angegebenen Bilder keine Basis festlegen") and closing task · The free-image case is terse in the goal text and untested in the closing task. The closing paragraph's "das Bild" in part 2 (the image space C(A)) earns no point and is not asked in part 2's own text. · Reason for the label: no wrong result arises; it only limits what the task proves.
- **note** · general scoring principle · The cap on a small slip, "höchstens 0,5", exceeds the 0.25-point steps, so it is effectively the step's full value there. · Reason for the label: this is a wish about wording, with no effect on pass or fail.
- **note** · cards · The cards omit the kernel/rank link, B=Z⁻¹AW and the coordinate change d=Z⁻¹Wc. · Reason for the label: what the cards state is correct and complete as far as it goes.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared every item in both editions line by line. Each place named below is identical in content in both editions unless a divergence is listed at the end.

## Big question, goals, images and lectures

- **Big question.** "Wie wird aus einer Abbildung eine Matrix…" and "How does a transformation become a matrix…" ask the same thing.
- **Goal 1 (linearity and reconstruction from a basis).** The check covered all of the following, and they agree:
  - the linearity rule and T(0)=0;
  - the examples (matrix, projection, quarter turn, transpose);
  - the non-examples (shift; (xy,y) with T(2,2)=(4,2) against 2T(1,1)=(2,2); (|x|,y) with c=−1);
  - the basis formula and A=BW⁻¹;
  - the worked example T(1,2)=(2,−1), T(4,7)=(3,1): c=(2,1), T(6,11)=(7,−1), W⁻¹=[−7 4; 2 −1], A=[−8 5; 9 −5];
  - the inconsistent triple, where T(5,9) would have to be (5,0);
  - the free-image paragraph, where T(1,−1)=(2,0) forces T(2,−2)=(4,0), w is free, and T(x,y)=x(2,0)+(x+y)w.
- **Goal 2 (matrices in chosen bases).** These all agree:
  - the column rule and the composition rule;
  - the X+Xᵀ example: the 3×4 matrix, X↦(−6,1,10), the nullspace, rank 3 and 4=3+1;
  - B=W⁻¹AW and the invariants (eigenvalues, trace, determinant, rank);
  - the reflection example: A=(1/17)[−15 8; 8 15], x=(5,3)→(1,−1)→(−3,5), trace 0, det −1;
  - the trace row (1,0,1) giving (2,0,0,2) and the value 4;
  - the two-basis example: B=[2 1; −2 2], traces 5 and 4, composite row (2,4);
  - Y⁻¹Z and p′=b+2cx.
- **Images.** Both goal-image descriptions match, including the coordinate change from −1 to 1 in the reflection.
- **Lecture links.** All 10 segments carry the same timestamps and topics.
- **Prerequisites.** The "builds on" lines and the 51 prior-knowledge titles and ids match.

## Closing task

- **Item 1.** T₁…T₅, the data T(1,4), T(1,5), the point (2,7), the F data (2,1), (0,5), (3,6), and the line F(4+t,1+2t) are identical.
- **Item 2.** G(X)=Xu with u=(5,−1), z₁=(1,1), z₂=(3,4), X=[3 2; −1 5], S=2y₁−y₂, the kernel basis and the choice of intermediate basis match.
- **Item 3.** A=[2 6; 3 −5], w₁=(1,0), w₂=(1,1), x=(5,2), the matrix [1 1; 4 3] and the coordinates (2,−1) match.
- **Task-only requirements.** These match: single counterexample versus all inputs, derivation from the two images, output coordinates in the required basis, B from the action of H, the "to pass" applications, 0.5-point slip rule, follow-through rule, maintained-misconception rule, no time limit.
- **Practice link.** The MIT 18.06 Final Problems 3 and 8(b)(c) and the Problem Set 10 note match.

## Model solution (recomputed)

- **Item 1.** I recomputed and found equal in both:
  - T₂(2,2)=(0,4) against (0,2), det(2I)=4 against 2, T₃(0,0)=(0,1);
  - c=(3,−1), T(2,7)=(7,11,−1);
  - the standard matrix with rows (0,1), (2,1), (3,−1);
  - det[1 3; 2 −1]=−7, F(4,1)=(2,6)≠(3,6), F(4+t,1+2t)=(2+2t,6+t).
- **Item 2.** Both editions give:
  - the four images and coordinates (20,−5), (−4,1), (−15,5), (3,−1);
  - M, (82,−23), (13,−10), the row (0,0,5,−1), rank 2, special solutions ×5, and the kernel basis [1 5; 0 0], [0 0; 1 5];
  - S(z₁)=1, S(z₂)=2, and the row (10,−2,−5,1).
- **Item 3.** Both editions give:
  - B=[−1 10; 3 −2], AW=WB, (17,5) by both routes;
  - trace −3, det −28, eigenvalues 4 and −7, eigenvectors (3,1) and (2,−3), diag(4,−7);
  - [5 −1; 4 −1] and (7,−2).
- **Closing note.** The T(0,1)=(1,1,−1) and T(1,0)=(0,2,3) hint and the Z⁻¹ hint match.

## Scoring rules

- **lin-linear (4).** Split 1.25+1.25+1+0.5=4; ceiling 0.75; −0.5 for a missing explanation. Same.
- **lin-product, lin-det, lin-zero, lin-coords, lin-value, lin-consistent.** Each is 0.25 with the same alternatives. Same.
- **lin-standard (4).** Split 2.5+0.75+0.75=4; ceiling 0.75 without a full derivation. Same.
- **lin-possible.** The group cap is 1.75 in both editions. With F blank, 0.25+0.25+1.25=1.75. Same.
- **mat-outputs.** Zero if any image is unjustified. Same.
- **mat-matrix (4).** Split 2+1+1=4; ceiling 0.75. The scaling shortcut G(E_i2)=−G(E_i1)/5 holds in both. Same.
- **mat-use, mat-compose.** The values (82,−23), (13,−10) and (10,−2,−5,1) match. Same.
- **mat-null.** The group cap is 1.75, and 0.25+0.25+1.25=1.75. Same.
- **mat-new (4).** Split 1.5+1.5+1=4; ceiling 0.75. Same.
- **mat-image, mat-eigen, mat-backward.** These match, including the rejection of W⁻¹(…)W as the answer to the backward question.
- **mat-similar.** The polynomial λ²+3λ−28 with trace −3 and det −28, the alternative routes, and the zero rule match. Same.
- **mat-bases.** The group cap is 2: 0.25+1.75=2, and 4·0.25+1=2. Same.
- **Pass mark and total.** 17 of 20 in both.

## Performances (ceilings checked)

| Performance | Partial points | Ceiling | Arithmetic check |
|---|---|---|---|
| `linearity-proof-and-refutation` | 0.75 | 16.75 | 20−4+0.75=16.75 |
| `transformation-from-basis-images` | 0.75 | 16.75 | 20−4+0.75=16.75 |
| `matrix-of-g-in-given-bases` | 0.75 | 16.5 | 20−4.25+0.75=16.5 |
| `matrix-in-new-basis` | 0.75 | 16.75 | 20−4+0.75=16.75 |
| `basis-images-and-consistency` | 1.75 | 16.75 | 20−5+1.75=16.75 |
| `kernel-and-composition` | 1.75 | 16.75 | 20−5+1.75=16.75 |
| `basis-change-and-reconstruction` | 2 | 16.75 | 20−5.25+2=16.75 |

Step lists and goal references are the same in both editions.

## Cards

All three cards say the same in both editions: the linearity rule and the basis formula, the column rule and the composition condition, and B=W⁻¹AW with A=WBW⁻¹ and Λ.

## Prior-knowledge texts

I recomputed the numerical examples in all 51 goals and found each equal in both editions. The ones with the most arithmetic are:

- Gauss–Jordan inverses and the LU factors, including the entry −7.
- Permutation orders 2,4,1,3 and 3,1,4,2, and the PB multipliers.
- Special solutions (−1,1,1,0) and (−5,−2,0,1).
- Determinants: −126, −28, 7−2h, D_n=2ⁿ⁺¹−1, and 16.
- Eigen-examples: (1,−3), (1,−4), (0,1,1), b=3.
- Diagonalization and similarity: [−1 −1; 12 6], B=[−3 −11; 0 5], (11,−8), and M=[p −2p; 0 s].

No difference in any number, sign, qualifier or condition was found.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:8502fd17a4bedfe51aad7374694a3f79982b702df03c3e479a72fc7e6327fc51`, priorKnowledgeSha256 `sha256:add80048e332ed37c384d17f630f88fd3329493a634da85355bfc4d63e54b884`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
