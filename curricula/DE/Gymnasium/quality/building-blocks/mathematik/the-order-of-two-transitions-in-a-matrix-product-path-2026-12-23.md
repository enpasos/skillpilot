Verdict: confirmed
Edition: sha256:293e1d7a107ab248cc0a02abdbb2226c308f6bde78a5825e64abccc2bbc96c6d

Path:
- Forward states (10a33d93): the result of one step is the next input; example and exercise correct.
- Matrix product (304111dd): paths through intermediate states, format condition, zero entries of transition-matrix products; examples and exercise correct.
- Composition (ccd1d108): the matrix acting first stands on the right, order changes the result; example and exercise correct.

Closing task:
- A: goal 10a33d93; transfer is the comparison with one half.
- B: goal 304111dd; transfer is rectangular factors over three intermediate states.
- C: goals 304111dd and ccd1d108; transfer is reconstructing order and probability backwards.
- D: goal 304111dd; transfer is judging a claim about all later slots from a zero in the two-step product.

Must fix: none.

Should improve:
- Rubric D: say whether rejecting the inference without a counterexample suffices, and that the three-step route with 3/32 counts.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:b26c974f72b64a544947d144bebfe33ee0326a3b19b624f615ed1aa84f80e950 with this one. Only the description of the composition picture is new. I recomputed the shear and stretch: (1|2) goes to (3|2) and then to (6|2), and B·A (matrix acting first on the right) matches the lesson goal and the path record.

Prior knowledge of 23 December 2026: the block is unchanged, goals before it in the course were reworded or gained prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block checked the path against the changed prior knowledge. Block unchanged; the prior matrix-vector goal now ties the reading as a state vector to transition processes. All state readings in the two-step transition lessons and tasks are such processes, so the path holds.
