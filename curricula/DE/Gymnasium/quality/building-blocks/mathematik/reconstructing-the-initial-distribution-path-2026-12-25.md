Verdict: confirmed
Edition: sha256:e646eb0e92a4d2a5dd74642279356b2b748a0f7be0617484aab8cb17aaa793c8

Path:
- Backward calculation (3d4d510c): a unique solution can be infeasible; reachable range and the case without inverse; example and exercise correct.
- Inverse matrices (ce198bc9): elimination, product check, diagonal case, stochastic example with negative entries; example and exercise correct.

Closing task:
- A: goal 3d4d510c; transfer is the smallest correction of an impossible log entry.
- B: goal ce198bc9 (products from prior knowledge); transfer is elimination with other factors and judging the note.
- C: goal 3d4d510c; equal source columns in a new setting, restricted by a second weighing.
- D: goal ce198bc9; transfer is building the diagonal matrix from calibration data.

Must fix: none.

Should improve:
- "Auch eine invertierbare stochastische Übergangsmatrix" in goal 2. (solved)

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:c7b7a87a99cc71fa8bdfac3b2d8b163126e82b1c0c553b9fbb76fb303b9a07cd with this one. In lesson 2 the sentence on zeros of diagonal matrices was reworded (DE and EN), and one picture description is new. The new wording is correct for the invertible diagonal case shown, where all zeros are off the diagonal and remain; I checked A·A^-1 = I for A=(2,1;1,1), inverse (1,-1;-1,2).

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:fe22535bf5bf45de754de44d7cd72667b50a0d2c3ee8ed55522f064d82c19993 with this one. One sentence in lesson 2 changed in both languages: for a diagonal matrix the zeros of the inverse stand in the same places. Read in context after the case of a zero diagonal entry (no inverse), it is correct, as diag(4,7) with inverse diag(1/4,1/7) shows, and it no longer suggests that zeros persist in every inverse.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:c87d2f5353a284bc5d943dc9a4bc2c4eb195ab4bc8614b160e9c74e66fe9edd3 with this one. Goal 2 changed only in typesetting (2x2 is now TeX), and the prior product goal now says 'for a transition process', which is the only use this block makes of it. I checked that lesson 2 and the exercise still match the goal (F=(3,2;1,1) has inverse (1,-2;-1,3)).

Last reading of 25 December 2026, edition sha256:9c8af2b034ac2d6e092c7dbbd99957ff2310a500c3759dc4602af5a039daf858: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I read both lessons, both exercises, the closing task with its solution and rubric and the six prior texts in German and English and recomputed them. Sand gives the range 16 to 48 with −8 and 72 for the entry 12, oil gives 14 to 56 with 98 and −14 for the entry 63, and the inverses of A, F, S and both diagonal matrices multiply to the identity matrix. In the closing task the range 44 to 176, the forced masses 264 and −22, the correction of 12 kg, the inverse 1/6·(9, −2; −3, 8), the split 110 and 132 and the factors 13/3 and 17/5 are right. Only picture texts changed, both pictures agree with them (0.7·0.6 + 0.2·0.4 = 0.50, determinant 0.50) and the English says the same, so path, acceptance (four steps of 3 points, pass mark 10, ceiling 9) and level hold. The block stays open because part C asks which information the machine lost and no step scores the answer.

Edition sha256:e646eb0e92a4d2a5dd74642279356b2b748a0f7be0617484aab8cb17aaa793c8: an editor decided about the findings of that reading (1 to be fixed, 5 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. I recomputed parts B and C: the inverse is one sixth of (9, −2; −3, 8) and its product with the original matrix is the identity, and equal source columns always give 88 and 154 kilograms, so only the extra weighing fixes 110 in the north and 132 in the south. The rubric now scores the lost information that part C asks for and refutes the note in part B by the negative entries. The restriction to square and to invertible matrices in lesson 2 is correct, and the text beside the picture explains the determinant 0.7·0.8 − 0.2·0.3 = 0.50 and the word singular. The records hold because values, cores and the ceilings of 9 of 12 are unchanged, and the one open wish of the path reading is now fulfilled.
