Verdict: confirmed

Edition: sha256:e5bf3bcef83e1a6b294128e6a2cd6636e61264870052c1c44965718f87be821f

Changed prior knowledge:
- Verbindungsvektor sentence and $x_1, x_2, x_3$ naming: correct, with no conflict with the block; $\overrightarrow{AB}=(-4|6|0)$ checks.
- Oblique sketch: the image points and the half-left, half-down rule are correct. The axis directions agree with the block's (x forward, y right, z up).
- Coordinate planes and box: numbers and symmetry statement are correct.
- Removed goal-image remarks and added "die waagerechte Lage zuerst": the block relies on none of the removed text; $(-1|-3)$ checks.
- English wording of two earlier goals: consistent with the unchanged German.

Path:
- 79c4cd21: line form, normal vector, dot product, magnitude and Pythagoras are available; the coordinate form is explained in the block. Example (F(7|9|6), 6 cm), exercise (F(9|4|8), 5 cm) and goal image (distance 3) check.
- 8cb5c712: builds on goal 1; midpoint and reverse direction are taught in its text. P′(3|8|17), plane $3x-2y+z=23$ and exercise P′(8|9|14) check.

Closing task (solved from part A; results match the model solution):
- A: F(17|13|11), 14 cm; 28 cm needed, so 27 cm is insufficient. Proves goal 1 (foot-point method). An arbitrary line hit fails the core.
- B: z = 20/3, length 49/3 cm; right-triangle argument. Proves goal 1 (minimality). Taking the axis path as the distance, or comparing only two values, fails.
- C: foot (20|15|11), P′(16|21|−1), $\overrightarrow{LP'}=-4\vec n$, foot shift √13 cm. Proves goal 2 (mirroring). Stopping at the foot, flipping all signs or checking only the midpoint fails.
- D: $5x-3y+z=142$; H satisfies this and the first plane (61). Proves goal 2 (reverse example). A parallel plane not fixed by the midpoint fails.
- Scoring: omitting any one core leaves at most 9 of 12 points, below the pass mark of 10.

Must fix:
- none

Should improve:
- Prior lesson "Räumliche Objekte im Koordinatensystem verorten": "Auf einer Seitenfläche gilt überall x=2" can be read as applying to any side face, but the faces at y=±3 do not satisfy it. Write "Auf der Seitenfläche bei x=2". (solved)
- Prior lesson "Punkte im Raum mit Koordinaten beschreiben": "Im Schrägbild" now appears without saying there which drawing convention is meant. A short reference to y to the right and the half-unit x rule would help. This does not affect the block. (solved)

---

Read on 2026-12-24. The block has not changed since the [earlier report](from-the-perpendicular-to-a-plane-to-the-reflected-point-path-2026-12-23.md). Lessons on points, vectors and solids in oblique drawings and two English goal texts before it have changed. The reader had the earlier report, each changed passage and the complete block.

Prior knowledge of 2026-12-25: the block was unchanged at that check. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. Foot of the perpendicular and reflection use vectors; added angle, coordinate and square-root goals cover W8/W9 and distances, and W2/W1 are unused.

Last reading of 25 December 2026, edition sha256:bfdbab135c9b32e55e0261a49c6db0800216e6976ed876a66368399a5eb8ce2f: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I worked through both lessons and exercises and recomputed the feet F(7|9|6) at 6 cm, F(9|4|8) at 5 cm and F(5|12|13) with the image (3|8|17), the plane 3x − 2y + z = 23 for a given pair of points and the corrected image (8|9|14). My solution of the closing task gives F(17|13|11) at 14 cm, so 28 cm of thread are needed, then 49/3 cm along the z-axis, the image (16|21|−1) with a foot that moves by √13 cm, and the plane 5x − 3y + z = 142, which contains H(32|7|3) just as the first plane does with 61; the model solution has the same values. Only the English texts of the two pictures are new, and they state what is drawn: t = −1, F(3|0|3) and distance 3 in the first, P(2|3|4) and P′(2|3|−4) four units either side of F(2|3|0) in the second. Every question of the task belongs to a core or a detail and a script without one core stays at 9 of 12 with a pass mark of 10, so path and acceptance hold. The level holds too; only its remark that the basic course may lack the perpendicular onto a line is out of date, because the next block 6fe35179 teaches it.

Edition sha256:e5bf3bcef83e1a6b294128e6a2cd6636e61264870052c1c44965718f87be821f: an editor decided about the findings of that reading (0 to be fixed, 2 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. I solved all four parts before opening the solution, parts B and D in their new wording: 159+49t=61 gives t=-2, the mark (17|13|11), 14 cm and 28 cm of thread, the path along the axis measures 49/3 cm, the right angle at the mark shows that every other point of the mirror is further away, and the moved lamp has the image (16|21|-1) while its foot has moved by sqrt(13) cm. In part D the midpoint of P and R is now called M(26|4|24) and no longer F like the foot in part A; it gives 5x-3y+z=142, and (32|7|3) satisfies both plane equations with 142 and 61, so the new question about the two mirror planes has a clear answer, and with 3 marks for each of the four parts one missing part still leaves 9 of 12, below the pass mark of 10. The 24 points of the English edition now have the notation of the pictures and agree one by one with the German points, among them (7|9|6), (3|8|17) and (8|9|14), which I recomputed. The records name exactly these results and the same four demands, so they stay true; only their two suggestions about earlier lessons have been carried out since, because the text on the box now names the side face towards the positive x-direction and the text on the oblique drawing now states its drawing rule. After this confirmation the improvement this reader proposed was inserted word for word: closing task, part B, last sentence, English edition only.
