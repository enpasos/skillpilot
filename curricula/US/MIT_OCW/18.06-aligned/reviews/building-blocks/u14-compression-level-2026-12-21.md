# Level comparison · Kompression in einer guten Basis

| | |
|---|---|
| Block | Kompression in einer guten Basis (`d04f4760-2510-5e42-93e8-0ee7d2b46147`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:0dcb59b455d8fb13a06ddc598d3d93765d196194f2d186f7f4bf9c7c39fe7667` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review: closing task "Kompression in einer guten Basis" (Linear Algebra, SkillPilot)

## Checks done first

I recomputed all numbers of the task and the model solution and found no error:
- Orthogonality of the four basis vectors in Part 1.
- All coefficients, piece lengths and the six pair errors in Part 1.
- The solve of F c = y in Part 2.
- The three pieces and the three single-coefficient errors.
- The plane projection and its error.
- The cross term.
- The probe value.

The scoring steps sum to 10. The three worked "missing performance" examples each give 7.75. The three indispensable-performance ceilings (7.75) are consistent with the step weights. I found no divergence between editions, since only the German text is supplied.

## 1. Skills and mapped exam problems

The course links no exam problems to this block. I searched all four papers. No MIT item asks which basis coefficients to keep or how to compare reconstructions by squared error. The task's skills therefore map only to constituent skills.

| Skill in the task | Closest MIT comparators |
|---|---|
| A. Coefficients in an orthogonal (unnormalised) basis and piece lengths (Task 1) | Quiz 2, Problem 2(c); Quiz 3, Problem 3(a) (expanding a vector in eigenvectors); Final, Problem 6(a) |
| B. Coefficients in a non-orthogonal basis by solving a 3×3 system (Task 2) | Quiz 1, Problem 4(b); Final, Problem 3(a),(c); Final, Problem 4(b) |
| C. Choosing the optimal kept set by comparing errors, with error = dropped pieces only if orthogonal (Tasks 1–2) | No direct item. Conceptual neighbours: Quiz 2, Problem 2(a); Final, Problem 2(c) |
| D. Nearest vector in a plane and its error; reconstruction versus projection (Tasks 1–2) | Quiz 2, Problem 2(a),(c); Final, Problem 2(b) |
| E. Reverse construction (probe value) | Final, Problem 2(c); Quiz 1, Problem 1(b) (both only loosely) |
| F. Justification: iff condition for additive lengths, and explanation of the observed errors (Task 3) | Quiz 3, Problem 1(a); Final, Problem 8(a),(b); Quiz 2, Problem 2(a) |

## 2. Demand per skill

| SkillPilot item | MIT subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| Task 1, coefficients and lengths | Quiz 2, 2(c) (group 2(a–c): 30 marks, about 18 min) | Coefficients by inner products against orthogonal vectors | The task is numeric with four unnormalised vectors and no given formula. MIT is symbolic and orthonormal, so the task has more arithmetic and the same concept. Routine. |
| Task 1, selection | None direct | Comparing several reconstructions by squared error | New to the exams, and structured. Mostly arithmetic plus a rule. |
| Task 1, closest vector | Quiz 2, 2(a) (same group); Final, 2(b) (11 marks, about 19.8 min) | Nearest vector, residual orthogonal to the span | The task asks for a short verification of a given candidate. Final 2(b) requires computing the fit. |
| Task 2, coefficients | Quiz 1, 4(b) (14 marks, about 8.4 min) | Solve a linear system by elimination | Comparable single routine step. Final 3(a),(c) is symbolic and structural. |
| Task 2, pair and plane projection | Final, 2(b) | Projection and error in a non-orthogonal span | The plane can be found by inspection, and the rubric allows this. Normal equations are not forced. Comparable to slightly easier. Transfer is moderate. |
| Task 2, single coefficient and cross term | Quiz 3, 1(a) (expansion of a square; Problem 1 is a 40-mark group, about 24 min) | Expanding a squared norm | Justification is guided: the task names the comparison. |
| Probe | Final, 2(c) | Reverse choice of data | The probe is solvable by trial and check. Final 2(c) needs structural insight. Slightly lighter, and it carries only 0.25 marks. |
| Task 3 | Quiz 3, 1(a); Final, 8(a),(b) | Short proof or explanation | The necessity direction (a = b = 1) is brief. Comparable in size to those items. |

**Taught proximity.** The teaching text already contains the same constellation:
- an orthogonal basis in R⁴ with two coefficients kept;
- the "length, not size of coefficient" warning;
- a non-orthogonal example with a cross term, including a three-vector example in R³;
- the comparison with the projection.

The task is therefore close to a replay with new numbers. The new elements are the probe and the iff condition.

## 3. Steps and workload

I count about 17–20 independent steps (exact counts are uncertain).

| Item | Estimated minutes |
|---|---|
| Task 1: 4 inner products, 4 lengths, six pair errors, two reconstructed rows, orthogonality check | 10–15 |
| Task 2: solve system, three pieces and lengths | 6–9 |
| Task 2: pair choice, magnitude-rule row, plane projection and error | 6–10 |
| Task 2: single choice (three errors), cross-term explanation | 6–10 |
| Task 2: probe | 5–10 |
| Task 3: iff proof, explanation of earlier errors, advantages | 8–15 |
| **Sum** | **41–69** |

Proportional MIT scale (estimates only):
- Quiz 2 as a whole is 60 min.
- Quiz 2, Problem 2(a–c) is 30 marks, about 18 min (the key shows 34).
- Each Final problem listed here is 11–12 marks, about 20–22 min.
- Quiz 1, Problem 4(b) is about 8.4 min.

The task is therefore about two to three Final problems, or one full quiz. That is heavy for one block, but there is no time limit. Point scales are not converted.

## 4. Judgement per skill

- **A (orthogonal coefficients):** comparable. It is routine, with more arithmetic.
- **B (non-orthogonal coefficients):** comparable.
- **C (selection by error):** no exam comparator. Judged by its constituent steps, which are routine plus explanation. Comparable, and not demonstrably below.
- **D (nearest vector):** comparable. The plane shortcut makes it slightly lighter.
- **E (probe):** comparable to slightly lighter. Only a single instance is required.
- **F (justification):** comparable.

No skill is clearly below exam level. The workload is high but not clearly unfair.

## 5. Connecting-block check

This is the closing task of a single block (34 of 38), not a part exam. Its integration is limited to prior projection, orthogonality and linear-system skills, applied to a near-taught setting. The central skill, selecting coefficients, has no direct MIT benchmark. That limit is stated and rests on inference.

## Findings

- **note** · general · No MIT problem in the four papers examines choosing which basis coefficients to keep. The comparison for this central skill rests on constituent skills (projection, coefficient expansion, justification), which is an inferred benchmark and not a direct one. · Reason for the label: it is a limit of the evidence, not an error or a demonstrated shortfall in the task.
- **note** · general · The estimated working time is about 41–69 min against about 18–22 min proportional for a Final problem or Quiz 2 Problem 2. That is high for a single block. With no time limit and with the small-error rule, it is not clearly unfair. · Reason for the label: a workload remark. The "clearly unfair" threshold for L is not met.
- **note** · Task 2 "Probe" (step `comp-size`) · The reverse item can be solved by trial and check. It is lighter than a structural reverse question, and the weight is only 0.25. · Reason for the label: a demand and weight remark. It does not change the overall level.
- **note** · steps `comp-why`, `comp-single` · The two part-3 sub-credits (general selection rule, iff proof) are removed if either error explanation is missing. A correct, independent proof in Task 3 can therefore lose 0.25 because of an omission in Task 2. This is intended and consistent with the indispensable-performance ceiling of 7.75. · Reason for the label: a distribution-of-points matter. The rule is clearly written and the arithmetic of the ceilings is consistent.
- **listed (E)** · Task 2, "Zwei Koeffizienten. Welches Paar ist optimal?" · "Optimal" could be read as the best refit pair. The introduction fixes unchanged transmission, and the next sentence asks separately for the nearest vector. · Reason for the label: a careful learner or grader reads it correctly, and the rubric matches the intended reading.
- **listed (E)** · Task 3, "bei y in Teil 2" · This refers to the two dropped pieces, which means the single-coefficient case. A learner might explain the pair case instead. The rubric credits the cross-term explanation anywhere, and the cross term is needed in both cases, so no wrong score results. · Reason for the label: the ambiguity cannot lead to a wrong grade under the rubric as written.

Overall level: comparable

Verdict: confirmed

## Addendum · 23 December 2026

After this reading, an idea comic was added to the only goal of the block. The closing task, its model solution, its scoring and the lessons are unchanged. The reading is carried over to contentSha256 `sha256:da13496e7d4ba4f9f00bb2a1bbe199068bff3306d0844cb5e0f0ad8b4b936eec`. The check is recorded in [u14-compression-acceptance-2026-12-23.md](u14-compression-acceptance-2026-12-23.md).
