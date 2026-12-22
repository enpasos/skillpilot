# Reading of the path · Teil III verbinden

| | |
|---|---|
| Block | Teil III verbinden (`148ecf55-89d2-592a-989d-a93efceef8c0`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:4b48a700c7872d18004444545f9c8722255f60ad4e2274ba409dd40dcc8106e3` |
| priorKnowledgeSha256 | `sha256:41be404b6312ddbd38844d581b2c84007d6091b5b93f9284941a25a2045eba01` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |
| Edition | Only the English text has changed since the first readings. They saw the identical German text. The language comparison read the current edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 38 (Teil III verbinden)

## 1. The path

**Big question:** "Which basis makes a process simplest?" The three goals answer it in turn.
- Goal 1: which numbers an eigen-description and a stretch-description can share.
- Goal 2: what the eigenbasis tells you about long-term behaviour.
- Goal 3: which pair of bases gives a diagonal matrix for the same map.

**Goal 1 (compare eigenvalues and singular values).**
- *Teaches:*
  - the bounds σₙ ≤ |λ| ≤ σ₁ for a real eigenvalue, with the proof from ‖Ax‖ = |λ|‖x‖;
  - |∏λ| = ∏σ when all eigenvalues are real;
  - for a 2×2 matrix, σ₁²+σ₂² = sum of squared entries and σ₁σ₂ = |det|;
  - a triangular construction showing the two conditions are also sufficient in 2×2 (formula for t²);
  - U = V possible iff the matrix is symmetric positive semidefinite, with the shift S+μI and the threshold μ ≥ −λ_min.
- *Carrying examples:*
  - A = [[−11,−1],[6,−6]] (singular values 9√2 and 4√2, excluded pairs, the t² = 49 matrix);
  - S = [[16,15],[15,0]] (shift threshold μ ≥ 9, the case μ = −8 with equal singular values but a negative eigenvalue).
- *Afterwards the learner can* decide which (λ, σ) data are possible, build triangular witnesses, and decide U = V.
- *Example → general method:* explicit for the bounds, the 2×2 singular-value shortcut, and the shift rule. For the triangular witness the general t² formula is given, but the example only shows one pair. The family over λ is left to the learner.
- *Weaknesses:*
  - The text is very dense and packs four or five sub-skills.
  - The paragraph "Vorzeichen aus Zusatzdaten" has no example and is not used by the closing task.
  - It does not say that in 2×2 a single real eigenvalue forces the other one to be real. This is derivable from the trace.

**Goal 2 (long-term behaviour).**
- *Teaches:*
  - uₖ = Σcⱼλⱼᵏxⱼ and u(t) = Σcⱼe^{λⱼt}xⱼ;
  - |λ| < 1 for powers and Re λ < 0 for ODEs;
  - for a real 2×2 matrix with a non-real pair: τ² < 4δ, ODE decay iff τ < 0, discrete decay iff δ < 1;
  - transfer to similar matrices;
  - the boundary cases (|λ| = 1, I versus J).
- *Carrying example:* A = [[1,−5],[1,−3]], which decays as an ODE but grows discretely. The scaled family sA mirrors the closing task's cM.
- *Example → general method:* explicit; the derivation of both criteria is in prose.
- *Weakness:* the similarity paragraph is compressed.

**Goal 3 (representation in the simplest bases).**
- *Teaches:*
  - the common eigenbasis gives W⁻¹AW = Λ;
  - two orthonormal singular bases give UᵀAV = Σ for every matrix;
  - swapping the bases gives Σ⁻¹ or Σ⁺;
  - Σ is generally not similar to A.
- *Carrying examples:*
  - B = [[4,15],[0,−4]] (trace 0 versus 17);
  - J, which has too few eigenvectors;
  - the 3×2 matrix K (J with a zero row appended), with Σ_K and K⁺ = [J⁻¹ | 0].
- *Afterwards the learner can* give bases and rectangular diagonal forms for R and R⁺, and compute AA⁺b as the prediction.
- *Example → general method:* explicit.
- *Weakness:* the noise rule x₀ + Lh is only touched on in the last paragraph ("Alle Eingaben … A⁺b+z"). It has to be assembled from the swapped-basis description.

**Order.** The order is sensible. Goal 1 needs only the SVD, goal 2 only diagonalisation and complex numbers, and goal 3 collects both the similarity and the SVD ideas. The closing task's 1(a) draws on goals 1 and 3 together, and 2(b) on goal 2. The closing items follow the goals' worked examples closely, so the transfer distance is small.

## 2. My solution

### Task 1

N = [[15,16],[0,15]]. Swapping the rows of N gives JN = [[0,15],[15,16]], so S = −JN = [[0,−15],[−15,−16]]. S is symmetric.

**(a)**
- *Eigenvalues of N.* The matrix is triangular, so λ = 15 (double).
- *Eigenvectors.* N − 15I = [[0,16],[0,0]] has rank 1, so there is only one eigenvector direction, (1,0).
- *Singular values.*
  - Sum of squares: 225+256+225 = 706; |det N| = 225.
  - (σ₁+σ₂)² = 706+450 = 1156 = 34²; (σ₁−σ₂)² = 706−450 = 256 = 16².
  - Hence σ₁ = 25, σ₂ = 9.
- *Right singular vectors.* NᵀN = [[225,240],[240,481]], with trace 706 and det 50625 = 225².
  - Eigenvalue 625: [[−400,240],[240,−144]] gives v₁ = (3,5)/√34.
  - Eigenvalue 81: v₂ = (5,−3)/√34, and v₁·v₂ = 0.
- *Left singular vectors.*
  - Nv₁ = (125,75)/√34 = 25·(5,3)/√34, so u₁ = (5,3)/√34.
  - Nv₂ = (27,−45)/√34 = 9·(3,−5)/√34, so u₂ = (3,−5)/√34, and u₁·u₂ = 0.
- *Diagonal form.* UᵀNV has entries uᵢ·Nvⱼ = σⱼ uᵢ·uⱼ, so UᵀNV = diag(25,9).
- *Common diagonalising basis?* No. A common basis W with W⁻¹NW diagonal would need two independent eigenvectors, but N − 15I has rank 1. N is not 15I.
- *Is diag(25,9) similar to N?* No. The traces are 34 versus 30, and the eigenvalues are 25, 9 versus 15, 15. The input and output bases differ, so similarity is not implied.
- *Shift.*
  - S has trace −16 and det −225, so λ² + 16λ − 225 = (λ+25)(λ−9) = 0 and λ = −25, 9.
  - Equivalently, SᵀS = NᵀJᵀJN = NᵀN, because J is a permutation and hence orthogonal. So S has the same singular values 25 and 9 and the same v's, with u_S = −Ju.
  - S+μI has eigenvalues μ−25 and μ+9.
  - A decomposition with U = V exists iff the matrix is symmetric and positive semidefinite (from goal 1: UΣUᵀ is symmetric with eigenvalues σᵢ ≥ 0, and conversely QΛQᵀ with descending order works).
  - So the condition is μ − 25 ≥ 0, i.e. **μ ≥ 25**.
  - At μ = 25 the singular values are 34 and 0. For μ < 25 there is a negative eigenvalue and U = V fails, even at μ = 8, where the singular values are both 17.

**(b)**
- *Proof of the bounds.* Take an orthonormal basis v₁…vₙ of eigenvectors of AᵀA (including zero eigenvalues), so that ‖Ax‖² = Σcᵢ²σᵢ² for x = Σcᵢvᵢ. Then σₙ‖x‖ ≤ ‖Ax‖ ≤ σ₁‖x‖. For Ax = λx with x ≠ 0, ‖Ax‖ = |λ|‖x‖, and dividing by ‖x‖ gives σₙ ≤ |λ| ≤ σ₁.
- *Check on N.* 9 ≤ 15 ≤ 25, and 15·15 = 225 = 25·9.
- *Possible real eigenvalues for σ = 25, 9.*
  - If one eigenvalue λ is real, the other, τ − λ, is also real. Then |λ₁λ₂| = |det| = 225.
  - Necessity: 9 ≤ |λ| ≤ 25. The partner then automatically satisfies |λ₂| = 225/|λ| ∈ [9,25].
  - Sufficiency: use the family [[λ, t],[0, −225/λ]] with t² = 706 − λ² − 50625/λ² = −(λ²−81)(λ²−625)/λ² ≥ 0 for 81 ≤ λ² ≤ 625.
  - Check: the sum of squares is λ² + t² + 50625/λ² = 706 and |det| = 225, so the singular values are 25 and 9.
  - Sample: λ = 15 gives [[15,16],[0,−15]], with MᵀM = [[225,240],[240,481]] = NᵀN.
  - **The set is [−25,−9] ∪ [9,25]**, with partner ±225/λ. For example λ = 9 gives diag(9,−25), and λ = 25 gives diag(25,−9).
- *Pairs.*
  - (i) (15,−15): det = −225, |det| = 225 ✓ and 9 ≤ 15 ≤ 25 ✓. **Possible.** The witness is [[15,16],[0,−15]] (λ = 15, t = 16, from the family).
  - (ii) (5,45): the product is 225, but |5| < 9 and 45 > 25. **Impossible.**
  - (iii) (10,20): both lie in [9,25], but 200 ≠ 225. **Impossible.**

**(c)** R = [[15,16],[0,15],[0,0]], so Rx = (Nx, 0).
- *SVD of R.* RᵀR = NᵀN, so σ = 25, 9 with the same V = [v₁ v₂].
- *Bases.* The input basis is v₁, v₂. The output basis of ℝ³ is (u₁,0), (u₂,0), e₃, with e₃ spanning N(Rᵀ).
- *Representations.*
  - R v₁ = 25(u₁,0) and R v₂ = 9(u₂,0), so U_RᵀRV = Σ_R = [[25,0],[0,9],[0,0]].
  - In swapped bases (input U_R, output V), R⁺ has the matrix Σ⁺ = [[1/25,0,0],[0,1/9,0]].
- *Rule.* R⁺(b+h) = V Σ⁺ U_Rᵀ (b+h) = x₀ + Lh.
  - Coordinates: yᵢ = uᵢ·(b+h) for i = 1, 2, and the third coordinate y₃ = e₃·(b+h) is dropped. Then x = (y₁/25)v₁ + (y₂/9)v₂.
  - In standard coordinates, L = [N⁻¹ | 0], with N⁻¹ = (1/225)[[15,−16],[0,15]] = [[1/15, −16/225],[0, 1/15]].
  - Lh = N⁻¹(h₁,h₂) = (h₁/15 − 16h₂/225, h₂/15).
- *Perpendicular to the image.* h₃ lies in N(Rᵀ) and R⁺ sends it to 0, so it has no effect on x. Noise in the image plane is amplified by at most 1/9 (along u₂) and by 1/25 along u₁.
- *Concrete values for b = (4,−8,3).*
  - x₀ = N⁻¹(4,−8) = (4/15 + 128/225, −8/15) = **(188/225, −8/15)**. In singular coordinates: u₁·(4,−8) = −4/√34 and u₂·(4,−8) = 52/√34. The result agrees with the direct computation.
  - Check: Nx₀ = ((2820−1920)/225, −8) = (4,−8) ✓.
  - Prediction Rx₀ = (4,−8,0).
  - Perpendicular residual b − Rx₀ = (0,0,3) ∈ N(Rᵀ), orthogonal to C(R).
- *N⁻¹ from the same rule.* N⁻¹ = VΣ⁻¹Uᵀ. Check of column 2: UᵀN⁻... N⁻¹e₂ = V diag(1/25,1/9)(3,−5)/√34 = (1/34)[(3/25)(3,5) + (−5/9)(5,−3)] = (−16/225, 15/225). Then N·(−16/225, 15/225) = (0,1) ✓.

### Task 2

**(a)**
- P = ½(I + C), where C is the cyclic shift. Entries: P_jj = ½ and P_{j+1,j} = ½ (indices mod 4). All entries are ≥ 0 and the column sums are 1, so P is a Markov matrix.
- (Cf_ℓ)_j = f_ℓ[j−1] = i^{−ℓ}f_ℓ[j], so Pf_ℓ = ½(1 + i^{−ℓ})f_ℓ. The eigenvalues are λ₀ = 1, λ₁ = (1−i)/2, λ₂ = 0, λ₃ = (1+i)/2.
- F⁻¹ = ¼F̄ with f_ℓ[0] = 1 gives e = ¼Σf_ℓ, hence Pᵏe = ¼Σλ_ℓᵏ f_ℓ.
- *Long run.* |λ₁| = |λ₃| = 1/√2 < 1 and λ₂ = 0, so Pᵏe → ¼f₀ = **(¼,¼,¼,¼)**.
- *Error.*
  - For k ≥ 1 the error is ¼Σ_{ℓ≥1}λ_ℓᵏf_ℓ. The f_ℓ are orthogonal with ‖f_ℓ‖² = 4, so ‖err‖² = (1/16)·4·(|λ₁|²ᵏ + |λ₃|²ᵏ) = ¼·2·2⁻ᵏ = **2^{−(k+1)}**. The formula is for k ≥ 1; at k = 0 the answer would be 3/4, not ½.
  - Check: Pe = (½,½,0,0), error (¼,¼,−¼,−¼), squared norm ¼ ✓. P²e = (¼,½,¼,0), error (0,¼,0,−¼), squared norm 1/8 ✓.

**(b)**
- *Invariance.* P(a,b,−a,−b) = ((a−b)/2, (a+b)/2, −(a−b)/2, −(a+b)/2). In the coordinates (a,b), P acts as ½[[1,−1],[1,1]], with eigenvalues (1±i)/2. Equivalently, the real plane lies in span{f₁,f₃}.
- *M on the plane.* M = −I − 2P = [[−2,1],[−1,−2]] (trace −4, det 5), with eigenvalues **−2 ± i**.
- *Criteria for a real G with eigenvalues a ± bi, b ≠ 0.*
  - From τ² < 4δ: a = τ/2 and |λ|² = δ.
  - Distinct eigenvalues give an eigenbasis x, x̄. A real start u₀ = γx + γ̄x̄ has γ ≠ 0 iff u₀ ≠ 0.
  - Discrete: coordinates γλᵏ have modulus |γ|δ^{k/2}. All solutions decay iff **δ < 1**; at δ = 1 the modulus is constant, and for δ > 1 it grows.
  - ODE: |e^{λt}| = e^{at}, so all solutions decay iff **a < 0, i.e. τ < 0**.
- *G = cM.* The eigenvalues are c(−2 ± i), with τ = −4c and δ = 5c². For c ≠ 0 this is a non-real pair, since τ² − 4δ = −4c² < 0.
  - ODE decays iff **c > 0**.
  - Discrete decays iff **|c| < 1/√5**.
  - Both decay iff **0 < c < 1/√5**.
- *c = 0.* G = 0 is diagonal with eigenvalues 0, so the real-eigenvalue rule applies. The ODE solution is constant and does not decay. The discrete system has u₁ = 0, so it decays. This agrees with the formulas above (c > 0 false, |c| < 1/√5 true).
- *Boundaries c = ±1/√5.* δ = 1, the coordinates keep modulus |γ| > 0, and there is no decay. For c = −1/√5 the ODE also grows (τ > 0).
- *c = 1.* δ = 5 > 1, so every real nonzero start has coordinates |γ|·5^{k/2} → ∞ and the norm grows without bound. (Remark: M/√5 is a rotation in (a,b)-coordinates, so the factor is exactly √5; the path alone gives only unbounded growth.)

**Methods where I used something else.** For the 2×2 inverse I used the adjugate formula (school mathematics); the path teaches Gauss–Jordan, which is equivalent. All other steps use methods from the path.

## 3. Gaps

No blocking gap found. The closing task is covered by the path and the listed prior knowledge. Minor points:

1. **1(b), goal 1.** The product statement |λ₁λ₂| = σ₁σ₂ needs both eigenvalues real. The step "one real eigenvalue of a real 2×2 matrix forces the other to be real" is not stated. It follows from the trace (λ₂ = τ − λ₁) via the prior goal on sum and product of eigenvalues. *Minor.*
2. **2(b), M on the invariant plane.** The path's "Darstellungsmatrix" and eigenvalue statements concern maps ℝⁿ → ℝⁿ. For the restriction to an invariant plane, the learner must either choose the plane basis (1,0,−1,0), (0,1,0,−1) or use f₁, f₃ as eigenvectors and note that real plane vectors have the form γf₁ + γ̄f₃. Neither step is spelled out. *Minor.*
3. **2(b), c = 0.** G = 0 has no non-real pair, so the main criterion does not apply. Goal 2 covers it only in one sentence ("Bei reellen Eigenwerten wendest du die Kriterien … auf beide Zahlen an"), together with its boundary statements. *Minor.*
4. **2(a), error norm.** The approximation-goal formula (omitted terms c_i²‖w_i‖², orthogonal basis) is stated for real vectors. Here the basis f_ℓ and the coefficients are complex. The Pythagoras statement for complex vectors comes from the prior goal "Längen und Skalarprodukte komplexer Vektoren", so the bridge is available. *Minor.*
5. **2(a), long run.** The Markov goal's convergence statement is for real eigenvalues. Here the eigenvalues (1±i)/2 and 0 are checked by hand and the complex-eigenvalue decay comes from goal 2. This works, but the learner must connect the two goals. *Minor.*
6. **1(c), noise propagation.** Goal 3 covers x₀ = A⁺b and the solution set A⁺b + z but never says in words that Lh ignores the perpendicular part of h. The learner has to read it off Σ⁺. *Minor.*

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 38 (Teil III verbinden), part B

## 1. Comparison of my first solution with the official one

All results agree item by item. I found no mathematical error in the official solution or in any scoring step, and each step fits the task text.

| Item | First answer | Official | Who is right |
|---|---|---|---|
| Eigenvalues of N; singular values | 15 (double), eigenspace only (1,0); σ = 25, 9 | same | both |
| Bases | v₁=(3,5)/√34, v₂=(5,−3)/√34, u₁=(5,3)/√34, u₂=(3,−5)/√34, UᵀNV = diag(25,9) | same, via S and N = −JS | both. I used NᵀN directly, which is equivalent. |
| Common basis; similarity | no (rank N−15I = 1; traces 30 vs 34) | same | both |
| U = V threshold | μ ≥ 25 | μ ≥ 25 | both |
| Bound; eigenvalue set | [−25,−9] ∪ [9,25]; family [[λ,t],[0,−225/λ]] with t² = (625−λ²)(λ²−81)/λ² | same | both. I re-derived the factorisation. |
| Pairs | (i) possible, witness t = ±16; (ii) and (iii) impossible | same | both |
| R, R⁺, rule | x₀ = (188,−120)/225, Rx₀ = (4,−8,0), residual (0,0,3), L = [N⁻¹ \| 0] | same | both. I re-multiplied N·N⁻¹ = I and checked column 2 of N⁻¹. |
| Task 2 | eigenvalues 1, (1−i)/2, 0, (1+i)/2; error 2^{−(k+1)}; M has −2 ± i; τ = −4c, δ = 5c²; ‖Mu‖² = 5‖u‖² | same | both |

My first answer has one cosmetic defect: a garbled fragment in the "column 2 of N⁻¹" check. The check itself is correct.

## 2. My grade under the rubric

| Step | Points | Basis |
|---|---|---|
| cmp-numbers | 0.25 | |
| cmp-bound | 0.25 | proof and check on N |
| cmp-refuse | 0.25 | |
| cmp-range | 4.25 | 1.25 + 1.75 + 1.25: exclusion, family with checked spectra, witness |
| cmp-pairs | 0.25 | |
| cmp-shift | 0.25 | |
| run-eigen-de | 0.25 | |
| run-powers | 0.25 | |
| run-scale | 0.25 | |
| run-criteria | 4 | general ODE and discrete criteria, ranges, c = 0 and boundaries |
| run-markov | 0.75 | |
| run-compress | 0.25 | |
| bas-none | 0.25 | |
| bas-sigma | 4 | bases 1.5, both images 1.5, distinction 1 |
| bas-similar | 0.25 | |
| bas-inverse | 0.25 | column probe given |
| bas-pinv | 4 | rectangular forms 1.5, effect 1.5, measurement 1 |
| **Total** | **20 / 20** | |

A learner who worked this way passes. The step sums were checked: cmp 5.5, run 5.75, bas 8.75, total 20.

## 3. Fair grading

### (a) Other correct methods

These receive full credit:
- ascending order or coupled sign changes of the bases;
- bases built from S, from NᵀN or from NNᵀ;
- the bound via operator norms or the Rayleigh quotient;
- a lower-triangular witness;
- a real rotation-scaling normal form for the criteria;
- any Fourier convention;
- a negated residual.

**Alternative for `cmp-range`: reflection family.** A_c = diag(25,9)·[[c,s],[s,−c]] has trace 16c and det −225. With c = (λ²−225)/(16λ) it covers exactly 9 ≤ λ ≤ 25.
- Ledger: (1) 1.25 + (2) 1.75 + (3) 1.25 (separate witness [[15,16],[0,−15]]) = 4.25, total 20.
- Without a triangular witness, (3) fails, so cmp-range is capped at 1. Step cmp-pairs also loses part of its 0.25 for (i), so the total is about 16.6. This is fair, because the task requires "obere Dreiecksmatrix".

### (b) Small slips

The global rule (once, at most 0.5, at most the step value, follow-ons on own values) works. Slip probes are in section 5.

### (c) Passing without an indispensable performance

All five ceilings are correct and attainable (section 5). Every goal has a failing omission: goal 1 via the eigenvalue range, goal 2 via the criteria, goal 3 via three performances.

## 4. Gaps, revised

My six minor gaps from the first answer stand. Part B adds the following; none of it is required for full credit.

- The model solution speaks of the "komplexifizierte Abweichungsebene". The real-coordinate route is accepted and is available from the path.
- The Schur-type orthogonal similarity, the Rayleigh quotient and the real rotation-scaling form appear only as optional alternatives in the rubric.
- The rule for 1(c) is assembled from goal 3's last paragraph and the swapped-basis description.

## 5. Per-performance probes

### `eigenvalue-range-from-singular-values` (cmp-range; declared partial 1, ceiling 16.75)

**Counterexample script.** It proves the general bound and applies it to exclude values outside [9,25]. It excludes (5,45) and (10,20), gives the verified witness [[15,16],[0,−15]] for (i), and states the set as a bare claim with no family.

| Step | Points |
|---|---|
| cmp-numbers, cmp-bound, cmp-refuse, cmp-pairs, cmp-shift | 5 × 0.25 = 1.25 |
| cmp-range | (1) 1.25 + (2) 0 + (3) 1.25 = 2.5, capped at 1 |
| other steps | 14.5 |
| **Total** | 20 − 4.25 + 1 = **16.75** |

This is exactly the declared ceiling and is below 17. The cited evidence (bound plus one witness) does not establish sufficiency, so the core is really omitted.

**Slip.** A valid family evaluated wrongly at λ = 15 (t² = 270 instead of 256) costs one deduction of 0.5 at cmp-range (3). The same witness in cmp-pairs is not charged again. Total 19.5.

### `decay-criteria-from-trace-and-determinant` (run-criteria; partial 0.75, ceiling 16.75)

**Counterexample script.** It cites τ < 0 and δ < 1 without derivation. It gets the eigenpair −2 ± i, ranges 0 < c < 1/√5, the c = 0 cases and the boundaries from the cited criteria, and the c = 1 norm identity.

| Step | Points |
|---|---|
| run-criteria | general parts 0 + 0, ranges 1, special values 1 → sum 2, capped at 0.75 |
| run-eigen-de, run-powers, run-scale | 3 × 0.25 |
| run-markov, run-compress | 0.75 + 0.25 |
| all other steps | 14.25 |
| **Total** | 16 + 0.75 = **16.75** |

The ceiling is attainable. The partial credit is earned by applications only, not by derivation.

**Valid alternative.** The real rotation-scaling normal form (matrix [[a,b],[−b,a]] in the basis p, q from x = p + iq) gives both general points. Total 20.

**Slip.** δ = 5c instead of 5c² is charged only in run-scale (−0.25), as the rubric prescribes. Total 19.75. The ranges then wrongly include every c < 0, which the rubric tolerates ("eigene Werte").

### `singular-bases-for-n` (bas-none … bas-pinv; partial 2, ceiling 13.25)

**Counterexample script.** It has no concrete bases. It gives eigenspace dimension 1, traces 30 vs 34, and R⁺ = (RᵀR)⁻¹Rᵀ with x₀, Rx₀ and the residual.

| Step | Points |
|---|---|
| bas-none | 0.25 |
| bas-similar | 0.25 |
| bas-sigma | construction 0, distinction 1, capped at 0.75 → 0.75 |
| bas-inverse | 0 |
| bas-pinv | 1.5 + 1 = 2.5, capped at 0.75 → 0.75 |
| **Five steps** | 2.0 |
| **Total** | 11.25 + 2.0 = **13.25** |

This matches the declared figure.

**Valid alternative.** Ascending order with D′ = diag(9,25), plus a coupled sign flip. All steps are met, total 20.

**Slip.** A sign slip in u₂ gives UᵀNV = diag(25,−9). It costs 0.5 at bas-sigma. The follow-ons are consistent, because K = VD⁻¹Uᵀ is unchanged. Total 19.5.

### `common-basis-distinction-for-n` (partial 5, ceiling 16.25)

**Counterexample script.** Complete bases, images, R and R⁺, but no statement about eigenbasis or similarity.

| Step | Points |
|---|---|
| bas-none | 0 |
| bas-similar | 0 |
| bas-sigma | 3 earned, capped at 0.75 |
| bas-inverse | 0.25 |
| bas-pinv | 4 |
| **Five steps** | 5.0 |
| **Total** | 11.25 + 5 = **16.25** |

The cited evidence (U ≠ V, spectra listed) is excluded by "U≠V allein genügt nicht".

**Valid alternative.** "Diagonalisable with a single eigenvalue would force N = 15I" plus the eigenvalue mismatch (15,15) vs (25,9). Full credit.

**Slip.** tr N miscomputed as 31, with the same conclusion. It costs 0.25 at bas-similar. Total 19.75.

### `pseudoinverse-in-reversed-bases` (bas-pinv; partial 0.75, ceiling 16.75)

**Counterexample script.** Everything for N, but for R only the normal equations; no rectangular representations.

| Step | Points |
|---|---|
| bas-none, bas-sigma, bas-similar, bas-inverse | 0.25 + 4 + 0.25 + 0.25 = 4.75 |
| bas-pinv | 2.5 earned, capped at 0.75 |
| **Five steps** | 5.5 |
| **Total** | 11.25 + 5.5 = **16.75** |

**Valid alternative.** Reps with −e₃ and the negated residual (0,0,−3) get full credit.

**Slip.** The sign of the (1,2) entry of K is wrong, so x₀ = (−68,−120)/225 and Rx₀ ≈ (−13.07,−8,0). The origin is bas-pinv (measurement), −0.5, giving 19.5. If the now false "perpendicular" claim is also denied, the result is 19.0. Either way it passes.

## 6. Cards

All six cards are correct and consistent with the path. Each is tied to one goal, so none is a shared card needing deferred release. Card 6 stays within goal 3.

## Findings

- **listed (E)** · step `bas-sigma` · "Fehlt einer der Nachweise" does not say whether a half-done construction counts as missing. Concrete script: correct bases, one image pair verified, the second only asserted, rest perfect. That script scores 19.25 under proportional credit and 16.75 under the cap. The prose "höchstens 1,5, wenn beide fehlen" is consistent only if a single image pair counts as partial work. · Reason for the label: the sentences "Ein einzelnes belegtes Bildpaar erreicht sie auch ohne Abgrenzung" and "Teilschritte anteilig" point a careful grader to proportional credit, so no wrong result is likely.
- **listed (E)** · step `run-criteria` · It is unclear whether a derivation done only for the concrete pair c(−2 ± i) counts as the "general" derivation. · Reason for the label: the step text demands "ein beliebiges nichtreelles Paar" and the τ/δ link, so a careful grader denies it, matching the task wording.
- **listed (E)** · step `bas-pinv` · With a slipped x₀, the follow-on residual contradicts perpendicularity, so the rubric does not say whether "own values" still earns it (19.5 or 19.0). · Reason for the label: both outcomes pass, so no wrong result follows.
- **listed (F)** · task item 1(c) · The residual sign convention (b − Rx₀) is unstated. · Reason for the label: the rubric accepts a "konsistent definiertes Negatives".
- **note** · step `run-criteria` · One missing special value for one system (for example c = 0 in the ODE) forces min(sum, 0.75) and a fail (16.75), although that case is worth about 0.5 nominally. · Reason for the label: the rule is explicit and mirrors the task wording; it is a matter of how points are distributed.
- **note** · step `run-criteria` · The sentence "entscheidet … beide diskreten Randwerte für die Differentialgleichung" mixes discrete and continuous wording. · Reason for the label: it is only wording, and the meaning is clear.
- **note** · step `cmp-shift` · The U = V skill, one of goal 1's four named skills, is worth 0.25. A script can drop it entirely and still reach 19.75. · Reason for the label: goal 1 is still protected by the range performance; this concerns the distribution of points only.
- **note** · step `bas-pinv` · The task asks to present the rule "mithilfe der konkreten Basen", but full effect credit is possible via normal equations plus listed representations. · Reason for the label: the representations are paid separately, so no wrong grade results.
- **note** · general · The model solution's "komplexifizierte Ebene" and the optional routes (Schur-type similarity, Rayleigh quotient, real normal form) are not taught. · Reason for the label: they are not required, and taught alternatives exist and are credited.

Verdict: confirmed

## Call 3 · English edition

## Audit

I compared both editions in full: goals, goal images and comics, lecture links, closing task, model solution, scoring, performances, cards and the complete prior-knowledge texts. I found no divergence in content.

**Goal 1 (compare eigenvalues and singular values).**
- The facts agree: σ_n ≤ |λ| ≤ σ_1, |λ_1⋯λ_n| = σ_1⋯σ_n, the 2×2 formulas for (σ_1±σ_2)², and the triangular construction with t² = σ_1²+σ_2²−λ_1²−λ_2². The zero-eigenvalue cases agree.
- The U = V criterion (symmetric and positive semidefinite) and the shift bound μ ≥ −λ_min agree.
- Worked example A = [−11 −1; 6 −6]: trace −17, det 72, entry squares sum 194, then 338 and 50, σ = 9√2 and 4√2, and 32 ≤ 64 ≤ 81 ≤ 162. All agree.
- The rejected pairs (4, 18) and (6, 10) agree, as do t² = 49 and the allowed set 32 ≤ λ² ≤ 162.
- S = [16 15; 15 0] gives eigenvalues 25 and −9 and μ ≥ 9. At μ = 9 the singular values are 34 and 0. At μ = −8 the eigenvalues are ±17. All agree.
- The sign-recovery paragraph (bound t ≥ −λ_min, guarantee versus possibility) agrees.

**Goal 2 (long-term behavior).**
- τ = 2 Re z and δ = |z|², with decay for τ < 0 in continuous time and δ < 1 in discrete time. The word "genau" (exactly) is present in both editions.
- Example [1 −5; 1 −3]: τ = −2, δ = 2, λ = −1 ± i, eigenvector (5, 2−i), |λ|² = 2.
- sA: the differential equation decays for s > 0, the powers for 2s² < 1.
- I vs J boundary example and the similarity transport v = M⁻¹u. All agree.

**Goal 3 (matrix of the transformation).**
- Λ = W⁻¹AW and U^T A V = Σ. The Σ⁺ and Σ⁻¹ statements agree.
- B = [4 15; 0 −4]: σ = 16 and 1, trace 17 versus 0, and B⁻¹ = B/16.
- J = [15 −9; 1 9]: σ = 18 and 8, trace 26 versus 24, J⁻¹ = (1/144)[9 9; −1 15], and the 3×2 extension K with K⁺ = [J⁻¹ 0].
- The free-coordinate remark for A = [1 0] agrees.

**Prior knowledge.**
- The two lists have the same goals in the same order.
- I checked the figures and formulas of all the full texts, including the task-only requirements. They agree.
- Examples I recomputed: LU, PA = LU, the SVD examples, the pseudoinverse examples, the Markov and kayak examples, the signal compression examples, the F₃ example and the complex-vector examples.

**Closing task.**
- N = [15 16; 0 15], S = −JN, the pairs (i)–(iii), b = (4, −8, 3), the Markov cycle with M = −I−2P, and the parts (a)–(c) agree.

**Model solution.**
- S has eigenvalues −25 and 9, with v₁ = (3,5)/√34 and v₂ = (5,−3)/√34, and μ ≥ 25.
- t² = (625−λ²)(λ²−81)/λ², and the square-sum check 706 = 25²+9².
- K = N⁻¹ = (1/225)[15 −16; 0 15], x₀ = (188, −120)/225, residual (0, 0, 3).
- p_ℓ = 1, (1−i)/2, 0, (1+i)/2 and error 2^{−(k+1)}.
- M has eigenvalues −2 ± i, with τ = −4c and δ = 5c².

**Scoring steps.**
- Weights: cmp-numbers, cmp-bound, cmp-refuse, cmp-pairs and cmp-shift 0.25 each. cmp-range 4.25 = 1.25 + 1.75 + 1.25, with a 1-point cap. run-criteria 4 (1 + 1 + 1 + 1), with cap min(sum, 0.75). run-markov 0.75. bas-sigma 4 (1.5 + 1.5 + 1), with cap 0.75. bas-pinv 4 (1.5 + 1.5 + 1), with cap 0.75.
- The remaining steps (run-eigen-de, run-powers, run-scale, run-compress, bas-none, bas-similar, bas-inverse) are 0.25 each.
- The totals agree: 5.5 + 5.75 + 8.75 = 20, with pass mark 17.
- The follow-through, correct-alternative and minor-slip rules (at most 0.5 and at most the step value, charged once) agree, and so do the omission caps.

**Ceilings of the performances.** Each ceiling is the same in both editions.
- Eigenvalue range: 20 − 4.25 + 1 = 16.75.
- Decay criteria: 20 − 4 + 0.75 = 16.75.
- Singular bases: 11.25 + 2 = 13.25.
- Common-basis distinction: 11.25 + 5 = 16.25.
- Pseudoinverse: 16.75.
- All are below 17.

**Cards.** All six agree in content. The conditions agree: μ ≥ −λ_min, τ < 0 and δ < 1, Σ⁺ and Σ⁻¹, and the non-similarity of Σ.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:4b48a700c7872d18004444545f9c8722255f60ad4e2274ba409dd40dcc8106e3`, priorKnowledgeSha256 `sha256:f4a518e9b7cc52a4510cc8cb3d8afae415eb57b8b9e57597b71b6baa5a590bd8`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
