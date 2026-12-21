# Reading of the path · Fourier: Reihen, Matrix und schnelle Transformation

| | |
|---|---|
| Block | Fourier: Reihen, Matrix und schnelle Transformation (`07506457-ee33-54ff-a79c-2b335a40f0ad`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:4de0384219c08eb863b785832b6cb54109d4dce8bcd93acb5f45e104b4c1dc94` |
| priorKnowledgeSha256 | `sha256:193c2ddca91b8e2d066f227ed612e85c999b26dbea58b5aa12e52a1d09a75292` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |
| Edition | Only the English text has changed since the first readings. They saw the identical German text. The language comparison read the current edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Independent review: Block 37, Fourier series, matrix and fast transform

## 1. The path

**Big question:** how to split a signal into oscillations, and why this is fast. The block answers it in three steps: continuous (Fourier series), discrete (Fourier matrix), fast (FFT).

### Goal 1: Fourier series by projection

**Teaches.**
- Functions on [0,2π] form a vector space with the inner product (f,g)=∫fg. The learner never computes an integral.
- The functions 1, cos kx, sin kx are orthogonal, with norm squares 2π, π, π.
- Coefficients come from a_0=(f,1)/2π and a_k=(f,cos kx)/π, b_k=(f,sin kx)/π.
- The partial sum p is the projection onto the span. The error is orthogonal to the span, and ‖f−q‖²=‖f−p‖²+‖p−q‖² for every q in the span.
- ‖p‖²=2πa_0²+π(Σa_k²+b_k²) and ‖f−p‖²=‖f‖²−‖p‖². Each further pair lowers the distance squared by π(a_k²+b_k²).

**Carrying examples.**
- The worked example has given inner products and ‖f‖²=50π. It yields the coefficients, p, ‖p‖²=48π, distance² 2π, and the drop by π when cos 2x, sin 2x are added.
- The g-example (1+4 sin x−2cos 3x) shows how to read off norms, coefficients and the best approximation from a combination that is already given.

**Example to general method.** This step is explicit. The general formulas and the Pythagoras argument are stated before the example, and the example is a direct plug-in. The "why p is best" argument is shown for cos kx and extended to the other functions with "entsprechend".

**Afterwards the learner can** do everything in closing-task item 1, including the g-part with an unspecified h. That part uses bilinearity and symmetry, which the goal states, plus orthogonality.

**Material not needed for the closing task.**
- The paragraph "Momente und Punktwerte" switches to [−π,π] with a normalised mean inner product (norm squares 1 and 1/2).
- It also discusses point measurements and missing frequencies.
- This sits next to the 2π/π normalisation the task uses. The task fixes [0,2π] explicitly, so the clash is only a possible distraction.

**Practice.** The single linked practice item belongs to this goal only and supplies given integral values. I do not discuss its data.

### Goal 2: the Fourier matrix

**Teaches.**
- (F_n)_{jk}=w^{jk} with indices from 0, exponents reducible mod n, symmetric but not Hermitian for n≥3.
- Column orthogonality for general n, via u=w^{k−j} and (1−u)(1+…+u^{n−1})=1−u^n=0, giving F^HF=nI and F^{-1}=(1/n)F̄.
- (1/√n)F is unitary.
- F²=nJ, F⁴=n²I, and the eigenvalue candidates ±√n, ±i√n.
- c=(1/n)F̄y, so c_k is the inner product with column k divided by n.

**Carrying examples.** F_4 is written out. F_3 is worked with Fc and the recovery of c_0 and c_1.

**Example to general method.** The general proof is given before the n=3 example, so the step is explicit. The weights in the recovery step (1, w̄, w̄²) are visible, which is what the d_1 item asks for.

**Afterwards the learner can** do all of closing-task item 2.

**Order.** The goal explicitly ties back to Goal 1 ("Genauso hast du die Koeffizienten einer Fourier-Reihe bestimmt"). This helps. Complex inner products and unitary matrices come from prior knowledge.

**Not needed for the closing task.** The paragraph "Wenn Messungen fehlen".

### Goal 3: FFT

**Teaches.**
- w_n²=w_m and w_n^m=−1 for n=2m.
- y_j=y'_j+w_n^j y''_j and y_{j+m}=y'_j−w_n^j y''_j.
- The factorisation F_n=[[I,D],[I,−D]]·diag(F_m,F_m)·P.
- The count ½n log₂ n for n=2^ℓ, via the recursion T(2^ℓ)=2T(2^{ℓ−1})+2^{ℓ−1}.
- The saving is demonstrated for n=512.

**Carrying example.** n=4 with c=(3,1,−2,5) is worked through. The 4×4 factors are written out in full, including P.

**Example to general method.** The general block formula precedes the example. The n=4 example gives a full template for writing the three factors. For n=6 the learner must build 6×6 factors and, in the task, D uses w_6 powers whereas the F_3 blocks use w_3. The step from n=4 to n=6 is shorter than the step the task demands but is bridged by the template.

**Afterwards the learner can** do all of closing-task item 3.

**Not needed for the closing task.** The paragraph "Einen einzelnen Rechenschritt umkehren und prüfen".

**Order.** 1→2→3 is natural: continuous, then discrete, then fast. Goal 3 needs F_n and F^{-1} from Goal 2 and block multiplication and permutations from prior knowledge. No later topic supports an earlier step.

**Practice.** The linked practice covers Goal 1 only. For Goals 2 and 3, the closing task is the first independent use beyond the n=3 and n=4 examples. The practice note says the MIT 2010 materials do not ask about these topics.

## 2. My solution

### Item 1

Coefficients, using a_0=(f,1)/2π and the other formulas as taught:
- a_0 = 6π/2π = **3**
- a_1 = 4π/π = **4**
- b_1 = **−5**
- a_2 = **1**
- b_2 = **2**

**Nearest combination of 1, cos x, sin x:** p = 3 + 4cos x − 5 sin x.

**Why p minimises the distance.**
- (f−p,1) = 6π − 3·2π = 0.
- (f−p,cos x) = 4π − 4π = 0.
- (f−p,sin x) = −5π + 5π = 0.
- So f−p is orthogonal to the whole span.
- For any q in the span, p−q is also in the span. Hence ‖f−q‖² = ‖f−p‖² + ‖p−q‖² ≥ ‖f−p‖², with equality only for q=p.

**Distance squared.**
- ‖p‖² = 2π·9 + π(16+25) = 59π.
- ‖f−p‖² = 70π − 59π = **11π**.

**Adding cos 2x and sin 2x.** The distance squared drops by π(1²+2²) = **5π**, to 6π.

**Value of s.** Take q = 5 + s cos x, which lies in the span.
- p−q = −2 + (4−s)cos x − 5 sin x.
- ‖p−q‖² = 2π·4 + π((4−s)²+25) = 33π + π(4−s)².
- ‖f−q‖² = 11π + 33π + π(4−s)² = 44π + π(4−s)².
- Setting this equal to 53π gives (4−s)² = 9, so **s = 1 or s = 7**.

*Check by the method I would naturally use:* expand ‖f−q‖² = ‖f‖² − 2(f,q) + ‖q‖².
- (f,q) = 5·6π + s·4π.
- ‖q‖² = 50π + πs².
- Total = 60π − 8πs + πs².
- Setting this to 53π gives s² − 8s + 7 = 0, so s = 1 or 7. ✓
- The path teaches this too, through the stated bilinearity and symmetry rules.

**The function g = 2 − 3cos x + 4 sin 2x + h.** h is orthogonal to the five basis functions, which are mutually orthogonal.
- ‖g‖² = 2π·4 + 9π + 16π + 5π = **38π**.
- a_1 = (g,cos x)/π = −3 + (h,cos x)/π = **−3**.
- b_2 = (g,sin 2x)/π = **4**.
- The nearest combination of the five functions is 2 − 3cos x + 4 sin 2x, since the remainder h is orthogonal to them. The distance squared is ‖h‖² = **5π**.

### Item 2

**Powers of w.** Let w = (1+i√3)/2.
- w² = (1+2i√3−3)/4 = (−1+i√3)/2.
- w³ = w²·w = (−1−i√3+i√3−3)/4 = −1.
- w⁶ = (w³)² = 1.
- |w|² = 1, so w̄ = w^{-1} = w⁵ = (1−i√3)/2.

All powers:
- w⁰ = 1
- w¹ = (1+i√3)/2
- w² = (−1+i√3)/2
- w³ = −1
- w⁴ = (−1−i√3)/2
- w⁵ = (1−i√3)/2

**Rows of F_6**, counted from 0. Entry (j,k) is w^{jk mod 6}.
- **Row 2:** (w⁰, w², w⁴, w⁰, w², w⁴) = (1, (−1+i√3)/2, (−1−i√3)/2, 1, (−1+i√3)/2, (−1−i√3)/2).
- **Row 3:** (w⁰, w³, w⁰, w³, w⁰, w³) = (1, −1, 1, −1, 1, −1).

**Symmetric and Hermitian.**
- F_6 is symmetric, since w^{jk} = w^{kj}.
- F_6 is not Hermitian. Entry (1,1) is w, but F^H has w̄ there, and w is not real.

**Orthogonal columns for n ≥ 2.**
- The inner product of columns j and k is Σ_m w̄^{mj}w^{mk} = Σ_m u^m with u = w^{k−j}.
- If j=k, then u=1 and the sum is n.
- If j≠k, then u≠1 because 0<|k−j|<n (w is the first n-th root of unity and its powers w^0..w^{n−1} are distinct). Also u^n=1.
- Then (1−u)Σu^m = 1−u^n = 0, so Σu^m = 0.

**Consequences for n=6.**
- F_6^H F_6 = 6I and F_6^{-1} = (1/6)F̄_6.
- (1/√6)F_6 is unitary, so c = 1/√6.

**F_6².** The entry (j,k) is Σ_m (w^{j+k})^m. It equals 6 if j+k ∈ {0,6}, and 0 otherwise.
- The entry is 6 for (0,0), (1,5), (2,4), (3,3), (4,2), (5,1).
- So F_6² = 6J.

**F_6⁴ and eigenvalues.**
- F_6⁴ = 36J² = **36 I**.
- From F⁴x = λ⁴x we get λ⁴ = 36. The possible eigenvalues are **±√6 and ±i√6**.

**The vector v.** d = (1/6)F̄ v, so d_k = (1/6)Σ_j w̄^{jk} v_j.

- **d_0:** the weights are all 1/6. The sum is (1−1) + 7 + (−7) = 0, so **d_0 = 0**.
- **d_1:** the weights are (1/6)(1, w̄, w̄², w̄³, w̄⁴, w̄⁵) = (1/6)(1, (1−i√3)/2, (−1−i√3)/2, −1, (−1+i√3)/2, (1+i√3)/2).
  - Weighted terms: 1, 4−i√3, 4+i√3, 1, 4−i√3, 4+i√3.
  - The sum is 18, so **d_1 = 3**.
- **d_3:** the weights are (1/6)(1,−1,1,−1,1,−1). The sum is 2 − 7 − 7 = −12, so **d_3 = −2**.

*Check:* the same method gives d_2=d_4=d_5=0. Then F_6d has entries 3w^j − 2(−1)^j, which reproduce v in every component. ✓

*Alternative:* I would otherwise solve a linear system or guess d. The path replaces this with the inverse.

### Item 3

**Splitting.** Let c=(4,2,1,−1,1,0).
- c' = (c_0,c_2,c_4) = (4,1,1) and c'' = (c_1,c_3,c_5) = (2,−1,0).
- ω = w_3 = (−1+i√3)/2, ω² = (−1−i√3)/2, ω+ω² = −1.
- F_3 = [[1,1,1],[1,ω,ω²],[1,ω²,ω]].

**Half transforms.**
- y' = F_3c' = (6, 4+ω+ω², 4+ω²+ω) = **(6,3,3)**.
- y'' = F_3c'' = (1, 2−ω, 2−ω²) = **(1, (5−i√3)/2, (5+i√3)/2)**.

**Twiddle factors.** These are w_6^j = 1, (1+i√3)/2, (−1+i√3)/2, with w_6² = w_3.
- t_0 = 1.
- t_1 = (1+i√3)/2 · (5−i√3)/2 = (8+4i√3)/4 = 2+i√3.
- t_2 = (−1+i√3)/2 · (5+i√3)/2 = (−8+4i√3)/4 = −2+i√3.

**Merge.** y_j = y'_j + t_j and y_{j+3} = y'_j − t_j.
- y_0 = 7.
- y_1 = 5+i√3.
- y_2 = 1+i√3.
- y_3 = 5.
- y_4 = 1−i√3.
- y_5 = 5−i√3.

**y = (7, 5+i√3, 1+i√3, 5, 1−i√3, 5−i√3).**

*Check:* direct evaluation Σc_kw^{jk} gives the same values. y_4 and y_5 are conjugates of y_2 and y_1, as they should be for real c. ✓

*Alternative:* the even/odd polynomial evaluation is the same computation, and the path supports it through Goal 2's "values of c_0+c_1z+…".

**Factorisation.** F_6 = L·B·P, where w = w_6 and ω = w_3 = w².

L has rows (blocks [[I,D],[I,−D]], D = diag(1,w,w²)):

| Row | Entries |
|---|---|
| 0 | (1,0,0, 1,0,0) |
| 1 | (0,1,0, 0,w,0) |
| 2 | (0,0,1, 0,0,w²) |
| 3 | (1,0,0, −1,0,0) |
| 4 | (0,1,0, 0,−w,0) |
| 5 | (0,0,1, 0,0,−w²) |

with w = (1+i√3)/2 and w² = (−1+i√3)/2.

B = diag(F_3, F_3), which is block diagonal with F_3 twice.

P has rows e_0, e_2, e_4, e_1, e_3, e_5, written with 1-based column numbering:
- (1,0,0,0,0,0)
- (0,0,1,0,0,0)
- (0,0,0,0,1,0)
- (0,1,0,0,0,0)
- (0,0,0,1,0,0)
- (0,0,0,0,0,1)

so Pc = (c_0,c_2,c_4,c_1,c_3,c_5).

**Comparison of row 4** (counted from 0, as in item 2).
- Row 4 of L is (0,1,0,0,−w,0).
- Times B: (1,ω,ω², −w, −wω, −wω²).
- Times P: entries (1, −w, ω, −wω, ω², −wω²) at positions k=0..5.
- With ω=w², −w=w⁴, −wω=−w³=1, ω²=w⁴, −wω²=−w⁵=w²: (1, w⁴, w², 1, w⁴, w²).
- This equals row 4 of F_6, whose exponents 4k mod 6 are 0,4,2,0,4,2. Numerically: (1, (−1−i√3)/2, (−1+i√3)/2, 1, (−1−i√3)/2, (−1+i√3)/2). ✓
- If "row 4" were meant 1-based, that is row 3 (0-based). The product gives (1,−1,1,−1,1,−1), which equals row 3 of F_6. ✓

**Counts for n=2^13=8192.**
- Direct: n² = 2²⁶ = **67 108 864**.
- FFT: ½·n·log₂n = 2¹²·13 = **53 248**.

**One-eighth ratio.**
- ½nℓ = n²/8 gives n = 4ℓ, i.e. 2^ℓ = 4ℓ.
- ℓ=1,2,3 give 2<4, 4<8, 8<12. ℓ=4 gives 16=16.
- For ℓ≥5, 2^ℓ>4ℓ, since the left side doubles while the right side grows by 4.
- So **n = 16 (ℓ=4)**: FFT 32 against direct 256.

**Why even size, and which sizes.**
- Splitting into even-indexed and odd-indexed entries needs n=2m with m an integer. Only then are both halves of size m, w_n²=w_m, and w_n^m=−1 (because (w_n^m)²=1 and w_n^m≠1).
- Repeating down to size 1 needs every size on the way to be even. The sizes are n, n/2, n/4, …, so n must be a power of 2.
- For n=6 the process stops at the odd size 3.

## 3. Gaps

**No blocking gaps.**

1. **Goal 2 / task item 2 ("zwei verschiedene Spalten orthogonal"). Minor.**
   - The goal asserts u=w^{k−j}≠1 for j≠k without justification.
   - The prior goal on complex numbers supports w^k≠1 for 1≤k<n and equally spaced roots, but the learner must link this and treat negative k−j.
2. **Task item 3, twiddle factors. Minor.**
   - Only w_3 is given in item 3. The factors w_6^j come from item 2.
   - A learner who treats the items separately must recover w_6 from w_6²=w_3 and the "first root counterclockwise" rule.
3. **Task item 3 ("Zeile 4"). Minor.**
   - The 0-based convention is stated for F_n in Goal 2 and item 2, but not repeated in item 3. The reading is ambiguous.
4. **Task item 3 (why even size, which sizes). Minor.**
   - The goal states that the split works for even n and that n must be a power of 2 to reach size 1.
   - The reason why odd n fails, and why a non-power of 2 gets stuck at an odd size, is only implied by the setup n=2m. The learner must articulate it.
5. **Task item 3 (one-eighth question). Minor.**
   - The learner must solve 2^ℓ=4ℓ by trial and justify uniqueness (growth argument). The course never practises this.
   - It is within general school mathematics.

## Call 2 · part A, the answer of call 1 and part B

# Independent review: Block 37, Fourier series, matrix and fast transform (part B)

## 1. Comparison with the official solution

I checked every number independently, and my first solution agrees with the official one in every item.

- **Item 1.**
  - Coefficients (3, 4, −5, 1, 2), p = 3 + 4cos x − 5 sin x, ‖p‖² = 59π, distance² 11π, drop 5π (to 6π).
  - The backward question gives 44π + (s−4)²π = 53π, so s = 1 or 7. The expansion route gives s² − 8s + 7 = 0, the same result.
  - ‖g‖² = 38π, a₁ = −3, b₂ = 4, distance² 5π.
- **Item 2.**
  - w² = (−1+i√3)/2, w³ = −1, w̄ = w⁵. Rows 2 and 3 are correct, and F₆ is symmetric but not Hermitian.
  - F₆² = 6J with J fixing 0 and 3 and swapping 1↔5 and 2↔4, so F₆⁴ = 36I. The eigenvalue candidates are ±√6 and ±i√6.
  - d₀ = 0, d₁ = 3, d₃ = −2.
  - I verified F₆d = v componentwise for d = (0,3,0,−2,0,0): vⱼ = 3wʲ − 2(−1)ʲ.
  - I verified the official weighted terms (4∓i√3, 1) one by one.
- **Item 3.**
  - y′ = (6,3,3), y″ = (1, (5−i√3)/2, (5+i√3)/2). The twiddle products are 2+i√3 and −2+i√3.
  - y = (7, 5+i√3, 1+i√3, 5, 1−i√3, 5−i√3). Direct evaluation of y₁ agrees.
  - Row 4 of L·B·P is (1,w⁴,w²,1,w⁴,w²), the same as row 4 of F₆.
  - Counts: 67 108 864 and 53 248 (ratio ≈ 1260). The one-eighth condition 2^ℓ = 4ℓ has only n = 16.
  - The alternative forms in `fft-split` and `fft-combine` are also correct: a = (3,3,1) and b = (5,w,w²), with y₁ = 5 + w + w².
  - The official extra E(z) = 4+z+z², O(z) = 2−z is correct.
- **Rubric arithmetic.** The steps sum to 5.75 + 8.75 + 5.5 = 20. The sub-allocations of the 3.5-point steps sum correctly (1+1.5+1, 1+1.5+1, 1.5+1.25+0.75, 1.5+1+1). Each ceiling is 20 − 3.5 + 0.25 = 16.75, below 17.
- **No mathematical error** in the official solution or in any scoring step.
- **No difference** between a German and an English edition is visible (only German is supplied).

My intermediate claims also hold. The check "d₂ = d₄ = d₅ = 0" is true; I recomputed d₂ = 0.

## 2. My grade (first solution)

| Step | Pts | Step | Pts | Step | Pts |
|---|---|---|---|---|---|
| fs-norm | 0.5 | fm-root | 0.25 | fft-split | 0.5 |
| fs-closest (1+1.5+1) | 3.5 | fm-rows | 0.5 | fft-combine (1.5+1+1) | 3.5 |
| fs-distance | 0.5 | fm-general (1+1.5+1) | 3.5 | fft-factor | 0.5 |
| fs-more | 0.25 | fm-gram | 0.25 | fft-entries | 0.25 |
| fs-backward | 0.5 | fm-square | 0.5 | fft-check | 0.25 |
| fs-built | 0.5 | fm-eigen | 0.25 | fft-count | 0.25 |
| | | fm-coeff (1.5+1.25+0.75) | 3.5 | fft-reason | 0.25 |
| **Subtotal** | **5.75** | | **8.75** | | **5.5** |

Total: **20/20**, so the script passes. The weak spots are all minor:
- `fft-entries`: B is written as diag(F₃,F₃) with F₃ given earlier.
- `fm-general`: the reason for u ≠ 1 is brief but present.

## 3. Fair grading

### Ledgers per indispensable performance

Baselines: fs 5.75, fm 8.75, fft 5.5.

**P1 `closest-trigonometric-combination` (`fs-closest`)**
- **Omission.** The script gives the correct bare p and the coefficient formulas, plus the general rule "p is the projection". It also gets everything else right, for example s by expansion and ‖g‖² via orthogonality of h.
  - fs-norm 0.5 + fs-closest 0.25 + fs-distance 0.5 + fs-more 0.25 + fs-backward 0.5 + fs-built 0.5 = 2.5.
  - 2.5 + 8.75 + 5.5 = **16.75**. This equals the declared ceiling and fails.
  - Nothing in the other items argues minimality for f's three directions. The g-item and the 1, cos x calculation are expressly excluded by the cap.
- **Alternative.** Completing the square gives the centres (1) + decomposition (1.5) + equality condition (1) = 3.5, and fs-backward 0.5 follows. Total **20**.
- **Slip.** 2π·9 is written as 16π, giving ‖p‖² = 57π and distance² 13π.
  - fs-distance loses its 0.5 → 0.
  - fs-more still earns 0.25 (the drop of 5π is own-consistent; the end value 8π is just the carry-over). fs-closest is unaffected.
  - Total 20 − 0.5 = **19.5**.

**P2 `orthogonal-fourier-columns` (`fm-general`)**
- **Omission.** The script proves orthogonality symbolically for n = 6 only, with no remark on general n.
  - fm-general 0.25, fm-gram 0.25 (symbolic n = 6 is enough there), all else full.
  - 20 − 3.25 = **16.75**.
  - A bare claim for all n gives 0, so 16.5, which is below the ceiling.
- **Alternative.** The shift argument S = uS gives (1−u)S = 0. This earns the step set (1 + 1.5 + 1) = 3.5, so **20**.
- **Slip.** The script writes c = 1/6 and forgets the root. fm-gram 0.25 → 0, with no follow-on because fm-coeff uses F⁻¹ = F̄/6 from F^H F = 6I. Total **19.75**.

**P3 `inverse-fourier-on-data` (`fm-coeff`)**
- **Omission.** The script derives F⁻¹ from F^H F = 6I but gives bare d₀, d₁, d₃ with no weights.
  - The cap gives 0.25 for the whole step, so d₀ and d₃ earn nothing.
  - 20 − 3.25 = **16.75**.
  - Guess-and-verify by forward multiplication gives 0 in fm-coeff, so 16.5. That is fair, since the task demands the derivation and weights.
- **Alternative.** F⁻¹ = FJ/6 from F² = 6J, with weights wʲ on v₍₋ⱼ₎: 1.5 + 1.25 + 0.75 = 3.5, so **20**.
- **Slip.** w̄⁴v₄ is computed as 4+i√3 instead of 4−i√3, so d₁ = 3 + i√3/3.
  - fm-coeff = 1.5 + (1.25 − 0.5) + 0.75 = 3.0.
  - Total **19.5**.
  - If instead the forward weights wʲ are used throughout, the cap gives 0.25 and the total is **16.75** (fail). The cap is deliberate. d₀ and d₃ have conjugation-invariant weights, so only d₁ can show the conjugate weights.

**P4 `fft-recombination` (`fft-combine`)**
- **Omission.** The script computes y′ and y″ (fft-split 0.5), gives the symbolic factorization, and lists a bare y.
  - Without the path, combine earns 0.25 at best (for b₁ = w(2−1) alone). All else is full.
  - 20 − 3.5 + 0.25 = **16.75**.
- **Alternative.** The decimation-in-frequency route (a, b as above) gives products 1.5 + y_even/y_odd 2 = 3.5, with fft-split accepted by the equivalence clause. Total **20**.
- **Slip.** t₁ = w·y″₁ is computed as 2−i√3.
  - The products step falls to 1.0. y₀…y₂ and y₃…y₅ follow own-consistently, 1 + 1.
  - Total 20 − 0.5 = **19.5**.

### (a) Other correct methods

The rubric accepts alternatives explicitly. These are covered:
- completing the square;
- expansion;
- the cyclic-shift or sum-shift proof;
- the J route;
- decimation in frequency (DIF);
- polynomial evaluation.

No correct route that the task allows is penalized. Guess-and-verify for d is penalized, but the task expressly requires the inverse and the weights.

### (b) Small errors

A single slip costs at most 0.5 in its step, and follow-on work is credited. The steps carry several sub-allocations. The exception is the deliberate cliff in `fm-coeff`: wrong exponent sign throughout costs 3.25.

### (c) Omission and passing

No script that omits an indispensable performance entirely can reach 17: the maximum is 16.75 each time. Every goal has such a performance:
- Goal 1: fs-closest.
- Goal 2: fm-general and fm-coeff.
- Goal 3: fft-combine.

Large parts of the goals are not indispensable. The factorization steps, counting and reasoning (1.75 points) can be skipped, as can fs-distance, fs-more, fs-backward and fs-built (1.75 points), and the script still scores at least 18.25.

## 4. Gaps revised

- **Resolved.** Gap 4 of my first list (why the size must be even): the goal text and rubric agree. n = 2m gives two vectors of size m, and w_n² = w_m.
- **Kept, minor.**
  - Goal 2 only asserts u ≠ 1. The rubric awards the reason 1.5 points, and the complex-numbers prior goal supplies "wᵏ ≠ 1 for 1 ≤ k < n".
  - Item 3 gives only w₃, and w₆ comes from item 2.
  - "Zeile 4" is 0-based by the goal's convention.
  - Solving 2^ℓ = 4ℓ with uniqueness is school mathematics.
- **New.** The rubric accepts an eigenvector/shift proof of orthogonality. That route uses "distinct eigenvalues of a unitary matrix give orthogonal eigenvectors", which is not taught.
- **Not used.** The [−π,π] "Momente" paragraph, "Wenn Messungen fehlen", and the "single step inversion" paragraph appear neither in the task nor in the rubric.

## 5. Cards

Both cards are mathematically correct and consistent with the path: the norm squares 2π and π, the distance formula, F^H F = nI, the two merge formulas, and the count ½ n log₂ n. Card 2 spans Goals 2 and 3, so it must be released only after Goal 3. Part B states no release condition, so I cannot check it.

## Findings

- **listed (E)** · step `fs-closest` · The 0.25 cap ("a correct general projection rule earns 0.25") and the hook "the coefficient equations can at the same time evidence orthogonality; applying the projection theorem to these data suffices" can give one script two outcomes. The script is: coefficient formulas, p, and the sentence "p is the projection, hence nearest". Outcomes are 0.25 (16.75, fail) or 3.5 (pass). A residual-moments-only script with no stated conclusion has the same split. · Reason for the label: a careful grader requires visible reasoning on the data, because 1.5 points are allocated to the vanishing residual moments and the task says "Zeige … warum". The text does not force a wrong result, so it is not blocking.
- **listed (E)** · step `fm-general` · A symbolic n = 6 proof earns 0.25, while the same argument with one sentence on general n earns full marks. · Reason for the label: the task explicitly says "für jedes n ≥ 2", and the step names both cases, so a careful grader reaches the intended result.
- **listed (E)** · step `fm-coeff` · The clause "forward sum only → cap 0.25, even if the wrong sign appears once" and the clause "conjugate ansatz recognisable at the data → a single wrong sign is a small error" collide on a script that writes the conjugate formula but evaluates d₁ with forward weights. · Reason for the label: the cap sentence names this case ("the whole calculation"), and d₁ is the only place where the weights are visible, so the cap is the evident reading.
- **listed (E)** · step `fft-combine` · "Evidence from the whole script, also symbolic, counts jointly" sits against the cap "a traceable path at a nontrivial pair of numbers". The case is y′, y″, a general merge rule, and a bare y. · Reason for the label: the cap names the "Zahlenpaar" and the example "only the F₃ inputs plus general factors", and the 1.5 points for the products are unearned without them.
- **listed (F)** · task item 3 ("Zeile 4") · The zero-based convention is not repeated in item 3. · Reason for the label: Goal 2 and item 2 state it, and a 1-based reader would only compare another valid row, losing at most 0.25.
- **listed (F)** · task item 3 (twiddle factor) · Only w₃ is given, and w₆ comes from item 2. · Reason for the label: item 2 defines w₆, and w₆² = w₃ is taught in Goal 3.
- **listed (F)** · task item 1 / Goal 1 "Momente und Punktwerte" · The inner-product normalisation (norm squares 1 and ½ on [−π,π]) differs from the task's 2π and π, and the task does not restate the norm squares. · Reason for the label: the stated interval [0,2π] and the moments 6π fit only the integral convention, and the rubric names wrong norm squares explicitly.
- **note** · step `fm-general` (u ≠ 1) · The goal only asserts u ≠ 1, the rubric awards its reason 1.5 points, and the prior-knowledge complex-numbers goal covers wᵏ ≠ 1. A proof that never uses j ≠ k still scores at least 18.5 (pass). · Reason for the label: the gap is covered by prior knowledge and costs only 1.5 points.
- **note** · step `fm-general` (alternatives) · The shift and eigenvector routes are accepted, but the 3.5 points are not split for them, and the eigenvector route needs an untaught spectral fact. · Reason for the label: only the grader's effort is affected, and the main route is fully specified.
- **note** · general · Whole goal abilities (factorization, counting, reasoning; the distance and the g-part) are individually non-indispensable, and the cliff in `fm-coeff` is 3.25 points. · Reason for the label: this is a distribution-of-points wish, since every goal does have a failing omission.
- **note** · step `fft-count` · Three asked results (the two counts, the n = 16 solution with uniqueness) carry together only 0.25. · Reason for the label: each asked result does carry credit, so this is a weighting wish.
- **note** · general (practice) · The linked practice covers Goal 1 only, so Goals 2 and 3 meet independent work first in the closing task. · Reason for the label: the worked n = 3 and n = 4 examples make the path walkable.
- **note** · cards · Card 2 combines Goals 2 and 3, does not define w_n = e^{2πi/n}, and no release condition is given in part B. · Reason for the label: the content is correct and consistent, and the release rule cannot be checked from this material.

Verdict: confirmed

## Call 3 · English edition

# Audit

## Goals

**Goal 1 (Fourier series by projection).** The two editions agree on all of the following.
- Inner product definition, the rules used without proof, and the statement that functions equal almost everywhere count as equal.
- Squared lengths 2π, π, π and the three coefficient formulas, with a₀ as the mean.
- Mean-square convergence claimed, pointwise agreement not claimed.
- The distance formula and the drop of π(a_k²+b_k²) per added pair.
- Worked example, German and English: a₀=2, a₁=−6, b₁=2, a₂=1, b₂=0; ‖p‖²=48π; distance 2π falling to π.
- Second example: ‖g‖²=22π, closest 1+4 sin x, distance 4π.
- "Moments and point values": squared norms 1 and 1/2, (f,g)=(a₁+b₁)/2 for g=cos t+sin t, and the point values on the unit circle at 0, π/4, π/2, π.
- Goal image values 50π, 48π, 2π, 49π, π.
- Four lecture segments with the same time stamps and the same remark that the basis is orthogonal, not orthonormal.

**Goal 2 (Fourier matrix).**
- Indexing from 0, (F_n)_jk=w^jk, symmetric, not Hermitian for n≥3, and F₄ identical.
- Column-orthogonality argument (u≠1, uⁿ=1), F_nᴴF_n=nI, F_n²=nJ, F_n⁴=n²I, and the four possible eigenvalues ±√n, ±i√n.
- n=3 example: F₃, F₃⁻¹, the column product 1+w+w²=0, and c=(2,1,−1) ↔ y=(2, 2±i√3) with c₀=2, c₁=1 on the way back.
- Missing-measurement paragraph: rows 0,2 of F₄ give the two sums, and w^{−jk}=w^{j(−k)}.
- Image and four lecture segments identical.

**Goal 3 (FFT).**
- w_n²=w_m, w_n^m=−1, the formulas y_j=y′_j+w^j y″_j and y_{j+m}=y′_j−w^j y″_j, and the factorization with D=diag(1,w,…,w^{m−1}) and P.
- Counts 2m²+m, ½n log₂n, and the step 2·2^{ℓ−2}(ℓ−1)+2^{ℓ−1}=2^{ℓ−1}ℓ. The 512 case gives 2304 against 262144, about 114 times fewer.
- n=4 example: c=(3,1,−2,5) gives y=(7, 5−4i, −5, 5+4i), with the same P rows and the same F₄ factorization.
- Butterfly-reversal paragraph, image and lecture segments identical.
- One wording variant, "of the order of n log₂n" versus "not below the size of n log₂n", carries the same Θ(n log n) meaning.

## Closing task items

- **Item 1.** Both editions give the same data, with the same five inner products and ‖f‖²=70π.
  - The same questions are asked: s with the value 53π, and g=2−3cos x+4 sin 2x+h with ‖h‖²=5π.
  - Both state "no integral needs to be computed".
- **Item 2.**
  - Both give w₆ with the same numbers, count from 0, and ask rows 2 and 3, symmetric and Hermitian, orthogonality for every n≥2, c positive, F₆², F₆⁴ and the eigenvalues.
  - Both give the same vector **v** (checked entry by entry) and ask for d₀, d₁, d₃ with the weights for d₁.
- **Item 3.**
  - Both give the same **c**, w₃, the instruction to compute from two F₃ products, to give the factor matrices and to check row 4.
  - Both state the same counting convention and ask the same questions (n=2¹³ and exactly one eighth).
  - The general grading paragraph is the same in both (0.5 cap, follow-through, maintained misconception).
- **Practice link.** Problem Set 10, Problem 5: same scope remarks (Problems 4, 12, 13 excluded; no 2010 exam question on F_n or the FFT).

## Model solution, recomputed

All of these were recomputed and agree with both editions.
- **Item 1:** a₀=3, a₁=4, b₁=−5, a₂=1, b₂=2. ‖p‖²=18π+41π=59π, so the distance is 11π, and after adding the pair it is 6π (drop 5π, ‖p₂‖²=64π). For the backward question, 70π−18π−16π=36π and 36π+8π+(s−4)²π=53π give s=1 or 7. ‖g‖²=8π+9π+16π+5π=38π, a₁=−3, b₂=4, distance 5π.
- **Item 2:** w²=(−1+i√3)/2, w³=−1, w⁶=1, w̄=w⁵. The rows are the same, J exchanges 1↔5 and 2↔4 and fixes 0 and 3, and F₆⁴=36I. d₀=0, d₃=(2−14)/6=−2, and the d₁ products 4∓i√3, 1 sum to 18/6=3.
- **Item 3:**
  - Even/odd subvectors (4,1,1) and (2,−1,0), with transforms (6,3,3) and (1, (5∓i√3)/2).
  - Twiddled terms 2+i√3 and −2+i√3, so y=(7, 5+i√3, 1+i√3, 5, 1−i√3, 5−i√3).
  - Row 4 gives (1,w⁴,w²,1,w⁴,w²) against exponents 0,4,2,0,4,2.
  - 2²⁶=67108864 against 4096·13=53248, a ratio of about 1260. The one-eighth condition 2^ℓ=4ℓ gives ℓ=4, n=16 only.
- The closing paragraph on residual moments and E(z)=4+z+z², O(z)=2−z is identical.

## Scoring rules

Both editions have the same step ids and the same point values.
- **Point values:** fs-norm 0.5, fs-closest 3.5 (1+1.5+1), fs-distance 0.5, fs-more 0.25, fs-backward 0.5, fs-built 0.5, fm-root 0.25, fm-rows 0.5, fm-general 3.5 (1+1.5+1), fm-gram 0.25, fm-square 0.5, fm-eigen 0.25, fm-coeff 3.5 (1.5+1.25+0.75), fft-split 0.5, fft-combine 3.5 (1.5+1+1), fft-factor 0.5, fft-entries 0.25, fft-check 0.25, fft-count 0.25, fft-reason 0.25.
- **Totals:** 5.75+8.75+5.5=20 in both editions.
- **Omitted performance:** each of the four caps (0.25 for fs-closest, fm-general, fm-coeff and fft-combine) is stated identically in both editions.
- **Correct alternative:** both editions accept completion of squares, the cyclic-shift proof, the even/odd-output split and polynomial evaluation, and both use the same equivalence wording.
- **Minor slip:** a minor slip costs at most 0.5, only in its own step, with follow-through and no cap.
  - The sign slip on the weights for d₁ is treated the same way in both (cap only if no conjugated setup is evident).
  - "Counting from 1 earns nothing" in fm-rows reads the same in both.
  - The fm-gram variant (non-positive or non-real c with |c|=1/√6) is the same in substance in both.

## Indispensable performances

- Four performances, partial 0.25 each, ceiling 20−3.5+0.25=16.75 (below 17).
- This is identical in both, with the same step ids and the same goals.

## Cards

- **Card 1:** a₀, a_k, b_k, the denominators, and the distance formula ‖f‖²−2πa₀²−πΣ(a_k²+b_k²) are the same.
- **Card 2:** (F_n)_jk, F_nᴴF_n=nI, F_n⁻¹=(1/n)F̄_n, the two butterfly formulas, and ½ n log₂n are the same.

## Prior knowledge

I compared all 58 goals paragraph by paragraph in both editions, including the lists (three determinant properties, rules 4–8, rules 9–10) and the task-only paragraphs. I recomputed the examples and found them consistent between the two editions.
- **Matrix and elimination examples:** LU example (multipliers −2, 1, 3; pivots 3, 4, −2) and the PA=LU example. The M₂ block example, the 2D elimination, the product (AB)⁻¹ and the det examples (7, −14, −24, −126, −28).
- **Projection and least-squares examples:** the projection and normal-equation examples (p=(2,5,−1), e=(3,−1,1)), the least-squares example (14 and 35), the line fit 1+t (SSE 10) and the orthonormal projection.
- **Eigenvalue and complex examples:** the eigenvalue examples (2 and 3, (1,−3), (1,−4)) and the complex-number and unitary examples (26, 15, 5+5i, 2±3i).
- **Index:** the index of 58 goals and the ids match.

# Result

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:4de0384219c08eb863b785832b6cb54109d4dce8bcd93acb5f45e104b4c1dc94`, priorKnowledgeSha256 `sha256:bded927be1f910a34aa889596a2fd3f6cfae6ee3e8e04e87fc765077a81ded26`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
