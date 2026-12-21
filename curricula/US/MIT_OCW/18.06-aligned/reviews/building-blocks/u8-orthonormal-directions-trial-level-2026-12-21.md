# Level comparison · Orthonormale Richtungen

| | |
|---|---|
| Block | Orthonormale Richtungen (`45b97b20-336d-5408-9eac-12f3017d9a6b`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:a4c033ec5b4fff11c57be61b5ed4f3daefd94e17374a6f03f0972e8b554a6f59` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

## 1. Skills and exam mapping

I re-derived every number in the task, the model solution and the rubric arithmetic. Part 1, the heights and residual family in Part 3, and the step sums (3.75 + 6.25 = 10) are correct. The three ceilings of 7.75 are correct, and so are the rubric example (7.75) and the group cap (1 of 3.25). I found no mathematical error.

| SkillPilot skill (task item) | Closest MIT items | Common operation | Differences |
|---|---|---|---|
| S1. Complete a partial matrix to an orthogonal one, solve Qx=b by transposing, prove length preservation, read one coordinate from one dot product, show Q₂ᵀQ₂=I and that Q₂Q₂ᵀ≠I (item 1) | Quiz 3 P1(a) (course-linked); Quiz 2 P2(b); Quiz 3 P3(c), second step; Quiz 2 P3(c); Final P6(a); Final P6(c) | Use QᵀQ=I and orthonormal or orthogonal vectors | No exam item asks for Qx=b by Qᵀ, for a coordinate by one dot product, or for completion of a third column. Quiz 3 P3(c) and Quiz 2 P3(c) only find orthonormal or orthogonal vectors by inspection. The task's proofs are the taught ones. The exam items are symbolic and general-size. |
| S2. Least squares with orthogonal columns after shifting time, orthonormalisation, p from two dot products, P=Σqqᵀ, P²=P, first column of P (item 2) | Quiz 2 P2(c) (course-linked); Quiz 2 P2(b); Quiz 2 P1(a); Final P2(b) | Projection or fit with orthonormal columns; projection matrix | The exams give no shifting trick and no numeric orthonormalisation. Quiz 2 P2(c) is a symbolic one-line formula. The task is numeric, adds the matrix form, P², a column of P and a consistency check. |
| S3. Reverse problem: recover all data vectors and all fitted-height vectors from the slope and the norm of the fit, with proof in both directions (item 3) | Final P2(c) | Characterise data that produce a prescribed best fit | Final P2(c) fixes one target fit and asks for a one-parameter description. The task fixes only two constraints, gives two cases and a two-parameter family, and asks for a complete proof. |

The course links are valid. Quiz 3 P1(a) matches only the "orthogonality from QᵀQ=I" part of S1. The closer comparators for S2 and S3 are not linked.

## 2. Demand per skill

- **S1.** The work is mostly routine computation. It adds a small amount of reasoning: the two sign solutions and the rank argument. The justifications (length preservation, why Q₂Q₂ᵀ≠I) are close to word-for-word in the teaching text. Quiz 3 P1(a) needs a new symbolic expansion. Final P6(c) needs a general-size argument. The task is therefore less transfer-heavy on proof, but it has more computation.
- **S2.** The task is mostly routine computation plus short proofs (P²=P). It follows the taught example almost exactly: same shift trick, same ‖p‖ and Pe₁ pattern, new data. Final P2(b) is a coupled solve. The decoupled fit here is no harder. Quiz 2 P2(c) is shorter. The extra work is the volume of numeric steps, with √26 and denominators of 52.
- **S3.** This is a reverse question with justification. It is the only part that is not a taught pattern. The teaching text only hints at it ("additions orthogonal to every column change nothing"). It is clearly more demanding than Final P2(c).

## 3. Steps and workload

I count about 13 independent steps in item 1, 15 in item 2 and 9 in item 3, so roughly 35–40 in total. My estimates for a well-prepared student writing by hand, with a range per item:

| Item | What dominates the time | Range |
|---|---|---|
| 1 | Completion by elimination, three dot products, short proofs | 13–25 min |
| 2 | Two coefficients, normalisation, p, P, column with /52 | 16–29 min |
| 3 | Norm equation, residual system, two-way justification | 12–24 min |
| Total | | about 41–78 min, likely around 55–65 |

The task has no time limit.

The MIT comparators, on paper marks:

| MIT item or group | Marks | Proportional minutes |
|---|---|---|
| Quiz 2 P2(a–c) | 30 | 18 |
| Quiz 3 P1(a–d) | 40 | 24 |
| Final P2 (whole problem) | 11 | 19.8 |
| Quiz 2 P1(a–c) | 30 | 18 |

Quiz 3 P1(a–d) includes eigenvalue parts that are not part of this task. The three closest comparators sum to 18 + 24 + 19.8 = 61.8 min, but they are not like-for-like.

The task is therefore about one quiz in length and about 3× the proportional time of any single comparable problem. The same skills sit at roughly 18–24 minutes each in the exams. Because the task covers three skills, I judge the workload fair, though heavy.

## 4. Judgement

- **S1: comparable.** It is slightly below Quiz 3 P1(a) on proof novelty, but it has more steps and checks. No exam item examines completion or Qᵀ-solving directly. I judge those by their use as steps in the quizzes.
- **S2: comparable, with the projection-matrix work above.** It is above Quiz 2 P2(c) in written and numeric demand, and equal to or slightly below Final P2(b) for the fit itself.
- **S3: above.** It exceeds Final P2(c) in depth and in the number of cases.
- **Overall: comparable.** Nothing is clearly below the exam level.

## 5. Connecting block

This is the closing task of a single block (20 of 38), not a part exam. It does integrate prior topics. Part 3 combines least-squares, nullspace and orthogonality, and norm identities. Supported by direct exam items: S2 (Quiz 2 P2(c), Final P2(b)) and S3 (Final P2(c)). Not directly supported by any exam item:

- the shifting trick
- completing a third orthonormal column
- extracting Pe₁

For those I rely on their use as steps in the quizzes and withhold a direct confirmation.

## Findings
- **note** · general · The course links name only Quiz 2 P2(c) and Quiz 3 P1(a). Quiz 3 P1(a) matches only the orthogonality-type reasoning. The closer comparators Quiz 2 P2(b), Final P2(b), Final P2(c) and Final P6(c) are not linked. · Reason for the label: this affects traceability, not a learner's or grader's result, so it is not an error.
- **note** · step `onp-column` (and `onp-weights`) · The column of P carries 2.75 of 10 points and, together with the pass mark of 8 and the three 7.75 ceilings, is indispensable. The decoupled fit itself earns only 0.25. The weighting is lopsided relative to difficulty. · Reason for the label: points exist for every asked result, so this is a distribution wish rather than D.
- **note** · task items 1 and 2 · They mostly reproduce taught worked examples with new numbers, so transfer is low compared with the symbolic settings of Quiz 2 P2(c) and Quiz 3 P1(a). Item 3 supplies the real transfer. · Reason for the label: the skills stay at exam level overall, so this is not L.
- **note** · general · No exam item examines the shifting trick, completion of an orthonormal column or the extraction Pe₁ directly. These skills are compared only through their use as steps. · Reason for the label: this is a limitation of the evidence, not a flaw in the task.
- **note** · general · Workload is about 35–40 steps and about 40–80 minutes (likely 55–65). That is about one quiz paper, versus 18–24 proportional minutes for the closest individual MIT problems. The task has no time limit and covers three skills. · Reason for the label: it is heavy but not clearly unfair, so it is not L.
- **listed (E)** · task items 1 and 2 · The letters a, b and c are Q entries in item 1 but the data vector b and the line coefficient c in item 2. · Reason for the label: the sections are separate and the model solution is unambiguous, so no careful learner or grader reaches a wrong result.

Overall level: comparable

Verdict: confirmed

