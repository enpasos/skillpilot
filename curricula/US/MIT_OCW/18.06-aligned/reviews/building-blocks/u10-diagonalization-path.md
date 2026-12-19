# Reading of the path · Diagonalisierung, Potenzen und Differenzengleichungen

| | |
|---|---|
| Block | Diagonalisierung, Potenzen und Differenzengleichungen (`36768484-4bb8-5066-9e16-2763bfff1d22`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:661be12f430bd32df096cd79732d7560044939ae9679ab58f48a2df63e37a10d` |
| priorKnowledgeSha256 | `sha256:38810d7363a198de4a0b88f4abf71c945c19d03aef4b9542e92f18b9418bbc1b` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of block 25: Diagonalisierung, Potenzen und Differenzengleichungen

## 1. The path

**Big question:** how to get the state after 100 steps without 100 multiplications. The answer is to split the start vector into eigen-directions, where each step only multiplies by a number.

**Goal 1: matrices with too few real eigenvectors.**
- It teaches two separate obstacles to a real eigenbasis. A rotation by a non-multiple of π has no real root of the characteristic equation. A repeated root can have fewer eigenvectors than its multiplicity.
- The rotation is carried by Q = ⅕[[3,−4],[4,3]]. The characteristic polynomial is completed to a square, (λ−3/5)² + 16/25, and the text notes Q ≠ ±I.
- The multiplicity obstacle is carried by A = [[5,−9],[1,−1]] against 2I. Here AV = 2 and GV = n − rank(A−λI) = 1.
- The step to the general method is explicit. The text gives GV = n − rank, and says a 2×2 matrix with a double eigenvalue has two independent eigenvectors only if A−λI has rank 0, i.e. A = λI.
- A non-triangular defective matrix is built as 5I + uvᵀ with vᵀu = 0.
- Afterwards the learner can classify a 2×2 matrix, find a double eigenvalue and its AV and GV, and build a defective example.
- **Order:** it helps. The criterion "enough eigenvectors" is in place before diagonalisation needs it. The card is dense, and the construction paragraph is a bolt-on. The rotation claim "moves every vector off its line" is asserted, not proved, but is checked via the characteristic equation.

**Goal 2: A = SΛS⁻¹.**
- It teaches the column-wise derivation of AS = SΛ. S is invertible exactly when the eigenvectors are independent. Eigenvectors for distinct eigenvalues are independent, with a proof. For a repeated eigenvalue one needs GV = AV.
- The carrying example is A = [[6,1],[−12,−1]], with S, Λ and S⁻¹ all supplied and checked column by column. A second example swaps the eigenvalues to show how a matrix is rebuilt from eigenpairs.
- The general step is explicit. The remarks that scaling and reordering the columns of S is allowed, and that diagonalisable and invertible are independent properties, are explicit too.
- Afterwards the learner can diagonalise a 2×2 matrix and verify AS = SΛ. They can decide diagonalisability and rebuild a matrix from eigenpairs.
- **Weak point:** S⁻¹ is always handed over and never derived.
- **Wording issue:** the criterion on the card ("every eigenvalue has as many independent eigenvectors as its AV") does not say that all roots must be real. Only the comic and one later sentence do. It does not affect the tasks.
- **Order:** this goal correctly follows goal 1.

**Goal 3: powers.**
- It teaches A^k x = λ^k x, A⁻¹x = x/λ, and A^k = SΛ^kS⁻¹ by telescoping. It also gives the criterion A^k → 0 ⇔ all |λ| < 1 for diagonalisable A.
- The carrying example is the same A as in goal 2. It gives the closed form with symbolic k, entry (1,2) of A³ = 19, and the limit of (⅓A)^k as S·diag(1,0)·S⁻¹.
- The step from example to general method is explicit. The B and cB example (boundaries c = ±1/3) is the template for the c-question in the task.
- Afterwards the learner can produce a closed form for A^k, decide convergence from eigenvalues, and compute the limit matrix.

**Goal 4: difference equations.**
- It teaches u_{k+1} = Au_k ⇒ u_k = Σ cᵢλᵢ^k xᵢ, the companion matrix [[a,b],[1,0]], and dominant-mode growth.
- The carrying examples are y_{k+2} = 8y_{k+1} − 15y_k and y_{k+2} = −y_{k+1} + 6y_k. The latter shows the weights solved as a 2×2 system. It also shows the sign change, and the start value that kills the second mode.
- The general step is explicit as three steps. In the first example the coefficients ½, −½ are only stated, but the second example shows how to solve for them.
- Afterwards the learner can solve a second-order recursion in closed form, name the growth factor, and pick the start value that removes a mode.
- **Order:** goal 4 uses goal 3's idea but never needs S⁻¹, so it is the most self-contained.

**Overall:** the path is a close template for the closing task. Tasks 3 and 4 are near-clones of worked examples. The weak points are S⁻¹ and a few completeness arguments (see §3).

---

## 2. My solution

### Task 1
**R = (1/13)[[5,−12],[12,5]].**
- *No real eigenvector (no computation):* R rotates the plane about 0. It is neither I nor −I, so the angle is not an integer multiple of π. Hence every x ≠ 0 is moved off its own line, and Rx = λx is impossible for real λ.
- *Characteristic equation:* trace = 10/13 and det = (25+144)/169 = 1. So λ² − (10/13)λ + 1 = (λ − 5/13)² + 1 − 25/169 = (λ − 5/13)² + 144/169. This is ≥ 144/169 > 0, so there is no real root.

**M_t = [[1,t],[9,7]].**
- Trace 8, det 7 − 9t, so λ² − 8λ + (7−9t) = (λ−4)² − (9+9t).
- A double root needs 9 + 9t = 0, so **t = −1**. Then det = 16, the polynomial is (λ−4)², λ = 4, and **AV = 2**.
- M₋₁ − 4I = [[−3,−1],[9,3]]. Row 2 = −3·row 1, so the rank is 1. The null space is −3x − y = 0, i.e. y = −3x.
- **Eigenvectors:** all s·(1,−3) with s ≠ 0. **GV = 2 − 1 = 1.**
- Check: M(1,−3) = (1−(−3)·1·… ) computed directly: (1+3, 9−21) = (4,−12) = 4(1,−3) ✓.

**Matrix with eigenvalue 4, AV = GV = 2:** 4I.
- *Uniqueness:* GV = 2 means N(A−4I) = R², so rank(A−4I) = 0. Then A−4I = 0 and A = 4I. This is the path's statement "Rang 0 ⇔ A = λI".

**Non-triangular, not a multiple of I, λ = 1 with AV = 2 and GV = 1.**
- Take u = (1,2) and v = (−2,1), so vᵀu = 0. N = uvᵀ = [[−2,1],[−4,2]], and H = I + N = [[−1,1],[−4,3]].
- Trace 2, det −3 + 4 = 1, so the polynomial is (λ−1)² and AV = 2.
- H − I = N has rank 1 because N ≠ 0, so GV = 1. The eigenline is (1,2): H(1,2) = (−1+2, −4+6) = (1,2) ✓.
- Both off-diagonal entries are non-zero, so H is not triangular, and H ≠ I.
- *Why this works in general:* any 2×2 matrix with trace 2 and det 1 that is not I has this property.

**Comparison of the obstacles.**
- R: the discriminant is negative, so there is no real eigenvalue at all and the obstacle sits in the characteristic polynomial.
- M₋₁: the root is real and double, but rank(M−4I) = 1, so the eigenspace is only a line. The obstacle sits in the null-space dimension, not in the polynomial.

### Task 2
**A = [[−3,−2],[15,8]].**
- Trace 5, det −24 + 30 = 6, so λ² − 5λ + 6 = (λ−2)(λ−3).
- λ = 2: A−2I = [[−5,−2],[15,6]], −5x − 2y = 0, giving (2,−5). Check: A(2,−5) = (−6+10, 30−40) = (4,−10) = 2(2,−5) ✓.
- λ = 3: A−3I = [[−6,−2],[15,5]], y = −3x, giving (1,−3). Check: A(1,−3) = (−3+6, 15−24) = (3,−9) = 3(1,−3) ✓.
- **S = [[2,1],[−5,−3]], Λ = diag(2,3).**
- *Check without S⁻¹:* AS has columns (4,−10) and (3,−9), which equal SΛ column by column. det S = −6 + 5 = −1 ≠ 0, and independence is also guaranteed by distinct eigenvalues.

**Second eigenvector matrix.**
- Swapped: S′ = [[1,2],[−3,−5]] with Λ′ = diag(3,2).
- Alternatively, scale column 1 by 2: S″ = [[4,1],[−10,−3]] with Λ unchanged.

**Matrix with (6,1) ↦ 1·(6,1) and (4,1) ↦ 3·(4,1).**
- S = [[6,4],[1,1]], det S = 2, S⁻¹ = ½[[1,−4],[−1,6]]. Check: SS⁻¹ = ½·diag(2,2) = I ✓.
- SΛ = [[6,12],[1,3]], and SΛS⁻¹ = ½[[−6,48],[−2,14]] = **[[−3,24],[−1,7]]**.
- Check: trace 4 = 1 + 3 and det −21 + 24 = 3 ✓. M(6,1) = (−18+24, −6+7) = (6,1) ✓. M(4,1) = (−12+24, −4+7) = (12,3) = 3(4,1) ✓.
- *Method I would naturally use:* solve for the four entries from 6a+b = 6, 4a+b = 12 and 6c+d = 1, 4c+d = 3, giving the same matrix. The path teaches SΛS⁻¹ instead (see gap 1).

**M₋₁ = [[1,−1],[9,7]]: not diagonalisable.**
- The eigenvalue 4 has AV = 2 but GV = 1, so there is only one independent eigenvector and S cannot be built.
- M₋₁ is invertible (det 16), which does not help.

**[[1,2],[3,1]]: diagonalisable.**
- Trace 2, det −5, so (λ−1)² = 6 and λ = 1 ± √6. These are two distinct real eigenvalues, so the eigenvectors are independent and the matrix is diagonalisable over R. For example (2, √6) for 1+√6 and (2, −√6) for 1−√6.

### Task 3
**Eigenvalues and eigenvectors of A³ and A⁻¹.**
- Ax = λx gives A³x = λ³x. So A³ has eigenvalues 8 and 27 with the eigenvectors (2,−5) and (1,−3).
- det A = 6 ≠ 0, so A is invertible and has no eigenvalue 0. Multiplying Ax = λx by A⁻¹/λ gives A⁻¹x = x/λ. So A⁻¹ has eigenvalues 1/2 and 1/3 on the same eigenvectors.
- *Completeness:* A³ and A⁻¹ are diagonalised by the same S, and the two eigenvalues are distinct, so each eigenspace is only a line. There are no further eigenvalues or directions.

**A^k = SΛ^kS⁻¹** with S⁻¹ = [[3,1],[−5,−2]].
- SΛ^k = [[2·2^k, 3^k],[−5·2^k, −3·3^k]].
- Therefore A^k = [[6·2^k − 5·3^k, 2·2^k − 2·3^k],[15·3^k − 15·2^k, 6·3^k − 5·2^k]].
- Checks: k = 0 gives I. k = 1 gives A. k = 2 gives [[−21,−10],[75,34]].
- **Entry (1,2) of A⁵ = 2·32 − 2·243 = 64 − 486 = −422.**
- Cross-check by multiplication: A³ = [[−87,−38],[285,122]], and (−87,−38)·(−10,34) = 870 − 1292 = −422 ✓.

**(cA)^k → 0.** The eigenvalues of cA are 2c and 3c, and A is diagonalisable.
- The condition is |2c| < 1 and |3c| < 1, i.e. **|c| < 1/3**. This includes c = 0.
- For |c| ≥ 1/3 the factor (3c)^k does not tend to 0.
- At c = 1/3 the eigenvalues are 2/3 and 1. At c = −1/3 the term (−1)^k oscillates, so there is no limit.

**Limit at c = 1/3.** Λ^k → diag(0,1).
- The limit is S·diag(0,1)·S⁻¹ = (1,−3)ᵀ·(−5,−2) = **[[−5,−2],[15,6]]**.
- Check: A^k/3^k has (1,1) entry 6(2/3)^k − 5 → −5 ✓. The matrix is idempotent (trace 1, det 0) and fixes (1,−3) ✓.

### Task 4
**Recursion y_{k+2} = −3y_{k+1} + 18y_k, y₀ = 1, y₁ = 0.**
- u_k = (y_{k+1}, y_k), G = [[−3,18],[1,0]], u₀ = (0,1).
- Characteristic polynomial: λ² + 3λ − 18 = (λ+6)(λ−3), so λ = 3 and λ = −6. This agrees with trace −3 and det −18.
- Eigenvectors: G − 3I = [[−6,18],[1,−3]] gives (3,1). G + 6I = [[3,18],[1,6]] gives (−6,1).
- Decomposition: (0,1) = c₁(3,1) + c₂(−6,1). From 3c₁ − 6c₂ = 0 and c₁ + c₂ = 1 we get c₂ = 1/3 and c₁ = 2/3.
- Check: (2−2, 2/3 + 1/3) = (0,1) ✓.
- Each step multiplies the first eigen-part by 3 and the second by −6. So u_k = (2/3)·3^k·(3,1) + (1/3)·(−6)^k·(−6,1).
- y_k is the second component: **y_k = (2·3^k + (−6)^k)/3.**
- Checks: y₀ = 1, y₁ = 0, y₂ = (18+36)/3 = 18, y₃ = (54−216)/3 = −54 ✓.
- **y₁₀** = (2·59049 + 60466176)/3 = 60584274/3 = **20 194 758**.

**Growth factor.** About **6 in absolute value per step**, with alternating sign.
- |−6| > |3| and the coefficient c₂ = 1/3 ≠ 0, so the (−6)^k mode dominates.

**Start value for growth factor 3 (y₀ = 1).**
- Write u₀ = (b,1). Then c₂ = (3−b)/9.
- The mode (−6)^k vanishes exactly when b = **3**. Then u₀ = (3,1) is the eigenvector for 3, and y_k = 3^k.
- Check: −3·3^{k+1} + 18·3^k = 9·3^k ✓. For any other y₁ the −6 mode survives and dominates.

---

## 3. Gaps

1. **Computing S⁻¹ for a 2×2 matrix** (task 2, constructing the matrix from eigenpairs; task 3, A^k and the limit matrix). **Minor.**
   - No listed goal teaches how to compute an inverse. The prior goal on invertibility even defers this to a "next goal" that is not in the list. The 2×2 inverse formula is not school mathematics, and the block's examples always hand S⁻¹ over.
   - A learner can bridge it with listed tools: the columns of S⁻¹ solve Sx = e_j by elimination and back substitution. In task 2 they can also set up four linear equations from the eigenpair conditions.
   - The path never says this, and the learner may lose time.

2. **Completeness of eigenvectors of A³ and A⁻¹** (task 3). **Minor.**
   - Goal 3 says every eigenvector of A is one of A^k. It does not say that these are all, and it even warns that A^k can have more.
   - The learner must argue by hand that distinct eigenvalues 8 ≠ 27 and 1/2 ≠ 1/3 give only lines. That argument is derivable from the "A = λI only if rank 0" fact, but it is not stated.

3. **Limits of sequences** (task 3, c-range and limit matrix). **Minor (school level).**
   - The facts |λ|^k → 0 for |λ| < 1, no convergence for |λ| ≥ 1, and entrywise matrix limits are used without proof.
   - Goal 3 asserts them, and the boundary cases are covered by the B and cB example.

4. **Wording of the diagonalisability criterion** (goal 2 card, relevant to the tasks' "Begründe" in task 2). **Minor.**
   - The card's "genau dann, wenn jeder Eigenwert so viele … wie AV" does not state that all roots must be real. Only the comic and one later sentence do.
   - Both decisions in task 2 are unaffected.

I found no blocking gap.

## Call 2 · part A, the answer of call 1 and part B

# Part B review: block 25, Diagonalisierung, Potenzen und Differenzengleichungen

## 1. Comparison with the official solution

I recomputed every official result and they are all correct.

| Item | Official | My first solution | Verdict |
|---|---|---|---|
| Rotation | $(\lambda-\frac5{13})^2+\frac{144}{169}$ | the same | agree |
| $t$, AV, eigenvectors, GV | $t=-1$, $\lambda=4$, AV 2; $s(1,-3)$; GV 1 | the same | agree |
| AV = GV = 2, uniqueness | $4I$, via rank 0 | the same | agree |
| Non-triangular example | $\begin{bmatrix}5&1\\-16&-3\end{bmatrix}$ | $\begin{bmatrix}-1&1\\-4&3\end{bmatrix}$ | both valid |
| $S,\Lambda$ for $A$; second $S$; constructed matrix | $S=\begin{bmatrix}2&1\\-5&-3\end{bmatrix}$, $\Lambda=\mathrm{diag}(2,3)$; constructed matrix $\begin{bmatrix}-3&24\\-1&7\end{bmatrix}$ | the same | agree |
| Decisions on $M_{-1}$ and $\begin{bmatrix}1&2\\3&1\end{bmatrix}$ | not diagonalisable; diagonalisable ($1\pm\sqrt6$) | the same | agree |
| $A^k$, entry $(1,2)$ of $A^5$ | closed form, $-422$ | the same | agree |
| $(cA)^k$ | $\lvert c\rvert<\frac13$; limit $\begin{bmatrix}-5&-2\\15&6\end{bmatrix}$ | the same | agree |
| Task 4 | $G$, eigenpairs, $y_k=(2\cdot3^k+(-6)^k)/3$, $y_{10}=20\,194\,758$, factor 6, $y_1=3$ | the same | agree |

Spot checks on the numbers:
- $S\Lambda^kS^{-1}$ gives $A^1=A$ and $A^2=\begin{bmatrix}-21&-10\\75&34\end{bmatrix}$.
- $y_2=18$ and $y_3=-54$ come out of the closed form.
- $3\cdot20\,194\,758=60\,584\,274$.

The difference in the non-triangular example is not an error. Mine follows the construction in goal 1. The official matrix has trace 2 and determinant 1, and $\begin{bmatrix}4&1\\-16&-4\end{bmatrix}\neq 0$ has rank 1.

I found no mathematical error in the official solution or in any scoring step. The problems are in how the rubric is formulated (see §3 and the findings).

## 2. My grade

| Task | Steps | Points |
|---|---|---|
| 1 | `rot-none` 0.5, `rep-algebraic` 0.25, `rep-geometric` 3.5, `rep-compare` 0.25, `rep-construct` 0.5 | 5.0 |
| 2 | `diag-sl` 0.25, `diag-check` 3.5, `diag-other` 0.25, `diag-build` 0.5, `diag-decide` 0.5 | 5.0 |
| 3 | `pow-eigen` 0.25, `pow-formula` 3.5, `pow-entry` 0.25, `pow-limit` 0.5, `pow-steady` 0.5 | 5.0 |
| 4 | `de-system` 0.25, `de-expand` 0.5, `de-formula` 3.5, `de-growth` 0.25, `de-backward` 0.5 | 5.0 |

- In task 1, the rotation reasoning and the comparison of the two obstacles are on the concrete data.
- In task 2, both eigenpairs are checked column by column without $S^{-1}$.
- In task 3, the closed form, the entry $-422$, $\lvert c\rvert<\frac13$ and the limit matrix are all present.
- **Total: 20 of 20**, so a learner working as I did passes.
- My check line for $M_{-1}(1,-3)$ is garbled as written, but its result $(4,-12)$ is right. A strict grader could take at most 0.5 once for it, and I would still be at 19.5.
- In task 3 I cross-checked $A^5$ by multiplying matrices. No step penalises this. It touches the wording problem in finding 4.

## 3. Fair grading

**(a) Other correct methods.**
- Task 1: a discriminant or geometric argument for the rotation, any non-triangular matrix of the form $I+N$, and a similarity construction are all allowed by the step texts.
- Task 2: column-wise checks, null-space checks and the full product identity are all allowed. Solving for the four entries is allowed in `diag-build`.
- Task 3: interpolation in $I,A$ and spectral projectors are allowed in `pow-formula`.
- Task 4: a scalar ansatz is allowed in `de-formula` if it is tied to the eigenmodes.
- I found no correct approach that a grader following the step texts would penalise, apart from the ambiguities below.
- A learner who finds the eigenvectors of $M_{-1}$ and the GV correctly but writes no explicit comparison sentence may be capped at 0.25 under `rep-geometric`. The same step also says a separate comparison is unnecessary when the causes are shown on the data. The two clauses conflict, and the pass mark (16.75 vs 17) turns on this.

**(b) Small errors.** The global rule is one slip, at most 0.5, no follow-on penalty, and own intermediate results are reused. That works for the small steps. For the four 3.5-point steps the rubric does not say how partial credit works between the 0.25 cap and the full 3.5. "Eine vollständig geprüfte Richtung erhält mehr Teilpunkte" gives no amount. With a pass mark of 17, one such judgement decides pass or fail.

**(c) Indispensable performances.** Omitting any of them leaves a ceiling of 16.75 or 16, both below 17, so none can be skipped by a passing script. I checked the arithmetic: $20-3.5+0.25=16.75$, and $20-4.25+0.25=16.0$. Every goal has such a performance: goal 1 `two-obstructions`, goal 2 `checked-diagonalization`, goal 3 `concrete-power-formula`, goal 4 `difference-equation-modes`.

Smaller sub-skills are not indispensable. Skipping the following scores exactly 17.0 and passes:
- `rep-construct`, `rep-compare`, `diag-build`
- `pow-limit`, `pow-steady`
- `de-growth`, `de-backward`

That removes the construction ("rückwärts") items, the convergence criterion and the growth factor.

## 4. Gaps again

- **New:** both the official solution and `pow-formula` use $S^{-1}$ of a new $2\times2$ matrix. The official text gives $S_2^{-1}$ and $S^{-1}$ without derivation. No goal of the course teaches computing an inverse. The prior goal on invertibility points to a "next goal" for that, which is not in the secured list. The learner can still get $S^{-1}$ by solving $S\mathbf x=\mathbf e_j$ with elimination, or avoid it by solving for the four entries in `diag-build`. So it is not blocking.
- **Dropped:** my first gap about the completeness of the eigenvectors of $A^3$ and $A^{-1}$. No scoring step asks for it, and the path teaches that the eigenvalues of $A^k$ are exactly $\lambda_i^k$.
- **Dropped:** my first gap about limits of sequences. It is school level, goal 3 states it, and the rubric uses only $\lvert\lambda\rvert<1$.
- **Kept, now a note:** the criterion sentence in goal 2 omits that all roots must be real. Card 1, the comic and the final paragraph of the goal do say so.
- **Rubric vocabulary the path never teaches:**
  - "Ähnlichkeitstransformation" (similar matrices come later in the course)
  - "nilpotent"
  - "Spektralprojektor"
  - "Interpolationsformel"

  These appear only as accepted alternatives, so no learner needs them.

## 5. Cards

Both cards are correct and consistent with the path.
- Card 1 states the criterion with real eigenvectors, "n distinct real eigenvalues suffice", the defective case and the rotation.
- Card 2 gives $A^k=S\Lambda^kS^{-1}$ and the eigenvector expansion of $\mathbf u_k$.

Weaknesses: only two cards cover four goals, and card 2 leaves $\mathbf x_i$ and $c_i$ undefined.

## Findings
- **fix** · `rep-geometric` · The 3.5-point step bundles the eigenspace computation, the GV and the obstacle comparison. It caps the score at 0.25 without a comparison, yet also calls a separate comparison dispensable when the causes are shown on the data. A correct computation can end at 16.75 and fail.
- **fix** · general · For the 3.5-point steps (`diag-check`, `pow-formula`, `de-formula`, `rep-geometric`) the rubric does not say how partial credit between the 0.25 cap and full marks is awarded (for example one verified eigenvector). With the pass mark at 17 the outcome rests on grader discretion.
- **fix** · `pow-formula` · Computing $S^{-1}$ for a new matrix is used (and in `diag-build`) but is neither taught nor listed as prior knowledge. The official solution hands it over. A route via solving $S\mathbf x=\mathbf e_j$ exists, but the path never says so, and the accepted alternatives (spectral projectors, interpolation) are untaught.
- **fix** · task 3 · "Multipliziere A nicht mit sich selbst" is ambiguous in scope. It could cover only the $A^3$/$A^{-1}$ part or the whole task. `pow-entry` says "ohne wiederholtes Multiplizieren", and the rubric does not say whether a check by multiplication is allowed.
- **note** · `rot-none` · The global grading rules (error cap, own intermediate results, equivalent proofs) are glued onto the text of the first 0.5-point step. This mixes a rule with a criterion.
- **note** · general · The sub-skills worth at most 0.5 each (construction items, convergence and limit, growth factor, mode elimination) can be skipped together, up to 3 points, and the script still passes at 17.0. Consider making one of them indispensable.
- **note** · `rep-compare` · The wording "viermal Identität" and "auf einer gesamten Basis" is awkward for what is meant (only $4I$ has eigenvalue 4 on a whole basis).
- **note** · `pow-steady` · "Projektion" is used for a non-orthogonal idempotent matrix ($\begin{bmatrix}-5&-2\\15&6\end{bmatrix}$ is not symmetric), while the course's projection goal means the orthogonal one. The word "entlang" saves it, but the term can mislead.
- **note** · task 1 · "noch ein Vielfaches von $I$" is redundant, because GV 1 already excludes a multiple of $I$.
- **note** · "Eine Matrix als $A=S\Lambda S^{-1}$ diagonalisieren" · The criterion sentence "jeder Eigenwert hat so viele Eigenvektoren wie seine algebraische Vielfachheit" does not say that all roots must be real. Only the later paragraph, the comic and card 1 do.
- **note** · cards · There are only two cards for four goals. AV and GV, the eigenvalues of $A^k$ and $A^{-1}$, the convergence criterion and the companion matrix have no card. Card 2 does not define $\mathbf x_i$ and $c_i$ and answers two questions at once.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions part by part: the goal texts and their worked examples, the goal images, the four comics, the lecture-segment timestamps, the closing task, the model solution, the scoring steps and the cards.

- **Numbers and formulas:** All of these match in both editions. That covers the matrices, the rotation, the multiplicities, the factorizations and powers, the limit matrices, the recursions with their closed forms, and the check values.
- **Scoring:** The step weights match and sum to 20 in both editions, with a pass mark of 17. The partial-credit caps (0.25), the ceilings of the five indispensable performances (16.75, 16.75, 16.75, 16, 16.75) and the single-slip rule (0.5, once, no follow-on deductions) are the same.
- **Solution and cards:** The solutions agree, with y₁₀ = 20194758 and the limit matrix [[−5, −2], [15, 6]] in both. The two cards say the same thing.

English edition: equivalent
