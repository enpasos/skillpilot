# Reading of the path · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`37b3558d-5f18-5e77-bdbd-1c9c0693b69f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:58fc320e291b87e40faef781c0075a2fdb57a2d435efc7766f5086b0776be214` |
| priorKnowledgeSha256 | `sha256:5b44942bad16112c6c81898c9f176bb200d4bbb27fa736e0a27cc801d683f9be` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of block 16 (Teil I verbinden)

## 1. The path

**Big question.** What can be said about a matrix without knowing or computing it completely? Goal 1 answers "from solutions back to the matrix". Goal 2 answers "from factors to the nullspace and solutions". Goal 3 answers "from general reasoning to a verdict on statements about all matrices".

**Goal 1: reconstruct a matrix from the complete solution of Ax = b.**
- **Teaches.** The differences from the base point x_p form exactly N(A). Redundant direction vectors are removed to get a basis, which gives k = dim N(A) and r = n − k. Reading Ax as a combination of columns turns each null direction into a column relation and x_p into "combination = b". The goal also says which columns are fixed. Column Ae_j is fixed iff e_j lies in span{x_p, null directions}. Otherwise the remaining columns are free, subject to independence together with b.
- **Carrying example.** b = (2,6,−4) with a two-parameter solution set gives a rank-1 matrix. The text then discusses:
  - the one-direction variant with rank 2 (a column choice outside the line through b);
  - the R⁴ example with a redundant third direction;
  - the three candidate matrices A, B, F, where F is excluded because e₃ would enter the nullspace.
- **Afterwards the learner can** reconstruct determined columns, decide which columns are free, test whether a candidate matrix gives exactly the prescribed solution set, and detect a redundant direction.
- **Example to general method.** The general method is stated in prose before the example (x_p, kernel basis, column reading, extension of the basis). The example then instantiates it. The step is explicit, though the paragraph is dense.

**Goal 2: solve through an invertible factor without multiplying out.**
- **Teaches.** For B = CD with C square and invertible, N(CD) = N(D), and Bx = b is solved by Cc = b followed by Dx = c. Forward substitution applies for lower-triangular C. Invertibility means all diagonal entries are nonzero. A zero row of D gives a condition on c and hence on b. Block row operations are invertible factors.
- **Carrying example.** A 3×3 C and a D in reduced form give c = (2,1,0), then x_p and the nullspace line. The general-b substitution gives the solvability equation. The block factor turns diag-like [[D,0],[−2D,D]] into diag(D,D).
- **Afterwards the learner can** do every sub-step of the task's second item.
- **Example to general method.** Explicit: both directions of N(CD) = N(D) are proved, and general-b substitution is shown.
- **Weak points.** Sufficiency of the condition is not argued separately. The block factor is shown only in lower-left form.

**Goal 3: judge a statement with a proof or a counterexample.**
- **Teaches.**
  - A "for all" claim needs an argument covering every case.
  - One counterexample refutes a claim.
  - A counterexample must satisfy the hypotheses and violate the conclusion.
  - "No matrix of this kind exists" is a "for all" statement, often settled by dimension counting.
- **Carrying examples.** One proof (invertible A maps a basis to a basis) and one counterexample (N(AB) ≠ N(BA)).
- **Afterwards the learner can** present a judgement in the right form.
- **Example to general method.** The criteria are explicit. No worked method is given for constructing existence examples or families, only the hint "small matrices with many zeros".

**Order.** The order helps. Goals 1 and 2 supply the tools (the x − x_p ∈ N(A) fact, column reading, N(CD) = N(D), block factors), and goal 3 asks for judgement afterwards. Goal 3 comes last, which is right because the closing task's true/false items use the earlier facts.

## 2. My solution

### Item 1

**Matrix A.** With x_p = (−1,2,0), n₁ = (2,−1,0), n₂ = (0,1,−2) and b = (6,−3,9), the columns of A are c₁, c₂, c₃.
- A n₁ = 0 gives 2c₁ − c₂ = 0, so c₂ = 2c₁.
- A n₂ = 0 gives c₂ − 2c₃ = 0, so c₃ = c₂/2 = c₁.
- A x_p = b gives −c₁ + 2c₂ = 3c₁ = b, so c₁ = (2,−1,3), c₂ = (4,−2,6), c₃ = (2,−1,3).

