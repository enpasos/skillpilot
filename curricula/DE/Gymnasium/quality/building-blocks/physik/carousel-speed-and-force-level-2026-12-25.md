Verdict: confirmed (at or above)
Edition: sha256:494ee2413e0b13e139eae62e32db16943db8f230266aa6d042ab704ab583b08f
Change since sha256:220de203e43e6abc1e8413ffa896dd4ea0b8fbadbfc5df426d48599f0b41da6d: the model solution (parts B, C, D) writes F for the net force towards the centre instead of F_z (German) and F_c (English); verdict unchanged.
Real tasks compared:
- Saxony-Anhalt Abitur, basic level (gAN; the paper prints no expectations), 2024, G 1 no. 2.2 (3 BE, p. 3): derive q/m = v/(rB) for ions on circular paths. https://www.bildung-lsa.de/files/7b813937649657c8710d2f97f06bb735/2024_Phy_gAN_Aufgaben_V_.pdf. Near.
- IQB pool 2025, basic, NFEmg4, task 4b (2 BE, p. 2): justify that the radius is proportional to the mass. https://www.iqb.hu-berlin.de/media/exercise_files/Abituraufgaben_PHYSIK/2025gNFEmg4_Aufgabe.pdf. Near.
- IQB pool 2026, basic, NFEmg2, task 2a (4 BE, p. 2): state force directions and their effects on speed, direction and radius. https://www.iqb.hu-berlin.de/media/exercise_files/Abituraufgaben_PHYSIK/2026GNFEmg2_Aufgabe.pdf. Near.
- Hamburg sample task (not a sat paper), basic level, Gravitation d), second half (p. 7): gravity supplies the centripetal force; find the Sun's mass. https://li.hamburg.de/resource/blob/654296/eb69b94989f6f0347b633f1b9208ccde/2017-03-04-physik-abitur-data.pdf. Near.

Comparison:
The closing task far exceeds these in independence and depth: reconstruct the radius from arc and angle (A), derive v²/r from the motion and explain a misleading zero reading (B), choose the outermost admissible mount (C, reverse), and judge a proportionality claim and a fictitious outward force (D). No method is given. 12 points, pass 10. Proportional reasoning with radius is covered by C and D.

What real tasks demand beyond this:
- Recognising which physical interaction supplies the centripetal force (gravity, Lorentz force) and equating it with mv²/r to find an unknown. In the closing task it is always the holder. Gravity: block 7cbe2a0a (its goal is qualitative). Magnetic field: the quantitative radius goal sits in advanced block 500ede8f; the basic-course block 8855532c is qualitative only, although basic-level papers ask for it. That is a finding for the course, not for this block.

Must fix: none.

Should improve:
- One item where the force is a familiar one (for example static friction on a turntable) and must be set equal to mv²/r.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:f5cb13028e2e5b2fb87b3af0aed879fe025e7ba566ef67dc10d4d0cfdfd0eaed with this one. Both image descriptions were checked and both pictures opened: the derivation image now writes a_z and F_z, its 2 N arrow is twice the 1 N bar; the model train gives 2·3²/1.5=12 N with an arrow twice the 6 N bar. The record's wish about the notation in goal image 2 is solved.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:21773cf8fd9d8c9230bd91e5857caad75e455ad2d2070c588c48c3a93e601542 with this one. The two goal texts were typeset, 'Beträge' was added for the tangential and angular speed, and the net force is now called F instead of F_z or F_c. F=mv²/r agrees with the derivation in the lesson (which still names it F_z) and with the model solution; German and English say the same, and no rubric step depends on the symbol.

Edition change of 25 December 2026: 3 goal pictures received English texts. A second reading objected to the English hint of the exercise with the model boat. The hint was rewritten in both languages. An independent reader (Claude Sonnet 5.6) who had no part in the block had the three reports, every changed passage, the goal pictures and the complete new edition in both languages, and compared it with the former edition sha256:6b875bfa4321c42f1403bdde8fe1be169145ab91eebef54d8a141eaa7774b20e. The closing task is unchanged, and the rewording of one hint and the translated picture texts change nothing in what prepares it. Changed passages: I checked both versions of the boat hint, the three English picture texts against the German texts and the pictures, and English rubric B; the content is correct and agrees between the languages. I recomputed 2 rad/s · 1 m = 2 m/s (arrow tangential, two scale bars long) and 2 kg · (3 m/s)² / 1.5 m = 12 N (arrow about twice the 6 N bar), and the statement that doubled speed needs four times the force follows from mv²/r. The earlier objection is settled, because both hints now speak of velocity arrows of equal length instead of equal velocities.
