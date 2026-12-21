# Level comparison · Was die Elimination zeigt

| | |
|---|---|
| Block | Was die Elimination zeigt (`46ff39c9-c271-5f8f-88a5-c431cc07e1a8`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:a7912f96bb8b5fbdf81ee429a103ef39c217d5fedf583787d266e02634dec9ca` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task "Was die Elimination zeigt" (block 3 of 38)

I checked every calculation in the task, the model solution and the scoring. All numbers, the case analyses in t and s, the 15-point total and the indispensable-performance ceilings are correct. The ceiling figures are upper bounds. Several are slightly generous, for example 11.75 where leaving a case out entirely would give 11.25. Both values are below the pass mark of 12, so the conclusion holds.

I found no error, and the German edition is the only edition supplied, so there is nothing to compare for category B.

## 1. Skills and mapped MIT problems

| Task skill | Closest MIT problems (exam and number only) | Link status |
|---|---|---|
| S1 Eliminate a 3×3 system with multipliers, a zero pivot and a row exchange; label pivots | Quiz 1, Problem 4(b) · Quiz 1, Problem 2(a) · Quiz 1, Problem 1(b) · Final, Problem 1(a)–(b) | Direct for plain elimination. No exam item requires a row exchange to replace a zero pivot, and none asks a parameter-dependent pivot question. |
| S2 Back-substitution | No item examines it alone. It is a step in Quiz 1, Problem 4(b), Final, Problem 1(d), Final, Problem 2(b) and Final, Problem 4(b). | Step level only |
| S3 Classify the solution count from the last equation, in the row picture (intersection of planes) and the column picture (weights), for a parameter-dependent right-hand side; give a free family and two witnesses | Quiz 1, Problem 4(a)–(b) (the course's link, valid) · Quiz 1, Problem 3(a)–(b) · Final, Problem 1(d) as a related step | Direct for the column picture and solvability. No exam item asks for the row-picture interpretation of planes. |

Quiz 1, Problem 1(a), Quiz 1, Problem 2(a), RREF, rank and nullspace items are later topics. I do not use them as benchmarks for this block.

## 2. Demand type

| Task item | Task demand | Comparator | Differences in help, reasoning, transfer and scale |
|---|---|---|---|
| Item 1, elimination of the original system (S1) | Routine, with a transfer in the zero pivot and the required justification of pivot choice | Quiz 1, Problem 4(b); Final, Problem 1(a)–(b) | The exams eliminate larger or equal-sized systems with no prompted justification. The task prescribes the first steps and asks for stated multipliers. Final, Problem 1(a) also needs multipliers. The task is comparable in computation and more guided. |
| Item 1, parameter t (S1) | Reverse question ("for which t") and a three-way case analysis with a transfer | No direct item | Not directly examined. I judge it at step level, see below. |
| Item 1, back-substitution (S2) | Routine, three unknowns, unique solution | Step in Quiz 1, Problem 4(b) and Final, Problem 1(d) | The exams use it with free variables or as an unmarked step. The task is comparable at step level and has a modest demand. |
| Items 1 and 2, count and two pictures (S3) | Justification with a reverse question ("for which s"), a transfer (free variable in the middle column), a free-family argument and witnesses | Quiz 1, Problem 4(a) (an explanation in words) and 4(b) (a decision with a witness) | Quiz 1, Problem 3(a)–(b) classifies by rank. Together they ask for less written proof than the task. The task asks for a derived compatibility condition, a general infinity argument and both pictures. |

## 3. Steps and workload

- The rubric has 16 scoring steps and 6 indispensable performances. My own count of independent learner actions is roughly 20–26, with uncertainty.
- Estimated working time for a well-prepared student, with no time limit given:

| Item | Minutes |
|---|---|
| 1: eliminate the original system, state multipliers, justify and swap the pivot | 3–5 |
| 1: back-substitute and state the triple | 2–3 |
| 1: count and justify in both pictures | 3–5 |
| 1: t-analysis (derive two rows, the t=0 and t≠0 cases, t=2 in both orders) | 5–8 |
| 2: variant elimination, the no-swap argument, the last equation | 3–5 |
| 2: compatibility condition and counts for each s | 2–3 |
| 2: s=5 free family, column relation, weights | 4–6 |
| 2: s≠5 in both pictures | 2–3 |
| 2: two witnesses with checks | 1–2 |
| **Total** | **25–40** |

The part sums are 13–21 minutes for Part 1 and 12–19 minutes for Part 2, which add to the same total.

MIT yardsticks, using proportional minutes:

| MIT comparator | Points | Proportional minutes |
|---|---|---|
| Quiz 1, Problem 4 (parts a and b together) | 24 | 14.4 |
| Quiz 1, Problem 2 (parts a to c together) | 36 | 21.6 |
| Quiz 1, Problems 2 and 4 together | 60 | 36 |
| Final, Problem 1 (whole problem) | 12 | 21.6 |
| Quiz 1 paper | 100 | 60 |

Part marks inside a problem are not official timings.

The task is about one Final problem plus part of a quiz problem. This is a heavy load for a single early block, but it is below one quiz and has no time limit. I judge it fair.

## 4. Judgement per skill

- **S1, numeric elimination:** comparable. The exams use equal or larger systems. Larger sizes in the exams belong to LU and RREF, which are later topics.
- **S1, zero-pivot exchange and parametric case analysis:** no exam item exists. The task exceeds the elimination the exams use. Not below, and the benchmark is inferred.
- **S2, back-substitution:** comparable at step level. It is simple, but the exams give it no standalone demand to exceed.
- **S3, classification and column picture:** at or above the exam level. Quiz 1, Problem 4 and Quiz 1, Problem 3(a)–(b) ask for less justification and no parameter. The row-picture (planes) interpretation has no exam item, so that comparison is unsupported and rests on inference only.

## 5. Connecting-block check

The task combines all three goals in one system and a variant. It is new relative to the taught examples:
- The taught infinite-solution example has its free variable last, while here it is the middle column.
- The taught examples have no parameter in the pivot position.
- The two-plane intersection line is not taught explicitly.

Scaffolding is heavy, because the task prescribes the first elimination steps and the case structure. Quiz 1, Problem 4(b) is unguided in method, so the independence demanded is lower than in the exams, while the written justification demanded is higher. Direct exam evidence supports only the solvability and column-picture part (Quiz 1, Problem 4). The row exchange, the parameter analysis and the plane geometry rest on inference. I cannot confirm them against an exam item, and I make no claim that they match exam level.

## Findings

- **note** · general · The row-picture (intersection of planes) interpretation and the zero-pivot exchange have no direct exam item. The exams use no exchange as a step, so those demands cannot be benchmarked and are judged by inference only. · Reason for the label: the limitation concerns the evidence, not a defect, and neither skill is shown to be below exam level, so it is not category L.
- **note** · task item 1 (parameter t) · The parametric pivot case analysis goes beyond the elimination the exams demand, and no exam item corresponds to it. · Reason for the label: this is a note about demand, since the skill is not below the exam level.
- **listed (E)** · task item 1 (t question) · The wording "nur mit Tausch" could be read as including every t for which a swap is possible, but the three-way partition with "ohne Tausch" and "auch mit Tausch nicht" fixes it to t=0. · Reason for the label: the partition is clear, and the model solution and the "equivalent routes" rule would not mark down a careful learner.
- **note** · scoring, steps `substitution-*` · Back-substitution carries 3.5 of 15 points, although the exams treat it as an unmarked sub-step. · Reason for the label: this is a distribution-of-points remark, and the weighting matches the block's own goal.
- **note** · general (workload) · Estimated time is 25–40 minutes, roughly the proportional time of Quiz 1, Problems 2 and 4 together and more than one Final problem. There is no time limit and the load is below a full quiz. · Reason for the label: a remark about time, and the workload is not clearly unfair, so it is not category L.
- **note** · general (scaffolding) · The task prescribes the pivot row, the order of the steps and the case structure, so the independence demanded is below Quiz 1, Problem 4(b). The written justification demanded is higher. · Reason for the label: a remark on guidance that is balanced by the other demands, and not a level failure.

Overall level: comparable

Verdict: confirmed

## Addendum · 21 December 2026

After this reading, the English text of this block gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:379ca9745fe95131f4600a3f90cb4ad51463bc84be115a2a1107190b2fca747a`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
