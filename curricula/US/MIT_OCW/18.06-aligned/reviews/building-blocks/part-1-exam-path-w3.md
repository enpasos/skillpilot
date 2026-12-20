# Reading of the path · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`37b3558d-5f18-5e77-bdbd-1c9c0693b69f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:d4e5fdc91f87932d79189ec6fcd6793659d354dfad6bb6df2a77d6d41e182b1c` |
| priorKnowledgeSha256 | `sha256:198b243c4242725658065b0cecd765d99bbba8efaa5d72ea4fee0a8929461780` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards), together with the items of the previous reading (path and English comparison) and the block's lines of the fix log, round 2, and asked for the comparison, a grade of the reader's own solution, fair grading, whether each previous item is resolved or declined with a reason that holds (a declined item reopened only by answering that reason), findings decided one by one with a reason, and a verdict. Labels: blocking for categories A to D, for a path that cannot be walked, and for an ambiguity or unstated convention (E, F) that would lead a learner or grader to a wrong result; listed for other E and F items; note for the rest. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of block 16 ("Teil I verbinden")

## 1. The path

**Big question → goals.** The question is "what can you say about a matrix without knowing or computing it fully?" The three goals answer it from three sides: going backwards from solutions to the matrix (goal 1), using factors without multiplying out (goal 2), and judging general statements by proof or counterexample (goal 3). The goals do not build on each other, since each rests only on prior knowledge. The order matches the order of the closing task (items 1, 2, 3), which helps.

**Goal 1: reconstruct a matrix from the complete solution of Ax = b.**
- **Idea.** Differences of solutions lie in N(A). Reading Ax as a combination of columns turns the kernel directions into column relations and x_p into "combination = b".
- **Carrying example.** b = (2,6,−4), x_p = (1,0,1), kernel directions (1,−1,0) and (0,3,1). It gives c₁ = c₂, c₃ = −3c₂, then −2c₂ = b, so all columns are fixed. I checked it and it is correct.
- **Is the step to the general method explicit?** Yes, in prose: "x_p gives b, each kernel direction gives 0". The text also states:
  - when all columns are fixed (r = 1);
  - the extension to a basis when k+1 < n, with the condition "images together with b independent";
  - the criterion "column j is fixed iff e_j lies in span(x_p, kernel)".
- **Variant example.** With only (1,0,1) + c(1,−1,0) given, c₂ = c₁ and c₃ = b − c₁. The rank is 2 exactly when c₁ is off the line through b. This is almost literally the template for the B part of task 1.
- **Redundant directions and the wrong choice F.** The R⁴ example shows redundant directions, and F shows that a wrong free choice enlarges the kernel.
- **What the learner can do afterwards.** Reconstruct a matrix, count k and r, and say which columns are free.

**Goal 2: solve via an invertible factor.**
- **Idea.** N(CD) = N(D), proved by multiplying with C⁻¹. Solve Cc = b by forward substitution, then Dx = c. A zero row of D gives a condition on c and hence on b. Block-row factors preserve the null space.
- **Carrying example.** A 3×3 lower-triangular C and a D with a zero row. It gives x_p, a basis solution, c(b) in general, and the condition −6b₁+3b₂+b₃ = 0. I checked this and it is correct. The block example turns [[D,0],[−2D,D]] into diag(D,D) and reads off the two basis solutions.
- **Is the general method explicit?** Yes. Both the "C then D" scheme and the "left factor keeps N" claim are stated in general form.
- **Weak point.** The block factor is shown only in the lower-left form [[I,0],[2I,I]] with its inverse [[I,0],[−2I,I]]. Task 2 needs the upper-right form with −I. The rule "a block row is added to another" is stated, but the new position and sign are left to the learner.
- **What the learner can do afterwards.** Compute N(B), the complete solution and the solvability condition from factors, and use a block-row factor.

