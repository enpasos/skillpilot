# Reading of the path · Orthonormale Richtungen

| | |
|---|---|
| Block | Orthonormale Richtungen (`45b97b20-336d-5408-9eac-12f3017d9a6b`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:7549306b12fe21e3c671d4f5be02e063aac70c031065327a17016b040b3b67b1` |
| priorKnowledgeSha256 | `sha256:b3267013b82e6bb4c178b94f5eda7155a5e199281366e2a52f313d40929ad9cb` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 20, "Orthonormale Richtungen"

## 1. The path

**Big question:** which directions make projecting easy? The block's answer is orthonormal ones, because they make Q^T Q = I.

**Goal 1: orthonormal columns and orthogonal matrices**
- **What it teaches:** recognising orthonormal vectors, and Q^T Q = I for any m×n Q with orthonormal columns.
  - Orthonormal columns are independent, and coefficients come from dot products: v = Σ c_i q_i gives c_i = q_i^T v.
  - Q preserves length.
  - For square Q (an orthogonal matrix), Q^T = Q^{-1} and QQ^T = I, so Qx = b is solved by x = Q^T b.
  - For a tall Q, QQ^T has rank n < m, so it is not I.
- **Carrying examples:**
  - Entry (i,j) of Q^T Q is q_i^T q_j (row times column). This is the general argument and it is explicit.
  - The 4×2 example with 1/5(1,2,2,4) and 1/5(2,−1,4,−2) is checked by hand.
  - The 3×3 matrix with entries over 7 is solved by x = Q^T b, with a length check.
  - The rank argument (≤ n because the columns are combinations of Q's columns, ≥ n because QQ^TQ = Q) is explicit.
- **Completing a column:** the last paragraph completes two orthonormal columns to a third.
  - It sets up two orthogonality equations, solves them by substitution, and applies the norm condition, which gives exactly ±.
  - The step from the example to a general method is not stated as a recipe ("two dot-product equations, one free parameter, then normalise"). The example makes it clear enough.
  - The elimination behind "Daraus folgen y=2z und x=−2z" is not shown, but the learner has elimination from prior knowledge.
- **After this goal the learner can:** do every part of closing-task item 1.

**Goal 2: projecting with orthonormal or orthogonal columns**
- **What it teaches:** x̂ = Q^T b, p = Σ (q_i^T b) q_i, and P = QQ^T = Σ q_i q_i^T with P² = P.
  - Orthogonal but not normalised columns give x̂_i = a_i^T b / a_i^T a_i.
  - Shifting times to T = t − t̄ makes the ones column and the T column orthogonal. Then c is the mean of the b_i and d = ΣT_i b_i / ΣT_i².
  - The closing paragraph adds ‖p‖² = Σ w_i², finding column 1 of P by projecting e_1, the rescaling rule, and invariance under data orthogonal to all columns.
- **Carrying examples:**
  - The 4×2 projection of b = (5,0,5,0), including the error check.
  - The line fit for (−1,3,5,5) at times 0,1,2,5, with t̄ = 2.
  - Both are almost isomorphic to closing-task item 2 and are explicit.
- **Order:** goal 1 before goal 2 is right, and the prior projection and least-squares goals are properly listed.
- **After this goal the learner can:** do every part of item 2.

**Overall:** the order helps. The two worked examples mirror the task very closely. The goal 2 text is dense, and the e_1 / column-of-P method gets only one sentence plus a rational example. The task has irrational entries (√26).

## 2. My solution

### Item 1

**Completing Q.**
- Column 1 is q1 = (1,4,8)/9, with ‖q1‖² = (1+16+64)/81 = 1.
- Column 2 is q2 = (8,−4,1)/9, with ‖q2‖² = (64+16+1)/81 = 1.
- q1·q2 = (8−16+8)/81 = 0.
- For the third column (a,b,c) I need a+4b+8c = 0 and 8a−4b+c = 0.
  - Adding the equations gives 9a+9c = 0, so c = −a.
  - Then a+4b−8a = 0, so b = 7a/4.
  - The norm condition gives a²+b²+c² = 81, so a²(1+49/16+1) = a²·81/16 = 81, hence a² = 16 and a = ±4.
- **Solutions:** (a,b,c) = (4,7,−4) or (−4,−7,4).
- Check for the first: 4+28−32 = 0, 32−28−4 = 0, 16+49+16 = 81.

**Solving Qx = (2,2,1) with a = 4.** Q is square with orthonormal columns, so x = Q^T b, i.e. x_i = q_i·b.
- x₁ = (2+8+8)/9 = 2.
- x₂ = (16−8+1)/9 = 1.
- x₃ = (8+14−4)/9 = 2.
- So x = (2,1,2).
- Check by Qx: row 1 gives (2+8+8)/9 = 2, row 2 gives (8−4+14)/9 = 2, row 3 gives (16+1−8)/9 = 1. ✓
- ‖x‖² = 4+1+4 = 9 and ‖(2,2,1)‖² = 4+4+1 = 9, so both have length 3. ✓

**‖Qy‖ = ‖y‖.** ‖Qy‖² = y^T Q^T Q y = y^T I y = ‖y‖², because Q^T Q = I (the columns of Q are orthonormal). This holds for every y in R³.

**w₃.**
- w₃ = q₃^T v with v = (0,1,1) and q₃ = (4,7,−4)/9, so w₃ = (7−4)/9 = 1/3.
- Reason: q₃^T v = w₁ q₃^T q₁ + w₂ q₃^T q₂ + w₃ q₃^T q₃, and q₃^T q₁ = q₃^T q₂ = 0 while q₃^T q₃ = 1. So q₁ and q₂ contribute nothing.
- Control: w₁ = (4+8)/9 = 4/3 and w₂ = (−4+1)/9 = −1/3. Then (1/27)[4(1,4,8) − (8,−4,1) + (4,7,−4)] = (0,27,27)/27 = (0,1,1). ✓
- The task says "dieses Q" without saying which of the two matrices. I used a > 0. For a < 0 the answer would be w₃ = −1/3.

**Q₂.**
- Q₂^T Q₂ = [[1,0],[0,1]] = I₂ (the entries are ‖q₁‖², q₁·q₂, q₂·q₁, ‖q₂‖²).
- Q₂Q₂^T is 3×3. Its columns are combinations of the two columns of Q₂, so its rank is ≤ 2 < 3. (Rank = 2 exactly, since (Q₂Q₂^T)Q₂ = Q₂ has rank 2.)
- I₃ has rank 3, so Q₂Q₂^T ≠ I₃.

### Item 2

**Setup.** t = (1,3,4,8), t̄ = 16/4 = 4, T = (−3,−1,0,4), b = (2,1,4,5).

**Orthogonality.** 1^T T = −3−1+0+4 = 0, because the shifted times sum to 0 by construction (T_i = t_i − t̄).

**Line.** The columns are orthogonal and nonzero, so x̂_i = a_i^T b / a_i^T a_i.
- c = (2+1+4+5)/4 = 3, which is the mean of b.
- d = (−6−1+0+20)/(9+1+0+16) = 13/26 = 1/2.
- So b = 3 + (t−4)/2 = 1 + t/2, which is the given line. ✓

**Orthonormal columns.**
- ‖1‖ = 2, so q₁ = (1,1,1,1)/2.
- ‖T‖² = 26, so q₂ = (−3,−1,0,4)/√26.

**Projection p.**
- q₁^T b = 12/2 = 6.
- q₂^T b = 13/√26 = √26/2 ≈ 2.55.
- p = 6q₁ + (√26/2)q₂ = (3,3,3,3) + T/2 = (1.5, 2.5, 3, 5).
- The line 1 + t/2 at t = 1, 3, 4, 8 gives 1.5, 2.5, 3, 5. They agree. ✓

**‖p‖².**
- ‖p‖² = 6² + (√26/2)² = 36 + 6.5 = 42.5.
- Check: 2.25+6.25+9+25 = 42.5. ✓
- Two numbers suffice because q₁ and q₂ are orthonormal. In ‖w₁q₁ + w₂q₂‖² the mixed term 2w₁w₂ q₁^T q₂ is 0, and q_i^T q_i = 1.

**Projection matrix.**
- P = q₁q₁^T + q₂q₂^T = QQ^T.
- P² = q₁(q₁^Tq₁)q₁^T + q₁(q₁^Tq₂)q₂^T + q₂(q₂^Tq₁)q₁^T + q₂(q₂^Tq₂)q₂^T = q₁q₁^T + 0 + 0 + q₂q₂^T = P.
- Equivalently, P² = Q(Q^TQ)Q^T = QQ^T.

**First column of P.**
- Pe₁ = (q₁^Te₁)q₁ + (q₂^Te₁)q₂. The weights are the first entries of q₁ and q₂, namely 1/2 and −3/√26.
- Pe₁ = ½·½(1,1,1,1) + (−3/√26)(−3,−1,0,4)/√26 = ¼(1,1,1,1) + (3/26)(3,1,0,−4) = (1/52)(31,19,13,−11).
- Checks:
  - P₁₁ = 1/4 + 9/26 = 31/52, the sum of squares of row 1 of Q. ✓
  - ‖Pe₁‖² = (961+361+169+121)/2704 = 31/52 = e₁^T Pe₁. ✓
  - The diagonal 31, 15, 13, 45 (over 52) sums to 104/52 = 2 = rank. ✓

**Horizontal line.**
- The line b = c + dT is horizontal iff d = 0, i.e. q₂^T b = 0 (equivalently T^T b = 0).
- With last value β: −6 − 1 + 0 + 4β = 0, so β = 7/4.
- The line is then b = mean = (7 + 7/4)/4 = 35/16.

**Methods:** I used no method outside the path. For the third column I would have liked a cross product, which the path does not teach. The path's equivalent is two dot-product equations with substitution and the norm condition, which is the method I used.

## 3. Gaps

I found no blocking gaps. Minor observations:

1. **Item 1, which Q.** "Die Spalten dieses Q" in the w₃ question does not say which of the two solutions is meant. The sign of w₃ depends on it. The reading a > 0 is natural but not stated. This is a wording ambiguity, not a content gap (minor).
2. **Item 1, completing the column.**
   - The path example shows the method only for a concrete case, with the solution of the two equations stated rather than worked.
   - The task needs fractions (b = 7a/4) and a² = 16, which is school mathematics plus elimination from prior knowledge.
   - A learner can bridge this (minor).
3. **Item 1, rank of I₃.** The task asks the learner to argue via rank. This needs "I₃ has rank 3", which is covered by the pivots and rank goal and by the goal-1 text (minor, effectively covered).
4. **Item 2, "P² = P from this form".** The goal text derives P² = P only via QQ^T and Q^TQ = I. The expansion of the sum form into four terms with q₁^Tq₂ = 0 is a small, immediate bridge using the associativity of prior knowledge (minor).
5. **Item 2, last part.** The step "horizontal means d = 0, which means q₂^T b = 0" is not stated in the path. It follows from p = c·1 + d·T and the d formula, so a learner can bridge it (minor).
6. **Item 2, √26.** The columns have irrational length √26. The path examples use rational lengths only. This is school arithmetic with square roots (baseline, not a gap).

## Call 2 · part A, the answer of call 1 and part B

# Review of part B: building block 20, "Orthonormale Richtungen"

## 1. Comparison with the official solution

I recomputed the official solution and found no mathematical error. It also fits the task text.

| Item | Official | My first solution | Verdict |
|---|---|---|---|
| Columns 1 and 2 | Orthonormal | Same | Same |
| Third column | Elimination gives −36b − 63c = 0, so b = −7c/4 and a = −c. Norm 9 gives ±(4, 7, −4). | Substitution gives c = −a, b = 7a/4, a² = 16. Same two solutions. | Same, different route |
| x | (2, 1, 2), length 3 | (2, 1, 2), length 3, plus a check by Qx | Same |
| ‖Qy‖ | yᵀQᵀQy = yᵀy | Same | Same |
| w₃ | 1/3 | 1/3 (−1/3 for a < 0) | Same; I flagged the sign convention |
| Q₂ᵀQ₂ and rank | I₂; rank ≤ 2 | I₂; rank ≤ 2, in fact = 2 | Same |
| t̄, c, d | 3, 3, 1/2 | Same | Same |
| q₂ᵀb, p | 13/√26 (= √26/2), p = (3/2, 5/2, 3, 5) | Same | Same |
| ‖p‖² | 85/2 | 42.5 | Same |
| P, P² | Sum of outer products, mixed terms vanish | Same | Same |
| Column 1 of P | (31, 19, 13, −11)/52 | Same, with three extra checks (diagonal 31, 15, 13, 45 over 52; trace 2) | Same |
| b₄ | 7/4 | 7/4 | Same |

I re-checked the following:
- The elimination step −36b − 63c = 0.
- The first-column arithmetic: 1/4 + 9/26 = 31/52, 1/4 + 3/26 = 19/52, 1/4 − 12/26 = −11/52.
- The step weights: they sum to exactly 10.
- The ceilings: 10 − 3.25 = 6.75 for the first performance, and 10 − 3.75 + 0.5 = 6.75 for the second.

All of these are correct.

## 2. My grade

| Step | Points | My script |
|---|---|---|
| `onc-backward` | 1.25 | Both solutions, with the norm: 1.25 |
| `onc-inverse` | 1.5 | x = Qᵀb, equal lengths: 1.5 |
| `onc-length` | 0.25 | 0.25 |
| `onc-weight` | 0.5 | 0.5 |
| `onc-rect` | 0.5 | 0.5 |
| `onp-weights` | 0.5 | 0.5 |
| `onp-unit` | 0.75 | 0.75 |
| `onp-length` | 0.25 | 0.25 |
| `onp-matrix` | 0.5 | 0.5 |
| `onp-column` | 3.75 | Both components, assembled, result correct: 3.75 |
| `onp-backward` | 0.25 | 0.25 |

My total is **10 of 10**, so a learner working this way passes.

## 3. Fair grading

**(a) Other correct methods.**
- The third column by substitution, by elimination, or by a cross product with normalisation is accepted ("auf anderem gültigem Weg").
- The line coefficients by diagonal normal equations are accepted.
- Column 1 of P via QQᵀ or via Q(Qᵀe₁) is accepted.
- Column 1 of P via A(AᵀA)⁻¹Aᵀ is deliberately capped at 0.5. This matches the task wording "aus den Einträgen von q₁ und q₂".
- I found no correct route that a grader following the step texts would penalize.
- Two small tensions remain. They are findings below: the task forbids "Auflösen von Normalgleichungen" while the rubric accepts the diagonal ones, and the full-matrix route for the first column is accepted only implicitly.

**(b) Small errors.**
- A single slip costs at most 0.5 and only once. Follow-on errors are scored with the learner's own Q, q₁, q₂ or third column.
- This is fair and consistent across all steps.

**(c) Indispensable performances.**
- Both ceilings of 6.75 check out. A script that omits either performance cannot pass.
- Every goal has such a performance: goal 1 has `orthogonal-matrix-use`, goal 2 has `projector-column-from-components`.
- There are two granularity problems:
  - `orthogonal-matrix-use` bundles three skills. A script can skip both `onc-inverse` and `onc-weight` (1.5 + 0.5) and still reach exactly 8.0, so it never uses Qᵀ = Q⁻¹ or the dot-product coefficient.
  - The rubric gives 2 points for "both components found but not assembled", which scores 8.25 and passes. The stated ceiling of 6.75 holds only if the components are missing too.

## 4. Gaps again

- Part B uses nothing beyond the path. The one exception is the cross product, named in `onc-backward` as an optional alternative. The path does not teach it, but it is not required.
- My first-answer gaps change as follows:
  - **Gap 1, "dieses Q":** the rubric resolves it. It scores with the learner's own third column, and the official w₃ = 1/3 matches a > 0. The task wording stays slightly open.
  - **Gap 5, "horizontal means d = 0 means q₂ᵀb = 0":** the official solution uses the same step. It follows from b = c + dT and d = ΣTᵢbᵢ/ΣTᵢ², so a learner can bridge it.
  - **Gaps 2, 3, 4, 6:** unchanged, minor.
- No blocking gap.

## 5. Cards

- Both cards are mathematically correct and consistent with the path.
- They omit the block's main stumbling block, that QQᵀ ≠ I for tall Q (rank n < m).
- They also omit x̂ᵢ = aᵢᵀb/aᵢᵀaᵢ for orthogonal columns and the length preservation.

## Findings

- **note** · `onc-weight` / task item 1 · "Die Spalten dieses Q" does not name which of the two Q is meant (the sign of w₃ depends on it). The preceding sentence ("Lösung mit a > 0") makes a > 0 the natural reading, and the rubric covers it by scoring with the learner's own third column.
- **note** · `onc-backward` · It names the cross product, which no goal or prior-knowledge goal teaches. It is only an accepted alternative, so no learner needs it.
- **note** · `onp-weights` · The task says "ohne Auflösen von Normalgleichungen", yet the rubric accepts solving the diagonal normal equations 4c = 12 and 26d = 13. This is mathematically the same route and fair, but it should be stated in the task or the rubric to avoid grader doubt.
- **note** · `onp-column` · At 3.75 of 10 points, one request (components 2 points, assembly and result 1.75) outweighs the whole of item 1 (4.0). A misconception here alone drops a script to 6.75.
- **note** · `projector-column-from-components` · The rubric awards 2 points for "components found, not assembled", so such a script reaches 8.25 and passes. This contradicts the performance title and the 6.75 ceiling unless the ceiling is read as "components also missing".
- **note** · `orthogonal-matrix-use` · The performance is a bundle. A script can omit `onc-inverse` and `onc-weight` (together 2.0) and reach exactly 8.0, so it never applies Qᵀ = Q⁻¹ or the dot-product coefficient. Either splitting the performance or raising these weights would close the gap.
- **note** · `onp-weights` / `onp-backward` · The orthogonal-column least-squares part of goal 2 carries only 0.75 together. A script can skip it entirely and still pass, since the projection skill is also shown in `onp-unit` and `onp-column`.
- **note** · cards · Both cards are correct. Neither carries the tall-Q caveat (QQᵀ ≠ I, rank n < m) that the idea comic stresses. Neither carries the orthogonal-but-not-normalised formula or length preservation.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions line by line, checking every formula and number. Parts A and B agree on all of these:
- **Goal texts and examples:** the definitions, the rank argument for $QQ^{\mathrm T}$, the rotation matrix $\frac{1}{13}\begin{bmatrix}5&-12\\12&5\end{bmatrix}$, the $\frac17$ matrix with $\mathbf{x}=(1,1,0)$, the completion to $\pm(-2,2,1)/3$, and the line fit with $c=3$, $d=1$, $b=1+t$. Also $\mathbf p=(3,0,6,0)$, $\mathbf e=(2,0,-1,0)$, $\|\mathbf p\|^2=45$, and $P\mathbf e_1=(1,0,2,0)/5$.
- **Comics:** all numbers match, including $(3,-4)$ with length 5, $\mathbf p=(4,4,-2)$, $b=2+t$, and $\mathbf p=(2,2,0,0)$ with $\|\mathbf p\|^2=8$.
- **Goal images and lecture links:** the descriptions and time ranges match.
- **Closing task:** both items ask the same things, and the pass mark is 8 of 10 in both.
- **Model solution:** $(4,7,-4)$ and $(-4,-7,4)$, $\mathbf x=(2,1,2)$, $w_3=\tfrac13$, $c=3$, $d=\tfrac12$, $\mathbf p=(\tfrac32,\tfrac52,3,5)$, $\|\mathbf p\|^2=\tfrac{85}{2}$, column 1 of $P=\tfrac1{52}(31,19,13,-11)$, and $b_4=\tfrac74$.
- **Scoring:** the step points are identical (1.25, 1.5, 0.25, 0.5, 0.5, 0.5, 0.75, 0.25, 0.5, 3.75, 0.25) and sum to 10. The partial-credit rules for `onp-column` (at most 0.5 and 2 points) and the exclusion rules (elimination, unshifted normal equations, $\mathbf p$ from the given line) match.
- **Indispensable performances:** the steps, partial points (0 and 0.5) and ceilings (6.75) are the same.
- **Cards:** the two cards agree.

English edition: equivalent
