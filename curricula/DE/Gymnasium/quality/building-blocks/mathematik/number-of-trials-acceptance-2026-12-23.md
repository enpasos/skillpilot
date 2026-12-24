Verdict: confirmed
Edition: sha256:01a58315fc1c57a48be951b547e9f87cc4eb8501786e9a11d784fd8ae2401471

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
