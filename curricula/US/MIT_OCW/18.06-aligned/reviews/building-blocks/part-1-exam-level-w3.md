# Level comparison · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`37b3558d-5f18-5e77-bdbd-1c9c0693b69f`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:d4e5fdc91f87932d79189ec6fcd6793659d354dfad6bb6df2a77d6d41e182b1c` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), together with the items of the previous level comparison and the block's lines of the fix log, round 2, and asked for skills, demand, steps and workload per exam problem, whether each previous item is resolved or declined with a reason that holds, findings decided one by one with a reason (blocking for categories A to D, for a skill clearly below the exam level or an unfair workload, and for an E or F item that would lead to a wrong result; listed for other E and F items; note for the rest), an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapped exam problems

| Skill in the task | Exam problems that examine it |
|---|---|
| S1. Reverse reconstruction of a matrix (and what the data fixes) from a complete solution, with a rank check and a free choice of the undetermined column (item 1) | Quiz 1, Problem 1(a),(b); Final, Problem 3(a). The uniqueness question in Final, Problem 3(a) touches the "what is fixed, what is free" part. |
| S2. Nullspace, complete solution and solvability through an invertible factor and a reduced factor (item 2, first half) | Quiz 1, Problems 2(a),(b), 3 and 4(a),(b); Final, Problem 1(c),(d). Quiz 1, Problem 1(b) and Final, Problem 3(a),(c) use factors and inverses. |
| S3. Block-row elimination without writing out the matrix (item 2, second half) | Quiz 1, Problem 2(c). Quiz 3, Problem 2(c) uses a similar block matrix but belongs to Part II. |
| S4. Judging statements with a justification or a checked counterexample, including an incidence matrix, a space of matrices, and C(A) = N(A) (item 3) | Quiz 1, Problems 3(a),(b) and 4(a); Final, Problem 8(b),(c) (subspace of matrices, basis); Final, Problem 9(a),(b) (incidence matrix, rank, nullspaces). |

No exam problem asks for a matrix with C(A) = N(A), for the general condition on b for solvability, for a "true or false with counterexample" format, or for the characterisation of all admissible free columns. For those parts I judge by the level at which the exams use the underlying steps: dimension counting (Quiz 1, Problem 3(b)), elimination, column relations, and the subspace test with a basis.

The task's own facts check out. I verified A, B₁ and B₂, the null vectors, the forward substitution, the solvability condition, F, and the basis solutions of A and M. The counterexamples in (b) and (e) and the points sum of 20 are also correct.

## 2. Demand

- **S1.**
  - The task is a reverse question twice over. The learner reads column relations off the null vectors and the right-hand side, derives A, checks it, and justifies N(A) through rank and independence.
  - The learner then solves an underdetermined reverse problem for B: say which columns are fixed, build two matrices, prove the solution set is exactly the line, and characterise every admissible third column and show what an excluded choice does to the nullspace.
  - The exams use reverse reconstruction (Quiz 1, Problem 1; Final, Problem 3(a)) mainly as routine computation plus a short transfer. They do not demand a proof that the solution set is exactly the line, and they do not ask for a characterisation of the free choices.
- **S2.**
  - The exams ask for special solutions and complete solutions by elimination on a concrete matrix (Quiz 1, Problem 2(a); Final, Problem 1(c),(d)), plus a concrete membership test (Quiz 1, Problem 4(b)).
  - The task asks for the same, but through the factors, without multiplying out. It adds a justification of invertibility and of N(B) = N(D).
  - It also asks for the vector Dx for a general b, an explicit solvability equation, and a proof that the condition is both necessary and sufficient, plus a violating b.
  - That is transfer plus justification and a general-b derivation. The exams only test a single b or describe the column space in words.
- **S3.** Quiz 1, Problem 2(c) needs one obvious row operation and then reads off the rref. The task needs the same idea, but also a block-matrix F, a blockwise check, an invertibility argument, an argument for equal nullspaces, and basis solutions of M built from those of A. This is the same idea with more justification.
- **S4.**
  - Quiz 1, Problem 3 and Final, Problems 8 and 9 are recognition and short explanation. Final, Problem 8(b),(c) is a subspace test plus a basis. Final, Problem 9 is an incidence matrix with rank and nullspace.
  - The task has five statements, each needing a justified decision. Three of them need a numerically checked counterexample or a rigorous argument.
  - It has a two-part claim in (c) (rank at most 1, and a subspace of dimension 3 with a basis). It also has a construction in (e) and a classification for all n. Constructing and verifying an example with C(A) = N(A) has no exam counterpart.

