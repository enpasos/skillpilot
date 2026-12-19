# Reading of the path · Die allgemeine Lösung und der Rang

| | |
|---|---|
| Block | Die allgemeine Lösung und der Rang (`b79acd45-f20f-5935-a312-8f10a2113a02`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:c96957175b2d26713c89d2573a9f3c9feacc53e04a2ec47128757eeccb1af1a7` |
| priorKnowledgeSha256 | `sha256:3f3c7e84ebb76da4751c85df70754d158c05c52b13320d1167adb21832e892f7` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of block 11, "Die allgemeine Lösung und der Rang"

## 1. The path

**Big question.** How many solutions does Ax = b have, and how do you state all of them at once? The two goals answer it in order: first how to write all solutions (goal 1), then how many there are (goal 2).

**Goal 1: complete solution x = xp + xn.**
- **What it teaches.**
  - Eliminate [A | b] and carry b along.
  - Each zero row of U gives a condition on b: the same row combination must give 0 on the right.
  - If the conditions hold, set the free variables to 0 and read xp from d in [R | d].
  - Add N(A). The goal also gives the two-line proof that this is every solution: A(x − xp) = 0.
  - The solution set is the shifted null space and does not contain 0 when b ≠ 0.
- **Carrying example.** The 3×4 matrix from the pivots-and-rank goal gives the condition b3 = 2b1 − b2. For b = (2,1,3) it gives [R | d], xp = (3,1,0,0) and two special solutions. I checked the arithmetic (R2−2R1, R3+R2, then normalise and clear above the pivot). It is correct.
- **Smaller examples.**
  - x + y = 1 and the 2×2 comic example give the line and the picture.
  - The rows (2,1), (4,2), (6,3) show several conditions from one zero row.
  - The remark "(0,2) is also a valid Aufpunkt, since the difference lies in the kernel" shows that xp is not unique.
  - The remark "impose x2 = 4, solve for the parameter, check" covers prescribing a component.
- **Afterwards the learner can** find the solvability condition, xp, and the complete solution; justify both inclusions; pick another particular solution; and fix the parameter from a component condition.
- **Step from example to method.** It is explicit: the goal text states the method in general and then applies it. The comic's 3-step box repeats it.
- **Weak spot.** The goal is dense. It packs the condition, xp, the proof, multiple conditions, the choice of xp and the component condition into one card. There is no worked example where b is built from a chosen x (that is only in prior knowledge).

**Goal 2: rank and number of solutions.**
- **What it teaches.** r ≤ m and r ≤ n. Four cases:
  - r = n: no free variables, N = Z, R = I over m−n zero rows, 0 or 1 solution.
  - r = m: no zero rows, always solvable, ∞ many if n > m.
  - r = m = n: invertible, R = I, exactly 1 solution.
  - r < m and r < n: 0 or ∞ many solutions.
- **Carrying examples.** B (3×2, r = n = 2) and C (2×3, r = m = 2), plus the 3×4 matrix from goal 1 again. I verified the pivots: B has 1 and 2, C has 2 and 1.
- **A parameter example in prose.** The rows (1,2), (0,k), (0,0) show that the rank can change with k at fixed size.
- **Afterwards the learner can** read the number and reason for existence and uniqueness off m, n, r; name the zero-row count (m − r) and free-variable count (n − r); and handle a parameter that changes the rank.
- **Step from example to method.** The general statement comes first, and the examples follow it. The reason for each case is given in terms of zero rows (existence) and free variables (uniqueness), which is what the task asks for.
- **Weak spots.**
  - The case r < m, r < n has no short name, only the inequalities.
  - The parameter example is only in prose, with no worked elimination.
  - There is no numeric example of R for r = n < m.

**Order.** Goal 1 before goal 2 helps. Goal 2 reuses the zero-row/condition mechanism and the shifted-null-space argument ("every solvable b adds the same N(A)"). The prior knowledge supplies elimination for rectangular matrices, R, special solutions, subspaces, the null space and invertibility. I see no point where the order hurts.

## 2. My solution

### Task 1

**Elimination of [A | b].**
- Rows: (2, −2, 4 | b1), (1, 0, 3 | b2), (1, −4, −1 | b3).
- R2 − ½R1 gives (0, 1, 1 | b2 − ½b1).
- R3 − ½R1 gives (0, −3, −3 | b3 − ½b1).
- R3 + 3·R2 gives (0, 0, 0 | b3 + 3b2 − 2b1).
- Pivots are 2 and 1, so r = 2, with pivot columns 1 and 2 and free column 3.
- **Condition:** b3 + 3b2 − 2b1 = 0, i.e. b3 = 2b1 − 3b2.
- Check: row3 of A = 2·row1 − 3·row2 = (4−3, −4−0, 8−9) = (1, −4, −1). ✓

**For b = (4,1,5).**
- The condition holds: 8 − 3 = 5.
- After elimination, the right side is (4 | −1 | 0). Row 3 gives 5 − 2 = 3, and 3 + 3·(−1) = 0.
- U = [2 −2 4 | 4; 0 1 1 | −1; 0 0 0 | 0].
- Normalise row 1 and add row 2: [R | d] = [1 0 3 | 1; 0 1 1 | −1; 0 0 0 | 0].
- With x3 = 0: x1 = 1, x2 = −1, so **xp = (1, −1, 0)**.
- Check: A·xp = (2+2, 1, 1+4) = (4, 1, 5). ✓
- Special solution (x3 = 1): s = (−3, −1, 1).
- Check: A·s = (−6+2+4, −3+3, −3+4−1) = (0, 0, 0). ✓
- **Complete solution:** x = (1, −1, 0) + c·(−3, −1, 1).

**Justification in one sentence.**
- Every such x solves the system, because A(xp + c·s) = b + c·0 = b.
- Every solution belongs to the family, because for a solution x we have A(x − xp) = b − b = 0. So x − xp lies in N(A), which consists exactly of the multiples of s (one free variable).

**Solution set.**
- It is the line through (1,−1,0) with direction (−3,−1,1), i.e. the null-space line shifted by xp.
- It is not a subspace, because it does not contain 0: A·0 = 0 ≠ b. Directly, 1 − 3c = 0 needs c = ⅓, but then the second component is −4/3 ≠ 0.

**First component 0.**
- 1 − 3c = 0 gives c = ⅓, so x = (0, −4/3, 1/3).
- Check: A·x = (8/3 + 4/3, 1, 16/3 − 1/3) = (4, 1, 5). ✓

**Right side for which (1,1,1) is a solution.**
- b = A(1,1,1) = (2−2+4, 1+0+3, 1−4−1) = **(4, 4, −4)**.
- Condition check: 2·4 − 3·4 = −4. ✓
- Complete solution: x = (1,1,1) + c·(−3, −1, 1).
- It describes the same line as before only if the right side is the same; here it is a different right side with the same direction. (1,1,1) is a solution, and (4,1,5) is not the right side here, so the solution lines are different parallel lines.

### Task 2

**(a)** Each row of the echelon form contains at most one pivot, so r ≤ m = 4. Rank 5 would need five pivots in four rows, which is impossible.

**(b)** M is 5×3 with r = 3 = n < m = 5 (full column rank).
- Every column has a pivot, so there are no free variables and N(M) = Z = {0}.
- R is the 3×3 identity on top of two zero rows.
- Mx = b has 0 or 1 solutions.
  - Existence is not guaranteed: m − r = 2 zero rows impose conditions on b.
  - Uniqueness holds because there are no free variables.

**(c)** K is 2×4 with r = 2 = m < n = 4 (full row rank).
- There are no zero rows, so Kx = b is solvable for every b in R².
- There are n − r = 2 free variables, so each solvable system has infinitely many solutions.

**(d)** For A of task 1:
- m = 3, n = 3, r = 2.
- The case is r < m and r < n (neither full row nor full column rank). A is square but singular (a pivot is missing).
- So there are 0 or ∞ many solutions.
- Take b = (0, 0, 1). The condition gives 1 + 0 − 0 = 1 ≠ 0, so elimination ends in the contradiction 0 = 1 and there is no solution.

**(e)** B = [2 −2; −4 t; 1 −1].
- R2 + 2R1 gives (0, t − 4). R3 − ½R1 gives (0, 0).
- Rank 1 exactly when t − 4 = 0, i.e. **t = 4**. Then row 2 = −2·row 1 and row 3 = ½·row 1.
- For t ≠ 4 there are two pivots, 2 and t − 4, so r = n = 2 < m = 3.
- Then N(B) = Z and Bx = b has 0 or 1 solutions. Existence can fail because one zero row remains. Uniqueness holds because there are no free columns.

**(f)** A 4×4 matrix of rank 4 has a pivot in every row and every column.
- R = I₄ and N = Z.
- Every system with this matrix has exactly one solution for every b (no zero rows for existence, no free variables for uniqueness).
- The matrix is **invertible** (also called regular or nonsingular).

**Methods.** For solvability I used elimination on [A | b]. The equivalent column-space method (b in C(A), i.e. b = x1·col1 + x2·col2 + x3·col3, with col3 = 3·col1 + col2) is taught in the prior knowledge and gives the same condition. I used no method outside the path.

## 3. Gaps

I found no blocking gap. Minor points:

1. **Task 2(d), naming the case.** Goal 2 gives no short name for r < m and r < n, only the inequalities. A learner can state "r < m und r < n" and the consequence, so this is minor.
2. **Layout of the task text.** The sentence "Nenne neben den möglichen Anzahlen jeweils auch den Grund für Existenz oder Eindeutigkeit" stands after item 1, but item 1 asks for no counts. It evidently belongs to item 2 (b), (e), (f). This is a wording ambiguity, not a knowledge gap. Minor.
3. **Task 1, "Lösungsmenge in einem Satz".** The goal image shows only lines in R². The learner must describe a shifted line in R³. The goal text says "um xp verschobener Nullraum" in general and N(A) here is a line through 0 (Unterräume goal), so this is easily bridged. Minor.
4. **Task 1, last item.** The goal defines xp as the free-variables-0 solution. The task asks for (1,1,1) as particular solution. The goal's proof uses only A·xp = b, and the (0,2) remark states the shift explicitly, so it is covered. Minor.
5. **Task 2(e).** The parameter sits in the middle row and the rank must be found by elimination first, whereas goal 2's parameter example already has the parameter in echelon position. The prior goal on invertibility (B = [2 1; 4 s], pivot s − 2) shows exactly the technique needed. Minor.

Everything else the items ask for is taught in goals 1 and 2 or in the listed prior knowledge: eliminating with b, the zero-row condition, free variables set to 0, special solutions from R, b = Ax from a chosen x, the rank bounds, the four rank cases, and invertibility. The numeric steps need only fractions (multiplier ½, ⅓).

## Call 2 · part A, the answer of call 1 and part B

# Review of block 11, "Die allgemeine Lösung und der Rang", with part B

## 1. Comparison with the official solution

I recomputed every number in part B by hand. The official solution is mathematically correct and fits the task text.

- **Elimination of [A | b]:** the multipliers ½ and 3 and the zero-row expression b3 + 3b2 − 2b1 are correct.
- **Condition:** 2b1 − 3b2 − b3 = 0 is the same as my b3 = 2b1 − 3b2. The row relation row3 = 2·row1 − 3·row2 is correct.
- **Particular and special solution:** xp = (1, −1, 0) and s = (−3, −1, 1) are correct.
- **First component 0:** c = ⅓ gives (0, −4/3, 1/3), as I found.
- **Right side for (1,1,1):** b = (4, 4, −4) satisfies 8 − 12 + 4 = 0.
- **Task 2:** (a) to (f) agree with mine in every case count and every reason.
  - In (d), I gave b = (0,0,1) and the official solution gives (1,0,0). Both violate the condition, so both are right.
  - In (e), t = 4, N(B) = Z, and 0 or 1 solutions agree with mine.
- **Where my first answer was weaker:** for the (1,1,1) item, the official reason is that any single solution can serve as xp while the null-space part stays the same. My sentence only said the lines are different and parallel. That is correct but leaves the key point implicit.
- **Part A cross-check:** the goal texts and comics are also correct (xp = (3,1,0,0), b = (3,9), the (2,4,6) example, and so on).
- **Rubric arithmetic:** the 13 points add up. The four ceilings (10.75, 9.5, 10.75, 10.75) are right: 13 − 2.5 + 0.25, 13 − 3.5, 13 − 2.25 and 13 − 2.25.

## 2. My grade

| Step | Max | Mine | Remark |
|---|---|---|---|
| complete-condition | 2.5 | 1.5 | Derivation 0.75. Necessity 0.5: the zero row on general b and the row-relation check are shown but not stated as "notwendig". Sufficiency 0: only checked for the concrete b. Concrete check 0.25. A lenient grader gives up to 2.0. |
| complete-particular | 0.25 | 0.25 | |
| complete-family | 1 | 1 | |
| complete-reason | 2.25 | 2.25 | Both directions are argued generally. |
| complete-shape | 0.25 | 0.25 | |
| complete-backward | 0.25 | 0.25 | |
| complete-other | 0.5 | 0.25 | Solution correct, but the "any solution can be xp" reason is only implied. |
| rank-bound | 0.25 | 0.25 | |
| rank-column | 2.25 | 2.25 | |
| rank-row | 2.25 | 2.25 | |
| rank-case | 0.25 | 0.25 | |
| rank-backward | 0.75 | 0.75 | |
| rank-square | 0.25 | 0.25 | |
| **Total** | 13 | **11.75** | range about 11.25 to 12.75 |

A learner who followed the path and worked this way **passes**, but the margin is under one point. The margin comes almost entirely from the justification points of `complete-condition`.

## 3. Fair grading

**(a) Other correct methods.**
- **Row-operation variants:** the rubric accepts them (other first pivot row, row relation, direct substitution, any equivalent parametrization).
- **Column-space route:** the condition can be found as in the prior-knowledge goal. The task says "Eliminiere", and the sufficiency wording "mithilfe der verbleibenden Pivots" is elimination-specific. A literal grader could withhold the 0.5 sufficiency point.
- **Alternative words in (f):** `rank-square` names only "invertierbar". The taught synonyms "regulär" and "nicht singulär" could lose the 0.25 on a literal reading.
- **Wording of the existence reason in (b):** `rank-column` says "bei Zugehörigkeit zu C(M)". A formulation via the conditions from the zero rows is equivalent and should be accepted.
- **Other alternatives:** proportional rows instead of columns in (e), and a different violating b in (d), are fine.

**(b) Small errors.** They cost little. The global rule allows at most 0.5 once and no follow-on penalties, and the task text repeats it. A slip in xp costs at most the 0.25 of `complete-particular`. Only `complete-backward` and `rank-case` say explicitly "mit den selbst ermittelten Werten". `complete-family` quotes the literal vector, which the global follow-on rule should cover.

**(c) Passing without an indispensable performance.** This is not possible. All four ceilings are below 11 and I confirmed them. Goal 1 is covered by `consistency-condition` and `complete-solution`. Goal 2 is covered by `full-column-rank` and `full-row-rank`. `complete-reason` alone (2.25) is also effectively indispensable, since omitting it gives 10.75. Weaknesses are in the Findings.

## 4. Gaps again

Part B uses nothing beyond what the path teaches. It uses the row relation, R = I over zero rows, the pivot bound, and the words "invertierbar" and "Z".

I revise my first list as follows:
- **Dropped:** the missing name for the case r < m, r < n. `rank-case` only needs the inequalities.
- **Dropped:** the "Lösungsmenge" description in R³ and the (1,1,1)-as-xp worry. Goal 1's shifted-null-space text and the "(0,2) als Aufpunkt" remark cover both.
- **Dropped:** the parameter in the middle row of (e). The invertibility prior knowledge (s − 2) covers the technique.
- **Kept:** the misplaced instruction sentence after item 1.
- **New:** the rubric asks for necessity and sufficiency arguments for the condition. The task never asks for them. Goal 1 only implies them, and the column-space prior knowledge states them.

## 5. Cards

All three cards are mathematically correct and consistent with the path. Card 2 says "höchstens eine", which matches goal 2. Card 3's "n − m freie Variablen" is fine, since it is 0 when n = m. Coverage is thin (see Findings).

## Findings
- **fix** · closing task, instruction after item 1 · "Nenne neben den möglichen Anzahlen jeweils auch den Grund für Existenz oder Eindeutigkeit" stands under item 1, which asks for no counts, but concerns item 2. Items (b), (c) and (d) of item 2 never ask for the number of solutions, yet `rank-column` and `rank-row` require it. Attach the sentence to item 2.
- **fix** · complete-condition · 1.5 of the 2.5 points go to necessity (1) and sufficiency (0.5) of the condition, which the task never asks for. The split between the 0.75 for derivation and the 1 for necessity is hard to tell apart. The sufficiency wording "mithilfe der verbleibenden Pivots" is elimination-specific, so a column-space justification could be penalized. The task and rubric should agree on what is demanded.
- **fix** · complete-reason · "Eine bloß notierte Formel … erfüllt keine der Richtungen" is ambiguous. The model solution's own justification is the formula A(xp + c·s) = b + 0, so a grader cannot tell what counts as more than a bare formula.
- **fix** · complete-other · The 0.5 includes the reason "jede Lösung kann xp sein, der Nullraumanteil bleibt", but the task only asks for b and the general solution. A correct answer without the reason risks losing points for something not requested.
- **fix** · rank-square · Only the word "invertierbar" is named. "regulär" and "nicht singulär" are taught synonyms and should be accepted explicitly.
- **note** · rank-column · The step text says "bei Zugehörigkeit zu C(M)". Equivalent formulations via the zero-row conditions on b should be accepted explicitly.
- **note** · general · The items (a), (d), (e) and (f) carry only 1.5 points together, so a learner can skip them entirely and still pass with 11.5. The case r < m, r < n, the square invertible case and the rank-changing parameter are then never required, although (b) and (c) are 2.25 points each.
- **note** · complete-solution (indispensable performance) · The performance is named "begründen, dass sie genau alle Lösungen enthält". The direction "jede Lösung gehört zur Schar" is worth only 1 point, so omitting it still gives 12 of 13.
- **note** · cards · Only three cards. There is none for the zero-row condition on b (core of goal 1 and an indispensable performance), none for "kein freier Faktor vor xp / Lösungsmenge ist kein Unterraum", and none for the cases r = m = n or r < m and r < n. Card 3 could say "unendlich viele, wenn n > m".

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared every part of the two editions and found no difference in content:

- **Goal 1:** the condition $b_3 = 2b_1 - b_2$, the example $\mathbf{b} = (2,1,3)$ with $\mathbf{x}_p$ and both special solutions, the line $(1,0) + c(-1,1)$, and the $(2,1)/(4,2)/(6,3)$ example with $(1,0) + t(-1,2)$ and the point $(0,2)$ all match.
- **Goal 2:** the rank rules, matrices $B$ and $C$, the $(1,2)/(0,k)/(0,0)$ example, and all four rank cases match.
- **Goal images and comics:** the comic matrices, vectors and answers match, and the goal-image coordinates agree. The English first image omits the right-hand side $\mathbf{b} = (1,2)$ and the "dashed" detail from the German description, but the geometry is the same, so I count this as description wording only.
- **Closing task:** item 1 and items 2(a)–(f) are the same, including the matrices, $t$, the sizes, and the pass mark of 11 of 13.
- **Model solution:** every number and formula matches, including $(1,-1,0)$, $(-3,-1,1)$, $(0,-4/3,1/3)$, $\mathbf{b} = (4,4,-4)$, $t = 4$, and the example $\mathbf{b} = (1,0,0)$.
- **Scoring:** the step points and sub-splits are identical, and both editions total 13 points. The indispensable performances have the same partial points and ceilings, and the three cards say the same.

English edition: equivalent
