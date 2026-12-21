# Reading of the path · Determinanten: Eigenschaften, Elimination und Leibniz-Formel

| | |
|---|---|
| Block | Determinanten: Eigenschaften, Elimination und Leibniz-Formel (`d59125b9-4788-55fd-9835-8b60fa0c25e4`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:d19ae7d53a2ab60c809527a67800c990dbc1dc39c03a5f7ca0fceb1e7499a3ac` |
| priorKnowledgeSha256 | `sha256:d1f6a2b958b007ca7f5270771fc1a96c3a0a4c45d76d622e655fb75152fe7726` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Independent review: Block 22, Determinants (properties, elimination, Leibniz formula)

## 1. The path

**Big question → Goal 1 (three defining properties).**
- **What it teaches.** The axioms det I = 1, sign change under a row swap, and linearity in one row at a time. Consequences are: equal rows or a zero row give 0; det P = ±1 by parity of swaps; det(tA) = tⁿ det A; and det(A+B) ≠ det A + det B in general.
- **What carries it.** The symbolic 2×2 derivation of ad − bc by splitting row 1 and then row 2. The numeric A = [[3,1],[2,3]] case follows: tripling, swapping, splitting (3,1) = (1,3)+(2,−2), 2A, and A+I. The 4×4 permutation example is counted with three swaps, and I checked it. The paragraph "u+tv → 5+3t" and "sum of whole matrices doubles row 1" contrasts single-row linearity with whole-matrix addition.
- **What the learner can do afterwards.**
  - Combine the scaling and addition parts of the linearity property.
  - Solve for a parameter that makes a determinant zero.
  - Count swaps.
  - Explain why the determinant of a whole-matrix sum is not the sum of determinants.
- **Example to general method.** The properties are stated generally first, and the 2×2 derivation is symbolic. That makes the method "decompose by linearity, discard repeated or zero rows" explicit. Well-definedness of parity is asserted only, not shown.
- **Order.** Goal 1 is the natural start, and every later goal uses it.

**Goal 2 (elimination).**
- **What it teaches.** Rules 4–8. Subtracting a row multiple keeps det. The determinant of a triangular matrix is the product of its diagonal. det A = ± d₁⋯dₙ, with the sign taken from the swap count. det A = 0 exactly when A is singular.
- **What carries it.** Three 3×3 examples: one with a swap (pivots 3, 2, 4, det −24), one singular (zero row), and one with a parameter h. The parameter example is done twice, once with a swap and once with R₁←R₁+R₂ and no swap. Both give −4(h−2), and I checked this.
- **What the learner can do afterwards.** Compute det by elimination, state the effect of each step, decide invertibility, and find the parameter value that makes a pivot vanish.
- **Example to general method.** The formula is stated generally, including the sign rule and the no-swap alternative. The proof of rule 7 for a zero on the diagonal ("a zero row arises") is very terse.
- **Order.** It rightly follows Goal 1, since rule 5 is derived from linearity plus equal rows.

**Goal 3 (product and transpose rules).**
- **What it teaches.** det AB = det A · det B and det Aᵀ = det A. From these come det A⁻¹ = 1/det A, det Aᵏ = (det A)ᵏ, column rules, (det Q)² = 1 for orthogonal Q, and the existence argument for S² = D.
- **What carries it.**
  - Proof sketches for both rules. Rule 9 uses "det(AB)/det B satisfies the three properties", and rule 10 uses PA = LU.
  - Numeric checks with A, B and the product AB.
  - Value-only computations such as det(AᵀB⁻¹) and det B³.
  - The rotation matrix with det 1.
  - The diag(−1,4) and −4I₂ examples.
- **What the learner can do afterwards.** Compute determinants of products, powers, inverses and transposes from the given determinant values alone. Transfer row rules to columns, and decide by the sign of det whether a square root S exists.
- **Example to general method.** Explicit. The step "the three properties fix det, so this ratio is det A" silently uses the uniqueness of det. Goals 2 and 4 effectively show this, but no goal states it as a theorem.
- **Order.** Needs Goal 2 (triangular det) and Goal 1 (det P = ±1). The order fits.

**Goal 4 (Leibniz formula).**
- **What it teaches.** det A = Σ det P · a₁α⋯aₙω over n! column orders. It also teaches the 3×3 six-term formula, that the diagonal rule fails for n ≥ 4, and that zeros kill terms.
- **What carries it.** A sparse 4×4 example where row 2 forces column 1. The two surviving terms are −120 and −6, giving −126, and I checked this. The paragraph with symbolic t separates a term that is a nonzero polynomial from its value after substitution.
- **What the learner can do afterwards.** List the surviving column orders by forced choices, assign signs by swap count, and sum.
- **Example to general method.** Explicit: the general formula comes first, then step-by-step selection.
- **Order.** It depends only on Goal 1, so it could sit earlier. Placing it last is harmless. It also makes the task's ban on elimination meaningful.

**Observation on the closing task.** Each item closely mirrors a worked example:
- Item 1 mirrors the last paragraph of Goal 1.
- Item 2 mirrors the two-route h example of Goal 2.
- The S² = −I part of Item 3 is a scalar rescaling of the −4I₂ example.
- Item 4 mirrors the 4×4 and symbolic-t examples of Goal 4.

The task therefore tests following worked patterns more than transfer.

## 2. My solution of the closing task

**Item 1.** det A = 4 and det W = −3. Write d(·) for the determinant of the matrix with the stated rows. Linearity holds in row 2 only, because rows 1 and 3 are fixed.

- d(r₁, r₂+2w, r₃) = det A + 2 det W = 4 − 6 = **−2**.
- d(r₁, 3r₂−w, r₃) = 3·4 − (−3) = **15**.
- d(r₁, r₂+tw, r₃) = 4 − 3t = 0, so **t = 4/3**.
- A+W has rows 2r₁, r₂+w, 2r₃. Pull the factor 2 out of row 1 and out of row 3: det(A+W) = 2·2·d(r₁, r₂+w, r₃) = 4·(4−3) = **4**. Meanwhile det A + det W = 1. The two differ because the sum doubles rows 1 and 3. Linearity holds for one row with the others fixed, so it does not apply to a sum of whole matrices.
- d(r₃, r₁, 3r₂) = 3·d(r₃, r₁, r₂). Swapping rows 1 and 2 gives (r₁, r₃, r₂). Swapping rows 2 and 3 gives (r₁, r₂, r₃). Two swaps give sign +, so the value is 3·4 = **12**.

**Item 2.** Row 1 of M starts with 0, so I swap rows.
- R₁↔R₂ gives [[2,1,0,3],[0,2,1,1],[4,2,3,1],[2,5,q,1]]. The sign flips, so det M = −det(this matrix).
- R₃−2R₁ gives (0,0,3,−5). det is unchanged.
- R₄−R₁ gives (0,4,q,−2). det is unchanged.
- R₄−2R₂ gives (0,0,q−2,−4). det is unchanged.
- R₄−((q−2)/3)R₃ gives (0,0,0,−4+5(q−2)/3) = (0,0,0,(5q−22)/3). det is unchanged.
- U = [[2,1,0,3],[0,2,1,1],[0,0,3,−5],[0,0,0,(5q−22)/3]]. The diagonal product is 2·2·3·(5q−22)/3 = 4(5q−22), so det M = −4(5q−22) = **88 − 20q**.
- det M = 0 exactly when 5q = 22, so **q = 22/5**.
- At q = 22/5 the last row of U is zero, so there are only 3 pivots. By rule 8 (equivalently, fewer than n pivots), M is singular.
- Second route, no swap. R₁←R₁+R₂ gives (2,3,1,4), and det is unchanged. Then:
  - R₂−R₁ = (0,−2,−1,−1)
  - R₃−2R₁ = (0,−4,1,−7)
  - R₄−R₁ = (0,2,q−1,−3)
  - R₃−2R₂ = (0,0,3,−5)
  - R₄+R₂ = (0,0,q−2,−4)
  - R₄−((q−2)/3)R₃ = (0,0,0,(5q−22)/3)
- U′ has diagonal 2, −2, 3, (5q−22)/3. Its product is −4(5q−22) = 88−20q = det M. Every step is of the form Rᵢ − ℓRⱼ with i ≠ j (rule 5), so det is preserved. Nothing was swapped or scaled.
- Comparison. The product of U's diagonal is 20q−88 and equals −det M, which is the sign − for one swap. The product of U′'s diagonal equals +det M, which is the sign + for no swap. The second diagonal entries differ by sign (2 against −2).
- Adding 5R₁ to R₄ leaves det M unchanged (rule 5). Swapping rows 2 and 3 flips the sign (rule 2). The new determinant is **−det M = 20q − 88 = 4(5q−22)**.
- I also verified 88−20q independently by cofactor expansion. That method is not part of this path.

**Item 3.** det A = 4 and det B = −2. A is invertible because det A ≠ 0.
- det AB = 4·(−2) = **−8**.
- det(AᵀB²) = det A · (det B)² = 4·4 = **16**.
- det(A⁻¹Bᵀ) = (1/4)·(−2) = **−1/2**.
- Reversing the columns of A for 3×3 is a single swap of columns 1 and 3. By det Aᵀ = det A the row rules hold for columns, so the value is **−4**. Alternatively, A·P with P the column-reversing permutation matrix has det P = −1 and gives det(AP) = 4·(−1) = −4.
- If S² = B with S real, then (det S)² = det B = −2. A real number's square is ≥ 0, so no such S exists.
- For 2×2, det(−I₂) = (−1)²·1 = 1 > 0, which is consistent with (det S)² = 1. The argument therefore gives no contradiction. For example S = [[0,−1],[1,0]]: S² = [[−1,0],[0,−1]] = −I.
- QᵀQ = I gives (det Q)² = 1, so det Q = ±1. Q = I has det 1. Q = [[0,1,0],[1,0,0],[0,0,1]] is a permutation matrix with one swap, so it is orthogonal and has det −1.

**Item 4.** In N the nonzero entries are:
- row 1: columns 1 and 4;
- row 2: columns 2 and 3;
- row 3: columns 2 and 3;
- row 4: columns 1 and 4.

The surviving column orders are:
- (1,2,3,4): even, +, 5·3·x·1 = 15x.
- (1,3,2,4): one swap, −, 5·1·1·1, giving −5.
- (4,2,3,1): one swap, −, 2·3·x·4, giving −24x.
- (4,3,2,1): two swaps, +, 2·1·1·4, giving +8.

All four are nonzero polynomials. The other 20 contain a zero entry.

det N = 15x − 5 − 24x + 8 = **3 − 9x**, so det N = 0 for **x = 1/3**.

The Leibniz formula for 4×4 has 4! = **24** terms.

The anti-diagonal product corresponds to column order (4,3,2,1).
- For 4×4 this takes two swaps (1↔4, 2↔3), so det P = +1: the sign is **+**.
- For 3×3 the order (3,2,1) takes one swap (1↔3), so det P = −1: the sign is **−**. This matches the term −a₁₃a₂₂a₃₁ in the 3×3 formula.

## 3. Gaps

**No blocking gaps found.** Every item of the closing task can be done with block methods and the listed prior knowledge. The following are minor:

1. **Item 2, a symbolic multiplier.** The multiplier (q−2)/3 contains the parameter q. The worked examples (h in Goal 2, s in the prior invertibility goal) only ever have the parameter in the final diagonal entry, never in a multiplier. The learner needs school-level algebra with a letter and a fraction. **Minor**, and borderline.
2. **Matrix addition and scalar multiples as notation (Goal 1, Item 1).** A+B, A+I, 2A and A+W are used. No listed goal defines matrix addition. The text's examples compute these by rows, and the Linear Combination goal teaches componentwise addition for vectors. **Minor.** The learner can bridge it.
3. **Uniqueness of det for general n (Goal 3).** The proof of rule 9 says "the three properties fix det". General-n uniqueness is only implicit in Goals 2 and 4, and existence is never discussed. No closing-task item depends on it, so it is not a gap for the task. It is a path-level imprecision.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of Block 22 (Determinanten) with part B

## 1. Comparison with the official solution

My first solution agrees with the official one on every number, sign and example.

- **Item 1:** −2, 15, t = 4/3, det(A+W) = 4 versus 1, and 12.
- **Item 2:** U and U₂ are identical, with last diagonal entry (5q−22)/3. det M = 88−20q and q = 22/5. The U product is −det M and the U₂ product is +det M. The final matrix has 20q−88.
- **Item 3:** −8, 16, −1/2 and −4. There is no S² = B, since (det S)² = −2. S² = −I has an example, and det Q = ±1 with I and a one-swap permutation matrix.
- **Item 4:** four terms +15x, −5, −24x, +8, so det N = 3−9x and x = 1/3. There are 24 terms, the 4×4 anti-diagonal sign is + and the 3×3 sign is −.

I re-derived all of these independently, including the block factorisation (5−8)(3x−1). I found no mathematical error in the official solution, the examples or the cards.

Differences that do not change any value:
- I used a cofactor expansion as a private check of 88−20q. It is outside the path and I did not use it for q.
- The official text adds inversion counting for the signs and a remark about x = 0. These are extras.
- The official sign remark "Das Minuszeichen im Produkt für U₂ …" states the sign relation only implicitly. The step text makes the intended answer clear.

Step arithmetic of the rubric: the four blocks sum to 4.5 + 5.0 + 4.75 + 5.75 = 20. The internal splits are consistent: prop-sum 1+1+0.5+1, elim-value 1.25+1.25+1, big-value 4×0.75+0.75.

## 2. My grade (first solution)

| Block | Step ledger | Sum |
|---|---|---|
| Item 1 | prop-split 0.25, prop-combination 0.25, prop-backward 0.25, prop-sum 3.5 (factors 2·2, decomposition 4−3, value 4, explanation), prop-exchange 0.25 | 4.5 |
| Item 2 | elim-reduce 0.5, elim-value 3.5 (1.25+1.25+1), elim-backward 0.5, elim-second 0.25, elim-ops 0.25 | 5.0 |
| Item 3 | prod-product 2.25, prod-inverse 1.5, prod-columns 0.25, prod-square 0.5, prod-orthogonal 0.25 | 4.75 |
| Item 4 | big-terms 0.75, big-signs 0.5, big-value 3.75, big-backward 0.5, big-count 0.25 | 5.75 |

The total is 20/20. A strict grader might ask for the multiplication behind S² to be shown, a risk of at most 0.25. A learner who followed the path and worked as I did passes comfortably.

## 3. Fair grading

**(a) Other correct methods.** All of the following keep full credit under the step texts:
- multilinear expansion of det(2r₁, r₂+w, 2r₃) (prop-sum);
- a permutation-and-scaling matrix with det 3 (prop-exchange);
- another pivot choice in route 1, or another first step in route 2 (elim-reduce, elim-value, elim-second);
- det Bᵀ / det A for det(A⁻¹Bᵀ), and det(AP) for the column reversal;
- any 2×2 square root of −I, and −I₃ or diag(1,1,−1) for det −1;
- inversion counting and the block grouping (5−8)(3x−1), if derived from the four terms.

I found no correct taught route that a literal grader must penalize. The two required methods are expressly in the task text: the diagonal product for q, and the Leibniz formula with no elimination or cofactors. The rubric enforces both consistently.

**(b) Small errors.** The general rule (at most 0.5, only in the originating step, follow-ups full) works in the probes below. One gap remains, in the comparison point of `elim-value`; see the findings.

**(c) Performance probes.** For each, I took out the named core and kept everything else maximal.

*P1 `row-linearity-sum` (prop-sum 3.5, declared ceiling 16.75).*
- **Omission:** the script pulls out the factors 2 or writes a bare 4, but never links 4·(det A + det W). Everything else is perfect.
  - Items 2–4 give 15.5, the four 0.25 steps of item 1 give 1.0, and prop-sum gives at most 0.25. Total 16.75 (16.5 if the cap is not awarded), so it fails.
- **Different valid method:** 4·4 + 4·(−3) = 4. prop-sum gets 1+1+0.5+1 = 3.5, total 20.
- **Slip:** det W misread as +3 in the first line costs prop-split 0.25. The follow-ups (10, 9, t = −4/3, 28) are consistent, so the total is 19.75. A slip "2·2·1 = 2" costs 0.5 in the value part, total 19.5.

*P2 `pivot-determinant` (elim-value 3.5, declared ceiling 16.75).*
- **Omission:** the script gives U and U₂ with the step effects and reads q from the vanishing last diagonal entry. det M is not computed from either product.
  - elim-reduce 0.5, elim-backward 0.5 (reading the zero at the only variable factor is allowed), elim-second 0.25, elim-ops 0.25 (a bare 20q−88), elim-value at most 0.25.
  - Items 1, 3 and 4 give 15.0, so the total is 15.0 + 1.5 + (0 to 0.25) = 16.5 to 16.75. It fails.
- **Different valid method:** swapping R1↔R4 gives diagonal (2, −4, 3, (22−5q)/6) with product 20q−88, and det M = 88−20q after one swap. Route 2 is the official one. Full 20.
- **Slip:** R3−2R1 written as (0,0,3,−4) in route 1 gives the last entry (4q−20)/3, own det M = 80−16q and q = 5.
  - elim-reduce loses at most 0.5. elim-value (1.25 + 1.25), elim-backward, elim-second and elim-ops stay full on own values.
  - The comparison point (1) is unclear, because route 2 gives 88−20q (see the findings). The total is 18.5 to 19.5, a pass.

*P3 `product-and-transpose-rules` (3.75, declared ceiling 16.75).*
- **Omission:** bare −8, 16 and −1/2, with only det AB = 4·(−2) and an isolated det A⁻¹ = 1/4.
  - prod-product 0.25 and prod-inverse 0.25 fall under the shared cap of 0.5. prod-columns 0.25, prod-square 0.5 and prod-orthogonal 0.25 are full.
  - Items 1, 2 and 4 give 15.25, so the total is 15.25 + 1.0 + 0.5 = 16.75. It fails. The Q computation cannot substitute, as stated in the step.
- **Different valid method:** det(AᵀB²) = det A·det B·det B and det Bᵀ/det A. Full 20.
- **Slip:** (−2)² written as −4 costs 0.5 in prod-product, total 19.5.
  - The misconception det A⁻¹ = det A triggers the cap: 20 − 3.75 + 0.5 = 16.75, a fail.

*P4 `signed-leibniz-expansion` (big-value 3.75 + big-backward 0.5, declared ceiling 16.25).*
- **Omission:** all four terms listed as candidates with orders and signs, and no sum or x.
  - big-terms 0.75, big-signs 0.5, big-value exactly 0.5, big-backward 0, big-count 0.25.
  - Items 1–3 give 14.25, so the total is 14.25 + 2.0 = 16.25. It fails and the ceiling is attainable.
- **Block route:** a block route without derivation gives big-value at most 0.5 and big-backward 0, so the total is at most 15.0.
- **Different valid method:** a derived grouping (5−8)(3x−1) gets 20.
- **Slip:** the sign of the (4,2,3,1) term taken as + costs big-signs at most 0.5. The sum 39x+3 and x = −1/13 are credited as own values, so the total is 19.5.

**Pass without an indispensable performance?** No. All four ceilings are arithmetically correct (20 − steps + partial points) and lie below 17. Each of the four goals has one performance whose omission fails, and the declared ceilings are reachable. Only 0.25 separates three ceilings from the pass mark. That is acceptable only because the caps are explicit; see the findings for the 0.25.

**Distribution of points.** A script can skip the S² question, the det Q question, the column reversal and the anti-diagonal signs (1.25 points in total) and still pass at 18.75. Goal 3 is therefore protected only by the mixed-product evaluations.

## 4. Gaps again

Part B does not create a blocking gap.
- **Inversion counting:** it appears as an accepted alternative in big-signs and big-count and in the model solution. Goal 4 teaches only swap counting, so this is untaught but optional.
- **Parameter in a multiplier:** the official U needs (q−2)/3, which my gap 1 anticipated. It stays minor.
- **Matrix addition (A+W):** still minor.
- **Uniqueness and existence of the determinant:** still an imprecision in goal 3 that no task item uses.
- **Elimination matrices have det 1:** the Zeilenoperationen alternative in elim-ops uses this. It follows from rule 7, so it is covered.

## 5. Cards

The three block cards are correct and consistent with the path.
- **Card 1:** the three properties, as in goal 1.
- **Card 2:** the pivot product with sign −1 per swap, the zero row, the singular criterion, and division by s after scaling all match goal 2.
- **Card 3:** (det A)(det B), 1/det A and det A, with invertibility stated as a condition. This matches goal 3.

The shared Leibniz and cofactor card has correct content: n! products with the sign of the permutation matrix, and C_ij = (−1)^{i+j} det M_ij. Its release needs both "Eine Determinante mit der Leibniz-Formel entwickeln" and the additional cofactor goal, so it is not shown early. The block itself has no card for goal 4 until that later goal is passed.

## Findings

- **listed (E)** · step `big-value` · The boundary between "als Summanden von det N ausgewiesen" (3 points) and "nur als Kandidaten aufgelistet" (exactly 0.5) is not defined. The task itself calls the items to list "Summanden". A script that lists the four signed terms under that name, with no det N and no x, would give 18.75 (a pass) under the generous reading and 16.25 (a fail) under the strict one. · Reason for the label: the cap on the whole step ("Ohne erkennbare Summe … 0,5", which has priority) and the "Kandidaten" sentence describe exactly this script, so a careful grader reaches 0.5; no wrong result for a careful reading.
- **listed (E)** · step `prop-sum` · The cap "höchstens 0,25" names fragments (a bare factor, a bare value, an isolated decomposition) but not which earns the 0.25. The declared ceiling of 16.75 assumes it is awarded; the true ceiling is 16.5 or 16.75. · Reason for the label: both values are below 17, so no pass/fail result changes.
- **listed (E)** · step `elim-value` · The declared partial 0.25 is earned only by a complete single route with its signed diagonal product. That evidence already shows the core method on one form. A script with no diagonal-product evaluation at all tops at 16.5, so the ceiling of 16.75 is 0.25 above that case. · Reason for the label: it is an imprecision of the ceiling, not a wrong grade; the script fails under both readings.
- **listed (E)** · step `elim-value` · The comparison point (1 P) is not defined when a slip in one route makes the two own det M values disagree. In the slip script above, a grader may give 0 or 1 for the comparison. · Reason for the label: the total is between 18.5 and 19.5, so the pass is unaffected.
- **listed (E)** · step `big-terms` · The sentence "Bei x=0 verschwinden die zwei Produkte …" sits inside the step text although the task does not ask for it. It is unclear whether it is required. · Reason for the label: the step opens with "Listet die vier … auf", and a careful grader gives full points for the correct list.
- **note** · steps `big-signs` and `big-count` · The model solution and rubric accept inversion counting (0, 1, 5, 6 and 6 versus 3), which no goal teaches. The swap route is taught and sufficient. · Reason for the label: it only widens credit and blocks no path.
- **note** · steps `elim-value`, `prod-product` and `prod-inverse` · The group caps are all-or-nothing. Omitting only the mechanical second diagonal product costs 3.25 points, and a bare second mixed expression leaves 0.5 of 3.75. With a pass mark of 17 of 20, any such script fails. · Reason for the label: this is a distribution-of-points wish; the task text demands both parts and the caps are explicit.
- **note** · task items `S²=B`, det Q and column reversal · Together with big-count, these Goal 3 and Goal 4 applications carry only 1.25 points, so a script can skip all of them and still pass. · Reason for the label: it concerns point weighting only; each goal has an indispensable performance.
- **note** · general · The closing task closely mirrors the worked examples: Item 1 mirrors the last paragraph of Goal 1, Item 2 mirrors the two-route h example, and Item 4 mirrors the sparse 4×4 and symbolic-t examples. It therefore tests following taught patterns more than transfer. · Reason for the label: all required skills are taught and tested, so this is a wish about demand.
- **note** · task item 2 (gap) · The elimination multiplier (q−2)/3 contains the parameter. The examples only carry the parameter in the last pivot. · Reason for the label: school algebra bridges it.
- **note** · cards · Goal 4 has no card of its own in this block. Its shared card is correct but is released only after the later cofactor goal is passed. · Reason for the label: no error; the release condition is respected.

Verdict: confirmed

## Call 3 · English edition

# Audit

Each item was read in both editions and the arithmetic recomputed independently. Every number, sign, list item, negation, condition and cap matched. The English edition also reads coherently on its own.

## Learning goals

**Goal 1, three defining properties**
- The property list 1, 2, 3(a), 3(b) is identical, as are the consequences (equal rows → 0, zero row → 0, det P = ±1, det(tA) = tⁿ det A, det(A+B) ≠ det A + det B).
- The 2×2 four-term split gives ad − bc in both.
- Recomputed values agree in both editions:
  - A = [[3,1],[2,3]] has det 7.
  - The exchange gives −7 (2·1 − 3·3), tripling row 1 gives 21, and the split gives −3 + 10 = 7.
  - det 2A = 28, not 14. det(A+I) = 14, not 8.
  - The rows-(2,4,1,3) permutation is a 4-cycle, reached by three exchanges, so its det is −1.
- Same first row, second rows u and v: determinants 5 and 3 → 5+3t, zero at t = −5/3; the sum has det 2(5+3) = 16 (checked as [[4,−2],[2,3]] = 16).
- The goal image and all four comic panels match, including M = [[5,2],[1,2]] with det 8, det 3M = 9·8 = 72, and det P = −1.

**Goal 2, elimination**
- Rules 4–8 match. det A = ±d₁⋯dₙ has the same sign rule in both editions, and the "no exchange by adding a row" remark is the same.
- Recomputed:
  - [[0,2,1],[3,1,0],[6,4,5]] has pivots 3, 2, 4, so det = −24.
  - [[1,2,3],[2,5,4],[1,3,1]] has row (0,1,−2) twice, so det = 0.
  - Rows (0,2,1),(2,0,1),(0,4,h): swap route gives diagonal 2, 2, h−2 and det = −4(h−2); no-swap route gives 2, −2, h−2, the same value; the third pivot is missing at h = 2.
  - B = [[2,1,0],[4,5,1],[0,3,4]] gives pivots 2, 3, 3 and det 18.
- The scaling-by-s remark ("divide by s") matches.
- The goal image and comic panels and sentences match.

**Goal 3, product and transpose rules**
- Rules 9 and 10, the singular-B case, the det(AB)/det B argument, and the PA = LU transpose argument match.
- Recomputed: AB = [[6,4],[11,5]] gives 30 − 44 = −14 = 7·(−2); det(AᵀB⁻¹) = −7/2; det B³ = −8; (25+144)/169 = 1; AC = [[11,4],[19,5]] gives −21 = 7·(−3).
- The S² = D paragraph matches. det diag(−1,4) = −4 against (det S)² ≥ 0. The matrix with rows (0,−2),(2,0) squares to −4I₂.
- Panel 4 (5, −3 → −15, 1/5, 45) matches.

**Goal 4, Leibniz formula**
- The n! sum, the half-and-half signs for n ≥ 2, the six-term 3×3 formula and the "diagonal rule only for 3×3" remark match.
- M: orders (2,1,3,4) → −120 and (4,1,2,3) (3 inversions) → −6; the other 22 terms vanish; det = −126. Both editions agree.
- The symbolic-contribution paragraph checks out in both: rows (t,2,0),(3,1,0),(0,0,−2) give −2t and +12, the first term vanishes at t = 0, and the two cancel at t = 6.
- Panel 4: B gives −6 + 40 = 34, which equals −2·det[[3,4],[5,1]] = 34.

**Lecture links, practice links, prior-knowledge index**
- All time ranges and caption notes match. The practice links name the same problem-set, exam and final-exam problems with the same scope notes.
- The 20 prior goals and 12 task-only goals have identical titles in order and identical IDs. I recomputed every numeric example in the prior texts, including the null-space, rank, special-solution, independence, basis, orthogonality, orthonormal and LU examples. All agree and are correct in both editions.

## Closing task

- **Item 1:** the data are the same (det A = 4, det W = −3) and the same six requests are made. Recomputed: −2, 15, t = 4/3, det(A+W) = 4·(4−3) = 4 against 1, and 3·4 = 12 (two exchanges).
- **Item 2:** M is identical entry by entry. Recomputed: U has last diagonal entry (5q−22)/3, det U = 20q − 88, det M = 88 − 20q, zero at q = 22/5. U₂ has diagonal 2, −2, 3, (5q−22)/3 and gives the same det M. The final matrix (add 5·R1 to R4, swap R2/R3) has det 20q − 88. Both editions ask for the same comparison of signs and forbid a new elimination.
- **Item 3:** det AB = −8, det(AᵀB²) = 16, det(A⁻¹Bᵀ) = −1/2, reversed columns → −4, (det S)² = −2 impossible, S = [[1,−2],[1,−1]] squares to −I (verified), det Q = ±1 with I and a one-exchange permutation matrix.
- **Item 4:** N is identical. The four surviving orders (1234, 1324, 4231, 4321) give +15x, −5, −24x, +8, so det N = 3 − 9x and x = 1/3. Inversion counts 0, 1, 5, 6 match. There are 24 terms, the 4×4 anti-diagonal sign is +, and the 3×3 sign is −.
- The closing paragraph (justify with data, equivalent methods, ≤ 0.5 slip cost only in its own step, follow-through, maintained misconception, no time limit) is the same.

## Scoring rules (all 20 steps)

- The point values match in every step. Totals: 4.5 + 5.0 + 4.75 + 5.75 = 20, pass mark 17 in both.
- Internal splits match:
  - `prop-sum`: 1 + 1 + 0.5 + 1 = 3.5, with the 0.25 cap when the link is missing.
  - `elim-value`: 1.25 + 1.25 + 1 = 3.5, with the 0.25 cap when a route or its evaluation is missing.
  - `prod-product` is 0.25 + 2, and `prod-inverse` is 1.5. They share the cap: ≤ 0.5 in total, ≤ 0.25 each, when a mixed expression is unevaluated or rests on a misconception such as det A⁻¹ = det A.
  - `big-value`: 4 × 0.75 + 0.75 = 3.75, with 3 for four signed terms without collecting, 0.5 for candidates only, and no credit for elimination or cofactors.
  - `big-backward` is zero without the learner's own Leibniz sum.
- Omitted performance, correct alternative, minor slip:
  - An omitted performance gives the same ceiling in both editions.
  - Alternative pivot choices, alternative groupings such as (5−8)(3x−1), and the product-rule routes (including a determinant-3 matrix for `prop-exchange`) are accepted in both.
  - A slip costs ≤ 0.5 points in its own step in both editions, with the same follow-through rule.
  - The requirement that det M and q come from a diagonal product (`elim-backward`) is the same.
- The general grading paragraph (maintained misconception, independent work, caps taking precedence, group caps) is the same.

## Indispensable performances

Ceiling arithmetic is identical in both editions:
- `row-linearity-sum`: 20 − 3.5 + 0.25 = 16.75.
- `pivot-determinant`: 20 − 3.5 + 0.25 = 16.75.
- `product-and-transpose-rules`: 20 − (2.25 + 1.5) + 0.5 = 16.75.
- `signed-leibniz-expansion`: 20 − (3.75 + 0.5) + 0.5 = 16.25.

All four fall below 17 in both editions.

## Cards

- The three block cards (three properties; elimination and det = 0 with the "divide by s" clause; det AB, A⁻¹, Aᵀ with A invertible for A⁻¹) are identical.
- The shared Leibniz/cofactor card has the same text, shared-card ID and required goals, including the additional cofactor goal.

# Result

## Divergences
None.

English edition: equivalent

