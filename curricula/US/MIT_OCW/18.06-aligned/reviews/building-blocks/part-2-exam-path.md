# Reading of the path · Teil II verbinden

| | |
|---|---|
| Block | Teil II verbinden (`8e630992-f976-5d0e-9b9a-25a1b98e60a8`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:dd5235bea1cc48982ec7bc837076676d9d480964523f04ec98865b80c4efc6cb` |
| priorKnowledgeSha256 | `sha256:5fb2e3acce84655633322728bbf655b8a3920fed135db14ee60d4106510ed540` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 26 (Teil II verbinden)

## 1. The path

The three goals are parallel strands, and none uses another. Together they cover the three pairings in the big question:
- Goal 1: projection and eigenvalues, plus the determinant.
- Goal 2: determinant and eigenvalues.
- Goal 3: projection and determinant, via Gram-Schmidt.

Each goal states the general method first and then shows a worked case. The closing task has three items in the same order as the goals.

**Goal 1 (eigenvalues of projections and reflections from P² = P)**
- **Teaches:**
  - From Px = λx and P² = P it follows that λ(λ−1) = 0, so λ ∈ {0, 1}. The text says one example does not prove this.
  - For an orthogonal projection onto S with dim k: eigenvalue 1 on S, eigenvalue 0 on S^⊥, and det(P−λI) = (1−λ)^k(−λ)^{n−k}. Hence trace = k, and det = 0 unless P = I. The text also gives the error-vector argument e = b − Pb with Pe = 0.
  - M = aP + bI has eigenvalues a+b (multiplicity k) and b (multiplicity n−k), so det M = (a+b)^k b^{n−k}.
  - The inverse comes from the ansatz cP + dI, or by dividing on each eigenspace.
  - M is symmetric, so M is orthogonal iff M² = I, and then its eigenvalues are ±1. For H = 2P − I this gives H² = I and det H = (−1)^{n−k}.
- **Carrying example:** the 3×3 matrix P = (1/11)[...], projecting onto span{(1,3,0),(0,1,1)} with complement (3,−1,1). It also shows H, I+P, its powers and its inverse.
- **After this the learner can:** do every part of closing task item 1.
- **Example to general:** explicit. The general derivation comes first and the example instantiates it. The text also warns that a single example, or P² = P alone, does not fix the trace.
- **Weakness:** the card is very long. It carries extras the task does not need: oblique projections, the "measurement" example B = 4P + 2(I−P), and solving (B−2I)x = y. The example gives S^⊥ ready-made and never computes it. The learner must use the prior goal on orthogonal complements for that; the appendix has a 4D example of exactly this.

**Goal 2 (determinant families via recursion and eigenvalues)**
- **Teaches:**
  - First-row cofactor expansion gives D_n = d·D_{n−1} − bc·D_{n−2}, with D_1 = d and D_2 = d² − bc.
  - Writing u_n = (D_{n+1}, D_n) gives u_{n+1} = [[d, −bc],[1, 0]] u_n. The matrix has trace d and determinant bc, and its eigenvectors are (λ,1).
  - D_n comes from the second component of A^{n−1}u_1. The larger |λ| governs growth if its coefficient is nonzero.
  - Changing only the top-left corner keeps the recursion (expand along the last row) and changes only u_1.
  - Parametric inverse problem with (t, p).
- **Carrying example:** d=1, b=3, c=−2. Its recursion is E_n = E_{n−1} + 6E_{n−2}, with eigenvalues 3 and −2 and E_n = (3^{n+1} − (−2)^{n+1})/5. Variants: swapped b and c, and corner 3 with start vector (9,3) giving exactly 3^n.
- **After this the learner can:** do all of closing task item 2.
- **Example to general:** explicit. The cofactor structure is proved for general d, b, c. The last-row expansion for the changed corner is only described in prose, not shown with explicit submatrices.
- **Remark:** the task family has b=1, c=3, and the example has b=3, c=−2. The text states that only bc matters, so the step is covered.

**Goal 3 (areas and volumes via Gram-Schmidt)**
- **Teaches:**
  - ‖A‖ and ‖B‖ are base and height, so area = ‖A‖‖B‖. ‖C‖ is the distance of c from the plane of a and b, so volume = ‖A‖‖B‖‖C‖.
  - These lengths are the diagonal of R in A = QR, so |det A| = r₁₁r₂₂r₃₃ via det Q = ±1.
  - For a 3×2 matrix, A^TA = R^TR gives det(A^TA) = (area)².
  - Backward problems (parameter s) and a normal-vector route to C.
- **Carrying example:** a=(3,0,4), b=(3,1,4), c=(4,2,−3). It gives B=(0,1,0), C=(4,0,−3), lengths 5, 1, 5, volume 25, det = −25, and R written out.
- **After this the learner can:** do all of closing task item 3.
- **Example to general:** explicit; the general statement precedes the example.

**Order:** the goals are mutually independent, so order is neutral. Goal 1 is by far the heaviest and comes first. The learner meets the three-way connection only as three separate pairings; the big question is never answered in one place.

## 2. My solution of the closing task

### Item 1 (S = span{s₁=(1,0,1,1), s₂=(0,1,2,−1)} in R⁴, P projects onto S)

**Possible eigenvalues.** If Px = λx with x ≠ 0, then λx = Px = P²x = λ²x. So λ(λ−1) = 0 and λ ∈ {0, 1}.

**Link to the example.**
- Vectors in S are fixed, so they have eigenvalue 1.
- Vectors in S^⊥ go to 0, so they have eigenvalue 0. The orthogonality of the projection makes N(P) = S^⊥.

**Four eigenvectors.**
- s₁ and s₂ are independent (neither is a multiple of the other), so dim S = 2. Both have λ = 1.
- S^⊥ = N(B) with rows s₁, s₂: x₁ + x₃ + x₄ = 0 and x₂ + 2x₃ − x₄ = 0. The free variables are x₃, x₄.
  - x₃=1, x₄=0 gives n₁ = (−1,−2,1,0).
  - x₃=0, x₄=1 gives n₂ = (−1,1,0,1).
- Check: n₁·s₁ = −1+1 = 0; n₁·s₂ = −2+2 = 0; n₂·s₁ = −1+1 = 0; n₂·s₂ = 1−1 = 0.
- n₁ and n₂ have λ = 0.
- dim S + dim S^⊥ = 2 + 2 = 4, so the four vectors are independent.

**Each eigenvalue twice.** With these four columns in S_mat, P = S_mat Λ S_mat⁻¹ with Λ = diag(1,1,0,0). By the product rule, det(P−λI) = (1−λ)²λ². So 1 and 0 each have multiplicity 2. Equivalently, the eigenspace for 1 is C(P) = S (dim 2) and the eigenspace for 0 is N(P) = S^⊥ (dim 2).

**Trace and determinant.** tr P = 1+1+0+0 = 2 = dim S. det P = 1·1·0·0 = 0.

**Why every orthogonal projection other than I has det 0.**
- Take b with Pb ≠ b. Then e = b − Pb ≠ 0 and Pe = Pb − P²b = 0, so P is singular.
- Alternatively, S ≠ Rⁿ gives S^⊥ ≠ {0}, so 0 is an eigenvalue.

**Invertibility of M = aP + bI.** The eigenvalues are a+b (twice) and b (twice), so det M = (a+b)²b². M is invertible iff b ≠ 0 and a+b ≠ 0.

**Inverse.** Try M⁻¹ = cP + dI. Then (aP+bI)(cP+dI) = (ac + ad + bc)P + bd·I, using P² = P. Comparing with I:
- bd = 1, so d = 1/b.
- c(a+b) = −ad = −a/b, so c = −a/(b(a+b)).

So M⁻¹ = −a/(b(a+b))·P + (1/b)·I.

Check on the eigenspaces:
- On S: −a/(b(a+b)) + 1/b = (−a + a + b)/(b(a+b)) = 1/(a+b). ✓
- On S^⊥: 1/b. ✓

**Orthogonal M, a ≠ 0.**
- M is symmetric, so MᵀM = M². M is orthogonal iff M² = I.
- An orthogonal matrix preserves lengths, so its real eigenvalues are ±1. So both a+b and b lie in {1, −1}.
- a ≠ 0 makes them different, so {a+b, b} = {1, −1}. Both eigenspaces exist here (k = 2).
- b = −1, a+b = 1 gives (a,b) = (2, −1). b = 1, a+b = −1 gives (a,b) = (−2, 1).
- Sufficiency: M² = (a²+2ab)P + b²I = I in both cases (a² + 2ab = 4 − 4 = 0 and b² = 1; for (−2,1): 4 − 4 = 0).

**a > 0, so (a,b) = (2,−1) and M = 2P − I.**
- It fixes exactly the vectors of S (λ = 1) and reverses exactly the vectors of S^⊥ (λ = −1).
- det = 1²·(−1)² = +1.

**Same pair on a k-dimensional subspace of R⁴.** H = 2P − I has eigenvalues 1 (k times) and −1 (4−k times), so det H = (−1)^{4−k}. This is −1 iff 4−k is odd, i.e. k = 1 or 3.

### Item 2

**Recursion for D_n (n ≥ 3).** Expand T_n along the first row; only the entries 4 at (1,1) and 1 at (1,2) are nonzero.
- Entry 4: the cofactor is +det M₁₁ and M₁₁ = T_{n−1}, so it contributes 4·D_{n−1}.
- Entry 1: the cofactor is −det M₁₂. M₁₂ (rows 2..n, columns 1,3,…,n) has rows (3,1,0,…), (0,4,1,0,…), (0,3,4,1,…), and so on.
  - Its first column is (3,0,…,0)ᵀ, since only the entry below the diagonal in row 2 survives.
  - Expanding along that column gives det M₁₂ = 3·det(rows and columns 3..n of T) = 3·D_{n−2}. This is the same shape as T_{n−2}.
  - Check n=3: det [[3,1],[0,4]] = 12 = 3·D₁. ✓

So D_n = 4D_{n−1} − 3D_{n−2}, with D₁ = 4 and D₂ = 16 − 3 = 13.

**First-order system.** u_n = (D_{n+1}, D_n), u_{n+1} = A u_n with A = [[4,−3],[1,0]], u₁ = (13, 4).
- tr A = 4 and det A = 3, so λ² − 4λ + 3 = 0 and λ = 3, 1.
- Eigenvectors (λ,1): (3,1) and (1,1). Check: A(3,1) = (9,3). ✓ A(1,1) = (1,1). ✓
- Decompose (13,4) = α(3,1) + β(1,1). Then 3α + β = 13 and α + β = 4, so α = 9/2 and β = −1/2.
- D_n = (9/2)·3^{n−1} − 1/2 = (3^{n+1} − 1)/2 for all n ≥ 1.

**Checks.**
- n=1: 4. ✓ n=2: 13. ✓
- n=3: (81−1)/2 = 40. Recursion: 4·13 − 3·4 = 40. Direct expansion of det[[4,1,0],[3,4,1],[0,3,4]] = 4·13 − 12 = 40. ✓
- n=4: (243−1)/2 = 121. Recursion: 4·40 − 3·13 = 121. ✓ Pivots 4, 13/4, 40/13, 121/40 multiply to 121. ✓

**Growth.** D_{n+1}/D_n → 3. The dominant eigenvalue 3 has |3| > |1| and coefficient 9/2 ≠ 0.

**Family E_n (diagonal 4, above 1, below c).**
- E_n = 4E_{n−1} − c·E_{n−2}, with E₁ = 4 and E₂ = 16 − c.
- A_c = [[4,−c],[1,0]], with trace 4 and determinant c. Its characteristic equation is λ² − 4λ + c = 0, so λ = 2 ± √(4−c).
- Two distinct real eigenvalues iff c < 4.
- λ₁ + λ₂ = 4. For factor 5 in magnitude the dominant eigenvalue must be 5 or −5.
  - λ = 5 gives the other eigenvalue −1 and c = −5. Then 5 does dominate.
  - λ = −5 gives the other eigenvalue 9 and c = −45. Then 9 dominates, not −5.
- Hence only c = −5.
- Coefficient check, c = −5: E₁ = 4, E₂ = 21, u₁ = (21,4) = α(5,1) + β(−1,1). Then 5α − β = 21 and α + β = 4, so α = 25/6 ≠ 0 and β = −1/6.
- E_n = (5^{n+1} + (−1)^n)/6. Check: E₁ = 24/6 = 4 ✓; E₂ = 126/6 = 21 ✓; E₃ = 4·21 + 5·4 = 104 = 624/6 ✓.
- For the exclusion of other c, the dominant mode's coefficient could vanish only if u₁ were an eigenvector, which requires (16−c)/4 = λ. Substituting λ = 4 − c/4 into λ² − 4λ + c gives c²/16 = 0, so c = 0, where the eigenvalues are 4 and 0 and 4 dominates. So no c < 4 has a vanishing dominant coefficient.

**Family U_n (corner x, c = 3).**
- Expand along the last row (n ≥ 3). Entry 4 at (n,n): cofactor +U_{n−1}, since the corner x is kept.
- Entry 3 at (n,n−1): the cofactor is (−1)^{2n−1} det M = −det M. M deletes row n and column n−1, so its last column (original column n) is (0,…,0,1)ᵀ, with only the entry b = 1 in its last row. Expanding gives det M = 1·U_{n−2}.
- So U_n = 4U_{n−1} − 3U_{n−2}, with U₁ = x and U₂ = 4x − 3. Check n=3: 13x − 12 by recursion, and 13x − 12 by direct expansion. ✓
- Same A, with u₁ = (4x−3, x) = α(3,1) + β(1,1). Then α + β = x and 3α + β = 4x − 3, so α = 3(x−1)/2 and β = (3−x)/2.
- U_n = [(x−1)·3^n + 3 − x]/2.
- Checks:
  - U₁ = x ✓; U₂ = (8x−6)/2 = 4x−3 ✓; U₃ = (26x−24)/2 ✓.
  - x = 4 gives (3^{n+1}−1)/2 = D_n. ✓
- Alternative route via the corner: U_n = x·D_{n−1} − 3·D_{n−2} (valid for n ≥ 3, with D₀ = 1 it also gives U₂). It reproduces the same formula.
- Bounded iff x = 1. Then U_n = 1 for all n, because u₁ = (1,1) is the eigenvector for λ = 1.
- For every other x: |U_n| grows by about the factor 3 per step, since the coefficient 3(x−1)/2 ≠ 0 and 3 > 1.

### Item 3 (a=(1,2,0), b=(3,1,6), G = [a b])

**Gram-Schmidt step.**
- aᵀb = 3 + 2 + 0 = 5 and aᵀa = 5.
- B = b − (5/5)a = (2,−1,6). Check: a·B = 2 − 2 + 0 = 0. ✓
- ‖B‖ = √(4+1+36) = √41, and ‖a‖ = √5.

**Area.** √5·√41 = √205 ≈ 14.32. Geometrically, ‖a‖ is the base, and ‖B‖ is the distance of b's tip from the line through a, i.e. the height.

**Gram determinant.** GᵀG = [[5,5],[5,46]], with det = 230 − 25 = 205. From G = QR with QᵀQ = I₂: GᵀG = RᵀR, so det(GᵀG) = (r₁₁r₂₂)² = (√5·√41)² = 205. This is the square of the parallelogram's area.

**Same area with (3,1,z).**
- aᵀ(3,1,z) = 5, so B_z = (2,−1,z) and ‖B_z‖² = 5 + z².
- Area² = 5(5 + z²) = 205, so z² = 36 and z = 6 or z = −6.
- Check: det of [[5,5],[5,10+z²]] = 25 + 5z² = 205. ✓
- The sign of z does not matter: a has third component 0, so reflecting x₃ ↦ −x₃ fixes a and sends b to (3,1,−6).

**Third edge c = (0,0,1).**
- aᵀc = 0, Bᵀc = 6, BᵀB = 41.
- C = c − (6/41)B = (−12/41, 6/41, 5/41) = (1/41)(−12, 6, 5).
- Checks: a·C ∝ −12 + 12 = 0 ✓; B·C ∝ −24 − 6 + 30 = 0 ✓.
- ‖C‖² = 205/41² = 5/41, so ‖C‖ = √(5/41).

**Volume.**
- √5·√41·√(5/41) = 5.
- Geometrically: base area √205 times height ‖C‖ = √205/41 gives 205/41 = 5. The height is the distance of c's tip from the plane through a and b.

**Determinant check.** K = [[1,3,0],[2,1,0],[0,6,1]]. Expanding along column 3: det K = 1·(1·1 − 3·2) = −5, so |det K| = 5. ✓

**Why the product of lengths equals |det K|.**
- K = QR with R upper triangular and diagonal (√5, √41, √(5/41)).
- R = [[√5, √5, 0],[0, √41, 6/√41],[0, 0, √5/√41]].
- det R = √5·√41·√5/√41 = 5.
- QᵀQ = I gives (det Q)² = 1, so det Q = ±1.
- |det K| = |det Q|·det R = 5. The sign is det Q = −1, since det K = −5.

**C via geometric conditions (second route).**
- Solve n·a = 0 and n·b = 0: n₁ + 2n₂ = 0 and 3n₁ + n₂ + 6n₃ = 0.
- Taking n₂ = 6 gives n = (−12, 6, 5).
- C = (nᵀc/nᵀn)·n = (5/205)·n = n/41. ✓

**Methods I would use differently.**
- A cross product for the normal: not taught. The path teaches solving the two orthogonality equations, which is equivalent.
- A closed form (λ₁^{n+1} − λ₂^{n+1})/(λ₁ − λ₂) for D_n and E_n: I used it only as a cross-check. The path's decomposition of u₁ is equivalent.

## 3. Gaps

No blocking gap found. Every item of the closing task can be done with the goals of this block, the listed prior knowledge, and school mathematics (quadratic equations, fractions, base × height).

Minor points:
1. **Item 2, E_n, "no other c is possible".**
   - A rigorous exclusion needs a coefficient check for all c < 4: the dominant mode must not drop out, otherwise a smaller eigenvalue of modulus 5 could set the growth.
   - The path gives the condition ("sofern sein Koeffizient ungleich 0 ist") and one warning example (t = −3). It teaches no parametric technique.
   - A learner can bridge this by checking c = −5 and c = −45 individually. Severity: minor.
2. **Item 2, U_n, symbolic x.**
   - The last-row expansion for the changed corner is only described in prose. The worked example uses the numeric x = 3.
   - Decomposing u₁ = (4x−3, x) with a symbol is not shown, but it is a 2×2 elimination with a parameter.
   - The alternative route via the first-row cofactor of the corner is allowed by the task and uses only cofactors. Severity: minor.
3. **Item 1, "why exactly these pairs".** The path supports the eigenvalue argument (eigenvalues must be ±1, M² = I). It does not say that P and I are linearly independent matrices. A learner who compares coefficients in (a²+2ab)P + b²I = I without that remark leaves a small justification gap. Severity: minor, and avoided by the eigenvalue argument.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 26 (Teil II verbinden), part B

## 1. Comparison with the official solution

The official solution and my first solution agree on every result. I found no mathematical error in the official solution or the rubric, and the rubric fits the task text.

**Item 1**
- **Eigenvalues and eigenvectors:** both give λ ∈ {0,1} from λ² = λ, the same eigenvectors, and trace 2 and det 0.
  - Eigenvectors for λ = 1: s₁, s₂.
  - Eigenvectors for λ = 0: w₁ = (−1,−2,1,0), w₂ = (−1,1,0,1).
- **Singularity of P ≠ I:** both use e = b − Pb and Pe = 0.
- **Inverse and invertibility:**
  - Invertible iff a+b ≠ 0 and b ≠ 0.
  - M⁻¹ = (1/b)I − a/(b(a+b))·P. I derived it by the ansatz cP+dI, the official solution by eigenspaces. I checked the official Probe and it is correct.
- **Orthogonal pairs:** (2,−1) and (−2,1). The official path (b² = 1, then a²+2ab = 0, so a = −2b) is correct.
- **Reflection:** for a > 0, M = 2P−I fixes S, reverses S^⊥, and has det +1. For dimension k the det is (−1)^{4−k}, which is −1 exactly for k = 1, 3.

**Item 2**
- **First family:** D_n = 4D_{n−1} − 3D_{n−2}, D₁ = 4, D₂ = 13, D₃ = 40, D₄ = 121, D_n = (3^{n+1}−1)/2. The growth factor is 3, and D_{n+1}/D_n = 3 + 1/D_n holds (D_{n+1} = 3D_n + 1).
- **Backward family:** c = −5 with E_n = (5^{n+1}+(−1)^n)/6, and the coefficient 25/6 ≠ 0. For c = −45, the dominant eigenvalue is 9 and its coefficient is nonzero (81/14 in my check). I verified both.
- **Corner family:** U_n = 4U_{n−1} − 3U_{n−2}, U₁ = x, U₂ = 4x−3, and U_n = ((x−1)3^n + 3 − x)/2. This is bounded iff x = 1, where U_n = 1.
- **Alternative route:** U_n = xD_{n−1} − 3D_{n−2} gives the same formula.

**Item 3**
- **Gram-Schmidt step and area:** B = (2,−1,6), ‖B‖² = 41, area √205, det(GᵀG) = 205, and z = ±6.
- **Third edge:** C = (−12,6,5)/41, ‖C‖² = 5/41, volume 5.
- **Check:** det K = −5, and |det K| = ‖a‖‖B‖‖C‖ = 5.
- **Alternative construction:** n = (−12,6,5) with C = (5/205)n.

**One difference.** The official argument for "no other c" assumes that a factor of 5 needs a dominant eigenvalue of modulus 5 with nonzero coefficient. It never excludes the case where the dominant coefficient vanishes and a subdominant mode of modulus 5 governs the growth. I closed this case by showing u₁ is an eigenvector only for c = 0, where the eigenvalues are 4 and 0. The rubric text of `rec-backward` closes it more elegantly with E₀ = 1: the coefficient is r/(r−s) > 0 for every c < 4.

## 2. Grade of my first solution

| Step | Points | Reason |
|---|---|---|
| proj-eigen | 3.5 | General derivation plus assignment to S and S^⊥. |
| proj-vectors | 0.25 | Same eigenvector bases as the official solution. |
| proj-count | 0.25 | Independence by dim S + dim S^⊥, Λ = diag(1,1,0,0), trace 2, det 0. |
| proj-singular | 0.25 | e = b − Pb argument. |
| proj-inverse | 1 | Ansatz comparison with P² = P, plus a check on the eigenspaces. |
| proj-orthogonal | 1.25 | Eigenvalue ±1 route and M² = I sufficiency. |
| proj-reflection | 1 | Det +1, and k = 1, 3. |
| rec-cofactor | 0.25 | |
| rec-minor | 0.5 | |
| rec-solve | 0.5 | Including the n = 3, 4 checks. |
| rec-growth | 0.25 | |
| rec-backward | 0.5 | c = −5, α = 25/6, and the exclusion of other c. |
| rec-corner | 0.5 | |
| rec-corner-split | 3.5 | Both routes. |
| rec-corner-growth | 0.25 | |
| vol-area | 0.5 | |
| vol-gram | 1.5 | |
| vol-backward | 0.25 | |
| vol-height | 1.75 | |
| vol-qr | 2.25 | R written out, det Q = −1. |

**Total: 20/20.** A learner who followed the path and worked this way passes.

## 3. Fair grading

**(a) Other correct methods.** The rubric accepts the main alternatives explicitly:
- the minimal-polynomial argument,
- the eigenvalue ±1 route for orthogonality,
- several singularity arguments,
- the (u_n = (D_n, D_{n+1})) form,
- a mode ansatz,
- the first-row route for U_n,
- the Gram determinant for z,
- the normal-vector construction of C.

A cross product or a normal-equation projection for C is not listed, but the geometric conditions in `vol-height` cover them. I found no correct approach that a step-following grader would penalize.

**(b) Small errors.** A slip costs at most 0.5, and follow-on errors are free in most steps, plus the general rule in the task. The one weak spot is the wording of that rule (see findings).

**(c) Omitting a performance.**
- All six listed indispensable performances have ceilings below 17, and I recomputed each (16.75, 16.75, 16.75, 16, 16.75, 16.75).
- Every goal has such a performance: Goal 1 has `idempotent-eigenvalues` and `combinations-of-p-and-i`, Goal 2 has the two corner performances, and Goal 3 has `third-height-and-qr-check` and `qr-links-to-measures`.
- Individual taught skills can still be dropped entirely without failing:
  - the inverse of aP+bI (−1 point),
  - the orthogonal pairs (−1.25),
  - det(GᵀG) and rectangular QR (−1.5, since the indispensable performance bundles it with `vol-qr`),
  - the whole c-family (−0.5).
- Weights are uneven. `proj-eigen` is worth 3.5 for a short derivation, while the multi-step `rec-backward` is worth 0.5.

## 4. Gaps again

Part B changes my gap list as follows:
- **Gap 1 (exclusion of other c).** It stays minor. The rubric closes it with E₀ = 1, but the task defines the family only for n ≥ 1. The path teaches D₀ = 1 only in the corner-family example and in the remark on the empty minor.
- **Gap 2 (symbolic x in U_n).** It stays minor. The model does exactly what I did. The first-row alternative uses only cofactors, which are prior knowledge.
- **Gap 3 (P and I independent).** The rubric's `proj-orthogonal` says "genau dann", which is coefficient comparison, so the unstated independence of P and I matters. The model avoids this by working on eigenvectors.
- **New:** the rubric accepts a minimal-polynomial argument that the path never teaches. It is only an alternative, so it harms nobody.
- Nothing else in part B goes beyond the path, the listed prior knowledge, or school mathematics.

## 5. Cards

All six cards are mathematically correct and consistent with the path.
- **Card 2:** "symmetrisch, Quadrat I, also orthogonal" is correct.
- **Card 4:** u₁ = (D₂, D₁) and D_n = αλ₁^{n−1}+βλ₂^{n−1} match the goal text.
- **Card 6:** it correctly states det(AᵀA) = (r₁₁r₂₂)².
- **Coverage:** no card covers the modified-corner family, the inverse or orthogonality of aP+bI, or the backward determination of a parameter. These are asked in the task, so this is a coverage gap rather than an error.

## Findings
- **fix** · rec-backward · The official argument for "no other c" assumes that factor 5 needs a dominant eigenvalue of modulus 5 with nonzero coefficient. It never excludes a vanishing dominant coefficient with a subdominant mode of modulus 5; c = 0 shows this cannot happen. The rubric closes the gap with E₀ = 1, but the task defines the family only for n ≥ 1, so the E₀ = 1 convention is unstated there.
- **fix** · proj-eigen · The global small-error rule ("auf dem ganzen Bogen höchstens 0,5 Punkte, genau einmal") sits inside one step and is ambiguous. It could mean a total cap of 0.5 for all independent slips, or 0.5 per slip charged once. It should be moved to a general rule and worded unambiguously.
- **fix** · rec-corner-split · The 3.5-point step has only a cap (0.25 if the link is missing) and full credit, with no internal split between cofactor link, mode coefficients and final formula. `proj-eigen` (3.5) and `vol-qr` (2.25) have the same problem. Partial credit for a partly correct script is undefined and grader-dependent.
- **note** · general · Weights are uneven, and single taught skills can be dropped without failing. The inverse of aP+bI, the orthogonal pairs, det(GᵀG) with rectangular QR, and the whole c-family each cost at most 1.5 points, while `proj-eigen` alone carries 3.5.
- **note** · vol-height · The task asks to justify the volume geometrically (base area times height). The step names no point for this, unlike `vol-area` for the area.
- **note** · proj-orthogonal · The coefficient comparison "genau dann, wenn b² = 1 und a²+2ab = 0" needs P and I to be linearly independent, which neither the path nor the rubric states. The eigenvector route avoids it.
- **note** · proj-eigen · The accepted minimal-polynomial or kernel argument is not taught in the path. It is harmless, as only an alternative.
- **note** · general · The cards miss the modified-corner family, M = aP+bI (inverse and orthogonality) and the backward parameter determination, which the closing task asks for.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no difference in content. The checks covered:

- **Goal texts and examples:** The three goal texts carry the same formulas, conditions, worked examples and numbers.
  - Goal 1: the $3\times3$ projection and reflection matrices, the oblique-projection example, and $k=3$ with $\det B=4^3 2^3$ for $B=4P+2(I-P)$.
  - Goal 2: $E_n$ with $13$, $55$, $133$ and $\frac{9}{5},-\frac{4}{5}$, plus the corner example with start $(9,3)$. The $t,p$ identification gives $(2,-18)$ and $(6,-6)$, $D_4=756$ or $468$, and $\alpha=5/9$, $\beta=4/9$.
  - Goal 3: the $(3,0,4)$, $(3,1,4)$, $(4,2,-3)$ example, the $s=\pm3$ inverse problem, and the normal-vector example with volume $4$.
- **Big question, goal images, lecture segments:** The big question, the goal image descriptions and the lecture time ranges match.
- **Closing task:** The three items ask for the same things with the same data: the plane in $\mathbf{R}^4$, $T_n$ with $4,1,3$, $E_n$ with growth factor $5$, $U_n$ with corner $x$, and $\mathbf{a}=(1,2,0)$, $\mathbf{b}=(3,1,6)$, $\mathbf{c}=(0,0,1)$. The pass mark is 17 of 20 and the slip rule is 0.5 points once, in both.
- **Model solution:**
  - Item 1: pairs $(2,-1)$ and $(-2,1)$, inverse formula, $k=1,3$.
  - Item 2: $D_1..D_4=4,13,40,121$, $D_n=(3^{n+1}-1)/2$, $c=-5$ with $E_n=(5^{n+1}+(-1)^n)/6$, the excluded case $c=-45$, and $U_n=((x-1)3^n+3-x)/2$ with bounded case $x=1$.
  - Item 3: $\mathbf{B}=(2,-1,6)$, $\det(G^{\mathrm T}G)=205$, $z=\pm6$, $\mathbf{C}=(-12,6,5)/41$, $\|\mathbf{C}\|^2=5/41$, volume $5$, $\det K=-5$.
- **Scoring:**
  - The 20 steps carry identical points, which sum to 20 in both editions.
  - The step criteria, caps and partial-credit limits match.
  - The six indispensable performances have the same steps, partial points and ceilings.
- **Cards:** The six cards say the same thing.

English edition: equivalent