## 3. Steps and workload

I estimate times for a well-prepared student writing out every justification asked for. All times are rough.

| Part | Estimate | Comparison |
|---|---|---|
| Item 1 | about 25–30 min, about 12 steps | Quiz 1, Problem 1 is 24 points, about 14 min pro rata. |
| Item 2, factor part | about 25 min, about 10 steps | Quiz 1, Problem 2(a),(b) is 26 points, about 16 min. Quiz 1, Problem 4 is 24 points, about 14 min. |
| Item 2, block part | about 10–12 min | Quiz 1, Problem 2(c) is 10 points, about 6 min. |
| Item 3 | about 35 min | Quiz 1, Problem 3 is 16 points, about 10 min. |
| Total | about 95–110 min | A whole Quiz 1 is 100 points in 60 min. |

- The task carries more than a full quiz's worth of work, roughly 1.6–1.8 times. It covers all of Part I, not only Quiz 1's scope.
- The task states there is no time limit, so the workload is not unfair for the time a learner has.
- The pass mark of 17/20 is demanding. A learner who skips item 3 entirely cannot pass, and one who misses the general-b condition (about 3.5 points) falls to 16.5. This is a design choice, not an unfair workload.

## 4. Judgement

- **S1: above the exam level.** It adds the free-choice analysis and the exactness proof to what Quiz 1, Problem 1 and Final, Problem 3(a) ask. The workload is heavier but fair without a time limit.
- **S2: above.** The factor-only route, the general-b derivation, and the necessity and sufficiency proof exceed the exams' single-b tests and elimination.
- **S3: comparable to above.** Quiz 1, Problem 2(c) is a one-step reduction, while the task adds justification of invertibility and of equal nullspaces.
- **S4: above.** The step level (dimension counting, subspace test, incidence nullspace) matches Quiz 1, Problem 3 and Final, Problems 8 and 9. The format demands more: counterexamples checked on both hypotheses and conclusion, a constructive existence proof for C(A) = N(A), and an all-n classification.
- No skill is below the exam level.

## 5. Earlier item E1

- The current task text carries the same sentences as the grading principle in the solution. This covers the small-error cap of 0.5 and the proviso "sofern der Fehler die weitere Arbeit nicht wesentlich vereinfacht".
- It also carries the sentence that a maintained conceptual error costs "die Punkte jedes Schritts, dessen Arbeit auf ihm beruht", worded the same as the solution's shared paragraph.
- The old promises about follow-on errors and method points are gone. The fix log's "verliert die Punkte der betroffenen Leistung" wording has been replaced by this wording. Learner and grader now read the same rule.

## Earlier items
- **resolved** · general (task rule block vs. solution grading principle) · The task text now contains the proviso on simplification, the 0.5 cap, and the maintained-error sentence ("kostet die Punkte jedes Schritts, dessen Arbeit auf ihm beruht") word for word as in the solution. The old "Folgefehler kosten keine weiteren Punkte" and "Methodenpunkte" sentences are gone.

## Findings
- **note** · general · The full written work is about 95–110 min, roughly 1.7 times a whole Quiz 1, and 17/20 leaves almost no room for a missed part. · Reason for the label: the task states "Es gibt keine Zeitvorgabe", so the workload is not clearly unfair for the learner's time. This is an observation about time and points, not an L finding.
- **note** · steps `factor-block`, `judge-two`, `judge-three` · Each carries only 0.25 points although it bundles several asked results. `factor-block` bundles F, the blockwise check, the invertibility argument and the equal-nullspace argument. `judge-two` and `judge-three` carry a justified decision, while `judge-product` and `judge-even` weigh more. · Reason for the label: every asked result does carry a point, so this is not D. It is a wish about the distribution of points.
- **listed (E)** · step `factor-complete` (the 1.25-point ceiling) and the rubric preamble on caps · "Vorhanden" is defined for small errors only, and the preamble says caps take precedence over partial credit but do not override the principle. A learner whose only slip makes their chosen third column accidentally a multiple of column 1 could be graded either way (a 0.5 cap or a small-error deduction). · Reason for the label: a careful grader applies the small-error rule to a small slip. The 1.25 ceiling is visible to the learner in the task text, and no concrete wrong grade follows, so this is not blocking.
- **listed (F)** · item 3, final question · The task does not say that n ranges over the positive integers. The rubric says "positive ganze n". · Reason for the label: n = 0 is trivial and no careful learner would be misled, so no wrong result follows.

Overall level: above

Verdict: confirmed
