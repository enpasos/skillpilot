# Reading of the level · Moden zählen

| | |
|---|---|
| Block | Moden zählen (`f9aac827-7b23-50bb-be41-b9979eba760b`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:ebb81fa502cdce2244f3de270411cf8eb8075cc2b0f51b5113c83a40183517ae` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review: closing task "Moden zählen"

I checked the task's mathematics by hand and it holds:

| Item | Check |
|---|---|
| 1a | r = √14, λ ≈ 1.07 µm, f ≈ 281 THz |
| 1b | 6 orderings × 2 polarisations = 12 |
| 2a | radii 2000 and 2020.2, ΔN ≈ 2.56·10⁸ |
| 2b | Anna is too small by a factor of 8 (r² gives 4, Δr gives 2); Ben is too large by a factor of 8 |
| 3a | the cuboid gives 8πf²/c³ |
| 3b | edge ≈ 4.75 µm; r² runs from about 9.94 to 10.15, so there are six modes instead of one |

The rubric adds to 12 points. Each indispensable-performance ceiling is correctly 9.75.

## 1. Skills

| Skill (items) | Exam problems that examine it |
|---|---|
| S1: get wavelength and frequency of a standing-wave pattern from its mode numbers (1a) | Partly: 2004 Exam 4, 1(a); 2004 Exam 4, 2(a). Both ask for allowed wavevectors, not for one specific pattern. |
| S2: justify why the half-wave count depends on direction (1a) | None. Nearest step: applying the wall condition in 2004 Exam 4, 1(a). |
| S3: count the modes sharing one frequency (1b) | None. A degeneracy factor appears only as a step, in 2013 Final, 4(b) and 2003 Exam 4, 2(b). |
| S4: count states in a band by lattice geometry, with all factors (2a) | 2004 Exam 4, 1(b); 2013 Final, 3(a)(b) and 4(a)(b); 2003 Exam 4, 2(a)(b); 2004 Exam 4, 2(b)(c) |
| S5: diagnose faulty counts (2b) | None |
| S6: derive a density of modes in an unfamiliar setting and interpret it (3a) | 2004 Exam 4, 1(b) and 2(c); 2013 Final, 3(b) and 4(b); 2003 Exam 4, 2(b) |
| S7: invert the density for a size and judge whether it can be trusted (3b) | None. Densities are only used forward, in later parts such as 2004 Exam 4, 1(c). |

I found no mode counting in 2013 Exam 2, 2003 Exam 3 or 2004 Exam 3. 2013 Final, 5 starts from a given density of states, so it does not examine the counting.

## 2. Demand

**S1.** In the task this is routine computation with a taught relation, close to the worked example. 2004 Exam 4, 1(a) asks for the general allowed values in a flat box. It is also short, but symbolic.

**S2.** This is a justification. No exam part asks for a geometric argument of this kind. The course text teaches the argument, so it is explained reproduction rather than transfer.

**S3.** This is a small combinatorial step with a reminder of polarisation. The exams do not ask it of modes.

**S4.** Item 2a is a routine application of the taught shell count, with wavelength limits to convert. It does require an explicit reason for every factor.

- 2004 Exam 4, 1(b) is the closest comparison. It asks for a symbolic density in a flat box, so the solver must adapt the taught three-dimensional ingredients. It does not explicitly ask for each factor to be justified.
- The periodic-boundary parts (2013 Final, 3 and 4; 2003 Exam 4, 2) never require the restriction to positive mode numbers. In 2004 Exam 4, 1(b), another valid counting method could also avoid it.

**S5.** This is error analysis, a reverse-type question. The exams have no direct counterpart.

**S6.** This is real transfer. The learner must treat unequal edges, find the changed point spacing or region shape, divide by the new volume and interpret the result. The rubric rightly refuses an appeal to shape independence.

- 2013 Final, 3(a) and 4(a) treat general side lengths, but with the allowed wavevectors already stated. That is less demanding.
- 2013 Final, 3(b) and 2004 Exam 4, 2(c) go further in another direction, with dispersion relations unlike that of light.

**S7.** This is a reverse question followed by a judgement on the limits of the continuum approximation. No exam part asks for either.

## 3. Steps and workload

| Item | Solution steps | Estimated time | Rationale |
|---|---|---|---|
| 1a | 4 | 5–8 min | short calculation plus a written argument |
| 1b | 3 | 2–4 min | find the triple, order it, double it |
| 2a | 6 | 8–12 min | two radii, shell, three written reasons |
| 2b | 4 | 5–8 min | two diagnoses and two factors |
| 3a | 7 | 10–18 min | the least familiar item |
| 3b | 4 | 6–10 min | density, inversion, verdict, possibly a direct count |
| **Total** | **28** | **36–60 min** | for a well-prepared learner |

The closest exam comparators are listed below. Times are proportional estimates from the points.

| Comparator | Mark, shared by | Proportional time |
|---|---|---|
| 2004 Exam 4, Problem 1 | 35 points for (a)–(d) | 31.5 of 90 min |
| 2004 Exam 4, Problem 2 | 35 points for (a)–(g) | 31.5 of 90 min |
| 2003 Exam 4, Problem 2 | 35 points for (a)–(d) | 31.5 of 90 min |
| 2013 Final, Problem 3 | 20 points for (a)–(d) | 36 of 180 min |
| 2013 Final, Problem 4 | 20 points for (a)–(f) | 36 of 180 min |

The counting parts have no marks of their own. My uncertain guess for 2004 Exam 4, 1(a)(b) is 10–18 minutes and roughly 4–6 steps. The SkillPilot task is therefore clearly longer and has more separate performances than any exam's counting parts. With no time limit, this is still fair for a block's closing task.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| S1 | comparable | Both are short and basic. The task's calculation is numerical and more routine, but it comes with a justification. |
| S2 | above | An explicit geometric justification that the exams never request. |
| S3 | above | Asked explicitly, where the exams only use degeneracy as a factor. |
| S4 | comparable | It is more routine than the flat-box transfer in 2004 Exam 4, 1(b), but three-dimensional and with every factor justified. |
| S5 | above | No exam asks for diagnosis of wrong counts. |
| S6 | comparable | Transfer of geometry with a full symbolic derivation. The exams' changes of dimension or dispersion are different changes, not clearly higher for this block's skill. |
| S7 | above | Reverse question and limits of validity. |

No skill is clearly below the exam level.

## 5. Connecting block

Not applicable. This is a building block, not a part exam.

## Findings

- **note** · general · The computation in 1a and the count in 2a closely follow the worked examples in the first two goals, with new values, so their transfer demand is low. · Reason for the label: items 2b, 3a and 3b supply the unfamiliar demand, so no skill falls clearly below the exams.
- **note** · task item 3a · The third goal already says the mode density must be the same in every large oven, so the learner knows the target result in advance. · Reason for the label: the points are given only for the complete count, so knowing the result does not replace the derivation.
- **note** · general · The closing task never changes the dimension or the dispersion relation, which some exam parts do. · Reason for the label: this is mostly breadth beyond a block on light modes, and 3a still demands a real transfer.
- **note** · general · No item asks for a sketch or a reading of how the mode density depends on frequency, although several exam density parts ask for a sketch and the third goal includes interpretation. · Reason for the label: this is a wish about emphasis and does not lower the derivation demand.
- **listed (E)** · step `same-density` · The step says it also counts with a wrong own result, but the interpretations it names as correct fit only the correct result, so graders could differ on what is fitting after an error. · Reason for the label: this is at most 0.5 points of intended follow-through credit, and a script that lost `box-density` cannot reach the pass mark anyway.
- **note** · general · At an estimated 36–60 minutes the task is clearly longer than the counting parts of any one exam problem. · Reason for the label: there is no time limit and the load is reasonable for a block's closing task, so it is not clearly unfair.
- **note** · general · The linked practice (2004 Exam 4, 1(a)(b)) uses wavevector language that the block does not introduce, and its link text explains only the angular frequency. It also leaves the learner to adapt the taught three-dimensional factors without warning. · Reason for the label: it is optional practice, the exam's own statement gives a starting point, and the adaptation is a legitimate challenge.
- **note** · general · The task's list of constants includes two that no item needs. · Reason for the label: it is harmless and cannot change a correct solution or its grade.
- **note** · general · Only the German texts were provided, so agreement with an English edition could not be checked. · Reason for the label: this is a limit of the review, not an observed divergence.

Overall level: comparable

Verdict: confirmed
