# Reading of the path · Zeilenbild, Spaltenbild und Matrixform

| | |
|---|---|
| Block | Zeilenbild, Spaltenbild und Matrixform (`7306eed2-7efa-5f27-a91f-af2443aa26ca`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:e6589b0800b12d4a2c86a8c2037dcacd6b5661b6ac6d37c85438cadee04140c7` |
| priorKnowledgeSha256 | `sha256:e6a57276a53675e17d7660a5f8987ad3c3c3589b9628a6752b7997f163817cfb` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | divergent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 2, "Zeilenbild, Spaltenbild und Matrixform"

## 1. The path

**Big question.** Why can one system be read both as an intersection of lines and as a linear combination of columns? The block answers it with one system, x + y = 3, x + 2y = 5, solution (1, 2). It is read as two lines in goal 1 and as columns (1,1), (1,2) with weights 1, 2 giving (3,5) in goal 3. Goals 2 and 4 supply the notation and the computation that connect the two readings.

**Goal 1, Zeilenbild.**
- **Teaches:**
  - Each non-zero coefficient row is a line for two unknowns and a plane for three.
  - A solution lies on every one of these sets.
  - A point is checked by substituting it into each equation.
- **Carried by:** the example x + y = 3, x + 2y = 5 with (1, 2), and the construction of a second line through (2, 1). The construction chooses a left side, computes the right side by substitution, and justifies "different line" by non-proportional coefficients. 2x + 2y = 6 serves as the counter-example.
- **Afterwards the learner can:** check a point against several equations, and build a second equation through a given point that is not a multiple of the first.
- **Generalization:** explicit for the construction. The sentences "Wähle … die linke Seite … Durch Einsetzen … erhältst du die rechte Seite" are the method. The 3D case is only stated ("Ebene") and appears in comic panel 4. There is no worked 3D check.

**Goal 2, Ax = b.**
- **Teaches:** the coefficient of each variable goes in that variable's column, a missing variable gets a 0, and x and b are column vectors.
- **Carried by:** 4x + 3z = 5 gives the row (4, 0, 3). The comic adds the second row (2, −1, 1), b = (5, 1), and the reordering to (z, y, x).
- **Afterwards the learner can:** write any system as A, x, b with a fixed variable order.
- **Generalization:** the rule is stated in general form, so the step is explicit.
- **Order:** the symbol Ax is introduced here, but what the product means is only defined in goal 4. Goal 2 therefore works as bookkeeping only. That is harmless for the closing task, but it is a mild order issue.

**Goal 3, Spaltenbild.**
- **Teaches:** the solution entries are the weights of a linear combination of the columns that gives b. In the row picture the axes are x and y; in the column picture they are b₁ and b₂.
- **Carried by:** the numeric example 1(1,1) + 2(1,2) = (3,5), the goal image, and the comic. The comic names the "two planes" idea, and panel 1 shows "x weights the first column, y the second".
- **Afterwards the learner can:** read a solution as weights and verify b by a linear combination.
- **Generalization:** only partly explicit. The goal text gives a numeric 2×2 example. The symbolic form x·(column 1) + y·(column 2) appears only in the comic. Three columns in ℝ³ are not shown, only the lecture link and comic panel 4 point toward them.
- **Order:** it comes after goals 1 and 2, which is right, because it reuses the same system and the column extraction from A. It also uses Ax as a combination of columns before goal 4 defines the product. The link is implicit but sufficient.

**Goal 4, A·v.**
- **Teaches:** the column rule, the row rule, the format check (n columns → n weights, m rows → m entries), and why both give the same result.
- **Carried by:** A = [(3,1),(2,4)], v = (1,−1), result (2,−2). The explanation is that for the second output entry, 2 and −4 are the contributions in the column computation and 2·1 + 4·(−1) is the row computation, so the same individual products are grouped differently.
- **Afterwards the learner can:** compute A·v in both ways and compare one entry.
- **Generalization:** the explanation is explicit and reasonably general ("exakt dieselben Einzelprodukte"). The example is only 2×2.
- **Order:** putting it last is good. It reuses the dot product and the linear combination, and it closes the loop with goal 3. The closing task item 4 mirrors its example almost one to one.

**Overall.** The order is sensible. The only soft spot is the use of Ax before its meaning is given (goals 2 and 3 before goal 4). It does not block any task item.

## 2. My solution

**Item 1.** Given: x − 3y = 6.
- Check that (3, −1) lies on it: 3 − 3·(−1) = 3 + 3 = 6 ✓.
- Choose a new left side, say 2x + y. Substituting the point gives 2·3 + (−1) = 5, so the second line is **2x + y = 5**.
- It is a different line, because (2, 1) is not a multiple of (1, −3). Both lines pass through the same point, so non-proportional coefficients mean different lines.
- Check on the second line: 2·3 + (−1) = 6 − 1 = 5 ✓. The point lies on both lines.
- Alternative: x = 3 also works, since 3 = 3. This is the vertical line the goal text mentions.

**Item 2.** There are three unknowns, and every row has a non-zero coefficient, so each equation is a **plane** in space (the first one, x + y = 3, has z-coefficient 0 but is still a plane). The row picture is three planes. A solution must lie on all three.

Check (1, 2, 1):
- 1 + 2 = 3 ✓
- 2·1 + 2·2 + 1 = 2 + 4 + 1 = 7 ✓
- 1 + 2·2 + 1 = 1 + 4 + 1 = 6 ✓

So (1, 2, 1) lies on all three planes.

**Item 3.** Order x, y, z:

A = [[1, 1, 0], [2, 2, 1], [1, 2, 1]], x = (x, y, z), b = (3, 7, 6).

The 0 in the first row holds the place of the missing z.

Columns of A:
- a₁ = (1, 2, 1)
- a₂ = (1, 2, 2)
- a₃ = (0, 1, 1)

Column equation: x·(1,2,1) + y·(1,2,2) + z·(0,1,1) = (3,7,6).

With (x, y, z) = (1, 2, 1):
- 1·(1,2,1) = (1,2,1)
- 2·(1,2,2) = (2,4,4)
- 1·(0,1,1) = (0,1,1)
- Sum: (1+2+0, 2+4+1, 1+4+1) = (3, 7, 6) = b ✓

What the coordinates mean:
- **Row picture:** (1, 2, 1) is a point in the space of the unknowns, with coordinates x, y, z. The coordinate axes are x, y, z.
- **Column picture:** the same numbers are the weights (coefficients) of the three columns. The axes are the components b₁, b₂, b₃ of the right side, and the combination ends in b = (3, 7, 6).

**Item 4.** v = (2, 1, 0).

*Rows (dot products):*
- (1,1,0)·(2,1,0) = 2 + 1 + 0 = 3
- (2,2,1)·(2,1,0) = 4 + 2 + 0 = 6
- (1,2,1)·(2,1,0) = 2 + 2 + 0 = 4
- Result: (3, 6, 4)

*Columns:*
- 2·(1,2,1) + 1·(1,2,2) + 0·(0,1,1) = (2,4,2) + (1,2,2) + (0,0,0) = (3, 6, 4) ✓

Both give Av = (3, 6, 4). This is not b = (3,7,6), so v is not a solution of the system, which is fine because the task does not claim it is.

*Comparison at the third output entry:*
- **Row rule:** 1·2 + 2·1 + 1·0 = 2 + 2 + 0 = 4.
- **Column rule:** the third components of the weighted columns are 2·1 = 2, 1·2 = 2 and 0·1 = 0, and 2 + 2 + 0 = 4.

The products are the same three (1·2, 2·1, 1·0) in both cases. The row rule groups them by row and adds them in one dot product. The column rule groups them by column and adds across the columns. Addition does not depend on grouping, so the results agree.

**Where I would use another method:** for item 1, the point-slope form from school. The path's "choose the left side, compute the right side by substitution" is an equivalent, simpler method, and I used that instead. Nothing else was needed.

## 3. Gaps

I found no blocking gap. The minor ones are:

1. **Item 3, symbolic column equation with three columns (minor).** The goal text shows only the numeric 2-column case. The form x·a₁ + y·a₂ + z·a₃ = b with unknowns as coefficients appears only in the comic (panel 1, for two columns). The extension to three columns in ℝ³ is a direct use of the linear-combination prior knowledge, so a learner can bridge it.
2. **Item 3, wording "Welche Größen die Koordinaten im jeweiligen Bild beschreiben" (minor).** It is not stated which coordinates are meant: those of the point, or those of b. The path covers both readings (values of the unknowns versus weights, and b₁, b₂, b₃ as axes of the column picture), but the goal text gives this only in one sentence at the end of goal 3. The wording is slightly ambiguous rather than the content missing.
3. **Items 2 and 4, no worked 3D or 3×3 example (minor).** Goal 1 states "Ebene" for three unknowns without a worked case, and the x + y = 3 row has no z. Goal 4 shows only a 2×2 case and a nonzero weight vector, while item 4 has a 3×3 matrix and a weight 0. The general rules in the goal texts (rows are planes by the number of unknowns; format m×n; n weights) cover these cases.
4. **Order, Ax before its meaning (minor, no task impact).** Goals 2 and 3 use the notation Ax = b before goal 4 defines the product. Item 3 does not need the product, so it does not hurt the closing task.

The prior-knowledge goals cover everything else I used: components, linear combinations, and dot products, including substituting and checking by hand.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 2, "Zeilenbild, Spaltenbild und Matrixform" (part B)

## 1. Comparison with the official solution

- **Item 1.** The official answer is `x + y = 2`, mine is `2x + y = 5`. Both satisfy (3, −1), neither is proportional to `x − 3y = 6`, and both are explicitly accepted ("jede Gleichung … zum Beispiel x = 3 oder 2x + y = 5"). The substitution check on both lines is the same. Official and mine agree, and the official one is correct.
- **Item 2.** Both say three planes and check (1, 2, 1): 3, 7, 6. Identical and correct.
- **Item 3.**
  - A, x, b, the columns c₁ = (1,2,1), c₂ = (1,2,2), c₃ = (0,1,1), the column equation and the sum (3,7,6) are identical.
  - The interpretation sentence differs. The official text says "Im Zeilenbild sind die Koordinaten Werte der Unbekannten, im Spaltenbild Einträge der rechten Seite." I wrote that the point's numbers are the unknowns' values in one picture and the weights in the other, and that the axes of the column picture are b₁, b₂, b₃.
  - Mine is the more precise reading. The official sentence is correct only if "Koordinaten" means the axes of the picture, as in goal 3. If it means the coordinates of the point (1, 2, 1), as the task text of item 3 uses the word, the sentence is wrong, because those numbers are weights, not entries of b.
- **Item 4.** Both give (3, 6, 4) by rows and by columns. The official comparison entry is the second one (4, 2, 0 → 6); mine is the third (2, 2, 0 → 4). Both arithmetic and the "same products, grouped differently" explanation are correct. I found no mathematical error in the official solution. The step arithmetic and the point sum are consistent: the steps add up to 16, and the ceilings 12 / 12 / 12 / 12.75 / 12.75 follow correctly.

## 2. My grade

| Steps | Result |
|---|---|
| row-planar-construction, row-planar-check, row-space-objects, row-space-common-point | 4/4 |
| matrix-coefficients, matrix-row-order, matrix-unknown-vector, matrix-right-hand-side | 4/4 |
| column-vectors, column-weights, column-target | 3/3 |
| column-interpretation (I distinguish the unknowns' coordinates from the b₁, b₂, b₃ axes) | 1/1 |
| product-row-setup, product-column-setup, product-row-values, product-column-values | 1.5/1.5 |
| product-method-check (equal vectors 1.25, entry assignment 1.25) | 2.5/2.5 |

The total is 16/16 and the script passes (pass mark 13). The one risk is `column-interpretation`: a grader who compares my answer with the official sentence literally could hesitate. Even then the total is 15.

## 3. Fair grading

**(a) Alternative methods.**
- Item 1 accepts any equivalent form (`y = 2 − x`, `x = 3`, point-slope) and any non-proportional equation.
- Item 2 and the check by substitution have only one route.
- Items 3 and 4 are bound to the task's methods.
- Where a grader following the text could penalize a correct answer:
  - A learner who writes that the point's coordinates are the weights in the column picture (correct, and what item 3 itself asks for) may be judged against the official sentence "Einträge der rechten Seite".
  - A learner whose slip makes the two results of item 4 differ, without noticing, may lose the whole first 1.25 points of `product-method-check`. The criterion literally demands "denselben geordneten Vektor oder deckt einen Rechenfehler auf". The last sentence of the step ("Ein einzelner Rechenfehler mindert … nicht erneut") suggests otherwise, but it is not unambiguous.

**(b) Small errors.** Costs are small: ≤ 0.5 once, and following steps work with the learner's own values (`matrix-row-order` is awarded even with a wrong coefficient, `column-vectors` and `column-target` use the own A, and the product steps use own values). This is well designed, except for the ambiguity in `product-method-check` above.

**(c) Omission.**
- No script can pass if it leaves out one of the five listed performances entirely. Every goal has one (goal 1 → row-picture, goal 2 → matrix-form, goal 3 → column-picture, goal 4 → product-by-rows and product-by-columns).
- Within a performance, parts can be dropped:
  - Item 1 alone, or item 2 alone, can be left out. The ceiling is 14, so the script passes. The line-construction skill, which is the second paragraph of goal 1, is therefore not indispensable by itself.
  - The two explanation steps `column-interpretation` (1) and the entry assignment of `product-method-check` (1.25) can both be left out and the script still reaches 13.75. The conceptual "why" can be skipped without failing.

## 4. Gaps again

- Part B uses nothing that the path does not teach, with one exception: the `matrix-unknown-vector` step mentions "explizite Transposition". It is an accepted form only, and no learner needs it, but the term is untaught.
- First-answer gap list, revised:
  1. Symbolic three-column form: unchanged (minor).
  2. Ambiguous wording of "welche Größen die Koordinaten … beschreiben": reinforced, because part B's sentence now shows two possible readings.
  3. No worked 3D or 3×3 example: unchanged (minor); the rules cover the cases.
  4. Ax is used before the product is defined: unchanged, no task impact.
- No new blocking gap.

## 5. Cards

Both cards are mathematically correct and match goals 3 and 4 (weights = entries of x; row rule = dot products; column rule = weighted sum). Only two cards exist, and none covers the row picture, the zero placeholder in A, or the format check.

## Findings
- **fix** · `column-interpretation` / task item 3 · The wording "welche Größen die Koordinaten im jeweiligen Bild beschreiben" is ambiguous, and the official sentence "im Spaltenbild Einträge der rechten Seite" is wrong if "Koordinaten" means the point (1, 2, 1), whose numbers are weights. Name both accepted readings (the point's numbers are unknowns' values in the row picture and weights in the column picture; the axes are x, y, z versus b₁, b₂, b₃).
- **fix** · `product-method-check` · The first half literally requires equal vectors. It is unclear whether an undetected single slip that makes the vectors differ loses the 1.25 points again or only the 0.5 of the value steps. State this explicitly.
- **note** · `row-picture` (items 1 and 2) · Item 1 alone or item 2 alone can be left out entirely and the script still reaches 14 and passes, so the line construction of goal 1 is not indispensable by itself.
- **note** · general · Both pure explanation steps (`column-interpretation` 1 P, entry assignment 1.25 P) can be skipped and the script still scores 13.75, so the "why" of the block's big question is not required to pass.
- **note** · `matrix-unknown-vector` · Mentions "Transposition", which is neither taught nor prior knowledge. Harmless as grader leniency, but better dropped.
- **note** · `row-planar-construction` · The block-wide grading text attached to this step refers to phrases ("erhält den Punkt nicht") that no step contains. It looks like leftover boilerplate; put it in a general place or remove it.
- **note** · `matrix-unknown-vector` and `matrix-right-hand-side` · 1 P each for copying x and b is low demand relative to the weight. Consider merging them.
- **note** · Das Spaltenbild deuten · The symbolic form x·c₁ + y·c₂ + z·c₃ = b with three columns is shown only numerically for two columns; a learner must bridge to ℝ³.
- **note** · Das Zeilenbild deuten · There is no worked 3D check, and no example of a plane such as x + y = 3 that has a zero z-coefficient.
- **note** · Eine Matrix mit einem Vektor multiplizieren · Only a 2×2 example with nonzero weights is shown, while item 4 uses a 3×3 matrix with weight 0; the general rule covers it.
- **note** · Ein Gleichungssystem als Ax = b schreiben / Das Spaltenbild deuten · Ax is used before the product is defined in goal 4; no task impact.
- **note** · Cards · Only two cards; none for the row picture, the zero placeholder in A, or the format check.

Verdict: confirmed

## Call 3 · English edition

## Divergences
- **minor** · Idea comic "The Row Picture", panel 4 (3D outlook) · German: each row describes a plane in space, and three planes "können sich zu dritt in einem Punkt schneiden" (can meet in a single point) / English: each nonzero row describes a plane in 3D space, with no statement that three planes can meet in one point · The German panel gives a learner the extra idea that three planes can intersect in one point, which is the 3D counterpart of the unique solution and prepares goal 1's lecture on three planes and the closing task's item 2. The English panel stops at "each row is a plane". The English panel also adds the condition "nonzero", which the German panel omits.

English edition: divergent
