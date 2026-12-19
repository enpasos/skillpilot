# Level comparison · Räume von Matrizen, Summen und Rang eins

| | |
|---|---|
| Block | Räume von Matrizen, Summen und Rang eins (`0913a6db-1ef8-5a3b-964c-cb8079928ab2`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:ac970261e5d6d953ab33fd80ddcc94213bb1c31a38f3266caa8945d17ccd09db` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapping

| Skill in the task | Exam problems that examine it |
|---|---|
| **A.** Subspace proof for a set of matrices, basis and dimension of matrix subspaces (W, S), extension to a basis of M | Final, Problem 8(b) (subspace test) and 8(c) (bases of matrix spaces). The link to Final, Problem 8 is correct for this skill. No exam extends a basis of a subspace to a basis of the whole matrix space. |
| **B.** Dimension formula for sum and intersection, identifying S+W as all of M, decomposing a matrix into a symmetric part and a part from W | No exam problem examines it. Dimension counts appear only as a step: Quiz 1, Problem 3; Quiz 1, Problem 2(a); Final, Problem 1(b); Final, Problem 9(a). |
| **C.** Reverse question: the parameter for which a matrix has rank one | Closest: reverse or parameter problems such as Quiz 1, Problem 1(a)/(b); Final, Problem 2(c); Final, Problem 7(c). |
| **D.** Rank-one factorisation (column times row), reading C(K), C(Kᵀ), both kernels and the left-null basis from the factors | Quiz 1, Problem 1(b) and 2(a)/(b); Quiz 2, Problem 1(a)/(b) (rank-one projection, spaces and bases); Final, Problem 1(b)/(c); Final, Problem 6(a)/(b) (rank-one-type matrix); Final, Problem 9(a) (dim N(Aᵀ)). |
| **E.** Splitting a rank-2 matrix into two outer products | No exam problem asks for it. Judged by the elimination/factorisation steps in Final, Problem 1(a)/(b) and Quiz 1, Problem 1(b). |
| **F.** Rank-one matrices do not form a subspace | Final, Problem 8(b) tests the subspace requirements. A counterexample is a smaller step than that proof. |

Only Skill A is linked. The links should be extended (see Findings).

## 2. Demand

- **A.** The task asks for routine computation (basis of trace-zero matrices, basis of S). It also asks for justification (closure, uniqueness of coefficients) and for one transfer: extending to a basis of M and justifying it, for example via the trace. Final, Problem 8(b)/(c) demands a short proof plus one transfer, since the basis must be conjugated. The proof here is easier than 8(b), the transfer comparable, and the extension is extra. Level: comparable.
- **B.** The work is routine: the intersection basis comes from one linear condition, then numbers go into the formula. The only reasoning is "a 4-dimensional subspace of M is M" and the consequence for decomposing every matrix. The exams use dimension counts at the same routine level (rank, nullspace dimension). Level: comparable, and slightly easier than a transfer problem. The example decomposition is trivially visible, so only the general justification carries demand.
- **C.** One reasoning step (proportional rows). It is easier than the reverse reconstructions in Quiz 1, Problem 1(a)/(b) and Final, Problem 2(c). Level: slightly below those, but a minor part of the task (1.25 P).
- **D.** The task asks for reading from factors, deriving both kernel equations from Kᵀy = (…)·factor, and giving dimensions and the left-null basis. The exams ask for bases and geometric descriptions of the spaces of rank-one matrices (Quiz 2, Problem 1(b); Final, Problem 6). The task adds justification from the factors, which the exams do not demand. Level: comparable, slightly above in justification.
- **E.** Routine elimination to R, then pivot columns times rows, then a check. The row-based alternative needs only the observation that row 3 = row 1 + row 2, with no rank decision. Level: comparable to the routine parts of Final, Problem 1; a transfer is hardly required.
- **F.** Routine counterexample. Level: at or slightly below the subspace tests of Final, Problem 8(b).

## 3. Steps and workload

- **Part 1:** about 8 deliverables (closure, basis of W with uniqueness, dim W, basis of S, dim S, extension, justification, labelling). Estimated 8–10 minutes.
- **Part 2:** about 8 deliverables (intersection basis, dimension, formula, identification, decomposition, general argument, D∩W, second formula). Estimated 6–8 minutes.
- **Part 3:** about 12 deliverables (t, factorisation, two bases, two kernel equations, two dimensions, left-null basis, elimination on G, two outer products, check, counterexample). Estimated 12–15 minutes.
- **Total:** about 27–32 minutes for a well-prepared student.

**Comparison with the exams:**
- A quiz pro rata allots about 7 minutes for 12 points. The task is roughly 4 times that.
- By points and content, Part 1 alone is about the size of Final, Problem 8 (11 points). Part 3 is about the size of Final, Problem 1 or Problem 6 (11–12 points each). Part 2 adds about half a problem.
- The task therefore packs about 2.5–3 Final-problem-sized blocks into 12 points, and the pass mark is 83%.

The workload is clearly above the exams per point. The learner's time budget is not stated, so it cannot be called unfair on the evidence given.

## 4. Judgement

| Skill | Judgement | Why |
|---|---|---|
| A | Comparable | Same proof and basis work as Final, Problem 8(b)/(c), plus an extension step. |
| B | Comparable | No exam analogue. The use of dimension counts matches the exam level, and the identification and general decomposition add a little justification. |
| C | Slightly below the reverse problems, acceptable | One short step. |
| D | Comparable to above | The same spaces as Quiz 2, Problem 1(b) and Final, Problem 6, with derivation from the factors required. |
| E | Comparable | Routine, with an easy row-based shortcut. |
| F | Comparable | A standard counterexample. |

No skill is clearly below the exam level. The weighting and the volume are the weaknesses, not the level.

## Findings
- **fix** · matrix-subspace (and pass mark) · The subspace proof (the skill of Final, Problem 8(b)) is worth only 0.25 P. With a pass mark of 10/12, a learner can omit it together with matrix-symmetric, sum-intersection, sum-split and rank-not (1.5 P in total) and still pass. The core proof skill is not secured, so raise its weight or make it a condition for passing.
- **fix** · general · No time budget is stated, yet the task holds about 28 deliverables for 12 points (about 4 times the quiz pro rata, about 2.5–3 Final-problem blocks) with an 83% pass mark. State the time or trim the volume.
- **fix** · rank-spaces · 1.5 P bundles six results (two bases, two kernel equations, the dimensions, the left-null basis) with no partition of points, so partial credit is ambiguous. Split the points per result.
- **fix** · rank-split · "Teilpunkte für einen tragfähigen Teil" is undefined for a 2.5 P criterion. Specify the points for rank 2 found, each outer product, and the check.
- **fix** · general (error rule) · "höchstens 0,5 Punkte" exceeds the value of the many 0.25 P criteria, so it is unclear whether the penalty is capped at the criterion. The rule also lists units and rounding, which do not occur, and the rubric text refers to the wording "erhält den Punkt nicht", which appears in no criterion.
- **note** · general (links) · Only Final, Problem 8 is linked. Add Quiz 1, Problem 1 and 2; Quiz 2, Problem 1(a)/(b); Final, Problem 1(b)/(c); Final, Problem 6; Final, Problem 9(a) for Skills C, D and E.
- **note** · sum-dimension · No exam problem examines the dimension formula for sum and intersection; its level is judged from the dimension-count steps. The use is routine. To raise demand, ask for a reverse question (for example, which dimension the intersection must have for a given sum) or a justification of the formula.
- **note** · item 2, decomposition example · The given matrix is already a diagonal part plus a part from W, so the concrete step tests nothing. A matrix needing the trace-based construction would demand more.
- **note** · item 3, G · The row-based split only needs row 3 = row 1 + row 2, and no rank decision is asked. Ask for a justification that the rank is 2, or choose a G whose dependence is not visible by inspection.
- **note** · item 1 wording · "Kennzeichne die drei Richtungen aus W und die neue Richtung" is vague. Say that the three W-matrices and the added matrix must be named.
- **note** · sum-diagonal · The formula 2+3−1 uses dim D = 2, which is never asked and carries no point. Ask for it explicitly or mention it in the criterion.

Overall level: comparable

Verdict: confirmed
