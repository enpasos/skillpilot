# Reading of the path · Lösbarkeit und der Nullraum

| | |
|---|---|
| Block | Lösbarkeit und der Nullraum (`3f9769b8-a382-5d4b-a7ff-19ac4915adf0`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:010193e6c24327a92f42cfe1557e54241a3e11fb3f7b2eaaee2a2e8eec945cc2` |
| priorKnowledgeSha256 | `sha256:e263a67e0b68c54b5c91a50a592ecbe179bc491f7410916fa8848e912d1d37e1` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 9, "Lösbarkeit und der Nullraum"

## 1. The path

**Big question.** Which right-hand sides give a solution, and which vectors does the matrix send to zero? The two goals answer the two halves in that order.

### Goal 1: decide solvability with the column space

- **What it teaches.**
  - Ax = b is solvable exactly when b is in C(A), because a solution is a set of weights for the columns.
  - To build a reachable b, pick x first and compute b = Ax.
  - To test a given b, let the first equations fix the weights and check the remaining ones. If weights stay free, all remaining conditions must be checked against them.
- **Carrying example.** A has columns (1,0,2) and (3,1,5).
  - The numeric cases b = (4,2,6) and (4,2,7) are worked in full.
  - The goal then redoes the same matrix with symbolic b. The result is x₂ = b₂, x₁ = b₁ − 3b₂, and the condition b₃ = 2b₁ − b₂, stated as necessary and sufficient.
  - The text adds that the sum of two columns can be appended without changing the solvable right-hand sides, and the reason is given.
- **What the learner can do afterwards.**
  - Derive a plane condition for a 3×2 matrix.
  - Test, generate and complete right-hand sides.
  - Explain why a redundant column changes nothing.
- **Example to method.** This is explicit. The numeric case is followed by the symbolic case, and the "necessary and sufficient" wording is stated. The "append a column" idea is shown only for the sum of the two columns.
- **Weak spots.**
  - In the example, row 2 is (0,1), so the weights drop out almost for free. The task's matrix needs a real elimination step with a pivot of 5 and fractional weights. The path never shows this with symbolic b.
  - The closure of the solvable right-hand sides under combinations (b₁ − 2b₂) is not stated in goal 1. It follows from "C(A) is a subspace", which the prior-knowledge goal "Den Spaltenraum einer Matrix beschreiben" supplies.

### Goal 2: the null space

- **What it teaches.**
  - N(A) is the set of solutions of Ax = 0. It lies in Rⁿ, while C(A) lies in Rᵐ.
  - It is a subspace, shown by 0, v + w and cv.
  - It is found by elimination with a free variable.
  - Solutions of Ax = b with b ≠ 0 never form a subspace.
  - A particular solution p plus any v in N(A) gives all solutions.
  - A matrix with a prescribed kernel is built from a line equation.
- **Carrying example.** A = [[3,−1,4],[1,3,−2]].
  - A relation among the columns gives (1,−1,−1).
  - Elimination gives x₂ = x₃ and x₁ = −x₃, so N(A) is a line in R³ and C(A) = R².
  - A·x = (4,−2) has the solutions (0,0,1) and (1,−1,0), and their sum maps to (8,−4).
  - The kernel construction for the direction (3,−2) is worked out via 2x + 3y = 0 and the matrix with rows (2,3) and (4,6).
- **What the learner can do afterwards.**
  - Find a kernel vector from a column relation, and compute the full kernel.
  - State the ambient spaces.
  - Prove the subspace property.
  - Produce a second solution and refute the subspace property for b ≠ 0.
  - Build a 2×2 matrix with a given kernel line.
- **Example to method.**
  - The subspace proof and the p + v argument are stated generally.
  - Elimination with a free variable is shown only through the example plus one sentence.
  - The kernel construction states "suche eine Gleichung" but shows only the answer for (3,−2). It does not show how 2x + 3y = 0 is found from the direction.
- **Order.** Goal 1 before goal 2 helps: the column picture and C(A) are fresh when "combination of columns giving 0" is introduced. One mild issue: goal 2 uses A(v + w) = Av + Aw without a stated justification.

## 2. My solution to the closing task

### Item 1

A has columns a₁ = (3,1,2) and a₂ = (1,2,−1).

**Condition.** The system is 3x₁ + x₂ = b₁, x₁ + 2x₂ = b₂, 2x₁ − x₂ = b₃.

- **Necessity.** Rows 1 and 2 force the weights. Row 1 minus 3 times row 2 gives −5x₂ = b₁ − 3b₂, so x₂ = (3b₂ − b₁)/5. Row 2 then gives x₁ = b₂ − 2x₂ = (2b₁ − b₂)/5.
- Row 3 then reads 2x₁ − x₂ = (4b₁ − 2b₂ − 3b₂ + b₁)/5 = b₁ − b₂.
- So if b is in C(A), then b₃ = b₁ − b₂.
- **Sufficiency.** If b₃ = b₁ − b₂, the weights above satisfy rows 1 and 2 by construction. Row 3 gives b₁ − b₂ = b₃. So b = x₁a₁ + x₂a₂ is in C(A).
- **Check.** a₁ = (3,1,2) has 3 − 1 = 2. a₂ = (1,2,−1) has 1 − 2 = −1.
- **Condition:** b ∈ C(A) ⇔ b₃ = b₁ − b₂.

**Unreachable b.** Take b = (1,0,0). It has b₃ = 0 but b₁ − b₂ = 1.
- Rows 1 and 2 force x₂ = −1/5 and x₁ = 2/5.
- Row 3 then gives 4/5 + 1/5 = 1 ≠ 0.
- So (1,0,0) is not in C(A).

**A chosen x.** Take x = (1,2).
- b = 1·a₁ + 2·a₂ = (3+2, 1+4, 2−2) = (5,5,0).
- b is a linear combination of the columns of A, so it lies in C(A).
- **Check:** b₁ − b₂ = 0 = b₃.

**Right-hand side (4,t,3).** The condition gives 3 = 4 − t, so t = 1 and b = (4,1,3).
- x₂ = (3·1 − 4)/5 = −1/5 and x₁ = (8 − 1)/5 = 7/5. So x = (7/5, −1/5).
- **Check:** row 1 gives 21/5 − 1/5 = 4. Row 2 gives 7/5 − 2/5 = 1. Row 3 gives 14/5 + 1/5 = 3.
- Linear combination: (4,1,3) = (7/5)(3,1,2) + (−1/5)(1,2,−1).

**b₁ − 2b₂.** Suppose Au = b₁ and Av = b₂.
- Then b₁ and b₂ are combinations of the columns, so they are in C(A).
- C(A) is a subspace, so b₁ − 2b₂ is in C(A). Hence A(u − 2v) = b₁ − 2b₂ has the solution u − 2v.
- Directly: A(u − 2v) = Au − 2Av = b₁ − 2b₂.

**Third column.** Append a₃ = a₁ + a₂ = (4,3,1), so A′ = [[3,1,4],[1,2,3],[2,−1,1]].
- Any combination x₁a₁ + x₂a₂ + x₃a₃ equals (x₁ + x₃)a₁ + (x₂ + x₃)a₂.
- So every right-hand side reachable with A′ is reachable with A.
- Conversely, take x₃ = 0 in A′ to reach what A reaches.
- Check against the condition: (4,3,1) has 4 − 3 = 1.

### Item 2

c₁ = (2,1), c₂ = (1,3), c₃ = (3,−1).

**A kernel vector from a column relation.** Write c₃ = αc₁ + βc₂.
- 2α + β = 3 and α + 3β = −1 give β = −1 and α = 2.
- Check: 2(2,1) − (1,3) = (3,−1). So 2c₁ − c₂ − c₃ = 0.
- Hence x = (2,−1,−1) is in N(B).
- Check by multiplication: B·x = (4 − 1 − 3, 2 − 3 + 1) = (0,0).

**All of N(B).** Row 2 minus ½ row 1 gives (0, 5/2, −5/2).
- So (5/2)x₂ − (5/2)x₃ = 0, hence x₂ = x₃.
- Row 1 gives 2x₁ = −x₂ − 3x₃ = −4x₃, so x₁ = −2x₃.
- N(B) = {x₃·(−2,1,1)}. This is the line through 0 spanned by (−2,1,1), a subspace of dimension 1, and it contains (2,−1,−1).
- N(B) lies in R³, since x has 3 components. C(B) lies in R², since the columns have 2 components.
- In fact C(B) = R², because c₁ and c₂ are not multiples of each other.

**N(M) is a subspace for any m×n matrix M.**
- M·0 = 0, so the zero vector is in N(M).
- If Mv = 0 and Mw = 0, then M(v + w) = Mv + Mw = 0.
- If Mv = 0, then M(cv) = c·Mv = 0.
- Closure under sums and multiples therefore holds for the vectors v, w in N(M).

**Second solution of Bx = (3,−1).** Add a kernel vector to (0,0,1).
- (0,0,1) + (2,−1,−1) = (2,−1,0).
- Check: B(2,−1,0) = (4 − 1, 2 − 3) = (3,−1).
- **Not a subspace.** B·0 = (0,0) ≠ (3,−1), so the zero vector is not a solution.
- Equally, the two solutions (0,0,1) and (2,−1,0) have sum (2,−1,1), and B maps it to (6,−2) ≠ (3,−1).

**(4,k,−2) in N(B).**
- Row 1: 8 + k − 6 = 0, so k = −2.
- Row 2 as a check: 4 + 3k + 2 = 0, so k = −2.
- Also (4,−2,−2) = −2·(−2,1,1), which lies on the kernel line.

**2×2 matrix with kernel the multiples of (2,5).**
- A line equation satisfied by (2,5): 5x − 2y = 0, since 5·2 − 2·5 = 0.
- Take M = [[5,−2],[10,−4]]. Row 2 is twice row 1.
- Mx = 0 ⇔ 5x₁ − 2x₂ = 0 ⇔ x₂ = (5/2)x₁ ⇔ x = (x₁/2)·(2,5).
- So N(M) is exactly the set of multiples of (2,5).

**Method note.** For the line equation I used "a·2 + b·5 = 0, so a = 5, b = −2", not a general rule. The path shows the answer only for (3,−2). Elimination on 3×2 and 2×3 systems is shown only through the examples; it was not taught as a general method.

## 3. Gaps

I found no blocking gap.

1. **Item 1, derivation of the condition (minor).**
   - The example matrix has a 0 in row 2, so the weights come out nearly for free.
   - The task matrix needs a genuine elimination of two equations with symbolic b₁, b₂ and a division by 5.
   - Elimination is taught for square systems with numbers. Applying it to two rows with symbolic right-hand sides is a small extension.
   - The "check the third row" step is shown only for numbers or for the example's easy case.

2. **Goal 2 and items 1 and 2, linearity of A (minor).**
   - A(v + w) = Av + Aw and A(cv) = c·Av are used in goal 2 and in the b₁ − 2b₂ item without a stated justification.
   - They follow from "Ax is the combination of the columns with weights x", which is in the prior knowledge.
   - The learner has to make that step. The b₁ − 2b₂ item can alternatively use "C(A) is a subspace".

3. **Item 2, kernel line from a direction (minor).**
   - The path shows only the answer 2x + 3y = 0 for the direction (3,−2), not how to find it.
   - For (2,5) the learner must solve 2a + 5b = 0 in their head, which is school algebra but is not stated as a method.
   - The statement that the single-equation solution set is exactly that line is taken from school coordinate geometry.

4. **Item 2, elimination on a 2×3 matrix with a free variable (minor).**
   - "Durch Elimination auf Dreiecksgestalt bringen" is stated for square systems.
   - Goal 2 shows the 2×3 case in one example with one sentence of general instruction. This is enough for B, whose structure matches the example.

5. **Item 1, third column (minor).**
   - The path shows the sum of the two columns, and only that.
   - The learner has to carry the idea over to "any combination of the columns", which is a short step. The reason requested ("begründe") needs both directions, which the goal gives only in compressed form.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 9, "Lösbarkeit und der Nullraum", part B

## 1. Comparison with the official solution

I recomputed every number in the official solution and the rubric. No mathematical error found.

| Item | Mine | Official | Who is right |
|---|---|---|---|
| Condition | b₃ = b₁ − b₂ | same | Both. Columns: 3−1=2 and 1−2=−1. |
| Weights for general b | x₁=(2b₁−b₂)/5, x₂=(3b₂−b₁)/5 | same | Both. Rows 1 and 2 check; row 3 gives b₁−b₂. |
| Unreachable b | (1,0,0), by forced weights | (0,0,1), by x₁=x₂=0 | Both are valid. |
| Chosen x | (1,2) → (5,5,0) | (1,1) → (4,3,1) | Both. |
| (4,t,3) | t=1, x=(7/5,−1/5), via rows 1 and 2 | same, via rows 1 and 3 | Both. |
| Closure | A(u−2v)=b₁−2b₂, or subspace | same | Both. |
| Third column | (4,3,1) | same | Both. |
| Kernel vector | (2,−1,−1), check ok | same | Both. |
| N(B) | multiples of (−2,1,1) | multiples of (2,−1,−1) | Same line. |
| Second solution of Bx=(3,−1) | (2,−1,0); sum maps to (6,−2); 0 not a solution | same | Both. |
| k | −2 | −2 | Both. |
| 2×2 matrix | [[5,−2],[10,−4]] | same | Both. |

Differences are choices of examples, not errors.

The rubric points add up: 2.75+0.5+0.5+0.5+0.5+0.25+0.5+2.75+2.75+0.25+0.25+0.5 = 12. The internal sums are consistent:
- `solvable-every` = 0.25+1+1.25+0.25 = 2.75.
- `nullspace-line` = 0.25+0.25+1.25+1 = 2.75.
- `nullspace-proof` = 0.25+1+1+0.5 = 2.75.

The three ceilings are arithmetically right: 12−2.75+0.5 = 9.75, 12−2.75+0.25 = 9.5, and 12−2.75+0.5 = 9.75.

I found no mismatch between the rubric and the task text. Every asked result has a step.

## 2. My grade

| Step | Points | Comment |
|---|---|---|
| `solvable-every` | 2.75 | Condition, necessity via forced weights, sufficiency, and (1,0,0) excluded. This assumes the forced-weights route counts as necessity (see finding 1). Worst case 1.75. |
| `solvable-construct` | 0.5 | x=(1,2), b=(5,5,0), justified. |
| `solvable-weights` | 0.5 | 7/5 and −1/5. |
| `solvable-parameter` | 0.5 | t=1, with a check. |
| `solvable-closure` | 0.5 | |
| `solvable-column` | 0.25 | |
| `nullspace-vector` | 0.5 | |
| `nullspace-line` | 2.25 | I get 0.25+0.25+1.25. I never said x₃ is free or checked that every multiple lies in N(B), so I give about 0.5 of the 1 point. |
| `nullspace-proof` | 2.75 | |
| `nullspace-shifted` | 0.25 | |
| `nullspace-backward` | 0.25 | |
| `nullspace-construct` | 0.5 | Equivalence chain given. |

**Total: 11.5 of 12.** The worst reading of the ambiguous steps gives about 10.5. A learner who followed the path and worked as I did passes.

My own slip: I wrote "dimension 1", a notion the path never teaches. The rubric does not need it.

## 3. Fair grading

**(a) Other correct methods.**
- *Row dependence.* Row 3 = row 1 − row 2, so b₃ = b₁ − b₂ is necessary. This is correct and school-level. It does not match the step text for necessity, "beide Spalten erfüllen sie, also jede Kombination".
- *Taught route.* The route taught in goal 1 (weights forced by rows 1 and 2, substituted into row 3) fits the necessity step only if the grader reads it generously. The same holds for an elimination on the augmented matrix with symbolic b.
- *Plane argument.* Sufficiency "durch zwei nicht kollineare Spalten in der beschriebenen Ebene" needs "a plane inside a plane through 0 is that plane". The path never teaches this. It is a fair route but the rubric does not say what it must contain.
- *Free variable.* A learner who writes N(B) = {x₃(−2,1,1)} after the elimination, as I did, has an unclear claim on the 1 point for the free variable and the whole line.

**(b) Small errors.** Handled well. A slip costs at most 0.5, once. Method points use the learner's own earlier values, and the weights and t steps say explicitly that follow-on errors count once.

**(c) Omission.**
- Leaving out a whole indispensable performance cannot reach 10. The ceilings are 9.75, 9.5 and 9.75.
- Both goals have such a performance: goal 1 has `solvability-condition`, goal 2 has `nullspace-subspace-proof` and `whole-nullspace`.
- Leaving out half of a performance still passes. Without sufficiency the maximum is 10.75, and without necessity it is 11. Without addition-closure and the subspace conclusion it is 10.5. Without the free-variable or whole-line point it is 11. The task demands "beide Richtungen", but the rubric lets a script skip one.

## 4. Gaps again

The rubric and the official solution use nothing beyond the path, with three small exceptions:
- the "plane in plane" inference named above;
- the linearity A(v+w)=Av+Aw, stated in goal 2 without a reason (the reason is the column picture, which is prior knowledge);
- finding a line equation for an arbitrary direction. The path shows only the answer for (3,−2). The step is easy to imitate and the rubric also accepts a column-relation route.

Revision of my gap list:
- Gap 1 (symbolic elimination with the pivot 5) stays, as a note.
- Gaps 2 and 3 stay.
- Gaps 4 (2×3 elimination) and 5 (third column) are dropped. The goal example is enough for B, and the rubric accepts any combination of the columns.
- Nothing is blocking.

## 5. Cards

Both cards are correct and match the goal texts. They cover only the two headline facts.

Missing:
- the rule that solutions of Ax=b with b≠0 form no subspace;
- the p+v structure;
- C(A) ⊂ Rᵐ against N(A) ⊂ Rⁿ in one place.

Card 1 says the coefficients "bilden x", where the goal says "eine Lösung x".

## Findings

- **fix** · `solvable-every` · The necessity step is worded as "für jede Spaltenkombination". The taught route (weights forced by rows 1 and 2, then row 3), the row relation row 3 = row 1 − row 2, and elimination on the augmented matrix are fair necessity proofs that a literal grader could refuse. The sufficiency credit for elimination is also unstated. Add these routes to the step text.
- **fix** · general · Only whole omissions of an indispensable performance fail. One missing direction (sufficiency, or necessity), addition-closure, or the free-variable and whole-line part still leaves 10.5 to 11 points. The task asks for "beide Richtungen" and a proof for any M. Make the missing half fail, for example by requiring both halves for the performance.
- **fix** · `nullspace-line` · The 1-point step "freie Variable erklären und zeigen, dass die ganze Gerade zulässig ist" does not say whether the parametrized set N(B)={x₃(−2,1,1)}, the equivalence of the elimination steps, or a reference to the subspace proof suffices. Partial credit is unspecified.
- **fix** · general (task rule) · "Gib jede Begründung in einem Satz, der die Vektoren, Spalten oder Zeilen der Aufgabe nennt" is attached to no scoring step. It is unclear whether a missing or generic sentence costs points.
- **note** · `solvable-every` · The alternative sufficiency "zwei nicht kollineare Spalten in der beschriebenen Ebene" relies on an untaught inference: a plane inside the plane b₃=b₁−b₂ is that plane. State what the argument must contain.
- **note** · `solvable-parameter` · The point does not require showing that no other t works. A guessed t=1 that is verified earns it, although the task asks "für welches t".
- **note** · Goal "Den Nullraum einer Matrix bestimmen und zeigen, dass er ein Unterraum ist" · How to find a line equation from a direction is shown only as the answer (3,−2) → 2x+3y=0. The task (2,5) needs the learner to imitate it.
- **note** · Goal "Mit dem Spaltenraum entscheiden, ob Ax=b lösbar ist" · The symbolic example has a trivial row 2. The task matrix needs a real elimination with symbolic b and a division by 5, which the path never shows.
- **note** · Goal "Den Nullraum einer Matrix bestimmen und zeigen, dass er ein Unterraum ist" · A(v+w)=Av+Aw and A(cv)=cAv are used without a stated reason. The reason is the column picture, which the learner must connect.
- **note** · task item 1 and model solution · The components b₁, b₂, b₃ and x₁, x₂ clash with the vectors b₁, b₂ and x₁, x₂ in the closure item. Only boldface distinguishes them, and that is lost in plain chat text. Rename one set, for example u, v and c, d.
- **note** · cards · Correct, but only two. None covers the b≠0 non-subspace rule, the p+v structure or the kernel construction. Card 1 says the coefficients "bilden x", where the goal text says "eine Lösung x".

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no difference in content:
- **Goals:** the formulas, numbers and worked examples match. These include the weights $x_2=b_2$ and $x_1=b_1-3b_2$, the plane condition $b_3=2b_1-b_2$, the elimination for $N(A)$, and the solutions $(0,0,1)$ and $(1,-1,0)$ that sum to $(8,-4)$. The construction with rows $(2,3)$ and $(4,6)$ also matches.
- **Comics and images:** the two comics and the two goal images agree in every number, every formula and the question each poses. The lecture segments carry the same timestamps.
- **Closing task:** both editions use the same matrices $A$ and $B$, the same parameters ($t$, $k$, $(4,t,3)$, $(4,k,-2)$, $(2,5)$, $\mathbf{b}_1-2\mathbf{b}_2$) and the same questions. The pass mark is 10 of 12 in both, with the same minor-slip rule and the same follow-through rule.
- **Model solution:** the condition $b_3=b_1-b_2$ and the weights $7/5$ and $-1/5$ agree. So do $t=1$, the nullspace vector $(2,-1,-1)$ with $x_2=x_3$ and $x_1=-2x_3$, the second solution $(2,-1,0)$ with sum $(6,-2)$, $k=-2$, and the matrix $\begin{bmatrix}5&-2\\10&-4\end{bmatrix}$.
- **Scoring:** the 12 step values are identical and sum to 12 in both. Step criteria and partial credit match. The one wording difference is in `solvable-parameter`, where German says follow-on errors from the learner's own weights count once and English says follow through from the learner's weights. In both, a follow-on error costs nothing extra, so I treated this as wording.
- **Performances and cards:** the three indispensable performances have the same partial points (0.5, 0.25, 0.5) and ceilings (9.75, 9.5, 9.75). The two flashcards state the same facts.

English edition: equivalent
