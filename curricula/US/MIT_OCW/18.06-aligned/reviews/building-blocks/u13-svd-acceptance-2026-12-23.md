# Acceptance with the new idea comics · Singulärwertzerlegung

| | |
|---|---|
| Block | Singulärwertzerlegung (`ca65d95e-b374-50e5-bcc4-ee6de16097c2`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:4b848a1f2c7e19e5ba1a8b0af993037ea874568f20f8491efadab042e6cd922d` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | approved |
| Occasion | Idea comics were added to both goals (pull request #619): u13-03-singular-values and u13-04-svd-four-subspaces. |
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the new comics as pictures, the [reading of the path](u13-svd-path-2026-12-23.md) of this day, the [level reading](u13-svd-level-2026-12-21.md) with its addendum, and the [approval of 21 December 2026](u13-svd-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `u13-svd-path-2026-12-23.md` `sha256:06071837dadc3d267b2a0c247a7bdda9a77d1e4cf88a7e6a0c808542cd9b16ee`, `u13-svd-level-2026-12-21.md` `sha256:310691a9759cf990e0e872bbd1f25d1bb3ffb4a882bd72c15402857b122afab3`, `u13-svd-acceptance-2026-12-21.md` `sha256:8061c9476b173167d9324950bc34233a290380f3934a4305b7f9d8393dc65ee5` |

The reader’s answer follows unedited.

## Answer

# Independent review: building block 32, singular value decomposition, with idea comics

**Result:** I found nothing blocking and nothing to fix. The findings below are notes.

## 1. One idea

Both comics stay on their goals: matched perpendicular directions from AᵀA, then completion by the two nullspaces. Neither brings in another topic or contradicts its lesson.

I recomputed the examples in both comics (A, S, B and K in the first; A, M, B and Bᵀ in the second) and found no error. The corrected circle and ellipse drawings agree with the stated directions and with the half-axis ratio 3 : 2 in both languages, as far as the pictures allow measuring. The mathematics of the two editions matches.

## 2. The path reading

The three "fix" findings are settled in pictures and texts: the drawing, the missing coupling Avᵢ = σᵢuᵢ, and the title. I found no overlooked mathematical error. N2 to N5 are remaining or additional notes.

## 3. The level

No comic shows a matrix, vector or result of the closing task.

- **Building C:** The comic uses n = (0, 3, 4), where u₁ = (1, 0, 0) is immediate. This does not give an orthonormal pair perpendicular to (8, 9, 12). The lesson already had a less trivial backward example.
- **Full SVD of R and the free column:** The lesson already showed both patterns.
- **Symmetric matrix:** The comic does add something here (N1). It does not change the overall level, which rests mainly on the SVD of A compared with Exam 3, Problem 3 (c).

## 4. The chats

The argument against carrying them over is that a learner might bring a comic, or its closing question, into the chat, and the coach does not know it. Neither recorded chat tests that.

This does not undermine criterion 4. The comic is optional and is not part of the entry, instruction, assessment or next-step flow. The program facts show that the coach's inputs and the previously approved content are unchanged.

## 5. The approval

Nothing keeps the block from M9.

## Findings

**N1 · note · Comic 1, panel 3, box 2, both languages.** "S = [[1, 4], [4, 1]] … σ₂ = |−3| = 3 mit v₂ = q₂ und u₂ = −q₂". This is a numerical worked pattern for the scored step `sv-symmetric` (0.5 P). On 21 December the lesson had only the general rule. The demand of that step drops slightly; the learner still has to find the eigenpairs of the task's own S.

**N2 · note · Comic 2, panel 1 card, both languages.** "u₁,…,u_r Basis von C(A)" / "basis of C(A)", and likewise for the other three spaces, without "orthonormal". The speech bubble above and the title supply it.

**N3 · note · Comic 2, panel 4 table card, both languages.** "= (4, 3)·[1 −2]" sits directly under "Row 2 = (3, −6)" and could be read as an equation for that row. It is meant for B.

**N4 · note · Comic 1, panel 3, box 2, both languages.** "verletzt aber A v₂ = +2 u₂ ums Vorzeichen" is awkward. The point is that A v₂ = 2(−u₂) does not hold.

**N5 · note · Comic 2, English, panel 4.** The panel frame covers only about 60 % of the page width and leaves a blank area to its right. This is a layout matter and shows when printed.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved

## One fact made exact

The question told the reader that the coach gets no comic. That holds by default, and the chats were recorded that way. For a learner who selects the comic package, the coach also gets the title of the comic, the link and one sentence. The reader got the exact facts in [a later question](comics-u12-u14-coach-2026-12-23.md) of this day and kept the verdict on the chats of this block.
