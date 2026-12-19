# Reading of the path · Einseitige Inverse und Pseudoinverse

| | |
|---|---|
| Block | Einseitige Inverse und Pseudoinverse (`573e5c23-a226-5850-8aff-286fea01873b`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:f10e828f19aee71dc7c23f2b3c1db04fbb38b72c57e397a01bdf756fbd535a99` |
| priorKnowledgeSha256 | `sha256:c26f8700865767829ccefe038ed42366e587c9dbf2ef861709682306ff333428` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 35, "Einseitige Inverse und Pseudoinverse"

## 1. The path

The block has a single goal, so the path runs through its parts in text order. The big question is "which input comes closest to the measurements, and which of the equally good inputs is shortest?" The goal answers it in four steps.

**a) Left inverse (full column rank).**
- *Teaches:* for r = n, the matrix AᵀA is invertible and L = (AᵀA)⁻¹Aᵀ satisfies LA = I. Lb is the least-squares solution. AL is the projection onto C(A). There is no right inverse, because AR has rank ≤ n < m. Other left inverses are L + Y with YA = 0, i.e. rows of Y in N(Aᵀ).
- *Carried by:* the general derivation, then the worked example with A = [[-1,2],[1,3],[1,1]]. The example computes AᵀA, its determinant 38 and its inverse, then L, AL (trace 2) and a second left inverse built from (2,-3,5) ∈ N(Aᵀ).
- *Afterwards the learner can:* compute L, check LA = I, solve a least-squares problem with L, produce another left inverse, and say why no right inverse exists.
- *Example to method:* explicit. Formula, derivation and numbers all appear. The paragraph "Die zusätzliche Bedingung" explains why exactly one left inverse gives least squares for every b (it must kill N(Aᵀ)). Its multi-column case is only sketched.

**b) Right inverse (full row rank).**
- *Teaches:* R = Aᵀ(AAᵀ)⁻¹ with AR = I. The solution Rb lies in the row space, and Pythagoras makes it the shortest.
- *Carried by:* the formula and the proof, plus the example "Aᵀ has right inverse Lᵀ", with Lᵀb = (3,7,3) checked orthogonal to (2,-3,5).
- *Afterwards the learner can:* build R, solve Bx = b with it, and justify minimality.
- *Example to method:* R is never computed from its own formula in the example. It is obtained by transposing L, so the step from example to method is partly implicit. The formula itself is clear.

**c) General matrices and the pseudoinverse.**
- *Teaches:* A is a bijection from the row space to the column space. A⁺ inverts it there and kills N(Aᵀ). In SVD terms, A⁺ = VΣ⁺Uᵀ = Σ vᵢuᵢᵀ/σᵢ. AA⁺ and A⁺A are projections, A⁺b is the shortest least-squares solution, and A⁺ equals L or R in the full-rank cases.
- *Carried by:* the rank-one matrix M = [[2,3,6],[-8,-12,-24]], with M⁺ = Mᵀ/833. It includes b = (1,0), the projection check, MM⁺, M⁺M, a second solution via (3,2,-2) ∈ N(M), and the Σ⁺ example for diag(5,2).
- *Afterwards the learner can:* build A⁺ from an SVD, give the two projections, and find x⁺ and further least-squares solutions.
- *Example to method:* explicit. The general formula comes first, then M follows it step by step. M is essentially a template for the closing task's C.

**d) Extras.** "Zusätzliche Bedingung", the A = 0 limit, and "recover A from two rank-one projectors" are reverse-direction constructions. The closing task hardly uses them.

**Order.** One-sided inverses before the pseudoinverse helps: the learner meets (AᵀA)⁻¹Aᵀ as a concrete object first, and A⁺ then generalises it. The goal is very long and mixes three tasks. The extras at the end are not needed for the closing task. The task description announces "umgekehrte Fragestellungen", but the task items contain only one mildly reverse item, "why A⁺ = L".

## 2. My solution

### Task 1

**Left inverse of A.** A = [[2,3],[1,0],[-2,-2]] has independent columns (2,1,-2) and (3,0,-2).
- AᵀA = [[9,10],[10,13]], det = 117 − 100 = 17, inverse = (1/17)[[13,-10],[-10,9]].
- L = (AᵀA)⁻¹Aᵀ = (1/17)[[-4,13,-6],[7,-10,2]].
  - Row 1: 13(2,1,-2) − 10(3,0,-2) = (−4, 13, −6).
  - Row 2: −10(2,1,-2) + 9(3,0,-2) = (7, −10, 2).
- Check LA: row 1 gives (−8+13+12, −12+0+12)/17 = (1, 0), and row 2 gives (14−10−4, 21+0−4)/17 = (0, 1). So LA = I.
- Least-squares solution for b = (7,3,−1): Lb = (1/17)(−28+39+6, 49−30−2) = (1,1).
  - Check: A(1,1) = (5,1,−4), residual e = (2,2,3), and Aᵀe = (4+2−6, 6+0−6) = 0. The residual has squared length 17, so the system is unsolvable and (1,1) is the best fit.

**Second left inverse.** Solve Aᵀn = 0: 2n₁+n₂−2n₃ = 0 and 3n₁−2n₃ = 0 give n = (2,2,3).
- Check: 4+2−6 = 0 and 6−6 = 0.
- L′ = L + [[2,2,3],[0,0,0]] = (1/17)[[30,47,45],[7,−10,2]], or with the smaller Y = (1/17)[[2,2,3],[0,0,0]], L′ = (1/17)[[-2,15,-3],[7,-10,2]].
- Check with the smaller L′: row 1 times the columns of A gives (−4+15+6, −6+0+6)/17 = (1, 0).
- L′b = (2,1) ≠ (1,1). L′ is a left inverse but does not give the least-squares solution.

**No right inverse.** AR = I₃ would need rank 3, but the columns of AR lie in C(A), which has dimension 2. Equivalently, C(A) is only a plane in R³, so Ax = b is not solvable for every b.

**Right inverse of B.** B = [[3,2,-2],[0,3,-2]] has independent rows.
- BBᵀ = [[17,10],[10,13]], det = 221 − 100 = 121, inverse = (1/121)[[13,-10],[-10,17]].
- R = Bᵀ(BBᵀ)⁻¹ = (1/121)[[39,-30],[-4,31],[-6,-14]].
  - Row 1: (3,0)·[[13,-10],[-10,17]] = (39,−30).
  - Row 2: (2,3) gives (26−30, −20+51) = (−4, 31).
  - Row 3: (−2,−2) gives (−26+20, 20−34) = (−6, −14).
- Check BR: (117−8+12, −90+62+28)/121 = (1, 0) for row 1 of B, and (−12+12, 93+28)/121 = (0, 1) for row 2. So BR = I.
- x = R(41,17) = (1/121)(1599−510, −164+527, −246−238) = (1089, 363, −484)/121 = (9, 3, −4).
  - Check: 27+6+8 = 41 and 0+9+8 = 17.

**Why x is shortest.** x = Bᵀ(BBᵀ)⁻¹b lies in the row space.
- N(B) = span(2,6,9): from 3x₂−2x₃ = 0 and 3x₁+2x₂−2x₃ = 0. Check: 6+12−18 = 0 and 18−18 = 0.
- x·(2,6,9) = 18+18−36 = 0, so x ⟂ N(B).
- Every other solution is x + tn with n ≠ 0 in N(B). By Pythagoras, ‖x+tn‖² = 106 + 121t² > 106 = ‖x‖².
  - Example: (11,9,5) is also a solution, with squared length 227 = 106 + 121.

### Task 2

C = [[24,-28,24],[24,-28,24],[-42,49,-42]] has rank 1: C = p qᵀ with p = (4,4,−7) and q = (6,−7,6).
- Check: 4·6 = 24, 4·(−7) = −28, and the third row gives −7·6 = −42, −7·(−7) = 49.
- ‖p‖ = √81 = 9 and ‖q‖ = √121 = 11.

**Reduced SVD.** C = u₁σ₁v₁ᵀ with σ₁ = 99, u₁ = (4,4,−7)/9 and v₁ = (6,−7,6)/11.
- Here the factors are 3×1, 1×1 and 1×3.
- I use the rank-one shortcut σ = ‖p‖‖q‖ from the appendix's SVD goal.
- The route via CᵀC also works: CᵀC = 81·qqᵀ has trace 81·121 = 9801 = σ². The path teaches this route too.

**Pseudoinverse.** C⁺ = (1/99)v₁u₁ᵀ = qpᵀ/9801 = Cᵀ/9801 = (1/9801)[[24,24,−42],[−28,−28,49],[24,24,−42]].

**Projections.**
- CC⁺ = u₁u₁ᵀ = (1/81)[[16,16,−28],[16,16,−28],[−28,−28,49]]. It projects onto C(C), the line through (4,4,−7).
- C⁺C = v₁v₁ᵀ = (1/121)[[36,−42,36],[−42,49,−42],[36,−42,36]]. It projects onto the row space, the line through (6,−7,6).
- Both have trace 1.

**x⁺ for d = (5,3,−7).**
- p·d = 20+12+49 = 81, so x⁺ = C⁺d = (81/9801)q = q/121 = (6,−7,6)/121.
- Check with the matrix: (486, −567, 486)/9801 = (6,−7,6)/121.

**x⁺ is a least-squares solution.**
- Prediction: Cx⁺ = p(q·x⁺) = p · 121/121 = (4,4,−7). This equals the projection of d onto the line through p, since (p·d)/(p·p) = 81/81 = 1.
- Residual: e = d − Cx⁺ = (1,−1,0). e·(4,4,−7) = 0, so e ⟂ C(C), i.e. e ∈ N(Cᵀ).
- Normal equations: CᵀCx⁺ = 81q·(q·x⁺) = 81q, and Cᵀd = q(p·d) = 81q. They agree.
- C⁺e = 0, so C⁺d = C⁺(Cx⁺): the action of C⁺ on d works through the projection.

**All least-squares solutions.** These are x⁺ + N(C). N(C) is the plane 6x₁−7x₂+6x₃ = 0, with basis (7,6,0) and (0,6,7).
- Equivalently, they satisfy 6x₁−7x₂+6x₃ = 1, which is Cx = (4,4,−7).
- Another solution: x⁺ + (1,0,−1) = (127,−7,−115)/121.
  - Check: (762+49−690)/121 = 1.
  - Its squared length is 243/121 = 1/121 + 2.

**Why x⁺ is shortest.** x⁺ lies in the row space, N(C) is orthogonal to it, and ‖x⁺+n‖² = ‖x⁺‖² + ‖n‖² = 1/121 + ‖n‖². The minimum is attained only at n = 0.

**D = [[4,0,0],[0,0,0]].** D is already of the form Σ, with σ₁ = 4, U = I₂ and V = I₃.
- D⁺ = [[1/4,0],[0,0],[0,0]], which is 3×2.
- DD⁺ = [[1,0],[0,0]] ≠ I₂, and D⁺D = diag(1,0,0) ≠ I₃.
- Neither is an identity, because r = 1 < m = 2 and r = 1 < n = 3. So D⁺ is neither a left nor a right inverse of D.
- The projections are onto C(D) = the x-axis of R² and onto the row space = the x₁-axis of R³.

**Why A⁺ = L and B⁺ = R.**
- A has r = n = 2, so its row space is all of R². A⁺ sends Ax back to x and kills N(Aᵀ). L does the same, since LAx = x and L = (AᵀA)⁻¹Aᵀ has the factor Aᵀ. C(A) and N(Aᵀ) together span R³, so A⁺ = L.
- B has r = m = 2, so C(B) = R² and N(Bᵀ) = {0}. B⁺b is the unique row-space vector mapped to b. Rb = Bᵀ((BBᵀ)⁻¹b) lies in the row space and B(Rb) = b. So B⁺ = R.

**Where I would naturally use another method.** For A⁺ and B⁺ via SVD, the numbers are ugly: the eigenvalues of AᵀA are 11 ± √104. The path's formulas (AᵀA)⁻¹Aᵀ and Aᵀ(AAᵀ)⁻¹ are the equivalent, taught route. For the 2×2 inverses I would use the adjugate formula, see gap 1.

## 3. Gaps

I found no blocking gaps. The packet's own worked numbers (L, AL, M⁺, the ℓₜ example) check out.

1. **2×2 inverse formula (task 1, (AᵀA)⁻¹ and (BBᵀ)⁻¹), minor.** No listed goal teaches the formula (swap the diagonal entries, negate the off-diagonal ones, divide by det). The worked example simply states "Determinante 38, Inverse …". The prior goal on invertibility defers the computation of A⁻¹ to a "nächstes Lernziel", but that goal is not in the list. A learner can bridge this by solving (BBᵀ)y = eᵢ by elimination, or by verifying the guessed inverse through multiplication.
2. **Compressed justification of A⁺ = L and B⁺ = R (task 2, last item), minor.** The goal states that L and R map the column space back to the row space and kill N(Aᵀ). It does not spell out the two key facts: the row space is all of Rⁿ when r = n, and L contains the factor Aᵀ. The learner must supply these, which is easy.
3. **Terminology in task 2, minor.** "Messvorhersage", "Residuum", "Bildraum" and "Urbild" are not introduced as such. The course uses "Fehlervektor", "Residualfehler" (once), "Spaltenraum"/"Bild" and "Eingabe". The meaning is inferable: prediction = projection p, residual = e, preimage = x⁺.
4. **Uniqueness of "die" left inverse (task 1), minor.** The task asks for the left inverse that gives least squares for every b. The goal shows the single-column case, and the multi-column case is only sketched ("lässt sich genauso bestimmen"). The learner can still reason directly: Lb = (AᵀA)⁻¹Aᵀb for all b forces L = (AᵀA)⁻¹Aᵀ.

Not a gap, but a mismatch: the task header announces "umgekehrte Fragestellungen", and the goal teaches them (extra conditions on a one-sided inverse, recovering A from two projectors). The task items as written do not test them beyond "why A⁺ = L".

## Call 2 · part A, the answer of call 1 and part B

# Review of block 35, "Einseitige Inverse und Pseudoinverse" (part B)

## 1. Comparison

I recomputed every number of the official solution and found no mathematical error. The model solution and the rubric also fit the task text.

| Item | Official | My first solution | Verdict |
|---|---|---|---|
| AᵀA, det, inverse, L | det 17, L = (1/17)[[-4,13,-6],[7,-10,2]] | identical | agree |
| LA = I, L(7,3,-1) | (1,1) | (1,1), plus a residual check | agree |
| Second left inverse | Y = (2,2,3)/17 in row 1 | same Y, same L′ | agree |
| No right inverse | rank of AR ≤ 2 | same rank argument | agree |
| BBᵀ, R | det 121, R as in my answer | identical | agree |
| R(41,17) | (9,3,-4) | (9,3,-4) | agree |
| N(B), norms | span(2,6,9); 106 + 121t² | same | agree |
| C = pqᵀ, σ, u₁, v₁ | 99, (4,4,-7)/9, (6,-7,6)/11 | identical | agree |
| C⁺ | Cᵀ/9801 | Cᵀ/9801 | agree |
| CC⁺, C⁺C | as given | as given | agree |
| x⁺ | (6,-7,6)/121 | (6,-7,6)/121 | agree |
| Prediction, residual | (4,4,-7), (1,-1,0) | same | agree |
| Second LS solution | (1,0,-1) or (0,6,7); norm increases 2 or 85 | (1,0,-1), norm 1/121 + 2 | agree |
| D⁺, DD⁺, D⁺D | as given | as given | agree |
| A⁺ = L, B⁺ = R | rank and kernel argument | same | agree |

Differences in presentation:
- The main model text omits the residual (1,-1,0) and the description of N(C) as the plane vᵀh = 0. Both appear only in the alternative paragraph.
- That paragraph uses unnormalised u, v, while the main text uses u₁, v₁.
- The D part states "Die Produkte sind die Projektionen auf die jeweiligen ersten Koordinatenachsen" twice.

## 2. Grade of my first solution

| Step | Max | Awarded | Reason |
|---|---|---|---|
| pinv-left | 4.5 | 4.5 | L with numbers, LA = I checked, Lb = (1,1) |
| pinv-other | 0.5 | 0.5 | Y with AᵀY-rows = 0, plus the rank argument |
| pinv-right | 4.5 | 4.5 | R, BR = I, row-space justification |
| pinv-row | 0.5 | 0.5 | (9,3,-4), orthogonal to (2,6,9), 106 + 121t² |
| pinv-svd | 1 | 1 | |
| pinv-matrix | 1.5 | 1.5 | C⁺ as matrix and as action |
| pinv-colproj | 0.5 | 0.5 | |
| pinv-rowproj | 0.5 | 0.5 | |
| pinv-solve | 4.5 | 4.5 | x⁺, prediction, residual ⟂, vᵀx = 1, Pythagoras |
| pinv-shortest | 0.5 | 0.5 | h = (1,0,-1), checked |
| pinv-diag | 1 | 1 | |
| pinv-a | 0.25 | 0.25 | |
| pinv-b | 0.25 | 0.25 | |
| **Total** | **20** | **20** | |

The step maxima sum to 20. A learner who followed the path and worked as I did would pass. I found no slip in my first solution.

## 3. Fair grading

**(a) Other methods.**
- The rubric lists normal equations, SVD, "invert on the image and null out the normal direction", and geometric back-calculation. All of these are credited for L and R.
- One risk is pinv-other. It names only the rank argument for "no right inverse". Equally correct arguments are that C(A) is a plane, or that Ax = eᵢ is unsolvable. A grader who follows the step text could dock part of its 0.5 points.
- Another risk is pinv-svd. "Beiden Vektoren mit jeweils umgekehrtem Vorzeichen" can be misread as accepting a sign flip on one vector only. That would give −99·u₁v₁ᵀ, which is wrong.
- A learner who inverts the 2×2 matrices by elimination instead of the adjugate formula loses nothing.

**(b) Small errors.**
- The cap of 0.5 points, once, with free follow-on errors, is lenient and fair.
- It is not stated whether "genau einmal" counts once per submission or once per performance. Two independent slips in different places are therefore ambiguous.
- Steps that grade "mit dem selbst angegebenen L/R/C⁺" handle follow-on errors well.

**(c) Passing with an omission.**
- The three indispensable performances (left inverse, right inverse, shortest LS solution) have declared ceilings of 15.75, 15.75 and 16, all below 17. The declared ceilings are correct. The block has a single goal and each indispensable performance covers a core part of it.
- Without any operator derivation for C⁺, pinv-solve is capped at 0.5, so such a script fails. This holds through the cap rule, though the list does not declare it as indispensable.
- A script can still pass at exactly 17 while skipping all of the following, provided everything else is perfect: the D item (1), "A⁺ = L" and "B⁺ = R" (0.5), the second left inverse and no right inverse (0.5), the shortness argument for B (0.5), and a second LS solution (0.5).
- The weights favour routine arithmetic. Left and right inverse are 9 points, and the SVD and C⁺ construction are only 2.5.

## 4. Gaps again

Part B uses nothing beyond the path, with these exceptions:
- The 2×2 inverse formula is used in both rubric solutions but is never taught. This is my gap 1. Elimination with two right-hand sides or a multiplication check bridges it.
- "Messvorhersage", "Residuum", "Bildraum", "Urbild" and "Messbasisbilder" (pinv-right) are undefined jargon. This extends my gap 3.
- The rank-one SVD shortcut σ = ‖p‖‖q‖ is taught in the prior goal on the full SVD. It is not a gap.
- My gap 2 (compressed justification of A⁺ = L) is largely closed. pinv-a asks for the kernel check L(2,2,3) = 0, which a learner can do.
- My gap 4 (uniqueness of "die" left inverse) is not an obstacle. The rubric accepts the (AᵀA)⁻¹Aᵀ route.

## 5. Cards

Both cards are mathematically correct and match the path.
- Card 2 asks two questions at once: what A⁺ is, and what A⁺b gives.
- The cards omit that AA⁺ and A⁺A are projections, that left inverses are not unique (L + Y), and the Pythagoras argument for the shortest solution.

## Findings

- **fix** · general · The 4.5-point steps pinv-left, pinv-right and pinv-solve give no breakdown into sub-steps (operator or matrix, check, application, justification). "Entsprechend mehr Teilpunkte" leaves partial credit to the grader's discretion.
- **fix** · general · "Genau einmal" for the 0.5-point small-error rule is ambiguous. It is unclear whether it means once per submission or once per performance, so two independent slips are not covered.
- **fix** · Task item 2 · "Messvorhersage", "Residuum", "Bildraum" and "Urbild" (and "Messbasisbilder" in pinv-right) are not introduced by the path. The course uses "Fehlervektor", "Spaltenraum" and "Eingabe".
- **note** · pinv-other · The step names only the rank argument for "no right inverse". Equivalent arguments (C(A) is a plane; Ax = eᵢ is unsolvable) could lose part of the 0.5 points under a literal reading.
- **note** · pinv-svd · "Beiden Vektoren mit jeweils umgekehrtem Vorzeichen" can be misread as allowing a sign flip on one vector only, which would be wrong.
- **note** · pinv-left · The general grading rules (small-error rule, follow-on rule, retained-error rule) are embedded in this step's text. A grader reading steps individually can miss them.
- **note** · general · A script can pass at exactly 17 while skipping the D item, "A⁺ = L" and "B⁺ = R", the second left inverse and no-right-inverse, the shortness argument for B, and a second LS solution. The weights favour routine arithmetic: left and right inverse are 9 points, and the SVD and C⁺ construction are 2.5.
- **note** · general · The operator derivation for C⁺ is indispensable only through the 0.5-point cap inside pinv-solve. The indispensable list does not declare it, so omitting pinv-svd and pinv-matrix alone would appear to leave 17.5.
- **note** · pinv-solve · The main model solution does not show the residual (1,-1,0) or describe all LS solutions as vᵀx = 1, i.e. x⁺ + N(C). Both appear only in the alternative paragraph, although the task asks for them.
- **note** · general · The alternative paragraph of the model solution uses unnormalised u, v while the main text uses u₁, v₁.
- **note** · pinv-diag · The model solution repeats the sentence about projections onto the first coordinate axes.
- **note** · Task item 2 · "Zeige den Zusammenhang mit der Wirkung deines C⁺ auf d" is vague. Only the rubric clarifies it.
- **note** · general · The task header announces "umgekehrte Fragestellungen", but only "why A⁺ = L" and "why D⁺ is no one-sided inverse" come close. The reverse constructions taught in the goal (extra condition on a one-sided inverse, recovering A from two projectors) are not tested.
- **note** · Task item 1 · The 2×2 inverse formula is never taught, and the prior goal defers it to a goal that is not in the list. Elimination or a multiplication check bridges it.
- **note** · Cards · Card 2 combines two questions (what A⁺ is, and what A⁺b gives) on one card.
- **note** · Cards · Only two cards. They omit the projections AA⁺ and A⁺A, the non-uniqueness of left inverses, and the Pythagoras argument for the shortest solution.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no divergence in content.

- **Goal text and examples:** the conditions, formulas and matrices agree: the left inverse $L$, the right inverse $R$, the pseudoinverse and the SVD formula for $A^+$. The worked examples agree in every number:
  - the left-inverse example: $\det 38$, $L$, $AL$, trace $2$, and the second left inverse using $(2,-3,5)$;
  - $b=(7,30)$ with $x=(3,7,3)$;
  - the rank-one example $M$: $\sigma_1=7\sqrt{17}$, $M^+$ with factor $1/833$, $(3,2,-2)$, and the length increase $17$;
  - $\Sigma^+$ with $1/5$ and $1/2$.
- **Extra-condition passage:** the family $\ell_t=(1-2t,t)$, the condition $-2+5t=0$ and the result $(1,2)/5$ agree, as do the $A=0$ case and the rank-one projector statement $A^+=vu^{\mathrm T}/t$.
- **Image, lectures and big question:** they agree, including the goal image values $(1,-4)/17$ and $(2,3,6)/833$.
- **Closing task:** the matrices $A$, $B$, $C$, $D$, the data vectors $(7,3,-1)$, $(41,17)$ and $(5,3,-7)$, the pass mark of 17 of 20, the follow-up paragraph and the slip rule (at most 0.5 points, once) agree.
- **Model solution:** I rechecked the arithmetic and it is the same in both editions:
  - $\det A^{\mathrm T}A=17$ and the entries of $L$; $\det BB^{\mathrm T}=121$ and the entries of $R$;
  - $x=(9,3,-4)$, null line $(2,6,9)$, squared length $106+121t^2$;
  - $\sigma_1=99$, $C^+$ with factor $1/9801$, $CC^+$ with factor $1/81$, $C^+C$ with factor $1/121$;
  - $x^+=v/121$, kernel vectors $(0,6,7)$ and $(1,0,-1)$, norm increases $85$ and $2$;
  - $D^+$, $DD^+$ and $D^+D$; $L(2,2,3)=0$.
- **Scoring:** the step points sum to 20 in both editions, with the same step criteria, caps and partial credit. The caps are the same: 0.25 for a formula or arbitrary inverse alone, and 0.5 for `pinv-solve`.
- **Indispensable performances:** they have the same partial points (0.25, 0.25, 0.5) and the same ceilings (15.75, 15.75, 16).
- **Cards:** both cards say the same.

English edition: equivalent
