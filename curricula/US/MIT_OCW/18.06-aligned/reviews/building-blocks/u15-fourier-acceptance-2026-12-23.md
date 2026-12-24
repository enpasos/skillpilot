# Acceptance with the new idea comics · Fourier: Reihen, Matrix und schnelle Transformation

| | |
|---|---|
| Block | Fourier: Reihen, Matrix und schnelle Transformation (`07506457-ee33-54ff-a79c-2b335a40f0ad`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:4de0384219c08eb863b785832b6cb54109d4dce8bcd93acb5f45e104b4c1dc94` |
| comicsSha256 | `sha256:dc2f245e56742c8fe5746d5c5d103b45ee2df8ef6c8ed5acc0d57f41aece80b9` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | approved |
| Occasion | Idea comics were added to all three goals (pull request #625): u15-04-fourier-series, u15-05-fourier-matrix and u15-06-fast-fourier-transform. |
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the new comics as pictures, their package entries, the exact facts on what the coach gets, the [reading of the path](u15-fourier-path-2026-12-23.md), the [level reading](u15-fourier-level-2026-12-21.md) and the [approval of 21 December 2026](u15-fourier-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `u15-fourier-path-2026-12-23.md` `sha256:e6b833915527f420167d1d7631e482ea7abb66bb1fd219f903793940a55b5414`, `u15-fourier-level-2026-12-21.md` `sha256:7dfa57e6ab2311d8c8d7469bd1bd2f2357afbf85837e76718283b6b52678800e`, `u15-fourier-acceptance-2026-12-21.md` `sha256:9dc9e21b3da54d4a502ea18cebd8fabb4a975fcdf40651e132a403ed4bc6afbf` |

The reader’s answer follows unedited.

## Answer

# Review of block u15-fourier with its new comics

I found nothing blocking and nothing to fix. I recomputed every example, closing question and printed answer in the three comics, in both languages.

## The five questions

1. **One idea.** All three comics serve the idea of their goal: divide by the squared length, invert through orthogonal columns, split and repeat. None brings in another topic or contradicts its lesson.
2. **Path reading.** Its *fix* findings (F6, F7, F8, F13, N1) are resolved in the pictures and texts I see. The findings it left open are rightly notes. This reading was made by the same model as mine, so it may share blind spots with this review.
3. **Level.** The comics show no closing-task data and no result of a scored step. Their patterns (coefficients from inner products, recovery with conjugate weights, one FFT split) are already worked in the lessons, at other data or sizes. The level reading still holds.
4. **Chats.** The default coach receives no comic, so both records still describe the default path. Against this: the path with the package selected was not recorded, and there the coach gets a title, a link and one sentence. The three sentences are correct, and nothing is added for the closing task. The gap therefore does not undermine criterion 4.
5. **Approval.** Nothing I found keeps the block from M9.

## Findings

- **note** · u15-05, panel 1 bubble, both languages: "Auf dem Einheitskreis heben sich 1 + u + … + uⁿ⁻¹ zu null auf" / "Around the unit circle … cancels to zero". Taken alone this is false: u = i, n = 3 gives 1 + i − 1 = i. The box in the same panel states u = w^{k−j} ≠ 1 and uⁿ = 1, so the hypothesis is not missing from the panel. Adding it to the bubble would help.
- **note** · u15-05, title and package title: "durch bloßes Konjugieren" / "just by conjugating" leaves out the factor 1/n, which the formulas below supply.
- **note** · u15-06, picture and page titles: the question names two half-size matrices and ½ n log₂ n without the repetition. Panel 1 and the texts state it.
- **note** · u15-06, pictures: the number of levels is k, while the lesson and page texts use ℓ.
- **note** · u15-04, German panel 1 bubble: "inneres Produkt", while the German lesson says "Skalarprodukt".
- **note** · u15-06, panel 3 and the manual chat: the comic works out 1 048 576 against 5 120, the same count the coach asked for in that run (as reported in the 21 December approval). A learner with the package could read it off. Goal 3 mastery also rested on other work, and the closing task uses n = 2¹³.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved
