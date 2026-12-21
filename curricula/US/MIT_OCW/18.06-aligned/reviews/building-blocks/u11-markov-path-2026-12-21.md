# Reading of the path · Markov-Matrizen und stationäre Verteilungen

| | |
|---|---|
| Block | Markov-Matrizen und stationäre Verteilungen (`aac58c3a-f1f2-5bbd-85c9-2651a368b2ac`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:3c74f19ca20f5ee675149687ad25a2c688dc8afc0ebabf324af30b89cd72f602` |
| priorKnowledgeSha256 | `sha256:533b76c58d311afd902f4ca9c64d4505219a520713bedb78f9a356e61ec829aa` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of block 28, "Markov-Matrizen und stationäre Verteilungen"

## 1. The path

**Big question → Goal 1.** The question is why a Markov chain settles on one distribution whatever the start. Goal 1 supplies the spectral facts that answer it: eigenvalue 1 always exists, and no real eigenvalue exceeds 1 in modulus. It also supplies the sum-zero property of the other eigenvectors.

**Goal 1: recognise a Markov matrix and its eigenvalue 1.**
- **What it teaches:**
  - the definition (square, entries ≥ 0, column sums 1) and the identity 1ᵀA = 1ᵀ;
  - eigenvalue 1 without a determinant: the rows of A−I add to the zero row, so A−I is singular;
  - the eigenvector as a nullspace vector of A−I (explicitly not 1 itself);
  - the bound |λ| ≤ 1, proved in two ways: a max-component argument on Aᵀ, and a direct triangle-inequality argument on Ax;
  - sum zero for eigenvectors with λ ≠ 1;
  - the 2×2 trace shortcut λ₂ = a₁₁+a₂₂−1 with eigenvector (1,−1).
- **Carrying examples:** the 3×3 matrix with eigenvector (2,4,3) and its probe, the 2×2 matrix with λ₂ = 1/5, and the remark that (1,1,1) cannot be an eigenvector for λ ≠ 1.
- **Method vs. example:** the general statement comes first and the example follows, so the step is explicit. The bound proof is fully general, with no size assumption, and it handles zero entries. This matches the task's demand.
- **Weakness:** the example sentence "die anderen beiden Eigenwerte ergeben zusammen … 2/3, und keiner hat einen Betrag größer als 1" reads as if the bound followed from the sum. It follows from the theorem, so this is a loose phrasing, not an error.
- **Missing direction:** the card teaches only the necessity direction (sum zero). It never builds a Markov matrix from a prescribed eigenvector.
- **After Goal 1** the learner can classify matrices, show λ = 1, find the fixed vector by elimination, and prove the bound.

**Goal 2: stationary distribution of u_{k+1} = Au_k.**
- **What it teaches:**
  - the modelling convention: a_ij is the probability of moving from state j to state i, and column j is the whole stock of state j;
  - total conservation;
  - the stationary vector p and its scaling to N;
  - the eigen-expansion u_k = c₁x₁ + Σcᵢλᵢᵏxᵢ, whose limit is c₁x₁ because the other eigenvectors have sum 0;
  - inflow = outflow as the balance condition;
  - the cautionary swap matrix.
- **Carrying example:** the kayak chain. It covers the balance equation, (5,3) scaled to 80, λ₂ = 1/5, the coefficient from u₀ − stationary, the closed form, and the reverse design ("Anteil 3/4 → f = 9/10").
- **Closing-task content already present:**
  - the general balance **ap = f(1−p)** with symbols a, f;
  - the admissibility check f ∈ [0,1].
- **Method vs. example:** the general formula is stated before the example, so the step is explicit. The matrix, eigenvalues and closed form are shown only with numbers. The symbolic version (A = [[1−a, f],[a, 1−f]], λ₂ = 1−a−f, c₂ = h₀ − h*) must be carried out by the learner. The ingredients are all present, in particular the trace rule from Goal 1.
- **Convergence claim:** it is only cited for positive matrices ("hier nicht bewiesen"). The proved case needs a basis of eigenvectors, a simple eigenvalue 1 and |λᵢ| < 1. For 2×2 matrices this is checkable.

**Order.** Goal 1 before Goal 2 helps: sum-zero eigenvectors and |λ| ≤ 1 are exactly what Goal 2's limit argument uses. Nothing in the closing task needs a later goal. There is no "closing-task-only" prior knowledge section.

## 2. My solution

### Task 1

**Classification.**
- **P** has the entry −1/5 < 0. The column sums are 6/5−1/5 = 1 and 1/2+1/2 = 1, but nonnegativity fails. **Not Markov.**
- **Q** has nonnegative entries, but the column sums are 2/3+1/4 = 11/12 and 1/3+3/4 = 13/12, so they are ≠ 1. Its row sums are 1, so Qᵀ would be Markov, but Q is not. **Not Markov.**
- **M** has all entries ≥ 0. The column sums are 1/2+3/10+1/5 = 1, 1/5+7/10+1/10 = 1 and 1/10+1/5+7/10 = 1. **Markov.**

**Eigenvalue 1 of M, without a determinant.** Every column of M−I sums to 0, so the three rows add to the zero row. The rows are dependent, M−I is singular, and N(M−I) ≠ {0}. Hence 1 is an eigenvalue.

**Largest modulus of a real eigenvalue.** It is **1**: 1 is an eigenvalue, and by the bound below no real eigenvalue exceeds 1 in modulus.

**General bound.** Let A be any n×n Markov matrix, λ real, Ax = λx, x ≠ 0 real. Then

Σᵢ|λxᵢ| = Σᵢ|Σⱼ aᵢⱼxⱼ| ≤ Σᵢ Σⱼ aᵢⱼ|xⱼ| = Σⱼ(Σᵢ aᵢⱼ)|xⱼ| = Σⱼ|xⱼ|.

- The inequality uses aᵢⱼ ≥ 0 and the triangle inequality.
- The last equality uses the column sums 1.
- So |λ|·Σ|xⱼ| ≤ Σ|xⱼ|, and Σ|xⱼ| > 0 because x ≠ 0. Therefore |λ| ≤ 1.
- Zero entries cause no problem, and nothing is assumed.

**Bound attained.** Solve (M−I)x = 0, using 10(M−I) = [[−5,2,1],[3,−3,2],[2,1,−3]].
- Row 1 gives z = 5x−2y.
- Row 2 then gives 3x−3y+10x−4y = 0, so 13x = 7y.
- Take x = 7, so y = 13 and z = 35−26 = 9.
- Row 3 checks: 14+13−27 = 0.
- Probe: M(7,13,9) = (3.5+2.6+0.9, 2.1+9.1+1.8, 1.4+1.3+6.3) = (7,13,9). ✓

So λ = 1 with |λ| = 1 is attained. The stationary distribution is (7,13,9)/29.

**Which x admit a Markov B with Bx = λx for some λ ≠ 1?**
- **Necessary:** 1ᵀBx = 1ᵀx because the column sums are 1, and 1ᵀBx = λ1ᵀx. So (1−λ)·(x₁+x₂+x₃) = 0. With λ ≠ 1 this gives **x₁+x₂+x₃ = 0**.
- **Sufficient:** let x ≠ 0 have sum 0. Take B = ⅓·1·1ᵀ, the matrix with all entries 1/3. It is Markov: entries ≥ 0 and column sums 1. Then Bx = ⅓(1ᵀx)·1 = 0 = 0·x, so λ = 0 ≠ 1. This works for every such x.
- **Nonzero λ:** B_t = tI + (1−t)·⅓·11ᵀ with 0 ≤ t < 1 is Markov, and B_t x = t·x.

### Task 2

**Matrix.** With u = (h,b), column 1 is Hill (stays 1−a, goes to Harbor a) and column 2 is Harbor (goes to Hill f, stays 1−f):

A = [[1−a, f],[a, 1−f]].

**Eigenvalues without the characteristic equation.**
- A is Markov, so λ₁ = 1.
- The trace gives λ₂ = (1−a)+(1−f)−1 = **1−a−f**, with eigenvector (1,−1).
- Check: A(1,−1) = (1−a−f, −(1−a−f)). ✓
- Since 0 < a+f < 2, we have |λ₂| < 1 and λ₂ ≠ 1.
- The eigenvalues are distinct, so A is diagonalisable and 1 is simple.

**Eigenvector for 1.** The first row of (A−I)x = 0 reads −ah+fb = 0, so x = (f,a).

**Stationary expected stocks.**
- Per night, a·h animals move Hill→Harbor and f·b move Harbor→Hill.
- Stationarity means h_{k+1} = h_k, and h_{k+1} = h_k − ah_k + fb_k. So the expected flows are equal: ah = fb.
- With h+b = 1200 this gives **h\* = 1200f/(a+f), b\* = 1200a/(a+f)**.
- Both flows equal 1200af/(a+f) per night, so they balance.

**Total 1200.** The column sums are 1, so 1ᵀu_{k+1} = 1ᵀAu_k = 1ᵀu_k, and every bike is at exactly one station. Also u₀ = (300,900) has sum 1200, so h_k+b_k = 1200 for all k.

**Closed formula for u₀ = (300,900).**
- u_k = (h\*,b\*) + c(1−a−f)ᵏ(1,−1), with c = h₀ − h\* = 300 − 1200f/(a+f) = 300(a−3f)/(a+f).
- The second component fits: 900−b\* = −c, because the sum is 0.
- So for k ≥ 1:
  - h_k = 1200f/(a+f) + [300(a−3f)/(a+f)]·(1−a−f)ᵏ
  - b_k = 1200a/(a+f) − [300(a−3f)/(a+f)]·(1−a−f)ᵏ
- Check at k = 1: the formula gives 300(1−a)+900f, which equals A(300,900)'s first component.
- The start enters only through c = h₀ − h\*, and the sum 1200 only through h\*.
- If a+f = 1, then λ₂ = 0 and u_k is stationary from k = 1 on. This is why the formula is stated for k ≥ 1 (0⁰ would be needed at k = 0).

**Two wishes.**
- Equilibrium share 2/3: f/(a+f) = 2/3, so **f = 2a**. This also follows from ap = f(1−p) with p = 2/3.
- Then h\* = 800 and c = 300−800 = −500, so h₂ = 800 − 500λ₂².
- With λ₂ = 1−3a: h₂ = 780 gives λ₂² = 1/25, so λ₂ = ±1/5.
  - λ₂ = 1/5: a = 4/15, f = 8/15.
  - λ₂ = −1/5: a = 2/5, f = 4/5.
- Both pairs lie in (0,1)².
- **Direct check:**
  - (4/15, 8/15): u₁ = (700,500), h₂ = (11·700+8·500)/15 = 780. ✓
  - (2/5, 4/5): u₁ = (900,300), h₂ = 540+240 = 780. ✓
- **Completeness:**
  - The limit exists and is unique for every admissible (a,f), since |λ₂| < 1 and the eigenspace of 1 is one-dimensional. So the equilibrium wish is equivalent to f = 2a.
  - Given f = 2a, the h₂ condition is equivalent to λ₂² = 1/25. That equation has exactly two roots, each giving exactly one a.
- **Answer:** (a,f) ∈ {(4/15, 8/15), (2/5, 4/5)}.
- The same two roots result from a direct calculation of A²u₀: 75a²−50a+8 = 0.

**Methods used and alternatives.**
- A natural alternative for λ₂ is the characteristic equation, which the task forbids; the trace rule is taught in Goal 1.
- For the bound, the Aᵀ max-component proof is an equivalent route. It is taught and uses det Aᵀ = det A from the prior knowledge.
- For the last item, direct iteration A²u₀ is an equivalent route using the prior matrix-vector multiplication.

## 3. Gaps

1. **Task 1, last part (sufficiency construction). Minor.**
   - What is assumed: a Markov matrix with a prescribed sum-zero eigenvector can be built.
   - Goal 1 teaches only the necessity direction. It never builds a Markov matrix from a prescribed eigenvector.
   - The route via B = p·1ᵀ (a column times a row) with λ = 0 is reachable from the prior knowledge (column-times-row, matrix–vector multiplication), and Goal 1's closing hint about checking columns points the same way.
   - Risk: a learner may think λ must be nonzero, or that B must depend on x. This is the hardest transfer step in the block.

2. **Task 2, symbolic parameters. Minor.**
   - What is assumed: carrying a, f symbolically through matrix, λ₂ = 1−a−f, stationary vector and coefficient c.
   - Goal 2's example shows the matrix, λ₂, the stationary vector and the closed form only with numbers. Symbols appear only in the balance ap = f(1−p) and in the design example.
   - The tools (trace rule, balance, c from u₀ − stationary) are all taught.

3. **Task 2, hypotheses of the limit argument for general a, f. Minor.**
   - What is assumed: the learner must argue, for symbolic a, f, that λ₂ ≠ 1, |λ₂| < 1, and diagonalisability from distinct eigenvalues.
   - The case a+f = 1, where λ₂ = 0 and A is singular, and the 0⁰ convention at k = 0 are not addressed by any card. The task's "k ≥ 1" sidesteps this.

4. **Task 2, last item (sign of λ₂). Minor.**
   - What is assumed: considering λ₂ = −1/5 as well as +1/5.
   - All the path's examples have λ₂ > 0. Negative λ₂ appears only for the swap matrix.
   - Solving λ² = 1/25 is school mathematics, but a learner could easily lose the second pair.

5. **Task 1, bound proof (triangle inequality and sum interchange; real eigenvector). Minor.**
   - What is assumed: the triangle inequality for n-term sums, swapping the order of a double sum, and a real eigenvector for a real eigenvalue.
   - No goal develops these. The triangle inequality and sum manipulation are school-level and the card writes out the chain. The real-eigenvector point follows from the nullspace of a real matrix.

6. **Card wording. Minor.**
   - The Goal 1 sentence about the other two eigenvalues, mentioned above, reads as if the sum 2/3 implied the bound.
   - The Goal 2 interval check says [0,1], while the task requires the open interval (0,1).

There is no blocking gap.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of block 28, "Markov-Matrizen und stationäre Verteilungen"

## 1. Comparison with the official solution

I checked every number of the official solution independently. The points below agree with my first solution:

- **Classification.** P fails on the entry −1/5. Q has column sums 11/12 and 13/12. Only M is Markov.
- **Eigenvalue 1.** The rows of M−I add to zero.
- **Fixed vector.** From 10(M−I), z = 5x−2y and 13x = 7y, so (7,13,9). I verified M·(7,13,9) = (7,13,9), and the third row is consistent.
- **Bound.** The chain Σ|λx_i| ≤ Σ_j|x_j|Σ_i t_ij = Σ|x_j| is identical in both solutions.
- **Sum-zero characterisation.** Necessity comes from sum preservation. Sufficiency uses the matrix with all columns (1/3,1/3,1/3), which gives eigenvalue 0.
- **Task 2 matrix and eigenpair.** A = [[1−a,f],[a,1−f]], A(1,−1) = (1−a−f)(1,−1), and h* = 1200f/(a+f).
- **Orbit.** u_k = u* + (300−h*)r^k(1,−1) with r = 1−a−f.
- **Wishes.** f = 2a, so h* = 800 and 780 = 800−500(1−3a)². This gives (a,f) = (4/15,8/15) or (2/5,4/5).
- **Check on the official remark.** The first-night values 700 and 900 are correct.
- **My own check.** The orbit formula at k=1 gives 300(1−a)+900f.
- **My own check.** The quadratic is 75a²−50a+8 = 0.

I found no mathematical error in the official solution. The points sum to 0.5+0.5+0.5+2.75+0.5+0.25+0.25+2.5+0.25+0.25+3.5+0.25 = 12. The chain-uk split is 2.25+1.25 = 3.5.

Differences are presentational only. The official text states that a real eigenvector exists, whereas I merely assumed it. I additionally gave B_t = tI+(1−t)·⅓·11ᵀ with eigenvalue t, which is correct. My "k≥1" restriction matches the official one.

## 2. My grade

| Step | Earned | Evidence in my script |
|---|---|---|
| `markov-test` | 0.5 | P negative; Q column sums 11/12 and 13/12; M passes |
| `markov-one` | 0.5 | rows of M−I sum to zero |
| `markov-vector` | 0.5 | (7,13,9) derived and probed |
| `markov-size` | 2.75 | general chain for any n with zeros allowed, plus the witness |
| `markov-sum` | 0.5 | 0.25 necessity + 0.25 construction |
| `markov-second` | 0.25 | trace, eigenvector (1,−1) verified |
| `chain-matrix` | 0.25 | |
| `chain-balance` | 2.5 | ah=fb, both flows stated, normalised to 1200 |
| `chain-reason` | 0.25 | I argued h_{k+1}=h_k for Hill; a strict grader might want Harbor too, but the equal flows are stated |
| `chain-total` | 0.25 | |
| `chain-uk` | 3.5 | start 0.5, factor 0.75, components 1, condition 0.5, both pairs 0.75 |
| `chain-fbalance` | 0.25 | |

The total is 12.0. A learner who followed the path and worked this way passes.

## 3. Fair grading

### (a) Alternative methods

- **Bound proof.** The A^T max-component route, the norm route and the "powers stay Markov and bounded" route all receive full credit under `markov-size` ("Jeder schlüssige Weg zählt").
- **Stationary counts.** The nullspace route of A−I receives full `chain-balance` credit, because the step text accepts "−ah+fb=0 aus der Fixpunktgleichung oder der skalaren Rekursion".
- **Orbit.** The eigen-decomposition, the solved scalar recursion and the geometric sum all count equally in `chain-uk`.
- **Rückrechnung.** Direct A²u₀ is allowed.
- **Row convention.** Costs at most 0.25 (`chain-matrix`).
- **Penalised correct approach.** I found none that a grader following the step texts would penalise. The points that depend on how a grader reads the text are listed in the findings.

### (b) Small slips and performance probes

**Performance `markov-eigenvalue-bound` (`markov-size`)**

- **Omission script S1.** It supplies:
  - classification, the eigenvalue-1 argument and the fixed vector with probe;
  - the bare claim "|λ|≤1" and the largest modulus 1 via the positive-matrix theorem applied to M only;
  - the sum-zero part and all of Task 2.
- **Ledger for S1.**
  - `markov-test` 0.5, `markov-one` 0.5, `markov-vector` 0.5.
  - `markov-size` 0.5 (witness only, per the step text "auch bei Anwendung des Satzes nur auf M … 0,5").
  - `markov-sum` 0.5, `markov-second` 0.25, `chain-matrix` 0.25.
  - `chain-balance` 2.5, `chain-reason` 0.25, `chain-total` 0.25, `chain-uk` 3.5, `chain-fbalance` 0.25.
  - Total 12 − 2.25 = **9.75**.
- **Declared ceiling.** It matches (9.75 < 10) and is attainable. The cited evidence (fixed vector, theorem for M) does not establish the general bound.
- **Valid different solution.** The A^T max-component proof plus the witness gives 12.
- **Slip.** If 13x=7y is mis-simplified and the stated vector is not fixed, `markov-vector` loses 0.5. The carve-out "Die Grenze wegen eines fehlenden Zeugen greift dann nicht" keeps `markov-size` at 2.75. Total 11.5.

**Performance `stationary-counts-from-balance` (`chain-balance`)**

- **Omission script S2.** It never writes a stationarity equation. It takes the stocks as the limit of the geometric-sum orbit and states the equal-flow reason verbally.
- **Ledger for S2.**
  - `chain-balance` 0.25 (stocks derived from the orbit, no general balance). Loss 2.25.
  - `chain-reason` 0.25, `chain-uk` 3.5, `chain-fbalance` 0.25, all others full.
  - Total **9.75**. Without the verbal reason it is 9.5.
- **Declared ceiling.** The 9.75 is correct and attainable. It holds only for scripts that never write the stationarity equation.
- **Valid different solution.** Solving (A−I)u=0, row 1, gives −ah+fb=0 and counts as the balance. The total is 12, or 11.75 without the reason sentence. A script with no flow language therefore passes, which is the issue in the findings below.
- **Slip.** Take correct ah=fb but swapped labels (h*,b*) = 1200(a,f)/(a+f). `chain-balance` loses 0.5. The downstream work is not simplified and keeps full credit. Total **11.5**, with the swapped final pairs (8/15,4/15) and (4/5,2/5).

**Performance `expected-counts-for-every-step` (`chain-uk`)**

- **Omission script S3.** Symbolic A²u₀, then f=2a, then 75a²−50a+8=0 with both roots, with no closed formula in k.
- **Ledger for S3.**
  - `chain-uk` 0 + 1.25 (Rückrechnung 0.5+0.75), and the cap of 1.25 is not binding.
  - All other steps full.
  - Total 12 − 2.25 = **9.75**.
- **Declared ceiling.** It is attainable. Strictly, omitting both halves gives 8.5, so the label "leaves out entirely" is looser than the number, which is the best script missing one half.
- **Valid different solution.** The eigen-decomposition orbit, then k=2, gives 12.
- **Slip, sign error in c.** With c = h*−300 the Bahn component loses 0.5. h₂ = 800+500r² = 780 has no real solution. The rubric rule says that if this is recognised, the 0.75 for both pairs is lost and the cap is not triggered. Total 12−0.5−0.75 = **10.75**.
- **Slip, forgotten root.** A full Bahn with only the root 1/5 triggers the cap. `chain-uk` drops to 1.25 and the total is **9.75** (fail).

### (c) Passing without an indispensable performance

- No script passes without an indispensable performance. All three ceilings are 9.75, attainable, and below 10.
- Goal 1 is covered by `markov-eigenvalue-bound`. Goal 2 is covered by `stationary-counts-from-balance` and `expected-counts-for-every-step`.
- The margin to the pass mark is only 0.25 in each case. I found no extra credit source that closes it without the core.

## 4. Gaps again

**Used by Part B but not taught**
- The optional "theorem plus perturbation/continuity" route to the zero-entry case relies on continuity of eigenvalues, which is untaught. It is optional, and ordinary scripts do not need it.
- Everything else the official solution and rubric use is taught or baseline:
  - the product of eigenvalues as determinant;
  - real eigenvectors from nullspaces;
  - the geometric sum;
  - solving r² = 1/25.

**Revisions to my first gap list**
- **Gap 1 (sufficiency construction).** Downgraded. The prior goal "Eigenvektoren und Eigenwerte erkennen" teaches that for a rank-one uvᵀ every x with vᵀx=0 has eigenvalue 0. With u=(1/3,1/3,1/3) and v=𝟙 this is exactly the construction.
- **Gap 3 (a+f=1, 0⁰).** Withdrawn. The official solution restricts to k≥1 and needs only −1<r<1.
- **Gap 4 (negative λ₂).** Withdrawn. Goal 1 states that for positive Markov matrices the second eigenvalue lies strictly between −1 and 1.
- **Gap 5 (real eigenvector).** Withdrawn. The official solution states it, and it follows from the nullspace.
- **Kept.** The symbolic carrying of a, f (gap 2) and the two wording points (gap 6).

## 5. Cards

- **Content.** Both cards are mathematically correct and consistent with Goals 1 and 2.
- **Card 1.** Its first half belongs to Goal 1 and its conditions for convergence and Np to Goal 2. It is therefore a shared card.
- **Release condition.** Part B gives no origin goals or release condition, so I cannot verify that it is deferred until Goal 2. Shown after Goal 1 alone it would require Goal 2 content.
- **Coverage.** Neither card covers the bound |λ|≤1, the inflow/outflow balance or the closed form, which are the indispensable performances.

## Findings

- **listed (E)** · scoring step `markov-size` · the clause "Eine Rechnung mit dem Buchstaben M gilt allgemein, wenn erkennbar für jede Größe …" is confusing because M is the task's concrete 3×3 matrix. A chain written with M's numeric entries scores 0.5 or 2.75 depending on the reading, which is the difference between 9.75 and 12 · Reason for the label: the same sentence says "wenn erkennbar für jede Größe", and the task says "beliebiger Größe", so a careful grader gives a numeric-only chain 0.5.
- **listed (E)** · scoring step `markov-size` · it is unspecified what "begründet erfasst" requires once the positive-matrix theorem is applied to M and the zero-entry case is handled in one line (e.g. "by continuity"). The task also says "Setze die zu beweisende Schranke nicht voraus", while the theorem is stronger than the bound; the script would score 0.5 or 2.75 · Reason for the label: a careful grader needs a real argument for the zero-entry case, the theorem is stated in the course, and the plain theorem-for-M script is explicitly capped at 0.5.
- **note** · scoring steps `markov-one`, `markov-vector`, `markov-size` · one derived fixed vector earns up to 1.5 points across the three steps. A flawless general proof without the witness loses 2.75 (0.5 plus 2.25 on `markov-size`). The task's prohibitions "ohne Determinante" and "ohne die übrigen Eigenwerte auszurechnen" are not enforced by any step, since the vector route alone earns `markov-one` · Reason for the label: this concerns the distribution and structure of points, and the declared ceiling arithmetic (9.75) is correct.
- **note** · scoring step `chain-balance` · the task asks for the balance with the expected number of changes in each direction and for the derivation from the balance. The rubric accepts the bare fixed-point row "−ah+fb=0" or the scalar recursion and waives any flow statement, so such a script reaches 11.75 (only `chain-reason`, 0.25, can be lost). The 9.75 ceiling holds only for scripts that never write the stationarity equation · Reason for the label: the equation is mathematically the same balance and the waiver is explicit in the step text, so no grader is misled.
- **note** · scoring step `chain-uk` · the cap treats similar slips very differently. Forgetting the root −1/5 (full Bahn, one pair) gives 9.75 and fails. A sign slip leading to "no solution" gives 10.75 and passes with a wrong final answer. A label swap gives 11.5 and passes with swapped pairs · Reason for the label: all three outcomes follow explicit rule text and the task demands completeness, so this is a remark on weighting only.
- **listed (E)** · scoring step `chain-uk` · "konkreter Startanteil" (0.5 points) is not defined. It could mean the deviation 300−h* or the share 300/1200 · Reason for the label: any correct use of the start in the orbit satisfies both readings, so no correct script is graded down.
- **note** · general · Goal 1's own skills (recognising Markov matrices, the sum-zero characterisation, eigenvalue 1 without a determinant) carry only about 1.5 points. A script that omits recognition and the sum-zero part (1.0 point) still scores 11.0 · Reason for the label: it concerns the weighting of points, not an error. The bound performance does make Goal 1 indispensable.
- **note** · Goal "Eine Markov-Matrix und ihren Eigenwert 1 erkennen" · the example sentence "keiner hat einen Betrag größer als 1" after the trace computation reads as if the bound followed from the sum 2/3. It follows from the theorem · Reason for the label: this is loose wording, and the bound is proved correctly elsewhere in the card.
- **note** · Goal "Die stationäre Verteilung …" · the check "f im Intervall [0,1]" differs from the task's open interval 0<f<1. Both official pairs are interior, so no result changes · Reason for the label: a wording mismatch with no effect.
- **note** · Goal "Die stationäre Verteilung …" · the worked kayak chain is numeric. The symbolic matrix, λ₂ = 1−a−f and the coefficient c appear only in the balance and the design example. The tools are all taught, and the official solution does the same carry-over · Reason for the label: a transfer step with all ingredients present.
- **note** · cards · card 1 is shared across Goals 1 and 2 and Part B gives no origin or release condition, so deferral cannot be verified. No card covers the bound, the balance or the closed form · Reason for the label: card content is correct and consistent; this is only an unverifiable release condition and a coverage wish.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared the German and English editions line by line, recomputing every number, formula and point value.

## Goal 1: Recognize a Markov matrix and its eigenvalue 1
- **Definitions and algebra:** The definition (square, entries ≥ 0, column sums 1), the identity 1ᵀA = 1ᵀ, and the product and power closure match.
- **Eigenvalue 1:** The argument is the same in both: A−I has column sums 0, so its rows are dependent and A−I is singular. Both use the same transpose and determinant argument for equal spectra.
- **Bound:** Both give the largest-component argument for Aᵀy = λy, with |λ| ≤ 1 and the same sum-zero statement for λ ≠ 1. Both give the same triangle-inequality proof for right eigenvectors. The 2×2 trace rule (a₁₁+a₂₂−1, eigenvector (1,−1), strict inequality for positive entries) is identical, as is the row-vector remark.
- **Worked example:**
  - Both editions give the same columns of A and the same eigenvector (2,4,3).
  - A(2,4,3): 1+1 = 2, 1+2+1 = 4, 1+2 = 3.
  - Trace − 1 = 1/2 + 1/2 + 2/3 − 1 = 2/3, the same in both.
  - 7/10 + 1/2 − 1 = 1/5 in both.
  - The component sum of (1,1,1) is 3 in both.
- **Goal image:** The columns and the fixed vector are the same.
- **Comic:**
  - Both use the same matrix [[1/2,1/3,0],[1/2,1/3,1/2],[0,1/3,1/2]]. A·(1,1,1) = (5/6,4/3,5/6), and v₁ = (2,3,2) is a fixed vector in both.
  - B = [[4/5,1/2],[1/5,1/2]] gives λ₂ = 3/10 in both.
  - C = [[3/4,1/8],[1/4,7/8]] gives λ₂ = 5/8, with C(1,−1) = (5/8,−5/8), in both.
  - The sum 2+3 = 5 ≠ 0 appears in both.
  - "Row sums 1" as the condition for the all-ones vector to be a right eigenvector is the same.
- **Lecture links:** The four timestamp ranges and their descriptions match.

## Goal 2: Steady state of a Markov chain
- **Model:** The roles of aᵢⱼ and the column sums are the same. So are the stationary distribution, the swap example, and the assumptions (n independent eigenvectors, simple λ₁ = 1, others of magnitude below 1).
- **Positive-entries theorem:** Both state the same conclusions. It is unproved in both, and both include the convergence of every column of Aᵏ.
- **Kayak example:**
  - Both use probabilities 3/10 and 1/2 and the same matrix.
  - The balance 3n/10 = s/2 gives (5,3) in both.
  - λ₂ = 1/5 in both, and the total is 80 in both.
  - (50,30) = (5/8,3/8)·80 in both.
  - The start (20,60) minus (50,30) is −30(1,−1) in both.
  - u₁ = (44,36) = A(20,60) in both, and the factor is 1/5 in both.
  - The limit matrix of Aᵏ is the same.
  - n = 3s gives f = 9/10 in both.
  - The inadmissible example a = 1/2, p = 3/4 gives f = 3/2 in both.
  - The closed-group inflow formula dc(1−rᵏ)/(1−r) is the same.
- **Goal image:** The numbers 50 and 30, and 15 per direction (3/10·50 = 15, 1/2·30 = 15), are the same.
- **Comic:**
  - Both use the crates matrix [[3/4,1/2],[1/4,1/2]] with N = 90. The balance gives p = (2/3,1/3), 90p = (60,30), λ₂ = 1/4, and u₁ = (52.5,37.5).
  - For M = [[3/4,3/8],[1/4,5/8]] with u₀ = (20,80), p = (3/5,2/5), 100p = (60,40), λ₂ = 3/8 and u₁ = (45,55). Both agree.
  - The swap-matrix remark is the same, and the strict-positivity condition is the same.
- **Lecture links:** The three timestamp ranges and their descriptions match.

## Prior knowledge (all 51 goals)
- **Identifiers:** The identifier lists are identical.
- **Texts:** Every worked number matches in the German and English texts. Examples checked:
  - LU entries, including −7.
  - The PA = LU example, with multipliers 2 and −1.
  - The intersection direction (1,−5,−3).
  - The rank, nullspace and special solutions.
  - The determinants −24, −126, −28 and 7−2h.
  - The eigenvalues 3, 2, 4 and the traces and determinants.
  - Sᵏ-type matrices and Aᵏ entries (19).
  - The recursions 8/49/272 and (2ᵏ+4(−3)ᵏ)/5.
- **Qualifiers:** Conditions, qualifiers and negations also match.

## Closing task
- **Item 1:** The matrices P, Q, M are identical (M's column sums are 1, 1, 1). So are the demands (eigenvalue 1 without a determinant, general bound including zero entries, a concrete fixed vector, characterization of eigenvectors for λ ≠ 1).
- **Item 2:**
  - Both use 1200 bicycles, probabilities a and f, and start (300,900).
  - Both ask for a trajectory formula, a two-thirds equilibrium share at Hill, and 780 after two nights.
- **Task grading paragraph:** Slip cost ≤ 0.5, carry-forward rule and maintained-misconception rule are identical.
- **Practice links:** The MIT problem references (named by number only) and their remarks match.

## Model solution and scoring
- **Model solution, item 1:**
  - Q's column sums are 2/3+1/4 = 11/12 and 1/3+1/4·3... correctly 1/3+3/4 = 13/12, in both.
  - The fixed vector is (7,13,9) from 13x₁ = 7x₂ and x₃ = 5x₁−2x₂, in both.
  - The sum-zero argument and the construction with identical columns (1/3,1/3,1/3) are the same.
- **Model solution, item 2:**
  - A and the eigenvalue r = 1−a−f are the same.
  - u* = 1200(f,a)/(a+f) in both.
  - The trajectory is the same: u_k = u* + (300−h*)rᵏ(1,−1).
  - The target is (800,400), f = 2a, and 780 = 800−500(1−3a)².
  - Both give (1−3a)² = 1/25 and the pairs (4/15,8/15) and (2/5,4/5).
  - First-night counts are 700 and 900 in both.
- **Scoring steps, with point totals and ceilings:**
  - All step values agree:

    | Step | Points |
    |---|---|
    | markov-test | 0.5 |
    | markov-one | 0.5 |
    | markov-vector | 0.5 |
    | markov-size | 2.75 |
    | markov-sum | 0.25 + 0.25 |
    | markov-second | 0.25 |
    | chain-matrix | 0.25 |
    | chain-balance | 2.5 |
    | chain-reason | 0.25 |
    | chain-total | 0.25 |
    | chain-uk | 3.5 |
    | chain-fbalance | 0.25 |

  - The total is 12 in both, and the pass mark is 10 in both.
  - **markov-size:** The 0.5 for exactly one complete contribution and the 0.5 for the theorem-only case are the same. The separation from markov-vector is the same.
  - **chain-balance:** The 0.25 ceiling for a missing general balance or missing normalization is the same.
  - **chain-uk:** The split is 2.25 + 1.25, with 0.5 + 0.75 + 1 and 0.5 + 0.75. The shared 1.25 cap and its exceptions (minor slip, sign slip with no real solution) are the same. Omitted branch, a minor slip, and an equivalent method are treated identically in both.
- **Indispensable performances:** All three have identical step sets and partial points (0.5, 0.25, 1.25). The ceilings are 12 − 2.75 + 0.5 = 9.75, 12 − 2.5 + 0.25 = 9.75, and 12 − 3.5 + 1.25 = 9.75, all below the pass mark of 10 in both.
- **Cards:** Both have the same two cards, with the same conditions (simple eigenvalue 1, others below 1, eigenbasis, or all entries positive). The swap behaviour of (1/2,1/2) and (1,0) is the same.

I found no divergence in meaning, numbers, formulas, conditions, scoring, or what is asked.

## Divergences
None.

English edition: equivalent

