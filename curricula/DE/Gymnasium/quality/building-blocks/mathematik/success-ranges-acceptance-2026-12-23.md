Verdict: confirmed
Edition: sha256:34eed9aa1c77de419468b43ef0cbb55e1679489cde58cee5a3b577b09aef1260

## Record of the former edition

# Re-reading 5061ee84 (current edition)

Verdict: confirmed

Checked corrections:
- A3 must-fix resolved (DE, EN): cases 3 and 4 are common, P(X=2) = 0.283468 against P(X=5) = 0.053150 decides; two totals alone score nothing.
- Goal 1 coin example (10/16 gives r=2, unique) and the goal 2 text on a missing coefficient are correct.
- New sentence on a power before a sum: 0.7^2 times the sum for j=2..3 means five spins, first two green, at least two of the next three. Correct and clear, same in EN.
- C wording "soll nur von der Trefferzahl abhängen" and the three essential things are consistent with the task.

Remaining must fix: none.

Should improve (minor, no effect on a learner's score in realistic answers):
1. The new label of `interpret-sum` also names the summation limits, while rubric C's "three essential things" does not. A matching event implies the limits; aligning the two would avoid grader doubt.

Omission scripts (others at 4 each):
- point-and-tail, "at most eight on time" read as at most eight late: 16, fails.
- inclusive-interval, no probability for 2 to 4: 16, fails.
- compare-rules, computes 0.4222 and says 0.6526 is larger: 16, fails.
- unique-bound, r=3 without uniqueness: 16, fails.
- interpret-sum, term explained and 7/64, no experiment or event: 16, fails.

Fair pass: all cores 17.5; one slip 17.0. A learner who computes the new total and then compares 2 with 5 passes.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:6fda4ae435e367f44d6861f5bdaff59de3840f54e0a59c9d6b5d416d0d506ffd with this one. The English big question is now in English and matches the German (prize only for two to five successes). The only other change is an added prior-knowledge sentence reading 9/72 as the share of marked first-row cards among all cards, which is correct; no record sentence is affected.
