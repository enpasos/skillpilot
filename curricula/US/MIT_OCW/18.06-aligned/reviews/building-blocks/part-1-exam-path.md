# Reading of the path · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`37b3558d-5f18-5e77-bdbd-1c9c0693b69f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:00954b873c7c50dd68f42b4ea367275a97566411fd15d8c5f1e054de0a85e25c` |
| priorKnowledgeSha256 | `sha256:198b243c4242725658065b0cecd765d99bbba8efaa5d72ea4fee0a8929461780` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of block 16 ("Teil I verbinden")

## 1. The path

**Big question → goal 1 (reconstruct A from the complete solution).**
- **Teaches:** from b ≠ 0 and the complete solution x_p + N(A), reconstruct A and decide which columns are determined.
- **Carrying explanation:** the differences from x_p form exactly N(A), and Ax is read as a combination of columns. Each kernel direction gives a column relation, and x_p gives Σ(coeff)·c_j = b.
- **Worked examples:** (i) the b = (2,6,−4) example gives c₁ = c₂, c₃ = −3c₂, −2c₂ = b and the full matrix. (ii) A single kernel direction leaves a column free, and c₁ must lie off the line through b. (iii) A redundant direction in R⁴ shows A and B both fit, while F is excluded because e₃ would enter the kernel.
- **Criterion stated:** column Ae_j is determined iff e_j ∈ span(x_p, kernel). Extra basis vectors need images that are independent together with b.
- **Afterwards the learner can:** build A, say which columns are fixed, and say what freedom remains and why too much freedom enlarges the kernel.
- **Example → general method:** explicit. The prose states the criterion, and the three examples show the cases "all columns fixed", "one column free" and "redundant direction".
- **Order:** this goal builds directly on N(A), basis and dimension, and x_p + x_n, so it fits well as the first goal.

**Goal 2 (solve through an invertible factor).**
- **Teaches:** for B = CD with C square and invertible, N(B) = N(D). Solve Cc = b by forward substitution, then Dx = c. A zero row of D gives a condition on c, hence on b. Block-row operations are invertible factors.
- **Carrying example:** the 3×3 lower-triangular C with the explicit b and with general b. It gives the basis solution, x_p, the solvability condition −6b₁+3b₂+b₃ = 0, and the block step [[D,0],[−2D,D]] → diag(D,D).
- **Afterwards the learner can:** do items 2.1–2.3 in the same pattern.
- **Example → general:** explicit, since the proof N(CD) = N(D) is written out.
- **Gaps in the pattern:** the example has unit diagonal (no division), and the block factor appears only in lower form.
- **Order:** it is independent of goal 1 and uses only prior knowledge (LU, block multiplication). It comes before goal 3, which is fine.

**Goal 3 (judge a statement: reason or counterexample).**
- **Teaches:** "for every matrix of this kind" needs an argument that covers every case. One checked counterexample refutes. "No such matrix exists" is settled by a dimension count or one example.
- **Examples:** one true statement (A invertible keeps bases) and one false one (N(AB) ≠ N(BA) with a verified vector).
- **Afterwards the learner can:** follow the true/false-with-justification format.
- **Example → general:** the guidance is explicit in words, but only two examples exist. Neither is a counting or non-existence argument, nor involves solution counts, column spaces, or a space of matrices.
- **Order:** last is natural, but this goal is much thinner than the five statements plus the final question that follow.

## 2. My solution of the closing task

### Task 1

Let c₁, c₂, c₃ be the columns of A, with x_p = (−1,2,0), n₁ = (2,−1,0), n₂ = (0,1,−2), b = (6,−3,9).

- A n₁ = 0 gives 2c₁ − c₂ = 0, so c₂ = 2c₁.
- A n₂ = 0 gives c₂ − 2c₃ = 0, so c₃ = c₂/2 = c₁.
- A x_p = b gives −c₁ + 2c₂ = 3c₁ = b, so c₁ = (2,−1,3), c₂ = (4,−2,6), c₃ = (2,−1,3).

A = [[2,4,2],[−1,−2,−1],[3,6,3]].

**Check:**
- A x_p = −(2,−1,3) + 2(4,−2,6) = (6,−3,9) ✓.
- A n₁ = 2c₁ − c₂ = 0 ✓.
- A n₂ = c₂ − 2c₃ = 0 ✓.

**Why N(A) stays in the plane.**
- All columns are multiples of (2,−1,3), so r = 1 and dim N(A) = 3 − 1 = 2.
- n₁ and n₂ are independent: a n₁ + d n₂ = 0 forces a = 0 from the first coordinate and d = 0 from the third.
- Two independent vectors in a 2-dimensional space are a basis, so N(A) = span(n₁, n₂). No vector lies outside that plane.

**B (solutions (−1,2,0) + c(2,−1,0)).**
- B n = 0 gives c₂ = 2c₁, and B x_p = b gives 3c₁ = b. So c₁ = (2,−1,3) and c₂ = (4,−2,6) are forced.
- Equivalently, e₁ = ⅓x_p + ⅔n and e₂ = ⅔x_p + ⅓n (check: ⅓(−1,2,0) + ⅔(2,−1,0) = (1,0,0) ✓). So Be₁ = ⅓b and Be₂ = ⅔b.
- Columns 1 and 2 are fixed. e₃ ∉ span(x_p, n) = span(e₁, e₂), so column 3 is free, subject to the condition below.
- **Allowed c₃:** exactly the vectors that are not a multiple of (2,−1,3), including c₃ ≠ 0. Then c₃ is independent of b, so r = 2 and dim N(B) = 1.
- **Two choices:**
  - B₁ = [[2,4,1],[−1,−2,0],[3,6,0]], with c₃ = e₁.
  - B₂ = [[2,4,0],[−1,−2,1],[3,6,0]], with c₃ = e₂.
- **Right side:** B₁x_p = (−2+8, 1−4, −3+12) = (6,−3,9) ✓. For B₂: −c₁ + 2c₂ gives the same vector ✓.
- **Why exactly the line, for both:**
  - C(B) = span(c₁, c₃), and c₁ and c₃ are independent. For B₁, e₁ is not a multiple of (2,−1,3). For B₂, e₂ is not a multiple either. So r = 2 and dim N(B) = 1.
  - Bn = 2c₁ − c₂ = 0 with n ≠ 0, so N(B) = span(n).
  - The complete solution is x_p + N(B) = (−1,2,0) + c(2,−1,0) ✓.
- **Excluded choice:** c₃ = t(2,−1,3) with t any number, including 0.
  - Then r = 1 and dim N(B) = 2.
  - B(−t,0,1) = −t c₁ + t c₁ = 0, so (−t,0,1) ∈ N(B), and it is not a multiple of n.
  - For t = 0 this is e₃ ∈ N(B).
  - The solution set becomes a plane, bigger than the prescribed line.

### Task 2

**N(B).**
- C is lower triangular with diagonal 2, 1, 1, all nonzero, so C is invertible (goal 2).
- N(B) = N(D): Bx = 0 ⇒ C(Dx) = 0 ⇒ Dx = C⁻¹0 = 0, and conversely Dx = 0 ⇒ Bx = C0 = 0.
- D has pivots in columns 1 and 4, so r = 2, and x₂, x₃ are free.
  - x₂ = 1, x₃ = 0: x₄ = 0, x₁ = −3. This gives s₁ = (−3,1,0,0).
  - x₂ = 0, x₃ = 1: x₁ = 2. This gives s₂ = (2,0,1,0).
- **Check:** D s₁ = (−3+3, 0, 0) = 0 and D s₂ = (2−2, 0, 0) = 0.
- N(B) = {s·(−3,1,0,0) + t·(2,0,1,0)}.

**Bx = (6,−4,11).** Solve Cc = b by forward substitution:
- 2c₁ = 6 gives c₁ = 3.
- −3 + c₂ = −4 gives c₂ = −1.
- 9 + 2 + c₃ = 11 gives c₃ = 0.

