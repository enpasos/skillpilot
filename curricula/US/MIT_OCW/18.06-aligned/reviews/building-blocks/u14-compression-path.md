# Reading of the path · Kompression in einer guten Basis

| | |
|---|---|
| Block | Kompression in einer guten Basis (`d04f4760-2510-5e42-93e8-0ee7d2b46147`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:36f3334a759c2d681637df33e82a24d7ee2480004aecb42146867cfc32744463` |
| priorKnowledgeSha256 | `sha256:6ff81f76425236682ae96a9e5d704efb4e2a2adb478ff40231156ff21035828b` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of block 34, "Kompression in einer guten Basis"

## 1. The path

The block has a single goal, "Ein Signal mit wenigen Basiskoeffizienten annähern". The goal text is long, so the path is one dense card with three worked examples. It builds directly on the prior-knowledge goal on projecting with orthogonal columns.

**Big question to the setup.**
- A signal is a vector, and a good basis carries a smooth signal with few vectors.
- The change of basis `c = W⁻¹x` is lossless.
- Compression sets some coefficients to 0, so `x̂` is the sum of the kept parts `cᵢwᵢ`.
- The error is the sum of the dropped parts, and its square is expanded as in Pythagoras into square terms plus cross terms.

**Orthogonal basis.**
- **Method.** The cross terms vanish. Then `cᵢ = wᵢᵀx / wᵢᵀwᵢ`, and the error is `Σ cᵢ²·wᵢᵀwᵢ` over the dropped parts.
- **Selection rule.** To keep k coefficients, take the k largest values of `cᵢ²·wᵢᵀwᵢ`, not necessarily the largest `|cᵢ|`.
- **Optimality.** `x̂` is the projection onto the span of the kept vectors, i.e. the nearest vector there. The goal states this and relies on the projection goals for the proof.
- **Worked example.** The R⁴ example (12, 10, 9, 5) with lengths 4, 20, 4, 20 shows every step: coefficients, part lengths, the two-coefficient reconstruction, error 1.8, and the comparison with keeping pixels (≥ 106).
- **Step from example to method.** The step is explicit. The general formula comes first, and the example then runs through it.
- **What the learner can do afterwards.** Compute the coefficients, rank the parts, compress and give the error. The "nearest vector" claim can be justified from the prior projection goals.

**Non-orthogonal basis (2D example).**
- The learner needs `W⁻¹`, which is given in the example.
- Keeping the smaller coefficient (c = 2) beats keeping the larger one, because the part lengths are 100 and 18.
- The cross term `2·2·3·7` is shown. The kept `x̂` is not the projection, which gives 9/25 instead of 18.
- The general statements are explicit: with one dropped part the error is its squared length, and with two or more the cross terms enter.

**Third example ("behalten oder neu anpassen").**
- Compare the residual vectors of the possible reconstructions, with the zero signal as an extra candidate if at most one coefficient is allowed.
- The fixed-selection, free-value optimum is the projection coefficient.
- Negative cross terms are possible.
- This example is compact and its derivations are only sketched, but the procedure is stated in words.

**Order.** The orthogonal case comes first and the non-orthogonal case afterwards as a contrast, which helps. It also matches the closing task's items 1, 2, 3. The weakness is density. Everything sits in one goal text, and the "nearest vector in a non-orthogonal basis" step is only announced ("diese Projektion hat andere Koeffizienten"). The procedure itself must come from the prior goal on normal equations.

## 2. My solution

### Task 1

Basis: w₁ = (1,1,1,1), w₂ = (1,1,−1,−1), w₃ = (1,−1,0,0), w₄ = (0,0,1,−1). x = (21,11,9,7).

**Orthogonality.** All six dot products are 0. For example, w₂·w₃ = 1−1 = 0 and w₂·w₄ = −1+1 = 0. The squared lengths are 4, 4, 2, 2.

**Coefficients.**
- c₁ = 48/4 = 12
- c₂ = (21+11−9−7)/4 = 4
- c₃ = (21−11)/2 = 5
- c₄ = (9−7)/2 = 1

**Check.** 12w₁ + 4w₂ + 5w₃ + w₄ = (21,11,9,7). ✓

**Squared lengths of the parts.** cᵢ²·wᵢᵀwᵢ gives 576, 64, 50, 2. Their sum is 692 = ‖x‖² = 441+121+81+49. ✓

**Best two.** Keep c₁ and c₂, which are the two largest parts.
- x̂ = 12w₁ + 4w₂ = (16,16,8,8).
- x − x̂ = (5,−5,1,−1), with squared error 25+25+1+1 = 52 = 50+2. ✓

**|c| rule.** The two largest |c| are 12 and 5, so it keeps c₁ and c₃.
- x̂ = 12w₁ + 5w₃ = (17,7,12,12).
- The error vector is (4,4,−3,−5), with squared error 16+16+9+25 = 66 = 64+2.
- The rule is worse because c₃ = 5 belongs to a short vector.

**Nearest vector.**
- e = (5,−5,1,−1) satisfies e·w₁ = 5−5+1−1 = 0 and e·w₂ = 5−5−1+1 = 0.
- So e is orthogonal to span{w₁,w₂}.
- For any q in the span, x̂ − q lies in the span, so ‖x−q‖² = ‖e‖² + ‖x̂−q‖² ≥ 52.
- Hence x̂ is the nearest vector. The same follows from the orthogonal-columns formula, whose coefficients are exactly c₁ and c₂.

### Task 2

Basis: f₁ = (2,1,2), f₂ = (5,3,5), f₃ = (1,0,0). y = (26,11,20).

**Solving Fc = y by elimination.**
- Components 2 and 3 give a + 3b = 11 and 2a + 5b = 20.
- So b = 2 and a = 5.
- Component 1: 10 + 10 + c = 26, so c = 6.
- Coefficients (5, 2, 6).
- Check: (10,5,10) + (10,6,10) + (6,0,0) = (26,11,20). ✓

**Basis check.** The determinant is −1 ≠ 0, so F is invertible.

**Parts.** fᵢ·fᵢ = 9, 59, 1.

| Part | Vector | Squared length |
|---|---|---|
| 5f₁ | (10,5,10) | 225 |
| 2f₂ | (10,6,10) | 236 |
| 6f₃ | (6,0,0) | 36 |

**Best two.** Dropping a single part gives an error equal to that part's squared length, so there are no cross terms.
- Dropping 6f₃ gives 36, dropping 5f₁ gives 225, dropping 2f₂ gives 236.
- Keep c₁ and c₂.
- ŷ = (20,11,20), error vector (6,0,0), squared error 36.

**|c| rule.** The two largest |c| are 6 and 5, so it drops c₂.
- ŷ = (16,5,10), error vector (10,6,10), squared error 236.

**Keep exactly one coefficient (values kept as is).** Compare the residuals.
- Keep 5f₁: residual 2f₂+6f₃ = (16,6,10), squared error 256+36+100 = 392.
- Keep 2f₂: residual 5f₁+6f₃ = (16,5,10), squared error 256+25+100 = 381.
- Keep 6f₃: residual 5f₁+2f₂ = (20,11,20), squared error 400+121+400 = 921.
- The zero signal gives ‖y‖² = 1197, which is not better.
- Best choice: keep c₂ = 2. The row is (10,6,10), with squared error 381.

**Why 381 is not the sum of the two dropped squared lengths.**
- 225 + 36 = 261 ≠ 381.
- The cross term is 2·5·6·(f₁·f₃) = 60·2 = 120, and 261 + 120 = 381. ✓
- The vectors are not orthogonal: f₁·f₃ = 2.
- The other two cases confirm this: for keep 5f₁, 236+36+2·12·5 = 392, and for keep 6f₃, 225+236+2·10·23 = 921.

**Nearest vector in the plane span{f₁,f₂}.** I use the normal equations with A = [f₁ f₂].
- AᵀA = [[9,23],[23,59]], since f₁·f₂ = 10+3+10 = 23.
- Aᵀy = (52+11+40, 130+33+100) = (103, 263).
- The determinant is 531 − 529 = 2.
- u = (59·103 − 23·263)/2 = (6077 − 6049)/2 = 14.
- v = (−23·103 + 9·263)/2 = (−2369 + 2367)/2 = −1.
- p = 14f₁ − f₂ = (28−5, 14−3, 28−5) = (23,11,23).
- e = y − p = (3,0,−3), with squared error 18.
- Check: e·f₁ = 6−6 = 0 and e·f₂ = 15−15 = 0. ✓

**Cross-check by a second route.** Both f₁ and f₂ have x = z, so the plane is x = z. I subtract the normal component (y₁−y₃)/2·(1,0,−1) = 3(1,0,−1), which gives (23,11,23) again. This uses the orthogonal-complement idea. The normal vector (1,0,−1) is the null space of the 2×3 matrix with rows f₁, f₂.

**Why ŷ deviates from p.**
- ŷ keeps the old coefficients (5,2), while p needs (14,−1).
- The dropped part (6,0,0) is not orthogonal to the plane: f₁·(6,0,0) = 12 and f₂·(6,0,0) = 30.
- Pythagoras gives 36 = 18 + ‖p−ŷ‖² = 18 + ‖(3,0,3)‖² = 18 + 18. ✓
- Using p would require transmitting two new numbers, 14 and −1.

### Task 3

Both subtasks use the same compression, but the orthogonal case has three properties that the non-orthogonal case lacks.

1. **Coefficients without an inverse.**
   - Task 1: each cᵢ is one dot product divided by wᵢᵀwᵢ.
   - Task 2: I had to solve a 3×3 system, which means an inverse.
2. **Errors add up.**
   - Task 1: the error 52 equals 50 + 2.
   - Task 2: 381 ≠ 225 + 36 because of the cross term 120, and the same gap appears for the other single-coefficient choices (392 vs 272, 921 vs 461).
   - So in an orthogonal basis one can rank the parts independently and keep the largest.
3. **The kept coefficients are already the best.**
   - Task 1: x̂ equals the projection, and nothing needs refitting.
   - Task 2: the kept-coefficient row has error 36, while the projection has 18 and needs different coefficients (14, −1) that would have to be transmitted additionally.

Task 1 also shows that the ranking must use `cᵢ²·wᵢᵀwᵢ`, not `|cᵢ|`, because the vectors are orthogonal but of unequal length: the |c| rule loses (66 vs 52). Task 2 shows the same failure in a non-orthogonal basis: 236 vs 36.

Orthogonality therefore makes analysis, selection and the inverse cheap. As the goal text says, a fast algorithm additionally needs structure, so orthogonality is not the whole story.

## 3. Gaps

I found no blocking gap. Everything in the closing task can be done with the goal text and the listed prior knowledge.

- **Minor: Task 2, "Behalte nur einen Koeffizienten".**
  - The goal text also says that, for a free value on a fixed vector, the best coefficient is the projection coefficient.
  - A learner could read "behalte" as refitting and get a different answer. For example, refitting on f₂ gives the coefficient 263/59 and a smaller error.
  - The task wording ("behalte", compare reconstructions) and the goal's "übertragbare Koeffizienten" point to the kept-value reading, which I used.
  - This is an interpretive ambiguity, not a missing method.
- **Minor: Task 2, nearest vector in the plane.**
  - The goal only says that this projection has other coefficients. It gives no worked non-orthogonal plane projection.
  - The method (normal equations, 2×2 solve) is in the listed prior goals, and I used only that. The learner has to connect the two.
  - A cross-product normal (f₁×f₂) would not be available. The plane-equation shortcut works via the orthogonal-complement goal.
- **Minor: Task 3, "reale Verfahren".**
  - The goal mentions the 8×8 block application and that orthogonality simplifies things. It does not say that real bases are orthogonal.
  - The task asks for justification from the concrete data, which the learner can supply from tasks 1 and 2.
- **Cosmetic (not a gap): the error formula in the goal.** The double sum over `i ≠ j` counts ordered pairs, so each cross term appears twice. This is consistent with the factor `2·2·3·7` in the example, but a learner may need a moment to see it.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 34, "Kompression in einer guten Basis", with part B

## 1. Comparison with the official solution

I recomputed every number of the official solution.

**Task 1.**
- Coefficients: 12, 4, 5, 1.
- Squared lengths of the parts: 576, 64, 50, 2.
- Best pair c₁, c₂: x̂ = (16,16,8,8), error 52 = 50 + 2.
- |c| rule: keeps c₁ and c₃, giving (17,7,12,12) with error 66 = 64 + 2.
- The error (5,−5,1,−1) is orthogonal to w₁ and w₂, so x̂ is the nearest vector.

My first answer is identical. The extra checks I made (Σ = 692 = ‖x‖², the Pythagoras minimality argument) agree.

**Task 2.**
- F⁻¹ is correct: I multiplied F·F⁻¹ = I. F⁻¹y = (5,2,6).
- Parts: 225, 236, 36.
- Best pair c₁, c₂: ŷ = (20,11,20), error 36.
- |c| rule: drops c₂, giving (16,5,10) with error 236.
- Single-coefficient residuals: 392, 381, 921. Keep c₂, with row (10,6,10) and error 381.
- Cross term: 2·5·6·2 = 120, and 261 + 120 = 381.
- Normal equations: (9 23; 23 59), determinant 2, rhs (103,263), coefficients (14,−1).
- p = (23,11,23), error 18. The shortcut "average the 1st and 3rd entries" is also correct, because the plane is x₁ = x₃.

All of this matches my first solution. I found no mathematical error in the official solution. The step texts fit the task text, apart from the unstated convention in finding 1. The point sum is 0.5+2.5+0.25+0.25+0.5+0.5+1+0.25+2.5+0.75+1 = 10.

My first solution also tested the zero signal (1197), which the "keep exactly one" task does not need. The official solution is silent on it, which is fine.

**One interpretation difference.** The official solution reads "Behalte nur einen Koeffizienten" as "keep the transmitted value". I used the same reading, but only because of the goal's sentence "Du darfst beim Empfänger nur die übertragenen Zahlen verwenden". A refit reading gives a different task:
- Refit error on f₁ is 1197 − 103²/9 = 164/9 ≈ 18.2.
- Refit error on f₂ is about 24.6.
- Under this reading the question "why is the error not the sum of the two dropped squared lengths" would not make sense.

## 2. Grade of my first solution

| Step | Points | Reason |
|---|---|---|
| comp-orth-coeffs | 0.5 | Coefficients and part lengths correct. |
| comp-orth-keep | 2.5 | Pair c₁, c₂ chosen via part lengths; (16,16,8,8) and 52. |
| comp-orth-size | 0.25 | |c| rule gives (17,7,12,12) and 66. |
| comp-orth-closest | 0.25 | Orthogonality check and Pythagoras. |
| comp-coeffs | 0.5 | (5,2,6) by elimination. |
| comp-pieces | 0.5 | |
| comp-pair | 1 | Pair compared via dropped-part lengths; (20,11,20) and 36. |
| comp-size | 0.25 | (16,5,10) and 236. |
| comp-single | 2.5 | Residual comparison 392/381/921, row (10,6,10), cross term 120. |
| comp-closest | 0.75 | (23,11,23), 18, and the reason for the deviation. |
| comp-why | 1 | Coefficients, cross terms, and nearest vector, all argued from tasks 1 and 2. |
| **Total** | **10 / 10** | |

A learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Other correct methods.**
- Coefficients by F⁻¹ or elimination are accepted. The dot-product shortcut is rightly rejected for the non-orthogonal basis.
- Normal equations F^TFc = F^Ty are not listed, but they are "Lösen des Gleichungssystems" and would be accepted.
- Comparing all pairs by their error vectors is explicitly equivalent.
- Computing the single-coefficient errors by direct expansion is covered by "gleichwertige Ausmultiplikation".
- Projection by normal equations, a normal vector, averaging, or direct minimization is accepted for comp-closest.
- The one correct approach a step-following grader would penalize is the refit reading (finding 1). It scores near zero on comp-pair and comp-single (3.5 points) although the goal teaches the projection coefficient. That learner would probably fail.

**(b) Small errors.**
- The 0.5-once cap with "Folgefehler kosten nichts" plus "gewertet mit den selbst angegebenen Werten" is applied consistently in nearly every step, so a slip is cheap.
- The phrase "genau einmal" is ambiguous: once per error or once per script (finding 6).

**(c) Indispensable performances.**
- Omitting any of the three listed performances caps the script at 7.75, below the pass mark. I checked the arithmetic: 10 − 2.5 + 0.25 twice, and 10 − 1.75 − 0.5 for the cross term.
- The goal is a single one and is covered by these performances.
- But a script can still pass while skipping a whole sub-skill named in the task: skip both nearest-vector items (0.25 + 0.75) and all of task 3 (1.0), and it still reaches exactly 8 (finding 4).

## 4. Gaps again

- **Ambiguity of "Behalte nur einen Koeffizienten".** This was "minor" in my first answer. Part B shows the rubric hard-codes the kept-value reading, so it becomes a fix (finding 1).
- **Task 3 justification.** My earlier gap "the goal never says real bases are orthogonal" disappears. The rubric grades only the argument from the data of tasks 1 and 2.
- **Nearest vector in a non-orthogonal plane.** The method (normal equations, a 2×2 solve by elimination) is in the prior goals. The goal only shows a line projection. The official solution adds nothing beyond that, so this is not a gap.
- **Inverse.** The model solution presents F⁻¹, a determinant, and a Cramer-style formula. The knowledge context contains no goal on computing an inverse, although the invertibility goal announces one as "das nächste Lernziel". The rubric accepts elimination, so there is no blocking gap, but the model solution is not self-contained for the learner (finding 2).
- **Cross-term factor.** The goal's formula with "i ≠ j" and the rubric's 120 both need the factor 2 for the double counting (finding 5).

## 5. Cards

The single card is correct and consistent with the path. The formulas, the "größten Anteile", the cross terms, and the non-nearest remark all match the goal text. Weaknesses:
- It is one overloaded card with five to six facts.
- It omits the key pitfall that ranking by |cᵢ| is wrong for unequal lengths. That pitfall is worth points in the rubric (comp-orth-size and comp-size).
- It does not state that in an orthogonal basis x̂ is the nearest vector. It only gives the converse.
- It gives nothing on "single dropped part: error equals its squared length; compare the residual vectors".

## Findings

- **fix** · Task 2, "Behalte nur einen Koeffizienten" (and pair, comp-pair/comp-single) · The task does not say that kept coefficients keep their transmitted values. The goal text also teaches that the best value on a fixed selection is the projection coefficient. A learner who refits gets different numbers (best refit is f₁ with error 164/9 ≈ 18.2) and scores near zero on 3.5 points, although this is a defensible reading. Add "ohne die Werte neu anzupassen" or "mit den übertragenen Koeffizienten" to the task.
- **note** · comp-coeffs and model solution, item 2 · The model solution hands over F⁻¹ and uses a 2×2 determinant/Cramer formula. No secured prior goal teaches computing an inverse, although the invertibility goal announces one. The rubric accepts elimination, so nothing is lost, but the model solution should show the elimination route.
- **note** · comp-orth-coeffs · The general scoring rules (error cap, follow-on errors, held errors) are glued to the front of this step. The actual criterion begins only after a blank line, which reads as if the 0.5-point step were pure boilerplate. Move the rules to a header.
- **note** · general (comp-orth-closest, comp-closest, comp-why) · The task asks for the nearest vector and for the explanation of orthogonal bases. A script that omits both nearest-vector items (1.0) and all of task 3 (1.0) still reaches exactly 8 and passes. The pass rule requires only the two selection performances. Consider making one of them indispensable.
- **note** · goal "Ein Signal mit wenigen Basiskoeffizienten annähern" (error formula) · "Σ_{weggelassene i≠j} cᵢcⱼ wᵢᵀwⱼ" is read as a sum over ordered pairs, so each cross term appears twice. The examples (2·2·3·7) and the rubric (2·5·6·2 = 120) need that factor. A learner reading unordered pairs gets 60. Write the factor 2 or "über alle Paare i<j" explicitly.
- **note** · general (error cap in the task text and scoring steps) · "höchstens 0,5 Punkte, genau einmal" does not say whether this is once per error or once per whole script. Two independent slips (one in each subtask) are therefore graded ambiguously.
- **note** · card 1 · One overloaded card. It lacks the |cᵢ| versus cᵢ²wᵢᵀwᵢ pitfall and the positive statement that x̂ is the nearest vector in an orthogonal basis. It also lacks the "compare the residuals" procedure for a non-orthogonal basis. Split it into two or three atomic cards.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no divergence in content. That covers the goal text and its formulas (squared error with cross terms, $c_i$, the keep rule), the three worked examples, the goal image, the lecture segments, the big question and the closing task. It also covers the model solution, all scoring steps, the indispensable performances and the card.

- **Numbers match throughout:**
  - **Examples:** the worked numbers agree, including $9/5$ and the $106$ for two kept pixels.
  - **Task data:** the task items use the same vectors, the same $\mathbf{x}=(21,11,9,7)$ and the same $\mathbf{y}=(26,11,20)$.
  - **Solutions:** the solution values agree ($576/64/50/2$, $52$, $66$, $225/236/36$, $392/381/921$, $120$, $(14,-1)$, $(23,11,23)$, $18$).
- **Scoring is identical:** the step points are the same and sum to 10, and the pass mark is 8. The caps and conditions agree, such as 0.25 and 0.5 without a reasoned comparison or the cross term, 0.75 for a missing cross-term argument in `comp-single`, and 0.5 for a minor slip counted once.
- **Performances and card:** the indispensable-performance partial points and ceilings (0.25, 1.25, 7.75) match, and the card says the same in both editions.

English edition: equivalent
