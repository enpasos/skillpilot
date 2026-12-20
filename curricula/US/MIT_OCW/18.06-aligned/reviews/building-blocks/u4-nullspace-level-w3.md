# Level comparison · Lösbarkeit und der Nullraum

| | |
|---|---|
| Block | Lösbarkeit und der Nullraum (`3f9769b8-a382-5d4b-a7ff-19ac4915adf0`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:02b585abed5b3e50056e769cadf70f1300476c38ccc2f6c9c9ded533d036f8f4` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), together with the items of the previous level comparison and the block's lines of the fix log, round 2, and asked for skills, demand, steps and workload per exam problem, whether each previous item is resolved or declined with a reason that holds, findings decided one by one with a reason (blocking for categories A to D, for a skill clearly below the exam level or an unfair workload, and for an E or F item that would lead to a wrong result; listed for other E and F items; note for the rest), an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapped exam problems

| Skill in the task | Exam problems that examine it |
|---|---|
| **S1** Decide solvability via C(A): derive a condition on b, parameter t, closure of C(A), a column that adds nothing | Quiz 1, Problem 4(a) and 4(b) (the course's link); Quiz 1, Problem 2(b); Quiz 1, Problem 3(b); Final, Problem 1(d); Final, Problem 3(b) |
| **S2** Find N(B) via a column relation and elimination, describe it, name its ambient spaces | Quiz 1, Problem 2(a); Quiz 1, Problem 3(b); Final, Problem 1(c); Final, Problem 9(b); Quiz 2, Problem 1(b) |
| **S3** Prove that N(M) is a subspace for any M | No exam problem asks this exact proof. Final, Problem 8(b) tests the subspace requirements for a family of matrices, so I use it as the nearest level. |
| **S4** Solutions of Bx = b≠0 do not form a subspace | No exam problem examines this. Quiz 1, Problem 1(a) and Final, Problem 1(d) use the structure "particular solution + nullspace" as a step. |
| **S5** Reverse and constructive questions: x → b, k with a vector in N(B), a matrix with a prescribed nullspace | Quiz 1, Problem 1(a) and 1(b) (rebuild R, A, b from a complete solution); Final, Problem 3(a) and 3(c) (rebuild A from data) |

The course links only Quiz 1, Problem 4, which covers S1 alone.

I checked the mathematics of the task and solution:
- The condition b₃ = b₁ − b₂, both directions, and the weights 7/5 and −1/5 are correct.
- t = 1, N(B) = span(2, −1, −1), the second solution (2, −1, 0) and k = −2 are correct.
- The matrix [[5, −2], [10, −4]] is a valid answer for the last item.
- The rubric points add up to 5 + 7 = 12.

## 2. Demand

- **S1.** The task has three layers.
  - It asks for a symbolic necessary and sufficient condition with both directions proved, which is general reasoning.
  - It finds t by solving the system with a parameter.
  - It proves closure of C(A) under combinations.
  - Quiz 1, Problem 4 asks for a verbal explanation and a numeric test of one given b. That is routine plus a short justification.
- **S2.**
  - The task works with a 2×3 matrix with one free variable, which is routine computation.
  - It adds checking, naming the ambient spaces, and justifying that the whole line is the nullspace.
  - The exams use 3×4 matrices with two free variables, with or without justification.
- **S3.** The proof is general and routine. Final, Problem 8(b) is similar in kind.
- **S4.** This is a short transfer item: one second solution and one non-closure argument.
- **S5.** The reverse items are short and conceptual. Quiz 1, Problem 1 is computationally heavier, but it is a single item.

## 3. Steps and workload

- **Part 1.** Roughly 14 steps: condition, two directions, unreachable b, x → b with justification, weights, t, linear combination, closure, third column. I estimate about 15–18 minutes.
- **Part 2.** Roughly 12 steps: relation and check, elimination, description, spaces, subspace proof, second solution and non-closure, k, constructed matrix. I estimate about 15–20 minutes.
- **Total.** About 35–40 minutes, with no time limit.

Pro rata for a quiz (100 points in 60 minutes):

| Mapped problem | Points | Pro rata time |
|---|---|---|
| Quiz 1, Problem 4 | 24 | about 14 min |
| Quiz 1, Problem 2(a) and (b) | 26 | about 16 min |
| Quiz 1, Problem 1 | 24 | about 14 min |

The task bundles roughly the demand of these three problems plus a subspace proof, so it is about 60–70 quiz points, or 36–42 minutes. That is a fair workload.

## 4. Judgement

- **S1:** above the exam level. The symbolic two-sided derivation, the parameter and the closure all exceed the exams' numeric test plus verbal explanation.
- **S2:** comparable. The matrix is smaller than in the exams, but the task adds a relation-based start, a check, and a justification of completeness.
- **S3:** comparable. It is the textbook proof, and Final, Problem 8(b) is of the same kind.
- **S4:** no exam problem examines it. Judged by the step level in Quiz 1, Problem 1(a) and Final, Problem 1(d), it is lighter, but it carries only 0.25 points.
- **S5:** comparable. The items are individually shorter than Quiz 1, Problem 1, but there are several of them.

Overall the task is comparable to the exams, with S1 higher. No skill is clearly below the exam level.

## 5. Earlier item E1

The task text now carries the grading principle's sentences word for word: the 0.5-point cap "nur in dem Schritt, in dem er entsteht", and carry-forward "sofern der Fehler die weitere Arbeit nicht wesentlich vereinfacht". The phrases "genau einmal" and "Folgefehler kosten keine weiteren Punkte" are gone. The sentence on a maintained conceptual error reads the same in the task and in the solution, as the fix log's general notes say. E1 is therefore resolved.

## Earlier items
- **resolved** · general (task rule block vs. grading principle) · The task text now repeats the principle word for word, including "nur in dem Schritt, in dem er entsteht" and the proviso on follow-on steps. "Genau einmal" and the unconditional promise about follow-on errors are gone, and the conceptual-error sentence is identical in task and solution.

## Findings
- **listed (E)** · task item 2 vs. step `nullspace-line` · The task requires N(B) "durch Elimination", but the rubric says all equivalent elimination or substitution routes count. This is a mild conflict with the principle clause on routes the task names explicitly. · Reason for the label: substitution is elimination in essence and the rubric is the more specific rule. A careful grader follows the rubric, and a learner is not misled, so no wrong result follows.
- **listed (E)** · step `nullspace-vector` · The task asks for the vector "aus einer Beziehung zwischen den Spalten", and the rubric ties the point to the relation 2c₁ − c₂ − c₃ = 0. It does not say whether a correct, checked vector found by elimination or guessing earns the point. · Reason for the label: the vector and the check carry the content. At worst 0.5 points are at stake and the fundamental skill is shown, so no learner or grader is led to a wrong result.
- **listed (E)** · step `nullspace-line` · The rubric gives 0.5 + 0.5 for "explaining the free variable" and "showing the whole line is admissible", which the task does not request in so many words. · Reason for the label: the task says "Bestimme ganz N(B)", and a normal script ("x₃ frei, N(B) = alle Vielfachen von (−2, 1, 1)", plus a check) satisfies both sub-points. The rubric names the sufficient evidence, so a correct script is not marked down.
- **listed (E)** · step `nullspace-proof` · The rubric calls the single equation for a general combination "gleichwertig" but does not say how the 1 + 1 + 0.5 points are then split. · Reason for the label: any reasonable split gives the same total for a complete argument, so no wrong result follows.
- **note** · general · The pass mark of 10 of 12 (83%) combined with four steps of 2.75 points means one missed major part (for example the subspace proof or the sufficiency direction) fails the task. This is stricter than anything stated for the exams, but there is no time limit, so the workload stays fair. · Reason for the label: this is a wish about the distribution of points, not an error.
- **note** · general (course links) · Only Quiz 1, Problem 4 is linked, which covers solvability. The nullspace skills correspond to Quiz 1, Problem 2(a) and Final, Problem 1(c). The subspace proof corresponds to Final, Problem 8(b). · Reason for the label: this concerns the link list, not the task's correctness or level.
- **note** · step `nullspace-shifted` · The task asks only for a second solution and a non-closure argument, not for the complete solution x_p + N(B), which Quiz 1, Problem 1(a) and Final, Problem 1(d) demand in full. · Reason for the label: the item is lighter than the exams' use of the same structure, but it carries 0.25 points and the nullspace is already found. It is a wish about demand, not a clear shortfall.
- **note** · task item 2 (N(B)) · The elimination is on a 2×3 matrix with one free variable, smaller than the 3×4 matrices of Quiz 1, Problem 2(a) and Final, Problem 1(c). The added justification offsets this. · Reason for the label: this is a remark on demand, not a clear shortfall.

Overall level: comparable

Verdict: confirmed
