# Reading of the path · $A^{\mathrm T}A$ und Projektionen

| | |
|---|---|
| Block | $A^{\mathrm T}A$ und Projektionen (`161cf88d-9efa-5ff0-b733-21ab2dc74ef8`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:3f88c87321cfafcd7985754832809af0ef2556d438dd13fabcfc5abff706e1bc` |
| priorKnowledgeSha256 | `sha256:3613f02036a21c59614980a37b0c0611f1b28a9ee00c6c7d12db527f6fb4b322` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 18: "A^T A und Projektionen"

## 1. The path

**Big question.** Which point of a subspace is closest to a given point? The block answers it for a line first, then for a column space, then packages the answer as one matrix. Goal 1 supplies the one fact the later goals need: when the middle matrix can be inverted.

**Goal 1: Decide when A^T A is invertible.**
- **Teaches:** A^T A is n×n and symmetric, N(A^T A) = N(A), rank(A^T A) = r, and A^T A is invertible exactly when the columns of A are independent. By the same argument, AA^T is invertible exactly when the rows are independent.
- **What carries it:** The length trick 0 = x^T A^T A x = ‖Ax‖² is derived in general first. The worked examples then follow:
  - A (3×2) and its A^T A, with pivots checked;
  - B, with the second column −2 times the first;
  - D, with parameter h, found without multiplying the matrices.
- **Afterwards the learner can:** pick the exceptional parameter without computing A^T A, give a kernel vector, give rank and format, and handle AA^T.
- **General method:** Explicit. The proof is stated generally, and the D example shows the "no multiplication" use.
- **Prior knowledge used:** Dimensions of the four subspaces, symmetry of R^T R, and "x^T x = 0 implies x = 0". All are listed.

**Goal 2: Project a vector onto a line.**
- **Teaches:** The orthogonality condition a^T(b − x̂a) = 0 gives x̂ = a^T b / a^T a. Then p = x̂a, and P = aa^T/a^T a has rank 1, P^T = P, P² = P, and is unchanged when a is replaced by ca.
- **What carries it:** The general derivation, a Pythagoras argument for minimality, and the example a = (3,1), b = (1,3) with its P. A parameter question (which h gives the zero projection) uses the numerator.
- **Afterwards the learner can:** compute x̂, p, e and the columns of P, argue the rank, test orthogonality, and justify P² = P and the scale invariance.
- **General method:** Explicit.
- **Order:** Placing it second is natural. It is the one-column case of goals 3 and 4. It does not need goal 1, since a^T a ≠ 0 follows from a ≠ 0.

**Goal 3: Project onto C(A) with normal equations.**
- **Teaches:** e ⟂ every column gives A^T(b − Ax̂) = 0, so A^T A x̂ = A^T b. Minimality is shown by Pythagoras. Invertibility from goal 1 gives a unique x̂. The text also covers the limiting cases (b in C(A), b orthogonal to C(A)) and "projections preserve sums".
- **What carries it:** The 3×2 example is solved by elimination, with checks on both columns. A parameter example (h = 3, A^T v = 0) and a shift example (b − 2a₂) follow.
- **Afterwards the learner can:** set up and solve the normal equations, check e, decide when a projection is zero, and use additivity.
- **General method:** Explicit. The same steps are executed on numbers.
- **Order:** It relies on goal 1 (uniqueness) and goal 2 (analogy). That is fine.

**Goal 4: The projection matrix for C(A).**
- **Teaches:** P = A(A^T A)^{-1}A^T, why it must not be split into A^{-1}(A^T)^{-1}, P^T = P, P² = P, Pv = v on C(A), Pv = 0 on N(A^T), and I − P as the projection onto N(A^T), with b = Pb + (I − P)b.
- **What carries it:** The 3×2 example, with the matrices P and I − P given, plus the Pb and P·a₁ checks. P is then read backwards through the normal direction w, with two parameter questions.
- **Afterwards the learner can:** state and use the formula and properties, and decide Pv = v or Pv = 0 via w.
- **General method:** The derivation is explicit. The numerical evaluation is not. The example states (A^T A)^{-1} and P without showing the inversion or the triple product. How to obtain an inverse is not taught anywhere in the packet. The learner must bridge this by themselves, or use the column-wise or normal-direction route.

**Overall.** The order is sound: invertibility, then the line, then the subspace, then the matrix. Goal 1 is abstract and stands alone until goal 3 uses it. The worked examples consistently model the later closing-task items (parameter questions, "without computing", zero projections).

## 2. My solution

**Item 1.**
- a₁ = (3,1,−1) and a₂ = (9,t,−3). A^T A is singular exactly when the columns are dependent, i.e. N(A) ≠ Z (goal 1).
- Since a₁ ≠ 0, dependence means a₂ = c·a₁. The first component forces c = 3. The third gives −3 = 3·(−1), which holds. The second gives t = 3. So t = 3.
- For t = 3: a₁·a₁ = 11, a₁·a₂ = 27+3+3 = 33, a₂·a₂ = 81+9+9 = 99. So A^T A = [[11,33],[33,99]].
- A kernel vector: 3a₁ − a₂ = 0, so x = (3,−1) with Ax = 0. Check: A^T A x = (33−33, 99−99) = 0.
- Why Ax = 0 must follow: if A^T A x = 0, then 0 = x^T A^T A x = (Ax)^T(Ax) = ‖Ax‖². A vector of length 0 is the zero vector.
- Rank: N(A^T A) = N(A). For t = 3, A has rank 1, so dim N(A) = 2 − 1 = 1 and rank(A^T A) = 1. For t ≠ 3 the columns are independent, N(A) = Z, N(A^T A) = Z, and the rank is 2.
- t = 0: the columns are independent, so rank A = 2 = rank A^T.
  - Goal 1 applied to A^T gives N(AA^T) = N(A^T), of dimension 3 − 2 = 1.
  - So rank(AA^T) = 3 − 1 = 2. It is a 3×3 matrix of rank 2 and is not invertible.
- M (6×4) with independent columns: M^T M is 4×4, N(M^T M) = N(M) = Z, so the rank is 4 and M^T M is invertible.

**Item 2.**
- a^T b = 12 − 1 + 0 + 4 = 15 and a^T a = 16 + 1 + 0 + 4 = 21. So x̂ = 15/21 = 5/7.
- p = (5/7)(4,−1,0,2) = (20/7, −5/7, 0, 10/7).
- e = b − p = (1/7, 12/7, 1, 4/7).
- Check: a·e = 4/7 − 12/7 + 0 + 8/7 = 0.
- Column 2 of P = a₂a/(a^T a) = (−1/21)(4,−1,0,2) = (−4/21, 1/21, 0, −2/21).
- Rank 1: every column is a multiple of a, and column 2 is nonzero (a₂ = −1 ≠ 0). So the column space is the line through a, of dimension 1.
- Zero projection of (c,1,1,0): the numerator a^T v = 4c − 1 must vanish, so c = 1/4.
- P² = aa^T aa^T/(a^T a)² = a(a^T a)a^T/(a^T a)² = P.
- For −3a: (−3a)(−3a)^T/((−3a)^T(−3a)) = 9aa^T/(9a^T a) = P. The line is the same and c² cancels.

**Item 3.** Columns a₁ = (1,2,0,1) and a₂ = (0,1,1,1).
- A^T A = [[6,3],[3,3]], since a₁·a₁ = 6, a₁·a₂ = 2+1 = 3, a₂·a₂ = 3.
- A^T b = (2+8+0+2, 0+4+3+2) = (12, 9).
- Solve 6x₁ + 3x₂ = 12 and 3x₁ + 3x₂ = 9. Subtracting gives 3x₁ = 3, so x̂ = (1,2). Check: 6+6 = 12 and 3+6 = 9.
- Uniqueness: elimination leaves pivots 6 and 3 − 3/2 = 3/2, both nonzero. Equivalently, the columns are independent (neither is a multiple of the other, since a₁ has third entry 0 and a₂ has first entry 0), so A^T A is invertible and the solution is unique.
- p = a₁ + 2a₂ = (1,4,2,3) and e = b − p = (1,0,1,−1).
- Check: a₁·e = 1+0+0−1 = 0 and a₂·e = 0+0+1−1 = 0.
- Why e ∈ N(A^T): the normal equations say A^T(b − Ax̂) = 0, i.e. A^T e = 0. N(A^T) ⟂ C(A) (prior goal), or directly (Ax)^T e = x^T A^T e = 0 for every x.
- Zero projection of v = (c,0,1,−1):
  - a₁·v = c − 1 and a₂·v = 0 + 0 + 1 − 1 = 0.
  - p = 0 forces x̂ = 0 (independent columns), hence A^T v = A^T A x̂ = 0, so c = 1. Conversely, A^T v = 0 gives x̂ = 0.
  - So c = 1 and x̂ = (0,0).
- For b + 5(1,2,0,1) = b + 5a₁: the vector a₁ lies in C(A), and A^T a₁ = A^T A (1,0).
  - By linearity of the normal equations, x̂_new = (1,2) + (5,0) = (6,2). It is unique by invertibility.
  - p_new = p + 5a₁ = (6,14,2,8), which equals A(6,2) = 6a₁ + 2a₂.
  - e is unchanged: (7,14,3,7) − (6,14,2,8) = (1,0,1,−1).

**Item 4.** Columns a₁ = (2,1,0) and a₂ = (0,2,1).
- Formula: for independent columns A^T A is invertible (goal 1). The normal equations then give x̂ = (A^T A)^{-1}A^T b and p = Ax̂ = A(A^T A)^{-1}A^T b for every b. So P = A(A^T A)^{-1}A^T.
- It is defined because A here has independent columns, so A^T A is invertible.
- A^T A = [[5,2],[2,5]] (a₁·a₁ = 5, a₁·a₂ = 2, a₂·a₂ = 5), with determinant 21.
- The inverse is (1/21)[[5,−2],[−2,5]]. I verify it by multiplying: (1/21)[[25−4, 10−10],[−10+10, −4+25]] = I.
- A(A^T A)^{-1} = (1/21)·rows (10,−4), (1,8), (−2,5). Multiplying by A^T gives
  P = (1/21)[[20,2,−4],[2,17,8],[−4,8,5]]. This is symmetric.
- Cross-check by the normal direction: solving A^T w = 0 gives w = (1,−2,4), with w·a₁ = 0 and w·a₂ = 0. Then ww^T/w^T w = (1/21)[[1,−2,4],[−2,4,−8],[4,−8,16]], and I − that gives the same P.
- This is the same projection because C(A)^⊥ = N(A^T) is the line through w, and b splits uniquely as p + e with e on that line.
- Pv = v on C(A): v = Ay gives P v = A(A^T A)^{-1}(A^T A)y = Ay = v. For v ⟂ C(A): A^T v = 0, so P v = 0.
- I − P = (1/21)[[1,−2,4],[−2,4,−8],[4,−8,16]]. Its entries are 21 − 20, 21 − 17 and 21 − 5 on the diagonal, and the off-diagonal entries are the negatives of those in P.
- I − P projects onto N(A^T) = C(A)^⊥, the line through w. Column 1 is (1,−2,4)/21, so a basis is {(1,−2,4)}.
- P(c,3,1) = (c,3,1) iff (I − P)v = 0 iff w^T v = 0, i.e. c − 6 + 4 = 0, so c = 2. Check: (2,3,1) = a₁ + a₂.
- P(d,−6,12) = 0 iff v lies on the line through w. Then −6 = −2k gives k = 3, and 12 = 4·3 holds, so d = 3. Check with the first row of P: 20d − 12 − 48 = 0.

## 3. Gaps

1. **Task item 4, evaluating the formula (and the goal 4 example).** The route via (A^T A)^{-1} needs the inverse of a 2×2 matrix.
   - No listed goal teaches how to compute an inverse. The invertibility goal explicitly defers that to "the next goal", which is not in the prior knowledge.
   - The goal 4 example gives (A^T A)^{-1} and P without working.
   - Severity: **minor**. The task allows column-wise solving of the normal equations (elimination is available) and the normal-direction route. A candidate inverse can also be checked by multiplication.

2. **Task item 4, switching representation (via I − P = ww^T/w^T w).** The packet shows this only in one example. A general statement that the projection matrix onto a subspace is unique is not given, nor that I − P is therefore the line projection onto w.
   - Severity: **minor**. It follows from the unique decomposition b = p + e (orthogonal complement goal) and the line formula.

3. **Task item 4, "P v = 0 only if v ∈ N(A^T)" and "reading a basis of N(A^T) from I − P".** Goal 4 states both ("genau dann") without proof. The basis reading is only demonstrated on one example.
   - Severity: **minor**. A learner can derive A^T P = A^T, or use (I − P)v = v for Pv = 0, and the same argument shows C(I − P) = N(A^T).

4. **Task item 3, "x̂ = 0 iff the projection is zero" and "x̂ of a column of A is a unit vector".** Goal 3 states only the direction A^T b = 0 ⇒ x̂ = 0. The converse and the identification of x̂ for b ∈ C(A) are implicit in the parameter and shift examples.
   - Severity: **minor**.

I found no blocking gap. Every item can be solved with methods taught in the block or listed as prior knowledge.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 18 · Part B check

## 1. Comparison with the official solution

All four items agree with the official solution, and I found no error in the official solution or in the scoring steps:

- **Item 1.** Both give t = 3, A^TA = [[11,33],[33,99]], x = (3,−1), and the length argument. Both give rank 1 at t = 3 and rank 2 otherwise. For t = 0 both give rank 2 for AA^T (singular) via the A^T application. For M^TM both give 4×4, rank 4, invertible.
- **Item 2.**
  - x̂ = 5/7, p = (20,−5,0,10)/7, e = (1,12,7,4)/7, a·e = 0.
  - Column 2 of P is (−4,1,0,−2)/21, rank 1, c = 1/4, P² = P, and −3a gives the same P.
- **Item 3.**
  - A^TA = [[6,3],[3,3]], A^Tb = (12,9), x̂ = (1,2), p = (1,4,2,3), e = (1,0,1,−1).
  - Zero projection at c = 1 with x̂ = 0. Shift: x̂ = (6,2), p = (6,14,2,8), e unchanged.
- **Item 4.**
  - Official P = (1/21)[[20,2,−4],[2,17,8],[−4,8,5]], I−P = nn^T/21 with n = (1,−2,4), c = 2, d = 3.
  - I re-multiplied A(A^TA)^{-1}A^T, and also checked P = I − nn^T/21 and n ⟂ both columns. All of these agree.
  - Official second derivation (basis matrix N of the complement, P = I − N(N^TN)^{-1}N^T) is correct. It uses (V^⊥)^⊥ = V and goal 1.

I also re-verified the intermediate claims of my first answer: the pivot 3/2, the independence argument via entries 0 in position 3 and 1, A(A^TA)^{-1} = (1/21)·rows (10,−4),(1,8),(−2,5), the first-row check 20d − 60 = 0, and the shift reasoning. All are correct.

The rubric points sum to 4.75 + 4.75 + 5.5 + 5.0 = 20. The five declared ceilings are arithmetically right:

| Performance | Calculation | Ceiling |
|---|---|---|
| `gram-invertibility-and-rank` | 20 − 4.75 + 1.25 | 16.5 |
| `line-projection-and-error` | 20 − 3.5 + 0 | 16.5 |
| `column-space-projection-and-error` | 20 − 4.75 + 1.5 | 16.75 |
| `both-residual-checks` | 20 − 7 + 3.5 | 16.5 |
| `projection-matrix-derivation` | 20 − 4 + 0.75 | 16.75 |

## 2. Grade of my first solution

| Step | Points |
|---|---|
| `ata-backward` (ratio 3, third component checked, column criterion) | 1.5 |
| `ata-reason` (entries, kernel vector, length argument) | 0.5 |
| `ata-rank` (0.75 + 0.25 + 0.25) | 1.25 |
| `ata-wide` | 1.0 |
| `ata-sizes` | 0.5 |
| `line-hat` | 0.5 |
| `line-error` (1 + 1 + 1.5) | 3.5 |
| `line-matrix` | 0.25 |
| `line-backward` | 0.25 |
| `line-properties` (both reasons) | 0.25 |
| `plane-normal` (pivots 6 and 3/2 shown) | 1.25 |
| `plane-error` (1 + 0.5 + 1 + 1) | 3.5 |
| `plane-why` | 0.25 |
| `plane-backward` | 0.25 |
| `plane-shift` (via the normal equations) | 0.25 |
| `pmat-derive` (1.5 + 1 + 1.5; starts from the normal equations, which the task allows) | 4.0 |
| `pmat-build` | 0.25 |
| `pmat-action` | 0.25 |
| `pmat-complement` | 0.25 |
| `pmat-backward` | 0.25 |

Sums: item 1 = 4.75, item 2 = 4.75, item 3 = 5.5, item 4 = 5.0. **Total 20/20.** A learner who followed the path and worked this way passes.

## 3. Fair grading

**(a) Alternative methods.** Each probe below is a ledger against the full 20.

- **Performance 1 (`gram-invertibility-and-rank`).**
  - *Omission script.* It finds t = 3 and cites the column criterion, gives A^TA, x = (3,−1) and the length argument, and gives bare ranks and bare AA^T/M^TM answers.
    - `ata-backward` 1.5, `ata-reason` 0.5, `ata-rank` 0, `ata-wide` 0, `ata-sizes` 0.5 or 0, so the raw sum is 2.5 or 2.0.
    - The group cap of 1.25 applies, because the AA^T rank is not justified from the nullspaces.
    - Total 15.25 + 1.25 = **16.5**, which matches the declared ceiling and is below 17.
    - The cap alone reaches 1.25 through `ata-backward` (1.5 via the column criterion), so the ceiling holds however `ata-sizes` is read.
  - *Alternative.* Find x = (3,−1) with Ax = 0 first, read t = 3 off 3a₁ − a₂ = (0, 3−t, 0), and argue N(A) ≠ Z ⇒ N(A^TA) ≠ Z. This gets 1.5 + 0.5 + 1.25 + 1 + 0.5 = 4.75, so the total is 20.
  - *Slip.* a₂·a₂ written as 90: only the first 0.25 of `ata-reason` is lost, because no rank argument uses the entries. Total 19.75.
- **Performance 2 (`line-projection-and-error`).**
  - *Omission script.* It gives x̂ (0.5), column 2 and rank (0.25), c (0.25), and P² and −3a (0.25), but no p, e or check. `line-error` is 0 (a formula alone is capped at 0.25 and no criterion awards it). Total 16.5, or 16.75 if the permitted 0.25 is granted. Both fail.
  - *Different valid method.* Minimising ‖b − ca‖² is accepted for `line-hat`. Total 20.
  - *Slip.* Take a^Tb = 14. Then x̂ = 2/3, `line-hat` loses 0.5, and p, e (own values) and an honest check a·e = 1 ≠ 0 still earn 3.5. Total 19.5.
- **Performance 3 (`column-space-projection-and-error`).**
  - *Omission script.* It states x̂ = (1,2), verifies it with both column checks, and gives no uniqueness reason.
    - `plane-normal` gives 0.25 (the matrix products).
    - `plane-error` raw is 1 + 0.5 + 1 + 1 = 3.5, capped at 1.25 because the uniqueness reason is missing.
    - Total 20 − 4.75 + 1.5 = **16.75**, which matches the declared ceiling.
    - Without the checks but with uniqueness shown, the joint cap gives 1.25 on these steps, so 1.5 is the strongest partial.
  - *Alternative.* Find the coefficients by another route, check e on both columns, and argue independence from rows 1 and 3 of A (which are (1,0) and (0,1)). The rubric names this explicitly. `plane-normal` 1.25 + `plane-error` 3.5, total 20.
  - *Slip.* A^Tb entry 8 instead of 9. Then x̂ = (4/3,4/3), p = (4/3,4,4/3,8/3), e = (2/3,0,5/3,−2/3), with a₁·e = 0 and an honest a₂·e = 1.
    - `plane-normal` loses at most 0.5 and the check remains creditable.
    - `plane-shift` is graded on the own x̂. Total 19.5.
- **Performance 4 (`both-residual-checks`).**
  - *Omission script.* It gives bare p, e on the line (2, the cap without a check) and bare p, e on C(A) (1.5), with no checks. Joint cap 3.5. Total 20 − 7 + 3.5 = **16.5**, which matches the declared ceiling.
  - *Alternative.* Back-substitution into both normal equations with the link to e explained counts as an equivalent probe. Total 20.
  - *Slip.* A sign error in e₃ makes a₂·e = −2, shown honestly. `plane-error` loses 0.5. Total 19.5.
- **Performance 5 (`projection-matrix-derivation`).**
  - *Omission script.* It gives the bare formula, the normal equations (from item 3) and invertibility (from item 1) but no step "x̂ = (A^TA)^{-1}A^Tb, p = Ax̂ for every b". `pmat-derive` is capped at 0.75, and the other four steps give 1.0. Total **16.75**, which matches the declared ceiling.
  - *Alternative.* The complement-basis N route gets the full 4, total 20. A derivation only for the given n, or column-wise solving, is capped at 0.75 but earns `pmat-build`.
  - *Slip.* A sign slip in (A^TA)^{-1} costs 0.25 in `pmat-build`. The later steps are graded on the own P, so the total is 19.75.

Alternatives are credited wherever the task does not prescribe a method. The task prescribes the length argument, the nullspace route and the normal equations, and the rubric enforces exactly those.

**(b) Small errors cost little.** Every slip above is one failure propagated correctly, costing 0.25–0.5. The caps explicitly exempt "kleine Fehler bei erkennbarem Nachweis". A fabricated "check = 0" with no arithmetic would not be credited, which is correct.

**(c) Passing while omitting a performance.**
- No indispensable performance can be dropped and still pass; the ledgers above show 16.5–16.75 each.
- Every goal has a protecting performance:
  - goal 1 → performance 1;
  - goal 2 → performances 2 and 4;
  - goal 3 → performances 3 and 4;
  - goal 4 → performance 5.
- The steps outside any indispensable performance total 3.0 points. A script that skips the whole tail passes with about 17.5. The skipped parts are the concrete P, I−P, c and d of item 4, the matrix half of goal 2, and the backward questions.

## 4. Gaps again

My four earlier gaps shrink as follows.
- Gap 2 (uniqueness of the projection across representations) is covered. The rubric needs only "eindeutige Zerlegung", which the complement goal teaches.
- Gap 3 (Pv = 0 iff v ∈ N(A^T), and reading a basis off I−P) is covered. Goal 4 states the iff and shows the basis reading.
- Gap 4 (p = 0 ⇔ x̂ = 0) is covered by the goal 3 parameter example.

Gap 1 remains. The official item 4 and the goal 4 example give (A^TA)^{-1} = (1/21)[[5,−2],[−2,5]] and P with no taught way to compute an inverse; goal 1 explicitly defers inversion. The rubric accepts the column-wise and normal-direction routes, so the task can be walked.

Rubric vocabulary such as "Gram-Matrix" and "Linksinverse" is used only inside alternative routes and is not required.

## 5. Cards

All four cards are mathematically correct and agree with the path.
- Card 1 matches goal 1.
- Card 2 matches goal 3.
- Card 3 matches goal 4 and the line case of goal 2.
- Card 4 matches goal 2, including the zero-error case.

Part B does not name the origin goals of the cards, so a release condition cannot be checked. Card 3 combines goals 2 and 4, and every goal-4 release already has goal 2.

## Findings

- **listed (E)** · step `line-error` · Equivalence clauses make "concrete" ambiguous. They accept p = (5/7)a and e = b − (5/7)a unevaluated, and the number equation 15 = 21·(5/7) as the orthogonality check. The same step caps a script with "weder konkrete Projektion noch konkreter Fehler" at 0.25 (with a "Zahlengleichung" named explicitly). The performance title says "konkret berechnen", and its declared partial is 0 although the text permits up to 0.25. A script with unevaluated p and e plus a check that cannot expose an a^Tb slip gets 3.5 or ≤0.25, so 20 or 16.75, depending on reading. · Reason for the label: the step text names these forms as equivalent, so a careful grader follows it consistently, and both ceiling readings stay below 17.
- **listed (E)** · steps `plane-normal`, `plane-error` · Uniqueness is credited for "zwei Pivots", while the task says it may follow from the Rechenweg. A script that solves by subtracting equations (3x₁ = 3, then x₂) without the word "pivot" or an independence sentence could be graded either way. The swing is 3.25 points, from 20 to 16.75. · Reason for the label: the task text explicitly allows the Rechenweg, and the forced solution chain does show uniqueness, so a careful grader credits it.
- **listed (E)** · step `ata-sizes` and performance `gram-invertibility-and-rank` · It is not stated whether bare "4×4, rank 4, invertible" earns the 0.5. The 0.25 length credit, if written for a general x, already contains the core inclusion N(A^TA) ⊆ N(A). · Reason for the label: the group cap of 1.25 is reached through `ata-backward` alone, so the ceiling is 16.5 under either reading.
- **note** · general · Joint caps turn a one-point omission into a failing score:
  - AA^T rank justification missing: 16.5.
  - Uniqueness sentence missing (counted in both `plane-normal` and the `plane-error` cap): 16.75.
  - One column check or the line check missing: 16.5.
  - `pmat-derive` transition missing: 16.75.
  This matches the declared ceilings and is intended design, but it is steep. · Reason for the label: a design and weighting remark, not an error.
- **note** · general · Steps outside every indispensable performance total 3.0 points. Skipping the concrete P, I−P, c, d of item 4, the line-matrix part and the backward questions still passes with about 17.5. Goal 4's "use the properties" skill and goal 2's matrix half are not protected. In `plane-error` e carries 0.5, whereas in `line-error` it carries 1. · Reason for the label: this is distribution of points, with no wrong result for any script.
- **note** · task item 4 and goal 4 example · The 2×2 inverse is used without a taught method; alternatives exist in the task text. · Reason for the label: a path-support remark, because the task can be walked by the other routes.
- **note** · card 4 · The coefficient is written c, while the goal texts use x̂ for it and c for arbitrary line points. · Reason for the label: notation wish.
- **note** · card 3 · The origin goals are not named, so the release condition cannot be verified; the content is correct. · Reason for the label: missing metadata, not an error.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared both editions item by item. Every formula, number, sign and condition was checked directly against the other edition.

## Goals (text, worked examples, images, comics, lecture links)

- **Decide when A^T A is invertible.** The two editions are the same on all of these points:
  - The statements N(A^T A) = N(A), rank r, the condition n ≤ m, and AA^T invertible exactly for independent rows.
  - The worked example A with A^T A = [[5,1],[1,2]] and pivots 5 and 9/5.
  - B with B^T B = [[6,-12],[-12,24]]: rank 1, null vector (2,1).
  - The parameter case D with h = 0: kernel vector (2,−1), both ranks 1, otherwise rank 2, and DD^T never rank 3.
  - The comic matrix [[1,0],[1,2],[2,1]] with A^T A = [[6,4],[4,5]]. I recomputed it: 6, 4, 5.
  - The 5×3 matrix C with x = (1,1,−1), and the lecture segments.
- **Project a vector onto a line.** All of these agree:
  - The formulas, the rank-1 argument, P^T = P, P² = P and the c² cancellation.
  - The example with b = (1,3) and a = (3,1): x̂ = 3/5, p = (9/5, 3/5), e = (−4/5, 12/5), P = (1/10)[[9,3],[3,1]], null line through (1,−3).
  - The parameter h = 2.
  - The comic with a = (2,1) and b = (3,4): x̂ = 2, p = (4,2), e = (−1,2), P = (1/5)[[4,2],[2,1]].
  - The pilot with a = (1,2,2) and b = (1,2,0): 5/9.
  - The image values (1.8, 0.6) and (−0.8, 2.4).
- **Project onto a column space with the normal equations.** All of these agree:
  - The example matrix [[10,3],[3,2]] with A^T b = (17,4).
  - Elimination: 11/10 and −11/10.
  - x̂ = (2,−1), p = (2,5,−1), e = (3,−1,1).
  - The parameter h = 3.
  - The shift b − 2a₂, giving weights (2,−3), p = (2,3,−3) and e unchanged.
  - The Pythagoras argument.
  - The comic (A = [[1,0],[1,1],[0,1]], b = (3,0,0)) and the pilot v = (2,−2,2).
- **Build the projection matrix.** All of these agree:
  - P = A(A^T A)^{-1} A^T and the properties of P and I − P.
  - (A^T A)^{-1} = (1/11)[[2,−3],[−3,10]]; P and I − P with entries /11. I recomputed the diagonal entries (2, 10, 10 and 9, 1, 1).
  - The checks P(5,4,0) = (2,5,−1) and P(1,3,0) = (1,3,0).
  - h = 1 and k = 6.
  - The comic: P = (1/3)[[2,1,−1],[1,2,1],[−1,1,2]], and the pilot h = 1.
- **Prior-knowledge lists.** Both lists have 32 items with matching IDs. The "Builds directly on" lines match.

## Closing task

- **Item 1:** same t and same questions in both editions. Every sub-question is present in both: rank for t and for other t, AA^T at t = 0, and the 6×4 matrix M.
- **Item 2:** same vectors, same asks (x̂, p, e, second column of P, rank, c, P² = P, −3a).
- **Item 3:** same A and b, same eight asks, same shift vector 5(1,2,0,1).
- **Item 4:** same A, and the same c and d asks.
- **Slip and error rules:** the slip cost of 0.5 and the follow-through rule are identical. The rule for an explicit, maintained misconception is also identical. There is no time limit in either.
- **Practice links:** the same problem numbers, and the same note on Problem 34.

## Part B: model solution

- **Item 1:** t = 3, A^T A = [[11,33],[33,99]], x = (3,−1), ranks 1 and 2, AA^T rank 2 and singular, M^T M 4×4 rank 4. Identical.
- **Item 2:** x̂ = 5/7, p = (20,−5,0,10)/7, e = (1,12,7,4)/7, column 2 = (−4,1,0,−2)/21, c = 1/4. Identical.
- **Item 3:** A^T A = [[6,3],[3,3]], A^T b = (12,9), x̂ = (1,2), p = (1,4,2,3), e = (1,0,1,−1), c = 1, shifted x̂ = (6,2), p = (6,14,2,8). Identical.
- **Item 4:** P = (1/21)[[20,2,−4],[2,17,8],[−4,8,5]], I − P with entries /21, n = (1,−2,4) with n^T n = 21, c = 2, d = 3, and the alternative derivation. Identical.

## Part B: scoring rules and ceilings

The step points and splits are identical in both editions:

| Step | Points | Split | Checked |
|---|---|---|---|
| `ata-backward` | 1.5 | 0.25 + 1.25 | combined cap 1.25 identical |
| `ata-reason` | 0.5 | 0.25 + 0.25 | |
| `ata-rank` | 1.25 | 0.75 + 0.25 + 0.25 | |
| `ata-wide` | 1 | 0.75 + 0.25 | |
| `ata-sizes` | 0.5 | | |
| `line-hat` | 0.5 | | |
| `line-error` | 3.5 | 1 + 1 + 1.5 | caps 0.25, 2 and shared 3.5-of-7 identical |
| `plane-error` | 3.5 | 1 + 0.5 + 1 + 1 | caps 0.25, 1.5 and 1.25 identical |
| `plane-normal` | 1.25 | | cap 0.25 identical |
| `pmat-derive` | 4 | 1.5 + 1 + 1.5 | cap 0.75 identical |

- **Single-quarter steps:** `line-matrix`, `line-backward`, `line-properties`, `plane-why`, `plane-backward`, `plane-shift`, `pmat-build`, `pmat-action`, `pmat-complement` and `pmat-backward` are each 0.25 in both editions.
- **Total:** the steps sum to 4.75 + 4.75 + 5.5 + 5 = 20 in both editions. The pass mark is 17 in both.
- **Omitted performance:** the same steps carry the same partial points, and the same ceilings of 16.5, 16.5, 16.75, 16.5 and 16.75 apply. A learner who omits a performance is graded the same way in both editions.
- **Correct alternative:** the alternative routes are accepted identically (Gram formula, column-by-column, normal vector, basis matrix N).
- **Minor slip:** the 0.5 cap and the follow-through rule are identical.

## Cards

All four cards (invertibility, normal equations, P with its two properties, coefficient and projection vector with the residual test) are the same in both editions.

I found no divergence in content.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:3f88c87321cfafcd7985754832809af0ef2556d438dd13fabcfc5abff706e1bc`, priorKnowledgeSha256 `sha256:35cdf93cb73b015d853f27678068a8467fab6b10ed73b15e481a683061205c40`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
