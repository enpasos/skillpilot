# Reading of the path · Was die Elimination zeigt

| | |
|---|---|
| Block | Was die Elimination zeigt (`46ff39c9-c271-5f8f-88a5-c431cc07e1a8`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:a7912f96bb8b5fbdf81ee429a103ef39c217d5fedf583787d266e02634dec9ca` |
| priorKnowledgeSha256 | `sha256:b3ecad054451db8ea9886dade06939a48d8acd5d528c27b001427ff6fd0d7e8a` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 3, "Was die Elimination zeigt"

## 1. The path

**Big question.** How do you find the solution, and how do you notice along the way that there is none or infinitely many? The three goals answer this in order: eliminate, substitute back, then classify by pivots and the right-hand side.

**Goal 1: Eliminate to upper triangular form.**
- **What it teaches:**
  - the augmented matrix;
  - pivot search in the current column, at or below the current row;
  - a row swap if the candidate is 0;
  - skipping to the next column if there is no candidate, staying in the same row;
  - the multiplier a_ij/a_kj with R_i ← R_i − m·R_k;
  - applying every operation to the whole row including the right-hand side.
- **Carrying examples:**
  - the 2×2 system with multiplier 2;
  - the 3×3 zero-pivot example, which shows a swap and a skipped column.
- **What the learner can do afterwards:** carry out elimination, name pivots, multipliers and swaps, and justify a pivot choice.
- **Step from example to method:** explicit. The rule is stated in general form (the a_ij/a_kj formula, "go to the next column and stay in the same row") before or alongside the examples.
- **Weaknesses:**
  - The skipped-column example skips only the first column and ends in a degenerate staircase (the x column is entirely 0).
  - That example never says what to do after the skip beyond the first elimination step. It also stops at "−3z = −3" without completing the system.
  - No example has a zero pivot candidate with a parameter.
  - A multiplier of 0 (the entry below the pivot is already 0) is not mentioned. It is covered only by the formula.

**Goal 2: Back substitution.**
- **What it teaches:** solving from the bottom row upward when all diagonal entries are nonzero.
- **Carrying example:** the 3×3 triangular system, with image and comic.
- **What the learner can do afterwards:** solve any triangular system with a full diagonal.
- **Step from example to method:** explicit and simple. The comic's Pilot answer mentions what happens with a 0 on the diagonal ("0z = 0 … z = 2 from a row above") but does not teach how to proceed.
- **Order:** the goal sits correctly between elimination and classification.

**Goal 3: Classify solutions.**
- **What it teaches:**
  - singular means fewer pivots than unknowns;
  - a contradictory row 0 = nonzero means no solution;
  - a missing pivot without contradiction means a free variable and infinitely many solutions;
  - solvability is equivalent to b lying in the span of the columns;
  - both the row picture and the column picture.
- **Carrying examples:**
  - x+y=1, 2x+2y=t;
  - x−2y=3, 3x−6y=t. This one is worked in the most detail: the elimination gives 0=t−9, then x=3+2y, then two sample solutions.
- **What the learner can do afterwards:** decide the number of solutions after elimination and explain it in both pictures.
- **Step from example to method:** explicit through the "In one sentence" and "Core idea" statements. The general rule (pivots in all columns, a missing pivot, consistency) is stated in the goal text.
- **Weaknesses:**
  - Free variables are treated briefly. The only parametrization worked is a 2×2 case with one equation left.
  - There is no 3×3 singular example and no example with a column skipped in the middle.
  - A three-plane picture of the singular case (a line in the third plane, or a parallel plane) is not shown.
  - The goal image uses t = 4 while the comic uses t = 3. This is harmless.
- **Order:** the order helps. Classification comes after the two mechanical skills and uses both pictures from the prior knowledge.

## 2. My solution

**Task 1, original system.**

Augmented rows: (2, −1, 0 | 1), (4, −2, 1 | 4), (2, 1, 1 | 9). First pivot: 2 in row 1, column 1.
- R2 ← R2 − 2·R1 (multiplier 4/2 = 2) gives (0, 0, 1 | 2).
- R3 ← R3 − 1·R1 (multiplier 2/2 = 1) gives (0, 2, 1 | 8).

Second column, current row 2: the entry is 0, the entry in row 3 is 2 ≠ 0. I swap R2 and R3 and take the pivot 2. The row below is (0, 0, 1 | 2). Its entry in column 2 is already 0 (multiplier 0/2 = 0), so nothing more is needed. The third pivot is 1.

Pivots: 2, 2, 1. Triangular system:
- 2x − y = 1
- 2y + z = 8
- z = 2

Back substitution: z = 2. Then 2y = 8 − 2 = 6, so y = 3. Then 2x = 1 + 3 = 4, so x = 2. The solution is (2, 3, 2).

Check:
- Eq. 1: 4 − 3 = 1 ✓
- Eq. 2: 8 − 6 + 2 = 4 ✓
- Eq. 3: 4 + 3 + 2 = 9 ✓

Number of solutions: exactly one.
- **Row picture:** each pivot column is determined, so the three planes meet in exactly one point, (2, 3, 2).
- **Column picture:** the columns are (2, 4, 2), (−1, −2, 1), (0, 1, 1). Weights 2, 3, 2 give (4, 8, 4) + (−3, −6, 3) + (0, 2, 2) = (1, 4, 9) = b ✓. Because there are three pivots, these weights are the only ones.

**Task 1, parameter t.**

Row 2 is (4, t−2, 1 | 4). After R2 − 2R1 it is (0, t, 1 | 2). Row 3 is (0, 2, 1 | 8). The pivot candidates in column 2 are t (row 2) and 2 (row 3).

- **No swap needed, t ≠ 0:** the pivot is t. Multiplier 2/t gives R3 − (2/t)R2 = (0, 0, 1 − 2/t | 8 − 4/t). The third pivot is (t−2)/t, which is nonzero iff t ≠ 2. So three pivots without a swap for t ∉ {0, 2}.
- **t = 0:** the candidate in row 2 is 0 and row 3 has 2, so a swap is necessary. Then the pivot is 2, the row below is (0, 0, 1 | 2), and the third pivot is 1. Three pivots only with a swap.
- **t = 2:** the rows are (0, 2, 1 | 2) and (0, 2, 1 | 8). The pivot is 2 with or without a swap, and the elimination gives (0, 0, 0 | ±6). The third column gets no pivot either way. This system is also inconsistent.

Cross-check with a swap for general t: the pivot is 2, and the third row becomes (0, 0, 1 − t/2 | 2 − 4t). Its entry is nonzero iff t ≠ 2 ✓.

**Task 2.** The third equation is 2x − y + 2z = s, so row 3 is (2, −1, 2 | s).
- R2 − 2R1 gives (0, 0, 1 | 2).
- R3 − 1·R1 gives (0, 0, 2 | s−1).

Column 2 has no nonzero candidate in rows 2 and 3, so no reordering of those rows can give column 2 a pivot. I skip to column 3 and stay in row 2. Pivot: 1 in row 2, column 3. Then R3 − 2·R2 gives (0, 0, 0 | s−5).

- **Pivots:** columns 1 and 3 only.
- **Last equation:** 0 = s − 5.
- **Solvable:** only for s = 5.
- **s ≠ 5:** the last equation is a contradiction, so 0 solutions.
- **s = 5:** the last row is 0 = 0 and y is free. From z = 2 and 2x − y = 1 we get x = (1+y)/2, so every real y gives exactly one solution, ((1+y)/2, y, 2). That is infinitely many solutions.
- **Two solutions:** y = 1 gives (1, 1, 2). y = 3 gives (2, 3, 2). Check of (1, 1, 2): 2−1 = 1; 4−2+2 = 4; 2−1+4 = 5 ✓.
- **No s gives exactly one solution.**

*Row picture.*
- The common points of planes 1 and 2 are those with 2x − y = 1 and z = 2. The reduced rows have the same solutions as the original two equations. This is the line ((1+y)/2, y, 2).
- On this line 2x − y + 2z = 1 + 4 = 5. For s = 5 the whole line lies in plane 3. For s ≠ 5 no point of it does, and the three planes have no common point.

*Column picture.*
- The columns are (2, 4, 2), (−1, −2, −1), (0, 1, 2), and column 2 = −½ · column 1. The right-hand side is b = (1, 4, s).
- For s = 5 there are infinitely many ways to write b as a combination of the columns: weights ((1+y)/2, y, 2), e.g. (1, 1, 2) and (2, 3, 2). Check of (1, 1, 2): (2, 4, 2) + (−1, −2, −1) + (0, 2, 4) = (1, 4, 5) ✓. Check of (2, 3, 2): (4, 8, 4) + (−3, −6, −3) + (0, 2, 4) = (1, 4, 5) ✓.
- For s ≠ 5 there are 0 ways, since b is not in the span of the columns.
- The same elimination supports both pictures.
- **General reason for infinitely many:** y has no pivot and there is no contradiction, so y is free. Each real y gives exactly one x and z.

**Alternative methods.** I would naturally also consider determinants or a rank argument for the t-classification. The path does not teach these, but elimination gives an equivalent route. I would also have expressed the two-plane intersection as a line. The path never names this, but the elimination output gives it directly.

## 3. Gaps

1. **Task 1 (t-part), parameter-dependent elimination.**
   - *Assumed:* elimination with a symbolic entry t (multiplier 2/t, case split t = 0, entry (t−2)/t). No worked example has a parameter in the coefficient matrix. Goal 3 puts the parameter only in b.
   - *Severity:* minor. It is school algebra, and the pivot rule plus goal 3's remark on swaps in singular matrices cover the logic.

2. **Task 1 (t-part), "even with a swap not" (t = 2).**
   - *Assumed:* the learner recognises that a swap cannot rescue the case where both candidates are equal nonzero. Goal 3 says only that a swap can replace a zero candidate, including in a singular matrix.
   - *Severity:* minor. A direct second computation settles it.

3. **Task 2, staircase after skipping column 2.**
   - *Assumed:* skip a middle column, place the pivot in column 3 of row 2, and continue eliminating beneath it. Goal 1 states the rule in general but only illustrates it for the first column. The triangular form is then not a true diagonal-pivot triangle.
   - *Severity:* minor.

4. **Task 2, back substitution with a free variable in a 3×3 case.**
   - *Assumed:* parametrizing the solution set when the middle variable is free. Goal 2 requires nonzero diagonal entries throughout. Goal 3 shows this only in a 2×2 case, x = 3+2y.
   - *Severity:* minor.

5. **Task 2, common points of the first two planes.**
   - *Assumed:*
     - the common points of only two of the equations are the same before and after the elimination steps (goal 1 states this for the whole system);
     - the common set of two non-parallel planes is described by the reduced two-row system, i.e. a line.
   - *Severity:* minor. The learner can read the set off from the reduced rows.

6. **Multiplier of 0 (Task 1).**
   - *Assumed:* stating a multiplier of 0, or no step, when the entry below the pivot is already 0.
   - *Severity:* minor. The general formula gives it.

No blocking gap found.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 3, "Was die Elimination zeigt": part B check

## 1. Comparison with the official solution

| Item | My first answer | Official | Who is right |
|---|---|---|---|
| Original, first column | R2−2R1 → (0,0,1\|2); R3−R1 → (0,2,1\|8); multipliers 2 and 1 | same | identical |
| Next pivot | swap rows 2 and 3, pivots 2, 2, 1 | same | identical |
| Original solution | (2,3,2); one solution, one point, one weighting | same | identical, verified in all three equations |
| t-part | after R2−2R1: (0,t,1\|2). No swap for t∉{0,2}, swap needed only at t=0, none helps at t=2 | same | identical. I rechecked both orders. Without a swap the last entry is 1−2/t. With a swap it is 1−t/2, with right-hand side 2−4t. Both vanish exactly at t=2. |
| Variant | last equation 0=s−5. Pivots in columns 1 and 3. Line ((1+y)/2, y, 2) | same, plus the row relation R3−2R2+3R1 | identical. 2·(4,−2,1)−3·(2,−1,0)=(2,−1,2) and 2·4−3·1=5. |
| Witnesses | (1,1,2) and (2,3,2) | (0,−1,2) and (1,1,2) | both pairs valid. Official (0,−1,2): −c₂+2c₃=(1,2,1)+(0,2,4)=(1,4,5). |
| Column relation | c₂=−½c₁ | c₁=−2c₂ | equivalent |

I found no mathematical error in the official solution or the scoring steps. The point values add up to 3.5+3.5+8.0=15, and the step references 3, 12, 13 and 15 point to the right steps. The six declared ceilings are arithmetically correct: 11.75, 11.75, 11.75, 11.75, 10 and 11.5.

## 2. My grade

**Elimination (3.5 of 3.5)**
- `elimination-first-column`: 1
- `elimination-multipliers`: 0.5
- `elimination-next-pivot`: 0.25 for the reason, 0.25 for the swap, 0.25+0.25 for the t-part, total 1
- `elimination-triangular-system`: 0.75
- `elimination-pivot-labels`: 0.25. The pivot positions are given in prose, not marked in the system. A strict grader could give 0, which would make the total 14.75.

**Substitution (3.5 of 3.5)**
- `substitution-start`: 0.25
- `substitution-middle`: 1.25
- `substitution-top`: 1.25
- `substitution-arithmetic`: 0.5
- `substitution-vector`: 0.25

**Classification (8.0 of 8.0)**
- `classification-unique`: 0.25
- `classification-missing-pivot`: 0.25+0.25+0.5+0.25=1.25
- `classification-consistent`: 1.5. The family is read as both a line and a set of weights, with a confirmed weighting.
- `classification-witnesses`: 0.5
- `classification-inconsistent`: 1.5
- `classification-elimination-cases`: 0.75+0.75+1.5=3

**Total: 15 of 15, or 14.75 under the strict reading of the pivot labels.** A learner who followed the path and worked like this passes.

## 3. Fair grading

**(a) Other correct methods.**
- *Row addition instead of a swap.* A learner who replaces R2 by R2+R3 and then eliminates in the next column gets 2y+2z=10 and −z=−2, with pivots 2, 2, −1 and the same solution.
  - The `elimination-next-pivot` text accepts "eine gleichwertige Umformung mit begründeter Wahl eines Pivots ungleich null".
  - Score: 15.
- *Last equation by one combination.* Writing R3−2R2+3R1 on the original rows gives 0=s−5.
  - `classification-missing-pivot` accepts this.
  - Score: 14.75, because the stepwise first-column clearing for the variant is missing unless it is shared with Task 1.
- *Parametrising by x instead of y* (family (a, 2a−1, 2)). Full credit, since `classification-consistent` accepts a derived family.
- *Row-swapped Task 2 start.* The last equation comes out as a non-zero multiple of 0=s−5, which is accepted.
- *Column-only proof for Task 2.* This is valid without elimination, but the task asks "Eliminiere weiter … gib die letzte Gleichung an". `classification-elimination-cases` gives 0 without that elimination, and the script scores 11.5. That follows from the task text, so I count it as fair.
- I found no correct route that a grader following the step texts would penalise.

**(b) Small errors.** Each probe is one slip carried on correctly.
- *Slip 1: R3−R1 gives right-hand side 7.* `elimination-first-column` falls to 0.5 (the rubric caps the cost at 0.5). The triangular system, substitution and classification are worked with the own values, since fractions do not simplify anything. Total 14.5, or 14.75 if only 0.25 is deducted.
- *Slip 2: y computed as 4 instead of 3.* `substitution-arithmetic` loses 0.5. The top equation gives x=2.5 correctly from the own value, so `substitution-top` and `substitution-vector` keep their points. Total 14.5.
- *Slip 3: last equation 0=s−3.* The further-elimination part of `classification-missing-pivot` is lost (−0.5). The own condition keeps its quarter point, and the own-value cases and witnesses keep theirs. Total 14.5. If the same script also writes "1+4=5" in the row picture, it contradicts itself. The rubric does not say whether that is a second error.
- *Slip 4: sign slip that makes the pivot candidate −4 instead of 0.* `elimination-first-column` falls to 0.5 and the swap quarter in `elimination-next-pivot` is lost. Total about 14.25. The clause "nicht wesentlich vereinfacht" is vague here, but the local rule in `elimination-next-pivot` covers this case.

**(c) Indispensable performances.** The points available inside each performance are: P1 3.5, P2 3.25, P3 and P4 4.5 each, P5 6, P6 4.25.

**`elimination-to-triangle` (P1)**
- *Omission script.* No row operations for the original. It writes the triangular system, the pivots, "multipliers 2, 1" and "swap" bare, and does everything else in full, including the variant elimination.
- *Ledger.* The five steps are capped at 0.25. Substitution gives 3.5, unique 0.25, missing-pivot 1.25, consistent 1.5, witnesses 0.5, inconsistent 1.5 and cases 3. The total is 0.25+3.5+8.0=11.75, which equals the declared ceiling, and the partial points of 0.25 are correct.
- *Inverse check.* The variant elimination uses the same multipliers, but the rubric says it does not evidence the original. The 0.25 does not establish the core.
- *Alternative.* Row addition scores 15.
- *Slip.* Slip 1 gives 14.5.
- *Component omission.* A swap-free route exists only through an equivalent operation, which is credited. The swap alone therefore cannot be omitted while the rest stays intact.

**`back-substitution-upward` (P2)**
- *Omission script.* It reads z=2 off the last row, then gives the bare triple (2,3,2) with a check against the original equations.
- *Ledger.* `substitution-start` 0.25 and the rest 8+3.5=11.5, giving 11.75. This is the declared ceiling, and the partial points of 0 are consistent because `substitution-start` is not one of the performance's steps.
- *Probe check.* The rubric says a check with a finished triple and variant-only evidence do not count.
- *Alternative.* Writing y=(8−z)/2 and x=(1+y)/2 scores 15.
- *Slip.* Slip 2 gives 14.5.
- *Component omission.* If the script substitutes into the middle equation but gives x only as a bare value, `substitution-top` and `substitution-vector` are lost. The total is 15−1.25−0.25=13.5, which passes. This exceeds the declared 11.75 and is raised as a note below.

**`infinitely-many-case` (P3)**
- *Omission script.* It states "s=5: unendlich viele" bare, shows 0=s−5 in the elimination, gives two witnesses, and does the s≠5 case in both pictures.
- *Ledger.* `classification-consistent` 0.25, the s≠5 part of `classification-elimination-cases` 0.75, and the rest of the script 3.5+3.5+0.25+1.25+0.5+1.5=10.5. Total 11.5.
- *Maximum.* With a justified row picture, `classification-consistent` rises to 0.5 and the total is 11.75, which is the declared ceiling.
- *Partial points.* The declared 1.25 equals 0.5+0.75. That describes one picture missing; with the case wholly omitted the partial points would be 0.75 to 1.0. The ceiling is still correct.
- *Alternative.* The c₂=−½c₁ route with one confirmed weighting scores 15.
- *Slip.* Slip 3 gives 14.5.

**`no-solution-case` (P4)**
- *Omission script.* It states "0 Lösungen für s≠5" bare, with 0=s−5 shown in the elimination.
- *Ledger.* `classification-inconsistent` 0.25, the s=5 part of `classification-elimination-cases` 0.75, and the rest of the script 3.5+3.5+0.25+1.25+1.5+0.5=10.5. Total 11.5.
- *Maximum.* A row picture alone raises it to 11.75, the declared ceiling.
- *Alternative.* A one-sentence "b liegt außerhalb der Hülle" plus the derived contradiction gets the column picture, as the text says. Total 15.
- *Slip.* The same 14.5.

**`second-picture` (P5)**
- *Omission script.* It has the row picture and elimination in both cases, but never mentions weights, columns or span for s, and does not use the −½ relation.
- *Ledger.* `classification-consistent` 0.5, `classification-inconsistent` 0.5, `classification-elimination-cases` 0. Other steps total 3.5+3.5+0.25+1.25+0.5=9. Total 10, equal to the declared ceiling. The partial points are 0.5+0.5=1.
- *Relation without a confirmed weighting.* This gains nothing, because the text excludes "die bloße Angabe einer Spaltenrelation".
- *Inverse check.* The row picture does not establish the column picture.
- *Alternative.* The column route scores 15.
- *Slip.* An arithmetic slip in the check of a weighting costs at most 0.5 in `classification-consistent`. Total 14.5.

**`variant-elimination` (P6)**
- *Omission script.* It clears the first column, argues "no swap helps because both y-entries are 0", and gets the condition s=5 geometrically (1+4=5). Both cases are argued in both pictures.
- *Ledger.* `classification-missing-pivot` 0.25+0.25+0+0.25=0.75. `classification-consistent` 1.5, `classification-inconsistent` 1.5, `classification-elimination-cases` 0. The total is 3.5+3.5+0.25+0.75+0.5+1.5+1.5=11.5. This equals the declared ceiling, and the partial points of 0.75 are correct.
- *Inverse check.* The cited partial work does not reach the last equation by row operations.
- *Alternative.* The relation route scores 14.75.
- *Slip.* A slip in the last right-hand side gives 14.5.

**Coverage.** Every goal has a performance whose omission fails. Goal 1 has P1 and P6, goal 2 has P2, and goal 3 has P3 to P5. All declared ceilings are below 12. The part-sentence for `elimination-cases` ("Fehlt bei einem Fall eine begründete Bilddeutung …") is all-or-nothing per case. If a lenient grader instead gives the reduction credit for each case, P5 would reach 11.5. That is still a fail.

## 4. Gaps again

- The official solution and the rubric use only what the path teaches: row combinations, the span, proportional columns and a line as the solution set of two equations.
- Gap list revised:
  - Gaps 1 and 2 (symbolic pivot t, "a swap does not help at t=2") are kept.
  - Gaps 3, 4 and 5 (skipping the middle column, a free variable in a 3×3 system, the common points of two planes) are kept.
  - Gap 6 (multiplier 0) is withdrawn, because the rubric does not reward stating it.
- No gap blocks the path.

## 5. Cards

All three cards are mathematically correct and consistent with the goals.
- Card 1 is stated for a diagonal pivot, which is narrower than goal 1's general a_kj.
- Card 3 does not state "missing pivot, so a free variable", and no card covers the swap.
- There is no shared card, so no release condition applies.

## Findings

- **note** · `elimination-next-pivot` (t-part) · The three-way t-classification of Task 1 carries only 0.5 of 15 points and has no performance of its own. A script that skips it entirely still scores up to 14.5, while a three-line triangular back-substitution carries 3.5. · Reason for the label: a distribution of points, not an error. No result is wrong, and goal 1 is still protected by P1 and P6.
- **note** · general · Point distribution: `classification-elimination-cases` adds an automatic 1.5 for the comparison once both cases and both pictures are shown, and one missing sentence such as "außerhalb der Hülle" costs 3.25 points, which turns an otherwise full script into a fail. · Reason for the label: the task asks for "beide Bilder in jedem Fall", so this is intended weighting and not a mis-grade.
- **note** · `back-substitution-upward` · The declared ceiling of 11.75 holds for omitting the whole performance. Omitting only the top-equation substitution (bare x) leaves 13.5, a pass. · Reason for the label: the performance is one repeated operation, and the rubric prices each substitution separately, so this is a point-distribution matter and not a false statement for a total omission.
- **note** · `classification-consistent`, `classification-inconsistent` · Declared partial points of 1.25 for P3 and P4 describe a script with one picture missing, not a total omission (0.75 to 1.0). The ceiling of 11.75 is still the true maximum. · Reason for the label: no wrong grade results.
- **note** · general · Step references "Schritt 3", "Schritt 12", "Schritt 13" and "Schritt 15" have no printed numbers. They resolve correctly by list position. · Reason for the label: wording only.
- **note** · task item 1 (t-part) · No worked example has a parameter in the coefficient matrix or a symbolic pivot such as t or 2/t. The rule "choose a non-zero pivot" plus school algebra suffices (gaps 1 and 2). · Reason for the label: it can be walked with the taught rule and has little weight.
- **note** · task item 2 · No 3×3 example shows skipping a middle column, solving with a free variable, or reading the common line of two planes. The goal texts state the rule, the learner can read it off the reduced rows, and the row picture of the line is baseline geometry (gaps 3 to 5). · Reason for the label: stated in general form, not blocking.
- **note** · cards · Cards are correct and match the path. They do not cover the swap, free variables or the span statement. · Reason for the label: wishes about coverage.
- **listed (E)** · `elimination-pivot-labels` · "Kennzeichne deine Pivots" does not say how marking must look. Pivot positions given only in prose may earn 0.25 or 0. · Reason for the label: a script earning either value still passes, and the step text excludes bare lists, so a careful grader reaches a defensible result.
- **listed (E)** · `classification-missing-pivot` / task item 2 · The task says "Eliminiere weiter, bis unter jedem Pivot nur Nullen stehen", but the rubric accepts a row relation R3−2R2+3R1 found by inspection and scores it 14.75. · Reason for the label: the relation is a correct, complete certificate and goal 1 is tested separately by Task 1, so no wrong result follows.
- **listed (E)** · general (small-error rule) · The clause "nicht wesentlich vereinfacht" is undefined. A slip that removes the zero pivot costs the swap quarter point by the local rule, but a harsher reading would cut the follow-up steps. · Reason for the label: the local rule in `elimination-next-pivot` settles the case, and every reading leaves at least 11.5 or more.
- **listed (E)** · `classification-elimination-cases` · "Bilddeutung … Anteil des anderen belegten Falls" does not say what happens when both cases have only the row picture. Strict reading gives 0 (ceiling 10). A lenient reading gives up to 1.5 (11.5). · Reason for the label: both readings fail, so no pass/fail result changes.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1, Eliminate to triangular form.**
- Both editions have the same definitions: upper triangular, augmented matrix, the pivot search "at or below the active row", and "no candidate means go to the next column, stay in the row".
- Both give the 3x+4y=15 / 6x+9y=33 example with multiplier 2 and y=3.
- Zero-pivot example: z=1, 2y−z=5, y+z=4. Swapping rows 1 and 3 and subtracting twice the new row 1 gives −3z=5−2·4=−3. This agrees in both editions and is arithmetically correct.
- Goal image and comic panels match: 6−2·3=0, 9−2·4=1, 33−2·15=3. The pilot's question and answer match, and so do the three lecture time ranges.

**Goal 2, Solve by back substitution.**
- The example x+y=5, y−z=1, 2z=6 gives z=3, y=4, x=1 in both editions.
- Image, comic panels and core idea match. The pilot's answer (0z=0 while a higher row still requires z=2) is the same in both.

**Goal 3, Classify the solutions.**
- Both editions state the same definitions (singular, span, consistent) and the same rule that the unique, infinite and none cases follow from the pivots.
- Example 1: x+y=1, 2x+2y=t. For t=2, (1,0) and (0,1) both work. For t≠2 there is no solution.
- Example 2: x−2y=3, 3x−6y=t. The second column is −2 times the first, and subtracting 3 times row 1 gives 0=t−9. For t=9, x=3+2y with (3,0) and (5,1). For t=8 the target is (3,8) and there is no solution. Identical in both editions and correct.
- Goal image (t=2 coincide, t=4 parallel), comic (t=3 versus t=2), core idea and pilot's answer all match.

**Prior knowledge.**
- The list of five goals is identical.
- The full texts match in every number: (−2,3), (1,−2,4), (3,−2), 2(1,2)+(0,1)=(2,5), c=2 giving (7,0), the lines meeting at (1,2), (2,1) with 2x−y=3, 4x+3z=5 with row (4,0,3) and b-entry 5, and 1(1,1)+2(1,2)=(3,5).

**Closing task.**
- The system, the t-variant 4x+(t−2)y+z=4 and the s-variant 2x−y+2z=s are identical.
- The three-way t classification and every question in items 1 and 2 are identical, including "two distinct solutions".
- The practice links name the same exam problem and the same section problems.
- The task-level slip rule (≤0.5, only in the step where it arises, follow-through, maintained misconception, no time limit) matches.

**Model solution.**
- Multipliers 2 and 1, giving z=2 and 2y+z=8. Pivots 2,2,1, giving z=2, y=3, x=2. The weights satisfy 2(2,4,2)+3(−1,−2,1)+2(0,1,1)=(1,4,9). All verified, and identical in both editions.
- t case: ty+z=2, and (1−2/t)z=8−4/t. The cases t=0, t∉{0,2} and t=2 are the same in both.
- Variant: 2z=s−1, so 0=s−5. The row relation is row3 = 2·row2 − 3·row1, giving s=2·4−3·1=5. The columns are c1=−2c2 and c3=(0,1,2). Weights (0,−1,2) and (1,1,2) both sum to (1,4,5). The shift rule (first weight +a, second +2a) is the same in both and correct. The plane value 1+4=5 matches.

**Scoring rules** (point values and partial-credit ceilings checked for each step).
- `elimination-first-column` (1): both editions apply the 0.25 cap when no concrete operation is shown on the original, and the same carve-outs for variant-only and parameter-only work.
- `elimination-multipliers` (0.5): same.
- `elimination-next-pivot` (1): 0.5 for the original (0.25+0.25), plus 0.25+0.25 for the t analysis. Both give 0.5 without the t analysis.
- `elimination-triangular-system` (0.75) and `elimination-pivot-labels` (0.25): same.
- Elimination subtotal: 1+0.5+1+0.75+0.25=3.5 in both.
- Substitution steps: 0.25, 1.25, 1.25, 0.5, 0.25. Subtotal 3.5 in both, with the same preconditions.
- `classification-unique` (0.25): same.
- `classification-missing-pivot` (1.25): 0.25+0.25+0.5+0.25=1.25, with the same acceptance of R3−2R2+3R1 and of s=2·4−3·1, and the same quarter point for a condition justified without the operation.
- `classification-consistent` (1.5): 0.25 / 0.5 / 1.5 ladder and the 0.5 cap, same in both. The c2=−c1/2 sufficiency rule is the same.
- `classification-witnesses` (0.5): same.
- `classification-inconsistent` (1.5): same ladder and cap as `classification-consistent`.
- `classification-elimination-cases` (3): 0.75+0.75+1.5=3. The same worked partial-credit example gives 0.5+1.5+0.75+9=11.75, with 11.5 and 11.25 for the weaker variants.
- Overall total: 3.5+3.5+0.25+1.25+1.5+0.5+1.5+3=15 in both. Pass mark 12 of 15 in both.
- Slip, omission and alternative-method handling is identical: a minor slip costs ≤0.5 in its own step, an omitted performance is capped, and equivalent methods earn the same points.

**Indispensable performances.** All six are identical in both editions, and the arithmetic holds.

| Performance | Steps still earned (partialPoints) | Ceiling | Check |
|---|---|---|---|
| `elimination-to-triangle` | 0.25 | 11.75 | 15−3.5+0.25 |
| `back-substitution-upward` | 0 | 11.75 | 15−3.25 |
| `infinitely-many-case` | 1.25 | 11.75 | 15−4.5+1.25 |
| `no-solution-case` | 1.25 | 11.75 | 15−4.5+1.25 |
| `second-picture` | 1 | 10 | 15−6+1 |
| `variant-elimination` | 0.75 | 11.5 | 15−4.25+0.75 |

All ceilings are below 12. The goal assignments also match.

**Cards (3).** The multiplier formula m=a_ij/a_jj, the bottom-equation start for back substitution, and the row 0=k rule (k≠0 no solution, k=0 no new constraint) are the same in both editions.

No divergences found.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English text of this block gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:379ca9745fe95131f4600a3f90cb4ad51463bc84be115a2a1107190b2fca747a`, priorKnowledgeSha256 `sha256:b3ecad054451db8ea9886dade06939a48d8acd5d528c27b001427ff6fd0d7e8a`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
