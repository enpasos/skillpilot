# Level comparison · Kleinste Quadrate

| | |
|---|---|
| Block | Kleinste Quadrate (`454f042d-d860-5ce6-bce2-c7883585301e`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:110ee165d554fe86a39deae4708a6eb9fdda649934b4a1011ceb411d039fdf11` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

## 1. Skills and mapped exam problems

| # | Skill examined by the task | Closest exam problems |
|---|---|---|
| S1 | Show that a 4×2 system is inconsistent, solve the normal equations, and find p and e | Quiz 1, Problem 4(a)–(b) (solvability and column-space membership). Quiz 2, Problem 2(a). Final, Problem 2(a)–(b). |
| S2 | Prove for arbitrary x that x̂ minimises ‖Ax−b‖², then give the minimum value and the equality case | No exam problem asks for this proof. Quiz 2, Problem 2(a) takes "p is the nearest vector in C(A)" as given. As proof-writing steps, the exams use Quiz 3, Problem 1(a), Quiz 3, Problem 2(c) (quadratic-form manipulation) and Final, Problem 8(a)–(b). |
| S3 | Add a dependent column, then find the unchanged p and the full solution family | Quiz 2, Problem 2(a), last clause only (what goes wrong). Final, Problem 1(d) and Quiz 1, Problem 2(a) for particular-plus-nullspace solution sets. |
| S4 | Fit a line to four points and give heights and errors | Final, Problem 2(a)–(b). Quiz 2, Problem 2(a). |
| S5 | Check Σe=0 and Σt·e=0 numerically, interpret them geometrically, and name the projection in R⁴ | Quiz 2, Problem 2(a) (vectors perpendicular to the error). Quiz 2, Problem 1(a)–(b) and Problem 2(c) (projection geometry). |
| S6 | Reverse problem: from two predictions of the fitted line, find all data vectors with free parameters, and justify both inclusions | Final, Problem 2(c) is the only comparator. |

The two links the course gives, Exam 2 Problem 2(a) and the Final, Problem 2, are correct and relevant. They do not cover S2 or S6 beyond Final, Problem 2(c), and the task also reaches Quiz 1, Problem 4.

## 2. Demand per skill

- **S1 (routine).** The task uses small integer entries and a 2×2 normal system. Final, Problem 2(b) is the same routine on three points. Quiz 1, Problem 4(b) requires elimination with a witness. The task's contradiction argument from equations 2 and 4 is of the same size.
- **S2 (proof, with a reverse-style question).** The task needs the decomposition, the orthogonality justification, Pythagoras (or the projection theorem with both of its premises), the minimum value and the equality case. No exam item demands this. Quiz 3, Problem 1(a) and Final, Problem 8 are proofs of similar length, but about other content. The demand is above the exam's use of least squares.
- **S3 (transfer).** The task needs p unchanged, the nullspace direction and the full family. Quiz 2, Problem 2(a) only asks what goes wrong, and its key conflates uniqueness of p with uniqueness of x. The task is more precise and more demanding than that item. Final, Problem 1(d) is comparable for the family step.
- **S4 (routine).** Four points and a plain line are slightly more arithmetic than Final, Problem 2(a)–(b). The task has no non-linear basis column, so it needs less modelling transfer than that problem.
- **S5 (computation plus interpretation).** The task is numeric and geometric. Quiz 2, Problem 2(a) is verbal only, so the task is comparable to slightly above.
- **S6 (reverse question).** The learner must first recover the line from two predictions, then evaluate it at the four times. After that the learner needs a particular solution plus a two-parameter nullspace of Aᵀ, with a proof in both directions. Final, Problem 2(c) is a reverse question inside an 11-point problem, with its sub-mark and time not separately given. The task's version has more steps, more free parameters and an explicit two-sided proof, so it is above.

## 3. Steps and workload

I count about 12 steps in Part 1 and about 15 in Part 2, roughly 27 in all. The estimate for a well-prepared student, with uncertainty at each step:

| Item | Range |
|---|---|
| S1 (unsolvability, normal equations, p, e) | 5–8 min |
| S2 (proof, minimum, equality case) | 8–15 min |
| S3 (dependent column) | 4–8 min |
| S4 (line fit, heights, errors) | 6–10 min |
| S5 (checks, interpretation, picture) | 4–8 min |
| S6 (reverse question) | 10–18 min |
| **Total** | **37–67 min** |

For comparison:
- Final, Problem 2 carries 11 points, about 19.8 min proportionally for the whole problem. The paper gives no split among its parts.
- Quiz 2, Problem 2(a)–(c) carries a combined 30 points on the question paper, about 18 min. The key's 34 is not used here.
- Quiz 1, Problem 4 carries 24 points, about 14.4 min.

The task has the weight of one Final problem (11 points) but covers more than one problem's content. Its lower bound roughly equals the two closest comparators added together (Quiz 2 Problem 2 plus Final Problem 2, about 37.8 min). Its upper bound is about 1.8 times that. The task states no time limit. I regard the workload as heavy but not clearly unfair.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| S1 | comparable | Matches Final, Problem 2(b) and Quiz 1, Problem 4. |
| S2 | above | No exam asks for it, and the full proof, minimum and equality case exceed the exam's use of the topic. |
| S3 | above | Requires the explicit family, which Quiz 2, Problem 2(a) does not. |
| S4 | comparable | Same routine as Final, Problem 2(a)–(b), with slightly more arithmetic and less modelling transfer. |
| S5 | comparable | Numeric and geometric, with Quiz 2, Problem 2(a) as the nearest comparator. |
| S6 | above | More steps and a two-sided proof beyond Final, Problem 2(c). |

No skill is below the exam level.

## 5. Connecting-block check

The task is a single-topic closing task, not evidently a part exam. It does reuse nullspace, column space, orthogonality and elimination, but in a familiar least-squares setting. Only S6 is new-situation transfer. The proof skill S2 has no direct exam item, so its benchmark is inferred from proof steps elsewhere, and I make no integration claim for it.

## Findings

- **note** · general · Workload of about 37–67 min is roughly 2–3.5 times one Final problem of the same 11-point weight, and up to about 1.8 times the two closest comparators combined. It is heavy but not clearly unfair, since no time limit is set · Reason for the label: a wish about time, not an error or a clearly unfair load, so not L.
- **note** · steps `ls-split` and `ls-inequality` · The optimality proof has no direct exam counterpart, so its level is inferred from proof steps in Quiz 3 and Final, Problem 8. It sits above the exams' use of the topic · Reason for the label: a remark on demand, not a defect.
- **note** · step `ls-dependent` · The rubric correctly separates the uniqueness of p from the non-uniqueness of the weights, which the Quiz 2, Problem 2(a) key conflates. The task is therefore stricter than that key · Reason for the label: this is a demand remark and the rubric is correct.
- **note** · step `fit-backward` · The correct family itself earns only 0.25. The 2.25-point justification is capped at 0.75 in total if one direction is missing. A correct answer without the converse therefore ends at 8.75 and fails · Reason for the label: this is a distribution of points. The task explicitly asks for both directions, so it is not C or D.
- **note** · step `fit-sums` · 2.75 points go to two four-term sums and their interpretations, nearly as much as the reverse question (3 points), which is far more demanding · Reason for the label: a wish about the distribution of points, not an error.

Overall level: above

Verdict: confirmed

