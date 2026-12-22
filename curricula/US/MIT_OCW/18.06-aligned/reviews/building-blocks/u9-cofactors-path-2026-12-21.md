# Reading of the path · Kofaktoren, Inverse, cramersche Regel und Volumen

| | |
|---|---|
| Block | Kofaktoren, Inverse, cramersche Regel und Volumen (`953f3fe3-b26a-5c34-9fa7-37266310f4d9`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:fbcf5734f7379035d75cee988b516dd3e27f80987b74564a9935a0868beb08bc` |
| priorKnowledgeSha256 | `sha256:f85af9566f6788b8363d949bc6aa8c7aababbc0c6bd15e5bf574660250ab578b` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 23: Kofaktoren, Inverse, cramersche Regel und Volumen

## 1. The path

**Big question → goal 1 (cofactor expansion).**
- **What it teaches.** Grouping the Leibniz terms by one entry of row 1 gives a smaller determinant, the minor M_ij. With the sign factor (−1)^(i+j) this becomes the cofactor C_ij. Then det A = Σ a_ij C_ij along any row, and along any column via det Aᵀ = det A. The advice is to pick a row or column with many zeros.
- **What carries it.**
  - The 3×3 example (−28) is expanded along row 2 and along column 2, so the learner sees the same value twice.
  - The tridiagonal family D_n gives a recursion.
  - The parameter example with rows (2,h,1), (1,1,0), (0,3,2) gives 7 − 2h and a singular matrix at h = 7/2. I re-checked its cofactors 2, −2, 3 and the D_n values 3, 7, 15, 31, 63.
- **What the learner can do afterwards.** Expand a determinant, name the sign factors, skip cofactors whose entry is zero, and detect singularity from a parameter. The step to the general formula is explicit.
- **Weaker points.** The text only says "bis auf ein Vorzeichen" for the first-row grouping. It then asserts the formula for every row i without derivation. All worked examples are 3×3. A 4×4 expansion needs 3×3 minors, which the Leibniz six-term formula from prior knowledge supplies.
- **Order.** First, and all later goals rest on it. This is sensible.

**Goal 2 (inverse via cofactors).**
- **What it teaches.** A⁻¹ = Cᵀ/det A, with (A⁻¹)_ij = C_ji/det A. The proof is AᶜT = (det A)I: the diagonal entries are the row expansion. An off-diagonal entry is the expansion of a matrix with two equal rows, because the cofactors of row k do not involve row k.
- **What carries it.**
  - A 3×3 numeric example (det = −7) shows C, Cᵀ and the single entry C₁₃ moving to position (3,1).
  - The "row 1 times cofactors of row 2 = 0" check is worked out.
  - The parameter example gives (A⁻¹)₁₂ = (1−t)/(7−t).
  - I re-checked these numbers.
- **What the learner can do afterwards.** Build a cofactor matrix, transpose it correctly, and get a single inverse entry without eliminating. The general step is explicit: formula and proof are both stated for general n.
- **Order.** It directly follows goal 1 and prepares the third derivation in goal 3. It helps.

**Goal 3 (Cramer's rule).**
- **What it teaches.** x_j = det B_j / det A, with three derivations: column linearity, the product rule with the modified identity, and the entries of the inverse formula. It also states the cost (n+1 determinants) and that the rule suits symbolic formulas.
- **What carries it.** A 2×2 example, a 3×3 single-unknown example (det B₂ = −7, x₂ = 1, which I re-checked), and a parameter right-hand side (t = 7).
- **What the learner can do afterwards.** Compute single unknowns, including as functions of a parameter. The step from example to general rule is explicit.
- **Note.** The reading "b = e₃ gives a column of A⁻¹" is not stated, but it follows from the third derivation.
- **Order.** After goal 2, so the third derivation can be used. It helps.

**Goal 4 (area and volume).**
- **What it teaches.** Rows are edges. The volume is |det A| and the sign records edge order. A triangle gets the factor ½, with the 3×3 "ones column" formula. The justification is a shear and scaling argument down to a box.
- **What carries it.** The parallelogram (5,1), (1,2), the triangle (1,1), (6,2), (2,3), the spat with volume 13, and the parameter triangle (3h − 7 = ±10). I re-checked all of these.
- **What the learner can do afterwards.** Compute areas and volumes from coordinates and solve for a vertex coordinate with an absolute value.
- **Weaker point.** The scaling and shear principles are stated in prose only. There is no numeric example of "this new edge equals the old plus a multiple of another" or of a negative scaling factor. The closing task requires exactly that.
- **Order.** It is independent of goals 2 and 3. Doing goal 3 first helps because the closing task reuses G_c.

## 2. My solution

### Item 1

K has rows (2,0,1,3), (1,0,0,2), (0,s,1,1), (3,1,2,0). Column 2 is (0,0,s,1)ᵀ, so only C₃₂ and C₄₂ are needed.

- Sign factors: (−1)^(3+2) = −1 and (−1)^(4+2) = +1.
- M₃₂ (delete row 3 and column 2) has rows (2,1,3), (1,0,2), (3,2,0).
  - det M₃₂ = 2·(0−4) − 1·(0−6) + 3·(2−0) = −8 + 6 + 6 = 4.
  - Hence C₃₂ = −4.
- M₄₂ (delete row 4 and column 2) has rows (2,1,3), (1,0,2), (0,1,1).
  - det M₄₂ = 2·(0−2) − 1·(1−0) + 3·(1−0) = −4 − 1 + 3 = −2.
  - Hence C₄₂ = −2.
- det K = s·(−4) + 1·(−2) = −4s − 2.
- K is singular exactly when det K = 0, so s = −1/2.

Check at s = 0 along row 2, which is (1,0,0,2):
- C₂₁ = −det[(0,1,3),(0,1,1),(1,2,0)] = −(−2) = 2.
- C₂₄ = +det[(2,0,1),(0,0,1),(3,1,2)] = −2.
- det K = 1·2 + 2·(−2) = −2.

This equals −4·0 − 2. I also checked row 2 for general s: C₂₁ = 2 − 6s and C₂₄ = s − 2, which give −4s − 2.

### Item 2

det A, expanding along row 1: 1·(0−3) − 2·(0−6) + 1·(0−2) = −3 + 12 − 2 = 7.

Cofactors, using the sign pattern + − + / − + − / + − +:

| | j=1 | j=2 | j=3 |
|---|---|---|---|
| C₁ⱼ | +(1·0−3·1) = −3 | −(0·0−3·2) = 6 | +(0·1−1·2) = −2 |
| C₂ⱼ | −(2·0−1·1) = 1 | +(1·0−1·2) = −2 | −(1·1−2·1... see below) |

Row 2, column 3 written out in full: M₂₃ = (1,2),(2,1), so det = 1 − 4 = −3 and C₂₃ = −(−3) = 3.

| | j=1 | j=2 | j=3 |
|---|---|---|---|
| C₃ⱼ | +(2·3−1·1) = 5 | −(1·3−1·0) = −3 | +(1·1−2·0) = 1 |

So C = [[−3, 6, −2], [1, −2, 3], [5, −3, 1]].

Z = Cᵀ = [[−3, 1, 5], [6, −2, −3], [−2, 3, 1]], and A⁻¹ = (1/7)·Z.

Full check of AZ: its rows are (7,0,0), (0,7,0), (0,0,7).

**Entry (1,1) of AZ.**
- Row 1 of A times column 1 of Z: (1,2,1)·(−3,6,−2) = 7.
- This is the expansion of det A itself along row 1, with the cofactors of row 1.

**Entry (2,3) of AZ.**
- Row 2 of A, (0,1,3), times column 3 of Z, which is the row-3 cofactors (5,−3,1): −3 + 3 = 0.
- This is the expansion along row 3 of the matrix A′ = [(1,2,1),(0,1,3),(0,1,3)], that is A with row 3 replaced by row 2.
- Rows 2 and 3 of A′ are equal, so det A′ = 0.

**Proof for a general invertible n×n matrix.**
- (ACᵀ)_ik = Σ_j a_ij C_kj.
- For i = k this is the expansion of det A along row i, so it equals det A.
- For i ≠ k the cofactors C_kj do not involve row k. The sum is therefore the expansion along row k of the matrix A′ obtained by putting row i into row k.
- A′ has two equal rows, so the sum is 0.
- Hence ACᵀ = (det A)I.
- det A ≠ 0 because A is invertible. Dividing gives A·(Cᵀ/det A) = I, and multiplying on the left by A⁻¹ gives A⁻¹ = Cᵀ/det A.

**A_t.**
- A_t has rows (1,2,1), (0,1,3), (2,1,t).
- det A_t = 1·(t−3) − 2·(0−6) + 1·(0−2) = t + 7. At t = 0 this gives 7, as it should.
- (A_t⁻¹)₁₂ = C₂₁/det A_t. The transposition means C₂₁, not C₁₂.
- C₂₁ = −det[(2,1),(1,t)] = −(2t − 1) = 1 − 2t.
- So (A_t⁻¹)₁₂ = (1 − 2t)/(t + 7).
- The inverse exists exactly for t ≠ −7.
- The entry vanishes at t = 1/2, which is admissible.

### Item 3

**The determinant.**
- Expanding G_c along row 3, which is (1,0,1):
  - C₃₁ = +det[(2,2),(−1,−c)] = 2 − 2c.
  - C₃₃ = +det[(3,2),(2−c,−1)] = −3 − 2(2−c) = 2c − 7.
  - det G_c = (2 − 2c) + (2c − 7) = −5.
- I confirmed this by expanding along row 1.
- det G_c = −5 ≠ 0 for every real c, so Cramer's rule applies for all real c.

**x₃.**
- B₃ has rows (3,2,0), (2−c,−1,0), (1,0,1).
- Expanding along column 3 leaves only the entry 1, so det B₃ = 2c − 7.
- x₃ = (2c − 7)/(−5) = (7 − 2c)/5.
- x₃ = 0 exactly when c = 7/2.

**x₁.**
- B₁ has rows (0,2,2), (0,−1,−c), (1,0,1).
- Expanding along column 1, det B₁ = +det[(2,2),(−1,−c)] = 2 − 2c.
- x₁ = (2 − 2c)/(−5) = (2c − 2)/5.
- x₁ = x₃ requires 2c − 2 = 7 − 2c, so c = 9/4.

**Check at c = 9/4.**
- Both values are 1/2.
- I also computed x₂ = −(c+4)/5.
- All three equations hold for general c.

**Which entry of G_c⁻¹.**
- b = e₃, so x = G⁻¹e₃ is the third column of G⁻¹.
- Hence x₃ = (G⁻¹)₃₃ = C₃₃/det G_c = (2c − 7)/(−5).
- This is the same cofactor that appears as det B₃.

**Why Cramer's rule gives x₃ for any right-hand side.**
- Use the product-rule derivation. Multiply A by the identity with column 3 replaced by x. The product is B₃, because that column becomes Ax = b.
- The modified identity has det = x₃, by expansion along row 3 with cofactor det I = 1.
- So (det A)·x₃ = det B₃ by the product rule.

### Item 4

**Triangle (1,2), (4,4), (3,1).**
- Edges from (1,2) are (3,2) and (2,−1).
- det = 3·(−1) − 2·2 = −7.
- The parallelogram has area 7, and the triangle has area 7/2.
- The 3×3 form with a ones column also gives −7.

**Second vertex (4,y).**
- The edges are (3, y−2) and (2,−1).
- det = −3 − 2(y−2) = 1 − 2y.
- Area ½|1 − 2y| = 4 requires |1 − 2y| = 8.
- Either 1 − 2y = 8, giving y = −7/2, or 1 − 2y = −8, giving y = 9/2.
- Both values check.

**Spat with edges (3,2,1), (2,−1,0), (0,0,1).**
- Expanding along row 3 (0,0,1): det = +det[(3,2),(2,−1)] = −7.
- The volume is 7.

**The shared minor.**
- G₀ has rows (3,2,2), (2,−1,0), (1,0,1). Its minor M₃₃ = det[(3,2),(2,−1)] = −7.
- This matrix is exactly the edge matrix of the triangle.
- It is also the cofactor that remains in the spat's expansion. The spat's third row (0,0,1) carries only the entry 1 with sign factor +1.

**Triangle and spat.**
- Triangle: area = ½·|−7| = 7/2. The factor ½ arises because the triangle is half of the parallelogram.
- Spat: volume = |1·(−7)| = 7. The factor 1 is the length of the vertical edge, that is the height over the parallelogram in the xy-plane.
- The negative sign records only the order of the edges, i.e. the orientation. Swapping two edges gives +7 and the same body.

**Modified spats.**
- Second edge (14,7,4):
  - (14,7,4) = (2,−1,0) + 4·(3,2,1).
  - Adding a multiple of another edge is a shear, so the determinant and the volume are unchanged: 7.
- First edge (−9,−6,−3):
  - (−9,−6,−3) = −3·(3,2,1).
  - The volume is multiplied by |−3|, so the new volume is 21.
  - The determinant becomes (−3)·(−7) = +21.
  - I verified both numbers by direct computation.

**Methods.**
- I used cofactor expansion, which is the path's own method.
- Elimination would be an equivalent route for the determinants in Items 1, 2 (A and A_t), 3 and 4. It is taught in prior knowledge and is allowed where the task allows it.

## 3. Gaps

I found no blocking gap. All items can be done with the path plus the listed prior knowledge. The following are minor.

1. **Goal 1, derivation of sign and arbitrary row.**
   - The sign (−1)^(i+j) is not derived. The step from "first row" to "every row i" is asserted.
   - The closing task (Item 2 proof) relies on expansion along any row.
   - It is minor, because the learner is given the rule explicitly and can use it.

2. **Item 3, reading "b = e₃" as a column of G⁻¹.**
   - Goal 3 does not state that G⁻¹e₃ is the third column.
   - It follows from the third derivation, x = Cᵀb/det A, and from the prior goals on A⁻¹b and matrix-vector multiplication.
   - It is minor.

3. **Item 4, geometric factors of the spat.**
   - The task asks the learner to explain "geometrische Faktoren", including the factor 1 for the edge (0,0,1).
   - Goal 4 mentions base and height only inside the shear argument. It never states volume = base area × height for a vertical edge.
   - This is school geometry that a learner can supply.
   - It is minor.

4. **Item 4, shared minor.**
   - Recognising that G₀'s top-left 2×2 block is the triangle's edge matrix and the spat's cofactor is not taught.
   - The task gives the cue by naming G_c at c = 0.
   - It is minor.

5. **Item 4, "ohne erneute Determinantenrechnung".**
   - The goal states the shear and scaling principles in prose but has no numeric example.
   - It does not teach how to spot that (14,7,4) = (2,−1,0) + 4·(3,2,1).
   - This takes a small linear system, covered by the prior "Linearkombination berechnen" goal and school algebra.
   - A negative scaling factor (−3) is covered only implicitly by the text on |t|.
   - It is minor.

6. **Goal 1, empty-matrix remark.**
   - "Determinante der leeren Matrix" is mentioned without a development.
   - The closing task does not use it.
   - It is not a gap for the task.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of building block 23: Kofaktoren, Inverse, cramersche Regel und Volumen

## 1. Comparison with the official solution

My first solution agrees with the official one in every item and every number.

| Item | Both solutions |
|---|---|
| 1 | M₃₂, M₄₂ have determinants 4 and −2. C₃₂ = −4, C₄₂ = −2, det K = −4s−2, s = −1/2. Row-2 check at s = 0: C₂₁ = 2, C₂₄ = −2, value −2. |
| 2 | C = [[−3,6,−2],[1,−2,3],[5,−3,1]], det A = 7, Z = Cᵀ. AZ(1,1) = 7. AZ(2,3) = 0 via A with row 3 replaced by row 2. det A_t = t+7, (A_t⁻¹)₁₂ = (1−2t)/(t+7), t ≠ −7, zero at t = 1/2. |
| 3 | det G_c = −5 for all real c. det B₃ = 2c−7, det B₁ = 2−2c. x₃ = (7−2c)/5 gives c = 7/2. x₁ = (2c−2)/5 gives c = 9/4. x₃ = (G⁻¹)₃₃ = C₃₃/det. The general reason is a product-rule or cofactor derivation. |
| 4 | Triangle 7/2. y = −7/2 or 9/2. Spat volume 7. Shared minor M₃₃(G₀) = −7. The sheared spat has volume 7 and the stretched spat has volume 21. |

I re-derived every number independently, including the intermediate check x₂ = −(c+4)/5 from my first answer. I found no mathematical error in the official solution or in any scoring step.

Corrections to my first answer, neither affecting a result:
- The C₂₃ cell in my table was garbled ("−(1·1−2·1… see below)"). The line below gives the correct M₂₃ = (1,2),(2,1) and C₂₃ = 3.
- I wrote that elimination is an equivalent route for the determinants "in Items 1, 2, 3 and 4". For Item 1 this is wrong: the task requires the column-2 expansion, and `cof-value` rejects elimination alone.

## 2. My grade

| Step | Points | Basis |
|---|---|---|
| `cof-signs`, `cof-minors` | 0.25 + 0.25 | Signs −1 and +1 shown; minors 4 and −2 shown. |
| `cof-value` | 3 | Signed sum with C₃₂ = −4, C₄₂ = −2, and s determined. |
| `cof-backward`, `cof-row` | 0.25 + 0.25 | s = −1/2; row-2 value compared with the column formula. |
| **Item 1** | **4.0** | |
| `inv-inverse` | 3.25 | All nine values, transposition, division by 7. A strict grader might deduct 0.25 for the stray C₂₃ cell. |
| `inv-diagonal` | 0.25 | |
| `inv-offdiag` | 3.5 | Diagonal 1, off-diagonal 3 × 0.5, transition 0.25, (2,3) 3 × 0.25. |
| `inv-entry`, `inv-backward` | 0.25 + 0.25 | |
| **Item 2** | **7.5** | |
| `cramer-b3`, `x3`, `x1`, `backward` | 4 × 0.25 | |
| `cramer-reason` | 3.25 | Product-rule derivation 0.5 plus both applications 2.75. |
| **Item 3** | **4.25** | |
| `vol-triangle`, `vol-backward` | 0.25 + 0.25 | |
| `vol-box` | 3.25 | Volume 0.5, mappings 2, explanation 3 × 0.25. |
| `vol-shear`, `vol-stretch` | 0.25 + 0.25 | |
| **Item 4** | **4.25** | |

Total: 4.0 + 7.5 + 4.25 + 4.25 = **20.0** (19.75 under the strict reading of the C₂₃ cell). A learner who worked as I did passes.

## 3. Fair grading

Weights sum to 20.0, which matches the stated total. The pass mark is 17.

### Counterexample, alternative and slip for each performance

Rest-of-script totals are Items 1–4 = 4.0 / 7.5 / 4.25 / 4.25.

**P1 `column-cofactor-expansion`** (steps `cof-value`, `cof-backward`)
- **Omission.** The script gets det K = −4s−2 and s = −1/2 from row 2 or elimination, shows signs and minors 4 and −2, and compares the row-2 value with C₄₂ = −2. It never writes s·C₃₂ + C₄₂.
  - Ledger: `cof-signs` 0.25, `cof-minors` 0.25, `cof-value` 0, `cof-backward` 0, `cof-row` 0.25.
  - Item 1 = 0.75, so the total is 0.75 + 7.5 + 4.25 + 4.25 = **16.75**. This equals 20 − 3.25 and matches the declared ceiling.
  - The evidence for partial credit (two cofactor values) does not by itself give the signed sum. Whether it counts as a "Zuordnung" is the ambiguity in finding 1.
- **Valid alternative.** Column-2 expansion with the 3×3 minors found by elimination or Leibniz. `cof-minors` allows any valid method, so the score is 20.0.
- **Slip.** det M₄₂ is evaluated as +2, giving C₄₂ = +2, det K = −4s+2, s = 1/2. The row check shows a mismatch, which costs nothing when it is recognised.
  - Ledger: `cof-minors` 0 (−0.25), `cof-value` 3 (own values), `cof-backward` 0.25, `cof-row` 0.25. Item 1 = 3.75.
  - Total **19.75**. One failure propagates correctly and nothing gets simpler.

**P2 `cofactor-inverse`** (step `inv-inverse`)
- **Omission.** The script has all nine cofactors, Z, the general proof, the AZ entries and the A_t work, but never divides by 7 or writes A⁻¹.
  - Ledger: `inv-inverse` 0, `inv-diagonal` 0.25, `inv-offdiag` 3.5, `inv-entry` 0.25, `inv-backward` 0.25. Item 2 = 4.25.
  - Total 4.0 + 4.25 + 4.25 + 4.25 = **16.75**.
  - The cited evidence (Z plus the proof) already contains the formula. Only the nine divisions are missing, so the 3.25 gate is harsh (see finding 2).
- **Valid alternative.** det A by elimination (pivots 1, 1, 7) with cofactor values written at the transposed positions. `inv-inverse` allows this, so the score is 20.0. Gauss–Jordan for the inverse gets 0, which is fair because the task excludes it.
- **Slip.** C₂₂ is +2 instead of −2.
  - Ledger: `inv-inverse` 3.0. The AZ entries use rows 1 and 3, and the A_t entry uses C₂₁, so the other steps are unaffected.
  - Total **19.75**.

**P3 `adjugate-identity-proof`** (step `inv-offdiag`)
- **Omission.** The script quotes AC^T = (det A)I as known, explains (1,1) and (2,3) concretely, and gives the diagonal reason, but has no general off-diagonal argument.
  - Ledger: `inv-offdiag` 0.25 (the "insgesamt 0,25" cap), `inv-diagonal` 0.25, `inv-inverse` 3.25, `inv-entry` 0.25, `inv-backward` 0.25. Item 2 = 4.25.
  - Total **16.75**, which matches the declared ceiling. The concrete (2,3) argument has the same mechanism as the general one, but it is capped by the text.
- **Valid alternative.** Cramer with all unit columns, or Cᵀ·A = (det A)I by column replacement. The text credits both in full, so the score is 20.0.
- **Slip.** An index mislabel in the general proof, with the prose still saying "cofactors of row j". This costs at most 0.5 in `inv-offdiag`, so the total is about **19.5**. A conceptually wrong proof would score 0.

**P4 `cramer-justification`** (step `cramer-reason`)
- **Omission.** The script has the concrete Cramer work for x₃ and x₁, both c-values and the e₃ explanation, but no argument for arbitrary b.
  - Ledger: `cramer-b3` 0.25, `x3` 0.25, `x1` 0.25, `backward` 0.25, `reason` 0. Item 3 = 1.0.
  - Total 4.0 + 7.5 + 1.0 + 4.25 = **16.75**.
  - Explaining only the unit column gives 0 by the text, so the special case does not establish the core.
- **Valid alternative.** The linearity derivation, or the product-rule derivation as in my answer, earns 0.5 + 2.75, so the score is 20.0.
- **Slip.** det B₁ gets the wrong sign (2c−2), so x₁ = (2−2c)/5 and the equation x₁ = x₃ has no solution.
  - Ledger: `cramer-x1` 0 (−0.25), `cramer-backward` 0.25 (the text accepts the correctly argued exclusion), `cramer-reason` 3.25. Total **19.75**.
  - If the slip is also charged inside the applications of `cramer-reason`, the total is 19.25–19.5. See finding 4.

**P5 `cramer-concrete-coordinates`** (steps `cramer-x3`, `cramer-x1`, `cramer-backward`, `cramer-reason`)
- **Omission.** The derivation and x₃ with the replacement determinant are present. x₁ and the c-conditions come from elimination or bare answers.
  - Ledger: `cramer-b3` 0.25 (outside the cap), `x3` 0.25, `x1` 0, `backward` 0, `reason` 0.5. The group total is 0.75, which meets the cap. Item 3 = 1.0.
  - Total **16.75**, and the declared 0.75 is attainable.
  - This script already applies the method to one coordinate. If the whole performance is dropped, the maximum is 16.5 with the derivation kept and 16.0 without it (finding 5).
- **Valid alternative.** Replacement determinants evaluated by elimination are allowed, so the score is 20.0.
- **Slip.** det G_c is taken as +5. The sign of every x flips, but c = 7/2 and 9/4 stay the same.
  - Ledger: `cramer-b3` −0.25. Total **19.75**.

**P6 `box-volume-determinant`** (steps `vol-triangle`, `vol-backward`, `vol-box`)
- **Omission.** Triangle 7/2 and the y-values come from determinants. The spat volume is obtained from base × height without a determinant and without reusing B₃(0). The shear and stretch volumes are given from the assumed 7.
  - Ledger: `vol-triangle` 0.25, `vol-backward` 0.25, `vol-box` 0 (the group cap of 0.5 is already used up), `vol-shear` 0.25, `vol-stretch` 0.25. Item 4 = 1.0.
  - Total **16.75**.
  - Using Item 3's det B₃(0) = −7 for the spat is credited by the text. That is the intended shared-minor route, not a bypass.
- **Valid alternative.** The triangle by a 3×3 determinant with a ones column, and the spat by columns via B₃(0). Score 20.0.
- **Slip.** The triangle determinant comes out as −5 and is reused as the shared minor. `vol-triangle` loses 0.25, and the other steps continue with the script's own values. Total **19.75**.

**(a) Other correct methods.** I found no correct taught route that loses points:
- Alternative determinant methods are allowed except where the task fixes the method.
- Alternative proofs of the inverse formula (Cramer with unit columns, column replacement) are credited.
- The shear and stretch can be justified geometrically or by the determinant properties.
- The triangle may start from any vertex or use the ones column.

Penalties for the excluded methods are fair: Elimination alone for Item 1, Gauss–Jordan for the inverse, and Cramer or elimination for the A_t entry are all excluded by the task.

**(b) Small errors.** A single slip costs at most the 0.25–0.5 of its step, and follow-on steps are scored on the script's own values. The all-or-nothing gates fire only on omissions or persistent misconceptions: `cof-value` with `cof-backward`, `inv-inverse`, the `cramer-backward` cap, and the `vol-box` cap. A slip that makes a cofactor wrong, not missing, does not trigger them.

**(c) Passing without an indispensable performance.**
- No: every ceiling is 16.75, which is 0.25 below the pass mark, and I found no script that exceeds any ceiling.
- Every goal has a failing omission: goal 1 via P1, goal 2 via P2 and P3, goal 3 via P4 and P5, goal 4 via P6.
- The margin is thin. Any 0.25 of leniency, such as an isolated root credited in `cof-backward`, would flip the result, but the text forbids this.

## 4. Gaps again

Part B uses nothing beyond the path and the listed prior knowledge:
- "Spaltenersatz am transponierten Produkt" needs only det Aᵀ = det A.
- The unit-column Cramer proof uses only column expansion and the derivations of goal 3.
- The route "(G₀)'s row-op" uses Regel 5.

Revisions to my gap list:
- Gap 5 (finding (14,7,4) = old + 4·first edge) is largely closed. The prior goal "Eine Linearkombination berechnen" teaches solving for a missing weight from one component, which gives 4 from the third component and −3 for (−9,−6,−3).
- Gap 6 (empty matrix) is dropped, since it is not used.
- Gaps 1, 2 and 4 stay as notes. Gap 3 is folded into the "geometrische Faktoren" finding.

## 5. Cards

- **Card 1** is correct and consistent. It is shared and requires both Leibniz and the cofactor goal, so it is not shown before goal 1 is passed.
- **Card 2** is mathematically correct. It spans goals 2 and 3 but shows no release condition (finding 11).
- **Card 3** is correct for the parallelogram and the spat and matches the path.

## Findings

- **listed (E)** · step `cof-value` (with `cof-backward`) · "Auch nach einer Elimination zählt eine nachgewiesene Zuordnung" is not operationalised against "Nur … nachträglich als Kofaktoren zu beschriften … genügt nicht", while the task demands the column-2 expansion. A script that gets −4s−2 by elimination and separately computes C₃₂ = −4, C₄₂ = −2 with signs, but writes no sum, scores 16.75 on the strict reading and 20 on the lenient one. · Reason for the label: the first condition requires combining both signed contributions, so a careful grader asks for the explicit link and does not reach a wrong result.
- **note** · step `inv-inverse` · The 3.25 step is an all-or-nothing gate. A missing division, one unevaluated cofactor, or an untransposed "C/7" gives 0 and a score of 16.75, even if Z is correct elsewhere in the script. This is stated explicitly, but it is harsh next to the 0.5 small-slip rule. · Reason for the label: it is a demand and point-distribution matter; the text is explicit, so no grader is misled.
- **listed (E)** · task item 4 / step `vol-box` · "geometrischen Faktoren" is undefined. The rubric reads it as ½ for the triangle and the whole value for the spat, but a learner may discuss the unit height of the edge (0,0,1). Goal 4 mentions base and height only inside the shear argument. · Reason for the label: `vol-box` credits "den ganzen Spat" with the shared minor either way, so a careful grader and a careful learner both land on the intended reading.
- **listed (E)** · steps `cramer-x1` and `cramer-reason` · A single slip in det B₁ could be charged at `cramer-x1` (0.25) or also inside the applications of `cramer-reason`. "Nur in dem Schritt, in dem er entsteht" does not say which step. The total is 19.75 or 19.25–19.5. · Reason for the label: both readings pass, so no wrong pass/fail result.
- **listed (E)** · performances `cramer-concrete-coordinates` and `box-volume-determinant` · The declared partials (0.75 and 0.5) are reachable only by a script that omits one component: x₁, or the spat. Dropping the whole bundled performance leaves at most 16.0–16.5 and 16.25. The declared 16.75 is a valid, attainable upper bound, not the "leave out entirely" maximum. · Reason for the label: it is an ambiguity in "omit the performance entirely" for bundled performances, and no pass/fail outcome changes.
- **note** · task item 1 / step `cof-row` · The check at s = 0 tests only C₄₂, because s·C₃₂ vanishes there. A sign slip in C₃₂ goes undetected and costs only 0.25 although s comes out wrong (1/2 instead of −1/2). · Reason for the label: this follows the published small-error policy and is a wish about the task design, not a rubric error.
- **note** · general · The six ceilings are all 16.75, only 0.25 below the pass mark. Items that are not indispensable (sign display, minors, row check, (1,1) entry, A_t entry and zero, B₃ explanation, shear, stretch) total 2.25 and can all be skipped with 17.75 remaining. The explanation of sign and factors in item 4 is worth only 0.75 and can be dropped while passing. · Reason for the label: it concerns how points are distributed, not correctness.
- **note** · goal "Eine Determinante nach Kofaktoren entwickeln" · Expansion along every row i and the sign (−1)^(i+j) are asserted, not derived. The closing task's proof in item 2 relies on expansion along any row. · Reason for the label: the rule is given explicitly and is usable, so the path remains walkable.
- **note** · goal "$A\mathbf{x}=\mathbf{b}$ mit der cramerschen Regel lösen" · The reading "b = e₃ gives the third column of A⁻¹" is not stated. It follows from the third derivation together with the prior goal on matrix-vector products. · Reason for the label: derivable from taught material.
- **note** · task item 4 / step `vol-box` · Linking the triangle, the spat and G₀ through the shared minor is not taught. The task cue "G_c bei c = 0" does not give the spat's matrix, since only the top-left 2×2 block is shared, and the rubric accepts "Teilmatrix". · Reason for the label: the cue plus the cofactor-expansion goal let a learner find it, so it is only a wish about emphasis.
- **note** · card "Wie erhältst du mit Kofaktoren die Inverse … und die Lösung von Ax = b" · The card combines goals 2 and 3 but shows no release condition, so it could appear before Cramer's rule is taught. "Mit Kofaktoren" also fits the Cramer part only loosely. Content is correct. · Reason for the label: the card is mathematically correct, and the release condition is not visible, so this is a wording or placement wish.
- **note** · general · My first answer had a garbled C₂₃ cell and an overbroad claim that elimination is an equivalent route for Item 1 (finding 1 explains why it is not). Neither changes a result. · Reason for the label: the slips are in the review draft, not in the block.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared every goal, task item, scoring rule, performance and card between the two editions. I found no divergence in content.

## Goals (Part A)

- **Expand a determinant in cofactors.** The definition $C_{ij}=(-1)^{i+j}\det M_{ij}$, the checkerboard rule, and row and column expansion are identical.
  - Both worked examples give $C_{22}=-8$, $C_{23}=4$ and $\det A=-28$, with the column-2 check $1\cdot4+4\cdot(-8)=-28$.
  - The recursion $D_n=3D_{n-1}-2D_{n-2}$ gives $D_1=3$, $D_2=7$, then $15, 31, 63$ and $2^{n+1}-1$ in both.
  - The parameter case $(2,h,1),(1,1,0),(0,3,2)$ has cofactors $2,-2,3$ and $7-2h$, so $h=7/2$ in both.
  - The comic matrix $B$ gives $C_{22}=-5$ and $\det B=-25$ in both.
- **Write the inverse with cofactors.** The formula $A^{-1}=C^{\mathrm T}/\det A$ and the entry rule $(A^{-1})_{ij}=C_{ji}/\det A$ match. So do the diagonal, off-diagonal and equal-rows argument and the statement about changing one entry $a_{ij}$.
  - The example $C$ matrix and $\det A=-7$ match; I recomputed all nine cofactors.
  - The parameter case has $\det=7-t$, $C_{21}=1-t$, and the entry is zero at $t=1$, with the inverse undefined at $t=7$, in both.
  - The comic $B$ has $\det B=9$, $C_{31}=1$ and $(B^{-1})_{13}=1/9$, with $C_{13}=-2$ named as the wrong choice, in both.
- **Solve $A\mathbf x=\mathbf b$ by Cramer's rule.** Both editions give the same rule and the same three derivations (column linearity, product rule, inverse entries). Both state $n+1$ determinants and the elimination remark.
  - The $2\times2$ example gives $9, 9, 18$, so $x=(1,2)$.
  - The $3\times3$ example gives $\det B_2=-7$ and $x_2=1$.
  - The parameter case with right-hand side $(t,6)$ has numerators $3t-12$ and $30-3t$ over $9$, so $t=7$ and $x_1=x_2=1$ in both.
  - The comic gives $\det A=10$, $\det B_2=20$ and $x_2=2$ in both.
- **Find areas and volumes with determinants.** The volume $|\det A|$, the sign and orientation, and the stretch ($|t|$) and shear arguments match. So do the elimination-to-axis-box argument, the singular case and the rule 10 statement.
  - The triangle formula with a column of ones and the examples ($9$, $9/2$, $13$) match.
  - The parameter case has $3h-7=\pm10$, so $h=17/3$ and $h=-1$, in both.
  - The comic gives edges $(4,1)$ and $(1,4)$, determinant $15$ and triangle area $7.5$ in both.
- **Images, lecture segments, prerequisites.** All four goal images and all four comics match. The lecture time stamps match. The "builds on" lists match. The 24 prerequisite goals match one for one.

## Closing task (Part A)

- **Task items.** Items 1–4 use the same matrices and vectors, the same restrictions (no elimination for the inverse and the entry, no Cramer's rule for the entry), and the same questions. This includes the $s=0$ row check, $Z$ and entries $(1,1)$, $(2,3)$, the general proof, $A_t$, $G_c$ with its three questions, the triangle with $(4,y)$, the box, and the two edge changes.
- **General grading paragraph.** The 0.5-point slip cap, follow-through, maintained-error rule and no time limit match.
- **Practice links.** The same problems are listed.

## Model solution and scoring (Part B)

I checked the model solutions numerically and in structure for items 1–4.

- **Item 1.** $\det M_{32}=4$, $\det M_{42}=-2$, $\det K=-4s-2$, $s=-1/2$. Both editions give row-2 cofactors $2$ and $-2$, and the value $-2$ at $s=0$.
- **Item 2.** The nine cofactors, $\det A=7$ and $A^{-1}$ match. $(2,3)$ of $AC^{\mathrm T}$ is $0$. $A_t$ gives $\det=7+t$, entry $(1-2t)/(7+t)$, and zero at $t=1/2$ with $\det=15/2$.
- **Item 3.** $\det G_c=-5$, $\det B_3=2c-7$, $\det B_1=2-2c$, so $c=7/2$ and $c=9/4$. The $C_{33}$ link and the general proof match.
- **Item 4.** The area is $7/2$, $y=-7/2$ or $9/2$, and the minor is $-7$. The volumes are $7$, then $7$ for the shear and $21$ for the stretch.

Each scoring rule has the same point value and the same criteria in both editions:

| Step | Points |
|---|---|
| `cof-signs` | 0.25 |
| `cof-minors` | 0.25 |
| `cof-value` | 3 |
| `cof-backward` | 0.25 |
| `cof-row` | 0.25 |
| `inv-inverse` | 3.25 |
| `inv-diagonal` | 0.25 |
| `inv-offdiag` | 3.5 |
| `inv-entry` | 0.25 |
| `inv-backward` | 0.25 |
| `cramer-b3` | 0.25 |
| `cramer-x3` | 0.25 |
| `cramer-x1` | 0.25 |
| `cramer-backward` | 0.25 |
| `cramer-reason` | 3.25 |
| `vol-triangle` | 0.25 |
| `vol-backward` | 0.25 |
| `vol-box` | 3.25 |
| `vol-shear` | 0.25 |
| `vol-stretch` | 0.25 |

- **Total and pass mark.** The steps sum to 20. The pass mark is 17 in both editions.
- **`cof-value` and `cof-backward`.** Both editions have the joint zero if the sum or the root is missing. Both give 1 point for the sum plus 1 each for $C_{32}$ and $C_{42}$. Both treat the single-sign-slip case and the elimination-with-assignment case identically.
- **`inv-inverse`.** Both give $1+9\times0.25=3.25$, with zero in total if a value, the transposition or the division is missing. Both specify the same seven cofactors counted elsewhere.
- **`inv-offdiag`.** Both give $1+3\times0.5+0.25+3\times0.25=3.5$, with 0.25 or zero if a general reason is missing.
- **`cramer-reason` and `cramer-backward`.** Both give $0.5+2.75=3.25$, with the same 0.5 for a derivation plus one application. Both cap the two coordinates, the backward question and the derivation at 0.75 if a coordinate is missing.
- **`vol-box`.** Both give $0.5+2+3\times0.25=3.25$. Both give 2.5 for the pairings without an explanation. Both cap area, parameter question and box at 0.5 if a pairing is unsupported.
- **Performances and ceilings.** The six indispensable performances, their step lists, partial points (0, 0, 0.25, 0, 0.75, 0.5) and the 16.75 ceilings match. The 16.75 ceilings are consistent with the 20-point total.
- **Cards.** All three cards match, including the shared-card goal requirements.

## Prior knowledge in full

I compared all 24 texts, including every numerical and symbolic example. Their numbers and formulas match, including $\det 2A=28$, $\det(A+I)=14$, $5+3t$, $-4(h-2)$, $-126$, $-2t$ and $12$ with cancellation at $t=6$, and the $LU$ and $PA=LU$ factors. The negations, qualifiers and conditions also match.

# Result

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:fbcf5734f7379035d75cee988b516dd3e27f80987b74564a9935a0868beb08bc`, priorKnowledgeSha256 `sha256:59de0cec8ef9d95979db0542ce239cc14a206daa7aeda337e759e20321e6afe7`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
