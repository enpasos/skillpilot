# Reading of the path · Die vier Unterräume

| | |
|---|---|
| Block | Die vier Unterräume (`34250386-73cf-513e-951b-63228f1a5249`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:a4b1861ef18e1b7ed9797d6bce570afcfc40b9df3b6ef0209dad74b1c32ef6f5` |
| priorKnowledgeSha256 | `sha256:1bafafd91604a441eda2e26927d265d9b240abd2562b1ead68bba5efe6e4fa48` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 13, "Die vier Unterräume"

## 1. The path

**Big question.** One elimination should reveal all four subspaces. The block answers it in order: N(A) from the free variables, then the dimension count of all four spaces, then the row space from R, then the left nullspace from [A | I] → [R | E].

**Goal 1: Basis and dimension of N(A).**
- It teaches that the special solutions form a basis of N(A) and that dim N(A) = n − r.
- The argument is carried by the "1 in its own free variable, 0 in the others" reading, plus the "difference has all free variables 0, so back-substitution forces 0" step for spanning.
- The 3-column example (x₂ free, s = (3,1,0)) is concrete. The second example, with parameters s and t, shows the free coordinates of a null vector are its coefficients.
- The step from example to general method is explicit. The basis-change example (a = p+2q, b = p−q, recover q and p) is also explicit and supports the "second basis" demand.
- Afterwards the learner can find the special solutions, justify independence and spanning, state dim N(A), write a null vector from its free coordinates, and build alternative bases.
- Order: it fits well after "Dimension", "Basislösungen" and "Basis des Spaltenraums".

**Goal 2: The four subspaces and their dimensions.**
- It teaches names, ambient spaces (R^m or R^n) and the dimensions r, n−r, r, m−r.
- The row-space argument (invertible row operations, independent pivot rows) and the "A^T is n×m of rank r" step carry it.
- Two worked examples: the 4×3 rank-2 matrix, and the construction of a 2×3 matrix from a prescribed column space and nullspace.
- The generalisation is explicit for the dimension formulas. The construction is shown as one example only: the null vectors give column relations, one column is chosen, the others follow.
- Afterwards the learner can state the four dimensions, check the two sums, and do a simple reverse construction.
- Order: Goal 1 is needed for n−r. The row-space argument is self-contained, so using it before Goal 3 is fine. Goal 3 later repeats part of it, which is slightly redundant but harmless.

**Goal 3: Row-space basis from R.**
- It teaches that the nonzero rows of R form a basis of C(Aᵀ), with the weights read at the pivot columns.
- It also teaches that C(R) ≠ C(A) in general, and that equal rows imply dependent columns.
- Examples: the 4×3 matrix reduced to R, with row 4 reconstructed from the pivot entries. The (0,t,−8,3) example shows the pivot-reading method and a second basis.
- The method is explicit: "coefficients = own entries in the pivot columns".
- Afterwards the learner can read off a basis, express any row of A in it, and test membership with a parameter.
- Order: it helps that the row-space dimension is already known from Goal 2.

**Goal 4: Left nullspace.**
- It teaches that y in N(Aᵀ) means yᵀA = 0ᵀ, and that E from [A | I] → [R | E] gives the basis through the rows next to zero rows of R.
- The solvability condition yᵀb = 0, necessary and sufficient via Rx = Eb, is also taught.
- Examples: the 4×3 matrix with a full E, and the 3×2 matrix with the swap and the sign change.
- The general method is made explicit, including both directions of solvability. The independence of E's rows is asserted ("E is a product of invertible steps") without the short derivation.
- Afterwards the learner can compute E, read a basis, state the conditions on b, and explain "left".
- Order: it correctly comes last, using Gauß-Jordan, the elimination matrices and the general solution from the prior blocks.

## 2. My solution of the closing task

**Task 1.**
- Elimination: R₂ − 2R₁ gives (0,3,−3,9). R₃ is already (0,3,−3,9), so R₃ − R₂ gives 0.
- U = [[1,−1,3,−4],[0,3,−3,9],[0,0,0,0]]. The pivots are 1 and 3 in columns 1 and 2, so r = 2. The free variables are x₃ and x₄.
- Special solutions:
  - x₃=1, x₄=0: row 2 gives x₂=1, row 1 gives x₁=−2, so s₁=(−2,1,1,0).
  - x₃=0, x₄=1: row 2 gives x₂=−3, row 1 gives x₁=1, so s₂=(1,−3,0,1).
- Check by multiplying: As₁ = (−2−1+3, −4+1+3, 3−3) = 0 and As₂ = (1+3−4, 2−3+1, −9+9) = 0.
- Independence: s₁ has (x₃,x₄)=(1,0) and s₂ has (0,1). In αs₁+βs₂ the free coordinates are α and β, so the combination is 0 only for α=β=0.
- Spanning: for v in N(A), v − x₃s₁ − x₄s₂ is in N(A) with free coordinates 0. Back-substitution forces the pivot coordinates to 0, so v = x₃s₁ + x₄s₂.
- dim N(A) = n − r = 4 − 2 = 2. There are two free variables, so two special solutions, and r + (n−r) = 4.
- Second basis: a = s₁+s₂ = (−1,−2,1,1) and b = s₁−s₂ = (−3,4,1,−1). Neither is a multiple of s₁ or s₂, and neither is a multiple of the other.
  - Both lie in N(A), being combinations of null vectors.
  - Two independent vectors in a 2-dimensional space form a basis.
  - Equivalently, a+b = 2s₁ and a−b = 2s₂, so s₁ and s₂ are recovered.
- (c,d,2,−1): the free coordinates are x₃=2, x₄=−1, so the vector is 2s₁ − s₂ = (−4−1, 2+3, 2, −1) = (−5,5,2,−1). Hence c = −5 and d = 5.
  - Check by direct substitution into the equations: c−d+6+4=0 gives c−d=−10, and 2c+d+6−1=0 gives 2c+d=−5. So c=−5 and d=5, and row 3 gives 15−6−9=0.
- In the basis {s₁,s₂}: (−5,5,2,−1) = 2s₁ − s₂.
- In the basis {a,b}: αa+βb with α+β=2 and α−β=−1 gives α=1/2 and β=3/2. Check: ½(−1,−2,1,1)+3/2(−3,4,1,−1) = (−5,5,2,−1).

**Task 2.**
- The four spaces and their dimensions:
  - C(A) lies in R³ and has dim r = 2.
  - N(A) lies in R⁴ and has dim n−r = 2.
  - C(Aᵀ), the row space, lies in R⁴ and has dim r = 2.
  - N(Aᵀ), the left nullspace, lies in R³ and has dim m−r = 1.
- Sums: in R⁴, 2+2=4. In R³, 2+1=3.
- Basis of C(A) from the original columns: the pivot columns 1 and 2 of A, namely (1,2,0) and (−1,1,3).
  - They are independent because neither is a multiple of the other.
  - They span: col₃ = 2col₁ − col₂ = (3,3,−3), and col₄ = −col₁+3col₂ = (−4,1,9). This follows from the special solutions s₁ and s₂.
  - The columns of R are not used, since C(R) ≠ C(A).
- M is 5×8 with dim N = 4, so r = 8−4 = 4.
  - C(M) lies in R⁵ with dim 4.
  - C(Mᵀ) lies in R⁸ with dim 4.
  - N(Mᵀ) lies in R⁵ with dim 5−4 = 1.
- An invertible 4×4 matrix has r=4. So dim C(A)=4, dim N(A)=0, dim C(Aᵀ)=4, dim N(Aᵀ)=0.

**Task 3.**
- Dividing U's row 2 by 3 gives (0,1,−1,3). Adding it to row 1 gives (1,0,2,−1).
- R = [[1,0,2,−1],[0,1,−1,3],[0,0,0,0]].
- Row-space basis: (1,0,2,−1) and (0,1,−1,3).
- The row space is preserved because every row operation replaces a row by a combination of rows and can be undone. So A and R have the same row space.
- Row 2 of A is (2,1,3,1). The weights are its entries in pivot columns 1 and 2, namely 2 and 1.
  - Check: 2(1,0,2,−1) + 1(0,1,−1,3) = (2,1,3,1).
  - Since z₁ = row₁(R)·x and z₂ = row₂(R)·x, we get b₂ = 2z₁ + z₂ = 2x₁+x₂+3x₃+x₄.
- The row (2,t,5,−5) must lie in the row space. The pivot columns force the coefficients 2 and t, so the row is 2r₁+t r₂ = (2, t, 4−t, −2+3t).
  - Column 3 needs 4−t = 5, so t=−1. Column 4 needs −2+3t = −5, so t=−1. Both agree.
  - Only t = −1 works. The combination is 2z₁ − z₂ (plus any multiple of z₃, since z₃ ≡ 0).
  - Check: 2z₁−z₂ = 2x₁−x₂+5x₃−5x₄.
- The sets of measurement triples are not equal.
  - C(R) = {z : z₃ = 0}, since every R-output has third entry 0.
  - Column 2 of A, (−1,1,3), lies in C(A) (it is A e₂) but has third entry 3 ≠ 0, so it is not in C(R).
  - Both spaces are 2-dimensional, but they are different planes.

**Task 4.**
- [A | I] eliminated:
  - R₂−2R₁ gives (0,3,−3,9 | −2,1,0).
  - R₃−R₂ gives (0,0,0,0 | 2,−1,1).
  - R₂/3 gives (0,1,−1,3 | −2/3,1/3,0).
  - R₁+R₂ gives (1,0,2,−1 | 1/3,1/3,0).
- E = [[1/3,1/3,0],[−2/3,1/3,0],[2,−1,1]].
- Check of row 1 of EA = R: ⅓(1,−1,3,−4) + ⅓(2,1,3,1) = (1,0,2,−1). Row 3: 2(1,−1,3,−4) − (2,1,3,1) + (0,3,−3,9) = 0.
- Basis of N(Aᵀ): y = (2,−1,1), the row of E next to the single zero row of R.
- Why it captures everything: m−r = 1 zero row gives exactly one row of E, and it is nonzero. dim N(Aᵀ) = m−r = 1, so one nonzero vector in a 1-dimensional space is a basis.
- 2·row₁ − row₂ + row₃ = (2,−2,6,−8) − (2,1,3,1) + (0,3,−3,9) = (0,0,0,0). Equivalently Aᵀy = 0: the four column dot products with y are 0, 0, 0, 0.
- It is called "left" because Aᵀy = 0 transposes to yᵀA = 0ᵀ, with yᵀ multiplying A from the left.
- The triples from the original device are those with 2b₁ − b₂ + b₃ = 0.
  - Necessity: if Ax=b, then yᵀAx = 0 = yᵀb.
  - Sufficiency: the same steps turn Ax=b into Rx=Eb. The row of Eb next to the zero row of R is 2b₁−b₂+b₃, which is 0 by assumption. So the system is consistent.
  - A solution: set the free variables to 0, giving x₁ = (b₁+b₂)/3 and x₂ = (−2b₁+b₂)/3.
  - Example: b = (−1,1,3) satisfies the condition, and x = (0,1,0,0) solves it.
- A violating b is (0,0,1), since 2·0−0+1 = 1 ≠ 0.
- Coefficient 6 at row 1: the combination is 6·row₁ − 3·row₂ + 3·row₃ = 0.
  - Check: (6,−6,18,−24) − (6,3,9,3) + (0,9,−9,27) = 0.
  - There is only one because N(Aᵀ) is 1-dimensional. Every zero-row combination is a multiple of (2,−1,1), and first entry 6 fixes the factor 3.

**Task 5.**
- Let u=(3,0,1) and v=(0,2,−1). The null vectors n₁=(1,−1,1,0) and n₂=(2,0,0,1) require c₁−c₂+c₃ = 0 and 2c₁+c₄ = 0.
- Choose c₁=u and c₂=v. Then c₃ = v−u = (−3,2,−2) and c₄ = −2u = (−6,0,−2).
- A = [[3,0,−3,−6],[0,2,2,0],[1,−1,−2,−2]].
- Checks:
  - An₁: row 1 gives 3−0−3 = 0, row 2 gives 0−2+2 = 0, row 3 gives 1+1−2 = 0.
  - An₂: row 1 gives 6−6 = 0, row 2 gives 0, row 3 gives 2−2 = 0.
  - Column space: all four columns lie in span{u,v}. u and v are independent, so r=2 and C(A) is exactly the plane.
- Nullspace: dim N(A) = 4−2 = 2. n₁ and n₂ are independent, since n₁ has second entry −1 and n₂ has 0, so they are not multiples. They are two independent vectors in a 2-dimensional space, so they form a basis and there are no other null vectors.
- A 4×3 matrix: a plane as column space means r=2. Then dim N = n−r = 3−2 = 1, not 2. Equivalently r + dim N = 2+2 = 4 ≠ 3 = n. So no such matrix exists.

## 3. Gaps

I found no blocking gaps. The items below are minor.

1. **Task 3, the b₂ question.** The step from "row 2 of A = 2r₁ + 1r₂" to "b₂ = 2z₁ + z₂" is not spelled out in Goal 3.
   - It needs a combination of rows to give the same combination of the row-dot-products with x.
   - This follows from "A x via rows" and general dot-product arithmetic.
   - Minor.
2. **Task 3, the t question.** Goal 3's worked example asks "(0,t,−8,3) in the row space?". The task asks about a fixed combination of z₁, z₂, z₃ that equals 2x₁+tx₂+5x₃−5x₄ for every input.
   - The translation "equal for all x ⇔ equal as coefficient rows" (test with unit vectors) is not taught.
   - The arbitrary coefficient of the always-zero z₃ is not discussed.
   - Minor.
3. **Task 5, the construction.** The only construction model in Goal 2 has one free column, and a rank-1 target.
   - Here two columns are chosen freely, they must be independent and span the plane, and the other two follow from the relations.
   - The path does not say which columns can be chosen freely or that the choices must be independent.
   - It does give the null-vector-to-column-relation translation and the dimension check.
   - Minor.
4. **Goal 4, independence of E's rows.** Goal 4 asserts that the m−r rows of E next to zero rows are independent "because E is a product of invertible steps".
   - The step "invertible ⇒ rows independent" is not explicit in the prior goals.
   - It does not affect this task, since m−r = 1 and the single row is nonzero.
   - Minor and outside the task.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 13 · Die vier Unterräume (part B)

## 1. Comparison with the official solution

I checked every number of the official solution and of the first answer independently. The checks cover U, s₁ and s₂, the vector (−5, 5, 2, −1), R, E, y = (2, −1, 1), the matrix of task 5, and the worked examples in the goal texts.

| Item | First answer | Official | Verdict |
|---|---|---|---|
| 1: U, s₁ = (−2,1,1,0), s₂ = (1,−3,0,1), dim 2 | same | same | both correct |
| 1: second basis | s₁ ± s₂, (c,d) = (−5,5), ½a + 3⁄2b | same | both correct |
| 2: spaces, dims, M (r = 4), invertible 4×4 | same | same | both correct |
| 3: R, weights (2,1), t = −1 and 2z₁ − z₂, column 2 as witness | same | same | both correct |
| 4: E, y, condition 2b₁ − b₂ + b₃ = 0, coefficients (6,−3,3) | same | same | both correct |
| 5: matrix, refusal of the 4×3 case | same | same | both correct |

- I found no mathematical error in the official solution, and every scoring step fits the task text.
- The first answer's intermediate claims are all correct. These include col₃ = 2col₁ − col₂, col₄ = −col₁ + 3col₂, and Aᵀy = 0 column by column. They also include the explicit solution x₁ = (b₁+b₂)/3, x₂ = (−2b₁+b₂)/3 and its example b = (−1,1,3).
- The step values sum to 4.0 + 4.0 + 3.75 + 4.25 + 4.0 = 20.0.
- The five ceilings are each 20 − (steps of the performance) + partial = 16.75, and the P3 sample arithmetic (3.50 → 0.50 → 16.75; 16.50 with all three parts missing) is right.

## 2. My grade (first solution, step by step)

- **Nullspace steps:** `null-basis` 2.5 (0.5 + 0.5 from my own U, 0.75 independence, 0.75 spanning), `null-dimension` 0.25, `null-other` 0.75, `null-backward` 0.25, `null-construct` 0.25. Sum 4.0.
- **Four-subspaces steps:** `four-spaces` 1, `four-colbasis` 0.25, `four-dimensions` 1.25, `four-backward` 1, `four-invertible` 0.25, `four-refuse` 0.25. Sum 4.0.
- **Row-space steps:** `row-reduce` 1.5, `row-same` 0.25 (both justifications are present), `row-combination` 1.75, `row-backward` 0.25 (both entries checked). Sum 3.75.
- **Left-nullspace steps:** `left-e` 0.25, `left-basis` 3.75 (row next to the zero row, yᵀA = 0, nonzero plus dim m − r = 1), `left-rows` 0.25. Sum 4.25.
- **Condition step:** `left-condition` 4.0 (necessity, sufficiency via Rx = Eb, violating b = (0,0,1)).

Total 4.0 + 4.0 + 3.75 + 4.25 + 4.0 = **20.0/20**, and no cap is triggered. A learner who followed the path and worked this way passes.

## 3. Fair grading

### (a) Alternative correct methods

- **Special solutions read from R** (N = [−F; I]) count as "aus einer eigenen Stufenform". **A different E**, another valid column pair, a sufficiency proof by explicit solution or by dimensions, and an equal-row-space argument via invertible E in task 4 are all accepted ("Nachweise an jeder Stelle").
- **Spanning via independence plus dimension** gets 0, and **N(Aᵀ) by transposed elimination** gets at most 0.5. Both lose points only where the task expressly demands the other route: "an den freien Koordinaten", "aus deinem vollständigen E". I treat neither as a defect.
- **Weights for row 2 found by solving** get 0. The task says "zeige, wie du die Gewichte an den Pivotspalten abliest", so this is expressly required.
- **Ambiguous case:** a script that shows U and gives verified special solutions without displayed back-substitution is read differently by the "Herleitung" cap and the "Prüfung durch Einsetzen" clause (finding 1).

### (b) Small errors and omissions

Slips cost little because the cap triggers only on omissions, not slips. Each ledger starts from full credit elsewhere.

- **P1, slip x₁ = −3 − 4 = −7 in s₂** gives s₂ = (−7,−3,0,1). The step `null-basis` loses the s₂ credit, 0.5 (2.5 → 2.0). The free-coordinate proofs are unaffected. `null-other` is graded with own vectors (0.75). `null-backward` is graded with own c = 3 (0.25). Total 20 − 0.5 = **19.5**. This is one propagated failure.
- **P2, dim N(Aᵀ) written "2" while m − r is present** loses 0.25 in `four-dimensions` and 0.25 for the sums (2 + 2 ≠ 3). The cap is not triggered. Total **19.5**.
- **P3, R₁ = (1,0,2,1) (last entry slipped)** gives `row-reduce` 1.5 − 0.5 = 1.0. `row-combination` stays 1.75 because the weights (2,1) are still read. `row-backward` gives 2r₁ + t r₂ = (2, t, 4 − t, 2 + 3t), so 4 − t = 5 gives t = −1 but 2 + 3t = −1 ≠ −5. It earns 0.25 only with the stated contradiction. Total 20 − 0.5 = **19.5**, or 19.25 without the statement.
- **P4, slip in the non-critical E row (1⁄3 → 1⁄2)** gives `left-e` 0 (−0.25) and `left-basis` 3.75. Total **19.75**.
- **P5, transcription slip "2b₁ − b₂ − b₃ = 0" with correct y** loses 0.5 in `left-condition` (3.5). (1,0,0) still violates it. Total **19.5**.

### (c) Omission of a performance

- **P1, `nullspace-basis`.** Script: bare s₁ and s₂ checked by multiplication, n − r in task 2, second basis, c and d, and the construction. Ledger: `null-basis` 0.25 + 0.25 = 0.5, `null-dimension` 0.25, `null-other` 0.75, `null-backward` 0.25, `null-construct` 0.25. The uncapped sum is 2.0, capped to 0.75. Total 16.0 + 0.75 = **16.75**, equal to the declared ceiling and 0.25 below the pass mark. The evidence cited (dim 2 plus independence) does not establish the free-coordinate core.
- **P2, `four-subspaces`.** Script: dimensions justified only elsewhere (n − r in task 1, two rows in task 3, m − r in task 4), no ambient-space statements for A, everything else perfect. Ledger: `four-spaces` 0, `four-colbasis` 0.25, `four-dimensions` 4 × 0.25 = 1.0 (no sums), `four-backward` 1, `four-invertible` 0.25, `four-refuse` 0.25. The sum is 2.75, capped to 0.75. Total **16.75**. The rule "Länge eines Beispielvektors allein belegt keine Zuordnung" blocks the transfer.
- **P3, `row-space-from-r`.** Three scripts:
  - Missing the row-space justification: 1.5 + 0 + 1.75 + 0.25 = 3.5, capped to 0.5, so 16.25 + 0.5 = **16.75**. `row-same` is 0 even if the column comparison is present, because it needs both.
  - Missing the pivot-reading for row 2 (solved instead, but read at the pivots for t): 1.5 + 0.25 + 0 + 0.25 = 2.0, capped to 0.5, so **16.75**. The t-item shows the method, but the task expressly asks for row 2.
  - All three parts missing: only `row-backward` 0.25, so **16.50**.
- **P4, `left-nullspace-from-e`.** Script: complete E with one row of EA = R checked (`left-e` 0.25), but y found by transposed elimination with dim 1 shown (`left-basis` 0.5, direction justified "auf anderem Weg"). Ledger: 0.25 + 0.5 = 0.75, plus 16.0 (`left-rows` 0.25 and `left-condition` 4 are among the others), giving **16.75**, so the declared 0.75 is reachable. With no E at all the maximum is 16.5. The statement that completeness can come from task 2 is consistent with the P2 cap, because a script lacking dim N(Aᵀ) everywhere is capped twice.
- **P5, `left-nullspace-condition`.** Script: condition 2b₁ − b₂ + b₃ = 0 with necessity proved, violating b = (1,0,0), and no sufficiency. Ledger on the reading that 0.75 is the step total: 0.75 + 16.0 = **16.75**. With no derivation, only 0.25 + 0.25 = 0.5, giving 16.5. Cited necessity does not establish sufficiency.

**Conclusions on pass and coverage:**
- No script can pass without an indispensable performance. All five ceilings are attainable and below 17.
- Every goal has a failing omission: Goal 1 by P1, Goal 2 by P2, Goal 3 by P3, Goal 4 by P4 and P5.
- The performances are disjoint, so no double counting arises.

## 4. Gaps again

Part B uses nothing outside the path except one derivable step: "equal for all x ⇔ equal coefficient rows" (unit-vector test) in task 3. My first-answer gaps 1 to 4 stand. All are minor, and I rate none blocking.

## 5. Cards

- **Card 1** is correct and consistent with goals 1 and 2.
- **Card 2** is correct and consistent with goal 4.
- **Card 3** is correct but slightly weaker than goal 3's argument (finding 15).
- **Release condition:** card 1 draws on goals 1 and 2 and should appear only once both are available. No release data is given, so I cannot verify this.

## Findings

- **listed (E)** · step `null-basis` (cap sentence) · "Herleitung der Basislösungen" versus "bloße Prüfung durch Einsetzen je 0,25" is not defined. A script with its own U and verified s₁, s₂ but no displayed back-substitution is capped at 16.75 if "Herleitung" means shown elimination or back-substitution, and scores about 19.5 if the verified values count · Reason for the label: the task says "Schreib deinen Rechenweg auf" and "bestimme die Basislösungen", so a careful grader treats missing derivation as missing, and the 0.25 clause is just the capped residual.
- **listed (E)** · step `left-condition` · the branch "für mindestens eine bewiesene Richtung 0,75 Punkte" does not say whether the violating b adds 0.25. A script with necessity, the condition and (1,0,0) but no sufficiency scores 16.75 if 0.75 is the step total, but 17.0 and a pass if the 0.25 for the violating b is added · Reason for the label: the parallel branch "3,75" is plainly a step total and the declared ceiling 16.75 assumes it, so a careful grader reads 0.75 as the total.
- **listed (E)** · step `left-basis` · "Ebenso zählt die direkte Herleitung aller Lösungen. Sie ersetzt nicht das Ablesen" can be read as either "counts as completeness only" or "counts fully". A script with no E and a direct Aᵀy = 0 solution gets 0.5 or up to 3.75 · Reason for the label: the task expressly says "Lies aus deinem eigenen vollständigen E … ab", and the partial rule "0,5 … auch auf anderem Weg" settles it.
- **listed (E)** · step `left-rows` · three asks (check relation plus "left" explanation, coefficient 6, and uniqueness) share 0.25 with no partial rule. A script missing only the (6,−3,3) part gets 0 or 0.25 · Reason for the label: the difference is 0.25 and cannot move any script across the pass mark, since the ceilings already assume full credit elsewhere.
- **listed (E)** · step `null-construct` · "die fünf Schritte aus Aufgabe 1 und der Konstruktion in Aufgabe 5" could be read as five or six steps, but the performance lists exactly five including the construction · Reason for the label: no sixth step exists, so every reading gives the same set and the same cap.
- **note** · general · caps of 3.25 points hang on 0.25-weighted sentences. Examples are the justification of one dimension (`null-dimension`, `four-dimensions`), the row-space justification in `row-same`, and a single missing ambient-space assignment. One omitted sentence fails an otherwise perfect script, and `row-same` bundles two asks so that half gives 0 · Reason for the label: this is a distribution-of-points choice, and the ceilings and omission ledgers are arithmetically correct.
- **note** · step `row-combination` · the asked "Wie erhältst du aus z den Messwert b₂?" has no separate demand ("belegt bereits"). A script with the weights but no or a wrong b₂ formula gets 1.75. The link "rows of R times x give z, so the same weights apply to z" is not spelled out in goal 3 (my gap 1) · Reason for the label: the point is carried by the weights, and the link follows from matrix-vector multiplication that is already taught.
- **note** · step `null-basis` · U, asked in task 1, has no stand-alone point; it is credited only through "aus einer eigenen Stufenform" and through `row-reduce` "aus dem eigenen U" · Reason for the label: the elimination is indirectly rewarded, so no asked result is left without credit.
- **note** · step `null-construct` · the only construction (task 5) is worth 0.25, and 0.25 more sits in `four-refuse`. Omitting task 5 entirely passes at 19.5 · Reason for the label: construction appears in goal 2 only as a worked example, and goal 2's stated skill is carried by task 2.
- **note** · step `row-same` · goal 3's contrast "C(R) ≠ C(A)" carries 0.25, plus 0.25 in `four-colbasis`. A learner who believes C(R) = C(A) can still pass at about 19.5 · Reason for the label: goal 3's skill is reading the row-space basis, and the contrast is supporting teaching.
- **note** · task 3, t-question · the step "equal for all x ⇔ equal coefficient rows" (unit-vector test) and the free weight of z₃ are not taught (my gap 2) · Reason for the label: derivable from Ax by columns and associativity, both of which are prior knowledge.
- **note** · task 5 · goal 2 models only a rank-1 construction with one free column, and task 5 needs two free independent columns plus two determined ones (my gap 3) · Reason for the label: the null-vector-to-column-relation translation and the dimension check are taught, so the path is walkable.
- **note** · goal "Eine Basis des linken Nullraums bestimmen" · the independence of E's rows is asserted ("Produkt invertierbarer Schritte") without the short derivation (my gap 4) · Reason for the label: with m − r = 1 the task needs only one nonzero row.
- **note** · general · by the convention "kleiner Fehler … Folgeschritte", a slipped y (for example (−2,−1,1)) with a failed Probe still earns `left-condition` 4 with its own wrong condition. Ledger: `left-e` 0, `left-basis` 3.25, `left-rows` 0, `left-condition` 4, total 19.0 · Reason for the label: this follows the course's declared convention and the learner's own check exposes the slip, so it is a policy consequence and not a rubric error.
- **note** · card 3 · "eigene Pivotspalte … dadurch unabhängig" omits that the other rows have 0 there, which is the goal text's actual reason · Reason for the label: true in R and a wording issue only.
- **note** · general (cards) · there is no card for goal 1 (basis and dimension of N(A)) or for the [A | I] → [R | E] method, and no release data is shown for card 1, which needs goals 1 and 2 · Reason for the label: the three cards are correct, and the coverage and release timing cannot be verified from the material given.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (nullspace basis and dimension).**
- The independence and spanning arguments agree, as do dim N(A) = n − r and r + (n − r) = n.
- Worked example: x₁−3x₂+2x₃=0 and x₃=0 give s=(3,1,0), and (−6,−2,0) = −2s, which checks in both editions.
- Second example: (2s−t, s, −3t, t) = s(2,1,0,0) + t(−1,0,−3,1) in both. a=p+2q and b=p−q give a−b=3q in both.
- Goal image and comic: U=[[1,2,0,−3],[0,0,1,4]] gives s₁=(−2,1,0,0) and s₂=(3,0,−4,1), and the 5×3 rank-3 answer gives dim 0 with an empty basis. Both agree.
- Lecture links are identical.

**Goal 2 (four subspaces).**
- Spaces and dimensions agree: r, n−r, r, m−r, with C(A) and N(Aᵀ) in Rᵐ and C(Aᵀ) and N(A) in Rⁿ.
- The 4×3, r=2 example gives 2, 1, 2, 2 and sums 3 and 4 in both.
- Construction: the conditions −2c₁+c₂=0 and c₁+c₃=0 give columns u, 2u, −u and rank 1 in both. The question about R² as image yields the same rank-2 contradiction in both.
- Comic: the 3×5 rank-2 case gives 2+3=5 and 2+1=3. The 6×4 rank-3 case gives 3, 1, 3, 3 with sums 4 and 6. Both agree.
- Image and lecture links are identical.

**Goal 3 (row space from R).**
- Reasoning and the "C(R) ≠ C(A)" caveat agree.
- R=[[1,−3,0],[0,0,1],0,0], and row 4 is −1·r₁ − r₂ in both. The 3×3 matrix with rows (1,4,2),(1,4,2),(3,0,5) has rank 2 in both.
- a=(0,1,−2,0), b=(0,0,0,1): −2t=−8 gives t=4, and the basis (a+b, b) gives weights 4 and −1. Both agree.
- Comic: A=[[1,2,5],[2,5,13],[3,7,18]] gives R with rows (1,0,−1) and (0,1,3), and row 3 = 3r₁+7r₂. Both agree.

**Goal 4 (left nullspace).**
- Meaning of y, the [A I]→[R E] method, E=A⁻¹ for invertible A, and the condition Σyᵢbᵢ=0 agree.
- E (4×4) is the same, with rows (4,−2,1,0) and (3,−1,0,1). I verified they annihilate A's rows in both. The conditions 4b₁−2b₂+b₃=0 and 3b₁−b₂+b₄=0 match.
- Sufficiency paragraph and the rows (1,0),(2,0),(1,1) example match. Left-nullspace row (−2,1,0) or (2,−1,0), condition b₂=2b₁, and solution x₁=b₁, x₂=b₃−b₁ are the same.
- Comic: E=[[5,−2,0],[−2,1,0],[−1,−1,1]] and y=(−1,−1,1). Both agree.

**Prior knowledge.** Both lists have the same 30 goals. I compared every numeric example in the 30 full texts and found no difference. This covers the nullspace, pivots-and-rank, special-solutions, reduce-to-R and complete-solution examples, as well as the Gauss–Jordan inverses and the parameter examples (h, s, t, a).

**Closing task.**
- Matrix A, items 1–5, every numeric parameter and the grading paragraph are identical.
- The small-slip cap is 0.5 points per step in both, and follow-through rules are equal.
- The practice links, problem numbers and notes match.

**Scoring rules.**
- The step values sum to 20 in both editions: 4.0 (nullspace) + 4.0 (four spaces) + 3.75 (row space) + 8.25 (left nullspace). The pass mark is 17 in both.
- Partial-credit ceilings:
  - null-basis: 0.5 per vector, 0.25 if checked only by substitution, 0.75 per free-coordinate argument, and a cap of 0.75 for the group.
  - four-spaces: 0.75 for three correct assignments, and a cap of 0.75 for the group.
  - row group: cap 0.5.
  - left-basis: 0.75 / 0.5 / 0.25 tiers.
  - left-condition: 4, 3.75, 0.75, 0.25+0.25. Both editions agree.
- The numerical consequences also agree: 16.75 for every performance ceiling (20−4+0.75, 20−3.75+0.5, and so on). The worked example 1.50+0+1.75+0.25=3.50, with 0.50 added to 16.25, and the 16.50 case for all three row-space parts missing both match.
- Omitted performance, alternative correct path and minor slip are graded identically, including the rule that spanning inferred from dimension alone earns 0 for the second argument.

**Performances.** The five performances list the same steps and goals, with partial points 0.75, 0.75, 0.5, 0.75 and 0.75.

**Cards (3).** Dimensions, the meaning of y (yᵀA=0ᵀ), and "all nonzero rows of R, because row operations preserve the row space and each has its own pivot column" agree.

**Model solution numbers.**
- s₁=(−2,1,1,0), s₂=(1,−3,0,1), second basis (−1,−2,1,1) and (−3,4,1,−1), (c,d)=(−5,5), and the check vector all agree.
- R, the weights (2,1), t=−1 with 4−t=5 and −2+3t=−5, and the triple (−1,1,3) agree.
- E with rows (⅓,⅓,0), (−⅔,⅓,0), (2,−1,1), y=(2,−1,1), the violating b=(1,0,0), and the weights (6,−3,3) agree.
- The 3×4 construction matrix agrees, and so does the 4×3 refusal.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:a4b1861ef18e1b7ed9797d6bce570afcfc40b9df3b6ef0209dad74b1c32ef6f5`, priorKnowledgeSha256 `sha256:e570136a8abbd1996c959d2e722f0d86f2155e2d658fa5af588f3d5920a98d91`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
