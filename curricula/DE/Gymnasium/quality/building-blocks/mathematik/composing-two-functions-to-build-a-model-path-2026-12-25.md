Verdict: confirmed
Edition: sha256:9f68ad498e3579d7c98dd8a9d783e824276907bc7d6fe0b5420bdd1e7cfd05ae
Path:
- d8f1fd06 composition of inner and outer function: barrel example (H(5)=18, V(18)=54; restricted windows [0,6] and [12,18]; 48 l at t=4 and t=14) and sewing exercise (88 stitches, 12 s) are correct.
Closing task:
- A: goal d8f1fd06; transfer: composing two piecewise linear tables.
- B: goal d8f1fd06 (working backwards, two preimages); transfer: area to level to times 54 and 138.
- C: goal d8f1fd06 (domain of the outer function); transfer: upper and lower bound on tables, windows [18,78] and [114,174].
- D: goal d8f1fd06 (midpoint rule only on a straight segment); transfer: the rule fails for the composition across a kink of the outer function.
Must fix: none.
Should improve:
- Say that the draining barrel again changes by 2 cm per minute. (solved)

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:a457e4c5afa92743b65a5d3a0de5d47311dee15c1b33ea95bf2140713dfb81d3 with this one. The heading lost '(LK)' and one sentence says the draining barrel's depth falls by 2 cm per minute (DE and EN). With H=8+2t, H(9)=26 and (26-8)/9=2; 26-2(t-9)=20 gives t=12, matching the windows [0,6] and [12,18].

Prior knowledge of 2026-12-25: the block was unchanged at that check. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. Only W1 dropped, irrelevant to chaining two graph readings; T16, T20 and T21 keep their content.

Last reading of 25 December 2026, edition sha256:67b751dd8eebb5ece2dd1bfd0b7961edca99d174ba654bcdd28bf73ebf8dc060: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I read the barrel lesson, the sewing exercise, the closing task, the solution and the scoring in both languages and opened the picture with the time t, the radius (1+t) m, the area πr² and π(1+t)² m². Recomputed are H(5) = 18 with 54 litres, the valid times 0 to 6 and 12 to 18, 48 litres at minutes 4 and 14, 88 stitches and 12 seconds, and in the task 99.5 cm and 44 m² at minute 63, the times 54 and 138 for 53 m², the valid times 18 to 78 and 114 to 174, and the areas 78.5, 65 and 47 with the wrong mean 62.75. Only the English texts of the picture are new, and they say the same as the German ones. One missing core leaves 9 against 10, so path, acceptance and level hold. The block stays open because part A asks for the role of each function, which is the second half of the only goal, and no scoring line requires it.

Edition sha256:9f68ad498e3579d7c98dd8a9d783e824276907bc7d6fe0b5420bdd1e7cfd05ae: an editor decided about the findings of that reading (1 to be fixed, 1 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. I solved part A from the two tables alone: at minute 63 the water stands at 99.5 cm, and on the middle segment of the area table this gives 65-2*10.5=44 square metres. The task now asks for this area with its unit, which its detail has always scored, and the added sentence in the scoring only asks that the roles of H and A can be recognised, which the task requests with the words about the role of each function. I also recomputed the other parts (level 95 cm at minutes 54 and 138, windows 18 to 78 and 114 to 174, mean 62.75 against 65), so four parts of 3 marks still give 12 and one missing part leaves 9. In the English lesson and exercise the five points of the depth graph and the seam graph now carry bars and agree with H(5)=18 and s(10)=22; the records name the same windows and times and stay true.
