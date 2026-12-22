# Reading of the path · Pivots, Basislösungen und $R$

| | |
|---|---|
| Block | Pivots, Basislösungen und $R$ (`c4de9da1-bca0-535c-b913-8aa95bbe4f3c`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:6064677924e3aa1a554ccf82e4a2b99eb47018809097768910ba639be71582a5` |
| priorKnowledgeSha256 | `sha256:e0ead0415db83f7389b33788b2ae82cfd9b711c387dbb6fb8fefc0aec67614de` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 10: Pivots, Basislösungen und R

## 1. The path

**Big question.** How can all solutions of Ax = 0 be described with few vectors? The block answers: n−r special solutions (Basislösungen), read off after elimination, and read off without back substitution from R.

**Goal 1: pivots and rank of a rectangular matrix.**
- **Teaches:** elimination on m×n matrices. If a column has no nonzero entry in the current row or below, it gets no pivot, and you stay in the same row and move one column right. The result is the echelon form U. Pivot columns, free columns and rank r (the number of pivots) are read off U. N(U) = N(A), but the column space can change.
- **Carriers:**
  - The 3×4 worked example (rank 2, zero row) shows the skipped column and expresses the zero row as a combination of rows of A ("Zeile 3 = 2·Zeile 1 − Zeile 2"). That is exactly the computation the closing task asks for.
  - The (0,1,3,2), (0,2,6,1), (0,3,9,h) example has a parameter and a pivot to the right of skipped columns. It is the closest analogue of the closing task.
  - The comic adds a second skipped-column example and a reading exercise on U₂.
- **Afterwards the learner can:** eliminate, skip columns, name pivot and free columns, state the rank, and find the row combination behind a zero row.
- **Example to method:** explicit. The rule is stated in general form before the example, and the example applies it.
- **Weak point:** N(U) = N(A) is stated, but the reason (row operations are reversible, so solutions are kept) is only implicit. The prior goal says to apply each operation to the whole row "damit die Gleichungen dieselben Lösungen behalten".

**Goal 2: special solutions.**
- **Teaches:** pivot and free variables. Set one free variable to 1 and the others to 0, then back-substitute. This gives n−r special solutions, and N(A) is exactly their linear combinations. The coefficients are the free entries.
- **Carriers:**
  - The worked example on the same U (s₁ = (−1,1,1,0), s₂ = (−5,−2,0,1)).
  - A short completeness argument: the difference of two solutions with equal free entries has zeros in all free positions, and back substitution forces zeros in the pivot positions too.
  - The comic explains why the combination (1,1) is not a special solution.
  - The case of no free variable is covered (N = {0}).
- **Afterwards the learner can:** compute special solutions from U and justify that they span N(A).
- **Example to method:** explicit.
- **Order:** goal 1 → goal 2 is natural, since the free columns come from goal 1.
- **Weak point:** every example has the free columns to the right of all pivots. The text does not show back substitution when a free variable sits to the left of a pivot variable. The rank-3 case of the closing task is such a case (free x₃, pivot variable x₄). The completeness argument is general, but the examples are not.

**Goal 3: R and N = [−F; I].**
- **Teaches:** normalize pivots to 1 and clear above them. Then R = [I F; 0 0] (pivot columns first), and Rx = 0 means x_pivot = −F·x_free, so N = [−F; I]. A paragraph covers pivot columns that are not at the front: take −1 times the free column of R in the pivot rows, and put 1 and 0 in the free positions.
- **Carriers:**
  - The same running example, which reproduces s₁ and s₂ from goal 2.
  - A small example with interleaved pivots (rows (2,4,6,2) and (0,0,−3,6)). It is worked in both directions, going backwards from the special solutions to the free columns (2,0) and (7,−2).
  - The comic explains the sign change (moving x_pivot across the equals sign) and has a R₂ exercise with a free column in the middle.
- **Afterwards the learner can:** reduce U to R, read F and N, and (with the interleaved example and paragraph) work with non-leading pivots.
- **Example to method:** explicit for the forward direction. The reverse direction (R from special solutions) appears only inside the interleaved example, as a few sentences and not as a stated method. It is still derivable from "x_pivot = −F x_free" and from goal 2's statement that a special solution has exactly one free entry equal to 1.
- **Order:** goal 3 after goal 2 helps, because N from R is a shortcut for something the learner has already done and can check against.

## 2. My solution of the closing task

A = [[1,3,−2,0],[−2,−4,6,−4],[1,5,0,q]]

### Item 1

**Elimination.**
- R₂ ← R₂ − (−2)R₁ (multiplier ℓ₂₁ = −2): (−2+2, −4+6, 6−4, −4+0) = (0, 2, 2, −4).
- R₃ ← R₃ − 1·R₁ (ℓ₃₁ = 1): (0, 2, 2, q).
- Pivot 2 in column 2. R₃ ← R₃ − 1·R₂ (ℓ₃₂ = 1): (0, 0, 0, q+4).

U = [[1,3,−2,0],[0,2,2,−4],[0,0,0,q+4]]. No row swap is needed.

**Column 3.** After the pivot 2 in row 2, column 3 has the entry 0 in row 3, so it has no pivot candidate. It is skipped and elimination stays in row 3, so column 3 is a free column for every q.

**Rank.**
- q = −4: row 3 is zero, so the pivots are 1 and 2 and r = 2. Pivot columns are 1, 2; free columns are 3, 4.
- q ≠ −4: the pivots are 1, 2 and q+4, so r = 3. Pivot columns are 1, 2, 4; the only free column is 3.

**Row 3 for q = −4.**
- Zero row = R₃ − 1·R₁ − 1·R₂′, where R₂′ = R₂ + 2R₁.
- So 0 = R₃ − R₁ − (R₂ + 2R₁) = R₃ − 3R₁ − R₂, hence **Zeile 3 = 3·Zeile 1 + Zeile 2**.
- Check: 3(1,3,−2,0) + (−2,−4,6,−4) = (1,5,0,−4). ✓

**Same null space.** Each row operation is reversible and keeps the solutions of Ax = 0, so N(A) = N(U). This is the statement of goal 1, plus the prior goal's remark that operations are applied to whole rows.

### Item 2 (q = −4)

U = [[1,3,−2,0],[0,2,2,−4],[0,0,0,0]]. Pivot variables are x₁, x₂; free variables are x₃, x₄.

- (x₃,x₄) = (1,0): row 2 gives 2x₂ + 2 = 0, so x₂ = −1. Row 1 gives x₁ − 3 − 2 = 0, so x₁ = 5. **s₁ = (5,−1,1,0)**.
- (x₃,x₄) = (0,1): row 2 gives 2x₂ − 4 = 0, so x₂ = 2. Row 1 gives x₁ + 6 = 0, so x₁ = −6. **s₂ = (−6,2,0,1)**.
- Check in A:
  - s₁: 5−3−2 = 0, −10+4+6 = 0, 5−5 = 0. ✓
  - s₂: −6+6 = 0, 12−8−4 = 0, −6+10−4 = 0. ✓

**Why the combinations give all of N(A).**
- For free entries u, v, the vector u·s₁ + v·s₂ solves Ux = 0 and has exactly these free entries.
- Any x in N(A) = N(U) with free entries (u, v) differs from u·s₁ + v·s₂ by a vector that is zero in the free positions. Back substitution then forces zeros in the pivot positions, so x = u·s₁ + v·s₂.

**Other q (q ≠ −4).** Then r = 3 and n − r = 1, so there is one special solution, for the free variable x₃.
- Set x₃ = 1. Row 3 gives (q+4)x₄ = 0, so x₄ = 0.
- Row 2 gives 2x₂ + 2 = 0, so x₂ = −1. Row 1 gives x₁ − 3 − 2 = 0, so x₁ = 5.
- The vector is **(5,−1,1,0)**, the same as s₁, independent of q. N(A) is the line of its multiples.

### Item 3 (q = −4)

**Reduction to R.**
- Divide row 2 by 2: (0,1,1,−2).
- Row 1 − 3·row 2: (1, 0, −2−3, 0+6) = (1, 0, −5, 6).

R = [[1,0,−5,6],[0,1,1,−2],[0,0,0,0]], so **F = [[−5,6],[1,−2]]**.

N = [−F; I] = [[5,−6],[−1,2],[1,0],[0,1]]. Its columns are exactly s₁ = (5,−1,1,0) and s₂ = (−6,2,0,1) from item 2, found now without back substitution.

**R̃.**
- R̃ has two rows and no zero row, so r = 2.
- The special solutions (3,1,0,0) and (−4,0,5,1) show the pattern (1,0) and (0,1) only in positions 2 and 4. So x₂, x₄ are free and **the pivot columns are 1 and 3**.
- R̃ = [[1,a,0,b],[0,c,1,d]], and the pivot variables are −F times the free variables.
- s₁ (x₂=1, x₄=0): x₁ = −a = 3, so a = −3; x₃ = −c = 0, so c = 0.
- s₂ (x₂=0, x₄=1): x₁ = −b = −4, so b = 4; x₃ = −d = 5, so d = −5.

**R̃ = [[1,−3,0,4],[0,0,1,−5]]**

Check: R̃·(3,1,0,0) = (3−3, 0) = 0. R̃·(−4,0,5,1) = (−4+4, 5−5) = 0. ✓

**Method note.** I used only methods of the path. For the null-space argument and item 3 I would also naturally say "dimension of the null space". The path does not use that word, but it teaches the equivalent count n − r.

## 3. Gaps

I found no blocking gap. Everything the task needs is taught in the block, in the listed prior knowledge, or is school mathematics.

1. **Item 1 (why N(A) = N(U)): minor.**
   - The fact is stated in goal 1.
   - The reason (each row operation is reversible) is not spelled out. The prior goal says only that operations are applied to whole rows so the equations keep their solutions.
   - A learner can give the one-sentence reason from that.

2. **Item 2 (special solution for q ≠ −4): minor.**
   - The path demonstrates back substitution only with the free columns at the right of the pivots. Here the free variable x₃ is left of the pivot variable x₄.
   - The prior back-substitution goal covers only square triangular systems with nonzero diagonal.
   - The learner must see that row 3 forces x₄ = 0 and then go upward. This is easy, and goal 3's non-leading-pivot paragraph supports it.

3. **Item 2 (justification of the span): minor.**
   - The argument in goal 2 uses "Rückwärtseinsetzen erzwingt Nullen" in the general echelon setting, which is a generalization of the prior goal.
   - It is given in text and is sufficient.

4. **Item 3 (R̃ from special solutions): minor.**
   - This reverse direction (R from special solutions, including finding the pivot columns from the 1/0 pattern) is never stated as a method.
   - It is supported by three things: the sentence in goal 2 that each special solution has exactly one free entry equal to 1, the formula x_pivot = −F x_free, and the backwards reading in goal 3's interleaved example.
   - The learner must assemble these. Interleaved pivot and free positions are the hardest part.
   - There is no argument that R̃ is uniquely determined, but the task does not need one.

5. **Item 1 (multipliers): minor.**
   - The sign convention of multipliers is defined in the prior goal as a_ij/a_kj, which gives ℓ₂₁ = −2.
   - Goal 1's example phrases it as "subtrahiere das 2-Fache". A learner might write "+2 times", which is a presentation difference only.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 10 (part B included)

## 1. Comparison with the official solution

I checked every item by recomputation.

| Item | My result | Official | Who is right |
|---|---|---|---|
| 1, U | `[[1,3,-2,0],[0,2,2,-4],[0,0,0,q+4]]`, ℓ₂₁=−2, ℓ₃₁=1, ℓ₃₂=1 | identical | Both |
| 1, rank, columns | q=−4: r=2, pivot columns 1,2; otherwise r=3, pivot columns 1,2,4, free column 3 | identical | Both |
| 1, row relation | Zeile 3 = 3·Zeile 1 + Zeile 2 | identical (checked: (1,5,0,−4)) | Both |
| 2, special solutions | s₁=(5,−1,1,0), s₂=(−6,2,0,1) | identical | Both |
| 2, other q | one special solution (5,−1,1,0), x₄=0 forced by row 3 | identical | Both |
| 3, R and F | R=[[1,0,−5,6],[0,1,1,−2],[0,0,0,0]], F=[[−5,6],[1,−2]] | identical | Both |
| 3, N | columns equal s₁, s₂ | identical | Both |
| 3, R̃ | pivot columns 1,3; R̃=[[1,−3,0,4],[0,0,1,−5]] | identical | Both |

I found no mathematical error in the official solution. The following points are not errors, but they cost something:
- Part 2 says "Jeder Wahl der freien Werte entspricht genau eine Lösung … erfasst sie daher alle". It does not say explicitly that u·s₁+v·s₂ is itself a solution with those free values. That is minor.
- The uniqueness argument for the pivot columns of R̃ is correct. Only positions 2 and 4 carry a single 1, so the free set is forced.

The point sums add up: 5.0 + 5.0 + 5.0 = 15. The ceilings check out:
- 15 − 3.25 = 11.75
- 15 − 4.5 + 1.25 = 11.75
- 15 − 5 + 0.75 = 10.75

All are below 12.

## 2. My grade

| Step | Points | Comment |
|---|---|---|
| echelon-staircase | 3.25 | Full row steps, multipliers, column 3 explained. |
| echelon-backward | 0.5 | I wrote q+4 as the last candidate and set q=−4. |
| echelon-rank | 0.25 | |
| echelon-columns | 0.5 | Both cases. |
| echelon-rows | 0.5 | Relation derived and checked; reversibility named. |
| special-first | 1.75 | |
| special-second | 1.75 | |
| special-nullspace | 1.0 | |
| special-count | 0.25 | |
| special-other | 0.25 | Reason given: row 3 forces x₄=0. |
| reduced-divide | 1.5 | |
| reduced-r | 0.75 | |
| reduced-nullspace | 1.25–1.5 | I wrote N=[−F;I] and identified the columns, but did not spell out "pivot components = −F, free components = unit vectors" for N. A strict grader could take 0.25. |
| reduced-pivots | 0.25–0.5 | I named the 1/0 pattern but gave no explicit uniqueness argument. |
| reduced-backward | 0.75 | Entries solved from the −F rule, with a check. |

Total: about 14.5 of 15. A learner who followed the path and worked as I did passes, with a margin of at least 2.5 points.

## 3. Fair grading

**(a) Other correct methods.** Most are accepted: any valid intermediate form, an earlier normalised row, reading the special solutions from R, and any complete generating family. Three correct approaches could lose points under the step texts:
- **Multipliers.** A learner who writes "add 2×Zeile 1, multiplier 2" fits goal 1's phrasing ("subtrahiere das 2-Fache"). The model says ℓ₂₁=−2, and no step fixes the sign convention.
- **N(A)=N(U).** A learner who restates goal 1's sentence "Zeilenumformungen erhalten die Lösungen", or says "the rows of U are combinations of the rows of A and vice versa", risks being read as a "bloße Behauptung". The rubric wants "Umkehrbarkeit".
- **R̃ via unknown entries.** A learner who writes R̃=[[1,a,0,b],[0,c,1,d]] and solves R̃s=0 is correct and equivalent. The step says "indem das −1-Fache … gesetzt wird" and also demands a "Probe", which the task never asks for.

**(b) Small errors.** The global rule (at most 0.5, once, no follow-on) and the "früheren Werte" clause work as intended. `reduced-r` and `special-other` are explicitly scored with the learner's own U and s₁. One gap: because there is no explicit split inside `echelon-staircase`, a slip in U can be charged inside a 3.25-point step with unclear sub-values.

**(c) Passing with a performance missing.**
- No. All three indispensable performances have ceilings below 12: 11.75, 11.75 and 10.75.
- Each of the three goals has such a performance, so every goal is covered.
- However, the genuinely new content of goal 1 is carried only by non-indispensable steps. These are the pivot beyond a skipped column (column 4 for q≠−4), the rank dependence on the parameter, and the pivot and free columns. They are worth 0.5 + 0.25 + 0.5 = 1.25 points and can be dropped while still reaching 13.75.
- The indispensable step `echelon-staircase` mostly rewards elimination that the prior knowledge already covers, mixed with the skip explanation. A script that eliminates correctly but never says anything about the skip still keeps most of the 3.25. This does not make the task unfair, but goal 1's novel skill is weakly pinned.

## 4. Gaps again

My first gap list stands, with these changes from part B:
- **Reversibility.** Gap 1 is sharpened. The rubric demands the reason (reversibility) that goal 1 only asserts as a result.
- **Uniqueness of the pivot columns.** `reduced-pivots` asks for an argument that the task does not request and the path never makes. The reverse direction (R̃ from special solutions) is also still only implicit in goal 3's interleaved example.
- **Probe.** `reduced-backward` requires a check ("Probe") that the task does not ask for. That is a rubric requirement beyond the task text, not a missing teaching.
- **Back substitution.** The back-substitution gap (free variable left of a pivot variable, q≠−4) is unchanged. It is derivable and not blocking.
- **Multiplier sign.** The sign convention gap now matters for grading, because `echelon-staircase` never says what counts as correct.

Nothing in the official solution or rubric uses a concept that is neither taught nor prior knowledge. "Dimension of the null space" and rank–nullity do not appear.

## 5. Cards

All three cards are mathematically correct and match the path.
- Card 3 states its premise R=[[I,F],[0,0]], so the leading-pivot restriction is explicit and consistent with goal 3.
- The cards cover only the headline of each goal. Nothing is said about skipping a column, naming free columns, echelon form, the construction of R (pivots 1, zeros above), or pivot columns that are not in front.

## Findings

- **fix** · echelon-staircase / task item 1 · The task asks "gib die Multiplikatoren an", but no scoring step awards a point for it. The sign convention (ℓ₂₁=−2 in the model, versus "add 2×" in goal 1's phrasing) is not fixed, so a correct "2" could be marked wrong.
- **fix** · echelon-staircase · The 3.25 points bundle elimination (prior-knowledge skill) with the explanation of the skipped column, with no stated split. The new part of goal 1 (pivot in column 4, rank and columns depending on q) sits in steps that can be dropped without failing.
- **fix** · echelon-rows · The step requires "Umkehrbarkeit" as the reason for N(U)=N(A), but goal 1 only asserts the equality. A learner who restates it, or argues via combinations of rows, risks being scored as a "bloße Behauptung". The step also bundles two asked results (row relation, kernel equality) in 0.5 without a split.
- **fix** · reduced-pivots · The step requires an uniqueness argument ("eindeutig ist das, weil …") that the task does not ask for and the path never teaches. It is unclear whether a correct answer without it gets the full 0.5. The reverse method (R̃ from special solutions) is also nowhere stated as a method in the path.
- **fix** · reduced-backward · The step prescribes one method ("−1-Fache") and a "Probe" that the task does not request. A correct solution via unknown entries of R̃ and R̃s=0, or one without a check, can lose points.
- **note** · Die Basislösungen von Ax=0 bestimmen / task item 2 (q≠−4) · All examples have the free columns to the right of the pivots. The case of a free x₃ left of the pivot variable x₄ is covered only by the general rule and the completeness argument. The learner can manage it, but no example shows it.
- **note** · special-first, special-second · "korrekte normierte Richtung" is ambiguous, since "normieren" means dividing a pivot row to 1 elsewhere in the path. "Mit der freien Variablen 1" would be clearer.
- **note** · task item 2 / special-nullspace · Naming the pivot and free variables is asked but carries no explicit point once the full argument is given. It appears only as a fallback of at most 0.25.
- **note** · reduced-divide · Two trivial row operations are worth 1.5 points. The hardest transfer step, R̃ from special solutions, is worth only 1.25 in total (reduced-pivots 0.5 + reduced-backward 0.75). Consider shifting weight.
- **note** · cards · The cards are correct, but none covers skipping a column, free columns, the construction of R, or non-leading pivots, which the closing task relies on.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no difference in content:

- **Goals and examples:** every matrix, multiplier, pivot, rank and special solution agrees. This covers the main example, the $h$-parameter example, the $(2,4,6,2)$/$(0,0,-3,6)$ example, and the $F$ and $N$ matrices.
- **Comics:** the matrices, the free-variable choices, $R_2$, the pilot questions and their answers all agree. The only difference is that the English core idea of the first comic says "just as in the comic 'Elimination'", where the German says "wie gewohnt". This is a cross-reference in the wording of the same statement, not a difference in what is taught.
- **Closing task:** the matrix $A$, the three items, the pass mark of 12 of 15 and the minor-slip rule (at most 0.5 points, once, no follow-on deductions) all agree.
- **Model solution:** $q=-4$, both ranks, the pivot and free columns, $r_3=3r_1+r_2$, $\mathbf{s}_1$, $\mathbf{s}_2$, $R$, $F$, $N$ and $\widetilde{R}$ are the same.
- **Scoring:** the 15 step values agree and sum to 15. Their criteria and partial-credit caps (0.25, 1.25 for the first part of each special solution) agree, as do the three indispensable performances and their partial points and ceilings.
- **Cards:** the three cards say the same.
- **Practice links:** the problem numbers and the skipped problems agree.

English edition: equivalent
