# Reading of the path · Diagonalisierung, Potenzen und Differenzengleichungen

| | |
|---|---|
| Block | Diagonalisierung, Potenzen und Differenzengleichungen (`36768484-4bb8-5066-9e16-2763bfff1d22`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:8730e1f522f73be8950c719498e4e12873eed2c8f86838d53ba12f793f9196b2` |
| priorKnowledgeSha256 | `sha256:586f4616fb99c798accdb67b7175dfb566bdb9199951470391f12abe1c47864f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 25: Diagonalisierung, Potenzen und Differenzengleichungen

## 1. The path

**Big question.** How do you compute what happens after 100 steps without 100 multiplications? The four goals answer in this order: when eigenvectors suffice, how to factor, how to take powers, how to run a recursion.

**Goal 1 – Matrices with too few real eigenvectors.**
- It teaches two obstacles to a real eigenbasis.
  - (a) A rotation by an angle that is not a multiple of π has no real eigenvector, because its characteristic polynomial has no real root.
  - (b) A repeated real eigenvalue can have geometric multiplicity (GV) below algebraic multiplicity (AV). GV is computed as n − rank(A − λI).
- Worked examples carry it.
  - Q = ⅕[[3,−4],[4,3]]: trace and determinant give the polynomial, and completing the square shows there is no real root.
  - A = [[5,−9],[1,−1]]: (λ−2)², rank 1, line through (3,1), AV 2, GV 1. This is contrasted with 2I.
  - H = 5I + uvᵀ with vᵀu = 0: a recipe for a non-triangular counterexample.
- Afterwards the learner can decide existence of real eigenvectors, count AV and GV for 2×2, and build a defective matrix.
- The general method is explicit. The rank criterion "A − λI rank 0 ⇔ A = λI" is stated, and the construction recipe for H is given.
- The order helps. It motivates the later condition "n independent eigenvectors" before the factorisation appears.

**Goal 2 – Diagonalising A = SΛS⁻¹.**
- Eigenvectors as columns give AS = SΛ, and independence makes S invertible.
- Eigenvectors of distinct eigenvalues are independent (proof given, plus the induction). Diagonalisable is not the same as invertible.
- The example is A = [[6,1],[−12,−1]] with S, Λ and S⁻¹ given. A second example swaps the eigenvalues and shows a different matrix. A 3×3 example has a repeated eigenvalue with enough eigenvectors.
- Afterwards the learner can factor, reorder and rescale S, rebuild a matrix from eigenpairs, and decide diagonalisability by counting.
- The general method is stated in prose. The worked example starts from a given S and S⁻¹, so the full chain A → eigenvalues → eigenvectors → S⁻¹ is not shown in one example. It must be assembled from the prior-knowledge goals (characteristic equation, Gauss-Jordan). This is a small seam, not a gap.
- The order is good: goal 1 supplies the failure cases that goal 2 turns into a criterion.

**Goal 3 – Powers via diagonalisation.**
- Aᵏx = λᵏx. A⁻¹x = x/λ. Aᵏ = SΛᵏS⁻¹. Aᵏ → 0 iff all |λ| < 1, for diagonalisable A.
- Worked examples:
  - the closed form for Aᵏ and the (1,2) entry of A³;
  - A⁻¹ and ¼A;
  - ⅓A with a limit matrix SΛ∞S⁻¹;
  - B = [[2,1],[1,2]] with cB, boundary cases c = ±⅓.
- Afterwards the learner can compute powers, inverse eigenvalues, convergence and limit matrices. The step from example to method is explicit.
- The order is right: it needs S from goal 2, and it feeds goal 4.

**Goal 4 – Difference equations.**
- uₖ = Aᵏu₀. Decompose u₀ = Sc, so uₖ = Σ cᵢλᵢᵏxᵢ. The dominant eigenvalue gives the growth factor. A second-order recursion becomes [[a,b],[1,0]] with uₖ = (yₖ₊₁, yₖ).
- Worked examples:
  - y_{k+2} = 8y_{k+1} − 15yₖ in full, with the pure-mode start giving 3ᵏ;
  - y_{k+2} = −y_{k+1} + 6yₖ with a negative dominant eigenvalue;
  - the choice y₁ = 2 that kills a mode;
  - the equal-modulus caveat.
- Afterwards the learner can run the whole pipeline, including killing a mode by choosing the initial value. The method is explicit.
- Goal 4 comes last, as it should, because it uses goals 2 and 3 together.

## 2. My solution of the closing task

### Item 1

**R.** R = (1/13)[[5,−12],[12,5]] has columns (5,12)/13 and (−12,5)/13. These are perpendicular unit vectors, so R is a rotation. It is neither I nor −I, so the angle is not a multiple of π. Every nonzero vector is turned off its line, so there is **no real eigenvector**.

Check: trace 10/13, det (25+144)/169 = 1. Then λ² − (10/13)λ + 1 = (λ − 5/13)² + 144/169 > 0, so there is no real root.

**M_t = [[1,t],[9,7]].**
- Trace 8, det 7 − 9t, so λ² − 8λ + 7 − 9t = (λ−4)² − 9 − 9t.
- A double root needs 9 + 9t = 0, so **t = −1**.
- Then λ = 4 with **AV = 2**. Check: det = 16 = 4².
- M₋₁ − 4I = [[−3,−1],[9,3]]. Row 2 = −3·row 1, so the rank is 1.
- Nullspace: −3x − y = 0. The eigenvectors are s(1,−3) with s ≠ 0. Check: M(1,−3) = (4,−12).
- **GV = 1.**

**AV = GV = 2 with eigenvalue 4.** The matrix is 4I. It is the only one: GV = 2 means rank(A − 4I) = 0, so A = 4I.

**Eigenvalue 1, AV 2, GV 1, not triangular, not a multiple of I.**
- Take u = (1,1), v = (1,−1), so vᵀu = 0. Then N = uvᵀ = [[1,−1],[1,−1]] and H = I + N = [[2,−1],[1,0]].
- Trace 2, det 1, so (λ−1)².
- H − I = N has rank 1, so the eigenspace is the line through (1,1), and GV = 1. Check: H(1,1) = (1,1).
- Both off-diagonal entries are nonzero, so H is not triangular, and it is not a multiple of I.

**Comparison.**
- For R the characteristic polynomial has no real root, so there are no real eigenvalues and hence no eigenvectors.
- For M₋₁ the root 4 is real and double, but its eigenspace is only a line, so GV = 1 < AV = 2.
- Both fail to give two independent real eigenvectors, for different reasons.

### Item 2

**Diagonalising A = [[−3,−2],[15,8]].**
- Trace 5, det −24 + 30 = 6, so λ² − 5λ + 6 gives λ = 2 and λ = 3.
- λ = 2: A − 2I = [[−5,−2],[15,6]], so −5x − 2y = 0 and the eigenvector is (2,−5).
- λ = 3: A − 3I = [[−6,−2],[15,5]], so y = −3x and the eigenvector is (1,−3).
- **S = [[2,1],[−5,−3]], Λ = diag(2,3).**

Check without S⁻¹:
- A(2,−5) = (−6+10, 30−40) = (4,−10) = 2(2,−5).
- A(1,−3) = (−3+6, 15−24) = (3,−9) = 3(1,−3).

**Second S.** Swap the columns: S′ = [[1,2],[−3,−5]] with Λ′ = diag(3,2). Alternatively scale column 1 by 2: S″ = [[4,1],[−10,−3]] with Λ = diag(2,3).

**Matrix with (6,1) ↦ 1 and (4,1) ↦ 3.**
- S = [[6,4],[1,1]], det 2. Gauss-Jordan gives S⁻¹ = ½[[1,−4],[−1,6]].
- SΛ = [[6,12],[1,3]].
- B = SΛS⁻¹ = ½[[−6,48],[−2,14]] = **[[−3,24],[−1,7]]**.
- Check: B(6,1) = (−18+24, −6+7) = (6,1). B(4,1) = (−12+24, −4+7) = (12,3) = 3(4,1). Trace 4 = 1+3, det −21+24 = 3.

**Diagonalisability.**
- M₋₁ is **not** diagonalisable. It has only one independent eigenvector (GV 1 < AV 2), and diagonalisable means n independent eigenvectors.
- [[1,2],[3,1]] **is** diagonalisable over ℝ. Trace 2, det −5, so (λ−1)² = 6 and λ = 1 ± √6. These are two distinct real eigenvalues, so the eigenvectors are independent.

### Item 3

**A³ and A⁻¹.**
- A is invertible: det 6 ≠ 0, and 0 is not an eigenvalue.
- From Ax = λx we get A³x = λ³x and A⁻¹x = x/λ.
- A³ has eigenvalue 8 with (2,−5) and eigenvalue 27 with (1,−3).
- A⁻¹ has eigenvalue ½ with (2,−5) and eigenvalue ⅓ with (1,−3).
- These are all of them: a 2×2 matrix has two eigenvalues, and with distinct eigenvalues the eigenspaces are lines.

**Aᵏ.**
- S = [[2,1],[−5,−3]] has det −1. Gauss-Jordan gives S⁻¹ = [[3,1],[−5,−2]], and S S⁻¹ = I checks.
- Aᵏ = SΛᵏS⁻¹, with SΛᵏ = [[2·2ᵏ, 3ᵏ],[−5·2ᵏ, −3·3ᵏ]].
- This gives

  Aᵏ = [[6·2ᵏ − 5·3ᵏ, 2·2ᵏ − 2·3ᵏ],[−15·2ᵏ + 15·3ᵏ, −5·2ᵏ + 6·3ᵏ]], for k ≥ 0.

- k = 0 gives I. k = 1 gives A. For k = 2 the formula gives [[−21,−10],[75,34]], which agrees with A·A as a probe only.

**Entry (1,2) of A⁵.** 2·32 − 2·243 = 64 − 486 = **−422**. Probe: A²·A³ gives (−21)(−38) + (−10)(122) − … for row 1 times column 2, i.e. (−21,−10)·(−38,122) = 798 − 1220 = −422. This is a check only.

**(cA)ᵏ → 0.**
- cA = S(cΛ)S⁻¹ has eigenvalues 2c and 3c.
- The powers go to 0 iff |2c| < 1 and |3c| < 1, that is **|c| < ⅓**. This includes c = 0.
- At c = ±⅓ an eigenvalue of modulus 1 remains (3c = ±1), so there is no convergence to 0. For |c| > ⅓ the powers grow.

**c = ⅓.**
- The eigenvalues are ⅔ and 1.
- The (1,−3)-part (eigenvalue 3c = 1) stays unchanged.
- The (2,−5)-part (eigenvalue 2c = ⅔) decays like (⅔)ᵏ.
- Limit = S diag(0,1) S⁻¹ = [[0,1],[0,−3]]·[[3,1],[−5,−2]] = **[[−5,−2],[15,6]]**.
- Check with the closed form: the entries tend to −5, −2, 15, 6.

### Item 4

**System.** With uₖ = (y_{k+1}, yₖ), G = [[−3,18],[1,0]].

**Eigenvalues and eigenvectors.**
- λ² + 3λ − 18 = (λ−3)(λ+6).
- λ = 3 has x₁ = (3,1). Check: G(3,1) = (9,3).
- λ = −6 has x₂ = (−6,1). Check: G(−6,1) = (36,−6).

**Initial vector.** u₀ = (y₁,y₀) = (0,1).
- Solving c₁(3,1) + c₂(−6,1) = (0,1) gives c₁ = ⅔ and c₂ = ⅓.
- So u₀ = ⅔(3,1) + ⅓(−6,1).

**Formula.**
- uₖ = ⅔·3ᵏ(3,1) + ⅓(−6)ᵏ(−6,1).
- The second component gives **yₖ = (2·3ᵏ + (−6)ᵏ)/3**.
- Check: y₀ = 1, y₁ = 0, y₂ = (18+36)/3 = 18, y₃ = (54−216)/3 = −54.

**y₁₀.**
- y₁₀ = (2·3¹⁰ + 6¹⁰)/3 = (118098 + 60466176)/3 = **20194758**.
- Equivalently 2·3⁹ + 2¹⁰·3⁹ = 39366 + 20155392.

**Growth.**
- |−6| > 3 and the coefficient of the (−6)-mode is ⅓ ≠ 0.
- So |yₖ| grows by about **a factor 6** per step, with alternating sign.

**Pure growth at the same positive factor.**
- With y₀ = 1 and y₁ = s: c₁ = (s+6)/9 and c₂ = (3−s)/9.
- A constant factor r from the start means yₖ = rᵏ, so y₁ = r and y₂ = r².
- Inserting into the recurrence gives r² = −3r + 18, so r = 3 or r = −6.
- The positive factor is r = 3, so **y₁ = 3**. Then c₂ = 0, u₀ = (3,1) is the first eigenvector, and yₖ = 3ᵏ.
- The value s = −6 would also give a constant factor, but −6 is negative.

## 3. Gaps

I found no blocking gaps. The closing task can be done with the block's goals plus the listed prior knowledge. Minor points:

1. **Item 3, completeness of the eigenvector list for A³ and A⁻¹** (minor).
   - Goal 3 says that every eigenvector of A is an eigenvector of Aᵏ and that Aᵏ "can have more".
   - It never says how to exclude additional eigenvectors when the task asks for "the" eigenvalues and eigenvectors.
   - The learner can bridge this: A³ has two distinct eigenvalues 8 and 27, so two lines of eigenvectors. Likewise for A⁻¹.

2. **Item 4, "why only this value"** (minor).
   - Goal 4 teaches the forward direction (a start on one eigenvector gives a pure mode) and the example of killing a mode.
   - The converse, that a constant positive factor forces a single mode, is not taught.
   - It can be settled with school algebra (r² = −3r + 18), or from the dominance statement. A learner will probably manage.

3. **Item 2, S⁻¹ for a new 2×2 matrix** (minor, not a gap in availability).
   - No 2×2 inverse shortcut is listed. Gauss-Jordan is listed and suffices.
   - Goal 2's worked example provides S⁻¹ without showing how it was obtained.
   - Item 2 therefore needs a computation that the goal text does not model.

4. **Item 3, k = 0** (trivial).
   - The goal 3 derivation shows the telescoping product for k ≥ 1. The task asks for every k ≥ 0, so Λ⁰ = I and A⁰ = I are taken as convention. A learner can bridge this.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 25: Diagonalisierung, Potenzen und Differenzengleichungen (second step, with part B)

## 1. Comparison with the official solution

I compared my solution with the official one item by item and recomputed every number.

| Item | Mine | Official | Verdict |
|---|---|---|---|
| 1 R | no real eigenvector; (λ−5/13)²+144/169 | same | agree |
| 1 M_t | t=−1, λ=4, AV 2; M−4I rank 1; eigenvectors s(1,−3), s≠0; GV 1 | same | agree |
| 1 4I and uniqueness | rank(A−4I)=0 ⇒ A=4I | same | agree |
| 1 defective matrix | H=[[2,−1],[1,0]] (trace 2, det 1, H−I=N rank 1) | [[5,1],[−16,−3]] | both correct; the rubric admits "identity plus nilpotent rank one" |
| 2 diagonalisation | S=[[2,1],[−5,−3]], Λ=diag(2,3); checks A(2,−5)=(4,−10), A(1,−3)=(3,−9) | same | agree |
| 2 constructed matrix | [[−3,24],[−1,7]] (S⁻¹=½[[1,−4],[−1,6]]) | same | agree |
| 2 decisions | M₋₁ no; [[1,2],[3,1]] yes (1±√6) | same | agree |
| 3 A^k | [[6·2^k−5·3^k, 2·2^k−2·3^k],[−15·2^k+15·3^k, −5·2^k+6·3^k]]; S⁻¹=[[3,1],[−5,−2]], det S=−1 | same | agree |
| 3 entry, limit | −422; \|c\|<1/3; limit [[−5,−2],[15,6]] | same | agree |
| 4 | G=[[−3,18],[1,0]], eigenvalues 3 and −6, c=(2/3,1/3), y_k=(2·3^k+(−6)^k)/3, y₁₀=20194758, factor 6, y₁=3 | same | agree |

My own checks:
- A² from the formula is [[−21,−10],[75,34]], which equals A·A.
- (−21)(−38)+(−10)(122)=−422 matches the closed form.
- y₁₀: 2·3⁹+2¹⁰·3⁹=39366+20155392=20194758.
- The general-start coefficients c₁=(6+s)/9 and c₂=(3−s)/9 give y₁=3.

I found no mathematical error in the official solution, the scoring steps or the task text. The rubric points add up to 20. The sub-splits 1.5+0.5+1.5, 1.5+1.5+0.5, 1.5+2 and 1.5+1+1 each add up to 3.5.

My first answer has two small blemishes:
- The A⁵ probe line contains a dangling "− …".
- I never stated explicitly that the columns of S for A are independent. det S=−1 and SS⁻¹=I are in the script.

## 2. My grade with the rubric

| Step | Earned | Evidence |
|---|---|---|
| rot-none | 0.5 | columns perpendicular unit vectors, not ±I; (λ−5/13)²+144/169>0 |
| rep-algebraic | 0.25 | t=−1, λ=4, AV 2 |
| rep-geometric | 3.5 | 1.5 + 0.5 + 1.5 (all eigenvectors s(1,−3)) |
| rep-compare | 0.25 | |
| rep-construct | 0.5 | |
| diag-sl | 0.25 | |
| diag-check | 3.5 | both checks without S⁻¹; independence via distinct eigenvalues and det S=−1 |
| diag-other | 0.25 | |
| diag-build | 0.5 | |
| diag-decide | 0.5 | |
| pow-eigen | 0.25 | |
| pow-formula | 3.5 | |
| pow-entry | 0.25 | |
| pow-limit | 0.5 | |
| pow-steady | 0.5 | |
| de-system | 0.25 | |
| de-expand | 0.5 | |
| de-formula | 3.5 | |
| de-growth | 0.25 | |
| de-backward | 0.5 | |

The total is 20 of 20. A strict grader might refuse the 0.5 independence part of diag-check, which gives 19.5. Either way I pass (17 needed). A learner who followed the path and worked as I did would also pass.

## 3. Fair grading

### (a) Other correct methods

Alternatives I tested, with scores:

| Alternative | Steps affected | Total |
|---|---|---|
| H=SJS⁻¹ with S=[[1,0],[1,1]], giving [[0,1],[−1,2]] (trace 2, det 1, H−I rank 1) | rep-construct 0.5 | 20 |
| A^k=αI+βA, β=3^k−2^k, α=3·2^k−2·3^k, entry (1,2)=−2β | pow-formula, rubric says "gleichwertig" | 20 |
| Scalar y_k=α3^k+β(−6)^k with eigenvectors of G shown | de-formula, rubric allows | 20 |
| Eigenvectors found only through nullspaces, no separate check | diag-check, rubric says "über die beiden Nullräume" | 20 |

The first three are accepted as equivalent, although the path never teaches similarity transformations, projectors or an I/A-coefficient form. None of them is required.

I found no correct taught route that loses points. The one wording risk is the scalar route without eigenvectors of G: de-formula wants the terms "den Eigenrichtungen des gewählten Systems zugeordnet". A script giving only the eigenvalues 3 and −6 scores 19.5 under a lenient reading (only de-expand 0.5 lost) and 16.25 under a strict one. The task text ("Schreib u₀ als Linearkombination von Eigenvektoren von G") supports the strict reading, so this is not a defect.

### (b) Small errors

The ledgers use the full total minus the losses.

| Slip | Affected steps | Total |
|---|---|---|
| Sign slip in the eigenvector of M₋₁, (1,3) instead of (1,−3) | rep-geometric −0.5; diag-decide unaffected (it needs only "one line") | 19.5 |
| Sign slip in S⁻¹ for A, carried correctly into A^k, entry and limit | pow-formula S⁻¹ part 1.5→1.0; assembly 2.0, pow-entry 0.25 and pow-steady 0.5 earned as follow-through, because the slip does not simplify the later work | 19.5 |
| 6¹⁰ mis-evaluated in y₁₀ | de-formula −0.5 | 19.5 |
| Sign slip in S⁻¹ for the constructed matrix, giving [[−3,48],[−1,11]] | diag-build −0.5, which is the whole step | 19.5 |

Small slips therefore cost little. In 0.25- and 0.5-point steps "höchstens 0,5" can remove the whole step, and the rubric does not fix the amount (0.25 or 0.5). This does not affect pass or fail.

### (c) Omission of each indispensable performance

For each performance I scored the strongest script that omits its core and supplies every other result, including bare answers.

**two-obstructions** (declared ceiling 16.5)
- Script: it omits the geometric obstruction of M₋₁ (no eigenspace, no "M₋₁≠4I"). It still states "GV 1" bare, writes (M−4I)x=0, and gives the rotation, t=−1, 4I with uniqueness, H with both multiplicities, and everything else.
- Ledger:

| Block | Steps | Points |
|---|---|---|
| Item 1 | rot-none 0.5; rep-algebraic 0.25; rep-geometric 0.25 (Ansatz); rep-compare 0.25; rep-construct 0.5 | 1.75 |
| Item 2 | diag-sl 0.25; diag-check 3.5; diag-other 0.25; diag-build 0.5; diag-decide 0.25 (M₋₁ bare 0, second matrix 0.25) | 4.75 |
| Power group | | 5.0 |
| Difference-equation group | | 5.0 |

- Total 16.5, so the ceiling is attainable and correct.
- Check in the inverse direction: the evidence cited for partial credit (rotation, Ansatz, second matrix) does not establish the M₋₁ core. The two further GV=1 arguments (H's rank, and the rank-0 argument in rep-compare) concern other matrices.
- Variant omitting the rotation: rot-none 0, rep-geometric 0.25, diag-decide 0.5, giving 16.25. This is below the ceiling.

**checked-diagonalization** (declared ceiling 16.75)
- Script: bare S and Λ, with no nullspace work and no multiplication check, only SΛS⁻¹=A.
- Ledger: diag-check 0.25; everything else full. 20−3.5+0.25=16.75, attainable and correct.
- The inverse-direction check holds, because a verification via S⁻¹ shows no pairing.

**concrete-power-formula** (declared ceiling 16)
- Script: it has pow-eigen, a computed S⁻¹, |c|<1/3 and a bare limit matrix, but no general-k representation.
- Ledger: pow-eigen 0.25; the three joint steps capped at 0.25 (S⁻¹ goes to pow-formula); pow-limit 0.5. That is 1.0 of 5.0 in the power group, so 20−4.0=16.0.
- The ceiling is correct and attainable.

**power-formula-applications** (declared ceiling 16)
- Script: full formula and −422, the strict-inequality condition, a bare limit matrix, and no account of which part vanishes and which stays at c=1/3.
- Ledger: pow-steady 0 and the joint cap gives 0.25 for the three steps, so 20−4.25+0.25=16.0.
- The ceiling is attainable and correct, provided "Beleg in pow-limit" is read strictly (finding below).
- Check in the inverse direction: the strict inequality alone does not say which part remains. If a grader reads it as the boundary evidence, the same script scores 19.5.

**difference-equation-modes** (declared ceiling 16.75)
- Script: G, the decomposition u₀, growth factor 6, y₁=3 by substituting y_k=r^k, and y₁₀ independently by squaring G, with no mode development.
- Ledger: de-system 0.25; de-expand 0.5; de-formula 0.25 (Ansatz or independent y₁₀); de-growth 0.25; de-backward 0.5. That is 1.75 of 5.0, so 20−3.25=16.75.
- The ceiling is correct and attainable.

Every ceiling is below the pass mark 17. Each of the four goals has a performance whose omission fails:

| Goal | Performance |
|---|---|
| 1 | two-obstructions |
| 2 | checked-diagonalization |
| 3 | concrete-power-formula, power-formula-applications |
| 4 | difference-equation-modes |

No large step (the four blocks of 3.5) lacks a named performance.

I found two weaknesses in the rule design:
- **Coupling in the cap.** Omitting one boundary sentence cuts about 3.75 points (19.5 → 16.0).
- **Check by derivation.** The rubric lets the nullspace derivation count as the "Zuordnung prüfen", so the task's explicit check is not separately enforced.

## 4. Gaps again

Part B uses nothing that is neither taught nor listed. It uses:
- rank-0 ⇒ A=λI (goal 1);
- the distinct-eigenvalue independence statement (goal 2);
- the growth and dominance statement (goal 4);
- Gauss–Jordan (prior knowledge).

Revisions to my gap list:
1. **Gap 2 (converse in item 4)** is weaker than I said. The goal-4 example for y_{k+2}=−y_{k+1}+6y_k states "verschwindet … genau für y₁=2", which is the "only this value" form.
2. **Gap 1 (completeness of the eigenvector list for A³, A⁻¹).** The rubric (pow-eigen) does not grade completeness, so it has no scoring effect.
3. **Gap 3 (S⁻¹)** stays minor. Gauss–Jordan is prior knowledge, and the rubric awards the S⁻¹ points separately.
4. **k=0.** The telescoping derivation covers k≥1, and the task asks for k≥0.
5. **Methods named only in the rubric** (similarity transformation, projectors, I/A-coefficients) are not taught. They are only admitted as alternatives.

## 5. Cards

Both cards are correct and consistent with the path.
- **Card 1** states the diagonalisability criterion, distinct real eigenvalues suffice, and both obstructions.
- **Card 2** gives A^k=SΛ^kS⁻¹ and the mode formula with u₀=Σc_ix_i.

Part B states no release condition. Card 1 spans goals 1–2 and card 2 spans goals 3–4, so I cannot check deferral. Neither card uses material beyond those goals.

## Findings

- **listed (E)** · step `pow-steady` (joint cap in `pow-formula`) · "Auch ein Beleg in pow-limit zählt" does not say what must appear there. A script with the full A^k, −422, the strict condition |c|<1/3 and a bare limit matrix scores 16.0 if the c=1/3 account must be explicit, and about 19.5 if the strict inequality counts as boundary evidence. · Reason for the label: the step text asks "welcher Eigenanteil verschwindet und welcher bleibt", and the strict inequality does not say this, so a careful grader reads it strictly and reaches 16.0.
- **listed (E)** · step `diag-check` · A nullspace derivation of the eigenvectors counts as the required check "über die beiden Nullräume", so a script without a separate multiplication check still gets 3.5. The independence part (0.5) is awarded from distinct eigenvalues without an explicit statement. · Reason for the label: the pairing is demonstrated mathematically either way and the task's ban on S⁻¹ is respected, so no wrong score results.
- **listed (F)** · task item 3 / goal "Matrixpotenzen durch Diagonalisierung berechnen" · The convention A⁰=I (Λ⁰=I) for k=0 is unstated, because the taught telescoping derivation covers k≥1. · Reason for the label: the formula gives I at k=0, and a careful learner or grader takes the convention for granted.
- **note** · step `rep-geometric` (and task item 1) · The asked comparison needs no comparative sentence. The 1.5 "Vergleich" points are given on the same evidence as `rot-none` and the geometric multiplicity, by explicit rule. · Reason for the label: it is a wish about how points are distributed, and the evidence is still graded.
- **note** · steps `pow-formula`, `pow-entry`, `pow-steady` (joint cap) · One missing boundary explanation takes about 3.75 points from a script with a correct formula and entry (19.5 → 16.0). · Reason for the label: this is the declared design of the indispensable performance, and the ceilings are correct and below 17.
- **note** · steps `diag-build`, `diag-sl` and similar · "Höchstens 0,5" for a small slip can remove a whole 0.25- or 0.5-point step, and the amount is left to the grader. · Reason for the label: it has no effect on pass or fail.
- **note** · general · The rubric admits methods the path does not teach (similarity transformation, projectors, I/A-coefficients) as equivalent alternatives only. My gap 2 (converse "only this value" in item 4) is largely covered by the goal-4 example "genau für y₁=2", and the A³/A⁻¹ completeness gap is not graded. · Reason for the label: no learner is required to use these, and the gap list is only revised.
- **note** · cards · Both cards are correct and consistent. Part B shows no release condition, so deferral cannot be checked. · Reason for the label: no defect is visible.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (matrices without enough real eigenvectors).** The two statements match in the rotation criterion (angle not an integer multiple of π, no real root), the definitions of algebraic and geometric multiplicity, and the rank-0 condition for A = λI.
- Rotation Q = (1/5)[[3,−4],[4,3]]: characteristic polynomial (λ−3/5)²+16/25 in both editions.
- A = [[5,−9],[1,−1]]: trace 4, det 4, A−2I has rank 1, line through (3,1) in both.
- Counterexample: u=(1,2), v=(−2,1), N rows (−2,1),(−4,2), H=5I+N rows (3,1),(−4,7). Trace 10 and det 21+4=25 hold in both, and the eigenline x₂=2x₁ is the same.
- Image and comic: H=[[4,−1],[1,2]] has trace 6, det 9, line (1,1); T=[[−2,5],[0,−2]] has rank(T+2I)=1, GM 1. Identical in both.
- Lecture timestamps are identical.

**Goal 2 (diagonalization).** The formulas AS=SΛ and A=SΛS⁻¹ and the independence proof by induction agree.
- S=[[1,1],[−3,−4]], Λ=diag(3,2), S⁻¹=[[4,1],[−3,−1]] in both.
- The swapped-eigenvalue product is [[−1,−1],[12,6]] in both. I recomputed it: row 1 is 2·4+3·(−3)=−1 and 2−3=−1, row 2 is 12 and 6.
- The 3×3 example with rows (2,0,3),(0,2,−3),(0,0,−1) has eigenspace z=0 for 2 and (−1,1,1) for −1 in both. Columns (1,1,0),(0,1,0),(−1,1,1) match.
- Comic: A=[[4,2],[3,−1]], S, Λ=diag(5,−2), AS=[[10,−2],[5,6]], ΛS=[[10,5],[−2,6]], S⁻¹=(1/7)[[3,1],[1,−2]], P, H, and B with S=[[3,1],[1,2]], Λ=diag(0,4) agree in both editions.

**Goal 3 (matrix powers).** A^k entries, entry (1,2) of A³ = 19, A⁻¹ eigenvalues 1/3 and 1/2, ¼A eigenvalues ¾ and ½, and the limit [[4,1],[−12,−3]] of (⅓A)^k are identical in both.
- B=[[2,1],[1,2]]: B^k diagonal (3^k+1)/2, off-diagonal (3^k−1)/2, condition |c|<1/3, limit entries 1/2, sign alternation at c=−1/3. Same in both.
- Comic: A⁴=[[31,−15],[30,−14]] (recomputed from eigenvalues 16 and 1), C=A/3, and D with eigenvalues −1/2 and 1/4 (D³: −1/8, 1/64; D⁻¹: −2, 4) are the same in both.

**Goal 4 (difference equations).** The formulas, strict-dominance condition, and y_k=(5^k−3^k)/2 with values 8, 49, 272 are identical.
- (3,1) gives 3^k in both.
- y_{k+2}=−y_{k+1}+6y_k: weights 1/5 and 4/5, y₁=2 kills the second mode, y_{k+2}=4y_k case. Same in both.
- Comic: y_{k+2}=3y_{k+1}+4y_k, y_k=4^k−(−1)^k (0, 5, 15, 65), and the start (2,3) with c₁=c₂=1, y₂=17. Same in both.

**Prior knowledge (47 items).** I compared every worked number in both editions and found no difference. Items checked include:
- the parameter examples (s=−2, h=3, h=2, t=−1/2, k=−3, h=7/2, b=3);
- the L/E products with −7 and U₁;
- permutation orders 3,1,4,2 and the count 6;
- det −126, −24, −4(h−2) and 16;
- the D_n recursion;
- all eigenvector examples.

**Closing task items 1–4.** Matrices R, M_t, A and the recursion y₀=1, y₁=0, y_{k+2}=−3y_{k+1}+18y_k (y₂=18, y₃=−54) are identical. The questions asked agree in every part:
- the no-S⁻¹ check;
- the second eigenvector matrix;
- the construction for eigenvalues 1 and 3;
- the boundary c;
- y₁.

The grading paragraph (0.5-point slip, carry-forward, maintained error) agrees.

**Model solution.** Every number was recomputed and agrees in both editions:
- t=−1 and λ=4;
- (1,−3) and (1,−4);
- λ=2 and 3, eigenvectors (2,−5) and (1,−3);
- S₂⁻¹ and the product rows (−3,24),(−1,7);
- S⁻¹=[[3,1],[−5,−2]];
- entry −422;
- limit [[−5,−2],[15,6]];
- G=[[−3,18],[1,0]], eigenvalues 3 and −6, coefficients 2/3 and 1/3;
- y₁₀=(2·59049+60466176)/3=20194758;
- y₁=3.

**Scoring steps (partial-credit ceilings checked).**
- rot-none: 0.25+0.25 = 0.5 in both.
- rep-geometric: 1.5+0.5+1.5 = 3.5 in both, with the same 0.25 fallback.
- diag-check: 1.5+1.5+0.5 = 3.5 in both, with the same 0.25 fallback including the k=1 check.
- pow-formula: 1.5+2 = 3.5 in both. The joint cap across pow-formula, pow-entry and pow-steady is 0.25 in both.
- de-formula: 1.5+1+1 = 3.5 in both, with the same 0.25 fallback.
- diag-decide: 0.25 each, and a bare decision earns 0, in both.
- pow-steady: 0.25+0.25 in both.
- The remaining steps agree in value.
- The sum is 20 in both, and the pass mark is 17 in both.

**Indispensable performances.**
- Ceilings are 16.5, 16.75, 16, 16 and 16.75 in both editions.
- Each equals 20 minus the omitted steps plus the partial points: 20−4.5+1, 20−3.5+0.25, 20−4.25+0.25, the same again, and 20−3.5+0.25.
- Every ceiling is below the pass mark in both.

**Cards.** Card 2 matches. Card 1 matches in substance. The English back drops "algebraic" and "real" in the repeated-eigenvalue sentence, but the front already fixes real matrices over the reals, so I treat this as wording only.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:8730e1f522f73be8950c719498e4e12873eed2c8f86838d53ba12f793f9196b2`, priorKnowledgeSha256 `sha256:7a2239d965afc2449b6ca4fc989d901238583bf602e227c4e251c38046efd689`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
