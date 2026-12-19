# Reading of the path · Gram-Schmidt-Verfahren und $A = QR$

| | |
|---|---|
| Block | Gram-Schmidt-Verfahren und $A = QR$ (`f79ba00e-9ff6-5e49-b51e-a11dd07b4841`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:378c96cec61d6395d66f15e74899fc4cf7ec77cff49e8f5b0151566426ef6cb0` |
| priorKnowledgeSha256 | `sha256:179e9e952026d2c4d4506c5d4d01f20f038d865527a92d459dacdae52a8cb4ce` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of block 21 · Gram-Schmidt and A = QR

## 1. The path

**Big question.** How do you turn arbitrary directions into perpendicular ones, and what does that save? The block answers in two steps. Goal 1 gives the construction. Goal 2 gives the matrix form and the payoff for least squares.

**Goal 1: orthonormalise by Gram-Schmidt.**
- **What it teaches.** The recipe A = a, B = b − (AᵀbAᵀA)A, C = c − … − …, then normalise at the end.
- **What carries it.** The worked example a = (1,2,0,2), b = (3,2,1,1), c = (1,0,0,0), with integer vectors until the last step. The comic adds a second example (1,2,2), (3,3,0), (5,1,1), and the "why project onto A, B and not a, b" panel.
- **What the learner can do afterwards.** Run the method on three vectors, check orthogonality, normalise, and explain "same span" through the two-way linear-combination argument.
- **Abort condition.** The text explains it in words: a dependent vector leaves 0. The parametric example (h, 2, 3) shows how to find the breaking parameter. It computes the remainder, which comes out proportional to (h−3), and sets it to zero.
- **Example to method.** The step is explicit. The formulas come first and the example instantiates them step by step. The "add the remainder and the projections back" sentence gives the span argument.
- **Prior knowledge used.** Projection onto a line, orthonormal columns, dot products. All are listed.

**Goal 2: A = QR.**
- **What it teaches.** r_ij = q_iᵀa_j, so R = QᵀA. R is upper triangular because q_i is orthogonal to a_1..a_{i−1}. The diagonal entries are the lengths ‖A_j‖ > 0, so R is invertible. Scaling a column of A scales the same column of R and leaves Q unchanged. Least squares reduces to R x̂ = Qᵀd, via AᵀA = RᵀR, cancelling Rᵀ, and back substitution.
- **What carries it.**
  - The 4×2 example reuses the goal 1 vectors, with every entry r_ij computed.
  - A second 3×2 example (columns (1,0,1), (1,2,1), data (4,4,2)) runs back substitution and checks the residual.
  - The text also gives the projection argument as an alternative route to Rx̂ = Qᵀd.
- **What the learner can do afterwards.** Read R off from Q and A, justify the zeros, and solve the triangular system.
- **Example to method.** The general statement comes first, then the example, so the step is explicit. Two limits:
  - The examples have only two columns, so the "entry (3,2) is zero" argument is stated generally and never shown on a concrete 3-column case. Comic panel 4 touches r₃₁.
  - In the second example the rows of R are just announced, with no computation shown.

**Order.** The order helps: Gram-Schmidt first, then QR as its bookkeeping, then least squares. Goal 2 explicitly reuses the goal 1 vectors. I see no ordering problem.

## 2. My solution

### Task 1

a = (1,1,0,1), b = (2,0,1,1), c = (2,1,2,3).

- **A** = a = (1,1,0,1), AᵀA = 3.
- **B.** Aᵀb = 2+0+0+1 = 3. B = b − (3/3)A = (1,−1,1,0). BᵀB = 3. Check: AᵀB = 1−1+0+0 = 0.
- **C.** Aᵀc = 2+1+0+3 = 6, so the coefficient is 6/3 = 2. Bᵀc = 2−1+2+0 = 3, so the coefficient is 3/3 = 1.
  - C = c − 2A − B = (2,1,2,3) − (2,2,0,2) − (1,−1,1,0) = **(−1,0,1,1)**, CᵀC = 3.
  - Checks: AᵀC = −1+0+0+1 = 0 and BᵀC = −1+0+1+0 = 0.
- **Lengths.** All three are √3, so q₁ = (1,1,0,1)/√3, q₂ = (1,−1,1,0)/√3, q₃ = (−1,0,1,1)/√3.

**Same span.** Each of A, B, C is a combination of a, b, c: A = a, B = b − a, C = c − 2a − (b − a) = c − a − b. Conversely a = A, b = A + B, c = 2A + B + C. Dividing by lengths does not change the span. So the span is the same.

**Replace c by c′ = (s,1,2,3).**
- Aᵀc′ = s+1+0+3 = s+4. Bᵀc′ = s−1+2+0 = s+1.
- C′ = c′ − ((s+4)/3)A − ((s+1)/3)B.
  - Component 1: s − (s+4)/3 − (s+1)/3 = (s−5)/3.
  - Component 2: 1 − (s+4)/3 + (s+1)/3 = 0.
  - Component 3: 2 − (s+1)/3 = (5−s)/3.
  - Component 4: 3 − (s+4)/3 = (5−s)/3.
- So C′ = ((s−5)/3)·(1,0,−1,−1), which is 0 exactly for **s = 5**.
- Check: c′ = (5,1,2,3) = 3A + 2B = (3,3,0,3) + (2,−2,2,0) ✓. In terms of the original vectors, c′ = a + 2b.
- **Why it stops.** For s = 5, c′ lies in span(a, b) = span(A, B). After subtracting its projections onto A and B nothing remains, and 0 cannot be normalised. The vectors a, b, c′ are linearly dependent.

### Task 2

**R = QᵀA.**
- r₁₁ = q₁·a = 3/√3 = √3. r₁₂ = q₁·b = 3/√3 = √3. r₁₃ = q₁·c = 6/√3 = 2√3.
- r₂₂ = q₂·b = (2+0+1+0)/√3 = √3. r₂₃ = q₂·c = (2−1+2)/√3 = √3.
- r₃₃ = q₃·c = (−2+0+2+3)/√3 = √3.
- Below the diagonal:
  - r₂₁ = q₂·a = (1−1+0+0)/√3 = 0.
  - r₃₁ = q₃·a = (−1+0+0+1)/√3 = 0.
  - r₃₂ = q₃·b = (−2+0+1+1)/√3 = 0.

R = √3 · [[1,1,2],[0,1,1],[0,0,1]].

Check of column 3: 2√3 q₁ + √3 q₂ + √3 q₃ = 2A + B + C = c ✓.

**Why the entries below the diagonal are 0.**
- For entry (3,2) the vectors are q₃ and a₂ = b.
- q₃ was built orthogonal to A and B, hence to span(A,B) = span(a,b).
- Concretely, b = A + B, so q₃ᵀb = (CᵀA + CᵀB)/√3 = 0.
- The same argument covers (2,1) via q₂ and a, and (3,1) via q₃ and a.

**Diagonal positive, R invertible.**
- a_j = A_j + (combination of earlier q's), and q_j is orthogonal to those earlier q's. So r_jj = q_jᵀa_j = q_jᵀA_j = ‖A_j‖ > 0.
- Here A_j ≠ 0 because the columns are independent. All three entries equal √3.
- R is triangular with three nonzero diagonal entries, i.e. three pivots. So it is invertible. Back substitution solves Rx = y for any y.

**Columns 2a, b, c.**
- Q stays the same. R is the old R with its first column doubled:

  R′ = [[2√3, √3, 2√3],[0, √3, √3],[0, 0, √3]].

- Reason:
  - Gram-Schmidt on (2a, b, c) gives A′ = 2A, so q₁ is unchanged.
  - B′ = b − (A′ᵀb/A′ᵀA′)A′ = b − (6/12)(2A) = B, the same as before.
  - C′ is the same too, because the projection onto a line does not depend on the scaling of its spanning vector.
  - So Q is unchanged. The entries q₁ᵀ(2a) = 2√3 are doubled and the rest of R is unchanged.
- In matrix form: A·diag(2,1,1) = Q(R·diag(2,1,1)), and R′ is upper triangular with positive diagonal.

**Triangular system.**
- AᵀA = RᵀQᵀQR = RᵀR, using QᵀQ = I.
- Normal equations: AᵀA x̂ = Aᵀd becomes RᵀR x̂ = RᵀQᵀd.
- Rᵀ is invertible because R is. Multiplying by (Rᵀ)⁻¹ gives **R x̂ = Qᵀd**. No entry of AᵀA is computed.
- Equivalent route via orthogonality of the error: e = d − Ax̂ ⟂ columns of Q, so Qᵀ(d − QRx̂) = 0, i.e. Rx̂ = Qᵀd. This works because Q has the same column space as A.

**Solve for d = (2,2,0,−1).**
- q₁ᵀd = (2+2+0−1)/√3 = √3. q₂ᵀd = (2−2+0+0)/√3 = 0. q₃ᵀd = (−2+0+0−1)/√3 = −√3.
- Divide Rx̂ = Qᵀd by √3: [[1,1,2],[0,1,1],[0,0,1]] x̂ = (1, 0, −1).
- Back substitution: x̂₃ = −1. Then x̂₂ + x̂₃ = 0 gives x̂₂ = 1. Then x̂₁ + 1 − 2 = 1 gives x̂₁ = 2.
- **x̂ = (2, 1, −1).**

**Error vector.**
- p = Ax̂ = 2a + b − c = (2,2,0,2) + (2,0,1,1) − (2,1,2,3) = (2,1,−1,0).
- e = d − p = (0,1,1,−1).
- Orthogonality to the column space:
  - a·e = 0+1+0−1 = 0.
  - b·e = 0+0+1−1 = 0.
  - c·e = 0+1+2−3 = 0.
- Cross-check: ‖d‖² = 9 = ‖p‖² + ‖e‖² = 6 + 3 ✓.

**Other methods.** I would also have solved the dependency in 1 by writing c′ = αa + βb and solving for the coefficients. The path covers this indirectly through linear combinations. Everything above uses only methods from the path.

## 3. Gaps

I found no blocking gap. Minor points:

1. **Task 2, "R invertible".** Goal 2 says a triangular matrix with nonzero diagonal is invertible, but does not prove it. The invertibility goal gives "n pivots, so invertible", and R is already triangular, so the bridge is short. Minor.
2. **Task 2, diagonal r_jj = ‖A_j‖.** Goal 2 states it ("Diagonaleinträge sind die Längen") without deriving it. The derivation needs a_j = A_j + earlier parts, which appears in goal 1's last paragraph, and q_j ⟂ earlier parts. The learner has to connect the two. Minor.
3. **Task 2, factors for (2a, b, c).** The goal asserts that scaling a column scales that column of R and leaves Q unchanged ("Das Verfahren findet dieselben Richtungen"). The path does not teach uniqueness of the QR factorisation. A learner has to re-run the Gram-Schmidt step on 2a, which is easy but only hinted at. Minor.
4. **Task 2, "begründe über die Orthogonalität des Fehlers".** The goal only sketches it in one closing sentence (weights Rx̂ versus Qᵀd). The learner has to supply the step Qᵀe = 0 and Q's column space = C(A). The normal-equation route is fully supported, so this is optional. Minor.
5. **Task 2, entry (3,2).** The path shows the zero-below-diagonal argument only in general. The examples have two columns, and no 3-column case is worked. A learner can transfer it, but this is the thinnest example support. Minor.

Everything else (projection formulas, orthonormal columns, normal equations, transposing products, back substitution, school arithmetic with √3) is covered by listed prior knowledge or by general school mathematics.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 21 · Gram-Schmidt and A = QR (part B)

## 1. Comparison with the official solution

I checked the official solution line by line against my own and recomputed it independently.

| Item | Mine | Official | Verdict |
|---|---|---|---|
| **A, B** | (1,1,0,1), (1,−1,1,0) | same | equal, correct |
| **C** | (−1,0,1,1) | same | equal, correct |
| **Orthogonality checks** | AᵀB = AᵀC = BᵀC = 0 | same | equal |
| **q₁, q₂, q₃** | each vector divided by √3 | same | equal |
| **Same span** | A=a, B=b−a, C=c−a−b, and back | same | equal |
| **c′ = (s,1,2,3)** | C′ = ((s−5)/3)(1,0,−1,−1), s = 5 | same | equal, correct |
| **Why it stops** | c′ = a+2b = 3A+2B, so C′ = 0 | c′ = a+2b | equal |
| **R** | √3·[[1,1,2],[0,1,1],[0,0,1]] | same | equal, correct |
| **Zeros below the diagonal, entry (3,2)** | q₃ᵀb = (CᵀA+CᵀB)/√3 = 0 | q₃ ⟂ A, B and b = A+B | equal |
| **Diagonal** | r_jj = ‖A_j‖ = √3 > 0, hence invertible | same | equal |
| **Columns 2a, b, c** | Q unchanged, first column of R doubled | same | equal |
| **Triangular system** | AᵀA = RᵀR, cancel Rᵀ, so Rx̂ = Qᵀd | same, plus the error-orthogonality route | equal |
| **Qᵀd** | √3·(1,0,−1) | same | equal, correct |
| **x̂** | (2,1,−1) | same | equal, correct |
| **p, e** | p = (2,1,−1,0), e = (0,1,1,−1) | same | equal, correct |
| **e orthogonal to a, b, c** | 0, 0, 0 | same | equal |

I found no mathematical error in the official solution. The step texts also match the task text. The points sum to 11, and the three ceilings (7.75, 8 and 7.75) are arithmetically right. I also re-verified the worked examples of both goals and the comic examples, and they are all correct.

Two small wording points:
- In the official solution, "jeder Vektor qᵢ ist zu den früheren Vektoren orthogonal" is imprecise. What is needed is orthogonality to the earlier columns aⱼ, which follows through span(A,B). The (3,2) sentence supplies this.
- The step `qr-scale` contradicts itself (see the findings).

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| `gs-second` | 0.5 / 0.5 | B with the formula |
| `gs-third` | 2.25 / 2.25 | C, plus all three checks written out |
| `gs-unit` | 0.5 / 0.5 | |
| `gs-span` | 0.25 / 0.25 | both directions |
| `gs-backward` | 0.25 / 0.25 | s = 5, C′ = 0, c′ = a+2b |
| `qr-r` | 3 / 3 | R, zeros, entry (3,2) named |
| `qr-diagonal` | 0.25 / 0.25 | lengths, positive, invertible |
| `qr-scale` | 0.25 / 0.25 | I also gave the matrix form A·D = Q(RD); my first reason was a re-run of Gram-Schmidt |
| `qr-derive` | 1.5 / 1.5 | both routes, specialised to the data |
| `qr-least` | 2.25 / 2.25 | back substitution, e, three checks |

**Total: 11 of 11, so a learner who works like this passes.** The only risk is `qr-scale`, because a strict grader could read my first argument as "re-run Gram-Schmidt". Even then the loss is at most 0.25.

## 3. Fair grading

**(a) Other correct methods**
- **Immediate normalisation.** Goal 1 and card 1 teach subtracting (qᵢᵀc)qᵢ right after each step. This gives the same remainders A, B, C. The rubric names only classical versus modified Gram-Schmidt (in `gs-third`), so a grader following the step texts could hesitate on `gs-unit`, which says "divide A, B, C by their lengths".
- **`qr-scale`.** The step accepts "dieselben Richtungen im Verfahren" and also says that a renewed Gram-Schmidt run does not count. A grader cannot tell which applies to the argument "A′ = 2A, B′ = B, C′ = C".
- **Other routes are accepted.** The projection route, error orthogonality, reading R off the linear combinations, and the alternative proof of invertibility (Rx = 0 ⇒ Ax = 0) are all covered.

**(b) Small errors**
- A single slip costs at most 0.5, once, with no follow-on deductions. This is clear and fair, and the steps score with the learner's own B, C, q and R.
- There are two exceptions. In `qr-least`, an unreasoned system is capped at 0.25 even when the arithmetic is right. In `qr-derive`, a general derivation without concrete steps is capped at 0.5. These caps are not about slips, but they behave like follow-on penalties (see the findings).

**(c) Indispensable performances**
- No script can pass while omitting one of the three performances. The ceilings are 7.75, 8 and 7.75, all below 9, and I recomputed them.
- Goal 1 is covered by `gram-schmidt-process`. Goal 2 is covered by `triangular-factor` and `triangular-least-squares`.
- The "explain" items of both goals are not indispensable: span (0.25), abort condition (0.25), positive diagonal and invertibility (0.25), and scaling (0.25). A script can skip all four and still reach 10 of 11. The abort condition is named in the task headline, yet it is worth only 0.25.

## 4. Gaps again

The part B material needs nothing new that the path does not teach:
- **Triangular with nonzero diagonal ⇒ invertible, and Rᵀ invertible.** Goal 2 asserts the first. The second follows from the prior-knowledge goal on transposing inverses.
- **C(A) = C(Q) and QᵀQ = I.** Both are taught.
- **Dimension argument.** It is taught in goal 1, and the dimension goal is prior knowledge.
- **Scaling.** Goal 2 states it, including the matrix form A·D = Q(RD).

Revision of my first gap list:
- **Gap 1 (R invertible)** is closed. Goal 2 says it outright.
- **Gap 2 (r_jj = ‖A_j‖)** is mostly closed. Goal 2 states it, and the rubric only asks for the explanation through the lengths.
- **Gap 3 (scaling)** is reduced. The matrix form is taught, but uniqueness of the factors is not, and the rubric text is ambiguous (see the findings).
- **Gap 4 (error orthogonality)** stays minor. The official shortcut Qᵀ(d − QRx̂) = 0 needs only C(A) = C(Q) and QᵀQ = I.
- **Gap 5 (no 3-column example)** stays. All worked examples of goal 2 have two columns, so the task's (3,2) question rests on the general sentence, the comic's r₃₁ panel and goal 1's "remainder plus projections gives the column back". A learner can transfer it, so it is not blocking.

## 5. Cards

Both cards are mathematically correct and consistent with the path.
- **Card 1** matches the formula and the immediate-normalisation route.
- **Card 2** is right. It leaves the step "i > j ⇒ entry 0" implicit.

Coverage is thin: nothing on the third vector with two projections, the abort condition, the positive diagonal and invertibility, or the least-squares payoff Rx̂ = Qᵀb.

## Findings
- **fix** · `qr-scale` · The step accepts "dieselben Richtungen im Verfahren" but also says that a renewed Gram-Schmidt run does not prove the performance, and the task forbids one. State which argument counts (e.g. A·D = Q(RD) with orthonormal Q and RD triangular with positive diagonal) and whether "same directions, A′ = 2A, B′ = B, C′ = C" is enough. Uniqueness of the factors is not taught, so the wording "ihre Faktoren" should be pinned to the Gram-Schmidt output.
- **fix** · `qr-least` · An unreasoned system is capped at 0.25 here and at 0.25 in `qr-derive`, so one omission (the missing derivation) costs up to 3.25 points although the computation is right. This contradicts the "no follow-on deductions" spirit. The split inside `qr-derive` (0.5 general derivation versus the concrete specialisation) is also not stated.
- **fix** · `gs-unit` · The taught route of normalising each direction immediately and subtracting (qᵢᵀc)qᵢ (goal 1, card 1) is not named. Only `gs-third` accepts classical or modified Gram-Schmidt. Say explicitly that this route gets full credit for `gs-second`, `gs-third` and `gs-unit`, with A, B, C appearing as remainders before normalising.
- **fix** · `qr-r` · The 3 points bundle the six entries of R, the reason for the zeros and the naming of q₃ and A, B, b for entry (3,2), with no apportionment. A learner with a correct R but a weak or missing zero justification cannot be scored uniformly.
- **note** · general · The four justification items (`gs-span`, `gs-backward`, `qr-diagonal`, `qr-scale`) total 1.0 point. A script can skip the span argument, the abort explanation, the positivity and invertibility argument and the scaling reason, and still pass with 10. The abort condition is named in the task headline but carries only 0.25.
- **note** · `gs-second` · The scoring rule for all steps sits inside the text of the first step, which reads as if it belonged to that step. Put it in its own header.
- **note** · task item 2 · The official sentence "jeder Vektor qᵢ ist zu den früheren Vektoren orthogonal" should say "zu den früheren Spalten aⱼ (über span(A,B))". The (3,2) sentence repairs it.
- **note** · Goal "Das Ergebnis des Gram-Schmidt-Verfahrens als A = QR schreiben" · All worked examples have two columns. A concrete 3-column case showing r₃₂ = 0 (b = A + B) would match the task's demand for entry (3,2).
- **note** · cards · Correct, but only two cards. None covers C with two projections, the abort condition, the positive diagonal and invertibility, or the least-squares reduction Rx̂ = Qᵀb.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item: the big question, both goal texts with every worked example (a=(1,2,0,2) and b=(3,2,1,1), the h=3 breakdown, the 2×2 R example with d=(4,4,2)), the goal images, the comics (including the pilot's answers k=8 and x̂=(1,1)), the lecture segments, the closing task, the model solution (A, B, C, q, R, x̂=(2,1,−1), e=(0,1,1,−1)), all ten scoring steps, the three performances and the two cards. Every formula, number, point value (total 11, pass mark 9), partial-credit rule and ceiling matches. I also checked the arithmetic myself, and it holds in both editions.

The only wording difference I noticed is in comic panel 3 of goal 1. German says subtracting along b would "hit A twice", while English says it would "spoil orthogonality to A". Both describe the same idea as the core-idea text, which in English also uses "double-count", so I did not count it.

English edition: equivalent
