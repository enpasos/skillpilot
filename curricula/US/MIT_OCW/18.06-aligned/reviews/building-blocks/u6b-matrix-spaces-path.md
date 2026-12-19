# Reading of the path · Räume von Matrizen, Summen und Rang eins

| | |
|---|---|
| Block | Räume von Matrizen, Summen und Rang eins (`0913a6db-1ef8-5a3b-964c-cb8079928ab2`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:ac970261e5d6d953ab33fd80ddcc94213bb1c31a38f3266caa8945d17ccd09db` |
| priorKnowledgeSha256 | `sha256:702728d35095e42c04ab7d3efbf080cff0c3ff33b1bfe11168b35c805721064f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of the block "Räume von Matrizen, Summen und Rang eins"

## 1. The path

**Big question:** can matrices be vectors, and how do their spaces and sums fit together? The three goals answer it in order: matrices as vectors, then sums and intersections of subspaces, then rank-one building blocks.

**Goal 1: basis and dimension of a matrix space**
- **Teaches:** M (all m×n matrices) is a vector space of dimension mn. The standard matrices E_ij form a basis. Subspaces (symmetric, upper triangular, diagonal) need not have a basis made of standard matrices. Invertible matrices are not a subspace.
- **Carried by:**
  - the 2×2 case with the symmetric basis {E11, E12+E21, E22}, read off from [[a,b],[b,c]];
  - the extension example for x21 = 2x12. The learner checks the zero matrix and closure, finds the basis a·E11 + b·(E12+2E21) + d·E22, and reads the coefficients off three distinct entries. That proves spanning and independence. E21 then completes the basis because the coefficient y21 − 2y12 supplies the missing entry.
- **Afterwards:** the learner can parametrize a linearly defined subspace, read off a basis and dimension, and extend it by one direction with a coefficient argument.
- **Step to the general method:** only partly explicit. "Parametrize, read coefficients off entries" is shown in one example. The general principle (a vector outside the span extends an independent set; d independent vectors in a d-dimensional space form a basis) is not restated here. It sits in the prior-knowledge goals "Dimension" and "Spannen/Basis".
- **Order:** good. It is the foundation for goals 2 and 3.

**Goal 2: intersection and sum**
- **Teaches:** S∩T is a subspace, the union generally is not, S+T is a subspace, and dim S + dim T = dim(S∩T) + dim(S+T).
- **Carried by:**
  - the S/U example in M(2×2). The intersection is D with dimension 2, the sum is M, and the explicit decomposition [[a,b],[c,d]] = [[a,c],[c,d]] + [[0,b−c],[0,0]] shows it. Then 3+3 = 2+4;
  - a basis-extension proof of the formula;
  - the remark that the decomposition is not unique.
- **Afterwards:** the learner can compute an intersection by parametrizing, apply the formula, and decompose a matrix.
- **Step to the general method:** explicit. The proof is prose but complete.
- **Order:** helps. The learner already has bases and dimensions of matrix spaces.

**Goal 3: rank one as column times row**
- **Teaches:** a rank-one matrix is A = uvᵀ. C(A) = span u and C(Aᵀ) = span v. N(A) is given by vᵀx = 0 (dimension n−1) and N(Aᵀ) by uᵀy = 0 (dimension m−1). Rank r means a sum of r rank-one matrices. Rank-one matrices are not a subspace.
- **Carried by:**
  - the 3×3 example (1,−2,4)ᵀ[3 −1 2];
  - the rank-2 example, with its explanation by collecting column weights;
  - the 2×3 example B with a parameter k: first column zero, rank one exactly for k = −3, and kernel conditions read from Bx = u(x2−x3) and Bᵀy = 0;
  - the 1×4 equation example.
- **Afterwards:** the learner can find the rank-one parameter value, factor the matrix, and read off all four spaces without elimination. The learner can also split a rank-2 matrix into two outer products.
- **Step to the general method:** explicit (choose a nonzero column and write the weights in the row), and the weight explanation generalizes to any basis of C(A).
- **Order:** fine. Goal 3 does not use goal 2, so the order is a sequence, not a dependency. Goal 3 relies on goal 1 only for the non-subspace claim.

## 2. My solution

**Item 1**

*W is a subspace.* W = {X : x11 + x22 = 0}.
- The zero matrix lies in W, since 0+0 = 0.
- For X, Y in W and a scalar c, the sum has diagonal sum (x11+y11)+(x22+y22) = 0+0 = 0, and cX has diagonal sum c·0 = 0.

*Basis of W.* Every X in W is [[a,b],[c,−a]] = a·H + b·E12 + c·E21 with H = [[1,0],[0,−1]]. The three coefficients are the entries (1,1), (1,2) and (2,1) of X. So H, E12, E21 span W. If aH + bE12 + cE21 = 0, those entries give a = b = c = 0, so they are independent. dim W = 3.

*Basis of S.* [[a,b],[b,c]] = a·E11 + b·(E12+E21) + c·E22. The coefficients are read off the entries (1,1), (1,2) and (2,2), so the three matrices span S and are independent. dim S = 3.

*Extension.* Add E22.
- The combination aH + bE12 + cE21 + dE22 is [[a,b],[c,d−a]].
- For any Y = [[p,q],[r,s]] this gives the unique coefficients a = p, b = q, c = r, d = s+p. So the four matrices span M and are independent.
- Alternatively, four independent vectors in the 4-dimensional M form a basis.
- The three directions from W are H, E12 and E21. The new direction is E22, which is not in W because 0+1 ≠ 0.
- I is also possible as the new direction.

**Item 2**

*S∩W.* A symmetric matrix [[a,b],[b,c]] lies in W iff a+c = 0. So S∩W = {[[a,b],[b,−a]]} = a·H + b·(E12+E21), with basis {H, E12+E21} and dimension 2.

*Sum.* dim(S+W) = 3+3−2 = 4. S+W is a subspace of M, and M has dimension 4. A basis of S+W has four independent vectors in M, so it is a basis of M. Hence S+W = M.

*Decomposition of [[1,1],[0,0]].* [[1,1],[0,0]] = [[1,0],[0,0]] + [[0,1],[0,0]]. The first matrix is symmetric. The second has diagonal sum 0, so it lies in W.

*General decomposition.* [[a,b],[c,d]] = [[a,c],[c,d]] + [[0,b−c],[0,0]]. The first summand is symmetric. The second has diagonal 0, so it is in W. This is the decomposition from goal 2. The example above is the case a=1, b=1, c=0, d=0.

*D∩W.* [[a,0],[0,d]] with a+d = 0 gives a·H. The basis is {H}, so the dimension is 1. Then dim(D+W) = 2+3−1 = 4, so D+W = M. Check: D contains E22, and H, E12, E21, E22 is the basis from item 1.

**Item 3**

*Rank one.*
- Columns 1 and 2 are (2,−6) and (−1,3), and the second is −½ times the first.
- Column 3 (4,t) must be a multiple of (2,−6). The factor is 2, so t = −12.
- Equivalently, row 2 = −3·row 1 requires t = −12.
- For other t, columns 1 and 3 are not parallel and the rank is 2.

*Factorization.* K = [1; −3]·[2 −1 4]. Check: row 1 is (2,−1,4), and row 2 is −3·(2,−1,4) = (−6,3,−12).

*Four spaces.* With u = (1,−3) and v = (2,−1,4):
- A basis of C(K) is {(1,−3)}.
- A basis of C(Kᵀ) is {(2,−1,4)}.

*Kernel equations.*
- Kx = u(vᵀx) with u ≠ 0, so Kx = 0 iff vᵀx = 0, i.e. 2x1 − x2 + 4x3 = 0.
- Kᵀ = vuᵀ, so Kᵀy = v(uᵀy) with v ≠ 0, so Kᵀy = 0 iff uᵀy = 0, i.e. y1 − 3y2 = 0.

*Dimensions.* dim N(K) = 3−1 = 2. dim N(Kᵀ) = 2−1 = 1. A basis of N(Kᵀ) is {(3,1)}. Check: Kᵀ(3,1) = (6−6, −3+3, 12−12) = 0.

*G.* Elimination: row2 − 2·row1 = (0,−5,−5) and row3 − 3·row1 = (0,−5,−5). So U = [[1,3,2],[0,−5,−5],[0,0,0]], with rank 2 and pivot columns 1 and 2.
- Column 3 = a·col1 + b·col2. From a+3b = 2 and 2a+b = −1 we get b = 1, a = −1. Check the third entry: −3+4 = 1 ✓.
- The columns are c1, c2, −c1+c2. Collecting weights gives
  G = [1;2;3]·[1 0 −1] + [3;1;4]·[0 1 1].
- Check: the first product is [[1,0,−1],[2,0,−2],[3,0,−3]] and the second is [[0,3,3],[0,1,1],[0,4,4]]. Their sum is [[1,3,2],[2,1,−1],[3,4,1]] = G ✓.

*Rank one is not a subspace.* E11 = [1;0][1 0] and E22 = [0;1][0 1] both have rank 1. Their sum is I, which has two pivots and rank 2. So the set is not closed under addition. The zero matrix also has rank 0, so it is not in the set.

**Where I would naturally use another method**
- A determinant or minor test for rank one: not taught in this path. Proportionality of rows or columns is taught, so the path has an equivalent.
- The reduced echelon form R for G, with pivot columns times rows of R: goal 3 mentions it, but see gap 1. The path's weight method gives the same result.

## 3. Gaps

I found no blocking gap.

1. **Goal 3 and item 3 (G): R is used but never defined.** Goal 3 says "Pivotspalten mal die Zeilen von R ungleich null". No listed goal develops the reduced echelon form R. The prior knowledge only mentions R in passing ("falls sie vorliegt"). **Minor**, because the weight-collecting paragraph in goal 3 gives a complete route without R.
2. **Item 2: "S+W is M".** The inference "a subspace of M with dimension 4 equals M" is not stated in the block. It follows from the prior goal "Die Dimension eines Raums bestimmen" (d independent vectors in a d-dimensional space form a basis) together with dim M = 4 from goal 1. **Minor.**
3. **Item 1: the extension step.** Goal 1 shows the extension only for the single x21 = 2x12 example, via an explicit coefficient. The general principle (a vector outside the span keeps independence, or 4 independent vectors in a 4-dimensional space suffice) is only in prior knowledge. The learner must transfer it. **Minor.**
4. **Item 3 (G): finding the weights of the third column.** Goal 3's rank-2 example gives the weights ready-made (c, −3c, d). It does not say how to find them when the third column is not obvious. The learner must solve a small system or use the null-space solution from prior knowledge. **Minor.**
5. **Item 3: rank exactly 1 of a product of nonzero factors.** This is stated only through the goal image ("jede Spalte ein Vielfaches") and the prior goal on columns times rows. It is not stated as an explicit claim. Item 3 needs it for the two rank-one summands and for E11 and E22. **Minor.**

## Call 2 · part A, the answer of call 1 and part B

# Second-step review: "Räume von Matrizen, Summen und Rang eins"

## 1. Comparison with the official solution

| Item | My first solution | Official | Verdict |
|---|---|---|---|
| 1, W subspace | zero matrix, closure of the diagonal sum | same | same |
| 1, basis of W | H=diag(1,−1), E12, E21; unique coefficients at entries (1,1), (1,2), (2,1); dim 3 | same | same |
| 1, basis of S | E11, E12+E21, E22; dim 3 | same | same |
| 1, extension | E22 (coefficients a=p, b=q, c=r, d=s+p) | I (diagonal sum 2 forces its coefficient to 0) | both correct; the choice is free |
| 2, S∩W | {H, E12+E21}, dim 2 | same | same |
| 2, S+W | 3+3−2=4, so S+W=M | same | same |
| 2, split | [[1,0],[0,0]] + [[0,1],[0,0]], plus the general formula | same example; general argument via S+W=M | same |
| 2, D∩W, D+W | dim 1, so 2+3−1=4 | same | same |
| 3, t and K | t=−12, K=(1,−3)ᵀ(2,−1,4) | same | same |
| 3, spaces | C(K)=span(1,−3), C(Kᵀ)=span(2,−1,4), 2x1−x2+4x3=0, y1−3y2=0, dims 2 and 1, N(Kᵀ)=span(3,1) | same | same |
| 3, G | columns (1,2,3), (3,1,4) times rows [1 0 −1], [0 1 1] | same, plus a row version | same |
| 3, rank one | E11+E22=I | same, plus X+(−X)=0 | same |

I rechecked every official number: t, the row operations on G, both products, the row version (1,0,1)ᵀ(1,3,2)+(0,1,1)ᵀ(2,1,−1), and Kᵀy=(y1−3y2)(2,−1,4). I found no mathematical error in the official solution. The step points sum to 12. All four ceilings (9.75, 9.5, 9.75, 9.75) are arithmetically correct, and the task text and solution match.

## 2. My grade

| Step | Points | Why |
|---|---|---|
| matrix-subspace | 0.25 | zero matrix and closure shown |
| matrix-basis | 1.5 | unique coefficients read off three entries |
| matrix-symmetric | 0.25 | three independent symmetric matrices, dim 3 |
| matrix-extend | 1.25 | E22 with unique coordinates, directions labelled |
| sum-intersection | 0.25 | basis from a+d=0, dim 2 |
| sum-dimension | 1.25 | formula, 4, S+W=M |
| sum-split | 0.25 | concrete split with both memberships checked |
| sum-diagonal | 1.25 | dim 1, then 2+3−1=4 |
| rank-backward | 1.25 | t=−12 by proportionality, product of nonzero factors |
| rank-spaces | 1.5 | bases, both kernel equations, dims, basis of N(Kᵀ) |
| rank-split | 2.5 | two products with a full entrywise check |
| rank-not | 0.5 | E11+E22=I has rank 2, and 0 has rank 0 |

**Total: 12 of 12.** A learner who followed the path and worked this way passes.

## 3. Fair grading

**(a) Other correct methods**
- The step texts accept any equivalent basis of W, any extension, any valid split of G (rows or columns), and either non-closure argument. Those routes are fair.
- **rank-backward** names proportionality or a "geeigneter Minor". Minors are never taught. Elimination to U is taught (row 2 + 3·row 1 = (0,0,t+12), so rank 1 exactly for t=−12), but the step text does not name it. A literal grader could withhold points.
- Multi-part steps carry no allocation of partial points. Only caps for failures are given.
- The general rule on small errors is printed as the description of `matrix-subspace`, so it reads as belonging to that step.

**(b) Small errors**
- A single slip costs at most 0.5, once, with no follow-on deductions. That is adequate.
- The sum steps accept the learner's own earlier dimensions, so a wrong dim S∩W does not cascade.
- Weak spot: how much of the 1.5 in rank-spaces is lost when one of its five asks is missing is left to the grader.

**(c) Passing while skipping an indispensable performance**
- No script can. Every ceiling is below 10: 9.75, 9.5, 9.75 and 9.75.
- The partial points are consistent with the caps (0.25+0.25, 0, 0.25+0.25, 0.25).
- Goal 1 is covered by `trace-zero-basis`. Goal 2 is covered by `dimension-formula`. Goal 3 is covered by two performances.
- The non-indispensable steps total 1.5, so skipping all of them still leaves 10.5.
- The slack is tight, at 2.0 points in total.

## 4. Gaps again

- **Gap 1 (R) stays.** The official main route for G uses the reduced form: divide by the pivot and eliminate upward. No goal develops R. The taught weight route still works: solve col3 = a·col1 + b·col2, or take the special solution (1,−1,1) from U, which gives col3 = −col1 + col2. So this is not blocking.
- **Gap 4 (weights for G) becomes milder.** The official solution avoids it through R, but the taught route exists.
- **Gap 2 stays.** "A subspace of M with dim 4 is M" is a one-line inference from the prior goal on dimension.
- **New, part B vocabulary.** The step texts use "Spur", "spurfrei", "tr X/2", "Kern der linearen Spurabbildung" and "Minor". None of these is taught. They only appear as accepted alternatives, so they do no harm unless a grader requires them.
- **Gap 3 is unchanged.** Gap 5 is settled: the prior goal on columns times rows states that every column is a multiple of the column factor, which is enough.

## 5. Cards

All three cards are mathematically correct and consistent with the path. The cards omit the points the path stresses:
- subspaces need their own, coupled bases;
- a union is not a subspace;
- rank-one matrices are not a subspace;
- the kernel equations vᵀx=0 and uᵀy=0.

## Findings
- **fix** · rank-backward · The accepted derivations are "Proportionalität oder Minor". Minors are untaught, and the taught elimination/pivot route is not named, so a literal grader could refuse it.
- **fix** · rank-spaces · Partial credit is "allowed" but not distributed. This step packs two bases, two kernel equations, the dimensions and a left-kernel basis into 1.5 points. matrix-basis (1.5) and the formula steps (1.25 each) have the same problem.
- **fix** · task item 1 · "Kennzeichne die drei Richtungen aus W und die neue Richtung" is asked but has no explicit point. It only enters through the wording of matrix-extend.
- **note** · matrix-subspace · The general scoring rule on small errors is printed as this step's description, so it reads as step-specific.
- **note** · matrix-extend · The step text uses "Spur" and "Kern der Spurabbildung" (also in matrix-subspace), and "tr X/2" (sum-split), which are untaught. Graders should accept "Diagonaleinträge zusammen 0" as equal.
- **note** · sum-intersection · The 0.25 for a basis of S∩W is thin compared with 1.25 for the later formula steps. The only genuine intersection computation of goal 2 is barely scored.
- **note** · rank-split · The official main route uses the reduced echelon form R, which is not developed. The taught weight route (solving col3 = −col1 + col2) is the path-conform method and should appear in the sample.
- **note** · sum-dimension · "Subspace of M with dim 4 is M" is a one-step inference from the prior goal on dimension, and it is not stated in the path.
- **note** · cards · The cards are correct but omit the coupled-basis idea, union versus sum, and "rank one is not a subspace".

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both parts of the two editions item by item: the three goal texts and their worked examples, the goal images, the idea comics (panels, stumbling blocks, pilot questions and answers), the lecture segments and timestamps, the closing task, the model solution, all twelve scoring steps, the four indispensable performances and the three cards.

- **Numbers and formulas:** The numbers and formulas match in every place I checked.
  - The dimensions are $mn$, $4$, $3$, $3$, $2$.
  - The intersection and sum bookkeeping is $3+3=2+4$, $2+2=1+3$, $2+3=1+4$.
  - The example matrices and their factorizations match.
  - The rank-one example $B$ has $k=-3$ with conditions $x_2=x_3$ and $2y_1+3y_2=0$. $K$ has $t=-12$ with factors $(1,-3)\cdot(2,-1,4)$. $G$ splits into the same two outer products.
  - The nullspace bases and equations match.
  - The coefficient $y_{21}-2y_{12}$ is the same.
- **Scoring:** The pass mark is 10 of 12 in both editions. The step points are identical (0.25, 1.5, 0.25, 1.25, 0.25, 1.25, 0.25, 1.25, 1.25, 1.5, 2.5, 0.5, summing to 12). The partial-credit caps, the minor-slip rule (0.5, once, no follow-on deductions) and the performance ceilings (9.75, 9.5, 9.75, 9.75) are the same.
- **What is asked:** The closing task has the same items and the same sub-questions in both editions.
- **Cards:** The three cards state the same facts.

English edition: equivalent
