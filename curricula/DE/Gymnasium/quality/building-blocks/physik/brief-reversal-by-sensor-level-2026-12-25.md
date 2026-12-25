Verdict: confirmed (at or above)
Edition: sha256:12a0e6cb759466f4eb4dc20c1858600eac95df073b0e31a79c826b2ffcc84ee7

Real tasks compared:
No basic-level task on sampling interval or missed motion was found. Nearest:
- IQB 2025, g, gNFEmg3 2d and 3c, pp.2-3 (expectations p.7): judge whether a model fits a second sensor series by range; infer motion direction from a sensor trace. https://www.iqb.hu-berlin.de/media/exercise_files/Abituraufgaben_PHYSIK/2025gNFEmg3_Aufgabe.pdf
- IQB 2025, g, gNFEmg1 1b, p.2: explain why two probe readings differ. https://www.iqb.hu-berlin.de/media/exercise_files/Abituraufgaben_PHYSIK/2025gNFEmg1_Aufgabe.pdf
- Model paper from 2025, basic course, 4.2.1, p.6: from video frames, find without speeds when acceleration ends. https://bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/pruefungen/PHYSIK_Musterpruefung-Grundkurs.pdf

Comparison:
The real parts read or judge given data. The closing task asks for an acquisition plan (A), the reverse question which histories fit the same record and a given claim to refute (B), a decision under offset and noise (C) and a self-chosen sampling interval with a guarantee (D). Approach is open, steps are many, arithmetic light, amount fair. D is demanding for basic level but carried by goal 3.

After corrections: C states that both sensors measure the same distance, which removes an ambiguity. The A core now names a check at a known position; documentation items moved to the detail. Demand unchanged.

What real tasks demand beyond this:
Reading a continuous sensor trace as a diagram (motion blocks, 7108eee3); relation between sensor output and physical quantity with fitted constant and validity range (diagram evaluation in 632c0bae, sensor principle with the capacitor and field blocks).

Must fix: none.

Should improve: none.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:065078d16ad577244d82a52941b8ba047740d83a6d75c64e931500e0089b63a0 with this one. Only the flashcard answer on 'same position reported twice' was shortened (DE and EN), plus three goal picture descriptions. The new answer is correct, matches the card question and the lesson on sampling gaps, both languages agree, and the six-point temperature description (10 s steps, about 21.6 to 28.3 °C, (24.1 ± 0.7) °C at 30 s) fits the image and the goal.

Edition change of 25 December 2026: 3 goal pictures received English texts. Three readings of that day asked for corrections: the solution of the third exercise bounded the duration of a reversal by readings that show no reversal, and part A of the closing task did not ask for the reason for the channel, which the scoring requires. Both were corrected in both languages. An independent reader (Claude Sonnet 5.6) who had no part in the block had the three reports, every changed passage, the goal pictures and the complete new edition in both languages, and compared it with the former edition sha256:86b4a5f32a14057b605fc52affe0b393bb190ea9628ffe88466f24f9cd0bfcde. Asking for the channel reason states what the scoring already required, and the response-time gloss clarifies D without materially changing its demand. Changed passages: Both earlier objections are settled: exercise 3 no longer infers a duration from the readings (mean 27 mm, offset 2 mm, span 2 mm, difference 1 mm), and part A asks for the channel reason in both languages. The new response-time gloss is correct and consistent with D (a 17 ms minimum plateau against 25 ms response; 5 − 2·0.6 = 3.8 mm against at most 1.2 mm at rest). The three English picture texts match the pictures and the German content, including temperature steps of 2.3, 1.6 and 1.1 °C and six points from 10 to 60 s with (24.1 ± 0.7) °C at 30 s.
