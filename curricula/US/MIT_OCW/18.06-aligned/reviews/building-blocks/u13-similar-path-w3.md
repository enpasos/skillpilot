# Reading of the path · Ähnliche Matrizen und jordansche Normalform

| | |
|---|---|
| Block | Ähnliche Matrizen und jordansche Normalform (`37a275b6-7e31-5396-9e53-fe45ab88edc7`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:89d2fcf2e2515bee6e294af564b25dac571e72c4ad6a719de582a5f6b3f4feec` |
| priorKnowledgeSha256 | `sha256:9d87da937e415ee4a4f33590667ac647ea62036c2399c1ed3f88cf39c44ecee8` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards), together with the items of the previous reading (path and English comparison) and the block's lines of the fix log, round 2, and asked for the comparison, a grade of the reader's own solution, fair grading, whether each previous item is resolved or declined with a reason that holds (a declined item reopened only by answering that reason), findings decided one by one with a reason, and a verdict. Labels: blocking for categories A to D, for a path that cannot be walked, and for an ambiguity or unstated convention (E, F) that would lead a learner or grader to a wrong result; listed for other E and F items; note for the rest. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 31: Ähnliche Matrizen und jordansche Normalform

## 1. The path

**Big question → goal 1.** The question asks which matrices are linked by M⁻¹AM and which of them is simplest. Goal 1 answers the first half.

**Goal 1: deciding similarity and linking matrices**

- **What it teaches.**
  - The definition B = M⁻¹AM, and that similarity is symmetric and transitive.
  - How to check a proposed M without an inverse (AM = MB and det M ≠ 0).
  - Eigenvectors transfer as x ↦ M⁻¹x, with a general proof.
  - Similar matrices share the characteristic polynomial, trace, determinant, eigenvalue multiplicities, rank, and the number of independent eigenvectors per eigenvalue. A difference in any of these rules similarity out.
  - Matrices with the same n distinct eigenvalues are all similar. M = S_A S_B⁻¹ is derived in general.
- **Carrying example.** A = [[6,−3],[3,−4]] with M = [[1,1],[3,4]] gives the triangular B = [[−3,−11],[0,5]]. I rechecked the product, the eigenvectors (11,−8) and (1,0), and the column check M·S_B = S_A; all are correct.
- **What the learner can do afterwards.**
  - Verify a given M.
  - Transport eigenvectors in either direction (M⁻¹x, or solve My = x).
  - Refute similarity by an invariant.
  - Build M from two diagonalisations.
  - Describe all M by treating its entries as unknowns.
- **Is the step from example to method explicit?** Yes, in both places. The invariants are proved generally before the example, and M = S_A S_B⁻¹ is derived before it is used.
- **Limit.** After goal 1 alone, the learner can confirm similarity only in the distinct-eigenvalue case. The text says openly that equal eigenvalues are not enough when eigenvectors are missing and defers this to goal 2.

**Goal 2: Jordan form of small matrices**

- **What it teaches.**
  - Jordan blocks J_k(λ) and the rank of J_k − λI, which is k−1.
  - The number of blocks for λ is n − rank(A−λI), and the block sizes sum to the multiplicity of λ.
  - The Jordan theorem is used without proof.
  - Two matrices with real eigenvalues are similar exactly when their Jordan matrices agree.
  - For 2×2 and 3×3 matrices, eigenvalues plus the ranks of A−λI decide everything.
  - For a 2×2 matrix with double eigenvalue, M is built from N = A−λI: N² = 0, x₂ with Nx₂ ≠ 0, x₁ = Nx₂, M = [x₁ x₂].
- **Carrying examples.**
  - A = [[9,−16],[1,1]] with M = [[−12,1],[−3,1]]. I rechecked AM = MJ₂(5); it holds.
  - The 3×3 matrix K, with K+I of rank 1, so the blocks are 2 and 1. The goal also contrasts the rank-2 case with J₃(−1).
  - The "Kette → Matrix" paragraph, C = SJ₂(4)S⁻¹ = [[2,4],[−1,6]], which I rechecked.
- **What the learner can do afterwards.**
  - Read the Jordan matrix of a 2×2 or 3×3 matrix from ranks.
  - Decide similarity from the Jordan matrices.
  - Construct M for 2×2.
  - Construct a matrix from a chain.
- **Is the step from example to method explicit?** For 2×2 M-construction, yes: a symbolic derivation comes first and the example follows. For 3×3, the rule is stated in general and then used on one single-eigenvalue example (K). The mixed case, such as a double and a simple eigenvalue, is not exemplified. The learner must apply the per-eigenvalue rule "blocks for λ = n − rank(A−λI)" by themselves; the text does state it per λ.
- **Not needed for the task.** The remarks on the kernels of N^j and on size-4 matrices go beyond what the closing task uses.

**Order.** Goal 1 before goal 2 helps. Invariants and the similarity relation come first, then the Jordan form as the answer to "what is simplest". The forward pointer at the end of goal 1 is well placed. Goal 1 is dense (definition, invariants, family, parametrised M, counterexample 2I), but each piece is later used in the task.

## 2. My solution

**Item 1**

*P ~ R.*
- tr P = 11 and det P = 10+20 = 30, so λ² − 11λ + 30 = (λ−5)(λ−6).
- tr R = 11 and det R = 30, so R has the same eigenvalues 5 and 6.
- Eigenvectors of P: P−6I = [[−5,−2],[10,4]] gives (2,−5), and P−5I = [[−4,−2],[10,5]] gives (1,−2). Check: P(2,−5) = (12,−30) = 6(2,−5), and P(1,−2) = (5,−10).
- Eigenvectors of R: (1,0) for 6, and R−5I = [[1,5],[0,0]] gives (5,−1) for 5. Check: R(5,−1) = (25,−5).
- With the same eigenvalue order (6, 5): S_P = [[2,1],[−5,−2]] and S_R = [[1,5],[0,−1]]. Then M = S_P S_R⁻¹, i.e. M·S_R = S_P.
- Column 1: M(1,0) = (2,−5). Column 2: M(5,−1) = 5(2,−5) − col₂ = (1,−2), so col₂ = (9,−23).
- **M = [[2,9],[−5,−23]]**, with R = M⁻¹PM.
- det M = −46 + 45 = −1 ≠ 0, so M is invertible. (M⁻¹ = [[23,9],[−5,−2]]; it serves for the opposite direction.)
- Check without the inverse:
  - PM has columns (12,−30) and (9+46, 90−230) = (55,−140).
  - MR has columns 6(2,−5) = (12,−30) and 5(2,−5)+5(9,−23) = (55,−140).
  - So PM = MR.

*W⁻¹PW.*
- det W = 4−3 = 1, so W is invertible. W⁻¹PW is similar to P, so its eigenvalues are **5 and 6**.
- Eigenvectors are W⁻¹x. Solving Wy = x avoids computing the matrix: W(2,1) = (1,−2) and W(3,1) = (2,−5).
- So **(2,1) belongs to 5 and (3,1) belongs to 6**. (With W⁻¹ = [[4,1],[3,1]]: W⁻¹(1,−2) = (2,1) and W⁻¹(2,−5) = (3,1).)

*T₁ and T₂.*
- T₁: trace 11, det 24+4 = 28 ≠ 30. **Not similar to P.**
- T₂: trace 11, det 24+6 = 30. Eigenvalues 5 and 6 are distinct, so **T₂ is similar to P.**

*C_c.*
- tr C_c = 11 for every c, and det = c(11−c) + 6.
- Similarity to P needs det = 30, so c² − 11c + 24 = (c−3)(c−8) = 0, giving **c = 3 or c = 8**. For any other c the determinant differs, so the matrix is not similar.
- For c = 3 and c = 8, the eigenvalues 5 and 6 are distinct. Each of C_c and P then has two independent eigenvectors and diagonalises to the same Λ = diag(6,5). Hence they are similar to Λ and to each other. This is not just a coincidence of eigenvalues.

**Item 2**

*Ranks.*
- K₁ − 5I = [[6,8,12],[0,0,0],[−3,−4,−6]]. Row 1 = −2·row 3, so rank 1 and two eigenvectors. The blocks are 2+1, so J = [[5,1,0],[0,5,0],[0,0,5]].
- K₂ − 5I = [[2,2,5],[−2,−2,−5],[0,0,0]]. Rank 1, same J.
- K₃ − 5I = [[−1,1,0],[0,0,1],[1,−1,1]]. Row 3 = −row 1 + row 2, and rows 1 and 2 are independent, so rank 2. One eigenvector, so one block of size 3: J₃(5).
- **K₁ ~ K₂**, since both have the same Jordan matrix (transitivity through J).
- K₃ has one independent eigenvector for 5, while K₁ and K₂ have two. This number is invariant under similarity, so K₃ is similar to neither.
- (Side check: tr = 15 for all three. For K₃ the characteristic polynomial is −(λ−5)³, which I verified.)

*L_t.*
- The matrix is triangular, so the eigenvalues are 6, 6, 1.
- L_t − 6I has rows (0,t,1), (0,0,5), (0,0,−5). For t ≠ 0 the rank is 2 (one eigenvector). For t = 0 the rank is 1 (two eigenvectors).
- The eigenvalue 1 is simple, so it gives a 1×1 block.
- **L_t is diagonalisable exactly for t = 0**, with Λ = diag(6,6,1).
- For t ≠ 0: **J = [[6,1,0],[0,6,0],[0,0,1]]**.

*G.*
- tr G = −6 and det G = −16+25 = 9, so (λ+3)² and λ = −3 is double.
- N = G+3I = [[5,−1],[25,−5]] has rank 1 and N ≠ 0, so there is one eigenvector and **J = [[−3,1],[0,−3]]**.
- Take x₂ = (1,0). Then x₁ = Nx₂ = (5,25), and Nx₁ = (25−25, 125−125) = 0.
- **M = [[5,1],[25,0]]**, with det = −25 ≠ 0. Equivalently, x₁ is an eigenvector and x₂ is not a multiple of it.
- Check on the columns:
  - Gx₁ = (10−25, 125−200) = (−15,−75) = −3x₁.
  - Gx₂ = (2,25) = x₁ − 3x₂ = (5−3, 25).
  - So GM = [[−15,2],[−75,25]] = MJ.

*Matrix without a zero entry, similar to J₂(7).*
- Use N = [[p,q],[r,−p]] with p²+qr = 0, e.g. p=2, q=4, r=−1 (4−4 = 0). Then **A = 7I+N = [[9,4],[−1,5]]**.
- tr A = 14 and det A = 45+4 = 49, so (λ−7)² and 7 is double.
- A−7I = N ≠ 0 has rank 1, so there is one eigenvector and the Jordan matrix is J₂(7). Hence A ~ [[7,1],[0,7]].
- Explicitly: x₂ = (1,0), x₁ = Nx₂ = (2,−1), M = [[2,1],[−1,0]] with det 1. Check: A(2,−1) = (14,−7) = 7x₁ and A(1,0) = (9,−1) = x₁+7x₂.
- Alternative via the chain construction: S = [[1,1],[1,2]] gives SJ₂(7)S⁻¹ = [[6,1],[−1,8]]. Its trace is 14 and its det is 49.

**Methods.** Everything above uses methods from the block or from the listed prior knowledge. I would naturally also use "N² = 0" for 2×2; the path teaches it by explicit multiplication, so it is equivalent.

## 3. Gaps

**No blocking gaps.** Every item can be done with goal 1, goal 2 and the listed prior knowledge. I found only minor points, and none is a missing skill:

1. **Item 1 (C_c).** Solving c² − 11c + 24 = 0 is not in the "general school mathematics" list. The learner has completed the square in the prior goal on characteristic equations, so this is minor and covered.
2. **Item 2 (L_t).** The path shows the rank rule only on a single-eigenvalue 3×3 matrix (K). L_t has two eigenvalues, so the learner must apply "blocks for λ = n − rank(A−λI)" per eigenvalue and treat the simple eigenvalue 1 as a 1×1 block. The text states the rule per λ and the multiplicity sum, but gives no mixed example. Minor.
3. **Item 2 (last part).** Finding p, q, r with p² + qr = 0 and all entries nonzero is trial and error with integers. The path gives the condition but no guidance on choosing values. Minor.
4. **Item 1 (convention).** The task does not fix whether M or M⁻¹ is "the matrix required by the definition". The definition B = M⁻¹AM fixes it once the order of P and R is read as given. This is a wording issue, not a content gap.
5. **Item 1 (W).** The instruction "without computing this matrix" is workable. The path offers My = x for the opposite direction and the main text gives M⁻¹x, so the learner can compute W⁻¹ (Gauss–Jordan, prior) or solve Wy = x.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 31: Ähnliche Matrizen und jordansche Normalform (second reading)

## 1. Comparison with the official solution

I recomputed every number of both solutions.

**Item 1**
- **Eigen-data of P and R.** The eigenvalues 6 and 5 and the eigenvectors (2,−5), (1,−2) for P and (1,0), (5,−1) for R are identical in both solutions and correct.
- **Connecting matrix.** M = [[2,9],[−5,−23]] is identical. It has det M = −1, and PM = MR = [[12,55],[−30,−140]]. The remark that S_R = S_R⁻¹ is correct.
- **W⁻¹PW.** W⁻¹ = [[4,1],[3,1]]. Eigenvalues 6 and 5, with (3,1) for 6 and (2,1) for 5, as in my answer.
- **T₁ and T₂.** T₁ has det 28 and eigenvalues 7 and 4, so it is not similar to P. T₂ has trace 11 and det 30, so it is similar. Both agree.
- **C_c.** c² − 11c + 24 = (c−3)(c−8), so c = 3 or 8. The reason is the same: distinct eigenvalues give diagonalisation to the same Λ.

**Item 2**
- **K₁, K₂, K₃.** The ranks of Kᵢ − 5I are 1, 1, 2, so the block sizes are (2,1), (2,1), (3). I checked that all three have the characteristic polynomial −(λ−5)³. For K₃ the determinant is 125 and the sum of principal 2×2 minors is 75.
- **L_t.** It is diagonalisable only for t = 0. For t ≠ 0 the Jordan matrix has blocks J₂(6) and 1. Same as mine.
- **G.** The Jordan matrix is J₂(−3), and M_G = [[5,1],[25,0]] is identical to mine. GM_G = M_GJ = [[−15,2],[−75,25]] is correct. The alternative chain z = (0,1) with Nz = (−1,−5) and N(−1,−5) = 0 is also correct.
- **Matrix without a zero entry.** The official [[11,−1],[16,3]] has trace 14 and det 49. My [[9,4],[−1,5]] is the official's own second example, M = [[1,1],[1,2]] with M⁻¹JM, which I verified. My extra example [[6,1],[−1,8]] is correct.

I found no mathematical error in the official solution or in any scoring step, and the steps fit the task text. One placement oddity: the closing "Alternativ … Spalten (2,−5),(0,−5), det −10" paragraph sits at the end of the item 2 solution, but it belongs to item 1. The numbers are correct (PM = MR holds and det = −10).

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| `sim-connect` | 2 | Same M. |
| `sim-check` | 1.75 | det M = −1, and PM = MR column by column. |
| `sim-values` | 0.25 | Via similarity, not via a computed W⁻¹PW. |
| `sim-vectors` | 0.5 | (3,1) and (2,1), found by solving Wy = x. |
| `sim-refuse` | 0.5 | det 28 ≠ 30. |
| `sim-accept` | 0.5 | I named that the two eigenvalues are distinct and gave trace and det. I did not say "diagonalisable", but the step accepts distinctness. |
| `sim-values-c` | 0.25 | c = 3 and c = 8. |
| `sim-reason-c` | 0.25 | Distinct eigenvalues, same Λ, other c differ in det. |
| `jor-blocks` | 3.5 | Three ranks, each justified, plus the full classification. |
| `jor-similar` | 0.25 | |
| `jor-diag` | 0.25 | |
| `jor-block-t` | 0.25 | |
| `jor-chain` | 2.25 | |
| `jor-check` | 1.5 | det M_G = −25, and the column check. |
| `jor-build` | 1 | |
| **Total** | **15 / 15** | Pass mark 12. |

A learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Other correct methods.** The rubric allows the following without penalty:
- solving PM = MR for the entries;
- the opposite direction of the definition for the connecting matrix;
- other scalings or orderings of the eigenbases;
- an explicit connecting matrix for T₂, as the alternative to the diagonalisation argument;
- eigenvalues instead of the determinant to refute T₁;
- kernel bases, row relations or minors for the ranks;
- other Jordan conventions;
- M⁻¹JM or SJS⁻¹ for the last part.

I found no correct taught route that a grader following the step texts would penalise. The only refusal of another method (`sim-values` and `sim-vectors` with a computed W⁻¹PW) is named in the task text itself ("ohne diese Matrix zu berechnen"), so it is fair.

**(b) Small errors.** The general rule (≤ 0.5 in the step where the slip arises, full follow-on credit) covers them. `sim-check` states explicitly that a wrongly entered but correctly built candidate follows the follow-on rule, and the transport steps are graded with the learner's own eigenvectors. No step makes a single slip expensive.

**(c) Omissions.** I checked the ceilings:
- Without the connecting matrix, the script keeps 0.5, so 15 − 3.75 + 0.5 = 11.75.
- Without the Jordan block sizes, 15 − 3.5 + 0.25 = 11.75.
- Without the chain for G and its check, 15 − 3.75 + 0.5 = 11.75.

All three are below 12. Each goal has a performance whose omission fails: goal 1 has the connecting matrix, and goal 2 has the block sizes and the chain. The remaining performances can each be left out and still pass. These are the eigen-transfer, T₁/T₂, C_c, the similarity statement for K, L_t and the construction in the last part. Leaving out the eigen-transfer, T₁/T₂ and C_c together still reaches 12.75.

## 4. Gaps again

Nothing in part B uses anything that is not taught.
- Completing the square and factoring c² − 11c + 24 is covered by the prior goal on characteristic equations.
- Triangular eigenvalues, a simple eigenvalue as a 1×1 block, "distinct eigenvalues give diagonalisability" and the Jordan theorem are all taught.
- The rubric accepts the opposite direction of the definition, so my earlier doubt about the convention for "the matrix required by the definition" is settled.
- The remaining items of my gap list stand but are not gaps in skill. The path has no 3×3 example with two eigenvalues, as for L_t, and no guidance on choosing p, q, r for the last part.

## 5. Cards

All four cards are correct and consistent with the path.
- Card 1: the invariants and the transport M⁻¹x.
- Card 2: M = S_A S_B⁻¹. I verified M⁻¹AM = S_B Λ S_B⁻¹ = B.
- Card 3: the Jordan block, the number of blocks as n − rank(A−λI), and the sum of sizes as the multiplicity.
- Card 4: λI is similar only to itself, every other 2×2 matrix with double eigenvalue λ is similar to J₂(λ), and M = [x₁ x₂] with x₁ = Nx₂.

One gap: no card states that similarity of real matrices means equal Jordan matrices up to block order.

## Earlier items
None.

## Findings
- **note** · general (distribution of points) · The eigenvalue and eigenvector transfer to W⁻¹PW (0.75), the refutation and acceptance of T₁ and T₂ (1.0), the parameter family C_c (0.5), the similarity statement for K (0.25) and the construction in the last part (1.0) can each be omitted and the script still passes, though not all of them together. Both goals still have indispensable performances with ceiling 11.75. · Reason for the label: the pass logic is correct as required; this is only a wish about the distribution of points, not an error or a missing proof of a goal.
- **note** · model solution, end of the item 2 solution · The paragraph "Alternativ liefert die direkte Gleichung PM=MR die Spalten (2,−5),(0,−5) … Determinante −10" belongs to item 1 but stands after item 2. The numbers are correct (PM = MR, det = −10). · Reason for the label: a placement wish, since no grader would be led to a wrong result.
- **note** · path, goal 2 · There is no worked 3×3 example with two different eigenvalues, as for L_t. The learner has to apply "blocks for λ = n − rank(A−λI)" per eigenvalue on their own. The rule is stated per λ, so a careful learner can do it. · Reason for the label: a wish for another example; the path can be walked.
- **note** · cards · No card states that real matrices are similar exactly when their Jordan matrices agree up to block order, or that ranks decide this for 2×2 and 3×3. · Reason for the label: the cards given are correct; this is a wish for another card.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared the big question, both goal texts, every example and number, both goal images, the lecture segments, the closing task, the practice links, the model solution, all 15 scoring steps and the four cards.

- **Numbers and formulas:** every matrix, vector, determinant, trace, rank and Jordan block is identical in the two editions. I re-checked the key computations independently, and they hold in both:
  - $B=M^{-1}AM$ for the first example, and the $p,q,r,s$ conditions $r=0$, $q=-2p$.
  - The chain matrix $C=SJ_2(4)S^{-1}$.
  - $M=S_PS_R^{-1}$, $PM=MR$ and $\det M=-1$.
  - $GM_G=M_GJ$ and $\det M_G=-25$.
  - The alternative routes: the $M$ of determinant $-10$ for $P$ and $R$, and $\mathbf{z}=(0,1)$ for $G$.
- **Task and scoring:**
  - Both editions pose the same task items and the same pass mark of 12 of 15.
  - The step points are identical, and each edition sums to 15 (6 for the similarity steps, 9 for the Jordan steps).
  - The caps are identical: 0.25 for missing evidence and 0.5 for a small slip.
  - The follow-through rules and the conceptual-error rule agree.
  - The three indispensable performances have the same steps, partial points (0.5, 0.25, 0.5) and ceiling of 11.75.
- **Cards:** the four cards state the same facts in both editions.

English edition: equivalent
