# Reading of the path · Lösbarkeit und der Nullraum

| | |
|---|---|
| Block | Lösbarkeit und der Nullraum (`3f9769b8-a382-5d4b-a7ff-19ac4915adf0`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:045f5b4f542a8db41bf7e59aa2a3c4ec3ee127f3c77955fa5b99f6f7b93e0ba6` |
| priorKnowledgeSha256 | `sha256:095da31084fc55f1e5cdff05ad55e58fdbe860af272b676bca41303a4f6a6a7d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of block 9 "Lösbarkeit und der Nullraum"

## 1. The path

**Big question → Goal 1 (solvability via C(A)).**
- **What it teaches.** Ax = b is solvable exactly when b ∈ C(A). The solution vector holds the weights of a combination of the columns.
- **What carries it.** The worked example uses A with columns (1,0,2), (3,1,5). Rows 2 and 1 fix the weights x₂ and x₁, and row 3 is then checked. This gives one solvable b and one unsolvable b, with a "same left-hand side, one entry changed" contrast.
- **From example to method.** The step to the general method is explicit. The next paragraph treats arbitrary (b₁,b₂,b₃), fixes the weights from the first two rows, and derives b₃ = 2b₁ − b₂. The text calls this "notwendig und hinreichend" and says why both directions hold.
- **What the learner can do afterwards.**
  - Test a given b.
  - Derive the condition on b for a 3×2 matrix.
  - Build a solvable b from a chosen x.
  - Produce an unreachable b.
- **Appended columns.** The text says only that appending the sum of the two columns changes nothing. Prior knowledge adds that a column that is a combination of the others adds nothing new. The converse (a column outside C(A) enlarges the set) is never stated.
- **Limits of the method.** "Use the first two rows" works only because that 2×2 block is solvable. The text says only "bleiben Gewichte frei, prüfe alle übrigen Bedingungen". It does not say what to do when the first rows are dependent.

**Goal 2 (nullspace).**
- **What it teaches.**
  - N(A) ⊂ ℝⁿ, in contrast to C(A) ⊂ ℝᵐ.
  - The subspace proof from A0 = 0 and closure under sum and multiples.
  - Determining N(A) by elimination, free variables and back substitution.
  - A null vector gives the weights of a column combination that equals 0.
  - Solution sets for b ≠ 0 are never subspaces.
  - Building a matrix with a prescribed kernel.
- **What carries it.** The 2×3 example has one free variable and a line as kernel. It also gives two solutions of Ax = (4,−2) whose sum leaves the solution set. The kernel-construction paragraph treats a line in ℝ² by writing down one equation and repeating the row.
- **From example to method.** The general method is stated in prose. The example has only one free variable and no zero row after elimination.
  - Two free variables, written as a combination of fixed vectors, are never demonstrated.
  - The complete solution set of a consistent system with b ≠ 0 and free variables is never demonstrated. Only the classification goal, in one sentence, covers that case.
  - The reverse construction is shown only for a line in ℝ² (guessable by swapping and negating entries). Nothing shows how to get an equation for a plane in ℝ³ from two spanning vectors.
- **What the learner can do afterwards.** Compute small nullspaces, prove the subspace property, and decide subspace or not for solution sets. The learner can also build a kernel in ℝ² and read null vectors as column relations.

**Order.** Goal 1 first, then goal 2, is sensible. Goal 2's reading of a null vector as a column relation connects back to goal 1's "a column adds nothing". No goal integrates the two ideas, as closing task item 2 does when it asks for C(B) and N(B) together. The reverse construction with a prescribed first column in item 2 is the largest transfer from what is taught.

## 2. My solution

### Task 1
A has columns a₁ = (3,1,2) and a₂ = (1,2,−1).

**Condition.**
- Rows 1 and 2 read 3x₁ + x₂ = b₁ and x₁ + 2x₂ = b₂.
- Row 1 minus 3·row 2 gives −5x₂ = b₁ − 3b₂, so x₂ = (3b₂ − b₁)/5.
- Then x₁ = b₂ − 2x₂ = (2b₁ − b₂)/5.
- Row 3 demands 2x₁ − x₂ = (4b₁ − 2b₂ − 3b₂ + b₁)/5 = b₁ − b₂.
- So the condition is **b₃ = b₁ − b₂**.

**Both directions.**
- *Necessary:* if b = Ax, then b₃ = 2x₁ − x₂ = (3x₁ + x₂) − (x₁ + 2x₂) = b₁ − b₂.
- *Sufficient:* if b₃ = b₁ − b₂, the weights above reproduce rows 1 and 2 by construction. Row 3 then gives b₁ − b₂ = b₃, so all three components match.
- *Check:* a₁ gives 3 − 1 = 2 and a₂ gives 1 − 2 = −1.

**Unreachable right-hand side.**
- Take (0,0,1). Rows 1 and 2 with b₁ = b₂ = 0 force x₂ = 0 and then x₁ = 0. Row 3 then gives 0 ≠ 1.
- Equivalently, b₃ = 1 ≠ 0 = b₁ − b₂.

**b = (4,t,3).**
- Solvable iff 3 = 4 − t, so **t = 1**.
- Then x₂ = (3 − 4)/5 = −1/5 and x₁ = (8 − 1)/5 = 7/5.
- The solution is **x = (7/5, −1/5)**, and it is unique because both columns have pivots.
- Combination: (7/5)(3,1,2) − (1/5)(1,2,−1) = (21/5 − 1/5, 7/5 − 2/5, 14/5 + 1/5) = (4,1,3). ✓

**p − 2q.**
- If p = Ax and q = Ay, then p − 2q = A(x − 2y).
- So yes, it is reachable, because C(A) is a subspace.

**Chosen x.**
- Take x = (1,2). Then b = 1·a₁ + 2·a₂ = (3+2, 1+4, 2−2) = (5,5,0).
- It lies in C(A) because it is a combination of the columns. Also 0 = 5 − 5. ✓

**Appending b as a third column.**
- Any combination c₁a₁ + c₂a₂ + c₃b equals (c₁ + c₃)a₁ + (c₂ + 2c₃)a₂.
- So the set of reachable right-hand sides is unchanged: still the plane b₃ = b₁ − b₂.

**General third column c = (c₁,c₂,c₃).**
- *If c ∈ C(A):* write c = ua₁ + va₂. The same substitution as above shows the set is unchanged.
- *If c ∉ C(A):* the new matrix reaches c with weights (0,0,1), but C(A) does not contain c, so the set grows.
- So exactly the columns with **c₃ = c₁ − c₂** leave the set unchanged.

### Task 2

**Elimination for N(B).**
- Swap rows 1 and 2, giving R₁ = (1,1,−1,3), R₂ = (2,−1,4,1), R₃ = (1,4,−7,8).
- R₂ − 2R₁ = (0,−3,6,−5). R₃ − R₁ = (0,3,−6,5).
- Adding these two rows gives (0,0,0,0).
- Echelon system: x₁ + x₂ − x₃ + 3x₄ = 0 and −3x₂ + 6x₃ − 5x₄ = 0.
- The free variables are x₃ = s and x₄ = 3u (the 3 avoids fractions).
- Then x₂ = 2s − 5u and x₁ = −x₂ + x₃ − 3x₄ = −s − 4u.

**N(B) = { s(−1,2,1,0) + u(−4,−5,0,3) : s,u ∈ ℝ }.**
- *Why these and only these:* row operations are reversible, so the solutions are unchanged. The zero row imposes no condition. The free variables are arbitrary and the pivot variables are determined. Every solution therefore has this form, and every such vector satisfies both echelon equations.
- *Check:* (−1,2,1,0) gives −2−2+4 = 0, −1+2−1 = 0 and −1+8−7 = 0. (−4,−5,0,3) gives −8+5+3 = 0, −4−5+9 = 0 and −4−20+24 = 0.

**Bx = (5,1,−2).**
- Right side after the swap: (1,5,−2). Then R₂ − 2R₁ gives 3, and R₃ − R₁ gives −3. Their sum is 0, so the system is consistent.
- −3x₂ + 6x₃ − 5x₄ = 3 gives x₂ = 2s − 5u − 1, and x₁ = 1 − x₂ + x₃ − 3x₄ = 2 − s − 4u.
- All solutions: **(2,−1,0,0) + s(−1,2,1,0) + u(−4,−5,0,3)**.
- The justification is the same as for N(B): equivalent steps, free variables arbitrary, pivot variables determined.
- Check: B(2,−1,0,0) = (5,1,−2). ✓

**Description of N(B) and C(B).**
- N(B) is the set of all combinations of two vectors, neither a multiple of the other, in ℝ⁴. It is a two-dimensional "plane" through 0 in ℝ⁴. The surrounding space is ℝ⁴.
- C(B) lies in ℝ³. Columns (2,1,1) and (−1,1,4) are not parallel, so they span a plane.
- The null vectors give the column relations a₃ = a₁ − 2a₂ and 3a₄ = 4a₁ + 5a₂. Columns 3 and 4 therefore add nothing. Check: a₁ − 2a₂ = (4,−1,−7) and (4a₁ + 5a₂)/3 = (1,3,8).
- So C(B) is the plane **b₁ − 3b₂ + b₃ = 0** in ℝ³. Applying the same elimination to a general right-hand side gives this condition.

**A null vector checked on the columns.**
- (−1,2,1,0) gives −(2,1,1) + 2(−1,1,4) + (4,−1,−7) = (−2−2+4, −1+2−1, −1+8−7) = 0. ✓

**Two solutions and the subspace question.**
- With s = u = 0 we get (2,−1,0,0). With s = 1, u = 0 we get (1,1,1,0), and B(1,1,1,0) = (5,1,−2). ✓
- The solution set is no subspace, because B0 = 0 ≠ (5,1,−2).
- Also, the sum of two solutions maps to 2·(5,1,−2).

**Proof that N(M) is a subspace.**
- Let M be an m×n real matrix.
- M0 = 0, so N(M) ⊂ ℝⁿ is nonempty.
- If Mv = 0 and Mw = 0, then M(v+w) = Mv + Mw = 0 and M(cv) = cMv = 0.

**Backward task.** The solution set is (1,1,1) + s(1,2,1) + t(−2,1,1).
- *Column route, using goal 2.*
  - D(1,2,1) = 0 gives c₁ + 2c₂ + c₃ = 0.
  - D(−2,1,1) = 0 gives −2c₁ + c₂ + c₃ = 0.
  - Subtracting gives c₂ = −3c₁, and then c₃ = −c₁ + 6c₁ = 5c₁.
  - With c₁ = (1,−2,3): D = [[1,−3,5],[−2,6,−10],[3,−9,15]].
- *d.* The vector (1,1,1) must solve Dx = d, so d = D(1,1,1) = (1−3+5)(1,−2,3) = **(3,−6,9)**.
- *Why exactly these solutions.*
  - Dx = (x₁ − 3x₂ + 5x₃)(1,−2,3).
  - So Dx = d iff x₁ − 3x₂ + 5x₃ = 3.
  - Solving with x₂ and x₃ free: x₁ = 3 + 3x₂ − 5x₃. Setting s = x₂ − x₃ and t = 2x₃ − x₂ matches the stated form.
  - Check: (1,1,1) + s(1,2,1) + t(−2,1,1) has components 1 + s − 2t, 1 + 2s + t and 1 + s + t. Equating with (x₁,x₂,x₃) gives s = x₂ − x₃ and t = 2x₃ − x₂ − 1... shifted by (1,1,1) accordingly. This is consistent with the equation above.
  - Conversely, both direction vectors satisfy x₁ − 3x₂ + 5x₃ = 0, and (1,1,1) gives 3.
- D is uniquely determined: every row must be a multiple of (1,−3,5), and the first column fixes the multiples.

## 3. Gaps

1. **Task 2, backward construction (pass-critical).** The path teaches only a guessed single equation for a line in ℝ².
   - Not taught: finding an equation or normal row for a plane from two spanning vectors in ℝ³; that every row of D must be a multiple of it; that the first column fixes the multiples; and that the solution set is a particular solution plus N(D).
   - A learner can bridge this by solving a small homogeneous system, for example via the column-relation reading of null vectors in goal 2. But the link is not drawn.
   - The equality "plane x·n = 0 equals span of the two vectors" needs a mutual-expression argument that is never shown.
   - **Minor**, with a high risk of failure at this item. A learner who does not see the column or row-unknown trick is stuck.
2. **Task 1, general third column.** The converse (a column outside C(A) changes the set) is not stated. Only the sum example and the prior-knowledge sentence about dependent columns exist.
   - **Minor.**
3. **Task 2, elimination and solution sets for non-square matrices.**
   - The elimination and classification goals are stated for square systems.
   - Goal 2 shows only a 2×3 example with one free variable and no zero row.
   - Two free variables, a zero row (0 = 0) and the full solution set of a consistent b ≠ 0 system are not demonstrated.
   - **Minor.**
4. **Task 2, "Ebene in ℝ⁴".** Prior knowledge lists subspaces of ℝ² and ℝ³ only, and no notion of dimension exists. The learner can describe N(B) as the set of combinations of two non-parallel vectors, but the term "plane in ℝ⁴" is not covered.
   - **Minor.**
5. **Task 2, C(B) from null vectors.** That a null vector with a nonzero coefficient on a free column makes that column a combination of the others is not drawn out. The learner can solve a₃ = a₁ − 2a₂ from "−a₁ + 2a₂ + a₃ = 0", but must see it.
   - **Minor.**
6. **Goal 1, choice of rows.** The method "use the first two rows" has no stated alternative when those rows are dependent. This does not affect task 1, where the block is solvable.
   - **Minor** (irrelevant to the closing task).

No gap is blocking in the strict sense.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 9 "Lösbarkeit und der Nullraum", part B

## 1. Comparison with the official solution

I recomputed every number in the official solution and found no mathematical error. The scoring steps fit the task text.

| Item | Official | My first answer | Verdict |
|---|---|---|---|
| Condition | b₃ = b₁ − b₂, weights x₂ = (3b₂ − b₁)/5, x₁ = (2b₁ − b₂)/5 | identical | agree |
| Unreachable b | (0,0,1) | (0,0,1) | agree |
| (4,t,3) | t = 1, x = (7/5, −1/5), combination (4,1,3) | identical | agree |
| p − 2q | A(u − 2v) | same | agree |
| Chosen x | (1,1) → (4,3,1) | (1,2) → (5,5,0), which satisfies b₃ = b₁ − b₂ | both correct |
| Appended column | unchanged iff the column lies in C(A) | same, including the converse | agree |
| N(B) | s(−1,2,1,0) + t(−4/3,−5/3,0,1) | s(−1,2,1,0) + u(−4,−5,0,3) | same plane, rescaled direction |
| Solutions of Bx = (5,1,−2) | (2,−1,0,0) + N(B) | same | agree |
| C(B) | plane b₁ + b₃ = 3b₂ | b₁ − 3b₂ + b₃ = 0 | same |
| Null vector check | (−4,−5,0,3) gives 0 | (−1,2,1,0) gives 0 | both correct |
| D, d | columns c, −3c, 5c; d = (3,−6,9) | identical | agree |

Where the two differ in wording, the official solution is the cleaner one:
- **Reverse direction of the D argument.** My first answer's check contains a slip. It writes "t = 2x₃ − x₂" and later "t = 2x₃ − x₂ − 1 … shifted", and it never re-derives the first component. The correct relations are s = y − z, t = 2z − y − 1 and x = 3 + 3y − 5z, as in the official solution.
- **"Plane in ℝ⁴".** The official solution avoids the term, and my first answer did not need it.

## 2. My grade (rubric as written)

| Step | Earned of | Basis |
|---|---|---|
| solvable-every | 3 of 3 | condition, row relation, weights and row-3 check, (0,0,1) |
| solvable-construct | 0.25 of 0.25 | b = (5,5,0) with the column-combination reason |
| solvable-weights | 0.5 of 0.5 | |
| solvable-parameter | 0.5 of 0.5 | |
| solvable-closure | 0.25 of 0.25 | |
| solvable-column | 0.25 of 0.25 | the converse is included |
| nullspace-vector | 0.25 of 0.25 | |
| nullspace-line | 3 of 3 | both sets, reversibility and free variables stated |
| nullspace-proof | 3 of 3 | there is no explicit "also Unterraum" sentence, see the finding on this below |
| nullspace-shifted | 0.25 of 0.25 | |
| nullspace-backward | 0.25 of 0.25 | |
| nullspace-construct | 0.25 of 0.5 | D, d correct; the reverse-parameter slip and the unverified first component cost 0.25 |

Sum: 3 + 0.25 + 0.5 + 0.5 + 0.25 + 0.25 + 0.25 + 3 + 3 + 0.25 + 0.25 + 0.25 = **11.75 of 12**.

The strict floor is 11.25: 0.5 more is lost if the missing closing sentence is penalised. The joint cap is not triggered, because the slip is small, the correct t appears, and the exception sentence of the cap rule applies. A learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Alternative methods.**
- **Plane route for solvability.** Both columns satisfy b₃ = b₁ − b₂ and are non-collinear, so they span that plane. The step text lists this route, so it earns 0.25 + 0.25 + 2.25 + 0.25 = 3 and a total of 12.
- **Pivot route.** Elimination on [A|b] with symbolic b also earns 3.
- **Closure proof.** M(au + bv) = aMu + bMv = 0, or the row-wise intersection argument, earns the full 3. Both are expressly allowed.
- **Different free variables or a shifted kernel for N(B).** These count under "andere Parameter" and "begründete Verschiebung".
- **Cross-product normal for D.** D is unique, so it gives the same D and full credit.

Two routes are borderline:
- **Column-relation route to N(B).** Solve a₃ = a₁ − 2a₂ and 3a₄ = 4a₁ + 5a₂ by 2×2 elimination, then argue from the independence of a₁, a₂. This is correct and complete, but the task says "durch Elimination" and the step text asks for an elimination step in the homogeneous system. A strict grader could give nullspace-line only 0.5, which means 12 − 2.5 = 9.5, a fail.
- **Shift route with a bare principle.** "Particular + kernel" asserted without the A(x − p) = 0 line is not "begründet" and gets 0.75 in that step.

**(b) Small errors.**
- **Slip in x₁ (probe).** The script writes x₁ = (2b₁ + b₂)/5, so row 3 gives b₁ − b₂/5. Loss: solvable-every −0.5 (2.5 of 3). Total 12 − 0.5 = 11.5. The rule says follow-on work keeps full points, and the cap is not triggered.
- **Sign slip −14u in the kernel vector.** Loss: nullspace-line −0.5. If the script then checks that vector, overlooks a non-zero result and confirms it, nullspace-vector −0.25 as well. Total 11.5 or 11.25. The inhomogeneous solution formula follows correctly and keeps its points.
- **Label slip N(M) ⊂ ℝᵐ in the proof.** At most −0.5. Total ≥ 11.5.
- **One wrong entry of D, with honest checking.** Reading A: nullspace-construct −0.25 and nullspace-backward −0.25, total 11.5. Reading B: the shared cap "falsch" fires, so the trio is capped at 1.5 and the total is 8.25 + 1.5 = 9.75, a fail. The sentence "Ein kleiner Fehler … löst sie nicht aus" decides for reading A.
- **Persistent contradictory condition.** A script that keeps both b₃ = b₁ − b₂ and a slip-derived b₃ = b₁ − b₂/5 loses the sufficiency part, 12 − 2.25 = 9.75. Whether that is a slip or a "beibehaltener Irrtum" is left to the grader.

**(c) Omission ledgers.** Each shows the strongest script that avoids the core and still earns everything else. Everything outside the omitted step totals 9.0.

| Performance omitted | Script and steps | Sum |
|---|---|---|
| `solvability-condition` | Bare condition 0.25, necessity via row 3 = row 1 − row 2 gives 0.25, (0,0,1) gives 0.25. The 2.25 for the equivalence is 0. The one-direction cap of 0.75 is met. | 0.75 + 9.0 = **9.75** < 10 |
| `nullspace-subspace-proof` | M0 = 0 gives 0.25, sum-closure for general M gives 0.25, scalar multiples omitted. The p − 2q work earns nothing here by explicit rule. | 0.5 + 9.0 = **9.5** < 10 |
| `whole-nullspace` | Spaces 0.25, C(B) plane 0.25, one elimination step 0.25, with the correct bare kernel and solution set plus vector plugging, which the step text says cannot replace the derivation. The 2.25 is 0. Joint trio 0.75 + 0.25 + 0.5 = 1.5, which is within the cap. | 0.75 + 9.0 = **9.75** < 10 |
| Backward construction (not registered, but pass-critical) | The group of nullspace-line, backward and construct is capped at 1.5, losing 2.25. | 12 − 2.25 = **9.75** < 10 |

- **Inverse check for `solvability-condition`.** The t-family computation gives weights only for b = (4,t,·). That is a single slice of the plane, not the general proof, so it does not establish the core.
- **Inverse check for `nullspace-subspace-proof`.** The scalar closure used for C(A) does not transfer to N(M).
- **Inverse check for `whole-nullspace`.** One elimination step does not establish completeness.
- **Declared ceilings.** The declared ceilings 9.75, 9.5 and 9.75 are arithmetically right and attainable. They credit half-performed work: a general necessity argument, one operation, one elimination step. A full omission would give 9.5, 9.25 and 9.5. This changes no pass or fail outcome.
- **Goal coverage.** Goal 1 is covered by the solvability performance. Goal 2 is covered by the proof and by the whole-nullspace performance, plus the backward cap. No script passes without an indispensable performance.

## 4. Gaps again

- **Appended-column converse.** The rubric needs it (0.25). The path never states it, but it follows from "b ∈ C(A) iff solvable".
- **Non-square elimination.** The block's rubric uses elimination on a 3×4 system with a zero row and two free variables. The elimination goals are stated for square systems, and goal 2 demonstrates only one free variable. The method itself is stated in prose.
- **Reverse construction.** This is the largest transfer, and it is pass-critical. The path teaches only a line in ℝ² and the Zeilenbild skill of computing the right-hand side from a point. A plane in ℝ³ from two directions needs an equation row, multiples forced by the first column, and the equality of sets. All of this is reachable with goal 2 plus school mathematics. The rubric also accepts "particular solution + kernel", which the path never states. Elimination with a right-hand side avoids it.
- **Withdrawn from my first list.** Gap 4 (plane in ℝ⁴): the rubric only asks for combinations of two non-multiple vectors. Gap 5 (C(B) from null vectors): the official solution checks columns against the plane equation directly. Gap 6 (choice of rows): it never affected the closing task.
- **Nothing else.** The alternative proof via row equations and intersection uses only facts from the prior-knowledge goals.

## 5. Cards

Both cards are correct and match what goals 1 and 2 teach. Neither is shared, so no release condition applies. No finding.

## Findings

- **note** · general · The declared ceilings (9.75, 9.5, 9.75) include partial work of the named performances themselves (a general necessity argument, one operation, one elimination step). A literal full omission would give 9.5, 9.25, 9.5. All values are attainable and below the pass mark 10. · Reason for the label: the arithmetic is attainable and no outcome changes, so this is a wording point, not an error.
- **note** · general (indispensable list) · The task text and the shared cap make the backward construction pass-critical (a script without it reaches at most 9.75). It is missing from the registry of indispensable performances. · Reason for the label: the rubric itself enforces the cap, so grading is unaffected.
- **listed (E)** · step `nullspace-line` · "Aus der Rechnung muss folgen … Umkehrbare Schritte … zeigen beides unmittelbar" against "begründete Verschiebung": a full elimination with free x₃, x₄ and no reversibility sentence could score 3 or 0.75, and a missing justification for one set costs all 2.25. · Reason for the label: the "Formhilfe" clause and the "from the calculation" wording favour credit for calculation-only scripts, and a bare "particular + kernel" is clearly unjustified. A careful grader reaches the intended result.
- **listed (E)** · step `nullspace-line` · "Durch Elimination" is required, but the column-relation route (2×2 weight eliminations plus independence of a₁, a₂) is correct, complete and uses elimination in a loose sense. It could be scored 0.5 (total 9.5) or 3. · Reason for the label: the task expressly demands elimination on B, so a strict reading is defensible and not a wrong result.
- **listed (E)** · shared cap (`nullspace-line`, `nullspace-backward`, `nullspace-construct`) · "Ist es falsch" against "kleiner Fehler löst sie nicht aus": one wrong entry of D with correct method gives 11.5 or 9.75. · Reason for the label: the explicit small-error exception resolves it for a careful grader.
- **listed (E)** · step `nullspace-proof` · The 0.5 for "daraus begründeten Unterraumschluss" does not say whether an explicit concluding sentence is required, so a script with all closures but no "also Unterraum" scores 2.5 or 3. · Reason for the label: it is only 0.5 and the prior-knowledge criterion (nonempty plus two closures) makes the lenient reading natural; only a script already at the margin could flip.
- **note** · goal "Den Nullraum einer Matrix bestimmen …" / task 2, backward · The reverse construction for a plane in ℝ³ with a particular solution and a first-column constraint goes beyond the worked line in ℝ², but it is reachable with goal 2, the Zeilenbild skill and school mathematics. · Reason for the label: it is a demanding transfer but walkable, so the path is not blocked.
- **note** · goal "Mit dem Spaltenraum entscheiden …" / step `solvable-column` · The converse "a column outside C(A) enlarges the reachable set" is required but not stated. · Reason for the label: it follows in one line from the taught equivalence and carries 0.25.
- **note** · goal "Den Nullraum einer Matrix bestimmen …" / step `nullspace-line` · Elimination on a 3×4 matrix with a zero row and two free variables is not demonstrated, and the elimination goals are square-only. · Reason for the label: the goal text states the method generally, so a careful learner can apply it.
- **note** · general · In my first answer's reverse-direction check, "t = 2x₃ − x₂" omits the −1 and the first component is never re-derived. It is graded as a small slip (−0.25) and does not trigger the joint cap. · Reason for the label: the slip is in my script, not in the course material, and its cost is minor.

Verdict: confirmed

## Call 3 · English edition

# Audit

## Goal 1: Decide with the column space whether $A\mathbf{x}=\mathbf{b}$ is solvable
- **Goal text.** Both editions give the same criterion ($\mathbf{b}\in C(A)$, weights equal solution). Both give the same two-column and $\mathbb{R}^3$ "at most a plane" statement, the same procedure (choose $\mathbf{x}$ first; check the remaining equations; free weights; "only when no choice works") and the same final claim about appending the column sum.
- **Worked numbers.** Both give $A$ with columns $(1,0,2)$ and $(3,1,5)$, and $\mathbf{b}=(4,2,6)$ with $x_2=2$, $x_1=-2$. The third row check is $2(-2)+5\cdot2=6$. For $(4,2,7)$ the third row gives $6\ne7$. The general condition $b_3=2b_1-b_2$ with $x_2=b_2$, $x_1=b_1-3b_2$ is identical.
- **Comic and image.** Both give the same panels, cases and the same Pilot answer: $b_3=9$, $\mathbf{x}=(2,1)$. I checked $2(1,0,2)+(3,1,5)=(5,1,9)$. Image text, alt text and lecture segment (16:00.970–24:38.650) are the same.

## Goal 2: Find the nullspace and show it is a subspace
- **Goal text.** Both editions have the same definition and ambient spaces ($N(A)\subset\mathbb{R}^n$, $C(A)\subset\mathbb{R}^m$). Both give the same closure computation, the same free-variable procedure, the same "no free variable gives only the zero vector", and the same statement that $\mathbf{b}\ne\mathbf{0}$ never gives a subspace.
- **Worked numbers.** Both use the same $A$ and the same $(1,-1,-1)$. Row 2 minus ⅓ row 1 gives $\tfrac{10}{3}x_2-\tfrac{10}{3}x_3$, which I rechecked. Then $x_1=-x_3$. The solutions of $A\mathbf{x}=(4,-2)$ are $(0,0,1)$ and $(1,-1,0)$, and their sum gives $(8,-4)$. The construction uses $2x+3y=0$ and rows $(2,3),(4,6)$.
- **Comic and image.** Panels, alt text (including its $x_3(-1,1,1)$ form), core idea, Pilot answer, image text and both lecture segments (28:12.400–36:31.030 and 36:46.590–45:25.080) are the same.

## Prior-knowledge list and full texts
All 11 goals are listed in both editions with the same ids. I compared the full texts and found the same numbers in each:
- The $(7,0)$ example.
- $x+y=3$ and $x+2y=5$ meeting at $(1,2)$.
- $3x+4y=15$, $6x+9y=33$ with multiplier 2.
- The $z=1$, $2y-z=5$, $y+z=4$ pivoting example, ending in $-3z=-3$.
- Back substitution giving $z=3$, $y=4$, $x=1$.
- The $t=2$ and $t=9$ classification examples, with points $(3,0)$, $(5,1)$ and target $(3,8)$.
- The planes $x-y+2z=0$ and $2x+y-z=0$, whose intersection is spanned by $(1,-5,-3)$. The union counterexample $(1,3,1)+(1,-1,1)=(2,2,2)$ also matches.
- $A(2,-1)=(-1,-1,-1)$.
- The plane $2x-y+z=0$ with columns $(1,2,0)$ and $(0,1,1)$.

The task-only requirements (the "a=0" parameter example, $(1,1,0)$ in $P$, the third column $(1,3,1)$) are also identical.

## Closing task
- **Item 1.** Both editions use the same $A$ and the same asks: the necessary-and-sufficient condition with both directions, an unreachable $\mathbf{b}$, $t$ for $(4,t,3)$, the solution with its combination, $\mathbf{p}-2\mathbf{q}$, own $\mathbf{x}$ with two nonzero components, and the appended column in general.
- **Item 2.** The same $B$ and the same asks: $N(B)$ by elimination, all solutions for $(5,1,-2)$, descriptions with ambient spaces, a column check, two solutions, the subspace decision, a proof for any $M$, and the reverse construction.
- **Reverse problem.** The family is $(1,1,1)+s(1,2,1)+t(-2,1,1)$ with first column $(1,-2,3)$ in both.
- **"Required to pass".** Same condition in both, with a cap of 1.5 of 3.75. The 3.75 equals 3 + 0.25 + 0.5 from the three shared-cap steps.
- **Boilerplate and practice links.** The small-slip rule (0.5 maximum, only in the step where it occurs) is identical. So are the conceptual-error rule and the "no time limit" statement. The three practice links are identical, including the skipped Problem 18, the Problem 30/32 note, and Exam 1 skipping Problems 1–3.

## Part B: model solution, numerical checks
- **Weights.** $x_2=(3b_2-b_1)/5$, $x_1=(2b_1-b_2)/5$. I rederived these via $x_1=b_2-2x_2$. The third row gives $2x_1-x_2=b_1-b_2$, matching both texts.
- **The case $t=1$.** $\mathbf{x}=(7/5,-1/5)$, and the third row gives $14/5+1/5=3$. This matches in both.
- **Appended column.** The unreachable vector is $(0,0,1)$, and the appended column is $(4,3,1)$, the same in both.
- **Elimination.** The derived equations $-3x_2+6x_3-5x_4=3r$ and $3x_2-6x_3+5x_4=-3r$ are the same in both. So are the solution formulas, the kernel vectors, the particular solutions $(2,-1,0,0)$ and $(1,1,1,0)$ (which I verified in all three rows), the null vector $(-4,-5,0,3)$ with its column check, and the plane $b_1+b_3=3b_2$ (each column checked).
- **Matrix $D$.** The parameter inversion $s=y-z$, $t=2z-y-1$ gives $x=3+3y-5z$ in both. $D$ and $\mathbf{d}=(3,-6,9)$ match, and I verified $D(1,1,1)=\mathbf{d}$ and $D(1,2,1)=D(-2,1,1)=\mathbf{0}$.

## Part B: scoring rules (each partial-credit ceiling checked)
- **`solvable-every` (3 P).** Both give 0.25+0.25+2.25+0.25=3. Both cap the step at 0.75 with only one justified direction and at 0.5 with none.
- **`solvable-construct`.** 0.25 in both, with the same "product without reason earns nothing" rule.
- **`solvable-weights`.** 0.5 in both (0.25+0.25), with the same follow-through, false-check and copying-error provisions.
- **`solvable-parameter`.** 0.5 in both, with the same small-slip and repeated-row provisions.
- **`solvable-closure`.** 0.25 in both.
- **`solvable-column`.** 0.25 in both, with the same "own case" requirement and the same zero-column provision.
- **`nullspace-vector`.** 0.25 in both, with the same "components may be zero" and own-vector check provisions.
- **`nullspace-line` (3 P).** 0.25+0.25+0.25, then 2.25 (2+0.25), totalling 3 in both. The no-elimination cap is 0.5, and the incompleteness cap is 0.75 in both. The same alternatives are accepted.
- **`nullspace-proof` (3 P).** 0.25+0.25+2+0.5=3 in both. The alternative of the "intersection of row subspaces" route earns the full 3 in both. The cap is 0.5 if either operation is missing, and the same no-credit items are listed.
- **`nullspace-shifted`, `nullspace-backward`, `nullspace-construct`.** 0.25, 0.25 and 0.5 in both.
- **Shared cap.** 1.5 across `nullspace-line`, `nullspace-backward` and `nullspace-construct` in both, with the same trigger and slip exemption.
- **Total and pass mark.** The steps sum to 12 in both, and the pass mark is 10 in both.
- **Same learner response.** I compared omitted performance, a correct alternative and a minor slip across both editions. All three are treated identically.

## Performances and cards
- **Performance ceilings.** Without `solvability-condition` the partial points are 0.75, so 9.75 (12−3+0.75), the same in both. Without `nullspace-subspace-proof` they are 0.5, so 9.5, the same in both. Without `whole-nullspace` they are 0.75, so 9.75, the same in both. All three are below the pass mark of 10 in both.
- **Cards.** Both editions have the same two cards: the criterion $\mathbf{b}\in C(A)$ with its weights statement, and the nullspace as a subspace of $\mathbb{R}^n$.

No divergence in meaning, number, formula, condition, scoring, question or card turned up.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:045f5b4f542a8db41bf7e59aa2a3c4ec3ee127f3c77955fa5b99f6f7b93e0ba6`, priorKnowledgeSha256 `sha256:688ab5e54be2c01694b027b09f25fe949d6f2dbe0ea92df7bb2f2ceb9548fbf1`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
