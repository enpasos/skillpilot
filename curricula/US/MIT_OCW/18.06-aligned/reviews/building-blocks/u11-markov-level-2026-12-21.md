# Level comparison · Markov-Matrizen und stationäre Verteilungen

| | |
|---|---|
| Block | Markov-Matrizen und stationäre Verteilungen (`aac58c3a-f1f2-5bbd-85c9-2651a368b2ac`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:3c74f19ca20f5ee675149687ad25a2c688dc8afc0ebabf324af30b89cd72f602` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task, "Markov-Matrizen und stationäre Verteilungen" (block 28 of 38)

I checked every figure and the algebra of the task, its model solution and its rubric by hand (point sum, ceilings, fixed vector, equilibrium, closed form, both parameter pairs). I also checked the numeric worked examples in the German teaching text. I found no mathematical error. The point weights add to 12. Each of the three ceilings equals 12 minus the weight of its step plus the partial points, which gives 9.75.

## 1. Skills and mapping to the exams

| # | Skill examined | Exam items (exam and number only) |
|---|---|---|
| S1 | Test the Markov definition; show eigenvalue 1 without a determinant; find a fixed vector of a 3×3 matrix | Final, Problem 4(a) (the linked item; uses eigenvalue 1 and the steady state of a 2×2 chain). Constituent skill: Quiz 1, Problem 2(a); Final, Problem 1(c) (solving a homogeneous system) |
| S2 | Prove for every Markov matrix that real eigenvalues satisfy \|λ\|≤1; show sharpness; characterise eigenvectors for λ≠1 (necessity and a construction) | No direct item. The nearest in kind are Quiz 3, Problem 1(a),(c); Quiz 3, Problem 2(a)–(c); Final, Problem 8(a),(b); Final, Problem 6(c). Quiz 2, Problem 3(c),(d) touches the "components sum to zero" idea only as a method in the key, and the question itself gives eigenvalue and multiplicity |
| S3 | Model a two-state chain with symbolic probabilities; eigenvalues without the characteristic equation; stationary counts from an inflow/outflow balance with reasons | Final, Problem 4(a). Trace-based second eigenvalue: Quiz 2, Problem 1(c), Problem 3(d); Final, Problem 5(c) |
| S4 | Closed form for u_k from a given start, for arbitrary admissible a, f | Final, Problem 4(b) (continuous analogue, numeric); Quiz 3, Problem 3(a),(b). The discrete closed form is not examined |
| S5 | Reverse design: find all (a, f) from an equilibrium share plus one intermediate state, with completeness | Reverse-type comparators only: Final, Problem 2(c); Final, Problem 4(c); Final, Problem 3(a),(c). No exam inverts a dynamic with two simultaneous conditions |

## 2. Demand compared

| SkillPilot item | MIT part | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| 1, classify P, Q, M | none direct | Check non-negativity and column sums | The exams never ask for a definition test. Routine, a few lines |
| 1, eigenvalue 1 of M; fixed vector | Final 4(a); Quiz 1 2(a) | Solve (M−I)x=0 | The "rows of M−I add to zero" argument is required. The exams accept any method. One vector of a 3×3 is lighter than the full special-solution set of Quiz 1 2(a) (16 marks, 9.6 min, one part of a 100-mark paper) |
| 1, general bound and sharpness | Quiz 3 1(a),(c); Final 8(a) | A short justification about eigenvalues | The task is general in size and handles zero entries. The proof is longer, with an inequality chain. The teaching text gives it almost word for word, so it is reproduction. The MIT proofs are short and unseen, which means more transfer and less length |
| 1, which x; necessity plus construction | Final 2(c); Final 3(c) (reverse type) | Reverse question | Necessity is taught. The "for every such x there is a B" construction is new but short |
| 2, matrix, eigenvalues, eigenvector, balance | Final 4(a) | Build the transition matrix; steady state | Parameters are symbolic. Reasoned balance and conservation are demanded; Final 4(a) asks only for the result. The kayak example in the text is the same structure |
| 2, closed form u_k | Final 4(b); Quiz 3 3(a),(b) | Expand the start in eigenvectors; evolve | Discrete, with symbolic parameters. It is the taught kayak solution made general |
| 2, reverse design | Final 2(c); Final 7(c) | Solve for unknowns | Two conditions, a quadratic with two admissible roots, and a completeness argument. The text teaches a one-condition reverse with an admissibility check. The two-night condition is new |

Block 28 is a single-topic block, not a connecting part exam. Its novelty is therefore moderate, because both parts have close worked analogues in the teaching text.

## 3. Steps and workload

I estimate about 16 independent steps in Task 1 and about 18 in Task 2, roughly 34 in all.

| Item | Estimated time (well-prepared student) |
|---|---|
| Classify P, Q, M | 3–5 min |
| Eigenvalue 1 of M | 2–4 min |
| General bound proof | 8–15 min |
| Fixed vector plus sharpness | 6–10 min |
| Reverse characterisation | 5–10 min |
| **Task 1 subtotal** | **24–44 min** |
| Matrix, eigenvalues, eigenvector | 5–8 min |
| Balance, reasons, 1200 | 6–10 min |
| Closed form | 8–14 min |
| Reverse design with completeness | 10–16 min |
| **Task 2 subtotal** | **29–48 min** |
| **Total** | **53–92 min** (24+29 = 53, 44+48 = 92) |

These time ranges are uncertain, especially for the reverse and proof steps.

**MIT comparison.** All MIT times below are proportional estimates, not official timings.
- Final, Problem 4 is 11 marks, about 19.8 min for all three parts together.
- Quiz 3, Problem 1 (a)–(d) is 40 marks, about 24 min as a group.
- Quiz 2, Problem 3 (a)–(d) is 40 marks on the paper, about 24 min as a group.
- A whole quiz is 60 min.

The closing task is therefore about 2.7 to 4.6 times the proportional time of Final Problem 4, and about one whole quiz in length. The task states "keine Zeitvorgabe". I cannot show the workload to be unfair without knowing the time a learner has. SkillPilot points are not converted into MIT minutes.

## 4. Judgement per skill

- **S1:** comparable. The fixed-vector part is lighter than Quiz 1 Problem 2(a), but the determinant-free argument is required. It is a small part of the task.
- **S2:** comparable to slightly above. The proof is longer and more general than the exam proofs. It is also taught nearly verbatim, so transfer is low. The converse construction is new and short.
- **S3:** comparable to above, because the parameters are symbolic and the reasons are required.
- **S4:** above. The closed form is symbolic, and the discrete case has no direct exam item.
- **S5:** above. No exam item combines two conditions on a dynamic with a root analysis and a completeness argument.

No skill is clearly below the exam level.

## 5. Connecting-block check

The exams give direct evidence only for S1 and S3 (through Final 4(a)) and for S4 (through the analogue Final 4(b)). The levels of S2 and S5 are inferred benchmarks from proof-type and reverse-type items. This limitation is stated in the findings, and the "at least exam level" standard is still met through those comparators.

## Findings
- **note** · general · No exam item tests Markov recognition, the determinant-free eigenvalue-1 argument or the general bound, so S2 is benchmarked only through proof-type items (Quiz 3, Problem 1(a),(c); Final, Problem 8(a)) with Final, Problem 4(a) as a step. The bound proof is almost verbatim in the teaching text, so it examines reproduction more than transfer. I also found a slip in the key's final line for Final, Problem 4(b); it does not affect any comparison · Reason for the label: it limits how firmly the comparison can be supported, but it creates no wrong result for learner or grader.
- **note** · general · The estimated 53–92 min (about 34 steps) is roughly a whole quiz in length and about 2.7–4.6 times the proportional time of Final, Problem 4, with a pass mark of 10 of 12 and three mandatory performances · Reason for the label: no time limit is given and the learner's available time is unknown, so clear unfairness is not shown; it is a remark on workload.
- **note** · task item 1 (classification and fixed vector) · These parts are lighter than the exam analogues (one vector of a 3×3 versus the full special-solution set of Quiz 1, Problem 2(a)) · Reason for the label: they are small parts of a larger task, so no skill is clearly below the exam level, and this is a remark on demand.
- **note** · step `markov-size` · A flawless general proof without the concrete witness earns only 0.5 of 2.75, the same as the witness alone. Attainment is already established by `markov-one`, and with the separately lost `markov-vector` this alone drops the script below 10 · Reason for the label: the task text explicitly demands the concrete vector, so this is a weighting choice and not an error or an unfair loss of a correct alternative.
- **note** · step `chain-uk` · Omitting one root of the second-night condition triggers the shared cap, so a script loses up to 1.5 points for a step worth 0.75 and ends at 9.75, below the pass mark · Reason for the label: the task asks for all pairs and a completeness argument, so a missing root is a real omission; the disproportion is a distribution-of-points matter.
- **listed (E)** · step `markov-size` · The rubric lets the unproved positive-matrix theorem count in a general proof if the zero-entry cases are also justified, while the task says not to presuppose the bound · Reason for the label: the rubric states its own condition explicitly and the theorem covers only positive matrices, so a careful grader reaches a consistent decision and no script is graded wrongly.

Overall level: above

Verdict: confirmed