**Goal 3: judge statements.**
- **Idea.** Truth needs an argument covering every case, naming the earlier fact it uses. Falsity needs one concrete counterexample, with hypotheses and failure checked. Statements of the form "no matrix of this kind exists" are statements about all such matrices, so a dimension count proves them and one example refutes them.
- **Carrying examples.** One true statement with a proof (basis under an invertible A), and one false statement with matrices and a check vector (N(AB) ≠ N(BA)). I checked the arithmetic and it is correct.
- **Is the step to the general method explicit?** Partly. The logic of proof versus counterexample is explicit. How to find a counterexample is only "small matrices with many zeros". Neither the hunt for an existence example nor a general-n construction is demonstrated. The incidence matrix and the space of matrices appear nowhere in the path.
- **What the learner can do afterwards.** Do the dimension-counting argument for "no such matrix", and give small counterexamples.

**Order.** Goals 1 and 2 are well matched to their task items. Goal 3 is last and carries the most load for the least teaching: five statements, one of them about graphs and matrix spaces, and a construction for general n.

---

## 2. My solution

### Task 1

**A from the relations.** Write the columns as c₁, c₂, c₃.
- Kernel direction (2,−1,0): 2c₁ − c₂ = 0, so c₂ = 2c₁.
- Kernel direction (0,1,−2): c₂ − 2c₃ = 0, so c₃ = c₂/2 = c₁.
- x_p = (−1,2,0): −c₁ + 2c₂ = −c₁ + 4c₁ = 3c₁ = b = (6,−3,9), so c₁ = (2,−1,3).

Hence c₂ = (4,−2,6) and c₃ = (2,−1,3):

A = [[2,4,2],[−1,−2,−1],[3,6,3]]

**Check.**
- A x_p = −c₁ + 2c₂ = (−2,1,−3) + (8,−4,12) = (6,−3,9) ✓.
- A(2,−1,0) = 2c₁ − c₂ = (4,−2,6) − (4,−2,6) = 0 ✓.
- A(0,1,−2) = c₂ − 2c₃ = (4,−2,6) − (4,−2,6) = 0 ✓.

**Why N(A) has nothing outside the plane.**
- All columns are multiples of (2,−1,3) ≠ 0, so dim C(A) = 1 and r = 1.
- Therefore dim N(A) = 3 − 1 = 2.
- (2,−1,0) and (0,1,−2) are independent: neither is a multiple of the other, or from c(2,−1,0) + d(0,1,−2) = 0 the first coordinate gives c = 0 and the third gives d = 0.
- Two independent vectors in a 2-dimensional space form a basis. So N(A) = their span, and the solution set is exactly x_p + that plane.

**B.** The kernel direction (2,−1,0) gives c₂ = 2c₁. The particular solution gives −c₁ + 2c₂ = 3c₁ = b, so c₁ = (2,−1,3) and c₂ = (4,−2,6).
- **Fixed columns:** 1 and 2. This agrees with the criterion, because span(x_p, kernel) = {x₃ = 0} contains e₁ and e₂ but not e₃.
- **Free column:** c₃.

**Allowed c₃.** Exactly those that are not a multiple of c₁ = (2,−1,3).
- Then c₁ and c₃ are independent, and c₂ = 2c₁ is dependent on c₁.
- So C(B) = span(c₁, c₃) has dimension 2, r = 2, and dim N(B) = 1.
- (2,−1,0) is a nonzero vector in N(B), so it spans N(B).
- With B x_p = b, the solution set is exactly x_p + line.

Two concrete matrices:
- c₃ = (1,0,0): B₁ = [[2,4,1],[−1,−2,0],[3,6,0]].
- c₃ = (0,1,0): B₂ = [[2,4,0],[−1,−2,1],[3,6,0]].

Neither c₃ is a multiple of (2,−1,3), since (1,0,0) and (0,1,0) both have a zero coordinate where (2,−1,3) has none. In both, B x_p = −c₁ + 2c₂ = (6,−3,9) ✓ and B(2,−1,0) = 0 ✓.

