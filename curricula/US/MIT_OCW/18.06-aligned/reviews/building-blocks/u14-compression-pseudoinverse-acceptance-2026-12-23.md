# Acceptance with the new idea comics · Einseitige Inverse und Pseudoinverse

| | |
|---|---|
| Block | Einseitige Inverse und Pseudoinverse (`573e5c23-a226-5850-8aff-286fea01873b`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:d3aae7755a775cf06e5f57300f22927f16a47d0665e69da61d32e2a0829a8dd4` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | approved (after a withheld first answer) |
| Occasion | An idea comic was added to the only goal (pull request #620): u14-04-pseudoinverse. |
| Method | Claude Code 2.1.356, effort high, no tools. Two fresh calls. The first got the current packets A and B in both languages, the new comics as pictures, the [reading of the path](u14-compression-pseudoinverse-path-2026-12-23.md) of this day, the [level reading](u14-compression-pseudoinverse-level-2026-12-21.md) with its addendum, and the [approval of 21 December 2026](u14-compression-pseudoinverse-acceptance-2026-12-21.md), which assessed both chats turn by turn, and withheld the approval. The second got that answer, the corrections, packet A in both languages, the pictures of the comic concerned and the reading of the path with its third call. The two chats were not repeated. |
| Inputs of the first call | `u14-compression-pseudoinverse-path-2026-12-23.md` `sha256:a849e66fcd08811b01a21381f76ec8e69da49f5fdffb562f515804e9a646da34`, `u14-compression-pseudoinverse-level-2026-12-21.md` `sha256:cbfb074897faae0aa17c15d270dfa649c0c9f976a4abd71f624dc9adb31212f5`, `u14-compression-pseudoinverse-acceptance-2026-12-21.md` `sha256:11bd24bdbf1d7491b0f58960974f7c82c0f6e1efd1941a41132cb814490d2296`, contentSha256 `sha256:aa725960c9b625191bfa7a7abe64e705effe260a97e01bfe60c0582a1d63270f` (state before the correction) |
| Inputs of the second call | `u14-compression-pseudoinverse-path-2026-12-23.md` `sha256:a5dbe5d55d27450e0dff33dd351aa8d156a8a24c843e16d4f162e259b4716e64` |

The reader’s answers follow unedited.

## First answer

# Review: Einseitige Inverse und Pseudoinverse, with the new comic

I recomputed panel 3, panel 4 and the answer on the page, and compared all six pictures with the texts. I found no error in numbers, signs or transposes. One statement lacks a hypothesis.

## Findings

**1. fix: Noah's left-inverse question is false for square matrices.**

- **Place:** both languages, in the panel 2 speech bubble (picture), the panel 2 text and the stumbling block.
- **Quote (DE):** „wenn A unabhängige Spalten hat: Warum taugt nicht jede Linksinverse für Kleinste Quadrate?“
- **Quote (EN):** "with independent columns, why don't all left inverses give least squares?"
- **Calculation:** A = diag(1, 2) has independent columns. ℓA = I forces ℓ = A⁻¹ = diag(1, 1/2). Then A(A⁻¹b) = b, so the residual is zero for every b. Every left inverse therefore does give least squares.
- **Missing hypothesis:** m > n, i.e. more rows than columns.
- **Why it is not settled by context:** the panel 1 board defines independent columns as r = n ≤ m, which includes the square case. The pictures never state m > n for this question. It appears in the core idea, and the 3×2 example is only one instance.
- **Repair:** „unabhängige Spalten und mehr Zeilen als Spalten“ / "independent columns and more rows than columns", in all the places above.

**2. note: one subscript in the English picture is unclear.** In the panel 1 bubble, "each σᵢ into 1/σᵢ", the dot on the first i is barely visible, so it can look like a 1. Check it when the picture is redone for finding 1.

**3. note: "always shortest" is elliptical.** Noah's bubble, sheet and stumbling block do not say "among the least-squares solutions". The board on the same page does.

## Your five questions

1. **One idea:** The comic stays on the block's one idea, inverting between row space and column space. It pulls in no other topic. Its only conflict with the lesson is finding 1, because the lesson restricts other left inverses to m > n.

2. **Path reading:** F2 and F3 are settled in the pictures. F1 is settled as to N(A) ≠ {0}. Its remainder, listed there as N1 (note), is in my judgement a fix under the definition of a claim that is false without an omitted hypothesis. The other notes can stay notes.

3. **Level:** The comic uses its own matrices and data. It shows no result for A, B, C, D or d. Its patterns (a left inverse from AᵀA, a transposed right inverse, a rank-one pseudoinverse, Pythagoras) are already in the lesson. The demand of the closing task is unchanged.

4. **Chats:** The one thing against them is that neither run shows a learner asking about the comic, and the coach has no knowledge of it. This does not affect the steps criterion 4 names. The comic is optional, the coach's context is unchanged, and no chat step depends on it.

5. **Approval:** Only finding 1 keeps the block from M9. It is a small wording change in the comic and does not touch the lesson, closing task or scoring.

Level reading still holds: yes
Chats still hold: yes
Verdict: withheld

## What followed

- **Finding 1**: corrected in both pictures (panel 2, bubble): "Und bei r = n < m: Warum taugt nicht jede Linksinverse für Kleinste Quadrate?" / "And for r = n < m, why don’t all left inverses give least squares?". The stumbling block of both editions now asks for independent columns and more rows than columns, and the text of panel 2 says "r = n < m (unabhängige Spalten, mehr Zeilen als Spalten)" / "r = n < m (independent columns, more rows than columns)".
- **Finding 2**: the first subscript i in the English picture (panel 1, bubble: "each σᵢ into 1/σᵢ") now shows its dot.

The reader of the path checked these changes in its [third call](u14-compression-pseudoinverse-path-2026-12-23.md).

## Second answer

# Targeted check: Einseitige Inverse und Pseudoinverse

## 1. My findings

**Finding 1 (fix) is settled in both editions.**

| Place | German | English |
|---|---|---|
| Panel 2 bubble (picture) | "bei r = n < m" | "for r = n < m" |
| Panel 2 text | "r = n < m (unabhängige Spalten, mehr Zeilen als Spalten)" | "r = n < m (independent columns, more rows than columns)" |
| Stumbling block | independent columns and more rows than columns | the same |

The repaired claim is true. If r = n < m, there is a y ≠ 0 with Aᵀy = 0. Take Y with first row yᵀ and zeros elsewhere. Then (L + Y)A = Iₙ and Ly = 0, but (L + Y)y = (‖y‖², 0, …, 0) ≠ 0. In the comic's 3 × 2 example, y = (1, −1, −2) gives (6, 0) instead of the least-squares solution (0, 0). My square counterexample diag(1, 2) is now excluded.

I found the unrestricted question nowhere else. Noah's sheet does not ask it, and the core idea already states m > n.

**Finding 2 (note) is settled.** Both subscripts in "each σᵢ into 1/σᵢ" read as i.

**Finding 3 (note)** is unchanged and stays a note.

The changes brought in nothing wrong. Picture and text agree, and so do the two editions.

## 2. Anything left for M9

No. I have no new findings, and none of the remaining notes is a fix or blocking. That all other material is unchanged rests on the program comparison you describe.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved

## One fact made exact

The question told the reader that the coach gets no comic. That holds by default, and the chats were recorded that way. For a learner who selects the comic package, the coach also gets the title of the comic, the link and one sentence. The reader got the exact facts in [a later question](comics-u12-u14-coach-2026-12-23.md) of this day and kept the verdict on the chats of this block.