$$A=\begin{bmatrix}2&4&2\\-1&-2&-1\\3&6&3\end{bmatrix}$$

**Check.**
- A x_p = −(2,−1,3) + 2(4,−2,6) = (6,−3,9) ✓.
- A n₁ = 2c₁ − c₂ = 0 ✓.
- A n₂ = c₂ − 2c₃ = 0 ✓.
- A(x_p + c n₁ + d n₂) = b ✓.

**Why N(A) lies in the plane of n₁ and n₂.**
- All columns are multiples of (2,−1,3) ≠ 0, so r = 1 and dim N(A) = 3 − 1 = 2.
- n₁ and n₂ are independent: in αn₁ + βn₂ = 0 the first coordinate gives α = 0 and the third gives β = 0.
- Two independent vectors in the 2-dimensional space N(A) form a basis of it. So N(A) = span{n₁, n₂}.
- Hence the solution set is exactly x_p + N(A), the given one.

**Matrix B.** The solution set is (−1,2,0) + c(2,−1,0).
- Direction (2,−1,0) gives 2b₁ − b₂ = 0, so b₂ = 2b₁.
- x_p gives −b₁ + 2b₂ = 3b₁ = b, so b₁ = (2,−1,3) and b₂ = (4,−2,6).
- Columns 1 and 2 are fixed. Column 3 is not fixed: e₃ is not in span{x_p, n₁}, which is the e₁e₂-plane.

**Two choices of the third column.**
- v = (1,0,0): B₁ = [[2,4,1],[−1,−2,0],[3,6,0]].
- v = (0,1,0): B₂ = [[2,4,0],[−1,−2,1],[3,6,0]].

**Check for both.**
- B x_p = −b₁ + 2b₂ + 0·v = b ✓.
- B(2,−1,0) = 2b₁ − b₂ = 0 ✓.
- Neither v is a multiple of (2,−1,3), so b₁ and v are independent. C(B) = span{b₁, v} has r = 2 and dim N(B) = 1.
- (2,−1,0) ≠ 0 is in N(B), so N(B) is exactly its multiples. The solution set is x_p + N(B), exactly the given line.
- Common argument, direct form: B(x₁,x₂,x₃) = (x₁ + 2x₂)b₁ + x₃v. By independence this is 0 iff x₃ = 0 and x₁ = −2x₂.

**Allowed third columns.** Exactly those v not a multiple of (2,−1,3), i.e. not on the line through b. This includes v = 0, which is excluded.

**Excluded choice.** If v = t(2,−1,3), then B(t,0,−1) = t b₁ − v = 0. This vector has third coordinate −1, so it is not on the line. Then r = 1, dim N(B) = 2, and the solution set is a plane, larger than prescribed. For t = 0 this is (0,0,1).

### Item 2

**Nullspace of B.**
- C is lower triangular with diagonal entries 2, 1, 1, all nonzero (pivots), so C is invertible.
- Bx = 0 ⇔ C(Dx) = 0 ⇔ Dx = 0 (multiply by C⁻¹, and conversely by C). So N(B) = N(D).
- D is already in reduced form. Its pivot columns are 1 and 4, and its free columns are 2 and 3.
  - x₂ = 1, x₃ = 0 gives x₁ = −3: s₁ = (−3,1,0,0).
  - x₂ = 0, x₃ = 1 gives x₁ = 2: s₂ = (2,0,1,0).
  - Both have x₄ = 0.
- Check: D s₁ = −3 + 3 = 0 and D s₂ = 2 − 2 = 0.
- N(B) = {s·s₁ + t·s₂}.

**Solve Bx = (6,−4,11).**
- Cc = b: 2c₁ = 6 gives c₁ = 3. Then −3 + c₂ = −4 gives c₂ = −1. Then 9 + 2 + c₃ = 11 gives c₃ = 0.
- Dx = (3,−1,0): the zero row needs c₃ = 0 ✓. Row 2 gives x₄ = −1. Row 1 with free variables 0 gives x₁ = 3.
- General solution: (3,0,0,−1) + s(−3,1,0,0) + t(2,0,1,0).
- Check: D x_p = (3,−1,0) and C(3,−1,0) = (6,−4,11) ✓.

