# Level comparison · Ein Graph und seine Inzidenzmatrix

| | |
|---|---|
| Block | Ein Graph und seine Inzidenzmatrix (`2cce85f6-12ec-5d6e-b2b1-d4b36741f37d`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:ed001dd2c6e0cef82e443dc26b0b0603608c8ffb034fc945e4444b6cad345641` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Level review: closing task "Ein Graph und seine Inzidenzmatrix" (block 15)

## Check of the task's own mathematics

I recomputed the task and its solution and found no mathematical error.

- The matrix A, the six differences, the grounded potentials, b3 and b6 are correct. The triangle relation r1 − r2 − r3 = 0 is consistent with the data.
- Both loop currents balance at every node. The unique current for the two measured edges is correct.
- The graph has 3 × 3 = 9 spanning trees. Excluding the given tree {1,3,4,6} leaves the "acht gültigen Bäume" of the rubric. The set {1,2,3,4} is not a tree.
- The Euler count gives m = 11, so 5 new edges, split 3 tree edges and 2 cycle edges.
- The step points sum to 12. The five ceilings (9.5, 9.5, 9.5, 9.75, 9.75) are arithmetically correct.
- Only the German edition was supplied, so I could not check German/English divergence.

## 1. Skills and mapped exam problems

| Skill in the task | Exam problems that examine it |
|---|---|
| S1: set up the incidence matrix from an edge list and write Ax; rank and N(A) justified from the differences | Final, Problem 9(a) (incidence matrix, rank); Final, Problem 9(b) (nullspace of a related matrix); Quiz 1, Problem 2(a) (nullspace) |
| S2: grounding, i.e. independence of the columns left after grounding | No direct item. Step-level only: Final, Problem 1(b) and Quiz 1, Problem 3 (independent columns, rank) |
| S3: recover potentials from given differences, with consistency and shift ambiguity | Closest is Final, Problem 9(c): find unknown voltages from boundary data. The key admits the problem is inconsistent as printed, so it is a weak benchmark |
| S4: Kirchhoff node rule as a row of Aᵀy = 0; loop currents as a basis of N(Aᵀ); currents from two given edge values with uniqueness | Final, Problem 9(a) (dimension of the left nullspace); Final, Problem 9(c) (Kirchhoff law, currents, inflow). No item asks for a loop basis |
| S5: spanning tree, independent rows, Euler count, extension count | No exam item. Step-level only: the dimension count in Final, Problem 9(a) |

The course links only Final, Problem 9(a). That is correct for the matrix, rank and left-nullspace part. 9(b) and 9(c) are also relevant.

## 2. Demand per skill

| Task item | Closest MIT subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| Item 1: matrix, Ax, N(A), rank | Final, Problem 9(a) | Write an incidence matrix and give the rank | The task gives a written edge list with mixed directions. The exam's directions are fixed by a node-number rule. The task demands a justification of N(A) and rank without elimination. The exam demands only the results. Routine plus justification. Above the exam in justification, comparable in computation |
| Item 1: N(A) as constants | Quiz 1, Problem 2(a), 16 points, 9.6 min; Final, Problem 9(b) | Describe a nullspace | The exam computes by elimination. The task argues structurally from the graph. Comparable |
| Item 1: grounding | None (step-level: Final, Problem 1(b)) | Decide how many columns are independent | A one-line argument. The teaching text already does this for another graph. Below the computational load of the exam step, but a different type of demand |
| Item 1: potentials from differences, shift family | Final, Problem 9(c) | Solve for unknowns from boundary data | The task is path addition plus a consistency check, with a reverse question about other solutions. Computationally lighter than a linear solve, more reverse and justification. Comparable |
| Item 2: node rule, loop currents, basis | Final, Problem 9(a), 9(c) | Left-nullspace dimension, Kirchhoff law | The exam asks for the dimension only. The task asks for construction from edge directions, a proof of basis and a proof of spanning. Transfer plus proof. Above |
| Item 2: currents from two values, uniqueness | Final, Problem 9(c) | Determine all edge currents from data | Two weights are read off, with no linear system. A uniqueness argument is demanded. Lighter computation, extra justification. Comparable |
| Item 3: tree, row basis, two tests, null combination | No direct item (Final, Problem 1(b), Quiz 1, Problem 3 as steps) | Independence, basis, dimension | New graph-theoretic vocabulary. The leaf argument was taught. Own choice of tree gives some transfer |
| Item 3: Euler, extension count | No direct item (Final, Problem 9(a) dimension count as step) | Dimension arithmetic | Counting with justification. The tree/cycle split of the new edges goes one step beyond the teaching example. Transfer, small scale |

## 3. Steps and workload

I counted about 23 independent steps. The time ranges below are my estimates for a well-prepared student, and each carries uncertainty.

| Item | Steps and estimated minutes | Item total |
|---|---|---|
| 1 | Matrix and Ax 2–4; N(A) and rank justified 3–5; grounding 2–4; potentials, b3, b6 3–5; other potentials justified 2–4 | 12–22 |
| 2 | Node rule 2–3; two loops with directions 4–7; basis proof 4–7; weights and vector 3–5; uniqueness 3–6 | 16–28 |
| 3 | Tree choice and justification 5–9; two sets 2–4; null combination 3–5; Euler for the original graph 1–3; extension count with reasons 6–10 | 17–31 |

The total is 45–81 minutes. The task states no time limit.

For comparison, Final, Problem 9 is worth 11 points as a whole problem, about 19.8 proportional minutes, with no allocation to its parts. Quiz 1, Problem 2(a) is 16 points, about 9.6 minutes. A whole quiz is 60 minutes for 100 points. The closing task is therefore roughly 2–4 times one Final problem and about the length of a full quiz. I did not convert the task's 12 points into exam minutes.

## 4. Judgement per skill

- **S1:** comparable, above in justification demanded.
- **S2:** no direct benchmark. At step level it is comparable to or lighter than the independence counts the exams use. I do not confirm it above that.
- **S3:** comparable. It is lighter in arithmetic than Final, Problem 9(c), but the benchmark is unreliable.
- **S4:** above the exam for the loop basis. Comparable for currents from data.
- **S5:** no exam item exists, so confirmation is withheld. The inferred benchmark is the dimension arithmetic of Final, Problem 9(a). On that evidence it is not clearly below.

No skill is clearly below the exam level.

## 5. Connecting-block check

The three parts follow the three goals in order. Each mirrors a teaching example closely: recover potentials with a consistency check, weights from two measured currents, and a node/edge count from the cycle dimension. The graph is new (two triangles sharing one node, against the taught house shape). The genuinely new steps are the signs on mixed edge directions, the choice of the learner's own tree and the tree/cycle split of the new edges. Integration is real but modest. Part 3 uses the cycle dimension from Part 2, and Part 2 may use the rank from Part 1.

Direct exam evidence exists only for the incidence matrix, rank and left-nullspace dimension (Final, Problem 9(a)). The "unfamiliar problem" level is an inferred benchmark. Final, Problem 9(c) cannot serve as a clean benchmark because the key concedes it is inconsistent as printed.

## Findings

- **note** · general · No exam problem examines grounding, loop bases, spanning trees or the Euler count. Their level is judged only through dimension and independence steps in Final, Problem 9(a), Final, Problem 1(b) and Quiz 1, Problem 3, so confirmation for them is limited to an inferred benchmark. · Reason for the label: this is a limit of the evidence, not a demonstrated shortfall of the task.
- **note** · general · I estimate 45–81 minutes for the written work. That is 2–4 times one Final problem and about one whole quiz. It is heavy, but the task states no time limit and covers three goals, so I could not show it is clearly unfair. · Reason for the label: workload is not demonstrably unfair under the given conditions, so this is not L.
- **note** · step `inc-ground` · It carries 2.5 of 12 points for a one-line argument the teaching text already carries out on another graph. Its award also depends on the matrix and kernel evidence, which are paid separately (0.25 each). The same kernel argument is therefore rewarded three times, and an omission costs 2.25 here on top of 0.25. · Reason for the label: this concerns the distribution of points, and the rule is stated explicitly.
- **listed (E)** · step `inc-ground` · It is unclear whether one small sign slip in a row of A counts as a "missing Nachweis" of sign-correct rows, which would cut 2.5 to 0.25, or as a small error costing at most 0.5. · Reason for the label: the same paragraph says small errors and their correct consequences trigger no cap, so a careful grader reaches the right result.
- **note** · steps `kcl-loops`, `kcl-basis`, `kcl-backward` · One missing proof, such as that the loops span all balanced currents, cuts a 2.75-point group to 0.25, even when the numbers are correct. This is consistent with the task's explicit "zeige", but it makes the pass mark of 10 of 12 very sensitive. · Reason for the label: this is a design and weighting remark, not an error.
- **note** · general · The parts mirror the teaching examples almost one-to-one. The tree/cycle split of the extension edges is the only clearly new step, so unfamiliarity is moderate. · Reason for the label: this is a remark on demand level, not a defect.
- **note** · general · The course links only Final, Problem 9(a). Final, Problem 9(b) and 9(c) also touch the nullspace and currents, and the key concedes that 9(c) is inconsistent as printed, so it is a weak benchmark. · Reason for the label: this is a remark on the link, not a flaw in the task.
- **listed (F)** · task item 2 · The task does not restate that positive current runs along the edge direction. · Reason for the label: this convention is taught in goal 2 and fixed by Aᵀy = 0, so a careful learner is not misled.
- **listed (E)** · task item 3 · "Wie viele zusätzliche Kanten sind nötig" could read as a minimum. · Reason for the label: the count of 5 is forced by connectivity, 8 nodes and cycle dimension 4, so no learner reaches a different answer.

Overall level: comparable

Verdict: confirmed

