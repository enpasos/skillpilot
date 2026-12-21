# Reading of the path · Kleinste Quadrate

| | |
|---|---|
| Block | Kleinste Quadrate (`454f042d-d860-5ce6-bce2-c7883585301e`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:5e391eb9d047e43f853bc092a398207cd823d6971bfe37c1c5f47dbadc4cccd8` |
| priorKnowledgeSha256 | `sha256:a401d9e9c9a7a184b6e162c6f611e77c63140c01546952e052c87851f3c97161` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of Block 19 "Kleinste Quadrate"

## 1. The path

**Big question → Goal 1 (least-squares solution of an unsolvable system).**
- **What it teaches.** With more equations than unknowns, b usually lies outside C(A). The learner then minimises ‖Ax−b‖², which is the sum of squared errors. The minimiser x̂ solves AᵀAx̂ = Aᵀb, and Ax̂ = p is the projection of b onto C(A).
- **Carrying explanation.** The decomposition b−Ax = e + A(x̂−x), with e ∈ N(Aᵀ) and A(x̂−x) ∈ C(A). Pythagoras then gives ‖Ax−b‖² = ‖e‖² + ‖A(x−x̂)‖². The text also states the uniqueness conditions: unique x̂ for independent columns, and x̂ + N(A) for dependent ones.
- **Carrying worked example.** The 3×2 system. It shows the full chain: AᵀA, Aᵀb, elimination, x̂, p, e, the orthogonality check, and ‖e‖² = 14. It then compares the "two exact equations" solution (4,2), where 49 = 14 + 35. Finally it adds a dependent third column and finds all minimisers, (2−s, 1+2s, s).
- **What the learner can do afterwards.** Compute x̂, p, e and the minimum. Prove minimality for arbitrary x. Describe the full set of minimisers for dependent columns.
- **Example → general method.** The step is explicit. The general proof comes first and the numbers verify it. The dependent-column case is handled by an example plus a general statement. It is compact but sufficient.
- **Prior knowledge.** The goal builds directly on projection with normal equations and on Pythagoras for orthogonal vectors. It also uses N(AᵀA) = N(A), the orthogonal pairs of the four subspaces, and independence.

**Goal 2 (best-fit line b = C + Dt).**
- **What it teaches.** Data points give Ax = b with a ones column and a time column. The normal equations have the entries m, Σt, Σt², Σb, Σtb. The heights p_i and the signed vertical errors e_i come out of p = Ax̂ and e = b − p. Because e ⟂ both columns, Σe_i = 0 and Σt_ie_i = 0. The goal also links the two pictures: points and line in the (t,b)-plane, and projection in Rᵐ.
- **Carrying worked example.** Four points, with solution C = D = 1, p = (1,2,3,6) and e = (−2,1,2,−1). Both sums are checked and the minimum is 10. Two extensions follow. A new point at t = 3 leaves the line unchanged only if its height is 4. A repeated time fixes only the mean height.
- **What the learner can do afterwards.** Set up and solve the line fit. Read p and e. Verify and interpret both orthogonality conditions. Reason about which added data keep the line.
- **Example → general method.** The general matrix form is given first, so the step is explicit. The "which data give the same line" reasoning is shown only for one added point.
- **Order.** The order helps. Goal 1 supplies all the theory, and goal 2 is a specialisation with a concrete A. No goal-2 step uses anything reserved for a later goal.

## 2. My solution of the closing task

### Task 1

Columns: a₁ = (1,0,2,−1) and a₂ = (2,1,1,0). b = (1,−3,3,−1).

**No solution.**
- Row 2 gives x₂ = −3. Row 4 gives x₁ = 1. Row 1 then needs 1 + 2(−3) = −5, but b₁ = 1. Contradiction.
- Equivalently, y = (1,−2,0,1) satisfies Aᵀy = 0, since 1+0+0−1 = 0 and 2−2+0+0 = 0. Then yᵀb = 1+6+0−1 = 6 ≠ 0. So b ∉ C(A).

**Normal equations.**
- a₁·a₁ = 6, a₁·a₂ = 2+0+2+0 = 4, a₂·a₂ = 4+1+1 = 6.
- a₁·b = 1+0+6+1 = 8, a₂·b = 2−3+3 = 2.
- The system is [[6,4],[4,6]]x̂ = (8,2).
- Subtracting ⅔ of row 1 from row 2 gives (10/3)x̂₂ = 2 − 16/3 = −10/3, so x̂₂ = −1.
- Then 6x̂₁ = 8 + 4 = 12, so x̂₁ = 2. Hence **x̂ = (2,−1)**.
- p = 2a₁ − a₂ = (2,0,4,−2) − (2,1,1,0) = **(0,−1,3,−2)**.
- e = b − p = **(1,−2,0,1)**.
- Check: e·a₁ = 1−1 = 0 and e·a₂ = 2−2 = 0.
- ‖e‖² = 1+4+0+1 = 6.

**Proof of minimality for arbitrary x.**
- b − Ax = e + A(x̂−x).
- Since Aᵀe = 0, for every y ∈ R² we have (Ay)ᵀe = yᵀAᵀe = 0. So e ⟂ A(x̂−x) for every x. This uses the transposition rule and the "e ∈ N(Aᵀ) ⟂ C(A)" fact.
- Pythagoras for orthogonal vectors gives ‖Ax−b‖² = ‖e‖² + ‖A(x−x̂)‖² ≥ 6.
- Equality holds iff A(x−x̂) = 0, i.e. x−x̂ ∈ N(A).
- The columns a₁, a₂ are independent: neither is a multiple of the other. Alternatively AᵀA has det 36−16 = 20 ≠ 0. So N(A) = {0}.
- The **minimum is 6**, attained **only at x = (2,−1)**.

**Third column a₃ = a₁ + a₂ = (3,1,3,−1).**
- C(A) is unchanged, so p = (0,−1,3,−2) is unchanged and the minimum is still 6.
- For weights (u,v,s) the prediction is (u+s)a₁ + (v+s)a₂. It equals p iff u+s = 2 and v+s = −1, because a₁ and a₂ are independent.
- All least-squares solutions are **(2−s, −1−s, s), s ∈ R**.
- Check: (−1,−1,1) ∈ N(A_new), since −a₁ − a₂ + a₃ = 0.
- Every solution has squared error 6.
- Alternative route: the 3×3 normal equations are singular but solvable. The solution set is (2,−1,0) + N(A_new). The path teaches this equivalent route.

### Task 2, first part

Points (1,2), (3,5), (4,5), (8,6).
- m = 4, Σt = 16, Σt² = 1+9+16+64 = 90, Σb = 18, Σtb = 2+15+20+48 = 85.
- Normal equations: 4C + 16D = 18 and 16C + 90D = 85.
- Subtract 4 × (first) from the second: 26D = 85 − 72 = 13, so D = ½.
- Then 4C = 18 − 8 = 10, so C = 5/2.
- The line is **b = 2.5 + 0.5t**.
- Heights: **p = (3, 4, 4.5, 6.5)**.
- Errors: **e = (−1, 1, 0.5, −0.5)**.
- Σe = −1+1+0.5−0.5 = 0.
- Σt·e = −1 + 3 + 2 − 4 = 0.
- ‖e‖² = 1+1+0.25+0.25 = 2.5.

**Geometric interpretation.**
- Σe = 0 means e ⟂ the ones column (1,1,1,1). The signed vertical deviations balance.
- Σte = 0 means e ⟂ the time column (1,3,4,8).
- In R⁴, the vector b = (2,5,5,6) is projected onto C(A). This is the plane spanned by (1,1,1,1) and (1,3,4,8).
- p = (3,4,4.5,6.5) ∈ C(A) holds the line's heights. e ∈ N(Aᵀ) holds the vertical errors.
- Also pᵀe = −3+4+2.25−3.25 = 0.

### Task 2, second part

**Line from the two predictions.**
- C + 2D = 2 and C + 4D = 0 give D = −1 and C = 4. The line is b = 4 − t.
- Heights at t = 0,1,3,5: p = (4,3,1,−1).

**All measurement vectors.**
- A has columns (1,1,1,1) and (0,1,3,5). They are independent because the times differ.
- A measurement vector b gives this line iff its projection is p. Equivalently, e = b − p ∈ N(Aᵀ). So Σe_i = 0 and e₂ + 3e₃ + 5e₄ = 0.
- Free variables e₃ and e₄: e₂ = −3e₃ − 5e₄ and e₁ = 2e₃ + 4e₄.
- Hence **b = (4,3,1,−1) + s(2,−3,1,0) + u(4,−5,0,1)**, with s,u ∈ R.
- Componentwise: **(4+2s+4u, 3−3s−5u, 1+s, −1+u)**.

**Why every such series works.**
- The two basis vectors satisfy both orthogonality conditions. Check (2,−3,1,0): sum 0, and −3+3 = 0. Check (4,−5,0,1): sum 0, and −5+5 = 0.
- So Aᵀe = 0 and AᵀAx̂ = Aᵀp. Since AᵀA is invertible, x̂ = (4,−1), which is the same line.
- Spot check at s = 1, u = 0: b = (6,0,2,−1). Then 4C + 9D = 7 and 9C + 35D = 1 hold for (4,−1).

**Why no other series works.**
- The line is fixed by the two predictions at different times.
- Any b with this least-squares line has e = b − p ∈ N(Aᵀ).
- dim N(Aᵀ) = 4 − 2 = 2, and the two vectors above are a basis.

## 3. Gaps

**No blocking gap.**

1. **Task 2, second part: the reverse construction.**
   - **What is assumed.** The learner must see that the set of all data with a given least-squares fit is p + N(Aᵀ), and must compute N(Aᵀ) with two parameters.
   - **What is missing in goal 2.** Goal 2 shows this reasoning only for one added point (the height 4 at t = 3). It never builds a parametric family of full data vectors.
   - **What covers it.** Goal 1 and the prior goals do. These are: e ∈ N(Aᵀ); additivity and "adding a vector of C(A) leaves e unchanged"; dim N(Aᵀ) = m − r; and basis solutions of a rectangular homogeneous system.
   - **Severity.** Minor. It is a synthesis step, not missing content.

2. **Task 2, second part: predictions at non-measured times.**
   - **What is assumed.** The two predictions are at t = 2 and t = 4, which are not among the measurement times. The learner must first recover C and D from two line values, then evaluate the line at 0,1,3,5.
   - **What covers it.** This is solving two linear equations, which is school mathematics.
   - **Severity.** Minor.

3. **Task 1, last item: the dependent-column case.**
   - **What is assumed.** The goal asserts that the normal equations stay solvable when AᵀA is singular, without proof.
   - **What covers it.** The learner does not need the assertion. The path-taught argument "prediction = p, with independent original columns" gives all minimisers directly. The vector (2,−1,0) can be verified against the extended system.
   - **Severity.** Minor.

I found no other assumptions. The unsolvability argument, orthogonality of e to A(x̂−x), the Pythagoras step, and uniqueness via N(A) = {0} are all supported by this block or by the listed prior goals.

## Call 2 · part A, the answer of call 1 and part B

# Review of Block 19 "Kleinste Quadrate", part B check

## 1. Comparison with the official solution

All results agree. I re-verified the official numbers independently.

- **Unsolvability:** rows 2 and 4 force x = (1, −3), and row 1 then gives −5 instead of 1. I also gave an equivalent test with y = (1, −2, 0, 1) in N(Aᵀ).
- **Normal equations:** AᵀA = [[6,4],[4,6]], Aᵀb = (8,2), x̂ = (2, −1), p = (0, −1, 3, −2), e = (1, −2, 0, 1), ‖e‖² = 6.
- **Optimality:** the official expansion gives 6 + 6u² + 8uv + 6v² = 6 + 6(u + ⅔v)² + (10/3)v², and the offered comparison point checks out as 52 = 6 + 46. The minimum is attained only at x̂, because the columns are independent.
- **Third column:** the null space of the extended matrix is spanned by (1, 1, −1). The official family (2, −1, 0) + s(1, 1, −1) equals mine, (2 − s, −1 − s, s), under s ↔ −s.
- **Line fit:** Σt = 16, Σt² = 90, Σb = 18, Σtb = 85, D̂ = ½, Ĉ = 5/2, p = (3, 4, 4.5, 6.5), e = (−1, 1, 0.5, −0.5). Both sums vanish, and pᵀe = 0 as well.
- **Backward problem:** the line is b = 4 − t, with heights (4, 3, 1, −1). The family is (4, 3, 1, −1) + u(2, −3, 1, 0) + v(4, −5, 0, 1). The official normal-equation form y₁+y₂+y₃+y₄ = 7 and y₂+3y₃+5y₄ = 1 also checks out. Setting y₃ = 1+u and y₄ = −1+v reproduces my family.

I found no mathematical error in the official solution or in the scoring texts. Step totals are 4.0 for task 1 (0.75 + 0.5 + 1.75 + 0.25 + 0.25 + 0.5) and 7.0 for task 2 (0.75 + 0.25 + 2.75 + 0.25 + 3), so 11 in all. The rubric fits the task text. Every requested result has a step.

My first-answer intermediates (the ⅔ elimination, det 20, Σtb = 85, the spot check b = (6, 0, 2, −1) with 4C + 9D = 7 and 9C + 35D = 1) are all correct.

## 2. My grade

| Step | Points |
|---|---|
| `ls-normal` | 0.75 |
| `ls-split` | 0.5 |
| `ls-inequality` | 1.75 |
| `ls-minimum` | 0.25 |
| `ls-equality` | 0.25 |
| `ls-dependent` | 0.5 |
| `fit-normal` | 0.75 |
| `fit-errors` | 0.25 |
| `fit-sums` | 2.75 |
| `fit-picture` | 0.25 |
| `fit-backward` | 3.0 |

- **Task 1:** 4.0 of 4.0.
- **Task 2:** 7.0 of 7.0.
- **Total:** 11 of 11. Pass mark 9, so a learner who followed the path and worked as I did passes.
- **Check on `fit-sums`:** I gave both concrete sums and both interpretations (vector picture and balance of errors).
- **Check on `fit-backward`:** I derived the family, checked both directions, and gave the dimension argument.

## 3. Fair grading

### (a) Alternative correct methods

**Alternatives that earn full credit under the rubric:**
- Citing the projection theorem, applied to every Ax ∈ C(A): 11.
- Completing the square, which the rubric names explicitly.
- Centred times in task 2.
- The normal-equation translation (y-sums 7 and 1) or an inclusion-plus-dimension argument for the family.
- The family written with a different parametrisation.

**Alternative that loses points, as the task expressly demands the method:**
- A solution of x̂ without the normal equations (for example completing the square only) loses the 0.25 for x̂ in `ls-normal`. The task says "aus den Normalgleichungen", so this is allowed.

**Unsupported alternative accepted by the rubric:**
- Calculus ("Konvexität und stationärer Punkt") is accepted although the course does not assume partial derivatives. This is only an accepted alternative, not a required route.

### (b) Small slips, with ledgers

Each slip costs ≤ 0.5 at its source, and consequences are carried on with the script's own values.

| Slip | Affected steps | Total |
|---|---|---|
| a₁·a₂ written as 3 | `ls-normal`: x̂ item 0, p/e item 0.25 (own values), unsolvability 0.25 → 0.5 of 0.75. Everything downstream is scored with the script's own x̂, e, family: full. | 11 − 0.25 = **10.75** |
| Σtb = 83 in task 2 | `fit-normal` loses 0.25–0.5; the other steps follow with the own line. Loss at most 0.5. | **10.5–10.75** |
| Height at t = 3 written as 2 | `fit-backward` loses the heights item (0.25, up to 0.5 at most) and continues with the own q. | **10.5–10.75** |

All three are one propagated failure. None is an independent second error, and none simplifies later work.

In the first slip, the script's claim Aᵀe = 0 is false for its own e. The rubric still grades the argument ("auch bei verfälschtem eigenem e"). This is deliberate and acceptable.

### (c) Omission of an indispensable performance

For each performance below, the omitting script keeps every other correct result, including bare answers.

**`minimality-proof`**
- The script has x̂, p, e, the bare minimum 6, uniqueness stated bare, the 52 = 6 + 46 check, the full dependent family, and the decomposition plus orthogonality but no inequality or identity.
- Ledger: `ls-normal` 0.75 + `ls-split` 0.5 (preparation) + `ls-inequality` 0 + `ls-minimum` 0 + `ls-equality` 0 + `ls-dependent` 0.5 = 1.75. Task 2 gives 7.0. Total **8.75**, which equals the declared ceiling and is below 9.
- The stated zero rule and the no-addition rule for the completing-square preparation hold.

**`fitted-residual-checks`**
- The script has the correct line, p, e, the picture, both conditions named and both interpretations, but no concrete sums.
- Ledger: `fit-sums` 0.5 (the higher of the two partial valuations, not summed). With task 1 (4.0), `fit-normal` 0.75, `fit-errors` 0.25, `fit-picture` 0.25 and `fit-backward` 3.0, the total is **8.75**.
- A script with one full sum and its interpretation also gives 0.5.

**`fit-data-family`**
- The script has the line (0.25), the heights (0.25) and one verified example or an unjustified family (0.25), but no derivation.
- Ledger: `fit-backward` 0.75. Everything else scores 8.0. Total **8.75**.

**Verdict on (c):** All three ceilings are correct, attainable and below the pass mark. A script cannot pass while leaving out an indispensable performance entirely. Goal 1 is covered by `minimality-proof`. Goal 2 is covered by `fitted-residual-checks` and `fit-data-family`.

**Weaknesses that do not break the ceilings:**
- Part of Goal 1 (the dependent-column case, 0.5) and the solving of the line fit carry no indispensable performance. The line can be found by guess and check, which is mathematically valid.
- The evidence that earns the 0.5 partial credit in `minimality-proof` (decomposition plus orthogonality) is nearly the whole proof. The rubric deliberately withholds the inequality, minimum and equality points for a missing last line.
- The cited-theorem route earns all 2.75 points of the proof with one sentence from a prior goal. The task text expressly permits this.

## 4. Gaps revised

Part B uses nothing outside the taught material or the listed prior knowledge.

- **Backward problem:** the argument that y = q + r with r ⟂ columns has projection q needs additivity of projections, "e unchanged when a C(A)-vector is added", and dim N(Aᵀ) = m − r. All are listed prior goals or goal-1 text.
- **Quadratic completion:** this is school mathematics.
- **My first gap 1 (backward problem):** it stands but gets heavier. The rubric puts 3 points on it, and goal 2 shows the idea only for one added point. It is walkable from goal 1 and the prior goals, so it is a note.
- **My gaps 2 and 3 stand.** Gap 3 is not needed by the rubric, since any route to the family counts.
- **Line-picture reading of Σtᵢeᵢ:** the weighted-balance reading used in `fit-sums` is not developed by the path. The vector picture is, and it counts equally, so nothing is required that is not taught.

## 5. Cards

- **Card 1** is correct and consistent with goal 1. It states the minimised quantity, the normal equations, and p as the projection.
- **Card 2** gives the correct two normal equations. The claim that C and D are unique exactly when at least two tᵢ differ is right, and it matches goal 2 ("sobald sich zwei Zeitpunkte unterscheiden").
- No card needs additional goals, so no release condition arises.
- No card covers Σe = 0 and Σte = 0, the reading of e ∈ N(Aᵀ) in the (t, b) picture, or the idea of reconstructing data.

## Findings

- **listed (E)** · step `ls-inequality` (with `ls-split`) · A script that writes the decomposition, justifies the orthogonality and ends with a verbal conclusion but never writes the squared identity could be read two ways. One reading is "Zerlegung mit Orthogonalität ohne Folgerung" (0.5 total). The other is "die Identität zeigt die Untergrenze" (full 2.25 points of the proof). The swing is 8.75 versus 11. · Reason for the label: the rubric text names "ohne Folgerung für die Abstände" as the missing piece, so a script with the conclusion is complete and a careful grader reaches full credit; the ambiguity is wording only.
- **listed (E)** · step `ls-inequality` · The line between "der bekannte Satz ... angewandt auf die hier nachgewiesene Lösung" (full) and "Satzname allein" or "bloße Behauptung, p sei der nächste Punkt" (zero) is thin for a script like "p ist die Projektion, also minimal". · Reason for the label: the rubric's own example (every q = Ax lies in C(A), so none is nearer than p) shows what is required; a grader who checks for the application to arbitrary x resolves it.
- **listed (E)** · step `fit-sums` · The clauses conflict on one script. A slip in Σtᵢeᵢ yields a nonzero sum that the script calls "≈ 0" (slip clause: costs ≤ 0.5, no limit triggered, total about 10.5). The other clause ("nonzero sum expressly represented as evidence for orthogonality") would give only the partial credit for the other direction (total 8.75, fail). · Reason for the label: the slip clause explicitly says a slip that makes a sum nonzero triggers no limit, while the other clause targets a conceptual misbelief, so a careful grader separates them by the nature of the error.
- **note** · `fit-sums` · The weight is steep. Both concrete sums are worth 2.25 together, but a single sum earns 0.25 (0.5 with its interpretation). This matches the declared ceiling and the 0.5 partial. · Reason for the label: a wish about the distribution of points, not an error.
- **note** · goal "Eine Kleinste-Quadrate-Lösung für ein unlösbares System bestimmen" / `minimality-proof` · The indispensable minimality performance can be met by one sentence citing the projection theorem of the prior goal. Goal 1's own contribution (the explicit identity, the dependent-column case) carries only 0.5 and is not indispensable. The task text permits this route. · Reason for the label: a design observation; the task shows the skill of connecting least squares to projection, so it is not category P.
- **note** · `fit-backward` · This synthesis step carries 3 of 11 points and decides pass or fail. Goal 2 demonstrates the underlying reasoning only for one added point. The path is walkable with goal 1 and the listed prior goals, so there is no blocking gap. · Reason for the label: transfer demand, not missing content.
- **note** · `ls-inequality` / `fit-sums` · The rubric accepts calculus-based proofs and a weighted-balance reading of Σtᵢeᵢ that the course does not teach. They are alternatives only and are never required. · Reason for the label: no effect on any score of a taught route.
- **note** · cards · The cards are correct but cover only the two headline statements. There is no card for the orthogonality sums or for the reverse construction of data. · Reason for the label: a wish about coverage, not an inconsistency.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (least squares solution for an inconsistent system).**
- Both texts give the same definition, normal equations and p = Ax̂. Both give the same Pythagoras split, with e in N(Aᵀ) and A(x̂−x) in C(A), and the same uniqueness, dependent-column and b-in-C(A) statements.
- The English "does exactly as well only when Ax = Ax̂" is looser in wording than the German "genau dann, wenn". The converse is trivial and the English comic says "precisely when", so I treat it as style.
- Example numbers checked in both: AᵀA = [[6,2],[2,3]] and Aᵀb = (14,7). Subtracting 1/3 of row 1 gives (7/3)x̂₂ = 7/3, so x̂ = (2,1), p = (3,1,5) and e = (3,1,−2). The dot products are 3+1−4 = 0 and 3−1−2 = 0, and ‖e‖² = 14. For (4,2): A(4,2)−b = (0,0,7), giving 49 = 14+35.
- Appended column a₁−2a₂: both give minimizers (2−s, 1+2s, s) with value 14. I re-derived u+s = 2 and v−2s = 1.
- Image and comic: both give 14, 35 and 49, and x = (3,1) gives 14+6 = 20. For a₃ = 2a₁ both give (2−2s, 1, s) with minimum 14. The alt text, stumbling block and core idea are the same. Lecture timestamps are identical.

**Goal 2 (least squares line).**
- Both give the same normal-equation matrix, the same independence condition (two times differ) and the same ∑eᵢ = 0 and ∑tᵢeᵢ = 0.
- Both give the same pᵀe = 0 statement, the same "new point on the line" argument, the same origin-line condition (some tᵢ ≠ 0) and the same horizontal-line mean.
- The four-point example is the same in both: 4Ĉ+8D̂ = 12 and 8Ĉ+30D̂ = 38, subtract 2×, 14D̂ = 14, so line 1+t. Heights are (1,2,3,6), errors (−2,1,2,−1), and ‖e‖² = 10.
- Extra point at t = 3: height 4 in both. Points (3,1) and (3,5): mean 3, minimum 8, identity 8+2(z−3)² checked.
- Comic panel 4 is the same in both: points (0,1), (1,1), (2,7), line 3t, e = (1,−2,1), sum 0. Lecture segments are the same.

**Prior knowledge (index and full text).** Both editions list the same 34 goals with the same ids in the same order. I re-checked every worked number in the full texts. Examples: the elimination swap giving −3z = −3; the product [[4,8],[5,−4]]; AB and BA; the planes P and Q with line (1,−5,−3); the special solutions (−1,1,1,0) and (−5,−2,0,1); the dependence −3v₁+v₂+v₃ = 0; the left-nullspace vectors; the normal-equation example with x̂ = (2,−1) and the (2,−3) shift. All match across editions.

**Closing task.**
- Item 1 has the same A and b. The appended column (3,1,3,−1) is col 1 + col 2 in both. The prompts are identical.
- Item 2 has the same points, the same times 0,1,3,5, and the same predictions 2 at t = 2 and 0 at t = 4. The prompts and the 0.5-point slip rule are identical, as is the rule for a maintained misconception.

**Model solution.**
- Item 1: AᵀA = [[6,4],[4,6]] and Aᵀb = (8,2) check. The 2/3 elimination gives x̂ = (2,−1), p = (0,−1,3,−2) and e = (1,−2,0,1). The minimum is 6. For x = (1,−3), 52 = 6+46. The nullspace direction is (1,1,−1).
- Item 2: ∑t = 16, ∑t² = 90, ∑b = 18, ∑tb = 85, 26D̂ = 13, so line 5/2 + t/2. Heights are (3,4,9/2,13/2), errors (−1,1,1/2,−1/2), and ∑tᵢeᵢ = −1+3+2−4 = 0.
- Backward part: line 4−t, q = (4,3,1,−1), r₂ = −3u−5v, r₁ = 2u+4v. The family and the equations y-sum = 7 and y₂+3y₃+5y₄ = 1 check in both.

**Scoring.**
- Point values are identical in both editions: ls-normal 0.75 (0.25+0.25+0.25), ls-split 0.5, ls-inequality 1.75, ls-minimum 0.25, ls-equality 0.25, ls-dependent 0.5, fit-normal 0.75 (0.25+0.5), fit-errors 0.25, fit-sums 2.75 (2.25+0.25+0.25), fit-picture 0.25, fit-backward 3 (0.25+0.25+0.25+2.25). The total is 11 and the pass mark is 9 in both.
- Caps match: fit-sums at most 0.5 when a calculation is missing; fit-backward at most 0.75 without the full family or a direction; the proof-absent cap of 0.5.
- Alternative routes match: the shift u = x₁−2, v = x₂+1, the expansion 6+6u²+8uv+6v², and 6+6(u+2v/3)²+(10/3)v². I verified the expansion and the completed square.
- Treatment of an omitted performance, a correct alternative and a minor slip is the same in both.
- Indispensable performances: partial points 0.5, 0.5 and 0.75, each with ceiling 8.75 of 11. I re-derived 11 − 2.25 = 8.75 for each, so they are consistent in both.

**Cards.** Card 1 is the same in both: minimizes ‖Ax−b‖², AᵀAx̂ = Aᵀb, projection onto C(A). Card 2 is the same in both, including "unique iff at least two tᵢ differ".

**Practice links.** The same MIT problem numbers, the same cross-assignments to other closing tasks, and the same notes appear in both.

## Divergences
None.

English edition: equivalent

