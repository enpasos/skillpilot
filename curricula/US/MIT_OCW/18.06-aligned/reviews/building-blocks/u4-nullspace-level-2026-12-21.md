# Level comparison · Lösbarkeit und der Nullraum

| | |
|---|---|
| Block | Lösbarkeit und der Nullraum (`3f9769b8-a382-5d4b-a7ff-19ac4915adf0`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:045f5b4f542a8db41bf7e59aa2a3c4ec3ee127f3c77955fa5b99f6f7b93e0ba6` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Level review: closing task "Lösbarkeit und der Nullraum" (Linear Algebra, SkillPilot)

I checked all numbers in the task and the model solution myself. The condition b₃ = b₁ − b₂, the weights, t = 1, N(B), both solution families, the plane for C(B), D and d are all correct. The 12 scoring steps add up to 12, and the three-step cap adds up to 3.75. The ceilings of 9.75, 9.5 and 9.75 are arithmetically right. The German text is the only edition supplied, so I could not check for German/English divergence.

## 1. Skills and mapping to the exams

Link check: the course links only Quiz 1, Problem 4. The paper confirms it is a real match for goal 1 (4(a) 10 points, 4(b) 14 points). It does not cover goal 2.

| Skill in the task | Closest exam items (exam and number only) |
|---|---|
| S1. Decide solvability through C(A): general condition with both directions, parameter case, closure, effect of an extra column | Quiz 1, Problem 4(a) and 4(b). Steps elsewhere: Quiz 1, Problem 2(b) and 2(c); Final, Problem 1(d); Final, Problem 3(b) |
| S2. Nullspace and complete solution by elimination, described in words with the ambient spaces | Quiz 1, Problem 2(a) and 2(b); Quiz 1, Problem 3(b); Final, Problem 1(c) and 1(d); Quiz 2, Problem 1(b) |
| S3. Prove that N(M) is a subspace for every M; show that the solution set for a nonzero right side is not | Final, Problem 8(b). Proof style: Quiz 3, Problem 1(a) and 1(c) |
| S4. Reverse construction: matrix and right side from a given solution set, with proof | Quiz 1, Problem 1(a) and 1(b). Related: Final, Problem 3(a); Final, Problem 5(c) (opposite direction) |

Two parts of S1 and S3 have no direct exam item:
- **The effect of an appended column** appears in the exams only as a step (Quiz 1, Problem 2(b) and 2(c)).
- **Showing that a shifted solution set is not a subspace** appears only as a step inside Final, Problem 1(d) and 8(b).

I judge these by their use as steps.

## 2. Demand type compared with the exams

| SkillPilot item | Exam subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| Item 1, condition for general b, both directions, plus an unreachable b | Quiz 1, Problem 4(a) (10 points, about 6 min) and 4(b) (14 points, about 8.4 min) | Decide membership in C(A) by elimination | The exam decides one vector and explains in words. The task needs symbolic elimination, a necessary-and-sufficient condition and a proof of both directions. The weights are not read off directly, unlike in the taught example. **Above.** |
| Item 1, t-parameter, solution and combination | Quiz 1, Problem 4(b) | Solve and check the remaining equation | The task adds a parameter. The exam's witness appears only in its key. **Comparable to slightly above.** |
| Item 1, p − 2q reachable | Final, Problem 8(b) (part of an 11-point problem, no sub-allocation) | Closure under linear combinations | The task needs a one-line linearity argument on a familiar space. **Below Final 8(b) in novelty.** |
| Item 1, choose x, compute b, extra column | Final, Problem 1(d) (right side built from known weights); Quiz 1, Problem 2(b) (dependent columns add nothing) | Right side from chosen weights; redundant columns | In the exam this is a given or a step. The task asks for a general proof. The taught goal text already treats the sum of the two columns. **Comparable to above.** |
| Item 2, N(B) by elimination, combination form | Quiz 1, Problem 2(a) (16 points, about 9.6 min); Final, Problem 1(c) (whole Problem 1: 12 points, about 21.6 min for four parts) | Find the nullspace with two free variables | The task has fractional special vectors and a hidden dependent row. **Comparable.** |
| Item 2, all solutions for (5,1,−2), with completeness justified | Final, Problem 1(d); Quiz 1, Problem 1(a) (14 points) | Full solution set | The exam asks for the complete solution or reads its structure. The task requires an explicit completeness justification. **Above in justification.** |
| Item 2, describe N(B) and C(B) in words with spaces | Quiz 1, Problem 2(a) and 2(b); Quiz 1, Problem 3(b); Quiz 2, Problem 1(b) (group 1(a–c) is 30 points, about 18 min) | Precise geometric description | Comparable. The rubric lets non-collinear columns suffice instead of the plane equation. |
| Item 2, null-vector check and two solutions | No direct item | Verification and example | Routine. The taught goal text shows the same example type. |
| Item 2, proof for every M | Final, Problem 8(b) | Linearity gives closure | The logic is the same. The proof is taught almost verbatim. **Comparable, lower novelty.** |
| Item 2, construct D and d, set equality | Quiz 1, Problem 1(a) (14 points, about 8.4 min) and 1(b) (10 points, about 6 min) | Matrix and right side from a solution description | The exam reads data off a prepared description. The task must first derive the defining equation from non-standard directions, fix the scale through the given column, and prove both inclusions. The taught reverse example is 2D only. **Above.** |

## 3. Steps and workload

I count about 19 asked performances: 8 in item 1 and 11 in item 2. For scale, Quiz 1 has 9 lettered items and the Final has 28 lettered parts. Many SkillPilot performances are one-line answers.

The independent solution steps number about 23: roughly 10 in item 1 and 13 in item 2.

| Item | Estimate | Rationale |
|---|---|---|
| Item 1 | 16–26 min | Condition and proof 7–11, t and combination 3–5, closure 1–2, construction 2–3, extra column 3–5 |
| Item 2 | 26–45 min | Elimination and solution sets 8–14, descriptions 4–7, null-vector check 1–2, two solutions 2–3, proof 3–5, D 8–14 |
| Total | 42–71 min | |

The ranges add as 16 + 26 = 42 and 26 + 45 = 71. The step times are uncertain because the paper gives no timing for individual parts.

Proportional minutes for the closest comparators:
- Quiz 1, Problem 4 (24 points): about 14.4 min.
- Quiz 1, Problem 2(a) and 2(b) (26 points together): about 15.6 min.
- Quiz 1, Problem 1 (24 points): about 14.4 min.
- Together these come to about 44 min.
- Final, Problem 8 is 11 points, about 19.8 min for all three parts. The share for 8(b) is not stated on the paper.

The task therefore sits at the upper end of the comparator workload. It has no time limit, and I do not assume exam conditions for it. I see no clear unfairness.

## 4. Judgement per skill

- **S1 solvability:** above the exam level, because of the general condition, the two-direction proof and the extra-column result. Evidence is a direct exam item for the decision itself (Quiz 1, Problem 4) and step-level evidence for the rest.
- **S2 nullspace and solution sets:** comparable.
- **S3 subspace proof:** comparable in logic and lower in novelty. It is not clearly below the exam level.
- **S4 reverse construction:** above in justification and non-standard input. The comparison rests on only one direct item (Quiz 1, Problem 1), which is shorter.

## 5. Integration as a connecting block

- **Linking across goals:** the task links the goals. The null-vector check uses the columns of B, C(B) is described alongside N(B), and D inverts the nullspace work.
- **Evidenced by direct exam items:** a matrix examined together with its column space, nullspace and complete solution appears in Quiz 1, Problem 2 and Final, Problem 1.
- **Inferred benchmark:** the plane-from-directions derivation in S4 has no direct exam counterpart. I benchmark it only by step level.
- **Novelty:** it is moderate. Item 1 closely follows the taught example. Item 2 has new numbers on a taught pattern, with D the one clear new transfer.

## Findings

- **listed (E)** · item 2, "prüfe seine Zugehörigkeit an den ursprünglichen Spalten von B" · The wording could suggest only a column-combination check, while a row-by-row check Bv = 0 is also a valid check of the original matrix · Reason for the label: the step says the column route "genügt" and gives equivalent routes the same points, and at most 0.25 is at stake against 2 points of slack to the pass mark, so a careful grader would not reach a wrong result.
- **note** · general · Estimated workload is 42–71 min across about 19 performances, at the upper end of the proportional comparator time of about 44 min. With no time limit I judge it fair, but the task is long for two goals. · Reason for the label: a demand and time remark that does not make the workload clearly unfair.
- **note** · step `nullspace-proof` · The proof worth 3 of 12 points is taught almost verbatim, whereas Final, Problem 8(b) requires applying the subspace conditions to a new set. Logic is equal and transfer is lower. · Reason for the label: a remark on demand and point weight, not a skill clearly below the exams.
- **note** · steps `nullspace-backward`, `nullspace-construct`, `nullspace-line` · The reverse construction, the most novel skill, earns 0.75 points directly but gates 2.25 more through the shared cap, so failing it caps the total at 9.75. Likewise one missing completeness justification in `nullspace-line` caps that step at 0.75 and fails the task. This is explicit in the task text and consistent, but it is a sharp cliff. · Reason for the label: the distribution of points is a design choice and the task states the gate openly.
- **note** · task item 1 · The matrix and the extra-column topic follow the taught example closely, including the taught sum-of-columns case. The difference is that the first rows are not triangular, so the weights need real elimination. · Reason for the label: a remark on transfer demand only.
- **note** · general · The only link is Quiz 1, Problem 4. Closer matches for goal 2 are Quiz 1, Problem 2 and Problem 1, Final, Problem 1 and 8(b), and Quiz 2, Problem 1(b). I rely on the question papers, not on keys flagged as unreliable (Quiz 2 point splits, Final 1(c–d), 9(c)). Plane-equation derivation, the not-a-subspace argument and the extra-column result have no direct exam item. · Reason for the label: it concerns evidence coverage, not an error in the task.

Overall level: comparable

Verdict: confirmed

