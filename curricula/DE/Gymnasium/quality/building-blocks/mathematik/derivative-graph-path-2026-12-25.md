Verdict: confirmed
Edition: sha256:68c119ec4e41964d278145eaff013fd174e3b64c655114fd8df415bb5d1684b7
Prior knowledge: sha256:95dfcd0a2ea3f9c1065836f17a6399cf1c1872ea436537c91b89031f5d7534af

Path:
1. Function and derivative graphs (`5518ceb3` / goal 1): the shadow example ((26 − 20)/3 = 2 cm/s, falling to 0, constant −3 cm/s parallel lines with a position that stays positive, steeper fall, free starting position) and winch exercise recompute in German and English.
2. f and f′ on the graph (`845440ce` / goal 2): the sound-level rate example through (0, 2), (2, 0), (3, 2), (5, −2), (6, −2), touching at 2 s versus crossing at 4 s, threshold ≤ −1 dB/s on [4.5, 6] s (1.5 s) and the oven exercise recompute in both languages.
- Idea comic `e1-abl-05-ableitungsgraph-extrema` (DE `sha256:7fe07428e21d8d70a3e046998b6bced75c4ab5b1f208b11365b535706a639176`, EN `sha256:ab485cf14cb4c4c5fb38fc743cc1bbee654143fdb693edbb2398e3c6d5b8d0ac`) and package entry `math-e1-abl-05-ableitungsgraph-extrema`:
  - Hypotheses are stated cleanly: f differentiable on an interval (`auf einem Intervall differenzierbar` / `differentiable on an interval`, `(f glatt)` / `(smooth f)`, `f differenzierbar auf [0, 7]`) and interior zeros of f′; states that a sign change (+ → − or − → +) yields a local extremum whereas touching zero without crossing (+ → 0 → + or − → 0 → −) does not, with no false converse.
  - Panel 3 plots the exact piecewise-linear sound-level rate graph L′(t) through (0, 2), (2, 0), (3, 2), (4, 0), (5, −2), (6, −2) with threshold 4.5 to 6 s (= 1.5 s) and open starting height.
  - Closing question (f differentiable on [0, 7], f′ piecewise linear through (0, −2), (2, 0), (4, −2), (6, 2), (7, 2)): segment (4, −2) → (6, 2) crosses 0 at x = 5; interior zeros are x = 2 (− → 0 → −, horizontal tangent without extremum) and x = 5 (− → +, local minimum and global minimum on [0, 7]); f(5) remains unfixed without a reference value such as f(0). Recomputes in both editions.
  - Package `sections[0]` (DE and EN) includes the differentiability-on-an-interval and interior-zero hypotheses and is equivalent across languages.
  - Editions: German and English lessons, comic pictures, page texts and package entries are mathematically and pedagogically equivalent.

Closing task:
- A: goal 1 (slope as height, shape), goal 2 (touching zero at x = 3), prior linear functions; transfer: recovering buried start height 9 dm backwards and reading f → f′.
- B: goal 2 (sign change at x = 4, two-sided threshold ≤ −1.5 on [5, 7.5] of length 2.5 m), goal 1 (vertical shift).
- C: goal 2 (local minimum +2 of slope at x = 5 with positive slope nearby); transfer: a positive minimum of f′ is locally gentlest climb, not a hollow.
- No comic image, page text or package sentence discloses the survey-line data, the f → f′ reconstruction in A, the two-sided threshold interval in B or the positive-slope-minimum trap in C.

Must fix:
None.

Should improve:
1. Part B remains close to the second oven exercise.
2. The big question (negative velocity at a positive position) was not taken up explicitly. The first lesson now answers it with the shadow that moves left while its position stays positive. (solved)
3. The lessons still avoid "Monotonie" and "Extremstelle" (though the comic page now uses Hochpunkt/Tiefpunkt/Extremum).
4. English packet: goal-image titles and descriptions were German. They are now in English. (solved)
5. Note on comic panel 4: the speech bubble asks specifically which interior zero gives a trough (`Tiefpunkt` / `trough`), whereas the page text asks which produces an extremum (peak or trough); both languages match in each place and the answer resolves both.

Prior knowledge of 2026-12-25: the block was unchanged at that check. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. Searched for quadratic equations and roots (W3, W5, W7): reading slopes and signs from derivative graphs uses none; the variable and term goals W25-W27 are covered by the remaining variable goal.

Last reading of 25 December 2026, edition sha256:332eafbde98ba7ec6290f5d2a92df071269cccb81036311ec7986f859e77d9ac: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I read both lessons, both exercises, the comic and both editions and recomputed the shadow run (slope (26-20)/3 = 2, second run -3 cm/s from 18 to 12 or 25 to 19), the sound level rate (zeros at 2 s and 4 s, -1 reached at 4.5 s, 1.5 s) and the oven (rate -3 at minutes 3.5 and 5, 1.5 minutes). The new sentences about the shadow are true and answer the big question, because its position stays positive while the velocity is -3 cm/s. My solution of the closing task agrees with the model: start height 9 dm, slope graph -2, 0 at x = 3, then -1; highest point at x = 4; slope at most -1.5 from 5 m to 7.5 m, length 2.5 m; no hollow in C. The points hold (12, all cores 10, one core missing 9), but the cores of A and B1 demand slope values and a justification that the task never asks for, and one missing core means failing. Both pictures and their English texts are correct (zeros -2 and 2, maximum (0|4); points (-1|2) and (1|-2)). The level record holds, the two additions below change only the clarity of the question.

Edition sha256:68c119ec4e41964d278145eaff013fd174e3b64c655114fd8df415bb5d1684b7: an editor decided about the findings of that reading (2 to be fixed, 3 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. Part A solved from the task gives the start height 9 dm, the slopes −2 and −1 dm per metre and a slope graph that only touches the axis at 3 m, and part B gives the highest point at 4 m and a slope of at most −1.5 from 5 m to 7.5 m. The task now asks for the units, for the reason behind the highest point and for the way to both ends of the stretch, all of which the rubric scores, and it reveals none of these values. The picture of −x² + 4 and −2x with its table of signs agrees with the German and the English explanation, and the English points in lesson and task match the German ones. The four cores keep their ceiling of 9 of 12, and only two sentences of the path record are outdated, because the first lesson now answers the big question and the English picture texts are in English. After this confirmation the improvements this reader proposed were inserted word for word: exercise “Wann kühlt der Ofen am schnellsten?”, task; closing task, part C.