So c = (3,−1,0). The zero row of D needs c₃ = 0, and that holds. Now solve Dx = c: x₄ = −1 and x₁ + 3x₂ − 2x₃ = 3. Setting the free variables to 0 gives x_p = (3,0,0,−1).

Complete solution: (3,0,0,−1) + s(−3,1,0,0) + t(2,0,1,0).

(Side check: the product row 3 of B is (3,9,−6,−2), and x_p gives 9 + 2 = 11 ✓. Multiplying out is not part of the method.)

**General b.**
- c₁ = b₁/2.
- c₂ = b₂ + b₁/2.
- c₃ = b₃ + 3b₂·0… more precisely c₃ = b₃ − 3c₁ + 2c₂ = b₃ + 2b₂ − b₁/2.

So Dx must equal c = (b₁/2, b₂ + b₁/2, b₃ + 2b₂ − b₁/2). Check with b = (6,−4,11): (3,−1,0) ✓.

**Solvability.** The condition is −b₁ + 4b₂ + 2b₃ = 0. For the earlier b: −6 − 16 + 22 = 0 ✓.
- **Necessary:** row 3 of D is zero, so (Dx)₃ = 0, hence c₃ = 0.
- **Sufficient:** if c₃ = 0, the pivots in columns 1 and 4 let x₁ + 3x₂ − 2x₃ = c₁ and x₄ = c₂ be solved. Then Bx = C(Dx) = Cc = b.
- **Violating b:** b = (0,0,1) gives c = (0,0,1), so c₃ = 1 ≠ 0 and (Dx)₃ = 0 ≠ 1. No solution. (−0 + 0 + 2 = 2 ≠ 0 ✓.)

**Block part.** Let I = I₂ (A has 2 rows, so the block partitions fit).
- F = [[I, −I],[0, I]].
- **Check FM blockwise:**
  - top left: I·A + (−I)·0 = A.
  - top right: I·A − I·A = 0.
  - bottom left: 0·A + I·0 = 0.
  - bottom right: 0·A + I·A = A.

  So FM = [[A,0],[0,A]] ✓.
- **F is invertible:** F⁻¹ = [[I, I],[0, I]], since FF⁻¹ = [[I, I − I],[0, I]] = [[I,0],[0,I]]. In words, F subtracts block row 2 from block row 1, and F⁻¹ adds it back.
- **Same nullspace:** Mx = 0 ⇒ F(Mx) = (FM)x = 0. Conversely (FM)x = 0 ⇒ F⁻¹(FM)x = Mx = 0. So N(M) = N(FM) (goal 2 with C = F).
- **Basis solution of A:** row 2 − ½ row 1 gives U = [[2,−6,1],[0,0,3/2]]. Pivot columns are 1 and 3, so x₂ is free. With x₂ = 1: x₃ = 0 and x₁ = 3. So s = (3,1,0).
- **Check:** A s = (6 − 6, 3 − 3) = 0 ✓. N(A) = multiples of s.
- **Basis solutions of M:** for x = (u,v), diag(A,A)x = (Au, Av) = 0 iff u, v ∈ N(A). So the basis solutions are (3,1,0,0,0,0) and (0,0,0,3,1,0).
- **Check in M:** for x = (s,0), the top is As + A·0 = 0 and the bottom is A·0 = 0. For x = (0,s), the top is A·0 + As = 0 and the bottom is As = 0. ✓

### Task 3

**(a) True.**
- Let x₁ ≠ x₂ both solve Ax = b. Then v = x₁ − x₂ ≠ 0 and Av = 0.
- N(A) is a subspace, so tv ∈ N(A) for every real t. So x₁ + tv solves the system for every t.
- These are pairwise distinct because v ≠ 0. So there are infinitely many solutions.
- Facts used: the complete solution x_p + N(A), and the nullspace is a subspace. The argument covers every shape of A.

