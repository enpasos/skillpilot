# Reading of the path · Die allgemeine Lösung und der Rang

| | |
|---|---|
| Block | Die allgemeine Lösung und der Rang (`b79acd45-f20f-5935-a312-8f10a2113a02`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:98e42e227eba7aa554cd87d1fa3aa23ad11ad145652905d482ce50f0e9c2cd9f` |
| priorKnowledgeSha256 | `sha256:8f4097405873150416dc03f5279a5dbd246c33ea9354c47646a0012c0031453d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 11, "Die allgemeine Lösung und der Rang"

## 1. The path

**Big question.** How many solutions does Ax = b have, and how do you give all of them at once? Goal 1 answers "all at once". Goal 2 answers "how many".

**Goal 1: general solution x = xp + xn.**
- **What it teaches:**
  - Eliminate on [A b], applying every row operation to b as well.
  - A zero row of U gives a condition on b: the row combination that produced it must also give 0 on b.
  - If the conditions hold, set the free variables to 0 and read xp off d.
  - Add any xn ∈ N(A). Every solution has this form because A(x − xp) = 0.
  - The solution set is the shifted null space. It has no free factor in front of xp and does not contain 0 when b ≠ 0.
- **What carries it:** the 3×4 matrix from the pivots-and-rank goal with b = (2,1,3).
  - The condition b3 = 2b1 − b2 is derived.
  - [R d] is shown, and I re-checked the arithmetic.
  - xp = (3,1,0,0) and two special solutions are given.
- **Supporting material:** the 2×2 example (the line (1,0) + c(−1,1)), the goal image, and the comic (A = [1 2; 3 6], with the b = (3, b2) question).
- **What the learner can do afterwards:** decide solvability for a rank-deficient A, build xp, and write the full solution set.
- **Example to general method:** the general method is stated in prose before the example, and both proof directions (A(xp + xn) = b, and A(x − xp) = 0) are given in the text. That makes the step explicit.
- **Thin spots:**
  - The final paragraph has several variants but no worked arithmetic: several zero rows, a different base point, and an extra condition x2 = 4. The last variant is only an instruction ("solve for the free parameter and check").
  - Necessity of the b-condition is stated clearly. Sufficiency is only implicit in the construction of xp.
  - The prior column-space goal does spell out "notwendig und hinreichend" for a 3×2 case.

**Goal 2: rank and number of solutions.**
- **What it teaches:**
  - Check b ∈ C(A) first.
  - Then r decides the count: r = n gives one solution, r < n gives infinitely many.
  - r ≤ m and r ≤ n always hold.
  - The four rank cases: full column rank, full row rank, square invertible, and r < m with r < n.
- **What carries it:**
  - The examples B (3×2) and C (2×3), which I verified, plus the earlier 3×4 matrix with r = 2.
  - The parameter example with rows (1,2), (0,k), (0,0).
  - The 2×2 table in the comic and the 3×5, r = 3 question.
- **What the learner can do afterwards:** read "existence" off m − r (zero rows) and "uniqueness" off n − r (free variables), and name the possible solution counts for any format and rank.
- **Example to general method:** the case table is stated in general form first, and the examples illustrate it, so the step is explicit.
- **Order:** Goal 2 needs goal 1's structure xp + N(A), which is what makes "0, 1 or ∞, never mixed for one A" clear. The order helps. Nothing in goal 1 depends on goal 2.

## 2. My solution of the closing task

### Task 1

A = [2 −2 4; 1 0 3; 1 −4 −1].

**Elimination on [A | b].**
- R2 − ½R1 gives (0, 1, 1 | b2 − b1/2).
- R3 − ½R1 gives (0, −3, −3 | b3 − b1/2).
- R3 + 3·(new R2) gives (0, 0, 0 | b3 + 3b2 − 2b1).
- Pivots are 2 and 1, so r = 2, with pivot columns 1, 2 and free column 3.
- Check: row3 = 2·row1 − 3·row2.

**Condition.** Solvable ⇔ b3 = 2b1 − 3b2.

**Necessity.**
- If Ax = b, apply the same row combination to the equations.
- This gives 0 = b3 + 3b2 − 2b1.

**Sufficiency.**
- If the condition holds, the zero row reads 0 = 0.
- Set x3 = 0 and back-substitute: x2 = b2 − b1/2 and x1 = b2.
- Check against the three rows:
  - Row 1: 2b2 − 2b2 + b1 = b1.
  - Row 2: b2.
  - Row 3: 2b1 − 3b2 = b3 under the condition.

**b = (4,1,5).**
- The condition gives 2·4 − 3·1 = 5 = b3, so it holds.
- The eliminated system is [2 −2 4 | 4; 0 1 1 | −1; 0 0 0 | 0].
- Then [R | d] = [1 0 3 | 1; 0 1 1 | −1; 0 0 0 | 0].
- With x3 = 0: xp = (1, −1, 0).
- Check Axp: 2 + 2 = 4, 1, and 1 + 4 = 5. ✓

**Null space.**
- From R, the special solution is s = (−3, −1, 1).
- Check As: −6 + 2 + 4 = 0, −3 + 3 = 0, −3 + 4 − 1 = 0. ✓
- n − r = 1, so N(A) = {c·s}.

**All solutions.**
- x = (1, −1, 0) + c(−3, −1, 1), c ∈ R.
- Every such x solves the system: A(xp + cs) = b + 0.
- Every solution has this form: if Ax = b then A(x − xp) = 0, so x − xp ∈ N(A) = {cs}.

**Description in one sentence.** The solution set is the line in R³ through (1,−1,0) with direction (−3,−1,1), i.e. the null-space line shifted by xp.

**Why it is not a subspace.**
- A·0 = 0 ≠ b, so 0 is not in the set.
- Equivalently, 1 − 3c = 0 and −1 − c = 0 and c = 0 cannot hold together.
- Also A(2xp) = 2b ≠ b.

**First component 0.**
- 1 − 3c = 0 gives c = 1/3.
- So x = (0, −4/3, 1/3).
- Check: 8/3 + 4/3 = 4, 3·(1/3) = 1, 16/3 − 1/3 = 5. ✓

### Task 2

Only the given facts are used: N(G) = {c·z}, z = (2,−1,1), and Gu = f with u = (1,0,3).

**Claim.** The solution set is {u + c z : c ∈ R}.

**Each such vector is a solution.** G(u + cz) = Gu + cGz = f + 0 = f.

**There are no others.** If Gx = f, then G(x − u) = f − f = 0. So x − u ∈ N(G), hence x − u = cz.

**v = (5,−2,5).**
- v − u = (4,−2,2) = 2z, so v is a solution (c = 2).
- Check: (1,0,3) + 2(2,−1,1) = (5,−2,5). ✓

**w = (3,−1,3).**
- w − u = (2,−1,0).
- The first component forces c = 1, but then cz = (2,−1,1) ≠ (2,−1,0).
- So w − u ∉ N(G), hence G(w − u) ≠ 0, and w is not a solution.

### Task 3

**(a) No such H and g exist.**
- The extra condition x6 = 2 is one more equation with coefficient row (0,0,0,0,0,1).
- So the vectors in question are the solutions of a 5×6 system.
- For that system r ≤ m = 5 < n = 6, so a free variable exists.
- Hence it has either no solution or infinitely many, never exactly one.

**(b) M is 5×3 with r = 3 = n < m.**
- N(M) = Z, so no free variables.
- R = [I₃; 0], with I₃ above two zero rows (m − r = 2).
- Not every b is reachable: the two zero rows give two conditions on b, and a b violating them has no solution.
- For b in C(M) there is exactly one solution, otherwise none. There are never infinitely many.

**(c) K is 2×4 with r = 2 = m < n.**
- R has no zero row, so K x = b is solvable for every b ∈ R².
- There are n − r = 2 free variables.
- So every b has infinitely many solutions (xp + a two-parameter null space).

**(d) A from task 1.**
- r = 2, m = 3, n = 3, so r < m and r < n.
- The number of solutions is 0 or ∞, never exactly 1. A is singular.
- Example without a solution: b = (0,0,1). The condition gives 0 − 0 ≠ 1, so the zero row reads 0 = 1.

**(e) B = [2 −2; −4 t; 1 −1].**
- The solution set is xp + N(B), so N(B) = {c(1,1)}.
- B(1,1) = 0 gives row 2: −4 + t = 0, so t = 4. Rows 1 and 3 give 0 automatically.
- h = B(2,−1) = (6, −12, 3). Check with c = 1: B(3,0) = (6, −12, 3). ✓
- R, d:
  - N(B) is a line, so there is one free variable, r = 1, pivot column 1 and free column 2.
  - From N = [−F; I] = (1,1) we get F = −1.
  - xp with x2 = 0 is (3,0), so d = (3,0,0).
  - [R | d] = [1 −1 | 3; 0 0 | 0; 0 0 | 0].
  - Elimination confirms this: R2 + 2R1 and R3 − ½R1 are both zero rows, and R1/2 is (1,−1 | 3).
- For t ≠ 4:
  - R2 + 2R1 = (0, t−4 | 0) has a second pivot, so r = 2 = n.
  - N(B) = Z.
  - The system for the same h reduces to x2 = 0 and x1 = 3.
  - So there is exactly one solution, (3,0), for every t ≠ 4. The line collapses to a point.

**(f) 4×4 with r = 4.**
- R = I₄ and N = Z.
- Every system with this matrix has exactly one solution.
- The matrix is invertible (regulär).

**Methods.** I used only elimination, R, free variables, xp + N, and rank cases. In task 2, I used the structure xp + N(G) taught in goal 1 instead of elimination.

## 3. Gaps

**No blocking gaps.**

**Minor gaps:**
- **Task 3(a): stacking an extra row.**
  - The argument needs the equation x6 = 2 treated as an extra row, forming a 5×6 system with r ≤ 5 < 6.
  - The path never shows this. It does teach writing a system as Ax = b with zero coefficients for missing variables.
  - The only worked analogue, the extra condition x2 = 4 at the end of goal 1, goes the other way: it pins down a single free parameter.
  - A learner could over-generalise that an extra condition makes the solution unique.
  - A learner can probably bridge this, either through the stacked rank count or by observing that the solution set has ≥ 2 free parameters.
- **Task 1: sufficiency direction.**
  - Goal 1 demonstrates it only through the construction of xp. The explicit "both directions" argument for a 3×3 matrix with a free variable must be assembled by the learner, following the 3×2 pattern in the column-space goal.
  - This is easy to bridge.
- **Tasks 2 and 3(e): subtraction.**
  - The path states A(v + w) = Av + Aw and A(cv) = cAv in the null-space goal, and writes A(x − xp) = 0 in goal 1.
  - Task 2 needs the same linearity in the form Gx − Gu = G(x − u). This is covered by those statements.
  - Task 3(e) needs the same fact to read N(B) off the solution set. This is also covered.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 11, "Die allgemeine Lösung und der Rang" (part B)

## 1. Comparison with the official solution

I recomputed every item and found no mathematical error in the official solution, the rubric text or the first answer.

| Item | First answer | Official | Verdict |
|---|---|---|---|
| T1 condition | b3 = 2b1 − 3b2, from R3 + 3·R2′ = b3 + 3b2 − 2b1 | 2b1 − 3b2 − b3 = 0 | Same. I also checked row3 = 2·row1 − 3·row2. |
| T1 sufficiency | Symbolic x3 = 0 construction: x = (b2, b2 − b1/2, 0), checked in all 3 rows | "für jeden Wert von x3 …" | Both correct. Mine is the x3 = 0 special case, which is enough for the "construction for every admissible b" the rubric names. |
| T1 xp, s, family | (1,−1,0), (−3,−1,1), c = 1/3 gives (0,−4/3,1/3) | Same | Same; I re-checked A·s = 0. |
| T2 | u + cz, both directions via G(x−u) = 0; v is a solution, w is not | Same | Same. I checked w − u = (2,−1,0) and v − u = 2z. |
| T3(a) | 5×6 system, r ≤ 5 < 6 | Same | Same. |
| T3(b), (c), (f) | Same cases | Same | Same. |
| T3(d) | b = (0,0,1) | b = (1,0,0) | Both violate 2b1 − 3b2 − b3 = 0. Mine is equally valid. |
| T3(e) | t = 4, h = (6,−12,3), [R\|d] = [1 −1 3; 0 0 0; 0 0 0]; for t ≠ 4 the only solution is (3,0) | Same | Same. I verified B(1,1) = (0, t−4, 0), h = 3·col1, and R2 + 4R3 = (0, t−4 | 0). |

The step weights sum to 3.75 + 3.25 + 6.0 = 13.

## 2. Grade of my first solution

| Step | Earned | Max |
|---|---|---|
| `complete-condition` (derivation 0.5, necessity 0.75, sufficiency 0.5, probe 0.25) | 2.0 | 2 |
| `complete-particular` | 0.25 | 0.25 |
| `complete-family` | 1.0 | 1 |
| `complete-shape` | 0.25 | 0.25 |
| `complete-backward` | 0.25 | 0.25 |
| `structure-solves` | 0.5 | 0.5 |
| `structure-all` | 1.5 | 1.5 |
| `structure-member` | 0.25 | 0.25 |
| `structure-nonmember` | 1.0 | 1 |
| `rank-bound` | 0.25 | 0.25 |
| `rank-column` (1.25 + 0.5 + 0.5) | 2.25 | 2.25 |
| `rank-row` (1.75 + 0.5) | 2.25 | 2.25 |
| `rank-case` | 0.25 | 0.25 |
| `rank-backward` | 0.75 | 0.75 |
| `rank-square` | 0.25 | 0.25 |

The total is 13/13, so a learner who worked this way passes. The joint cap on `complete-condition` and `complete-family` is not triggered, because necessity, sufficiency and the family derivation are all present.

## 3. Fair grading

### Probes per indispensable performance

**`solvability-and-family` (declared ceiling 10.75).**
- **Omission script.** It gives the correct condition bare, the probe 8 − 3 − 5 = 0, a checked xp, the bare family, the shape sentence, c = 1/3, and everything else perfect.
  - `complete-condition` plus `complete-family` fall under the joint cap: 0.25 + 0.25 + 0.25 = 0.75.
  - `complete-particular` 0.25, `complete-shape` 0.25 and `complete-backward` 0.25 are earned.
  - The structure steps give 3.25 and the rank steps give 6.0.
  - Total: 0.75 + 0.75 + 3.25 + 6.0 = 10.75.
- **Ceiling check.** This equals the declared ceiling (13 − 3 + 0.75) and is below 11. The evidence cited for partial credit (a bare condition, a numeric probe, a bare formula) does not show any proof direction.
- **Different valid method.** The column relation c3 = 3c1 + c2 gives C(A) = span(c1, c2). Solving x1c1 + x2c2 = b gives x1 = b2, x2 = b2 − b1/2 and the third equation 2b1 − 3b2 = b3. That scores derivation 0.5, necessity 0.75, sufficiency 0.5 and probe 0.25 (the text allows a joint proof "über den Spaltenraum"). The null vector (−3,−1,1) plus "r = 2, n − r = 1" gives `complete-family` 1.0, so the total is 13. See finding 1 for the risk that a grader denies the family credit.
- **Small slip.** Suppose the script writes s = (−3, 1, 1) with a sign slip and carries it through.
  - `complete-family` loses 0.5, leaving 0.5.
  - `complete-shape` and `complete-backward` are scored with the script's own values and keep 0.25 each.
  - The cap is not triggered, because the text excludes small errors and their follow-on consequences.
  - Total: 13 − 0.5 = 12.5, a pass.

**`solution-structure` (declared ceiling 10.5).**
- **Omission script.** It gives the family bare, "Gv = Gu + 2Gz = f" for v, and "Gw = f ⇒ w − u ∈ N(G) ⇒ not a multiple of z" for w, with no general statement.
  - `structure-solves` gets 0.25 (the correct family booked once).
  - The two individual decisions share a maximum of 0.5.
  - `structure-all` gets 0.
  - The structure steps total 0.75. Task 1 gives 3.75 and Task 3 gives 6.0.
  - Total: 3.75 + 0.75 + 6.0 = 10.5. This matches the declared ceiling and is below 11.
- **Inverse check.** The individual checks are the core argument at c = 2 and at x = w. The task text ("Einzelprüfungen reichen nicht") and the rubric explicitly bar them from counting as the general direction. This is an expressly required method, so it is consistent.
- **Different valid method.** Taking v as base point, the family v + cz is accepted as an "equivalent representation", and w − v = (−2,1,−2) is not a multiple of z. Score 3.25.
- **Small slip.** The script writes w − u = (2,−1,1) instead of (2,−1,0) and concludes that w is a solution. `structure-nonmember` loses 0.5, the cap is not triggered, and the total is 12.5.

**`full-column-rank` (declared ceiling 10.75, partial 0).**
- **Omission script.** It states N(M) = Z, R = [I₃; 0] and "höchstens eine Lösung" with no rank-based reasoning for reachability and uniqueness. The whole step scores 0, including the 0.5 + 0.5 sub-items. Nothing else (3(d), 3(e), 3(f)) can substitute, since "nur für B" is excluded. Total: 13 − 2.25 = 10.75, below 11.
- **Different valid method.** Using "r = n gives no free variable" and "two zero rows impose conditions on b" scores 2.25.
- **Small slip.** The script writes m − r = 3 zero rows and keeps both inferences. Only the R sub-item (0.5) is lost, so `rank-column` is 1.75 and the total is 12.5.

**`full-row-rank` (declared ceiling 10.75, partial 0).**
- **Omission script.** It states "r = 2, n − r = 2, unendlich viele" without the reasoned step. The whole step scores 0. Total: 13 − 2.25 = 10.75, below 11.
- **Different valid method.** Using C(K) = R² together with a non-trivial N(K) scores 2.25.
- **Small slip.** The script writes n − r = 3. The 0.5 for the exact number is lost, giving 12.5.

### Answers to (a), (b), (c)

- **(a)** Other correct methods are credited, except for the ambiguity flagged in finding 1. The rank-bound step lists several routes (5×6 stacking, substitution to a 4×5 system, nullspace combination), and the structure steps accept equivalences and other base points.
- **(b)** Small slips cost at most 0.5 in the step where they arise, and the follow-on rule is clear. All four slips above cost 0.5 or less and keep the script passing.
- **(c)** No indispensable performance can be skipped. All four ceilings (10.75, 10.5, 10.75, 10.75) are below 11, I could reach each of them with an explicit script, and each is arithmetically correct. Goal 1 is covered by two performances and goal 2 by two.

## 4. Gaps revisited

- **Nothing in part B is unsupported by the path or prior knowledge.** I checked the row relation (taught in the pivots-and-rank goal), reversibility of row operations, special-solution independence ("Warum genügen gerade diese Richtungen?") and differences of solutions.
- **Sufficiency now matters more.** Goal 1 teaches it only through the xp construction. The prior column-space goal gives an explicit notwendig-und-hinreichend example. Since the cap makes sufficiency indispensable, I keep this as a minor, bridgeable gap.
- **The 3(a) stacked-row gap is unchanged.** It is bridgeable through "Ax = b with zeros" and r ≤ m.
- **The task's own cue closes the sufficiency gap.** "Begründe beide Richtungen" is explicit.

## 5. Cards

All three cards are mathematically correct and consistent with the path. They use Z and C(A) as the path does, and there is no shared card that needs deferral.

## Findings

- **listed (E)** · step `complete-family` (with the cap in `complete-condition`) · The text accepts "eine Lösung und den ganzen Nullraum", but it does not say how much support N(A) = span(s) needs. A script that finds s from c3 = 3c1 + c2 and argues "r = 2, n − r = 1" is correct, while a bare "N(A) = {c·s}" is not. · Reason for the label: a careful grader credits the rank-count route, which the path teaches, and denies only an unsupported claim, so no wrong result follows. A denial would have triggered the cap and a fail.
- **listed (E)** · steps `structure-solves` and `structure-all` · "Ein allgemeiner Nachweis zählt überall" does not say whether a general lemma written for an arbitrary matrix in Task 1 counts for G. Script: Task 1 states "für jede Matrix: Lösungen = xp + N" and Task 2 gives only bare answers and instance checks. A strict grader scores it 10.5 and a lenient one scores it 13. · Reason for the label: the explicit "zählt überall" and the instruction to check other places for independent proof point to crediting it, and such a script is rare, so a careful grader is not misled.
- **note** · `complete-condition` / `complete-family` cap · Missing only sufficiency (normally 0.5) caps the two steps at 0.75 and limits the total to 10.75, so the script fails. The cliff is announced ("Zum Bestehen brauchst du …"). · Reason for the label: this is a design and weighting remark, not an error.
- **note** · Task 3(b), (c) · The task text says only "nur dann Punkte, wenn …", but a missing reasoned inference there also means failing the whole task (ceiling 10.75). · Reason for the label: this is a communication wish and does not cause a wrong grade.
- **note** · `rank-case`, `rank-backward`, `structure-nonmember` · Weights are uneven: `rank-case` (0.25) bundles about five asked results, `rank-backward` (0.75) bundles four, and `structure-nonmember` (1.0) outweighs `structure-solves` (0.5). · Reason for the label: this is a distribution wish.
- **note** · Goal 1, Task 3(a) · Stacking x6 = 2 as an extra row is not worked in the path. The x2 = 4 example goes the other way, but prior knowledge ("Null schreiben") and r ≤ m bridge it. · Reason for the label: bridgeable, so the path can still be walked.
- **note** · Model solution 3(b) · The concrete unreachable b via "Zeilenoperationen rückgängig machen" relies on reversibility of row operations, which is only implicit in the path. The rubric does not require it. · Reason for the label: it affects no points.
- **note** · Cards · Correct, but there is no card for the solvability condition or for the 0-or-∞ case. · Reason for the label: this is a coverage wish.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (complete solution).**
- The condition is $b_3=2b_1-b_2$ in both editions. The example $\mathbf b=(2,1,3)$ gives the same $[R\mid\mathbf d]$ with $\mathbf d=(3,1,0)$, the same $\mathbf x_p=(3,1,0,0)$, and the same special solutions $(-1,1,1,0)$ and $(-5,-2,0,1)$.
- The classification example $(1,0)+c(-1,1)$ and the zero-row example are identical. Both give $b_2=2b_1$ and $b_3=3b_1$, and for $\mathbf b=(2,4,6)$ the line $(1,0)+t(-1,2)$. The alternative base point $(0,2)$ is the same in both, since $(0,2)-(1,0)=(-1,2)$ lies in the kernel.
- The comic for $A=\begin{bmatrix}1&2\\3&6\end{bmatrix}$ is the same in both editions: $\mathbf b=(2,6)$, $\mathbf x_p=(2,0)$, $\mathbf s_1=(-2,1)$, $2\mathbf b=(4,12)$, $b_2=9$ and $\mathbf x_p=(3,0)$ for $\mathbf b=(3,b_2)$.
- The goal image gives the same lines ($x+y=0$, $x+y=1$) and the same shift of $(-2,2)$ to $(-1,2)$. The English description omits "$\mathbf b=(1,2)$" and "dashed". Both are implied by the other stated data, so I do not count this as a content divergence.

**Goal 2 (rank and number of solutions).**
- Both editions give the same four rank cases and the same examples. $B$ has pivots $1,2$ and $C$ has pivots $2,1$. The earlier $A$ has $r=2<3,4$.
- The parameter example $(1,2),(0,k),(0,0)$ gives the same results: $b_3=0$ for $k\neq0$, and $b_2=b_3=0$ with one free variable for $k=0$.
- The image and the comic (a $3\times5$ matrix of rank 3 has $5-3=2$ free variables) are identical.

**Closing task.**
- Items 1, 2 and 3(a)–(f) have the same matrices, vectors and questions: $\mathbf b=(4,1,5)$, $\mathbf z=(2,-1,1)$, $\mathbf u=(1,0,3)$, $\mathbf v=(5,-2,5)$, $\mathbf w=(3,-1,3)$, and $B$ with the line $(2,-1)+c(1,1)$.
- The pass conditions in items 1 and 2 are the same, as are the 0-point rule for elimination in item 2 and the rule that (b) and (c) earn credit only with a rank argument. The slip rule (at most 0.5, follow-through) and the practice links are also the same.

**Model solution.**
- Row 3 of $A$ equals $2\cdot$row 1 $-\,3\cdot$row 2, and $8-3-5=0$. Both editions give $\mathbf x_p=(1,-1,0)$, $\mathbf s=(-3,-1,1)$, and $c=\tfrac13$ giving $(0,-\tfrac43,\tfrac13)$.
- In item 2, $\mathbf v-\mathbf u=2\mathbf z$ and $\mathbf w-\mathbf u=(2,-1,0)$ in both editions.
- 3(e) gives $t=4$, $\mathbf h=3\cdot(2,-4,1)=(6,-12,3)$, and the same $[R\mid\mathbf d]$. For $t\ne4$, row 2 plus 4 times row 3 gives $(t-4)x_2=0$, so the kernel is $\{\mathbf 0\}$ and the solution is $(3,0)$. This is the same in both.

**Scoring rules.** The step values are identical in both editions and sum to 13 (3.75 + 3.25 + 6).

| Group | Steps | Total |
|---|---|---|
| Item 1 | 2 + 0.25 + 1 + 0.25 + 0.25 | 3.75 |
| Item 2 | 0.5 + 1.5 + 0.25 + 1 | 3.25 |
| Item 3 | 0.25 + 2.25 + 2.25 + 0.25 + 0.75 + 0.25 | 6 |

- `complete-condition` sub-credits are 0.5 + 0.75 + 0.5 + 0.25 = 2 in both editions. The shared cap is 0.75, split as 0.25 + 0.25 for condition and check, plus 0.25 in the family step, in both.
- The `structure-*` caps match. A correct family with no complete derivation, or no proved direction, earns 0.25 once. Each individual decision earns 0.25, at most 0.5 for the pair, and the overall cap is 0.75. `structure-nonmember` is 1 point with both directions proved and 0.25 under the shared rule, in both.
- `rank-column` is 1.25 + 0.5 + 0.5 = 2.25, and 0 for the whole step if either conclusion is unjustified, in both editions. `rank-row` is 1.75 + 0.5 = 2.25, and 0 without the justified conclusion, in both editions. `rank-backward` is 3 × 0.25 in both.
- The treatment of an omitted performance is the same in both. The learner scores 0 for the whole `rank-column` or `rank-row` step if the rank justification is missing.
- The ceilings agree in both editions:
  - `solvability-and-family`: 13 − 3 + 0.75 = 10.75.
  - `solution-structure`: 13 − 3.25 + 0.75 = 10.5.
  - `full-column-rank` and `full-row-rank`: 13 − 2.25 + 0 = 10.75.
- All ceilings are below the pass mark of 11, and the pass mark is 11 of 13 in both editions.
- For a correct alternative route, both editions give equal credit unless the task requires a method. For a minor slip, both cost at most 0.5 in the step where it occurs.

**Cards.** All three cards (general solution, $r=n$, $r=m$) are identical in meaning.

**Prior knowledge (full texts).**
- I checked every numeric example and formula against both texts, with the same results in both:
  - $(2,5)$ and $(7,0)$;
  - $t=4$;
  - the intersection at $(1,2)$;
  - $AB$ and $BA$ in the matrix-multiplication example, and the diagonal-matrix commutation conditions;
  - $(2,1)$ and $(1,-2)$ in the invertibility examples;
  - the planes $P,Q$ and $(1,-5,-3)$, $(2,2,2)$;
  - $A(2,-1)=(-1,-1,-1)$;
  - $\mathbf x=(-2,2)$ and $b_3=2b_1-b_2$;
  - the nullspace $(1,-1,-1)$;
  - the pivot examples with $h-6$;
  - $\mathbf s_1+\mathbf s_2=(-6,-1,1,1)$;
  - $R$, $F$, $N$ and $(1,2,0,7)$, $(0,0,1,-2)$ with special solutions $(-2,1,0,0)$ and $(-7,0,2,1)$.
- The negations and qualifiers match: the empty set is not a space, the union of subspaces is one iff one contains the other, and $\mathbf b\ne\mathbf 0$ gives no subspace.

I found no divergence in meaning, number, formula, condition, scoring, ask, solution or card.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:98e42e227eba7aa554cd87d1fa3aa23ad11ad145652905d482ce50f0e9c2cd9f`, priorKnowledgeSha256 `sha256:644b9b96bb9004e99f8f96d13fe6d359e030ec5e5db40ae6b86806c0d6779651`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
