# Reading of the path · Elimination als $A = LU$

| | |
|---|---|
| Block | Elimination als $A = LU$ (`684be705-e7a9-58bb-9922-03def1d1e305`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:00df006eab4bc60881fbceb2a0901d6f8c14b8739f4e03998804ea2436d53026` |
| priorKnowledgeSha256 | `sha256:9c177385c2f68cdbdbeaa5cff3cf9be462be3428f368a0821d122dcb69a5f388` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of the building block "Elimination als A = LU"

## 1. The path

**Goal 1, Eliminationsschritte als Matrizen schreiben.**
- **What it teaches.** E_ij is I with −ℓ_ij at (i, j). It acts from the left as "row i minus ℓ_ij times row j". Each row of E_ij·A is a combination of the rows of A. The chain E32·E31·E21·A = U has the first step next to A. E_ij⁻¹ has +ℓ_ij in the same place.
- **What carries it.** The general rule is stated first, then the worked example with ℓ31 = 2. The example continues with ℓ32 = −1, which gives +1 in E32. The sign flip is therefore shown on a negative multiplier, and the closing task needs exactly this for ℓ21 = −3.
- **Extra material.** The inverse order (first subtract row 2, then add row 1 twice) is worked out. The counter-example about donor rows (Z3+Z2+Z1 versus Z3+Z2) shows that the order of steps matters.
- **Afterwards the learner can** write E_ij, check it by the row view, state the order of the product, and write the undoing matrix.
- **Step from example to method.** It is explicit, because the general statement precedes the example.

**Goal 2, Ein Produkt von Matrizen invertieren.**
- **What it teaches.** (AB)⁻¹ = B⁻¹A⁻¹, with the proof (AB)(B⁻¹A⁻¹) = I, the three-factor version, and a 2×2 example including the wrong order.
- **Solving for an unknown factor.** It also covers K = (ST)⁻¹ with T known, giving S⁻¹ = TK. The example fixes the known factor as the second one.
- **Step from example to method.** It is explicit (proof first, example after).
- **Order.** Placing it before goal 3 helps, because goal 3 needs it.

**Goal 3, A = LU und A = LDU.**
- **What it teaches.** Invert E32E31E21 in reverse order to get L = E21⁻¹E31⁻¹E32⁻¹. The multipliers sit unmixed in L. Dividing the rows of U by the pivots gives D.
- **What carries it.** The 3×3 example (ℓ = −2, 1, 3, pivots 3, 4, −2). It contrasts the mixed entry −7 in E with the clean L. It also shows a last-entry perturbation (s) and a vanishing third pivot at s = 2.
- **Why the multipliers do not mix.** The goal text only asserts it. The comic gives the reason ("E32⁻¹ wirkt auf unveränderte Einheitszeilen").
- **Afterwards the learner can** factor a 3×3 matrix without row swaps, split off D, and predict what a last-entry change does.
- **Order.** The order helps. The s-example is the exact analogue of the q-question in the task.

**Goal 4, Rechenaufwand.**
- **What it teaches.** The elimination of A costs about n³/3 operations, and each right-hand side costs about n². Doubling n gives ×8 and ×4. At n = 300 this is 9·10⁶ versus 9·10⁴, and about 100 right-hand sides equal one elimination.
- **Where the solving appears.** The second paragraph is the only place that mentions solving Ly = b from top to bottom and then Ux = y from bottom to top. It gives no worked example.
- **Step from example to method.** It is explicit for the cost counts.
- **Order.** The solving procedure appears only here, but the closing task uses it in item 3, which belongs to goal 3's material. This is a small ordering weakness.

## 2. My solution

**Item 1**
- Row 2: ℓ21 = −3/1 = −3. Row 2 − (−3)·Row 1 = [−3,−7,7] + 3·[1,3,−2] = [0, 2, 1].
- Row 3: ℓ31 = 2/1 = 2. Row 3 − 2·Row 1 = [2,4,−2] − [2,6,−4] = [0, −2, 2].
- Row 3 again: ℓ32 = −2/2 = −1. Row 3 − (−1)·Row 2 = [0,−2,2] + [0,2,1] = [0, 0, 3].
- U = [[1,3,−2],[0,2,1],[0,0,3]], with pivots 1, 2, 3.
- E21 = [[1,0,0],[3,1,0],[0,0,1]], E31 = [[1,0,0],[0,1,0],[−2,0,1]], E32 = [[1,0,0],[0,1,0],[0,1,1]].
- Check of E21: row 2 of E21·A = 3·[1,3,−2] + 1·[−3,−7,7] + 0·[2,4,−2] = [0, 2, 1]. This matches.
- Order: E32·E31·E21·A = U. E21 acts first and stands next to A.
- Undoing E32: E32⁻¹ = [[1,0,0],[0,1,0],[0,−1,1]]. It subtracts 1 times row 2 from row 3, which undoes the addition.

**Item 2**
- (E32E31E21)⁻¹ = E21⁻¹·E31⁻¹·E32⁻¹. The step applied last is undone first. Formally, (XYZ)(Z⁻¹Y⁻¹X⁻¹) = XY(ZZ⁻¹)Y⁻¹X⁻¹ = … = I.
- For B and C: (BC)(C⁻¹B⁻¹) = B(CC⁻¹)B⁻¹ = BB⁻¹ = I. So C⁻¹B⁻¹ always equals (BC)⁻¹. In B⁻¹C⁻¹ the middle factors C and B⁻¹ do not meet, so it does not equal (BC)⁻¹ in general.
- Let K = (BC)⁻¹ = C⁻¹B⁻¹. Multiply by B from the right, since B⁻¹ stands on the right: K·B = C⁻¹B⁻¹B = C⁻¹.
- K·B = [[2,0],[−1,1]]·[[1,1],[0,2]] = [[2,2],[−1,1]]. Row 2: −1·1 + 1·0 = −1, and −1·1 + 1·2 = 1. So C⁻¹ = [[2,2],[−1,1]].
- Check: C⁻¹B⁻¹ should equal K. B⁻¹ = [[1,−1/2],[0,1/2]], and [[2,2],[−1,1]]·B⁻¹ = [[2, −1+1],[−1, 1/2+1/2]] = [[2,0],[−1,1]] = K. ✓

**Item 3**
- ℓ21 = −3, ℓ31 = 2, ℓ32 = −1. L = [[1,0,0],[−3,1,0],[2,−1,1]], U as above.
- Row check, row 2 of LU = −3·[1,3,−2] + 1·[0,2,1] = [−3, −7, 7]. ✓ Row 3 = 2·[1,3,−2] − 1·[0,2,1] + [0,0,3] = [2, 4, −2]. ✓
- D = diag(1,2,3). Dividing the rows of U by 1, 2, 3 gives U₁ = [[1,3,−2],[0,1,1/2],[0,0,1]]. So A = L·D·U₁.
- Solve Lc = b with b = (−3, 8, −2):
  - c₁ = −3.
  - −3c₁ + c₂ = 8 gives c₂ = 8 − 9 = −1.
  - 2c₁ − c₂ + c₃ = −2 gives −6 + 1 + c₃ = −2, so c₃ = 3.
  - c = (−3, −1, 3).
- Solve Ux = c:
  - 3x₃ = 3 gives x₃ = 1.
  - 2x₂ + 1 = −1 gives x₂ = −1.
  - x₁ − 3 − 2 = −3 gives x₁ = 2.
  - x = (2, −1, 1).
- Check Ax: 2 − 3 − 2 = −3, −6 + 7 + 7 = 8, 4 − 4 − 2 = −2. This equals b. ✓
- **Alternative route.** Apply the eliminations to b through the augmented matrix. Entry 2: 8 + 3·(−3) = −1. Entry 3: −2 − 2·(−3) = 4, then 4 + (−1) = 3. This also gives c = (−3, −1, 3).
- Replace a₃₃ = −2 by q:
  - Row 3 is [2, 4, q]. After the steps, Row 3 − 2·Row 1 = [0, −2, q+4], and adding Row 2 gives [0, 0, q+5].
  - Only U₃₃ changes, from 3 to q + 5. L is unchanged, and so are rows 1 and 2 of U.
  - There is no third pivot for q + 5 = 0, i.e. q = −5.
  - Reason: a₃₃ enters only in the last step. It determines no multiplier and no earlier row, so only the last pivot shifts.

**Item 4** (n = 600)
- Elimination: n³/3 = 2.16·10⁸ / 3 = 7.2·10⁷ operations.
- One right-hand side: n² = 3.6·10⁵ operations.
- 1200 = 2·600, so the cost grows ×8, and the time is 2 s · 8 = 16 s (assuming time proportional to operations).
- Number of right-hand sides: 7.2·10⁷ / 3.6·10⁵ = 200 (equivalently n/3).
- Why store L and U: elimination is paid once at about n³/3. Each new b then costs only about n², which here is 200 times cheaper than re-eliminating.

**Methods I would naturally use that the path does not teach.** None. For c I used the L-solve and also the equivalent "apply E's to b" route.

## 3. Gaps

1. **Item 3, solving Lc = b.**
   - What is assumed: forward substitution and the logic LUx = b, c := Ux.
   - What the path gives: goal 4 mentions "Ly = b von oben nach unten, dann Ux = y" in one paragraph, with no example. It also names the intermediate vector y, while the task says c.
   - Why it is bridgeable: forward substitution mirrors the taught back substitution, L has a unit diagonal, and the E-on-b route is available.
   - Severity: **minor**.
2. **Item 2, last part (known factor B on the left).**
   - Goal 2's example fixes the known factor on the right (K = T⁻¹S⁻¹, so S⁻¹ = TK). The task has K = C⁻¹B⁻¹ with B known, so the learner needs C⁻¹ = KB.
   - The sentence "bekannte Matrix muss auf der Seite stehen, auf der ihr inverser Faktor wegfällt" covers this, but only abstractly.
   - Severity: **minor**.
3. **Item 2, "durch Multiplizieren zeigen".**
   - The proof shows (BC)(C⁻¹B⁻¹) = I. The prior definition of the inverse is left-sided, and invertibility of BC is presupposed.
   - The prior goal states that for square matrices the one-sided and two-sided inverse agree, and the check on the other side works the same way.
   - Severity: **minor**, borderline negligible.
4. **Item 4, time and ratio.**
   - The statement "time ∝ operations" is implicit.
   - The ratio n/3 is not stated generally. Only the n = 300 case is given, so the learner must repeat the division for n = 600.
   - Severity: **minor**.

There are no blocking gaps. The formula n² + … + 1² ≈ n³/3 is asserted without derivation, but the task does not require it.

## Call 2 · part A, the answer of call 1 and part B

# Review of part B: "Elimination als A = LU"

## 1. Comparison with the official solution

| Item | My result | Official | Verdict |
|---|---|---|---|
| 1 | ℓ = −3, 2, −1; E21, E31, E32; U = [[1,3,−2],[0,2,1],[0,0,3]]; E32E31E21A = U; E32⁻¹ has −1 at (3,2) | Identical | Both correct. I rechecked the elimination. |
| 2 | (E32E31E21)⁻¹ = E21⁻¹E31⁻¹E32⁻¹; C⁻¹B⁻¹ = (BC)⁻¹; C⁻¹ = (BC)⁻¹B = [[2,2],[−1,1]] | Identical | Correct. The B⁻¹ check in my answer confirms it. |
| 3 | L, U, D = diag(1,2,3), U₁; c = (−3,−1,3); x = (2,−1,1); only U₃₃ = q+5; q = −5 | Identical | Correct. Row 3 of LU, Ax = b and the q-case all check out. |
| 4 | 7.2·10⁷; 3.6·10⁵; 16 s; 200 | Identical | Correct. 600³/3 = 7.2·10⁷, and 7.2·10⁷ / 3.6·10⁵ = 200. |

I found no mathematical error in the official solution or in the step texts. The step texts also fit the task text: every asked result carries points.

Two wordings are weaker than the maths:
- The reason for q in `lu-backward` ("von keiner anderen Zeile subtrahiert") is ambiguous about direction.
- The official justification in item 2 names E32 specifically, and `inverse-reverse` demands exactly that.

## 2. My grade

| Step | Points | Comment |
|---|---|---|
| elimination-multipliers | 1 / 1 | Multipliers plus row 2 of E21A as a linear combination. |
| elimination-matrices | 1 / 1 | |
| elimination-order | 1 / 1 | Order given, U written out, E21 next to A. |
| elimination-undo | 0.5 / 0.5 | |
| inverse-reverse | 1.25 / 1.25 | I wrote "the step applied last is undone first" and the cancellation. I did not name E32 and "right". A literal grader might take 0.25–0.5 off. |
| inverse-check | 1 / 1 | |
| inverse-backward-formula | 1 / 1 | |
| inverse-backward-value | 0.5 / 0.5 | |
| lu-lower | 0.75 / 0.75 | |
| lu-check | 0.5 / 0.5 | |
| lu-ldu | 3.5 / 3.5 | D, U₁ and A = L·D·U₁ are given. |
| lu-forward | 1.5 / 1.5 | |
| lu-back | 2 / 2 | Includes the check Ax = b. |
| lu-backward | 0.75 / 0.75 | |
| cost-matrix | 1 / 1 | |
| cost-right-side | 1 / 1 | |
| cost-scaling | 0.5 / 0.5 | |
| cost-reuse | 1.25 / 1.25 | |

**Total: 20 of 20, or about 19 to 19.5 under a strict reading of `inverse-reverse`. This passes the mark of 17.** A learner who followed the path and worked as I did would pass.

## 3. Fair grading

**(a) Other correct methods.**
- Applying the E-matrices of item 1 to b instead of solving Lc = b is probably accepted. `lu-forward` says "die in L gespeicherten Multiplikatoren", so this should be stated explicitly.
- The algebraic cancellation proof (XYZ)(Z⁻¹Y⁻¹X⁻¹) = I is taught in goal 2. But `inverse-reverse` demands the specific wording "E32 wirkte zuletzt, steht rechts". A grader following the step text could penalize the taught proof.
- Using B⁻¹C⁻¹ and then correcting is capped. That is intended.
- The check (C⁻¹B⁻¹)(BC) = I, the check ((BC)⁻¹B)C = I, and separate counting of multiplications and subtractions are all explicitly accepted.
- The reason for q in `lu-backward` is worded as "wird von keiner anderen Zeile subtrahiert". A learner who writes the taught phrase "wird erst am Ende verrechnet, steuert keinen Multiplikator" might lose part of the 0.75.

**(b) Small errors.**
- The rule "höchstens 0,5, genau einmal, keine Folgefehler" is well built, and most steps are scored with the learner's own earlier values.
- It is ambiguous whether "genau einmal" means once per error or once per script.
- The general rule text is placed only inside `elimination-multipliers`. That is easy to overlook.

**(c) Skipping a performance.** I recomputed the ceilings. Each of the five indispensable performances leaves at most 16.25–16.75, which is below 17. The listed `partialPoints` are consistent, including 0.5 for the cap in `product-inverse` and 1 for the D-split in `lower-factor`.

Every goal has a performance whose omission fails:
- Goal 1: elimination matrices.
- Goal 2: product inverse.
- Goal 3: `ldu-split` and `lower-factor`.
- Goal 4: `elimination-cost`.

Two gaps remain:
- **`lu-ldu`:** it carries 3.5 points with an unitemised split. The 2.5 for the "full decomposition" includes determining L, which duplicates `lu-lower` and `lu-check`. If an L-only script can earn part of it, the stated ceiling of 16.5 for `ldu-split` is too low.
- **Solving with L and U:** this is worth 3.5 points (`lu-forward` and `lu-back`) but is not listed as indispensable. Omitting it still gives at most 16.5, so it fails anyway.
- **The q-sensitivity part:** `lu-backward` is not indispensable. Omitting it leaves 19.25, a pass, although goal 3 teaches it with the s-example.

## 4. Gaps again

- **Solving Lc = b.** This gap is bigger than I rated it.
  - It is worth 3.5 points.
  - It is taught only in one paragraph of goal 4, without an example.
  - No goal's "kann"-sentence names it.
  - The intermediate vector is called y there and c in the task.
  - It is still bridgeable: the paragraph states the procedure, and forward substitution mirrors the taught back substitution.
- **Known factor on the other side.** Goal 2's example has T as the right factor of ST (S⁻¹ = TK). The task has B as the left factor of BC, so C⁻¹ = KB, the mirror case. Only the sentence "Seite, auf der der inverse Faktor wegfällt" covers it. This is bridgeable and the model solution uses it correctly.
- **Time proportional to operations.** This is used by `cost-scaling` and is stated nowhere in goal 4.
- **One-sided versus two-sided inverse.** My earlier gap 3 is no longer a problem. The rubric accepts either order of multiplication.
- **Goal 3 wording.** "Ist die Matrix invertierbar, so sind ihre Diagonaleinträge genau die Pivots" does not say that these are the diagonal entries of U, not of A.
- **Notation.** The same letter U stands for the pivot-diagonal U in A = LU and for the unit-diagonal factor in A = LDU. The path uses U₁ only in its example.

Part B uses nothing else beyond the path and the listed prior knowledge.

## 5. Cards

- All three cards are mathematically correct and consistent with the path.
- The cards cover goal 2, the multipliers in L (goal 3) and the cost (goal 4).
- Goal 1 has no card. This includes the sign rule: −ℓ in E, +ℓ in E⁻¹ and in L.
- The D/LDU split has no card either.
- Card 2 does not state the sign convention for ℓ_ij: ℓ_ij is the multiple of row j that is subtracted.

## Findings

- **fix** · lu-ldu · 3.5 points with an unitemised split. The 2.5 for the "full decomposition" duplicates `lu-lower` and `lu-check`, and it is unclear whether an L-only script earns part of it. That would lift the ceiling of `ldu-split` above the stated 16.5.
- **fix** · inverse-reverse · The step demands the wording "E32 wirkte zuletzt, steht rechts". The taught general cancellation proof and "zuletzt angewandt, zuerst rückgängig" could lose points. Accept both.
- **fix** · Goal "Den Rechenaufwand der Elimination abschätzen" / task item 3 · Solving with L and U (forward substitution, 3.5 points) is taught in one paragraph of the cost goal, without an example. No goal sentence names it, and y in the goal is c in the task. Name it in a goal sentence and give a worked example.
- **fix** · general · The rule "genau einmal" for small errors is ambiguous: once per error or once per script?
- **note** · elimination-multipliers · The general error rule is embedded in this single step's text, where a grader reading other steps may miss it.
- **note** · lu-backward · The reason "von keiner anderen Zeile subtrahiert" is ambiguous in direction. Accept the taught phrase "erst am Ende verrechnet, steuert keinen Multiplikator".
- **note** · general · The q-sensitivity performance, which goal 3 teaches, is not indispensable. A script can omit it and still pass with 19.25.
- **note** · lu-forward · State explicitly that applying E32E31E21 to b counts as using the stored multipliers.
- **note** · cost-scaling · "Time proportional to operations" is an unstated assumption.
- **note** · inverse-backward-formula · The path's example has the known factor on the opposite side (S⁻¹ = TK) from the task (C⁻¹ = KB). Only an abstract sentence bridges it. A mirrored mini-example would help.
- **note** · Goal "Die Zerlegungen A = LU und A = LDU bestimmen" · "ihre Diagonaleinträge" is ambiguous. It should say the diagonal of U, not of A.
- **note** · lu-ldu · The letter U denotes two different matrices in A = LU and A = LDU in the task and the model solution. A short convention (U₁ or Û) would avoid confusion.
- **note** · card · No card covers goal 1 (E_ij, sign flip in the inverse) or the D split.
- **note** · card · Card 2 does not state the sign convention of ℓ_ij, the central trap of the block.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item: every formula, matrix and number in the goal texts, worked examples and comics, the closing-task wording and pass mark, the model solution, and the cards. I found no difference in meaning.

- **Scoring:** the step points are identical (1, 1, 1, 0.5, 1.25, 1, 1, 0.5, 0.75, 0.5, 3.5, 1.5, 2, 0.75, 1, 1, 0.5, 1.25) and sum to 20 in both. The minor-slip rule, follow-through rules, caps (0.5 for the wrong inverse rule, 0.25 for a fresh elimination) and the partial-point and ceiling figures in the indispensable performances match.
- **Solution:** the multipliers, E matrices, U, L, D, the vectors c and x, the q + 5 entry with q = −5, C⁻¹, and the cost figures (7.2×10⁷, 3.6×10⁵, 16 s, 200 right-hand sides) are the same.
- **Cards:** all three cards say the same thing.

The English comic for the cost goal says "dozens of right-hand sides" in panel 1, where the German names none. The next panel asks about 100 in both editions, so nothing a learner does or is graded on changes. I did not count it as a divergence.

English edition: equivalent