**Excluded c₃.** If c₃ = t·c₁, then t·c₁ − c₃ = 0, so (t,0,−1) ∈ N(B). Its third coordinate is −1 ≠ 0, so it is not on the line spanned by (2,−1,0). The rank drops to 1, the kernel becomes 2-dimensional, and the solution set becomes a plane. The case t = 0 is c₃ = 0, where e₃ is in the kernel (like F in the path).

### Task 2

**C invertible.** C is lower triangular with diagonal 2, 1, 1, all nonzero.
- Forward substitution solves Cc = b uniquely for every b.
- Elimination gives pivots 2, 1, 1: row 2 + ½ row 1 = (0,1,0), row 3 − (3/2) row 1 = (0,−2,1), then row 3 + 2·row 2 = (0,0,1).
- So C is invertible.

**N(B).**
- B = CD and C is invertible, so N(B) = N(D).
- D is already reduced: pivots in columns 1 and 4, free variables x₂ and x₃.
- The equations are x₁ + 3x₂ − 2x₃ = 0 and x₄ = 0.
- Basis solutions: (−3,1,0,0) from x₂ = 1, x₃ = 0, and (2,0,1,0) from x₂ = 0, x₃ = 1.
- N(B) = {s(−3,1,0,0) + t(2,0,1,0)}.
- Check: D(−3,1,0,0) has first entry −3+3 = 0, and D(2,0,1,0) has first entry 2−2 = 0 ✓.

**Why this is N(B).**
- If Bx = 0 then C(Dx) = 0, and multiplying by C⁻¹ gives Dx = 0.
- If Dx = 0 then Bx = C·0 = 0.

**Bx = (6,−4,11).** Solve Cc = b by forward substitution:
- 2c₁ = 6, so c₁ = 3.
- −3 + c₂ = −4, so c₂ = −1.
- 9 + 2 + c₃ = 11, so c₃ = 0.

So c = (3,−1,0).
- The zero row of D requires c₃ = 0, which holds.
- Dx = c gives x₄ = −1 and x₁ + 3x₂ − 2x₃ = 3.
- x_p = (3,0,0,−1).
- Complete solution: x = (3,0,0,−1) + s(−3,1,0,0) + t(2,0,1,0).
- Check: D x_p = (3,−1,0), and C(3,−1,0) = (6, −3−1, 9+2) = (6,−4,11) ✓.

**General b.** Forward substitution gives:
- c₁ = b₁/2.
- c₂ = b₂ + b₁/2.
- c₃ = b₃ − 3c₁ + 2c₂ = b₃ + 2b₂ − b₁/2.

So Dx must equal c = (b₁/2, b₂ + b₁/2, b₃ + 2b₂ − b₁/2). Check with b = (6,−4,11): c = (3,−1,0) ✓.

**Solvability.** Bx = b is solvable iff **b₁ − 4b₂ − 2b₃ = 0** (equivalently c₃ = 0). Check with (6,−4,11): 6 + 16 − 22 = 0 ✓.
- *Necessary.* Bx = b ⇔ Dx = c. The third row of D is zero, so (Dx)₃ = 0 for every x and c₃ = 0 is forced.
- *Sufficient.* If c₃ = 0, take x = (c₁, 0, 0, c₂). Then Dx = (c₁, c₂, 0) = c.
- *Violating b.* b = (0,0,1) gives c = (0,0,1) and b₁ − 4b₂ − 2b₃ = −2 ≠ 0. Dx = (0,0,1) is impossible because of the zero row, so there is no solution.

**Block part.** I = I₂ (A has 2 rows).
- **F.** F = [[I, −I],[0, I]]. Then FM = [[I·A − I·0, I·A − I·A],[0·A + I·0, 0·A + I·A]] = [[A,0],[0,A]] ✓.
- **F invertible.** F⁻¹ = [[I, I],[0, I]]. Check: F F⁻¹ = [[I, I−I],[0, I]] = I ✓. It is also the "subtract block row 2 from block row 1" step, and F⁻¹ adds it back.
- **Same null space.** FMx = 0 ⇒ Mx = F⁻¹0 = 0, and Mx = 0 ⇒ FMx = 0. So N(M) = N(diag(A,A)).
- **Basis solution of A.**
  - Row 2 − ½ row 1 = (0,0,3/2), so U = [[2,−6,1],[0,0,3/2]].
  - Pivots are in columns 1 and 3, r = 2, x₂ is free.
  - x₂ = 1 gives x₃ = 0 and 2x₁ − 6 = 0, so s = (3,1,0).
  - Check: A s = (6−6+0, 3−3+0) = 0 ✓.
