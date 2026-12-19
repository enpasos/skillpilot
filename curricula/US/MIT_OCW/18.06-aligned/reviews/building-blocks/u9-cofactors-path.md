# Reading of the path · Kofaktoren, Inverse, cramersche Regel und Volumen

| | |
|---|---|
| Block | Kofaktoren, Inverse, cramersche Regel und Volumen (`953f3fe3-b26a-5c34-9fa7-37266310f4d9`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:068efd5966d48798542af2fbf3485e8faee65e4dcf0c7f1d45ad84f703c18c66` |
| priorKnowledgeSha256 | `sha256:7d63b86b729201f143e6d9fc804e2c6d06f66deb15285569916a539b08a28a89` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 23: cofactors, inverse, Cramer's rule and volume

## 1. The path

**Big question.** The block asks how the inverse, the solution of a system and a volume are hidden inside determinants. The four goals answer it in the order cofactor expansion, then inverse, then Cramer, then volume. The goals are the only route to the closing task, so the ordering matters.

**Goal 1: expand along a row or column.**
- *Teaches:* grouping the Leibniz terms that contain a₁ⱼ leaves a smaller determinant (the minor), up to a sign. This gives Cᵢⱼ = (−1)^{i+j} det Mᵢⱼ and det A = Σⱼ aᵢⱼCᵢⱼ. Columns follow from det Aᵀ = det A.
- *Carried by:* the 3×3 matrix (2,1,3 / 0,4,1 / 4,0,2) with det = −28, expanded along row 2 and along column 2, plus the image of C₂₃. The family Dₙ gives the recursion Dₙ = 3Dₙ₋₁ − 2Dₙ₋₂. The parameter example (2,h,1 / 1,1,0 / 0,3,2) gives 7−2h.
- *Afterwards the learner can:* choose a row or column with zeros, get signs right (sign factor versus sign of the cofactor), expand 3×3 and 4×4 determinants, and handle a symbolic entry.
- *Explicitness:* the general formula is derived (in sketch form) and then illustrated, so the step to the method is explicit. Two points are only asserted. One is the sign (−1)^{1+j} in the derivation. The other is the move from "first row" to "any row i". Neither is needed to solve the closing task.

**Goal 2: A⁻¹ = Cᵀ/det A.**
- *Teaches:* the formula, the reason AᵀC… more precisely ACᵀ = (det A)I, and how one entry changes the inverse.
  - On the diagonal, row i of A times the cofactors of row i is the expansion of det A.
  - Off the diagonal, row i of A times the cofactors of row k is the expansion of A with row k replaced by row i. That matrix has two equal rows, so the entry is 0.
- *Carried by:* the 3×3 matrix with det −7. The text shows C, Cᵀ, the (1,1)/(1,2) entries of ACᵀ and the position swap C₁₃ → (3,1). The parameter example gives (A⁻¹)₁₂ = (1−t)/(7−t).
- *Afterwards the learner can:* build C, transpose it, divide by the determinant, give the transposed index for a single entry, and prove ACᵀ = (det A)I.
- *Explicitness:* the proof is given in general first, and the example then checks it concretely. The order helps because goal 1 is exactly what the proof uses.

**Goal 3: Cramer's rule.**
- *Teaches:* xⱼ = det Bⱼ / det A with three derivations: column linearity, the product rule with the identity whose column j is x, and the cofactor formula.
- *Carried by:* the 2×2 system 5x₁+2x₂=9, 3x₁+3x₂=9 (x = (1,2)), the single unknown x₂ of the 3×3 system, and a parameter example.
- *Afterwards the learner can:* set up Bⱼ, solve one unknown, and justify the rule in several ways.
- *Explicitness:* clear. The product-rule derivation uses rule 9 and the cofactor of x_j, and the remark that elimination is cheaper is given.
- *Order:* the third derivation needs goal 2, although the text lists only goal 1 as a dependency. The order is fine, but that link is under-declared.

**Goal 4: area and volume.**
- *Teaches:* |det A| is the area or volume spanned by the rows. A triangle has half the area, with the 3×3 ones-column formula for arbitrary vertices. Orientation is the sign. Volume follows the same three laws as det: unit cube, scaling by |t|, and shear.
- *Carried by:* the parallelogram (5,1),(1,2) with area 9, the triangle (1,1),(6,2),(2,3) with area 9/2, the spat (2,1,0),(0,3,1),(1,0,2) with volume 13, and the parameter case 3h−7=±10.
- *Afterwards the learner can:* get area and volume from coordinates, halve for triangles, solve for an unknown coordinate from a given area, and predict the effect of a shear or of a stretched edge.
- *Explicitness:* the general statements come first. The justification of "volume = |det|" is a geometric plausibility argument, not a proof. That is acceptable at this level.
- *Order:* last is right, since it needs only rules 3, 5, 9, 10 plus column expansion from goal 1.

## 2. My solution of the closing task

### Task 1

Column 2 of K is (0, 0, s, 1)ᵀ, so only a₃₂ = s and a₄₂ = 1 contribute.

- **C₃₂.** The sign factor is (−1)^{3+2} = −1. Delete row 3 and column 2:
  M₃₂ = [2 1 3; 1 0 2; 3 2 0].
  det M₃₂ = 2(0−4) − 1(0−6) + 3(2−0) = −8 + 6 + 6 = 4.
  So **C₃₂ = −4**.
- **C₄₂.** The sign factor is (−1)^{4+2} = +1. Delete row 4 and column 2:
  M₄₂ = [2 1 3; 1 0 2; 0 1 1].
  det M₄₂ = 2(0−2) − 1(1−0) + 3(1−0) = −4 − 1 + 3 = −2.
  So **C₄₂ = −2**.
- **Expansion.** det K = s·C₃₂ + 1·C₄₂ = **−4s − 2**. It is 0 for **s = −1/2**.
- **Check at s = 0** (so det K should be −2), along row 2 = (1, 0, 0, 2). Only a₂₁ = 1 and a₂₄ = 2 contribute.
  - M₂₁ = [0 1 3; 0 1 1; 1 2 0]. Expanding along its column 1 gives det = +1·(1·1−3·1) = −2. With the sign factor −1, C₂₁ = +2.
  - M₂₄ = [2 0 1; 0 0 1; 3 1 2]. Expanding along its row 2 gives det = −1·(2·1−0·3) = −2. With the sign factor +1, C₂₄ = −2.
  - det K = 1·2 + 2·(−2) = −2. ✓

### Task 2

**det A.** Expanding along row 1 gives 1(0−3) − 2(0−6) + 1(0−2) = −3 + 12 − 2 = 7. Expanding along row 2 gives 1·(−2) + 3·3 = 7. ✓

**Cofactors.**

| | j=1 | j=2 | j=3 |
|---|---|---|---|
| C₁ⱼ | −3 | 6 | −2 |
| C₂ⱼ | 1 | −2 | 3 |
| C₃ⱼ | 5 | −3 | 1 |

For example, C₂₁ = −(2·0 − 1·1) = 1 and C₃₁ = +(2·3 − 1·1) = 5.

**Inverse.** Cᵀ = [−3 1 5; 6 −2 −3; −2 3 1], so **A⁻¹ = (1/7)·[−3 1 5; 6 −2 −3; −2 3 1]**.

**Check.** ACᵀ = 7I. For instance, the (1,3) entry is 5 − 6 + 1 = 0.

**Why the formula works.** The matrix divided by det A is Cᵀ.
- **Entry (1,1) of ACᵀ.** It is row 1 of A times column 1 of Cᵀ, which holds the cofactors of row 1. That is 1·(−3) + 2·6 + 1·(−2) = 7. It is the cofactor expansion of det A along row 1, so it is **det A = 7**.
- **Entry (2,3) of ACᵀ.** It is row 2 of A, (0,1,3), times the cofactors of row 3, (5,−3,1). That is 0 − 3 + 3 = 0. It is the expansion along row 3 of the matrix [1 2 1; 0 1 3; 0 1 3], which is A with row 3 replaced by row 2. Row 3 is used only through the cofactors C₃ⱼ, and those do not depend on row 3. The matrix has two equal rows, so its determinant is **0**.

**General proof.** Position (i,i) of ACᵀ is Σⱼ aᵢⱼCᵢⱼ, the expansion along row i, so it equals det A. For i ≠ k, position (i,k) is Σⱼ aᵢⱼC_{kj}.
- The cofactors C_{kj} delete row k, so they are the same for A and for A′, which is A with row k replaced by row i.
- Expanding A′ along row k gives exactly Σⱼ aᵢⱼC_{kj}.
- A′ has two equal rows (rows i and k), so its determinant is 0 (rule 4).
- Hence ACᵀ = (det A)I. Dividing by det A ≠ 0 gives A⁻¹ = Cᵀ/det A.

**A_t** has third row (2, 1, t).
- det A_t = 1(t−3) − 2(0−6) + 1(0−2) = t + 7. Check by row 3: 2·5 + 1·(−3) + t·1 = t + 7. ✓ A_t is invertible exactly for t ≠ −7 (rule 8).
- (A_t⁻¹)₁₂ = C₂₁/det A_t. C₂₁ = −det[2 1; 1 t] = −(2t − 1) = 1 − 2t.
- So **(A_t⁻¹)₁₂ = (1 − 2t)/(t + 7)** for t ≠ −7. It is 0 at **t = 1/2**, which is allowed since 1/2 ≠ −7.
- Check at t = 0: 1/7, which matches the matrix above. ✓

**Method note.** I would naturally use Gauss–Jordan here, but the task excludes elimination. The path (prior knowledge and this block) does not teach Gauss–Jordan anyway.

### Task 3

**Determinant of G.** Expanding along row 3 = (1, 0, 1): det G = 1·C₃₁ + 1·C₃₃ = (1·0 − 2·1) + (1·1 − 1·2) = −2 − 1 = −3. Expanding along row 1 gives 1 − 2 − 2 = −3. ✓

**x₃.** B₃ = [1 1 3; 2 1 c; 1 0 1]. Expanding along row 3: det B₃ = (1·c − 3·1) + (1·1 − 1·2) = c − 3 − 1 = c − 4. So **x₃ = (c−4)/(−3) = (4−c)/3**, which is 0 at **c = 4**.

**x₁.** B₁ = [3 1 2; c 1 0; 1 0 1]. Expanding along row 3: det B₁ = (1·0 − 2·1) + (3·1 − 1·c) = −2 + 3 − c = 1 − c. So **x₁ = (c−1)/3**.

**x₁ = x₃.** c − 1 = 4 − c, so **c = 5/2**.

**Check.** At c = 5/2, x₁ = x₃ = 1/2 and x₂ = 3/2.
- Row 1: 1/2 + 3/2 + 1 = 3. ✓
- Row 2: 1 + 3/2 = 5/2 = c. ✓
- Row 3: 1/2 + 1/2 = 1. ✓

**Why the rule gives x₃.** Multiply G by the identity whose column 3 is replaced by x = (x₁, x₂, x₃):
G·[e₁ e₂ x] = [g₁ g₂ Gx] = [g₁ g₂ b] = B₃.
- The modified identity has determinant x₃. Row 3 is (0, 0, x₃), and its cofactor is det I₂ = 1.
- Rule 9 gives (det G)·x₃ = det B₃, so −3·x₃ = c − 4.
- Alternative via the inverse formula: x₃ = (C₁₃b₁ + C₂₃b₂ + C₃₃b₃)/det G. The numerator is the expansion of B₃ along column 3, because its cofactors coincide with those of G's column 3.

### Task 4

**Triangle (1,2), (6,4), (2,7).**
- Edges from (1,2) are (5,2) and (1,5).
- det [5 2; 1 5] = 25 − 2 = 23.
- The parallelogram has area 23, so the **triangle has area 23/2 = 11.5**.
- Check with the 3×3 ones-column determinant: 34 − 3 − 8 = 23. ✓

**Triangle (1,2), (6,4), (2,y).**
- Edges are (5,2) and (1, y−2), with det = 5(y−2) − 2 = 5y − 12.
- Area 4 means |5y − 12| = 8, so 5y − 12 = 8 or 5y − 12 = −8, giving **y = 4 or y = 4/5**.
- Checks: for y = 4, 10 − 2 = 8. ✓ For y = 4/5, 5·(−6/5) − 2 = −8. ✓

**Spat with edges (1,2,0), (0,3,1), (2,0,1).**
- Expanding along row 1: 1(3·1 − 1·0) − 2(0·1 − 1·2) + 0 = 3 + 4 = 7.
- Check along row 3: 2·2 + 3 = 7. ✓
- **Volume = 7.**

**Comparison.**

| Figure | Edge determinant | Geometric value |
|---|---|---|
| Triangle | 23 | parallelogram 23, triangle 23/2 |
| Spat | 7 | volume 7 |

The triangle is half of the parallelogram spanned by its two edges, because the diagonal splits it into two congruent triangles. The spat is the whole body spanned by the three edges, so nothing is halved.

**Second spat, edges (1,2,0), (4,11,1), (2,0,1).**
- The second edge is (0,3,1) + 4·(1,2,0). Adding a multiple of another edge leaves det unchanged (rule 5). Geometrically this is a shear parallel to the first edge, with base and height unchanged.
- **Volume = 7.**

**Third spat, edges (3,6,0), (0,3,1), (2,0,1).**
- The first edge is 3·(1,2,0), so det is multiplied by 3 (property 3a). Volume is multiplied by |3|.
- **Volume = 21.**

## 3. Gaps

I found **no blocking gap**. Every item can be solved with this block, the listed prior knowledge and school mathematics.

1. **Goal 1 derivation** (minor, not task-relevant). The sign (−1)^{1+j} in the Leibniz grouping and the passage from "first row" to "every row i" are asserted, not shown. No closing-task item asks for this proof, since Task 2 only uses the row-k expansion as given.
2. **Goal 3 dependency** (minor, bookkeeping). The cofactor/inverse derivation uses goal 2, but the card lists only goal 1 as a dependency. The order of the goals covers it.
3. **Task 2 and invertibility** (minor, available). "Invertible" and "det ≠ 0" are linked through rule 8, which is available in the prior knowledge but not repeated in goal 2.
4. **Goal 4 volume claim** (minor). "Volume = |det|" is justified by a geometric shear and scaling argument and is not rigorous. The task asks only for application and for explaining the halving, which the text covers.
5. **Task 3 wording** (cosmetic). "Berechne beide Koordinaten" does not say which two coordinates are meant. Only the following sentences make clear that x₃ and x₁ are needed.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 23, part B: official solution, rubric, cards

## 1. Comparison with the official solution

I re-computed every item independently.

| Item | My result | Official | Who is right |
|---|---|---|---|
| 1 | C₃₂=−4, C₄₂=−2, det K=−4s−2, s=−1/2; row-2 check C₂₁=2, C₂₄=−2, det=−2 | identical | both correct |
| 2 | cofactor matrix C, det A=7, A⁻¹=(1/7)Cᵀ; (1,1)=7, (2,3)=0 via the matrix with row 3 replaced by row 2; general proof | identical (the official C is the transpose of what the table layout suggests, but the entries agree) | both correct |
| 2, A_t | C₂₁=1−2t, det A_t=7+t, entry (1−2t)/(7+t), zero at t=1/2 | identical | both correct |
| 3 | det G=−3, det B₃=c−4, x₃=(4−c)/3, c=4; det B₁=1−c, x₁=(c−1)/3, c=5/2 | identical | both correct |
| 4 | triangle 23/2; y=4 or 4/5; spat 7; second spat 7 (shear); third spat 21 (stretch) | identical | both correct |

I found no mathematical error in the official solution. The step texts also fit the task text.

- **Steps and points:** the 20 steps sum to exactly 20.
- **Ceilings:** all six ceilings of 16.75 follow from the step values.
- **Statements in the steps:** the claim that AC (without transposing) gives an (1,1) entry different from 7 is true; it gives 4.
- **Cofactor rule in the steps:** the rule "cofactors of row i of A, divided by 7, form column i of A⁻¹" is correct.

## 2. Grade of my first solution

| Task | Steps | Points |
|---|---|---|
| 1 | cof-signs 0.25, cof-minors 0.25, cof-value 3, cof-backward 0.25, cof-row 0.25 | 4.0 |
| 2 | inv-inverse 3.25, inv-diagonal 0.25, inv-offdiag 3.5, inv-entry 0.25, inv-backward 0.25 | 7.5 |
| 3 | cramer-b3 0.25, cramer-x3 0.25, cramer-x1 0.25, cramer-backward 0.25, cramer-reason 3.25 | 4.25 |
| 4 | vol-triangle 0.25, vol-backward 0.25, vol-box 3.25, vol-shear 0.25, vol-stretch 0.25 | 4.25 |

- **Total:** 20/20. A strict grader might take up to 0.25 off `inv-backward`, because I checked "1/2 ≠ −7" instead of stating det A_t = 15/2. I also did not mention orientation in `vol-box`. Even then the total is about 19.5.
- **Pass:** yes. A learner who followed the path and worked as I did passes comfortably.

## 3. Fair grading

**(a) Alternative correct methods.** Most routes are credited explicitly:
- any method for the minors;
- the 3×3 ones-column determinant for the triangle;
- rows or columns for the spat;
- all three routes for Cramer;
- the column-wise proof of the adjugate identity.

Points where a literal grader could penalize a correct script:
- `inv-backward` demands the value det A_t = 15/2. The equivalent check "1/2 ≠ −7" is not named.
- `inv-offdiag` (3.5 P) bundles three separable things: the concrete (2,3) entry, the named matrix with its reason, and the general proof. The only stated partial rule is "at most 0.25 without a proof for all positions and both cases". Correct concrete work with a gap in the general proof can therefore fall from 3.5 to 0.25 and fail the script. No split is given.
- `vol-box` lists "Der Betrag beseitigt das Vorzeichen der Orientierung". The task does not ask for it, and both determinants (23 and 7) are positive.

**(b) Small errors.**
- Slips are cheap: at most 0.5 once, no follow-on cost, and "eigene Werte" clauses are in most steps.
- The scope of "genau einmal" is unclear: once per error, or once per script? The 0.5 cap also exceeds the 0.25 value of many steps.
- The weights are inverted in Task 1. The sign factor and the minors, which are the real work of goal 1, carry 0.25 each. The assembly sentence `cof-value` carries 3 and is graded with the learner's own signs and minors.
- A learner who drops (−1)^{i+j} loses only 0.25 in Task 1, unless a grader calls it a "fachlicher Irrtum". The boundary between a slip and a misconception is not defined.
- Task 2 would then catch such a learner, so the overall skill is still tested.

**(c) Omitting an indispensable performance.** All six listed ceilings (16.75) are arithmetically correct. Every goal has one such performance, so the stated requirement is met. There is one hole at goal 4:
- Its only indispensable performance is the spat volume.
- A script that omits the whole triangle (halving, difference vectors, y from the area) loses `vol-backward` 0.25. It also loses most of the triangle share of `vol-box`, which is roughly 1.25 of the 2.5 for "both measures", plus up to 0.75 for the explanation.
- `vol-triangle` can still be earned with the spat determinant ("bei fehlender Dreiecksrechnung … eine korrekte Kantendeterminante des ursprünglichen Spats"), so the spat determinant is credited twice.
- With these figures the script reaches about 17.5 and passes.

The shear and stretch laws are the geometric core of goal 4. Together they carry 0.5 of 20 points.

## 4. Gaps again

Part B uses nothing beyond the path and the prior knowledge:
- rule 7 (triangular determinant) for the modified identity;
- rule 8 for "invertible ⇔ det ≠ 0";
- rules 3, 4, 5, 9, 10.

Revision of my gap list:
- **Rule 8 / invertibility:** this gap is closed; it is available in the prior knowledge.
- **Goal 1 sign and "any row i":** still only asserted. The closing task's general proof uses expansion along row j, but as stated by the goal text, so it is usable.
- **Goal 3 dependency:** still under-declared. The third derivation, and Cramer route 2 which the task explicitly allows, need goal 2. The goal order covers it.
- **Goal 4 "volume = |det|":** still a plausibility argument, not a proof. The task only asks for application.
- **Task 3 wording:** "beide Koordinaten" is still unclear.
- **Gauss–Jordan:** excluded by the task and not taught, so it is not a gap.

## 5. Cards

- **Correctness:** all three cards are mathematically correct and consistent with the path.
- **Card 1:** the Leibniz and cofactor statement is right.
- **Card 2:** it fuses two ideas, the inverse formula and Cramer's rule. It carries "transponiert" but not why.
- **Card 3:** the formulas are right.
- **Coverage:** no card carries the highest-weighted reasoning, the proof of AC^T=(det A)I. No card carries the triangle halving or the shear and stretch laws that the task tests.

## Findings
- **fix** · inv-offdiag · The 3.5 points bundle the concrete (2,3) entry, the named matrix with its reason, and the general proof. The only partial rule is a cliff to at most 0.25 without the full general proof, so a script with correct concrete work and a gap in the proof can fail. Split the points.
- **fix** · vol-triangle / vol-box / indispensable list · Goal 4's only indispensable performance is the spat volume. A script that omits the whole triangle can still reach about 17.5 and pass. `vol-triangle` also credits the spat determinant when the triangle calculation is missing, so it is double-counted. Add a triangle performance, remove that allowance and split `vol-box`.
- **fix** · cof-signs / cof-minors / cof-value · The weights are inverted: the sign factor and the minors carry 0.25 each, the assembly carries 3 and is graded with the learner's own values. A learner who drops (−1)^{i+j} keeps almost all of Task 1. The boundary between a slip and a "fachlicher Irrtum" is undefined.
- **fix** · inv-backward · It demands the explicit value det A_t = 15/2. The equivalent check "1/2 ≠ −7" can be read as missing.
- **fix** · general · The slip rule's "genau einmal" has no stated scope (per error or per script). The 0.5 cap exceeds the 0.25 value of many steps. The general scoring paragraph is also pasted into the text of `cof-signs`, and its mention of "Einheiten, Rundung" does not fit this task.
- **note** · vol-box · "Der Betrag beseitigt das Vorzeichen der Orientierung" is listed, but the task does not ask for it and both determinants are positive. State whether it is required.
- **note** · vol-shear / vol-stretch · Shear and stretch are the core geometric laws of goal 4, yet each carries only 0.25 (0.5 of 20 together).
- **note** · Goal "Flächeninhalte und Volumina mit Determinanten berechnen" · "Volume = |det|" rests on a geometric plausibility argument, not a proof. This is acceptable, since the task only asks for application.
- **note** · Goal "Eine Determinante nach Kofaktoren entwickeln" · The sign (−1)^{1+j} and the passage from the first row to any row i are only asserted. The closing task's general proof relies on them as stated.
- **note** · Goal "Ax = b mit der cramerschen Regel lösen" · "Builds on" lists only goal 1, but the third derivation, and Cramer route 2 which the task explicitly allows, use the inverse formula from goal 2.
- **note** · Task 3 · "Berechne beide Koordinaten" does not say which two coordinates are meant. Only the later sentences name x₃ and x₁.
- **note** · Card 2 · It combines two separate ideas, the inverse formula and Cramer's rule. No card carries the proof of AC^T=(det A)I, which holds the largest weight.
- **note** · Card 3 · It omits the triangle halving, the shear and the stretch, although the task tests them.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared the two editions item by item and found no difference in content.

- **Part A:** The goal texts, worked examples and parameter examples agree. The checked values include the $D_n$ recursion ($D_n = 2^{n+1}-1$), $h = 7/2$, $(1-t)/(7-t)$ with $t = 1$ and $t = 7$, and $t = 7$ for equal unknowns in Cramer's rule. They also include the area-5 case ($h = 17/3$ and $h = -1$), the triangle value $9/2$ and the box volume $13$. The goal images, the four comics (panels, stumbling blocks, pilot questions and their answers), the lecture segments and time ranges, the closing task items 1–4 and the pass mark of 17 all agree. The practice links agree too.
- **Part B:** The model solution agrees in every number and formula: $\det K = -4s-2$, $s = -\tfrac12$, $C$ and $A^{-1}$, $\frac{1-2t}{7+t}$ with $t = \tfrac12$, $x_3 = \frac{4-c}{3}$, $x_1 = \frac{c-1}{3}$ with $c = \tfrac52$, areas $\tfrac{23}{2}$, $y = 4$ and $y = \tfrac45$, and volumes $7$, $7$ and $21$. All 20 scoring steps carry the same points, which sum to 20. The criteria and caps (such as 0.25, 0.75 and 2.5) and the follow-through and exclusion rules agree. The six indispensable performances have the same steps, partial points and ceilings. The three cards agree.
- **Wording gap, not reported:** The German goal 1 text explicitly names the "Minor" (the determinant of the remaining matrix). The English goal text defines $M_{ij}$ but only uses "minor" in the comic and its answer. I did not count this as a divergence, because it changes neither what is learned, asked nor scored.

English edition: equivalent
