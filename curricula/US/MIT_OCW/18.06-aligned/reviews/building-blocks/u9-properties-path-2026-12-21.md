# Reading of the path · Determinanten: Eigenschaften, Elimination und Leibniz-Formel

| | |
|---|---|
| Block | Determinanten: Eigenschaften, Elimination und Leibniz-Formel (`d59125b9-4788-55fd-9835-8b60fa0c25e4`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:225475d4e0e6e322c0756823154aaa417cc8fac6cb3ed90b732ebbfc4103b01f` |
| priorKnowledgeSha256 | `sha256:d1f6a2b958b007ca7f5270771fc1a96c3a0a4c45d76d622e655fb75152fe7726` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 22: Determinanten: Eigenschaften, Elimination und Leibniz-Formel

## 1. The path

**Big question.** How do three simple properties fix a determinant completely? The block answers it in four steps:
- Goal 1 derives the 2×2 formula from the properties.
- Goal 2 turns them into an elimination method.
- Goal 3 uses uniqueness to prove the product rule.
- Goal 4 derives the n×n sum over permutations.

**Goal 1: the three properties.**
- *Taught:*
  - det I = 1, sign change under a row swap, and linearity in one row at a time.
  - Consequences: equal rows or a zero row give 0, det P = ±1 by swap parity, det(tA) = tⁿ det A, and det(A+B) ≠ det A + det B in general.
  - The 2×2 formula ad − bc, derived by splitting both rows.
- *Carrying examples:* A = [[3,1],[2,3]] with its scaled row, split row, 2A and A+I. Also the 4×4 permutation 2,4,1,3 counted by three swaps. The last paragraph (rows u+tv, zero at t = −5/3, and the sum of two whole matrices giving 2(5+3)) demonstrates exactly the "combine rows linearly" skill.
- *Learner afterwards:* can apply row linearity with a scalar and a sum, count swaps, and avoid the "linearity of the whole matrix" error.
- *From example to general method:* explicit. The 2×2 derivation is done with letters, and 3(a)/3(b) are stated abstractly.
- I checked the packet's arithmetic here (−7, 21, −3+10, 28, 14, 5, 3, 16) and it is correct.

**Goal 2: elimination.**
- *Taught:* rules 4–8, namely that subtracting a row multiple leaves det unchanged, that det of a triangular matrix is the product of its diagonal, and that det A = 0 exactly when A is singular. The result is det A = ± d₁⋯dₙ.
- *Carrying examples:*
  - The 3×3 matrix with one swap, giving −24.
  - The singular 3×3 matrix.
  - The matrix (0,2,1),(2,0,1),(0,4,h). It is done once with a swap and once without, via R₁←R₁+R₂. Both give −4(h−2), checked. A remark covers rescaling a row by s.
- *Learner afterwards:* can eliminate with or without swaps, read off the sign, and decide singularity from a missing pivot.
- *From example to general method:* explicit, since the ± d₁⋯dₙ formula is stated in general.
- *Order:* it builds well on goal 1. The h-example mirrors closing-task item 2 very closely, so that item tests transfer only lightly.

**Goal 3: det AB, det Aᵀ.**
- *Taught:*
  - det AB = det A · det B. The proof splits into the singular case and the case det B ≠ 0, where det(AB)/det B has the three properties.
  - det Aᵀ = det A via PA = LU.
  - det A⁻¹, det Aᵏ, column rules, and (det Q)² = 1 for Q with QᵀQ = I.
- *Carrying examples:*
  - The pair A, B with det −14 (checked).
  - det(AᵀB⁻¹) = −7/2.
  - The rotation matrix with det 1.
  - The "no S with S² = D" argument for diag(−1,4), plus S² = −4I₂ with the matrix (0,−2;2,0). That matrix gives −4I₂ (checked).
- *Learner afterwards:* can evaluate determinants of products, powers, inverses and transposes from given determinants. Can also transfer row rules to columns and decide square-root questions by sign.
- *From example to general method:* explicit.
- *Order:* it needs goal 2, because singular ⇔ det = 0 is used in the proof. It also needs the PA = LU prior goal, which is listed.

**Goal 4: Leibniz formula.**
- *Taught:*
  - Split every row into single-entry rows. Terms with two entries in one column vanish. The rest are n! terms with sign det P.
  - The explicit 3×3 formula (signs checked) and the warning that the diagonal rule works only for 3×3.
- *Carrying examples:*
  - The sparse 4×4 matrix M. Its two surviving terms −120 and −6 give −126, which is correct.
  - The symbolic example with rows (t,2,0),(3,1,0),(0,0,−2). Terms −2t and +12, det = 12 − 2t, checked. It separates "not identically zero as a polynomial" from "zero after substitution".
- *Learner afterwards:* can list surviving permutations, count swaps for the sign, and sum.
- *From example to general method:* explicit, since the general formula is stated and then used on the 4×4.
- *Order:* goal 4 depends only on goal 1. Placing it last is harmless. It completes the answer to the big question, and the closing-task order follows the goal order.

## 2. My solution

### Item 1

Let D(v) be det of the matrix with rows r₁, v, r₃. D is linear in v by property 3 (rows 1 and 3 fixed). We have D(r₂) = 4 and D(w) = −3.

- **Rows r₁, r₂+2w, r₃:** D(r₂) + 2·D(w) = 4 − 6 = **−2**.
- **Rows r₁, 3r₂−w, r₃:** 3·4 − (−3) = 12 + 3 = **15**.
- **Rows r₁, r₂+tw, r₃:** 4 − 3t = 0, so **t = 4/3**.
- **A+W:** its rows are 2r₁, r₂+w, 2r₃.
  - Pull the factor 2 out of row 1 and out of row 3. This gives 4·D(r₂+w) = 4·(4−3) = **4**.
  - det A + det W = 4 + (−3) = **1**, so the two values differ.
  - Reason: linearity holds for one row with the others fixed. In A+W, rows 1 and 3 are also changed, to 2r₁ and 2r₃, so a factor 2·2 enters.
  - Cross-check by expanding all three rows. Because rows 1 and 3 are equal in A and W, only the middle row differs. The four choices with r₂ give 4 each (16), and the four with w give −3 each (−12). The total is 4. ✓
- **Rows r₃, r₁, 3r₂:**
  - Pull out the factor 3 to get 3·det(r₃, r₁, r₂).
  - Swap rows 1 and 2 to get (r₁, r₃, r₂). Swap rows 2 and 3 to get (r₁, r₂, r₃). That is two swaps, so the sign is +.
  - The value is 3·4 = **12**.

### Item 2

Start with M = rows (0,2,1,1), (2,1,0,3), (4,2,3,1), (2,5,q,1).

**First elimination (with a swap):**
1. R₁↔R₂ flips the sign, giving factor −1. The rows are now (2,1,0,3), (0,2,1,1), (4,2,3,1), (2,5,q,1).
2. R₃−2R₁ gives (0,0,3,−5). Det is unchanged.
3. R₄−R₁ gives (0,4,q,−2). Det is unchanged.
4. R₄−2R₂ gives (0,0,q−2,−4). Det is unchanged.
5. R₄−((q−2)/3)R₃ changes the last entry to −4 + 5(q−2)/3 = (5q−22)/3. Det is unchanged.

U has rows (2,1,0,3), (0,2,1,1), (0,0,3,−5), (0,0,0,(5q−22)/3).
- Diagonal product: 2·2·3·(5q−22)/3 = 20q − 88.
- One swap, so **det M = −(20q−88) = 88 − 20q**.
- det M = 0 exactly when 5q = 22, so **q = 22/5**.
- Cross-check by cofactor expansion along row 1 (a check only, not a path method): −2(10q−12) + 40 + 24 = 88 − 20q. ✓

**Why M is singular at q = 22/5.** The fourth diagonal entry of U is 0, so there are only 3 pivots and a zero row appears. By rule 8 (and by the definition of singular via a missing pivot), M is singular.

**Second elimination (no swap):**
1. R₁←R₁+R₂ gives (2,3,1,4). Adding a multiple of another row leaves det unchanged.
2. R₂−R₁ gives (0,−2,−1,−1).
3. R₃−2R₁ gives (0,−4,1,−7).
4. R₄−R₁ gives (0,2,q−1,−3).
5. R₃−2R₂ gives (0,0,3,−5).
6. R₄+R₂ gives (0,0,q−2,−4).
7. R₄−((q−2)/3)R₃ gives the entry (5q−22)/3.

The diagonal is 2, −2, 3, (5q−22)/3. Its product is −4(5q−22) = 88 − 20q, so **det M = 88 − 20q**.

All steps are of the form "row minus a multiple of another row", which leaves det unchanged by rule 5. No swap and no scaling is used, so det is preserved overall.

**Comparison.**
- First U: diagonal product 20q−88, and det M = −(product) because of one swap.
- Second U: diagonal product 88−20q, and det M = +(product) because of zero swaps.

**Modified matrix.** Add 5·R₁ to R₄: det is unchanged. Swap rows 2 and 3: the sign flips. The result is **−(88−20q) = 20q − 88**.

### Item 3

det A = 4 and det B = −2.
- det AB = 4·(−2) = **−8**.
- det(AᵀB²) = det A · (det B)² = 4·4 = **16**.
- det(A⁻¹Bᵀ) = (1/4)·(−2) = **−1/2**.
- **Columns of A reversed:** this is one swap of columns 1 and 3.
  - Column rules hold by det Aᵀ = det A, so the sign flips once.
  - Alternatively the result is AP with P the 3×3 permutation matrix swapping 1 and 3, and det P = −1.
  - Either way the value is **−4**.
- **No real 3×3 S with S² = B:** det(S²) = (det S)² ≥ 0, but det B = −2 < 0.
- **Why this does not exclude a 2×2 S with S² = −I:**
  - det(−I₂) = (−1)²·1 = +1, which is ≥ 0, so there is no contradiction.
  - Example: S = rows (0,−1), (1,0).
  - S² has rows (−1, 0), (0, −1), which is −I₂. ✓
- **Orthogonal 3×3 Q:** from QᵀQ = I we get (det Q)² = 1, so det Q = ±1.
  - Q = I gives det +1.
  - Q = the permutation matrix with rows e₂, e₁, e₃ (one swap) gives det −1.
  - It is orthogonal because PᵀP = I for permutation matrices, which the prior goal "Zeilen mit Permutationsmatrizen umordnen" states.

### Item 4

N has rows (5,0,0,2), (0,3,1,0), (0,1,x,0), (4,0,0,1).

Rows 1 and 4 can only use columns {1,4}. Rows 2 and 3 can only use columns {2,3}. This gives four terms that are not identically zero as polynomials:

| Column order | Swaps | Sign | Product | Term |
|---|---|---|---|---|
| (1,2,3,4) | 0 | + | 5·3·x·1 | +15x |
| (1,3,2,4) | 1 | − | 5·1·1·1 | −5 |
| (4,2,3,1) | 1 | − | 2·3·x·4 | −24x |
| (4,3,2,1) | 2 | + | 2·1·1·4 | +8 |

- det N = 15x − 5 − 24x + 8 = **3 − 9x**.
- It is 0 at **x = 1/3**.
- Cross-check by blocks: (5−8)·(3x−1) = −9x + 3. ✓

**Further questions.**
- A 4×4 matrix has 4! = **24** terms.
- **Anti-diagonal product a₁₄a₂₃a₃₂a₄₁ in 4×4:** the column order is (4,3,2,1). It is sorted by swapping 1↔4 and 2↔3, two swaps, so det P = **+1**.
- **Anti-diagonal product a₁₃a₂₂a₃₁ in 3×3:** the column order is (3,2,1), which needs one swap, so det P = **−1**. This agrees with the −a₁₃a₂₂a₃₁ in the printed 3×3 formula.
- In both cases the sign is det P, determined by swap parity.

## 3. Gaps

I find **no blocking gap**. Every item of the closing task can be solved with methods from goals 1–4 and the listed prior knowledge.

Minor points, all bridgeable:
1. **Item 1, A+W.** The goal-1 example doubles only one row. Here two rows (1 and 3) are doubled while the middle row is summed, so the learner must combine the factor 2 twice with the sum rule. The path supplies the pieces but not this exact combination.
2. **Item 2, adding versus subtracting.** Rule 5 is worded as "subtract the ℓ-fold". The task asks for adding 5·R₁, and the second elimination uses R₁←R₁+R₂. The goal-2 example shows R₁←R₁+R₂ and the text says "eine geeignete andere Zeile addieren", so only negative ℓ must be seen as covered.
3. **Item 2, size and parameter.** All elimination examples are 3×3 with integer multipliers. The task is 4×4 with a symbolic multiplier (q−2)/3. This is routine extension.
4. **Item 3, example S² = −I₂.** The path gives only the analogue for −4I₂, so the learner must adapt it by scaling or recognise a quarter-turn. The prior knowledge on rotation matrices helps but does not give this one.
5. **Parity of swaps (goals 1 and 4).** The claim that all swap counts for the same permutation have the same parity is asserted, not proved. The task does not require a proof, so I treat it as not a gap for the task.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of Part B for building block 22 (Determinanten: Eigenschaften, Elimination und Leibniz-Formel)

## 1. Comparison with the official solution

I recomputed every number of the official solution and rubric and found no mathematical error.

| Item | Official | My first solution | Verdict |
|---|---|---|---|
| 1 | −2, 15, t = 4/3, det(A+W) = 2·2·(4−3) = 4 versus 1, and 12 | Same values. For det(A+W) I added an 8-term expansion as a cross-check (4·4 − 4·3 = 4). | Both right. The official 12 uses the cyclic row order (even), as I did. |
| 2, first path | One swap, U = diag 2, 2, 3, (5q−22)/3, det M = 88−20q, q = 22/5 | Identical U and result | Both right. |
| 2, second path | U₂ with diagonal 2, −2, 3, (5q−22)/3, det M = 88−20q | Identical steps and result (R₁←R₁+R₂, and so on) | Both right. |
| 2, last part | 20q−88 | 20q−88 | Both right. |
| 3 | −8, 16, −1/2, −4, and the ±1 argument | Same | Both right. |
| 3, example | S = [[1,−2],[1,−1]] | S = [[0,−1],[1,0]] | Both satisfy S² = −I₂. |
| 4 | Four terms +15x, −5, −24x, +8, det N = 3−9x, x = 1/3, 24 terms, signs + and − | Identical | Both right. |

**Rubric arithmetic**
- Item totals: 4.5 + 5.0 + 4.75 + 5.75 = 20.
- Sign counts for the four orders are 0, 1, 1, 2 swaps, or 0, 1, 5, 6 inversions. These are correct.
- Ceilings recomputed:
  - `prop-sum`: 20 − 3.5 + 0.25 = 16.75.
  - `elim-value`: 20 − 3.5 + 0.25 = 16.75.
  - `prod-product` plus `prod-inverse`: 20 − 3.75 + 0.5 = 16.75.
  - `big-value` plus `big-backward`: 20 − 4.25 + 0.5 = 16.25.
  - All four match the declared ceilings.

**Step texts against the task text**
- Every asked result has a step.
- The method requirements in items 2 and 4 are backed by zero rules (`elim-backward`, `big-backward`, `big-value`).
- I found no mismatch between task and rubric except the scaling point in section 3(a).

## 2. My grade

| Step | Points | Remark |
|---|---|---|
| `prop-split`, `prop-combination`, `prop-backward` | 0.25 × 3 = 0.75 | |
| `prop-sum` | 3.5 | Factors 1, decomposition 1, value 0.5, explanation 1. |
| `prop-exchange` | 0.25 | |
| `elim-reduce` | 0.5 | |
| `elim-value` | 3.0 | Two evaluations at 1.25 each. Comparison 0.5 of 1: I gave the signs and products but did not say that only the second diagonal entry differs. A lenient grader gives 1. |
| `elim-backward` | 0.5 | |
| `elim-second` | 0.25 | |
| `elim-ops` | 0.25 | |
| `prod-product` + `prod-inverse` | 2.25 + 1.5 = 3.75 | |
| `prod-columns` | 0.25 | |
| `prod-square` | 0.5 | |
| `prod-orthogonal` | 0.25 | |
| `big-terms`, `big-signs` | 0.75 + 0.5 | |
| `big-value`, `big-backward`, `big-count` | 3.75 + 0.5 + 0.25 | |

Sum: item 1 = 4.5, item 2 = 4.5, item 3 = 4.75, item 4 = 5.75, total **19.5 of 20**. A lenient grader gives 20. A learner who followed the path and worked as I did **passes**.

## 3. Fair grading

### (a) Alternative methods

**1. Multilinear route for det(A+W).** Expanding all three rows into 8 terms, four with r₂ at 4 each and four with w at −3 each, gives 4.
- The text accepts "gleichwertige multilineare Entwicklung" and splits the points "entsprechend".
- Ledger: `prop-sum` 3.5 if the grader maps the four equal terms to the factor-4 point. The total is then 20.
- How exactly the 1 / 1 / 0.5 / 1 split maps onto this route is not stated. See the finding on `prop-sum`.

**2. Different pivot choice.**
- A first path with R₁↔R₃ and a second swap R₂↔R₃ gives diagonal 4, 2, −3/2, (5q−22)/3. The product is 88−20q with two swaps, so the sign is +.
- Ledger: `elim-reduce` 0.5, `elim-value` 3.5, `elim-backward` 0.5, `elim-second` 0.25, `elim-ops` 0.25 = 5.0, so the script totals 20.
- The text covers this: "entsprechender Vergleich der eigenen Produkte".

**3. Item 3 and item 4 variants.** Computing det(A⁻¹Bᵀ) as det Bᵀ/det A, the product-rule route for the permuted rows, and inversion counting for the signs are all explicitly accepted.

**4. Second path with compensated scaling.** This one is a problem.
- The learner scales a row by s and divides by s at the end.
- Task item 2 says "mit unveränderter Determinante". `elim-value` mentions "Skalierungsfaktoren" and `elim-second` says "insgesamt erhalten".
- A grader can read these differently. The swing is at most 0.25 (`elim-second`), with no pass-mark consequence.

### (b) Small errors

A single slip costs ≤ 0.5 in its own step, and consequences are carried at full value.

| Slip | Ledger | Total |
|---|---|---|
| `prop-sum`: "2·2·1 = 2" | `prop-sum` value step 0.5 → 0; all else full | 19.5 |
| First path: R₃−2R₁ written as (0,0,3,−4) | `elim-value` −0.5, so first det M = 80−16q. `elim-backward` (q = 5) and `elim-ops` take the own value and stay full. The sign comparison is still possible on own products. | 19.5 |
| `prod-product`: (−2)² = −4, giving −16 | −0.5 | 19.5 |
| `big-value`: 2·3·x·4 = 20x | That term loses 0.5. Grouping gives 3−5x at full value, and x = 3/5 at full value. | 19.5 |

**Large swing.** A wrong det(A⁻¹Bᵀ) = 4·(−2) = −8 with no reciprocal anywhere is the rubric's own example of a "fachlicher Irrtum".
- The shared cap then applies. `prod-product` ≤ 0.25 and `prod-inverse` ≤ 0.25, so the group gets 0.5.
- That also strips the correct det(AᵀB²), which is worth 2.
- The total is 20 − 3.75 + 0.5 = 16.75, which fails.
- The same surface error as a true slip, where the reciprocal 1/4 is stated elsewhere, would cost ≤ 0.5 and pass at 19.5. See the finding on `prod-inverse`.

### (c) Omission of an indispensable performance

**`row-linearity-sum`**
- Script X1 writes the bare value 4, "4 ≠ 1" and a general sentence about one-row linearity. It has no factor-4 link.
- Ledger: `prop-sum` 0.25 (the cap), the other four item-1 steps 1.0, item 2 = 5.0, item 3 = 4.75, item 4 = 5.75. Total 1.25 + 15.5 = **16.75**, which equals the declared ceiling.
- The cited evidence does not establish the core, because the cap names the isolated factor-pulling and the bare value.
- Which isolated piece actually earns the 0.25 is not stated.

**`pivot-determinant`**
- Script X2 has the first path fully evaluated and U₂ shown with its justification, but no evaluation and no comparison.
- Ledger: `elim-reduce` 0.5, `elim-value` 0.25 (the single-path cap), `elim-backward` 0.5, `elim-second` 0.25, `elim-ops` 0.25 = 1.75. Total 1.75 + 15 = **16.75**, which equals the declared ceiling.
- A script with no second path at all gets 16.5.
- A script with no evaluation at all can still earn `elim-backward` by reading the zero off the last diagonal entry, and a bare 20q−88 earns `elim-ops`, so it also stays ≤ 16.75.

**`product-and-transpose-rules`**
- Script X3 has det AB = −8 (0.25), the isolated det A⁻¹ = 1/4 (0.25), and bare 16 and −1/2. The "det Aᵀ = det A" mentioned under `prod-columns` and the Q computation do not lift the cap.
- Ledger: group 0.5, plus 0.25 + 0.5 + 0.25 from the other item-3 steps (`prod-columns`, `prod-square`, `prod-orthogonal`). Item 3 = 1.5, and the total is 4.5 + 5 + 1.5 + 5.75 = **16.75**, which equals the declared ceiling.

**`signed-leibniz-expansion`**
- Script X4 has the table of four orders, signs and products, but no det N and no x.
- Ledger: `big-terms` 0.75, `big-signs` 0.5, `big-count` 0.25, `big-value` 0.5 (list only), `big-backward` 0 = 2.0. Total 14.25 + 2.0 = **16.25**, which equals the declared ceiling.
- Adding the bare result turns the same table into full credit, because the text accepts a table with signs plus the result. The cited partial evidence therefore sits close to the omitted core. The omitted piece is the final summation and solving step.

**Does every goal have an indispensable performance?** Yes, one for each of the four goals. All four ceilings are correct and attainable, with no overstatement.

**Passing around other omissions.** A script can pass while omitting the whole second half of item 3 (up to 1.0 point), or the column orders, sign parity and count of item 4 (1.5 points).

## 4. Gaps again

- My first gap list stands, and the rubric accepts exactly those bridgings.
  - Doubling two rows in A+W: `prop-sum` states it explicitly.
  - Adding versus subtracting a row multiple: covered by `elim-ops`.
  - A symbolic multiplier (q−2)/3: used in the model solution.
  - The −I₂ analogue: `prod-square` accepts any S.
- New from Part B: the **inversion count** ("falsch geordnete Spaltenpaare") appears in the model solution, `big-signs` and `big-count`. The path teaches parity only through swap counts.
  - It is only an accepted alternative. The taught swap count is sufficient, so there is no blocking gap.
- `prod-columns` also accepts a Leibniz-sign argument. The path does not teach that composing a permutation with a transposition flips parity. This is again an alternative only.
- Nothing in the rubric needs the cofactor goal, since cofactors are excluded.
- Everything else (rule 8, orthogonal Q via permutation matrices, product rule) is in the goals or the prior-knowledge list. The "closing task only" goals are needed only for the permutation-matrix orthogonality in item 3, which the listed goal on permutation matrices already supports.

## 5. Cards

- **Card 1** is correct and consistent with the path.
- **Card 2** is correct. The scaling sentence matches the goal text.
- **Card 3** is correct, and its front states the invertibility condition.
- **Shared Leibniz and cofactor card**
  - The content is correct. The n! products, the permutation-matrix signs and the formula C_ij = (−1)^{i+j} det M_ij are all right.
  - The release condition (pass on both the Leibniz goal of this block and the additional cofactor goal) is stated, and the card is not shown early.
  - The consequence is that no in-block card is available for goal 4. See the card finding.

## Findings

- **listed (E)** · step `prop-sum` · For a multilinear 8-term expansion the split 1 / 1 / 0.5 / 1 is only said to apply "entsprechend", and the cap says "höchstens 0,25" without naming which isolated piece earns it. · Reason for the label: a careful grader maps the four equal terms to the factor-4 point and gives the full 3.5, so no wrong result follows. The only open question is a 0.25 allocation, which cannot move any script across 17.
- **listed (E)** · steps `elim-second` and `elim-value` against task item 2 · The task demands a second triangular form "mit unveränderter Determinante", while the step texts allow "Skalierungsfaktoren" and say "insgesamt erhalten". A second path with compensated scaling could be graded 0 or 0.25 on `elim-second`. · Reason for the label: the difference is at most 0.25, and everything else on the script is credited the same way under either reading, so the pass decision is unaffected.
- **listed (E)** · steps `prod-product` and `prod-inverse` (shared cap) · "Irrtum" versus slip is decided only by the phrase "fachlicher Irrtum". A script that writes det(A⁻¹Bᵀ) = 4·(−2) = −8 but states det A⁻¹ = 1/4 elsewhere would be 19.5 under the slip rule and 16.75 under the cap, and the cap also removes the correct det(AᵀB²) (2 points). · Reason for the label: the general principle "erkennbar richtiger fachlicher Kern" lets a careful grader separate the two cases by looking for the reciprocal, so the text does not force a wrong result. The collateral loss is explicit and deliberate.
- **note** · steps `big-terms`, `big-signs`, `big-count` · The Leibniz-specific work (column orders, swap parity, the sign questions of item 4) carries only 1.5 of 20 points. The performance guards only the summation and solving. A script with the correct signed four-term sum but no orders and no parity reasoning scores about 18.5–19 and passes. · Reason for the label: this concerns weighting and not a wrong result, because correct signed products are themselves evidence of the identification.
- **note** · steps `big-signs`, `big-count`, `prod-columns` · Inversion counting and the Leibniz-based column-swap argument are used in the model solution and rubric but are not taught in the path. · Reason for the label: they are accepted alternatives only. The taught swap count suffices for full credit.
- **note** · cards · Goal 4 (Leibniz) has no card in the block, because its only card is the deferred shared card. The central goal-1 stumbling block (det(tA) = tⁿ det A, non-additivity of det) is on no card. · Reason for the label: a coverage wish. The three cards that exist are correct and consistent.

Verdict: confirmed

## Call 3 · English edition

# Audit

## Learning goals and goal-linked material

**Goal 1 (three defining properties).**
- The three properties, the consequences (equal rows, zero row, ±1 for permutations, the $t^n$ rule) and the $2\times2$ derivation to $ad-bc$ match.
- Example numbers match: $\det A=7$, row exchange $-7$, tripled row $21$, split $-3+10=7$, $\det 2A=28$, $\det(A+I)=14$.
- The permutation (2,4,1,3) is sorted by 3 exchanges in both editions, so $\det=-1$.
- The extra worked example matches. With first row $(2,-1)$, the determinants are 5 and 3, $u+tv$ gives $5+3t$ with root $-5/3$, and the sum matrix gives $2(5+3)=16$. I recomputed 16 directly.
- Image, comic panels, quick test ($\det 3M=72$, $\det P=-1$) and lecture segments agree.

**Goal 2 (elimination).**
- Rules 4–8 and the $\pm d_1\cdots d_n$ statement match, including the no-exchange route and the scaling note (divide by $s$).
- The worked examples match: $-24$ with pivots 3, 2, 4, and the singular $3\times3$ example with the zero row.
- Rows $(0,2,1),(2,0,1),(0,4,h)$: with a swap the diagonal is $2,2,h-2$, so $-4(h-2)$. Without a swap it is $2,-2,h-2$, giving the same value. I recomputed both, and both editions agree.
- Comic quick check: pivots 2, 3, 3 and $\det B=18$ in both editions.

**Goal 3 (product and transpose).**
- The proofs of rules 9 and 10 match.
- Example numbers match: $AB=\begin{bmatrix}6&4\\11&5\end{bmatrix}$, $-14$, $-7/2$, $-8$, and $\det Q=1$ for the rotation matrix.
- The $S^2=D$ discussion matches: $\det D=-4$ rules it out, and the $-4I_2$ example with rows $(0,-2),(2,0)$ works.
- Comic numbers match: $AC$ with $\det=-21$, $\det C^3=-27$, and $5\cdot9=45$.

**Goal 4 (big formula).**
- The formula and the six $3\times3$ terms match.
- Matrix $M$ gives $-120$, $-6$ and $-126$, with 22 vanishing terms, in both editions.
- Symbolic example: with rows $(t,2,0),(3,1,0),(0,0,-2)$ the contributions are $-2t$ and $+12$. They cancel at $t=6$ and the first vanishes at $t=0$, in both editions.
- Comic example $B$: $-6+40=34$. I recomputed it, and both editions agree.

**Big question, images, comics, lecture links.** The meaning and the timestamps are identical.

## Prior knowledge (full texts)

I compared all 20 goals plus the 12 task-only goals, including the numeric side examples:
- $c=2$ and $(7,0)$; $t=4$.
- $s=-2$; $(-12,13)$.
- Product $AB$ and $BA$ matrices; $-7$ in $E$; $U_1$.
- $PB=LU$ check (recomputed).
- Intersection direction $(1,-5,-3)$ and the sum $(2,2,2)$.
- $h=3$ and the lengths 6, 45, 51.
- $(-2,2,1)/3$ completion, where $9z^2=1$.
- $a=0$ subspace; $h=-1$ dependence; $t=-1/2$ basis extension; $h=6$ rank.

All match. Each goal's text is identical in content, and the task-only requirements are separately scoped in both editions.

## Closing task items

- **Item 1:** the same rows, $\det A=4$ and $\det W=-3$, and the same five sub-questions.
- **Item 2:** the same $M$ with parameter $q$, the same two elimination routes, the sign comparison, and the final $5\times$ row-4 and swap question.
- **Item 3:** the same asks: $\det AB$, $\det(A^{\mathrm T}B^2)$, $\det(A^{-1}B^{\mathrm T})$, the column reversal, $S^2=B$ versus $S^2=-I$ with an example, and $\det Q$ with one $Q$ per value.
- **Item 4:** the same $N$ with $x$, the Leibniz-only restriction, the block-rearrangement condition, the term list, the count, and the two corner signs.
- Grading paragraph: 0.5-point slip cap, follow-through rule and explicit-misconception rule all match.
- Practice links match (Section 5.1 problems 10, 18, 31, 32; Exam 2 Problem 3(a); Final Problem 7(a),(c)).

## Model solution and scoring (checked numerically)

- **Model solution:** values $-2$, $15$, $4-3t$, $t=4/3$, $4$ vs $1$, $12$, $-8$, $16$, $-1/2$, $-4$, $15x-5-24x+8=3-9x$, $x=1/3$, 24 terms, $+$ for $4\times4$, $-$ for $3\times3$ all match. I recomputed $U$ (last diagonal $(5q-22)/3$), $U_2$, $\det M=88-20q$ and $q=22/5$. Inversion counts 0, 1, 5, 6 are correct in both.
- **Scoring points** (the same in both editions):
  - prop-split, prop-combination, prop-backward: 0.25 each.
  - prop-sum: 3.5, split 1+1+0.5+1; 0.25 cap without the link.
  - prop-exchange: 0.25.
  - elim-reduce: 0.5.
  - elim-value: 3.5, split 1.25+1.25+1; 0.25 cap when a route is missing.
  - elim-backward: 0.5.
  - elim-second: 0.25.
  - elim-ops: 0.25.
  - prod-product: 2.25 (0.25+2).
  - prod-inverse: 1.5.
  - Shared cap: 0.5 in total, 0.25 per step.
  - prod-columns: 0.25.
  - prod-square: 0.5.
  - prod-orthogonal: 0.25.
  - big-terms: 0.75.
  - big-signs: 0.5.
  - big-value: 3.75 (4×0.75+0.75); 3 for the uncollected sum; 0.5 cap without a sum.
  - big-backward: 0.5, zero without the Leibniz sum.
  - big-count: 0.25.
- **Total:** the points sum to 20 in both editions: 4.5+5.0+4.75+5.75. The pass mark is 17 in both.
- **Partial-credit ceilings:**
  - Omitting prop-sum leaves 20−3.5+0.25=16.75.
  - Omitting elim-value leaves 16.75.
  - Omitting the product steps leaves 20−3.75+0.5=16.75.
  - Omitting big-value and big-backward leaves 20−4.25+0.5=16.25.
  - All four match in both editions.
- **Omitted performance, correct alternative, minor slip:** the treatment is the same in both editions. The 0.5 slip cap applies per step, equivalent routes earn the same credit, and the elim-backward and big-value restrictions on method are identical.

## Indispensable performances and cards

- All four performances list the same steps, partial points and ceilings in both editions.
- The three block cards (properties, elimination with the scaling note, $\det AB$ / $\det A^{-1}$ / $\det A^{\mathrm T}$ with $A$ invertible) match in content.
- The shared cofactor card matches, including $C_{ij}=(-1)^{i+j}\det M_{ij}$ and the required goals.

No difference in meaning, number, formula, condition, scoring, or card content was found.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:225475d4e0e6e322c0756823154aaa417cc8fac6cb3ed90b732ebbfc4103b01f`, priorKnowledgeSha256 `sha256:71e4483bfaa8e7cc01a1a7db387fe72cc07ef63079d9856bcb9fc3d91eb455f4`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
