# Reading of the path · Eigenvektoren, charakteristische Gleichung und Spur

| | |
|---|---|
| Block | Eigenvektoren, charakteristische Gleichung und Spur (`d344c5d1-365e-5852-84a1-8bab22af31d5`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:948ad503efa49c17a3901db2e1e752757b97ccf29301880dbe82d7aacc48ac96` |
| priorKnowledgeSha256 | `sha256:8986c59f0ed6a29dfedcd4c48bd7354358ffd1b7035078bf2ba46ec995d4d3c0` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of block 24: Eigenvektoren, charakteristische Gleichung und Spur

## 1. The path

**Big question.** Which directions does a matrix keep, and how are they found? The four goals answer in this order: recognise directions, find eigenvalues, check them by trace and determinant, then shift and add.

**Goal 1: Eigenvektoren und Eigenwerte erkennen.**
- **Teaches:** the definition Ax = λx with x ≠ 0, and a test by multiplying and comparing.
- **Direct reading from the action:**
  - λ = 0 corresponds to N(A) and singularity.
  - A rank-one matrix uvᵀ has eigenvector u with λ = vᵀu, and kernel vectors with vᵀx = 0 and λ = 0.
  - A projection has eigenvalue 1 on its subspace and 0 on the orthogonal complement.
- **Carried by:**
  - The worked example A = [[6,1],[−12,−1]] with (1,−3) and (1,−4).
  - The rank-one example and the projection example, both built on the same vectors.
  - The extra paragraphs: the rank-one case with vᵀu = 0, and the (1,c) coordinate method with the equation (c−1)(c+2) = 0.
- **Afterwards the learner can:**
  - Test a given vector.
  - Read eigenpairs off a rank-one or projection action.
  - Read a null vector off a column dependency.
  - Find (1,c)-type eigenvectors by coordinates.
- **From example to method:** explicit for the rank-one and projection cases, stated as general rules. The coordinate method is shown on one example, and the derivation of the quadratic in c is not spelled out. Finding two independent kernel vectors in a plane vᵀx = 0 is shown only as a result (a basis is given); the learner must rely on the earlier goal on basic solutions.
- **Order:** it helps. Starting without a determinant gives meaning to λ before any computation.

**Goal 2: Eigenwerte aus det(A − λI) = 0.**
- **Teaches:** why elimination fails (two unknowns multiply), the rewriting to (A − λI)x = 0, singularity, and the characteristic equation. Then eigenvalues first and eigenvectors from N(A − λI) second, with triangular matrices and completing the square for 2×2.
- **Carried by:**
  - The 2×2 example, where the same matrix as in goal 1 gives λ² − 5λ + 6.
  - The 3×3 matrix B, with expansion along row 3, the eigenvalue 4, and the eigenvector (0,1,1) found by elimination.
  - The repeated-eigenvalue triangular example.
  - The backward question ("insert the wanted eigenvalue first").
- **Afterwards the learner can:** compute the characteristic polynomial of a 2×2 or 3×3 matrix (with a cofactor expansion from prior knowledge), find roots, find eigenspaces, and solve parameter questions.
- **From example to method:** explicit and general.
- **Order:** the sequence fits well. The same matrix A recurs across goals 1–4, so each new idea can be verified against known pairs.

**Goal 3: Spur und Determinante.**
- **Teaches:** the sum of the eigenvalues equals the trace, and the product equals det A.
- **Proof:**
  - It runs through det(A − λI) = ∏(λᵢ − λ).
  - λ = 0 gives the product.
  - The coefficient of λⁿ⁻¹ gives the sum, using the Leibniz formula, where only the diagonal term reaches degree n−1.
- **Carried by:** the matrices A and B (3×3) from goal 2, the 2×2 formula λ² − (tr)λ + det, and the backward example with row (4,3),(2,b).
- **Afterwards the learner can:** find a missing eigenvalue, solve a 2×2 from trace and determinant, and solve for a parameter.
- **From example to method:** explicit, with a full general proof.
- **Order:** it helps. It uses the factored form from goal 2 and the Leibniz prior knowledge.

**Goal 4: A + cI and sums.**
- **Teaches:**
  - (A + cI)x = (λ + c)x.
  - A common eigenvector gives λ + α for A + B.
  - There is no such rule in general.
- **Carried by:**
  - A + 2I.
  - The counterexample pair A, B with sums 7, 6, −3, −4 versus (3 ± √17)/2.
  - The diagonal D versus B comparison.
  - The triangular family with a free entry h.
- **Afterwards the learner can:** shift spectra, and show by a concrete example that the spectrum of a sum is not determined by the individual spectra.
- **From example to method:** explicit for the shift. For sums, the "only with a common eigenvector" direction is shown by examples and the forward implication; the contrapositive is not stated.
- **Order:** it helps. It comes last because it needs the characteristic equation to compute the sum spectra.

**Observation on goal 1.** It speaks of projections onto arbitrary subspaces. The prior knowledge covers only projection onto a line. The text justifies the plane case itself by the nearest-point argument, and the closing task does not use it.

## 2. My solution of the closing task

### Item 1

**Testing the vectors**, with A = [[3,1,1],[−1,−1,1],[−1,−1,1]]:
- A(1,−1,−1) = (3−1−1, −1+1−1, −1+1−1) = (1,−1,−1). This is an eigenvector with λ = 1.
- A(1,0,1) = (4, 0, 0). This is not a multiple of (1,0,1), so it is not an eigenvector.
- A(−2,1,1) = (−6+1+1, 2−1+1, 2−1+1) = (−4,2,2) = 2·(−2,1,1). This is an eigenvector with λ = 2.

**The column dependency.**
- Column 1 = 2·column 2 + column 3. Check: (2,−2,−2) + (1,1,1) = (3,−1,−1) ✓.
- So 1·c₁ − 2·c₂ − 1·c₃ = 0, i.e. A(1,−2,−1) = 0. The vector (1,−2,−1) is an eigenvector with λ = 0, because Ax = 0 = 0·x with x ≠ 0.
- Hence 0 is an eigenvalue and A is singular.
- Check: the rows give 3−2−1 = 0, −1+2−1 = 0 and 0.
- The three eigenvalues 1, 2, 0 sum to 3, which equals the trace 3−1+1 = 3.

**The operator M.**
- M = uvᵀ with u = (2,1,−2) and v = (1,3,1), since Mx = (vᵀx)u.
- vᵀu = 2+3−2 = 3 ≠ 0. So u is an eigenvector with λ = 3, because Mu = (vᵀu)u.
- Every x ≠ 0 with x₁ + 3x₂ + x₃ = 0 is sent to 0, so λ = 0.
- That is a plane. Basic solutions with free x₂, x₃:
  - x₂ = 1, x₃ = 0 gives (−3,1,0).
  - x₂ = 0, x₃ = 1 gives (−1,0,1).
- Check: −3+3 = 0 and −1+1 = 0. They are independent, since neither is a multiple of the other.
- So two independent eigenvectors belong to λ = 0.
- No matrix and no determinant was used.

**The matrix [[5,3],[12,0]] with the vector (1,c).**
- The image is (5+3c, 12). The first coordinate forces λ = 5+3c, and the second gives 12 = c(5+3c).
- So 3c² + 5c − 12 = 0, i.e. (3c−4)(c+3) = 0. Alternatively: c² + (5/3)c − 4 = 0, so (c + 5/6)² = 4 + 25/36 = 169/36, c = −5/6 ± 13/6.
- Hence c = 4/3 or c = −3.
- Checks:
  - c = 4/3: (5+4, 12) = (9,12) = 9·(1,4/3).
  - c = −3: (5−9, 12) = (−4,12) = −4·(1,−3).
- Cross-check by trace and determinant: trace 5 and det −36 give λ² − 5λ − 36 = 0, so λ = 9 and λ = −4 ✓.

### Item 2

**The characteristic equation for k = −2**, with B = [[−2,−1,−2],[0,−1,0],[−2,2,1]]:
- det(B − λI) with rows (−2−λ, −1, −2), (0, −1−λ, 0), (−2, 2, 1−λ).
- Expanding along row 2, the sign at position (2,2) is +:
  - det = (−1−λ)·[(−2−λ)(1−λ) − 4]
  - = (−1−λ)(λ² + λ − 6)
  - = −(λ+1)(λ+3)(λ−2) = 0.
- Check of the bracket: (−2−λ)(1−λ) = −2 + 2λ − λ + λ² = λ² + λ − 2, and subtracting 4 gives λ² + λ − 6.
- Completing the square: (λ + ½)² = 25/4, so λ = 2 or λ = −3.
- Eigenvalues: −1, −3, 2. Checks: trace −2 = −1−3+2 ✓. det B = (−1)·(−2−4) = 6 = (−1)(−3)(2) ✓.

**Eigenvectors.**

| λ | Matrix B − λI | Solution | Direct check |
|---|---|---|---|
| −1 | rows (−1,−1,−2), (0,0,0), (−2,2,2) | second row gives x₂ = x₁ − x₃; first row gives −2x₁ − x₃ = 0, so x₃ = −2x₁ and x₂ = 3x₁; vector (1,3,−2) | B(1,3,−2) = (−2−3+4, −3, −2+6−2) = (−1,−3,2) ✓ |
| −3 | rows (1,−1,−2), (0,2,0), (−2,2,4) | x₂ = 0 and x₁ = 2x₃, third row consistent; vector (2,0,1) | B(2,0,1) = (−6,0,−3) = −3·(2,0,1) ✓ |
| 2 | rows (−4,−1,−2), (0,−3,0), (−2,2,−1) | x₂ = 0 and x₃ = −2x₁; third row: −2x₁ + 2x₁ = 0 ✓; vector (1,0,−2) | B(1,0,−2) = (−2+4, 0, −2−2) = (2,0,−4) = 2·(1,0,−2) ✓ |

**Why 5 is not an eigenvalue.**
- det(B − 5I) = (−6)(25 + 5 − 6) = (−6)(24) = −144 ≠ 0.
- So B − 5I is invertible. If Bx = 5x, then (B − 5I)x = 0, so x = (B − 5I)⁻¹0 = 0.
- Therefore no x ≠ 0 exists, and 5 is not an eigenvalue.

**For which k is 4 an eigenvalue?**
- det(B_k − λI) = (−1−λ)[(k−λ)(1−λ) − 4].
- At λ = 4 the first factor is −5 ≠ 0. So we need (k−4)(−3) − 4 = 0, giving k − 4 = −4/3 and k = 8/3.
- Check: (−4/3)(−3) − 4 = 0 ✓. Then B − 4I is singular, so a nonzero null vector exists.

### Item 3

**Matrix C.**
- Trace 2 − 1 + 5 = 6, so the third eigenvalue is 6 − 1 − 3 = 2.
- det C = 1·3·2 = 6.

**2×2 matrix with trace 1 and det −6.**
- λ² − λ − 6 = 0, so (λ − ½)² = 25/4, giving λ = 3 or λ = −2.
- Check: the sum is 1 and the product is −6 ✓.

**[[7,3],[3,b]] with eigenvalue 8.**
- Let μ be the other eigenvalue.
- Trace: 7 + b = 8 + μ, so μ = b − 1.
- Determinant: 7b − 9 = 8μ = 8b − 8. This is linear in b with coefficient 7 − 8 = −1 ≠ 0, so b is uniquely determined: −b = 1, hence b = −1.
- Then μ = −2.
- Check: trace 6 = 8 − 2 ✓. det = −7 − 9 = −16 = 8·(−2) ✓. det(A − 8I) = (−1)(−9) − 9 = 0 ✓.

**Why the eigenvalues of any 3×3 matrix sum to the trace.**
- The characteristic polynomial has degree 3 and leading coefficient (−1)³. Its roots λ₁, λ₂, λ₃ are counted with multiplicity, nonreal ones included.
- So det(A − λI) = (λ₁−λ)(λ₂−λ)(λ₃−λ).
- On the right, the coefficient of λ² is +(λ₁ + λ₂ + λ₃).
- On the left, in the Leibniz formula the identity term (a₁₁−λ)(a₂₂−λ)(a₃₃−λ) has λ²-coefficient a₁₁ + a₂₂ + a₃₃. Every other permutation term omits at least two diagonal entries, so it has degree at most 1.
- Comparing coefficients gives λ₁ + λ₂ + λ₃ = a₁₁ + a₂₂ + a₃₃.

### Item 4

**B₋₂ + 4I.**
- (B + 4I)x = (λ + 4)x for each eigenpair.
- The eigenvalues are −1+4 = 3 with (1,3,−2), −3+4 = 1 with (2,0,1), and 2+4 = 6 with (1,0,−2).
- The eigenvectors are unchanged and their nonzero multiples. As a 3×3 matrix has only three eigenvalues, no others exist.
- Check against the trace: the trace of B + 4I is −2 + 12 = 10 = 3 + 1 + 6 ✓.

**F and G.**
- F = diag(1,2), with eigenvectors only the multiples of e₁ and e₂ (distinct eigenvalues).
- G = [[0,1],[−2,3]]. Its trace is 3 and its determinant is 0·3 + 2 = 2, so λ² − 3λ + 2 gives eigenvalues 1 and 2. The eigenvectors are (1,1) for 1 and (1,2) for 2, and none is a multiple of e₁ or e₂.
- F + G = [[1,1],[−2,5]], with trace 6 and determinant 5 + 2 = 7.
- λ² − 6λ + 7 = 0 gives (λ − 3)² = 2, so λ = 3 ± √2 ≈ 4.41 and 1.59.
- These differ from all sums 2, 3, 4.

**Second pair with the same individual spectra.**
- F and F′ = diag(2,1) give F + F′ = diag(3,3), with the eigenvalue 3 only.
- Or F + F = diag(2,4).
- Same individual spectra {1,2} and {1,2}, different sum spectra.

**Common eigenvector?**
- If F and G had a common eigenvector x with Fx = λx and Gx = αx, then λ + α ∈ {2,3,4} would be an eigenvalue of F + G.
- But the only eigenvalues of F + G are 3 ± √2, which lie outside {2,3,4}. So F and G have no common eigenvector.
- This matches the direct check above.

**H.**
- H = diag(1,3). It is not a multiple of I, because 1 ≠ 3. It is not a multiple of F, because 1:3 ≠ 1:2.
- It shares the eigendirections e₁ and e₂ with F.
- On e₁: F gives 1 and H gives 1, so F + H gives 2. On e₂: 2 + 3 = 5.
- A 2×2 matrix has only two eigenvalues, so the eigenvalues of F + H are 2 and 5. No determinant is needed.
- Alternative: H = F + I, with eigenvalues 2 and 3 on the same lines, and F + H = 2F + I has eigenvalues 3 and 5.

**Methods.** Everywhere I used a method from the path. For (1,c) I could instead use the characteristic equation, and the path teaches both.

## 3. Gaps

I found no blocking gap. The minor gaps:

1. **Task 3, last part (factoring over the complex numbers).**
   - **Assumed:** that a real polynomial of degree n factors completely into linear factors, with nonreal roots allowed.
   - **Status:** goal 2 only asserts "n Eigenwerte, mit Vielfachheiten gezählt, einige nicht reell". Goal 3 asserts the factorisation without justification, and no goal develops complex numbers or the fundamental theorem of algebra.
   - **Severity:** minor. The task itself defines the eigenvalues as these roots, and the argument can be reproduced from goal 3.

2. **Task 4, "no common eigenvector" and the full eigenspaces.**
   - **Assumed:** two logical steps. First, the contrapositive: no sum λ + α among the eigenvalues of F + G means no common eigenvector. Second, that A + cI has no eigenvalues or eigenvectors beyond the shifted old ones.
   - **Status:** goal 4 states the forward direction only. The second step also needs "n eigenvalues counted with multiplicity" from goal 2.
   - **Severity:** minor. Both are one-step reversals.

3. **Task 4, constructing F and G.**
   - **Assumed:** a recipe for building matrices with given eigenvalues and no common eigenvector.
   - **Status:** the path offers examples (D and B) and the fact that trace and determinant fix the spectrum, but no recipe for choosing nonzero off-diagonal entries.
   - **Severity:** minor. Imitating the examples plus trace and determinant suffices.

4. **Task 1, the (1,c) item.**
   - **Assumed:** solving a quadratic with leading coefficient 3, and deriving the quadratic in c.
   - **Status:** goal 1 shows the coordinate method on one example and gives only the factored result. Goal 2 teaches completing the square for monic quadratics.
   - **Severity:** minor. Dividing by 3 or factoring is school mathematics.

5. **Goal 1, projections onto subspaces beyond a line (no closing-task impact).**
   - **Assumed:** orthogonal projection onto planes or general subspaces.
   - **Status:** the prior knowledge covers projection onto a line only. The goal text justifies the plane case itself by the nearest-point argument.
   - **Severity:** minor and not needed in the closing task.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 24: Eigenvektoren, charakteristische Gleichung und Spur

## 1. Comparison with the official solution

I recomputed every numerical claim in the official solution, the rubric and my first answer. No mathematical error turned up in any of them.

| Item | First answer | Official | Verdict |
|---|---|---|---|
| 1, vector test | λ=1 for (1,−1,−1); (1,0,1) is no eigenvector (image (4,0,0)); λ=2 for (−2,1,1) | same | agree |
| 1, column relation | A(1,−2,−1)=0, so λ=0 | same | agree |
| 1, M | u=(2,1,−2) with λ=3. Kernel plane x₁+3x₂+x₃=0 with (−3,1,0), (−1,0,1) | same, with (3,−1,0), (1,0,−1) | agree; my vectors are the negatives and also independent |
| 1, (1,c) | 3c²+5c−12=0, so c=4/3 or −3, with λ=9 and −4 | same | agree |
| 2, polynomial | (−1−λ)(λ²+λ−6), roots −1, −3, 2 | same | agree |
| 2, eigenvectors | (1,3,−2), (2,0,1), (1,0,−2) | same | agree |
| 2, 5 and k | det(B−5I)=−144; k=8/3 | same | agree |
| 3 | third eigenvalue 2, det C=6; 2×2 gives 3 and −2; b=−1, other eigenvalue −2; Leibniz argument | same | agree |
| 4, shift | eigenvalues 3, 1, 6 with unchanged vectors | same | agree |
| 4, F, G, H | F=diag(1,2), G=[[0,1],[−2,3]] (F+G has 3±√2). H=diag(1,3), eigenvalues 2 and 5 | F, G, H=F+I as listed in part B (F+G has 3±√221); eigenvalues 3 and 5 | different but equally valid choices; each pair was checked on its own |
| 4, second pair | F with diag(2,1) | F with F | both valid |

One slip in my first answer: in the λ=−1 row of the eigenvector table I wrote "second row gives x₂=x₁−x₃". The second row of B+I is zero, so I meant the third row. The vector itself is right.

## 2. Grade of my first solution

The rubric sums to 20.0: item 1 gives 4.0, item 2 gives 4.25, item 3 gives 4.25 and item 4 gives 7.5.

- **Item 1:**
  - `eig-test` 0.25, `eig-zero` 0.25, `eig-rank-u` 0.5, `eig-rank-plane` 2.75, `eig-backward` 0.25.
  - Total 4.0. M was handled only through Mx=u(vᵀx), which the rubric allows.
- **Item 2:**
  - `char-poly` 3.25, `char-roots` 0.25, `char-vectors` 0.25, `char-reason` 0.25, `char-backward` 0.25.
  - Total 4.25. The "second row" label is at most a 0.25 deduction in `char-vectors`.
- **Item 3:**
  - `trace-third` 0.25, `trace-det` 0.25, `trace-pair` 0.25, `trace-backward` 1.75+1+0.5=3.25, `trace-reason` 0.25.
  - Total 4.25.
- **Item 4:**
  - `shift-values` 1.25, `shift-vectors` 1.25+0.75=2.0, `shift-pair` 0.5.
  - `shift-reason` 1+1.5+1=3.5. Both 3±√2 lie outside {2,3,4}, so the decision point counts.
  - `shift-common` 0.25.
  - Total 7.5.

The total is 20.0, or 19.75 if the label slip is penalised. A learner who followed the path and worked this way passes (pass mark 17).

## 3. Fair grading

**(a) Alternative methods.**
- All alternatives I tried keep full credit:
  - det(λI−B) instead of det(B−λI);
  - Leibniz expansion or elimination for the determinant;
  - a parametrised kernel for M;
  - Vieta with an unknown second eigenvalue for b;
  - the Nullraum comparison for the shift;
  - any other F, G, H.
- The one route that loses points is det(A−8I)=0 for b without a link to trace and determinant. The task says "allein aus Spur und Determinante", so this is an expressly required method, not a defect.

**(b) Small errors.** They cost little. The base rule caps a slip at 0.5 in the step where it arises, and follow-on work with the learner's own values keeps full credit. The shift-slip rows below also land at 19.5.

**(c) Counterexample ledgers.** Every case below was checked against the step text. The base is 20.

| Performance | Omission script and ledger | Declared | Valid alternative | Small slip |
|---|---|---|---|---|
| `rank-one-eigenvectors` | M written out as a matrix and only checked afterwards. `eig-rank-u` 0 and `eig-rank-plane` 0 by the joint zero rule. Item 1 gives 0.25+0.25+0+0+0.25=0.75, other items 16.0. Total **16.75** | 16.75 ✓ | Parametrisation x₁=−3x₂−x₃ gives 20 | (1,0,1) copied instead of (1,0,−1): −0.5, so 19.5 (the joint zero is explicitly lifted) |
| `characteristic-equation` | Bare polynomial, factorised, eigenpairs checked. `char-poly` 0, then 0.25+0.25+0.25+0.25=1.0 for item 2. Total 4.0+1.0+4.25+7.5=**16.75** | 16.75 ✓ | det(λI−B) gives 20 | λ²−λ−6 slip: `char-poly` −0.5. The root −1 survives, and the other roots have trivial kernels, which the rubric allows. 19.5 |
| `roots-to-eigenpairs` | Derivation present, eigenvectors a bare list. `char-poly` 0.25, `char-vectors` 0. The list is used in item 4, so `shift-vectors` stays 2. Item 2 gives 1.0. Total **16.75** | 16.75 ✓ | Guess-and-verify counts as full (see finding 2) | Vector copy slip: ≤0.25 in `char-vectors`, so 19.75 |
| `trace-determinant-reverse` | Bare b=−1, μ=−2 with a numeric check. `trace-backward` 0, `trace-pair` kept 0.25. Item 3 gives 1.0. Total **16.75** | 16.75 ✓ | Vieta system gives 1.75+1+0.5, so 20 | det written 7b−3: relation 1.25, b=5 gets 1, μ=4 gets 0.5, so 19.5 |
| `shift-by-ci` | Values 3, 1, 6 and vectors copied without proof. `shift-values` 0, `shift-vectors` 0. Item 4 gives 4.25. Total **16.75** | 16.75 ✓ | Nullraum comparison gives 20 | One shifted value wrong: `shift-values` 0.75, so 19.5 |
| `sum-spectra-comparison` | F, G fully proven plus the decision, but no second pair. `shift-reason` capped at 0.25. Total **16.75** | 16.75 ✓ | Second pair (G,G) gives 20 | 2F quoted as 2,3: −0.5, so 19.5 |
| `sum-counterexample` | F, G both diagonal, so F+G has eigenvalue 3 inside {2,3,4}. `shift-pair` 0, `shift-reason` 0.25, `shift-common` 0.25. Item 4 gives 3.75. Total 12.5+3.75=**16.25** | 16.25 ✓ | My F, G gives 20 | det(F+G) written 3 instead of 7: −0.5, so 19.5 |

- **Ceilings.** No declared ceiling is false, and each is reachable.
- **Pass mark.** Every omission scenario stays below 17.
- **Partial credit and the core.** In no case does the evidence cited for partial credit establish the omitted core.
- **Partial points of `sum-counterexample`.** The 0.25 in `shift-reason` is the general link between a common eigenvector and a sum eigenvalue, which is not the omitted counterexample.
- **Goal coverage.** Goal 1 is covered by `rank-one-eigenvectors`. Goal 2 is covered by `characteristic-equation` and `roots-to-eigenpairs`, goal 3 by `trace-determinant-reverse`, and goal 4 by three performances.

## 4. Gaps revisited

Part B changes the gap list as follows.
- **Gap 2 (reversal).** The official solution and rubric use the contrapositive of the common-eigenvector rule and the reversal "subtract 4x" without teaching them. Both are one-line logic, so this stays minor.
- **Gap 3 (building F, G).** This is now covered. The official recipe is a 2×2 trace and determinant argument with bc=ad−2, and H=F+I follows from the shift rule.
- **Gap 4 (leading coefficient 3).** This stays minor. The official solution also factors (3c−4)(c+3) directly.
- **Gap 1 and gap 5.** Both are unchanged.
- **New use in the rubric.** The rubric accepts det(λI−A) and the symmetry λ↦6−λ. Both follow from det(tA)=tⁿdet A and from school arithmetic. There is no "Additional prior knowledge" section in this block.

## 5. Cards

All four cards are mathematically correct and consistent with the path. None needs a shared origin from outside the block.

## Findings

- **listed (E)** · steps `shift-values` / `shift-vectors` · A script that recites the shift rule (eigenvalues +4, vectors unchanged) with concrete assignments but no one-line proof sits in a gray zone. A lenient grader could read the recital as the required "Begründung" and give about 2.0 of 3.25, so 18.75 and a pass. The text "Zahlen zu erhöhen und Vektoren zu übernehmen genügt allein nicht" and "Beweis" points to 0 and 16.75 · Reason for the label: the wording steers a careful grader to the zero reading, so it does not force a wrong grade.
- **listed (E)** · steps `char-poly` / `char-vectors` · `char-poly` accepts "die Probe eines konkreten Eigenvektors" and `char-vectors` demands an unspecified "Beleg", while the task says "aus dem zugehörigen Nullraum". A guessed, multiplied-out vector earns full credit without any null-space computation · Reason for the label: the check B x=λx proves the eigenpair completely, so no wrong result follows.
- **listed (E)** · step `trace-backward` · The sentence that (7−8)(b−8)−9=0 "zeigt nur die Verschiebung" is cryptic. It seems to say the equation counts only if linked to trace and determinant · Reason for the label: the next sentence states the condition, so a careful grader reads it correctly.
- **listed (F)** · task item 4 / step `shift-pair` · The task does not say whether F+G may have nonreal eigenvalues. The goal-1 comic fixes real eigenvalues only, while goal 2 and task item 3 count nonreal roots. A pair with F+G eigenvalues 3±i is not addressed by the rubric · Reason for the label: goal 2 and item 3 show that nonreal roots count, so a careful grader accepts it.
- **note** · step `shift-reason` · The 1-point decision on a common eigenvector is capped at 0.25 whenever the second-pair comparison is missing. A script with a perfect decision but no second pair loses it. This coupling is what keeps the performance below the pass mark; without it the script would reach 17.5 · Reason for the label: a rule on the distribution of points, stated explicitly in the text.
- **note** · general · Points are heavily weighted toward the gate steps and uneven elsewhere:
  - `eig-rank-plane` gives 2.75 for choosing two vectors from a plane equation.
  - `char-poly` gives 3.25 against 0.25 for each root step.
  - The `shift-values` increments are 0.5, 0.75 and 1.25.
  - The joint zero on M removes 3.25 points for a missing second vector.
  - Item 4 carries 37.5% of the points.
  · Reason for the label: wishes about the distribution of points.
- **note** · general · Some sub-skills of the goals are not examined, although every goal has a gating performance:
  - projection eigenvectors (goal 1);
  - triangular matrices and eigenspaces with several free variables (goal 2);
  - the defective shift (goal 4).
  · Reason for the label: the central skill of each goal is tested; the omitted parts are secondary.
- **note** · step `char-vectors` · My first answer's label "second row" for the third row of B+I is a pure Beschriftungsfehler. The rubric caps its cost at the step's 0.25 · Reason for the label: no effect on the pass decision or the verdict.
- **note** · card 1 · The back reads "Wenn Ax=λx … gilt, seinen Eigenwert" (an elliptical, ungrammatical clause). No card covers the rank-one or projection reading of eigenvectors that item 1 uses · Reason for the label: wording and emphasis, not a content error.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1, Eigenvektoren erkennen / Recognize eigenvectors.** The definition, the rule that λ = 0 is allowed but x = 0 is not, and the singular/N(A) link are the same in both. The rank-one and projection rules are the same, as are all worked examples. These are A = [[6,1],[−12,−1]] with eigenvalues 3 and 2, the rank-one matrix with v^T u = 1 and 0, and P = (1/10)[[9,3],[3,1]]. The kernel-containing-image example is the same: u = (1,−2,1), v = (2,1,0), v^T u = 2 − 2 = 0, plane 2x₁ + x₂ = 0 with basis (1,−2,0), (0,0,1). The parametrized direction (1,c) gives 4 − c = c(1+2c), hence (c−1)(c+2) = 0, so c = 1 or −2. (0,1) ↦ (2,−1) in both. The image description and lecture segments agree. In the comic, A = [[4,1],[2,3]] gives eigenvalues 5 and 2, M = [[3,1],[6,2]], R = u v^T with λ₁ = 5 and c = −2, all identical.

**Goal 2, charakteristische Gleichung / characteristic equation.** The derivation, the degree-n statement, possibly nonreal roots, and the triangular case match. The quadratic completion conditions (>0, =0, <0) match. Examples agree: λ² − 5λ + 6, nullspaces (1,−3) and (1,−4), the matrices λ² − 4λ + 5 and λ² − 6λ + 9, and B with eigenvalues 3, 2, 4. For B, the vector (0,1,1) gives B(0,1,1) = (0,4,4). The triple-row example agrees: 4x₁ + 2x₃ = 0 and 4x₂ − 4x₃ = 0 give (−1,2,2). The backward check agrees: 2(t+1) − 6 = 0 and (2,−3) at t = 2. The comic is identical: λ² − 3λ − 10, eigenvalues 5 and −2, det(A − I) = −12, M with eigenvalues 5 and −1, c = 2.

**Goal 3, Spur und Determinante / trace and determinant.** The coefficient (−1)ⁿ, the λⁿ⁻¹ argument and the "≥ two diagonal entries omitted" claim match. Examples agree: trace 5 and det 6, trace 9 and det 24, trace 3 and det −10. The backward problem agrees: 6(b−2) = 4b−6 gives b = 3 and the other eigenvalue 1. The diagonal matrices (1,6,6) and (2,2,9) both have trace 13 and det 36. The h-construction agrees: trace 5, det −9, kernel plane for h = 0 and the x₁-axis for h = 1. In the comic, λ₃ = 9 and det = −54 (check: 2·(−3)·9), and trace 7 gives λ₂ = 8.

**Goal 4, Verschiebung / shift.** The shift proof, the common-eigenvector statement, the AB eigenvalue λα, and the [[0,1],[0,0]] example match. In the example sums, A = [[5,3],[3,−3]] has eigenvalues 6 and −4, B = [[5,1],[−20,−4]] has 1 and 0, A + B has λ² − 3λ − 2, and the integer sums are 7, 6, −3, −4. The D, B comparison agrees: D + D has eigenvalues 0 and 4, D + B has λ² − 4λ + 2, so 2 ± √2. In the comic, A + 3I has eigenvalues 8 and 1, D + B has λ² − 6λ + 6, and M − 3I has eigenvalues −5, −2, 1 with 10 along v₃. All match.

**Prior knowledge (43 goals).** The ID lists are identical. I checked every numeric example against the other edition and found no difference. These include the Leibniz example det M = −126, the recurrence D_n = 2ⁿ⁺¹ − 1, the cofactor examples, LU/PA = LU, the orthogonality and projection examples, and the det of (0,2,1),(2,0,1),(0,4,h).

**Closing task items 1–4.** The matrices, vectors and numbers are the same: A, M x = (x₁+3x₂+x₃)(2,1,−2), [[5,3],[12,0]], B_k, C, [[7,3],[3,b]], B₋₂ + 4I, and the {2,3,4} exclusion. The prohibitions and the "keep both exclusions on H" requirement are the same. The grading principle is the same (0.5 slip cap, carry-forward, maintained misconception).

**Model solution.** Every number matches. The 5 + 3c result gives c = 4/3 and −3 with eigenvalues 9 and −4. det(B₋₂ − 5I) = −6·(28 − 4) = −144. k = 8/3. The three eigenvectors (2,0,1), (1,0,−2), (1,3,−2) are the same. F, G, F + G have det −212, eigenvalues 3 ± √221, eigenvectors (1,−3), (1,−4), (3,1), (5,2), and H = F + I with F + H having eigenvalues 3 and 5.

**Scoring steps.** The points are identical in both editions: 0.25, 0.25, 0.5 (partial 0.25), 2.75 (−0.25 for a missing eigenvalue), 0.25, 3.25 (0 / 0.25 / 0.5 cap), 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 3.25 (1.75 + 1 + 0.5), 0.25, 1.25 (0.5 / 0.75 / 1.25), 2 (1.25 + 3×0.25; 0.5 / 0.75 for one or two cases), 0.5, 3.5 (1 + 1.5 + 1; 0.25 fallbacks), 0.25. The total is 20 in both editions. The joint-zero rule for the two M steps, the dependent-pair slip rule, and the pass mark of 17 are the same.

**Indispensable performances.** All seven have the same step sets and partial points, and the same ceilings. These are 16.75 ×6 and 16.25 for sum-counterexample, checked as 20 − (step sum) + partial: rank-one 3.25, char-eq 3.25, roots 3.5 + 0.25, trace 3.5 + 0.25, shift 3.25, comparison 3.5 + 0.25, counterexample 4.0 + 0.25.

**Cards (4).** The cards state the same content: the eigenvector definition and λ = 0 ↔ singular; det(A − λI) = 0 and N(A − λI); sum = trace and product = det with multiplicities; the shift and the common-eigenvector condition.

No content difference found.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:948ad503efa49c17a3901db2e1e752757b97ccf29301880dbe82d7aacc48ac96`, priorKnowledgeSha256 `sha256:51c6ff7bfe7d7a06c890dfd7ccd97b8be40538abfd20f6b64ed193fea65bec97`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
