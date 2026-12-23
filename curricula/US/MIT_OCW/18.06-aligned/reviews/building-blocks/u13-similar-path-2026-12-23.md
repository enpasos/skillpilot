# Reading of the path with the new idea comics · Ähnliche Matrizen und jordansche Normalform

| | |
|---|---|
| Block | Ähnliche Matrizen und jordansche Normalform (`37a275b6-7e31-5396-9e53-fe45ab88edc7`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:0ae6f7873a358d44ca1e327479bd30e168baf1685d4840450c2f1029dc0ac9a3` |
| priorKnowledgeSha256 | `sha256:b80b0ad1dd7e599babe9e100c519c56999d1cf948985d05345316f306e6bd6c4` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | Idea comics were added to both goals (pull request #619): u13-01-similar-matrices and u13-02-jordan-form. Nothing else in the block has changed since the [reading of 21 December 2026](u13-similar-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Three fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, and every new comic as a picture in both languages (`sha256:6100f237862f069ed7c0b161ef3e38ac06541f1c7eedafe16c8b85a34b08b31b`). Call 2 got that answer, the list of corrections, the corrected texts of packet A and all pictures of the block's new comics (`sha256:c2ec4198840316c846894b7e921f486f4f9ba64e3a12d051d22f1a04406ac3ad`). Call 3 got the answer of call 2, the first answer of the approval, the last changes, packet A in both languages and the pictures of the comics concerned (the contentSha256 above). |

The pictures the reader confirmed, all in `comics/u13/`:

| Picture | SHA-256 |
|---|---|
| `u13-01-similar-matrices.de.png` | `sha256:ebf37f800660445ddcac113c9124c8708fdee793b0a1184d2cc7cf5c4b584fc9` |
| `u13-01-similar-matrices.en.png` | `sha256:c56a169f8b1c437b55cff8d122506a2d3895b71e3ae355ea13724d6bcc4b587e` |
| `u13-02-jordan-form.de.png` | `sha256:7a87d329fa3b71a3c6860fce0ea67a400fe787ff8eeb161c9bd134c7515991b7` |
| `u13-02-jordan-form.en.png` | `sha256:2ac0e5bc425ca97930137f39465b30a4778f311243cb13b45d41f14b1bfa4cd7` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comics

# Review: Similar matrices and the Jordan form, with the two new idea comics

**Result:** the path can still be walked. The worked numbers are right, but three statements need correcting.

## Read as a learner

I answered each closing question from the lesson and comic, then compared with the page.

**Goal 1.**
- H has trace 3 and determinant −4, so λ = 4 and −1, with eigenvectors (1, 1) and (−3, 2).
- M = [[1, −3], [1, 2]] has det 5, and HM = [[4, 3], [4, −2]] = MD.
- F is not similar to H, because det F = 1 ≠ −4.
- W⁻¹ = [[3, −2], [−1, 1]], so W⁻¹HW has λ = 4 with (1, 0) and λ = −1 with (−13, 5).

This agrees with the page.

**Goal 2.**
- C has trace 8 and determinant 16, so λ = 4 twice.
- N = [[2, −4], [1, −2]] has rank 1, so J = J₂(4).
- x₂ = (1, 0) gives x₁ = (2, 1), M = [[2, 1], [1, 0]] with det −1, and CM = [[8, 6], [4, 1]] = MJ.
- T − 4I has rank 2, so T has J₃(4). R − 4I has rank 1, so R has J₂(4) and a block (4). T and R are not similar.

This agrees with the page.

## 1. Mathematics recomputed

**u13-01, similar matrices**

| Item | Result |
|---|---|
| A = [[5, −2], [2, 0]] and B = [[4, 3], [0, 1]] | both have trace 5, det 4, λ = 4, 1 |
| Columns of S_A and S_B | A(2,1) = 4(2,1); A(1,2) = (1,2); B(1,0) = 4(1,0); B(−1,1) = (−1,1) |
| M = S_A S_B⁻¹, with S_B⁻¹ = [[1, 1], [0, 1]] | [[2, 3], [1, 3]], det 3 |
| AM and MB | both [[8, 9], [4, 6]] |
| M⁻¹(2,1) = (1,0) | holds, since M(1,0) = (2,1) |
| C = [[3, 1], [1, 2]] | trace 5, det 5 |
| 3I against [[3, 1], [0, 3]] | both trace 6, det 9; eigenspace dimensions 2 and 1 |
| Closing question and answer | as computed above |

The title, one sentence, alternative text and panels hold. In the core idea, see F3 and N7.

**u13-02, Jordan form**

| Item | Result |
|---|---|
| A = [[5, −1], [4, 1]] | trace 6, det 9, λ = 3 twice |
| N = A − 3I | rank 1, N² = 0 |
| x₁ = N(1,0) | (2,4), and Nx₁ = 0 |
| M = [[2, 1], [4, 0]] | det −4; Ax₁ = (6,12) = 3x₁; Ax₂ = (5,4) = x₁ + 3x₂; AM = MJ₂(3) = [[6, 5], [12, 4]] |
| 3×3 example B | B − 2I has rows (1,1,−1), (−1,−1,1), (0,0,0): rank 1. Trace 6 and the upper block (trace 4, det 4) give λ = 2 three times |
| Three cases for ranks 0, 1, 2 | correct |
| 3+1 against 2+2 | ranks of the square are 1 and 0 |
| Closing question and answer | as computed above |

For the claim "from 4×4 on", see F2. For the one sentence, see N9.

## 2. Fit with the lessons

Definitions, order of the chain (x₁ before x₂), the position of the 1 and the direction M⁻¹AM match the lessons. The notations x_A, x_B and S_H explain themselves. The block notation diag(J₂(2), 2) is shown as an explicit matrix in panel 3. No learner gets stuck on a missing concept. Smaller points are N5, N8 and N9.

## 3. Closing task

The comics use none of the closing task's matrices and give away none of its answers. The methods agree with the model solution and scoring. The goal 1 closing question has the same shape as part of closing task 1, but with different data.

## 4. and 5. Pictures and the two editions

Matrix entries, signs and arrows that I checked agree with the text, apart from the points below. I am unsure of one exponent (N1). The editions differ in content in F1, F2, F3, N3, N4 and N6. They are therefore not equivalent.

## 6. The path as a whole

Nothing blocks the way from the first question to the closing task.

## Findings in detail

**F1 (fix). u13-02, English, picture, panel 4, Pilot's bubble.**
- It reads "For C, find J and M with CM = MJ." The word "invertible" is missing.
- As posed, M = 0 solves it, since C·0 = 0·J.
- The German bubble ("ein invertierbares M") and the page question in both languages include the condition.

**F2 (fix). u13-02, German, picture, panel 3, right card, last bullet.**
- It reads "Ab 4×4 (z. B. …) entscheidet Rang((A − λI)²)!"
- This says the rank of the square decides from size 4 onwards. That is false.
- Counterexample at 6×6, one eigenvalue, block sizes 4+2 and 3+3:
  - rank(A − λI) is 3+1 = 4 and 2+2 = 4.
  - rank((A − λI)²) is 2+0 = 2 and 1+1 = 2.
- The two matrices have equal ranks but are not similar.
- The English card says "At 4×4", which is correct for the case shown.

**F3 (fix). u13-01, English, text, core idea.**
- It reads "(or both have n independent eigenvectors with matching eigenvalue multiplicities)".
- The condition "the same eigenvalues" is missing. diag(1, 2) and diag(3, 4) meet the wording but are not similar.
- The German text has it: "zu denselben Eigenwerten samt Vielfachheit".

**N1 (note). u13-01, German, picture, panel 3, speech bubble.**
- In M = S_A S_B⁻¹, the minus in the exponent of S_B looks doubled or unusually long.
- I cannot tell with certainty whether it reads −1 or −−1. Please check at full resolution. A real double minus would need correcting.

**N2 (note). u13-01, German, picture, panel 4, Mia's bubble.**
- "AM = MB prüft alles ohne Inverse" is acceptable for M = S_A S_B⁻¹, which is invertible by construction.
- Read generally, "alles" drops det M ≠ 0, which panel 3 calls mandatory.

**N3 (note). u13-01, German, picture, panel 2, Mia's bubble.**
- It says equal trace, det and λ are "oft" not enough.
- The English picture says "aren't always enough", and the German page text says "manchmal".

**N4 (note). u13-02, English, picture, panels 2 and 3.**
- Panel 2 says "if λ = 3 has one eigendirection" without "double". The desk sign does say "Double".
- Panel 3 says "sorts all 3×3 families". The German says "alle drei 3×3-Fälle", and only the triple-eigenvalue case is meant.

**N5 (note). u13-02, both languages, picture panels 1 and 3, and page text panel 1.**
- "Exactly 1 eigenvector per block", "supplies 1 eigenvector" and "2 eigenvectors" omit "independent".
- Every nonzero multiple is also an eigenvector. The lesson, one sentence and core idea word this correctly.

**N6 (note). u13-02, German, picture, panel 3, left card.**
- It writes (1, 0)ᵀ, (2, 4)ᵀ, (6, 12)ᵀ and (5, 4)ᵀ, but "Nx₁ = (0, 0)" without ᵀ.
- The English card and this goal's lesson write columns as plain tuples.

**N7 (note). u13-01, both languages, text, core idea.**
- Similar matrices are said to "share … powers Bᵏ = M⁻¹AᵏM".
- They do not share powers. Their powers are similar, as the formula shows and the lesson says.

**N8 (note). u13-02, both languages, text, closing question.**
- "via rank(A − 4I)" refers to T and R. In panel 3, A is [[5, −1], [4, 1]].
- "rank(T − 4I) and rank(R − 4I)" would be exact.

**N9 (note). u13-02, both languages, text, one sentence.**
- "x₁ = (A − λI)x₂ builds the 2×2 chain" omits that λ is a double eigenvalue, A ≠ λI and x₁ ≠ 0.
- Without this it fails. For A = diag(3, 1), λ = 3 and x₂ = (1, 1), x₁ = (0, −2) belongs to eigenvalue 1.
- Panel 1 and the core idea state the conditions.

## List of findings

| ID | Label | Comic | Short description |
|---|---|---|---|
| F1 | fix | u13-02 EN | "invertible" missing in the closing-question bubble |
| F2 | fix | u13-02 DE | "Ab 4×4 … entscheidet" is false in general |
| F3 | fix | u13-01 EN | "same eigenvalues" missing in the core idea |
| N1 | note | u13-01 DE | exponent possibly has a doubled minus (uncertain) |
| N2 | note | u13-01 DE | "AM = MB prüft alles" |
| N3 | note | u13-01 DE | "oft" against "not always" |
| N4 | note | u13-02 EN | bubbles drop "double" and widen the 3×3 claim |
| N5 | note | u13-02 both | "independent" missing for eigenvector counts |
| N6 | note | u13-02 DE | inconsistent ᵀ notation |
| N7 | note | u13-01 both | "share powers" |
| N8 | note | u13-02 both | rank(A − 4I) used for T and R |
| N9 | note | u13-02 both | conditions missing in the one sentence |

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1**: corrected in the English picture (comic 2, panel 4): "For C, find J and invertible M: CM = MJ. Find Jordan forms of T, R: are they similar?".
- **F2**: corrected in the German picture (comic 2, panel 3): "Bei 4×4 (z. B. 4-faches λ, 2 Blöcke: 3+1 vs. 2+2) entscheidet Rang((A − λI)²)!".
- **F3**: corrected in the English core idea of comic 1: "for the same eigenvalues with the same multiplicities".
- **N1**: the German picture (comic 1) did show a doubled minus in one exponent; it is now a single one.
- **N7**: corrected in the core idea of comic 1, both editions: the powers are similar via the same M.
- **N8**: corrected in the closing question of comic 2, both editions: rank(T − 4I) and rank(R − 4I).
- **N9**: corrected in the one sentence of comic 2, both editions: double λ, only one eigendirection, x₁ ≠ 0.
- **N2 to N6**: left as notes.

## Call 2 · the corrections

# Check of the corrections: Similar matrices and the Jordan form

**Result:** all three *fix* findings are resolved, and I found no new error that needs fixing. I have two new notes.

## 1. Earlier findings

| ID | Status | What I see now |
|---|---|---|
| F1 | **resolved** | The English bubble reads "For C, find J and invertible M: CM = MJ." M = 0 is now excluded. See N11 for a small remainder. |
| F2 | **resolved** | The German card reads "Bei 4×4 (z. B. 4-faches λ, 2 Blöcke: 3+1 vs. 2+2) entscheidet Rang((A − λI)²)!". The square has rank 1 for 3+1 and 0 for 2+2. The false claim for all sizes from 4 on is gone. |
| F3 | **resolved** | The English core idea now says "for the same eigenvalues with the same multiplicities", which excludes diag(1, 2) against diag(3, 4). |
| N1 | **resolved** | The exponents in the German comic 1 each show a single minus. |
| N2 | **left as a note** | "AM = MB prüft alles ohne Inverse" is unchanged. It is acceptable: this M is invertible by construction, and panel 3 requires det M ≠ 0. |
| N3 | **left as a note** | The German picture still says "oft", the English one "aren't always". This is acceptable, as it is Mia's question and states no criterion. |
| N4 | **left as a note** | Both English bubbles are unchanged. This is acceptable: the desk sign says "Double λ = 3", and the card under the bubble is headed "3×3 Triple λ = 2". |
| N5 | **left as a note** | "1 eigenvector per block" and "2 eigenvectors" remain. This is acceptable as common shorthand, since the one sentence and core idea say "independent". |
| N6 | **left as a note** | "Nx₁ = (0, 0)" still lacks the ᵀ. This is acceptable, as it is notation only. |
| N7 | **resolved** | Both core ideas now say the powers are similar via the same M. (M⁻¹AM)ᵏ = M⁻¹AᵏM holds. |
| N8 | **resolved** | Both closing questions on the page now name rank(T − 4I) and rank(R − 4I). T − 4I has rank 2 and R − 4I has rank 1. |
| N9 | **resolved** | Both sentences now require a double λ, only one eigendirection and x₁ ≠ 0. My counterexample diag(3, 1) is excluded. See N10. |

## 2. New errors

I recomputed the numbers in the corrected pictures:

- **Comic 1, German:**
  - M = [[2, 3], [1, 3]] has det 3, and AM = MB = [[8, 9], [4, 6]].
  - det C = 5.
  - The rows of H, F and W on the paper match the page.
- **Comic 2, both editions:**
  - N² = 0, M = [[2, 1], [4, 0]] has det −4, Ax₁ = (6, 12) and Ax₂ = (5, 4).
  - B − 2I has rank 1.
  - The rows of C, T and R match the page.
  - For C, CM = MJ = [[8, 6], [4, 1]].

I saw no wrong sign, index or exponent, and no leftover lettering.

**N10 (note). Comic 2, one sentence, both editions.**
- "bei doppeltem λ mit nur einer Eigenrichtung baut x₁ = (A − λI)x₂ ≠ 0 die 2×2-Kette" / "for a double λ with only one eigendirection … builds the 2×2 chain".
- It does not say that A is 2×2, and the clause just before it speaks of 2×2 and 3×3 matrices.
- For a 3×3 matrix the recipe can fail. Take A with rows (3, 1, 0), (0, 3, 0), (0, 0, 1), and x₂ = (0, 1, 1).
  - Then x₁ = (A − 3I)x₂ = (1, 0, −2) ≠ 0.
  - But Ax₁ = (3, 0, −2), while 3x₁ = (3, 0, −6).
- I keep this as a note because "2×2-Kette" points to the 2×2 case, and panel 1 and the core idea state it explicitly. "For a 2×2 matrix with a double λ …" would remove the ambiguity.

**N11 (note). Comic 2, English picture, panel 4.**
- "For C, find J and invertible M: CM = MJ" does not say in the bubble that J is the Jordan form. Read literally, J = C with M = I would solve it.
- The title defines J as the Jordan form, and the German bubble and both page questions say so. A learner is unlikely to be misled.
- I did not raise this in my first reading.

## 3. Two editions

The German and English comics now state the same mathematics, with the same numbers and hypotheses. The differences left (N3, N4, N6, N11) are wording and notation, with the missing words supplied by the surrounding comic. I therefore change my earlier verdict to *equivalent*.

## 4. Path

The path can be walked with the comics as they are now. Both closing questions can be answered from the lessons and comics, and nothing blocks the way to the closing task. For "Closing task untouched" I rely on your program comparison. The comics also still use none of the closing task's matrices.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after the first answer of the approval

The approval withheld its verdict because of finding F1. Its answer is kept in [u13-similar-acceptance-2026-12-23.md](u13-similar-acceptance-2026-12-23.md).

- **F1**: corrected in the one sentence of comic 2, both editions. German: "Jeder Jordan-Block J_k(λ) trägt genau einen unabhängigen Eigenvektor bei, also zählt n − Rang(A − λI) die Blöcke zu λ – und bei einer 2×2-Matrix mit doppeltem λ und nur einer Eigenrichtung baut x₁ = (A − λI)x₂ ≠ 0 die Kette AM = MJ₂(λ)!" English: "Each Jordan block J_k(λ) contributes exactly one independent eigenvector, so n − rank(A − λI) counts the blocks for λ—and for a 2×2 matrix with a double λ and only one eigendirection, x₁ = (A − λI)x₂ ≠ 0 builds the chain AM = MJ₂(λ)!"
- **Closing question of comic 2, German**: reordered so that the printed sheet fits its page, with the same task: "… – und bestimme die Jordan-Matrizen von T = … und R = … über Rang(T − 4I) und Rang(R − 4I) – sind T und R ähnlich?" instead of "… – und entscheide über Rang(T − 4I) und Rang(R − 4I), welche Jordan-Matrizen T = … und R = … besitzen und ob T und R ähnlich sind!".

## Call 3 · the last changes

# Last check: Similar matrices and the Jordan form

**Result:** both changes are right, and no finding is still open as *blocking* or *fix*. I found no new error.

## 1. The changed places

**One sentence of comic 2, both editions: right.**
- The hypothesis "2×2-Matrix" / "2×2 matrix" is now there.
- Under it the claim holds. With one eigendirection, N = A − λI ≠ 0 and N² = 0. So Nx₂ ≠ 0 gives an eigenvector x₁ = Nx₂, and M = [x₁ x₂] is invertible with AM = MJ₂(λ).
- The 3×3 counterexample with rows (3, 1, 0), (0, 3, 0), (0, 0, 1) no longer falls under the sentence.
- German and English state the same thing, and it agrees with panel 1 and the core idea.
- My N10 and the approval's F1 both mention a preceding clause about "2×2 and 3×3 matrices". The present sentence has no such clause, and I don't have the earlier wording to compare. As it stands, nothing false results, since n − rank(A − λI) counts the blocks for every size n.

**German closing question of comic 2: right.**
- It asks for the same things as before and as the English one: J and M for C, the Jordan matrices of T and R via the two ranks, and whether T and R are similar.
- It agrees with Pilot's bubble and the rows on the desk card.
- The answer on the page still fits:
  - CM = MJ₂(4) = [[8, 6], [4, 1]] and det M = −1.
  - rank(T − 4I) = 2 gives J₃(4).
  - rank(R − 4I) = 1 gives diag(J₂(4), 4).
  - So T and R are not similar.
- I can't check how the printed sheet fits its page.

## 2. Open findings

| Finding | Status |
|---|---|
| F1–F3 (mine) | resolved, as in my second answer |
| F1 (approval) and N10 (mine, the same point) | **resolved**. *Fix* was the right label, because the sentence has to hold on its own. |
| N11 and the other notes left open, mine and the approval's on the comics | still notes, none changes my verdict |

The approval's notes on the level addendum and the chats concern records that are not part of this check.

The closing task is untouched: the changed closing question belongs to comic 2, not to the block's closing task. For the identity of everything else I rely on your program comparison.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
