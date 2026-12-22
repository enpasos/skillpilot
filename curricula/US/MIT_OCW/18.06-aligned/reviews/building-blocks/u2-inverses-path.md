# Reading of the path · Rechengesetze und inverse Matrizen

| | |
|---|---|
| Block | Rechengesetze und inverse Matrizen (`33f4fdbc-a4f6-5668-989f-385f57232e08`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:218b9569deadca146dcd6114dc9ae8693bd57a0801c984f0d662f0cbbb015b80` |
| priorKnowledgeSha256 | `sha256:fe1a5e60a7f29e3fd8cabb8550589611a1d77bcdcaacfcc46258302d13781d03` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of the block "Rechengesetze und inverse Matrizen"

## 1. The path

**Big question:** "When can the action of a matrix be undone?" Goal 1 supplies the algebra, goal 2 answers the question (full pivots, no non-zero null vector), and goal 3 computes the undoing map.

**Goal 1: Laws of matrix multiplication**
- **Teaches:**
  - AB ≠ BA, shown with one concrete 2×2 pair.
  - A second example where both products exist but have different formats (2×3 times 3×2).
  - Associativity: parentheses may move, order may not.
  - AI = IA = A.
  - Left multiplication by a diagonal matrix scales rows, right multiplication scales columns.
- **Carrying example:** A, B with AB = [5 1; 3 1] ≠ BA = [2 1; 6 4]. The comic adds the cost argument for A(Bv) versus (AB)v. The diagonal example D = diag(2, −1) with a general H gives "equal exactly if b = c = 0".
- **Afterwards the learner can:** compute both products, decide commutativity of a concrete pair, regroup a product, and use I.
- **Example to method:** Explicit for the laws, which are stated as general statements. The commuting question is only worked for one D, so the learner must transfer it to a different diagonal matrix and a parametrised H. The phrase "auch verschiedene Diagonaleinträge a, d sind möglich" is terse.
- **Order:** This is a good first step. Associativity and I are exactly what goal 2 (x = A⁻¹Ax = A⁻¹0) and goal 3 (the column check) silently use. The commuting material does not serve the big question and is only needed for task 1.

**Goal 2: Deciding whether a square matrix is invertible**
- **Teaches:**
  - Definition of A⁻¹ (with the statement that AA⁻¹ = I also holds for square matrices).
  - The argument "Ax = 0 with x ≠ 0 rules out an inverse".
  - Pivot criterion: n pivots means invertible, a missing pivot means a free variable and a non-zero null vector.
  - Existence and uniqueness of the solution of Ax = b via A⁻¹.
- **Carrying examples:**
  - S = [2 −4; −3 6] with S(2, 1) = 0, found by seeing the column relation.
  - B = [2 1; 4 s], where elimination gives s − 2 at the second pivot and (1, −2) is the null vector at s = 2.
  - The algebraic proof of "exactly one solution for every b".
- **Afterwards the learner can:** find the parameter that kills a pivot (2×2), give a null vector in the 2×2 case, argue why no inverse exists, and prove unique solvability.
- **Example to method:** Explicit for the criterion and the proofs. For finding a null vector the examples are all 2×2 and found by inspection. The general procedure (set the free variable, back-substitute) is only hinted at, via "freie Variable".
- **Order:** Placing it before the computation gives meaning to the inverse. One weakness is that "n pivots ⇒ invertible" is asserted before goal 3 constructs the inverse. The text marks this as a forward reference.

**Goal 3: Computing an inverse with Gauss–Jordan**
- **Teaches:**
  - Column j of A⁻¹ solves Ax = e_j.
  - Run elimination on [A | I]: downward, then upward, then divide by the pivots, until [I | A⁻¹].
  - Check by multiplying.
- **Carrying examples:** The 2×2 example with A = [1 −2; 3 −5] (both pivots 1) and the 2×2 example C with a pivot 2 (division step, check of column 2).
- **Afterwards the learner can:** invert a 2×2 matrix, name the row operations, and check columns.
- **Example to method:** The general n×n method is stated in words, but no 3×3 case is worked. Not shown: the order of the upward elimination when several entries above pivots must be cleared, and a negative pivot. Gauss–Jordan with a missing pivot is not discussed, though it is not needed here.
- **Order:** Good. Goals 2 and 3 fit together, because the pivot count from goal 2 tells the learner in advance whether goal 3 will succeed.

## 2. My solution of the closing task

**Task 1**

**(a)** Right multiplication scales the columns of H by 3 and 1. Left multiplication scales the rows of H by 3 and 1.
- HG = [3 s; 0 2]
- GH = [3 3s; 0 2]

They agree iff s = 3s, i.e. s = 0. The diagonal and lower-left entries agree for every s.

**(b)** Take D = [1 0; 0 2]. It is not a multiple of I.
- GD = [3 0; 0 2]
- DG = [3 0; 0 2]

So GD = DG. (H with s = 0, or G itself, also works.)

**(c)** CF is 2×2 and FC is 3×3. Matrices of different format cannot be equal.

**(d)** (AB)C = A(BC) by associativity. Then A(BC) = AI = A, using the identity property of I. The law named is the Assoziativgesetz.

**Task 2**

Elimination on M:
- R₃ ← R₃ − 2R₁ gives (0, t − 4, 1).
- R₃ ← R₃ − (t − 4)R₂ gives (0, 0, 1 − (t − 4)) = (0, 0, 5 − t).

The pivots are 1, 1 and 5 − t. No row exchange is needed for any t, since both of the first two pivots are 1.

M is singular exactly when 5 − t = 0, i.e. t = 5.

**Null vector for t = 5:**
- The triangular system is x + 2y = 0, y + z = 0, 0 = 0.
- z is free. Set z = 1. Then y = −1 and x = −2y = 2.
- So x = (2, −1, 1).
- Check with the original M = [1 2 0; 0 1 1; 2 5 1]:
  - Row 1: 2 − 2 + 0 = 0.
  - Row 2: −1 + 1 = 0.
  - Row 3: 4 − 5 + 1 = 0.

**No inverse:** If M⁻¹ existed, then x = M⁻¹Mx = M⁻¹0 = 0, contradicting x ≠ 0.

**True or false:** True.
- Existence: x = A⁻¹b gives A(A⁻¹b) = (AA⁻¹)b = b.
- Uniqueness: if y solves Ay = b, then y = A⁻¹Ay = A⁻¹b.

**Methods I would naturally use but the path does not teach:**
- A determinant: det M = 5 − t. This is not in the path, but the pivot criterion is an equivalent method.
- Spotting the column relation: 2c₁ − c₂ + c₃ = 0. This is the 2×2 technique of goal 2, applied to 3×3.

**Task 3 (t = 6)**

M = [1 2 0; 0 1 1; 2 6 1], and I start from [M | I]:

| Step | Operation | Result |
|---|---|---|
| Start | | [1 2 0 \| 1 0 0; 0 1 1 \| 0 1 0; 2 6 1 \| 0 0 1] |
| 1 | R₃ ← R₃ − 2R₁ | R₃ = [0 2 1 \| −2 0 1] |
| 2 | R₃ ← R₃ − 2R₂ | R₃ = [0 0 −1 \| −2 −2 1] (pivot −1 = 5 − 6) |
| 3 | R₃ ← (−1)·R₃ | R₃ = [0 0 1 \| 2 2 −1] |
| 4 | R₂ ← R₂ − R₃ | R₂ = [0 1 0 \| −2 −1 1] |
| 5 | R₁ ← R₁ − 2R₂ | R₁ = [1 0 0 \| 5 2 −2] |

R₁ needs no change for column 3, since its entry there is already 0.

M⁻¹ = [5 2 −2; −2 −1 1; 2 2 −1].

**Check, first column:** M·(5, −2, 2) =
- 5 − 4 + 0 = 1
- 0 − 2 + 2 = 0
- 10 − 12 + 2 = 0

This gives (1, 0, 0). ✓

I also checked the full product MM⁻¹ = I, using the second column (2, −1, 2) and the third column (−2, 1, −1):
- Row 1 of M: 2 − 2 = 0 and −2 + 2 = 0.
- Row 2 of M: −1 + 2 = 1 and 1 − 1 = 0.
- Row 3 of M: 4 − 6 + 2 = 0 and −4 + 6 − 1 = 1.

**Why every column must pass:** Column j of MM⁻¹ is M times column j of M⁻¹, and it must equal column j of I. Equivalently, column j of M⁻¹ solves Mx = e_j.

## 3. Gaps

No blocking gap. Minor points:

1. **Task 2, null vector for the 3×3 matrix (minor).** Goal 2 says "freie Variable ⇒ non-zero solution", but every worked null vector is 2×2 and read off by inspection. Back-substitution is taught only for non-zero diagonals. The learner must combine the classification goal (solve for the pivot variables) with back-substitution, and must also see that the elimination steps do not change the solutions of a homogeneous system. This is bridgeable.

2. **Task 2, elimination with a parameter in a 3×3 matrix (minor).** The only symbolic example is 2×2, where the multiplier (2) does not depend on the parameter. Here the second multiplier is t − 4, which depends on t. Because the pivot is 1, the multiplier is simply t − 4, so the algebra is school-level.

3. **Task 3, 3×3 Gauss–Jordan (minor).** Only 2×2 cases are worked. Not shown:
   - clearing several entries above pivots, and in what order;
   - a negative pivot (division by −1);
   - skipping a step when the entry above a pivot is already 0.

   The general rule is stated in words ("Einträge über jedem Pivot zu null"), so a learner can bridge it.

4. **Terminology (minor).** "Vertauschbar" and "Vielfaches von I" in task 1(b) are never defined as terms. They are inferable from "Faktoren vertauschen" and from I.

5. **Associativity with vectors (negligible).** The steps A(A⁻¹b) = (AA⁻¹)b = Ib = b and A⁻¹(Ax) treat b as an n×1 matrix. The goal text uses them without comment. Only the comic (panel 4, (AB)v = A(Bv)) shows this form of associativity, and Iv = v is never stated for vectors explicitly.

6. **Reasoning in goal 2 (noted, not needed by the task).** "AA⁻¹ = I also holds" and "n pivots ⇒ invertible" are stated without proof. The task only uses them as facts.

## Call 2 · part A, the answer of call 1 and part B

# Second-step review: "Rechengesetze und inverse Matrizen"

## 1. Comparison with the official solution

I checked every computation myself.

| Item | Mine | Official | Verdict |
|---|---|---|---|
| 1(a) | HG = [3 s; 0 2], GH = [3 3s; 0 2], equal iff s = 0 | same | identical, correct |
| 1(b) | diag(1,2) | diag(5,−2); "any diagonal matrix with two different entries" | both correct. The official claim is exact: a matrix commutes with G = diag(3,1) iff it is diagonal. |
| 1(c) | 2×2 vs 3×3 | same | identical |
| 1(d) | (AB)C = A(BC) = AI = A, associativity | same | identical |
| 2, pivot | 1, 1, 5 − t | 1, 1, 5 − t | identical, correct |
| 2, singular | t = 5 | t = 5 | identical |
| 2, null vector | (2, −1, 1), checked | same | correct. M·(2,−1,1) = (0,0,0). |
| 2, reason and true/false | x = M⁻¹Mx = 0; true, existence and uniqueness | same | identical |
| 3, inverse | M⁻¹ = [5 2 −2; −2 −1 1; 2 2 −1] | same | correct. I verified all rows and columns of MM⁻¹ = I. |

Differences in route only:
- The official solution adds R3 to R2 before dividing R3 by −1. I divided first. Both give the same result.
- I checked the full product. The official solution checks one column, as the task asks.

I found no mathematical error in the official solution. All its intermediate matrices are right.

The rubric points sum to 5 + 5 + 5 = 15. The ceilings are 15 − 4 = 11 for both of the first two indispensable performances and 15 − 4.25 = 10.75 for the Gauss–Jordan one. All are correct.

The rubric fits the task text except for three small mismatches, listed in the findings:
- The task asks to "benenne jede Zeilenumformung", but no step requires or rewards naming the operations.
- The true/false verdict has no point of its own.
- The "any valid elimination route" rule conflicts with "the entry is 5 − t" for routes that use a row exchange.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| order-products | 1 | both products correct |
| order-condition | 1 | s = 0 |
| order-construction | 1 | diag(1,2), both products shown |
| order-shapes | 1 | 2×2 vs 3×3 |
| order-regroup | 1 | law named |
| invert-pivot | 1 | 5 − t |
| invert-condition | 1 | t = 5 |
| invert-null-vector | 1 | (2,−1,1), checked |
| invert-reason | 1 | |
| invert-unique | 1 | existence and uniqueness |
| gauss-jordan-start | 0.25 | |
| gauss-jordan-down | 0.5 | |
| gauss-jordan-up | 2 | both halves, whole row normalized |
| gauss-jordan-result | 1.75 | operations documented row by row. I did not write out the final 3×6 matrix, but the operations and rows are documented, so I expect full credit. |
| gauss-jordan-check | 0.5 | |

**Total: 15 of 15.** A learner who followed the path and worked as I did passes. If a strict grader withheld part of `gauss-jordan-result` for the missing final matrix, the total is still at least 14.25.

## 3. Fair grading

**(a) Other correct methods.**
- *1(a), (c), (d):* no alternative is penalized.
- *1(b):* G itself, G², diag(1,2) (the case s = 0 from part (a)) and any non-scalar diagonal matrix all fit the step text.
- *2, pivot:* the standard route gives 5 − t. A route that swaps rows 2 and 3 first gives a different "third pivot entry", e.g. (t−5)/(t−4). A grader following "den Eintrag 5 − t" would penalize it, although the rule says "jeder gültige Weg". Also, "ein Vielfaches von 5 − t" is not addressed.
- *2, reason:* a verbal version ("M⁻¹ would have to send 0 to x ≠ 0, but sends 0 to 0") is equivalent but not named as accepted. "Fewer than 3 pivots" is not the argument the task asks for after the null vector, so refusing it is fair.
- *3:* "Jede gültige Reihenfolge" is explicit for the upward steps. For the downward steps "hier" fixes the sequence, which matches the taught order.
- *Determinant or adjugate:* not taught. The task says "eliminiere" and "Gauß-Jordan", so excluding them is fair.

**(b) Small errors.** Yes, they cost little:
- A single slip costs at most 0.5, once.
- Follow-on errors are free: `order-condition`, `invert-condition`, `invert-null-vector` and `gauss-jordan-result` are explicitly graded with the learner's own values.
- `gauss-jordan-check` awards the point even if the inverse is wrong, provided the learner notices it is wrong.
- Open point: `gauss-jordan-up` (1.5 + 0.5) has no stated split per operation, so a conceptual error in only one of the two upward operations is graded by judgment.

**(c) Omitting an indispensable performance.**
- No script can pass while leaving one out entirely. The ceilings are 11, 11 and 10.75, all below 12.
- Each of the three goals has such a performance.
- Within goal 1 only the commuting part is indispensable. Regrouping and the identity (`order-regroup`, 1 point) can be skipped entirely and the learner still passes with 14.
- The ceilings do not stop a script from passing with several parts of a performance missing. For example, skipping `order-construction` and `order-shapes` still gives 13. That is a design choice, not an error.

## 4. Gaps again

Part B changes the first list as follows:
- **Null vector for the 3×3 matrix (old gap 1): reduced.** The classification goal teaches solving for the pivot variables with a free variable, and the rubric accepts any vector that is checked by multiplication. It can also be found from the column relation 2c₁ − c₂ + c₃ = 0, which is the 2×2 technique of goal 2 applied to a 3×3 matrix. It can be bridged.
- **3×3 elimination with a parameter (old gap 2): unchanged and harmless.** The multiplier is (t−4)/1, and the formula a_ij/a_kj is prior knowledge.
- **3×3 Gauss–Jordan (old gap 3): unchanged.** Not shown are a negative pivot, the order of clearing several entries above pivots, and skipping an entry that is already 0. The general rule and the division step of example C make it bridgeable. The rubric allows any order.
- **Terms (old gap 4):** "vertauschbar" and "Vielfaches von I" are still undefined. The model solution defines "Diagonalmatrix", which goal 1 uses without defining.
- **New from part B:** the third card claims that for singular matrices the left half cannot be brought to I. The path never states or proves this.
- **Old gaps 5 and 6:** still negligible. They are Iv = v for vectors and the unproved "n pivots ⇒ invertible" and "AA⁻¹ = I".

The official solution uses nothing else that is untaught.

## 5. Cards

- **Card 1:** correct and consistent. It omits the identity, which is fine.
- **Card 2:** correct and identical to the taught argument.
- **Card 3:** the first part is correct and taught. The last sentence (singular ⇒ the left half never becomes I) is true but is neither taught nor asked by the front. It is a mismatch between front and back.

## Findings
- **fix** · invert-unique · The asked verdict "Wahr oder falsch?" carries no point. The 0.5 + 0.5 are for the arguments only, so a learner who argues correctly but concludes "falsch" would still earn full points.
- **fix** · gauss-jordan-up · Task 3 demands "benenne jede Zeilenumformung", but no step requires or rewards naming the operations. `gauss-jordan-result` lets documented matrices alone suffice, so the task text and the rubric diverge.
- **note** · invert-pivot · "Jeder gültige Eliminationsweg" conflicts with "den Eintrag 5 − t". A valid route with a row exchange gives a different third entry, e.g. (t−5)/(t−4). The rubric should say whether sign or scale variants are accepted.
- **note** · order-shapes · The step only asks to state the formats 2×2 and 3×3. The asked "warum nie gleich" needs the conclusion that different formats cannot be equal, and the rubric does not require it.
- **note** · invert-reason · The step names only the formula x = M⁻¹Mx = 0. Equivalent verbal formulations are not stated as accepted.
- **note** · task item 1(b) · The task is answerable by reusing part (a) (H with s = 0) or by giving G itself, so it barely tests the taught row/column scaling rule. The terms "vertauschbar" and "Vielfaches von I" are also not defined anywhere.
- **note** · gauss-jordan-up · The 1.5 points for clearing above the pivots have no stated split between the two operations, so partial credit for a single faulty operation is left to the grader.
- **note** · general · `order-regroup` (1 point) is in no indispensable performance. Associativity and I can be skipped entirely and the learner still passes.
- **note** · Task 2 · The items are not lettered, so the true/false item sits unmarked inside the paragraph. The wording "Teilaufgaben 2 und 3" also does not match the numbering, where 2 and 3 are Aufgaben.
- **note** · Goal "Eine Inverse mit dem Gauß-Jordan-Verfahren berechnen" · Only 2×2 cases are worked. The 3×3 task needs a negative pivot, several entries above pivots and skipping an entry that is already 0. It is bridgeable from the stated rule.
- **note** · Goal "Entscheiden, ob eine quadratische Matrix invertierbar ist" · Null vectors are shown only for 2×2 matrices and found by inspection. The 3×3 case depends on the free-variable idea from the classification goal and on the check by multiplication.
- **note** · Card 3 (Gauß-Jordan) · The back adds that a singular matrix cannot reach I. This is correct but untaught, and the front does not ask for it.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared the following items between the two editions and found no difference in content:
- the formulas and numbers in the three goals (the AB/BA example, the D and H example, the singular 2×2 matrices with s and t, and the Gauss–Jordan examples for A and C);
- the comics and goal images;
- the lecture time stamps;
- the practice problem numbers and the skip instructions;
- the closing task items 1(a)–(d), 2 and 3;
- the model solutions, including the final M⁻¹ and the check;
- the scoring: all step points sum to 15 in both editions, with the same pass mark of 12, the same minor-slip rule of at most 0.5 points once, and the same follow-through rules;
- the three indispensable performances, with the same ceilings of 11, 11 and 10.75;
- the three cards.

English edition: equivalent