**General b.** Forward substitution gives:
- c₁ = b₁/2
- c₂ = b₂ + b₁/2
- c₃ = b₃ − 3c₁ + 2c₂ = b₃ + 2b₂ − b₁/2

So Dx must equal c = (b₁/2, b₂ + b₁/2, b₃ + 2b₂ − b₁/2).

**Solvability.** The condition is c₃ = 0, i.e. −b₁ + 4b₂ + 2b₃ = 0.
- Necessary: Bx = b ⇔ Dx = c, and the third row of D is zero, so the third entry of Dx is 0 and must equal c₃.
- Sufficient: if c₃ = 0, then x = (c₁,0,0,c₂) gives Dx = (c₁, c₂, 0) = c.
- Check with b = (6,−4,11): −6 − 16 + 22 = 0 ✓.

**Violating b.** Take b = (0,0,1), which gives c = (0,0,1). Dx = c would need 0 = 1 in row 3, so there is no solution. The condition gives 2 ≠ 0, consistent.

(Privately I multiplied out B = CD to check that the left-nullspace vector (−1,4,2) kills all columns. It does. The answer above does not rely on this.)

**Block part.** A is 2×3, M is 4×6, and the blocks of F are 2×2.
- F = [[I,−I],[0,I]].
- FM = [[I·A − I·0, I·A − I·A],[0·A + I·0, 0·A + I·A]] = [[A,0],[0,A]] ✓.
- F is invertible: F⁻¹ = [[I,I],[0,I]], and F·F⁻¹ = [[I, I − I],[0, I]] = I. It adds block row 2 to block row 1 and undoes the subtraction.
- Same nullspace: FMx = 0 ⇔ Mx = 0, by multiplying with F⁻¹ or F. This is the principle N(CD) = N(D) with M = F⁻¹·diag(A,A).

**Special solution of A.**
- Row 1 − 2·row 2 gives (0,0,−3). Hence R = [[1,−3,0],[0,0,1]], with pivot columns 1 and 3 and free variable x₂.
- Setting x₂ = 1, x₃ = 0 gives x₁ = 3, so s = (3,1,0).
- Check: A s = (6 − 6 + 0, 3 − 3 + 0) = (0,0) ✓. r = 2 and dim N(A) = 1.

**Special solutions of M.**
- diag(A,A)(x;y) = (Ax; Ay), so N is the set of pairs with Ax = 0 and Ay = 0.
- Basis: (3,1,0,0,0,0) and (0,0,0,3,1,0).
- Check: M(s;0) = (As; 0) = 0 and M(0;s) = (As; As) = 0 ✓.
- Dimension count: r = 4 and 6 − 4 = 2 ✓.

### Item 3

**(a) True.** Let x₁ ≠ x₂ be solutions. Then v = x₁ − x₂ ≠ 0 and Av = 0, so v ∈ N(A). N(A) is a subspace, so tv ∈ N(A) for all real t. The vectors x₁ + tv are all solutions, and they are pairwise distinct because v ≠ 0. There are infinitely many. The fact used is that the solution set is x_p + N(A) with N(A) a subspace.

**(b) False.**
- A = [[1,0],[0,0]], B = [[0,1],[0,0]]. Both C(A) and C(B) are the multiples of e₁ in R².
- Take b = (1,0) and x = (1,0). Then Ax = (1,0) = b, but Bx = (0,0) ≠ b.
- Hypotheses hold (both 2×2, same column space). The conclusion fails, since the solution sets differ.

**(c) True.**
- A is 5×4. For a connected graph, N(A) = span{(1,1,1,1)} (graph goal) and r = 3.
- AB = 0 means A·(column j of B) = 0 for each j (column-wise product). So every column of B is a multiple of 𝟙 = (1,1,1,1), i.e. B = 𝟙wᵀ with w ∈ R³.
- All columns are multiples of one vector, so C(B) has dimension ≤ 1 and r ≤ 1 (r = 0 for B = 0).
- The set {B : AB = 0} contains 0 and is closed under sums and scalar multiples, so it is a subspace.
- Basis: the three matrices 𝟙e_jᵀ, j = 1,2,3. Each B = Σ w_j 𝟙e_jᵀ, and w is read off from the first row, which gives independence. So dim = 3 (in the 12-dimensional space of 4×3 matrices).

