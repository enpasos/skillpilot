# Reading of the path with the new idea comics · Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$

| | |
|---|---|
| Block | Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$ (`d093d65a-097b-59c9-8b24-87fd37b76b4f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:9315e34bd56e4c11223150358d0adeca721d6bab91e02457828c89a38eec670f` |
| priorKnowledgeSha256 | `sha256:7d267c4d8264ff1cb73f924e656e12b875dd1236642abb2a74a6598b06c7ee6a` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | Idea comics were added to all three goals (pull request #615): u12-04-positive-definite, u12-05-positive-definite-construction and u12-06-ellipse. Nothing else in the block has changed since the [reading of 21 December 2026](u12-positive-definite-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, and every new comic as a picture in both languages (`sha256:b09019866643bf1849cd9d16a0f0d33e044f19a0364525ccd1c6c9e4d0466f86`). Call 2 got that answer, the list of corrections, the corrected texts of packet A and all pictures of the block's new comics (the contentSha256 above). |

The pictures the reader confirmed, all in `comics/u12/`:

| Picture | SHA-256 |
|---|---|
| `u12-04-positive-definite.de.png` | `sha256:2d377906b7150b804898cb0b6f24ebd788b811ee0230e6664e2836ea1a9b35cd` |
| `u12-04-positive-definite.en.png` | `sha256:4be1b973720c76bf575fd423bb7202868752eddd45b556de8be6b2a671c5684a` |
| `u12-05-positive-definite-construction.de.png` | `sha256:12330128bcf12d6bebb54679c35af39d0f4867f390724e893b8e76e8a9e68de0` |
| `u12-05-positive-definite-construction.en.png` | `sha256:1fc667c0205faa78662b6e928a260624a13639d6440bdf4fc996bf9111278d1b` |
| `u12-06-ellipse.de.png` | `sha256:af324b7828f487b8f3e0ec4237df31376cd64f3ead3a25424768d0ccc66072f0` |
| `u12-06-ellipse.en.png` | `sha256:901a6bd851e36f78508a0d92ded1875e3abb2305dfc7b0ab0ce1cd5dfa165eb2` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comics

# Review of building block 30: the three idea comics

**Result:** I found no blocking problem. There are six points to fix and several notes. Every number and matrix in the three worked panels and closing answers recomputes correctly. The errors are in wording, one rule in a panel description, notation and drawings.

## My answers to the closing questions

| Comic | My answer | Page answer |
|---|---|---|
| 1 | B: upper left determinants 2, 6, 24; pivots 2, 3, 4; positive definite. C has rows (3, −3), (−3, 2); q = 3(x−y)² − y²; q(1,1) = −1; saddle, no minimum. | agrees |
| 2 | Gx = 0 for x = (2, 1), so GᵀG is only semidefinite. H(2, 1) = 5 ≠ 0, so the sum is positive definite (check: rows (14, −18), (−18, 41), det 250). P⁻¹ has eigenvalues 1/2, 1/5, 1/8. | agrees |
| 3 | λ = 16 on (1, −1) with half-length 1/4; λ = 4 on (1, 1) with half-length 1/2. At level 9: 3/4 and 3/2. K = 4I. | agrees |

## Comic 1: testing positive definiteness

**Recomputed, all correct:**
- **A:** determinants 2 and 10, pivots 2 and 5, multiplier 3, and 2(x+3y)² + 5y² = 2x² + 12xy + 23y².
- **D:** det 5, first pivot −2, eigenvalues (−5 ± √5)/2, both negative.
- **S₀:** det 0, form 2(x+3y)², zero at (−3, 1).
- **U:** second pivot −3, values +2 at (1, 0) and −3 at (−3, 1).
- **B:** det = 2·26 − 2·14 = 24.
- **q and C:** det C = −3, pivots 3 and −1, q(1, 0) = 3.
- **General claims:** the 2×2 completed square, the product p₁⋯p_k and the four equivalent tests are right under the stated hypotheses.

**Findings:**

**F4 · fix · English, panel 4, Leo's bubble.** "…so checking every upper left determinant forces every pivot to stay positive!"
- The condition "is positive" is missing. Checking forces nothing: for the comic's own D the determinants are −2 and 5, and the pivots are −2 and −5/2.
- German has the condition: "Erst wenn alle führenden Hauptminoren positiv sind, sind alle Pivots positiv!"

**F6 · fix · English, panel 3, first orange icon (semidefinite case).**
- As I read it, the icon is two flat faces meeting in a sharp crease.
- The graph of 2(x+3y)² is a smooth parabolic trough. A creased V is the shape of |x+3y|, which is not a quadratic form.

**F7 · note · English, panel 1, formula box.**
- There seems to be a short horizontal stroke at the foot of the exponent 2, just before the "+". I cannot tell with certainty whether it is a stray mark.
- Please check it at full resolution. If it reads as a minus sign, it must be repaired. The German formula does not have it.

**F8 · note · both, panel 3, icons.**
- German shows a dome (fits the negative definite D) and a wavy surface, with nothing for the semidefinite case.
- English shows a trough and a saddle, with nothing for D.
- The icons have no captions. I cannot read the German wavy surface with certainty as a saddle.

**F9 · note · both, panel 3, names.**
- Panel 1 writes A = LDLᵀ, where D holds the pivots. Panel 3 then calls a counterexample D, and another one U, which the lesson uses for the triangular factor.
- The first upper left determinant is labelled p₁, the lesson's symbol for a pivot. The two numbers are equal, so nothing false results.

**F10 · note · both, title and panel 2.**
- The comic asks *why* the pivots stand outside the squares. It shows *that* they do (formula, A = LDLᵀ, one example), and Leo's reply only addresses the determinant question.
- The lesson gives the reason, xᵀAx = (Lᵀx)ᵀD(Lᵀx).

**F11 · note · small text differences.**
- The German core idea says "**nur** positiv semidefinit"; the English one omits "only".
- The panel 4 bubble does not ask whether q has a minimum at (0, 0), while the question below the picture and its answer do.

## Comic 2: AᵀA, sums and inverses

**Recomputed, all correct:**
- **A:** AᵀA has rows (5, 1), (1, 5).
- **B:** B(3, −1) = 0, and BᵀB has rows (5, 15), (15, 45) with det 0.
- **Stack of B over R:** columns (1, 2, 1) and (3, 6, 1) are independent. BᵀB + RᵀR has det 20.
- **K:** eigenvalues 4 and 10 give 1/4 and 1/10.
- **G and H:** the stacked columns are (1, −3, 2) and (−2, 6, 1).
- **General claims:** the criteria for AᵀA, the nullspace intersection and the inverse are right in the core idea.

**Findings:**

**F1 · fix · German and English, panel 1 description.** "Summen mit mindestens einem positiv definiten Summanden (etwa BᵀB + cI, c > 0) … sind positiv definit" / "sums with at least one positive definite piece … are all positive definite".
- This is false. The other summand must be positive semidefinite: I + (−2I) = −I.
- It contradicts the core idea and the lesson, which warns with I + (−I).
- The closing task's instrument is exactly such a case: M⁻¹ is positive definite, yet M⁻¹ − cI is not for c ≥ 1/9.
- The pictures state the rule correctly, so I do not rate it blocking. If this description is displayed to learners, repair it first.

**F5 · fix · German, picture, panel 3.** "x ≠ 0" is dropped twice.
- The bubble says the two null lines "blockieren … **jede** gemeinsame Nullstelle". The origin is a common zero, as the box beside it says: N(B) ∩ N(R) = {(0, 0)}.
- The left box says "‖Bx‖² + 4‖x‖² > 0" with no restriction, which is false at x = 0.
- English has "no **nonzero** vector" and "for x ≠ 0".

**F12 · note · one sentence.**
- A is introduced as any m×n matrix, and the sentence then speaks of A⁻¹ without saying that this A is square and positive definite. The panels use K, which is clearer.
- German says "sogar zweier **semidefiniter** Matrizen", English "even of two **singular** matrices".

**F13 · note · shorthand and names.**
- Panel 1 says "+ semidefinit" without "positive". German also lacks the closing "are positive definite" that English has.
- The panel 4 card gives P only by its eigenvalues. "Positive definite" appears only in the question below the picture.
- G is the lesson's example with *independent* columns, but the comic's G has dependent ones.

## Comic 3: axes of the ellipse

**Recomputed, all correct:**
- **A:** trace 13, det 36, eigenvalues 9 on (−1, 2) and 4 on (2, 1), half-lengths 1/3 and 1/2, angle atan(1/2) ≈ 26.6°.
- **M:** with unit vectors along (1, 1) and (−1, 1), M has rows (5, 4), (4, 5).
- **J:** eigenvalues 3 and −1, and xᵀJx = −2t² on t(−1, 1).
- **B and K:** as in the table above.
- **General claims:** half-lengths √(c/λ), the backward formula with unit vectors and the hyperbola statement are right.

**Findings:**

**F2 · fix · both, panel 3, drawing of the ellipse.**
- The labels say h₁ = 1/3 and h₂ = 1/2, so the long half-axis should be 1.5 times the short one.
- Measured approximately on the pictures, the arrows are about 123 to 58 units (German) and 145 to 67 (English), a ratio of about 2.1 to 2.2. The ellipse outline is correspondingly too flat.
- A learner sees the "1/3" arrow at less than half the "1/2" arrow. Directions and the right angle are correct.

**F3 · fix · both, panel 3, right card.** "M = 9q₁q₁ᵀ + 1q₂q₂ᵀ"
- The only q₁, q₂ defined in this panel are (−1, 2)/√5 and (2, 1)/√5 on the left card. With those, the right side has rows (13/5, −16/5), (−16/5, 37/5), not M.
- The new directions are given only as (1, 1) and (−1, 1), and 1/√2 appears nowhere. Using them unnormalised gives rows (10, 8), (8, 10).
- This is the step the closing task scores for F, where missing normalisation earns at most 0.25 of 3.5 points.
- Fix: write q₁ = (1, 1)/√2 and q₂ = (−1, 1)/√2 on the right card, preferably under new letters.

**F14 · note · bubble (panel 1) and alternative text.** "Drehe / Rotate", "dreht y = Qᵀx".
- With the chosen q₁, q₂, det Q = −1, so y = Qᵀx is a reflection, not a rotation.
- The coordinate cross can still be rotated onto the two eigenlines.

**F15 · note · closing task overlap.**
- The main example has half-lengths 1/3 and 1/2 (eigenvalues 9 and 4), the same as the ellipse for F in the closing task.
- The directions and the matrix differ, so no scored answer is given away beyond the small step 1/h².

**F16 · note · drawing differences.** German draws both axes dashed. English draws one, fills the ellipse and adds "~27°".

## Fit with the lessons, closing task and path

- **Fit:** The comics use the lessons' concepts and sign conventions. Apart from the points above, nothing needed is missing from the lesson or prior knowledge.
- **Closing task:** No comic reuses a closing-task matrix or contradicts the scoring. The parallel exercises (indefinite 2×2 form; dependent columns plus one row) have different numbers and follow patterns the lessons already show.
- **Path:** The order from the tests to AᵀA to the ellipse is unchanged, and the lessons state correctly what F1 and F3 state loosely.

## All findings

| No. | Label | Comic, edition, place | Finding |
|---|---|---|---|
| F1 | fix | 2, DE and EN, panel 1 description | False sum rule ("at least one positive definite piece") |
| F2 | fix | 3, DE and EN, panel 3 drawing | Half-axes not to scale |
| F3 | fix | 3, DE and EN, panel 3 right card | q₁, q₂ reused, normalisation missing |
| F4 | fix | 1, EN, panel 4 | "Positive" missing in Leo's conclusion |
| F5 | fix | 2, DE, panel 3 | "x ≠ 0" missing twice |
| F6 | fix | 1, EN, panel 3 icon | Semidefinite graph drawn with a sharp crease |
| F7 | note | 1, EN, panel 1 | Possible stray stroke in the formula |
| F8 | note | 1, both, panel 3 icons | Editions show different surfaces, without captions |
| F9 | note | 1, both, panel 3 | D, U and p₁ reused |
| F10 | note | 1, both | The "why" is shown but not explained |
| F11 | note | 1, core idea and panel 4 | "Only" missing in EN; bubble and question differ |
| F12 | note | 2, one sentence | A reused; "semidefinite" versus "singular" |
| F13 | note | 2, panels 1 and 4 | Shorthand, unstated hypothesis on P, name G |
| F14 | note | 3, panel 1 and alternative text | "Rotate" although det Q = −1 |
| F15 | note | 3, panel 3 | Same half-lengths as in the closing task |
| F16 | note | 3, panel 3 | Drawing details differ between editions |

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1**: corrected in the texts (comic 2, panel 1, both editions): sums of a positive definite matrix and a positive semidefinite or definite one.
- **F2**: corrected in both pictures (comic 3, panel 3): the ellipse was drawn anew with half-axes in the ratio 3 : 2, the long one along (2, 1).
- **F3**: corrected in both pictures (comic 3, panel 3, right card) and in the texts (panel 3, alternative text): the card now names its own unit vectors q₁ = (1, 1)/√2 and q₂ = (−1, 1)/√2.
- **F4**: corrected in the English picture (comic 1, panel 4): "… so only if every upper left determinant is positive are all pivots positive!".
- **F5**: corrected in the German picture (comic 2, panel 3): the bubble says that the two null lines share only the zero vector, and the line on BᵀB + 4I carries "für x ≠ 0". The panel texts of both editions carry "x ≠ 0" as well.
- **F6**: corrected in the English picture (comic 1, panel 3): the icon now shows a smooth trough.
- **F7**: it was a stray stroke in the English picture (comic 1, panel 1); it is gone.
- **F8 to F16**: left as notes.

## Call 2 · the corrections

# Targeted check of the corrections: building block 30

**Result:** All six *fix* findings are resolved, and the stray stroke (F7) is gone. I found no new blocking or fix error, only one cosmetic note.

## 1. My findings

| No. | Status | What I see now |
|---|---|---|
| F1 | **resolved** | Both panel 1 descriptions now require one positive definite matrix plus a positive semidefinite or definite one. The example cI + BᵀB with c > 0 is correct. |
| F2 | **resolved** | Measured approximately, the arrows are about 77 and 117 units (German, ratio 1.52) and 80 and 124 (English, ratio 1.54). The target is 1.5. The directions are (−1, 2) and (2, 1) and are perpendicular. The outline also fits: its width and height agree, within reading accuracy, with √(8/36) and √(5/36) at the arrows' scale. |
| F3 | **resolved** | Both right cards, both alternative texts and both panel 3 descriptions name q₁ = (1, 1)/√2 and q₂ = (−1, 1)/√2. Check: (9/2)·[[1, 1], [1, 1]] + (1/2)·[[1, −1], [−1, 1]] = [[5, 4], [4, 5]]. The letters are reused, but the new values are stated where they are used. |
| F4 | **resolved** | The English bubble reads "…so only if every upper left determinant is positive are all pivots positive!". This is true and matches the German "Erst wenn …". It states only the necessary direction, but panel 1 gives the full equivalence. |
| F5 | **resolved** | The German bubble says that the two null lines share only the zero vector. The lines for A, for B + 4I and for the stack all carry "für x ≠ 0". |
| F6 | **resolved** | The first orange icon now has a rounded bottom, and I see no sharp crease. It is small and schematic. |
| F7 | **resolved** | The English formula has no stray stroke. The new brackets around (ac − b²)/a are correct. |
| F8 | left as a note | German shows a dome and a wavy surface, English a trough and a saddle. I still cannot read the German wavy surface with certainty as a saddle. Acceptable, since the icons have no captions and no statement depends on them. |
| F9 | left as a note | D, U and p₁ are still reused. Acceptable: each matrix is written out, and p₁ equals the first upper left determinant. |
| F10 | left as a note | The comic still shows rather than explains why the pivots stand outside the squares. Acceptable, since the lesson explains it. |
| F11 | left as a note | The English core idea still omits "only", and the panel 4 bubble does not ask about the minimum. Acceptable: nothing false, and the question below the picture asks it. |
| F12 | left as a note | A is still reused in the one-sentence text, and "semidefinite" and "singular" still differ. Acceptable, as both readings are true for positive semidefinite summands. |
| F13 | left as a note | The shorthand "+ semidefinit", the unstated hypothesis on P on the card and the name G remain. Acceptable: the heading and the question below the picture supply the context. |
| F14 | left as a note | "Drehe / Rotate" remains. Acceptable as a picture of turning the coordinate cross onto the eigenlines, although y = Qᵀx with this Q is a reflection. |
| F15 | left as a note | The half-lengths 1/3 and 1/2 still match those for F in the closing task. Acceptable, since the directions and the matrix differ. |
| F16 | left as a note | The German drawing has two dashed axis lines. The English one has one, plus fill and "~27°". Acceptable. |

## 2. New errors

I checked the corrected pictures and texts, including the matrices, forms, eigenpairs, the angle of about 27°, and the card entries for B, C's form q, G, H and P. I found no new false statement or number.

**N1 · note · comic 3, German, panel 3 drawing.** As far as I can read it, a short piece of the axis line sticks out beyond the q₁ arrowhead. The arrowhead itself sits where the vertex belongs, so the ratio 3 : 2 is unaffected. This is cosmetic.

## 3. Two editions

The German and English comics now state the same mathematics, with the same numbers and hypotheses. The remaining differences are in icons, drawing style and wording (F8, F11, F12, F16).

## 4. Path

The path can be walked with the comics as they are now: the tests, then AᵀA, sums and inverses, then the ellipse. The closing task is unchanged, and the corrections give away no scored answer.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
