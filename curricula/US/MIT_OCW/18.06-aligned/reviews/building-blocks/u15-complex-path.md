# Reading of the path · Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen

| | |
|---|---|
| Block | Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen (`864ba1c6-4412-5295-a85c-6e57f4e05006`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:762733e0c5b76790a2cc158b49d7924b4887053a68a9c27780e89df1198349f3` |
| priorKnowledgeSha256 | `sha256:57c21ff9f0f04cd5de8785508541602e21adb3a03a5eeee2e488fa94527d1c92` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 36: complex numbers, complex vectors, Hermitian matrices

I did not run anything. All arithmetic was done by hand and re-checked by substitution.

## 1. The path

**Big question:** how to measure length and right angles when entries are complex.

**Goal 1, computing with complex numbers.**
- **Teaches:** arithmetic, conjugate, modulus and division (multiply by w̄). Also real quadratics with negative discriminant by completing the square, z^n = 1, z^n = c, and equations containing z̄.
- **Carried by:** the pair z = 3+2i, w = 1−4i, with sum, product, quotient and its check by multiplication, and the moduli. Also λ² − 6λ + 34, the roots of unity for n = 2, 3, 4, 8, and z⁴ = −4.
- **After the goal:** the learner can do all the number arithmetic in the closing task. For z^n = c they can build the family z0·w^k once they have z0 and an explicit w.
- **Explicit step from example to method:** mostly yes. The formulas for products, quotients and completing the square are stated generally.
  - z^n = c ⇒ z0·w^k is also general.
  - The existence of w = e^{2πi/n} is only asserted. Explicit values appear for n = 2, 3, 4, 8 only. How to obtain w for other n (6, 12) is never shown.
  - The "even powers of w solve z⁴ = 1" remark is made only for n = 8.
  - That z0·w^k are *all* solutions is not spelled out. It needs (z/z0)^n = 1.
  - There is no technique for "smallest k with h^k = 1". Only listing the powers by multiplication works.
- **Order:** it must come first, and it does. The goal text is very dense, with several sub-skills in one block. The "Messwerte" paragraph (reverse questions) is compressed.

**Goal 2, norms, inner products, unitary matrices.**
- **Teaches:** why z^T z fails and x^H y works (first factor conjugated), orthogonality, Pythagoras, projection, A^H and (AB)^H, and complex eigenvectors of real matrices with conjugate pairs. It also teaches unitary matrices (U^H U = I, U⁻¹ = U^H, |λ| = 1) and completing a unitary matrix with v = (−b̄, ā) and the phase factor η.
- **Carried by:**
  - x = (2−i, 1+3i), y = (3+i, 1−2i) for norms, orthogonality and Pythagoras.
  - The projection of (1+3i, 2) onto (1, 2−i).
  - M = [[1,−2],[5,3]] with λ = 2 ± 3i.
  - The unitary V with entries /5.
- **After the goal:** the learner can do every vector and matrix item of the task. These are norms, orthogonality, solving for c, projection with check, eigenvector and conjugate eigenvector, completing and modifying a unitary matrix, inverses, and |λ| = 1.
- **Explicit step from example to method:** yes for norms, projection and unitary matrices, since the formulas are general. For eigenvectors the first-row recipe is shown only in the example, with a second-row check. Why one row suffices (the other row is dependent) is not said, but the check is modelled.
- **Order:** helps. It uses goal 1 and the prior eigenvalue goals directly.

**Goal 3, Hermitian matrices.**
- **Teaches:** A^H = A, x^H A x real, real eigenvalues, orthogonal eigenvectors for distinct eigenvalues, iB Hermitian when B^H = −B (so purely imaginary eigenvalues), and A = UΛU^H.
- **Carried by:** general proofs plus H = [[6, 1−3i],[1+3i, −3]] with λ = 7, −4, with the decomposition and the energy check.
- **After the goal:** the learner can reproduce both proofs for any Hermitian matrix. They can handle B and, in principle, build a Hermitian matrix from eigenvalues and orthonormal vectors.
- **Explicit step from example to method:** very good for the two proofs, which are general and not tied to H. Two things are thin:
  - For B^H = −B only the eigenvalue statement is given. The eigenvector statement is not.
  - The construction "from chosen eigenvalues and orthonormal vectors" is a single sentence. The recipe for the second vector sits in goal 2's last paragraph, so the learner must combine both goals.
- **Order:** helps, because it needs the unitary and norm tools of goal 2. The construction is split across goals 2 and 3.

## 2. My solution of the closing task

### Item 1

- **z̄1·z2:** (5+2i)(1+3i) = 5 + 15i + 2i + 6i² = **−1 + 17i**.
- **|z1|:** √(25+4) = **√29**.
- **|z1z2|:** |z1||z2| = √29·√10 = **√290**. Check: z1z2 = 11 + 13i and 121 + 169 = 290.
- **z1/z2:** (5−2i)(1−3i)/10 = (5 − 15i − 2i + 6i²)/10 = **(−1 − 17i)/10**.
  - Check: (1+3i)(−1−17i) = −1 − 17i − 3i − 51i² = 50 − 20i, and 50 − 20i divided by 10 is 5 − 2i. ✓
- **z − 3z̄ = 4 + 8i:** with z = a+bi the left side is −2a + 4bi. So a = −2, b = 2 and **z = −2 + 2i**.
  - Check: −3z̄ = 6 + 6i, and −2 + 2i + 6 + 6i = 4 + 8i. ✓
- **Eigenvalues of R:** tr = 6, det = 8 + 5 = 13. Then (λ−3)² = 9 − 13 = −4, so **λ = 3 ± 2i**.
- **R_t:** tr = 6, det = 8 − t, so (λ−3)² = 1 + t. The eigenvalues are nonreal exactly when 1 + t < 0, that is **t < −1**.
- **h = (√3+i)/2:**
  - h² = (3 + 2√3 i − 1)/4 = (1+√3 i)/2.
  - h³ = (1+√3 i)(√3+i)/4 = (√3 + i + 3i − √3)/4 = i.
  - h¹² = (h³)⁴ = i⁴ = 1. ✓
- **Smallest k.** The powers of h are:

  | k | h^k |
  |---|---|
  | 1 | (√3+i)/2 |
  | 2 | (1+√3 i)/2 |
  | 3 | i |
  | 4 | (−1+√3 i)/2 |
  | 5 | (−√3+i)/2 |
  | 6 | −1 |
  | 7 | (−√3−i)/2 |
  | 8 | (−1−√3 i)/2 |
  | 9 | −i |
  | 10 | (1−√3 i)/2 |
  | 11 | (√3−i)/2 |
  | 12 | 1 |

  - h⁴ and h⁵ come from multiplying by h. For k ≥ 7, h^(6+j) = −h^j.
  - None of h¹ to h¹¹ equals 1, so the smallest k is **12**. The same list shows **m = 3**, and m is unique because the 12 values are distinct.
- **z⁶ = −64.**
  - z0 = 2i works: (2i)⁶ = 64·i⁶ = 64·i² = −64.
  - Let w = h² = (1+√3 i)/2. Then w⁶ = h¹² = 1, and its powers are 1, (1+√3 i)/2, (−1+√3 i)/2, −1, (−1−√3 i)/2, (1−√3 i)/2, all distinct. These are the six solutions of z⁶ = 1.
  - Family: z_k = 2i·w^k, k = 0, …, 5. Explicitly the solutions are **2i, −√3+i, −√3−i, −2i, √3−i, √3+i**.
  - Why this is all of them: if z⁶ = −64 = z0⁶, then (z/z0)⁶ = 1, so z/z0 is one of the six w^k. The six numbers are distinct because z0 ≠ 0 and the w^k are distinct.
  - Check of a solution that is neither real nor a multiple of i:
    - (√3+i)² = 2 + 2√3 i.
    - (√3+i)³ = (2+2√3 i)(√3+i) = 2√3 + 2i + 6i − 2√3 = 8i.
    - (√3+i)⁶ = (8i)² = −64. ✓

I would naturally use polar form (r = 2, angles 30° + 60°k). The path does not teach that. The equivalent taught method is z0·w^k, so nothing is lost.

### Item 2

- **Norms:**
  - ‖x‖² = 2 + 5 + 9 = 16, so **‖x‖ = 4**.
  - ‖y‖² = 5 + 5 + 1 = 11, so **‖y‖ = √11**.
- **x^H y:**
  - (1−i)(1+2i) = 3 + i.
  - (2+i)(−2−i) = −3 − 4i.
  - (−3i)(−1) = 3i.
  - Sum = **0**, so x and y are orthogonal.
- **‖x+y‖²** = 16 + 11 = **27** by Pythagoras. Check: x+y = (2+3i, −2i, −1+3i) and 13 + 4 + 10 = 27. ✓
- **c:** the condition is conj(2+i)(1+3i) + c̄(1−i) = 0.
  - (2−i)(1+3i) = 5 + 5i.
  - c̄ = −(5+5i)/(1−i) = −(5+5i)(1+i)/2 = −5i.
  - So **c = 5i**.
  - Check: (−5i)(1−i) = −5 − 5i, and this plus 5 + 5i is 0. ✓
- **Projection of b onto a:**
  - a^H b = (2−i)·4 + (1+3i) = 9 − i.
  - a^H a = 5 + 1 = 6.
  - p = ((9−i)/6)·(2+i, 1) = **((19+7i)/6, (9−i)/6)**, using (9−i)(2+i) = 19 + 7i.
  - Error e = b − p = ((5−7i)/6, (−3+19i)/6).
  - a^H e = [(2−i)(5−7i) + (−3+19i)]/6 = [(3−19i) + (−3+19i)]/6 = 0. ✓
- **Eigenvectors of R:**
  - Take λ = 3 + 2i. Then R − λI = [[1−2i, −5],[1, −1−2i]].
  - The first row gives **x = (5, 1−2i)**.
  - Second-row check: 5 + (−1−2i)(1−2i) = 5 − 5 = 0.
  - Direct check: Rx = (15+10i, 7−4i) = (3+2i)x. ✓
  - The conjugate vector **(5, 1+2i)** belongs to 3 − 2i, with no second elimination.
- **d:**
  - Column 1 has |6+3i|² + 4 = 49, so it is a unit vector.
  - Orthogonality: (6−3i)·2 + 2d = 0, so **d = −6 + 3i**.
  - Column 2 then has norm² 4 + 45 = 49. ✓
- **W:**
  - With u = ((6+3i)/7, 2/7), the perpendicular vector is v = (−2, 6−3i)/7.
  - The second column is ηv with |η| = 1. The top entry −2η/7 = 2i/7 gives η = −i.
  - The bottom entry is −i(6−3i)/7 = (−3−6i)/7.
  - W = (1/7)[[6+3i, 2i],[2, −3−6i]].
  - Orthonormal: u^H(ηv) = η·0 = 0, and |η| = 1 keeps the length.
  - Direct check: (6−3i)(2i) + 2(−3−6i) = 12i + 6 − 6 − 12i = 0, and 4 + 45 = 49. ✓
- **Inverses** (V⁻¹ = V^H, W⁻¹ = W^H):
  - V⁻¹ = (1/7)[[6−3i, 2],[2, −6−3i]].
  - W⁻¹ = (1/7)[[6−3i, 2],[−2i, −3+6i]].
  - I multiplied out W^H W = I as a check.
- **Solving Wx = (7, 7i):** x = W^H(7, 7i) = [[6−3i, 2],[−2i, −3+6i]](1, i).
  - First entry: 6 − 3i + 2i = 6 − i.
  - Second entry: −2i + (−3+6i)i = −2i − 3i − 6 = −6 − 5i.
  - So **x = (6−i, −6−5i)**.
  - Check:
    - (6+3i)(6−i) + 2i(−6−5i) = (39+12i) + (10−12i) = 49, which gives 7. ✓
    - 2(6−i) + (−3−6i)(−6−5i) = (12−2i) + (−12+51i) = 49i, which gives 7i. ✓
- **|λ| = 1 for V:** V^H V = I. If Vx = λx with x ≠ 0, then ‖x‖ = ‖Vx‖ = |λ|‖x‖, so |λ| = 1.

### Item 3

- **K Hermitian:** the diagonal 2, −1, 5 is real. Then p = conj(4) = **4**, q = conj(1+2i) = **1−2i**, r = conj(3i) = **−3i**.
- **a^H K a is real:** it is a 1×1 matrix, so its conjugate equals its conjugate transpose, a^H K^H a = a^H K a. A number equal to its conjugate is real.
- **Eigenvalues real:** if Kx = λx with x ≠ 0, then x^H K x = λ x^H x. The left side is real and x^H x = ‖x‖² > 0, so λ is real.
- **Eigenvectors orthogonal:** let Kx = λ1x, Ky = λ2y, λ1 ≠ λ2.
  - (Kx)^H y = λ̄1 x^H y = λ1 x^H y, because λ1 is real.
  - Also (Kx)^H y = x^H K^H y = x^H K y = λ2 x^H y.
  - So (λ1 − λ2) x^H y = 0 and x^H y = 0.
  - The proofs use only K^H = K, so they hold for arbitrary eigenvectors.
- **B:**
  - B^H = [[−2i, −4−7i],[4−7i, 3i]] = −B.
  - So iB is Hermitian, since (iB)^H = (−i)(−B) = iB.
  - If Bx = λx, then (iB)x = iλx, so iλ is real. Hence λ is purely imaginary or 0.
  - For eigenvectors of B with λ1 ≠ λ2, they are eigenvectors of iB with the distinct real eigenvalues iλ1 ≠ iλ2. So they are orthogonal.
  - Plausibility check, not part of the path's method: tr B = −i, det B = 71. For λ = it the equation is −t² − t + 71 = 0, which has real roots t.
- **G:**
  - u1 = (1, 3+2i)/√14, because ‖(1, 3+2i)‖² = 14.
  - Second vector: v = (−3+2i, 1), from (−b̄, ā) with (a, b) = (1, 3+2i). It has norm² 14, and x^H v = (−3+2i) + (3−2i) = 0.
  - **G = UΛU^H** with U = (1/√14)[[1, −3+2i],[3+2i, 1]], Λ = diag(8, −6), and U^H = (1/√14)[[1, 3−2i],[−3−2i, 1]]. The outer factors are inverse to each other because U is unitary.
  - Multiplied out: G = (1/14)[8·[[1, 3−2i],[3+2i, 13]] − 6·[[13, −3+2i],[−3−2i, 1]]] = **[[−5, 3−2i],[3+2i, 7]]**.
  - Checks:
    - G is Hermitian.
    - tr = 2 = 8 + (−6).
    - det = −35 − 13 = −48 = 8·(−6).
    - G(1, 3+2i) = (−5 + 13, 8(3+2i)) = 8(1, 3+2i). ✓

## 3. Gaps

No blocking gap. Four minor ones.

1. **Item 1, z⁶ = −64: an explicit primitive 6th root of unity.**
   - **Assumed:** an explicit w with w⁶ = 1 whose powers are all six solutions of z⁶ = 1.
   - **What the path gives:** explicit w only for n = 2, 3, 4, 8, plus the bare existence claim.
   - **How to bridge:** w = h² from the task's own h, or z⁶ − 1 = (z³−1)(z³+1) with the n = 3 roots from goal 1.
   - **Severity:** minor.
2. **Item 1, completeness of the family.**
   - **Assumed:** that z0·w^k are all solutions, not only solutions.
   - **What the path gives:** goal 1 shows only that they are solutions.
   - **How to bridge:** (z/z0)⁶ = 1 together with "exactly n solutions of z^n = 1", which the path does state.
   - **Severity:** minor.
3. **Item 1, smallest k with h^k = 1.**
   - **Assumed:** a way to decide the exact order of h.
   - **What the path gives:** no discussion of the order of a root of unity. It also does not say that h equals e^{2πi/12}.
   - **How to bridge:** compute and list all 12 powers by multiplication, as I did.
   - **Severity:** minor.
4. **Item 3, B: eigenvectors to distinct eigenvalues.**
   - **Assumed:** orthogonality for B^H = −B.
   - **What the path gives:** the "Imaginäre Eigenwerte" paragraph covers eigenvalues only.
   - **How to bridge:** transfer via iB as above, or rerun the direct proof with λ̄ = −λ.
   - **Severity:** minor.

**Thin spots, not gaps:**
- The construction of a Hermitian matrix from given eigenvalues and one eigenvector (item 3, G) rests on one sentence in goal 3 and the completion paragraph in goal 2. The learner has to combine them.
- Why the first row of A − λI suffices for the eigenvector (item 2) is shown only by example with a check.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 36 (part B added)

I did not run anything. Every figure below was re-derived by hand, including the point totals and the ceilings.

## 1. Comparison with the official solution

**Item 1: all results agree.**
- Values: z̄₁z₂ = −1+17i, |z₁| = √29, |z₁z₂| = √290, z₁/z₂ = (−1−17i)/10, z = −2+2i.
- R has eigenvalues 3±2i, and R_t has nonreal eigenvalues exactly for t < −1.
- h¹² = 1, k = 12, m = 3.
- The six roots of z⁶ = −64 are ±(√3+i), ±2i and ±(√3−i).
- The official route takes z₀ = 2h and w = h². I took z₀ = 2i and the same w. We get the same set of six roots.
- The official powers h … h¹¹ are listed correctly. The remark "h and h² are neither real nor real multiples of i" is terse but sound. It also rules out ±ih, ±ih² as equal to 1, because ih real would force h to be imaginary.
- **Official solution:** it never argues completeness, although the task demands it ("begründe, warum sie alle Lösungen enthält"). It says only that the six numbers are distinct and solve the equation. Two steps are missing:
  - that every solution z has (z/z₀)⁶ = 1;
  - that w = (1+i√3)/2 has six distinct powers.
- **My solution:** I gave both steps.

**Item 2: all results agree.**
- ‖x‖ = 4, ‖y‖ = √11, x^H y = 0, ‖x+y‖² = 27, and x^T y = −6 as the warning value.
- c = 5i, p = ((19+7i)/6, (9−i)/6), and the error is orthogonal to a.
- d = −6+3i, with V⁻¹ = V^H.
- W = (1/7)[[6+3i, 2i],[2, −3−6i]], W⁻¹ = W^H, and x = (6−i, −6−5i).
- |λ| = 1 for the eigenvalues of V.
- Eigenvector: I eliminated with the first row and got (5, 1−2i). The official solution uses the second row and gets (1+2i, 1). These are proportional (multiply by (1+2i)/5). The conjugate vector is likewise proportional.

**Item 3: all results agree.**
- p = 4, q = 1−2i, r = −3i.
- Both general proofs are the same, and B^H = −B, so iB is Hermitian.
- G = [[−5, 3−2i],[3+2i, 7]], with the same u₂ = (−3+2i, 1)/√14. I checked trace, determinant and the eigenvector equation.

The official solution contains no mathematical error. The scoring steps fit the task text, with the omission noted above.

## 2. My grade

| Step | Points | My solution |
|---|---|---|
| cn-arith | 0.25 | all six values, h¹² by multiplication |
| cn-divide | 0.25 | quotient and check |
| cn-conj | 0.25 | z = −2+2i |
| cn-quadratic | 0.25 | 3±2i and t < −1 |
| cn-roots | 0.25 | six roots and a check |
| cn-roots-why | 3.5 | family 2i·w^k, validity, completeness |
| cv-orth | 1.25 | norms, x^H y = 0, Pythagoras |
| cv-backward | 1 | c = 5i |
| cv-project | 1 | p and the orthogonality check |
| cv-eigen | 0.25 | (5, 1−2i) and its conjugate |
| un-backward | 3.5 | d and W from v = (−b̄, ā) with phase η = −i |
| un-inverse | 3.5 | V⁻¹, W⁻¹, x, and the check |
| un-eigen | 0.25 | via ‖Vx‖ = ‖x‖ |
| he-define | 0.25 | p, q, r |
| he-eigen | 0.25 | |
| he-orth | 3.5 | both general proofs |
| he-skew | 0.25 | |
| he-build | 0.25 | |

**Total: 20 of 20.** The step weights themselves add up to 20.00. A learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Other correct methods.**
- **Accepted by the rubric text:**
  - polar form for the roots;
  - the quadratic formula for the eigenvalues;
  - y^H x or the reversed-order inner product;
  - any nonzero multiple of an eigenvector;
  - the direct proof of imaginary eigenvalues;
  - the phase-factorisation route for W⁻¹;
  - an unknown-entries ansatz for G.
- **Risk:** the factorisation z⁶+64 = (z²+4)(z⁴−4z²+16) with completing the square is correct and complete. It is not literally a "family", so a text-following grader may cap it at 0.25 in `cn-roots-why`. The task does ask for a family, so this is defensible.
- **Penalised by the task itself, not by the rubric:** adding x+y, using eigenvalues of V, and eliminating to solve Wx = b. All of these are excluded in the task text.

**(b) Small errors.**
- A single slip costs at most 0.5, and follow-on errors cost nothing. Several steps are explicitly scored "with the self-stated values", and the Fiscal result of an early slip does not propagate.
- **Weak point:** "genau einmal" can be read as once per slip or once per submission.
- **Weak point:** inside the 3.5-point steps the rubric does not say how the partial credit is split.

**(c) Indispensable performances.**
- I checked the ceilings. Dropping a 3.5-point step and keeping the 0.25 allowance gives 20 − 3.5 + 0.25 = 16.75, which is below 17. This holds for all five performances.
- Goal 1 is protected by `cn-roots-why`. Goal 2 is protected by three performances. Goal 3 is protected by `hermitian-proofs`.
- Several sub-skills are not protected. These are the spectral decomposition A = UΛU^H (`he-build`), the complex eigenvector of a real matrix (`cv-eigen`) and the basic complex arithmetic. Each carries about 0.25 points, so a script can skip them and still pass.

## 4. Gaps again

- **Explicit w for n = 6:** my first gap stays. The official solution uses h² without comment. The route is available from the task's own h, or from z⁶−1 = (z³−1)(z³+1).
- **Completeness of the family:** my first gap stays, and now the official solution leaves it out too. The taught pieces are enough: (z/z₀)ⁿ = 1 together with "exactly n solutions".
- **Order of h:** listing the powers is the only route, as in my first answer. The official solution does the same.
- **B^H = −B, eigenvectors:** the path states only the eigenvalue result. However, "Bx = λx ⇒ (iB)x = iλx" is in the path text, so the transfer to eigenvectors is one line.
- **New:** the rubric and the official solution use terms and methods the path does not teach. These are the Rayleigh quotient, the "Adjungiertengleichung", a degree argument and the angle condition.
- **Revised:** the thin spots in my first answer ("why one row suffices", and the construction of a Hermitian matrix being split across goals 2 and 3) do not change after seeing part B.
- No gap is blocking.

## 5. Cards

- The four cards are mathematically correct and agree with the path. This covers the n = 3, 4, 8 roots, w̄ = wⁿ⁻¹, the inner-product formulas, U⁻¹ = U^H, |λ| = 1 and both proofs.
- **Coverage is thin:** nothing on the z^n = c family, which is the largest single indispensable skill. Nothing on projection, completing a unitary matrix, or the conjugate eigenvector.
- Card 4 compresses the chain "λ₁x^Hy = x^HAy", which silently uses (Ax)^H y = λ̄₁x^Hy with λ₁ real.

## Findings

- **fix** · cn-roots-why · The official solution never gives the completeness argument the task text demands. It states only that the six numbers are distinct and solve the equation. It does not show that every solution z has (z/z₀)⁶ = 1, nor that w = (1+i√3)/2 has six distinct powers.
- **note** · goal "Mit komplexen Zahlen rechnen" · Explicit w is given only for n = 2, 3, 4, 8. For n = 6 the learner must use h² or factor z⁶−1, which is derivable but never shown.
- **note** · cn-roots-why · The rubric names a degree argument and an angle condition, which the path does not teach. It does not name the taught route (z/z₀)⁶ = 1. A correct factorisation route may be capped at 0.25 for not being a "family".
- **fix** · un-backward and un-inverse · The partial credit inside the 3.5-point steps is not split. The asked results d (justified by both columns) and V⁻¹ have no points of their own. Without a constructed W the whole of V's work is capped at 0.25.
- **fix** · general · "genau einmal" is ambiguous (once per slip, or once per submission). The boilerplate "Einheiten-, Rundungs-" is irrelevant to this task.
- **note** · cn-arith · k = 12 and m = 3 sit in a 0.25 step together with four other values. The path teaches no method for the order of a root of unity beyond listing powers. It is unclear whether k needs justification.
- **note** · he-eigen and he-orth · Both reward the proof that Hermitian eigenvalues are real, so the realness argument earns credit twice.
- **note** · he-skew · Orthogonality of eigenvectors for B^H = −B is not stated in the path, only the eigenvalue result. The transfer via iB is one line and derivable.
- **note** · he-build · G = UΛU^H (goal 3's decomposition) and the complex-eigenvector skill carry only 0.25 each. A script can skip them entirely and pass.
- **note** · general · The official solution uses "Rayleigh-Quotient" and "Adjungiertengleichung", which the path does not teach. They appear only as optional alternatives.
- **note** · cards · No card covers the z^n = c family, projection, completing a unitary matrix, or the conjugate eigenvector.
- **note** · card 4 · The chain compresses the step (Ax)^H y = λ̄₁ x^H y = λ₁ x^H y.

Verdict: confirmed

## Call 3 · English edition

I found no divergence in content between the two editions.

- **Part A:** I compared every formula, number and condition in the three goal texts, their worked examples, the three goal-image descriptions, the closing task and its three items, and the practice links. This includes the added passages on recovering numbers from measurements, completing a unitary matrix and recognizing Hermitian symmetry. They agree.
- **Part B:**
  - The model solution agrees item by item, including the values $d=-6+3i$, $c=5i$, $W^{-1}$, $\mathbf{x}=(6-i,-6-5i)$ and $G$.
  - All 20 scoring steps agree in id, points and criteria, and the sum is 20 in both editions. The pass mark is 17 in both.
  - The five indispensable performances, their partial points (0.25) and their ceilings (16.75) agree.
  - The four cards agree.

## Divergences
None.

English edition: equivalent
