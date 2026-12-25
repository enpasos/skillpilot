Verdict: confirmed

Edition: sha256:9f07457d88ff5eb0a2e730926ca7a2d3c56bc320fe7686bcb42dbf1ab09a8a19

Checked corrections: The earlier report listed no remaining must fix, so none needed settling. The changed passages are correct and understandable in both languages:
- D: 7/√h > 14 exactly when 0 < h < 1/4, and w(0) = 19. Task, model solution and scoring agree.
- E: The new justification requirement is covered by "Begründe deine Entscheidungen" / "Give reasons for your decisions".
- Prior knowledge: The German list has 60 entries, including the added factor and sum rules.

German and English agree in content, numbers and order.

Remaining must fix: none

Omission scripts:
- recover-exponent: 12/15, fails (pass mark 12.5)
- audit-slope: 12/15, fails (pass mark 12.5)
- compare-branches: 12/15, fails (pass mark 12.5)
- endpoint-bound: 12/15, fails (pass mark 12.5)
- parallel-tangent: 12/15, fails (pass mark 12.5)

Fair pass: Full marks are reachable from the lesson and secured prior knowledge. A small slip in essential reasoning costs nothing; one in a requested detail costs at most 0.5. I found no scoring demand that the task does not ask for.

Reverse question and given approach: A asks the reverse question (recover n and c from height and slope). D has the learner judge a given argument; B and C judge captions.

Should improve:
- D task: "steiler als die Steigung 14" / "steeper than a slope of 14" compares a line with a number. Use "eine größere Steigung als 14 hat" / "has a slope greater than 14". (solved)
- D scoring: "Erklären, dass" / "Explain that" could credit a bare assertion. Use "Begründen, warum" / "Explain why", matching the task. (solved)
- Lesson, shift paragraph: also say that shifting up or down changes no slope. (solved)
- Lesson: replace "so steil wie" / "as steep as" with "hat dieselbe Steigung wie" / "has the same slope as". (solved)
- Scoring: move the general 2.5 + 0.5 rule out of bullet `A`, above the bullets.

---

Read on 2026-12-24 in 4 rounds. The reader of the first round had the complete block. Every later reader had the report before, each changed passage and the complete new edition. The report above is the last one.

Rounds 1 and 2 did not confirm. In round 1 the German scoring of part E could be read as a point without a derivative. In round 2 a new paragraph separated a sentence of the lesson from the curve it speaks about. Both are corrected, and round 3 confirmed.

Two editions of this block were written on the same day in two branches. The last reader checked the joined edition in both languages.

Last reading of 25 December 2026, edition sha256:18031a2f4abecd77d6b00e233a917433a6967964334dd74f641dfce04c32a7d6: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I read the lesson, the exercise and both editions and recomputed the quotients for 1/x, 1/x^n and the root, the slope 1/6 at x = 9, the bound h < 1/M^2, the shifted curve k'(5) = -1/4 and the exercise (u'(4) = -5/256, v'(4) = 3/2, place x = 6). The changed shift paragraph is now true for both directions, and 'dieselbe Steigung' is exact where 'so steil' was not, because the slope is negative. My solution of the closing task agrees with the model: n = 3 and c = 1250; steepness falls to one eighth and the second tangent falls; exactly one failed comparison; 7/√h > 14 for 0 < h < 1/4 with w(0) = 19; point of contact (9/4|59/2) from slope 7/3. In D the core now demands the reason from 7/√h, which the task asks for with 'warum', and in E the task now names the derivative that the core scores. Five cores give 12.5 of 15 and pass, one missing core leaves 12 and fails. The level record holds: the demand of D is the same, E loses only the choice of the tool, and A still needs the derivative without a prompt.

Edition sha256:9f07457d88ff5eb0a2e730926ca7a2d3c56bc320fe7686bcb42dbf1ab09a8a19: an editor decided about the findings of that reading (0 to be fixed, 2 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. I checked the new lesson step that writes the root with the exponent one half, the rise-or-fall question in part B, the wording of the bound in the scoring of part D and the point notation in English. Solved again, −36/x³ drops to one eighth of its size when x doubles and stays negative, 7/√h exceeds 14 exactly for 0 < h < 1/4 while the first point keeps its height 19, and the connection with slope 7/3 leads to the point of contact (9/4|59/2). The power rule with the exponent one half gives the same 1/(2√x) as the difference quotient, so the added sentences help a learner who has met only integer exponents so far. The three verdicts hold because every part keeps its core and its points, but several wishes about part D and the shift paragraph are met by now, and the level record has to say that part E names the derivative.
