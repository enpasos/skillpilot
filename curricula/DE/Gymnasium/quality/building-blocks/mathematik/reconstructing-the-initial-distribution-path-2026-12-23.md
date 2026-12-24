Verdict: confirmed
Edition: sha256:4c6714422e2441add2b4d987c73dbbc4d403c7f6d43c6bdfc713168a41c9ae25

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
- "Auch eine invertierbare stochastische Übergangsmatrix" in goal 2.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:c7b7a87a99cc71fa8bdfac3b2d8b163126e82b1c0c553b9fbb76fb303b9a07cd with this one. In lesson 2 the sentence on zeros of diagonal matrices was reworded (DE and EN), and one picture description is new. The new wording is correct for the invertible diagonal case shown, where all zeros are off the diagonal and remain; I checked A·A^-1 = I for A=(2,1;1,1), inverse (1,-1;-1,2).

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:fe22535bf5bf45de754de44d7cd72667b50a0d2c3ee8ed55522f064d82c19993 with this one. One sentence in lesson 2 changed in both languages: for a diagonal matrix the zeros of the inverse stand in the same places. Read in context after the case of a zero diagonal entry (no inverse), it is correct, as diag(4,7) with inverse diag(1/4,1/7) shows, and it no longer suggests that zeros persist in every inverse.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:c87d2f5353a284bc5d943dc9a4bc2c4eb195ab4bc8614b160e9c74e66fe9edd3 with this one. Goal 2 changed only in typesetting (2x2 is now TeX), and the prior product goal now says 'for a transition process', which is the only use this block makes of it. I checked that lesson 2 and the exercise still match the goal (F=(3,2;1,1) has inverse (1,-2;-1,3)).
