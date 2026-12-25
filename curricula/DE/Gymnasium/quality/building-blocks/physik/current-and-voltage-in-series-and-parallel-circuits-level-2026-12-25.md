Verdict: confirmed (at or above)

Edition: sha256:dfb07fe9bb6e3a826d702cf029775fc7789b5b30426358aba59bad9becda1381

Real tasks compared: ISB grade 8, Leistungsnachweis "Elektrischer Strom (1)", 1a and 2a-c; ISB grade 9 learning task parallel circuit with height model.

Comparison: 1a identifies series or parallel from failure behaviour; part A designs a plan with switch and push button, which is more independent. The grade 9 task computes currents and predicts an added lamp; part D infers the connection backwards from the current, computes X, judges a claim and tests a limiting case. B and C add direction from a node balance and fault finding with a signed loop balance.

What real tasks demand beyond this: 2b-c compute a mixed circuit (series resistor before two parallel LEDs) and predict how the resistor must change. Neither this task nor the block's goals (series or parallel) ask that, and I found no later block that does.

Must fix: none.

Should improve: consider whether the course needs one mixed-circuit case (resistor in series with two parallel branches), here or in a later block.

Last reading of 25 December 2026, edition sha256:d6bae99568442a2c99ba5c17d786cd115a0d6943b587188bf168bd1075603d0e: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I opened all four pictures (plan for two lamps with one switch per branch, junction 0.50 A = 0.20 A + 0.30 A, loop +9 V − 4 V − U2 = 0 with U2 = 5 V, 6 V source with 3 Ω and 6 Ω and currents of 2 A and 1 A) and the German and English texts describe them correctly. I solved the closing task first: in B 0.37 A leave and 0.30 A arrive, so 0.07 A come out of the positive terminal and the battery discharges, in C 3.0 V − 1.5 V = 0.9 V + 0.6 V shows one reversed cell and 4.5 V would be right, in D 0.15 A flow through X = 30 Ω and a huge X leaves about 0.25 A. Four cores give 10 of 12 and one missing core leaves at most 9, so the records hold, but the core of D needs a reason for the unchanged brightness that the task never asks for.

Edition sha256:dfb07fe9bb6e3a826d702cf029775fc7789b5b30426358aba59bad9becda1381: an editor decided about the findings of that reading (1 to be fixed, 3 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. Parts B and D were solved with their new questions. In B 0.25 A and 0.12 A flow away, together 0.37 A, so 0.07 A flow from the battery to the junction, and this value, which has always been scored as the detail, is now asked for. In D the current through X is 0.15 A, so X is 30 Ω in parallel and the total resistance falls from 18 Ω to 11.25 Ω, and the reason why L1 stays equally bright, the constant 4.5 V across it, belongs to the core and is now asked for as well. Both pictures agree with the new texts, which now tie the limiting case to a circuit with only one path, and cores, points and omission scripts are unchanged, so the records hold apart from the recommendation on this picture.
