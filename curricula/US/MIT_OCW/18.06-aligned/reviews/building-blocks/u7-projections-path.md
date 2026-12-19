# Reading of the path · $A^{\mathrm T}A$ und Projektionen

| | |
|---|---|
| Block | $A^{\mathrm T}A$ und Projektionen (`161cf88d-9efa-5ff0-b733-21ab2dc74ef8`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:ddab009df36c4fe63170c44276238a430e8ce0f669a4d42fcca8cdd5a3d39817` |
| priorKnowledgeSha256 | `sha256:4ca425b9f94672812440d4c6f8b0bc46295b63ccb0ea51d6e7e76f0882a66595` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 18, "A^T A und Projektionen"

## 1. The path

**From the big question.** The question is which point of a subspace is closest to a given point. Nothing in the packet states the geometric answer as such: the nearest point is the one where the error is orthogonal to the subspace. The goals build it up in steps. First the line, then the column space, then the matrix. Goal 1 is the algebraic lemma that makes the last two steps work.

**Goal 1: when is A^T A invertible?**
- **Teaches:** A^T A is n×n and symmetric. It has the same nullspace as A, via the length trick x^T A^T A x = ‖Ax‖². Hence it has the same rank r. It is invertible exactly when the columns of A are independent. A A^T has rank r and is invertible exactly when the rows are independent.
- **Carried by:** the general proof comes first. Three examples follow: A (3×2, independent columns), B (second column −2 times the first), and the parameter case D with h.
- **Learner can then:**
  - Decide invertibility from column dependence, without multiplying.
  - Name a nullvector from the dependence.
  - Give the rank of A^T A and A A^T from the rank of A.
- **Example to general method:** explicit. The D example ("find the exceptional case without matrix multiplication") shows the working method: find the proportionality factor from one component, then fix the parameter from the others. The 5×3 comic example C does the same for a dependence of the form col3 = col1 + col2.
- **Rank claim:** it rests on the prior "four subspaces" dimension formula, which is listed.

**Goal 2: project onto a line.**
- **Teaches:** derive x̂ = aᵀb/aᵀa from aᵀe = 0. Pythagoras shows the nearest point. P = aaᵀ/aᵀa has rank 1, is symmetric, and satisfies P² = P. It is unchanged when a is replaced by ca.
- **Carried by:** the example b = (1,3), a = (3,1), including P and the check aᵀe = 0. The (h,−6) example shows how to find a vector with projection zero.
- **Learner can then:** compute x̂, p, e, a column of P, the rank of P, and the parameter for "projection = 0".
- **Example to general method:** explicit. The formula is derived before the example and the checks are named.
- **Order:** this goal does not use goal 1 at all (its listed prerequisites are only prior goals). It could have come first and would then motivate goal 1.

**Goal 3: normal equations.**
- **Teaches:** replace aᵀe = 0 by Aᵀe = 0 and get AᵀAx̂ = Aᵀb. Independent columns give an invertible AᵀA, so a unique solution. The text also gives the limiting cases and "adding a vector of C(A) to b adds it to p".
- **Carried by:** the example with columns (1,3,0), (0,1,1) and b = (5,4,0). It gives AᵀA, Aᵀb, elimination, x̂ = (2,−1), p, e, and the check on both columns. The "h, v = (h,−1,1)" example covers the zero projection.
- **Learner can then:** do the whole 2-column projection and justify e ∈ N(Aᵀ).
- **Example to general method:** explicit, and the line-to-subspace step is signalled ("bei einer einzigen Spalte ist dies die Projektion auf eine Gerade").
- **Order:** goal 3 genuinely needs goals 1 and 2, so the order is right here.

**Goal 4: projection matrix.**
- **Teaches:** P = A(AᵀA)⁻¹Aᵀ, with Pv = v on C(A), Pv = 0 on N(Aᵀ), Pᵀ = P, P² = P. I − P projects onto N(Aᵀ), and b = Pb + (I−P)b.
- **Carried by:**
  - The worked P (1/11 times a matrix) and I − P = wwᵀ/wᵀw with w = (3,−1,1).
  - Reading the action backwards from the matrices (parameters h and k).
  - The trap: (AᵀA)⁻¹ must not be split into A⁻¹(Aᵀ)⁻¹.
- **Example to general method:** explicit for the formula and the properties. The numeric inverse (AᵀA)⁻¹ in the example is given without showing how it is computed. See the gaps.
- **Overall:** the order is sound. Line, then subspace, then matrix is the natural progression. Goal 1 is placed early, before the learner knows why AᵀA matters, which is a small motivational cost. After the block the learner can solve every item type of the closing task, with the one caveat on inverses in Gap 1.

## 2. My solution to the closing task

### Task 1
A has columns a₁ = (3,1,−1) and a₂ = (9,t,−3).

**Value of t.** AᵀA is singular exactly when the columns are dependent (goal 1). Since a₂ = c·a₁ forces c = 3 from the first component, the third component −3 = 3·(−1) fits. The second component gives t = 3.

**AᵀA for t = 3.** The entries are a₁·a₁ = 9+1+1 = 11, a₁·a₂ = 27+3+3 = 33, and a₂·a₂ = 81+9+9 = 99. So

AᵀA = [[11, 33],[33, 99]].

**Nullvector.** The relation 3a₁ − a₂ = 0 gives x = (3,−1), so Ax = 0. Check: 11·3 − 33 = 0 and 33·3 − 99 = 0.

**Why Ax = 0 must follow.** If AᵀAx = 0, then 0 = xᵀAᵀAx = (Ax)ᵀ(Ax) = ‖Ax‖². A vector of length 0 is the zero vector, so Ax = 0.

**Rank of AᵀA.**
- N(AᵀA) = N(A), so the dimensions agree, and rank(AᵀA) = 2 − dim N(A) = rank(A).
- For t = 3, C(A) is the line through (3,1,−1), so rank A = 1 and rank AᵀA = 1. Equivalently, N(A) is the line through (3,−1).
- For every t ≠ 3 the columns are independent, N(A) = {0}, and rank AᵀA = 2.

**AAᵀ for t = 0.**
- The columns (3,1,−1) and (9,0,−3) are not multiples of each other, so rank A = 2.
- AAᵀ has rank equal to rank Aᵀ, which equals rank A = 2.
- It is 3×3 with rank 2 < 3, so it is singular and not invertible. Equivalently, three rows in R² are dependent.

**M (6×4, independent columns).** MᵀM is 4×4 and has rank 4 because N(M) = {0}. It is invertible.

### Task 2
b = (3,1,1,2), a = (4,−1,0,2).

- aᵀb = 12 − 1 + 0 + 4 = 15 and aᵀa = 16 + 1 + 0 + 4 = 21.
- x̂ = 15/21 = 5/7.
- p = (5/7)(4,−1,0,2) = (20/7, −5/7, 0, 10/7).
- e = b − p = (1/7, 12/7, 1, 4/7).
- Check: aᵀe = 4/7 − 12/7 + 0 + 8/7 = 0.

**Second column of P.** It is a₂·a/(aᵀa) = −a/21 = (−4, 1, 0, −2)/21.

**Rank of P.** Every column is a multiple of a. Since a ≠ 0, some a_j ≠ 0, and that column spans the whole line. So dim C(P) = 1 and rank P = 1.

**Value of c.** The projection of (c,1,1,0) is zero iff aᵀv = 0. Here aᵀv = 4c − 1 + 0 + 0, so c = 1/4.

**P² = P.** P² = a(aᵀa)aᵀ/(aᵀa)² = aaᵀ/aᵀa = P.

**Line through −3a.** The new matrix is (−3a)(−3a)ᵀ/((−3a)ᵀ(−3a)) = 9aaᵀ/(9aᵀa) = P. The factor c² cancels.

### Task 3
a₁ = (1,2,0,1), a₂ = (0,1,1,1), b = (2,4,3,2).

- AᵀA = [[6,3],[3,3]], since a₁·a₁ = 6, a₁·a₂ = 3, a₂·a₂ = 3.
- Aᵀb = (12, 9).
- Elimination: 6x₁ + 3x₂ = 12 and 3x₁ + 3x₂ = 9. Subtracting gives 3x₁ = 3, so x̂₁ = 1 and x̂₂ = 2. Check: 6 + 6 = 12 and 3 + 6 = 9.
- p = a₁ + 2a₂ = (1,4,2,3).
- e = b − p = (1,0,1,−1).
- Checks: a₁·e = 1 + 0 + 0 − 1 = 0 and a₂·e = 0 + 0 + 1 − 1 = 0.

**Why e ∈ N(Aᵀ).** From AᵀAx̂ = Aᵀb we get Aᵀ(b − Ax̂) = 0, so Aᵀe = 0. N(Aᵀ) ⊥ C(A) (prior goal). Equivalently, e is orthogonal to each column, hence to every combination of the columns.

**Projection zero.**
- The vector v = (c,0,1,−1) projects to 0 iff Aᵀv = 0.
- a₂·v = 0 + 0 + 1 − 1 = 0 for every c, and a₁·v = c − 1. So c = 1.
- Then AᵀAx̂ = 0 with AᵀA invertible gives x̂ = (0,0). (Indeed v = e.)

**b + 5a₁.**
- Note that (1,2,0,1) = a₁ = A(1,0).
- The right-hand side is Aᵀb + 5AᵀA(1,0) = AᵀA((1,2) + (5,0)).
- By uniqueness, x̂ = (6,2).
- p = 6a₁ + 2a₂ = (6,14,2,8). This equals the old p + 5a₁ = (1,4,2,3) + (5,10,0,5).
- The error e is unchanged.

### Task 4
a₁ = (2,1,0), a₂ = (0,2,1).

**Derivation of the formula.** The columns are independent (not multiples), so AᵀA is invertible by goal 1. The normal equations give x̂ = (AᵀA)⁻¹Aᵀb for every b. Then p = Ax̂ = A(AᵀA)⁻¹Aᵀb, so P = A(AᵀA)⁻¹Aᵀ. It is defined because AᵀA is invertible. A itself is 3×2 and has no inverse.

**Route used: normal direction.**
- Solve Aᵀy = 0: 2y₁ + y₂ = 0 and 2y₂ + y₃ = 0. This gives y = (1,−2,4) = w.
- Check: w·a₁ = 2 − 2 = 0 and w·a₂ = −4 + 4 = 0.
- dim N(Aᵀ) = 3 − 2 = 1, so w spans it.
- I − P projects onto N(Aᵀ), a line, so by goal 2 I − P = wwᵀ/wᵀw with wᵀw = 21:

I − P = (1/21)[[1,−2,4],[−2,4,−8],[4,−8,16]].

- P = I − (I − P):

P = (1/21)[[20,2,−4],[2,17,8],[−4,8,5]].

- It is symmetric with trace 42/21 = 2, as expected for rank 2.

**Why the change of representation gives the same P.**
- The nearest point in C(A) is unique (Pythagoras, goal 3).
- Every b splits uniquely as (part in C(A)) + (part in C(A)^⊥ = N(Aᵀ)).
- Pb is the first part and (I − P)b is the second, so both routes give the same matrix.

**Cross-check by the formula.**
- Here AᵀA = [[5,2],[2,5]].
- Solving AᵀA y = Aᵀe₁ = (2,0) gives y = (10,−4)/21, so p = Ay = (20,2,−4)/21. This is column 1 of P.

**Properties.**
- If v = Ay ∈ C(A), then Pv = A(AᵀA)⁻¹AᵀAy = Ay = v.
- If v ⊥ C(A), then v is orthogonal to both columns, so Aᵀv = 0, and Pv = A(AᵀA)⁻¹·0 = 0.
- Via the normal direction: v ∈ C(A) implies wᵀv = 0, so (I − P)v = 0 and Pv = v. If v ⊥ C(A), then v ∈ N(Aᵀ) = span w, so (I − P)v = v and Pv = 0.

**I − P.** It projects onto N(Aᵀ) = C(A)^⊥, the line through w. A basis read from the first column is {(1,−2,4)}.

**Parameters.**
- P(c,3,1) = (c,3,1) iff v ∈ C(A) iff wᵀv = 0, i.e. c − 6 + 4 = 0, so c = 2. Check: (2,3,1) = a₁ + a₂, and P(2,3,1) = (42,63,21)/21 = (2,3,1).
- P(d,−6,12) = 0 iff (d,−6,12) lies on the line through w. The last two entries force the factor 3, so d = 3. Check: P(3,−6,12) = (60−12−48, 6−102+96, −12−48+60)/21 = 0.

**Where my natural method differs from the path.** For the 2×2 inverse I would use the adjugate formula. The path does not teach it (see Gap 1). It does teach two equivalent routes, which I used: solving AᵀA y = (column of Aᵀ), and the normal direction.

## 3. Gaps

1. **Task 4 and goal 4: computing (AᵀA)⁻¹. Minor.**
   - **What is assumed:** the "evaluate the formula" route needs the inverse of a 2×2 matrix. Goal 4 prints (AᵀA)⁻¹ = (1/11)[[2,−3],[−3,10]] without derivation.
   - **What the packet offers:** the prior goal "Entscheiden, ob eine quadratische Matrix invertierbar ist" says how to compute A⁻¹ is shown in "das nächste Lernziel", and that goal is not listed. The packet does not teach inverse computation.
   - **Why only minor:** the task itself offers two routes that avoid it, and a learner can solve AᵀA y = e_i by the elimination and back substitution that are listed. Whether the 2×2 formula counts as school mathematics is doubtful.

2. **Task 3, zero projection: the converse direction. Minor.**
   - **What is assumed:** from p = 0 the learner must conclude Aᵀv = 0 (A x̂ = 0 implies x̂ = 0 by independence, so Aᵀv = AᵀAx̂ = 0).
   - **What the packet gives:** goal 3 states only "b orthogonal to C(A) implies p = 0". The h-example works from the condition Aᵀv = 0 and does not argue the converse explicitly.
   - **Why only minor:** one line of argument, using listed facts.

3. **Task 3, last item: the summation property. Minor.**
   - **What is assumed:** x̂(b + c) = x̂(b) + x̂(c), which goal 3 states without proof.
   - **Why only minor:** "begründe beides" can be met by a one-line argument from the normal equations and the invertibility of AᵀA, or by citing the goal's statement.

No gap is blocking. I found no item that needs a method outside the block or the listed prior knowledge.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 18, "A^T A und Projektionen" (part B check)

## 1. Comparison with the official solution

I recomputed every number and every step of the rubric.

| Item | My first solution | Official | Who is right |
|---|---|---|---|
| 1: t, A^T A, x, ranks, AA^T, M^T M | t = 3, [[11,33],[33,99]], x = (3,−1), ranks 1 and 2, rank 2 and singular, 4×4 with rank 4 | same | both |
| 2: x̂, p, e, column 2 of P, c | 5/7, (20,−5,0,10)/7, (1,12,7,4)/7, −(4,−1,0,2)/21, c = 1/4 | same | both |
| 3: A^T A, A^T b, x̂, p, e, c, shift | [[6,3],[3,3]], (12,9), (1,2), (1,4,2,3), (1,0,1,−1), c = 1, x̂ = (6,2), p = (6,14,2,8) | same | both |
| 4: P, I − P, c, d | P = (1/21)[[20,2,−4],[2,17,8],[−4,8,5]], I − P = nn^T/21, c = 2, d = 3 | same | both |

- **Different route in item 4.** I took the normal direction n = (1,−2,4) as my main route and cross-checked with the Gram route. The official solution leads with the Gram formula and its 2×2 inverse. It gives n as a second route, which is my route. I re-verified (A^T A)^{-1} = (1/21)[[5,−2],[−2,5]] and column 1 of P = (20,2,−4)/21. Both routes agree.
- **No mathematical error** in the model solution or in any scoring step.
- **No mismatch** between step texts and the task text. Every asked result lands in some step (checked item by item). The point values sum to 20. The ceilings of the indispensable performances are arithmetically correct. For "both-residual-checks", the 3.5 partial points are the line-error step capped at 2 without a check plus the plane-error step capped at 1.5 without checks.
- **One typographic slip.** Item 2 of the model solution writes "9aa^T/9a^Ta = P" without parentheses around the denominator.

## 2. My grade

| Step | Points | Remark |
|---|---|---|
| ata-backward | 1 | Dependence argument, no A^T A computed |
| ata-reason | 0.75 | Entries, x = (3,−1), length trick |
| ata-rank | 0.75 | Via the nullspaces |
| ata-wide | 0.5 | See note below |
| ata-sizes | 0.5 | |
| line-hat | 0.5 | See finding on line-hat |
| line-error | 3.5 | p 1, e 1, check 1.5 |
| line-matrix | 0.25 | |
| line-backward | 0.25 | |
| line-properties | 0.25 | Both reasons given |
| plane-normal | 1.25 | |
| plane-error | 3.5 | p 1, e 0.5, two checks 1 each |
| plane-why | 0.75 | |
| plane-backward | 0.25 | |
| plane-shift | 0.25 | |
| pmat-derive | 4 | Independence, invertibility, normal equations, P for every b |
| pmat-build | 0.5 | Normal-direction route plus justification of the change of representation |
| pmat-action | 0.5 | |
| pmat-complement | 0.5 | |
| pmat-backward | 0.25 | |

- **Total: 20 of 20.** Under the strictest reading it is 19.5, with line-hat at 0 or ata-wide at 0.25. Either way the script passes with 17 or more.
- **Note on ata-wide.** I wrote "rank AA^T = rank A^T" but did not say "same nullspace". A literal grader could dock a quarter point.
- **Would a learner who followed the path and worked as I did pass?** Yes. Everything I used is taught by the goals or the listed prior knowledge. The route through (A^T A)^{-1} would also work for a learner who solves A^T A y = A^T e_i by elimination.

## 3. Fair grading

**(a) Other correct methods**
- **ata-wide.** The step text names "same nullspace and rank as A^T". Correct alternatives could be docked:
  - "rank(AA^T) = rank A^T = 2 by goal 1 applied to A^T", without the word nullspace;
  - "C(AA^T) = C(A)".
- **line-matrix.** The rank of P is justified only as "column times row, so every column is a multiple of a". The taught alternative is N(P) = a^⊥, so dim N(P) = 3 and rank 1 by rank–nullity. It is not named.
- **line-hat.** The task only says "Gib x̂ an". The step says "leitet her", and it is unclear whether "x̂ = a^Tb/a^Ta = 15/21" counts as derived. A correct minimization (completing the square in c) is not named either.
- **pmat-derive.** It accepts the normal-direction derivation for a one-dimensional complement. That is fair for this A. But the task says "für eine Matrix mit unabhängigen Spalten", and the goal teaches the general formula. So a script that never derives a general projection formula can get all 4 points.
- **Unnamed route.** The "Linksinverse auf dem Spaltenraum" mentioned in pmat-derive is taught nowhere. It is harmless, because it is only an accepted alternative.

**(b) Small errors**
- They cost little. The cap is 0.5, once, with no follow-on penalties, and the method steps use the learner's own earlier values.
- The 0.25-point steps bundle two or three asked results (line-matrix: column, rank, reason; line-properties: two reasons). The split is unspecified, so the 0.5 cap exceeds the step value. This is harmless but vague.
- Weights are inconsistent. The error vector e is worth 1 point in the line step and 0.5 in the plane step.

**(c) Skipping an indispensable performance**
- No. The five indispensable performances all have ceilings of 16.5 or 16.75, below 17. I verified each ceiling.
- Every goal has such a performance:
  - goal 1: gram-invertibility-and-rank;
  - goal 2: line-projection-and-error;
  - goal 3: column-space-projection-and-error;
  - goal 4: projection-matrix-derivation.
- **Backward reading.** The task header names it, and each goal ends with an example of it. Together the backward steps are worth only 1.0 point (line-backward, plane-backward, plane-shift, pmat-backward). A script that skips all of them still scores 19.

## 4. Gaps again

- **Gap 1 (inverse of a 2×2 matrix) stays.**
  - The official main route uses (A^T A)^{-1} = (1/21)[[5,−2],[−2,5]].
  - Goal 4 prints its own inverse without a derivation.
  - The path points to inverse computation only as "das nächste Lernziel", which is not listed.
  - The task and the rubric offer routes that avoid it (columnwise solving, normal direction). Pmat-build and pmat-backward accept those routes, so this is minor.
- **Gap 2 (converse of "projection is zero") is withdrawn.**
  - Goal 4 states "Pb = 0 genau dann, wenn b in N(A^T)" explicitly.
  - Goal 3's h-example also covers it.
- **Gap 3 (additivity of x̂) is withdrawn.**
  - Goal 3 states "Projektionen erhalten Summen" and "e bleibt gleich".
- **Nothing else in part B is untaught.**
  - The double complement is in the prior knowledge.
  - Rank A = rank A^T is in the four-subspaces goal.

## 5. Cards

- **Content.** All four cards are mathematically correct and agree with the path.
- **Card 4.** It writes the coefficient as c, while the path and task use x̂. In the task c is also an unknown, so the notation mismatch is mildly confusing.
- **Coverage.** No card covers the length trick, the case of independent rows (AA^T), or I − P and the decomposition b = Pb + (I−P)b.

## Findings

- **fix** · ata-wide · The step requires the reason "same nullspace and rank as A^T". A correct justification without the word nullspace (goal 1 applied to A^T, or C(AA^T) = C(A)) could be docked, and neither is named as acceptable.
- **fix** · line-matrix · Rank 1 is justified only by "column times row, every column a multiple of a". The taught nullspace route (N(P) = a^⊥ with dimension 3, so rank 1) is not named as acceptable.
- **fix** · line-hat · The task only asks to give x̂, but the step says "leitet her". It is unclear whether the formula with the numbers 15 and 21 earns the 0.5. Other correct derivations, such as minimizing the quadratic in c, are not named.
- **fix** · pmat-derive · The 4 points have no split between normal equations, invertibility and the general-b step. Only a 0.75 cap for "bare formula" is given, so partial credit between 0.75 and 4 is left to the grader.
- **fix** · pmat-derive · Accepting only the normal direction n for a one-dimensional complement lets a script score 4 points without deriving a formula for a general matrix with independent columns. The task and the goal ask for that general derivation.
- **note** · Die Projektionsmatrix für einen Spaltenraum aufstellen · The model solution's main route uses a 2×2 inverse that no goal or prior goal teaches, and goal 4 prints its inverse without derivation. The task and rubric allow routes that avoid it, so no point is at risk.
- **note** · general · Backward reading (the c, d, x̂ = 0 and shift questions) carries only 1.0 of 20 points, and none of it is indispensable. A script can skip all of it and still score 19.
- **note** · general · Weights are uneven. The error vector e is worth 1 point in line-error but 0.5 in plane-error. Several 0.25 steps bundle two or three asked results with no stated split, and the 0.5 error cap exceeds their value.
- **note** · line-properties · The model solution writes "9aa^T/9a^Ta = P" without parentheses around the denominator, which reads ambiguously.
- **note** · card 4 · It uses c for the coefficient, while the path and task use x̂, and c is an unknown elsewhere in the task.
- **note** · general · The cards do not cover the length trick, the rows case AA^T, or I − P with the decomposition b = Pb + (I−P)b.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared every formula, number, example, comic panel, goal image, lecture segment (numbers and time ranges), closing-task item and practice link across both editions. All match in meaning:
- **Closing task:** the matrices and vectors are the same. The pass mark is 17 of 20 in both.
- **Model solution:** the results are the same in all four items. For example, $t=3$, $\hat x=\tfrac57$, $c=\tfrac14$, $\hat{\mathbf x}=(1,2)$, $\mathbf p=(1,4,2,3)$, $\mathbf e=(1,0,1,-1)$, $\hat{\mathbf x}=(6,2)$, $P=\tfrac1{21}[\dots]$, $c=2$, $d=3$.
- **Scoring:** the 19 step weights are the same and add up to 20. The caps and partial-credit rules match: at most 0.25, 1.5 and 2 points in `line-error` and `plane-error`, and 0.75 for the formula alone in `pmat-derive`. The "both parts required" conditions in `plane-why`, `line-properties` and `plane-shift` match.
- **Indispensable performances:** the partial points and ceilings are the same (0 / 16.5, 0.25 / 16.75, 0.25 / 16.75, 3.5 / 16.5, 0.75 / 16.75).
- **Cards:** all four cards say the same thing.

English edition: equivalent
