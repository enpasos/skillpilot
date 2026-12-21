# Level comparison · Pivots, Basislösungen und $R$

| | |
|---|---|
| Block | Pivots, Basislösungen und $R$ (`c4de9da1-bca0-535c-b913-8aa95bbe4f3c`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:b79a6cabc37a7eaeb6f855cb00a7c1abd14f2ae3d05cd838661533e45aac8e45` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

## 1. Skills and mapping

I checked the task arithmetic independently. The multipliers, U, the q = −4 case, the row relation, both special solutions, the one special solution for other q, R, F, N and the reconstructed matrix R̃ are all correct. The point sums also reconcile: Part 1 gives 5.0, Part 2 gives 5.0, Part 3 gives 5.0, and the total is 15.

| Skill in the task | Closest MIT items (exam and number only) |
|---|---|
| S1. Eliminate a rectangular matrix with a parameter, skip a column, read rank and pivot or free columns, express a row of A through the others, and justify N(A)=N(U) (item 1) | Quiz 1, Problem 2(a) (reduction is a step inside it); Quiz 1, Problem 4(b); Quiz 1, Problem 3(a)–(b); Final, Problem 1(a)–(b). Quiz 1, Problem 1(b) is related because it links original and reduced systems through the elimination steps. |
| S2. Pivot and free variables, special solutions by back substitution, completeness of their combinations, count n−r for a second parameter case (item 2) | Quiz 1, Problem 2(a); Final, Problem 1(c)–(d); Quiz 1, Problem 3(b) for the dimension count |
| S3. Reduce U to R, give F, read N from F, match N to the special solutions (item 3, first part) | Final, Problem 1(b)–(c); Quiz 1, Problem 2(a) (via its reduction); Quiz 1, Problem 2(c) is related only through the use of rref |
| S4. Reverse problem: recover the pivot columns and R̃ from given special solutions (item 3, last part) | Quiz 1, Problem 1(a) is the only direct reverse construction of a reduced matrix from a solution set |

The course links "Exam 1, Problem 2", which is Quiz 1, Problem 2. It matches S2 and part of S3 through 2(a) and 2(c). Problem 2(b), on the column space, is not examined by this task. The best comparator for S4, Quiz 1, Problem 1(a), is not linked.

## 2–4. Demand, steps, workload and judgement

| SkillPilot item | MIT subpart | Common operation | Differences in help, reasoning, transfer, scale | Judgement |
|---|---|---|---|---|
| Item 1: U, multipliers, skip reason, rank, columns, row relation, N(U)=N(A) | Quiz 1, Problem 2(a) (16 points, 9.6 min); Quiz 1, Problem 4(b) (14 points, 8.4 min); Final, Problem 1(a)–(b) (part of a 12-point, 21.6-min problem) | Row reduction of a 3-row rectangular matrix, with a skipped pivot column and a zero row | The exams ask only for the outcome. The task adds a parameter case split, a derived row relation and a reasoned N(A)=N(U), and it dictates the sub-steps. | Computation comparable, reasoning above |
| Item 2: variables, two special solutions, completeness, other q | Quiz 1, Problem 2(a); Final, Problem 1(c)–(d) | Special solutions by free-variable choices; describing N(A) | Quiz 1, Problem 2(a) asks only for a description in words. The task requires a completeness argument that is also a gate for passing. The task states each sub-step, which reduces independent organisation. | Comparable, above on justification |
| Item 3, first part: R, F, N, matching | Final, Problem 1(b)–(c); Quiz 1, Problem 2(a)–(c) | Reduce to R, read nullspace vectors | Routine in both. In the task the rank-2 case has the convenient layout [I F], and the read-off rule N=[−F; I] was taught. | Comparable |
| Item 3, last part: R̃ from special solutions | Quiz 1, Problem 1(a) (14 points, 8.4 min) | Build a reduced matrix from given solution vectors | The task requires pivot columns that are not all in front, plus a justification. The exam item also needs the transformed right-hand side but asks for no stated justification. The taught worked example uses the same pivot pattern, so transfer is small. | Comparable to slightly above |

**Steps and time.** I estimate the following ranges for a well-prepared learner, with some uncertainty on individual steps.

| Part | Independent steps | Estimate |
|---|---|---|
| Item 1 | three row operations with multipliers; skip reason; q and both rank cases with pivot columns; row relation; N(U)=N(A) reason | 9–13 min |
| Item 2 | labelling; two back substitutions; completeness argument; the case of other q | 7–12 min |
| Item 3 | reduction to R; F, N and matching; pivot choice with reasoning; R̃ with check | 8–13 min |
| **Total** | about 17–19 separately asked results | **24–38 min** |

For comparison, the closest MIT parts are Quiz 1, Problem 2(a) (9.6 min), Quiz 1, Problem 1(a) (8.4 min) and Quiz 1, Problem 2(c) (6 min). Together they come to 24.0 proportional minutes. The whole Final, Problem 1 is 21.6 minutes and also includes an LU factorization. Quiz 1 allows 60 minutes without notes or calculators. The task has no time limit. At the low end it matches the exam shares, and at the high end it is a modest overrun that comes from the demanded justifications. I judge this fair.

## 5. Integration

This is the closing task of one block (block 10 of 38), not a part exam, so no multi-topic integration is expected. It combines elimination, back substitution and nullspace work from earlier blocks with the three goals of this block. Its novelty is modest. The matrix is new, but every move mirrors a taught example: the skipped column, the zero-row relation, N=[−F; I] and the reverse step with free columns 2 and 4. What is new is the parameter case analysis and the justification load. The comparisons are direct only for S1–S4 as listed. For the parameter-dependent rank question, no exam item exists, so I judged it by its constituent operations (elimination and zero-row recognition) and not by an exam equivalent.

## Findings
- **listed (E)** · scoring step `echelon-staircase` · The step gives 0 for the whole 3.25 points unless there is a "stichhaltiger Grund" for skipping column 3. It is not fully clear whether merely displaying the row with a zero in column 3 and q+4 in column 4 counts as that reason. · Reason for the label: the task explicitly demands a one-sentence reason and the step text says the marked candidate shows the continuation, so a careful learner writes the sentence and a careful grader accepts the displayed row.
- **note** · general · The course links only "Exam 1, Problem 2", i.e. Quiz 1, Problem 2. This covers S2 and S3 through 2(a) and 2(c). It does not cover the column-space part 2(b), and it omits the best comparator for the reverse reconstruction, Quiz 1, Problem 1(a). · Reason for the label: a gap in the cross-reference, with no effect on grading or correctness.
- **note** · task item 1 · Rank case analysis for a parameter has no direct item in the four papers. The task is above the exams here. · Reason for the label: it is a demand beyond the exam, not an error or a shortfall.
- **note** · task item 2, steps `special-first`, `special-second`, `special-nullspace` · The completeness proof is a condition for passing, but Quiz 1, Problem 2(a) only asks for a description of the nullspace. The task is above the exams. The proof was taught in goal 2, so the demand is fair. · Reason for the label: a higher demand that the teaching supports.
- **note** · task item 3, reconstruction of R̃ · The pivot pattern equals the one in the worked example of the teaching, so the transfer is small. It is comparable to Quiz 1, Problem 1(a) and not above it. · Reason for the label: this concerns the strength of the transfer, not correctness.
- **note** · general · The task prescribes nearly every sub-step ("zeige, wo…", "nenne…", "ordne zu…"). The exams leave the organisation of the work to the student. This lowers independent decision-making a little and is offset by the added justifications. · Reason for the label: a remark on guidance, with no effect on points.
- **note** · general · The workload is estimated at 24–38 min against 24.0 proportional minutes for the closest MIT parts, with no time limit. This is fair, though at the upper end it is slightly heavier. · Reason for the label: workload distribution, not a clear unfairness.

Overall level: comparable

Verdict: confirmed