**(d) True (no such matrix).** If C(A) = N(A), both lie in R³ and have equal dimension. Then r = 3 − r, so 2r = 3, which has no integer solution.

**(e) False.**
- A = [[0,0,1,0],[0,0,0,1],[0,0,0,0],[0,0,0,0]].
- Ax = (x₃, x₄, 0, 0). The columns are 0, 0, e₁, e₂, so C(A) = span{e₁, e₂}.
- Ax = 0 ⇔ x₃ = x₄ = 0, so N(A) = span{e₁, e₂}.
- Hypothesis and conclusion check: C(A) = N(A), contradicting the statement.

**Which n.**
- C(A) = N(A) forces r = n − r, so n = 2r. Odd n is impossible, as in (d).
- For n = 2k, use A = [[0, I_k],[0, 0]] with k×k blocks.
- Ax = (x_{k+1..2k}, 0). Its columns are k zero columns and e₁..e_k, so C(A) = span{e₁..e_k}.
- Ax = 0 ⇔ x_{k+1..2k} = 0, so N(A) = span{e₁..e_k}.
- Answer: exactly the even n.

**Alternative methods.** I used only taught methods: column reading and the factor argument. The natural alternative for item 1, reducing to R and reading the matrix back, is not what I used.

## 3. Gaps

No blocking gap found. Minor points:

1. **Item 2, factor F.**
   - Assumed: choosing a block factor that subtracts block row 2 from block row 1, i.e. an upper-right block factor with −I.
   - Goal 2 shows only the lower-left form [[I,0],[2I,I]]. The learner must transfer it to a different position and sign.
   - The invertibility argument (undo the operation) is analogous.
   - Also, N(M) = N(FM) via F⁻¹ is not literally a B = CD statement with D arbitrary. A learner must see M = F⁻¹·diag(A,A), or argue directly.
   - Severity: minor.

2. **Item 2, nullspace of diag(A,A) exactly equals pairs of nullspace vectors.**
   - Goal 2 says only that the nullspace "enthält … eine Kopie". The "genau" follows from block multiplication.
   - Severity: minor.

3. **Item 2, sufficiency of the solvability condition.**
   - Goal 2 shows the zero-row condition and the example but does not argue separately that c₃ = 0 suffices.
   - The learner can solve Dx = c in reduced form via the general-solution goal.
   - Severity: minor.

4. **Item 3, existence examples and families.** The path gives no worked method for constructing a counterexample to "no such matrix" (e) or the family for even n. The learner must combine goal 1's backward construction with block notation. The block-notation tool exists in goal 2 and the prior-knowledge matrix-multiplication goal. Severity: minor.

5. **Item 3 (b).** Goal 3 does not state that equal column spaces say nothing about equality of nullspaces and solution sets. This follows from solutions = x_p + N(A) and the hint to use small matrices with zeros. Severity: minor.

6. **Item 3 (c).** This needs N(A) = span(𝟙) for an arbitrary connected graph and the dimension of a space of matrices. Both are covered by the closing-task-only goals (graph incidence, matrix space), so this is not a gap. The count "5 edges" is not needed.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of block 16 (Teil I verbinden), part B

## 1. Comparison with the official solution

I checked every item of the official solution, and my first answer agrees with it mathematically.