- **Basis solutions of M.**
  - diag(A,A)(u,v) = (Au, Av), so u and v are each multiples of s.
  - Basis: (3,1,0,0,0,0) and (0,0,0,3,1,0). They are independent, with free variables x₂ and x₅ equal to 1 or 0, and dim N(M) = 2.
  - Check: M(0,0,0,3,1,0) = (A·0 + A s, A s) = 0 ✓.

### Task 3

**(a) True.**
- Let x₁ ≠ x₂ both solve Ax = b. Then v = x₁ − x₂ ≠ 0 and Av = 0.
- N(A) is a subspace, so tv ∈ N(A) for all t.
- x₁ + tv solves Ax = b for every t, and these vectors are pairwise distinct.
- Hence infinitely many solutions.

**(b) False.**
- A = [[1,0],[0,1]], B = [[2,0],[0,2]]. Both have C = ℝ², so the hypothesis holds.
- Take b = (2,2). Ax = b gives x = (2,2). Bx = b gives x = (1,1). The solution sets differ.

**(c) True.**
- A is 5×4. Row of an edge from node i to node j: (Ax)_edge = x_j − x_i.
- Ax = 0 ⇒ x is equal at the two ends of every edge. The graph is connected, so all four entries are equal and N(A) = span(1,1,1,1).
- B is 4×3, so AB is 5×3. Column j of AB is A·(column j of B), so AB = 0 ⇔ every column of B lies in N(A).
- Therefore B = (1,1,1,1)ᵀ(a,b,c), with columns a·1, b·1, c·1.
- All columns are multiples of one vector, so dim C(B) ≤ 1 and rank ≤ 1 (rank 0 for B = 0).
- The set S = {B : AB = 0} is closed under sums and scalar multiples, since A(B₁+B₂) = 0 and A(tB) = 0.
- The three matrices with (a,b,c) = (1,0,0), (0,1,0), (0,0,1) span S. They are independent, since a combination xB₁ + yB₂ + zB₃ has first row (x,y,z). So dim S = 3.

**(d) True.**
- C(A) = N(A) forces dim C(A) = dim N(A), that is r = 3 − r, so 2r = 3.
- No integer r satisfies this.

**(e) False.**
- A = [[0,0,1,0],[0,0,0,1],[0,0,0,0],[0,0,0,0]].
- The columns are 0, 0, e₁, e₂, so C(A) = span(e₁,e₂).
- Ax = (x₃,x₄,0,0) = 0 ⇔ x₃ = x₄ = 0, so N(A) = span(e₁,e₂).
- C(A) = N(A), r = 2 = 4 − 2. This is a 4×4 matrix, so the statement fails.

**For which n?** Exactly for even n.
- *Necessity.* C(A) = N(A) forces r = n − r, so n = 2r is even.
- *Construction.* For n = 2k take A = [[0, I_k],[0, 0]] in k×k blocks.
  - A(u,v) = (v,0).
  - N(A) = {v = 0} = {(u,0)}.
  - C(A) = {(v,0)}.
  - These are the same space, of dimension k.
  - For n = 4 this is the matrix from (e).

---

## 3. Gaps

1. **Task 3(c), graph notions: minor.**
   - *What is assumed:* what "zusammenhängend" means, and the kernel/rank of an incidence matrix. N(A) = span(1,…,1) for a connected graph is taught nowhere in the block or in the listed prior knowledge.
   - *Why it is bridgeable:* the row definition in the task gives Ax directly as x_end − x_start. The rest is a short argument along paths.
   - *Caveat:* a learner who does not already know "connected" has no source for it in the course.

