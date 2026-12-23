# Reading of the path with the new idea comics · Einseitige Inverse und Pseudoinverse

| | |
|---|---|
| Block | Einseitige Inverse und Pseudoinverse (`573e5c23-a226-5850-8aff-286fea01873b`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:d3aae7755a775cf06e5f57300f22927f16a47d0665e69da61d32e2a0829a8dd4` |
| priorKnowledgeSha256 | `sha256:188aff8437adccda22e82f3e25034699f89a00ad652eeb3348efabd90023898b` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the only goal (pull request #620): u14-04-pseudoinverse. Nothing else in the block has changed since the [reading of 21 December 2026](u14-compression-pseudoinverse-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Three fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, and every new comic as a picture in both languages (`sha256:131487c89a31f49055d26dab22e6f66db909822c07c374978ade4f4117d1abd7`). Call 2 got that answer, the list of corrections, the corrected texts of packet A and all pictures of the block's new comics (`sha256:aa725960c9b625191bfa7a7abe64e705effe260a97e01bfe60c0582a1d63270f`). Call 3 got the answer of call 2, the first answer of the approval, the last changes, packet A in both languages and the pictures of the comics concerned (the contentSha256 above). |

The pictures the reader confirmed, all in `comics/u14/`:

| Picture | SHA-256 |
|---|---|
| `u14-04-pseudoinverse.de.png` | `sha256:8026ee116fb45d8fae23d0ed79d9bdeea16d707f082251c57539a001978f69f1` |
| `u14-04-pseudoinverse.en.png` | `sha256:168bb2527fc38563b6f5f4b657f1b14056717ddbca7e44ef5ed9d5e4138b0a13` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comics

# Review: idea comic for "Find left, right and pseudoinverses of a matrix" (u14-04-pseudoinverse)

## My answer to the closing question, worked before comparing

G = (1,2)ᵀ(1,2), and ‖(1,2)‖ = √5. So σ₁ = 5 and u₁ = v₁ = (1,2)/√5.

- G⁺ = (1/5)v₁u₁ᵀ = (1/25)[[1,2],[2,4]].
- GG⁺ = G⁺G = (1/5)[[1,2],[2,4]]. It has rank 1, so it is not I₂, and G⁺ is neither a left nor a right inverse of G.
- x⁺ = G⁺(5,0) = (1/5)(1,2), with Gx⁺ = (1,2). The error (4,−2) is perpendicular to (1,2).
- N(G) is spanned by (−2,1). All least-squares solutions are (1/5)(1,2) + t(−2,1), with squared norm 1/5 + 5t².

This agrees with the answer on the page in every entry.

## 1. Mathematics

**Title, one sentence, core idea, panel 1.** I checked the following against the lesson:

- L = (AᵀA)⁻¹Aᵀ at r = n ≤ m, and R = Aᵀ(AAᵀ)⁻¹ at r = m ≤ n.
- A⁺uᵢ = vᵢ/σᵢ, N(Aᵀ) ↦ 0, and the sum of rank-one terms.
- AA⁺ and A⁺A are the projections onto C(A) and C(Aᵀ).
- x⁺ is the shortest least-squares solution.
- For Y ≠ 0 with YA = 0, the rows of Y lie in N(Aᵀ). So L + Y is still a left inverse and does not send N(Aᵀ) to 0.

These statements hold. The problem in Noah's question is finding F1.

**Panel 3, left, and the alternative text**

- AᵀA: the column dot products are 2, 0 and 3, giving diag(2,3).
- L: the rows are (1,1,0)/2 and (1,−1,1)/3, giving (1/6)[[3,3,0],[2,−2,2]].
- LA = I₂.
- Aᵀ(1,−1,−2) = (0,0) and L(1,−1,−2) = (0,0).
- R = Lᵀ = Bᵀ(BBᵀ)⁻¹, and BR = (LA)ᵀ = I₂.
- R(2,3) = (12,0,6)/6 = (2,0,1), and B(2,0,1) = (2,3).
- (2,0,1)·(1,−1,−2) = 0, and the squared norm along the solution line is 5 + 6t².

**Panel 3, right**

- M = (3,−4)ᵀ(1,2,2), so σ₁ = 5·3 = 15, u₁ = (3,−4)/5 and v₁ = (1,2,2)/3.
- M⁺ = v₁u₁ᵀ/15 = (1/225)[[3,−4],[6,−8],[6,−8]].
- M⁺(25,0) = (3,6,6)/9 = (1,2,2)/3.
- Mx⁺ = (9,−12), which equals u₁u₁ᵀ(25,0). The error (16,12) is perpendicular to (3,−4).
- MM⁺ and M⁺M have rank 1, so they are not I₂ or I₃.

**Panel 4, closing question and answer.** Recomputed above.

## 2. Fit with the lesson

- Names, sign conventions, x̂, x⁺, Σ⁺ and the reduced SVD all match the lesson and prior knowledge.
- The notation P_C(A) appears in neither. It is harmless, because the core idea also says in words what AA⁺ and A⁺A project onto.
- The step B⁺ = Lᵀ is not spelled out. It follows directly from the lesson's right-inverse formula, so a learner does not get stuck.
- The one missing hypothesis is in F1. Smaller points are F4 and F5.

## 3. Closing task

The comic's matrices differ from A, B, C, D and d in the closing task. No result of the task is given away. The methods shown are already in the lesson, and nothing contradicts the scoring. "Only A⁺ sends N(Aᵀ) to 0" among left inverses agrees with what `pinv-a` asks for.

## 4. Pictures (both languages)

I compared the matrix entries, signs, transposes, indices and fractions in all panels with the values above. There are no diagrams, angles or lengths to check. The points found are F2, F3, F4 and F7.

## 5. Two editions

The numbers, matrices and hypotheses are the same. The differences are in wording only:

| Place | German | English |
|---|---|---|
| Panel 1, formula for L | written with multiplication dots | written without dots |
| Panel 1, third bullet | symbols only | adds "row space", "column space", "left nullspace" |
| Panel 2, Noah | "einen Nullraum hat" | "crushes nullspace N(A) to zero" |
| One sentence | "diesen Teil" | "that exact channel" |
| Panel 3, robot | "den Kanal σ₁ = 15" | "σ₁ = 15" |
| Core idea | states that (L+Y)A = Iₙ still holds | calls L+Y "other left inverses", which says the same |

## 6. The path

The path from the big question to the closing task stays walkable. The comic is optional, and its worked examples and self-check agree with the lesson. F1 is a muddled motivating question. The panel 1 board ties left inverses to r = n correctly, so it does not stop a learner.

## Findings

**F1 (fix): Noah's question assumes left inverses where there are none.**
- **Place:** both languages, panel 2 speech bubble (picture), panel 2 text and the "stumbling block" field.
- **Quote (EN):** "if A crushes nullspace N(A) to zero and misses part of ℝᵐ … why don't all left inverses give least squares".
- **Quote (DE):** "Wenn A einen Nullraum hat … warum taugt nicht jede Linksinverse".
- **Problem:** the natural reading is N(A) ≠ {0}. Then r < n, so LA has rank at most r < n and no left inverse exists. The comic's own M is such a case: it has rank 1 and a two-dimensional nullspace.
- **Caveat:** read literally, every matrix "has a nullspace" and sends it to 0, so a tall matrix of full column rank would fit. A learner is unlikely to read it that way.
- **Repair:** ask the left-inverse question separately, for independent columns. For example: "And if the columns are independent, why does not every left inverse give least squares?"

**F2 (note): a superscript on Noah's sheet is unclear.**
- **Place:** German, panel 2, picture, "x⁺ = A⁺b" on the paper.
- The mark after A looks as if it could be an asterisk rather than a plus. I cannot read it with certainty.
- Please check it at full resolution. If it is "A*b", this becomes a fix, since it would be a wrong formula and would contradict the speech bubble.

**F3 (note): a stray vertical bar in the formula box.**
- **Place:** both languages, panel 1, picture: "| AA⁺ = P_C(A)".
- It has no mathematical meaning and could be read as part of the formula.

**F4 (note): Y is not introduced in the picture.**
- **Place:** both languages, panel 3, left: "L + Y".
- YA = 0 appears only in the core idea. It does follow from calling L + Y a left inverse.

**F5 (note): names are reused.**
- **Place:** both languages, panel 3, right.
- The comic's M differs from the M in the lesson and goal image.
- "(weder L noch R!)" / "(neither L nor R!)" means "neither a left nor a right inverse". Next to a card where L and R name particular matrices, writing it out would be clearer.

**F6 (note, taste): the self-check matrix is symmetric.**
- **Place:** both languages, panel 4 and the answer.
- Here GG⁺ = G⁺G, so the check does not test whether a learner can tell the column-space projector from the row-space projector. Panel 3 does show the two as different.

**F7 (note): awkward German.**
- **Place:** German, panel 2 bubble: "nicht auf ganz ℝᵐ trifft".
- It should read "nicht ganz ℝᵐ trifft".

**F8 (note): the alternative text is incomplete.**
- **Place:** both languages, alternative text.
- It describes the panel 3 examples but not Noah's question or the self-check with G. The separate panel texts do cover them.

Comics correct: no
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1**: corrected in both pictures (panel 2) and in the stumbling block and panel 2 of both editions: the question about left inverses is asked separately, for independent columns.
- **F2**: the mark on the German sheet (panel 2) was a malformed plus; it now reads A⁺b.
- **F3**: the stray bar in both pictures (panel 1) is gone.
- **F4 to F8**: left as notes. The bubble quoted in F7 has been rewritten, so that wording is gone.

## Call 2 · the corrections

# Targeted review: corrections to the idea comic for u14-04-pseudoinverse

## 1. My findings

| Finding | Status | Reason, checked against the current text and pictures |
|---|---|---|
| **F1** (fix): left-inverse question posed where none exist | **resolved** | Both bubbles now ask about left inverses separately, for independent columns. The panel 2 texts and stumbling blocks of both editions do the same. Panel 3 answers the question: L + Y reacts to N(Aᵀ). One small remainder is N1 below. |
| **F2** (note): unclear superscript on the German sheet | **resolved** | The sheet reads "x⁺ = A⁺b". I see a plus, matching the bubble. |
| **F3** (note): stray bar in the formula box | **resolved** | The bar is gone in both pictures. The line reads AA⁺ = P_C(A), A⁺A = P_C(Aᵀ), with correct subscripts. |
| **F4** (note): Y not introduced in the picture | **left as a note** | Acceptable. "Other left inverses L + Y" implies YA = 0 and Y ≠ 0, and the core idea states both. |
| **F5** (note): reused name M, "neither L nor R" | **left as a note** | Acceptable. M is defined with its entries where it is used, and the line before shows MM⁺ ≠ I₂ and M⁺M ≠ I₃. |
| **F6** (note, taste): symmetric self-check matrix | **left as a note** | Acceptable. Panel 3 shows that the two projectors differ. |
| **F7** (note): awkward German "nicht auf ganz ℝᵐ trifft" | **resolved** | The bubble no longer contains it, and the stumbling block reads "nicht ganz ℝᵐ trifft". |
| **F8** (note): incomplete alternative text | **left as a note** | Acceptable. The separate panel texts cover Noah's question and the self-check. |

## 2. New errors

I found no new error that needs a fix. I compared the changed wording in both editions and reread all six pictures. I also rechecked these values:

- R(2,3) = (12, 0, 6)/6 = (2,0,1), and Aᵀ(2,0,1) = (2,3).
- ‖(2,0,1) + t(1,−1,−2)‖² = 5 + 6t².
- M⁺(25,0) = (75, 150, 150)/225 = (1,2,2)/3.
- Mx⁺ = (9,−12).

**N1 (note): the new question tacitly needs m > n.**
- **Place:** both languages, panel 2 bubble, panel 2 text and stumbling block.
- **Quote:** "with independent columns, why don't all left inverses give least squares?" / "wenn A unabhängige Spalten hat: Warum taugt nicht jede Linksinverse …"
- **Calculation:** if r = n = m, then LA = I forces L = A⁻¹, and A⁻¹b is the least-squares solution. So in the square case every left inverse does work.
- **Why only a note:** this is a student's question, the core idea states "m > n", and the worked example is 3 × 2.
- **Optional repair:** "independent columns and more rows than columns". The wording I proposed for F1 left this out too.

**N2 (note): two glyphs to check at full resolution.**
- **English, panel 1 bubble:** in "each σᵢ into 1/σᵢ", the dot on the first subscript is barely visible, if at all. I read it as i, but not with certainty.
- **German, panel 2 sheet:** the "t" in "rechteckig" looks slightly irregular. The word is still unambiguous.

## 3. Two editions

The German and English comics state the same mathematics, with the same numbers and hypotheses. The new left-inverse question carries the same condition (independent columns) in both. The stumbling blocks now agree on "sends N(A) to 0" and "misses part of ℝᵐ". The remaining differences are in wording only.

## 4. The path

The path can be walked. Noah's questions now lead to what follows: the board covers where A can be inverted, panel 3 covers the left inverses, and panel 4 covers the shortest solution. The lessons, closing task and scoring are unchanged.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after the first answer of the approval

The approval withheld its verdict because of finding 1. Its answer is kept in [u14-compression-pseudoinverse-acceptance-2026-12-23.md](u14-compression-pseudoinverse-acceptance-2026-12-23.md).

- **Finding 1**: corrected in both pictures (panel 2, bubble): "Und bei r = n < m: Warum taugt nicht jede Linksinverse für Kleinste Quadrate?" / "And for r = n < m, why don’t all left inverses give least squares?". The stumbling block of both editions now asks for independent columns and more rows than columns, and the text of panel 2 says "r = n < m (unabhängige Spalten, mehr Zeilen als Spalten)" / "r = n < m (independent columns, more rows than columns)".
- **Finding 2**: the first subscript i in the English picture (panel 1, bubble: "each σᵢ into 1/σᵢ") now shows its dot.

## Call 3 · the last changes

# Final targeted check: u14-04-pseudoinverse

## 1. The changed places

| Place | Right now? | Checked against the current text and picture |
|---|---|---|
| Panel 2 bubble, German | yes | It reads "Und bei r = n < m: Warum taugt nicht jede Linksinverse für Kleinste Quadrate?" The sign is a strict "<", and the other two questions are intact. |
| Panel 2 bubble, English | yes | It reads "And for r = n < m, why don't all left inverses give least squares?" It matches the German. |
| Panel 2 text, both editions | yes | "r = n < m" with the gloss "independent columns, more rows than columns" matches the bubble. |
| Stumbling block, both editions | yes | Both ask for independent columns and more rows than columns. This is equivalent to r = n < m. |
| English panel 1 bubble, first σᵢ | yes | Both subscripts in "each σᵢ into 1/σᵢ" now read as i. |

**The repaired claim is true.** Let r = n < m and L = (AᵀA)⁻¹Aᵀ.

- N(Aᵀ) has dimension m − n > 0, so there is some y ≠ 0 with Aᵀy = 0.
- Let Y be the n × m matrix with first row yᵀ and all other rows zero. Then YA = 0, so (L + Y)A = Iₙ.
- For b = y, the least-squares solution is Ly = 0. But (L + Y)y = (‖y‖², 0, …, 0) ≠ 0.

So there is always a left inverse that fails to give least squares. The square counterexample diag(1, 2) from the approval is now excluded.

The changes introduce no error and no difference between picture and text or between the editions. The board's "r = n ≤ m" for the existence of L and the bubble's "r = n < m" for the failure of other left inverses fit together.

## 2. Open findings

No finding of mine or of the approval is still open as blocking or fix.

- **Approval finding 1 (fix):** resolved. This was my N1, which I had labelled only a note. The approval's "fix" was the right label, because the claim was false without the omitted hypothesis.
- **Approval finding 2 (note):** resolved.
- **Approval finding 3 (note, "always shortest" is elliptical):** unchanged and acceptable. The board on the same page says "shortest least-squares solution".
- **My earlier notes,** including the slightly irregular "t" in "rechteckig" on the German sheet, remain notes.

I have no new findings. That the closing task and all other places are unchanged rests on the program comparison you describe, and I saw nothing in the current text that contradicts it.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
