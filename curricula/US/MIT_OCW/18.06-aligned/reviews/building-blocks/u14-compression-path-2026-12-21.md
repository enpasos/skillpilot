# Reading of the path · Kompression in einer guten Basis

| | |
|---|---|
| Block | Kompression in einer guten Basis (`d04f4760-2510-5e42-93e8-0ee7d2b46147`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:0dcb59b455d8fb13a06ddc598d3d93765d196194f2d186f7f4bf9c7c39fe7667` |
| priorKnowledgeSha256 | `sha256:2c0cb603210dde8e3934d76948fe72454a53c12b612f91144ed46984e910a049` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 34, "Kompression in einer guten Basis"

## 1. The path

The block has a single goal, and everything is on one card.

**What the goal teaches.** The learner picks basis coefficients for a signal, rebuilds an approximation from them, and justifies the choice by the squared error.

**How it builds up:**
- The standard basis is a poor basis for smooth signals.
- The basis change c = W⁻¹x is lossless. Compression sets the dropped coefficients to 0.
- The error is the sum of the dropped parts c_i w_i. Expanding its squared length gives diagonal terms plus cross terms.
- For an orthogonal basis the cross terms vanish, so the error is the sum of the c_i²·w_iᵀw_i of the dropped parts.
- In an orthogonal basis the coefficients come from c_i = w_iᵀx/w_iᵀw_i, and x̂ is the projection onto the span of the kept vectors, hence the nearest vector there.
- To keep k coefficients, take the k largest c_i²·w_iᵀw_i, not the k largest |c_i|, unless the basis is orthonormal.
- In a non-orthogonal basis:
  - the coefficients need W⁻¹;
  - dropping one part still costs exactly its squared length;
  - dropping two or more adds cross terms;
  - x̂ is in general not the nearest vector in the span, and the nearest vector would need other coefficients that must also be transmitted.

**Which example carries which step:**
- **R⁴ example.**
  - Orthogonal basis (1,1,1,1), (3,1,−1,−3), (1,−1,−1,1), (1,−3,3,−1).
  - Carries the dot-product coefficients, the part lengths and the reconstruction.
  - Shows the error equals the sum of the dropped parts.
  - Shows that keeping pixels is much worse (106 against 1.8).
  - I checked the numbers and they are consistent.
- **R² example.**
  - Basis (3,4), (1,1).
  - Carries the non-orthogonal case: the coefficients come from W⁻¹ (the inverse is correct).
  - The smaller coefficient (c₁ = 2) is the better one to keep, because the shorter part is dropped.
  - Cross term: ‖x‖² = 100 + 18 + 2·2·3·7.
  - The true nearest multiple of w₁ has error 9/25, not 18.
- **R³ example (f₁, f₂, f₃).**
  - Retransmitting versus refitting.
  - For the best single coefficient, compare the residuals of the actually possible reconstructions, and the zero signal if "at most one" is allowed.
  - A cross term can be negative.

**Is the step from example to method explicit?**
- For the orthogonal case, yes. The general formulas and the selection rule come before the example.
- For the non-orthogonal case it is only partly explicit. There are general statements (cross terms appear, x̂ is not nearest), but the procedure "best k coefficients" is not given as a method. It is only hinted in one sentence of the third example ("compare the residuals of the possible reconstructions").
- That is enough for the task, but it is terse.

**Effect of the order.**
- Orthogonal first and non-orthogonal as contrast is a good order.
- The first error formula uses a sum over "i ≠ j" without saying that ordered pairs give the factor 2. The factor only becomes visible later in "2·2·3·7".
- Everything sits in one long dense card, so there is no staged progression within the block.
- The goal image shows only the orthogonal case.

**What the learner can do afterwards:**
- compute coefficients by dot products in an orthogonal basis;
- rank the parts by c_i²|w_i|² and compute reconstruction and error;
- solve Wc = x in a non-orthogonal basis (by W⁻¹ or, via prior knowledge, elimination);
- compare all single or pairwise choices by residuals;
- explain with cross terms why the choice and the error differ;
- find the nearest vector by normal equations (prior goal).

## 2. My solution of the closing task

### Part 1: x = (21, 11, 9, 7)

**Orthogonality.** The six dot products are all 0, for example w₂·w₃ = 1 − 1 = 0 and w₂·w₄ = −1 + 1 = 0. The squared lengths wᵢᵀwᵢ are 4, 4, 2, 2.

**Coefficients.**
- c₁ = 48/4 = 12
- c₂ = (21 + 11 − 9 − 7)/4 = 4
- c₃ = (21 − 11)/2 = 5
- c₄ = (9 − 7)/2 = 1

Check: 12w₁ + 4w₂ + 5w₃ + w₄ = (21, 11, 9, 7). ✓

**Part lengths c_i²·wᵢᵀwᵢ.** 576, 64, 50, 2. Their sum is 692 = ‖x‖² = 441 + 121 + 81 + 49. ✓

**Best pair.** The two largest parts are 576 and 64, so keep c₁ and c₂.
- x̂ = 12w₁ + 4w₂ = (16, 16, 8, 8).
- x − x̂ = (5, −5, 1, −1).
- Squared error: 25 + 25 + 1 + 1 = 52 = 50 + 2. ✓

**Two largest |c|.** The two largest are 12 and 5, so keep c₁ and c₃.
- x̂ = 12w₁ + 5w₃ = (17, 7, 12, 12).
- x − x̂ = (4, 4, −3, −5).
- Squared error: 16 + 16 + 9 + 25 = 66 = 64 + 2. ✓

**Explanation of the difference.** w₂ has squared length 4 and w₃ has squared length 2. So c₂ = 4 gives a longer part (64) than c₃ = 5 (50). The basis is orthogonal but not orthonormal, so the order of |c_i| differs from the order of the part lengths.

**No closer vector in span(w₁, w₂).**
- The error is 5w₃ + w₄. It is orthogonal to w₁ and w₂ because the basis is orthogonal, so it is orthogonal to the whole plane.
- For any v = aw₁ + bw₂, we have x − v = (x − x̂) + (x̂ − v), with x̂ − v in the plane.
- By Pythagoras, ‖x − v‖² = 52 + ‖x̂ − v‖² ≥ 52, with equality only for v = x̂.

### Part 2: y = (26, 11, 20)

**Coefficients.** Solve Wc = y by elimination.
- Row 3 gives 2a + 5b = 20.
- Row 2 gives a + 3b = 11.
- Together: a = 11 − 3b, so 22 − b = 20, giving b = 2 and a = 5.
- Row 1 then gives c = 26 − 20 = 6.

So c = (5, 2, 6). Check: (10, 5, 10) + (10, 6, 10) + (6, 0, 0) = (26, 11, 20). ✓

**Parts and squared lengths.**
- 5f₁ = (10, 5, 10), squared length 25·9 = 225.
- 2f₂ = (10, 6, 10), squared length 4·59 = 236.
- 6f₃ = (6, 0, 0), squared length 36.

**Two coefficients.** Dropping a single part costs exactly its length, so the candidates are:
- drop part 3: 36;
- drop part 1: 225;
- drop part 2: 236.

The optimal pair is therefore {c₁, c₂}.
- Reconstruction: (20, 11, 20).
- Error vector: (6, 0, 0).
- Squared error: 36.

**Two largest |c|.** These are 6 and 5, so the pair is {c₁, c₃}.
- Reconstruction: (16, 5, 10).
- Error: 2f₂ = (10, 6, 10), squared 236.
- This is far worse than 36, so the two largest |c| are not equally good.

**Nearest vector in span(f₁, f₂).**
- Normal equations: AᵀA = [[9, 23], [23, 59]] and Aᵀy = (103, 263).
- The determinant is 2. This gives a = (59·103 − 23·263)/2 = 14 and b = (9·263 − 23·103)/2 = −1.
- Nearest vector: 14f₁ − f₂ = (23, 11, 23).
- Error (3, 0, −3), squared error 18.
- Equivalent route: the span is the plane x = z, and projecting y gives the same point.

**Does the camera deliver it?** No.
- The camera sends (5, 2) and gets (20, 11, 20) with error 36. The nearest vector would need the coefficients (14, −1), which the camera does not send.
- The error 6f₃ is not orthogonal to the plane: f₃·(1, 0, −1) = 1 ≠ 0.
- Check: 36 = 18 + ‖(23, 11, 23) − (20, 11, 20)‖² = 18 + 18. ✓

**One coefficient.**
- Keep c₁: x̂ = (10, 5, 10), error (16, 6, 10), squared 256 + 36 + 100 = 392.
- Keep c₂: x̂ = (10, 6, 10), error (16, 5, 10), squared 256 + 25 + 100 = 381.
- Keep c₃: x̂ = (6, 0, 0), error (20, 11, 20), squared 921.
- Zero signal: ‖y‖² = 1197, which is worse.

Optimal: keep c₂, with x̂ = (10, 6, 10) and error 381.

**Comparison with the dropped parts.**
- The dropped parts are 5f₁ and 6f₃: 225 + 36 = 261.
- The difference is 381 − 261 = 120.
- Expansion: ‖5f₁ + 6f₃‖² = 225 + 36 + 2·5·6·(f₁·f₃) = 261 + 60·2, because f₁·f₃ = 2.
- The cross term is 120. ✓

**Probe.**
- For (g, 11, 20), rows 2 and 3 still give a = 5 and b = 2, so only c₃ = g − 20 changes.
- The parts are 225, 236 and (g − 20)².
- The error when keeping only c₃ is always 921, since the dropped part is 5f₁ + 2f₂ = (20, 11, 20).
- For comparison, the error when keeping only c₂ is 225 + c₃² + 20c₃.

Take g = 4. Then c = (5, 2, −16), and 5f₁ + 2f₂ − 16f₃ = (4, 11, 20). ✓
- The parts are 225, 236 and 256, so part 3 is uniquely longest.
- Sending only c₃ gives x̂ = (−16, 0, 0) and error 921.
- Keeping c₂ instead gives x̂ = (10, 6, 10), error (−6, 5, 10), squared 36 + 25 + 100 = 161 < 921. ✓
- Keeping c₁ gives error (−6, 6, 10), squared 172, also smaller.

Other valid values are g = 0..4 and g = 36..38. For g = 36 the part is 256 and the error from keeping c₂ is 801.

### Part 3

**Condition.** ‖au + bv‖² = a²‖u‖² + 2ab·uᵀv + b²‖v‖².
- The squared lengths add for all real a, b exactly when 2ab·uᵀv = 0 for all a, b.
- Choosing a = b = 1 gives uᵀv = 0, so the condition is necessary.
- It is sufficient because then the cross term is 0 for every a, b.

So the condition is that u and v are orthogonal.

**Part 1.** All basis vectors are mutually orthogonal, so for any two dropped parts the sum of lengths is the error. For example 50 + 2 = 52 and 64 + 2 = 66, both confirmed above.

**Part 2.** The dot products of the f's are:
- f₁·f₂ = 23
- f₁·f₃ = 2
- f₂·f₃ = 5

The sum of the lengths of the two dropped parts is therefore too small, and the cross terms are:

| Kept | Cross term | Sum of lengths | Error |
|---|---|---|---|
| c₂ | 120 | 261 | 381 |
| c₁ | 2·2·6·5 = 120 | 272 | 392 |
| c₃ | 2·5·2·23 = 460 | 461 | 921 |

Dropping a single part has no cross term (36, 225 and 236).

**Advantages of an orthogonal basis.**
- Coefficients: each is one dot product divided by the squared length, with no system to solve (Part 1). In Part 2 a 3×3 system had to be solved.
- Selection: the error is the sum of the dropped parts, so rank the parts c_i²|w_i|². Each part's contribution is independent, with no recomputation. Ranking by |c| can fail (c₃ = 5 against c₂ = 4).
- Approximation in the plane: the transmitted coefficients automatically give the nearest vector (52 in Part 1, with no extra coefficients). In Part 2 the nearest vector has error 18 against the camera's 36 and needs the different coefficients (14, −1).

**Method note.** I solved Wc = y by elimination instead of using W⁻¹. The path (via prior knowledge) teaches elimination and back substitution, so this is equivalent.

## 3. Gaps

I found no blocking gap.

1. **Goal text and Part 2: W⁻¹ for 3×3.**
   - The goal says non-orthogonal coefficients need W⁻¹.
   - The listed prior knowledge does not include computing an inverse. The invertibility goal defers this to "the next goal", which is not listed.
   - The task gives no W⁻¹, but solving Wc = y by elimination is available.
   - **Minor.**
2. **Goal text, error formula.** The sum over i ≠ j is written without saying that ordered pairs give a factor 2. The factor is only visible in the R² example and in the prior orthogonality goal.
   - **Minor.**
3. **Part 2, probe.** The learner must find an integer g in 0..255 where the "longest part" rule fails.
   - Nothing in the path shows how to search for such a counterexample or analyse a parameter family. Only a single-instance contrast (R² example) is shown.
   - The learner can work by trial with a specific g. Elimination with a symbolic g is also within prior knowledge.
   - **Minor.**
4. **Part 3, necessary and sufficient.** The "for all a, b" argument (choosing a = b = 1) is not in the path but is school algebra. The expansion and the iff statement for orthogonality are in the goal and the prior goal.
   - **Minor.**
5. **Part 1, "no closer vector in the plane".**
   - The goal text asserts that x̂ is the nearest vector without proof.
   - The proof via Pythagoras is in the prior projection goals (Normalgleichungen, projection onto a line).
   - The learner must connect it with the orthogonality of the error to the kept vectors.
   - **Minor.**
6. **Part 2, "optimal pair" and "best single coefficient".**
   - "Compare the residuals of all possible reconstructions" is given in the third example for one coefficient.
   - "Dropping one part costs exactly its length" is stated in the goal.
   - Together they are enough.
   - **No gap**, though the method is only implicit.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 34, "Kompression in einer guten Basis"

## 1. Comparison with the official solution

I recomputed the official numbers independently and found no mathematical error in the model solution or the scoring steps. All three worked examples in the header (7.75 each) add up.

| Item | First answer | Official | Verdict |
|---|---|---|---|
| T1 coefficients | 12, 4, 5, 1; lengths 4, 4, 2, 2 | same | agree; Σ parts = 692 = ‖x‖² |
| T1 parts | 576, 64, 50, 2 | same | agree |
| T1 best pair | {c₁,c₂}, (16,16,8,8), 52 | same | agree |
| T1 largest \|c\| | {c₁,c₃}, (17,7,12,12), 66 | same | agree |
| T1 nearest vector | error is 5w₃+w₄, orthogonal to the plane, Pythagoras | error ⟂ w₁,w₂ | equivalent route |
| T2 coefficients | (5,2,6) by elimination | same; F⁻¹ also correct | agree |
| T2 parts | 225, 236, 36 | same | agree |
| T2 best pair | {c₁,c₂}, (20,11,20), 36 | same | agree |
| T2 largest \|c\| | {c₁,c₃}, error 236 | same | agree |
| T2 nearest vector | (23,11,23) = 14f₁−f₂ by normal equations (det 2), error 18 | same by averaging | agree |
| T2 single | 392, 381, 921 → c₂, (10,6,10), 381 | same | agree |
| T2 cross term | 261 + 2·5·6·2 = 381 | same | agree |
| T2 probe | g=4, 921 vs 161; I also listed valid g = 0..4 and 36..38 | g=4 | agree; my set is right: keeping c₂ costs (g−10)²+125 and c₃ must be longest |
| T3 condition | orthogonality, with a=b=1 for necessity | same | agree |

Intermediate claims of my first answer that I rechecked:
- Normal equations: AᵀA = [[9,23],[23,59]], Aᵀy = (103,263), a = 14, b = −1.
- 36 = 18 + 18.
- Cross terms for keeping c₁ and c₃: 120 and 460, giving 392 and 921.
- g=36: error 801.

All are correct. The goal-text examples (R⁴, R², R³) also check out, including W⁻¹ and 9/25.

## 2. Grade of my first solution under the rubric

| Step | Earned | Reason |
|---|---|---|
| `comp-orth-coeffs` | 0.5 | coefficients and lengths all correct |
| `comp-orth-keep` | 2.5 | choice and rule (2) + row/52 (0.25) + explained comparison with the magnitude rule (0.25) |
| `comp-orth-size` | 0.25 | |
| `comp-orth-closest` | 0.25 | |
| `comp-coeffs` | 0.5 | elimination |
| `comp-pieces` | 0.5 | |
| `comp-pair` | 1 | 0.5 + 0.25 + 0.25 |
| `comp-size` | 0.25 | g=4 |
| `comp-single` | 2.5 | choice 0.5, row 0.25, both explanations 1.75 |
| `comp-closest` | 0.75 | |
| `comp-why` | 1 | |

Sum: 0.5+2.5+0.25+0.25 = 3.5; +0.5+0.5+1+0.25 = 5.75; +2.5 = 8.25; +0.75 = 9.0; +1 = 10.0.

Total 10/10, so this learner passes.

The Part 1 explanation of why cross terms vanish sits in my Part 3. The step text allows evidence "an jeder Stelle", so this is credited.

## 3. Fair grading

### (a) Alternative correct methods

These all receive full credit under the step texts:
- Direct comparison of all six pair errors, or all three single errors.
- Elimination or F⁻¹ for the coefficients.
- Normal equations, averaging, or direct minimisation for the nearest vector.
- The ‖y‖²−2c·fᵀy+c²‖f‖² formula for single errors, as long as the 261-versus-381 comparison is also explained.
- A symbolic Gram expansion without the number 120.

Only the dot-product-over-length shortcut for non-orthogonal coefficients is refused, and that is mathematically right.

I found no correct approach that a literal grader must penalise. Two clauses look like conflicts but are not:
- "Regel, Werte und Wahl dürfen an verschiedenen Stellen stehen" and "Liste + Regel ersetzen die Wahl nicht" fit together. The pair must be named, but need not be linked to the rule on the spot.
- A bare correct pair plus lengths plus the Part 3 rule earns 2.25–2.5 in `comp-orth-keep`. That script has shown the core across items, so it is not an omission.

### (b) Small errors

The rule "≤0.5, only at the origin, follow-ups valid" is applied consistently. The explicit sentence in `comp-why` ("sperrt keinen Beitrag") prevents the explanation gate from being triggered by a slip.

Slip probe 1 (T1, performance 1): c₂ = 14/4 = 3.5 instead of 4.
- Own lengths are 576, 49, 50, 2, so the own optimum is {c₁,c₃}. It coincides with the magnitude rule, and the "begründeter Gleichstand" clause covers this.
- Ledger:

| Step | Earned | Reason |
|---|---|---|
| `comp-orth-coeffs` | 0 | worst case, −0.5 |
| `comp-orth-keep` | 2.5 | |
| `comp-orth-size` | 0.25 | |
| `comp-orth-closest` | 0.25 | true residual (4,4,−3,−5) is ⟂ w₁, w₃ |

- With the other 6.5 points intact, the total is 9.5 (= 10 − 0.5), and the script passes.
- The contrast in the explanation is lost, but the rubric names this case explicitly.

Slip probe 2 (T2, performance 2): 256+25+100 written as 391.
- It is still smaller than 392, so c₂ stays the choice.
- Only the 0.25 row step loses points: 10 − 0.25 = 9.75.

Slip probe 3 (T2, performance 3): f₁ᵀf₃ = 3 instead of 2.
- The cross term is stated as 180.
- This is a slip, not an error of reasoning. The 1.75 explanation part loses at most 0.5 and `comp-why` is untouched, giving ≥ 9.5.

One point on the slip rule:
- In 0.25- and 0.5-point steps, "höchstens 0,5" can wipe out the whole step, but never more than that step.

### (c) Omissions and ceilings

For each performance I built a script that supplies every other step in full, including correct bare answers and transferable facts.

**P1 `keep-pair-in-orthogonal-basis`: declared ceiling 7.75**
- The script lists all lengths, states the general rule, applies the magnitude rule, and checks a probe pair (c₁,c₄) with row (12,12,13,11), 114 and orthogonality. It never names the optimal pair or its reconstruction.
- Ledger:

| Step | Earned |
|---|---|
| `comp-orth-coeffs` | 0.5 |
| `comp-orth-keep` | 0.25 |
| `comp-orth-size` | 0.25 |
| `comp-orth-closest` | 0.25 |
| `comp-coeffs` | 0.5 |
| `comp-pieces` | 0.5 |
| `comp-pair` | 1 |
| `comp-size` | 0.25 |
| `comp-single` | 2.5 |
| `comp-closest` | 0.75 |
| `comp-why` | 1 |

- Sum: 1.25 + 2.25 = 3.5, then +2.5 +0.75 +1 = 7.75. This equals 10 − 2.25 and is below 8.
- The ceiling is attainable.
- Check of the inverse direction: the partial evidence (a probe row plus a probe orthogonality check) does not establish the optimum.
- If the script instead shows the orthogonality check for (16,16,8,8), "Rekonstruktion des Optimums zählt als Wahl". That is then the core, not an omission.

**P2 `keep-single-in-non-orthogonal-basis`: declared ceiling 7.75**
- The script gives the residual (16,5,10) with 381 for c₂ and the cross term 261+120. It gives no 392 and no 921, or it justifies c₂ only by "largest part 236".
- Ledger: 3.5 (T1) + 2.25 (`comp-coeffs`, `comp-pieces`, `comp-pair`, `comp-size`) + `comp-single` 0.25 + `comp-closest` 0.75 + `comp-why` 1 = 7.75.
- The rubric explicitly blocks the "largest part" bypass: "belegt das Minimum nicht".
- Check of the inverse direction: the cited 0.25 (one residual) does not show minimality.

**P3 `cross-term-of-the-error`: declared ceiling 7.75**
- The script has no expansion for 381 versus 261 and no explanation of why the cross term vanishes in T1. All other results are present, including the choice by 392/381/921.
- Ledger:

| Step | Earned |
|---|---|
| `comp-single` | 0.5 + 0.25 = 0.75 (capped) |
| `comp-why` | 0.25 + 0.25 = 0.5 (the other two contributions drop) |
| all other steps | 6.5 |

- Sum: 6.5 + 0.75 + 0.5 = 7.75, which equals 10 − 2.5 − 1 + 1.25.
- The same total results if only one of the two explanations is missing.
- Transferable facts: `comp-closest` already uses f₃ᵀf₁ ≠ 0, and `comp-pieces` has 261. Neither explains the difference of 120, so the core is not shown.

**Valid different solutions**
- Direct six-pair and three-single comparisons, Gram expansion, and F⁻¹ all score 10.

**Remaining checks**
- All three ceilings are exact and consistent with the 10-point total and the pass mark of 8.
- There is one goal, and it has three performances whose omission fails.
- I found no passing bypass of the core.

**Weighting caveat (a note, not a defect)**

| Omitted | Maximum score | Pass? |
|---|---|---|
| nearest-vector work (`comp-orth-closest` 0.25, `comp-closest` 0.75, best-approximation part of `comp-why` 0.25) | 8.75 | passes |
| the above plus the probe (`comp-size` 0.25) and the T3 condition proof (`comp-why` 0.25) | 8.25 | passes |

- Both pass although the catalog text names the comparison with the best approximation.
- The skill as stated (select, reconstruct, justify by squared error) is still covered by the three performances.

## 4. Gaps again

Part B changes my gap list only slightly.
- **No unlisted tools.** The official solution uses F⁻¹, elimination, the averaging trick and normal equations. The last two are prior knowledge or school mathematics. The explicit F⁻¹ for 3×3 is not taught, but the rubric accepts elimination.
- **Cross-term factor 2.** This is still minor. The goal's formula Σ_{i≠j} is ambiguous about ordered pairs. The R² example (2·2·3·7) and the rubric's "2·5·6·2" settle it.
- **Necessity direction in T3** (a=b=1) is not taught but is school logic.
- **Probe search** has no taught method; one trial g suffices.
- **Nearest vector in T1** uses the prior projection goals.
- **Confirmed:** no blocking gap.

## 5. Cards

- There is one card, and it is not shared, so no release condition arises.
- The card is correct and consistent with the goal:
  - c = W⁻¹x and c_i = w_iᵀx/w_iᵀw_i;
  - the error is the sum of the c_i²·w_iᵀw_i of the dropped parts;
  - "keep the largest parts" holds for orthogonal bases;
  - cross terms may appear otherwise, and x̂ is generally not the nearest vector.
- It does not state the non-orthogonal selection method (compare the actual residuals), which the task tests.

## Findings

- **listed (E)** · goal "Ein Signal mit wenigen Basiskoeffizienten annähern", error formula · the sum over "i ≠ j" does not say that ordered pairs give the factor 2 · Reason for the label: a careful learner sees it in the R² example (2·2·3·7) and in the rubric, and a direct recomputation of 381 exposes a missing factor, so no wrong result follows.
- **listed (E)** · scoring step `comp-why` · "Ein Unterschied wie … 36 und 18 … entfällt" omits "in der orthogonalen Basis", so read alone it states something false in general · Reason for the label: the heading and context make the intended reading clear, and a grader would not award or deny the 0.25 wrongly.
- **note** · general · the nearest-vector comparison named in the catalog text is not indispensable, since a script omitting it entirely can still reach 8.25–8.75 · Reason for the label: this is a distribution of points, and the stated skill is covered by the three performances.
- **note** · general · the cliffs are steep: a missing Part 1 explanation costs 2.25 (`comp-single` 1.75 + `comp-why` 0.5), and a justified single choice that excludes only two of three alternatives falls to 0.25 · Reason for the label: this follows the text and is a weighting wish, not an error.
- **note** · task Part 3 / step `comp-why` · the necessity direction (a=b=1) is untaught school logic, and the condition proof carries only 0.25 and is gated by the explanations · Reason for the label: a weighting and gap remark with no wrong grading result.
- **note** · task Part 2 "Probe" · no taught method for searching a parameter family; the official solution shows only g=4, while valid g are 0–4 and 36–38 · Reason for the label: trial and error with elimination suffices, and the rubric accepts any valid g.
- **note** · goal / Part 2 · W⁻¹ for 3×3 is not taught; elimination (taught) replaces it and the rubric accepts both · Reason for the label: the learner is never blocked.
- **note** · card · it gives no selection rule for the non-orthogonal case · Reason for the label: it is a wording wish, and the card is not wrong.

Verdict: confirmed

## Call 3 · English edition

## Audit

Every goal, task item, scoring rule, performance and card was compared across the two editions. Formulas, lists and numbers were checked directly, and the arithmetic was re-derived where a figure matters for scoring.

**Goal 1, "Ein Signal mit wenigen Basiskoeffizienten annähern" / "Approximate a signal with a few basis coefficients"**
- The error formula has the same diagonal and cross-term sums. The coefficient formula and the statement that W⁻¹ is Wᵀ with rows divided by squared lengths are identical.
- The selection rule is the same in both: keep the k largest c_i² wᵢᵀwᵢ, not always the k largest |c_i|. Both state that orthonormal vectors make the two orders agree.
- Both say dropping one coefficient costs exactly its piece, dropping two or more adds cross terms, and x̂ is then generally not the closest vector in the span.
- The ℝ⁴ example is the same in both. The squared lengths are 4, 20, 4 and 20, and the coefficients are 9, 11/10, −1/2 and 1/5.
  - The piece lengths are 324, 24.2, 1 and 0.8.
  - The approximation is (12.3, 10.1, 7.9, 5.7), the error is (−0.3, −0.1, 1.1, −0.7), and the squared error is 1.8.
  - The pixel-dropping bound is 106, and three coefficients give 0.8.
- The 2×2 non-orthogonal example matches. W⁻¹ is [[−1,1],[4,−3]] and the coefficients are (2,3). The piece lengths are 100 and 18, the cross term is 2·2·3·7 = 84, and the projection error is 202 − 71²/25 = 9/25.
- The paragraph on retaining or refitting coefficients matches. The reconstruction is (4,1,0) with error 2, the nearest point is (3,1,0) with residual 1, and the cross term is 2+2−2 = 2. The zero signal is checked in the "at most one coefficient" case in both.
- The goal image gives the same samples, the same approximation, the sum 9/5 and the same largest deviation. The three lecture segments match in timestamps and content. There is no comic.

**Closing task**
- Items 1, 2 and 3 are identical. The vectors are w₁…w₄ and f₁…f₃ with x = (21,11,9,7) and y = (26,11,20).
- Both give the same sub-questions, the same test with 0 ≤ g ≤ 255, and the same "necessary and sufficient for all real a,b" question.
- The general rules are the same. A slip costs at most 0.5 and only in its own step. Follow-through steps keep full points. A maintained misconception costs every step that relies on it. There is no time limit.

**Model solution, checked by recomputation**
- Item 1: c = 12, 4, 5, 1 and piece lengths 576, 64, 50, 2. Keeping c₁ and c₂ gives (16,16,8,8) with error 52. The magnitude rule gives (17,7,12,12) with error 66, which is 14 more.
- Item 2: c = 5, 2, 6 (elimination confirms them), and the piece lengths are 225, 236, 36.
  - The best pair gives (20,11,20) with error 36. The magnitude rule gives (16,5,10) with error 236, which is 200 more.
  - The closest vector is (23,11,23) = 14f₁ − f₂ with error 18.
  - The single-coefficient errors are 392, 381 and 921. The cross term is 2·5·6·2 = 120, and 261 + 120 = 381.
  - The test with g = 4: the coefficient is −16, the piece lengths are 256 > 236 > 225, the errors are 921 against 161, and the cross term is −320 (481 − 320 = 161).
- Item 3: the two-piece expansion, the a = b = 1 argument and the orthogonality condition are the same. The comparison 36 versus 18 is the same.
- The three pass-mark examples all give 7.75 in both editions. The first is 0.5 + 0.25 + 0.25 + 0.25 = 1.25, plus 6.5. The trial pair gives (12,12,13,11) with error 114, and the residual is (9,−1,−4,−4).

**Scoring rules, with partial-credit ceilings checked**
- `comp-orth-coeffs` is 0.5 in both. `comp-orth-keep` is 2 + 0.25 + 0.25 = 2.5, with a 0.25 partial in both. `comp-orth-size` and `comp-orth-closest` are 0.25 each.
- `comp-coeffs` is 0.5 in both, with the same F⁻¹. `comp-pieces` is 0.5 and `comp-pair` is 0.5 + 0.25 + 0.25 = 1.
- `comp-size` is 0.25. `comp-single` is 0.5 + 0.25 + 1.75 = 2.5, with a 0.25 partial and a 0.75 cap if an explanation is missing. `comp-closest` is 3 × 0.25 and `comp-why` is 4 × 0.25.
- Both editions total 10 with pass mark 8. The two "both rules explained" gates on the last two `comp-why` contributions are the same.

**Indispensable performances:** all three have identical steps, partial points (0.25, 0.25, 1.25) and ceiling (7.75 of 10, below pass).

**Card:** the formulas, the "keep the largest pieces" rule and the cross-term caveat are the same. The only wording difference is "im Allgemeinen nicht" against "need not be", which does not change what is learned.

**Prior knowledge (all 38 goals and the task-only requirements)**
- Every example and number matches. This covers the matrices AB and BA, the plane intersections, the rank examples, the special solutions, the orthogonality examples, the projection matrices, the least-squares and line-fit data, and the orthonormal matrices.
- I recomputed a sample, including A⁻¹-type entries, the null and left-null bases, the P and I − P entries, and the 1/7 and 1/13 matrices. All were consistent with the German text.
- The parametric add-ons agree: h = 3, h = 2, h = 1, k = 6, h = −1, t = −1/2, s = 2 and h = 0.

I found no difference in meaning, numbers, formulas, conditions, scoring or what is asked.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:0dcb59b455d8fb13a06ddc598d3d93765d196194f2d186f7f4bf9c7c39fe7667`, priorKnowledgeSha256 `sha256:77734239a328e318546a76528ae3337eab5580ebc1813719074bd5d913e963a1`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
