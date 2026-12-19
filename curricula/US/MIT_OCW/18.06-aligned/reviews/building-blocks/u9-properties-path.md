# Reading of the path · Determinanten: Eigenschaften, Elimination und Leibniz-Formel

| | |
|---|---|
| Block | Determinanten: Eigenschaften, Elimination und Leibniz-Formel (`d59125b9-4788-55fd-9835-8b60fa0c25e4`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:474932b30dc9ec79ebb6282846d175bc65d6379a7782617d3b378747af76b817` |
| priorKnowledgeSha256 | `sha256:dda49cdb73aeff3f26ad3fecfdca6ff24108c2e26ca417ad38880add598081fb` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 22: Determinanten: Eigenschaften, Elimination und Leibniz-Formel

## 1. The path

**Big question:** how do three simple properties fix a determinant completely? The path answers it in two ways. First, every further rule (elimination, product, transpose) is derived from the three properties. Second, the Leibniz formula shows that the properties leave only the permutation terms, each with sign det P.

**Goal 1: the three properties.**
- **Teaches:** det I = 1, a row swap flips the sign, and linearity holds in one row at a time. Consequences are equal rows or a zero row giving 0, det P = ±1, det(tA) = tⁿ det A, and det(A+B) ≠ det A + det B in general. The 2×2 formula ad − bc is derived by splitting the rows.
- **Carried by:** the numeric example A = [[3,1],[2,3]]. It covers the swap (−7), tripling a row (21), splitting row 1 (−3 + 10 = 7), 2A (28), and A+I (14). Further examples are the 4×4 permutation (2,4,1,3) with three swaps, and the "5 + 3t" row-combination example.
- **Afterwards the learner can:** combine rows linearly, solve for the t that gives 0, tell whole-matrix from single-row operations, and read off the sign of a permutation by counting swaps.
- **Is the general step explicit?**
  - Yes for linearity, which is stated as a rule and shown with numbers.
  - Yes for scaling (tⁿ) and for permutations.
  - Only partly for the step from numeric 2×2 rows to symbolic rows in a 3×3 matrix (r₁, r₂, w, r₃). It is implicit, since the rules are stated for n×n.
  - Whole-matrix addition is shown only for one shared row (factor 2), not for two shared rows.
- **Weak point:** the parity of swap counts is asserted, not proved (it is delegated to a lecture segment).

**Goal 2: elimination.**
- **Teaches:** rules 4–8. Subtracting a row multiple leaves det unchanged, a triangular det is the product of the diagonal, and det A = 0 exactly when A is singular. The method is det A = ± d₁⋯dₙ.
- **Carried by:** the 3×3 example with one swap (−24), a singular 3×3 example, and the parametric example with h, done once with a swap and once without (R₁←R₁+R₂). It also covers the correction for scaling a row.
- **Afterwards the learner can:** compute a determinant from pivots with the correct sign, decide invertibility, and find the parameter value that kills a pivot. The general step is explicit.
- **Order:** helps, because it uses only goal 1. The h example is a close preview of closing item 2, but it is 3×3 with integer multipliers.

**Goal 3: product and transpose.**
- **Teaches:** det AB = det A · det B and det Aᵀ = det A. From these come det A⁻¹ = 1/det A, det Aᵏ = (det A)ᵏ, the column rules, (det Q)² = 1 for QᵀQ = I, and the "S² = D" existence argument.
- **Carried by:** the numeric A, B example (−14 = 7·(−2)), and the examples D = diag(−1,4) and −4I₂ with an explicit S.
- **Afterwards the learner can:** evaluate determinants of expressions in A and B without entries, use column swaps, and make sign arguments.
- **Is the general step explicit?** Yes. The proofs are sketched but are not needed for application.
- **Order:** needs goal 2 (rules 7 and 8) and PA = LU, both available.

**Goal 4: Leibniz formula.**
- **Teaches:** det A = Σ det P · a₁α⋯aₙω, with n! terms. The Sarrus diagonal rule works only for 3×3.
- **Carried by:** the 4×4 matrix M with zeros. Forced column choices leave 2 of 24 terms, with signs by swap counting, giving −126. Also carried by the symbolic 3×3 example with t, which separates a "symbolic contribution" from its value after substitution.
- **Afterwards the learner can:** list the surviving permutation terms with signs and evaluate or parametrize them. The general step is explicit.
- **Order:** it needs only goal 1, so it could come right after goal 1. Placing it last is harmless.
- **Sign of an anti-diagonal product:** the 3×3 sign can be read off the displayed formula (−a₁₃a₂₂a₃₁). The 4×4 reversal must be computed by the taught swap counting.

**Overall:** the order 1 → 2 → 3 → 4 works. The uniqueness claim ("the three properties determine det") is used in goal 3 and is only implicitly justified by goals 2 and 4. Existence rests on the asserted parity statement. Neither is needed to solve the task.

## 2. My solution

### Task 1

Given det A = det(r₁,r₂,r₃) = 4 and det W = det(r₁,w,r₃) = −3. Rows 1 and 3 stay fixed, so linearity in row 2 applies.

- **(r₁, r₂+2w, r₃):** 4 + 2·(−3) = **−2**.
- **(r₁, 3r₂−w, r₃):** 3·4 − (−3) = 12 + 3 = **15**.
- **Zero determinant:** det(r₁, r₂+tw, r₃) = 4 − 3t = 0, so **t = 4/3**.
- **A+W:** its rows are 2r₁, r₂+w, 2r₃. Pull the factor 2 out of row 1 and out of row 3. Then det(A+W) = 2·2·det(r₁, r₂+w, r₃) = 4·(4 − 3) = **4**. But det A + det W = 4 − 3 = 1. The two differ because linearity holds for one row at a time while the other rows stay fixed. Here two rows change at once, so the factor 4 appears.
- **(r₃, r₁, 3r₂):** pull out 3 from row 3, which gives 3·det(r₃,r₁,r₂). Swap rows 1 and 2 to get (r₁,r₃,r₂), then swap rows 2 and 3 to get (r₁,r₂,r₃). That is two swaps, so the sign is +. The value is 3·4 = **12**.

### Task 2

M has rows (0,2,1,1), (2,1,0,3), (4,2,3,1), (2,5,q,1).

**Way 1, with a swap.**

| Step | Result | Effect on det |
|---|---|---|
| R₁↔R₂ | rows (2,1,0,3), (0,2,1,1), (4,2,3,1), (2,5,q,1) | × (−1) |
| R₃ − 2R₁ | (0,0,3,−5) | none |
| R₄ − R₁ | (0,4,q,−2) | none |
| R₄ − 2R₂ | (0,0,q−2,−4) | none |
| R₄ − ((q−2)/3)·R₃ | last entry −4 + 5(q−2)/3 = (5q−22)/3 | none |

- **Triangular form:** U₁ has rows (2,1,0,3), (0,2,1,1), (0,0,3,−5), (0,0,0,(5q−22)/3).
- **Pivots:** 2, 2, 3, (5q−22)/3. Their product is 4(5q−22).
- **Result:** det M = −4(5q−22) = **88 − 20q**.
- **Zero:** det M = 0 exactly when q = **22/5**.
- **Why singular there:** the fourth pivot is 0, so row 4 of U₁ is a zero row. That leaves only 3 pivots, so M is singular (rule 8). For every other q there are 4 nonzero pivots, so M is invertible.
- **Check:** at q = 0, cofactor expansion along column 3 gives 40 + 48 = 88, which matches.

**Way 2, without a swap.**

| Step | Result | Effect on det |
|---|---|---|
| R₁←R₁+R₂ | (2,3,1,4) | none |
| R₂−R₁ | (0,−2,−1,−1) | none |
| R₃−2R₁ | (0,−4,1,−7) | none |
| R₄−R₁ | (0,2,q−1,−3) | none |
| R₃−2R₂ | (0,0,3,−5) | none |
| R₄+R₂ | (0,0,q−2,−4) | none |
| R₄−((q−2)/3)R₃ | (0,0,0,(5q−22)/3) | none |

- **Triangular form:** U₂ has rows (2,3,1,4), (0,−2,−1,−1), (0,0,3,−5), (0,0,0,(5q−22)/3).
- **Why the diagonal product is det M directly:** only row additions and subtractions were used, so det is unchanged. For a triangular matrix det is the product of the diagonal (rule 7).
- **Result:** det M = 2·(−2)·3·(5q−22)/3 = −4(5q−22), the same value.

**Comparison.**
- **Rows 3 and 4:** they are identical in U₁ and U₂.
- **Row 2:** it is the negative in U₂, so the pivot 2 becomes −2.
- **Row 1:** it differs, because of the extra R₁+R₂.
- **Signs:** det U₁ = +4(5q−22), and one swap gives det M = −det U₁. det U₂ = −4(5q−22) = det M, with no sign correction. The sign flip from the swap in way 1 appears in way 2 as the negative second pivot.

**Last part.** Adding 5·(row 1) to row 4 does not change det. Swapping rows 2 and 3 multiplies it by −1. So the new matrix has det = −det M = **20q − 88** = 4(5q−22).

### Task 3

Given det A = 4 and det B = −2. A is invertible because det A ≠ 0.

- **det AB** = 4·(−2) = **−8**.
- **det(AᵀB²)** = det A · (det B)² = 4·4 = **16**.
- **det(A⁻¹Bᵀ)** = (1/4)·(−2) = **−1/2**.
- **Columns of A reversed:** this is one swap, columns 1 and 3. Since det Aᵀ = det A, the column rules apply, so det = **−4**. Equivalently det(AP) = det A · det P = 4·(−1), with P the permutation matrix that swaps columns 1 and 3.
- **No real 3×3 S with S² = B:** det(S²) = (det S)² ≥ 0 for real S, but det B = −2 < 0.
- **Why this does not exclude S² = −I₂:** det(−I₂) = (−1)²·1 = +1 > 0, so (det S)² = 1 is possible.
- **Example:** S has rows (0,−1), (1,0). Then S² has rows (0·0 + (−1)·1, 0) = (−1,0) and (0,−1), so S² = −I₂. Also det S = 1.
- **Orthogonal Q (QᵀQ = I):** (det Q)² = det Qᵀ · det Q = det I = 1, so det Q = **±1**.
  - **+1:** Q = I₃.
  - **−1:** Q with rows (0,0,1), (0,1,0), (1,0,0), which is a permutation matrix with one swap. It is orthogonal because Pᵀ = P⁻¹. Alternatively Q = diag(1,1,−1).

### Task 4

N has rows (5,0,0,2), (0,3,1,0), (0,1,x,0), (4,0,0,1).

Rows 1 and 4 may only use columns {1,4}. Rows 2 and 3 may only use columns {2,3}. That gives 2 × 2 = 4 surviving terms.

| Column order | Product | Swaps | Sign | Term |
|---|---|---|---|---|
| (1,2,3,4) | 5·3·x·1 | 0 | + | 15x |
| (1,3,2,4) | 5·1·1·1 | 1 | − | −5 |
| (4,2,3,1) | 2·3·x·4 | 1 | − | −24x |
| (4,3,2,1) | 2·1·1·4 | 2 | + | +8 |

The other 20 terms each contain a zero entry as a factor.

- **Determinant:** det N = 15x − 5 − 24x + 8 = **−9x + 3**.
- **Zero:** det N = 0 for **x = 1/3**.
- **Number of terms:** 4! = **24**.
- **Product 2·1·1·4:** this is a₁₄a₂₃a₃₂a₄₁, with column order (4,3,2,1). Two swaps (1↔4, 2↔3) reach (1,2,3,4), so det P = +1 and the sign is **+**. It is the term +8 above.
- **3×3 anti-diagonal a₁₃a₂₂a₃₁:** the order is (3,2,1), which needs one swap (1↔3). So det P = −1 and the sign is **−**, as in the displayed 3×3 formula.

**Method note.** I used only the Leibniz formula, as the task requires. The block structure gives the same value, (5·1 − 2·4)(3x − 1) = −3(3x−1) = −9x + 3. I used that only as a check, and it is not a path method.

## 3. Gaps

I found **no blocking gap**. The learner needs nothing beyond the block, the listed prior knowledge, and school mathematics. The items below are minor, and a learner can probably bridge each one.

1. **Task 1, det(A+W).** Two rows (1 and 3) are doubled at once. The path shows only one shared row (the "2(5+3)" example). The learner must apply 3(a) twice, or reason from tⁿ row by row. **Minor.**
2. **Task 1, abstract rows.** The learner works with symbolic rows r₁, r₂, w, r₃ in a 3×3 matrix. The path examples are numeric 2×2. The rules are stated for general n×n, so the bridge is short. **Minor.**
3. **Task 2, size and symbolic multiplier.** The task is 4×4, and the multiplier (q−2)/3 and the pivot (5q−22)/3 are fractions in q. The path's only parametric elimination is 3×3 with integer multipliers. The extra work is school algebra. **Minor.**
4. **Task 2 and Task 4, sign of a permutation of four entries.** The path never works out a sign for a reversal, only for (2,4,1,3), (2,1,3,4), and (4,1,2,3). The swap-counting method is taught and sufficient. **Minor.**
5. **Task 3, S² = B.** The learner needs that det S is a real number and that a real square is ≥ 0. This is school mathematics. **Minor, effectively none.**
6. **Not needed for the task, but present in the text.** The parity of swap counts, and uniqueness and existence of det, are asserted and not proved in the path. No closing item depends on them.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 22, part B: official solution, rubric and cards

## 1. Comparison with the official solution

| Item | Official | My first solution | Verdict |
|---|---|---|---|
| T1 values | −2, 15, t = 4/3, 4 versus 1, 12 | identical | both right |
| T1 why the sum differs | "three rows change" | "two rows change at once, factor 4" | both mathematically fine, see finding on `prop-sum` |
| T2 way 1 | U with diagonal 2, 2, 3, (5q−22)/3; det M = 88−20q; q = 22/5 | identical U and result | both right |
| T2 way 2 | U₂ with diagonal 2, −2, 3, (5q−22)/3; same value | identical rows | both right |
| T2 last part | 20q−88 | identical | both right |
| T3 values | −8, 16, −1/2, −4, (det S)² = −2 | identical | both right |
| T3 examples | S = [[1,−2],[1,−1]], Q = I and a swap permutation | S = [[0,−1],[1,0]], Q = I₃ and anti-diagonal P (or diag(1,1,−1)) | different, all valid (I re-multiplied both S) |
| T4 | four terms, det N = 3−9x, x = 1/3, 24 terms, signs + and − | identical | both right |

I recomputed the 4×4 elimination, both triangular forms, and the block value for N: (5·1−2·4)(3x−1) = 3−9x. I found no mathematical error in the official solution, the scoring steps or the task text. The points add up to 20 (4.5 + 5 + 4.75 + 5.75).

Wording issues in part B:
- **`prop-sum`:** "drei Zeilen ändern sich" is imprecise. A and W differ only in row 2. The factor 4 arises because the two shared rows 1 and 3 are doubled.
- **`prop-combination`:** the sentence "Ein Fehler bei der Zerlegung der ersten Matrix darf nur weitergeführt werden, wenn …" does not say what is allowed.
- **Model solution, task 2:** "Nach Division durch das Pivot 3 ziehst du …" can be read as scaling a row, which would change det by goal 2's own rule. It means forming the multiplier (q−2)/3.
- **`big-terms`:** the model solution and this step both end with "Bei x=0 verschwinden …". Nothing in the task asks for it.

## 2. Grade of my first solution

| Step | Points | Remark |
|---|---|---|
| prop-split / combination / backward | 0.75 of 0.75 | |
| prop-sum | 3.5 of 3.5 | A fair reading accepts "two shared rows doubled". A literal grader could dock 0.5 for "two" instead of "three". |
| prop-exchange | 0.25 | |
| elim-reduce, elim-value, elim-backward, elim-second, elim-ops | 5.0 of 5.0 | I stated the sign of det U₁ and det U₂ and the back-computation to the same value. |
| prod-product, prod-inverse | 3.75 | The line "(1/4)·(−2)" does not name the rules. The step allows referring to rules, so I count it full. |
| prod-columns, prod-square, prod-orthogonal | 1.0 | |
| big-terms, big-signs, big-value, big-backward, big-count | 5.75 | |

**Total: 20 of 20 on a fair reading, 19.5 at worst. Pass mark 17: yes.** A learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Other correct methods.**
- **Accepted:** other swaps or pivot orders, extra scaling, full multilinear expansion in T1, the product rule for the cyclic permutation, and the block grouping of the Leibniz terms in T4.
- **Risk 1:** reading the 3×3 sign "−a₁₃a₂₂a₃₁" off the printed formula might be judged "no justification". `big-count` names only swap counts and misordered pairs.
- **Risk 2:** the "drei Zeilen" wording (see section 1).
- **Excluded correctly:** elimination and cofactors for T4, and a q taken from a determinant not obtained from U.

**(b) Small errors.** A single slip costs at most 0.5, once, with no follow-on loss. All "own value" steps are scored with the learner's own number. This is fair. The large steps (3.5, 3.5, 3.75) have no sub-allocation, so partial credit for a missing term or one wrong triangular form is left to the grader.

**(c) Indispensable performances.**
- **Ceilings:** I checked all four ceilings. Omitting `prop-sum`, `elim-value`, `prod-product` plus `prod-inverse`, or `big-value` leaves at most 16.75, so the script fails.
- **Coverage:** every goal has such a performance: goal 1 `prop-sum`, goal 2 `elim-value`, goal 3 the product and transpose steps, goal 4 `big-value`.
- **Margin:** it is only 0.25 below the pass mark. Any discretionary extra credit on an omitted performance would let a script pass.
- **Skippable parts:** the invertibility explanation (0.5), the S² argument (0.5), orthogonal Q (0.25) and the column swap (0.25) can be left out while still passing.

## 4. Gaps again

- **Gaps 1–3 of my first list:** unchanged and minor. The doubled rows follow from 3(a) applied twice, the symbolic rows follow from rules stated for n×n, and the 4×4 symbolic elimination is rule 5 plus school algebra.
- **Gap 4 (sign of a reversal permutation):** resolved. The official solution uses two swaps (rows 1↔4 and 2↔3), which the path teaches.
- **Gap 6 (parity of swap counts asserted, not proved):** unchanged, and no task item needs it.
- **New, from part B:** counting misordered column pairs is accepted but never taught. The swap route is taught, so this is harmless. Card 4 uses cofactor expansion, which this path does not teach.
- Nothing else in part B goes beyond the path or the listed prior knowledge.

## 5. Cards

- **Cards 1–3:** correct and consistent with the path.
  - Card 2 matches goal 2, including the scaling correction.
  - Card 3's invertibility condition is right.
- **Card 4:** the Leibniz half is correct. The second half asks for cofactor expansion with C_ij and M_ij. No goal here teaches it, and the closing task excludes it. The card also mixes two topics.
- **Missing:** no card covers det(tA) = tⁿ det A, det(A+B) ≠ det A + det B, or equal and zero rows. These are goal 1's stumbling block and drive task item 1.

## Findings

- **fix** · `prop-sum` · "drei Zeilen ändern sich" is imprecise: A and W differ only in row 2, and the factor 4 comes from the shared rows 1 and 3 being doubled. A correct explanation of that kind could be docked by a literal grader.
- **fix** · general (`elim-value`, `big-value`, `prop-sum`) · The three steps worth 3.5, 3.5 and 3.75 points have no stated sub-allocation. Partial credit for a missing term or one wrong triangular form is discretionary, yet pass or fail depends on it: the slack is 3 points, and the ceilings sit only 0.25 below the pass mark.
- **fix** · `prop-combination` · The sentence on continuing an earlier decomposition error is unclear, so graders cannot tell what it permits.
- **fix** · card 4 · It asks for cofactor expansion along row i. This block neither teaches nor tests it, and the closing task excludes it. It also mixes two topics on one card.
- **note** · task 2, model solution · "Nach Division durch das Pivot 3" can be read as row scaling, which would change the determinant. Say "Multiplikator (q−2)/3 bilden".
- **note** · `big-signs` / `big-count` · Counting misordered column pairs is accepted but never taught. The taught swap counting suffices, and the alternative is harmless.
- **note** · `big-count` · It does not say whether reading the 3×3 sign from the printed formula in goal 4 counts as a justification.
- **note** · `big-terms` · The sentence about x = 0 is not asked for and carries no point.
- **note** · `prop-split` · The global grading rules are embedded in this one step's text instead of being stated separately.
- **note** · general · The pass mark lets a script skip the invertibility explanation, the S² argument, orthogonal Q and the column swap. These are secondary performances, so raise demand there if needed.
- **note** · cards · No card for det(tA) = tⁿ det A, det(A+B) ≠ det A + det B, or equal and zero rows.
- **note** · goal "Die drei definierenden Eigenschaften der Determinante anwenden" · The parity of swap counts is asserted and left to the lecture. No closing item depends on it.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item: goal texts and examples, goal images, the four idea comics, lecture segments (links and timestamps), the closing task, practice links, the model solution, all 20 scoring steps, the four indispensable performances and the four cards. The scoring steps match in points and criteria. The pass mark is 17 of 20 in both. The ceilings are 16.75 in both, and the partial points are 0.25/0.25/0.5/0.5 in both. All formulas, numbers and conditions match, including:

- the determinants 7, −7, 21, 28, 14, −24, 18, −126, 34, −14, −21, −7/2, 5+3t, 16 and the pivots 2, −2, 3 and (5q−22)/3;
- the results 88−20q, 20q−88, q=22/5, 3−9x, x=1/3, 4!=24, the signs +/− for (4,3,2,1) and (3,2,1), t=4/3, and the values −2, 15, 4 and 12;
- the matrices S=[[1,−2],[1,−1]] and the rows (0,−2),(2,0), and the symbolic example with its contributions −2t and 12.

English edition: equivalent