**(b) False.**
- Counterexample: A = [[1,0],[0,0]], B = [[0,1],[0,0]], both 2×2.
- C(A) = C(B) = span(e₁). Take b = (1,0).
- x = (1,0): Ax = (1,0) = b, but Bx = (0,0) ≠ b.
- So the solution sets differ: A's are (1,t), B's are (t,1).
- Both premises hold (same format, same column space), and the conclusion fails.

**(c) True.** This item needs the definition of the incidence matrix. I take the standard one:
- A is 5×4 (rows = edges, columns = nodes).
- Each row has −1 at the start node and +1 at the end node.
- This is the only orientation for which AB with a 4×3 matrix B is defined.

Then:
- A(1,1,1,1) = 0, since each row sums to 0.
- Ax = 0 means x_i = x_j along each edge. The graph is connected, so all x_i are equal. Hence N(A) = span(1,1,1,1), and r = 3.
- AB = 0 means every column of B lies in N(A), so B = [a·1, b·1, c·1].
- All columns lie in one line, so rank ≤ 1.
- The set is {1·wᵀ : w ∈ R³}. It is closed under sums and scalar multiples (A(B+B′) = 0 and A(tB) = 0), so it is a subspace.
- The three matrices with ones in one column and zeros elsewhere are independent and span it. So the dimension is 3.

**(d) True.**
- C(A) and N(A) are both subspaces of R³.
- If they are equal, their dimensions are equal: r = 3 − r, so 2r = 3, which is impossible for an integer r.

**(e) False.**
- A = [[0,0,1,0],[0,0,0,1],[0,0,0,0],[0,0,0,0]].
- Columns: 0, 0, e₁, e₂, so C(A) = span(e₁,e₂).
- Ax = (x₃, x₄, 0, 0) = 0 iff x₃ = x₄ = 0, so N(A) = span(e₁,e₂) ✓.
- The premises hold (4×4), and the conclusion "no such matrix" fails.

**Final question: for which n does an n×n matrix with C(A) = N(A) exist?**
- Equality forces r = n − r, so n = 2r. Hence n must be even, and no odd n works.
- For n = 2k, take A = [[0, I_k],[0,0]] in k×k blocks.
- Then A(u,v) = (v,0), so C(A) = {(v,0)} and N(A) = {(u,v) : v = 0} = {(u,0)}, and the two are equal. Here r = k = n − k ✓.

**Where I would naturally use another method:**
- For 1B, e₁ and e₂ expressed in x_p and n. The path teaches this as the criterion "e_j ∈ span(x_p, kernel)".
- For 2, multiplying out CD and eliminating. The task forbids it, and the path teaches the factor method.
- For 3(c), the nullspace of the incidence matrix as a known fact. **The path does not teach this.**

## 3. Gaps

1. **Task 3(c), blocking.**
   - **Assumed:** what the incidence matrix of a directed graph is (rows or columns for edges and nodes, ±1 entries).
   - **Also assumed:** that for a connected graph its nullspace is span(1,…,1), so the rank is nodes − 1.
   - **Where it is missing:** no goal here, and no listed prior-knowledge goal, defines or treats incidence matrices or graphs. Only a lecture link mentions "Räume von Matrizen", and its content cannot be relied on.
   - **Why blocking:** without the definition the learner cannot compute N(A), and so cannot do the item.

2. **Task 3(c), minor.**
   - **Assumed:** a set of 4×3 matrices as a vector space, with a basis and dimension.
   - **Where it is missing:** the prior goals (vector space, subspaces, dimension) speak only of R^n and its subspaces.
   - **Why minor:** a learner can bridge it by analogy, for example by listing the entries as a vector in R¹² or by columns.

3. **Task 2, block factor, minor.**
   - **Assumed:** the upper form F = [[I,−I],[0,I]], with its inverse [[I,I],[0,I]].
   - **Where it is missing:** goal 2 shows only the lower form [[I,0],[2I,I]] and its inverse. The learner must adapt the sign and position, and must choose I = I₂ from the block formats.

