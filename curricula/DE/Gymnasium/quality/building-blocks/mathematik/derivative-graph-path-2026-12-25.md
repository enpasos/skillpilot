Verdict: confirmed
Edition: sha256:79fa371d79cad6ca73e75de2edfeb611391fb9dd06af9cb662acdf13bbe48cd7
Prior knowledge: sha256:95dfcd0a2ea3f9c1065836f17a6399cf1c1872ea436537c91b89031f5d7534af

Path:
1. Function and derivative graphs (`be5c5443` / goal 1): the shadow example ((26 − 20)/3 = 2 cm/s, falling to 0, constant −3 cm/s parallel lines, steeper fall, free starting position) and winch exercise recompute in German and English.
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
2. The big question (negative velocity at a positive position) is not taken up explicitly.
3. The lessons still avoid "Monotonie" and "Extremstelle" (though the comic page now uses Hochpunkt/Tiefpunkt/Extremum).
4. English packet: goal-image titles and descriptions remain German.
5. Note on comic panel 4: the speech bubble asks specifically which interior zero gives a trough (`Tiefpunkt` / `trough`), whereas the page text asks which produces an extremum (peak or trough); both languages match in each place and the answer resolves both.

Prior knowledge of 2026-12-25: the block is unchanged. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. Searched for quadratic equations and roots (W3, W5, W7): reading slopes and signs from derivative graphs uses none; the variable and term goals W25-W27 are covered by the remaining variable goal.
