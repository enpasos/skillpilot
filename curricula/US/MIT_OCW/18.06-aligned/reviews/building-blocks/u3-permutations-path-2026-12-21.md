# Reading of the path · Transponierte, Permutationen und Symmetrie

| | |
|---|---|
| Block | Transponierte, Permutationen und Symmetrie (`502ed605-a898-56e5-9f81-c4e0222622d4`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:f0b18d9d5163be576e4ad87d4052d645de1c8f54563443c0211d738f5208fa5d` |
| priorKnowledgeSha256 | `sha256:7c529a6b85b1cd59b2294202e030b096c8b31608f67c6679491695f8ee261a9d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 7: Transponierte, Permutationen und Symmetrie

## 1. The path

**Big question → Goal 1 (transposes of products and inverses).**
- **Teaches:** the definition (A^T)_ij = A_ji, the format change m×n → n×m, (AB)^T = B^T A^T, and (A^-1)^T = (A^T)^-1.
- **Carried by:** a general entry argument. Entry (i,j) of (AB)^T is entry (j,i) of AB, i.e. row j of A times column i of B, which equals row i of B^T times column j of A^T. A numerical check on S and T supports it. The comic page adds a format argument for a 3×2 and a 2×4 matrix. The inverse rule comes from transposing AA^-1 = I.
- **Afterwards the learner can** transpose, decide by format which product can equal (AB)^T, and derive and apply the inverse rule.
- **Example to general method:** explicit. The entry argument is stated generally, and the numerical example only confirms it.
- **Small omissions:** I^T = I and (A^T)^T = A are used but never stated. That a left inverse suffices for square matrices is covered by prior knowledge.

**Goal 2 (permutation matrices).**
- **Teaches:** P is I with reordered rows. PA reorders rows and AP reorders columns. P^-1 = P^T because P^T P = I. There are n! permutation matrices.
- **Carried by:** a 4×4 example P. The rows of PA are rows 2, 4, 1, 3 of A. The 1s in the columns of P sit in rows 3, 1, 4, 2, so AP has columns 3, 1, 4, 2. A counting example fixes one row and gets 3·2·1 = 6.
- **Afterwards the learner can** build P for a given row order, read off the column order of AP, invert P by transposing, and count arrangements with some rows fixed.
- **Example to general method:** mostly explicit. The row rule (row i of P has its 1 in the column named by the A-row that moves to position i) is only shown through the example and the goal image. The column rule rests on "A times a column of P" from the prior knowledge on products. The count n! is stated, and the fixed-row example shows the "distribute the rest" pattern.
- **P^T P = I:** the argument (different columns have their 1s in different rows) is given, but the diagonal entries equal to 1 are left implicit.
- **Order:** Goal 1 before Goal 2 helps, since P^-1 = P^T needs the transpose.

**Goal 3 (PA = LU).**
- **Teaches:** swap only when a pivot position holds 0 and a nonzero entry is below it. Track the swaps, collect them in P, reorder the rows first, then eliminate PA without swaps.
- **Carried by:** two examples.
  - A 3×3 matrix with a 0 in position (1,1): swap rows 1 and 2, then L and U.
  - A matrix where the 0 appears only after the first elimination step. The rows are reordered 1, 3, 2, and the multipliers follow the reordering (−1, 2).
- **Afterwards the learner can** do PA = LU when there is one swap, early or late.
- **Example to general method:** partly explicit. The recipe "track, reorder in advance, redo the elimination on PA" is stated in words. The late-swap example shows the multipliers following their rows. No example has two swaps whose effects must be combined into one P. The claim that every invertible matrix has such a factorization is stated, not shown.
- **Order:** Goal 2 before Goal 3 is necessary and helps.

**Goal 4 (symmetric matrices).**
- **Teaches:** symmetric means A^T = A, i.e. A_ij = A_ji and A is square. R^T R and R R^T are symmetric for every R. The inverse of a symmetric invertible matrix is symmetric.
- **Carried by:** the one-line proof (R^T R)^T = R^T (R^T)^T = R^T R. A 3×2 example has entry (i,j) equal to the dot product of columns i and j. An example with a parameter s gives a diagonal matrix.
- **Afterwards the learner can** test symmetry entry by entry, compute R^T R, and prove its symmetry.
- **Example to general method:** explicit. The proof is general, and the dot-product explanation is a second route. The parameter example has the same structure as the closing task's last item.
- **Small omission:** (R^T)^T = R is used without comment.
- **Order:** Goal 4 needs only Goal 1, so putting it last causes no problem.

## 2. My solution of the closing task

**Item 1**

A is 3×2, B is 2×3.
- A^T is 2×3 and B^T is 3×2.
- A^T B^T is (2×3)(3×2), so 2×2.
- B^T A^T is (3×2)(2×3), so 3×3.
- AB is 3×3, so (AB)^T is 3×3. Only B^T A^T can equal (AB)^T, which is also the rule from Goal 1.

AB, computed row by row:
- Row 1: 2·1−1·3 = −1; 2·0−1·1 = −1; 2·(−2)−1·1 = −5.
- Row 2: 0+9 = 9; 0+3 = 3; 0+3 = 3.
- Row 3: 1+12 = 13; 0+4 = 4; −2+4 = 2.

So AB = [[−1,−1,−5],[9,3,3],[13,4,2]].

Entry (1,3) of (AB)^T is entry (3,1) of AB, which is 13.

From the transposes: row 1 of B^T is (1,3), and column 3 of A^T is (1,4). Then 1·1 + 3·4 = 13. Both routes agree.

Inverse rule:
- Transpose M M^-1 = I. Using the product rule and I^T = I, this gives (M^-1)^T M^T = I.
- M is square, so a left inverse is the inverse. Hence M^T is invertible and (M^T)^-1 = (M^-1)^T.
- With M^-1 = [[1,2],[0,1]], this gives (M^T)^-1 = [[1,0],[2,1]].
- Check: M^T = [[1,0],[−2,1]] (M = [[1,−2],[0,1]] is the inverse of M^-1). Then M^T·[[1,0],[2,1]] = [[1,0],[−2+2,1]] = I.

**Item 2**

Rows of P are e4, e2, e1, e3:
- P = [[0,0,0,1],[0,1,0,0],[1,0,0,0],[0,0,1,0]].
- Then PA has the rows of A in the order 4, 2, 1, 3.

P^-1 = P^T, whose rows are the columns of P:
- P^T = [[0,0,1,0],[0,1,0,0],[0,0,0,1],[1,0,0,0]].

Check P^T P = I, row by row:
- Row 1 of P^T is (0,0,1,0), which picks row 3 of P: (1,0,0,0).
- Row 2 picks row 2 of P: (0,1,0,0).
- Row 3 picks row 4 of P: (0,0,1,0).
- Row 4 picks row 1 of P: (0,0,0,1).
- These are e1 to e4, so the product is I.

Column order of AP:
- Column j of AP is A times column j of P, and a column e_k picks column k of A.
- The columns of P are e3, e2, e4, e1.
- So AP has the columns of A in the order 3, 2, 4, 1.

Counts:
- There are 4! = 24 permutation matrices of size 4×4.
- If rows 1 and 3 of P are fixed as e1 and e3, the unit rows e2 and e4 go to places 2 and 4 in 2·1 = 2 ways.
- These two are I and the swap of rows 2 and 4.

**Item 3**

A = [[0,2,1],[1,1,−1],[3,1,2]].

- **First pivot:** a11 = 0. Row 2 is the first row below with a nonzero entry in column 1, so swap rows 1 and 2. Justification: a pivot of 0 with a nonzero entry below it.
- **After the swap:** P = [[0,1,0],[1,0,0],[0,0,1]] and PA = [[1,1,−1],[0,2,1],[3,1,2]].
- **First column:**
  - ℓ21 = 0.
  - ℓ31 = 3, and row 3 minus 3·row 1 gives (0,−2,5).
- **Second pivot:** it is 2 ≠ 0, so no further swap is needed. ℓ32 = −1, and (0,−2,5) + (0,2,1) = (0,0,6).
- **Result:** L = [[1,0,0],[0,1,0],[3,−1,1]], U = [[1,1,−1],[0,2,1],[0,0,6]].

Check of row 3 of PA, where the elimination step is undone:
- 3·(1,1,−1) + (−1)·(0,2,1) + 1·(0,0,6) = (3, 3−2, −3−1+6) = (3,1,2). ✓.
- Rows 1 and 2 of LU also give (1,1,−1) and (0,2,1).

Now replace the 2 in row 1, column 2 by d.
- The first swap is still needed, since a11 = 0.
- Then PA = [[1,1,−1],[0,d,1],[3,1,2]], and the first step leaves row 2 unchanged.
- The second pivot is therefore d. It is zero exactly for **d = 0**.
- Below it is the entry −2 ≠ 0, so a further swap would be needed.

For d = 0 the rows of A are r1 = (0,0,1), r2 = (1,1,−1), r3 = (3,1,2).
- **Order r2, r3, r1:** this is what tracking the swaps gives (2,1,3, then swap positions 2 and 3 to get 2,3,1).
  - Rows: (1,1,−1), (3,1,2), (0,0,1).
  - Row 2 minus 3·row 1 gives (0,−2,5), so ℓ21 = 3.
  - ℓ31 = 0, ℓ32 = 0.
  - The pivots are 1, −2, 1, so no swap is needed.
  - P = [[0,1,0],[0,0,1],[1,0,0]], L = [[1,0,0],[3,1,0],[0,0,1]], U = [[1,1,−1],[0,−2,5],[0,0,1]].
- **Order r3, r2, r1** also works. Its second pivot is 2/3, which needs a fraction.
- By my check, no other order works.

**Item 4**

Symmetric means M^T = M.
- (1,2) = a must equal (2,1) = 4, so a = 4.
- (2,3) = b must equal (3,2) = −3, so b = −3.
- (1,3) = (3,1) = 0 already holds.
- So a = 4 and b = −3.

R = [[1,c],[2,1],[0,3]] has columns u = (1,2,0) and v = (c,1,3).
- u·u = 5, u·v = c+2, v·v = c²+1+9 = c²+10.
- R^T R = [[5, c+2],[c+2, c²+10]].
- It is diagonal exactly when c+2 = 0, i.e. c = −2. The result is diag(5,14).

Proof of symmetry:
- (R^T R)^T = R^T (R^T)^T = R^T R, using the product rule (reversed order) and (R^T)^T = R.
- So R^T R is symmetric for every R.

**Equivalent methods.**
- The natural methods are exactly those the path teaches.
- For the symmetry proof, the dot-product argument from Goal 4 is an equivalent second route.

## 3. Gaps

There is no blocking gap.

1. **Goals 1 and 4, Task 1 (inverse rule) and Task 4 (proof):** I^T = I and (A^T)^T = A are used without being stated. Both follow immediately from (A^T)_ij = A_ji. Minor.
2. **Goal 2, Task 2 (P^-1 P = I):** the goal text justifies only the zero off-diagonal entries of P^T P. That the diagonal entries are 1 is left implicit. Direct multiplication works anyway. Minor.
3. **Goal 2, Task 2 (counts):** n! is stated, and the fixed-row example shows the "distribute the remaining rows" reasoning. A general counting argument for n! is not given, but the task needs only the stated 24 and the 2 that the example pattern gives. Minor.
4. **Goal 3, Task 3 (last part):**
   - The worked examples show only one swap. For d = 0 the learner must combine two swaps into one row order (2,3,1).
   - The goal says to "fasse zusammen" the swaps but shows no example with two.
   - Because the task says "wähle frei", trial and error also reaches a valid order, though about half of the six orders fail.
   - The learner must also see that d is unchanged in the second pivot because ℓ21 = 0. This follows from the elimination skills.
   - Minor.
5. **Goal 3 (general claim):** that every invertible matrix has PA = LU is stated without justification. The closing task does not need it.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 7: Transponierte, Permutationen und Symmetrie

## 1. Comparison with the official solution

I recomputed every item independently.

| Item | My first answer | Official | Verdict |
|---|---|---|---|
| 1 | Formats 2×2 and 3×3; only B^T A^T fits; both routes give 13; inverse rule derived from MM⁻¹ = I; (M^T)⁻¹ = [[1,0],[2,1]] | Same | Agree, both correct |
| 2 | P with rows e4, e2, e1, e3; P⁻¹ = P^T; AP has columns 3, 2, 4, 1; 24 and 2 | Same | Agree, both correct |
| 3 | P swaps rows 1 and 2; L = [[1,0,0],[0,1,0],[3,−1,1]]; U = [[1,1,−1],[0,2,1],[0,0,6]]; row-3 check gives (3,1,2); d = 0; orders 2,3,1 and 3,2,1 | Same | Agree, both correct |
| 4 | a = 4, b = −3; R^T R = [[5, c+2],[c+2, c²+10]]; c = −2; one-line proof | Same | Agree, both correct |

**Order test for item 3, d = 0.**
- I checked all six orders of the rows r1 = (0,0,1), r2 = (1,1,−1), r3 = (3,1,2).
- Only 2,3,1 (pivots 1, −2, 1) and 3,2,1 (pivots 3, 2/3, 1) need no further swap.
- The other four fail: 1,2,3 and 1,3,2 start with a zero pivot, and 2,1,3 and 3,1,2 hit a zero at the second pivot.
- The official "2, 3, 1 or 3, 2, 1" is therefore complete and right.
- My first answer wrote that "about half of the six orders fail". That is wrong: four of six fail. The sentence "no other order works" is correct, so the first answer contradicted itself.

**Other intermediate claims in my first answer**
- The row-by-row check P^T P = I is correct.
- The "late swap" tracking (2,1,3, then 2,3,1) is correct.
- I computed M = [[1,−2],[0,1]] only as a check after the rule had given the answer. The task says "ohne M zu berechnen", but the rubric does not test this.

**Part B**
- I found no mathematical error in the official solution.
- The step values sum to 4 + 4 + 4 + 4 = 16.
- All four declared ceilings are arithmetically right: 16 − 4 + 0.75 = 12.75, 16 − 4 + 0.5 = 12.5, 16 − 3.5 + 0.25 = 12.75, and 16 − 4 + 0.75 = 12.75.
- The rubric text fits the task text. The task items "Prüfe am Produkt", "Begründe" and "einmal aus AB, einmal aus den Transponierten" are all backed by a cap.

## 2. Grade of my first solution

| Step | Evidence in my script | Points |
|---|---|---|
| transpose-shapes | 2×2 and 3×3, only B^T A^T | 0.5 |
| transpose-entry | 13 from AB and from row 1 of B^T times column 3 of A^T | 1.5 |
| transpose-inverse | [[1,0],[2,1]] | 1 |
| transpose-reason | MM⁻¹ = I, transposed | 1 |
| permutation-build | P correct | 1 |
| permutation-inverse | P^T, explicit row-by-row check | 1.25 |
| permutation-columns | 3,2,4,1 with the "column j of P" reason | 1.25 |
| permutation-count | 24 and 2, with reason | 0.5 |
| palu-exchange | 0 at the pivot with a nonzero entry below, P given | 0.25 |
| palu-lower | multipliers 0, 3, −1 in L | 0.25 |
| palu-upper | U 0.25, elimination with multipliers 2, row-3 check 1 | 3.25 |
| palu-backward | d = 0, order 2,3,1, trigger −2 shown | 0.25 |
| symmetric-entries | a = 4, b = −3 from mirrored entries | 0.75 |
| symmetric-product | R^T R in c | 0.5 |
| symmetric-diagonal | c = −2 | 0.25 |
| symmetric-proof | (R^T R)^T = R^T (R^T)^T = R^T R | 2.5 |
| **Total** | | **16 / 16** |

No cap is triggered. The learner passes.

## 3. Fair grading

### 3(a) Other correct methods

Full credit under the rubric as written:
- Deriving the inverse rule from M⁻¹M = I.
- Writing P by description.
- Checking P⁻¹P = I by full multiplication or by the column-dot-product argument.
- Showing the full product matrix LU.
- Using the Eliminationsmatrizen route to L and U.
- Proving symmetry by an entry argument.
- Giving either valid order for d = 0.

Where a correct route can be graded differently:
- Item 1 says "ohne M zu berechnen". The step `transpose-inverse` says "als Transponierte von M⁻¹ angeben".
  - A script that computes M and inverts M^T directly gives the same matrix.
  - The text does not say whether it earns the point.
  - It matters for at most 1 point and cannot change pass or fail.
- `permutation-inverse` is one 1.25-point block for the matrix and the check.
  - A script with P^T but no check has no stated split.
  - It still passes either way: 14.75 at worst.
- `palu-upper`: "reines Zahlenprotokoll ohne Bezug zu LU" is excluded, but "dieselbe Beziehung zählt in der Herleitung" is credited.
  - Script S: it writes "Z3 − 3·Z1 = (0,−2,5), + Z2 = (0,0,6)", gives L and U, and never multiplies the factors.
  - Reading 1: probe 0, so the cap gives L and U 0.25 together, total 12.75, fail.
  - Reading 2: the probe is credited as a derivation, total 16.
  - The wording tips toward reading 1 for Z-notation and toward reading 2 for U-notation (U3 = (3,1,2) − 3U1 + U2). The task text also demands a check at the product.

### 3(b) Small errors

The general rule is at most 0.5 at the origin, and correct follow-on work keeps its points. I checked this with slips:
- **AB entry (3,1) read as 11:**
  - transpose-entry loses ≤ 0.5.
  - The transposes route is independent.
  - Total 15.5.
- **Sign slip in (M^T)⁻¹:**
  - transpose-inverse loses 0.5.
  - transpose-reason keeps 1.
  - Total 15.5.
- **U33 written as 7, with an honest check showing the deviation from PA:**
  - U loses 0.25, which is the whole step.
  - The factor proof (2) and the probe (1) are kept.
  - Total 15.75.
- **c² + 9 instead of c² + 10:**
  - symmetric-product loses 0.5.
  - c = −2 is unaffected.
  - Total 15.5.
- **P written for 4,2,3,1 with consistent follow-on work and no other trace of the required order:**
  - The rubric text caps Task 2 at 0.5, so the total is 12.5 and the script fails.
  - That is 3.5 points for what may be one transposed digit.
  - It follows the explicit rule, but it is in tension with the general "small error, no cap" sentence.
  - This is listed in the findings.

### 3(c) Can a script pass without an indispensable performance?

Each ledger starts from 16 and removes only the named core. I checked every sum.

**`transpose-rules`**
- Script: perfect except that the inverse rule is only stated and applied, with no derivation.
- Ledger: shapes 0.5, entry 1.5 (both routes), inverse 1, reason 0, raw 3.0.
- Cap: Task 1 is limited to 0.75 because the inverse rule is not derived.
- Total: 12.0 + 0.75 = **12.75**. This equals the declared ceiling and is below 13.
- 0.75 is attainable, for example shapes 0.5 plus the entry computed only from AB (0.25).
- The cited evidence (formats plus an AB entry) does not establish the rule, and the rubric says so.
- A script that skips shapes and the transposes route but derives MM⁻¹ = I scores 2.0 for the task, total 14.0. This is not a leak: the derivation itself uses the reversal, and the rubric says it "belegt beides".

**`permutation-matrix`**
- Script: P, P⁻¹ with check, and the counts are all correct. The column order is missing, or is a bare "3,2,4,1" with no reason.
- Ledger: build 1, inverse 1.25, count 0.5, columns 0, raw 2.75.
- Cap: Task 2 is limited to 0.5 because one of the three required performances is missing.
- Total: 12.0 + 0.5 = **12.5**. This equals the declared ceiling and is below 13.
- The 0.5 comes from the count step alone, which is attainable.
- The same cap applies to a bare "3,2,4,1", to a repeated row order, and to P used as the transpose throughout.
- Omitting only the count gives 3.5 for the task, total 15.5, a pass. The ceiling is declared for the whole performance, so it is not false, but the label "und zählen" overstates what is indispensable.

**`pa-lu`**
- Script A: bare L and U with everything else perfect.
  - Ledger: lower 0.25, U 0.25, factor proof 0, probe 0. The cap limits L and U together to 0.25.
  - Total 12.5 + 0.25 = **12.75**.
- Script B: elimination with multipliers (factor proof 2) but no product check.
  - Raw 2.5, capped to 0.25, total **12.75**.
  - A missing 1-point probe therefore costs 3.25 points. This is consistent with the declared performance but severe.
- Script C: full numeric product LU shown. This earns 0.25 + 0.25 + 2 + 1 = 3.5, total 16.
- The declared ceiling 12.75 is true and attainable.

**`symmetry`**
- Script: a = 4, b = −3, R^T R in c and c = −2 are correct, but there is no general argument.
- Ledger: entries 0.75. The group cap is 0.75 for all four steps, so product 0.5 and diagonal 0.25 are void, and the proof is 0.
- Total: 12.0 + 0.75 = **12.75**. This equals the declared ceiling.
- The cited evidence is for the given matrices and does not establish the general claim.
- The wording "Eine Rechnung für die gegebene Matrix bleibt auch mit variablem c ein Spezialfall" resolves the case where the script only remarks that both off-diagonal entries are the same dot product of the two columns of this R.
  - Under the strict reading that script scores 12.75.
  - Under a lenient reading it scores 1.5 + 12 = 14.5, a pass.

**Goal coverage.** Every goal has a performance whose omission fails: Goal 1 `transpose-rules`, Goal 2 `permutation-matrix`, Goal 3 `pa-lu`, Goal 4 `symmetry`. Some sub-skills are only lightly weighted:
- counting (0.5);
- late-swap bookkeeping (0.25 via `palu-backward`).

## 4. Gaps again

Part B uses nothing the path does not teach:
- The "Skalarprodukte der Spalten von P" argument is in Goal 2.
- The row-of-product reading 3U1 − U2 + U3 is prior knowledge ("zeilenweise aufbauen").
- Left inverse suffices for square matrices is prior knowledge.

Revised gap list:
1. (R^T)^T = R and I^T = I are used but not stated. This is unchanged and minor.
2. The goal text justifies only the off-diagonal zeros of P^T P. The diagonal ones are implicit, and the rubric glosses over them in the same way. Minor.
3. n! is stated and not argued in general. The task needs only 24 and 2. Minor.
4. Combining two swaps into one row order is not shown in any example.
   - The task's last part needs it, but only for 0.25 points.
   - Correction to my first answer: four of six orders fail, not "about half".
   - Trial and error cannot be ruled out, and the free choice of order is allowed.
5. The late-swap multiplier bookkeeping (example B, card 4) is taught but not tested beyond this order choice.

## 5. Cards

- Card 1, the product rule: correct.
- Card 2, P⁻¹ = P^T: correct.
- Card 3, the R^T R proof: correct. It uses the product rule from Goal 1, which comes before Goal 4.
- Card 4, late swap:
  - The back says to eliminate PA in its final row order and to put all multipliers into L, including the first step.
  - This matches the goal text and example B, where the multipliers become −1, 2.
- No card needs additional origin goals, so there is no deferred-release issue.
- The closing-task rule (A^T)⁻¹ = (A⁻¹)^T has no card, and neither does the right-multiplication rule (AP). This is not required.

## Findings

- **listed (E)** · step `palu-upper` · "reines Zahlenprotokoll ohne Bezug zu LU" is excluded, but "dieselbe Beziehung zählt in der Herleitung" is credited. Script S (elimination as "Z3 − 3·Z1 … + Z2", L and U given, no product) can score 12.75 or 16 depending on the notation. · Reason for the label: both clauses give a usable test (multipliers tied to rows of U and entries of L), and the task text demands a product check, so a careful grader reaches the strict reading for Z-notation; the swing is bounded to scripts without the requested check.
- **listed (E)** · step `symmetric-entries` (cap) and `symmetric-proof` · "allgemeines Argument erkennbar" versus a remark that both off-diagonal entries of the given R^T R are the same dot product; strict reading 12.75, lenient reading 14.5. · Reason for the label: the sentence "Eine Rechnung für die gegebene Matrix bleibt … ein Spezialfall" settles it for remarks about the given matrix, and `symmetric-proof` gives such a script 0.
- **listed (E)** · step `permutation-build` · A single transposed digit giving P for 4,2,3,1 with consistent work and no other trace of the required order caps Task 2 at 0.5 (12.5, fail), while the general rule says a small slip with correct core costs ≤ 0.5 and triggers no cap. · Reason for the label: the specific cap text is explicit and conditioned on "fehlt jeder weitere Beleg", so a careful grader will apply it and the learner's own written order gives a way out.
- **listed (E)** · steps `permutation-inverse` and `permutation-columns` · The 1.25-point blocks have no split between the matrix and the check (or between the order and the reason). A script with P^T but no check, or a bare correct order, gets an unstated partial score. · Reason for the label: the effect is bounded (a missing check still passes at ≥ 14.75, and a missing column reason is caught by the cap), so no pass/fail error follows.
- **listed (E)** · step `transpose-inverse` / task item 1 · The task says "ohne M zu berechnen", but the step text does not say whether computing M and inverting M^T directly earns the point. · Reason for the label: it is worth at most 1 point, and the derivation step and cap are unaffected, so pass/fail cannot change.
- **note** · step `permutation-count` / indispensable performance `permutation-matrix` · A script that omits only the count scores 15.5 and passes. The label "und zählen" overstates what is indispensable. The declared ceiling for the whole performance is still correct. · Reason for the label: it concerns emphasis and point distribution, not a wrong score.
- **note** · step `palu-backward` / goal "Mit Zeilenvertauschungen als PA = LU zerlegen" · The late-swap multiplier bookkeeping (example B, card 4) is tested only through the free choice of an order, worth 0.25 and doable by trial. L and U are never asked for the changed matrix. · Reason for the label: the main skill (swap first, then LU, with the check) is tested at full weight, so this is about demand and distribution, not a missing skill.
- **note** · step `palu-upper` · A missing 1-point probe, or a missing factor proof, cuts L and U to 0.25 together and costs 3.25 points. This is consistent with the declared performance but disproportionate to the step values. · Reason for the label: a wish about the distribution of points; the rule is explicit and applied consistently.
- **note** · task item 3, last part · The task and the goal show only one swap at a time, while d = 0 needs a combined order. The task says "wähle frei", yet only 2 of 6 orders work, so "frei" is loose. My first answer's "about half fail" was wrong (four of six fail). · Reason for the label: it affects only 0.25 points and the wording "ohne weitere Vertauschung" fixes the requirement.
- **note** · cards · No card covers (A^T)⁻¹ = (A⁻¹)^T or the column action of AP, both needed in the closing task. · Reason for the label: the cards that exist are correct and consistent, and card coverage is not required.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Big question.** Both editions ask what changes when rows are swapped or turned into columns, and when nothing changes. The content is the same.

**Goal 1, Transpose products and inverses.**
- The statement is the same in both editions: the entry rule $(A^T)_{ij}=A_{ji}$, shape $m\times n\to n\times m$, reversed order for products, and $(A^{-1})^T=(A^T)^{-1}$ derived from $AA^{-1}=I$.
- The $2\times3$ matrix $A$ and its transpose match.
- $S,T$ match. Entry $(1,2)$ of $(ST)^T$ is $0\cdot1+3\cdot2=6$ in both.
- Comic: $ST=\begin{bmatrix}0&8\\6&0\end{bmatrix}$, $(ST)^T=\begin{bmatrix}0&6\\8&0\end{bmatrix}$ and $S^TT^T=\begin{bmatrix}2&4\\11&-2\end{bmatrix}$ are identical. I recomputed all three and they are correct.
- Pilot's question: for $A$ ($3\times2$) and $B$ ($2\times4$), $(AB)^T$ is $4\times3$. $B^TA^T$ fits, and $A^TB^T$ has inner mismatch $3\ne4$. Same in both.
- Goal image and lecture timestamps match.

**Goal 2, Reorder rows with permutation matrices.**
- The text matches, including $P^{-1}=P^T$ and $n!$.
- The $4\times4$ $P$ gives rows 2,4,1,3 of $A$. Its ones sit in rows 3,1,4,2 of its columns, so $AP$ has columns 3,1,4,2. Both editions agree.
- Fixing row two leaves $3\cdot2\cdot1=6$ choices in both.
- Comic: the $3\times3$ $P$ gives rows (2,3,1) and columns (3,1,2) in both. Both also give $3!=6$, with $I$ and the three single swaps satisfying $P^T=P$, and two 3-cycles not.
- Goal image and lecture links match.

**Goal 3, $PA=LU$.**
- The text matches.
- Example $A$: $P$, $PA$, $L$ with $\ell_{31}=2,\ \ell_{32}=1$, and $U$ with last pivot 4. I recomputed and both editions are identical and correct.
- Example $B$: multipliers 2 and $-1$, lower rows $(0,0,1)$ and $(0,3,2)$, order 1,3,2, and the displayed $PB=LU$. I verified rows 2 and 3 of the product. They agree in both editions.
- Comic, image, stumbling block and pilot's answer match.

**Goal 4, Symmetric matrices.**
- The text matches, including the proof, the $R^TR$ example $\begin{bmatrix}2&-1\\-1&14\end{bmatrix}$ and the symmetric inverse.
- Columns $\mathbf u=(1,-2),\ \mathbf v=(s,1)$ give off-diagonal entries $s-2$, and the product is diagonal exactly at $s=2$, in both.
- Comic panel values match, including the dot product $-1$.
- The $RR^T$ answer is $3\times3$ and symmetric in both.

**Prior knowledge (17 goals).**
- I compared every worked number: $(7,0)$, $t=4$, $s=-2$, $(2,-7)\to(-12,13)$, $D,H$ with $2b$ vs $-b$, $s-2$ with the vector $(1,-2)$, the $E_{31}$ example, the $Z_3+Z_2+Z_1$ remark, $(AB)^{-1}$, and the $LU$ example with multipliers $-2,1,3$, pivots $3,4,-2$, $E_{31}=-7$ and the $s=2$ remark. All agree.
- The classification example with $0=t-9$, $(3,0)$ and $(5,1)$ agrees.
- The German $LU$ note about *LR-Zerlegung* has no English counterpart. This is a language-specific terminology remark with no effect on what is learned or graded.
- The list of 17 goals matches.

**Closing task.**
- The data match in all four items: $A,B$, $M^{-1}$, order 4,2,1,3, rows 1 and 3 fixed, the $3\times3$ matrix, the entry $d$ at row 1 column 2, the $4\times3$ symmetric-matrix parameters $a,b$ and $R$ with $c$.
- The general grading rule matches: 0.5 slip cap, carry-forward, maintained misconception, no time limit.
- Practice links match: Problems 13 and 36, with Problem 40 skipped.

**Model solution.**
- Item 1: shapes $2\times2$ and $3\times3$, entry 13 from both routes, and $\begin{bmatrix}1&0\\2&1\end{bmatrix}$.
- Item 2: $P$, $P^T$, columns 3,2,4,1, and $24$ and $2$.
- Item 3: $\ell=0,3,-1$, $L,U$, the row-3 check giving $(3,1,2)$, $d=0$, orders 2,3,1 (pivots 1,−2,1) and 3,2,1 (pivots 3,2/3,1). I recomputed these pivots and they are correct.
- Item 4: $a=4,\ b=-3$, $R^TR=\begin{bmatrix}5&c+2\\c+2&c^2+10\end{bmatrix}$, $c=-2$ giving diag(5,14), and the proof.
- All identical in both editions.

**Scoring rules.**
- Points per step are the same in both editions, and the steps sum to 16 in each:
  - `transpose-shapes` 0.5, `transpose-entry` 1.5, `transpose-inverse` 1, `transpose-reason` 1 (item 1: 4).
  - `permutation-build` 1, `permutation-inverse` 1.25, `permutation-columns` 1.25, `permutation-count` 0.5 (item 2: 4).
  - `palu-exchange` 0.25, `palu-lower` 0.25, `palu-upper` 3.25, `palu-backward` 0.25 (item 3: 4).
  - `symmetric-entries` 0.75, `symmetric-product` 0.5, `symmetric-diagonal` 0.25, `symmetric-proof` 2.5 (item 4: 4).
- Caps:
  - Item 1 is capped at 0.75 if the product reversal or the inverse-rule derivation is missing.
  - `transpose-entry` is capped at 0.25 if only $AB$ is shown.
  - `transpose-reason` gives 0 for a rule that is only stated.
  - Item 2 is capped at 0.5 if one of the three skills is absent.
  - A wrong permutation such as 4,2,3,1, or a row order used as a column order, triggers that cap, and repeating the order does not count.
  - A slip in $P$ costs at most 0.5.
  - The `palu-upper` split is 0.25 / 2 / 1. The factors $L,U$ are capped at 0.25 total if the justification or the check is missing. A single slip followed by a correct check keeps the full 1 point.
  - Item 4 is capped at 0.75 if no general symmetry argument appears.
  - `symmetric-proof` gives 0 for a bare assertion.
- Omitted performance: the four indispensable performances have partial points 0.75, 0.5, 0.25 and 0.75. Their ceilings are 16−4+0.75=12.75, 16−4+0.5=12.5, 16−3.5+0.25=12.75 and 12.75, all below the pass mark 13, in both editions.
- Correct alternative and minor slip: equivalent-method credit, the 0.5 slip rule and carry-forward behave identically for the same learner response in both editions.
- Pass mark: 13 of 16 in both.

**Cards (4).** Each card has the same content in both editions: $(AB)^T=B^TA^T$, $P^{-1}=P^T$, $(R^TR)^T=R^TR$, and the $PA$ elimination with multipliers including the first step.

I found no content divergence.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:f0b18d9d5163be576e4ad87d4052d645de1c8f54563443c0211d738f5208fa5d`, priorKnowledgeSha256 `sha256:6a738dbd257098aef928109098b3b2bcd3d7968a68c84287bba1c1dff1bb0b15`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
