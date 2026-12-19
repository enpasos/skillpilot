# Level comparison · Ein Graph und seine Inzidenzmatrix

| | |
|---|---|
| Block | Ein Graph und seine Inzidenzmatrix (`2cce85f6-12ec-5d6e-b2b1-d4b36741f37d`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:b06112c8f713dfc9759ed0bef92a8286877df968ec5f728ac7bac324683296e8` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

| # | Skill the task examines | Exam problems that examine it |
|---|---|---|
| S1 | Incidence matrix of a directed graph, `Ax` as potential differences, N(A) and rank from "constant on a connected graph" | Final 9(a), 9(b) (N(A) appears as the nullspace of AᵀA); as a step: Quiz 1 P2(a),(b), P3(b), Final 1(b),(c) |
| S2 | Grounding a node → independent columns (a short proof) | No problem examines it. The nearest are Final 9(b) (a rank statement) and the short "show/prove" items Final 8(a),(b), Quiz 3 P1(c), P2 |
| S3 | Reverse question: potentials from some differences, the missing differences, all solutions (particular + nullspace) | Quiz 1 P1, P4(a),(b), Final 1(d), Final 9(c) |
| S4 | Kirchhoff node rule as a row of Aᵀy = 0, loop currents as a basis of N(Aᵀ), all currents with two prescribed values, uniqueness | Final 9(a) (dim N(Aᵀ)), 9(c) (currents from KCL); as a step: Quiz 1 P2(a), Final 1(c), Quiz 2 P1(b) |
| S5 | Own spanning tree, rows as a basis of C(Aᵀ), tree test on given edge sets, a null combination of rows from a loop | No problem examines it. As a step: Final 1(b),(c), Final 8(c), Quiz 1 P2(b) |
| S6 | Euler formula, edge count and loop count in an extended graph, derived via an extended tree | No problem examines it. As a step: dim N(Aᵀ) = m − r in Final 9(a), Quiz 1 P3 |

## 2. Demand

- **S1.**
  - Exams: routine computation (write A, rank, dimension of a nullspace), mostly with a short reason.
  - Task: the matrix is routine, and N(A) and the rank must be derived "without elimination" from the differences. That adds justification, which is comparable to or slightly above the exams.
- **S2.**
  - Exams: rank and nullspace are stated, with no independence argument.
  - Task: a short proof, which is justification type. This is a bit above Final 9. It is equal in kind to the proof items of Final 8 and Quiz 3.
- **S3.**
  - Exams: elimination-based consistency checks (Quiz 1 P4(b)), complete solutions (Quiz 1 P1, Final 1(d)).
  - Task: four substitutions along a tree, then "add a constant vector". This is reverse-question type. The computation is lighter than Quiz 1 P4(b) or P1(b), but the idea (compatible b, solution set = particular + N(A)) is the same.
- **S4.**
  - Exams: Final 9(c) needs a small linear system and Ohm's law.
  - Task: no real arithmetic (two coefficients), but it asks for a basis proof via m − r, and for uniqueness from the directed edges. Transfer to a new graph and justification are above Final 9. Computation is below it.
- **S5.**
  - Exams: nothing on trees. Independent rows and bases occur only as routine steps.
  - Task: a tree test on a 5-node graph, a basis claim, and a loop-based dependency. This is transfer plus justification, with trivial arithmetic.
- **S6.**
  - Exams: only the count m − r.
  - Task: one-line arithmetic (m = 11), plus a verbal derivation from both graphs. The reasoning demand is of the "explain in words" type of Quiz 1 P3(b), P4(a), so comparable.

## 3. Steps and workload

- **Task.** About 25 separate requests, of which about 12 need a written argument. A well-prepared student needs roughly 40 min (range 35–50). My rough split is Part 1 ≈ 14 min, Part 2 ≈ 13 min and Part 3 ≈ 15–20 min.
- **Final 9.** About 9 short requests. By points and content, I estimate 12–15 min. The task has similar points (12 vs 11) but about 2.5–3 times the requests.
- **Quiz pace.** At 100 points per hour, 12 points is about 7 min. The task is far denser than that. Even the heaviest 40-point quiz problems (Quiz 2 P3, Quiz 3 P1, about 24 min) are lighter.
- **Fairness.** The learner's time budget is not stated, so I cannot call this clearly unfair. It would be too tight as a one-hour in-session task and acceptable as a take-home task.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| S1 | comparable | Same content as Final 9(a),(b), with extra justification demanded. |
| S2 | above | A real short proof, where the exams only state rank. |
| S3 | comparable | Same idea as Quiz 1 P1, P4 and Final 1(d). The computation is lighter. |
| S4 | comparable | Justification and transfer are above Final 9(a),(c). Computation is below Final 9(c). |
| S5 | comparable | Not examined. At step level (basis, independence, dimension) it matches the exams. |
| S6 | comparable | Not examined. The arithmetic is trivial, the explanation demand is typical of the "in words" items. |

The whole task is comparable. The computational peak of the network problem (the AᵀA / Ohm's-law system of Final 9(b),(c)) is not tested here. This is offset by broader and more justified reasoning, so no examined skill is clearly below the exam level.

## Findings
- **fix** · item 1 (inc-matrix) · The sign convention is not stated in the task. It never says that a potential difference "along an edge" is end minus start, or that A has −1 at the start node and +1 at the end node. The rubric requires exactly this. A learner who uses the opposite (equally valid) convention gets negated potentials and b₃, b₆ and loses points. State the convention.
- **fix** · item 2 (kcl-backward) · "alle Ströme, die die Regel erfüllen" is ambiguous. It could mean only the node-5 rule, which gives infinitely many solutions and contradicts "genau eine Lösung". Say "die Knotenregel an allen fünf Knoten (Aᵀy = 0)".
- **fix** · item 3 (tree-choose, model solution) · The model solution asserts that the rows of the chosen tree are linearly independent without an argument, while the rubric demands one (leaf argument or cycle-freeness). The model solution should show it, for example a leaf node's column singles out one row, or a dependency among rows would give a loop.
- **note** · general (scoring weights) · The weights do not follow effort. inc-ground earns 2 P for one short argument. inc-backward (0.5 P) covers four results plus the "other potentials", and tree-test and tree-loop (0.25 P each) need two justified decisions or a combination plus its reason. With a pass mark of 10/12, the weights could be rebalanced.
- **note** · general (workload) · About 40 min of written work for 12 points is roughly 2.5–3 times the load of Final 9. State the intended time, or trim or split the task if it is meant to be done in one sitting.
- **note** · general (coverage) · The AᵀA (Laplacian) matrix, its nullspace, and Ohm's law with solving for potentials from boundary values (Final 9(b),(c)) are not examined. As a way to raise demand, add a part that computes AᵀA for this graph and solves a reduced system with grounded node 5. The published Final 9 solution itself notes that part (c) as printed has no solution and describes an intended variant, so use it only loosely as a yardstick.
- **note** · item 2 and the intro (scaffolding) · The task hands over the two triangles and their orientation ("Bestimme … die beiden Dreiecke"). The exams are more open. To raise demand, ask for the fundamental loops of the learner's own spanning tree.
- **note** · item 3 (tree-euler) · The form of the Euler formula (nodes − edges + loops = 1) and the link "Kreisraum = N(Aᵀ)" are not stated in the task. Accept equivalent m − r counts explicitly in the rubric.

Overall level: comparable

Verdict: confirmed