2. **Task 3(c), space of matrices and its dimension: minor, the most exposed gap.**
   - *What is assumed:* 4×3 matrices form a vector space, "AB = 0" defines a subspace, and the dimension can be counted with a basis of matrices.
   - *Why it is not taught:* the prior goals treat vector spaces and subspaces of ℝⁿ and matrices only as operators. Only a lecture link mentions "Räume von Matrizen", and links do not count.
   - *Why it is bridgeable:* the definitions (closure, independence, span) transfer verbatim, or the learner can identify a matrix with a vector in ℝ¹². The first half of (c), rank ≤ 1, does not depend on this.

3. **Task 2, block factor F: minor.**
   - *What is assumed:* the upper-right factor [[I,−I],[0,I]] and its inverse [[I,I],[0,I]].
   - *What the path gives:* only the lower-left factor with ±2I.
   - *Why it is bridgeable:* the pattern "add a multiple of a block row" plus the block-multiplication goal make the transfer routine, and the check is a two-line block product.

4. **Task 3(e) and the final question: minor.**
   - *What is assumed:* finding an existence example, and generalizing it to a block construction for every even n.
   - *What the path gives:* the hint "small matrices with many zeros" and the "build a matrix with prescribed C and N" paragraph of the four-subspaces goal.
   - *Why it is bridgeable:* with n = 4 and the hint, the general block form follows quickly.

5. **Task 3(b): none.** The counterexample needs only definitions, and the hint about small matrices suffices.

I found no blocking gap. Tasks 1 and 2, and items (a), (b), (d), (e) of task 3, are covered by the block and its prior knowledge. The two gaps in (c) are the only places where something is used that the course never introduces.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 16, "Teil I verbinden", with part B

## 1. Comparison with the official solution

My first solution and the official one agree on every item.

**Task 1**
- Both give the same A. The relations are c₂ = 2c₁, c₃ = c₁ and 3c₁ = b, so c₁ = (2,−1,3).
- Both argue r = 1, dim N(A) = 2, and the two kernel vectors are independent.
- For B, columns 1 and 2 are fixed and column 3 is free. The allowed third columns are exactly those outside the line ⟨(2,−1,3)⟩.
- Both exclude the multiples with the vector (k,0,−1) ∈ N(B), which is off the line ⟨(2,−1,0)⟩.
- I used the same concrete matrices B₁ and B₂ as the official solution.

**Task 2**
- N(B) = N(D) with basis solutions (−3,1,0,0) and (2,0,1,0).
- c = (3,−1,0) and x_p = (3,0,0,−1).
- The general c is (b₁/2, b₂ + b₁/2, b₃ + 2b₂ − b₁/2).
- The condition is b₁ − 4b₂ − 2b₃ = 0. Mine is the official equation times −1, which the rubric accepts as a scaling.
- Both violate it with b = (0,0,1).
- F = [[I,−I],[0,I]] and F⁻¹ = [[I,I],[0,I]]. The basis solution of A is (3,1,0), and the basis solutions of M are (3,1,0,0,0,0) and (0,0,0,3,1,0).

**Task 3**
- (a) true, (b) false, (c) true, (d) true, (e) false, and n must be even.
- The counterexamples differ: mine for (b) is A = I, B = 2I with b = (2,2), and mine for (e) is a nilpotent matrix. The official ones are valid too, and the rubric accepts both.
- My even-n construction [[0,I],[0,0]] is also valid.

I rechecked the official arithmetic and found no mathematical error:
- forward substitution in C;
- the equation −b₁ + 4b₂ + 2b₃ = 0;
- FM and F·F⁻¹;
- the rank of A (rows 2 − ½·row 1 = (0,0,3/2));
- the matrix in (e), where Aw₁ = Aw₂ = 0 and the columns are w₁, −2w₁, w₂, −2w₂;
- the block-diagonal construction for even n.

