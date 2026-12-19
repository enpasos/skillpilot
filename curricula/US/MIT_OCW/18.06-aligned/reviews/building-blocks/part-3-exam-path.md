# Reading of the path · Teil III verbinden

| | |
|---|---|
| Block | Teil III verbinden (`148ecf55-89d2-592a-989d-a93efceef8c0`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:2b06920107e260e5d175325daac5f785d0c2f26b8b39e04044ac63f45c3bc9db` |
| priorKnowledgeSha256 | `sha256:0aaf32aede743947218ef64de7b0388ceb58369f845a9c102b0afc2670cdb801` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 38 (Teil III verbinden)

## 1. The path

**Goal 1: compare eigenvalues and singular values.**
- **What it teaches.** For real eigenvalues, σ_n ≤ |λ| ≤ σ_1, and |∏λ| = ∏σ. It gives a 2×2 shortcut: σ₁²+σ₂² is the sum of the squared entries, σ₁σ₂ = |det|, and (σ₁±σ₂)² follow from these. It shows that for 2×2 matrices these two conditions are also sufficient, using an upper-triangular witness. It also shows that A = UΣUᵀ is possible exactly when A is symmetric and positive semidefinite, and that S+μI qualifies exactly for μ ≥ −λ_min.
- **What carries it.**
  - The inequality is proved from ‖Ax‖² = Σcᵢ²σᵢ² and Ax = λx.
  - The worked example A = [[−11,−1],[6,−6]] has λ = −8, −9 and σ = 9√2, 4√2. It rejects (4,18) and (6,10), and its witness has t² = 49.
  - The matrix S = [[16,15],[15,0]] with the shift μ carries the U = V part.
- **What the learner can do afterwards.** Decide which pairs are admissible, build a triangular witness, and find the admissible μ.
- **Example to general method.** This is explicit. The formula t² = σ₁²+σ₂²−λ₁²−λ₂², its factorisation −(λ²−σ₂²)(λ²−σ₁²)/λ², and the "all admissible λ come with ±σ₁σ₂/λ" statement are given in general form. The closing item 1 is essentially this example with new numbers. The last paragraph ("Vorzeichen aus Zusatzdaten") is abstract and has no example, and the task does not use it.

**Goal 2: long-term behaviour from eigenvalues, including complex ones.**
- **What it teaches.** With a full eigenbasis (real or complex), u_k = Σcⱼλⱼ^k xⱼ and u(t) = Σcⱼe^{λⱼt}xⱼ. Powers decay iff |λ| < 1 for all eigenvalues. The ODE decays iff Re λ < 0 for all eigenvalues. For a real 2×2 matrix with τ² < 4δ, the criteria become τ < 0 (ODE) and δ < 1 (powers).
- **What carries it.** The example A = [[1,−5],[1,−3]] has λ = −1±i, so the ODE decays while |λ|² = 2 makes the powers grow. The family sA (ODE decays iff s > 0, powers iff 2s² < 1) is a direct template for the task's cM. The text also treats complex-conjugate pairs and real initial vectors, and the I/J boundary example.
- **What the learner can do afterwards.** Classify both evolutions from trace and determinant, including boundary cases (|λ| = 1 stays bounded, Re λ = 0 does not decay).
- **Example to general method.** Explicit, via a ± bi, τ = 2a and δ = a²+b². The closing paragraph (rotation-scaling matrices) is terse.
- **Gap in coverage.** Nothing in this goal addresses Markov chains, Fourier eigenvectors, limits, or compression error. Those parts of closing item 2 rest on prior knowledge only (Fourier matrix, difference equations, complex vectors).

**Goal 3: representing T in the simplest bases.**
- **What it teaches.**
  - A common eigenbasis gives W⁻¹AW = Λ, but only with n independent eigenvectors.
  - Two orthonormal singular bases always give UᵀAV = Σ, which is generally not similar to A.
  - Swapped bases give Σ⁻¹ or Σ⁺.
  - Column j holds the output coordinates of the image of input vector j.
- **What carries it.** B = [[4,15],[0,−4]] shows both diagonalisations, with different traces 0 and 17. The defective J = [[15,−9],[1,9]] and its 3×2 extension K show a missing eigenbasis, Σ_K, and K⁺ = [J⁻¹ 0]. A closing paragraph covers AA⁺b and the minimal-norm solution.
- **What the learner can do afterwards.** Do exactly the closing item 3 with other numbers.
- **Example to general method.** Explicit.

**Order.** 1 → 2 → 3 works well. Goal 3's examples use goal 1's 2×2 σ-shortcut. Goal 2's "similar matrices behave alike" remark prepares goal 3's "Σ is not similar to A". Goals 2 and 3 are independent of each other. Goal 1 is the longest and mixes four themes. The block's big question is answered explicitly only in goal 3.

## 2. Solution of the closing task

### Item 1

**A = [[−9,12],[10,10]]**
- tr = 1, det = −90−120 = −210. So λ²−λ−210 = (λ−15)(λ+14) = 0, giving **λ = 15, −14**.
- Sum of squares: 81+144+100+100 = 425, and |det| = 210. Then (σ₁+σ₂)² = 425+420 = 845 = (13√5)², and (σ₁−σ₂)² = 5. So **σ₁ = 7√5 ≈ 15.65, σ₂ = 6√5 ≈ 13.42**.
- Check via AᵀA = [[181,−8],[−8,244]]: trace 425, det 44100, eigenvalues 245 and 180 ✓.
- Comparison of squares: 180 ≤ 196 ≤ 225 ≤ 245, so σ₂ ≤ 14 ≤ 15 ≤ σ₁. Also 14·15 = 210 = σ₁σ₂ ✓.

**Bound for every real square A.**
- Take the full SVD with v₁..vₙ orthonormal and x = Σcᵢvᵢ. Then ‖Ax‖² = Σcᵢ²σᵢ² and ‖x‖² = Σcᵢ², so σₙ‖x‖ ≤ ‖Ax‖ ≤ σ₁‖x‖.
- If Ax = λx with λ real and x ≠ 0 real, then ‖Ax‖ = |λ|‖x‖. Dividing by ‖x‖ gives σₙ ≤ |λ| ≤ σ₁.

**Pairs for σ = 25, 9** (product 225, so |λ| must lie in [9,25]):
- (a) 15, −15: |product| = 225 and both |λ| = 15 lie in [9,25]. **Possible.**
- (b) 5, 45: the product is 225, but 5 < 9 and 45 > 25. **Impossible.**
- (c) 10, 20: 200 ≠ 225. **Impossible.**

**Witness for (a).** Take [[15,t],[0,−15]]. Then σ₁²+σ₂² = 625+81 = 706 = 225+225+t², so t² = 256 and t = 16. The matrix is [[15,16],[0,−15]].
- Check: the squared entries sum to 706, and |det| = 225. Then (σ₁+σ₂)² = 706+450 = 1156 = 34² and (σ₁−σ₂)² = 256 = 16², so σ = 25 and 9 ✓.
- Check via AᵀA = [[225,240],[240,481]]: trace 706, det 50625, eigenvalues 625 and 81 ✓.

**All possible real eigenvalues.**
- Necessity: the bound gives **9 ≤ |λ| ≤ 25**.
- Sufficiency: for such λ, take μ = ±225/λ. Then |μ| ∈ [9,25], and the matrix is [[λ,t],[0,μ]] with t² = 706 − λ² − 50625/λ² = −(λ²−81)(λ²−625)/λ² ≥ 0.
- For 81 ≤ λ² ≤ 625 the numerator is ≤ 0, so t² ≥ 0. This matrix has σ₁σ₂ = |λμ| = 225 and σ₁²+σ₂² = λ²+μ²+t² = 706. The same (σ₁±σ₂)² argument then gives σ = 25 and 9.
- The same ansatz reproduces the concrete witness (λ = 15, μ = −15, t = 16). Check at λ = 20: t² = 706−400−126.5625 = 179.4375, and the factorised form gives 71775/400 ✓.

**S = [[16,6],[6,−19]]**
- tr = −3, det = −304−36 = −340. So λ²+3λ−340 = (λ−17)(λ+20), giving λ = 17, −20.
- S+μI has eigenvalues 17+μ and μ−20 with the same eigenvectors.
- Sufficiency: if S+μI is symmetric and positive semidefinite, then QΛQᵀ with descending eigenvalues is an SVD with U = V = Q.
- Necessity: if A = UΣUᵀ, then A is symmetric and AU = UΣ. So the columns of the orthogonal U are a full eigenbasis with eigenvalues σᵢ ≥ 0, which means A is positive semidefinite.
- Hence **μ ≥ 20**. At μ = 20 the matrix is [[36,6],[6,1]] with σ = 37 and 0.

### Item 2

**M = [[3,−2],[13,−7]]**
- tr = −4, det = −21+26 = 5. So (λ+2)² = −1 and **λ = −2 ± i**. An eigenvector for −2+i is (2, 5−i); the second row checks: 26−26 = 0.
- **ODE:** |e^{λt}| = e^{−2t}. A real u(0) gives conjugate coefficients γ, γ̄, and every coordinate tends to 0. So **all solutions → 0**.
- **Powers:** |λ|² = δ = 5, so |λ| = √5 > 1. For real u₀ ≠ 0, γ ≠ 0 (otherwise u₀ = 0). The coordinates in the basis x, x̄ have modulus |γ|5^{k/2} → ∞. So u_k **grows without bound** for every u₀ ≠ 0.

**Family cM**
- The eigenvalues are c(−2±i), with real part −2c and |λ|² = 5c².
- ODE: decays iff c > 0. For c = 0 the matrix is 0 and solutions are constant, so no decay.
- Powers: decay iff 5c² < 1, i.e. |c| < 1/√5, which includes c = 0 (u₁ = 0).
- **Both decay iff 0 < c < 1/√5.**
- At |c| = 1/√5 we have |λ| = 1: the orbit stays bounded and rotates but does not tend to 0.

**General G (τ² < 4δ)**
- λ = a ± bi with b ≠ 0, a = τ/2 and δ = a²+b² = |λ|².
- The coordinates are γe^{λt} with modulus |γ|e^{at}, and γλ^k with modulus |γ|δ^{k/2}.
- **ODE:** decay iff τ < 0. If τ ≥ 0, the modulus is ≥ |γ| and there is no decay.
- **Powers:** decay iff δ < 1. If δ ≥ 1, the modulus is ≥ |γ|.
- For cM with c ≠ 0, τ = −4c and δ = 5c². These give c > 0 and |c| < 1/√5.
- c = 0 violates τ² < 4δ and is handled separately, as above.

**Markov chain.** With u_{k+1} = Pu_k and (Pu)_j = ½u_j + ½u_{j−1}, the matrix is

P = [[½,0,0,½],[½,½,0,0],[0,½,½,0],[0,0,½,½]]

and every column sums to 1.

Let f_m = (1, iᵐ, i²ᵐ, i³ᵐ) be column m of F₄. Then (Pf_m)_j = ½(1 + i^{−m})(f_m)_j, with the wrap-around entry valid because i⁴ = 1. So Pf_m = λ_m f_m with:
- λ₀ = 1,
- λ₁ = ½(1−i),
- λ₂ = 0,
- λ₃ = ½(1+i).

Check with k = 1: Pf₁ gives ½(1−i) and ½(1+i) = λ₁·i ✓. The trace is 2 = 1 + ½(1−i) + 0 + ½(1+i) ✓.

**Limit.**
- u₀ = e₁ = ¼Σf_m, because c = ¼F̄₄u₀ = ¼(1,1,1,1).
- u_k = ¼(f₀ + λ₁^k f₁ + 0^k f₂ + λ₃^k f₃).
- |λ₁| = |λ₃| = 1/√2 < 1 and λ₂ = 0. So **u_k → ¼(1,1,1,1)**, the uniform distribution.

**Compression error.** I read "first column" as column 0, f₀ = (1,1,1,1) (the Fourier goal counts from 0).
- c₀ = ¼, so the replacement is ¼f₀.
- The error is ¼Σ_{m≠0}λ_m^k f_m. Since ‖f_m‖² = 4 and the columns are orthogonal, the squared error is ¼Σ|λ_m|^{2k} = ¼(2·2^{−k}) = **(½)^{k+1} for k ≥ 1**.
- Checks:
  - u₁ = (½,½,0,0). Then u₁−¼ = (¼,¼,−¼,−¼), with squared norm ¼ ✓.
  - u₂ = (¼,½,¼,0). Then u₂−¼ = (0,¼,0,−¼), with squared norm ⅛ ✓.
- For k = 0 the mode f₂ also contributes (0⁰ = 1), giving ¾. This is why the task restricts to k ≥ 1.

### Item 3

**N = [[10,−3],[12,−2]]**
- tr = 8, det = 16, so (λ−4)² = 0.
- N−4I = [[6,−3],[12,−6]] has rank 1, so the only eigenvectors lie on the line through (1,2).
- There are not two independent eigenvectors. If W⁻¹NW were diagonal, it would equal 4I and force N = 4I, so **no common diagonalising basis exists**.

**Singular values.**
- The squared entries sum to 100+9+144+4 = 257, and |det| = 16. Then (σ₁+σ₂)² = 289 and (σ₁−σ₂)² = 225, so **σ₁ = 16, σ₂ = 1**.
- NᵀN = [[244,−54],[−54,13]] has trace 257 and det 256.
- v₁ = (9,−2)/√85, for eigenvalue 256: NᵀN(9,−2) = (2304,−512) = 256(9,−2) ✓.
- v₂ = (2,9)/√85, for eigenvalue 1 ✓.
- Nv₁ = (96,112)/√85 = 16·(6,7)/√85, so **u₁ = (6,7)/√85**.
- Nv₂ = (−7,6)/√85, so **u₂ = (−7,6)/√85**. These are orthonormal: 6(−7)+7·6 = 0.
- **Σ_N:** column 1 is (16,0), because u₂·Nv₁ = (−672+672)/85 = 0. Column 2 is (0,1). So **Σ_N = diag(16,1)**.

**Similarity.**
- Σ_N is not similar to N: the trace is 17 vs 8, and the eigenvalues are 16, 1 vs 4, 4.
- The similarity rule requires the same basis for input and output. Here V ≠ U, since v₁ ≠ u₁. Σ_N = UᵀNV, not W⁻¹NW.

**T⁻¹.** In the input basis u and output basis v the matrix is **Σ⁻¹ = diag(1/16, 1)**.

N⁻¹ = VΣ⁻¹Uᵀ = (1/85)[[9,2],[−2,9]]·[[6/16,7/16],[−7,6]] = **[[−1/8, 3/16],[−3/4, 5/8]]** = (1/16)[[−2,3],[−12,10]].

Check column 1: N·(−2,−12)/16 = (−20+36, −24+24)/16 = (1,0) ✓. Column 2 also gives (0,1) ✓.

**R (3×2)**
- RᵀR = NᵀN, so the v's and σ's are the same (16 and 1).
- The output basis is u₁′ = (6,7,0)/√85, u₂′ = (−7,6,0)/√85, u₃′ = (0,0,1). The last vector spans N(Rᵀ). Then **Σ_R** = [[16,0],[0,1],[0,0]].
- For R⁺ the input basis is u₁′, u₂′, u₃′ and the output basis is v₁, v₂, with **Σ_R⁺** = [[1/16,0,0],[0,1,0]].
- **R⁺ = VΣ⁺U′ᵀ = [N⁻¹ 0] = [[−1/8,3/16,0],[−3/4,5/8,0]].**

**Action of R⁺.**
- The image is the plane z = 0, and its orthogonal complement is the z-axis.
- R⁺b = N⁻¹(b₁,b₂). In singular coordinates, b = c₁u₁′+c₂u₂′+c₃e₃ maps to (c₁/16)v₁ + c₂v₂, and the e₃ component is sent to 0.

**b = (4,−8,3).**
- R⁺b = (1/16)(−8−24, −48−80) = **(−2,−8)**.
- Singular-basis check: c₁ = −32/√85 and c₂ = −76/√85 give (1/85)(−170,−680) = (−2,−8) ✓.
- Prediction: RR⁺b = N(−2,−8) = (−20+24, −24+16, 0) = **(4,−8,0)**.
- Residual: **(0,0,3)**. It lies in N(Rᵀ) = C(R)^⊥, so it is orthogonal to both columns (10,12,0) and (−3,−2,0).

### Where I used another method
- For Markov, I would naturally write P = ½(I+S) with S the cyclic shift. The path does not teach circulants, but the equivalent four direct multiplications Pf_m = λ_m f_m are covered by the "Eigenvektoren erkennen" goal.
- For N⁻¹, I would naturally use the adjugate, which the task forbids. The path teaches VΣ⁻¹Uᵀ instead.
- For the compression error, Parseval is the natural tool. The path's complex Pythagoras plus ‖f_m‖² = 4 is equivalent.

## 3. Gaps

I found **no blocking gap**. Every item can be solved from this block plus the listed prior knowledge. The following points are minor:

1. **Item 2, Markov chain / Fourier eigenvectors / limit / compression error. Minor.**
   - None of the three goals teaches this combination. Goal 2 lists only the Fourier goal as a prerequisite and has no example.
   - The learner must assemble it from prior goals: eigenvector check, F₄ and Fⁿ⁻¹ = (1/n)F̄, complex Pythagoras, and limits when a coordinate has eigenvalue 1 (shown in the "Matrixpotenzen" example).
   - The term "Markov-Matrix" and the column convention (columns are source states, u_{k+1} = Pu_k) are not developed by any listed goal. The task text and u_k = P^k u₀ fix them, and no Markov theory is needed.
   - Compression as "replace u by its component along one column" is defined only in the task.

2. **Item 2, "erste Spalte von F₄". Minor (wording).**
   - The Fourier goal counts columns from 0, so "first column" most plausibly means f₀. Reading it as f₁ would give a different answer, ¼(1+2^{−k}).

3. **Item 2, complex eigenbasis for M and G. Minor.**
   - The argument needs {x, x̄} to be a basis of C² and the ODE solution formula to hold for complex eigenpairs.
   - The independence proof for distinct eigenvalues is written for real eigenvalues, while the complex-vector goal says independence works as in Rⁿ.
   - Goal 2 assumes the complete eigenbasis and asserts the complex exponential rules "ohne Beweis". The uniqueness theorem is stated for the real case.
   - A learner can bridge this easily.

4. **Item 2, c = 0 in the cM family. Minor.**
   - The nonreal-pair criteria (τ² < 4δ) do not apply at c = 0, because cM is the zero matrix with double eigenvalue 0.
   - The path's sA example implicitly includes s = 0 but never comments on it. The learner must see that the ODE does not decay there while the powers do.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of building block 38 (Teil III verbinden)

## 1. Comparison with the official solution

I recomputed every number in part B. All agree with my first solution, and I found no mathematical error in the official solution or the rubric.

**Item 1**
- Eigenvalues 15 and −14, singular values 7√5 and 6√5, and the chain 180 ≤ 196 ≤ 225 ≤ 245 all match.
- The pair decisions agree: (a) is possible, (b) fails on the bounds, (c) fails on the product 200 ≠ 225.
- The witness is [[15,±16],[0,−15]]. I checked AᵀA = [[225,240],[240,481]], with trace 706 and determinant 225², giving eigenvalues 625 and 81.
- The admissible set is 9 ≤ |λ| ≤ 25. The official t² = (625−λ²)(λ²−81)/λ² equals my −(λ²−81)(λ²−625)/λ².
- For S, both solutions give eigenvalues 17 and −20 and the condition μ ≥ 20. The official solution also covers μ = 3/2, and my necessity proof (A = UΣUᵀ implies symmetric and positive semidefinite) holds there too.

**Item 2**
- M has λ = −2 ± i and |λ|² = 5. The results agree: the ODE decays for c > 0, the powers decay for |c| < 1/√5, and both decay for 0 < c < 1/√5.
- P, its eigenvalues 1, (1−i)/2, 0, (1+i)/2, the limit (¼,¼,¼,¼) and the squared error (½)^(k+1) all match. I re-verified the error with u₁ (¼) and u₂ (⅛).
- Where we differ, it is only in indexing and presentation. The official solution counts components from 0, and I used f_m with m = 0..3. I also showed explicitly that k = 0 gives ¾.

**Item 3**
- N has a double eigenvalue 4 and rank(N−4I) = 1, so there is no common diagonalising basis.
- σ = 16 and 1, and the bases v = (9,−2), (2,9) and u = (6,7), (−7,6), each divided by √85, match.
- Σ_N = diag(16,1), N⁻¹ = (1/16)[[−2,3],[−12,10]] (I confirmed NN⁻¹ = I), and R⁺ = [N⁻¹ 0] all match.
- R⁺b = (−2,−8), the prediction is (4,−8,0), and the residual is (0,0,3), in agreement.

**Where the official solution is weaker than mine**
- The family in the official solution is written only with second eigenvalue 225/λ. That has a positive determinant, so it does not contain the pair (15,−15) of part (a). The rubric text mentions "negatives Determinantenzeichen", but the model solution does not carry it out. My μ = ±225/λ is cleaner for the "gemeinsamer Ansatz" the task invites.
- The official run-criteria material is incomplete. The step "Zeige, wie sich damit deine Bereiche … einschließlich der Randpunkte erklären" is never done explicitly. It needs τ = −4c, δ = 5c², the condition τ² < 4δ ⇔ c ≠ 0, and the c = 0 case. It appears only in a stray, unindented final paragraph that sits after item 3 but talks about item 2.
- That paragraph contains the unclear sentence "Umgekehrtes Residuumsvorzeichen ist gleichwertig".

## 2. My grade (rubric, step by step)

| Step | Max | Mine | Remark |
|---|---|---|---|
| cmp-numbers | 0.25 | 0.25 | via the 2×2 shortcut, cross-checked with AᵀA |
| cmp-bound | 0.25 | 0.25 | proof plus check on A |
| cmp-refuse | 0.25 | 0.25 | |
| cmp-range | 4.25 | 4.25 | bound-based exclusion, family with t² formula, concrete witness |
| cmp-pairs | 0.25 | 0.25 | |
| cmp-shift | 0.25 | 0.25 | necessity proof does not depend on distinct σ |
| run-eigen-de | 0.25 | 0.25 | |
| run-powers | 0.25 | 0.25 | γ ≠ 0 and modulus |γ|5^(k/2) |
| run-scale | 0.25 | 0.25 | c = 0 handled |
| run-criteria | 4 | 4 | both criteria derived in both directions, transferred to cM, c = 0 and |c| = 1/√5 discussed |
| run-markov | 0.75 | 0.75 | |
| run-compress | 0.25 | 0.25 | |
| bas-none | 0.25 | 0.25 | |
| bas-sigma | 4 | 4 | column-by-column construction, contrast with the single-basis case |
| bas-similar | 0.25 | 0.25 | |
| bas-inverse | 0.25 | 0.25 | via VΣ⁻¹Uᵀ, one column checked |
| bas-pinv | 4 | 4 | bases, Σ_R and Σ_R⁺, action on the complement, b-application, orthogonality of the residual |
| **Total** | **20** | **20** | |

A learner who followed the path and worked as I did would pass. A realistic script that reproduces the path's worked patterns reaches roughly this level.

## 3. Fair grading

**(a) Other correct methods.** Most alternatives are explicitly admitted: singular values via AᵀA or the 2×2 shortcut, other nondiagonal families, other column numbering of F₄, sign flips, Pythagoras or direct error vectors, Normalgleichungen or projection geometry for R⁺. A strict grader following the step texts could still penalize these correct scripts:
- **Family without a separate witness.** A script that proves exclusion and a correct family, where the λ = 15 member already contains a valid witness, but does not present a separate triangular matrix for (a). The cap in cmp-range ("Fehlt … oder eine überprüfbare eigene obere Dreieckskonstruktion … höchstens 1 Punkt") could then drop it to 1 point and fail it. The "oder" reads either as "if any of these is missing" or as "if all are missing".
- **Sequential answering of item 3.** A script that answers item 3 in the task's order has the contrast with the common basis only implicitly. The bas-sigma cap ("ohne begründete Unterscheidung vom gemeinsamen Basiswechsel … höchstens 0,75") can then drop it to 0.75, although the contrast is already scored in bas-none and bas-similar.
- **Scale of run-criteria.** The cap for run-criteria requires the behaviour of "beliebiger reeller Nichtnullstarts beim unskalierten Beispiel", which is also scored in run-powers.

**(b) Small errors.** The global rule (≤ 0.5 points once, no follow-on cost) is sensible. Two problems:
- It is written inside the 0.25-point step cmp-numbers, so its scope is unclear.
- A deduction of 0.5 exceeds the value of most 0.25 steps, so it is not stated from where it is taken.

Follow-on handling ("mit den selbst angegebenen … gewertet") is spelled out only in some steps. For the heavy steps, a slip such as a wrong u₂ sign that propagates into bas-sigma, bas-inverse and bas-pinv is covered only by the global rule. With 16.25 of 20 points sitting in four coarse steps and a pass mark of 17, partial-credit judgments decide pass or fail, and the rubric gives no breakdown for them.

**(c) Indispensable performances.**
- Leaving out any one of the four listed performances caps the total at 16.75, below 17. I recomputed the ceilings and they are right: 20 − 4.25 + 1 and 20 − 4 + 0.75.
- Each goal has at least one such performance: goal 1 has cmp-range, goal 2 has run-criteria, and goal 3 has bas-sigma and bas-pinv. That is fine at goal level.
- Inside goal 1, the "U = V" skill carries only 0.25 points and can be skipped entirely. The Markov/Fourier/compression block carries 1 point in total and is also skippable, although the task's headline presents it as part of the exam. Neither is an indispensable performance, and neither is taught by this block's goals except U = V.

## 4. Gaps again

Nothing in part B makes a path-walk impossible. Revisions to my first list:
- **Markov (item 2).**
  - The term "Markov-Matrix" and the column convention are not taught by any goal. The task text and u_{k+1} = Pu_k fix them, and the official solution relies on them.
  - The compression "replace u by one Fourier coefficient" is defined only in the task.
  - The official shift-operator argument (P = ½(I+S), S f_k = w^{-k} f_k) uses circulant ideas that the path does not teach. The direct per-column check is taught, and the rubric accepts it.
- **"erste Spalte von F₄".** The official solution reads this as f₀. That is natural, but the Fourier goal counts from 0, so "Spalte 0" versus "erste Spalte" is a slight risk. I keep this as a note.
- **Linear independence of x, x̄.** The official solution asserts it. The path proves independence only for real distinct eigenvalues. The step is easy, but it is not shown.
- **Rubric alternatives.** The Rayleigh quotient (cmp-bound), the Jordan normal form (bas-none) and the real normal form of a rotation-scaling (run-powers) are not taught beyond brief mentions. They appear only as optional alternatives, not as required routes.
- **Task wording.** The step cmp-pairs and the task say "prüfe ihre Singulärwerte", which the path teaches via (σ₁±σ₂)².
- **Unchanged from my first list.** The c = 0 case in the cM family is not commented on in goal 2; the official solution handles it directly. Goal 1's last paragraph ("Vorzeichen aus Zusatzdaten") is abstract and untested.

## 5. Cards

All six cards are mathematically correct and consistent with the path. Two small points:
- Card 5 says "n linear unabhängige Eigenvektoren" without "reell". For a real diagonal representation these must be real, whereas card 3 deliberately allows complex ones.
- No card covers the end of goal 3: AA⁺b as prediction, A⁺b as the shortest least-squares solution, and the residual orthogonal to the image. Card 6 covers only Σ⁺.

## Findings

- **fix** · cmp-range · The cap "Fehlt … oder …" is ambiguous. A script with a correct exclusion and family whose λ = 15 member already contains a valid witness could be capped at 1 point (4.25 → 1) and fail for lacking a separately presented triangular witness. That is out of proportion to the 0.25-point sub-ask in cmp-pairs.
- **fix** · bas-sigma · The cap at 0.75 for a missing "begründete Unterscheidung vom gemeinsamen Basiswechsel" duplicates bas-none and bas-similar. A script with correct bases, Σ_N and column-by-column construction could fail on this point alone.
- **fix** · general · Several performances are counted in two steps: the general bound in cmp-bound and cmp-range, the triangular witness in cmp-pairs and cmp-range, and the behaviour of real nonzero starts in run-powers and run-criteria. Omitting one thing then costs points twice. Mark which part belongs to which step.
- **fix** · run-criteria · The official solution never carries out the transfer the rubric demands: τ = −4c, δ = 5c², τ² < 4δ ⇔ c ≠ 0, and the role of c = 0 and ±1/√5. These remarks are scattered in an unindented paragraph after item 3, including the unclear sentence "Umgekehrtes Residuumsvorzeichen ist gleichwertig".
- **fix** · general · 16.25 of 20 points sit in four coarse steps (4.25, 4, 4, 4) with no per-element breakdown. "Abgestufte Teilpunkte" and "weitere Teilleistungen" are undefined, so a grader's judgment alone decides pass or fail, with only 3 points of slack below the pass mark.
- **fix** · cmp-numbers · The global slip rule (≤ 0.5 points once, no follow-on cost) is embedded in this 0.25-point step, so its scope is unclear. It is also not stated from which step a 0.5-point deduction is taken. Follow-on wording appears in only some steps.
- **note** · cmp-range · The model solution uses only the second eigenvalue 225/λ (positive determinant), which does not contain the pair (15,−15) of part (a). A shared ansatz with μ = ±225/λ would match the task's hint.
- **note** · bas-pinv · The text says "höchstens 0,75 für Vorarbeiten" but also "Ein ganz ausgelassener rechteckiger Fall ergibt hier null". The cap list omits the diagonal representation Σ_R⁺, which is specifically requested in the task.
- **note** · general · The Markov/Fourier/compression part carries only 1 point and the U = V part 0.25. Both can be skipped without failing, although the task headline presents them as exam content. If they matter, give them more weight.
- **note** · Closing task item 2, compression · "erste Spalte von F₄" is read as the all-ones column f₀. The Fourier goal counts from 0, so naming it "Spalte 0" or f₀ would remove the risk of reading it as f₁.
- **note** · Das Langzeitverhalten von du/dt = Au und u_{k+1} = Au_k … · Linear independence of the complex pair x, x̄ for M is asserted rather than shown. The path proves independence only for real distinct eigenvalues.
- **note** · Closing task item 2, Markov chain · The term "Markov-Matrix" and the column convention are not taught by any goal. The task and u_{k+1} = Pu_k fix them, and the prior knowledge on matrix-vector products suffices.
- **note** · Eigenwerte und Singulärwerte einer quadratischen Matrix vergleichen · The final paragraph ("Vorzeichen aus Zusatzdaten") is abstract, has no example and is not used by the task.
- **note** · Card 5 (diagonal bases) · The card does not say that the eigenvectors must be real. Over R a rotation has complex but no real diagonalising basis.
- **note** · Cards · No card covers the AA⁺b prediction, the shortest least-squares solution A⁺b, or the orthogonal residual, although these are part of the final task item.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared every goal text, worked example, goal image, closing-task item, scoring step, indispensable performance and card across the two editions. All of these agree in meaning, numbers, formulas, conditions and scoring:

- **Worked examples:** the matrices, eigenvalues, singular values, bases and the other results shown (e.g. $\sigma=9\sqrt2,4\sqrt2$; $t^2=49$; $\mu\ge9$; $\sigma=16,1$ and $18,8$; $B^{-1}=\tfrac1{16}B$; $K^+=[J^{-1}\ \mathbf 0]$) are identical.
- **Closing task:** the matrices ($A$, $S$, $M$, $N$) and the pairs (a)–(c) match. Both editions ask the same sub-questions, use $b=(4,-8,3)$ and set the pass mark at 17 of 20. The 0.5-point slip rule is the same.
- **Model solution:** $\lambda=15,-14$; $\sigma=7\sqrt5,6\sqrt5$; $t=\pm16$; $\mu\ge20$ with the $\mu=\tfrac32$ case; $\lambda=-2\pm i$ and $|\lambda|^2=5$; the ranges for $cM$; $P$ and its eigenvalues; the squared error $(1/2)^{k+1}$; $\Sigma_N=\mathrm{diag}(16,1)$; $N^{-1}=\tfrac1{16}\begin{bmatrix}-2&3\\-12&10\end{bmatrix}$; $R^+b=(-2,-8)$, with prediction $(4,-8,0)$ and residual $(0,0,3)$.
- **Scoring:** all 17 steps carry the same point values, including the 4.25 and 4-point steps and the stated 0.75 and 1-point partial-credit caps. The four indispensable performances have the same ceilings (16.75 of 20).
- **Cards:** all six cards agree in content.

English edition: equivalent
