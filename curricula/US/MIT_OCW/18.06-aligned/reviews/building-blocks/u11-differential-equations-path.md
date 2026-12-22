# Reading of the path · $d\mathbf{u}/dt = A\mathbf{u}$ lösen

| | |
|---|---|
| Block | $d\mathbf{u}/dt = A\mathbf{u}$ lösen (`59134b59-0941-5d10-b1be-d343c6ba8b77`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:d12f4fb7c89877f9e554c8944a5e8044092ebace957ae113db2ed34273649128` |
| priorKnowledgeSha256 | `sha256:7ab9b1967b5b1e92f9c6cb8aeda260b7285c977e8ca60cba9957e8b7b4234450` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 27: solving du/dt = Au

## 1. The path

**Big question.** "How do you predict whether a state grows, decays or stays?" The path answers it in three layers. First, the scalar case: the sign of λ decides. Second, systems: the signs of the eigenvalues decide. Third, two ways of repackaging this: the matrix e^{At}, and second-order equations reduced to a 2×2 system.

**Goal 1 (e^{λt} and its derivative).**
- *Teaches:* evaluate e^{λt}; d/dt e^{λt} = λe^{λt} (given without proof); linearity of the derivative; y = Ce^{λt} solves y' = λy with y(0) = C; the sign of λ decides growth, constancy or decay.
- *Carried by:* the examples 4e^{-3t}, 5e^{2t} − e^{-t}, the reverse case (y(0) = 6, rate −2 gives λ = −1/3), the condition 3 − a < 0, and the y(1) = −8, y'(1) = 2 case with "the magnitude shrinks".
- *Afterwards the learner can:* compute y(0) and y'(0) for sums of exponentials, recover C and λ from y(0) and y'(0), decide decay or constancy of e^{(p−qa)t}, and justify y' = λy.
- *Example to general method:* explicit. The general statement comes first and the examples follow. The reverse direction (λ = y'(0)/y(0)) is stated in the examples.
- *Order:* it must come first, and it does.

**Goal 2 (solving du/dt = Au and long-term behaviour).**
- *Teaches:* try u = e^{λt}x, which works iff Ax = λx. Superpose the pure solutions, and fix the weights by Sc = u(0), so c = S⁻¹u(0). Then read off the behaviour from the eigenvalue signs. For 2×2 with real eigenvalues: all solutions decay iff trace < 0 and det > 0 (trace alone is not enough). Eigenvalue 0 gives a steady state. A start in a single eigenspace stays on its line. The "backward" questions (parameter s, "is there a start that…") are also treated.
- *Carried by:* A = [[2,1],[−12,−5]] with start (3,−10), worked completely, including a check of one equation. Three variants follow: the singular matrix with steady state (2,−6), the matrix with trace −3 but det −4, and the B = [[1,2],[2,1]] start (s,2) example.
- *Afterwards the learner can:* do the whole item-2 programme.
- *Example to general method:* explicit. The general formula is derived before the example, and the example then follows the same steps.
- *Order:* it builds well on goal 1 (derivative rule) and on diagonalization from the prior knowledge. The goal is dense (solving, stability, steady state, same-line starts, trace/det test), but each sub-skill has its own example.

**Goal 3 (matrix exponential).**
- *Teaches:* substitution u = Sv decouples the system, giving e^{At} = S e^{Λt} S⁻¹. Column j of e^{At} is the solution starting at e_j. e^{A·0} = I, d/dt e^{At} = Ae^{At}, e^{At}x_i = e^{λ_i t}x_i, and (e^{At})⁻¹ = e^{−At}. Also the reverse step: read A from the entry derivatives at t = 0.
- *Carried by:* the same A as in goal 2, with S, S⁻¹ and the full product. Also the check at t = 0, the reverse example [[6−5e^t, …]], and the r = e^{−3t} column construction.
- *Example to general method:* explicit, since the same matrix is reused and the general derivation precedes it.
- *Order:* it depends on goal 2 and reuses its example. This helps. Goal 4 does not depend on goal 3, so its position after goal 3 is harmless.

**Goal 4 (y'' + by' + ky = 0).**
- *Teaches:* stack u = (y', y), add the row y' = y', and get the matrix [[−b,−k],[1,0]]. Its characteristic polynomial is λ² + bλ + k, the same condition as for y = e^{λt}. The eigenvectors are (λ,1), and y = c₁e^{λ₁t} + c₂e^{λ₂t} with c₁ + c₂ = y(0) and λ₁c₁ + λ₂c₂ = y'(0).
- *Carried by:* y'' − 8y' + 15y = 0 with a check. The reverse construction (roots 2, −4) and the "(2,1) is an eigenvector, so k = −12" example are included.
- *Example to general method:* explicit.
- *Order:* it builds on goal 2 and on the ansatz from goal 1.

**Overall.** The order is coherent. The goals build on each other, and the examples are reused (the same A across goals 2 and 3). The comparison with the powers λ^k occurs in goals 1, 2 and 4, but no closing-task item needs it.

## 2. My solution of the closing task

### Item 1

- y = 3e^{-2t} − e^{4t}. Then y(0) = 3 − 1 = **2**.
- dy/dt = −6e^{-2t} − 4e^{4t}, so y'(0) = **−10**.
- For y = Ce^{λt}: y(0) = C = **−4**, and y'(0) = λC = 6 gives **λ = −3/2**.
  - y = −4e^{-3t/2}. The value rises toward 0, and |y| = 4e^{-3t/2} **decreases**.
- e^{(2a+5)t} decays iff 2a + 5 < 0, i.e. **a < −5/2**. It is constant iff 2a + 5 = 0, i.e. **a = −5/2**.
- Justification: by the derivative rule and linearity, y' = C·λe^{λt} = λ·(Ce^{λt}) = λy for every C. Also y(0) = Ce⁰ = C.

### Item 2 (no matrix exponential)

- A = [[4,−15],[2,−7]]. Trace −3, det −28 + 30 = 2. Then λ² + 3λ + 2 = (λ+1)(λ+2), so **λ = −1, −2**.
- λ = −1: A + I = [[5,−15],[2,−6]] has null vector (3,1).
- λ = −2: A + 2I = [[6,−15],[2,−5]] has null vector (5,2).
- Check: A(3,1) = (12−15, 6−7) = (−3,−1) ✓. A(5,2) = (20−30, 10−14) = (−10,−4) = −2(5,2) ✓.
- Two solutions: **e^{-t}(3,1)** and **e^{-2t}(5,2)**.
- Check of the first in both equations. Here u₁ = 3e^{-t}, u₂ = e^{-t}.
  - u₁' = −3e^{-t}, and 4u₁ − 15u₂ = 12e^{-t} − 15e^{-t} = −3e^{-t} ✓.
  - u₂' = −e^{-t}, and 2u₁ − 7u₂ = 6e^{-t} − 7e^{-t} = −e^{-t} ✓.
- Initial value (4,1) = c₁(3,1) + c₂(5,2):
  - 3c₁ + 5c₂ = 4 and c₁ + 2c₂ = 1, so c₁ = 1 − 2c₂ and 3 − c₂ = 4. This gives c₂ = −1 and c₁ = 3.
  - Check: (9,3) − (5,2) = (4,1) ✓.
- **u₁ = 9e^{-t} − 5e^{-2t}, u₂ = 3e^{-t} − 2e^{-2t}.**
  - Check: u₁' = −9e^{-t} + 10e^{-2t}, and 4u₁ − 15u₂ = (36−45)e^{-t} + (−20+30)e^{-2t} ✓.
- Both eigenvalues are negative, so **u(t) → (0,0)**.
- **Start (c,2) on a line through 0 for all t.**
  - This works iff (c,2) lies in one eigenspace. (c,2) ∥ (3,1) gives **c = 6**, and (c,2) ∥ (5,2) gives **c = 5**.
  - For general c: 3c₁ + 5c₂ = c and c₁ + 2c₂ = 2 give c₂ = 6 − c and c₁ = 2c − 10.
  - If c ≠ 5, 6, both weights are nonzero. The eigenbasis coordinates of u(t) are (c₁e^{-t}, c₂e^{-2t}), with ratio (c₁/c₂)e^{t}, which changes with t. On a fixed line through 0 the coordinate ratio would be constant, because coordinates in a basis are unique. So no other c works.
- **G = [[4,−12],[3,−9]].**
  - Trace −5, det 0, so λ = 0, −5.
  - λ = 0: 4x − 12y = 0 gives (3,1).
  - λ = −5: G + 5I = [[9,−12],[3,−4]] gives (4,3). Check: G(4,3) = (16−36, 12−27) = (−20,−15) ✓.
  - Start (10,5) = c₁(3,1) + c₂(4,3): 3c₁ + 4c₂ = 10 and c₁ + 3c₂ = 5, so c₂ = 1 and c₁ = 2. Check: (6,2) + (4,3) ✓.
  - u = 2(3,1) + e^{-5t}(4,3), so the **steady state is (6,2)**.
- **M = [[k,4],[1,−6]].**
  - Trace k − 6, det −6k − 4. (The discriminant (k+6)² + 16 > 0 confirms the real eigenvalues.)
  - All solutions decay iff trace < 0 and det > 0, i.e. k < 6 and −6k − 4 > 0. So **k < −2/3**.
  - At k = −2/3 the determinant is 0, so one eigenvalue is 0 and not all solutions decay to 0.

### Item 3

- S = [[3,5],[1,2]], det S = 1, Λ = diag(−1,−2).
- S⁻¹ = [[2,−5],[−1,3]]. I obtained it by solving Sx = e_j; check: S·S⁻¹ = [[6−5, −15+15],[2−2, −5+6]] = I ✓.
- S e^{Λt} = [[3e^{-t}, 5e^{-2t}],[e^{-t}, 2e^{-2t}]]. Then

  **e^{At} = [[6e^{-t} − 5e^{-2t}, −15e^{-t} + 15e^{-2t}],[2e^{-t} − 2e^{-2t}, −5e^{-t} + 6e^{-2t}]].**
- Checks:
  - t = 0 gives I.
  - The entry derivatives at 0 are 4, −15, 2, −7, which are the entries of A ✓.
- **Why it holds for every start.** Every u(0) = Sc with c = S⁻¹u(0), and the solution is Se^{Λt}c. Equivalently, columns j = solution for e_j.
- **Evaluation at e^{-t} = 1/2, so e^{-2t} = (e^{-t})² = 1/4:**
  - Row 1: 3 − 5/4 = 7/4, and −15/2 + 15/4 = −15/4.
  - Row 2: 1 − 1/2 = 1/2, and −5/2 + 3/2 = −1.
  - Result: [[7/4, −15/4],[1/2, −1]].
  - Check: det = −7/4 + 15/8 = 1/8 = e^{-3t} ✓. Trace 3/4 = 1/2 + 1/4 ✓.
- **e^{At}(5,2) = e^{-2t}(5,2)**, since (5,2) is the eigenvector for −2 and e^{At}x_i = e^{λ_i t}x_i. Direct check: first component (30 − 30)e^{-t} + (−25 + 30)e^{-2t} = 5e^{-2t} ✓.
- **Inverse:** (e^{At})⁻¹ = e^{−At}, i.e. replace t by −t: [[6e^{t} − 5e^{2t}, −15e^{t} + 15e^{2t}],[2e^{t} − 2e^{2t}, −5e^{t} + 6e^{2t}]].
  - Reason: Se^{Λt}S⁻¹·Se^{−Λt}S⁻¹ = S·diag(e^{λt}e^{−λt})·S⁻¹ = I. The eigenvalues e^{λ_i t} are positive, so never 0.
  - Numerical check at e^{-t} = 1/2: the inverse is [[−8,30],[−4,14]]. The product with the matrix above is I (−14 + 15 = 1, 52.5 − 52.5 = 0, −4 + 4 = 0, 15 − 14 = 1) ✓.
- **B from e^{Bt}.**
  - The derivative of the entries at 0 gives B = [[4,1],[−20,−5]].
  - Trace −1, det −20 + 20 = 0. So λ² + λ = 0 and **λ = 0, −1**.
  - Check: B(1,−4) = (0,0) and B(1,−5) = (−1,5) = −(1,−5) ✓.
  - Reconstruction S diag(1,e^{-t}) S⁻¹ with S = [[1,1],[−4,−5]], S⁻¹ = [[5,1],[−4,−1]] reproduces the given matrix ✓.

### Item 4

- y'' + y' − 30y = 0 gives b = 1, k = −30. With u = (y',y), **A = [[−1,30],[1,0]]** and **u(0) = (−17,1)**.
- det(A − λI) = λ² + λ − 30 = (λ−5)(λ+6), so **λ = 5, −6**. Eigenvectors: **(5,1)** and **(−6,1)**.
  - Check: A(5,1) = (25,5) ✓. A(−6,1) = (36,−6) ✓.
- Weights: c₁ + c₂ = 1 (second component) and 5c₁ − 6c₂ = −17 (first component). So c₁ = 1 − c₂, 5 − 11c₂ = −17, c₂ = 2, c₁ = −1.
  - Check: −(5,1) + 2(−6,1) = (−17,1) ✓.
- **u(t) = −e^{5t}(5,1) + 2e^{-6t}(−6,1)**, so **y(t) = −e^{5t} + 2e^{-6t}** (second component).
  - Check: y' = −5e^{5t} − 12e^{-6t}, so y'(0) = −17 ✓.
  - Check: y'' = −25e^{5t} + 72e^{-6t}. Then y'' + y' − 30y has e^{5t}-part −25 − 5 + 30 = 0 and e^{-6t}-part 72 − 12 − 60 = 0 ✓.
- **Connection.** The two components of u(0) = c₁(λ₁,1) + c₂(λ₂,1) give c₁ + c₂ = y(0) and λ₁c₁ + λ₂c₂ = y'(0). The first component of u(t) is y' and the second is y, so y = c₁e^{λ₁t} + c₂e^{λ₂t}.
- **y'' + 2y' + ky = 0.** Matrix [[−2,−k],[1,0]].
  - (3,1) as an eigenvector: row 2 gives eigenvalue 3 (0·3 + 1·1 relation: second component of A(3,1) = 3 = λ·1). Row 1: −6 − k = 3·3 = 9, so **k = −15**.
  - Characteristic equation λ² + 2λ − 15 = (λ−3)(λ+5). The other eigenvalue is −5 (trace −2 ✓), with **eigenvector (−5,1)**.
  - Check: [[−2,15],[1,0]](−5,1) = (25,−5) ✓.
  - The associated solution is **y = e^{-5t}** (up to a constant factor), from u = e^{-5t}(−5,1).
- **General b, k.** The matrix is [[−b,−k],[1,0]].
  - det[[−b−λ, −k],[1, −λ]] = (−b−λ)(−λ) + k = **λ² + bλ + k**.
  - For y = e^{λt}: y' = λe^{λt} and y'' = λ²e^{λt}, so y'' + by' + ky = (λ² + bλ + k)e^{λt}. Since e^{λt} > 0 is never 0, this vanishes iff λ is a root.

I used only methods from this block and the listed prior knowledge. The one place where I would naturally use something else is S⁻¹. I would use the 2×2 inverse formula, but I solved Sx = e_j instead.

## 3. Gaps

1. **S⁻¹ for 2×2 (goal 3 and task item 3). Minor.**
   - **Assumed:** the learner computes S⁻¹ = [[2,−5],[−1,3]].
   - **Where the packet falls short:** goal 3's example silently uses det S and the 2×2 inverse formula. The prior goal "Entscheiden, ob eine quadratische Matrix invertierbar ist" says that how to compute A⁻¹ is shown in "the next goal". No goal that computes an inverse (Gauss–Jordan or the 2×2 formula) is listed.
   - **Why it is only minor:** a learner can bridge it by solving Sx = e₁ and Sx = e₂ with elimination and back substitution (listed prior knowledge). Item 3 also allows "two independently solved initial value problems", and goal 3 states that column j of e^{At} is the solution for e_j.

2. **Reading B from e^{Bt} (item 3). Minor.**
   - **Assumed:** d/dt e^{Bt}|₀ = B for a matrix B that is not yet known to be diagonalizable.
   - **Where the packet falls short:** goal 3 proves the rule for A = SΛS⁻¹ only. The reverse example in the goal does exactly this step, and the task states that B satisfies the formula.
   - **Why it is only minor:** a learner follows the pattern. The check via trace/det and eigenvectors works independently.

3. **"No other c is possible" (item 2). Minor.**
   - **Assumed:** with both weights nonzero, the direction really changes.
   - **Where the packet falls short:** goal 2 only asserts that the ratio of the exponential factors, and with it the direction, changes. It does not argue why a solution on a fixed line must have a fixed coordinate ratio.
   - **Why it is only minor:** this follows from the uniqueness of coordinates in a basis (prior knowledge). The B example "(s,2)" gives the pattern.

I found no blocking gap. All other steps (eigenvalues by trace/det and characteristic polynomial, eigenvectors from null spaces, solving 2×2 systems, the derivative rule, exponent rules, school-level inequalities) are covered by this block, by listed prior knowledge, or by general school mathematics.

**Not a gap for the task.** The comparison with discrete powers λ^k / difference equations appears in goals 1, 2 and 4. No such earlier block is listed as prior knowledge. No closing-task item requires it.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 27: solving du/dt = Au

## 1. Comparison with the official solution

My first solution agrees with the official one in every result:

- **Item 1:** y(0) = 2, y'(0) = −10, C = −4, λ = −3/2, |y| decreases. Decay for a < −5/2, constant for a = −5/2.
- **Item 2:**
  - A = [[4,−15],[2,−7]], with λ = −1, −2 and eigenvectors (3,1), (5,2).
  - u₁ = 9e^{-t} − 5e^{-2t}, u₂ = 3e^{-t} − 2e^{-2t}, limit 0.
  - c = 5 and c = 6. G has eigenvalues 0 and −5, with steady state (6,2). Decay for k < −2/3.
- **Item 3:**
  - S = [[3,5],[1,2]] and S⁻¹ = [[2,−5],[−1,3]].
  - e^{At} = [[6e^{-t}−5e^{-2t}, −15e^{-t}+15e^{-2t}],[2e^{-t}−2e^{-2t}, −5e^{-t}+6e^{-2t}]].
  - Evaluated at e^{-t} = 1/2: ¼[[7,−15],[2,−4]].
  - e^{At}(5,2) = e^{-2t}(5,2), and the inverse is e^{-At}.
  - B = [[4,1],[−20,−5]] with eigenvalues 0 and −1.
- **Item 4:**
  - A = [[−1,30],[1,0]] with u(0) = (−17,1), eigenvalues 5 and −6, eigenvectors (5,1) and (−6,1).
  - y = −e^{5t} + 2e^{-6t}.
  - k = −15, second eigenvector (−5,1), y = e^{-5t}.
  - Characteristic polynomial λ² + bλ + k.

I recomputed the official numbers and found no mathematical error:

- The e^{At} entries, the evaluation, the inverse entries and the B check all hold.
- The decay condition k < −2/3 is right, and the real eigenvalues are guaranteed by (k+6)² + 16 > 0.
- The rubric sums to 5 points per item, 20 in total.
- The four ceilings (16.5, 16.75, 16.75, 16.75) are arithmetically correct.

The rubric fits the task text item by item. Every result the task asks for carries a point.

Differences:

- The official solution adds a "projector" derivation of e^{At} and a spectral-form route for B. I have no objection to their correctness. They are discussed in sections 3 and 4.
- I added the general-c weights (c₁ = 2c − 10, c₂ = 6 − c) and numerical checks. The official solution does not need them.

## 2. My grade

| Item | Steps | Points |
|---|---|---|
| 1 | exp-value 0.25, exp-rate 2, exp-backward 1.5, exp-sign 0.5, exp-reason 0.75 | 5 |
| 2 | sys-pure 0.75, sys-solution 3.5, sys-line 0.25, sys-steady 0.25, sys-decay 0.25 | 5 |
| 3 | mexp-derive 0.5, mexp-build 3.75 (including the evaluation), mexp-eigen 0.25, mexp-inverse 0.25, mexp-backward 0.25 | 5 |
| 4 | ode-system 0.5, ode-eigen 0.5, ode-solution 3.5, ode-backward 0.25, ode-reason 0.25 | 5 |

Total: **20/20**.

Two risks under a strict grader:

- **exp-value:** I wrote "y(0) = 3 − 1 = 2" without naming e⁰ = 1.
- **mexp-eigen:** my main reason for e^{At}(5,2) is the eigenvector argument. My extra direct check multiplies the matrix with the vector, which the task wording arguably forbids.

The worst case is about 19.5. A learner who followed the path and worked this way **passes**.

## 3. Fair grading

**(a) Other correct methods.** The rubric as written credits:

- columns by two initial value problems;
- eigenbasis or fundamental-solution derivations;
- scalar-ODE entry in item 4, if it is linked to the system;
- coefficient matrices in front of the exponentials;
- a direct check of the pure solution by vector equation.

Only the following correct approaches would lose points:

- An unexpanded product S·diag·S⁻¹ with concrete matrices, capped at 0.5 under mexp-build. This is consistent with the task text "Gib alle vier Einträge an".
- A learner who multiplies e^{At} by (5,2) as the only argument. The "forbidden" wording is unclear (finding below).

**(b) Small errors.** They are cheap:

- A slip costs at most 0.5, only once, and follow-on errors are free.
- The pass mark leaves a 3-point margin.
- A wrong S⁻¹ or a wrong eigenvector therefore does not sink a script.
- The big steps, though, have no stated internal split (finding below).

**(c) Omission.** No script that omits an indispensable performance entirely can pass: the ceilings are 16.5 and 16.75, all below 17. Each of the four goals has such a performance.

Two weaknesses remain:

- The four indispensable performances carry roughly 14 of the 20 points. The decisions that answer the block's big question (decay, steady state, same-line start) are only 0.25 each.
- The reverse questions after item 1 are also only 0.25 each.

A script can skip all of these and still get about 18.75.

## 4. Gaps again

- **S⁻¹ for 2×2:** this is now more serious than in my first answer. The official solution and the goal 3 example use det S and the inverse formula without teaching them. The prior goal on invertibility promises a "next goal" for computing inverses, but none is secured. The bridges are elimination column by column, or the task-allowed route through two initial value problems. I upgrade this from minor to **fix**, not blocking.
- **Reading B from e^{Bt}:** taught only by an example, and only for diagonalizable matrices. It stays minor.
- **"No other c":** dropped as a gap. Goal 2 states that the direction changes, and the rubric accepts the changing mode ratio.
- **New:** the official "projector" route uses oblique spectral projectors. The path teaches only orthogonal projection onto a line.

## 5. Cards

All five cards are mathematically correct and consistent with the goals.

- Card 3's wording "Grenzwert, sofern kein Anteil zu λ>0" is right.
- Card 5 is correct.
- The gap is coverage: the 2×2 test (trace < 0 and det > 0, trace alone insufficient) is the title point of goal 2's comic and is graded under sys-decay. No card carries it.

## Findings

- **fix** · task item 3 / mexp-eigen · The task says "Multipliziere e^{At} nicht mit einem Vektor" and then "Gib e^{At}(5,2) an und begründe". The rubric speaks of the "verbotene Ausmultiplizieren". It is unclear whether an extra check multiplication is allowed, so the same script can get 0 or 0.25. Reword the task and the step.
- **fix** · goal "Die Lösung mit dem Matrixexponential e^{At} schreiben" / mexp-build · The 2×2 inverse S⁻¹ is used silently in the example (det S, then S⁻¹) and in the official solution. No secured prior goal computes an inverse, although the invertibility goal promises one. State the 2×2 inverse rule in the goal, or name the bridge: solve Sx = e_j by elimination.
- **fix** · sys-solution · The 3.5 points bundle both weights, both components and the limit, with no internal split. A script with correct u(t) but no limit statement has an undetermined score. The long-term prediction is the block's big question, so give the limit its own points.
- **note** · general · The reverse and decision parts after item 1 (sys-line, sys-decay, sys-steady, mexp-backward, ode-backward) carry only 0.25 each, 1.25 in total. A learner who never does them still reaches 18.75. Every goal is still covered by an indispensable performance, but demand could be raised.
- **note** · mexp-derive / model solution item 3 · The alternative derivation via "Projektoren A+2I und −A−I" uses oblique spectral projectors that the path does not teach. It is optional, but it is presented as official. Either cut it or add it to goal 3.
- **note** · mexp-backward · B is read off as the derivative of e^{Bt} at t = 0, but goal 3 proves d/dt e^{At} = Ae^{At} only for diagonalizable A. B is not known to be diagonalizable, although its distinct exponents show it is. The goal's reverse example teaches the step, so this is a minor formal gap.
- **note** · exp-value (rubric layout) · The general rules on partial credit, the 0.5 cap and follow-on errors sit inside the text of `exp-value`. Move them to a general header.
- **note** · cards (card 3) · The 2×2 criterion "Spur < 0 und Det > 0, Spur allein genügt nicht" is taught, graded under sys-decay, and the subject of the comic, but no card carries it.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no divergence in content. That covered the following:
- the big question
- all four goal texts and their worked examples
- the goal images and idea comics (panels, core ideas, pilot's questions, answers on the page)
- the lecture segments and their timestamps
- the closing task and its practice links
- the model solution
- the 19 scoring steps and their points
- the pass mark
- the four indispensable performances and their partial points and ceilings
- the five cards

The numbers and formulas I recomputed (eigenvalues and eigenvectors, weights, $e^{At}$ entries, derivatives at $t=0$, steady states, the $k<-2/3$ condition and $k=-15$) agree in both editions and are internally consistent. The step points sum to 20 in both. The only differences I saw are wording and the Part III title, which is style, not content.

English edition: equivalent
