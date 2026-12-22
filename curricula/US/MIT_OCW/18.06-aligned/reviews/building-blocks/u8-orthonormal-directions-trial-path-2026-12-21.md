# Reading of the path · Orthonormale Richtungen

| | |
|---|---|
| Block | Orthonormale Richtungen (`45b97b20-336d-5408-9eac-12f3017d9a6b`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:a4c033ec5b4fff11c57be61b5ed4f3daefd94e17374a6f03f0972e8b554a6f59` |
| priorKnowledgeSha256 | `sha256:760625ea4ee6ff0ae9a2779894a3ba4ea54482bb6dad914a7ce6a1accec25d2c` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 20, "Orthonormale Richtungen"

## 1. The path

**Big question.** "Which directions make projecting easy?" The block answers it in two steps. Goal 1 builds the tool, orthonormal columns with Q^T Q = I. Goal 2 uses it, so that projection becomes one dot product per column.

**Goal 1: orthonormal columns and orthogonal matrices.**
- **What it teaches.** The learner recognizes orthonormal columns and uses Q^T Q = I for any m×n matrix with orthonormal columns. The learner also gets the coefficient rule c_i = q_i^T v and length preservation ‖Qx‖ = ‖x‖. For square Q the learner gets Q^T = Q^{-1}, QQ^T = I and x = Q^T b without elimination. For a tall Q the learner gets rank(QQ^T) = n < m.
- **Carrying explanations.** The general step is explicit: the (i,j) entry of Q^T Q is q_i^T q_j (row times column), and the length identity is a one-line derivation. Three examples carry it:
  - the 4×2 pair, checked by norms and one dot product;
  - the 3×3 matrix with 1/7, solved by x = Q^T b;
  - the completion example, which finds the missing column by two orthogonality equations and one norm equation and gets ±.
- **After the goal.** The learner can verify orthonormality, complete columns, solve Qx = b by Q^T b, justify length preservation, and explain why QQ^T ≠ I for tall Q.
- **Explicitness.** Good. The completion example is the template for closing task item 1, although it is not stated as a general recipe.
- **Side remark.** The last sentence, "QQ^T fixes the span and sends the added direction to zero," is asserted without proof and sits slightly ahead of goal 2. Prior knowledge about projection matrices makes it harmless.

**Goal 2: projecting with orthonormal or orthogonal columns.**
- **What it teaches.** The normal equations collapse to x̂ = Q^T b. This gives p = Σ(q_i^T b) q_i and P = QQ^T = Σ q_i q_i^T, with P² = P from Q^T Q = I. For orthogonal columns of any length, x̂_i = a_i^T b / a_i^T a_i. For line fitting, shifting the times by their mean makes the two columns orthogonal. Then c is the mean of the b_i and d = ΣT_i b_i / ΣT_i².
- **Carrying examples.** There are three:
  - the 4×2 example with b = (5,0,5,0), giving p and e;
  - the line example with times 0,1,2,5, which has the same structure as closing task item 2;
  - the closing paragraph with ‖p‖² = Σw_i², the first column of P as P e_1, scaling of a column dividing its weight, and added data orthogonal to all columns changing nothing.
- **After the goal.** The learner can project by dot products, fit a line by shifting, and build P from q_1 and q_2.
- **Explicitness.** The step from example to general formulas is explicit in the prose. The last paragraph is a dense list of facts, and only ‖p‖² and P e_1 are worked.
- **Gap for item 3.** The path never works a reverse problem, that is, finding all data that give a prescribed fit. That is only hinted at by the "Zusatz ... Skalarprodukt null" sentence.

**Order.** Goal 1 before goal 2 is right, because goal 2 needs Q^T Q = I and the coefficient rule. The prior knowledge (normal equations, P = A(A^T A)^{-1}A^T, least-squares line, N(A^T), dimensions) is what lets the learner do the open reverse problem of item 3. Nothing in the order hurts.

## 2. My solution of the closing task

### Item 1

**Finding a, b, c.** Q is orthogonal exactly when its columns are orthonormal.
- q₁ = (1,4,8)/9 has ‖q₁‖² = (1+16+64)/81 = 1.
- q₂ = (8,−4,1)/9 has ‖q₂‖² = (64+16+1)/81 = 1.
- q₁·q₂ = (8−16+8)/81 = 0.

Let q₃ = (a,b,c)/9. Orthogonality to q₁ and q₂ gives the two equations
- a + 4b + 8c = 0,
- 8a − 4b + c = 0.

Adding them gives 9a + 9c = 0, so c = −a. Then a + 4b − 8a = 0, so b = 7a/4. The norm condition a² + b² + c² = 81 gives a²(1 + 49/16 + 1) = a²·81/16 = 81. Hence a² = 16 and a = ±4.

The two solutions are
- (a,b,c) = (4, 7, −4),
- (a,b,c) = (−4, −7, 4).

Check for a = 4: q₃·q₁ = (4+28−32)/81 = 0, q₃·q₂ = (32−28−4)/81 = 0, and ‖q₃‖² = (16+49+16)/81 = 1.

**Solving Qx = (2,2,1) for a = 4.** Q is square with orthonormal columns, so Q^T Q = I and Q^T = Q^{-1}. Multiplying Qx = b by Q^T gives x = Q^T b, so x_i = q_i^T b.
- x₁ = (2+8+8)/9 = 2.
- x₂ = (16−8+1)/9 = 1.
- x₃ = (8+14−4)/9 = 2.

So x = (2,1,2). Check on the first row: (2+8+8)/9 = 2. Second row: (8−4+14)/9 = 2. Third row: (16+1−8)/9 = 1.

The lengths agree: ‖x‖² = 4+1+4 = 9 and ‖(2,2,1)‖² = 4+4+1 = 9, so both have length 3.

**Length preservation.** For any y in R³, ‖Qy‖² = (Qy)^T(Qy) = y^T Q^T Q y = y^T y = ‖y‖². Hence ‖Qy‖ = ‖y‖.

**w₃ for (0,1,1).** From v = w₁q₁ + w₂q₂ + w₃q₃, multiply by q₃^T. Since q₃^T q₁ = q₃^T q₂ = 0 and q₃^T q₃ = 1, we get q₃^T v = w₃. Then w₃ = (0+7−4)/9 = 1/3. The terms with q₁ and q₂ vanish because q₃ is orthogonal to both.

Cross-check: w₁ = (4+8)/9 = 4/3 and w₂ = (−4+1)/9 = −1/3. Then w₁q₁ + w₂q₂ + w₃q₃ = (4−8+4, 16+4+7, 32−1−4)/27 = (0,27,27)/27 = (0,1,1). Also Σw² = 16/9+1/9+1/9 = 2 = ‖v‖².

**Q₂.** Q₂^T Q₂ = I₂. This holds because q₁ and q₂ are orthonormal: the diagonal entries are 1 and the off-diagonal entries are 0.

Q₂Q₂^T is 3×3. Its columns are combinations of the two columns of Q₂, so its rank is at most 2. (The path shows the rank is exactly 2, via Q₂Q₂^T Q₂ = Q₂.) I₃ has rank 3, so Q₂Q₂^T ≠ I₃.

### Item 2

**Shift.** The mean of the times is (1+3+4+8)/4 = 4, so h = 4. Then T = (−3, −1, 0, 4). Its entries sum to 0, i.e. 1^T T = 0, so T is orthogonal to the ones column. This choice is forced: 1^T(t − h·1) = Σt − 4h = 0 gives h = 4. T ≠ 0, and the times differ.

**Coefficients.** The columns are orthogonal, so A^T A is diagonal with entries 4 and 26. This is why the two equations separate.
- c = 1^T b / 1^T 1 = 12/4 = 3.
- d = T^T b / T^T T = (−6−1+0+20)/26 = 13/26 = 1/2.

The line is b = 3 + T/2, which in the original coordinate is b = 3 + (t−4)/2 = 1 + t/2.

Heights at t = 1, 3, 4, 8: (1.5, 2.5, 3, 5). Errors e = b − p = (0.5, −1.5, 1, 0). Check: Σe = 0 and ΣTe = −1.5+1.5 = 0.

**Orthonormal columns.**
- q₁ = (1,1,1,1)/2.
- q₂ = (−3,−1,0,4)/√26, since ‖T‖² = 26.

Then q₁^T b = 12/2 = 6 and q₂^T b = 13/√26 = √26/2.

p = 6q₁ + (13/√26)q₂ = 3(1,1,1,1) + (1/2)(−3,−1,0,4) = (1.5, 2.5, 3, 5). This equals the heights of my fitted line at the four times.

Check: ‖p‖² = 36 + 169/26 = 42.5, and 2.25+6.25+9+25 = 42.5.

**Projection matrix.** P = q₁q₁^T + q₂q₂^T. Then
P² = q₁(q₁^T q₁)q₁^T + q₁(q₁^T q₂)q₂^T + q₂(q₂^T q₁)q₁^T + q₂(q₂^T q₂)q₂^T = q₁q₁^T + q₂q₂^T = P,
because q_i^T q_i = 1 and q₁^T q₂ = 0.

**First column.** P e₁ = (q₁^T e₁)q₁ + (q₂^T e₁)q₂, and these components are the first entries of the q's.
- The weights are 1/2 and −3/√26.
- P e₁ = (1/4)(1,1,1,1) + (−3/26)(−3,−1,0,4).
- With common denominator 52, this is (31, 19, 13, −11)/52.

Checks:
- The diagonal of P is (31, 15, 13, 45)/52, which sums to 104/52 = 2 = rank.
- Row 1 of P times b is (62+19+52−55)/52 = 1.5 = p₁.

### Item 3

**Setup.** The columns are 1 and T (T = t − 4). The least-squares line b = C + Dt equals c + dT with c + dT = C + D(t−4). Thus D = d = 1, and p = c·1 + T, where c is the mean of the b_i.

**Norm condition.** Since 1 ⟂ T, ‖p‖² = 4c² + 26d² = 4c² + 26. Setting this equal to 42 gives c² = 4, so c = ±2.

**Height vectors.**
- c = 2: p = (−1, 1, 2, 6), with ‖p‖² = 1+1+4+36 = 42.
- c = −2: p = (−5, −3, −2, 2), with ‖p‖² = 25+9+4+4 = 42.

These correspond to the lines b = −2 + t and b = −6 + t.

**Measurement vectors.** b has projection p exactly when e = b − p is orthogonal to both columns, i.e. e ∈ N(A^T). That means e₁+e₂+e₃+e₄ = 0 and −3e₁ − e₂ + 4e₄ = 0. Eliminating gives e₂ = 4e₄ − 3e₁ and e₃ = 2e₁ − 5e₄, so
e = s(1,−3,2,0) + u(0,4,−5,1).

N(A^T) has dimension 4 − 2 = 2, so these two independent vectors are a basis. Check: both vectors have entry sum 0 and T-product 0.

All measurement series:
b = c(1,1,1,1) + (−3,−1,0,4) + s(1,−3,2,0) + u(0,4,−5,1), with c ∈ {2, −2} and s, u ∈ R.

Written out: b = (c−3+s, c−1−3s+4u, c+2s−5u, c+4+u).

Equivalent description: Σb = 4c = ±8 and −3b₁ − b₂ + 4b₄ = 26.

**Why every such b works.** Its projection onto C(A) is p, because the error is orthogonal to both columns and the projection is unique (A^T A is invertible since the times differ). So the least-squares line has slope d = 1, and ‖p‖² = 42.

**Why this is everything.**
- Any admissible b has a unique least-squares line.
- Slope 1 plus the norm forces c = ±2.
- Then b − p lies in N(A^T), which is exactly the two-parameter family above.

## 3. Gaps

No blocking gap. Minor points:

1. **Item 3, norm of p for orthogonal but non-unit columns.**
   - The path states ‖p‖² = Σw² only for orthonormal columns.
   - For columns 1 and T the learner must either use Pythagoras (prior goal on orthogonality) or normalize and use the "scaling a column divides its weight" remark.
   - Both are available, but the step is not worked. Minor.

2. **Item 3, slope identification and the reverse direction.**
   - Slope D in t equals d in T. This follows from the sentence "b = c + d(t − t̄) beschreibt dieselbe Ausgleichsgerade".
   - The block never works a reverse problem, that is, finding all data for a prescribed fit.
   - The learner must combine goal 2's "Zusatz mit Skalarprodukt null" with prior knowledge (N(A^T), dimension m − r, basis solutions). All of it is available. Minor.

3. **Item 1, finding the column.**
   - The goal-1 completion example has given orthonormal columns and a 1/3 scaling. Here the unknowns carry a 1/9 factor and the norm condition becomes a² + b² + c² = 81, solved by a quadratic.
   - The method is the same. Minor.

4. **Item 2, irrational √26.** Handling 13/√26 is school arithmetic. Minor at most.

5. **Goal 1, unproved remark.** The remark "QQ^T fixes the span and sends the added direction to zero" is stated without proof. It is not needed by the closing task.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of building block 20, "Orthonormale Richtungen"

## 1. Comparison with the official solution

I recomputed every number of both solutions.

- **Item 1.**
  - Both solutions give (a,b,c) = (4,7,−4) and (−4,−7,4).
  - Both give x = (2,1,2) with length 3, w₃ = 1/3, Q₂ᵀQ₂ = I₂, and rank(Q₂Q₂ᵀ) ≤ 2 < 3.
  - My route (adding the two equations) differs from the official pivot −36, but the results agree.
  - My cross-checks also hold: w₁ = 4/3, w₂ = −1/3, and Σw² = 2.
- **Item 2.**
  - Both give h = 4, T = (−3,−1,0,4), c = 3, d = 1/2, and the line b = 1 + t/2.
  - Both give q₁ = (1,1,1,1)/2, q₂ = T/√26, and p = (3/2, 5/2, 3, 5).
  - Both give P e₁ = (31,19,13,−11)/52.
  - My extra checks hold: diag P = (31,15,13,45)/52 sums to 2, and row 1 of P times b equals 3/2.
- **Item 3.**
  - Both give heights (−1,1,2,6) and (−5,−3,−2,2).
  - Both give the error basis (1,−3,2,0) and (0,4,−5,1).
  - Both give the family p_m + u(…) + v(…) with m = ±2.
  - My implicit form also holds: Σb = ±8 and −3b₁ − b₂ + 4b₄ = 26.
- **Differences.** There are none in mathematics, only in route. The official solution contains no mathematical error and fits the task text. Each of the 11 steps asks for something the task requests, and the points sum to 10.0.
- **Part A checks.** The worked examples and comics in part A are arithmetically correct.

## 2. Grade of my first solution

| Step | Earned | Evidence |
|---|---|---|
| `onc-backward` | 0.75 | direction 0.25, normalized solution 0.25, both signs 0.25 |
| `onc-inverse` | 2.0 | ansatz 0.25, three dot products 1.5, length comparison 0.25 |
| `onc-length` | 0.25 | derivation for every y |
| `onc-weight` | 0.5 | dot product 0.25, orthogonality and unit length 0.25 |
| `onc-rect` | 0.25 | Q₂ᵀQ₂ = I₂ and rank ≤ 2 < 3 |
| `onp-weights` | 0.25 | h from the column sum, two quotients, line in t |
| `onp-unit` | 0.25 | normalized columns, 6 and 13/√26, p compared with the line heights |
| `onp-length` | 0.25 | both height vectors from 4c² + 26 = 42 |
| `onp-matrix` | 0.25 | P = q₁q₁ᵀ + q₂q₂ᵀ and P² = P |
| `onp-column` | 2.75 | weights 0.5, combination 2.0, entries 0.25 |
| `onp-backward` | 2.5 | family 0.25, both proof directions 2.25 |

The total is 0.75 + 2 + 0.25 + 0.5 + 0.25 + 0.25 + 0.25 + 0.25 + 0.25 + 2.75 + 2.5 = **10.0**. A learner who followed the path and worked as I did passes.

## 3. Fair grading

### (a) Other correct methods

- **Row-norm route in item 1.** Row lengths give a² = 16, b² = 49, c² = 16, and row orthogonality fixes the signs. This is equivalent, uses QQᵀ = I from goal 1, and is covered by "jeder gleichwertige Weg". Full credit.
- **Item 3 with original time columns.** This uses ‖p‖² = 4C² + 32C + 90 = 42, so C ∈ {−2, −6}, with the same family. The rubric accepts "beliebiger Zeitursprung", so full credit.
- **Projector column via entry sums or unnormalized weights.** Both are explicitly credited.
- **Penalties that are legitimate.**
  - A coupled system in item 2 is penalized because the task forbids it.
  - Unnormalized p in item 2 is penalized because the task names q₁ᵀb and q₂ᵀb.
  - A kernel argument without rank in item 1 is penalized because the task says "anhand des Rangs".
- **Possible unfair penalties.** These are listed as findings: an implicit family without parameters, bare weights in `onp-column`, and a verified-guess completion in `onc-backward`.

### (b) Small errors

They cost little. The caps are explicitly not triggered by small errors or by correctly continued follow-ups. A forgotten negative root is deliberately not "small" and triggers the cap.

**Ledger A: sign slip in P e₁, last entry written +11.**
- `onp-column`: 0.5 + 2 + 0 = 2.5.
- Total: 10 − 0.25 = 9.75.

**Ledger B: 42 − 26 miscomputed as 14, continued correctly with both roots.**
- `onp-length` = 0 (slip in its step), `onp-backward` = 2.5, others 7.25.
- Total: 9.75.

**Ledger C: column written (4,7,−5)/9 after correct equations.**
- `onc-backward` = 0.25 + 0 + 0.25 (own counter-column) = 0.5.
- `onc-inverse` = 0.25 + 1.5 + 0.25 = 2.0 (x₃ = 17/9; the comparison mismatch is "kein neuer Fehler").
- `onc-weight` = 0.5.
- Group sum is 3.0, so the cap is not triggered.
- Total: 9.75, or 9.5 if the comparison is denied.

### (c) Omission of an indispensable performance

No script passes. Every goal has a performance whose omission fails.

**`orthogonal-matrix-use` (declared partial 1, ceiling 7.75).**
- **Omission script:** w₃ obtained by elimination, everything else perfect.
- **Ledger:**
  - `onc-backward` = 0.75, `onc-inverse` = 2.0, `onc-weight` = 0, so the group raw sum is 2.75.
  - Cap to 1.0 (loss 1.75).
  - Steps outside the group give 6.75.
  - Total: 7.75.
- **Variants.**
  - x by elimination plus correct w₃: 0.75 + 0.25 + 0.5 = 1.5, capped to 1.
  - Bare Q: 0 + 2 + 0.5 = 2.5, capped to 1.
  - Both variants total 7.75.
- **Verdict on the ceiling.** The ceiling is reachable and correct. The cited evidence (completion plus length comparison) does not show the w₃ dot product.
- **Valid alternative.** The row route or a normalized cross product gives 10.
- **Slip.** Ledger C gives 9.75.

**`projector-column-from-components` (declared 0.5, ceiling 7.75).**
- **Omission script:** weights derived (0.5), plus a correct bare column or numeric QQᵀ read off. The cap allows at most 0.5 ("nur der höhere Betrag").
- **Ledger:** `onp-column` = 0.5, others 7.25, total 7.75.
- **Verdict on the ceiling.** It is reachable and correct. Weights alone do not show the assembly.
- **Valid alternative.**
  - Entry sums of the first column of Σqqᵀ, or Q(Qᵀe₁), or weights 1/4 and −3/26 on unnormalized columns, give 2.75, total 10.
- **Slip.** Ledger A gives 9.75.

**`projected-data-family` (declared 0.5, ceiling 7.75).**
- **Omission script (family half):** both height vectors (0.25) plus one valid measurement vector (0.25). The cap gives 0.5 in total, so the total is 7.75.
- **Omission script (heights half):** only slope-only conditions Σb = 4c and Tᵀb = 26, never using 42.
  - `onp-length` = 0, `onp-backward` ≤ 0.25, total 7.5.
- **Missing negative root with a complete family:** capped at 0.5, total 7.75.
- **Verdict on the ceiling.** 7.75 is attained only by the family-half omission. This is not a false ceiling, but it is not tight for the heights half (see the note in the findings).
- **Valid alternative.** The original-time route or p_m + (I−P)z gives 2.75, total 10.
- **Slip.** Ledger B gives 9.75.

**Other checks.**
- Every item the task requests earns points, so there is no (D) finding.
- Goal-1 side points (length preservation 0.25, tall-matrix rank 0.25) are not indispensable. Their omission gives at most 9.5, which is acceptable.

## 4. Gaps again

- **Unchanged from my first answer:** the minor gaps for non-unit ‖p‖², the slope identification, and the quadratic norm condition in item 1.
- **Changed by part B:** item 3 (2.75 points, indispensable) rests on a reverse problem that goal 2 only hints at with its "Zusatz mit Skalarprodukt null" sentence. All ingredients are available: N(Aᵀ), basis solutions, uniqueness of the projection, and ‖p‖² = Σw². The gap stays minor.
- **Normalized cross product:** the rubric accepts it, and it is not taught. It is an accepted route only, not a requirement, so it is not a path gap.
- **Additional prior knowledge:** the packet has no "Additional prior knowledge for the closing task only" section, so nothing extra was assumed.

## 5. Cards

- **Card 1.** Correct. Q has orthonormal columns, and for square Q this gives Qᵀ = Q⁻¹ and QQᵀ = I. It matches goal 1.
- **Card 2.** Correct: x̂ = Qᵀb, p = Σ(qᵢᵀb)qᵢ, P = QQᵀ. It matches goal 2.
- **Coverage and release.** The cards omit the tall-Q caveat, length preservation, and the orthogonal-but-not-unit formula with centering. No origin or release condition is supplied in part B, so only content could be checked. Card 2 uses goal 1, which comes earlier in the same block.

## Findings

- **listed (E)** · step `onc-backward` · "Probe beider Bedingungen … belegt eine Lösung" is unclear on whether a verified guess also earns the 0.25 for the derived direction (0.5 vs 0.75), and on whether a bare "Gegenvektor" needs a uniqueness remark. The task itself announces exactly two solutions, and the sentence "genügt dann die Angabe des Gegenvektors" is explicit. · Reason for the label: a careful grader reaches the intended result, and the swing of 0.25 cannot decide pass/fail on its own.
- **listed (E)** · step `onp-column` · The cap "Fehlt die Herleitung eines Gewichts" leaves open whether a correct line "P e₁ = ½q₁ − (3/√26)q₂ = (31,19,13,−11)/52" with no remark that the weights are first entries earns the 2 points or only 0.5. A strict grader gives 7.75, a lenient one 10. · Reason for the label: the task says "Zeige … wie … bestimmt", and the rubric's own one-line example contains Qᵀe₁, so a careful grader can resolve it. It is not a clear wrong grade.
- **listed (E)** · step `onp-backward` · The first line asks for "Parametrisierung", and the task says "mit frei wählbaren Parametern". A complete, proved implicit description (Σb = ±8 and −3b₁ − b₂ + 4b₄ = 26) is mathematically equivalent but may be graded as "Bedingungen" (0.25) or as complete. · Reason for the label: the task expressly demands parameters, so a strict grade is defensible, and the fix for a learner is trivial. It is not a wrong result.
- **listed (E)** · general (the carry-forward clauses of `onc-backward`, `onp-weights` and the general principle) · When a slip leaves the script's own column or time column non-orthogonal or not of unit length, the clauses "eigene Spalte gilt als beabsichtigte Ergänzung" and "eigene Zeitspalte … als beabsichtigte orthogonale Spalte" give full downstream credit. That credit includes claims such as "q₃ ⟂ q₁, q₂" and "q₁ᵀq₂ = 0", which are false for the script's own objects. They also conflict with the general clause "nicht wesentlich vereinfacht", and leave open whether the length comparison earns 0.25 when the lengths visibly differ. · Reason for the label: the specific clauses take precedence, the effect is bounded (9.5–9.75 for ledger C), and it never changes pass/fail for a script with a single slip.
- **note** · general, `onp-weights` and `onp-column` · The point distribution is lopsided. The whole centering-and-line-fit core of goal 2 and the catalog's second skill (choosing h, the two quotients, the line in t) carries 0.25 points, and its omission still passes at 9.75. One composition line in `onp-column` carries 2 points. This is not an error, but orthogonal non-unit columns are barely tested.
- **note** · `projected-data-family` · The declared partial of 0.5 and ceiling of 7.75 are attained only by omitting the family half. Omitting the heights half gives 0.25 and 7.5. Both are below the pass mark, so the declaration is a valid upper bound but not tight.
- **note** · item 3 and goal 2 · The reverse problem (all data for a prescribed fit) is only hinted at in the path, yet it carries 2.75 points and is indispensable. All needed tools are taught, so the path is still walkable.
- **note** · step `onc-backward` · "Normiertes Kreuzprodukt" is accepted although the cross product is not taught in the course. It is an accepted alternative, not a requirement, and it does not affect the path.
- **note** · cards · Both cards are correct and consistent with the path, but they cover only the main formulas, and part B gives no origin or release data to check.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal "Use orthonormal columns and orthogonal matrices" (German: "Orthonormale Spalten und orthogonale Matrizen verwenden").** The definitions, the identity Q^T Q = I, independence, weights q_i^T v = c_i and length preservation agree. The rank claim (exactly n, so below m; at most n from the column combinations, at least n from QQ^T Q = Q) agrees. The 1/13 rotation matrix and the permutation statement agree. I recomputed the 4×2 example (norms 1, 1, dot product 0). In the 1/7 example, the column lengths squared are 49/49, the first two columns have dot product 0, and x = (1,1,0) with squared length 2 on both sides. In the completion paragraph, 2x+y+2z=0 and x+2y−2z=0 give y=2z and x=−2z. Then 9z²=1 gives ±(−2,2,1)/3, and Q^T Q = I_2 together with the fixed span and null direction agree. The goal image, the lecture links (including the timestamps) and the "Builds on" list agree.

**Goal "Project with orthonormal or orthogonal columns" (German: "Mit orthonormalen oder orthogonalen Spalten projizieren").** The formulas for x̂, p, P = QQ^T, P² = P, the diagonal-entry statement, the orthogonal-column weight a_i^T b / a_i^T a_i, and the shifted-times statements agree. The example (b = (5,0,5,0)) gives weights 3 and 6, p = (3,0,6,0) and e = (2,0,−1,0). The line fit gives c=3 and d=14/14=1, hence b=1+t. Pe₁ = (1,0,2,0)/5 and ‖p‖² = 45 agree. The remarks on scaling a column and on a data addition orthogonal to all columns agree. The goal image and lecture link agree.

**Comics.**
- Comic 1: the 3×3 matrix with x=(2,2,−1) and ‖x‖=3, the 2×2 rotation with x=(3,−4) and ‖x‖=5, and the rank 2 < 3 statement agree.
- Comic 2: x̂=(6,0), p=(4,4,−2), ‖p‖²=36, e=(−1,2,2), c=4, d=1, b=2+t, and the R⁴ answer (2,2,2 weights; p=(2,2,0,0); ‖p‖²=8) agree.

**Closing task.** Items 1–3 agree in the matrix, the data (times 1,3,4,8; b=(2,1,4,5)), slope 1, squared length 42, the signs (a>0) and everything asked. The general grading paragraph agrees: 0.5 slip cap, carry-forward, stated-and-maintained misconception, and no time limit. The practice links (4.4 #10, Exam 2 (c), Exam 3 1(a)) and their scoping notes agree.

**Prior learning.** The goal lists agree: 38 items with the same ids. I checked the numerical content of all full texts against each other, and every figure matches in both languages. Items covered include:
- (2,1,2)/(1,−2,4); the 3x+4y=15 system; z=1, 2y−z=5, y+z=4.
- The product examples ([4 8;5 −4], AB/BA).
- The P/Q planes (intersection (1,−5,−3); sum (2,2,2)).
- The rank-2 examples, the special solutions (−1,1,1,0), (−5,−2,0,1) and their sum, and v₁..v₃ with −3v₁+v₂+v₃=0.
- The left-null vectors (4,−2,1,0), (3,−1,0,1).
- V^⊥ vectors; decomposition a=1, b=−2.
- A^T A (pivots 5, 9/5); the line projection (9/5, 3/5); the normal equations (p=(2,5,−1), e=(3,−1,1)); 1/11 P and I−P with the parameters h=1 and k=6.
- Least squares (p=(3,1,5), e=(3,1,−2), ‖e‖²=14, minimizers (2−s,1+2s,s)).
- The line fit (b=1+t, errors −2,1,2,−1, SSE 10; extra point at t=3 has height 4, the repeated-time minimum is 8).

**Scoring steps.**
- `onc-backward` (0.75): 0.25 / 0.5 / 0.75 tiers, the sign-error loss of 0.25, and the pivot −36 route agree.
- `onc-inverse` (2): 0.25 + 3×0.5 + 0.25 = 2 in both.
- `onc-length` (0.25), `onc-weight` (0.5 = 0.25 + 0.25) and `onc-rect` (0.25) agree.
- Shared cap: 1 of 3.25 (0.75+2+0.5) in both. The worked example gives 0.25 + 1.25 = 1.5, of which 1 counts, and 6.75 + 1 = 7.75 in both.
- `onp-weights`, `onp-unit`, `onp-length` and `onp-matrix` (0.25 each) agree, including h=4, 4c=12 and 26d=13, and the requirement of the q-form of P.
- `onp-column` (2.75 = 0.25+0.25+2+0.25): the "compare with 0.5, higher amount, at most 0.5" rule and the zero-weight clause agree.
- `onp-backward` (2.5 = 0.25+2.25): the cap at 0.25, and 0.5 of 2.75 jointly with the heights, agree.
- Total 0.75+2+0.25+0.5+0.25+0.25+0.25+0.25+0.25+2.75+2.5 = 10 in both. The pass mark is 8 in both.

**Model solution numbers.**
- Part 1: Q with third column (4,7,−4); x=(2,1,2) with length 3; w₃=1/3; the rank argument.
- Part 2: h=4; c=3, d=1/2; q₁^T b=6 and q₂^T b=13/√26; p=(3/2,5/2,3,5); Pe₁ = (31,19,13,−11)/52 (I recomputed the entries: 31/52, 19/52, 13/52, −11/52).
- Part 3: p_m=(m−3,m−1,m,m+4); 4m²+26=42 gives m=±2; heights (−1,1,2,6) and (−5,−3,−2,2); residual directions (1,−3,2,0) and (0,4,−5,1); the same parametrization in both.

**Indispensable performances.** Steps, partial points (1, 0.5, 0.5) and ceilings (7.75 of 10, below the pass mark 8) agree for all three. I recomputed 10−3.25+1 = 7.75 and 10−2.75+0.5 = 7.75.

**Cards (2).** Both cards agree in content: Q^T Q = I with Q^T = Q^{-1} and QQ^T = I when Q is square, and x̂ = Q^T b, p as the sum of q-terms, P = QQ^T.

I found no difference in meaning, numbers, formulas, conditions or scoring.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:a4c033ec5b4fff11c57be61b5ed4f3daefd94e17374a6f03f0972e8b554a6f59`, priorKnowledgeSha256 `sha256:a3a3a8450d56b54995ec60e0bd954aa8021303037171032657ed140af0a57b92`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
