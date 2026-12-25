Verdict: confirmed
Edition: sha256:3a5590e7d34022f08539ef80ebf99906b79f294566bf883431fc11092d56282a

## Record of the former edition

# Re-reading 3b2c7b6c (current edition)

Verdict: confirmed

Checked corrections:
- A2 must-fix resolved (DE, EN): 17 failing, 18 succeeding and why smaller numbers fail are core; the half point is only precision (0.894177, 0.915805).
- "Largest n" example (0.8131, 0.7748), monotonicity sentence, direction warning, exercise wording and B rubric are correct and consistent.
- New example, at least two successes in seven trials: 0.7987 at 37 percent, 0.8137 at 38 percent, correct. It follows the paragraph fixing whole percentages. The sentence now names the probability in DE and EN.
- Renamed performance labels match the rubric.

Remaining must fix: none.

Should improve: none that harms a learner.

Omission scripts (others at 4 each):
- variable-trials, no binomial setup for variable n: 16, fails.
- minimum-seeds, only g(18) and monotonicity, or 17/18 without a reason: 16, fails.
- purchase-and-reserve, stops at 18 seeds: 16, fails.
- minimum-germination, "21 percent" without boundary argument: 16, fails.
- strictest-rule, k=11 without reading the log or excluding 10: 16, fails.

Fair pass: all cores 17.5; one slip 17.0. Passes.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:488a3393eeb532bf45ae6f44c4bdbb240d2ca11b7544988abafb1bb118e5ed05 with this one. The English big question on rolling a die is now English and matches the German (at least one six, 95 per cent); the image description was checked against the goal, with P(X≥6)=386/1024≈0.377 and P(X≥7)=176/1024≈0.172, so 7 is the smallest k for the 0.20 bound. The added prior-knowledge sentence that 9/72 is the share of all cards lying marked in the first row is correct.

Last reading of 25 December 2026, edition sha256:dc5d818b1f7a67c38dfcd4ffd4b97ab03cb556161bf07b52323d0e54ff656cfb: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. Read the lesson with its exercise, the picture and the closing task in both languages and recomputed every number, among them 0.9459 and 0.9549 for the die, 0.8990 and 0.9198 for two successes, 0.9398 and 0.9449 as well as 0.7987 and 0.8137 for p, 0.887 and 0.952 for k, 0.8131 and 0.7748 for the largest n, 0.8704/0.92224, 0.8944/0.9017 and 0.9727/0.8862 in the exercise and 0.377/0.172 in the picture. The closing task gives 0.894177 for 17 and 0.915805 for 18 seeds, four packets with two seeds to set aside, 0.7902848 and 0.807961 at 20 and 21 per cent, and 0.92307, 0.97453 and 0.99367 for nine, ten and eleven apples. The core of A3 demands reasons for the number of packets and for the reserve, but the task asks only for the two numbers, so a learner who answers everything that is asked can end at 16 of 20 points and fail, and the task needs one more sentence. The other four areas are asked for and scored, and only the English picture text and the explanation beside the picture changed, both correct. The path and level records hold, and the acceptance record holds once that sentence is added.

Edition sha256:3a5590e7d34022f08539ef80ebf99906b79f294566bf883431fc11092d56282a: an editor decided about the findings of that reading (1 to be fixed, 2 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. I recomputed all three parts: 17 seeds give 0.894177 and 18 give 0.915805, hence four packets with two seeds in reserve; 20 per cent gives 0.790285 and 21 per cent 0.807961; the limits ten and eleven give 0.97453 and 0.99367. The task now asks for reasons for the packets and the reserve, as the purchase criterion already required, and criterion B now also demands that 21 per cent is shown to be enough. The picture and its new explanation agree with 0.377 for k = 6 and 0.172 for k = 7 and introduce the short notation in words. The records list the same values, and each omission still ends at 16 of 20 below the pass mark of 17.