- **Item 1.** The relations are c₂=2c₁ and c₃=c₁, and 3c₁=b gives c₁=(2,−1,3). The matrix A is the same. The official solution has the same fixed columns 1 and 2 and the same free column 3. The allowed third columns are those off the line ⟨(2,−1,3)⟩. The excluded ones are the multiples k(2,−1,3), including 0, and give the extra null vector (k,0,−1).
- **Item 2.**
  - C is lower triangular with pivots 2, 1, 1.
  - The basis solutions are (−3,1,0,0) and (2,0,1,0).
  - c=(3,−1,0), and the solution is (3,0,0,−1)+p·s₁+q·s₂.
  - The general vector is (b₁/2, b₂+b₁/2, b₃+2b₂−b₁/2), and the condition is −b₁+4b₂+2b₃=0.
  - F=[[I,−I],[0,I]] is unique, because M has full row rank 4. A different F is therefore impossible.
  - s=(3,1,0), and M has basis solutions (s,0) and (0,s).
  - I also checked, off-script, that y=(−1,4,2) gives yᵀC=(0,0,2).
- **Item 3.**
  - (a) is true, (b) false, (c) true, (d) true, (e) false, and n is exactly the even numbers.
  - My counterexamples differ from the official ones: for (b), [[1,0],[0,0]] against [[0,1],[0,0]] instead of I against 2I; for (e), a nilpotent-type matrix instead of block diag([[2,−4],[1,−2]]).
  - Both are correct and valid.

I found no mathematical error in the official solution, the scoring steps or the task text. The goal-card examples (the A from b=(2,6,−4), the c=(2,1,0) computation, the (AB, BA) counterexample) also check out. The arithmetic of the 20 points is also correct: the steps sum to exactly 20.

Two slips in my first answer, both harmless:
- "For t=0 this is (0,0,1)" should read (0,0,−1). The null-space claim is unaffected.
- The sentence "This includes v=0, which is excluded" is garbled. It means that the multiples of (2,−1,3) include 0.

## 2. My grade

| Step | Earned | Step | Earned |
|---|---|---|---|
| rebuild-relations | 0.5 | factor-general | 0.25 |
| rebuild-columns | 1.25 | factor-condition (0.25+3+0.25) | 3.5 |
| rebuild-check (0.75+0.75) | 1.5 | factor-block | 0.25 |
| rebuild-fixed | 0.25 | factor-block-special | 0.25 |
| rebuild-choose (0.25+0.25+3+0.25) | 3.75 | judge-two | 0.25 |
| rebuild-forbidden | 0.25* | judge-column (1.5+1.25) | 2.75 |
| factor-reason | 0.25 | judge-product | 0.75 |
| factor-special | 0.25 | judge-three | 0.25 |
| factor-substitute | 0.25 | judge-four (1.5+1.25) | 2.75 |
| factor-complete | 0.5 | judge-even | 0.25 |

**Total: 20/20 under the rubric.**

- \* The sign slip could cost at most 0.25, which would give 19.75.
- The remark that I privately multiplied out B is neutral. factor-substitute says a product check earns nothing but also devalues nothing.
- A learner who followed the path and worked as I did would pass.

## 3. Fair grading

### Per-performance probes

Every omission script below has everything else correct, with correct bare answers where the core is missing.

| Performance | Omission script | Ledger | Total | Declared ceiling |
|---|---|---|---|---|
| `admissible-b` | B₁ and B₂ with the probes Bx_p=b and Bu=0, and the excluded columns proved, but no argument that N(B) has no further vector | rebuild-choose 0.25+0.25=0.5 (−3.25); rebuild-forbidden 0.25 kept, since its text says the set alone does not show exactness | 16.75 | 16.75 ✓ |
| `general-condition` | c(b) derived (factor-general 0.25), only necessity proved (factor-condition 0.25) | vector plus condition capped at 0.5, so −3.25 | 16.75 | 16.75 ✓ |
| | Same, with no general vector at all | factor-general 0, factor-condition 0.25 (checked contradiction) | 16.5 | below the ceiling, so the ceiling is a true upper bound |
| `solution-through-factors` | factor-reason, special, c=(3,−1,0), c(b) and a contradiction check, but no x_p or family | 5×0.25=1.25 against 5.0 | 16.25 | 16.25 ✓ |
| `checked-counterexamples` | (e) complete 1.5; (b) column spaces only 0.75; (c) complete 0.75 | 3.0 against 6.25 | 16.75 | 16.75 ✓ |
| | Bare verdict for (b) | judge-column 0 and judge-four 1.5 | 16.0 | below the ceiling |
| `block-transfer` | F stated, FM checked, kernel argued "because F is invertible", but no reason for the invertibility (see reading 1 below) | the three steps capped at 0.75, so −3.25 | 16.75 | 16.75 ✓ |
| | No F, but a direct kernel proof | block-special 0.25 + condition 0.5 | 16.75 | 16.75 ✓ |
| `incidence-proof` | (b) and (e) complete 1.5 each, (c) with rank bound only | (b),(c),(e) capped at 3.0 | 16.75 | 16.75 ✓ |

