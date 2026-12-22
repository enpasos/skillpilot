# Reading of the path · $d\mathbf{u}/dt = A\mathbf{u}$ lösen

| | |
|---|---|
| Block | $d\mathbf{u}/dt = A\mathbf{u}$ lösen (`59134b59-0941-5d10-b1be-d343c6ba8b77`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:b7a132f88b8d09ab0c2a1d03527eaf34fd5d4192679836dd17cc559fbcf21a26` |
| priorKnowledgeSha256 | `sha256:fd61d19ea3fee2cdf5b39a98e7d1d1df830df82701d8ba845fe6fbd869b3c612` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 27, "Solving du/dt = Au"

## 1. The path

**Big question.** How can one predict whether a state grows, decays or stays? The block answers: split the state into eigen-directions, and read the answer from the signs of the eigenvalues.

**Goal 1: e^{λt} and its derivative.**
- *Teaches:* the rule d/dt e^{λt} = λe^{λt} (given without proof), linearity of the derivative, and the uniqueness of y = Ce^{λt} for y' = λy with y(0) = C. The sign of λ decides growth, constancy or decay.
- *Carrying examples:* 4e^{-3t}, 5e^{2t} − e^{-t} (y(0) = 4, rate 11), and the backward example "y(0) = 6, rate −2, so C = 6, λC = −2, λ = −1/3". Further examples are y(0) = 0 (zero function, λ unreadable), the condition for e^{(3−a)t}, and a shifted-time example.
- *Afterwards the learner can* compute y(0) and y'(0) for sums of exponentials. They can recover (C, λ) from the two measurements, and they know the case C = 0.
- *Example to general:* explicit. The general identities dy/dt = λy and y(0) = C come first, then instances.
- *Weak spots:* the time-shifted example (y(1), y'(1) leading to e^{-(t-1)/4}) needs a shift or chain-rule step that is only asserted. The task does not need it. Long-term behaviour is only stated for a single exponential, not for sums with mixed signs.

**Goal 2: solving du/dt = Au and long-term behaviour.**
- *Teaches:* the fixed-direction ansatz u = e^{λt}x solves the system iff Ax = λx. Superposition gives u = Σ c_i e^{λ_i t} x_i, with c = S⁻¹u(0). Uniqueness makes this the solution. Behaviour follows from the signs of the eigenvalues: all negative gives decay, one 0 and the rest negative gives a steady state, a positive one gives growth. For 2×2 with real eigenvalues, decay for every start means trace < 0 and det > 0, and trace alone is not enough.
- *Carrying examples:* A = [[2,1],[−12,−5]] is solved completely and checked in the first equation. Further matrices cover the steady state, the trace trap, and a backward question (rows (1,2),(2,1), start (s,2)): stays on a line iff s = ±2, and decays iff s = −2.
- *Afterwards the learner can* solve a diagonalizable 2×2 system and state the limit. They can find the starts that stay on a line, and they can run the trace/det test.
- *Example to general:* explicit and well made, with the general method first and then a worked instance.
- *Weak spots:* the goal is overloaded. It bundles solving, stability, complex remarks, a comparison with powers, and backward questions. The "stays on a line" argument is given only in words. A full check "for all t" is shown only for one of the two equations.

**Goal 3: e^{At}.**
- *Teaches:* the substitution u = Sv decouples the system, so e^{At} = Se^{Λt}S⁻¹ and u(t) = e^{At}u(0).
- *Properties covered:* e^{A·0} = I, d/dt e^{At} = Ae^{At}, and e^{At}x_i = e^{λ_i t}x_i. The eigenvalues e^{λ_i t} are never 0, so e^{At} is invertible with inverse e^{-At}. Never write e^{a_ij t} entrywise. A proposed X(t) can be checked by X(0) = I and X' = AX for all t, and checking at t = 0 only is not enough.
- *Carrying example:* the Goal-2 matrix, fully computed, checked at t = 0 and by derivative, and applied to (3, −10). A backward example recovers A from the derivative at 0. A second construction goes column by column from two starts.
- *Example to general:* explicit.
- *Order:* it pays off to follow Goal 2 directly, since it reuses the same A.

**Goal 4: y'' + by' + ky = 0.**
- *Teaches:* with u = (y', y) the equation becomes u' = [[−b,−k],[1,0]]u. The characteristic polynomial λ² + bλ + k coincides with the condition for y = e^{λt}. (λ, 1) is an eigenvector. The solution is y = c₁e^{λ₁t} + c₂e^{λ₂t}, with the c's from y(0) and y'(0).
- *Carrying examples:* y'' − 8y' + 15y = 0, the reverse construction from the roots, an eigendirection fixing k, and "only the decaying motion needs a = 0, so y'(0) = −6".
- *Example to general:* explicit. The "why exactly the roots" argument (e^{λt} ≠ 0) is spelled out.
- *Order:* Goal 4 depends only on Goal 2, not on Goal 3. The order is harmless and matches the task.

**Overall order.** Scalar, then system, then matrix packaging, then higher-order reduction. This is sensible. The listed prior knowledge covers eigenvalues, diagonalization, determinants, inverses and subspaces. It contains no goal on matrix powers or difference equations, yet several texts compare with λ^k (see Gaps).

---

## 2. My solution of the closing task

### Item 1

f_s(t) = −3e^{−3t} − s e^{3t}.
- f_s(0) = −3 − s.
- f_s'(t) = 9e^{−3t} − 3s e^{3t}.
- f_s'(0) = 9 − 3s.

For g = Ce^{λt}, g(0) = C and g'(0) = λC. Matching requires C = −3 − s and λ(−3 − s) = 9 − 3s.

- **s ≠ −3:** exactly one pair, C = −(s+3) and λ = 3(s−3)/(s+3).
- **s = −3:** C = 0 forces g'(0) = 0, but f'(0) = 18. No pair exists, so only for s = −3 are the two measurements distinguishing.

For s ≠ −3 a matching g always exists. For s ≠ 0, f_s is not itself of the form g. For s = 0 it is, with C = −3 and λ = −3.

**s = 1:** f(0) = −4 and f'(0) = 6. This gives C = −4, λ = −3/2, and g(t) = −4e^{−3t/2}.

**Decay.**
- f_s → 0 iff s = 0. For s ≠ 0, the term −s e^{3t} is unbounded and the other term decays.
- For s ≠ −3, C ≠ 0, so g → 0 iff λ < 0, i.e. −3 < s < 3. At s = 3, λ = 0 and g ≡ −6.
- Both decay only for s = 0.

**Do the two measurements decide decay?** No. For s = 1 the data (−4, 6) fit the decaying g and the diverging f₁ = −3e^{−3t} − e^{3t}. The same disagreement holds for every s in (−3,3) \ {0}.

**Both measurements zero:** C = 0 and λ arbitrary. g ≡ 0 for every λ, and λ cannot be determined.

### Item 2

A = [[4,−15],[2,−7]]. Trace = −3, det = −28 + 30 = 2, so λ² + 3λ + 2 = 0, giving λ = −1 and −2.
- λ = −1: x₁ = (3,1). A(3,1) = (−3,−1) ✓.
- λ = −2: x₂ = (5,2). A(5,2) = (−10,−4) ✓.

Start: (4,1) = c₁(3,1) + c₂(5,2). From 3c₁ + 5c₂ = 4 and c₁ + 2c₂ = 1 we get c₂ = −1 and c₁ = 3. Check: (9−5, 3−2) = (4,1) ✓.

u(t) = 3e^{−t}(3,1) − e^{−2t}(5,2), so u₁ = 9e^{−t} − 5e^{−2t} and u₂ = 3e^{−t} − 2e^{−2t}. The limit is (0,0), since both eigenvalues are negative.

Check:
- u₁' = −9e^{−t} + 10e^{−2t}, and 4u₁ − 15u₂ = 36e^{−t} − 20e^{−2t} − 45e^{−t} + 30e^{−2t} = −9e^{−t} + 10e^{−2t} ✓.
- u₂' = −3e^{−t} + 4e^{−2t}, and 2u₁ − 7u₂ = 18e^{−t} − 10e^{−2t} − 21e^{−t} + 14e^{−2t} = −3e^{−t} + 4e^{−2t} ✓.

**Starts (c,2) staying on a line.** Write (c,2) = c₁(3,1) + c₂(5,2). The second component gives c₁ = 2 − 2c₂, and the first gives c₂ = 6 − c and c₁ = 2c − 10. The solution is u = c₁e^{−t}x₁ + c₂e^{−2t}x₂. If both c₁, c₂ ≠ 0, then the coordinate ratio in the independent eigenbasis is proportional to e^{t}, which is not constant, so the direction changes. Hence the solution stays on a line iff c₁ = 0 or c₂ = 0.
- c₂ = 0 gives c = 6, start (6,2) = 2(3,1).
- c₁ = 0 gives c = 5, start (5,2).

These are all cases, since c₁ and c₂ are uniquely determined by c.

**Pure solution, checked directly.** Take u = e^{−t}(3,1) with start (3,1). Then u₁' = −3e^{−t} = 4·3e^{−t} − 15e^{−t} ✓, and u₂' = −e^{−t} = 6e^{−t} − 7e^{−t} ✓.

**M = [[k,4],[1,−6]].** Trace = k − 6, det = −6k − 4. Discriminant: (k−6)² + 4(6k+4) = (k+6)² + 16 > 0, so the eigenvalues are always real and distinct. Both are negative iff k − 6 < 0 and −6k − 4 > 0, i.e. **k < −2/3**.

**Boundary k = −2/3.** M = [[−2/3,4],[1,−6]], with trace −20/3 and det 0, so λ = 0 and −20/3.
- λ = 0: x = (6,1). Check: −4 + 4 = 0 and 6 − 6 = 0 ✓.
- λ = −20/3: x = (2,−3). M(2,−3) = (−40/3, 20) = −(20/3)(2,−3) ✓.
- Start (10,5) = 2(6,1) − (2,−3). Check: (12−2, 2+3) ✓.

So u(t) = 2(6,1) − e^{−20t/3}(2,−3), and the limit is **(12, 2)**.

### Item 3

S = [[3,5],[1,2]] with det 1 and S⁻¹ = [[2,−5],[−1,3]]. Check: S⁻¹S = I ✓. Λ = diag(−1,−2).

**e^{At} = Se^{Λt}S⁻¹:**

e^{At} = [[6e^{−t} − 5e^{−2t}, −15e^{−t} + 15e^{−2t}], [2e^{−t} − 2e^{−2t}, −5e^{−t} + 6e^{−2t}]]

Equivalently e^{At} = e^{−t}[[6,−15],[2,−5]] + e^{−2t}[[−5,15],[−2,6]]. The two coefficient matrices sum to I.

Checks:
- t = 0 gives I.
- The derivative at 0 gives [[−6+10, 15−30],[−2+4, 5−12]] = A ✓.
- e^{At}(4,1) = (9e^{−t} − 5e^{−2t}, 3e^{−t} − 2e^{−2t}), which matches Item 2 ✓.

**Why it holds for every start.** Put u = Sv. Then v' = Λv, so v = e^{Λt}v(0), and u = Se^{Λt}S⁻¹u(0) for any u(0). Equivalently, column j solves the system for start e_j, and everything else is a linear combination of these solutions. Uniqueness then holds.

**At e^t = 2.** Here e^{−t} = 1/2 and e^{−2t} = 1/4, giving [[7/4, −15/4],[1/2, −1]].
- Trace = 3/4 = 1/2 + 1/4 ✓.
- Det = −7/4 + 15/8 = 1/8 = (1/2)(1/4) ✓.

**Eigenvector for the left eigenvalue −2:** v = (5,2). Then e^{At}v = Se^{Λt}S⁻¹Se₂ = e^{−2t}Se₂ = **e^{−2t}(5,2)**. Check by multiplying: first row 30e^{−t} − 25e^{−2t} − 30e^{−t} + 30e^{−2t} = 5e^{−2t}, second row 10e^{−t} − 10e^{−2t} − 10e^{−t} + 12e^{−2t} = 2e^{−2t} ✓.

**Inverse.** (e^{At})⁻¹ = e^{−At} = Se^{−Λt}S⁻¹, because e^{λt}e^{−λt} = 1. Explicitly, e^{−At} = [[6e^{t} − 5e^{2t}, −15e^{t} + 15e^{2t}], [2e^{t} − 2e^{2t}, −5e^{t} + 6e^{2t}]]. It exists for every t because the eigenvalues e^{λ_i t} are positive, hence nonzero. Check at e^t = 2: [[−8,30],[−4,14]] times the matrix above gives I ✓.

**Y(t) problem.** The requirement is T·Y(0) = Y(t).
- If Y(0) is invertible (the two starts are linearly independent), then **T = Y(t)Y(0)⁻¹** is the unique solution.
- If Y(0) is singular, there is y ≠ 0 with yᵀY(0) = 0 (left null space, dimension ≥ 1). Then T + wyᵀ also satisfies the equation for every w, so T is not determined.
- In the singular case, if Y(0) ≠ 0 then T is fixed only on the line spanned by the columns, and if Y(0) = 0 then T is arbitrary.

**B.** The derivative at 0 of the entries gives B = [[4,1],[−20,−5]]. This is valid because B is diagonalizable, so the derivative of e^{Bt} at 0 is B.
- Check: e^{B·0} = I ✓.
- Trace = −1, det = −20 + 20 = 0, so λ² + λ = 0 and the **eigenvalues are 0 and −1**.
- Cross-check: eigenvectors (1,−4) and (1,−5), S = [[1,1],[−4,−5]], S⁻¹ = [[5,1],[−4,−1]], and Se^{Λt}S⁻¹ reproduces the given matrix ✓. The trace of e^{Bt} is 1 + e^{−t} ✓.

### Item 4

y'' + y' − 30y = 0. With u = (y', y), b = 1 and k = −30.
- The system matrix is [[−1,30],[1,0]] and u(0) = (−17,1).
- λ² + λ − 30 = (λ+6)(λ−5), so λ = 5 and −6, with eigenvectors (5,1) and (−6,1).
- Check: A(5,1) = (25,5) ✓ and A(−6,1) = (36,−6) ✓.

Weights: c₁ + c₂ = 1 and 5c₁ − 6c₂ = −17, giving c₂ = 2 and c₁ = −1.

u(t) = −e^{5t}(5,1) + 2e^{−6t}(−6,1), so **y = −e^{5t} + 2e^{−6t}** and **y' = −5e^{5t} − 12e^{−6t}**.

Check: y(0) = 1 and y'(0) = −17. Also y'' = −25e^{5t} + 72e^{−6t}, and −y' + 30y = 5e^{5t} + 12e^{−6t} − 30e^{5t} + 60e^{−6t} = −25e^{5t} + 72e^{−6t} ✓.

**Decay.** With data (p,q) = (y'(0), y(0)):
- c₁ = (p + 6q)/11 and c₂ = (5q − p)/11.
- y = c₁e^{5t} + c₂e^{−6t} = e^{5t}(c₁ + c₂e^{−11t}).
- y → 0 iff c₁ = 0, i.e. **y'(0) = −6y(0)**. Otherwise |y| → ∞.
- Every (p,q) has a unique c₁, so this is the whole set. It is the line spanned by (−6,1).

**y'' + 2y' + ky = 0.** The matrix is [[−2,−k],[1,0]]. For (3,1) the second row gives λ = 3, and the first row gives −6 − k = 9, so **k = −15**. The other root follows from λ² + 2λ − 15 = (λ+5)(λ−3), so λ = −5, with eigenvector (−5,1) and the solution **y = e^{−5t}** (u = e^{−5t}(−5,1)). Check: 25 − 10 − 15 = 0 ✓.

**General case.** The matrix is [[−b,−k],[1,0]], and det[[−b−λ,−k],[1,−λ]] = λ² + bλ + k. For y = e^{λt}, y' = λe^{λt} and y'' = λ²e^{λt}, so y'' + by' + ky = (λ² + bλ + k)e^{λt}. Since e^{λt} > 0 for all t, this vanishes for all t iff λ² + bλ + k = 0. So the real roots are exactly the real λ for which e^{λt} solves the equation.

---

## 3. Gaps

I find no blocking gaps. The following are minor.

1. **Item 1, case s = −3.** The path teaches that y(0) = 0 gives the zero function and that λC equals the rate. The explicit conclusion "C = 0 cannot produce a nonzero rate, so no g matches" must be drawn by the learner. *Minor.*
2. **Items 1 and 4, long-term behaviour of sums with mixed signs** (f_s, and y = c₁e^{5t} + c₂e^{−6t}). Goal 1 states limits only for a single exponential. Goal 2 handles components only for the eigen-expansion of a vector. A school-level limit argument is needed ("decaying term plus unbounded term"). *Minor.*
3. **Item 1, wording.** "Unterscheiden" is ambiguous between the level of the two measurements and the level of whole functions (at s = 0, f_s itself has the form g). This is a task-wording issue, not missing knowledge. I solved it at the level of the measurements.
4. **Item 2, "why all possibilities are covered".** The direction-change argument is given only in words and in one backward example. The rigorous step is left to the learner: with both coordinates in an independent basis nonzero, the ratio is proportional to e^{(λ₁−λ₂)t} and so not constant, which rules out a fixed line. *Minor.*
5. **Item 2, parameter k.** The trace/det criterion is stated for real eigenvalues. Showing reality for all k needs a discriminant of the form (k+6)² + 16. The tools exist in the prior knowledge (quadratic completion, discriminant), but no worked example with a parameter family is given. *Minor.*
6. **Item 3, the Y(t) item.** Uniqueness and non-uniqueness of a matrix fixed by two input/output pairs is not taught in this block. Goal 3 contains only the mapping of starts to e^{At}-values and the column paragraph. The learner must combine "matrix equation with an inverse" and "singular matrices have a nonzero left null space", both from the prior knowledge. The "only if" direction needs a second constructed T, which is the least-supported demand of the task. *Minor.*
7. **Non-load-bearing, not needed for the task.** Several texts compare with λ^k and |λ| < 1:
   - the Goal-1 comic stumbling block;
   - Goal 2 ("Bei Potenzen gilt eine andere Regel");
   - Goal 3 ("A^k = SΛ^kS⁻¹");
   - Goal 4 (the recursion y_{k+2} = …).

   No listed prior-knowledge goal develops matrix powers or difference equations. Goal 2 itself says the comparison is possible "sobald man diese behandelt hat". The Goal-1 comic's central question presupposes this unlisted knowledge, but the closing task does not. *Minor.*
8. **Goal 1, shifted-time example** (y(1), y'(1), giving e^{−(t−1)/4}). The shift is stated, not derived, and the uniqueness theorem is stated only for the start at t = 0. The task does not use this. *Minor.*

Checked and found available: the S⁻¹ computation (Gauss–Jordan), e^{−t} = 1/e^{t} (from e^a e^b = e^{a+b} and e^0 = 1), and the rank-one coefficient matrices (columns times rows). The arithmetic of all worked examples in the goal texts and comics checked out.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 27, "Solving du/dt = Au": part B check

## 1. Comparison with the official solution

I re-derived every official value and found no mathematical error in the official solution or the rubric. All the data in the goal texts, comics and examples also check out.

- **Item 1:**
  - Official and mine agree on f_s(0) = −3−s, f_s'(t) = 9e^{−3t} − 3se^{3t} and f_s'(0) = 9−3s.
  - They agree on C = −(s+3) and λ = 3(s−3)/(s+3), and on s = −3 as the only unmatchable value.
  - For s = 1 both give (−4, 6) and (C, λ) = (−4, −3/2).
  - f_s decays only for s = 0, and the matching g decays exactly for −3 < s < 3. Both state that equal measurements do not fix decay.
  - Both treat two zero measurements as C = 0 with λ free.
- **Item 2:**
  - Both give A = [[4,−15],[2,−7]], eigenvalues −1 and −2, and eigenvectors (3,1) and (5,2).
  - Weights are 3 and −1, so u = (9e^{−t} − 5e^{−2t}, 3e^{−t} − 2e^{−2t}), and the limit is 0.
  - Staying on a line happens exactly for c = 5 and c = 6. The official argument is a ratio (b/a)e^{−t}; mine is the reciprocal ratio, which is equivalent. A(c,2) ∥ (c,2) gives −2(c−5)(c−6), which agrees.
  - The discriminant is (k+6)²+16 > 0, and decay holds exactly for k < −2/3.
  - At the boundary the eigenvalues are 0 and −20/3, and the limit is (12, 2). My eigenvector (2,−3) is the negative of the official (−2,3), so it is equivalent.
- **Item 3:**
  - Both give S = [[3,5],[1,2]], S⁻¹ = [[2,−5],[−1,3]] and identical e^{At}. At e^t = 2 the matrix is ¼[[7,−15],[2,−4]].
  - e^{At}(5,2) = e^{−2t}(5,2). The inverse e^{−At} is identical in both, with entries 6e^t − 5e^{2t} etc.
  - T = Y(t)Y(0)⁻¹ exactly when Y(0) is invertible. The non-uniqueness argument is the same: add a matrix whose only nonzero row is a left null vector r.
  - B = [[4,1],[−20,−5]] with eigenvalues 0 and −1.
- **Item 4:**
  - Both give the matrix [[−1,30],[1,0]], u(0) = (−17,1), eigenvalues 5 and −6, weights −1 and 2, y = −e^{5t} + 2e^{−6t} and y' = −5e^{5t} − 12e^{−6t}.
  - Decay holds exactly on y'(0) = −6y(0), with c₁ = (p+6q)/11.
  - k = −15, the other eigenvector is (−5,1), and the characteristic polynomial is λ²+bλ+k.
- **Rubric consistency:**
  - The step points sum to 4.5 + 5.0 + 5.25 + 5.25 = 20.
  - The text of every task item maps onto a step. No asked result is unscored (D).
  - The `exp-backward` split 0.5+0.75+0.25+0.25+0.5+0.25 = 2.5 is internally consistent, and so is the `exp-rate` split 0.5+0.5+0.25 = 1.25.

## 2. My grade with the rubric

| Step | Earned | Note |
|---|---|---|
| `exp-value` | 0.25 | |
| `exp-rate` | 1.25 | |
| `exp-backward` | 2.5 | C, equation, λ formula, s = 1 pair, s = −3 exclusion, −3 < s < 3 and "No" |
| `exp-sign` | 0.25 | |
| `exp-reason` | 0.25 | |
| **Item 1** | **4.5** | |
| `sys-pure` | 0.25 | |
| `sys-solution` | 2.25 | weights, components, limit 0, both equations checked |
| `sys-line` | 1.5 | c = 5, 6, with the exclusion argument |
| `sys-steady` | 0.5 | |
| `sys-decay` | 0.5 | |
| **Item 2** | **5.0** | |
| `mexp-derive` | 0.5 | |
| `mexp-build` | 3.75 | |
| `mexp-eigen` | 0.25 | |
| `mexp-inverse` | 0.25 | |
| `mexp-backward` | 0.5 | |
| **Item 3** | **5.25** | |
| `ode-system` | 0.5 | |
| `ode-eigen` | 0.5 | |
| `ode-solution` | 3.5 | |
| `ode-backward` | 0.5 | |
| `ode-reason` | 0.25 | |
| **Item 4** | **5.25** | |

**Total: 20 of 20.** A learner who followed the path and worked as I did passes. All intermediate claims in my first answer are mathematically correct.

## 3. Fair grading

**(a) Alternative methods.** The rubric states them explicitly, and I tested each reading against the step text.

- **Item 1:** λ = f'(0)/f(0) is accepted ("direkte Rechnung"). Guess-and-verify counts equally.
- **Item 2:**
  - Guess-and-verify for all t is accepted.
  - A solution via e^{At}(4,1) is accepted ("Beleg darf in Teil 3 stehen").
  - Au(0) ∥ u(0) and (c−5)(c−6) = 0 count for `sys-line`.
  - Explicit eigenvalues instead of trace/det count for `sys-decay`.
  - The conservation law 3u₁+2u₂ = 40 counts for `sys-steady`.
- **Item 3:** Columns from two starts, two coefficient matrices (e^{−t}P + e^{−2t}Q), and the X(0) = I, X' = AX check all count in full.
- **Item 4:** A scalar start (with the system link shown) and other state coordinates (y, y') are accepted.

I found no taught route that a grader following the step texts must penalize. Two soft spots are listed in the findings (`exp-rate` wording, `mexp-inverse` silence).

**(b) Small slips.**

- Every cap states that small errors and their correct follow-ons do not trigger it. Each step carries its own error cost of at most 0.5.
- The only judgment call is the clause "nicht wesentlich vereinfacht". The wording resolves it in the probe below. It does not change pass/fail anywhere.

**(c) Indispensable performances.** All four ceilings check out arithmetically. Every goal has a performance whose omission fails. No script can pass without an indispensable performance.

### Performance 1: `exponential-rate-and-backward`

- **Counterexample script.**
  - It writes f_s(0) = −3−s.
  - It gives bare correct answers: only s = −3 is distinguishable, the pair (−(3+s), 3(s−3)/(s+3)), the s = 1 pair (−4, −3/2) with measurements −4 and 6, the −3 < s < 3 condition, and the zero-measurement case.
  - It gives a reason for "f_s decays only for s = 0" and for "C = 0, λ free". It has no f_s'(t) and no equation (−3−s)λ = 9−3s.
  - Ledger: `exp-value` 0.25, `exp-rate` 0, `exp-backward` 0.25 (cap: only C = −4 from the initial value is earned work), `exp-sign` 0.25, `exp-reason` 0.25. Item 1 totals 1.0.
  - Items 2–4 total 5.0 + 5.25 + 5.25 = 15.5, so the total is 16.5.
  - This equals the declared ceiling and is below 17. The cited partial evidence (C from f(0)) does not contain the core.
- **Different valid route.** Guess g = −(3+s)e^{λt} and verify value and rate. This earns the full 4.5, so 20.
- **Slip with consequences.** The script writes f_s'(0) = 9+3s.
  - `exp-rate` loses 0.25.
  - Then λ = −3 for every s ≠ −3, and the s = −3 contradiction disappears. This is a simplification of later work (the single slip changes the structure), not a pure propagation.
  - Follow-on losses: λ formula 0.25, s = 1 pair 0.25, exclusion 0.5, decay range 0.25. `exp-backward` drops from 2.5 to 1.25, and the total is 18.5.
  - A lenient grader would give 19.75. Both pass.

### Performance 2: `system-solution-from-start`

- **Counterexample script.**
  - It does not solve (4,1) or the (c,2) question.
  - It supplies `sys-pure`, `sys-steady` and `sys-decay` in full. As partial work it writes the two weight equations and the single eigenline (6,2) = 2(3,1).
  - Ledger: `sys-pure` 0.25, `sys-solution` 0.25, `sys-line` 0.25 (cap of 0.5 together), `sys-steady` 0.5, `sys-decay` 0.5. Item 2 totals 1.75.
  - Items 1, 3 and 4 total 4.5 + 5.25 + 5.25 = 15.0, so the total is 16.75. This equals the declared ceiling and is below 17.
- **Transfer check.** A script that multiplies a derived e^{At} (Item 3) with (4,1) has shown the core by another valid route. That is not an omission. The joint cap still blocks it if the line argument is missing.
- **Different valid route.** Guess-and-verify for all t, plus the determinant condition −2(c−5)(c−6) = 0. This earns 2.25 + 1.5, so 20.
- **Slip.** The script writes c₂ = +1 with c₁ = 3. This is one slip, propagated correctly; the limit 0 is still right. `sys-solution` loses 0.5, so the total is 19.5.

### Performance 3: `matrix-exponential-entries`

- **Counterexample script.**
  - It writes e^{At} = S·diag(e^{−t}, e^{−2t})·S⁻¹ with numeric S and S⁻¹, unevaluated, and does the e^t = 2 sample numerically.
  - Ledger: `mexp-build` 0.5 (cap; the sample sits inside it), `mexp-derive` 0.5, `mexp-eigen` 0.25, `mexp-inverse` 0.25 (factor form), `mexp-backward` 0.5. Item 3 totals 2.0.
  - Items 1, 2 and 4 total 4.5 + 5.0 + 5.25 = 14.75, so the total is 16.75. This equals the declared ceiling and is below 17.
- **Different valid route.** Columns from the two starts, or a verified X(0) = I, X' = AX candidate, earn 3.5 + 0.25. Total 20.
- **Slip.** The script writes S⁻¹ = [[2,5],[−1,3]].
  - `mexp-build` loses 0.5.
  - The e^t = 2 evaluation of the wrong matrix keeps its 0.25 as a follow-on, and the other steps are independent. Total 19.5.
- **Persistent misconception.** Writing the entries as e^{a_ij t} gives `mexp-build` 0 and about 16.25, a fail.

### Performance 4: `second-order-through-system`

- **Counterexample script.**
  - It supplies the matrix, the eigenpairs, the decay set via c₁ = (p+6q)/11, k = −15 and the λ²+bλ+k argument. It never substitutes (−17, 1).
  - It writes the general weight equations c₁+c₂ = q and 5c₁−6c₂ = p.
  - Ledger: `ode-system` 0.5, `ode-eigen` 0.5, `ode-solution` 0.25, `ode-backward` 0.5, `ode-reason` 0.25. Item 4 totals 2.0.
  - Items 1–3 total 14.75, so the total is 16.75. This equals the declared ceiling and is below 17.
- **Competing readings.** A lenient grader could give 3.5 for general weights ("Gewichte dürfen im Ergebnis stecken"). The wording "des konkreten Systems" and the task's "Setze beide Anfangswerte ein" decide for 0.25.
- **Different valid route.** A scalar solve with y' computed and the matrix stated gets full credit. See the finding on `ode-solution`.
- **Slip.** The script writes c₂ = −2 after correct equations, with y and y' consistent with it. `ode-solution` loses 0.5, so the total is 19.5.

## 4. Gaps revised after part B

- The official solution and rubric use nothing outside what the path teaches or what the prior knowledge lists.
  - Inverse, left null vector, completing the square, uniqueness and the "e^{At}v" eigen property are all available.
  - The alternatives (conservation law, A(c,2) ∥ (c,2), P/Q projectors) are offered only as extra routes.
- Resolved and no longer gaps:
  - my gap 1 (s = −3);
  - my gap 2 (mixed-sign limits, baseline school mathematics);
  - my gap 4 (the line argument, which the official solution makes with the taught ratio);
  - my gap 5 (the discriminant, where the rubric demands the check and the tool is in the prior knowledge).
- Retained as minor: the Y(t) item, the shifted-time example in Goal 1 (unused by the task), and the comparisons with powers and recursions (λ^k, y_{k+2}). No prior goal covers difference equations.
- My gap 3, the "unterscheiden" wording, is now a finding.

## 5. Cards

- The five cards are mathematically correct and consistent with the goal texts.
- No card needs additional goals, and the block has no "Additional prior knowledge for the closing task only" section, so no card is shown early.
- The cards omit the trace-negative-and-determinant-positive test, although the task tests it in `sys-decay`. This is covered in the findings as a note.

## Findings

- **listed (E)** · scoring step `exp-rate` · A script with only a bare f_s'(0) = 9−3s and no f_s'(t) leaves "mindestens bei null erkennbar" open. If both terms are recognizable the script scores about 19.0. If not, the cap on `exp-rate` and `exp-backward` applies and it scores 16.5. · Reason for the label: the task explicitly demands f_s'(t), so a careful learner supplies it and is not misled.
- **listed (E)** · scoring step `mexp-inverse` · The step text omits the task's "ohne e^{At} selbst zu invertieren". A direct adjugate inversion with det = e^{−3t} ≠ 0 could be awarded 0.25, whereas `mexp-eigen` explicitly excludes multiplying out. · Reason for the label: at most 0.25 is at stake, and a careful grader reading the task would deny it.
- **listed (E)** · scoring step `ode-solution` · "Systembezug durch die Zustandsmatrix" lets a script that states the matrix but solves purely scalar earn the full 3.5. The task asks to show the link to the system. · Reason for the label: the goal's system skills are scored separately (`ode-system`, `ode-eigen`, `ode-backward`, `ode-reason`), and the task allows a scalar start, so no wrong result follows.
- **listed (F)** · task item 1 · "unterscheiden" is not defined. At s = 0, f_s itself has the form g. · Reason for the label: "damit" ties it to the two measurements, and the next sentence demands pairs for each s, so the answer "only s = −3" is reached.
- **note** · general · The joint caps on `sys-solution`/`sys-line` and on `ode-solution` make a trivial omission fatal. Forgetting to state the limit, the exclusion statement or y'(t) caps a whole fully solved performance at 0.5 or 0.25, giving 16.75, a fail. Citing the taught "iff eigenspace" criterion already satisfies the line step. · Reason for the label: this is a points-distribution matter. The caps are explicit and the task demands each element.
- **note** · general · Every reverse-direction question of goals 3 and 4 can be skipped for 1.75 points, giving 18.25, a pass (`mexp-backward`, the Y(t) half of `mexp-derive`, `ode-backward`, the start set in `ode-eigen`, `ode-reason`). The catalog says "jeweils auch die umgekehrte Fragestellung". · Reason for the label: points distribution, since no ceiling claim is violated.
- **note** · step `mexp-derive` · The decoupling argument and the "Leite her" demand carry only 0.25. A script that quotes e^{At} = Se^{Λt}S⁻¹ and multiplies out loses only that 0.25. · Reason for the label: weighting of the explanatory half of the goal.
- **note** · task item 3 (Y(t) item) · Uniqueness of T is not taught as such. It is assembled from the inverse and the left null space in the prior knowledge, which is sufficient. · Reason for the label: walkable with the listed prior knowledge, so a remark only.
- **note** · goal “Die Exponentialfunktion e^{λt} und ihre Ableitung verwenden” (shifted-time example) · y(1), y'(1) leading to e^{−(t−1)/4} extends the uniqueness statement, which is given only for the start at t = 0. The task does not use it. · Reason for the label: it is outside the closing task.
- **note** · goals 1, 2 and 4 (comic stumbling block of Goal 1; Goal 2 sentence on powers; Goal 4 recursion and 5^k, 3^k remarks) · These comparisons use matrix powers and difference equations. No listed prior goal develops them, and Goal 2 itself says the comparison is possible "sobald man diese behandelt hat". · Reason for the label: non-load-bearing for the task and the path.
- **note** · card “Reelle Eigenwerte … abklingen … stationären Zustand” · It omits the trace-negative-and-determinant-positive test and the warning that the trace alone is insufficient. This is a central stumbling block of Goal 2 that `sys-decay` tests. · Reason for the label: coverage wish, as the card is not wrong.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared the two editions item by item and recomputed every number, formula and sign myself. The audit is grouped by part, with a concrete check for each partial-credit ceiling.

## Goals (Part A)

**Goal 1 (exponential).**
- The worked examples agree in both editions: y(0)=4 with rate −12; 5e^{2t}−e^{−t} with y(0)=4 and rate 11; backward λ=−1/3; e^{(3−a)t} for a>3.
- The later-time measurement is the same: y(1)=−8, y'(1)=2 gives λ=−1/4, since 2=λ(−8).
- The hours/minutes conversion e^{−s/240} agrees.
- The image tangent slope −12 meets the axis at t=1/3 in both.
- Comic numbers match: y(0)=7, y'(0)=1 for 2e^{3t}+5e^{−t}; −6 and +3 give λ=−1/2; quick check y(0)=6, y'(0)=−10, λ=−1/2, a>4.

**Goal 2 (system).**
- The example matrix has trace −3 and det 2, so the eigenvalues are −1 and −2. A(1,−3)=(−1,3) and A(1,−4)=(−2,8).
- The weights are c₁=2, c₂=1, and u₁, u₂ agree in both.
- The variants agree: (3,1;−12,−4) has steady state (2,−6); (5,3;−12,−8) has det −4 and eigenvalues 1 and −4.
- The B=(1,2;2,1) inverse question has eigenvalues 3 and −1, weights (s±2)/2, lines at s=±2, factor e^{4t}, and decay only at s=−2.
- Comic matrices all check: (−2,2;1,−3) with eigenvalues −1, −4; M₀ with steady state (4,2); H with det −4; B=(−1,3;1,−3) with c=(2,1) and limit (6,2).
- The long-run rules (trace<0 and det>0, power rule |λ|<1, −A, complex parts) and all six lecture time ranges are identical.

**Goal 3 (matrix exponential).**
- S, det S=−1 and S⁻¹ agree. All four entries of e^{At} recompute identically, and the rates at 0 are 2, 1, −12, −5.
- The backward matrix (−5,−2;15,6) has trace 1 and det 0 in both.
- The (v,w) construction gives rows ((1+2r)/3,(2−2r)/3) and ((1−r)/3,(2+r)/3), and r=1/4 gives (1/2,1/2),(1/4,3/4) in both.
- The X(0)=I, X'=AX remark agrees.
- Comic: e^{At} for A=(1,−4;2,−5), C=(2,−2;4,−4), and M=(−4,2;−12,6) with eigenvalues 0 and 2 all match.

**Goal 4 (second order).**
- The matrix is (−b,−k;1,0), and the root/eigenvector argument agrees.
- y''−8y'+15y gives c=(2,−1) and y=2e^{5t}−e^{3t}; the check 50e^{5t}−9e^{3t} agrees.
- The backward equation y''+2y'−8y agrees.
- The eigendirection case gives k=−12, roots 2 and −6, a=b=1/2, and a=0 with y'(0)=−6, in both.
- Comic: y''+5y'+6y gives 2e^{−2t}−e^{−3t}; k=−28 with eigenvalues 4 and −7; y''−y'−6y gives 3e^{3t}+2e^{−2t}.

**Prior knowledge.** I checked all 49 goal texts and the ID lists; the examples agree. Spot checks:
- LU entry −7 in E, and the U₁ rows.
- Rank-one k=−3.
- Big-formula det M=−126, and the cofactor family D_n=2^{n+1}−1.
- Eigen-example c∈{1,−2}, and b=3 giving second eigenvalue 1.
- H=5I+N with trace 10 and det 25.
- The diagonalization with swapped eigenvalues gives (−1,−1;12,6).

## Closing task and Part B

**Closing task.** All four items ask the same things in both editions, and the data agree (f_s, A, k-matrix, (10,5), e^{Bt}, y''+y'−30y, y''+2y'+ky). The error and cap wording is the same.

**Task item 1.**
- Both editions give f_s(0)=−3−s, f_s'(0)=9−3s and λ=3(s−3)/(s+3).
- s=−3 is excluded (value 0, rate 18), and s=1 gives −4, 6, C=−4, λ=−3/2.
- Decay of g holds for −3<s<3, and f_s decays only at s=0.

**Task item 2.**
- Eigenvalues are −1 and −2 with null directions (3,1) and (5,2); weights are 3 and −1.
- u₁=9e^{−t}−5e^{−2t} and u₂=3e^{−t}−2e^{−2t}; the line condition gives c=5 or 6.
- The discriminant is (k+6)²+16, giving k<−2/3; the boundary limit is (12,2), which agrees with the invariant 3u₁+2u₂=40.

**Task item 3.**
- e^{At} has entries 6e^{−t}−5e^{−2t} etc., and the value at e^t=2 is ¼(7,−15;2,−4).
- P and Q agree, and e^{At}(5,2)=e^{−2t}(5,2).
- T=Y(t)Y(0)⁻¹ exactly when det Y(0)≠0.
- B=(4,1;−20,−5) with eigenvalues 0 and −1.

**Task item 4.**
- The matrix is (−1,30;1,0) with u(0)=(−17,1); eigenvalues are 5 and −6; c=(−1,2).
- c₁=(p+6q)/11, k=−15, and the other eigenvalue is −5.

**Scoring.**
- The step points are identical and sum to 20 in both: 0.25+1.25+2.5+0.25+0.25+0.25+2.25+1.5+0.5+0.5+0.5+3.75+0.25+0.25+0.5+0.5+0.5+3.5+0.5+0.25=20. The pass mark is 17 in both.
- Sub-splits agree. exp-backward is 0.5+0.75+0.25+0.25+0.5+0.25=2.5, and mexp-build is 3.5+0.25.
- Group caps agree: exp-rate/exp-backward at 0.25 total, sys-solution/sys-line at 0.25 per step and 0.5 combined, mexp-build at 0.5, and ode-solution at 0.25.
- The omitted-performance ceilings agree: 20−3.75+0.25=16.5, 20−3.75+0.5=16.75, 20−3.75+0.5=16.75 and 20−3.5+0.25=16.75.
- Alternative-path rules agree: guessed solution plus verification, transition matrix X(t), the scalar route with the system link, and free normalization or order of eigenvectors.
- The treatment of a small slip (at most 0.5 in its own step, correct follow-through) and of a maintained conceptual error is identical.

**Cards.** All five cards agree. The only difference is "genau n" versus "n" independent eigenvectors on card 2, which is the same meaning, since n is the maximum.

**Practice links.** The MIT items are named by exam and number only, and the notes on the Problem Set 8 mismatch and on the other sections are the same.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:b7a132f88b8d09ab0c2a1d03527eaf34fd5d4192679836dd17cc559fbcf21a26`, priorKnowledgeSha256 `sha256:bad9739fae568a6d3e5598fbcd680ae6ee898d1beaf787835205d6670259c387`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