4. **Task 1B, minor.**
   - **Assumed:** characterizing all allowed c₃ and showing the effect of an excluded c₃ = t·c₁ with t ≠ 0, including finding the kernel vector (−t,0,1).
   - **Where it is missing:** goal 1 shows the excluded case only as F with e₃ in the kernel (c₃ = 0).
   - **Why minor:** the general criterion "image independent of b" is stated, and the extra kernel vector is easy to find.

5. **Task 2, C invertible, no gap.** Goal 2 states that a lower-triangular matrix is invertible iff its diagonal entries are nonzero. It states this without proof but explicitly, and the diagonal 2, 1, 1 only adds a trivial division.

Everything else (items 1A, 2, 3(a), 3(b), 3(d), 3(e) and the final question) is covered by this block and the listed prior knowledge. This includes the dimension count r = n − r and the construction of a matrix with prescribed column space and nullspace from the four-subspaces goal.

## Call 2 · part A, the answer of call 1 and part B

# Part B review of block 16 "Teil I verbinden"

## 1. Comparison with the official solution

I found no mathematical error in the official solution or the rubric. I re-derived every number. This includes A, B₁ and B₂, c = (3,−1,0), the general c, the condition −b₁+4b₂+2b₃=0, F and F⁻¹, s = (3,1,0), the six-component basis solutions, the (b) counterexample and the (e) matrix.

| Item | My first answer | Official | Who is right |
|---|---|---|---|
| 1: A, check, rank | identical | identical | both |
| 1: B | columns 1 and 2 fixed; B₁, B₂ identical; allowed and excluded c₃ identical | same, with kernel vector (k,0,−1) | both. My (−t,0,1) is the same vector up to sign and scale. |
| 2: N(B), x_p, c(b), condition, counterexample b | identical | identical | both |
| 2: block part | F, F⁻¹, s and both basis solutions identical | same | both |
| 3(a)–(d) | identical verdicts and reasons | same | both. For (b) I used A=[[1,0],[0,0]], B=[[0,1],[0,0]], and the official uses I and 2I. Both are valid. |
| 3(e) and final question | shift matrix [[0,I],[0,0]] | block diagonal of [[2,−4],[1,−2]] | both are valid. I checked C(A) and N(A) directly. |
| 3(c) | same argument | same | both. I had to supply the incidence-matrix convention myself. |

One slip in my first answer: it contains a scratch line "c₃ = b₃ + 3b₂·0… more precisely…". It is corrected in the same line, and the final vector is right.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| rebuild-relations | 0.5 / 0.5 | |
| rebuild-columns | 1.25 / 1.25 | |
| rebuild-check | 1.5 / 1.5 | Both checks, rank 1, dim 2, and independence of the two vectors are present. |
| rebuild-fixed | 0.25 / 0.25 | |
| rebuild-choose | 3.75 / 3.75 | Two matrices, right side checked, r=2, N(B)=span(n). |
| rebuild-forbidden | 0.5 / 0.5 | |
| factor-reason | 0.5 / 0.5 | |
| factor-special | 0.25 / 0.25 | |
| factor-substitute | 0.25 / 0.25 | |
| factor-complete | 0.5 / 0.5 | |
| factor-general | 1.25 / 1.25 | Right vector; see the scratch-line slip below. |
| factor-condition | 2.25 / 2.25 | |
| factor-block | 0.25 / 0.25 | |
| factor-block-special | 0.25 / 0.25 | |
| judge-two | 0.25 / 0.25 | |
| judge-column | 2.25 / 2.25 | |
| judge-product | 1.0 / 1.0 | Both justifications are present. |
| judge-three | 0.25 / 0.25 | |
| judge-four | 2.5 / 2.5 | |
| judge-even | 0.5 / 0.5 | |

The total is **20 / 20**. If a grader counts the scratch line as one slip, the worst case is 19.5. Either way the script passes (mark 17). A learner who followed the path and worked as I did would pass.

