# Level comparison · Unterräume und der Spaltenraum

| | |
|---|---|
| Block | Unterräume und der Spaltenraum (`93c6400b-bb83-5885-b7cb-648f5ca0e365`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:1d15a295bf0975297127fba52e2080c6da26704ab84c1d2e1bad9788f8f06202` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review: closing task "Unterräume und der Spaltenraum" (Block 8)

I checked all the mathematics of the task and its model solution myself. The task data, the intersection line, the vectors used in 2(b) and 2(c), the parameter q in 3(b) and the matrix B in 3(c) are all correct. The point sums are consistent (5 + 5 + 5 = 15, with 3.75 + 5 + 3.75 + ceilings of 11.75). No German/English edition was supplied, so no category B finding arises.

## 1. Skills and mapped exam problems

| Skill (task items) | Exam problems that examine it | Remark |
|---|---|---|
| S1. Decide subspace or not by a general closure proof or a counterexample; determine a parameter (Task 1) | Final, Problem 8(b) is the only direct item. | It tests closure for a set of matrices. It is a later-topic setting, but it is the only direct exam item. |
| S2. Intersection and union of subspaces, geometric description of the intersection, constructing test lines (Task 2) | **No exam problem examines this.** | The constituents appear only as steps. Solving a small homogeneous system recurs in Quiz 1, Problem 2(a) and Final, Problem 1(c). The closure-style proof recurs in Final, Problem 8(b). |
| S3. Describe C(A), including parameter-dependent column dependence (Task 3(a), 3(b)) | Quiz 1, Problem 2(b) (the course link); Quiz 1, Problem 3(b); Quiz 1, Problem 4(a)–(b); Quiz 2, Problem 1(b); Final, Problem 3(b) | The course link is valid but covers only this skill. |
| S4. Construct a matrix with a prescribed column space and justify both inclusions (Task 3(c), 3(d)) | No item asks for this construction. | Quiz 2, Problem 1(b) (bases of a plane and a line) and Final, Problem 8(c) (constructing bases) are the nearest constituent operations. |

## 2. Demand and comparison

| SkillPilot item | Closest MIT subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| 1(a) closure proof | Final, Problem 8(b) | Show both closure conditions for an arbitrary combination | The task's set is a homogeneous linear equation in R³, proved exactly as in the teaching text. The exam set is defined by a property in matrix space, which needs a transfer step. The task is more routine. |
| 1(b)–(d), counterexamples | none | Refute with one vector or one pair | These are recall of the three taught failure modes. The exams do not use them. |
| 1, parameter k | none | Reverse question: exclude values with 0, verify the remaining one | It has the same form as the taught parameter example. It is a reasoning demand with no exam counterpart. |
| 2(a) intersection line | Quiz 1, Problem 2(a); Final, Problem 1(c) | Solve a homogeneous system | The system has two equations and three unknowns, with one free variable. Both exam items are larger. This is below the exam level in computation. |
| 2(a) general proof | Final, Problem 8(b) | Closure proof | Same level of reasoning. The task's proof is verbatim in the teaching text, so there is no transfer. |
| 2(b) union is not a column space | none | Two vectors, a sum outside both planes | Reasoning about the nature of a column space. It is new to the exams and follows the taught pattern. |
| 2(c) constructing two test lines | none | Choose a line, justify it | Reverse questions. The first test has a unique line. The second allows any line in Q outside P. |
| 3(a) C(A) lies in R^m | Quiz 1, Problem 4(a) | Explain that Ax lies in the column space | Same definitional level, with fewer demands on the explanation. |
| 3(b) dependent column and plane | Quiz 1, Problem 2(b); Quiz 1, Problem 4(b); Final, Problem 3(b) | Decide whether a column adds anything and describe C(A) | The task has a parameter, so it is a reverse question with a 3×3 system. Quiz 1, Problem 2(b) has a larger matrix. Quiz 1, Problem 4(b) tests a specific vector. Comparable overall. |
| 3(c) matrix B with C(B) = P | Quiz 2, Problem 1(b); Final, Problem 8(c) | Find spanning vectors of a plane and show equality both ways | The task asks for both inclusions with justification. The exam items ask only for bases. The method is taught in the lesson's own worked example. |
| 3(d) 2×2 matrix with column space a line | none | Choose a multiple column | Trivial. Below every comparator. |

## 3. Steps and workload

The scoring has 15 steps. In terms of independent solution steps I count about 10 for Task 1, about 16 for Task 2 and about 13 for Task 3.

| Task | Estimate for a well-prepared student |
|---|---|
| Task 1 | 9–16 min |
| Task 2 | 12–22 min |
| Task 3 | 11–20 min |
| **Total** | **32–58 min** |

These ranges are uncertain, because written justifications vary in length.

The estimate has to be set against these comparators:
- Quiz 1, Problem 2(b) carries 10 points (6 min).
- Quiz 1, Problem 4 carries 24 points (14.4 min).
- Quiz 1, Problem 3(a)–(b) is a group of 16 points (9.6 min).
- Quiz 2, Problem 1(a)–(c) is a group of 30 points (18 min).
- Final, Problem 8 is one problem of 11 points (19.8 min) whose parts have no separate allocation.

The task asks roughly a whole quiz period of work for one block's three goals, and the exam time for these skills is only a fraction of that. There is no time limit, so I consider this heavy but fair.

## 4. Judgement per skill

- **S1:** Comparable. The task has more breadth, with negative cases and a parameter. It is below Final, Problem 8(b) in abstraction. The goal's scope is vectors in R^n, so this is not clearly below.
- **S2:** Not benchmarkable, because no exam item exists. The constituent steps are at or below the exam level (a small system, a taught proof). Confirmation for this skill rests on inference only.
- **S3:** Comparable, because the parameter reverse question matches Quiz 1, Problem 2(b) and Problem 4(b). The task never asks the learner to recognise a full-rank column space equal to all of R^m, which Quiz 1, Problem 3(b) does.
- **S4:** Comparable or slightly above on justification. There is no exam item. 3(d) is trivial.

## 5. Connecting block

This is the closing task of a single block (8 of 38), not a part exam. Its integration is mostly internal: Task 3(c) reuses the plane P from Task 2, and 2(b) links union to column space. The task is heavily modelled on the taught examples:
- the P/Q plane pair with its intersection line and union counterexample;
- the parameter example;
- the column-space construction for a plane given by an equation.

So the facts evidenced by direct exam items are few (Quiz 1, Problem 2(b); Final, Problem 8(b) for closure). Everything else about the novelty and the benchmark is inferred.

## Findings

- **note** · general · The exam benchmark for the intersection/union skill (Task 2) cannot be established: none of the four papers examines it. Only its constituent steps (small homogeneous system, closure proof) appear in exams, at or below the task's level, so the level for this skill is inferred rather than evidenced · Reason for the label: not "clearly below" the exams, which is the bar for an L finding, and this is a block closing task rather than a part exam.
- **note** · general · The course links only Quiz 1, Problem 2(b). It is a valid match for describing a column space, but it does not cover subspace testing (Final, Problem 8(b)), membership and solvability (Quiz 1, Problem 4), geometric description with bases (Quiz 2, Problem 1(b)) or constructing bases (Final, Problem 8(c)) · Reason for the label: a wish about links, with no effect on grading.
- **note** · task items 1(a), 2(a), 3(c) · The task is near-isomorphic to the taught examples (same plane-pair pattern, same parameter pattern, same plane-column construction, and the intersection proof as in the text), so independent transfer is low compared with typical exam transfer · Reason for the label: a demand wish. The comparable exam items on column space are also routine, so the task is not clearly below.
- **note** · task items 1(a)–(d) · The closure test is only for explicit equations and inequalities in R³. Final, Problem 8(b) uses a property-defined set in matrix space · Reason for the label: a different, later-topic setting, outside this goal's scope of vectors.
- **note** · task item 3(b) · Descriptions for q ≠ 3 are excluded, so recognising a column space equal to all of R^m is never examined (compare Quiz 1, Problem 3(b)). Membership of a specific vector is examined only via the parameter · Reason for the label: a coverage wish, not a flaw in the rubric.
- **note** · scoring step `subspace-intersection` and the Task 2 cap · A missing "nonempty" in the general proof costs only 0.25 in Task 1(a) but, via the cap min(R, 1.75), 3.25 points in Task 2(a), which brings the total to 11.75 (below the pass mark of 12). The rule is explicit and the task asks for nonemptiness by name · Reason for the label: a disproportionate and inconsistent cliff, but unambiguous and requested in the task text, so no grader gets a wrong result.
- **note** · scoring distribution · The counterexamples (`space-zero`, `space-sum`, `space-multiple`) and 3(d) carry 0.25 each, while `space-proof` and `column-construct` carry 3.75 each. The core "decide and refute" skill therefore weighs little · Reason for the label: a wish about the distribution of points.
- **note** · general (workload) · I estimate 32–58 min across about 39 independent steps, which is at the upper end of what comparable exam items would take, with no stated time limit · Reason for the label: the workload is plausible for a block closing task and not clearly unfair.
- **listed (E)** · task item 2(c), Test 1 · "Wähle einen Richtungsvektor" suggests free choice, but only multiples of the intersection direction work · Reason for the label: the rubric accepts any nonzero multiple of that direction and requires only the justification that the line lies in P, so a careful learner or grader gets the right result.

**Overall level: comparable**

Verdict: confirmed

