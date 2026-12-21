# Reading of the path · Teil II verbinden

| | |
|---|---|
| Block | Teil II verbinden (`8e630992-f976-5d0e-9b9a-25a1b98e60a8`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:eb644a644ee29678c0ba9febb93d83955c63f6620aa4eb0c4e16394f90b2fdcb` |
| priorKnowledgeSha256 | `sha256:afb5d7db9dafd8e3e7e2ffc4ca2f1873cc84af976e01081da50772018b5427fe` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of the block "Teil II verbinden" (block 26)

## 1. The path

**Goal 1: eigenvalues of projections and reflections from P² = P.**
- **Teaches.** The argument λx = Px = P²x = λ²x gives λ ∈ {0, 1} for any P with P² = P.
  - For an orthogonal projection onto S (dimension k), the eigenvalue-1 eigenvectors are exactly the nonzero vectors of S, and the eigenvalue-0 eigenvectors exactly those of S⊥.
  - Bases of S and S⊥ give n independent vectors, so P = SΛS⁻¹ and det(P − λI) = (1 − λ)^k(−λ)^(n−k).
  - Trace is k, and det P = 0 unless P = I; there is also a basis-free argument using e = b − Pb.
  - For M = aP + bI the eigenvalues are a + b (k times) and b (n − k times), and det M = (a + b)^k b^(n−k).
  - M is symmetric, M² = (a² + 2ab)P + b²I, and M is orthogonal iff M² = I.
  - For H = 2P − I, det H = (−1)^(n−k).
- **Carrying example.** The 3×3 projection with denominator 11 supplies the eigenvectors without a determinant. It also gives H, I + P, its powers and its inverse I − ½P.
- **Step to the general method.** The general argument comes first and the example confirms it, so the step is explicit.
  - For the inverse of M, the card gives only a recipe ("Ansatz cP + dI, compare with I") or division on each eigenspace.
  - The "orthogonal pairs (a, b)" question is not derived on the card. M² and the ±1 eigenvalues are given, so the learner must do the "only if" step.
- **Afterwards.** The learner can state eigenvalues, multiplicities, trace and determinant, and treat polynomials in P (powers, inverses, reflections).
- **Load.** The card also contains oblique projections and a "measure the rank" paragraph, so it is very dense.

**Goal 2: determinant families via recursion and eigenvalues.**
- **Teaches.** For the family with d on the diagonal, b above and c below, expansion along the first row gives D_n = dD_(n−1) − bc·D_(n−2) for n ≥ 3.
  - The submatrix of the entry b has first column (c, 0, …, 0), which gives D_(n−2).
  - Next come D_1 = d, D_2 = d² − bc, and u_(n+1) = Au_n with A = [[d, −bc], [1, 0]].
  - The characteristic equation is λ² − dλ + bc = 0, with eigenvectors (λ, 1).
  - Decomposing u_1 gives D_n = αλ₁^(n−1) + βλ₂^(n−1), and the dominant eigenvalue with nonzero coefficient gives the growth.
  - Changing only the corner keeps the recursion (expansion along the last row) and changes only D_1, D_2.
- **Carrying example.** The (1, 3, −2) family and the corner-3 variant. A t/p measurement example is added.
- **Step to the general method.** The general derivation uses symbols and comes first, so the step is explicit.
  - Specialising to b = 1, c = parameter is immediate.
  - The corner change is described in prose and numerically, not with a symbolic x.
  - "Which parameter gives a prescribed growth" is modelled only indirectly, by the t/p example and the warning about coefficients.

**Goal 3: areas and volumes from Gram-Schmidt lengths.**
- **Teaches.** The lengths ‖A‖, ‖B‖, ‖C‖ are base, height and height over the plane.
  - Area = ‖A‖‖B‖ and volume = ‖A‖‖B‖‖C‖.
  - In A = QR these are the diagonal entries of R, so |det A| = r₁₁r₂₂⋯.
  - For a 3×2 matrix, det(AᵀA) = (r₁₁r₂₂)² is the squared area.
  - A backward example (parameter s) and a normal-vector route for C are included.
- **Carrying example.** a = (3, 0, 4), b = (3, 1, 4), c = (4, 2, −3), with AᵀA, R and det = −25.
- **Step to the general method.** The general reasoning precedes the example, so the step is explicit.

**Order.**
- The goals are mutually independent; none uses another. The order matches the three task parts, so it neither helps nor hurts.
- Every prior-knowledge item used at each step is in the list.
- The unifying question is served only implicitly: each goal links determinants, eigenvalues or projections in its own way.

## 2. My solution

### Task 1 (P is the projection onto S in R⁴, k = 2, n = 4)

**Possible eigenvalues.** If Px = λx with x ≠ 0, then λx = Px = P²x = λ²x. So λ(λ − 1) = 0 and λ ∈ {0, 1}.

**Link to the plane and its complement.**
- Pv = v for v in S gives eigenvalue 1.
- Pv = 0 for v in S⊥ gives eigenvalue 0.

**Four eigenvectors.**
- s₁ = (1, 0, 1, 1) and s₂ = (0, 1, 2, −1) are independent (neither is a multiple of the other). Both have λ = 1.
- S⊥ is the null space of the matrix with rows s₁ and s₂. The equations are x₁ + x₃ + x₄ = 0 and x₂ + 2x₃ − x₄ = 0, so x₁ = −x₃ − x₄ and x₂ = −2x₃ + x₄.
- Basis vectors: t₁ = (−1, −2, 1, 0) and t₂ = (−1, 1, 0, 1), both with λ = 0.
- Checks: t₁·s₁ = −1 + 1 = 0, t₁·s₂ = −2 + 2 = 0, t₂·s₁ = −1 + 1 = 0, t₂·s₂ = 1 − 1 = 0.
- dim S = 2 and dim S⊥ = 4 − 2 = 2, and bases of S and S⊥ together give 4 independent vectors.

**Each eigenvalue exactly twice.**
- The eigenvalue-1 eigenvectors are exactly the nonzero vectors of S (dimension 2).
- The eigenvalue-0 eigenvectors are exactly the nonzero vectors of S⊥ (dimension 2).
- Equivalently, P = SΛS⁻¹ gives det(P − λI) = (1 − λ)²λ².

**Trace and determinant.** tr P = 1 + 1 + 0 + 0 = 2 and det P = 0.

**Why det P = 0 for every orthogonal projection except I.**
- If P ≠ I, some b has Pb ≠ b. Then e = b − Pb ≠ 0 and Pe = Pb − P²b = 0.
- So P has a nonzero null vector and is singular.
- Equivalently, the eigenvalue 0 occurs, because S⊥ ≠ {0}.

**Invertibility of M = aP + bI.**
- The eigenvalues are a + b (twice) and b (twice), so det M = (a + b)²b².
- M is invertible iff b ≠ 0 and a + b ≠ 0.

**Inverse.**
- (aP + bI)(cP + dI) = (ac + ad + bc)P + bd·I.
- This equals I when bd = 1 and c(a + b) = −ad. So d = 1/b and c = −a/(b(a + b)).
- M⁻¹ = −a/(b(a + b))·P + (1/b)·I.
- Check on the eigenspaces: on S, −a/(b(a + b)) + 1/b = 1/(a + b); on S⊥, 1/b.
- Check with P² = P: (aP + bI)(cP + dI) = (ac + ad + bc)P + bd·I = 0·P + I.

**Orthogonal M with a ≠ 0.**
- M is symmetric, so MᵀM = M², and M is orthogonal iff M² = I.
- M² = (a² + 2ab)P + b²I, and both eigenvalues occur (0 < k < n).
- On S this gives (a + b)² = 1; on S⊥ it gives b² = 1.
- Since a ≠ 0, a + b ≠ b, so a + b = −b and a = −2b with b = ±1.
- The pairs are (a, b) = (2, −1) and (−2, 1).
- Conversely, both have M symmetric with M² = I.
- Equivalently, an orthogonal matrix preserves length, so its real eigenvalues are ±1, and two different eigenvalues must be 1 and −1.

**The pair with a > 0.** M = H = 2P − I.
- It fixes every vector of S (eigenvalue 1) and reverses every vector of S⊥ (eigenvalue −1).
- Here det H = 1²·(−1)² = 1.

**General k in R⁴.**
- The eigenvalues are 1 (k times) and −1 (4 − k times), so det H = (−1)^(4−k).
- This equals −1 iff 4 − k is odd, i.e. k ∈ {1, 3}.

### Task 2

**Recursion.** T_n has 4 on the diagonal, 1 above and 3 below.
- Expand along row 1.
- The entry 4 at (1, 1) has submatrix T_(n−1), so its cofactor is +D_(n−1).
- The entry 1 at (1, 2) has cofactor −det M₁₂. Here M₁₂ is rows 2..n and columns 1, 3, …, n.
- Its first column is (3, 0, …, 0)ᵀ. Expanding along it leaves rows 3..n and columns 3..n, which is T_(n−2). So det M₁₂ = 3D_(n−2).
- Therefore D_n = 4D_(n−1) − 3D_(n−2) for n ≥ 3 (n − 2 ≥ 1 is needed).

**Start values.** D_1 = 4 and D_2 = 16 − 3 = 13.

**System.** With u_n = (D_(n+1), D_n), A = [[4, −3], [1, 0]] and u_1 = (13, 4).
- The characteristic equation is λ² − 4λ + 3 = 0, so λ = 3 or 1.
- The eigenvectors are (3, 1) and (1, 1).
- Solving (13, 4) = α(3, 1) + β(1, 1): 3α + β = 13 and α + β = 4, so α = 9/2 and β = −1/2.
- D_n = (9/2)·3^(n−1) − 1/2 = (3^(n+1) − 1)/2.

**Checks.**
- D_1 = (9 − 1)/2 = 4 and D_2 = (27 − 1)/2 = 13.
- D_3 = (81 − 1)/2 = 40. Direct: 4(16 − 3) − 1·(12) = 52 − 12 = 40.
- D_4 = (243 − 1)/2 = 121. Recursion: 4·40 − 3·13 = 160 − 39 = 121.

**Growth.** The factor is about 3, because 3 > 1 in absolute value and the coefficient 9/2 ≠ 0. For example 121/40 ≈ 3.03.

**Family with c below the diagonal.**
- E_n = 4E_(n−1) − cE_(n−2) and A_c = [[4, −c], [1, 0]].
- The eigenvalues are 2 ± √(4 − c), so two distinct real eigenvalues need c < 4.
- Growth factor 5 means the dominant eigenvalue (nonzero coefficient) is 5, so 25 − 20 + c = 0 and c = −5.
- The eigenvalues are then 5 and −1 (sum 4, product −5).

**Why no other c.**
- A dominant eigenvalue of −5 would need c = −45, but then the eigenvalues are 9 and −5. The dominant one is 9, so the ratio tends to 9, not 5.
- Coefficient check at c = −45: u_1 = (61, 4) = α(9, 1) + β(−5, 1) gives α + β = 4 and 9α − 5β = 61, so α = 81/14 ≠ 0.
- An eigenvalue 5 that is not dominant is impossible, since the other eigenvalue would be −1 (c = −5) with |−1| < 5.
- Two distinct real eigenvalues cannot have equal magnitude, because their sum is 4 ≠ 0.

**Coefficient for c = −5.** u_1 = (21, 4) = α(5, 1) + β(−1, 1), so α + β = 4 and 5α − β = 21. This gives α = 25/6 ≠ 0 and β = −1/6.
- Then E_n = (5^(n+1) + (−1)^n)/6.
- Checks: E_1 = (25 − 1)/6 = 4 and E_2 = (125 + 1)/6 = 21 = 16 + 5.

**Corner x (c = 3).**
- Expand U_n along the last row. The entry 4 has cofactor U_(n−1).
- The entry 3 at (n, n − 1) has sign −1, and its submatrix has last column (0, …, 0, 1)ᵀ. This leaves U_(n−2).
- So U_n = 4U_(n−1) − 3U_(n−2) for n ≥ 3.
- U_1 = x and U_2 = 4x − 3.

**Closed formula.**
- (4x − 3, x) = α(3, 1) + β(1, 1) gives 3α + β = 4x − 3 and α + β = x.
- So α = 3(x − 1)/2 and β = (3 − x)/2.
- U_n = α·3^(n−1) + β = ((x − 1)3^n + 3 − x)/2 = (x − 1)(3^n − 1)/2 + 1.
- Checks: U_1 = x, U_2 = 4x − 3, U_3 = 13x − 12 (= 4(4x − 3) − 3x), and x = 4 gives (3^(n+1) − 1)/2.

**Alternative route.** Expanding along the first row gives U_n = xD_(n−1) − 3D_(n−2), with D_0 = 1 for n = 2.
- This is ((x − 1)3^n + 3 − x)/2, the same formula.
- It is allowed because the remaining submatrices are T_(n−1) and T_(n−2).

**Boundedness.**
- The 3-mode coefficient 3(x − 1)/2 vanishes iff x = 1, which is the only bounded case.
- Then U_n = 1 for all n, since (1, 1) is the eigenvector for λ = 1.
- Check: [[1, 1, 0], [3, 4, 1], [0, 3, 4]] has det 13 − 12 = 1.
- For every other x, |U_n| grows by a factor of about 3 per step, because the dominant eigenvalue 3 has a nonzero coefficient.

### Task 3 (a = (1, 2, 0), b = (3, 1, 6))

**Gram-Schmidt step.**
- aᵀa = 5 and aᵀb = 3 + 2 = 5.
- B = b − (5/5)a = (2, −1, 6), and aᵀB = 2 − 2 = 0.
- ‖B‖² = 4 + 1 + 36 = 41, so ‖B‖ = √41. Also ‖a‖ = √5.

**Area.** ‖a‖‖B‖ = √205.
- Geometrically, ‖B‖ is the distance from the tip of b to the line through a. This is the height over the base a, and area = base × height.

**Gram determinant.**
- bᵀb = 46 and GᵀG = [[5, 5], [5, 46]], so det = 230 − 25 = 205.
- With G = QR and QᵀQ = I, GᵀG = RᵀR and det(GᵀG) = (r₁₁r₂₂)² = (√5·√41)² = 205.
- So this is the squared area of the parallelogram, even though G has no determinant.

**The values z.**
- b_z = (3, 1, z) has aᵀb_z = 5, so B_z = (2, −1, z) and area² = 5(5 + z²).
- Setting 5(5 + z²) = 205 gives z² = 36, so z = 6 or z = −6.
- Check: det(GᵀG) = 5(10 + z²) − 25 = 25 + 5z².
- Reason: the component along a is the same for all z, and only z² enters the perpendicular part.

**Third edge c = (0, 0, 1).**
- aᵀc = 0 and Bᵀc = 6.
- C = c − (6/41)B = (−12, 6, 5)/41.
- Checks: A·C = (−12 + 12)/41 = 0 and B·C = (−24 − 6 + 30)/41 = 0.
- ‖C‖² = 205/1681 = 5/41.

**Volume.** √5·√41·√(5/41) = √25 = 5.
- Geometrically, ‖C‖ is the distance from the tip of c to the plane through a and b. Volume = base area × height.

**Alternative for C (normal vector).**
- Solve x + 2y = 0 and 3x + y + 6z = 0. A solution is n = (−12, 6, 5).
- C = (nᵀc/nᵀn)n = (5/205)n = n/41, the same vector.

**Determinant check.**
- K has columns a, b, c, with rows (1, 3, 0), (2, 1, 0), (0, 6, 1).
- det K = 1·(1·1) − 3·(2·1) = −5, so |det K| = 5.

**Why the product of lengths equals |det K|.**
- K = QR with r₁₁ = √5, r₂₂ = √41 and r₃₃ = √(5/41). The other entries are r₁₂ = √5, r₁₃ = 0 and r₂₃ = 6/√41.
- det R = r₁₁r₂₂r₃₃ = 5 and det Q = ±1, so |det K| = 5.
- Here det K = −5 and det R > 0, so det Q = −1.
- Check: det(KᵀK) = 25.

**Where I would naturally use another method.**
- For P itself I would compute A(AᵀA)⁻¹Aᵀ, but the task forbids this; the path teaches the basis-free route.
- For C I might use a cross product, which the path does not teach. The two-orthogonality-equations route is taught and equivalent.
- For D_n and U_n I might solve the characteristic roots of the scalar recursion directly. The path's matrix route is equivalent.

## 3. Gaps

I found no blocking gap. Everything the closing task needs is taught in the block, listed as prior knowledge, or school mathematics. Minor points a learner must bridge:

1. **Task 1, orthogonal pairs (a, b).**
   - Goal 1 gives M², "orthogonal iff M² = I" and "eigenvalues ±1", but not the "only if" step that fixes the pairs.
   - The learner has to compare coefficients, which needs P and I to be independent, or use the eigenvalue argument, which needs both eigenvalues to occur. Both are easy from the card. **Minor.**

2. **Task 1, M⁻¹ for general (a, b).**
   - The card gives only the recipe (Ansatz, then compare with I) and a worked case with a = b = 1.
   - Solving for c and d with the conditions b ≠ 0 and a + b ≠ 0 is left to the learner. **Minor.**

3. **Task 2, "which c gives growth 5".**
   - The exclusion of other c is not modelled anywhere on the card. It needs the c = −45 case and the coefficient of the dominant mode for general c.
   - The card has only the t/p measurement example and the warning about coefficients.
   - The nonzero coefficient is easy to check, but the full argument has to be assembled by the learner. **Minor.**

4. **Task 2, closed formula for U_n with symbolic x.**
   - The card decomposes only numeric start vectors.
   - Solving the 2×2 system with the parameter x is a small extension.
   - The n = 2 case on the first-row route needs D_0 = 1. That convention appears in goal 2's t/p example and in the cofactor prior goal, so it is available. **Minor.**

## Call 2 · part A, the answer of call 1 and part B

# Independent review of block 26 "Teil II verbinden", part B

## 1. Comparison of my first solution with the official one

I rechecked every intermediate claim in my first answer. They are all correct, and every final value matches the official solution.

**Task 1**
- **Eigenvalues:** 0 and 1, from λx = P²x = λ²x.
- **Eigenvectors:** s₁, s₂ for λ = 1, and w₁ = (−1,−2,1,0), w₂ = (−1,1,0,1) for λ = 0. The four vectors are independent.
- **Multiplicities, trace, determinant:** each eigenvalue occurs twice, tr P = 2, and det P = 0. The singularity argument via e = b − Pb is the same.
- **M = aP + bI:** det M = (a+b)²b², so M is invertible iff b ≠ 0 and a+b ≠ 0.
- **Inverse:** M⁻¹ = (1/b)I − a/(b(a+b))·P. The product check gives the P-coefficient a/b − a²/(b(a+b)) − a/(a+b) = 0.
- **Orthogonal M:** b² = 1 and a²+2ab = 0, so (a,b) = (2,−1) or (−2,1). The official route uses eigenvectors and mine uses the eigenvalue signs. Both are valid.
- **Reflection (a > 0):** it fixes S and reverses S⊥, det = 1, and det = (−1)^{4−k} = −1 exactly for k ∈ {1,3}.

**Task 2**
- **D_n:** D_n = 4D_{n−1} − 3D_{n−2}, D₁ = 4, D₂ = 13, A = [[4,−3],[1,0]], λ = 3 and 1, D_n = (3^{n+1}−1)/2, D₃ = 40, D₄ = 121, growth factor 3.
- **c-family:** A_c has real distinct eigenvalues iff c < 4. Growth factor 5 forces c = −5, with E_n = (5^{n+1}+(−1)^n)/6 (E₃ = 104, which I verified).
- **Exclusion of other c:** the official solution proves α = r²/(r−s) > 0 for every c < 4. I verified the identity 16−c−4s = r² using r+s = 4 and rs = c. I only treated the candidates c = −5 and c = −45. That is enough, because a growth factor of 5 needs an eigenvalue ±5 with nonzero coefficient. The official argument is more general, and neither is wrong.
- **U_n:** U_n = 4U_{n−1} − 3U_{n−2}, U₂ = 4x − 3, U_n = ((x−1)3^n + 3 − x)/2. It is bounded iff x = 1, where U_n = 1. Otherwise it grows by about 3 per step. My first-row route U_n = xD_{n−1} − 3D_{n−2} gives the same formula.

**Task 3**
- **Gram-Schmidt step:** B = (2,−1,6), ‖B‖ = √41, area √205, det GᵀG = 205, z = ±6.
- **Third edge:** C = (−12,6,5)/41, ‖C‖² = 5/41, volume 5, det K = −5.
- **Official vs mine:** identical, including the normal-vector route.

**Who is right:** there is no divergence. I found no mathematical error in the official solution or in any scoring step. The one text-level inconsistency is listed in the findings.

## 2. My grade

| Part | Steps | Points |
|---|---|---|
| Task 1 | `proj-eigen` 3.5, `proj-vectors` 0.25, `proj-count` 0.25, `proj-singular` 0.25, `proj-inverse` 1.25, `proj-orthogonal` 1.25, `proj-reflection` 1 | 7.75 |
| Task 2 | `rec-cofactor` 0.25, `rec-minor` 0.25, `rec-solve` 0.5, `rec-growth` 0.25, `rec-backward` 0.5, `rec-corner` 0.5, `rec-corner-split` 3.5, `rec-corner-growth` 0.25 | 6.0 |
| Task 3 | `vol-area` 0.5, `vol-gram` 1.5, `vol-backward` 0.25, `vol-height` 1.75, `vol-qr` 2.25 | 6.25 |
| **Total** | 7.75 + 6.0 + 6.25 | **20 / 20** |

- Both QR links are present: GᵀG = RᵀR for the area, and det Q = ±1 with det R = r₁₁r₂₂r₃₃ for K.
- The C construction, the −5 check and the length product √5·√41·√(5/41) = 5 are all given.
- The learner who followed the path and worked as I did passes (20 ≥ 17).

## 3. Fair grading

### (a) Other correct methods

These are accepted as written:
- the minimal-polynomial argument for the eigenvalues,
- the Ansatz cP + dI for the inverse,
- the length-preservation route for the orthogonal pairs,
- the normal-vector route for C,
- the U₀ = 1 start,
- and the first-row route U_n = xD_{n−1} − 3D_{n−2}.

Required methods are enforced, not merely convenient ones:
- Eigenvalues "allein aus P² = P".
- No entries of P.
- The matrix A for D_n.
- The Gram-Schmidt step and G = QR for the area.

Possible penalties for correct work are in findings 3, 4 and 7.

### (b) Small slips

A slip costs at most 0.5 in its own step, and at most the step weight where the weight is 0.25. Follow-on work is graded with the learner's own value, and the shared caps are not triggered. Details are in the ledgers below.

### (c) Omission ledgers per performance

All other items are correct in each script. The non-performance remainder is 16.5 for `proj-eigen`, and 13.75 outside Task 3.

**`idempotent-eigenvalues` (`proj-eigen`)**
- *Omission script:*
  - It states "0 and 1" as a bare result.
  - It justifies Pv = v on S and Pv = 0 on S⊥.
  - Everything else is perfect.
  - Ledger: `proj-eigen` 0.25 (the cap "Herleitung fehlt") + 16.5 = **16.75**.
  - This equals the declared ceiling and is below 17.
  - The assignment evidence does not supply the λ² = λ derivation.
- *Alternative:* the minimal-polynomial route earns 3.5, total 20.
- *Slip:* w₁ is written as (−1,2,1,0), which is not orthogonal to s₂.
  - `proj-vectors` 0 (the vector is outside the eigenspace), so 19.75.
  - The four vectors stay independent, so `proj-count` keeps its 0.25.
  - Finding 1 covers the possible extra charge in `proj-eigen`.

**`combinations-of-p-and-i` (`proj-inverse`, `proj-orthogonal`, `proj-reflection`)**
- *Omission script:*
  - It gives bare inverse, pairs, determinant and k.
  - It justifies only the invertibility condition from the eigenvalues a+b and b.
  - Ledger: `proj-inverse` 0.25, `proj-orthogonal` 0, `proj-reflection` 0 under the shared cap.
  - 4.25 + 6.0 + 6.25 + 3.5 (`proj-eigen`) = 20 − 3.5 + 0.25 = **16.75**.
  - Only a justified condition earns the 0.25, and it shows the spectral transfer, not the three downstream constructions.
  - A script with the first-sentence P-entries route, or a bare answer without justification, earns less.
- *Alternative:* Ansatz plus length preservation gives 1.25 + 1.25 + 1 = 3.5, total 20 (19.75 under finding 4).
- *Slip:* the denominator of c is written as −a/(a+b) and the check is skipped.
  - `proj-inverse` 1.25 − 0.5 = 0.75, so 19.5.
  - No cap is triggered.

**`corner-family-spectral-solution` (`rec-corner`, `rec-corner-split`, `rec-corner-growth`)**
- *Omission script:*
  - The recursion is asserted "analogously" without minors.
  - U₂ is correct, and the spectral solution and growth argument are fully correct.
  - Ledger: the three steps are capped together at 0.25, so 15.75 + 0.25 = **16.0**.
  - Its correct spectral work earns nothing under the cap, so the ceiling is not overstated.
- *Alternative:* modes 3^n and 1 with U₀ = 1, or the first-row route plus the last-row recursion, gives 0.5 + 3.5 + 0.25 = 4.25, total 20.
- *Slip:* U₂ is written as 4x − 2.
  - `rec-corner` loses 0.25–0.5.
  - `rec-corner-split` and `rec-corner-growth` are graded with the own start vector (bounded at x = 2/3).
  - The total is 19.5–19.75.

**`corner-family-recursion-to-growth` (same three steps)**
- *Omission script:*
  - The last-row recursion is derived correctly and U₂ is correct.
  - The closed formula is a pattern guess and the growth claim is bare.
  - Individually that would be 0.5 + ≤0.25 + 0, but the shared cap gives 0.25.
  - Total **16.0**, the declared ceiling.
- *Alternative:* the same as above, full 20.
- *Slip:* "2α = 3x−3" is written "3x+3", so α = 3(x+1)/2.
  - `rec-corner-split` loses 0.5, with consequential work credited.
  - `rec-corner-growth` is graded with the own formula, with boundedness at x = −1.
  - Total 19.5.

**`third-height-and-qr-check` (`vol-height`, `vol-qr`)**
- *Omission script:*
  - It has the area, the Gram determinant with both QR links given generally, and z = ±6.
  - There is no C construction.
  - The volume 5 comes from det K = −5 with base × height.
  - Ledger: `vol-area` 0.5, `vol-gram` 1.5, `vol-backward` 0.25, `vol-height` 0.25 (determinant-only), `vol-qr` 0.5 (general QR and det, no construction).
  - The group cap 0.25 + 0.5 = 0.75 is met exactly, so goal 3 gives 3.0.
  - Total 13.75 + 3.0 = **16.75**.
  - If no QR argument at all is given for the three edges, `vol-gram` and `vol-qr` together are capped at 0.5, and the maximum drops to 15.25. See finding 6.
- *Alternative:* the normal vector n = (−12,6,5) with C = n/41 gives `vol-height` 1.75, total 20.
- *Slip:* Bᵀc = 5 instead of 6, so C = (−10,5,11)/41 and ‖C‖² = 246/1681.
  - The volume is √50430/41 ≈ 5.48, not 5.
  - If the learner reports the mismatch, `vol-height` loses 0.5, so 19.5.
  - If the learner forces equality, `vol-qr` loses a further 1.0 for the Abgleich, so 18.5.

**`qr-links-to-measures` (`vol-gram`, `vol-height`, `vol-qr`)**
- *Omission script:*
  - It has the Gram determinant 205, C, det K, the length product, and no QR statement at all.
  - Ledger: `vol-gram` 0.25 + `vol-height`/`vol-qr` capped at 0.75 + `vol-area` 0.5 + `vol-backward` 0.25 = 1.75.
  - Total 13.75 + 1.75 = **15.5**, the declared ceiling.
- *Alternative:* one general QR derivation for 2 and 3 columns gives full credit, total 20.
- *Slip:* det GᵀG is computed as 215.
  - `vol-gram` loses 0.5 (a single slip, consequential work credited), so 19.5.

**Can a script pass without one performance, and is every goal covered?**
- No script can pass: the ceilings are 16.75, 16.75, 16.0, 16.0, 16.75 and 15.5. Each is attainable and each is below 17.
- Bare correct answers earn 0 where a derivation is required, so they cannot bypass the method.
- Goal 1 is covered by two performances, goal 2 by two, and goal 3 by two.
- The D_n-only steps and the backward-direction steps are not indispensable (finding 11).

## 4. Gaps again

- **Gap 1 (orthogonal pairs): closed.** The official eigenvector route (w₁ gives b² = 1, s₁ gives (a+b)² = 1) follows from the goal's own statement Mx = (aλ+b)x.
- **Gap 2 (general M⁻¹): closed.** The goal teaches dividing on each eigenspace as well as the Ansatz.
- **Gap 3 (excluding other c): remains, minor.** The rubric's r²/(r−s) > 0 argument is not modelled. The accessible alternative is the c = −45 coefficient check.
- **Gap 4 (symbolic corner x): remains, minor.** The t/p example and the D₀ = 1 convention are available.
- **Part B adds nothing blocking.** The minimal-polynomial route and the independence of P and I appear only as accepted alternatives, and each has a taught equivalent.

## 5. Cards

All six cards are mathematically correct and consistent with the goals. Each depends on a single goal of this block, and only on listed prior knowledge, so no deferral or release condition arises.

- The reflection card gives (2P−I)² = I and det = (−1)^{n−k}.
- The recursion card gives D_n = dD_{n−1} − bc·D_{n−2} for n ≥ 3, with D₁ = d and D₂ = d² − bc.
- The system card has A = [[d,−bc],[1,0]] with trace d and determinant bc.
- The Gram-Schmidt card gives the volume as the product of the |r_ii|.
- The area card gives det(AᵀA) = (r₁₁r₂₂)².

## Findings

- **listed (E)** · scoring steps `proj-eigen` and `proj-vectors` · The sentence in `proj-eigen` that a wrong coordinate with a correct assignment is "ein einzelner Rechenfehler" and the "entfällt" rule in `proj-vectors` can both charge one slip in w₁. That is −0.25 under `proj-vectors` alone, or up to −0.75 with a further ≤0.5 in `proj-eigen`, against the general "nur in dem Schritt, in dem er entsteht". · Reason for the label: the difference changes pass or fail only for scripts within about 0.5 of 17, and a careful grader applying the general rule charges the slip once.
- **listed (E)** · scoring step `proj-reflection` · The 1 P has no internal split between action, det = 1 and the k ∈ {1,3} answer. The cap exempts a missing determinant, so a script giving the action (via the pairs) but no k answer gets an unspecified share of 1 P. · Reason for the label: at most 1 point is at stake and no shared cap is triggered, so a careful grader reaches a defensible score.
- **listed (E)** · scoring step `proj-orthogonal` · The cap requires a condition that "genau die zulässigen Paare begründet". A script that compares coefficients of P and I (as the goal's own inverse Ansatz does) without remarking that P and I are independent could be read as lacking this justification, which would cost 3.25. · Reason for the label: the course teaches this comparison and `proj-orthogonal` says "beispielsweise", so a careful grader accepts it. The risk is strictness, not a rule.
- **listed (E)** · scoring step `proj-inverse` · An Ansatz-only script yields sufficiency (bd = 1, c(a+b) = −ad solvable). The necessity of b ≠ 0 and a+b ≠ 0 needs a separate argument, and the step does not say whether the 0.25 for the invertibility condition is then earned. · Reason for the label: it is at most 0.25 and the construction credit is unaffected, so no wrong pass/fail results.
- **listed (F)** · task item 1, sentence "Löse diesen Aufgabenteil, ohne die Einträge von P auszurechnen" · The scope of "Aufgabenteil" (the whole item or only the first paragraph) is not stated, while the rubric treats P-entry computations as non-evidence for the M-part too. · Reason for the label: general (a,b) and general k cannot be done from entries anyway, so a careful learner is not misled into a wrong answer.
- **listed (E)** · performance `third-height-and-qr-check` · The ceiling 16.75 is attainable only by a script that keeps the general QR argument for K (which earns the 0.5 of `vol-qr`). A script that drops both the C construction and every three-edge QR argument is capped at 15.25 through the `vol-gram`/`vol-qr` limit. · Reason for the label: the label does not say which half is omitted, but both ceilings are below 17, so no grading outcome changes.
- **listed (E)** · scoring steps `rec-corner`/`rec-corner-growth` versus `rec-corner-split` · The cap demands the last-row recursion. `rec-corner-split` and the task both say the first-row route U_n = xD_{n−1} − 3D_{n−2} "zählt gleich". A script using only the first-row route is capped at 0.25 for the three steps (16.0). · Reason for the label: the task explicitly asks for the last-row recursion first, so a careful learner supplies it and a careful grader applies the cap.
- **note** · general · A 0.25-weight omission (growth explanation for U_n, QR link for the area) triggers a cap that removes 3–4 points. Tersely worded but correct reasoning is therefore high-stakes. · Reason for the label: this is a distribution-of-points matter, not a mistake.
- **note** · performances `corner-family-spectral-solution` and `corner-family-recursion-to-growth` · Both are built on the same three steps and carry the same ceiling 16.0. The label of the first does not mention growth, yet omitting only the growth argument also caps a script at 16.0. · Reason for the label: this concerns labelling and redundancy, not scoring.
- **note** · scoring steps `vol-gram`, `vol-qr` · The two limits couple the credit for the three-edge QR check to the two-edge area link. Perfect C, det K and three-edge QR work but no area link scores 16.75. · Reason for the label: this is intentional by design (`qr-links-to-measures`), so it is a point-distribution wish.
- **note** · `rec-backward`, `vol-backward` · Only 0.75 of the 20 points go to the backward ("gehe von dieser Eigenschaft aus") skills, and neither is part of any indispensable performance, so they can be left out entirely and the script still passes. · Reason for the label: it concerns emphasis and distribution; the goal-level performances still exist.
- **note** · scoring step `rec-solve` · The alternative orientation u_n = (D_n, D_{n+1}) has eigenvectors (1,λ), but the quoted decompositions (13,4) and (4,1) in terms of (3,1) and (1,1) fit only the first orientation. · Reason for the label: they are introduced with "etwa", so a careful grader is not misled.
- **note** · goal "Determinanten einer Matrizenfamilie…" · The exclusion argument for other c is modelled only indirectly (the t/p example). The rubric's coefficient identity r²/(r−s) > 0 is not taught. · Reason for the label: the c = −45 check and the ratio-limit route are accessible with what is taught, so the path can be walked.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (eigenvalues of projections and reflections).**
- The derivation of λ² = λ, the rank k and nullspace S⊥, the characteristic polynomial (1−λ)^k(−λ)^{n−k}, the trace k, and det P = 0 except for P = I agree in both editions.
- M = aP + bI has diagonal (a+b)^k b^{n−k}, and the a = 0 case is the same in both.
- M² = (a²+2ab)P + b²I and H = 2P − I (a = 2, b = −1) agree. The check a² + 2ab = 4 − 4 = 0 holds in both, and det H = (−1)^{n−k}.
- The worked example gives the same eigenvalues in both editions. Both give det H = −1 and the same powers and inverse of I + P.
- Both give the oblique projection P(x,y) = (0,3x+y) with kernel through (1,−3) and H(1,0) = (−1,6) of length √37.
- Both give the six-dimensional measurement with 4k + 2(6−k) = 18, so k = 3 and det B = 4³·2³. B − 2I = 2P in both.
- The image description and the "builds on" list agree.

**Goal 2 (recursion and eigenvalues).**
- The recursion D_n = dD_{n−1} − bc D_{n−2}, D_1 = d, D_2 = d² − bc, the matrix A, eigenvector (λ,1) and the formula D_n = αλ₁^{n−1} + βλ₂^{n−1} agree.
- The corner-change argument gives the same factor b, and the same note that only the starting values change.
- The worked example gives E_n = E_{n−1} + 6E_{n−2}. Both give E_3 = 13, E_4 = 55 and E_5 = 133, and the same decomposition (9/5, −4/5).
- The formula (3^{n+1} − (−2)^{n+1})/5 and the start (9,3) giving 3^n agree.
- In the measurement example, p = 3t − 24 and pt = −36 give (t−2)(t−6) = 0 in both. Both give D_4 = 756 or 468 and α = 5/9, β = 4/9.

**Goal 3 (areas and volumes).**
- The formulas, the det(AᵀA) argument via QR and the dependent-column case agree.
- The example a = (3,0,4), b = (3,1,4), c = (4,2,−3) gives B = (0,1,0), C = (4,0,−3), Gram determinant 25, volume 25, det −25 and the same R in both.
- The inverse problem gives 4(s²+1), s = ±3 and the same Gram check. The normal-vector example gives n = (−1,−1,1), C = −4n/3, base √3 and volume 4 in both.
- The image descriptions agree.

**Prior knowledge.**
- I checked the numbers, conditions and negations in every goal text. They agree. Examples:
  - the LU entry −7;
  - the permutation-column order 3,1,4,2;
  - null spaces such as (3,1,0);
  - the left-nullspace vectors;
  - the least-squares numbers 14 and 35;
  - determinants such as −24, −28, −126 and 13;
  - the eigen-examples and the power and limit matrices;
  - the difference-equation examples 8, 49, 272.

**Closing task.**
- All three items ask the same sub-questions in both editions.
- The grading preamble agrees: 0.5 cap for slips, follow-through, and the maintained misconception rule.

**Part B solution.** All of the following agree:
- w₁ = (−1,−2,1,0) and w₂ = (−1,1,0,1) with the four orthogonality checks.
- The inverse formula, with the product check giving a(a+b) − a² − ab = 0.
- The pairs (2,−1) and (−2,1), det 2P−I = 1, and k = 1, 3.
- D_1..D_4 = 4, 13, 40, 121 and D_n = (3^{n+1} − 1)/2.
- E_n: r²/(r−s), c = −5, E_2 = 21, 25/6 and −1/6, E_3 = 104, and the exclusion of c = −45 with start (61,4).
- U_2 = 4x − 3, weights 3(x−1)/2 and (3−x)/2, and bounded exactly at x = 1.
- B = (2,−1,6), √205, Gram determinant 205, z = ±6, C = (−12,6,5)/41, ‖C‖² = 5/41, volume 5 and det K = −5.

**Scoring rules** (partial-credit ceilings and sums):
- `proj-eigen` 3.5 = 1.5 + 1 + 1, with a 0.25 ceiling and the same missing-second-link rule.
- `proj-inverse` 1.25, with 0.25 for the condition alone. `proj-orthogonal` 1.25. `proj-reflection` 1. The joint cap is 0.25 in both. `proj-vectors`, `proj-count` and `proj-singular` are 0.25 each.
- `rec-cofactor` 0.25, `rec-minor` 0.25, `rec-solve` 0.5, `rec-growth` 0.25, `rec-backward` 0.5.
- `rec-corner` 0.5, `rec-corner-split` 3.5 = 1 + 1.5 + 1, and `rec-corner-growth` 0.25. The joint cap is 0.25 in both, and the 0.25 limit when the link or the weights are missing agrees.
- `vol-area` 0.5, `vol-gram` 1.5 with a 0.25 limit and a 0.5 joint cap with `vol-qr`.
- `vol-backward` 0.25 (both values needed).
- `vol-height` 1.75 = 1.25 + 0.5, with a 0.25 limit and a 0.75 joint cap with `vol-qr`.
- `vol-qr` 2.25 = 0.5 + 0.75 + 1. Its caps (0.25, 0.5, and 1 in total if both QR links are missing; 0.5 for vol-gram plus vol-qr if only the area link is missing) agree.
- Both editions total 7.75 + 6 + 6.25 = 20 and have pass mark 17.
- For each of the three learner cases:
  - Omitted performance: the six indispensable-performance ceilings (16.75, 16.75, 16, 16, 16.75, 15.5) agree and are checked arithmetically.
  - Correct alternative: the accepted routes (minimal-polynomial argument, D_n reduction, the normal-vector route, any sign convention) agree.
  - Minor slip: the 0.5 slip rule applies only in its own step, and the U₂ slip is charged only in `rec-corner` in both.

**Cards.** All six cards agree in content. The only wording difference is "strictly larger in size" in card 4 against "übertrifft im Betrag". This is idiom and carries no content difference.

No content divergence found.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:eb644a644ee29678c0ba9febb93d83955c63f6620aa4eb0c4e16394f90b2fdcb`, priorKnowledgeSha256 `sha256:e242281a576609e1550d15cacf85e41af8c5211a8c72fe014c6085c7aa1fd598`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
