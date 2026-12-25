Verdict: confirmed (at or above)
Edition: sha256:9ea65a798a0be47247b5064281a2093bb0546b0cabeb49296ca0ec92701aa7f4

Real tasks compared:
- ISB LehrplanPLUS, Strom Leistungsnachweis 1 grade 8 (2021), 1b (read a characteristic)
- ISB LehrplanPLUS, Leistungsnachweis 2, 3a/3b (measurement set-up and procedure)
- ISB LehrplanPLUS, Stromstärken und Spannungen grade 8, a (mark meter positions)

Comparison:
Real parts ask where to place meters and how to measure. The closing task demands this without a given scheme and adds range choice with unit conversion, a zero reading across a closed switch to interpret, a consumption claim to refute, and an odd-one-out data check with a bounding inference.

What real tasks demand beyond this:
Meters in branched circuits (e6f9256b), resistance from a value pair and characteristics (7ee2052a). Drawing the meters in a circuit diagram is in the block's cards, not in the closing task.

Must fix: none.

Should improve:
- Let B optionally be answered by a circuit diagram.

Last reading of 25 December 2026, edition sha256:24841c9ceea045f19d26c9ec19a08aea28959eae2abbd36512ea202beba33672: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I read the three lessons with their exercises, the three cards and the closing task in both languages, and my own solution of the closing task agrees with the model solution: 0.0 V belongs to K and L at the closed switch, the voltmeter goes to L and M with the range up to 20 V, 0.30 A = 300 mA does not fit into 200 mA, 0.18 A flows at both places, pair 3 is the foreign one (removing any other pair leaves no rising series) and 0.21 A lies between 1.4 V and 2.9 V. The new wording "passt dafür am besten" in part A has exactly one right answer, because 2 V is too small and 200 V reads more coarsely, and the solution now says both. The three picture texts match the pictures (3.0 V at the lamp, range up to 1 A with 0.30 A, thin line and thick line), and the points are right with 10 of 12 for four cores and 9 for three complete steps. But the cores of B and C each demand one thing the task does not ask for, the range 10 A in B and the contradiction to Nadim in C, so a learner who answers every question correctly can still fail with 9 points. With the two new sentences in the task every demand of the cores is asked for, and the three records hold apart from one line of the path record.

Edition sha256:9ea65a798a0be47247b5064281a2093bb0546b0cabeb49296ca0ec92701aa7f4: an editor decided about the findings of that reading (2 to be fixed, 3 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. In the new picture for the current I followed the wire from the positive terminal to the + of the ammeter (range up to 1 A, reading 0.30 A), from its − past the glass to the screw thread and from the foot contact back to the negative terminal; the small panel shows the ammeter in series as right and in its own parallel branch as wrong, as both texts say. The pictures for the voltage (3.0 V between two points) and for the two pairs of voltage and current match their new texts too. I solved part B (0.30 A = 300 mA is more than 200 mA, so the range up to 10 A and the meter in the opened loop) and part C (0.18 A at both places, Nadim is wrong); the two added questions now ask for exactly what these cores score and do not give the answer away. The records hold because all four cores, the 12 points and the pass mark are unchanged; only the wish to align core C with the question is fulfilled. After this confirmation the improvement this reader proposed was inserted word for word: goal image “Zusammenhang von Spannung und Stromstärke qualitativ erläutern”, text of the picture, sentence on the two pairs.
