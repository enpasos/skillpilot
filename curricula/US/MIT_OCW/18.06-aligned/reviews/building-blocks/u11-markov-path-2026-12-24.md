# Reading of the path with the corrected idea comics · Markov-Matrizen und stationäre Verteilungen

| | |
|---|---|
| Block | Markov-Matrizen und stationäre Verteilungen (`aac58c3a-f1f2-5bbd-85c9-2651a368b2ac`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:05497a34ec3f170e52b2116d9d1c2d33817baf1ca5875ce1fe55bacc46a15a07` |
| comicsSha256 | `sha256:56f1c9339b2f50508fdd6ad5371debe4daf6c30f72af2a264d30a8b20517fb43` |
| priorKnowledgeSha256 | `sha256:095e3cedb4573b2e6112a673af53a7bb5a8fe46e078319568f494030755f6704` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-24 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | The first reading of this block that included the pictures of its idea comics: u11-05-markov-matrices, u11-06-markov-steady-state. The rest of the block has not changed since the [reading of 21 December 2026](u11-markov-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Three fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, the package entries of the comics, and every comic as a picture in both languages (comicsSha256 `sha256:bf5b3717c39ccf02597741192721a4c8d196aa8cc130993237652d0ed89499a0`). Call 2 got that answer, what was done with each finding, the corrected packet A in both languages, the package entries and all pictures of the comics (the comicsSha256 above). Call 3 got both answers, what was done with each open finding, packet A in both languages, the package entries and all pictures of the comics (the comicsSha256 above). |

The pictures the reader confirmed, all in `comics/u11/`:

| Picture | SHA-256 |
|---|---|
| `u11-05-markov-matrices.de.png` | `sha256:f95f2ec7f21ef65f598dd62246d0485a145357c7e1bde34ce34cb06cad03a6d6` |
| `u11-05-markov-matrices.en.png` | `sha256:132461fd827419e05df97244f8c0da15017a2985db5403e9d3332ed1bc7d12bc` |
| `u11-06-markov-steady-state.de.png` | `sha256:94065db63d86b90d0f6b3ec4348de53c98d16c156cfd5da841113eb435c8421d` |
| `u11-06-markov-steady-state.en.png` | `sha256:2a8e01f455530e78e2759b6420757e4393405ec46631c6819712de11ec29d9ed` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its comics

# Independent reading: Markov matrices and steady states, with both comics

**Result:** The path can still be walked, and nothing blocks. The comics are not yet correct: comic 1 overstates that (1,…,1) is not an eigenvector of A, and its German package sentence says "row sum" where the column sum is meant. All numbers and matrices in both comics check out.

## Read as a learner

**Goal 1.** My answer to the closing question, before comparing:
- C has nonnegative entries, and its column sums are 3/4 + 1/4 = 1 and 1/8 + 7/8 = 1.
- λ₁ = 1 and λ₂ = 3/4 + 7/8 − 1 = 5/8.
- C(1,−1) = (5/8, −5/8).
- (2,3) has component sum 5 ≠ 0, so it cannot belong to λ ≠ 1.

The page's answer agrees.

**Goal 2.** My answer:
- From p₁/4 = 3p₂/8 and p₁ + p₂ = 1 I get p = (3/5, 2/5) and 100p = (60, 40).
- λ₂ = 3/8.
- uₖ = (60, 40) − 40(3/8)ᵏ(1, −1).
- u₁ = (45, 55), which equals Mu₀.

The page's answer agrees. The question already supplies the balance equation. That is a matter of taste, not a finding.

## 1. Mathematics recomputed

**Comic 1** (picture, sentence, alternative text, panels, core idea, question, answer, package entry):

| Item | Result |
|---|---|
| Column sums of the 3×3 matrix A | 1, 1, 1 |
| A(1,1,1) | (5/6, 4/3, 5/6), correct |
| A − I and the sum of its rows | entries correct, sum (0,0,0) |
| N(A − I) | x₁ = x₃ = (2/3)x₂, vector (2,3,2); A(2,3,2) = (2,3,2) |
| B | column sums 1, λ₂ = 3/10, B(1,−1) = (3/10, −3/10) |
| Bound and zero-sum argument | correct for a Markov matrix A with Ax = λx, x ≠ 0 |
| Core idea: (A−I)ᵀ(1,…,1) = 0, the row-sum criterion, the 2×2 trace rule | correct |

The errors are in F1 and F3. I cannot check the "two-page OER sheet" named in the package sentences.

**Comic 2** (same fields):

| Item | Result |
|---|---|
| Balance for A | p = (2/3, 1/3), 90p = (60, 30) |
| Second eigenvalue | λ₂ = 1/4, A(1,−1) = (1/4, −1/4) |
| Start | (60,30) − 30(1,−1) = (30,60) |
| u₁ | (52.5, 37.5), equal to Au₀ |
| Limit of Aᵏ for this A | columns (2/3, 1/3) |
| Swap matrix P | eigenvalues 1 and −1; (1/2, 1/2) fixed; (1,0) ↔ (0,1) |
| M and the closing answer | as computed above |
| Convergence conditions | correct for Markov matrices |

Imprecisions are in F7 to F9.

## 2. Fit with the lessons

- Definitions, the column convention, "from j to i" and the two sets of convergence hypotheses match the lessons and prior knowledge.
- Comic 2 writes vᵢ where the lesson writes xᵢ. This is harmless.
- "Mode" is provided by the difference-equations goal. "Periodic" is used in its everyday sense.
- Neither comic needs knowledge that a learner lacks.
- The overstatement in comic 1 goes beyond the lesson, which says the eigenvector is *usually* not (1,…,1).

## 3. Closing task

- No comic uses P, Q or M, and none shows the fixed vector (7,13,9) or the sufficiency construction.
- Comic 1 shows the bound argument and the zero-sum condition, but the lesson already gives both.
- Comic 2's example has a = 1/4, f = 1/2, so f = 2a and the share is 2/3. It is not a solution pair: from (300, 900) it would give h₂ = 800 − 500/16 = 768.75, not 780.
- Nothing contradicts the task or its scoring. F5 concerns how complete the comic's proof line is.

## 4. Pictures

I read all panels in both languages. The matrices, signs, exponents and transposes I could read are correct. Two characters I cannot read with certainty (F12). The tiny emblem on the robot in English comic 1 is also illegible, but it appears to be decoration.

## 5. Two editions

Comic 1 differs in content (F2, F3, F6). Comic 2 states the same mathematics, with one garbled English bubble (F11).

## 6. The path as a whole

Each goal can be reached from its lesson, and the comics add no step that a learner needs. No finding leaves a learner stuck before the closing task.

## Findings

**F1 (fix). Comic 1: "(1,…,1) is not the eigenvector" is stated without its condition.**
- Places:
  - Picture, panel 2, Amina's sign: "Warum ist A·(1,…,1) ≠ (1,…,1)?" / "Why A·(1,…,1) ≠ (1,…,1)?", under the heading "column sums 1".
  - English picture title and package title: "Why Isn't (1,…,1) the Eigenvector?"
  - Package sentences: "statt (1,…,1)" / "rather than (1,…,1)".
- Column sums of 1 do not imply this. The swap matrix in comic 2 has P(1,1) = (1,1). The model solution's matrix with all columns (1/3,1/3,1/3) also fixes (1,1,1).
- A(1,…,1) = (1,…,1) holds exactly when all row sums are 1.
- The picture also conflicts with the page title, "**When** Is (1,…,1) a Right Eigenvector of A?" The picture, sentence, question and answer never say when. Only the core idea does.
- Repair: add "when not all row sums are 1", or ask "Why is (1,…,1) usually not…", and state the row-sum condition in the picture.

**F2 (fix). Comic 1: the editions' titles say different things.**
- German picture and package title: "warum ist (1,…,1) **selten** der Eigenvektor?" (rarely).
- English: "Why **Isn't** (1,…,1) the Eigenvector?" (not at all).

**F3 (fix). Comic 1, German package sentence: "wegen Zeilensumme 0 in A − I".**
- The *column* sums of A − I are 0, so the rows add to the zero row.
- For the comic's own A, the row sums of A − I are −1/6, 1/3 and −1/6.
- "Zeilensumme 0" would mean (A − I)(1,…,1) = 0, which is exactly the confusion this comic addresses.
- Repair: "weil sich die Zeilen von A − I zur Nullzeile addieren".

**F4 (note). Comic 1: "∑xᵢ = 0 for λ ≠ 1" without saying what x is.**
- Places: picture panel 1 board (both languages) and both package sentences. The panel 2 bubble says "eigenvectors" without "of A".
- The same board mentions Aᵀ, and for Aᵀ the claim fails. Bᵀ(2,−5) = (3/5, −3/2) = (3/10)(2,−5), with sum −3.
- The sentence below the picture does say "eigenvectors of A".

**F5 (note). Comic 1, picture panel 3, right card: the key step has no reason.**
- "∑|(Ax)ᵢ| ≤ ∑|xⱼ|" appears with a check mark, but without "because aᵢⱼ ≥ 0 and each column sums to 1".
- The closing task asks for a proof from exactly these two conditions. The lesson gives the reason.

**F6 (note). Comic 1: smaller differences and loose wording.**
- Panel 1 bubble: the German concludes "A − I is singular", the English "the rows of A − I cancel to zero".
- Panel 3 bubble: the German says "nur links" (only on the left), the English has no "only".
- Page text, panel 2: the English says (1,…,1) is "usually an eigenvector of Aᵀ rather than A". It is *always* an eigenvector of Aᵀ. The German "meist nur … statt" is clearer.

**F7 (note). Comic 2, both package sentences never say that A is a Markov matrix.**
- "In uₖ₊₁ = A·uₖ, total N is conserved" is false for general A. With all entries equal to 1, the total doubles at each step.
- The package title does name a Markov chain.

**F8 (note). Comic 2, picture panel 3, right card: "wegen |λ₂| = 1 pendelt" / "|λ₂| = 1 makes u₀ = (1,0) alternate".**
- |λ₂| = 1 alone does not cause alternation. With A = I, λ₂ = 1 and (1,0) stays put.
- The cause is λ₂ = −1, which the robot's bubble says correctly.

**F9 (note). Comic 2: the limit matrix can read as a general rule.**
- Places: picture panel 3 ("Positive A (all aᵢⱼ > 0): Aᵏ → [[2/3, 2/3], [1/3, 1/3]]") and the alternative text ("for aᵢⱼ > 0").
- This limit belongs only to the left card's A. The matrix M in panel 4 is also positive, but Mᵏ → [[3/5, 3/5], [2/5, 2/5]].
- Repair: "For the A on the left".

**F10 (note). Comic 2: the picture leaves out things the text states.**
- Panels 3 and 4 never say that uₖ are *expected* counts, although the lesson stresses this. Only panel 1 mentions expected flows.
- The panel 1 board goes from "column j accounts for state j" to conservation without saying the column sums to 1.
- The page text for panel 3 gives u₁ = (52.5, 37.5), and the alternative text says the moves are daily. The picture shows neither.

**F11 (note). Comic 2, English picture, panel 2 bubble: "while steady swap P never settles from (1, 0)".**
- "Steady swap P" is garbled.
- The German says clearly that P *has a stationary p* although (1,0) never converges. The English sign beside the bubble rescues the meaning.

**F12 (note). Comic 1: two characters to check at full resolution.**
- German panel 2, Amina's sign: I cannot tell for certain whether the mark between A and (1,…,1) is a multiplication dot or a minus sign.
- English panel 3, left card: I cannot tell for certain whether the subscript in "all a.. ≥ 0" reads ij or jj.

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1 (fix)**: Comic 1. Sign in panel 2: "Ist A · (1,…,1) = (1,…,1)?" / "Is A · (1,…,1) = (1,…,1)?". Bubble: "nicht immer (1, …, 1) der Eigenvektor" / "always A’s eigenvector". English title in picture and package: "Why Is (1,…,1) Rarely the Eigenvector?". Package sentences: "ist meist nicht (1,…,1)" / "is usually not (1,…,1)". Panel 3 left names the row sums as the reason: "Zeilensummen: A · (1,1,1) = (5/6, 4/3, 5/6) ≠ (1,1,1)!" / "Row sums: …". The stumbling block says "nicht immer" / "always" as well.
- **F2 (fix)**: The English title now says "Rarely", as the German "selten".
- **F3 (fix)**: German package sentence: "weil sich die Zeilen von A − I zur Nullzeile addieren"; the English one says "add up to the zero row".
- **F4 (note)**: Package sentences, both languages: "Eigenvektoren zu λ ≠ 1 haben ∑ xᵢ = 0" / "eigenvectors for λ ≠ 1 have ∑ xᵢ = 0", with the Markov matrix as the subject. The board in panel 1 is left.
- **F5 (note)**: Both pictures, panel 3 right: the first line now names the hypotheses "alle aᵢⱼ ≥ 0, Spaltensummen 1" / "all aᵢⱼ ≥ 0, column sums 1".
- **F6 (note)**: Text of panel 2, both languages: "stets ein Eigenvektor von Aᵀ, aber meist keiner von A" / "always an eigenvector of Aᵀ but usually not of A". The two bubbles are left; both conclusions are true.
- **F7 (note)**: Package sentences of comic 2, both languages: they now name A as a Markov matrix.
- **F8 (note)**: Both pictures of comic 2, panel 3 right: "wegen λ₂ = −1" / "λ₂ = −1 makes".
- **F9 (note)**: Comic 2: "Das A links" / "The left A" in the picture; the alternative text says "für dieses A" / "for this A", and so does the text of panel 3.
- **F10 (note)**: Left. The page text and the lesson say it.
- **F11 (note)**: English picture of comic 2, panel 2 bubble: "while swap P has a steady p, yet (1, 0) never settles?!"
- **F12 (note)**: Both checked at full resolution. The mark on the German sign was a malformed dot; the line is set anew. The English subscript really was "jj" and is now "ij".

## Call 2 · the corrections

# Check of the corrections: Markov matrices and steady states

**Result:** All fix findings from reading 1 are resolved in both editions. I found no new errors, and nothing blocks the path.

## 1. My findings, one by one

| Finding | Status | What the text and picture show now |
|---|---|---|
| **F1** (fix): "(1,…,1) is not the eigenvector" without its condition | **resolved** | The sign asks "Ist / Is A·(1,…,1) = (1,…,1)?". The bubbles say "nicht immer" / "always". The titles say "selten" / "Rarely", and the package sentences "meist nicht" / "usually not". Panel 3 labels the computation "Zeilensummen" / "Row sums". No unconditional claim remains. The general "exactly when all row sums are 1" is stated in the core idea, while the picture shows it through the example. That is enough. |
| **F2** (fix): titles differed | **resolved** | Both pictures and both package titles now say "selten" / "Rarely". |
| **F3** (fix): "Zeilensumme 0 in A − I" | **resolved** | The package sentence now says the rows of A − I add up to the zero row, in both languages. |
| **F4** (note): x not named | **left as a note, acceptable** | In the package sentences the context is a Markov matrix and N(A − I), so x is understood as its eigenvector. The panel 1 board is unchanged. Panel 3 states A·x = λ·x. |
| **F5** (note): bound line without a reason | **resolved** | Both right cards now name "all aᵢⱼ ≥ 0, column sums 1" above the estimate. |
| **F6** (note): loose wording | **resolved** for the page text; bubbles **left as a note, acceptable** | "Always an eigenvector of Aᵀ but usually not of A" is correct in both languages. The bubbles differ in wording, and each is true. |
| **F7** (note): A not called Markov | **resolved** | Both package sentences of comic 2 now say so. |
| **F8** (note): \|λ₂\| = 1 given as the cause | **resolved** | Both cards now give λ₂ = −1 as the cause. The "\|λ₂\| = 1" in the card heading is a true label for P. |
| **F9** (note): limit matrix read as a general rule | **resolved** | The picture says "Das A links" / "The left A". The alternative and panel texts say "this A". |
| **F10** (note): the picture omits some things | **left as a note, acceptable** | The missing "expected", u₁ and "daily" are omissions. The page text and lesson supply them, and panel 1 mentions expected flows. |
| **F11** (note): garbled English bubble | **resolved** | "while swap P has a steady p, yet (1, 0) never settles?!" can be understood. |
| **F12** (note): two unclear characters | **resolved** | The German sign shows a multiplication dot, and the English subscript reads ij. |

## 2. New errors

I found none. I recomputed the following in the corrected pictures:

- **Comic 1, left card:**
  - The column sums are 1, 1, 1.
  - The row sums are 1/2 + 1/3 = 5/6, 1/2 + 1/3 + 1/2 = 4/3 and 1/3 + 1/2 = 5/6.
  - The entries of A − I are correct, and its rows add to (0,0,0).
  - x₁ = x₃ = (2/3)x₂ gives (2,3,2).
- **Comic 1, right card:**
  - |λ|·∑|xⱼ| = ∑|(Ax)ᵢ| ≤ ∑|xⱼ| is right under the named hypotheses, with x ≠ 0.
  - The zero-sum line is right.
  - B(1,−1) = (3/10, −3/10).
- **Comic 2, panel 3:**
  - p = (2/3, 1/3), 90p = (60, 30) and λ₂ = 1/4.
  - (60,30) − 30(1,−1) = (30,60).
  - The limit columns equal p.
  - P has eigenvalues 1 and −1.
- **Comic 2, panel 4:** The columns of M sum to 1. The balance gives p = (3/5, 2/5), and M(20,80) = (45,55).

In the corrected places, the signs, exponents, subscripts and transposes I read are correct. I saw no leftovers of old lettering, and picture and text agree.

## 3. Two editions

The German and English comics state the same mathematics, with the same numbers and hypotheses. The English bubble in comic 1, panel 2, says "A's eigenvector" without "for eigenvalue 1". This changes nothing mathematically: (1,…,1) has component sum n ≠ 0, so it could only belong to λ = 1.

## 4. The path

The path can be walked. The corrected comics need nothing beyond the lessons and prior knowledge. The hypotheses now shown beside the bound argument are already in the lesson of goal 1, so they give away nothing new for the closing task. That the lessons and closing task are unchanged rests on the program comparison you describe.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 2

- **Package sentence of comic 1**: Shortened in both languages, because the package allows at most 300 characters per sentence. "Without a determinant" and "lies in N(A − I)" are gone; the reason, the condition and the two statements on real eigenvalues and on λ ≠ 1 stayed. German: "Eine Markov-Matrix A (aᵢⱼ ≥ 0, Spaltensummen 1) hat stets den Eigenwert 1, weil sich die Zeilen von A − I zur Nullzeile addieren; ein Eigenvektor dazu ist meist nicht (1,…,1). Reelle Eigenwerte erfüllen |λ| ≤ 1, und Eigenvektoren zu λ ≠ 1 haben ∑ xᵢ = 0!" Nothing else has changed since your last reading, and all pictures are the same.

## Call 3 · the last changes

# Check of the corrections: Markov matrices and steady states

**Result:** All fix findings from reading 1 are resolved in both editions. The shortened package sentence of comic 1 introduces no error, and nothing blocks the path.

## 1. My findings, one by one

| Finding | Status | Why |
|---|---|---|
| **F1** (fix): "(1,…,1) is not the eigenvector" without its condition | **resolved** | The sign asks "Ist / Is A·(1,…,1) = (1,…,1)?". The bubbles say "nicht immer" / "always", the titles "selten" / "Rarely", and the package sentences "meist nicht" / "usually not". The left card computes the row sums for its own A, and the core idea states the exact condition. |
| **F2** (fix): titles differed | **resolved** | Both pictures and both package titles say "selten" / "Rarely". |
| **F3** (fix): "Zeilensumme 0 in A − I" | **resolved** | The shortened sentence still says that the rows of A − I add up to the zero row, in both languages. For the comic's A the three rows do add to (0, 0, 0). |
| **F4** (note): x not named | **left as a note, acceptable** | N(A − I) is no longer in the package sentence. The sentence still speaks only of A, its eigenvalues and "ein Eigenvektor dazu" / "an eigenvector for it", so the later "eigenvectors" reads as eigenvectors of A. The panel 1 board is unchanged, and panel 3 states A·x = λ·x. |
| **F5** (note): bound line without a reason | **resolved** | Both right cards name "all aᵢⱼ ≥ 0, column sums 1" with the estimate. |
| **F6** (note): loose wording | page text **resolved**; bubbles **left as a note, acceptable** | The page text says "always" for Aᵀ and "usually not" for A. The bubbles differ in wording, and each is true. |
| **F7** (note): A not called Markov | **resolved** | Both package sentences of comic 2 say "Markov matrix". |
| **F8** (note): \|λ₂\| = 1 given as the cause | **resolved** | Both right cards give λ₂ = −1 as the cause. "\|λ₂\| = 1" in the heading is true for P. |
| **F9** (note): limit matrix read as a general rule | **resolved** | The pictures say "Das A links" / "The left A", and the texts say "this A". |
| **F10** (note): the picture omits some things | **left as a note, acceptable** | "Expected" in panels 3 and 4, u₁ and "daily" are omissions. The page text and lesson supply them. |
| **F11** (note): garbled English bubble | **resolved** | "while swap P has a steady p, yet (1, 0) never settles?!" is understandable. |
| **F12** (note): two unclear characters | **resolved** | The German sign shows a multiplication dot, and the English subscript reads ij. |

## 2. New errors

I found none. In the shortened sentence of comic 1:

- **Eigenvalue 1:** A Markov matrix is square, and its columns sum to 1. So the rows of A − I add to the zero row, and A − I is singular.
- **Eigenvector:** "usually not (1,…,1)" is right, since A·(1,…,1) = (1,…,1) holds only when all row sums are 1.
- **Bound:** \|λ\| ≤ 1 for real eigenvalues is right.
- **Zero sum:** ∑xᵢ = λ·∑xᵢ, so λ ≠ 1 forces ∑xᵢ = 0.

The removed wording takes no hypothesis with it. "Without a determinant" is still in the package titles, and N(A − I) is still on the panel 1 board and in panel 3.

## 3. Two editions

The German and English comics state the same mathematics, with the same numbers and hypotheses, in text, pictures and package entries. The two shortened sentences correspond clause by clause.

## 4. The path

The path can be walked with the comics as they are. They need nothing beyond the lessons and prior knowledge. That the lessons and closing task are unchanged rests on the program comparison you describe.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