## 3. Fair grading

**(a) Other correct methods.**
- Most steps accept equivalent routes. rebuild-columns says explicitly that any equivalent method counts, and rebuild-choose accepts a rank argument, a direct column relation or a change of basis.
- factor-complete is the exception. It asks for x_p=(3,0,0,−1) literally, so a learner who sets a free variable to something other than 0 gets a different but equally correct x_p. The same solution set could lose the point.
- The first worked example in goal 1 shows that F is unique here (A has full row rank). So factor-block cannot penalize a different F.

**(b) Small errors.**
- The rule "at most 0.5, once, no follow-on cost" is sound, and the "Gewertet mit dem selbst angegebenen …" clauses are consistent with it.
- The global rule is attached to rebuild-relations rather than to the whole rubric.
- rebuild-choose is one 3.75-point block with no stated split. One fully checked matrix earns "Teilpunkte" with no number. A single slip in it is capped at 0.5, but the credit for a half-finished script is left to the grader.

**(c) Indispensable performances.**
- The four ceilings (16.75, 16.75, 16.25, 16.75) are arithmetically correct. No script can pass while omitting one performance entirely.
- Every goal has such a performance: goal 1 `admissible-b`, goal 2 `general-condition` and `solution-through-factors`, goal 3 `checked-counterexamples`.
- Two taught ideas are not indispensable. Omitting all "true with a reason" items (judge-two, judge-product, judge-three, judge-even) costs only 2.0 points, so the script still scores 18. Omitting the whole block-row part costs only 0.5, so the script scores 19.5.

## 4. Gaps again

Part B changes my first list in three ways.
- **Incidence matrix (3(c)): downgraded from blocking to fix.**
  - The gap is real. The official solution uses the definition (rows are edges, columns are nodes) and N(A)=span(1,1,1,1) for a connected graph. No goal and no listed prior knowledge teaches either.
  - The format of B (4×3) forces the orientation, so only the ±1 convention and the nullspace fact are missing.
  - It affects only judge-product (1 point), which is not indispensable. A learner who skips (c) entirely still reaches 19, so passing is possible.
- **Space of matrices.** This stays minor, but the rubric adds an alternative that uses "the linear map B ↦ AB". That is not taught either. It is optional, and the column identification bridges it.
- **Block factor and excluded c₃.** Both stay minor. Goal 2 shows only the lower block factor, and goal 1 shows the excluded third column only for c₃=0.

The rubric and official solution use nothing else untaught. The division by the pivot 2 is covered by the back-substitution goal, and the pivot criterion for invertibility is stated in goal 2.

## 5. Cards

All five cards are correct and consistent with the path. Card 2 is mathematically right: all columns are fixed exactly when n−r+1=n, that is r=1. It is dense but accurate. Card 5 matches goal 3. No card covers the block-row factor or the dimension-count argument for "no matrix of this kind exists".

## Findings

