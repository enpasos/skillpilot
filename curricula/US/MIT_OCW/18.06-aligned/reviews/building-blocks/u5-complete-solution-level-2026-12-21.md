# Level comparison · Die allgemeine Lösung und der Rang

| | |
|---|---|
| Block | Die allgemeine Lösung und der Rang (`b79acd45-f20f-5935-a312-8f10a2113a02`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:98e42e227eba7aa554cd87d1fa3aa23ad11ad145652905d482ce50f0e9c2cd9f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review: closing task "Die allgemeine Lösung und der Rang" (Block 11)

I rechecked the closing task's mathematics. The condition is 2b₁ − 3b₂ − b₃ = 0, and the row relation, x_p, the null vector, the family and the first-component-0 solution all check out. Task 2 is consistent: v lies on the family and w does not. 3(a)–(f) are correct, including t and h, [R d] and the t ≠ 4 case. The 13 points add up (3.75 + 3.25 + 6.0), and the four ceilings (10.75 / 10.5 / 10.75 / 10.75) follow from the stated partial points.

## 1. Skills and mapped MIT problems

| Skill | Task item | MIT problems that examine it |
|---|---|---|
| S1. Solvability condition for symbolic b, particular solution, complete solution, solution set not a subspace | 1 | Quiz 1, 4(b) (membership of a given vector by elimination); Quiz 1, 4(a) (words only); Final, 1(d) (complete solution for a given b); Quiz 1, 1(a) (reverse direction) |
| S2. Whole solution set from one solution plus the nullspace, with proof of both inclusions and membership tests | 2 | No exam item asks for this proof. The structure is only used in Quiz 1, 1(a) and Final, 1(d). |
| S3. Rank → existence and number of solutions | 3(a)–(d), 3(f) | Quiz 1, 3 (a wide full-row-rank matrix: classify the solution count and describe the two spaces). Full column rank and the "neither full" case have no direct item. |
| S4. Reverse reconstruction from a solution set | 3(e) | Quiz 1, 1(a) (reads the reduced matrix and right-hand side off a given complete solution) |

Checks on the course's links, which name Quiz 1 ("Exam 1"), Problems 1 and 3:
- Both links are valid.
- Problem 1(b) (elimination matrix, rebuilding A and b) belongs to later material, not to this block.
- The closer comparators for S1 are Quiz 1, 4 and Final, 1(d).
- Quiz 2, 2(a) (dependent columns give multiple nearest points) and Final, 6(c) (a rank argument about the two Gram matrices) are only indirect links. I do not rely on them.
- Final, 9(c) is inconsistent as printed and does not serve as a comparator.
- For Final, 1(d) I used the paper and my own check. The key's second printed nullspace vector fails when multiplied by the matrix.

## 2. Demand

| Task item | Closest MIT subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| 1 (condition, x_p, family) | Quiz 1, 4(b); Final, 1(d) | Eliminate on the augmented matrix; read off a solution; add the nullspace | The task has a symbolic b, a justified two-direction condition, a 3×3 rank-2 matrix with a ½ multiplier and a "not a subspace" argument. MIT uses a numeric b and gives no proof requirement. |
| 1 (family from a given solution) | Quiz 1, 1(a) | Complete-solution form | Here the form is derived. In MIT it is a given and read backwards. |
| 2 (both inclusions, v and w) | none direct | Use of x_p + N(G) | Proof-level argument with an abstract G and no elimination. MIT always supplies matrices. The argument is the one in the goal text, applied to new vectors. |
| 3(a) | none | Rank bound | Transfer: an extra equation is added to the system. |
| 3(b), 3(c) | Quiz 1, 3 | Full-column-rank case (3(b)) and full-row-rank case (3(c)) | MIT asks for a classification plus a description. The task gives 0 points without a rank-based justification. 3(b) has no MIT counterpart. |
| 3(d), 3(f) | Quiz 1, 3 | Case recall | Routine recall, comparable. |
| 3(e) | Quiz 1, 1(a) | Recover reduced data from a solution set | Parameter-dependent: the task also asks for t and h and what happens when t changes. Quiz 1, 1(a) is a pure reading-off. |

## 3. Steps and workload

I estimate about 35–40 independent steps. Time estimates are uncertain, since no time limit exists for the task.

| Item | Estimate for a well-prepared learner |
|---|---|
| 1 | 14–22 min |
| 2 | 7–12 min |
| 3(a) | 3–5 min |
| 3(b) | 5–8 min |
| 3(c) | 3–5 min |
| 3(d) | 3–5 min |
| 3(e) | 8–14 min |
| 3(f) | 1–2 min |
| **Total** | **44–73 min** (lows sum to 44, highs to 73) |

MIT comparators, with marks from the question papers and proportional minutes at 60 min per 100 points:

| MIT subpart | Marks | Min |
|---|---|---|
| Quiz 1, 1(a) | 14 | 8.4 |
| Quiz 1, 3(a)–(b) (shared group mark) | 16 | 9.6 |
| Quiz 1, 4(a) | 10 | 6 |
| Quiz 1, 4(b) | 14 | 8.4 |
| **Sum of the four** | **54** | **32.4** |

- Final, Problem 1 as a whole carries 12 marks, or 21.6 min proportionally at 180 min per 100 points. It includes the LU factorization, the reduced form and a nullspace basis, and its subparts have no separate allocation.
- The task's estimate is about 1.4–2.3 times the proportional time for these Quiz 1 parts. Its upper end is longer than a whole 60-minute quiz.
- The reasons are the proofs and written justifications, and the closing task spans two goals.
- The task states no time limit.

## 4. Judgement per skill

- **S1:** above the exam level, through the symbolic condition, the two-direction justification and the written non-subspace argument. Computation alone is comparable to Quiz 1, 4(b) and Final, 1(d).
- **S2:** no direct item. As a step inside Quiz 1, 1(a) and Final, 1(d), the structure is only applied. A two-sided proof with no matrix is above that level, and the proof is the taught one, so the learner recalls it on new numbers.
- **S3:** the full-row-rank case (3(c)) and the case recall (3(d), 3(f)) are comparable to Quiz 1, 3 in content and above it in required justification. 3(a) and 3(b) have no exam counterpart. I judge them by use as a step and find them above it.
- **S4:** comparable to slightly above Quiz 1, 1(a).

## 5. Integration

This is a regular block-closing task, not a part exam, so the "withhold confirmation" clause does not apply. It integrates elimination, nullspace, column space and rank, but mostly as near transfer. Item 1 follows the taught worked example (same relation pattern, new numbers). Items 2, 3(a) and 3(e) are the new-situation parts, and none of them has a direct exam comparator. The comparison there rests on inferred benchmarks.

## Findings

- **note** · general · The estimated workload of 44–73 min is about 1.4–2.3 times the roughly 32 min proportional to the comparable Quiz 1 marks, and the pass mark is high (11 of 13). I judge this heavy but not clearly unfair. No time limit is set, two goals are covered and the written proofs take time. The time estimate itself is uncertain. · Reason for the label: it is a wish about workload and scale, not an error or a clear unfairness.
- **note** · task item 2 · No MIT item asks for the proof that every solution has the form x_p + nullspace vector, or for membership decisions without a matrix. The level is judged above by inference from step use only. The requirement is, however, the taught argument with new vectors. · Reason for the label: this is a limitation of the comparison, not a defect in the task.
- **note** · task items 3(a), 3(b) · The full-column-rank case and the extra-equation transfer have no exam counterpart. They are judged by inference. · Reason for the label: it is a comparison limitation, not a defect.
- **note** · task items 3(b), 3(c) · Both give 0 points without a rank-based justification, which is more than Quiz 1, 3 requires. The goal text teaches that justification, so I see no unfairness. · Reason for the label: it is a remark on demand level.
- **note** · general · The course links cover Quiz 1, Problems 1 and 3. Problem 1(b) lies beyond this block, and Quiz 1, 4 and Final, 1(d) are the closer comparators and are not linked. · Reason for the label: a wish about link selection.
- **note** · general · The Final's 1(d) answer key contains an invalid nullspace vector, so it should not serve as a benchmark. I compared from the paper only. · Reason for the label: it concerns the comparator material, not the task.
- **note** · general · Integration is mostly near transfer, since item 1 mirrors the taught example. Novelty lies in items 2, 3(a) and 3(e). · Reason for the label: it is a remark on novelty and not an error.
- **note** · step `complete-condition` / `complete-family` · The cap leaves a script with a correct derivation and necessity but no sufficiency proof at 0.75 of 3 points. The task text announces the pass requirement but not the cap itself. Such a script cannot pass anyway, since its ceiling is 10.75. · Reason for the label: it is a harsh but consistent design that reaches no wrong result.
- **listed (E)** · step `complete-family` · The step says that "one solution plus the whole nullspace" suffices as the derivation. The cap, though, requires a proof of the complete solution set, so a grader could ask whether merely citing the taught theorem counts. · Reason for the label: the step text states explicitly that it suffices, and the completeness argument is tested separately in item 2, so a careful grader reaches the stated result.
- **listed (E)** · task text · "Gib jede Begründung in einem Satz an" sits uneasily with proofs that need several sentences. · Reason for the label: the rubric states that this form aid costs nothing, so no wrong result follows.

Overall level: above

Verdict: confirmed