- All six declared maxima are attainable and below 17.
- For the 16.75 case of `admissible-b`, the cited evidence is the probes plus the proof for the excluded columns. That evidence does not prove the exact line for the admissible columns. The core is therefore still missing.
- For `checked-counterexamples`, the complete counterexample in (e) is a different case from a missing one in (b). The performance is defined as both, so a missing (b) is correctly an omission.

### (a) Alternative methods

- **Credited.**
  - A different pair of third columns, such as e₃ and (1,1,1).
  - Direct solving via Bx=(x₁+2x₂)c₁+x₃v.
  - A family proof.
  - Forward substitution, C⁻¹ or a dimension argument for the condition.
  - Other valid counterexamples, including 1×1 matrices for (b).
  - "Three free columns on the line N(A)" for (c).
  - A direct proof of the kernel of M without F, which still earns factor-block-special.
- **Possibly penalized.** Item 1 solved row by row, with equations a·n₁=0, a·n₂=0 and a·x_p=bᵢ. This is the column relations written componentwise. rebuild-columns demands derivation "from the relations" and gives a bare formula zero. A strict grader could deny 1.75 points (see finding 4).
- **Not a case of lost credit.** The task expressly requires "mit dem Rang … und der linearen Unabhängigkeit". An R-route for the proof that N(A) is the plane is therefore not a fair alternative.

### (b) Small slips

| Slip | Ledger | Total |
|---|---|---|
| c₁=(2,−1,4) instead of (2,−1,3), everything else consistent with the own c₁ | rebuild-columns 1.25−0.5=0.75; follow-ons full | 19.5 |
| Sign slip in the probe I(1,−3) for (b), conclusion unchanged | judge-column 2.75−0.5 | 19.5 |
| Slip in the c₂ sign of the general vector, own condition derived correctly | factor-general 0 (−0.25) | 19.75 |
| 2c₁=6 → c₁=2, so c₃≠0, and the candidate stops at "unlösbar" | see finding 2 | 16.0–16.25 (fail) |
| Same slip, but the conditional family is still derived | factor-substitute −0.25 | 19.75 |

### (c) Pass without an indispensable performance?

- No. Each of the six named performances caps the total at 16.75 or lower.
- Every goal has one:
  - Goal 1: `admissible-b`.
  - Goal 2: `general-condition`, `solution-through-factors` and `block-transfer`.
  - Goal 3: `checked-counterexamples` and `incidence-proof`.
- Passing is possible without these:
  - the true-statement proofs (a) and (d), at 0.25 each;
  - the "which n" question, at 0.25;
  - the derivation of A from the column relations. A bare correct A plus checks gives 20−(0.5+1.25+0.25)=18.0.

## 4. Gaps again

Part B changes the first gap list in these ways:
- **Gap 2 (exact block kernel).** Now closed: the prior goal on block multiplication covers it.
- **Gap 3 (sufficiency of the condition).** The rubric prices it at 3 points, but the prior general-solution goal supplies the argument (set the free variables to 0, solve for the pivots), so the learner can do it.
- **Gap 1 (block factor).** Still open: the rubric needs F with −I in the upper-right position, while goal 2 shows only the lower-left form [[I,0],[2I,I]].
- **Gap 4 (existence examples).** Still open.
- **Gap 5 (column space versus solution set).** Still open.
- **Optional rubric route.** The accepted "kernel argument for the map B↦AB" is untaught. It is optional and used nowhere in the model solution.
- **Closing-task-only goals.** They are used only in (c), as permitted.
- **Order of teaching.** No earlier goal depends on a later one.

## 5. Cards

