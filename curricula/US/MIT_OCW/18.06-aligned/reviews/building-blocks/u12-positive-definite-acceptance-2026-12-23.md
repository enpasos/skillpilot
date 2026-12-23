# Acceptance with the new idea comics · Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$

| | |
|---|---|
| Block | Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$ (`d093d65a-097b-59c9-8b24-87fd37b76b4f`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:9315e34bd56e4c11223150358d0adeca721d6bab91e02457828c89a38eec670f` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | approved |
| Occasion | Idea comics were added to all three goals (pull request #615): u12-04-positive-definite, u12-05-positive-definite-construction and u12-06-ellipse. |
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the new comics as pictures, the [reading of the path](u12-positive-definite-path-2026-12-23.md) of this day, the [level reading](u12-positive-definite-level-2026-12-21.md) with its addendum, and the [approval of 21 December 2026](u12-positive-definite-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `u12-positive-definite-path-2026-12-23.md` `sha256:036e1ac865651283f74c45b77719c608ab2ad1d48b6e1741ecfe381b6795b766`, `u12-positive-definite-level-2026-12-21.md` `sha256:1a97d84d6064c475ae30f7493e678b92d64ca3ec9e3def75b3a397c21b17b09d`, `u12-positive-definite-acceptance-2026-12-21.md` `sha256:d6c640df679b2a40fc3cba96e43b687eec0af3d47c0dfda7fd7ece897c995400` |

The reader’s answer follows unedited.

## Answer

# Review of block u12 with the new idea comics

I found nothing blocking and nothing to fix. I recomputed the matrices, forms, eigenpairs and answers in all three comics in both languages and found no wrong number.

## 1. One idea
Each comic stays with its goal: the tests, the construction of positive definite matrices, and the ellipse axes. None contradicts its lesson or brings in another topic. The dense first panels, which summarise nearly a whole goal, are a matter of taste.

## 2. Path reading
Its fix findings are settled in the pictures and texts:
- The redrawn ellipse has half-axes of about 3 : 2 in both editions, and its outline fits 5x² − 4xy + 8y² = 1.
- The new M follows from (9/2)[[1,1],[1,1]] + (1/2)[[1,−1],[−1,1]] = [[5,4],[4,5]].
- The false sum rule and the missing "x ≠ 0" are repaired.

The remaining points are notes:

- **note** · comic 3, both editions, "Drehe / Rotate" and "dreht y = Qᵀx". With the chosen q₁ and q₂, det Q = (−1·1 − 2·2)/5 = −1, so this Q is a reflection. Replacing q₁ by −q₁ makes it a rotation and changes no axis or length.
- **note** · comic 2, "In one sentence". A is introduced as any m×n matrix, and the sentence then speaks of A⁻¹. It asserts no false rule, and the panels use a positive definite K.
- **note** · comic 2, panel 1 picture, "oder + semidefinit / or + semidefinite". "Positive" is left out. The goal text uses the same shorthand, and the example and core idea make the meaning clear.
- **note** · comic 1, title and panel 2. The comic asks *why* the pivots stand outside the squares but mainly shows *that* they do. The lesson gives the reason.
- **note** · comic 1, panel 3. D names a counterexample, while A = LDLᵀ in panel 1 uses D for the pivot matrix.
- **note** · comic 1, German, panel 3, wavy icon. I cannot read it with certainty as a saddle, nor show that it is wrong. It has no caption, and no statement depends on it.
- **note** · independence. Today's path reader has the same model ID as I do (claude-sonnet-5-6), so my check of that reading is not independent of the model.

## 3. Level
No comic shows the data or result of a scored step.

- **`build-two`:** comic 2 shows the pattern of two singular terms with stacked matrices. The lesson (C and Y) and the goal image already show it.
- **`ell-backward` and `ell-axes`:** comic 3 adds further worked instances of methods the lesson already states and demonstrates.
- **`pd-three`:** comic 1 shows no three-square decomposition.

- **note** · comic 3, panel 3. The half-lengths 1/3 and 1/2 are the same as for F. This suggests only the weights 9 and 4, which alone earn at most 0.25. The directions and matrix differ.

## 4. Chats
The learner's goal card has changed since the chats. The coach's context and tools have not, and the comics are optional and outside the recorded path. The two chats therefore still show what criterion 4 asks.

- **note** · chats. Neither chat tests a learner who refers to a comic, for example to "the matrix B from the picture". The coach cannot see it, so the learner would have to quote the data.

## 5. Approval
Nothing keeps the block from M9. Criterion 2 is unchanged, and criteria 1, 3 and 4 hold as above.

- **note** · level addendum. It carries the reading over to the new fingerprint and cites the acceptance record of 23 December for the check. Section 3 above is my own check of that point.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved

## One fact made exact

The question told the reader that the coach gets no comic. That holds by default, and the chats were recorded that way. For a learner who selects the comic package, the coach also gets the title of the comic, the link and one sentence. The reader got the exact facts in [a later question](comics-u12-u14-coach-2026-12-23.md) of this day and kept the verdict on the chats of this block.
