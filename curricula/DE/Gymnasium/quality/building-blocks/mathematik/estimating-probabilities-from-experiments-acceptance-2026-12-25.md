Verdict: confirmed
Edition: sha256:c6adb9a1d0eb0a14875b1852a1af62d1ada473c8438d01a6ebde9d7c2c9b7b8b
Remaining must fix: none.
Omission scripts:
- sample-space-and-event: 9 of 12, pass mark 10, fails.
- rules-before-the-first-throw: 9 of 12, pass mark 10, fails.
- estimate-from-many-throws: 9 of 12, pass mark 10, fails.
- count-from-the-estimate: 9 of 12, pass mark 10, fails.
Fair pass: A learner with all four cores and no detail reaches 10 of 12, correct other methods (e.g. reaching 66 by balancing shares) count, and typical mix-ups do not reach the pass mark.

Last reading of 25 December 2026, edition sha256:4f705904a744af1658a9a8e1aa155e40ea73e7e9951110c9e935b45b3bdd1256: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I opened the three pictures (the die with the 3 beside Ω and E = {2, 4, 6}, the table 9, 10, 10, 9, 11, 11 with 11/60 ≈ 0.18, and the bag with 6 red cards in 10 draws), and the texts are right. In the closing task I recomputed Ω = {0, 1, 2} with the event {1, 2}, the total of 200 throws with 120 successes and so 0.6, and 3 · 62 − 120 = 66, also the wrong way that leads to 64. The new wording of rubric B fits the question about what is written down after each throw, and the records hold, but step C scores a reason and a remark about the learner's own value that the task does not ask for.

Edition sha256:c6adb9a1d0eb0a14875b1852a1af62d1ada473c8438d01a6ebde9d7c2c9b7b8b: an editor decided about the findings of that reading (2 to be fixed, 0 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. Part C was solved from the table, whose counts add up to $200$: numbers above $4$ came up $120$ times, so the probability is roughly $0.6$, and Ida's $8$ of $10$ throws cannot make $0.8$ exact. The task now asks for the brief reason that the core scores, and the detail only wants the own value given as an estimate, which the word roughly in the question makes visible, the same in both languages. The sample space $\{0,1,2\}$ with the event $\{1,2\}$ and the $186-120=66$ successes in part D were recomputed, so path, omission scripts at $9$ of $12$ and level still hold.