All five cards are correct and consistent with the goal texts:
- The r=1 criterion is stated as n−r+1=n, which matches goal 1.
- N(CD)=N(D) is stated correctly.
- The two-step solving method is stated correctly.
- The true/false criteria are stated correctly.

No shared card with additional-goal requirements exists. No card covers the block-row factor or the dimension-counting argument (r=n−r), although both are tested.

## Findings

- **note** · general (`factor-condition`, `block-transfer`) · The 3-point proof of the solvability condition for C and D is made contingent on the block part (cap 0.75) and on writing the concrete x_p. A missing one-line x_p or one sentence on the invertibility of F therefore costs 3.25–3.75 points and fails. The declared ceilings are arithmetically correct, but `block-transfer` lists factor-condition as a carrying step although that step shows no block work. · Reason for the label: it is explicit, documented and arithmetically consistent, so it concerns the distribution of points rather than a wrong result.
- **note** · `factor-complete`, `factor-condition` · A single arithmetic slip that makes c₃≠0, followed by "unlösbar", costs about 4 points (16.0–16.25, fail). The rubric treats this as a skipped computation, not a small error. · Reason for the label: intended and stated in the text; a careful candidate would notice that the task presupposes a solution.
- **listed (E)** · `factor-block` / cap sentence · "Fehlt die geprüfte umkehrbare Umformung" can be read in two ways for a script that gives F, checks FM, and asserts invertibility without a reason. Reading 1, matching factor-block's three components, caps it at 16.75. Reading 2 deducts only factor-block, giving 19.75. · Reason for the label: the wording of factor-block ("ohne einen der drei Bestandteile null") and the performance text ("Umkehrbarkeit begründen") settle it as reading 1, so a careful grader reaches the intended result.
- **listed (E)** · `rebuild-columns` · A script that solves row by row, or from AP=[b,0,0] without naming column relations, sits between "bare formula = 0" and "counts if the relations are used". · Reason for the label: the componentwise equations are the column relations, and "deutlich sein" lets a careful grader credit them, so no wrong result is forced.
- **listed (E)** · `factor-substitute` versus the task's "Multipliziere nicht aus" · The task forbids multiplying out, but the rubric tolerates an extra product check without devaluing the factor-based derivation. · Reason for the label: the rubric sentence is explicit, so no grader is misled.
- **note** · general (weights) · The proofs for the true statements (a) and (d) and the "which n" question carry only 0.25 each. The bare-but-correct derivation of A is likewise cheap: a bare A bypasses the relation-reading method at 18.0 (pass) while the method is "expressly required". · Reason for the label: a matter of weighting; the required method is correctly worth 0 when bare, and goal 1 is protected by `admissible-b`.
- **note** · goal "Über einen invertierbaren Faktor lösen…" · It shows only the lower-left block factor with +2I. The task needs the upper-right −I form, and sufficiency of the condition is not argued in the goal text. · Reason for the label: both transfers are small and are supported by the prior goals on blocks and general solutions.
- **note** · goal "Eine Aussage über Matrizen … beurteilen" · It gives no worked pattern for building a counterexample to "no such matrix exists" in (e), for the even-n family, or for the fact that equal column spaces say nothing about equal solution sets in (b). · Reason for the label: the four-subspaces prior goal and the hint about small matrices make these reachable.
- **note** · general (first answer) · A sign slip ((0,0,1) for (0,0,−1)) and a garbled sentence on v=0 in my item 1. At most 0.25 under rebuild-forbidden. · Reason for the label: a presentation slip with no mathematical effect.
- **note** · cards · No card covers the block-row factor or the r=n−r counting argument. · Reason for the label: all five cards are correct and the omissions are only a wish for coverage.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (rebuild a matrix).**
- Both editions give the same claims: the nullspace is the set of differences from x_p, k independent directions give r = n−k, and r = 1 fixes all columns.
- Both give the same worked example, b = (2,6,−4), with c₁ = c₂, c₃ = −3c₂ and −2c₂ = b. I recomputed c₂ = (−1,−3,2). The matrix has columns (−1,−3,2), (−1,−3,2), (3,9,−6) in both editions.
- Both give the same variant with only one direction (c₂ = c₁, c₃ = b−c₁), the same R⁴ redundant-direction example with maps A, B, F, and the same image and lecture segments.

