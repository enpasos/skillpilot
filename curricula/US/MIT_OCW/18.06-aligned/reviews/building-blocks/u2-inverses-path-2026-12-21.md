# Reading of the path · Rechengesetze und inverse Matrizen

| | |
|---|---|
| Block | Rechengesetze und inverse Matrizen (`33f4fdbc-a4f6-5668-989f-385f57232e08`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:c1fc27dbebe413d6912636c7d1f828abab24e866ce600facec3de9593939dc66` |
| priorKnowledgeSha256 | `sha256:12e0c15bbe26e5902f4eb4e66d6aae0a8b9711720e9bcbadbdcbbd5ee8eac4d6` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 5: Rechengesetze und inverse Matrizen

## 1. The path

**Big question.** "When can the action of a matrix be undone?" Goal 2 answers it with a criterion, and goal 3 gives a procedure.

**Goal 1: Rechengesetze der Matrizenmultiplikation.**
- **What it teaches.** Non-commutativity, associativity and the identity matrix.
- **What carries it.** Non-commutativity is carried by the counterexample AB ≠ BA with two 2×2 matrices. A second example uses a 2×3 times a 3×2 matrix, where the two products even have different formats. The diagonal matrix D against a general H shows that DH = HD exactly when b = c = 0.
- **Associativity.** It is only stated. The comic shows it solely as (AB)v = A(Bv), a cost argument. No worked symbolic regrouping appears on the card.
- **What the learner can do afterwards.** Refute commutativity by a computed example, decide commutation for a diagonal matrix, and state and use A·I = I·A = A.
- **The step from example to general.** For commutativity it is explicit: the counterexample refutes the law. For associativity it is not. Using the law as a proof tool, in the form C(BF) = (CB)F, is never demonstrated.
- **Order.** Putting goal 1 first helps. Goal 2's proof (x = A⁻¹Ax = A⁻¹0) and the uniqueness proof both need regrouping.

**Goal 2: invertierbar oder nicht.**
- **What it teaches.** The definition A⁻¹A = I, with AA⁻¹ = I stated for square matrices. If Ax = 0 has a solution x ≠ 0, there is no inverse, proved by regrouping. Elimination decides: n pivots means invertible, a missing pivot means a free variable and a nonzero solution. Invertibility also gives existence and uniqueness of the solution of Ax = b.
- **What carries it.** The 2×2 matrix with a column relation and null vector (2,1). A second example has a parameter s, with pivot s−2, singular at s = 2 and null vector (1,−2).
- **What the learner can do afterwards.** Compute a parametric pivot after one elimination step, name the singular value, give a null vector, and argue why no inverse exists. They can also argue existence and uniqueness for invertible A.
- **The step from example to general.** It is explicit for the criterion (n pivots versus a missing pivot). It rests on the prior goal for the claim "missing pivot, therefore nonzero solution". The reverse direction, "n pivots, therefore the inverse exists", is only promised through goal 3. All examples are 2×2, so finding a null vector in 3×3 is not shown.
- **Order.** Deciding invertibility before computing it motivates goal 3.

**Goal 3: Gauß-Jordan.**
- **What it teaches.** Column j of A⁻¹ solves Ax = e_j. [A|I] is brought to [I|A⁻¹] by downward elimination, upward elimination and division by the pivots. The result is checked by multiplying.
- **What carries it.** A 2×2 example with pivots 1, 1 and a second 2×2 example needing division by 2, each with a column check.
- **What the learner can do afterwards.** Run the procedure on 2×2 matrices, name the operations and check a column.
- **The step from example to general.** The n×2n description is general and clear. However, no 3×3 example is given. The order of the upward steps and the handling of a negative pivot are left to extrapolation.
- **Order.** It follows logically from goals 1 and 2. The prior column-wise product goal justifies the column reading.

**Closing task versus path.** Items 2 and 3 are covered well. Item 1(b) goes beyond the worked examples. It needs associativity as a proof tool plus an inventive construction of B.

## 2. My solution

**1(a).**
- HG = [[1·3+s·0, 1·0+s·1],[0·3+2·0, 0·0+2·1]] = [[3, s],[0, 2]].
- GH = [[3·1, 3·s],[0·1+1·0, 2]] = [[3, 3s],[0, 2]].
- The entries agree except at the top right: s versus 3s. Equality means s = 3s, so s = 0.

**1(b).**
- **Formats.** CF is 2×2 and equals G. FC is 3×3. For BF to be defined, B needs 3 columns, because F has 3 rows. FH is 3×2, so B has 3 rows. B is 3×3. Check: CB is (2×3)(3×3) = 2×3 and HC is 2×3, so it fits.
- **Necessity.** Suppose B satisfies both equations. By associativity, C(BF) = (CB)F.
  - The left side is C(FH) = (CF)H = GH.
  - The right side is (HC)F = H(CF) = HG.
  - So GH = HG, and by (a) s = 0. For every s ≠ 0 no B exists, for any pair C, F.
- **Construction for s = 0.**
  - Now H = diag(1,2) and G = diag(3,1).
  - G has two pivots, so it is invertible. G⁻¹ = diag(1/3, 1), checked by GG⁻¹ = I.
  - Set B = F·H·G⁻¹·C = F·diag(1/3, 2)·C. This is (3×2)(2×2)(2×3) = 3×3.
  - Check 1: BF = FHG⁻¹(CF) = FHG⁻¹G = FH.
  - Check 2: CB = (CF)HG⁻¹C = G·H·G⁻¹·C. Since s = 0, G and H are diagonal and commute (GH = HG), so GHG⁻¹ = HGG⁻¹ = H. Hence CB = HC.
  - Both checks use only CF = G, so they hold for every such pair C, F.
- **Answer.** Only s = 0 works, with B = F·diag(1/3, 2)·C.

**2.**
- Elimination: R3 ← R3 − 2R1 gives [0, t−4, 1].
- Then R3 ← R3 − (t−4)R2 gives [0, 0, 1−(t−4)] = [0, 0, 5−t].
- The pivots are 1, 1 and 5−t. The third pivot is 5−t.
- M is singular exactly when this pivot is missing, so t = 5.
- For t = 5, x₃ is free. Row 2 gives x₂ = −x₃. Row 1 gives x₁ = −2x₂ = 2x₃. Take x₃ = 1, so x = (2, −1, 1).
- Check: row 1 gives 2−2+0 = 0. Row 2 gives −1+1 = 0. Row 3 gives 4−5+1 = 0.
- If M⁻¹ existed, then x = M⁻¹Mx = M⁻¹0 = 0. This contradicts x ≠ 0, so M has no inverse.
- **True or false:** True.
  - x = A⁻¹b is a solution, since A(A⁻¹b) = (AA⁻¹)b = b.
  - If y is any solution, then y = A⁻¹Ay = A⁻¹b. So the solution exists and is unique.

**3 (t = 6).** Start with [M | I].

| Step | Operation | Row 1 | Row 2 | Row 3 |
|---|---|---|---|---|
| Start | — | [1 2 0 \| 1 0 0] | [0 1 1 \| 0 1 0] | [2 6 1 \| 0 0 1] |
| 1 | R3 ← R3 − 2R1 | | | [0 2 1 \| −2 0 1] |
| 2 | R3 ← R3 − 2R2 | | | [0 0 −1 \| −2 −2 1] |
| 3 | R3 ← (−1)·R3 | | | [0 0 1 \| 2 2 −1] |
| 4 | R2 ← R2 − R3 | | [0 1 0 \| −2 −1 1] | |
| 5 | R1 ← R1 − 2R2 | [1 0 0 \| 5 2 −2] | | |

Step 2 uses 6−2·... correctly: the row-3 entry in column 2 is 2 and R2 has 1 there, so the multiplier is 2. The third pivot is −1 = 5−6, which matches item 2.

M⁻¹ = [[5, 2, −2], [−2, −1, 1], [2, 2, −1]].

- **Check of the first column.** M·(5, −2, 2) gives row 1: 5−4 = 1; row 2: −2+2 = 0; row 3: 10−12+2 = 0. The result is (1, 0, 0).
- **Check of the other columns.** (2,−1,2) gives (0,1,0), and (−2,1,−1) gives (0,0,1).
- **Why every column must pass.** MM⁻¹ = I (valid for square M), read column by column, says that column j of M⁻¹ solves Mx = e_j. So M times that column must give column j of I.

## 3. Gaps

1. **Task 1(b), finding B (construction).** The task assumes the learner can invent B = F·H·G⁻¹·C. This means seeing that the CF = G pattern can be inserted into a product, and that G⁻¹ is needed.
   - Nothing in goal 1 shows regrouping as a construction tool. Goal 1 teaches only the statement of associativity, and goal 3 provides G⁻¹.
   - The phrase "Formel aus den gegebenen Matrizen" is a hint.
   - Severity: **minor to borderline**. It is a heuristic leap, not a missing concept, but it is the hardest step of the task and unsupported by any worked example.
2. **Task 1(b), necessity of s = 0.** The proof compares C(BF) and (CB)F. The learner must see this on their own. It uses only associativity, which is taught, but the path never practices it as a proof device. Severity: **minor**.
3. **Task 1(b), format of the unknown matrix B.** The prior goal covers the format of a product of known matrices. Deducing the format of an unknown factor from two equations is a slight extension. Severity: **minor**.
4. **Task 1(b), G⁻¹ and commuting diagonal matrices.** G⁻¹ comes from goal 3 or by direct check. That diagonal matrices commute follows from the b = c = 0 example in goal 1 or from direct computation. Severity: **minor**.
5. **Task 2, symbolic two-step elimination.** The path shows only one symbolic step (s−2). The second step has multiplier t−4, which may be 0. Severity: **minor**.
6. **Task 2, null vector in 3×3.** Goal 2 gives the null vector only by column relation in 2×2. Back substitution is taught for nonzero diagonals only, while the free-variable idea sits in the prior classification goal. A learner has to combine them. Severity: **minor**.
7. **Task 3, 3×3 Gauß-Jordan.** Only 2×2 examples are shown. The order of upward elimination (last column first) and the scaling of a negative pivot are not demonstrated. The general n×2n description and the comic's panel 4 are enough to bridge this. Severity: **minor**.

No gap is blocking.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 5, "Rechengesetze und inverse Matrizen": comparison, grading and findings

## 1. Comparison with the official solution

| Item | My first solution | Official | Who is right |
|---|---|---|---|
| 1(a) | HG=[[3,s],[0,2]], GH=[[3,3s],[0,2]], equal iff s=0 | same | Both correct. |
| 1(b) formats | CF 2×2, FC 3×3, B 3×3 | same | Both correct. |
| 1(b) exclusion | C(BF)=C(FH)=GH and (CB)F=(HC)F=HG, so HG=GH and s=0 | same chain | Both correct. |
| 1(b) construction | B=F·diag(1/3,2)·C, with GHG⁻¹=H by commutation | B=FDC, D=HG⁻¹, DG=GD=H | Equivalent. |
| 2 | pivot 5−t, t=5, x=(2,−1,1), contradiction x=M⁻¹0=0, "true" | same | Both correct. |
| 3 | inverse [[5,2,−2],[−2,−1,1],[2,2,−1]] | same | See below. |

I rechecked the official figures independently:
- The model matrices and the alternative B=(5I₃−FC)/2 are correct. For the alternative, (5I₂−G)/2=diag(1,2)=H at s=0.
- The wrong-t example (t−2 gives 3−t) is correct.
- The sign-slip example is correct: the third row becomes [0,0,1|−2,−2,1], and M(−3,2,−2)=(1,0,4).
- The totals 11.75, 11.5, 11.25, 10.75, 10.5, 10 and 14 all reconcile with the step values. The steps sum to 15 (1+1+1+1+1, then 1+1+1+1+1, then 0.25+0.5+2+1.75+0.5).

I found no mathematical error in part B.

In Task 3, the table in my first answer contains a garbled filler sentence ("Step 2 uses 6−2·…"). Its mathematics is correct.

## 2. My grade, step by step

| Step | Points | Reason |
|---|---|---|
| `order-products` | 1 | Both products given in full. |
| `order-condition` | 1 | Comparison of the top-right entries, s=3s, so s=0. |
| `order-construction` | 1 | General formula plus proofs. |
| `order-shapes` | 1 | 0.25 for the formats plus 0.75 for the chain. |
| `order-regroup` | 1 | Both equations proved. |
| `invert-pivot` | 1 | Pivot 5−t. |
| `invert-condition` | 1 | No divisions occur, so no case check is needed. |
| `invert-null-vector` | 1 | (2,−1,1), checked. |
| `invert-reason` | 1 | Contradiction x=M⁻¹0=0. |
| `invert-unique` | 1 | Existence and uniqueness. |
| `gauss-jordan-start` | 0.25 | |
| `gauss-jordan-down` | 0.5 | |
| `gauss-jordan-up` | 2 | Operations named, R3 normalised. |
| `gauss-jordan-result` | 1.75 | |
| `gauss-jordan-check` | 0.5 | |

**Total: 15/15, which passes.**

The learner is assumed to know only the path. A learner who works as I did passes, but only if they find the associativity chain and the construction of B without any worked model on the path. Missing the exclusion alone caps the script at 11.75.

## 3. Fair grading

### 3(a) Other correct methods

**Accepted without loss:**
- B=(5I−FC)/2 scores 15.
- A different elimination order scores full marks. For example, swap rows 2 and 3 first, so the third pivot is (t−5)/(t−4). That script scores 15 if t=4 is checked separately.
- GJ with normalisation first, or any valid order of row operations, scores 15.
- Proving singularity by a column relation, or by the vector-first substitution route, is accepted. The vector-first route scores 14 because the task expressly asks for the pivot as a function of t.

**Penalised, but the task expressly requires the method:**
- Columnwise back substitution instead of upward elimination scores 11.75. The task says "mit dem Gauß-Jordan-Verfahren, ausgehend von [M I]".

Apart from this, I found no correct taught route that a grader following the step texts would penalise unfairly.

### 3(b) Small slips and follow-on errors

| Slip | Ledger | Total |
|---|---|---|
| Typo diag(1/2,2) in D | `order-construction` 0.5; `order-regroup` full via DG=GD=H; no cap | 14.5 |
| Third entry [0,t−3,1] in Task 2 | `invert-pivot` 0.5; `invert-condition` 1 (t=4, own results); `invert-null-vector` 1 (from own triangular equations); `invert-reason` 1 | 3.5 of 4, total 14.5 |
| Sign slip in the last entry of row 3 right half, [−2,−2,−1] | `gauss-jordan-down` 0; start 0.25 + up 2 + result 1.75 + check 0.5 (first column still (5,−2,2), so the check passes) | 4.5 of 5, total 14.5 |
| Same kind of slip, but in column 1, with the failed check claimed as passed | `gauss-jordan-down` 0 and `gauss-jordan-check` 0 | 14.0 |
| GH top-right written as s instead of 3s | `order-products` 0.5; the rest follows by the rubric's explicit example | 14.5, with a false final answer "all s" |

So small slips cost little. Cliffs exist for omissions:
- Proving only one of the two equations, with "analog" for the other, gives `order-regroup` 0.5 and triggers the cap on steps 1–4: 0.75+0.5+10=11.25, a fail.
- Without the proof of both equations the total is 10.75.

### 3(c) Omitting an indispensable performance

Ceilings are tested by scripts that omit one core and supply everything else.

**`order-of-factors` (declared ceiling 11.75)**
- Script A omits the exclusion. It has HG and GH, s=0 by comparison, the formats, a bare "für s≠0 verschieden, also kein B", and B=FDC with both proofs.
- Steps 1–4 before the cap: 1+1+1+0.25=3.25. After the cap: 0.25+0.25+0.25=0.75. Step 5 gives 1. Tasks 2 and 3 give 10.
- Total 11.75 (fail). This matches the declared ceiling, and the cited evidence does not establish the exclusion.
- Script B omits the construction. Steps 1–4 are capped at 0.25+0+0.25=0.5, and step 5 gives 0. Total 10.5, as the rubric states.

**`singular-by-elimination` (declared ceiling 11.75)**
- Script A has a substitution-verified vector (2,−1,1) and the pivot 5−t, but no inference to "no inverse". Steps 6, 7 and 8 get 0.25 each under the cap, and step 9 gets 0. That is 0.75, plus 11 outside, so 11.75 (fail).
- Script B has no vector at all. Only steps 6 and 7 earn 0.25 each, so 0.5, total 11.5.
- Script C has no elimination (a bare t=5 plus the vector and the inference). Steps 8 and 9 earn 0.25 each, so 11.5.
- "Bare t=5 plus vector by substitution" gives 11.25, as the rubric states.

**`gauss-jordan` (declared ceiling 11.75)**
- The script writes [M|I] (0.25), does downward elimination with named operations (0.5), normalises row 3 (0.5 inside step 13), and finds the inverse by back substitution. The check is correct (0.5).
- The group is capped at 1, so GJ gives 0.25+1+0.5=1.75, and with 10 outside the total is 11.75 (fail).

**Declared ceilings: reachable, but valid only for omitting one component**
- Removing a whole composite performance gives lower totals: about 10–10.5, 11, and 10.75 for the three performances in turn.
- All of these stay below 12. See Finding 1.

**No passing shortcut found.** Every goal has a performance whose omission fails: goal 1 maps to `order-of-factors`, goal 2 to `singular-by-elimination`, goal 3 to `gauss-jordan`. `invert-unique`, the true/false item, is not indispensable. Omitting it still scores 14, which is acceptable.

## 4. Gaps again

**Part B is consistent with the path.** The model solution and rubric use:
- associativity;
- G⁻¹ for a diagonal matrix (goal 3 or a direct check);
- commutation of diagonal matrices (goal 1);
- free-variable back substitution (the classification goal);
- the matrix-vector product as a combination of columns.

**Only the vector-first alternative uses something untaught.** It scales a nonzero homogeneous solution to z=1. This is not a taught skill. It follows from the matrix-vector product as a combination of columns, and it is only an alternative route.

**Revised gap list:**
- Gaps 1 and 2 of my first answer (finding B, and the chain C(BF)=(CB)F) stay "minor" as concepts. Part B raises their stakes: missing the exclusion caps a script at 11.75, a fail. The path never practises regrouping as a proof tool. The linked practice item (2.4 Problem 36) partly mitigates this.
- Gaps 3–7 are unchanged and minor. Gap 3 is the format of the unknown B. Gap 4 is G⁻¹ and commuting diagonals. Gap 5 is the symbolic two-step elimination. Gap 6 is the null vector in 3×3. Gap 7 is 3×3 GJ.

## 5. Cards

- Card 1 is correct and consistent with goal 1.
- Card 2 is correct and matches the proof in goal 2.
- Card 3 is correct. The sentence about a singular matrix is not stated in goal 3. It follows from goal 2 (a missing pivot means no inverse) together with goal 3's "if the left half becomes I, the right half is A⁻¹".
- No shared cards, so no release conditions apply.

## Findings

- **listed (E)** · performance `order-of-factors` and steps `order-*` · The performance text includes "Nachweis beider Gleichungen", but `order-regroup` is not among its listed steps. The declared 11.75 is reached only by omitting the exclusion alone. Omitting the whole composite gives ≤10.5, and the rubric itself says 10 for a blank task 1. The same single-component reading applies to the other two ceilings: 11.75 requires omitting only the inference for `singular-by-elimination`, and only the upward elimination and reading for `gauss-jordan`. All ceilings are reachable and below 12 · Reason for the label: no outcome changes, because every reading stays below the pass mark; only the definition of "omit" is loose.
- **listed (E)** · step `order-products`, with the "GH top-right s" example · A slip in (a) yields "equal for all s", and the rubric gives such a script 14.5 with a false final answer. This sits in tension with the general clause "nicht wesentlich vereinfacht", because the exclusion becomes vacuous · Reason for the label: the rubric names the case explicitly, so a careful grader reaches its intended result and is not misled.
- **listed (E)** · step `order-shapes` · A bare assertion "aus beiden Gleichungen folgt HG=GH", with no stated multiplication, is not clearly covered. The swing is 3.25 points (cap or no cap), because the 0.75 gates the cap on steps 1–4 · Reason for the label: the text excludes unexplained assertions ("lässt offen, warum"), and a stated multiplication by C and F suffices, so a careful grader does not go wrong.
- **listed (E)** · steps `invert-null-vector` and `invert-reason` · "Lösungsfamilie … erkennbar von null verschiedene Wahl genügt" and "bloßer Hinweis auf eine freie Variable genügt nicht" leave the case x=z(2,−1,1) with "z beliebig" unclear · Reason for the label: such a script contains the equivalent argument and earns the credit under "jede gleichwertige Begründung zählt", so no wrong result arises.
- **listed (E)** · step `gauss-jordan-down` · "Umformungen ganzer Zeilen" does not say whether the elimination on M in Task 2 (multiplier t−4=2) can be credited when no row operations on [M|I] are shown · Reason for the label: even if credited, a script without GJ reaches at most 11.25, so the pass decision is unaffected.
- **note** · step `order-regroup` · A single omitted proof ("analog") for one of the two equations costs 3.75 points in total (15→11.25) because it triggers the cap · Reason for the label: this is a design choice about the distribution of points, not an error. The proofs are not literally analogous, because the second needs GD=H.
- **note** · step `gauss-jordan-check` · Only the first column is checked, so slips in other columns survive the check · Reason for the label: this follows the task text, and it is a wish about demand.
- **note** · goal "Die Rechengesetze der Matrizenmultiplikation anwenden" and task item 1(b) · Associativity as a proof tool and the construction B=F·H·G⁻¹·C are never modelled on the path, yet they decide pass or fail · Reason for the label: the skill "anders klammern" is stated in the goal and linked practice exists, so this is a demand wish and not a path that cannot be walked.
- **note** · step `invert-condition` (vector-first example) · The route scales a nonzero solution to z=1, which no goal teaches · Reason for the label: it is only an alternative route, and the model route needs nothing untaught.
- **note** · card 3 · The statement about singular matrices is not stated in goal 3 · Reason for the label: it is true and derivable from goals 2 and 3, so there is no inconsistency.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (laws of multiplication).** The matrices A, B, AB and BA are identical in both editions: AB=[5,1;3,1] and BA=[2,1;6,4]. The 2×3 times 3×2 shape example is the same. The D/H passage is the same: upper right 2b vs −b, lower left −c vs 2c, equal exactly for b=c=0, with a and d free. The image (5 vs 2 highlighted) matches. The comic's four panels, core idea, stumbling block, pilot's question and answer (n² dot products) match. The three lecture time ranges match.

**Goal 2 (invertibility).** The definition, the two-sided inverse and the nonzero-kernel argument match. S=[2,−4;−3,6] with x=(2,1) matches. B=[2,1;4,s] gives s−2, and (1,−2) at s=2 matches. The existence and uniqueness argument matches. The image (2·first + second = 0) is the same. The comic matches: A=[1,2;3,4] with pivots 1 and −2, S·(2,1)=0, and the pilot's [2,1;4,t] with t−2 and t=2. The lecture ranges match.

**Goal 3 (Gauss–Jordan).** The A=[1,−2;3,−5] example matches, with A⁻¹=[−5,2;−3,1], the 3× and 2× row operations, and the check A(−5,−3)=(1,0). C=[1,3;0,2] gives C⁻¹=[1,−3/2;0,1/2] and the check (0,1) in both. The image, the comic panels, the pilot's question (divide row 2 by 2) and the lecture ranges match.

**Prior knowledge.** I checked all 12 texts and every number matches:
- 2(1,2)+(0,1)=(2,5) and the c=2 example giving (7,0).
- The dot-product examples giving 2 and t=4.
- The product examples: c₂₃=2, s=−2, the 2×2 product, and the (−12,13) output.
- The elimination examples: y=3 and −3z=−3.
- The back-substitution example: z=3, y=4, x=1.
- The classification examples with t=2, t=9 and t=8.

**Closing task.** Items 1(a) and 1(b), 2 (with the true/false question) and 3 match. The sizes (2×2, 3×3, 3×3), CF=G, the equations BF=FH and CB=HC, M, t=6, and the check vector (1,0,0) are all the same. The slip rule (≤0.5 in the originating step, correct follow-through, maintained misconception costs dependent steps) matches. Practice links and skip instructions match.

**Scoring and model solution.**
- Model solutions: HG/GH, s=0, D=diag(1/3,2) and B=FDC; pivot 5−t, t=5, x=(2,−1,1); M⁻¹ with rows (5,2,−2), (−2,−1,1), (2,2,−1). I verified M·M⁻¹ row 3 gives (0,0,1) and the check (5,−2,2)→(1,0,0). Both editions match.
- `order-products`, `order-condition`, `order-construction` and `order-regroup` match. In `order-products` the cap is ≤0.25 and the (1,2)-entry-only case gives 14/15. `order-construction` is capped at 0.25 without proof, and the D slip costs ≤0.5. `order-regroup` is 0.5+0.5, with the 10.75 / 11.25 / 15 / 10.5 / 10 examples. The B=(5I−FC)/2 check, (5I₂−G)/2=H at s=0, is valid in both.
- `order-shapes` is 0.25+0.75 in both.
- The joint limit on steps 1–4 is ≤0.75 of 4, with 1+2 together ≤0.25 and 3 and 4 at ≤0.25 each. The 3.25→0.75, 11.75 and 11.5 examples match.
- `invert-pivot`, `invert-condition` (0.5 for a missing case check; the vector-first route gives 0 and 1, total 14), `invert-null-vector` (the t−2 follow-through example) and `invert-reason` match. The joint limit on steps 6–9 is ≤0.25 per step and ≤0.75 total, with the 11.75 / 15 / 11.5 / 11.25 examples, and both editions are the same.
- `invert-unique` is 0.5+0.5, and a "false" verdict caps it at 0.5 in both.
- Gauss–Jordan: start 0.25, down 0.5, up 2 (1.5+0.5, with a 0.25 naming deduction), result 1.75 (cap 1, with 0.5 per direction and 0 for the read-off), check 0.5. The 11.75 and 11.25 examples match. The failed-check example M(−3,2,−2)=(1,0,4) is verified (row 3 gives −6+12−2=4) and matches in both editions.
- Total 15 and pass mark 12 are the same.

**Indispensable performances.** All three have partial points 0.75, 0.75 and 1 and ceiling 11.75, with the same steps and goals in both.

**Cards.** Cards 1, 2 and 3 say the same: (AB)C=A(BC) always holds and AB=BA can fail; the contradiction x=A⁻¹Ax=A⁻¹0=0; and [A|I] with the singular-case remark.

I found no difference in meaning, number, formula, condition, scoring or negation.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:c1fc27dbebe413d6912636c7d1f828abab24e866ce600facec3de9593939dc66`, priorKnowledgeSha256 `sha256:cb187fb81155f3628b4afd92459ec7801a639325c60f64655c6be96a3dd43cbd`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
