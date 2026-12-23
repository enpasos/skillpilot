Verdict: confirmed
Edition: sha256:b26c974f72b64a544947d144bebfe33ee0326a3b19b624f615ed1aa84f80e950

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
