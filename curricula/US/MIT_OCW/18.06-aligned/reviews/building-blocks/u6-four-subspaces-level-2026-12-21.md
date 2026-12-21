# Level comparison · Die vier Unterräume

| | |
|---|---|
| Block | Die vier Unterräume (`34250386-73cf-513e-951b-63228f1a5249`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:a4b1861ef18e1b7ed9797d6bce570afcfc40b9df3b6ef0209dad74b1c32ef6f5` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task "Die vier Unterräume" (Linear Algebra, SkillPilot)

**Scope.** I checked the task, model solution and scoring against the German texts and the four MIT 18.06 Spring 2010 papers with their keys. I refer to MIT problems by exam and number only. I checked all of the task's arithmetic myself: U, R, the special solutions, the coordinates, E, y, the condition, the t-value and the 3×4 construction. All of it is correct. The scoring steps sum to 20.00, and each of the five 16.75 ceilings follows from its step totals and partial points. The task has no English edition, so category B does not arise.

## 1. Skills and mapping to MIT problems

| Skill (SkillPilot item) | Closest MIT problems |
|---|---|
| S1. Nullspace basis from elimination; independence and spanning at the free coordinates; dim N = n−r; alternative basis; reverse coordinates (Task 1) | Quiz 1 Problem 2(a); Final Problem 1(c); Quiz 1 Problem 1(a) (reverse); Quiz 2 Problem 1(b) (a nullspace basis, but a geometric one) |
| S2. Four subspaces: ambient space, dimension from r, m, n; reverse and edge cases (Task 2, plus the 4×3 refusal in Task 5) | Quiz 1 Problem 3(a–b); Final Problem 9(a) (rank and left-nullspace dimension); Final Problem 1(b) (rank); Final Problem 6(c) (rank bound, dimension-count component only) |
| S3. Row-space basis from R; weights read at pivot columns; C(A) ≠ C(R) (Task 3) | No direct item. The row space is never requested in the four papers. Constituents: R and rank (Final Problem 1(b); Quiz 1 Problems 1(a), 2(c)); relation between A and R through E (Quiz 1 Problem 1(b)); column-space description (Quiz 1 Problem 2(b); Final Problem 3(b)) |
| S4. Left-nullspace basis from [A I]→[R E]; meaning; solvability condition (Task 4) | No direct item. Constituents: tracking elimination in a matrix (Quiz 1 Problem 1(b)); decide membership in C(A) (Quiz 1 Problems 4(a), 4(b)); only the dimension of N(Aᵀ) (Final Problem 9(a)) |
| S5. Construct a matrix from prescribed column space and nullspace; impossibility by counting (Task 5) | No direct item. Constituents: reverse reconstruction (Quiz 1 Problems 1(a), 1(b); Final Problems 3(a), 3(c)); dimension counting (Quiz 1 Problem 3) |

**The course's own link.** The course links only Final Problem 1. It covers S1 (part (c)) plus R, rank and the complete solution, which are prior knowledge. It does not touch S2–S5.

**Caution on the key.** The Final key's nullspace vector in Problem 1(c)–(d) is invalid. I confirmed this by multiplying it against the original matrix, as the reading note suggests. That part of the key should not be used as a benchmark.

## 2. Demand per skill

- **S1.**
  - Computation is routine and matches Quiz 1 Problem 2(a).
  - Justification goes beyond the exams. The task requires proofs of independence and spanning at the free coordinates. The MIT items ask only for the special solutions and a verbal description.
  - A second basis justified without solving a system, and the reverse coordinate question, are additions. The exams have no counterpart.
- **S2.** This is routine counting, as in Quiz 1 Problem 3(a–b) and Final Problem 9(a). The task is broader because it covers all four spaces, a reverse rank question, the invertible case and a sum check. It lacks the MIT solution-count classification.
- **S3.**
  - Computing R is routine.
  - Writing a row as a combination of the R-rows with weights read at the pivot columns is a simple fact, once seen.
  - The existence question for the parameter t is a small reverse question.
  - The task asks for a justification that the row space is preserved. No MIT item asks this.
- **S4.**
  - Computing E (four row operations, with fractions) is comparable to Quiz 1 Problem 1(b), where the steps are given.
  - Reading the kernel row, proving completeness, and proving both directions of the solvability condition with a counterexample are justification and proof. Quiz 1 Problem 4(a) asks only for a verbal explanation. Quiz 1 Problem 4(b) asks for a specific decision with an explicit witness.
- **S5.** The construction is a reverse question with numeric data, and the dimension argument is short. It resembles the reverse items Quiz 1 Problem 1(a) and Final Problem 3(a), but with the roles of column space and nullspace combined.

## 3. Steps, workload and comparison rows

Of the 19 scoring steps, 5 belong to S1, 6 to S2, 4 to S3 and 4 to S4. The time estimates below are mine and uncertain at the level of single steps.

| SkillPilot item | Rationale | Estimate |
|---|---|---|
| Task 1 | U (2 operations), 2 special solutions, 2 written proofs, second basis with argument, (c,d) and coordinates, check | 12–17 min |
| Task 2 | Name the spaces, ambient spaces, 4 dimensions and sums, column basis, M, invertible case | 6–10 min |
| Task 3 | R, basis and argument, weights, t-analysis, column comparison | 10–16 min |
| Task 4 | E (4 operations), row check, kernel row and completeness, y-relation, naming, two-direction condition, counterexample, coefficient 6 | 17–26 min |
| Task 5 | Construction, two checks, dimension argument, 4×3 count | 9–15 min |
| **Sum** | | **54–84 min** |

**MIT scale (proportional estimates, not official timings).**
- A whole quiz is 60 min for 100 points.
- The Final is 180 min, with 11–12 points (≈19.8–21.6 min) per problem.
- Quiz 1's related items add up to 54 min: Problems 1(a) 8.4, 1(b) 6, 2(a) 9.6, 2(b) 6, 3(a–b) group 9.6, 4(a) 6 and 4(b) 8.4. With 2(c) at 6 min, the quiz totals 60.
- Part-level timing inside the Final problems is unknown.

| SkillPilot item | MIT subpart (points, ≈ min) | Common operation | Differences (help, reasoning, transfer, scale) |
|---|---|---|---|
| Task 1 basis | Quiz 1 Problem 2(a) (16, 9.6) | Eliminate, find special solutions | The task adds proofs, a second basis and reverse coordinates. Neither paper gives hints. |
| Task 1 basis | Final Problem 1(c) (inside the 12-point, 21.6-min Problem 1) | Nullspace basis from R | Same computation. The task adds the proofs. |
| Task 1 reverse | Quiz 1 Problem 1(a) (14, 8.4) | Reverse from nullspace data | The MIT item is a full reconstruction. The task's reverse step is shorter. |
| Task 2 | Quiz 1 Problem 3(a–b) (16 group, 9.6) | Rank gives dimensions | The task is broader. MIT adds solution-count classification. |
| Task 2 | Final Problem 9(a) (inside the 11-point, 19.8-min Problem 9) | Rank and m−r | MIT must build the matrix first. The task gives it. |
| Task 3 R and weights | Quiz 1 Problem 1(b) (10, 6) | Relate A and R through row operations | MIT gives the steps and asks for the matrix and a reconstruction. The task asks to read weights at the pivot columns. |
| Task 3 C(A) vs C(R) | Quiz 1 Problem 2(b) (10, 6) | Describe a column space | The task compares two spaces with a witness column. |
| Task 4 E | Quiz 1 Problem 1(b) (10, 6) | Build and use E | The task derives its own steps, with fractions. |
| Task 4 condition | Quiz 1 Problems 4(a) (10, 6), 4(b) (14, 8.4) | Solvability and membership | MIT is a verbal explanation plus one decision. The task is a general derivation with both directions. |
| Task 5 | Quiz 1 Problem 1(a), Final Problem 3(a) (Problem 3: 11 pts, 19.8 min whole) | Reconstruct from structural data | The task is numeric. The Final item is symbolic. |
| Task 5 impossibility | Quiz 1 Problem 3(a–b) | Dimension count | Comparable. |

The task's 54–84 min matches or exceeds a whole 60-min quiz. A quiz spans several topics, though, and this task is confined to one chapter. The task is untimed, so I do not call the load clearly unfair.

## 4. Judgement per skill

- **S1: above.** Computation is comparable. The justification and reverse components exceed anything the exams ask.
- **S2: comparable.** The exams use this at step level and the task is the same routine, slightly broader.
- **S3: not directly benchmarkable.** No exam item asks for a row space, so I do not confirm a level from a direct item. On the constituents, R-computation is at exam level and the justification demand is higher. Nothing indicates the skill is below the exams.
- **S4: not directly benchmarkable.** The same limitation applies. The constituents (E tracking, solvability decision) are at or below the task's demand. The proofs the task asks for (completeness, both directions) go beyond the exams' verbal explanation and decision.
- **S5: comparable to slightly above.** Reverse reconstruction is exam-level. Combining the two subspaces is a modest step up. No direct item exists.

## 5. Connecting-block check

The task integrates goals 1–4 through one matrix. U feeds R, R feeds E, E gives y, y gives the solvability condition, and C(A) is contrasted with C(R). That integration is genuine.

Several parts are close replays of taught examples with new numbers:
- The second basis mirrors the teaching example for goal 1 (p, q to p+2q, p−q).
- The t-question mirrors the row-space example.
- The sufficiency argument mirrors the left-nullspace text.
- The Task 5 construction mirrors the 2×3 example in the four-subspaces goal.

Transfer is therefore moderate. The "Messgerät" frame adds little. Direct exam evidence exists only for S1, S2 and the constituent skills. The levels claimed for S3–S5 are inferred benchmarks, not direct item comparisons.

## Findings

- **note** · general · No exam problem asks for a row-space basis, a left-nullspace basis or the proved solvability condition, or for building a matrix from prescribed column space and nullspace. The course's only link (Final Problem 1) covers goal 1 plus R, rank and the complete solution. The key's nullspace vector there is also invalid. So the level of S3–S5 is judged only by constituent demands, and I withhold direct confirmation for those skills. · Reason for the label: This limits the benchmark and is not a defect in the task. No skill is shown to be below the exam level.
- **note** · general · The justification demands exceed the exams: proofs at the free coordinates, a basis argument without solving a system, and a two-direction condition. The routine computation is at exam level. · Reason for the label: This is an observation about demand, not an error.
- **note** · general · The estimated workload is 54–84 min of written work for about 19 scoring steps, which matches or exceeds a whole 60-min quiz. It is confined to one chapter and untimed, so I do not call it clearly unfair. · Reason for the label: The estimate is uncertain. The standard's "clearly unfair" threshold is not met, so L is not warranted.
- **note** · general · Several parts replay taught examples (second basis, t-question, sufficiency argument, construction), so novelty is limited even though the integration across goals is real. · Reason for the label: This is a wish about transfer. The task still integrates the goals and its proofs exceed the exams.
- **note** · scoring (five indispensable performances; pass mark 17) · Each performance has a 16.75 ceiling, so omitting any one fails the task. Only 3 points of slack remain, and small errors cost up to 0.5 each. One missing argument can also cut a large block: omitting the completeness argument drops `left-basis` from 3.75 to 0.5. This is stricter than the leniency of the MIT rubrics, for example in Quiz 2 Problem 1. · Reason for the label: The caps are consistent and documented, so this is about the distribution of points and not a mathematical or grading error.
- **note** · step `row-same` · The 0.25 points bundle two demands (row space preserved, and the triple sets differ with a column as witness) and need both. The cap in the indispensable performance concerns only the first. · Reason for the label: This is a point-distribution matter. The rule is stated ("beide Begründungen"), and a student with only one part loses 0.25 without a wrong result.
- **listed (E)** · task item 3, parameter t · "gib jeweils eine solche Kombination an" implies several t-values, but only one value of t exists. The weight on the always-zero third measurement is arbitrary, so the combination is not unique. · Reason for the label: The step `row-backward` states that the null-row weight is arbitrary and accepts a complete coefficient comparison. A careful learner or grader is not misled.
- **listed (E)** · step `left-basis` · "Sie ersetzt nicht das Ablesen" is cryptic. It is unclear whether a script that solves Aᵀy=0 directly earns 3.75 or the 0.5 for "a justified kernel direction by another route". · Reason for the label: The task explicitly demands reading from one's own E, and the scoring rule on prescribed routes supports the 0.5 reading. A careful grader can resolve this without a wrong result.

**Overall level: above**

Verdict: confirmed

