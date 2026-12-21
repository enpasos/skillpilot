# Reading of the path · Pivots, Basislösungen und $R$

| | |
|---|---|
| Block | Pivots, Basislösungen und $R$ (`c4de9da1-bca0-535c-b913-8aa95bbe4f3c`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:b79a6cabc37a7eaeb6f855cb00a7c1abd14f2ae3d05cd838661533e45aac8e45` |
| priorKnowledgeSha256 | `sha256:e06f841c2be27f5f6667f422b7a0d9cf25dcb424c1b6700c468896a94bbcc8d9` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 10: Pivots, Basislösungen und R

## 1. The path

**Big question.** How can all solutions of Ax = 0 be described with a few vectors? The three goals answer it in the order rank and pivots, then special solutions, then R and N = [−F; I].

**Goal 1: pivots and rank of a rectangular matrix.**
- **What it teaches.** Elimination on an m×n matrix. A column with no nonzero entry in the current row or below gets no pivot, and the search continues in the next column in the same row. The result is the echelon form U, with pivot columns, free columns and rank r. The goal also states N(U) = N(A).
- **Carrying example.** The 3×4 matrix reduced to U with r = 2. It shows the skipped columns, the zero row, and how to trace the zero row back to a combination of the original rows (row 3 = 2·row 1 − row 2).
- **Second example.** The h-parameter example shows a pivot to the right of a skipped column and a rank that depends on a parameter.
- **After the goal.** The learner can eliminate, name pivot and free columns, count the rank, and express a zero row as a combination of original rows.
- **From example to method.** The general rule is stated in the text before the example, so the step is explicit.
- **Weak point.** N(U) = N(A) is asserted without a reason. Only the prior-knowledge phrase "damit die Gleichungen dieselben Lösungen behalten" supports it.

**Goal 2: special solutions.**
- **What it teaches.** Pivot and free variables. For each free variable, set it to 1 and the other free variables to 0, then back-substitute. This gives n − r special solutions, and N(A) is the set of their combinations.
- **Carrying example.** The U from goal 1, with s₁ = (−1,1,1,0) and s₂ = (−5,−2,0,1).
- **Completeness argument.** Given in the text. A combination u·s₁ + v·s₂ has free entries (u,v), and a difference of two solutions with equal free entries is zero because back-substitution forces the pivot entries.
- **Comic.** It covers why (1,1) is not a special solution.
- **After the goal.** The learner can find the special solutions and justify that their combinations fill N(A).
- **From example to method.** Explicit. All examples have the pivots in front.

**Goal 3: reduce to R and read off N.**
- **What it teaches.** Normalize the pivots and clear above them, giving R = [I F; 0 0] and N = [−F; I].
- **Carrying example.** The goal 1 example gives R, F and N. The columns of N agree with the special solutions found in goal 2.
- **Pivots not in front.** Two things handle this case: the second text example with rows (2,4,6,2) and (0,0,−3,6), and the comic R₂ with a free column between the pivots. The rule is that each special solution carries −1 times the free column of R in the pivot positions and a unit entry in the free positions. The text example also runs a partial reverse direction, from special solutions back to the free columns.
- **After the goal.** The learner can reduce to R and read N off, also when the pivots are not in front.
- **From example to method.** Explicit.

**Order.** The order helps. Rank and pivots come before the variables, and the variables come before reading from R. One drawback: back-substitution with a free column between pivots appears only in goal 3. Goal 2 shows only front pivots.

## 2. My solution

A = [[1,3,−2,0],[−2,−4,6,−4],[1,5,0,q]].

### Item 1

Elimination:
- R₂ ← R₂ − (−2)R₁ gives (0,2,2,−4). So ℓ₂₁ = −2.
- R₃ ← R₃ − 1·R₁ gives (0,2,2,q). So ℓ₃₁ = 1.
- R₃ ← R₃ − 1·R₂ gives (0,0,0,q+4). So ℓ₃₂ = 1.

The pivots are 1 in column 1 and 2 in column 2.
- **Skip.** In row 3, column 3 has entry 0 and nothing lies below it, so there is no pivot candidate. I skip column 3, stay in row 3, and continue in column 4 with entry q+4.

U = [[1,3,−2,0],[0,2,2,−4],[0,0,0,q+4]].

- **Rank 2.** This holds exactly for q = −4. Then row 3 is zero, the pivot columns are 1 and 2, and the free columns are 3 and 4.
- **Rank 3.** For q ≠ −4, q+4 is a third pivot in column 4. The pivot columns are 1, 2 and 4, and column 3 is the only free column.

**Row 3 for q = −4.**
- From the steps: new R₂ = R₂ + 2R₁, and new R₃ = R₃ − R₁ − (R₂ + 2R₁) = 0. So R₃ = 3R₁ + R₂.
- Check: 3(1,3,−2,0) + (−2,−4,6,−4) = (1,5,0,−4). ✓

**Same null space.** Each step adds a multiple of one row to another. Every solution of A x = 0 therefore satisfies U x = 0. The steps can be undone by adding the multiples back, so every solution of U x = 0 also satisfies A x = 0. Hence N(A) = N(U).

### Item 2 (q = −4)

- **Variables.** The pivot variables are x₁ and x₂. The free variables are x₃ and x₄.
- **Equations.** Row 2 gives 2x₂ + 2x₃ − 4x₄ = 0, so x₂ = −x₃ + 2x₄. Row 1 gives x₁ = −3x₂ + 2x₃ = 5x₃ − 6x₄.
- **s₁** with (x₃,x₄) = (1,0): x₂ = −1 and x₁ = 5, so s₁ = (5,−1,1,0).
- **s₂** with (0,1): x₂ = 2 and x₁ = −6, so s₂ = (−6,2,0,1).
- **Check.** A s₁ = (5−3−2, −10+4+6, 5−5) = 0. A s₂ = (−6+6, 12−8−4, −6+10−4) = 0. ✓

**Completeness.**
- Let x ∈ N(A) have free entries (u,v).
- Then u·s₁ + v·s₂ is also in N(A), because N(A) is a subspace, and it has the same free entries.
- The difference lies in N(A) and has zeros in both free positions.
- Back-substitution then forces zeros in x₂ and x₁ as well.
- So x = u·s₁ + v·s₂, and the combinations of s₁ and s₂ fill N(A).

**Other q.** For q ≠ −4, r = 3 and n − r = 1, so there is one special solution.
- Row 3 gives (q+4)x₄ = 0, so x₄ = 0.
- With x₃ = 1, row 2 gives x₂ = −1, and row 1 gives x₁ = 3 + 2 = 5.
- So s = (5,−1,1,0), independent of q.
- Check on row 3 of A: 5 − 5 + 0 + q·0 = 0. ✓

### Item 3 (q = −4)

- **Reduction.** Divide R₂ of U by 2 to get (0,1,1,−2). Subtract 3 times it from R₁ to get (1,0,−5,6).
- **R** = [[1,0,−5,6],[0,1,1,−2],[0,0,0,0]].
- **F** = [[−5,6],[1,−2]].
- **N** = [−F; I] = [[5,−6],[−1,2],[1,0],[0,1]].
- **Assignment.** Column 1 of N is (5,−1,1,0) = s₁, and column 2 is (−6,2,0,1) = s₂. ✓

**Reconstruction of R̃.**
- **Rank and free count.** R̃ is 2×4 with no zero row, so it has two pivots, r = 2, and n − r = 2 free variables.
- **Pivot columns.** A special solution has a 1 at its own free position and 0 at the other free position. Position 2 has values (1,0) across (s₁,s₂), and position 4 has (0,1). Positions 1 and 3 have (3,−4) and (0,5), which are not unit patterns. So the free columns are 2 and 4, and the pivot columns are 1 and 3.
- **Shape.** R̃ = [[1,a,0,b],[0,0,1,c]], where the free columns are (a,0)ᵀ... wait, written in general form: free column 2 is (a,d)ᵀ and free column 4 is (b,e)ᵀ.
- **Reading F.** The pivot entries of a special solution are −1 times the free column of R̃.
  - s₁ = (3,1,0,0) gives free column 2 = (−3,0)ᵀ.
  - s₂ = (−4,0,5,1) gives free column 4 = (4,−5)ᵀ.
- **Result.** R̃ = [[1,−3,0,4],[0,0,1,−5]].
- **Check.** R̃·s₁ = (3−3, 0) = 0. R̃·s₂ = (−4+4, 5−5) = 0. ✓

**Method note.** I used only the path's methods. The natural alternative for completeness is a dimension count (n − r vectors). The path does not teach it, and the difference argument in goal 2 replaces it.

## 3. Gaps

No blocking gap. Three minor ones:

1. **Item 3, reconstruction of R̃.**
   - **Assumed.** The learner must identify the free positions from the special solutions alone, that is, find the positions where the entries of the two solutions form the unit pattern, and see that this choice is unique.
   - **What the path has.** Goal 2 says each special solution has one free entry 1 and the others 0. Goal 3 hints at the reverse direction only in an example where the free positions are already known.
   - **Severity.** Minor. The learner can bridge it.

2. **Item 2, other q.**
   - **Assumed.** Back-substitution when a free variable (x₃) lies between pivot variables and the last pivot (x₄) comes after it.
   - **What the path has.** Goal 2's examples all have the pivots in front. The middle-free-column case appears only in goal 3. It is available by closing-task time.
   - **Severity.** Minor.

3. **Item 1, "Warum haben A und U denselben Nullraum?"**
   - **What the path has.** The path asserts N(U) = N(A) and gives no reason beyond "same solutions". The reversibility of the row steps, which gives the other inclusion, is not spelled out.
   - **Severity.** Minor. The learner can bridge it.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 10 (Pivots, Basislösungen und R), part B

## 1. Comparison with the official solution

Every result agrees item by item. I checked each against the original matrix.

- **Item 1.**
  - Multipliers ℓ21 = −2, ℓ31 = 1, ℓ32 = 1.
  - U has last row (0,0,0,q+4).
  - The skip of column 3, with continuation in row 3 and column 4, is the same.
  - Rank 2 holds exactly for q = −4, otherwise rank 3.
  - Pivot columns are 1,2 (q = −4) or 1,2,4 (otherwise).
  - r3 = 3r1 + r2.
  - N(A) = N(U) by reversible row operations.
- **Item 2.**
  - s1 = (5,−1,1,0), s2 = (−6,2,0,1).
  - For q ≠ −4 there is one special solution, again (5,−1,1,0).
  - Completeness: I used the difference argument and the official solution uses the parametrisation (5u−6v, −u+2v, u, v). Both are valid, and the rubric credits both.
- **Item 3.**
  - R, F and N agree.
  - R̃ = [[1,−3,0,4],[0,0,1,−5]] with pivot columns 1 and 3.
  - Free positions 2 and 4 are unique, because no other pair of positions shows the (1,0)/(0,1) pattern.
- **Errors in the official solution or rubric:** none. All numbers check, and the weights sum correctly (5.0 + 5.0 + 5.0 = 15).
- **Part A examples:** I re-checked the examples in the goal texts and comics. All are correct.

**Intermediate claims in my first answer that were wrong:**
- In the R̃ reconstruction I wrote "wait" and then a "corrected" general shape in which free column 2 is (a,d)ᵀ. This is wrong: the second row's pivot is in column 3, so the entry in row 2, column 2 is 0 in reduced echelon form. My first form, (a,0)ᵀ, was right. The final numbers were unaffected.
- I said the h-example shows "a rank that depends on a parameter". In the printed example the rank is 2 for every h. Only the hypothetical variant with row 2 = 2·row 1 drops to rank 1 at h = 6.
- I said N(U) = N(A) is "asserted without a reason". Goal 1 gives the basis, "Zeilenumformungen erhalten die Lösungen", and the rubric accepts exactly that sentence.

## 2. My grade (rubric, step by step)

| Step | Earned |
|---|---|
| `echelon-staircase` | 1.5 rows + 0.5 multipliers + 0.75 reason + 0.25 same row + 0.25 column 4 = 3.25 |
| `echelon-backward` | 0.5 (zeroing q+4 via the case split) |
| `echelon-rank` | 0.25 |
| `echelon-columns` | 0.5 |
| `echelon-rows` | 0.25 + 0.25 = 0.5 |
| `special-first` | 0.5 + 1.25 = 1.75 |
| `special-second` | 0.5 + 1.25 = 1.75 |
| `special-nullspace` | 0.25 + 0.25 + 0.5 = 1.0 |
| `special-count` | 0.25 |
| `special-other` | 0.25 |
| `reduced-divide` | 1.5 |
| `reduced-r` | 0.75 |
| `reduced-nullspace` | 1.25 + 0.25 = 1.5 |
| `reduced-pivots` | 0.5 |
| `reduced-backward` | 0.75 |

**Total: 15/15, so the learner passes.** The muddled "(a,d)ᵀ" line could cost at most 0.5 as a small error. The result would then be at least 14.5, still a pass.

## 3. Fair grading

**(a) Other correct methods.**
- *Direct Gauss–Jordan from A to R.*
  - Ledger: staircase 3.25 + divide 1.5 via the earlier reduction + the rest unchanged = 15.
  - Documented row swaps and scalings are covered by the staircase text.
- *q via coefficient comparison* (a − 2b = 1, 3a − 4b = 5, hence a = 3, b = 1, and q = −4): `echelon-backward` 0.5 and `echelon-rows` 0.25 are credited.
- *Completeness via −F(u,v) from R:* explicitly credited, including in Part 3. The rubric also credits the parametrisation of Part 2.
- *R̃ by guess and check:* credited only if the pivot choice is justified and both products are shown. This is acceptable and mathematically sufficient.
- *Special solutions derived from R instead of U:* credited. The task says "deiner Stufenform"; R is a Stufenform, so there is no conflict.

I found no correct taught route that is penalised.

**(b) Small errors.** The rule is "at most 0.5, only at the origin". I tested three slips.
- **S1: sign slip in s2 = (6,−2,0,1).**
  - `special-second` vector 0.5 → 0, derivation 1.25 kept.
  - `reduced-nullspace` keeps 1.5 ("Zuordnung über die freien Werte trotz abweichender Zahlen").
  - Total 15 − 0.5 = 14.5.
- **S2: slip in the last row, q−4 instead of q+4, followed correctly.**
  - `echelon-staircase` row calculation 1.5 → 1.0.
  - q = 4 is then carried forward with full follow-on credit.
  - Total 14.5. The final q is wrong yet costs only 0.5, which is by design under the follow-on rule.
- **S3: wrong sign in one entry of R, with N read correctly from the learner's own F.**
  - `reduced-divide` 1.5 → 1.0.
  - `reduced-r`, `reduced-nullspace` and `reduced-pivots` keep full credit.
  - Total 14.5.

The exception is a sign never shown to be negated. A script with N = [F; I] copied unchanged, or R̃ = [[1,3,0,−4],[0,0,1,5]] with no negation shown, triggers the Part 3 limit of 1.75. Total 10 + 1.75 = 11.75, which fails. This is explicit in the rubric but severe for what looks like one slip.

**(c) Can a script pass without an indispensable performance?** No. Every goal has a performance whose omission fails. The ceilings are correct and attainable. Each script below shows the core is absent and supplies everything else.

- **`echelon-form` (goal 1).** The script gives U (bare or with row work) but no stated reason for skipping column 3.
  - Staircase = 0 by the zero rule.
  - Backward 0.5 + rank 0.25 + columns 0.5 + rows 0.5 = 1.75.
  - Special steps 5.0, reduced steps 5.0.
  - Total 11.75, which equals 15 − 3.25. The stated partial of 0 is right, and the ceiling is attainable.
  - Valid but different, a script that omits only the row work: it also reaches exactly 11.75.
- **`special-solutions` (goal 2).** The script gives bare s1, s2 with labelled variables, or both derivations without a completeness argument.
  - Both cases are capped at 0.5 + 0.5 + 0.25 = 1.25. Two derivations without completeness earn nothing extra.
  - Plus echelon 5.0, count and other 0.5, reduced 5.0.
  - Total 11.75, matching the ceiling.
  - Inverse check: Part 3 evidence of the form "x_pivot = −F·x_free for arbitrary values" would itself prove completeness, and the rubric credits it. That is a core shown elsewhere, not a bypass. Numeric N alone does not prove completeness.
- **`reduced-form` (goal 3).** The cap is 1.75 for all five steps in every variant.
  - *No R̃:* divide 0.5 + R 0.75 + reading 0.5 = 1.75.
  - *No reading of N:* divide 0.5 + R 0.75 + pivots 0.25 + matrix 0.25 = 1.75.
  - *Bare R only:* R 0.75 + reading 0.5 + pivots 0.25 + matrix 0.25 = 1.75.
  - Each total is 10 + 1.75 = 11.75.

For `echelon-form`, a displayed U with the column-3 zero is also the evidence for `echelon-columns` ("gezeigte letzte Zeile genügt"). Strict wording still requires a stated reason for the 0.75 (see the first finding).

## 4. Gaps revised

- **N(U) = N(A).** The path sentence in goal 1 is accepted by the rubric as a reason. The gap shrinks, and the sentence is a near-free point (see the `echelon-rows` finding). Reversibility is not taught explicitly, but the row-combination alternative is, and the rubric accepts both.
- **Free positions from the vectors in the R̃ reconstruction.** The goal 3 text example runs the reverse direction, but only with known free positions. The rubric does not demand a uniqueness proof. The gap is minor.
- **Back-substitution with a free column between pivots (item 2, other q).** Taught in goal 3 and available at closing time. No change.
- **Part B uses nothing beyond the path** apart from the untaught dimension-count route, which is allowed only as an optional alternative (see the `special-nullspace` finding).

## 5. Cards

All three are mathematically correct. Card 3 assumes the pivot-front block form given in its own front, which is consistent with goal 3. None is a shared card with an unmet release condition. None covers the skip rule or the reverse reading of free columns, which the closing task tests (see the cards finding).

## Findings

- **listed (E)** · step `echelon-staircase` (with `echelon-columns`) · The 0.75 reason ("in Spalte 3 kein Eintrag ungleich null ab Zeile 3") must be stated, while `echelon-columns` accepts the "gezeigte letzte Zeile" as justification. A script with U and "Spalte 3 frei" but no sentence scores 11.75 under the strict reading and 15 under a lenient one. · Reason for the label: the step text and the task ("zeige … warum") demand an explicit reason, so a careful grader resolves it to 11.75; the neighbouring "gezeigte Zeile" clause makes this a near miss, not a wrong result.
- **listed (E)** · steps `reduced-nullspace` and `reduced-backward` · "Fehlt einmal das gemeinsame Minus" (slip, 14.5) and "beide Spalten unverändert übernommen, Bezug zu −F nirgends gezeigt" (cap, 11.75) can describe the same script, N = [F; I] after a stated general formula N = [−F; I]. The hinge is whether −F is shown for both concrete columns, and a bare general formula is "unbenutzt", which counts as not shown. · Reason for the label: the rubric's own hinge ("für beide konkreten Spalten nachgewiesen", "unbenutzte Formel") settles it for a careful grader.
- **listed (E)** · step `special-nullspace` · "jeder andere schlüssige Beweis" would admit a dimension or rank argument that the path does not teach, and grader strictness may vary. · Reason for the label: quoting goal 2's bare assertion is excluded, and a grader tests whether an argument actually proves completeness, so a wrong result is not forced.
- **note** · step `special-nullspace` · The completeness-point paragraph ("0,25 … und 0,5 …") carries no step id, and the other special steps refer to it as "Schritt zum ganzen Nullraum". It sums to 1 P inside `special-nullspace`. · Reason for the label: layout only, with no effect on points.
- **note** · steps `reduced-pivots` and `reduced-backward` · A single unflipped sign in R̃ with no negation shown drops an otherwise perfect script from 15 to 11.75, despite the "small error ≤ 0.5" rule. The rubric states this explicitly. · Reason for the label: a wish about point distribution, not an error.
- **note** · step `echelon-rows` · The 0.25 for N(U) = N(A) is earned by quoting the path sentence "Zeilenumformungen erhalten die Lösungen", which restates the claim. · Reason for the label: the rubric allows it deliberately, and the demand is low.
- **note** · general · A last-row sign slip (S2) yields the wrong final q = 4 yet scores 14.5 under the follow-on rule. The learner's s2 is then not in N(A), but it is consistent with the learner's own U. · Reason for the label: this is the stated design of the follow-on rule, not a defect.
- **note** · general · The task says "deiner Stufenform", but the rubric also accepts derivation from R. · Reason for the label: R is a Stufenform, so there is no conflict.
- **note** · cards · The three cards are correct. None covers the skip-column rule or reconstructing R̃ from special solutions. · Reason for the label: a wish about coverage, not an inconsistency.
- **note** · general · Gap list revision (section 4): the N(U) = N(A) gap is mostly closed by the goal 1 sentence, and the reverse reading of free positions is partly taught in goal 3. · Reason for the label: bridgeable by a careful learner with what the path teaches.
- **note** · general (my first answer) · The R̃ shape line "free column 2 is (a,d)ᵀ" was wrong; d = 0 is forced. · Reason for the label: the slip is mine, in a non-final claim, and the final numbers were right.
- **note** · general (my first answer) · The remark that the h-example shows a parameter-dependent rank was inaccurate; only the hypothetical variant does. · Reason for the label: a misdescription of an example in my first answer, with no effect on the block.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Big question.** Both ask how a few vectors describe all solutions of Ax = 0. Equivalent.

**Goal 1 (pivots and rank).**
- The worked example has the same A, the same steps (row 2 − 2·row 1, then row 3 + new row 2), the same U, pivots 1 and −3, r = 2, pivot columns 1 and 2, and free columns 3 and 4. Both give row 3 = 2·row 1 − row 2, and I confirmed it: (2,−2,4,6) − (2,−5,7,0) = (0,3,−3,6).
- The skipped-column example has the same rows. Both give the lower entries −3 and h−6, a pivot of −3 in column 4 for every h, and the same remark that the rank drops to one at h = 6 if row 2 were twice row 1.
- The comic matrices A and U and the Panel 4 matrix U₂ agree, and the answer is the same (r = 2, pivot columns 1 and 4, free columns 2 and 3). I confirmed row 3 = row 2 − row 1 in the comic.
- The image, stumbling block, pilot's question and lecture segments agree.

**Goal 2 (special solutions).**
- The example U, the two back-substitutions (x₂ = 1, x₁ = −1; x₂ = −2, x₁ = −5), s₁ and s₂ and the count n − r = 2 all agree. So do s₁ + s₂ = (−6,−1,1,1) and the "no free variables" statement.
- The comic U gives s₁ = (3,2,1,0) and s₂ = (−6,−1,0,1) in both editions. I confirmed 2s₁ + s₂ = (0,3,2,1) and U·(0,3,2,1) = 0.
- The reasoning that a combination with two free ones is not special is the same.

**Goal 3 (reduced form R).**
- U → R, F and N for the example agree. I confirmed (0,1,−1,2) added to row 1 gives (1,0,1,5).
- The non-leading-pivot example has the same rows. Both give the normalized rows (1,2,0,7) and (0,0,1,−2), the special solutions (−2,1,0,0) and (−7,0,2,1), and the free columns (2,0) and (7,−2). I verified all of these.
- The comic R, F and N agree (R₂ example: s₁ = (−4,1,0)). The −F sign story is the same.
- The core idea in the English "Pivots & Rank" comic refers to "the comic 'Elimination'". This is a cross-reference only and changes nothing the learner does, so I do not count it.

**Prior-knowledge list and full prior texts.** All 12 goal ids and titles agree. I checked every number in the full texts:
- the elimination examples (multiplier 2, −3z = −3, z = 3, y = 4, x = 1);
- the classification examples (t = 2, t = 9 giving (3,0) and (5,1), t = 8 giving (3,8));
- the planes P and Q ((1,−5,−3), (1,3,1) + (1,−1,1) = (2,2,2));
- the matrices A and B and A(2,−1) = (−1,−1,−1);
- the column-space plane (1,2,0) and (0,1,1);
- the nullspace example (1,−1,−1), 10/3, (0,0,1) + (1,−1,0) → (8,−4), and rows (2,3) and (4,6).

All are identical and arithmetically consistent.

**Closing task.** The matrix A, the three items, the R̃ data ((3,1,0,0) and (−4,0,5,1)), the pass requirements, the "one sentence" instruction, the slip rule (at most 0.5, only in its own step), the carry-forward rule, the maintained-misconception rule and the practice links (problems, skipped numbers) all agree.

**Scoring (15 points, pass mark 12).**
- echelon-staircase 3.25 = 1.5 + 0.5 + 0.75 + 0.25 + 0.25 in both. A missing row gives 3.00 in both. Partial multipliers earn 0.25 in both. Zero applies in both without elimination or without a valid reason for skipping.
- echelon-backward 0.5, with 0.25 for an unsupported value. echelon-rank 0.25. echelon-columns 0.5 (0.25 per case). echelon-rows 0.25 + 0.25, with the same alternatives. All agree.
- special-first and special-second are each 1.75 = 0.5 + 1.25, with the same cap of 0.5 unless all three proofs are present. special-nullspace is 1 = 0.25 + 0.25 + 0.5, with 0.75 if only the identification is missing. The shared cap is 1.25, with at most 0.5 per vector and 0.25 in total. special-count and special-other are 0.25 each. All agree, and the (5u−6v, −u+2v) formula checks out.
- reduced-divide 1.5, reduced-r 0.75, reduced-nullspace 1.5 (1.25 + 0.25), reduced-pivots 0.5 and reduced-backward 0.75 agree. The cap of 1.75 is the same, as are the sub-caps (0.5 reduction, 0.5 reading, 0.25 pivot, 0.25 matrix, 0.75 for R) and the reduced-nullspace, reduced-pivots and reduced-backward caps of 0.5, 0.25 and 0.25 when other proofs are missing. The sums are 5.0 + 5.0 + 5.0 = 15 in both.
- Omission, alternative route and slip: an omitted derivation, completeness proof or reduction triggers the same caps in both. A correct alternative earns the same points in both. A dropped common minus or a single wrong sign costs at most 0.5 with no cap in both. Copying F or the pivot values (3,0) and (−4,5) without a sign change is capped at 1.75 for item 3 in both.

**Model solution.** The multipliers (−2, 1, 1), the rows (0,2,2,−4) and (0,2,2,q), the last row (0,0,0,q+4), U, rank and pivot columns per case, the relation r₃ = 3r₁ + r₂, s₁ = (5,−1,1,0), s₂ = (−6,2,0,1), R, F and N, the pivot positions 1 and 3, the free columns (−3,0) and (4,−5), and R̃ are all identical. I checked that R̃ times both given vectors gives zero.

**Indispensable performances.** The three performances have the same steps, the same partial points (0, 1.25, 1.75) and the same ceiling of 11.75, which is below the pass mark.

**Cards (3).** The rank card, the special-solutions card (one per free variable, n − r) and the N = [−F; I] card are identical in content.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:b79a6cabc37a7eaeb6f855cb00a7c1abd14f2ae3d05cd838661533e45aac8e45`, priorKnowledgeSha256 `sha256:6c618280a7bbe4ddc9c2e4afb9fe33913b1a86bdfd8d4364c21e21aa26d9e21d`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
