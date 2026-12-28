# Reading of the level · Einsteins Weg zum selben Gesetz

| | |
|---|---|
| Block | Einsteins Weg zum selben Gesetz (`a2600f1b-3e19-5d71-9b68-2b54c901574c`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:705a688c804a5bdd0e2ae2e049d7e7f84791d55a752c54eef4fc000c39cbc4aa` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review: closing task "Einsteins Weg zum selben Gesetz"

I rechecked the model solution by hand, including all numbers, the coefficient relation in 3a and the gain and loss balance in 4a. I found no mathematical error. The scoring steps add to 12 points, and the three ceilings (9.75, 9.75, 9.25) are consistent.

## 1. Skills and exam mapping

No problem in the six papers examines transition rates, spontaneous or stimulated emission, coefficient relations or amplification. So "none for this block" as a practice link is correct. The problems listed below use related skills only as steps.

| Skill (task item) | Examined directly | Closest step-level use |
|---|---|---|
| S1 Balance transitions in equilibrium; rates and populations (1a, 1b) | none | 2013 Exam 2, Problem 3(a), 3(c) (steady-state balance, of power rather than transitions); 2004 Exam 3, Problem 4(b), 4(d) (population ratio and probability) |
| S2 Law from the two-process balance, with its temperature behaviour (2a) | none | 2004 Exam 4, Problem 1(c) (derives a spectral law, by mode counting); 2013 Exam 2, Problem 2(c) and 2003 Exam 4, Problem 3(c) (high-temperature behaviour) |
| S3 Contrast with the real law; role of stimulated emission (2b) | none | short explanation parts such as 2013 Final, Problem 3(d) |
| S4 Coefficient relation with three upper states, from the hot limit (3a) | none | 2004 Exam 3, Problem 4(a), 4(b) and 2013 Exam 2, Problem 2(a) (multiplicities); 2004 Exam 3, Problem 1(a), 1(b) (a limit fixes an unknown) |
| S5 Fix the remaining ratio from the classical law (3b) | none | 2013 Final, Problem 2(c), 2(d); 2003 Exam 4, Problem 3(c) (limiting forms) |
| S6 Why the law cannot depend on the atom (3c) | none | none requires it |
| S7 Gain against loss, amplification threshold (4a) | none | 2013 Exam 2, Problem 3(b) (quantifies absorption); 2004 Exam 3, Problem 4(b) (population ratio) |
| S8 Why neither heating nor bright light amplifies (4b, 4c) | none | 2013 Exam 2, Problem 2(b) and 2004 Exam 3, Problem 4(d) (occupation at high temperature) |

2003 Exam 3 adds no useful comparison. The energy balance in 2003 Exam 4, Problem 1 is weaker than 2013 Exam 2, Problem 3.

## 2. Demand

| Skill | Kind of demand in the task | Against the exam steps |
|---|---|---|
| S1 | Routine with a short justification. The course has close numerical examples. 1a runs the balance from a given photon number. | The power balances in 2013 Exam 2, Problem 3 need more modelling. The population step matches 2004 Exam 3, Problem 4(b). |
| S2 | The derivation and the upper bound are shown in goal 1. The doubling factor is a new, small calculation. | The limit analysis is at exam level. The derivation is less novel than 2004 Exam 4, Problem 1(c), which tests an earlier block's method. |
| S3 | A routine factor and a taught explanation. | Similar to the short explanation parts. |
| S4 | Transfer to a case the course flags but does not work out, plus a reverse inference from limiting behaviour. | More than the multiplicity steps in the exams, which stop at populations, means or partition functions. |
| S5 | Repeats the taught comparison with the learner's own result. | Routine limit work, as in the exams. |
| S6 | Recall of an earlier goal as a justification. | No exam demand to match. |
| S7 | Transfer: the taught inversion rule fails here and must be rebuilt from gain and loss. It also asks for a threshold, which is a reverse question. | More demanding than any related exam step. |
| S8 | Justification, largely taught in goal 3. | The high-temperature argument matches the exam steps. The bright-light case has no exam counterpart. |

## 3. Steps and workload

There are about 22 solution steps: 1 has 4, 2 has 6, 3 has 7 and 4 has 5.

The exam minutes below are proportional estimates: 0.9 min per point in term exams and 1.8 min per point in the final. The comparators are related steps, not equivalents.

| Item | Estimate (min) | Rationale | Closest comparator, points and proportional time |
|---|---|---|---|
| 1a | 3–5 | two rates and a reason | 2013 Exam 2, 3(a): 10 points, about 9 min |
| 1b | 2–3 | one ratio, one fraction | 2004 Exam 3, 4(b): 4 points, about 3.6 min |
| 2a | 6–9 | derivation, factor, limit | 2013 Exam 2, 2(c): 10 points, about 9 min |
| 2b | 4–6 | factor and explanation | 2013 Exam 2, 2(b): 10 points, about 9 min |
| 3a | 6–10 | new case and inference | 2004 Exam 3, 4(a) and 4(b): 7 + 4 points, about 10 min |
| 3b | 4–6 | expansion and comparison | 2013 Final, Problem 2: 20 points shared by (a)–(d), about 36 min |
| 3c | 2–3 | short justification | 2004 Exam 3, 4(f): 3 points, about 2.7 min |
| 4a | 5–8 | balance, count, threshold | 2013 Exam 2, 3(b): 10 points, about 9 min |
| 4b | 2–3 | short justification | 2004 Exam 3, 4(d): 3 points, about 2.7 min |
| 4c | 2–4 | non-equilibrium argument | no close comparator |
| **Total** | **36–57** | | |

This is roughly 40–65 % of a 90-minute term exam, for a task with no time limit. The workload is fair.

## 4. Judgement

| Skill | Judgement | Why |
|---|---|---|
| S1 | comparable | Same simple balance and population reasoning that the exams use as steps. |
| S2 | comparable | Little novelty in the derivation, but the temperature behaviour is at step level. |
| S3 | comparable | Short explanation of the usual kind. |
| S4 | above | New case and reverse inference together. |
| S5 | comparable | Routine limit matching. |
| S6 | comparable | The exams ask for nothing here. This mainly revisits an earlier block. |
| S7 | above | A real transfer that defeats the memorised criterion. |
| S8 | comparable | Short justifications at the level of the exams' limit arguments. |

No skill is clearly below the exam level.

## 5. Connecting block

This point does not apply: this is a regular building block, not a part exam.

## Findings

- **note** · general · No exam problem examines the block's core skills, so the level judgement rests on related steps inside other problems. · Reason for the label: this limits the comparison and is not a defect of the task.
- **note** · general · About 5.75 of the 12 points (`without-stimulation`, `hot-balance`, `full-law`, `same-law`, `no-heating`, `no-bright-light`) stay close to what the course text or an earlier goal already shows. The new transfer sits mainly in `three-upper-states`, `net-count` and `net-number`. · Reason for the label: a remark on demand and weighting; the transfer steps are indispensable for passing and no skill falls clearly below the exams.
- **note** · step `without-stimulation` · Omitting one of the two consequences costs 0.25 points, but omitting both loses all 2.25, even with a correct derivation. · Reason for the label: the rule is stated unambiguously and concerns how points are distributed.
- **note** · step `three-upper-states` · If the factor for the three states is set up correctly but lost in rearranging, the deduction is 0.5 and later steps follow through. Such a script can still pass while concluding the opposite for gas C. · Reason for the label: this is the explicitly declared follow-through rule applied to a slip, not an ambiguity; a stricter limit would be a wish about grading.
- **listed (E)** · step `net-count` · The clause on passing over the ratio from 3a does not say how to treat a correct comparison made separately for each upper state, which uses that ratio only implicitly. · Reason for the label: the general rule giving equivalent correct routes equal points covers this case, so a careful grader would not mark it down.
- **note** · step `no-bright-light` · The criterion and model solution accept that light can at most equalise the populations, without asking the learner to show this from the balance including spontaneous emission, as goal 3 does. · Reason for the label: the accepted conclusion and reason are correct, so this is a wish for a stricter justification.

Overall level: comparable

Verdict: confirmed
