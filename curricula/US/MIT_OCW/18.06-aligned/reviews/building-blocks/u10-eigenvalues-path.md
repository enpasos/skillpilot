# Reading of the path · Eigenvektoren, charakteristische Gleichung und Spur

| | |
|---|---|
| Block | Eigenvektoren, charakteristische Gleichung und Spur (`d344c5d1-365e-5852-84a1-8bab22af31d5`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:a1b58b550565231f65d37c92d34518df82185ad0f21dff1b71b1cfa332d9b801` |
| priorKnowledgeSha256 | `sha256:e3eda27eb82c67af5814ab56abd5ff86b2f1361ae89184b775b75c6c8ae1c87c` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 24: Eigenvektoren, charakteristische Gleichung und Spur

## 1. The path

**Goal 1 (recognise eigenvectors, no determinant).**
- **Teaches:** the test "multiply by A and compare with the original vector", and that x = 0 is never an eigenvector while λ = 0 is allowed. λ = 0 holds exactly for nonzero vectors in N(A), so a column dependency gives an eigenvector directly. Rank-one matrices uvᵀ give (u, vᵀu) and (x with vᵀx = 0, 0). Projections give 1 on the subspace and 0 on its orthogonal complement. Two extras follow: a coordinate method (1, c) for 2×2 matrices, and a rank-one case in which u lies in the kernel.
- **Carried by:** the matrix [[6,1],[−12,−1]] with (0,1), (1,−3), (1,−4), plus rank-one and projection examples built from the same vectors.
- **Afterwards the learner can:** test a vector, read eigenpairs off a projection or rank-one action, read λ = 0 and its eigenvector off a column dependency, and find eigendirections by the (1, c) parametrisation.
- **Example to general method:** explicit for the test, the kernel case and the rank-one/projection rules. Each is stated generally first and then instantiated. The (1, c) method is a single worked example. It is described in words (first coordinate forces λ, second gives an equation in c) and notes the missed vertical vector, but it is never stated as a recipe.
- **Order:** the (1, c) example needs a quadratic, and quadratics are taught only in goal 2. The example arrives pre-factored, so the damage is small. The claim "an eigenvector with λ ≠ 0 must lie in the image" is asserted without the one-line reason, but the task does not need it.

**Goal 2 (det(A − λI) = 0).**
- **Teaches:** why Ax = λx cannot be eliminated directly, and the derivation (A − λI)x = 0, so A − λI is singular, so det = 0. A λ with det ≠ 0 is not an eigenvalue. Then the two-step procedure: eigenvalues first, then a basis of N(A − λI) via free variables. It also covers triangular matrices, completing the square, and a backward question ("insert the wanted eigenvalue first").
- **Carried by:** the 2×2 example [[6,1],[−12,−1]] (full char. polynomial and completing the square) and the 3×3 matrix B. For B, the expansion along row 3 is only reported. Only the eigenvector for λ = 4 is computed by elimination with x₃ = 1.
- **Afterwards the learner can:** set up and solve a 2×2 or block-triangular characteristic equation, get eigenvectors from elimination, and argue that a given number is not an eigenvalue.
- **Example to general method:** explicit. The procedure is stated in prose before the examples. The 3×3 cofactor arithmetic is left to the prior goal. There is no dense 3×3 example, but the task matrix B_k also has a row with a single nonzero entry.

**Goal 3 (trace and determinant).**
- **Teaches:** det(A − λI) = ∏(λᵢ − λ), so λ = 0 gives det A = ∏λᵢ. The λⁿ⁻¹ coefficient via the Leibniz formula gives Σλᵢ = trace. For 2×2 the equation is λ² − (trace)λ + det = 0. Backward use is shown with the matrix (4,3),(2,b) and eigenvalue 6.
- **Carried by:** the general proof plus 2×2 and 3×3 confirmations. The 3×3 backward use (third eigenvalue from the trace, then det) appears only in the comic, not in the goal text.
- **Example to general method:** explicit, since the proof is general. The order is right because it needs goal 2's polynomial.

**Goal 4 (shift by cI, sums).**
- **Teaches:** (A + cI)x = (λ + c)x, so eigenvectors stay and eigenvalues shift by c. A common eigenvector gives λ + α for A + B. Without one, the spectra of A and B do not determine the spectrum of A + B.
- **Carried by:** [[6,1],[−12,−1]] + 2I, the pair A, B with sum spectrum (3 ± √17)/2, and D + D versus D + (all-ones matrix).
- **Example to general method:** the shift rule is explicit. For non-additivity the path gives counterexamples but no recipe for constructing them. Using the common-eigenvector rule in contrapositive form is left to the learner.
- **Order:** it is last and correct, because computing the spectra of A + B needs goals 2 and 3.

Overall, the task items closely mirror the worked examples, so the transfer distance is small.

## 2. Solution of the closing task

**Item 1**

*Testing the vectors.* A = [[3,1,1],[−1,−1,1],[−1,−1,1]].
- A(1,−1,−1) = (3−1−1, −1+1−1, −1+1−1) = (1,−1,−1), so it is an eigenvector with λ = 1.
- A(1,0,1) = (4, 0, 0). This is not λ(1,0,1): the second coordinate forces λ = 0, but then 4 = 0 fails. So it is not an eigenvector.
- A(−2,1,1) = (−6+1+1, 2−1+1, 2−1+1) = (−4,2,2) = 2(−2,1,1), so λ = 2.

*Column dependency.* Col1 = 2·col2 + col3 gives col1 − 2col2 − col3 = 0, so A(1,−2,−1) = 0. Check: row 1 gives 3−2−1 = 0, and rows 2 and 3 give −1+2−1 = 0. So λ = 0 (A is singular) with eigenvector (1,−2,−1). The trace 3 = 1 + 2 + 0 is consistent.

*The matrix M.* Mx = (vᵀx)u with u = (2,1,−2) and v = (1,3,1).
- M u = (vᵀu)u, and vᵀu = 2 + 3 − 2 = 3. So u = (2,1,−2) is an eigenvector with λ = 3.
- For λ = 0 take vᵀx = 0, i.e. x₁ + 3x₂ + x₃ = 0. Then Mx = 0·u = 0. Choose (3,−1,0) (3−3+0 = 0) and (1,0,−1) (1+0−1 = 0). They are not proportional, so they are independent.

*The 2×2 matrix [[5,3],[12,0]].* The vector (1,c) goes to (5+3c, 12). The first coordinate forces λ = 5 + 3c. The second gives 12 = c(5+3c), so 3c² + 5c − 12 = 0, i.e. c² + (5/3)c − 4 = 0.
- Completing the square: (c + 5/6)² = 4 + 25/36 = 169/36, so c = −5/6 ± 13/6, giving **c = 4/3 or c = −3**.
- Check: c = 4/3 gives (9,12) = 9(1,4/3); c = −3 gives (−4,12) = −4(1,−3).
- Cross-check by goals 2 and 3: trace 5 = 9 + (−4) and det −36 = 9·(−4).

**Item 2**

For k = −2: B = [[−2,−1,−2],[0,−1,0],[−2,2,1]].
- Expanding det(B − λI) along row 2 (single entry −1−λ, sign +) gives (−1−λ)[(−2−λ)(1−λ) − 4]. Here (−2−λ)(1−λ) = λ² + λ − 2, so the bracket is λ² + λ − 6 = (λ+3)(λ−2).
- The characteristic equation is −(λ+1)(λ+3)(λ−2) = 0, so **λ = −1, −3, 2**.
- Checks: trace −2 = −1−3+2, and det B = (−1)(−6) = 6 = (−1)(−3)(2).

Eigenvectors from N(B − λI), by elimination with a free x₃:
- λ = −1: B+I = [[−1,−1,−2],[0,0,0],[−2,2,2]]. R3 − 2R1 = (0,4,6). With x₃ = 1: x₂ = −3/2 and x₁ = −1/2, i.e. **(1,3,−2)**. Check: B(1,3,−2) = (−1,−3,2).
- λ = −3: B+3I = [[1,−1,−2],[0,2,0],[−2,2,4]]. Then x₂ = 0 and x₁ = 2x₃, giving **(2,0,1)**. Check: B(2,0,1) = (−6,0,−3).
- λ = 2: B−2I = [[−4,−1,−2],[0,−3,0],[−2,2,−1]]. Then x₂ = 0 and x₃ = −2x₁, giving **(1,0,−2)**. Check: B(1,0,−2) = (2,0,−4).

Why 5 is not an eigenvalue: Bx = 5x with x ≠ 0 would mean (B − 5I)x = 0, so B − 5I would be singular and det = 0. But det(B − 5I) = −(6)(8)(3) = −144 ≠ 0. Directly: (−6)·[(−7)(−4) − 4] = −6·24 = −144. So B − 5I is invertible and its only solution is x = 0.

Eigenvalue 4 of B_k: det(B_k − 4I) = (−5)·[(k−4)(−3) − 4] = −5(8 − 3k) = 15k − 40 = 0, so **k = 8/3**.

**Item 3**
- C (3×3): the trace is 2 − 1 + 5 = 6, so λ₃ = 6 − 1 − 3 = **2**, and det C = 1·3·2 = **6**.
- 2×2 with trace 1 and det −6: λ² − λ − 6 = (λ−3)(λ+2), so the eigenvalues are **3 and −2**. Completing the square: (λ − ½)² = 25/4, so λ = ½ ± 5/2.
- [[7,3],[3,b]] with eigenvalue 8: the trace gives λ₂ = 7 + b − 8 = b − 1. The determinant gives 7b − 9 = 8(b−1), so **b = −1** and **λ₂ = −2**. Check: trace 6 = 8 − 2 and det −16 = 8·(−2).
- Justification for 3×3: det(A − λI) = (λ₁−λ)(λ₂−λ)(λ₃−λ), whose λ² coefficient is +(λ₁+λ₂+λ₃). In the Leibniz formula for the left side, only the diagonal product (a₁₁−λ)(a₂₂−λ)(a₃₃−λ) reaches λ², with coefficient a₁₁+a₂₂+a₃₃. Every other permutation term omits at least two diagonal entries and has degree ≤ 1. Hence Σλᵢ = trace.

**Item 4**

*Shifted matrix.* If B₋₂x = λx then (B₋₂ + 4I)x = (λ+4)x. So B₋₂ + 4I has eigenvalues **3, 1, 6** with the same eigenvectors **(1,3,−2), (2,0,1), (1,0,−2)** (and their nonzero multiples). These are all of them, since a 3×3 matrix has at most three eigenvalues. Check: trace 10 = 3 + 1 + 6.

*Matrices F and G.* Take F = diag(1,2) and G = [[0,1],[−2,3]].
- G has trace 3 and det 2, so λ² − 3λ + 2 gives eigenvalues 1 and 2.
- F + G = [[1,1],[−2,5]] has trace 6 and det 5 + 2 = 7, so λ² − 6λ + 7 = 0 and **λ = 3 ± √2**. Since √2 is irrational, neither value is 2, 3 or 4.

*Second pair.* F + F = diag(2,4) has eigenvalues 2 and 4. Both pairs have the same individual spectra {1,2} and {1,2}, but the sum spectra differ: {3 ± √2} versus {2, 4}.

*No common eigenvector.* Suppose Fx = λx and Gx = αx for the same x ≠ 0. Then (F+G)x = (λ+α)x with λ+α ∈ {2,3,4}, so one of 2, 3, 4 would be an eigenvalue of F+G. It is not, so F and G share no eigenvector. (Direct check: G's eigenvectors are (1,1) and (1,2), F's are (1,0) and (0,1).)

*Matrix H.* Take H = diag(3,0). It is not a multiple of I, and not a multiple of F, since diag(t,2t) = diag(3,0) would need t = 3 and t = 0. H(1,0) = 3(1,0) and H(0,1) = 0·(0,1), so H has both eigenvectors of F. Then (F+H)(1,0) = (1+3)(1,0) and (F+H)(0,1) = (2+0)(0,1). So F + H has eigenvalues **4 and 2**, and since there are two independent common eigenvectors these are all of them. Check: trace 6 = 4 + 2.

## 3. Gaps

I found **no blocking gap**. I rechecked the numerical examples in the goal texts and comics and found no arithmetic error. The items below are minor.

1. **Goal 1 coordinate method, task item 1 (last part): minor.**
   - The learner must solve 3c² + 5c − 12 = 0, and the path teaches completing the square only for the monic λ² − sλ + p. The learner must divide by 3 first (school-level, but not shown), or factor (3c−4)(c+3), which the path never teaches. Goal 1 itself uses a quadratic before goal 2 teaches how.
   - The method is carried by a single example. A cross-check through goals 2 and 3 (eigenvalues 9 and −4, then c = 4/3 and −3) is available.

2. **Task 4, "no common eigenvector": minor.**
   - The path states only the forward implication (common eigenvector ⇒ λ+α is an eigenvalue of A+B). The task needs the contrapositive: no sum in the spectrum of F+G ⇒ no shared eigenvector. This is a one-step inference the learner must make unaided.
   - The comic hints at it ("keine der Summen"), but the goal text never states it as an argument.

3. **Task 4, constructing F and G: minor.**
   - No recipe is given for building two matrices with prescribed spectrum whose eigenvectors do not align, only finished examples.
   - Goal 3's equation λ² − (trace)λ + det = 0 makes the construction possible, and the check is a computation.
   - Natural triangular choices fail. For example F = diag(1,2) with G = [[1,1],[0,2]] shares (1,0), so the learner must try again.

4. **Task 4, shifted matrix "all eigenvalues and eigenvectors": minor.** The path shows only the forward direction (eigenpairs of A carry over to A + cI). That these are all eigenpairs follows from "at most n eigenvalues" (goal 2) or from shifting back by −c. Neither is spelled out.

5. **Factorisation of the characteristic polynomial, task item 3 justification: minor.**
   - The identity det(A−λI) = ∏(λᵢ−λ), with multiplicities and possibly non-real roots, is asserted in goals 2 and 3 without proof. It rests on facts about polynomial roots that no goal develops, and complex numbers are never worked with.
   - The task needs it only as a stated fact, and all eigenvalues in the task are real.

6. **Rank-one item, task item 1: minor.** The task gives M only through Mx = (x₁+3x₂+x₃)(2,1,−2). The learner must recognise this as u(vᵀx) with v = (1,3,1). Goal 1 writes the action in exactly this form, so the bridge is short.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 24 (part B), second step

## 1. Comparison with the official solution

I recomputed every number in the official solution and found no mathematical error. The scoring steps also fit the task text.

| Item | My first solution | Official | Verdict |
|---|---|---|---|
| 1, vectors | (1,−1,−1) with λ=1; (1,0,1) not an eigenvector, image (4,0,0); (−2,1,1) with λ=2 | same | identical, correct |
| 1, column relation | (1,−2,−1) with λ=0 | same | identical |
| 1, M | u=(2,1,−2) with λ=3; plane x₁+3x₂+x₃=0 with (3,−1,0), (1,0,−1) | same | identical |
| 1, c | c = 4/3 or −3 | same, via (3c−4)(c+3) | identical; my cross-check gives eigenvalues 9 and −4 |
| 2, equation | (−1−λ)(λ²+λ−6) | same | identical |
| 2, eigenpairs | −1: (1,3,−2); −3: (2,0,1); 2: (1,0,−2) | same | identical |
| 2, 5 and k | det = −144; k = 8/3 | same | identical |
| 3 | λ₃=2, det C=6; {3,−2}; b=−1, other eigenvalue −2; trace argument via the λ² coefficient | same | identical |
| 4, shift | eigenvalues 3, 1, 6, same eigenvectors | same | identical |
| 4, F, G | F=diag(1,2), G=[[0,1],[−2,3]], F+G has 3±√2 | F=[[5,1],[−12,−2]], G=[[7,−15],[2,−4]], F+G has 3±√221 | both valid, different pairs |
| 4, second pair | F,F gives {2,4} | F,F gives {2,4} | identical |
| 4, H | diag(3,0), so F+H has {4,2} | F+I, so F+H has {3,5} | both valid |

I checked the official data directly:
- Spur and determinant of F and G are 3 and 2.
- F+G = [[12,−14],[−10,−6]] has determinant −212.
- The eigenvectors of F and G are (1,−3), (1,−4) and (3,1), (5,2).
- The eigenvalues of F+H = 2F+I are 3 and 5.

## 2. My grade with the rubric

| Step | Points | Earned |
|---|---|---|
| eig-test | 0.25 | 0.25 |
| eig-zero | 0.25 | 0.25 |
| eig-rank-u | 0.5 | 0.5 |
| eig-rank-plane | 2.75 | 2.75 (two checked independent directions) |
| eig-backward | 0.25 | 0.25 |
| char-poly | 3.25 | 3.25 |
| char-roots | 0.25 | 0.25 |
| char-vectors | 0.25 | 0.25 |
| char-reason | 0.25 | 0.25 |
| char-backward | 0.25 | 0.25 |
| trace-third | 0.25 | 0.25 |
| trace-det | 0.5 | 0.5 |
| trace-pair | 0.5 | 0.5 |
| trace-backward | 2.75 | 2.75 |
| trace-reason | 0.25 | 0.25 |
| shift-values | 1.25 | 1.25 |
| shift-vectors | 2 | 2 |
| shift-pair | 0.5 | 0.5 |
| shift-reason | 3.5 | 3.5 (F,F against F,G, plus the contrapositive argument about a common eigenvector) |
| shift-common | 0.25 | 0.25 |

The total is **20 of 20**. A learner who walked the path and worked this way passes.

## 3. Fair grading

**(a) Other correct methods.**
- **Most routes are covered.** Any two independent vectors, any scaling, either determinant sign convention, any null-space computation, and the characteristic equation with trace and determinant as coefficients are all accepted.
- **Preamble.** A preamble also allows equivalent proofs unless the task excludes a method. It is misplaced (see findings).
- **char-backward.** The step names only "Singularität" or the homogeneous system. A correct taught route is trace and determinant. Row 2 shows that −1 is always an eigenvalue. For eigenvalue 4, the other eigenvalue is k−3, and −4(k−3) = 4−k gives k = 8/3. A literal grader could refuse it.
- **eig-backward.** The route through eigenvalues 9 and −4 and then normalised eigenvectors fits "Normieren beider Eigenrichtungen". That covers it.

**(b) Small errors.**
- The general rule (at most 0.5 once, no follow-on deductions) is fair.
- It conflicts with the step texts for char-poly and shift-reason. One slip in the cubic or in the spectrum of F or G leaves no verifiable eigenpair or no valid pair. The step texts then give at most 0.25, and the performance falls below the pass mark.

**(c) Skipping and passing.**
- **Whole performances.** I recomputed all seven ceilings (16.75, 16.75, 16.75, 16.75, 16.75, 16.75, 16.25). Every one is below 17, so no script passes while leaving out a whole indispensable performance.
- **Every goal is covered.**

| Goal | Performance whose omission fails |
|---|---|
| 1 | `rank-one-eigenvectors` |
| 2 | `characteristic-equation` and `roots-to-eigenpairs` |
| 3 | `trace-determinant-reverse` |
| 4 | `shift-by-ci` and the two sum-spectra performances |

- **Partial omissions.** A performance can still be largely omitted if its small step is kept:
  - Skipping only `trace-backward` (2.75) while keeping `trace-pair` (0.5) gives 17.25 and passes.
  - Skipping only `eig-rank-plane` (2.75) while keeping `eig-rank-u` gives 17.25 and passes.
  - Skipping the 0.25 steps and `trace-det` (2.75 in total) also gives 17.25. These cover:
    - the column-relation eigenvalue 0
    - c
    - the eigenvalue-5 argument
    - k
    - the third eigenvalue and det C
    - the proof of the trace identity
    - two of the three eigenvectors of B₋₂, because `char-vectors` is 0.25
    - H

## 4. Gaps again

Part B uses nothing the path does not teach:
- It uses cofactor expansion, completing the square, trace and determinant as coefficients, and triangular eigenvalues. All are taught.
- It uses the factorisation of the characteristic polynomial with multiplicities. The path asserts this without development.

I revised my first gap list as follows:
- **Dropped:** the contrapositive for "no common eigenvector" is plain logic. The forward direction is taught, and the task text and `shift-reason` both point to it.
- **Dropped:** constructing F and G has no recipe. The learner can use triangular matrices, for example [[1,1],[0,2]] and [[1,0],[1,2]], which give 3±√2.
- **Dropped:** that the shifted eigenpairs are complete. The rubric does not require it.
- **Dropped:** recognising u·vᵀ in the action of M. It is the form goal 1 uses.
- **Kept:** the non-monic quadratic 3c²+5c−12, which the official solution factors directly.
- **Kept:** the factorisation with non-real roots.

## 5. Cards

All four cards are correct and consistent with the path. Three gaps in coverage and precision are listed in the findings.

## Findings

- **fix** · char-poly · One slip in the cubic gives wrong roots, for which B₋₂−λI has only the zero solution. No verified eigenpair is then possible. The step text allows at most 0.25 of 3.25 without one, and the performance falls below 17. This conflicts with the general rule that a small slip costs at most 0.5 once. The rubric does not say which rule wins, and a wrong cubic cascades into char-roots, char-vectors, char-reason, shift-values and shift-vectors.
- **fix** · shift-reason · This 3.5-point step bundles four things: the second pair, the proof that the sum spectra differ, the common-eigenvector argument, and the requirement of a valid first pair. Only the case "no proven difference" is capped at 0.25. It is unstated what a script loses when the comparison is present but the common-eigenvector argument is missing, or the reverse. A wrong first pair costs shift-pair and shift-reason together, about 4 points, even if the slip was small.
- **note** · general · The weights allow sizeable omissions without failing. Skipping `trace-backward` or `eig-rank-plane` while keeping the 0.5-point sibling step gives 17.25. Nine 0.25-point steps plus `trace-det` can all be skipped (2.75 in total). Two of the three null-space computations of B₋₂ carry no weight beyond the 0.25 of `char-vectors`. The task's "begründen, warum sie diese liefert" and the trace proof are tested only at 0.25 each.
- **note** · eig-test · The global grading rules (partial credit, one 0.5 deduction, equivalent proofs allowed) sit inside the first step, which is worth 0.25. Their scope is easy to misread as belonging to that step only.
- **note** · char-backward · The step names only singularity or the homogeneous system. A correct taught route through trace and determinant is not named. With −1 always an eigenvalue, the other eigenvalue is k−3, and −4(k−3) = 4−k gives k = 8/3.
- **note** · task item 1 (last part) · 3c²+5c−12 = 0 has leading coefficient 3, but the path teaches completing the square only for monic quadratics. The learner must divide by 3 or use school factoring, as the official solution does. Using eigenvalues 9 and −4 avoids it.
- **note** · goal "Eigenwerte mit Spur und Determinante prüfen" · The factorisation ∏(λᵢ−λ) with multiplicities and possibly non-real roots is only asserted. Complex eigenvalues are never developed. The task has only real cases, so this is harmless here.
- **note** · Card 1 · The card omits the rank-one and projection rules (λ=vᵀu with u, and 0 for x with vᵀx=0). These are goal 1's main tool for the closing task's M.
- **note** · Card 2 · "setzt voraus" states only that a singular A−λI is necessary for a nonzero solution. The converse, that every root is an eigenvalue, is missing. The goal text says "genau dann".
- **note** · Card 3 · The card gives only sum and product. It lacks the 2×2 equation λ²−(Spur)λ+det=0, which the reverse questions in item 3 use.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions line by line: the big question, all four goals (texts, worked examples, formulas, goal images, comics with panels, core ideas and pilot answers), the lecture links, the closing task, the model solution, the 20 scoring steps with their points and criteria, the pass mark of 17, the seven indispensable performances with their partial points and ceilings, and the four cards. I recomputed the numbers that matter:

- **Eigenvalues and traces:** the eigenvalues, traces and determinants of the example matrices.
- **Sums and shifts:** the sum matrices and the shifted spectra.
- **Closing task:** the values in the model solution, including $\det(B_{-2}-5I)=-144$, $k=8/3$, $b=-1$ and $F+G$ with eigenvalues $3\pm\sqrt{221}$.

All of these agree in the two editions. The step points add up to 20 in both, and the ceilings (16.75, and 16.25 for `sum-counterexample`) are the same.

The only wording difference I noticed is in goal 4: the English "Without one" is vaguer than the German "Ohne gemeinsame Eigenvektorbasis". Both sentences make the same claim and the surrounding text fixes the same meaning, so I did not count it.

English edition: equivalent