**Goal 2 (invertible factor).**
- The N(CD) = N(D) argument, the lower-triangular pivot criterion and the block factors [[I,0],[±2I,I]] agree.
- C, D and b are identical. I recomputed c = (2,1,0), x_p = (2,1,0), special solution (−4,1,1), general c = (b₁, b₂−2b₁, b₃+3b₂−6b₁) and condition −6b₁+3b₂+b₃ = 0. Both editions give the same results.
- The block special solutions agree: (−4,1,1,0,0,0) and (0,0,0,−4,1,1).

**Goal 3 (judge statements).**
- The true example (A invertible, A·basis is a basis) and the false N(AB) = N(BA) example are the same.
- I recomputed AB = [[7,0],[0,0]], BA = [[3,12],[1,4]] and the check vector (0,1) → (0,0) versus (12,4). Both editions agree.

**Prior knowledge.**
- The 34 listed goals and the 3 task-only goals have the same ids.
- I checked every worked example in the full texts:
  - elimination: multiplier 2, row exchange, −3z = −3;
  - LU: L, U, E₃₁ = −7;
  - inverse of a product: [[1/2,−3],[0,1]] versus [[1/2,−3/2],[0,1]];
  - planes P and Q: intersection (1,−5,−3), sum (2,2,2);
  - rank with parameter h: h = 6;
  - R, F, N and the 4×3 matrix of rank 2;
  - the incidence graph with six edges, and the grounded 3-edge example with (2+t, t, −1+t).
- All values, signs and negations agree. The task-only incidence text, including the either-direction traversal rule, matches.

**Closing task.**
- Task 1 (b, x_p, directions), task 2 (C, D, b = (6,−4,11), A, M, F) and task 3 (a)–(e) plus the final question agree in meaning and data.
- (c) has four nodes and five edges, B is 4×3, rank ≤ 1 and dimension 3 in both editions.
- The task-level scoring paragraph agrees, including the 0.5 slip cap and the maintained-error rule.

**Part B solution and scoring.**
- Solutions 1–3 agree in every number: A, B₁, B₂, s₁, s₂, c = (3,−1,0), x_p = (3,0,0,−1), condition −b₁+4b₂+2b₃ = 0, F = [[I,−I],[0,I]], s = (3,1,0), the 4×4 example for (e), and the n even construction.
- Step points are identical in both editions, and the 20 points reconcile in both: 7.5 for goal 1, 5.5 for the factor steps, and 7.0 for the judging steps with judge-four.
- Partial-credit ceilings checked, same in both editions:
  - rebuild-choose: 0.25+0.25 = 0.5 without the proof; 0.5 for one matrix fully checked; 3.5 with a family; 3.75 with two matrices.
  - factor-condition: 0.25 without the three results; 0.25+3+0.25 = 3.5.
  - factor-complete cap: 1.25, or 1 without the concrete vector.
  - factor-block cap: 0.75.
  - judge cap: 2.25 and 1.5; judge-product cap: 3.
- Indispensable performances, same in both editions:
  - admissible-b: 20−3.75+0.5 = 16.75.
  - general-condition: 20−3.75+0.5 = 16.75.
  - solution-through-factors: 20−5+1.25 = 16.25.
  - checked-counterexamples: 20−5.5+2.25 = 16.75.
  - block-transfer: 20−4+0.75 = 16.75.
  - incidence-proof: 20−6.25+3 = 16.75.
- The pass mark is 17 in both editions.
- Omitted performance, correct alternative and minor-slip treatment (follow-through, 0.5 cap at the source, expansion of the 4×6 matrix not counting, "stopping at inconsistent" skipping the solve) are the same in both.

**Cards (5).** All five match in meaning. The only wording difference is "must not enlarge the kernel" versus "must preserve the specified nullspace", which is the same condition.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:58fc320e291b87e40faef781c0075a2fdb57a2d435efc7766f5086b0776be214`, priorKnowledgeSha256 `sha256:97638db2e12e874e2c2a203630c7f081fff57069c1a60954106e73093126cf90`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