- **fix** · task item 3(c) · The incidence matrix of a directed graph is used but never taught. The definition (rows are edges, columns are nodes, −1 at the start and +1 at the end) and N(A)=span(1,1,1,1) for a connected graph are missing from the path and the prior knowledge. The format 4×3 fixes the orientation. The item is worth at most 1 point and is not indispensable, so passing stays possible (ceiling 19). I downgraded this from "blocking" in my first answer. Define it in the task or teach it.
- **note** · task item 3(c) / judge-product · "The space of all 4×3 matrices" with a basis and dimension extends the vector-space goals, which speak only of subspaces of Rⁿ. The rubric's alternative "nullspace of the linear map B ↦ AB" uses an untaught concept. The learner can bridge the gap by treating matrices as 12-vectors or by columns.
- **note** · task item 2 (block part) · Goal 2 shows only the lower factor [[I,0],[2I,I]]. The task needs the upper form [[I,−I],[0,I]] and a choice of I=I₂ from the formats, which the learner must adapt.
- **note** · goal "Eine Matrix aus der allgemeinen Lösung … rekonstruieren" · The excluded family c₃=t·c₁ with t≠0, with kernel vector (−t,0,1), is not shown. Only the case with e₃ in the kernel (F) is shown. The stated criterion lets the learner derive it.
- **note** · goal "Eine Aussage über Matrizen … beurteilen" · The goal has only two worked examples. It has none on solution counts, column spaces, non-existence by dimension count, or a construction such as C(A)=N(A). The task relies on these, and (e) and the final question lean on the four-subspaces construction from the prior knowledge.
- **fix** · rebuild-choose · The step is a 3.75-point block with no split. A fully checked single matrix earns "Teilpunkte" with no value, and the weights of the right-side check, the exactness proof and the second matrix are not given. Add a breakdown.
- **fix** · factor-complete · The step names x_p=(3,0,0,−1) literally. An equivalent particular solution with a different free-variable setting, giving the same solution set, could lose the point as written. State that any correct particular solution counts.
- **note** · task item 2 · The ban on multiplying out is silent on a post-hoc check of a row of CD, which I did. The rubric penalizes only solutions found from the product. State whether checks are allowed.
- **note** · general · The global scoring rules sit inside the text of rebuild-relations, and the six-step cap sits inside factor-complete. The sentence in rebuild-columns ("…den Richtungsbeziehungen c₁=b/3 und sämtliche Spalten her") is garbled. Move the rules to the top and fix the sentence.
- **note** · rebuild-forbidden · The remark that a chosen column "braucht nicht orthogonal zur ersten zu sein" refers to orthogonality, which the course treats later. Remove it.
- **note** · general · The "true with a reason" items and the block-row idea can be omitted with 18 and 19.5 points respectively, so the pass mark does not require them. Consider an indispensable performance for the true-with-reason half of goal 3 and one for block-row operations.
- **note** · task items 1 and 2 · The task spells out nearly every sub-step ("Prüfe…", "Begründe…", "Gib ein b an, das…"), so reading the questions supplies the solution outline. This lowers demand compared with the MIT exam questions it models.
- **note** · cards · The cards are correct and consistent, but none covers block-row factors or the dimension-count argument for non-existence. Card 2 is dense.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item. The two agree in every place I checked:

- **Learning goals:** all three goal texts and their worked examples match. The checked values are:
  - b = (2,6,−4), the 3×3 matrix and the relations c₁=c₂, c₃=−3c₂.
  - The R⁴ example with v, w, A, B and F.
  - C, D and b = (2,5,−3), with c = (2,1,0), the solution (2,1,0)+t(−4,1,1) and the condition −6b₁+3b₂+b₃=0.
  - The block factor and the special solutions (−4,1,1,0,0,0) and (0,0,0,−4,1,1).
  - The counterexample A, B, AB, BA and the check vector (0,1) → (12,4).
- **Goal images and lecture links:** the image descriptions match, and so do all lecture segments and timestamps.
- **Closing task:** all data are identical, and the pass mark is 17 of 20 in both. The shared data are:
  - Item 1: b = (6,−3,9) and the solution vectors.
  - Item 2: C, D, (6,−4,11), A, M and F.
  - Item 3: statements (a) to (e) and the final question.
- **Model solution:** every number and formula matches, including A, B₁, B₂, c = (3,−1,0), x_p = (3,0,0,−1), the special solutions s₁ = (−3,1,0,0) and s₂ = (2,0,1,0), and the condition −b₁+4b₂+2b₃=0. The block part (F, F⁻¹, s = (3,1,0)) and the examples in 3(a) to 3(e) also match.
- **Scoring:** all 20 steps carry the same points and sum to 20 in both editions. The caps and partial-credit thresholds match (0.5 of 3.75, 0.75, 0.25, the 1.25 ceiling, and the 0.5 + 0.5 split in `judge-product`).
- **Performances and cards:** the four indispensable performances match in steps, partial points and ceilings (16.75, 16.75, 16.25 and 16.75). All five cards match in content.

English edition: equivalent