The rubric points sum to 20 (7.75 + 5.5 + 6.75), and the four ceilings of the indispensable performances recompute correctly (16.75, 16.75, 16.25, 16.75). The rubric fits the task text:
- the cap at 1.25 points;
- the ban on multiplying out C·D and on writing M as a 4×6 matrix;
- the concrete-example requirement.

## 2. My grade

| Task | Steps | Points |
|---|---|---|
| 1 | rebuild-relations 0.5, rebuild-columns 1.25, rebuild-check 1.5, rebuild-fixed 0.25, rebuild-choose 3.75, rebuild-forbidden 0.5 | 7.75 |
| 2 | factor-reason 0.5, factor-special 0.25, factor-substitute 0.25, factor-complete 0.5, factor-general 1.25, factor-condition 2.25, factor-block 0.25, factor-block-special 0.25 | 5.5 |
| 3 | judge-two 0.25, judge-column 2.25, judge-product 1, judge-three 0.25, judge-four 2.5, judge-even 0.5 | 6.75 |

The total is **20/20**, so a learner who works as I did passes. One step is slightly thin. In (b) I wrote "both have C = ℝ²" without a reason, though the columns are obviously e₁, e₂ and 2e₁, 2e₂, so I still give the full points.

## 3. Fair grading

**(a) Other correct methods.**
- The grading principle and "Gewertet wird mit dem selbst angegebenen …" are written into the steps where follow-on work matters.
- I found no correct, taught route that the step texts penalize:
  - Direct elimination of Ax = 0 for A gives rank 1 and so satisfies the "mit dem Rang" demand.
  - An affine-combination proof for (a) is equivalent to the stated difference argument.
  - A 1×1 counterexample for (b) is named as valid.
  - General versus per-matrix proofs for B are covered by "gemeinsamer Beweis".
- The restrictions (no multiplying out, no 4×6 matrix, a rank argument) are already in the task text, as the fix log says.

**(b) Small errors.**
- A small slip costs at most 0.5, only in its own step.
- Follow-on steps are scored with the learner's own values, stated explicitly in rebuild-check, rebuild-fixed, factor-complete and factor-block-special.
- The 1.25 cap in task 2 treats a small slip that produces c₃ ≠ 0 as "present".
- This is fair.

**(c) Omitting an indispensable performance.**
- Each of the four indispensable performances caps the script below 17, and the recomputed ceilings are correct.
- Goal 1 is carried by `admissible-b`, goal 2 by `solution-through-factors` and `general-condition`, and goal 3 by `checked-counterexamples`.
- So every goal has a performance whose omission fails.
- Weak points: the true-statement proofs (a), (c), (d) are worth 1.5 points in total, and the block part is worth 0.5. Both can be skipped and the script still passes (18.5 and 19.5). This is a distribution wish, not an error.

## 4. Gaps again

Part B adds nothing new. The official solution uses exactly what my first gap list named:
- **Task 3(c), kernel of the incidence matrix.** The kernel N(A) = ⟨(1,1,1,1)⟩ for a connected graph is not taught. The rubric states it without requiring a derivation.
- **Task 3(c), matrix space.** The dimension of a space of matrices is not taught. The rubric also accepts the equivalent identification with triples of vectors on the line.
- **Task 2, upper-right block factor.** The path only shows the lower-left factor with ±2I. F and F⁻¹ are bridgeable by the stated rule and the block-multiplication goal.

Everything in tasks 1 and 2 and in 3(a), (b), (d), (e), and the even-n construction, is covered by the path. The four-subspaces paragraph on building a matrix with prescribed C and N is a close model for (e). All gaps are bridgeable and none is blocking.

## 5. Cards

All five cards are correct and consistent with the path.
- Card 2 says "genau bei Rang r = 1", which matches "k+1 = n, also genau bei r = 1". The count n−r+1 = n is right because b ≠ 0 makes x_p independent of the kernel. The remark that higher rank leaves a free part is also right.
- Cards 1, 3 and 4 restate the goal texts accurately.
- Card 5 matches goal 3.

