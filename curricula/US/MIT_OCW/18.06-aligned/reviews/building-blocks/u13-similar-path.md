# Reading of the path · Ähnliche Matrizen und jordansche Normalform

| | |
|---|---|
| Block | Ähnliche Matrizen und jordansche Normalform (`37a275b6-7e31-5396-9e53-fe45ab88edc7`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:37feed550547189eaa18725bf28496ffaebc163aa834263956ca7e5820c490d6` |
| priorKnowledgeSha256 | `sha256:7ab9b1967b5b1e92f9c6cb8aeda260b7285c977e8ca60cba9957e8b7b4234450` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 31: Ähnliche Matrizen und jordansche Normalform

## 1. The path

**Big question.** Which matrices are linked by M⁻¹AM, and which one in each family is simplest? The two goals answer this in sequence. Goal 1 gives the relation and its invariants, and shows that the simplest member is Λ when there are enough eigenvectors. Goal 2 covers the missing case, where the simplest member is J.

**Goal 1: deciding similarity and linking matrices.**
- **What it teaches.**
  - The definition B = M⁻¹AM, symmetry and transitivity.
  - The check AM = MB plus det M ≠ 0, which avoids the inverse.
  - Eigenvector transfer: x ↦ M⁻¹x from A to B, and y ↦ My in the other direction.
  - Shared invariants: characteristic polynomial, eigenvalues with multiplicity, trace, determinant, rank, number of independent eigenvectors per eigenvalue, powers.
  - The exclusion rule: if any invariant differs, the matrices are not similar.
  - The positive criterion: the same n distinct eigenvalues imply similarity, with M = S_A S_B⁻¹.
  - A warning that equal eigenvalues alone are not enough, shown with 2I against J₂(2).
- **Carrying examples.**
  - A = [[6,−3],[3,−4]] with a given M. The learner computes B, compares trace and determinant, and transfers eigenvectors.
  - M is then rebuilt from the two eigenbases and checked column by column (M·S_B = S_A).
  - The "all possible M" example treats the entries of M as unknowns.
- **What the learner can do afterwards.**
  - Verify a proposed M.
  - Build M from two eigenbases.
  - Transport eigenvectors and eigenvalues without computing B.
  - Rule out similarity by an invariant.
  - Conclude similarity from equal distinct eigenvalues.
- **From example to method.** This is mostly explicit. The formula M = S_A S_B⁻¹, the ordering rule for eigenvectors and the column check are stated in general and then instantiated. Two things are not made explicit:
  - Solving a parameter problem ("for which c is C_c similar to P") is never demonstrated. The learner must combine trace and determinant (a prior goal) with the distinct-eigenvalue theorem.
  - No method for computing an inverse is given. M⁻¹ is simply provided, and "solve My = x" is offered as a substitute.

**Goal 2: Jordan form of small matrices.**
- **What it teaches.**
  - Jordan blocks Jₖ(λ), with rank k−1 after subtracting λI. Each block carries one eigenvector.
  - Number of blocks for λ = n − rank(A − λI). Sum of block sizes = algebraic multiplicity.
  - Similar matrices with real eigenvalues have the same Jordan matrix up to block order (Jordan's theorem, without proof).
  - For 2×2 and 3×3 matrices, eigenvalues plus ranks decide everything.
  - λI is similar only to itself. Every other 2×2 matrix with a double eigenvalue is similar to J₂(λ).
  - Construction of M for 2×2: N = A − λI, x₂ with Nx₂ ≠ 0, x₁ = Nx₂, M = [x₁ x₂].
  - The reverse direction, chain to matrix: C = S J S⁻¹ with det S = 1.
- **Carrying examples.**
  - A = [[9,−16],[1,1]]. The derivation of N² = 0 is fully general, and the example is worked through with the check AM = MJ₂(5).
  - K, a 3×3 matrix with triple eigenvalue and rank 1, which gives blocks 2+1. The contrast case of rank 2 giving J₃ is stated.
  - The chain example C = [[2,4],[−1,6]].
- **What the learner can do afterwards.**
  - Read off the Jordan matrix of a 2×2 or 3×3 matrix from ranks.
  - Decide similarity.
  - Construct M for a 2×2 matrix.
  - Build a matrix from a chain.
- **From example to method.** This is explicit and well supported for 2×2 (general derivation first, example second). For 3×3 it is a counting rule with one worked case. The only 3×3 example has a single triple eigenvalue, so the mixed case (a double eigenvalue plus a simple one) is left to the general statement of the theorem.

**Order.** Goal 1 before Goal 2 helps. Invariants and "equal eigenvalues are not enough" create the need for Jordan form, and the eigenvector count from Goal 1 is the key tool in Goal 2. I see nothing in the order that hurts. The distinct-eigenvalue part of the closing task (item 1) needs only Goal 1.

## 2. My solution of the closing task

### Item 1

**P ~ R.**
- P = [[1,−2],[10,10]] has trace 11 and det 10 + 20 = 30. So λ² − 11λ + 30 = (λ−5)(λ−6), with eigenvalues 5 and 6.
- R = [[6,5],[0,5]] is triangular, with eigenvalues 6 and 5. They are the same two distinct eigenvalues, so P and R are similar.

**Eigenvectors of P.**
- λ = 5: P − 5I = [[−4,−2],[10,5]] has null vector (1,−2). Check: P(1,−2) = (5,−10) ✓.
- λ = 6: P − 6I = [[−5,−2],[10,4]] has null vector (2,−5). Check: P(2,−5) = (12,−30) ✓.

**Eigenvectors of R.**
- λ = 6: (1,0).
- λ = 5: R − 5I = [[1,5],[0,0]] has null vector (5,−1). Check: R(5,−1) = (25,−5) ✓.

**The matrix M.** I write the eigenvalues in the order 6, 5.
- S_P = [(2,−5) | (1,−2)] and S_R = [(1,0) | (5,−1)], with M = S_P S_R⁻¹. The condition is M S_R = S_P, so:
  - M(1,0) = (2,−5) gives the first column of M.
  - M(5,−1) = (1,−2) gives 5·(2,−5) − m₂ = (1,−2), so m₂ = (9,−23).
- M = [[2,9],[−5,−23]], with det M = −46 + 45 = −1 ≠ 0.

**Check without an inverse (PM = MR).**
- PM has columns P(2,−5) = (12,−30) and P(9,−23) = (9+46, 90−230) = (55,−140).
- MR has columns M(6,0) = (12,−30) and M(5,5) = 5(2,−5) + 5(9,−23) = (55,−140).
- They agree, so R = M⁻¹PM.

**W⁻¹PW.**
- det W = 4 − 3 = 1, so W is invertible. The matrix W⁻¹PW is similar to P, so its eigenvalues are 5 and 6.
- Its eigenvectors are y = W⁻¹x, obtained by solving Wy = x.
  - For x = (1,−2): y = (2,1). Check: W(2,1) = (2−1, −6+4) = (1,−2) ✓.
  - For x = (2,−5): y = (3,1). Check: W(3,1) = (2,−5) ✓.
- So the pairs are 5 with (2,1) and 6 with (3,1).
- As a private check that the task did not require, W⁻¹PW = [[8,−6],[1,3]], and B(2,1) = (10,5) and B(3,1) = (18,6) ✓.

**T₁ and T₂.**
- T₁ = [[8,−2],[2,3]] has trace 11 and det 24 + 4 = 28 ≠ 30, so it is not similar to P.
- T₂ = [[8,6],[−1,3]] has trace 11 and det 24 + 6 = 30, so λ² − 11λ + 30 and its eigenvalues are 5 and 6. These are distinct, so T₂ is similar to P.

**C_c.**
- The trace is 11 for every c. The determinant is c(11−c) + 6.
- Setting 11c − c² + 6 = 30 gives c² − 11c + 24 = (c−3)(c−8) = 0, so **c = 3 or c = 8**. Check: 3·8 + 6 = 30 and 8·3 + 6 = 30 ✓.
- For any other c the determinant differs from 30, so C_c is not similar to P.
- For c = 3 or 8, both matrices have the two distinct eigenvalues 5 and 6.
  - Each therefore has two independent eigenvectors (eigenvectors for different eigenvalues are independent).
  - So each is diagonalizable to the same Λ = diag(5,6), and M = S_P S_C⁻¹ links them.
  - This is the reason for similarity, as opposed to merely sharing eigenvalues.
  - Equal eigenvalues would not suffice if an eigenvalue had too few eigenvectors, as with 2I against J₂(2). That cannot happen here.

### Item 2

**Eigenspace dimensions (the triple eigenvalue 5 is given).**
- K₁ − 5I = [[6,8,12],[0,0,0],[−3,−4,−6]]. Row 3 = −½·row 1, so the rank is 1.
  - There are 2 independent eigenvectors, so 2 blocks with sizes summing to 3, i.e. sizes 2 and 1.
  - J(K₁) = J₂(5) ⊕ J₁(5) = [[5,1,0],[0,5,0],[0,0,5]].
- K₂ − 5I = [[2,2,5],[−2,−2,−5],[0,0,0]]. Row 2 = −row 1, so the rank is 1.
  - Same result: J(K₂) = J₂(5) ⊕ J₁(5).
- K₃ − 5I = [[−1,1,0],[0,0,1],[1,−1,1]]. Row 3 = −row 1 + row 2, so the rank is 2.
  - There is 1 eigenvector, so one block of size 3: J(K₃) = J₃(5).

**Conclusions.**
- K₁ ~ K₂, because both have the same Jordan matrix up to block order.
- K₃ is similar to neither. K₃ − 5I has rank 2, while K₁ − 5I and K₂ − 5I have rank 1. Equivalently, K₃ has 1 independent eigenvector and the others have 2. This invariant of similar matrices differs.

**L_t.**
- L_t is triangular, so its eigenvalues are 6, 6, 1.
- L_t − 6I = [[0,t,1],[0,0,5],[0,0,−5]]:
  - t ≠ 0: rows (0,t,1) and (0,0,5) are independent (pivots in columns 2 and 3), so the rank is 2 and there is 1 eigenvector for 6.
  - t = 0: rows (0,0,1), (0,0,5), (0,0,−5) give rank 1, so there are 2 eigenvectors for 6.
- The simple eigenvalue 1 always gives one block of size 1.
- **L_t is diagonalizable exactly for t = 0.** For t ≠ 0 the Jordan matrix is J₂(6) ⊕ J₁(1) = [[6,1,0],[0,6,0],[0,0,1]].

**G = [[2,−1],[25,−8]].**
- The trace is −6 and det = −16 + 25 = 9, so λ² + 6λ + 9 = (λ+3)², with a double eigenvalue −3.
- N = G + 3I = [[5,−1],[25,−5]] has rank 1 (row 2 = 5·row 1) and N ≠ 0. So G ≠ −3I, there is one eigenvector, and **J = [[−3,1],[0,−3]]**.
- Take x₂ = (1,0). Then x₁ = Nx₂ = (5,25). Check: Nx₁ = (25−25, 125−125) = 0, so x₁ is an eigenvector.
- M = [[5,1],[25,0]].
- **Invertibility.** det M = 0 − 25 = −25 ≠ 0. Equivalently, x₁ is killed by N while x₂ is not, so they are independent.
- **Check without an inverse (GM = MJ), column by column.**
  - Gx₁ = (10−25, 125−200) = (−15,−75) = −3x₁ ✓.
  - Gx₂ = (2,25) and x₁ − 3x₂ = (5−3, 25) = (2,25) ✓.
  - These are exactly the two columns of MJ, so M⁻¹GM = J.

**A 2×2 matrix without a zero entry, similar to [[7,1],[0,7]].**
- Take N = [[p,q],[r,−p]] with p² + qr = 0, p = 2, q = 4, r = −1 (4 − 4 = 0).
- A = 7I + N = [[9,4],[−1,5]].
- Trace 14 and det 45 + 4 = 49, so λ² − 14λ + 49 = (λ−7)². The eigenvalue 7 is double.
- A − 7I = [[2,4],[−1,−2]] is nonzero with rank 1. So A ≠ 7I, there is one eigenvector, and A is similar to J₂(7).
- Explicit M: x₂ = (1,0), x₁ = Nx₂ = (2,−1), M = [[2,1],[−1,0]], det M = 1.
  - A x₁ = (14,−7) = 7x₁ ✓.
  - A x₂ = (9,−1) = x₁ + 7x₂ ✓.
  - So AM = M·[[7,1],[0,7]].

**Where I would naturally use another method.**
- For W⁻¹x I would use the 2×2 inverse formula. The path offers an equivalent: solve Wy = x.
- For K₁, K₂, K₃ I would also compare ranks of (K−5I)². For these 3×3 cases the eigenvector count suffices, and that is what the path teaches.

## 3. Gaps

I found no blocking gap.

1. **Item 1 (W⁻¹x) and the chain construction in goal 2: computing an inverse.**
   - Assumed: a method for computing 2×2 inverses. No listed prior goal develops it. The appendix defers it to a "next goal" that is not in the list.
   - Severity: **minor**. The path itself offers "solve My = x", and the item is fully solvable that way. The chain-to-matrix paragraph uses S⁻¹ with det S = 1, but item 2's last part can be done without it, via N and x₂.

2. **Item 1 (C_c): parameter problem.**
   - Assumed: that a learner can turn "similar to P" into the two equations trace = 11 and det = 30, solve the resulting quadratic, and argue via the distinct-eigenvalue theorem.
   - The block contains no worked parameter example. The pieces are all taught: goal 1, and in prior knowledge the trace/determinant goal (with a "backwards" example) and quadratic completion in the characteristic-equation goal. So this is not a missing prerequisite.
   - Severity: **minor**, a missing demonstration only.

3. **Item 2 (L_t): mixed eigenvalues.**
   - Assumed: block counting per eigenvalue when a double eigenvalue and a simple one occur together. The goal-2 examples all have a single eigenvalue.
   - The goal text states the rule per λ, and the rank-with-parameter technique is in the prior knowledge (the pivot/rank goal, which has a skipped-column example with a parameter h).
   - Severity: **minor**.

I found no other place where the closing task assumes something outside the block, the listed prior knowledge or school mathematics.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 31, part B: comparison, grading and findings

## 1. Comparison with the official solution

I recomputed every number in part B and found no mathematical error. The official solution also fits the task text and its scoring steps add up to 15.

| Item | Official | My first answer | Verdict |
|---|---|---|---|
| Eigenpairs of P | 6: (2,−5); 5: (1,−2) | same | agree |
| Eigenpairs of R | 6: (1,0); 5: (5,−1) | same | agree |
| M | [[2,9],[−5,−23]], det −1, PM = MR = [[12,55],[−30,−140]] | identical M and identical check | agree |
| Eigenvectors of W⁻¹PW | 6: (3,1); 5: (2,1) | same, via solving Wy = x | agree |
| T₁, T₂ | T₁ not similar (det 28), T₂ similar | same | agree |
| C_c | c = 3 or 8 | same, same reason | agree |
| K₁, K₂, K₃ | ranks 1, 1, 2; blocks (2,1), (2,1), (3) | same | agree |
| L_t | diagonalizable only at t = 0; otherwise J₂(6) ⊕ 1 | same | agree |
| G | J₂(−3), x₂ = (1,0), x₁ = (5,25), M = [[5,1],[25,0]], det −25 | identical | agree |
| Last matrix | [[11,−1],[16,3]] | [[9,4],[−1,5]] | both correct |

- **Last matrix:** both have trace 14, det 49, are not 7I and have no zero entry. The rubric's own second example, [[9,4],[−1,5]], equals mine.
- **Alternatives in the official text:** the second connecting matrix [[2,0],[−5,−5]] has det −10 and satisfies PM = MR. The chain starting at z = (0,1) gives v = (−1,−5) with Nv = 0. Both are correct.
- **Rubric arithmetic:** the steps sum to 6 + 4.25 + 4.75 = 15. All three ceilings (15 − 3.75 + 0.5, 15 − 3.5 + 0.25, 15 − 3.75 + 0.5) equal 11.75, correctly below 12.

## 2. My grade

| Step | Max | Awarded | Note |
|---|---|---|---|
| sim-connect | 2 | 2 | built from ordered eigenbases, columns traceable |
| sim-check | 1.75 | 1.75 | det M and PM = MR column by column |
| sim-values | 0.25 | 0.25 | |
| sim-vectors | 0.5 | 0.5 | (2,1) and (3,1) via the transfer route |
| sim-refuse | 0.5 | 0.5 | |
| sim-accept | 0.5 | 0.5 | I named the distinct eigenvalues |
| sim-values-c | 0.25 | 0.25 | |
| sim-reason-c | 0.25 | 0.25 | |
| jor-blocks | 3.5 | 3.5 | row relations and all three rank-based block patterns |
| jor-similar | 0.25 | 0.25 | |
| jor-diag | 0.25 | 0.25 | |
| jor-block-t | 0.25 | 0.25 | |
| jor-chain | 2.25 | 2.25 | |
| jor-check | 1.5 | 1.5 | |
| jor-build | 1 | 1 | |
| **Total** | **15** | **15** | |

A learner who follows the path and works as I did passes. I also computed W⁻¹PW as a "private check" although the task says to do this without computing it. The rubric text does not clearly say whether that costs anything (see the findings).

## 3. Fair grading

**(a) Other correct methods.**
- **Connecting matrix:** the rubric explicitly accepts scaled or reordered eigenbases, solving PM = MR, and the reverse-direction matrix.
- **Similarity of T₂ and C_c:** the rubric accepts a diagonalization argument or an explicit connecting matrix for T₂. It accepts trace and determinant for C_c, with quadratic completion.
- **jor-build:** the rubric accepts M⁻¹JM for a self-chosen M.
- **Chain for G:** `jor-chain` names only the chain route (N, z, v). Solving GM = MJ entry by entry, which goal 1 teaches in "Alle möglichen Basiswechsel", is not named. A grader reading "Kette" literally could hesitate.
- **Inverse of W:** `sim-vectors` names W⁻¹ explicitly. Solving Wy = x, the only method the path offers, is not stated as accepted.

**(b) Small errors.** They are handled well. The task text and `sim-connect` cap a slip at 0.5 once, follow-on errors are free, and several steps repeat "mit den selbst angegebenen Werten". The remaining weaknesses:
- `jor-blocks`: the "anteilige Bewertung" for a partial classification of three matrices is not quantified.
- `sim-check` and `jor-check`: neither splits its points between invertibility and the product, so a script missing only one has no defined score.

**(c) Omissions.**
- **Indispensable performances:** none can be omitted while passing. Each ceiling is 11.75, and each of the two goals has at least one such performance.
- **Skills outside the indispensable set:** all of the following can be skipped while still passing.
  - Transferring eigenvectors, together with the eigenvalues of W⁻¹PW (0.75).
  - Excluding similarity via the invariants (0.5).
  - T₂ and C_c (1.5).
  - So the whole non-connection part of item 1 (2.25) leaves a script at 12.75 and passing.
  - The reverse construction, a matrix from a Jordan form (`jor-build`, 1 point), can also be left out.

## 4. Gaps again

Part B changes the gap list as follows.
- **Inverse of W:** the official solution and `sim-vectors` use W⁻¹ = [[4,1],[3,1]] without derivation. The prior-knowledge goal on invertibility defers the computation of inverses to a "next goal" that is not in the secured list. The path gives only the one-line hint "löse My = x". The item is still solvable, so this is not blocking.
- **C_c and the mixed 3×3 case:** both are used by the rubric as I assumed. The goal texts cover the rules, but neither case has a worked example.
- **No new gaps:** nothing else in the official solution or rubric needs untaught material. The rubric accepts "ein passender Minor", but only as an extra route.
- **W invertible:** the official solution never states that W is invertible (det W = 1). The statement "W⁻¹PW ist ähnlich zu P" depends on it, and no step asks for it.

## 5. Cards

All four cards are correct and consistent with the goal texts.
- **Card 2:** I verified that M⁻¹AM = B for M = S_AS_B⁻¹. The check AM = MB plus det M ≠ 0 is the one the path teaches.
- **Cards 3 and 4:** these match the Jordan-block facts and the construction of M. Card 4's M = [x₁ x₂] gives AM = MJ₂(λ).

I have no card findings.

## Findings

- **fix** · Entscheiden, ob zwei Matrizen ähnlich sind, und sie verbinden · The path never teaches how to compute an inverse such as W⁻¹. The only offered route is a one-line "löse My = x", and the prior-knowledge goal on invertibility defers inverse computation to a goal that is not in the secured list. Item 1 (eigenvectors of W⁻¹PW) therefore leans on an untaught method, or on school-level knowledge.
- **fix** · sim-vectors · The step cites the explicit W⁻¹ and does not say that solving Wy = x, the path's own route, or any other correct way to obtain W⁻¹x earns the points.
- **fix** · sim-vectors · The task forbids computing W⁻¹PW. The step says such a computation "allein nicht" proves the skill, but it does not say whether an additional check matrix next to a correct transfer derivation costs points.
- **fix** · sim-check · Item 1 asks only for a product check without an inverse. The step also demands a proof of invertibility and gives no split of its 1.75 points, so a script with a correct product but no explicit invertibility proof has no defined score.
- **fix** · jor-check · The 1.5 points are not split between the invertibility proof and the product check GM_G = M_GJ. It is unclear what a script with only one of them earns, beyond "höchstens 0,25" when both are missing.
- **fix** · jor-chain · Only the chain construction (N, z, v) is named. Solving GM = MJ entry by entry, which goal 1 teaches in "Alle möglichen Basiswechsel" and which `sim-connect` accepts for P, is not explicitly accepted here.
- **fix** · jor-blocks · "Eine begründete Teilklassifikation verdient anteilige Bewertung" is not quantified for three matrices worth 3.5 points, so partial credit will vary between graders.
- **note** · general · Only connecting P and R and the two Jordan performances are indispensable. Transferring eigenvectors, excluding similarity by invariants, T₂, C_c and the reverse construction together carry 3.25 points, so each of these skills can be skipped entirely while still passing. Raising their weight would test the "Eigenvektoren übertragen / ausschließen" abilities of goal 1 more firmly.
- **note** · sim-values · The official solution never states that W is invertible (det W = 1), although "ähnlich zu P" depends on it, and no step rewards the observation.
- **note** · Entscheiden, ob zwei Matrizen ähnlich sind, und sie verbinden · The path has no worked parameter example like C_c, where trace and determinant lead to a quadratic and the distinct-eigenvalue theorem supplies the reason for similarity. All ingredients are taught, but the combination is left to the learner.
- **note** · Die jordansche Normalform einer kleinen Matrix bestimmen · The only 3×3 worked example (K) has a single triple eigenvalue. The mixed case of a double plus a simple eigenvalue, as in L_t, rests on the general rule alone.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared every formula, number and condition in the goal texts, the worked examples, the goal-image descriptions, the closing task, the model solution, the scoring steps, the indispensable performances and the four cards. Checked in detail:

- **Goal 1 example:** the matrices $A$, $M$, $M^{-1}$ and $B$, the trace $2$ and determinant $-15$, and the eigenvectors $(3,1)$, $(1,3)$, $(11,-8)$, $(1,0)$ all match. The checks $MS_B=S_A$ and $M(11,-8)=(3,1)$ also match.
- **Goal 1, every change of basis:** the conditions $r=0$ and $q=-2p$, the example $p=2,\ s=3$ and the $2I$ versus $\begin{bmatrix}2&1\\0&2\end{bmatrix}$ example are identical.
- **Goal 2 examples:** the matrices $A$, $K$ and $C$ and the chain $x_1=(2,1)$, $x_2=(1,1)$ match. I re-derived $C=\begin{bmatrix}2&4\\-1&6\end{bmatrix}$ and it holds in both editions. The nullity pattern $1,2,3$ versus $2,3$ matches, as do the Jordan-block rank facts ($k-1$ and $k-2$).
- **Closing task:** all matrices ($P,R,W,T_1,T_2,C_c,K_1,K_2,K_3,L_t,G$), what is asked, the pass mark 12 of 15 and the 0.5-point once-only slip rule agree.
- **Scoring:** the step weights are identical in both editions, and the sum is 15. The partial caps (0.25 and 0.5), the indispensable-performance partial points (0.5, 0.25, 0.5) and the ceiling 11.75 match.
- **Part B model solution:** the key numbers are identical. These include $M=\begin{bmatrix}2&9\\-5&-23\end{bmatrix}$, $\det M=-1$, $W^{-1}$ and the eigenvectors $(3,1)$ and $(2,1)$. They also include the determinants 28 and 30, $c=3$ and $c=8$, the ranks $1,1,2$, $M_G$ with $\det=-25$, $\begin{bmatrix}11&-1\\16&3\end{bmatrix}$, $\begin{bmatrix}9&4\\-1&5\end{bmatrix}$, and the alternative solutions with determinant $-10$ and $z=(0,1)$.
- **Cards:** all four cards say the same in both editions.

English edition: equivalent
