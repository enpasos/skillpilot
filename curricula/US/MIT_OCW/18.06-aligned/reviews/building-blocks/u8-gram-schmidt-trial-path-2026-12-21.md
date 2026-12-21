# Reading of the path · Gram-Schmidt-Verfahren und $A = QR$

| | |
|---|---|
| Block | Gram-Schmidt-Verfahren und $A = QR$ (`f79ba00e-9ff6-5e49-b51e-a11dd07b4841`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:aa618e1a5fb28f644a34210da6d017b9972a687ca5c33f91bea78e2c462e82d1` |
| priorKnowledgeSha256 | `sha256:0ba38393e32b1b35d5dc50f19066be1784633fa05fe556b99eb489e804ca3c91` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 21: Gram-Schmidt and A = QR

## 1. The path

**Big question.** The block asks how to turn independent vectors into pairwise perpendicular ones, and what that saves in computation. The first half is answered by goal 1 and the second by goal 2 (the triangular system for least squares).

**Goal 1: orthonormalising with Gram-Schmidt.**
- *What it teaches.* The recipe A = a, B = b − (AᵀB-type projection onto A), and C = c minus the projections onto A and onto B. Then normalise at the end. It also teaches why the span is unchanged and why the process stops (remainder 0) when a vector depends on its predecessors.
- *What carries it.*
  - The integer example a = (1,2,0,2), b = (3,2,1,1), c = (1,0,0,0). It includes the orthogonality checks and q₁, q₂, q₃.
  - The parametrised breakdown example with columns (1,0,1), (0,2,0), (h,2,3). It gives the remainder (h−3)(1,0,−1)/2 and the dependence at h = 3.
  - The comic adds the stumbling-block question "why A and B, not a and b?".
- *Prior knowledge.* Line projection and orthonormal columns are listed, so the formula for B is covered.
- *Example to method.* The general recipe comes first and the example follows. The step from example to method is explicit for B (the check AᵀB = 0 is done generally). For C the general orthogonality to A and B is only checked numerically in the example, not shown in general. The comic asserts it and answers the "A, B rather than a, b" question.
- *What the learner can do afterwards.* Run the process by hand on three vectors, carry a parameter through it (the h example), and detect dependence. The span argument is stated both ways.
- *Ordering.* It helps that everything stays integer until the last step. The alternative of normalising immediately is offered as well.

**Goal 2: A = QR.**
- *What it teaches.* R = QᵀA with rᵢⱼ = qᵢᵀaⱼ. It explains why R is upper triangular (qᵢ is orthogonal to the earlier columns), why the diagonal is positive (lengths of A, B, C), and why R is invertible. It teaches the effect of scaling a column (Q unchanged, R's column scaled, i.e. RD). Finally it derives R x̂ = Qᵀb from the normal equations by cancelling Rᵀ.
- *What carries it.* The 4×2 example continuing goal 1, with the column-2 check. A second small example (columns (1,0,1), (1,2,1)) does the full back-substitution for a data vector. The closing paragraph gives the projection reading: weights Qᵀd on the orthonormal basis.
- *Example to method.* Explicit. The general statement is followed by a worked case that reads off R and solves the system.
- *What the learner can do afterwards.* Build R, justify its zeros and signs, and solve the least-squares problem by back-substitution. They can also see that the prediction is Q(Qᵀd).
- *Ordering.* Goal 2 correctly needs goal 1's span equality and the orthonormal-column goal. The order is natural and nothing is used before it is taught.

## 2. Solution of the closing task

### Task 1

**Step A = a.** Here A = (1,1,0,1), and AᵀA = 1+1+0+1 = 3.

**Step B.**
- AᵀB-type numerator: Aᵀb = 2+0+0+1 = 3, so the coefficient is 3/3 = 1.
- B = b − A = (2,0,1,1) − (1,1,0,1) = (1,−1,1,0), and BᵀB = 3.

**Step C.**
- Aᵀc = 2+1+0+3 = 6, so the coefficient is 6/3 = 2.
- Bᵀc = 2−1+2+0 = 3, so the coefficient is 3/3 = 1.
- C = c − 2A − B = (2,1,2,3) − (2,2,0,2) − (1,−1,1,0) = (−1,0,1,1), and CᵀC = 3.

**Orthogonality check.**
- AᵀB = 1−1+0+0 = 0.
- AᵀC = −1+0+0+1 = 0.
- BᵀC = −1+0+1+0 = 0.

**Normalisation.** All three lengths are √3, so
- q₁ = (1,1,0,1)/√3,
- q₂ = (1,−1,1,0)/√3,
- q₃ = (−1,0,1,1)/√3.

**Same span.** Each of A, B, C is a combination of a, b, c (A = a, B = b − a, C = c − 2a − (b − a) = c − a − b). Conversely a = A, b = A + B, c = 2A + B + C. Dividing by the nonzero lengths changes nothing. So both sets span the same space, and q₁, q₂, q₃ lie in span(a, b, c) and are independent.

**c replaced by (s,1,2,3).**
- Aᵀc = s+4 and Bᵀc = s+1.
- C = c − ((s+4)/3)A − ((s+1)/3)B.
- Components: (s−5)/3, 0, (5−s)/3, (5−s)/3.
- So C = ((s−5)/3)·(1,0,−1,−1).
- C = 0 exactly when s = 5. Then c = (5,1,2,3) = a + 2b, which is dependent on a and b (the remainder is 0), so no third unit vector exists and the process stops.

### Task 2

**R from Q.** Each entry is rᵢⱼ = qᵢᵀaⱼ.
- Column 1: √3, 0, 0, since q₁ᵀa = 3/√3, q₂ᵀa = 0 and q₃ᵀa = (−1+0+0+1)/√3 = 0.
- Column 2 (b): q₁ᵀb = 3/√3 = √3, q₂ᵀb = (2+0+1+0)/√3 = √3, q₃ᵀb = (−2+0+1+1)/√3 = 0.
- Column 3 (c): q₁ᵀc = 6/√3 = 2√3, q₂ᵀc = 3/√3 = √3, q₃ᵀc = (−2+0+2+3)/√3 = √3.

Hence R = [[√3, √3, 2√3], [0, √3, √3], [0, 0, √3]].

**Checks.**
- Column 2: √3q₁ + √3q₂ = (1,1,0,1) + (1,−1,1,0) = (2,0,1,1) = b.
- Column 3: 2(1,1,0,1) + (1,−1,1,0) + (−1,0,1,1) = (2,1,2,3) = c.

**The three zeros.**
- The vector qᵢ was built orthogonal to all earlier columns, so qᵢᵀaⱼ = 0 for i > j.
- For r₂₁: q₂ ⟂ a.
- For r₃₁ and r₃₂: q₃ ⟂ a and q₃ ⟂ b.
- For row 3, column 2 specifically: r₃₂ = q₃ᵀb = 0. The vectors are q₃ and b. Equivalently q₃ ⟂ A and q₃ ⟂ B, and b = A + B.

**Positive diagonal.**
- rⱼⱼ = qⱼᵀaⱼ.
- aⱼ equals the remainder plus projections onto earlier directions, and qⱼ is orthogonal to those. So rⱼⱼ = qⱼᵀ(remainder) = ‖remainder‖ (A, B, C before normalisation). Here that is √3 each time, which is positive.
- Normalising by a positive length is what makes it positive.

**Invertibility of R.** R is upper triangular with three nonzero diagonal entries, so elimination gives three pivots and R is invertible.

**Triangular system.**
- The normal equations are AᵀAx̂ = Aᵀy, i.e. RᵀQᵀQRx̂ = RᵀQᵀy.
- With QᵀQ = I this is RᵀRx̂ = RᵀQᵀy.
- Rᵀ is invertible (transpose of an invertible matrix), so Rx̂ = Qᵀy.
- This is the least-squares solution because the system is equivalent to the normal equations. Equivalently, Aᵀ(y − Ax̂) = RᵀQᵀ(y − QRx̂) = Rᵀ(Qᵀy − Rx̂) = 0. The error is therefore orthogonal to all columns, and Ax̂ is the projection of y.
- No entry of AᵀA is computed.

**Solving for d = (2,2,0,−1).**
- Qᵀd = (3/√3, 0, −3/√3) = (√3, 0, −√3).
- Dividing by √3: [[1,1,2],[0,1,1],[0,0,1]]x = (1,0,−1).
- Back-substitution: x₃ = −1, then x₂ = 0 − x₃ = 1, then x₁ = 1 − x₂ − 2x₃ = 1 − 1 + 2 = 2.
- So x̂ = (2,1,−1).
- Prediction: p = 2a + b − c = (2,2,0,2) + (2,0,1,1) − (2,1,2,3) = (2,1,−1,0).
- Error: e = d − p = (0,1,1,−1).
- Check: eᵀa = 0+1+0−1 = 0, eᵀb = 0+0+1−1 = 0, eᵀc = 0+1+2−3 = 0.

**Recalibration (2a, b, c).**
- Q′ = Q, since scaling a column by a positive number leaves the directions unchanged.
- R′ = R·diag(2,1,1) = [[2√3, √3, 2√3], [0, √3, √3], [0, 0, √3]] (column 1 of R doubled). This is again upper triangular with positive diagonal.
- Gram-Schmidt delivers exactly these factors. The first step gives A′ = 2A, so q₁ is unchanged. B and C are unaffected, because projections do not depend on the scaling of the direction, and r₁₁ doubles. This is the stated column-scaling rule.
- Weights: R′x′ = Qᵀd gives x′ = D⁻¹x̂ = (1,1,−1).
- Check: 2√3·1 + √3·1 + 2√3·(−1) = √3, row 2 gives 1 − 1 = 0, row 3 gives −√3. Same prediction 1·(2a) + b − c.

**Display.** The device shows p = QQᵀy.
- Derivation: p = Ax̂ = QRx̂ = Q(Qᵀy).
- It holds for both calibrations. In the second, p = Q′R′x′ = QQᵀy, because Q′ = Q and the column space is the same. The weights change but the projection does not.
- For d: QQᵀd = √3q₁ − √3q₃ = (1,1,0,1) − (−1,0,1,1) = (2,1,−1,0).
- This equals the prediction from both weight sets (2a + b − c, and 1·(2a) + b − c). The error vector is (0,1,1,−1) for both.

**Method note.** I used the A, B, C formula with unnormalised vectors. The variant of normalising immediately is equivalent and is taught in goal 1.

## 3. Gaps

I found no blocking gap. Three minor points:

1. **Goal 1 / task 1, orthogonality of C.** The text proves AᵀB = 0 in general, but the orthogonality of C to A and B is only checked numerically (in the example) or asserted (comic). The task only asks for a numeric check, so a learner can bridge this. *Minor.*
2. **Task 2, positive diagonal "from the normalisation".** The goal says rⱼⱼ = qⱼᵀaⱼ is the length of the unnormalised vector and hence positive, but the one-line reason (aⱼ = remainder + earlier projections, and qⱼ is orthogonal to those) is not spelled out. The goal 1 remark about re-adding remainder and projections, plus the worked example, allows the bridge. *Minor.*
3. **Task 2, display QQᵀy.** The formula is not stated as a rule in the prior knowledge. QQᵀ appears only as a rank-n m×m matrix. The block does supply the derivation p = Q(Rx̂) = QQᵀy through the system and the projection remark in the goal 2 text, so this can be derived. *Minor.*

Everything else is covered. The recalibration rule, back-substitution, the least-squares equivalence, invertibility via pivots and the parametrised breakdown pattern are all taught in this block or in the listed prior knowledge.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 21: Gram-Schmidt and A = QR (part B)

## 1. Comparison with the official solution

I recomputed every number of the official solution and of my first answer. They agree item by item, and I found no error in either.

| Item | First answer | Official | Verdict |
|---|---|---|---|
| A, B, C | (1,1,0,1), (1,−1,1,0), (−1,0,1,1) | same | official correct |
| Coefficients | Aᵀb/AᵀA = 3/3, Aᵀc/AᵀA = 6/3, Bᵀc/BᵀB = 3/3 | same | official correct |
| Orthogonality | all three inner products 0 | same | official correct |
| q₁, q₂, q₃ | each divided by √3 | same | official correct |
| Span | C = c − a − b; c = 2A + B + C | same | official correct |
| s | C = ((s−5)/3)(1,0,−1,−1); s = 5, since c = a + 2b | same | official correct |
| R | √3·[[1,1,2],[0,1,1],[0,0,1]] | same | official correct |
| Zeros, entry (3,2) | q₃ᵀb = 0 via q₃ ⟂ A, B and b = A + B | same | official correct |
| System | Qᵀd = √3(1,0,−1); x̂ = (2,1,−1) | same | official correct |
| Recalibration | Q′ = Q; R′ = R·diag(2,1,1); x̂′ = (1,1,−1) | same | official correct |
| Display | QQᵀd = (2,1,−1,0); e = (0,1,1,−1) | same | official correct |

I also checked the error vector against the original columns: eᵀa = 0, eᵀb = 0 and eᵀc = 0. The step totals sum to 11, and the ceilings match the declared ones (see 3c). Every item the task asks for carries at least one scoring step, and I found nothing in the task text that conflicts with the rubric.

## 2. My grade

| Step | Earned | Evidence in my first answer |
|---|---|---|
| `gs-second` | 0.5 | numerators and denominators shown: 3/3 |
| `gs-third` | 2.25 | C derived with both coefficients (1.75); three checks (0.5) |
| `gs-unit` | 0.5 | lengths √3 |
| `gs-span` | 0.25 | both directions |
| `gs-backward` | 0.25 | s = 5, remainder 0, c = a + 2b |
| `qr-r` | 3 | six inner products (1.5); zeros (1); entry (3,2) with q₃, A, B and b = A + B (0.5) |
| `qr-diagonal` | 0.25 | diagonal = lengths, so positive; triangular with nonzero diagonal, so invertible |
| `qr-scale` | 0.25 | Q′ = Q; R′ = RD; the rule is justified |
| `qr-derive` | 1.5 | derivation 0.5; concrete system with Qᵀd 1.0 |
| `qr-least` | 2.25 | back-substitution to the first row 1.75; display for both calibrations 0.25; weights (1,1,−1), comparison and error vector 0.25 |

Total: 0.5 + 2.25 + 0.5 + 0.25 + 0.25 + 3 + 0.25 + 0.25 + 1.5 + 2.25 = **11 of 11**. A learner who followed the path and worked as I did passes.

## 3. Fair grading

### (c) Omission probes

**`gram-schmidt-process`.** The script gives bare, correct A, B, C with no coefficients and no projection labelling. Everything else is perfect, and the span is shown by the decomposition without identifying projections.

| Step | Earned | Note |
|---|---|---|
| `gs-second` | 0 | no derivation (−0.5) |
| `gs-third` | 0.5 | checks only (−1.75) |
| `gs-unit` | 0.5 | |
| Joint cap | 0 + 0.5 + 0.5 = 1.0 | cap of 1 not binding further |
| `gs-span` | 0.25 | |
| `gs-backward` | 0.25 | |
| `qr-r` | 3 | |
| `qr-diagonal` | 0.25 | |
| `qr-scale` | 0.25 | |
| `qr-derive` | 1.5 | |
| `qr-least` | 2.25 | |

Total 8.75, which is 11 − 0.5 − 1.75. The declared ceiling is 11 − 3.25 + 1 = 8.75, so it is attainable and exact. The joint cap makes it robust: even a correctly derived B cannot lift the three steps above 1 if C lacks its derivation. The script fails.

**`triangular-factor`.** The script gives a bare correct R, shows the span by the dimension argument (not the two-way decomposition), and justifies the scaling rule.

| Step | Earned | Note |
|---|---|---|
| `qr-r` | 0.25 | cap for no recognisable approach to all six coefficients (−2.75) |
| `qr-scale` | 0.25 | justified scaling counts even with a bare R |
| All other steps | full | |

Total 11 − 2.75 = 8.25. The declared ceiling is 11 − 3.25 + 0.5 = 8.25. The script fails. If the script also states the two-way decomposition, see finding 1.

**`triangular-least-squares`.**
- **Derivation and system, no back-substitution (strongest partial).** `qr-derive` earns 1.5. `qr-least` earns 0, because the zero rule also removes the probe. Total 11 − 2.25 = 8.75, which equals the declared 11 − 3.75 + 1.5. The script fails.
- **Back-substitution without derivation.** `qr-derive` and `qr-least` together earn at most 0.5, so the total is at most 7.75.
- **Solving via AᵀA.** This earns neither the derivation nor the back-substitution. The task forbids it expressly ("ohne die Einträge von AᵀA"), and the back-substitution is expressly required.

Nothing in the ceilings is overstated or false, and none of the three can be passed. Both goals have a failing performance: goal 1 has `gram-schmidt-process`, and goal 2 has the other two.

### (a) Alternative methods

- **Immediate normalisation.** Compute q₁, then subtract (q₁ᵀb)q₁ and so on. `gs-unit` and `gs-third` accept this explicitly, so it scores 11: `gs-second` 0.5, `gs-third` 2.25 and `gs-unit` 0.5, with the same A, B, C as remainders.
- **Modified Gram-Schmidt.** For example c′ = c − 2A, then subtract (Bᵀc′/BᵀB)B. It is accepted and gives the same C.
- **R from the A, B, C combinations.** With the normalisation factor stated, this scores `qr-r` 3.
- **The (3,2) entry.** Either "q₃ ⟂ plane(a,b)" or "q₃ ⟂ A, B and b = A + B" scores 0.5.
- **Derivation by orthogonality or minimisation.** This is accepted as an alternative to the normal equations.
- **R⁻¹ instead of back-substitution.** This is penalised, but legitimately, because the task expressly asks for back-substitution.

I found no correct taught route that a grader following the step texts would penalise unfairly. A residual ambiguity is finding 1.

### (b) Small errors

**Slip in `gs-third`.** The slip is Bᵀc = 2 instead of 3.
- C = (−2/3, −1/3, 4/3, 1), and the candidate's own check gives BᵀC = 1.
- The derivation loses at most 0.5, so `gs-third` earns 1.25 + 0.5 = 1.75, because a correctly evaluated check counts even when it exposes the slip.
- Everything downstream runs on the candidate's own values and earns full credit.
- Total 10.5.

**Slip in `qr-r`.** The slip is r₁₃ = √3 instead of 2√3.
- `qr-r` loses 0.5.
- The system uses the candidate's own R and gives x̂ = (1,1,−1).
- A mismatch between display and prediction is allowed, because the probe is "korrekt ausgewertet".
- Total 10.5.

**Slip in `qr-derive`.** The slip is q₃ᵀd = +√3.
- The concrete-system part of `qr-derive` earns 0.5 instead of 1.
- Back-substitution (1.75) and the probe (0.5) follow consistently, giving x̂ = (0,−1,1).
- Total 10.5.

Each case is one failure propagated correctly, and the cost is 0.5 in the step where it arises. A persistent misconception, such as subtracting projections onto a and b, is a different case. It correctly falls under the "ausdrücklich vertretener und beibehaltener Irrtum" rule (the task text and the grading principle) and removes the dependent steps.

## 4. Gaps revisited

Part B changes my gap list:
- **Gap 1 (general orthogonality of C) is withdrawn.** The rubric asks only for the numerical checks.
- **Gap 2 (positive diagonal) is withdrawn.** The rubric requires only the taught statement that the diagonal entries are the lengths of the unnormalised vectors.
- **Gap 3 (display QQᵀy) remains minor.** The rubric accepts "unchanged column space" and "sum of projections", and goal 2's closing paragraph supports both.

Part B does use one concept the path does not teach: the uniqueness of the QR factorisation, which `qr-scale` accepts as a justification. The taught scaling rule is accepted as well, so no learner is disadvantaged. The dimension argument, the transposed inverse, the pivot argument and the back-substitution are all taught or listed prior knowledge. Nothing is reserved for a later goal.

## 5. Cards

- **Card 1** is correct and matches goal 1. The formula for B is right, and the option of normalising immediately and subtracting (q₁ᵀb)q₁ is what the goal teaches.
- **Card 2** is correct. The entries qᵢᵀaⱼ vanish for i > j because qᵢ is orthogonal to the earlier columns.
- Both cards are within this block's own origins, so no deferral condition is triggered.

## Findings

- **listed (E)** · step `qr-r` · A script with the two-way decomposition (needed for `gs-span`), q = A/√3 and lengths √3 (from `gs-unit` and `qr-diagonal`), plus a bare R, can be read two ways. Read as "unnormierte Zerlegung … ohne diesen Zusammenhang … genügt nicht", it earns the 0.25 cap. Read through the principle "Nachweise an jeder Stelle der Abgabe", it earns up to 3, a swing of 2.75 and a pass/fail difference · Reason for the label: the global grading principle and the task's "Zeige für jede Spalte" let a careful grader resolve it without a wrong result, and the case is not a counterexample to the ceiling, because its evidence already contains the core by another route.
- **listed (E)** · step `gs-third` · The 0.5 for "die Prüfungen … zusammen" does not say how to split it when only one or two of the three orthogonality checks are present, so two graders may give 0.25 or 0.33 · Reason for the label: the difference is at most 0.25, and the ceiling scripts all include the checks. It could only flip a script sitting exactly at the pass mark.
- **note** · step `qr-scale` · The route via uniqueness of the QR factorisation is accepted as a justification although the path never states uniqueness · Reason for the label: the taught scaling rule is accepted too, so no learner is disadvantaged.
- **note** · general · Three asked sub-results (the span argument, the abort criterion for s, and the positivity and invertibility of R) carry only 0.25 each and sit outside every indispensable performance. A script omitting all three still scores 10.25 and passes, although the abort criterion is explicit goal-1 content with its own worked example · Reason for the label: this concerns the distribution of points and does not break the declared ceilings.
- **note** · task item 2, display · QQᵀy for general y is not stated as a rule in the prior knowledge. It is derivable from the normal equations for projection and from goal 2's closing paragraph (my first gap 3), and the rubric accepts equivalent justifications · Reason for the label: a derivable step, not a missing taught step.
- **note** · cards · The two cards are correct but cover only the formula for B and the zeros of R. Card 2's back stops at the orthogonality statement without the explicit conclusion "so the entries below the diagonal are 0" · Reason for the label: a wish about wording and coverage, with no wrong content.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1, Gram–Schmidt**
- The formulas for B, C, the q's and the Check line match.
- The worked example matches in both editions (a=(1,2,0,2), b=(3,2,1,1), B=(2,0,1,−1), lengths 3 and √6). C=(2,−2,−3,1)/9 and q₃ with 3√2 also match, and I recomputed C in both.
- The breakdown example matches. With columns (1,0,1), (0,2,0), (h,2,3) the residual is (h−3)(1,0,−1)/2 in both. At h=3 the third column is 3·first + second in both. For h≠3 the sign depends on h−3 in both.
- The goal image, the lecture links and the time stamps match.
- The comic matches in its numbers: a=(1,2,2), b=(3,3,0), c=(5,1,1) give lengths 3, and k=8 with (6,2,8)=2(3,0,4)+2(0,1,0). One wording differs in panel 3. German says projecting onto b "hits A twice", while English says it "would spoil orthogonality to A". Both are consequences of b=A+B, so I count this as wording, not content.

**Goal 2, A=QR**
- The statements on R=QᵀA, the zeros below the diagonal, positive diagonal and invertibility match.
- The scaling rule matches: AD=Q(RD) with positive D, and Q is unchanged.
- The reduction to Rx̂=Qᵀb matches.
- The 4×2 example matches: the R entries 3, 3, √6 and the zero are the same.
- The 3×2 example matches: R rows (√2,√2) and (0,2), d=(4,4,2), weights (1,2), prediction (3,4,3), residual (1,0,−1).
- The comic numbers match: R=[[3,3],[0,3]], x̂=(1,2) for b=(9,6,3), and (1,1) for the system with right side (6,3). I recomputed QᵀA and Qᵀb.

**Prior knowledge**
- The 37 ids and titles match. I compared every full text against the other edition and found the same numbers, parameters, signs and examples. The checks included:
  - the parameter examples (h=3, h=2, h=−1, s=2, t=−1/2, 2x−z=a);
  - the matrices in the nullspace, rank, basis and four-subspace texts;
  - the least-squares data (p=(3,1,5), e=(3,1,−2), error squared 14);
  - the orthonormal examples.

**Closing task**
- Item 1 matches: the vectors, the projection prompts and the s question are the same.
- Item 2 matches in every sub-ask. These are R and its zeros, the (3,2) entry, the triangular system without AᵀA, d=(2,2,0,−1), the 2a recalibration, and the display formula with its comparison and residual.
- The grading paragraph matches: 0.5 cap per slip, follow-through, a maintained misconception costs dependent steps, no time limit.
- The practice links match, including the problem numbers and the exam parts routed elsewhere.

**Solution and scoring**
- I recomputed the model-solution numbers for both editions:
  - C=(−1,0,1,1) and the s=5 case, with C=(s−5)/3·(1,0,−1,−1);
  - R=√3[[1,1,2],[0,1,1],[0,0,1]] and R′;
  - Qᵀd=√3(1,0,−1), x̂=(2,1,−1) and x̂′=(1,1,−1);
  - p=(2,1,−1,0) and e=(0,1,1,−1).
- Step points match in both editions: gs-second 0.5, gs-third 2.25 (1.75+0.5), gs-unit 0.5, gs-span 0.25, gs-backward 0.25, qr-r 3 (1.5+1+0.5), qr-diagonal 0.25, qr-scale 0.25, qr-derive 1.5 (0.5+1), qr-least 2.25 (1.75+0.25+0.25). The total is 11 in both and the pass mark is 9 in both.
- The ceilings match:
  - gs-third: at most 1 point for the remainder steps, checks and normalization if a derivation is missing.
  - qr-r: 0.25 without a visible method for all six coefficients.
  - qr-derive and qr-least: 1.5 without back substitution or without a derivation, 0.5 without a derivation, and 0.25 for the check parts when only the derivation is missing. Zero for qr-least without back substitution through row 1.
- The omitted-performance behaviour matches, since the ceilings 8.75, 8.25 and 8.75 with partial points 1, 0.5 and 1.5 are identical in both editions.
- A correct alternative (normalizing at once, the dimension argument, uniqueness of QR, the Rx=0 route) gets the same credit in both. A minor slip costs at most 0.5, with follow-through, in both.
- The two cards match.

## Divergences
None.

English edition: equivalent