No card contradicts the rubric.

## 6. Earlier items

None are listed.

## Earlier items
None.

## Findings
- **listed (F)** · task 3(c) · "zusammenhängend" is not defined for a directed graph, and N(A) = ⟨(1,1,1,1)⟩ for a connected graph is taught nowhere. The task defines the incidence matrix by rows, so Ax is x_end − x_start on each edge. · Reason for the label: a careful learner reads "connected" as weakly connected, or as strongly connected, which implies weakly connected. Either reading gives the same kernel, so no wrong result follows, and so it is not blocking.
- **listed (E)** · step `judge-product` · The step says "für den zusammenhängenden Graphen der Geraden durch (1,1,1,1)" without saying whether this kernel must be derived or may be asserted. The task text demands a justification that names a previously learned fact. · Reason for the label: a careful grader following the task text demands the short derivation. The worst case is an undeserved 0.5 point out of 20, and no learner is misled.
- **note** · task 3(c) / goal "Eine Aussage über Matrizen … beurteilen" · The dimension of a space of matrices and the subspace claim for {B : AB = 0} are not taught. Only a lecture link mentions "Räume von Matrizen". · Reason for the label: the closure and independence definitions transfer verbatim, or B can be identified with a vector in ℝ¹². The rubric accepts the identification, and the second half of `judge-product` is worth only 0.5 point, so this is a demand remark.
- **note** · step `factor-block` and goal "Über einen invertierbaren Faktor lösen" · The path shows only [[I,0],[2I,I]] with inverse [[I,0],[−2I,I]], while the task needs the upper-right form [[I,−I],[0,I]]. · Reason for the label: the stated rule "add a multiple of a block row", the block-multiplication goal and a two-line check make the transfer routine. A learner can also solve for F blockwise.
- **note** · general (point distribution) · Proofs of true statements (a), (c), (d) carry 1.5 points and the block part 0.5, so both can be skipped with a pass. `factor-general` carries 1.25 for a short substitution. · Reason for the label: this concerns the distribution of points, not an error, and every goal still has an indispensable performance.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions line by line, in Part A and Part B. I checked these points:

- **Goal texts and worked examples:**
  - The matrices, vectors and numbers agree. These include the rebuilt A from the (1,0,1) solution set and the R⁴ example with v, w and the maps A, B, F.
  - The C, D, b example agrees: c = (2,1,0), the general c, the condition −6b₁+3b₂+b₃=0 and the block special solutions.
  - The N(AB) vs N(BA) counterexample agrees, with AB, BA, (0,1) and (12,4).
- **Goal images and lecture segments:** The goal images and their numbers agree. The lecture segments and timestamps agree.
- **Closing task:** The pass mark (17 of 20), the slip rules and the 1.25-point cap on the work with C and D agree.
  - Task 1 asks for the same things in both editions, with the same matrices and vectors.
  - Task 2 uses the same C, D, b, A and M, and the same cap.
  - Task 3 has the same statements (a)–(e) and the same final question.
- **Official solution:** All numbers match. These include the rebuilt A, B₁, B₂, the excluded third column k(2,−1,3), the pivots 2, 1, 1, c = (3,−1,0), x_p = (3,0,0,−1), the condition −b₁+4b₂+2b₃=0, F and its inverse, the special solution (3,1,0), and the counterexamples for (b) and (e). The verdicts agree: (a) true, (b) false, (c) true, (d) true, (e) false.
- **Scoring:** All 22 steps carry the same points, and both editions total 20. The 3.75-point split in `rebuild-choose` (0.5/0.5/1.25 and 0.25/0.25/1) is the same. The caps (0.5, 0.25, 0.75, 1.25) and the conditions on partial credit also match.
- **Indispensable performances:** The four performances have the same steps, partial points and ceilings (16.75, 16.75, 16.25, 16.75).
- **Cards:** All five cards say the same thing.

English edition: equivalent
