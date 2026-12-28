# Reading of the level · Woran die klassische Physik scheitert

| | |
|---|---|
| Block | Woran die klassische Physik scheitert (`10c78a0f-202a-516f-8b29-8e2b5a4d5b90`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:4a6a33a462cdfe6b7f6a31b472a90e250a28f169fe6f5bfad78012da0b7dceb6` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review of the closing task "Woran die klassische Physik scheitert"

The course links no exam problem to this block. I checked all six papers. The scoring steps add up to 10 points. Each of the three indispensable performances, when missed, caps a script at 7.75, below the pass mark of 8. The numerical results in the model solution are correct.

## 1. Skills and where MIT examines them

| Skill (task item) | Closest MIT problems |
|---|---|
| S1: justify the classical mean energy per mode and form the classical spectrum (1a) | 2004 Exam 4, Problem 1(b), 1(c); 2004 Exam 3, Problem 3(b); 2013 Exam 2, Problem 3(b) |
| S2: show that the classical total energy is unbounded (1b) | None directly; as a neighbouring step 2013 Exam 2, Problem 3(b) and 2004 Exam 4, Problem 1(d) |
| S3: state the observable consequence in the visible range (1c) | None |
| S4: compute the ratio of step energy to thermal energy and compare two occupation probabilities (2a) | 2004 Exam 3, Problem 4(b) |
| S5: decide classical or frozen with a number, including the reverse question (2b, 2c) | 2013 Final, Problem 2(b), 2(d); 2013 Exam 2, Problem 2(c) |
| S6: refute wrong explanations and explain why high-frequency modes stay empty (3) | 2013 Final, Problem 3(d); 2003 Exam 4, Problem 3(d); 2004 Exam 3, Problem 3(e), 4(f) |

## 2. Demand

**S1: justification.**
- The task asks for a reason for the mean energy, not just its value.
- No MIT problem asks for that justification.
- 2004 Exam 3, Problem 3(b) concerns a classical system with quadratic energy terms. The equal-share rule is one possible method there, not a requirement.
- 2013 Exam 2, Problem 3(b) supplies the classical spectral form instead of asking for it.
- 2004 Exam 4, Problem 1(b) and 1(c) ask for more transfer in mode counting and spectrum building, in an unfamiliar dimension. The mean energy needed there is a different one, and it is printed on the information sheet.

**S2: proof by continuation, near transfer.**
- The learner compares two ranges, generalises to all later ones and concludes divergence. Integration is also accepted.
- The course text shows the same argument with a different range factor, so the novelty is small.
- The MIT uses are integrations, and neither asks for an argument about divergence or convergence.

**S3: short qualitative inference.** It has no MIT counterpart. It is a small extension of S2.

**S4: routine computation with interpretation.**
- 2004 Exam 3, Problem 4(b) is the same kind of Boltzmann comparison. It also needs state counting, which this course secures in an earlier block.
- The task adds a numerical evaluation.

**S5: routine computation plus one simple reverse question.**
- 2013 Final, Problem 2(b) and 2(d) ask for thermal averages in limiting regimes, which is computationally heavier.
- 2013 Exam 2, Problem 2(c) asks for a heat capacity and its limiting behaviour, also heavier.
- Those computations of averages go beyond this block's goal, which is to compare the step size with the thermal energy.

**S6: justification and evaluation of claims.**
- The MIT parts ask for a decision about characteristic temperature behaviour with a short reason.
- The task asks for two refutations, a causal explanation and a comparison of competing growth and decay. This is at least as demanding.

## 3. Steps and workload

There are about 17 solution steps:

| Item | Steps |
|---|---|
| 1a | 3 |
| 1b | 3 |
| 1c | 1 |
| 2a | 2 |
| 2b | 1 |
| 2c | 1 |
| 3 | 6 (two refutations, whole portions, comparison, empty modes, growth against decay) |

Estimated time for a well-prepared learner (my estimate, not a limit):

| Item | Minutes | Rationale |
|---|---|---|
| 1a | 4–6 | short derivation with written reason |
| 1b | 4–7 | comparison, continuation, conclusion |
| 1c | 1–3 | a few sentences |
| 2a | 2–4 | two evaluations and interpretation |
| 2b | 1–2 | one evaluation |
| 2c | 1–2 | one rearrangement |
| 3 | 7–11 | mostly writing |
| **Total** | **20–35** | |

MIT comparators, at about 0.9 minutes per point in term exams and 1.8 in the final:

| Comparator | Mark | Proportional time |
|---|---|---|
| 2004 Exam 3, Problem 3(b) | 7 points | about 6 min |
| 2004 Exam 3, Problem 4(b) | 4 points | about 3.5 min |
| 2004 Exam 3, Problem 3(e) and 4(f) | 3 points each | about 2.7 min each |
| 2013 Exam 2, Problem 2(c) and 3(b) | 10 points each | about 9 min each |
| 2004 Exam 4, Problem 1(a)–(d) | 35 points for the group | about 31.5 min |
| 2003 Exam 4, Problem 3(a)–(e) | 30 points for the group | about 27 min |
| 2013 Final, Problem 2(a)–(d) | 20 points for the group | about 36 min |
| 2013 Final, Problem 3(a)–(d) | 20 points for the group | about 36 min |

In scope, the whole task is roughly like one longer MIT term-exam problem.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| S1 | comparable | It asks for a justification that MIT does not ask for, but has less transfer than 2004 Exam 4, Problem 1. |
| S2 | above | It requires an explicit divergence argument, where MIT only integrates. The argument itself is close to the course text. |
| S3 | comparable | There is no direct benchmark. The level matches a short qualitative MIT part. |
| S4 | comparable | It is the same routine Boltzmann comparison. |
| S5 | comparable | The criterion is the same. The heavier MIT limit calculations examine averaging, which this block does not yet teach. |
| S6 | above | It asks for a longer and more connected justification than the short MIT explanation parts. |

The workload is fair.

## 5. Connecting block

This is a regular building block, not a part exam, so this point does not apply.

## Findings

- **note** · task item 1a · The mode density is given and the classical spectrum is formed in the familiar setting, so there is less transfer than in 2004 Exam 4, Problem 1(b) and 1(c). · Reason for the label: transfer in mode counting belongs to an earlier block and the other mean energy to a later one, so the skill of this block is not clearly below.
- **note** · step `bright-room` · The model solution infers bright glowing from the rising curve alone. This shows that the visible range holds more than the infrared, but not that the amount is large enough to see; an estimate of magnitude would close the gap. · Reason for the label: the conclusion is correct, and a learner who argues with a magnitude is covered by the rule on equivalent routes.
- **note** · step `decay-beats-growth` · The model solution and criterion set the exponential decay only against the number of modes, not also against the growing photon energy. The wording "contributions get smaller, so the total is finite" is also a shortened argument. · Reason for the label: the conclusion is correct, the criterion answers exactly what the task asks, and no correct script loses points.
- **note** · goal "Die klassische Vorhersage für das Spektrum herleiten" · The goal includes stating where the classical law matches measurements. The task touches this only indirectly, through the radio mode in 2b. · Reason for the label: the task does not ask for it, so no asked result goes unscored, and no MIT problem examines stating it.
- **note** · general · The range comparison in 1b and the explanation in item 3 follow the course text closely, so the transfer is modest. · Reason for the label: both still demand at least what the MIT papers demand for these skills.
- **note** · general · Items 2a to 2c are short substitutions, lighter than the limit calculations in 2013 Final, Problem 2(b) and 2(d), and 2013 Exam 2, Problem 2(c). · Reason for the label: those calculations examine thermal averages, which go beyond this block's goal.
- **note** · general · The estimated 20 to 35 minutes with no time limit is a fair workload for one block. · Reason for the label: it records the workload judgement and identifies no defect.

Overall level: comparable

Verdict: confirmed
