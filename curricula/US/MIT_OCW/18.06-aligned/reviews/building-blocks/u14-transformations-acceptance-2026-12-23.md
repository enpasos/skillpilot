# Acceptance with the new idea comics · Lineare Abbildungen, ihre Matrizen und ein Basiswechsel

| | |
|---|---|
| Block | Lineare Abbildungen, ihre Matrizen und ein Basiswechsel (`e55e49e3-f9de-5fe1-8461-81012eaeb083`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:78cc1bce90fdfe6dc30365c029912e1f4d08e6bfb31bcc6c85d80dfecb138cc1` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | approved |
| Occasion | Idea comics were added to both goals (pull request #620): u14-01-linear-transformations and u14-02-transformation-matrix. |
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the new comics as pictures, the [reading of the path](u14-transformations-path-2026-12-23.md) of this day, the [level reading](u14-transformations-level-2026-12-21.md) with its addendum, and the [approval of 21 December 2026](u14-transformations-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `u14-transformations-path-2026-12-23.md` `sha256:f5157a87c84c8cfe9b5dc1f940de8ad706ee59433d6cbb783ea73e0e7922f380`, `u14-transformations-level-2026-12-21.md` `sha256:0ed157ebbcd0b086d8811fb1563c1775da33c62d3b58ec83d711727109bfb079`, `u14-transformations-acceptance-2026-12-21.md` `sha256:bb7a073c4271566b228dec84266b6ca857dedd7bcfbce32813f56655966603fd` |

The reader’s answer follows unedited.

## Answer

# Review of the block with its new comics

I found **no blocking and no fix finding**. I recomputed the numbers and matrices in both comics, in pictures and texts and in both languages, and found no error.

## 1. One idea
Comic 1 serves goal 1: linearity, and a basis deciding the map. Comic 2 serves goal 2: the column rule and what a change of basis does. Its derivative example is covered by the rule p′(x) = b + 2cx in the goal text, and panel 3 shows D(1), D(x) and D(x²) explicitly. Neither comic contradicts its lesson. Comic 2 is dense, but that is a matter of taste.

- **note** · Comic 1, panel 1 picture, both languages. The basis bullet gives c = W⁻¹v without naming ℝⁿ. A square, invertible W is implied by "W⁻¹", and the box below and the panel text name ℝⁿ.
- **note** · Comic 1, panel 4, Mia's bubble, both languages. "c = W⁻¹v gives every output" leaves out the basis images. A = BW⁻¹ in the same sentence and panel 1 supply them.
- **note** · Comic 2, panel 1. A is first the matrix in the bases vⱼ, wᵢ and then the standard matrix. The second use is labelled, so nothing false follows.
- **note** · Comic 2, panel 3. The two-basis example changes the trace (6 instead of 5) but not the determinant: det M = 6·0 − 2·(−3) = 6 = det A, because det W = det Z = 1. A learner might think two separate bases keep the determinant, although the comic does not say so.
- **note** · Comic 2, panel 3, robot's bubble. German "Rechts vergleicht A den Wechsel …" is awkward. English "the same A" directly after A_D could be read as referring to A_D.

## 2. Path reading
Its fix findings (1.1, 1.2, 2.1, 2.2 and the later N1) are settled in the current pictures and texts. The points it left as notes are rightly notes. I found no overlooked error that needs a fix.

## 3. Level
The comics show none of the closing task's data or results. They do show worked patterns:
- reconstruction from a basis, with a consistency check
- an image computed by two routes
- a kernel with its dimension count
- a composition as a matrix product

The lessons already show each of these patterns. The comics do not work through coordinates in a non-standard output basis as item 2 requires, and they state the eigenbasis without deriving it. The level reading holds, and its addendum's carry-over is justified.

- **note** · Comic 2's A_E = [1 2] equals the row of S in the basis z₁, z₂ in the model solution. It comes from E(1) = 1 and E(x) = 2, while the task needs S(z₁) = 1 and S(z₂) = 2. A learner still has to compute these, so nothing is given away.

## 4. Chats
I did not see the transcripts, so I rely on the turn-by-turn assessment of 21 December and the program facts.

The case against carrying the chats over is that learners now see material the coach does not know. They might ask about the "Pilot's question", or about the letters M, K or E, or look at the derivative example during practice.

This does not undo criterion 4. The coach's inputs and the lessons are unchanged, the comics are optional, and the phases the chats demonstrate do not depend on them.

- **note** · No recorded turn tests a learner who refers to a comic.

## 5. Approval
Nothing I found keeps the block from M9. The remarks of 21 December on unchanged parts include nothing blocking.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved

## One fact made exact

The question told the reader that the coach gets no comic. That holds by default, and the chats were recorded that way. For a learner who selects the comic package, the coach also gets the title of the comic, the link and one sentence. The reader got the exact facts in [a later question](comics-u12-u14-coach-2026-12-23.md) of this day and kept the verdict on the chats of this block.
