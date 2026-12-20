# Reading of the path · Lösbarkeit und der Nullraum

| | |
|---|---|
| Block | Lösbarkeit und der Nullraum (`3f9769b8-a382-5d4b-a7ff-19ac4915adf0`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:02b585abed5b3e50056e769cadf70f1300476c38ccc2f6c9c9ded533d036f8f4` |
| priorKnowledgeSha256 | `sha256:e263a67e0b68c54b5c91a50a592ecbe179bc491f7410916fa8848e912d1d37e1` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards), together with the items of the previous reading (path and English comparison) and the block's lines of the fix log, round 2, and asked for the comparison, a grade of the reader's own solution, fair grading, whether each previous item is resolved or declined with a reason that holds (a declined item reopened only by answering that reason), findings decided one by one with a reason, and a verdict. Labels: blocking for categories A to D, for a path that cannot be walked, and for an ambiguity or unstated convention (E, F) that would lead a learner or grader to a wrong result; listed for other E and F items; note for the rest. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 9, "Lösbarkeit und der Nullraum"

## 1. The path

**Big question.** For which right-hand sides does a solution exist, and which vectors does the matrix send to zero? The two goals answer the two halves in that order.

**Goal 1: solvability via C(A).**
- **Teaches:** Ax = b is solvable exactly when b lies in C(A). The solution vector holds the weights of a combination of the columns.
- **Worked example:** A = [(1,0,2),(3,1,5)] with b = (4,2,6) versus (4,2,7). Rows 2 and 1 fix x₂ and x₁, and row 3 either confirms or contradicts them.
- **Symbolic version:** The same matrix with general (b₁,b₂,b₃) gives x₂ = b₂, x₁ = b₁ − 3b₂ and the condition b₃ = 2b₁ − b₂. The text calls it "notwendig und hinreichend" and says why: the computed weights then satisfy all three rows.
- **Two further recipes:** Choose x first and compute b = Ax. Appending a column that is a combination of the old ones changes nothing, because its weight can be spread over the old columns.
- **Learner afterwards:** Can derive the solvability condition for a 3×2 matrix, test a given b, construct a reachable b, and argue about appended columns.
- **From example to method:**
  - The step is mostly explicit. The prose states a general recipe: use enough rows to fix the weights, then check the remaining rows.
  - In the example the first two rows are already triangular, so x₂ = b₂ drops out directly. A matrix like the one in the closing task needs real elimination with symbolic b and fractions, and the goal never shows that.

**Goal 2: the nullspace.**
- **Teaches:** N(A) is the set of x with Ax = 0. It lies in Rⁿ, while C(A) lies in Rᵐ. It is a subspace, shown by A0 = 0 and closure under sum and multiples. Solutions of Ax = b with b ≠ 0 never form a subspace.
- **Worked example:** The 2×3 matrix [[3,−1,4],[1,3,−2]].
  - A column relation gives the null vector (1,−1,−1).
  - Elimination leaves one equation, x₂ = x₃, with x₃ free. So N(A) is a line in R³, while C(A) = R².
  - The inhomogeneous system A x = (4,−2) shows the failure of closure with two particular solutions.
- **Construction:** A line through the origin is the solution set of one equation, so a matrix with repeated or proportional rows has that line as its kernel (example: direction (3,−2), rows (2,3) and (4,6)).
- **Learner afterwards:** Can find N(A) of a small matrix by elimination, name the ambient space, prove the subspace property, refute it for b ≠ 0, and build a matrix with a given line as kernel.
- **From example to method:**
  - The subspace proof is fully general.
  - The "free variable gets an arbitrary value" step is stated generally and shown once.
  - How to find the equation coefficients for a prescribed line is not stated. The example gives the answer, and the pattern "swap and negate" has to be noticed.

**Order.** Goal 1 first is sensible. It reuses the column picture and the elimination skills, and it motivates the nullspace as the "other half" of the question. Goal 2 builds only on prior knowledge, not on goal 1. Item 2 of the closing task needs goal 1's column-picture habits (finding a second solution, finding a relation between columns). The order helps rather than hurts.

**Closeness of the examples to the task.** The goal-1 text almost gives the answer to the last task item, "append the sum of the two columns". Goal 2's example is very close to the task's B (2×3, a column relation, a line kernel).

## 2. My solution

### Item 1

A has columns a₁ = (3,1,2) and a₂ = (1,2,−1).

**Condition.** Write b = x₁a₁ + x₂a₂, which gives 3x₁ + x₂ = b₁, x₁ + 2x₂ = b₂, 2x₁ − x₂ = b₃.
- Eliminate with the first two rows: R₂ − (1/3)R₁ gives (5/3)x₂ = b₂ − b₁/3. So x₂ = (3b₂ − b₁)/5.
- Back-substitute: x₁ = (b₁ − x₂)/3 = (5b₁ − 3b₂ + b₁)/15 = (2b₁ − b₂)/5.
- Check in row 1: 3(2b₁ − b₂)/5 + (3b₂ − b₁)/5 = b₁ ✓. Check in row 2: (2b₁ − b₂)/5 + 2(3b₂ − b₁)/5 = b₂ ✓.
- Row 3: 2x₁ − x₂ = (4b₁ − 2b₂ − 3b₂ + b₁)/5 = b₁ − b₂.

**Condition: b₃ = b₁ − b₂.**
- *Necessary:* If a solution exists, rows 1 and 2 force exactly these weights, and row 3 then forces b₃ = b₁ − b₂.
- *Sufficient:* If b₃ = b₁ − b₂, these weights satisfy rows 1 and 2 by construction and row 3 by the computation above. So b = x₁a₁ + x₂a₂ is in C(A).
- *Sanity check:* a₁ gives 3 − 1 = 2 ✓ and a₂ gives 1 − 2 = −1 ✓.

**Unreachable b.** Take b = (1,0,0). The condition would need 0 = 1 − 0 = 1, which is false. Rows 1 and 2 force x = (2/5, −1/5), and row 3 gives 4/5 + 1/5 = 1 ≠ 0. So (1,0,0) is not in C(A).

**Chosen x.** Take x = (1,2), so b = 1·(3,1,2) + 2·(1,2,−1) = (5,5,0).
- b is a linear combination of the columns of A, hence in C(A).
- Check: 0 = 5 − 5 ✓.

**(4,t,3).** The condition gives 3 = 4 − t, so t = 1 and b = (4,1,3).
- x₁ = (8 − 1)/5 = 7/5 and x₂ = (3 − 4)/5 = −1/5.
- Check: (7/5)(3,1,2) − (1/5)(1,2,−1) = (21/5 − 1/5, 7/5 − 2/5, 14/5 + 1/5) = (4,1,3) ✓.
- So x = (7/5, −1/5) and (4,1,3) = (7/5)a₁ − (1/5)a₂.

**Closure.** Let Ax₁ = **b**₁ and Ax₂ = **b**₂ (vectors, not components). Then A(x₁ − 2x₂) = Ax₁ − 2Ax₂ = **b**₁ − 2**b**₂, so x₁ − 2x₂ is a solution. Alternatively, **b**₁ and **b**₂ lie in the subspace C(A), so the combination **b**₁ − 2**b**₂ does too.

**Appended column.** Take a₃ = a₁ + a₂ = (4,3,1). Check: 1 = 4 − 3 ✓.
- Any x₁a₁ + x₂a₂ + x₃a₃ = (x₁ + x₃)a₁ + (x₂ + x₃)a₂ lies in C(A), so no new b becomes reachable.
- Every old b stays reachable with x₃ = 0, so the set of solvable right-hand sides is the same.

**Method note.** Naturally I would also use the cross product a₁ × a₂ = (−5,5,5) as a normal vector. That gives b₁ − b₂ − b₃ = 0, the same condition. The path does not teach it, but elimination is an equivalent method.

### Item 2

B has columns c₁ = (2,1), c₂ = (1,3), c₃ = (3,−1).

**Relation and null vector.** Solve c₃ = αc₁ + βc₂, i.e. 2α + β = 3 and α + 3β = −1. Then β = 3 − 2α, so α + 9 − 6α = −1, giving α = 2 and β = −1.
- So c₃ = 2c₁ − c₂, i.e. 2c₁ − c₂ − c₃ = 0, and **x** = (2,−1,−1) is in N(B).
- Check: row 1 gives 4 − 1 − 3 = 0 ✓ and row 2 gives 2 − 3 + 1 = 0 ✓.

**Full N(B).** Eliminate: R₂ − (1/2)R₁ = (0, 5/2, −5/2). So x₂ = x₃. Row 1 gives 2x₁ = −x₂ − 3x₃ = −4x₃, so x₁ = −2x₃.
- N(B) = {x₃(−2,1,1)}, a line through the origin in R³.
- The vector (2,−1,−1) found above is −1 times this direction, so the two results agree.
- N(B) lies in R³ (three components), and C(B) lies in R² (columns have two components).

**N(M) is a subspace.** Let M be m×n.
- M0 = 0, so 0 ∈ N(M).
- If Mv = 0 and Mw = 0, then M(v + w) = Mv + Mw = 0 and M(cv) = cMv = 0.
- So N(M) is closed under sums and multiples, and is a subspace of Rⁿ.

**Second solution.** Solve with x₃ = 0 using the column picture: (3,−1) = 2c₁ − c₂ (this is the same relation as above), so x = (2,−1,0).
- Check: B(2,−1,0) = (4 − 1, 2 − 3) = (3,−1) ✓.
- Alternatively (0,0,1) + (−2,1,1) = (−2,1,2), and B(−2,1,2) = (−4 + 1 + 6, −2 + 3 − 2) = (3,−1) ✓.

**Why not a subspace.** The sum (0,0,1) + (2,−1,0) = (2,−1,1) gives B·(2,−1,1) = (6,−2) ≠ (3,−1). Also x = 0 gives B0 = (0,0) ≠ (3,−1), so the zero vector is not a solution.

**k.** B(4,k,−2) = 0 needs 8 + k − 6 = 0, so k = −2. Row 2: 4 + 3(−2) + 2 = 0 ✓. The vector is −2·(−2,1,1) = (4,−2,−2) ✓.

**2×2 matrix with kernel the multiples of (2,5).** The equation 5x − 2y = 0 is satisfied by (2,5), since 10 − 10 = 0. Take M = [[5,−2],[10,−4]].
- Row 2 is twice row 1, so Mx = 0 is equivalent to 5x₁ − 2x₂ = 0.
- That means x₂ = (5/2)x₁, i.e. x = (x₁/2)(2,5).
- So N(M) is exactly the line of multiples of (2,5).
- Check: M(2,5) = (10 − 10, 20 − 20) = (0,0) ✓.
- M is not the zero matrix, whose kernel would be all of R².

## 3. Gaps

I found no blocking gaps. The following are all minor.

1. **Elimination on rectangular systems.** Item 1 (3×2) and item 2 (2×3) need elimination on non-square matrices. The prior goals say "quadratisches Gleichungssystem". Goal 1 and goal 2 each demonstrate the rectangular case in an example, so a learner can bridge it. Minor.
2. **Elimination with a symbolic right-hand side and fractions** (item 1, deriving the condition). Goal 1 shows symbolic b only where rows 1 and 2 are already triangular. The task's A needs a multiplier 1/3 and division by 5. This is routine, but it is a step beyond the worked example. Minor.
3. **Linearity of matrix-vector multiplication**, A(v + w) = Av + Aw and A(cv) = cAv.
   - Used in item 1 (closure under b₁ − 2b₂), in item 2 (subspace proof, null vector check), and in checking B(p + n).
   - Goal 2 uses it without justification. It follows from the column picture, but the path never says so. Minor.
4. **Finding a second solution of Bx = b** (item 2). The path gives no method: "particular plus null vector" is not stated, and the goal-2 example just lists two solutions. A learner can use the column picture or a free variable in elimination, or verify B(p + n) = b directly. Minor.
5. **Constructing a matrix with a prescribed line as kernel** (item 2, last part).
   - The path shows how to go from one equation to a matrix with proportional rows. It never says how to find the equation's coefficients from the direction (swap and negate, or solve 2a + 5b = 0).
   - The claim that the solutions of the equation are exactly the multiples of the direction is asserted, not derived.
   - Both are doable with school algebra or the row picture. Minor.
6. **C(B) = R²** (item 2, naming the ambient space). The task asks only for the space C(B) lies in, so R² suffices. A fuller description (it is all of R²) rests on the R²-example in goal 2, not on a general statement. Not needed by the task.
7. **Notation clash in item 1.** b₁, b₂, b₃ are components in the first part, but **b**₁, **b**₂ are vectors in the closure part. Two different solutions are both called x. A learner can sort this out from context. Minor, presentational.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 9, "Lösbarkeit und der Nullraum"

## 1. Comparison with the official solution

I recomputed every number in part B and found no mathematical error.

- **Condition and weights.** The condition is b₃ = b₁ − b₂. The weights are x₁ = (2b₁ − b₂)/5 and x₂ = (3b₂ − b₁)/5.
- **Item 1.**
  - Unreachable b: official (0,0,1), mine (1,0,0). Both fail row 3 after rows 1 and 2 fix the weights, so both are valid.
  - Constructed b: official x = (1,1) gives (4,3,1); mine x = (1,2) gives (5,5,0). Both are valid.
  - t = 1 and x = (7/5, −1/5) agree, and so does the appended column (4,3,1).
  - The closure argument agrees.
- **Item 2.**
  - Null vector (2,−1,−1) agrees.
  - N(B) is the line through (2,−1,−1) in R³. I wrote it as x₃(−2,1,1), which is the same line (my solution notes this), and C(B) ⊂ R².
  - Second solution (2,−1,0), sum (2,−1,1) ↦ (6,−2), and k = −2 agree.
  - The matrix [[5,−2],[10,−4]] agrees.
- **Scoring arithmetic.**
  - The steps sum to 12: item 1 gives 5.0, item 2 gives 7.0.
  - The sub-credits inside `solvable-every` (2.75), `nullspace-line` (2.75) and `nullspace-proof` (2.75) add up correctly.
  - The ceilings 9.75, 9.5 and 9.75 check out: 12 − 2.75 + 0.5, 12 − 2.75 + 0.25, and 12 − 2.75 + 0.5.
- **Task text and solution.** The common rule block agrees with the second paragraph of the solution, including the sentence on a maintained conceptual error. I found no mismatch between task text and solution.

## 2. My grade

**Item 1 (5.0 of 5.0)**
- `solvable-every`: 2.75. I give the condition, necessity from the forced weights, sufficiency from the general weights and the row-3 computation, and the excluded b = (1,0,0).
- `solvable-construct`: 0.5.
- `solvable-weights`: 0.5.
- `solvable-parameter`: 0.5.
- `solvable-closure`: 0.5.
- `solvable-column`: 0.25.

**Item 2 (6.5 of 7.0, strict reading)**
- `nullspace-vector`: 0.5.
- `nullspace-line`: 2.25.
  - Full marks for the ambient spaces (0.25), the direction (0.25) and the derivation (1.25).
  - I never say "x₃ is free" or substitute (−2,1,1) back into B. I only write the set and give the subspace proof elsewhere. A strict grader gives about 0.25 for each half of the final point.
- `nullspace-proof`: 2.75.
- `nullspace-shifted`: 0.25.
- `nullspace-backward`: 0.25.
- `nullspace-construct`: 0.5.

**Total: 11.5 of 12** (11.0 at the harshest reading, 12.0 at the most generous). The pass mark is 10, so a learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Other correct methods.**
- The rubric names several routes for necessity: columns, a row relation, and the augmented matrix. It also names several for sufficiency: general weights, the augmented matrix, and two non-collinear columns in the plane.
- A cross-product normal vector reaches the same condition. Its sufficiency argument is the "two non-collinear columns span the plane" route.
- Any matrix with a nonzero row-multiple structure is accepted for the kernel construction. This is mathematically complete: a nonzero 2×2 matrix has kernel exactly span(2,5) if and only if all its rows are multiples of (5,−2).
- The only fixed method is "durch Elimination" for N(B), which the task states explicitly.
- I found no correct route that the step texts would penalize.

**(b) Small errors.** A slip costs at most the step it occurs in. Follow-on steps keep their credit, and `solvable-parameter` explicitly scores with the learner's own weights. This is fair.

**(c) Omitting a whole performance.**
- Each of the three indispensable performances caps the total below 10 (9.75, 9.5, 9.75).
- Every goal has such a performance. Goal 1 has the solvability condition, and goal 2 has the nullspace line and the subspace proof.
- A single half of a performance can still be skipped. Skipping only the sufficiency direction (1.25 points) leaves 10.75, and skipping one closure property (1 point) leaves 11. See the findings.

## 4. Gaps again

Part B adds nothing that the path leaves untaught.
- The augmented-matrix route with a zero row is only shown for rectangular numeric cases in the goal examples. It is an accepted alternative, not the only route.
- The plane-spanned-by-two-columns argument is taught in the prior knowledge.
- Everything else (elimination with multiplier ½, division by the pivot, a column relation) is taught in goal 2.

Revised gap list. Gaps 1, 2, 3 and 5 of my first answer stay minor. Gap 4 (finding a second solution) is dropped, because the column relation from goal 2's pattern (c₃ = 2c₁ − c₂) gives it directly. Gap 6 is also dropped, because the task asks only for the ambient space. Gap 7 (notation) stays.

## 5. Cards

Both cards are correct and match goals 1 and 2. Card 1 gives "genau für b in C(A)" with the weights as x. Card 2 gives N(A) as the solutions of Ax = 0 and a subspace of Rⁿ. No finding.

## 6. Earlier items

No earlier items are listed.

## Earlier items

None.

## Findings

- **listed (E)** · step `nullspace-line` · The text for the last point (1 point, split into 0.5 for explaining the free variable and 0.5 for showing the whole line is admissible) does not say what counts as "explaining" the free variable. It also does not say clearly whether "dafür genügt …" covers both halves or only the second. It does not say where the task's "beschreibe ihn als Unterraum" (a line through 0) is credited. · Reason for the label: a careful grader reads the listed evidence (the set x₃(−2,1,1), substitution into B, reversibility, or the subspace argument) as sufficient. At most 0.5 points of partial credit could move, and a script with all other work stays well above 10. It is therefore not a wrong result, and the grader is not misled.
- **note** · general · The ceilings only guard against omitting a whole performance. Leaving out only the sufficiency direction (1.25 points, although the task says "Begründe beide Richtungen") or only one closure property of N(M) (1 point) still passes at 10.75 or 11. · Reason for the label: this concerns the distribution of points, not a mathematical error. The three whole performances are properly capped.
- **note** · step `nullspace-proof` · The identities M(v+w) = Mv + Mw and M(cv) = cMv are never justified in the path. Goal 2 states them as steps of its own proof, and the column picture implies them. The 2.75-point step therefore rewards transcribing the goal-text proof for general M. · Reason for the label: the learner is given the rule and the pattern, so the path is walkable; this is a wish for justification, not a gap.
- **note** · goal "Mit dem Spaltenraum entscheiden, ob Ax = b lösbar ist" · The worked example with symbolic b has rows 1 and 2 already triangular. The task's matrix needs elimination with multiplier 1/3 and division by 5, symbolically. Prior knowledge covers only numeric square elimination. · Reason for the label: it is a routine extension, and the plane/column route is an accepted alternative, so no learner is blocked.
- **note** · step `nullspace-construct` · Goal 2 never says how to get the equation's coefficients from the direction (swap and negate, or solve 2a + 5b = 0). It only shows the answer for (3,−2). · Reason for the label: school algebra or a check against (2,5) suffices, and the rubric accepts a column-relation argument.
- **note** · task item 1 · The symbols b₁, b₂, b₃ are components in the first part and bold vectors **b**₁, **b**₂ in the closure part, and x names two different solutions. · Reason for the label: bold type and context, since a scalar b₁ would make the 3×2 system meaningless, resolve it for a careful learner.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I checked every formula, number and condition in both editions:
- **Goals, images and comics:** the worked examples agree, including the weights `(-2, 2)`, the plane condition `b_3 = 2b_1 - b_2`, the `(5, 1, 9)` example with `x = (2, 1)`, the null vector `(1, -1, -1)`, the elimination steps and the `(8, -4)` sum. The prescribed-nullspace example uses `M` with rows `(2, 3)` and `(4, 6)` in both.
- **Closing task:** the matrices `A` and `B`, every sub-question and the 10-of-12 pass mark agree. The partial-credit and conceptual-error rules agree.
- **Model solution:** the condition `b_3 = b_1 - b_2`, the weights `(2b_1 - b_2)/5` and `(3b_2 - b_1)/5`, `7/5` and `-1/5`, `t = 1`, `k = -2` and the matrix `[[5, -2], [10, -4]]` agree. So do the second solution `(2, -1, 0)` and the sum `(6, -2)`.
- **Scoring steps:** all twelve steps carry the same sub-points and criteria, and the points total 12 in both.
- **Indispensable performances:** the partial points and ceilings are identical (0.5 / 9.75, 0.25 / 9.5 and 0.5 / 9.75).
- **Cards and practice links:** both cards and all three practice links agree.

The only differences are the German note that *Kern* is the usual German textbook term for the nullspace, and the renderings of the stumbling blocks and comic panels. Both are language differences, not content.

English edition: equivalent
