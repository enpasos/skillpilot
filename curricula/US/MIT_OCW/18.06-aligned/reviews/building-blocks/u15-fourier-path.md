# Reading of the path · Fourier: Reihen, Matrix und schnelle Transformation

| | |
|---|---|
| Block | Fourier: Reihen, Matrix und schnelle Transformation (`07506457-ee33-54ff-a79c-2b335a40f0ad`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:f67b732c5977a3e6ec3d4a95943675652476c781ac6b6f18adac1ba0580f785d` |
| priorKnowledgeSha256 | `sha256:d385a69fb842dd786d2d7d34d76e29173dc43ca30e7b67f17c2575f8104fd064` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 37, "Fourier: Reihen, Matrix und schnelle Transformation"

## 1. The path

**Big question:** how to split a signal into oscillations, and why this is fast. The block answers in three steps: continuous (Fourier series), discrete (Fourier matrix), fast (FFT).

### Goal 1: Fourier series by projection

**What it teaches.**
- Functions are vectors with the inner product (f,g) = ∫fg. The integral is a black box, and the learner never computes one.
- The basis 1, cos kx, sin kx is orthogonal, with ‖1‖² = 2π and ‖cos kx‖² = ‖sin kx‖² = π, given without proof.
- Coefficients: a₀ = (f,1)/2π, a_k = (f,cos kx)/π, b_k = (f,sin kx)/π.
- The partial sum p is the projection and the best approximation: f−p is orthogonal to the subspace, and ‖f−q‖² = ‖f−p‖² + ‖p−q‖².
- ‖p‖² = 2πa₀² + πΣ(a_k²+b_k²), ‖f−p‖² = ‖f‖² − ‖p‖², and each new pair lowers the squared distance by π(a_k²+b_k²).

**What carries it.**
- The derivation of a_k (take the inner product of the expansion with cos kx) is given first.
- Then comes a worked example: the inner products 4π, −6π, 2π, π, 0 and ‖f‖² = 50π give p, ‖p‖² = 48π, distance² 2π, and then π after adding the second pair.
- A second example, g = 1+4 sin x−2cos 3x, shows that norms and coefficients of a function built from basis functions can be read off directly. This also shows that ‖·‖² of a non-projection combination is computed by orthogonality.

**What the learner can do afterwards.** Every item of task 1.

**General method explicit?** Yes. Formulas come first and the example follows them step by step.

**Remark.** The last paragraph ("Momente und Punktwerte") is very compressed. It switches to a different normalisation (mean value on [−π,π], norms 1 and 1/2, so a second inner product next to the 2π/π one). It also mixes in point evaluations and non-uniqueness. No item of the printed closing task uses it, but it is a confusion risk.

### Goal 2: Fourier matrix, F^H F = nI

**What it teaches.**
- F_jk = w^{jk} with indices from 0, and the reduction of exponents mod n.
- F is symmetric but not Hermitian for n≥3.
- Column orthogonality, proved in general: the inner product of columns j,k is Σu^m with u = w^{k−j}, and (1−u)Σu^m = 1−uⁿ = 0.
- F^H F = nI, F⁻¹ = (1/n)F̄, and F/√n is unitary.
- F² = nJ, F⁴ = n²I, so the eigenvalues lie in {±√n, ±i√n}.
- Values ↔ coefficients: c_k = (1/n)(column k)^H y. The text says explicitly that this is the Fourier-series recipe again.

**What carries it.** The n=4 matrix and a fully worked n=3 example (F₃, F₃⁻¹, orthogonality of columns 1 and 2, F₃² and F₃⁴, forward and back transform of c = (2,1,−1)).

**What the learner can do afterwards.** Every item of task 2.

**General method explicit?** Yes, general proofs first and then the n=3 example. The claim u ≠ 1 for j≠k is only asserted. It rests on w being a primitive root, which the complex-numbers goal states without proof.

### Goal 3: FFT

**What it teaches.**
- w_n² = w_m and w_n^m = −1.
- The split y_j = y′_j + w_n^j y″_j and y_{j+m} = y′_j − w_n^j y″_j.
- The factorisation F_n = [I D; I −D]·diag(F_m,F_m)·P.
- The count: n² directly, ½ n log₂ n for FFT. This uses the recursion T(2^ℓ) = 2T(2^{ℓ−1}) + 2^{ℓ−1}, in which the multiplications by 1 in D are also counted.
- Halving down to 1 works only for n = 2^ℓ.

**What carries it.** The general derivation, a full n=4 example with explicit D, P and factor matrices, and the n=512 count (2304 against 262144).

**What the learner can do afterwards.** Every item of task 3.

**General method explicit?** Yes. One transfer step is left to the learner. The only worked FFT example is n=4 with F₂ and D = diag(1,i), while the task uses n=6 with F₃ and complex twiddle factors. The general formulas cover this.

### Order

- **Helps:**
  - Goal 1 builds the orthogonal-expansion idea in the familiar projection setting.
  - Goal 2 repeats the same pattern discretely, with an explicit bridge sentence.
  - Goal 3 needs exactly the facts from goal 2 (w^n = 1, F⁻¹ = F̄/n, polynomial-values reading).
  - This also matches the order of the lectures.
- **Weak spots:**
  - Goal 1 is long and ends with the dense add-on paragraph.
  - The link between the Fourier matrix and signals (Euler's formula) is one short remark.

## 2. My solution of the closing task

Notation: s = √3.

### Task 1

Coefficients: a₀ = 6π/2π = **3**, a₁ = 4π/π = **4**, b₁ = **−5**, a₂ = **1**, b₂ = **2**.

**Nearest combination of 1, cos x, sin x:** p = **3 + 4cos x − 5 sin x**.

**Why p minimises the distance.**
- (f−p,1) = 6π − 3·2π = 0.
- (f−p,cos x) = 4π − 4·π = 0.
- (f−p,sin x) = −5π − (−5)π = 0.
- So f−p is orthogonal to the whole subspace.
- For every q in it, Pythagoras gives ‖f−q‖² = ‖f−p‖² + ‖p−q‖² ≥ ‖f−p‖², with equality only for q = p.

**Squared distance.**
- ‖p‖² = 2π·9 + π(16+25) = 59π.
- ‖f−p‖² = 70π − 59π = **11π**.

**Adding cos 2x and sin 2x.** The squared distance drops by π(1²+2²) = **5π**, to 6π.

**Value of s.**
- q = 3 + s cos x lies in the subspace.
- p−q = (4−s)cos x − 5 sin x has ‖p−q‖² = π((4−s)²+25).
- So 11π + π((4−s)²+25) = 45π, hence (4−s)² = 9, so **s = 1 or s = 7**.
- Check: s=7 gives 11π + π(9+25) = 45π, and s=1 gives the same.

**The function g = 2 − 3cos x + 4 sin 2x + h.**
- h is orthogonal to the five functions, hence to the combination of them.
- ‖g‖² = 2π·4 + π·9 + π·16 + 5π = **38π**.
- a₁ = (g,cos x)/π = (−3π + 0)/π = **−3**.
- b₂ = (g,sin 2x)/π = **4**.
- The nearest combination of the five is 2 − 3cos x + 4 sin 2x, with ‖·‖² = 33π.
- The squared distance is 38π − 33π = **5π**, which equals ‖h‖².

### Task 2

**Powers of w.**
- w² = (1+2is−3)/4 = (−1+is)/2.
- w³ = w²·w = (−1−is+is+i²·3)/4 = −4/4 = **−1**, so w⁶ = **1**.
- |w|² = (1+3)/4 = 1, so w̄ = w⁻¹ = w⁵ = −w² = (1−is)/2.
- w⁴ = −w = (−1−is)/2.
- Summary: w⁰=1, w¹=(1+is)/2, w²=(−1+is)/2, w³=−1, w⁴=(−1−is)/2, w⁵=(1−is)/2.

**Rows of F₆** (entry (j,k) = w^{jk mod 6}, counting from 0):

| Row | Exponents k=0..5 | Numbers |
|---|---|---|
| 2 | 0, 2, 4, 0, 2, 4 | 1, (−1+is)/2, (−1−is)/2, 1, (−1+is)/2, (−1−is)/2 |
| 3 | 0, 3, 0, 3, 0, 3 | 1, −1, 1, −1, 1, −1 |

**Symmetric / Hermitian.**
- F₆ is symmetric, since w^{jk} = w^{kj}.
- It is not Hermitian: the entry (1,1) is w, while F^H has w̄ there, and w is not real.

**Orthogonality for every n≥2.**
- The inner product of columns j≠k is Σ_{m=0}^{n−1} w̄^{mj}w^{mk} = Σu^m with u = w^{k−j}, using w̄ = w⁻¹.
- u ≠ 1, because w is primitive and 0<|k−j|<n.
- uⁿ = 1, so (1−u)(1+u+…+u^{n−1}) = 1−uⁿ = 0.
- Since 1−u ≠ 0, the sum is 0.

**Consequences.**
- Each column has length² = Σ|w^{mk}|² = n.
- F₆^H F₆ = **6I**, so F₆⁻¹ = (1/6)F̄₆.
- c = **1/√6** makes cF₆ unitary.

**F₆².**
- The entry (j,k) is Σ_m (w^{j+k})^m. It equals 6 if j+k ∈ {0,6}, and 0 otherwise.
- So F₆² = 6J, where J fixes coordinate 0 and coordinate 3 and swaps 1↔5 and 2↔4.

**F₆⁴ and eigenvalues.**
- F₆⁴ = 36J² = **36I**.
- From F₆x = λx and x≠0 we get λ⁴ = 36.
- So λ ∈ **{√6, −√6, i√6, −i√6}**.

**F₆⁻¹.** F₆⁻¹ = (1/6)·[w^{−jk}], with exponents (−jk mod 6) in row j:

| Row | Exponents |
|---|---|
| 0 | 0 0 0 0 0 0 |
| 1 | 0 5 4 3 2 1 |
| 2 | 0 4 2 0 4 2 |
| 3 | 0 3 0 3 0 3 |
| 4 | 0 2 4 0 2 4 |
| 5 | 0 1 2 3 4 5 |

**Recovering d.** I use d_k = (1/6)(column k)^H v.

- **d₀:** the weights are all 1, and Σv_j = 0 (the real parts and the imaginary parts both cancel). So **d₀ = 0**.
- **d₁:** the conjugated weights are w̄^j = 1, (1−is)/2, (−1−is)/2, −1, (−1+is)/2, (1+is)/2.
  - The products are 1, 4−is, 4+is, 1, 4−is, 4+is.
  - For example, w̄v₁ = (1−is)(7+3is)/4 = (16−4is)/4.
  - The sum is 18, so **d₁ = 3**.
- **d₃:** the weights are (−1)^j. The real parts give 1 − 7/2 − 7/2 + 1 − 7/2 − 7/2 = −12, and the imaginary parts cancel. So **d₃ = −2**.

**Check.** The remaining entries are d₂ = d₄ = d₅ = 0. Then F₆d = 3·(column 1) − 2·(column 3), and for j=0..5 this gives 1, (7+3is)/2, (−7+3is)/2, −1, (−7−3is)/2, (7−3is)/2, which is v.

### Task 3

c = (4,2,1,−1,1,0), n=6, m=3, with w₃ = w₆² = (−1+is)/2.

**Split.** c′ = (c₀,c₂,c₄) = (4,1,1) and c″ = (c₁,c₃,c₅) = (2,−1,0).

**Half transforms.** Using 1+w₃+w₃² = 0:
- y′ = F₃c′ = (6, 4+w₃+w₃², 4+w₃²+w₃) = **(6, 3, 3)**.
- y″ = F₃c″ = (1, 2−w₃, 2−w₃²) = **(1, (5−is)/2, (5+is)/2)**.

**Twiddle factors** w₆^j·y″_j for j = 0,1,2:
- t₀ = 1.
- t₁ = (1+is)(5−is)/4 = (8+4is)/4 = 2+is.
- t₂ = (−1+is)(5+is)/4 = (−8+4is)/4 = −2+is.

**Combination** with y_j = y′_j + t_j and y_{j+3} = y′_j − t_j:

**y = (7, 5+i√3, 1+i√3, 5, 1−i√3, 5−i√3).**

**Check.** Direct multiplication with F₆ gives the same:
- y₀ = 4+2+1−1+1 = 7.
- y₃ = 4−2+1+1+1 = 5.
- y₁ = 4+2w+w²+1+w⁴ = 5+is.
- y₂ = 3+3w²+w⁴ = 1+is.
- y₄ = 3+3w⁴+w² = 1−is.
- y₅ = 5+2w⁵+w⁴+w² = 5−is.

**Factorisation** F₆ = A·B·P with w = w₆, D = diag(1, w, w²) = diag(1, (1+is)/2, (−1+is)/2) and 3×3 blocks:

- A = [[I₃, D],[I₃, −D]]. Its rows are (1,0,0,1,0,0), (0,1,0,0,w,0), (0,0,1,0,0,w²), (1,0,0,−1,0,0), (0,1,0,0,−w,0), (0,0,1,0,0,−w²).
- B = diag(F₃,F₃), with F₃ = [[1,1,1],[1,w₃,w₃²],[1,w₃²,w₃]] and w₃ = (−1+is)/2.
- P has ones at (0,0), (1,2), (2,4), (3,1), (4,3), (5,5), so Pc = (c₀,c₂,c₄,c₁,c₃,c₅).

**Row 4 of the product.**
- Row 4 of A is (0,1,0,0,−w,0).
- Row 4 of AB is (1, w², w⁴, −w, −w³, −w⁵) = (1, w², w⁴, w⁴, 1, w²), using −w = w⁴, −w³ = 1 and −w⁵ = w².
- P moves the entries at positions 0..5 to columns 0,2,4,1,3,5.
- So row 4 of ABP is (1, w⁴, w², 1, w⁴, w²), numerically (1, (−1−is)/2, (−1+is)/2, 1, (−1−is)/2, (−1+is)/2).
- Row 4 of F₆ is (w^{4k}) = (1, w⁴, w⁸, w¹², w¹⁶, w²⁰) = (1, w⁴, w², 1, w⁴, w²). This is identical.

**Alternative method.** I would also use the even/odd split of the polynomial c₀+c₁z+…+c₅z⁵ = p_e(z²) + z·p_o(z²). The path teaches this equivalent method: goal 2 says y_j is the polynomial value at z = w^j, and goal 3's formula is exactly this split.

**Counts for n = 2¹³ = 8192.**
- Direct: n² = 2²⁶ = **67 108 864**.
- FFT: ½·n·log₂n = 2¹²·13 = **53 248**.

**When is FFT exactly 1/8 of direct?**
- We need ½nℓ = n²/8, i.e. ℓ = n/4 = 2^{ℓ−2}.
- Table: ℓ=1: 1 vs ½ no; ℓ=2: 2 vs 1 no; ℓ=3: 3 vs 2 no; ℓ=4: 4 vs 4 yes; ℓ=5: 5 vs 8 no.
- For ℓ≥5, 2^{ℓ−2} > ℓ, because the left side doubles each step while the right side grows by 1.
- So only **ℓ = 4, n = 16**: direct 256, FFT 8·4 = 32.

**Why the split needs even n, and when it can be repeated.**
- The split needs F_{n/2} and w_n² = w_{n/2}, which exist only for integer m = n/2.
- Repeating down to size 1 needs every size on the way to be even.
- If n = 2^a·q with q odd ≥ 3, the halving gets stuck at size q.
- So it works exactly for n = 2^ℓ.

## 3. Gaps

I found no blocking gap. Everything the closing task asks is taught or covered by prior knowledge. Only minor points remain:

1. **Goal 2 and task 2, general orthogonality.**
   - The step "u = w^{k−j} ≠ 1 for j≠k" is only asserted.
   - It needs that the powers w⁰,…,w^{n−1} are distinct, which the complex-numbers goal gives (stated without proof).
   - The learner must cite it, and must also handle a negative exponent k−j via w⁻¹ = w^{n−1}.
   - Minor, probably covered by prior knowledge.
2. **Task 3, "for which n = 2^ℓ is FFT exactly 1/8".**
   - The equation ℓ = 2^{ℓ−2} and the argument that it has only the solution ℓ=4 (exponential against linear growth) are not developed anywhere in the course.
   - A table plus the doubling remark suffices, and this is arguably general school mathematics.
   - Minor.
3. **Task 3, "for which sizes the split can be repeated".**
   - The "only if" direction (a non-power of 2 has an odd factor ≥3 that blocks further halving) is not spelled out in goal 3.
   - It is school number theory.
   - Minor.
4. **Goal 3, transfer from example to task.**
   - The only worked FFT example is n=4 with F₂. The task needs n=6 with F₃ and D = diag(1,w₆,w₆²), and a 6×6 factor check.
   - The general formulas suffice, so a learner can bridge this.
   - Minor.

**Not a gap, but worth noting.**
- The add-on paragraphs in goal 1 ("Momente und Punktwerte"), goal 2 ("Wenn Messungen fehlen") and goal 3 ("Einen einzelnen Rechenschritt umkehren") are terse. They are not needed for the closing task as printed.
- Goal 1's paragraph uses a different inner-product normalisation (norms 1 and ½ instead of 2π and π), which could confuse a learner.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 37, part B

## 1. Comparison

My first solution agrees with the official one on every result, and I found no mathematical error in the official solution.

**Task 1**
- Coefficients: 3, 4, −5, 1, 2.
- p = 3 + 4cos x − 5 sin x.
- Distance² = 11π, and 5π less after adding the second pair.
- s ∈ {1, 7}. The official route (36π + (s−4)²π = 45π) and mine (11π + π((4−s)²+25)) are the same quantity.
- ‖g‖² = 38π, a₁ = −3, b₂ = 4, distance² = 5π.

**Task 2**
- Powers of w, rows 2 and 3, symmetric but not Hermitian.
- F₆ᴴF₆ = 6I, c = 1/√6.
- F₆² = 6J, F₆⁴ = 36I, and the four possible eigenvalues.
- d₀ = 0, d₁ = 3, d₃ = −2. I re-derived the five products for d₁ and F₆d = v. Both hold.
- My table of F₆⁻¹ exponents is correct.

**Task 3**
- y′ = (6,3,3), y″ = (1, (5−i√3)/2, (5+i√3)/2).
- y = (7, 5+i√3, 1+i√3, 5, 1−i√3, 5−i√3). I recomputed all six components directly and they match.
- Factorisation with D = diag(1,w,w²) and P c = (c₀,c₂,c₄,c₁,c₃,c₅). The official row-4 entries (1,w⁴,w²,1,w⁴,w²) equal mine and equal row 4 of F₆.
- Counts: 67 108 864 and 53 248, ratio about 1260.
- Ratio ⅛ only at n = 16, from 2^ℓ = 4ℓ.
- The split needs an even size, and repeating it down to 1 works for powers of 2.

**Task text against rubric**
- The rubric steps follow the task items one to one, including the four required performances named in the task text.
- One mismatch: the task says "Gib jeden Faktor vollständig an", while `fft-entries` also accepts a description by action on coordinates. This is harmless.

**Rubric structure**
- The step that asks for the five coefficients (the paragraph "Anzugeben sind a₀ = 3 …") has no id and no points.
- The step `fs-norm (0.5 P)` carries only the generic small-error rule, which is not a performance.
- The points sum to 20 only if that 0.5 belongs to the coefficient step. So this is a labelling defect, not a missing point.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| coefficients (shown as `fs-norm`) | 0.5 / 0.5 | all five correct |
| `fs-closest` | 3.5 / 3.5 | all three residual moments computed, Pythagoras with equality only at p |
| `fs-distance` | 0.5 / 0.5 | |
| `fs-more` | 0.25 / 0.25 | |
| `fs-backward` | 0.5 / 0.5 | |
| `fs-built` | 0.5 / 0.5 | |
| `fm-root` | 0.25 / 0.25 | |
| `fm-rows` | 0.5 / 0.5 | |
| `fm-general` | 3.5 / 3.5 | |
| `fm-gram` | 0.25 / 0.25 | |
| `fm-square` | 0.5 / 0.5 | |
| `fm-eigen` | 0.25 / 0.25 | |
| `fm-coeff` | 3.5 / 3.5 | conjugated weights shown for d₁ and d₃ |
| `fft-split` | 0.5 / 0.5 | |
| `fft-combine` | 3.5 / 3.5 | my direct check comes after the main computation, so it is not "alone" |
| `fft-factor` | 0.5 / 0.5 | |
| `fft-entries` | 0.25 / 0.25 | |
| `fft-check` | 0.25 / 0.25 | |
| `fft-count` | 0.25 / 0.25 | |
| `fft-reason` | 0.25 / 0.25 | both directions given |

**Total: 20 / 20.** A learner who followed the path and worked the same way would pass.

## 3. Fair grading

**(a) Other correct methods**
- The rubric names most alternatives explicitly:
  - minimising the expanded squared error in `fs-closest`;
  - Pythagoras or expansion in `fs-backward`;
  - cyclic shift of the sum in `fm-general`;
  - the polynomial split, conjugate symmetry and other permutation orders in `fft-split`, `fft-combine` and `fft-factor`;
  - direct summation or paired conjugates for d₁.
- `fm-square` names only the geometric-sum route. A correct and shorter route exists: F̄ = JF and F̄F = 6I give J F² = 6I, so F² = 6J. A literal grader could dock it, because no clause says it is accepted.
- `fm-general` accepts "unitarity of the cyclic shift with distinct eigenvalues". That needs the theorem that eigenvectors of distinct eigenvalues of a unitary matrix are orthogonal, which the path does not teach.
- A numerical check at n = 6, or a symmetry argument that only covers even n, is rightly refused by `fm-general`.

**(b) Small errors**
- The global rule is sound: ≤ 0.5 once, no follow-on cost, and steps say "gewertet mit den selbst angegebenen Werten". A single slip inside a 3.5-point step costs at most 0.5, so the learner stays above 17.
- It does not say whether "genau einmal" means once per submission or once per independent slip. This does not change pass or fail, but it does change scores.
- A conceptual error such as unconjugated weights in `fm-coeff` loses the whole step and fails. This is intended.

**(c) Indispensable performances**
- Each of the four performances has a ceiling of 16.75 (20 − 3.5 + 0.25). So no script can pass without one of them.
- Each of the three goals has at least one such performance:
  - goal 1: `fs-closest`;
  - goal 2: `fm-general` and `fm-coeff`;
  - goal 3: `fft-combine`.
- The four 3.5-point steps give 14 points, and only 3 of the remaining 6 points are needed. A script can therefore skip the whole factorisation, the operation count and the reason for even sizes (together 1.5 points) and still reach 18.5. It can also skip F²/F⁴/eigenvalues (0.75). These skills belong to the goal texts but are not required for passing.

## 4. Gaps again

Part B changes the gap list as follows.

- **u ≠ 1 for j ≠ k.** This is not a gap. The complex-numbers goal states that 1, w, …, wⁿ⁻¹ are the n distinct roots, and the official solution relies on exactly that.
- **2^ℓ = 4ℓ has only ℓ = 4.** The official argument (exponential against linear growth) is baseline school mathematics.
- **Transfer from the n = 4 example to n = 6.** The official solution uses only the general formulas, so this is not a gap.
- **"Only if" for halving down to 1.** This remains weak. The path asserts it, and the rubric's reason ("weil dann jede aufzuteilende Größe gerade ist") covers only the "if" direction. A learner can fill it with school number theory (an odd factor q ≥ 3 stops the halving).
- **New item.** The rubric's cyclic-shift alternative uses an untaught theorem.
- No part B item is blocking.

## 5. Cards

- **Card 1** is correct and matches the task's normalisation (2π and π). The distance formula's sum should say it runs over the included terms only.
- **Card 2** is consistent with the path, but it asks three things at once. It uses wₙ without defining it as e^{2πi/n}. It omits the range j = 0, …, m−1 for the split. It also omits the recovery rule c_k = (1/n)(column k)ᴴy, which is the indispensable performance `inverse-fourier-on-data`.

## Findings

- **fix** · scoring step `fs-norm` · The step with this id carries only the generic small-error rule, but it is counted as a 0.5-point step. The step that asks for the five coefficients ("Anzugeben sind a₀ = 3 …") has no id and no points, so the asked result has no clearly assigned point.
- **fix** · general (small-error rule) · "höchstens 0,5 Punkte, genau einmal" does not say whether it is once per submission or once per independent slip. Several independent slips can be scored differently by different graders.
- **note** · general · A script can skip the factorisation, the multiplication count, the reason for even sizes, and F²/F⁴/eigenvalues, and still reach 18.5. The goal texts teach these skills but passing does not require them.
- **note** · general · Three add-on paragraphs are taught but never assessed: goal 1 "Momente und Punktwerte", goal 2 "Wenn Messungen fehlen" and goal 3 "Einen einzelnen Rechenschritt umkehren". The goal 1 paragraph also switches to a second inner-product normalisation (norms 1 and ½), which risks confusion with 2π and π.
- **note** · `fm-general` · It accepts the cyclic-shift route with distinct eigenvalues, which needs an untaught theorem on eigenvectors of unitary matrices.
- **note** · `fm-square` · Only the geometric-sum derivation is named. The equally correct route F̄ = JF, hence F² = nJ, has no acceptance clause, unlike most other steps.
- **note** · `fft-reason` · The rubric demands "genau für die Zweierpotenzen" but justifies only the "if" direction. The "only if" direction (an odd factor ≥ 3 blocks further halving) is asserted in both path and rubric.
- **note** · card "Welche Einträge und welche Inverse hat Fₙ …" · The card is overloaded with three questions. wₙ is undefined and the range j = 0, …, m−1 is missing. The recovery rule c_k = (1/n)(column k)ᴴy is absent, although it is an indispensable performance.
- **note** · card "Wie bestimmst du die Fourier-Koeffizienten …" · The distance formula does not say that the sum runs only over the included terms.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no divergence in content.

- **Part A:** The goal texts, worked examples, goal images, lecture segments and closing task agree in meaning, numbers, formulas and conditions. This includes the three worked examples, whose numbers match: the signal with squared length 50π, the n=3 Fourier matrix, and the n=4 FFT of (3,1,−2,5). The closing task's data, questions, 17 of 20 pass mark and error-deduction rule also agree.
- **Part B:** The model solution is identical in every number: the five coefficients, 59π, 11π, 5π, 6π, 36π, s = 1 or 7, 38π and 5π; the F₆ rows and F₆⁻¹; d₀=0, d₁=3, d₃=−2; y = (7, 5+i√3, 1+i√3, 5, 1−i√3, 5−i√3); the factorization with D and P, and the row-4 check; and the counts 67108864 and 53248, with n=16 as the only size giving one eighth. The scoring steps match in every point value, summing to 20 in both editions, and in step criteria, partial credit and ceilings. The four indispensable performances and the two cards also match.

English edition: equivalent
