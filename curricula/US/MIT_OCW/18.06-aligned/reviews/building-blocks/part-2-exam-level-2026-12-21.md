# Level comparison · Teil II verbinden

| | |
|---|---|
| Block | Teil II verbinden (`8e630992-f976-5d0e-9b9a-25a1b98e60a8`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:eb644a644ee29678c0ba9febb93d83955c63f6620aa4eb0c4e16394f90b2fdcb` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task, Teil II (Linear Algebra, SkillPilot)

## 1. Skills and mapping to MIT 18.06 Spring 2010

| Skill examined | Task item | Closest MIT problems (exam and number only) |
|---|---|---|
| A. Eigenvalues, eigenvectors, trace and determinant of an orthogonal projection, derived from the idempotency relation | Task 1, first half | Quiz 2, Problem 1(c); Final, Problem 5(c) |
| B. Matrices built from a projection and the identity: invertibility and inverse, orthogonality, reflection, determinant by subspace dimension | Task 1, second half | Quiz 3, Problem 1(a)–(d). For the eigenvalue-of-the-inverse step only: Quiz 3, Problem 2(a). Structural link: Quiz 2, Problem 3(c)–(d). No direct item for forming the inverse of a shifted projection. |
| C. Tridiagonal determinant families: cofactor recursion, first-order system, closed form, growth rate, parameter and corner variants | Task 2 | No direct item. Constituents: Final, Problem 7(b)–(c); Quiz 2, Problem 3(a); Final, Problem 4(a)–(c); Quiz 3, Problem 3(a)–(b). |
| D. Gram–Schmidt lengths as area and volume; Gram determinant equals area squared via QR; determinant cross-check | Task 3 | No direct item. Constituents: Final, Problem 6(b); Final, Problem 7(b); Quiz 2, Problem 2(b)–(c). |

**Course links (Quiz 2, Problems 1–3).**
- Problem 1 matches skill A.
- Problem 3 matches B and C only indirectly. It is a determinant family solved by row operations or spectrum, not by recursion.
- Problem 2 (least squares and QR) shares only the algebra step "orthonormal-column factor times triangular factor". It does not examine area or volume.

I found further problems in Quiz 3 and the Final that match better (see the table). No exam problem examines Gram–Schmidt-based area or volume, the Gram determinant as area squared, or the derivation of a determinant recursion. I judge those skills by the constituent steps the exams use.

## 2. Demand: comparison rows

| Task item | MIT subpart (paper points / proportional minutes) | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| 1, λ ∈ {0,1}, plane/complement assignment, four eigenvectors, trace and determinant | Quiz 2, 1(c) (group 1a–c: 30 / 18 min); Final, 5(c) (whole problem 11 / 19.8 min) | Eigen-structure of a plane or line projection by geometry, without computing P | Both exam parts give the geometric facts and use ℝ³. The task requires a proof from idempotency, uses ℝ⁴, and requires the complement basis from a 2×4 system. It also asks for justification of multiplicity by independence and for the general singularity argument. **Above.** |
| 1, M = aP + bI: invertibility, inverse, verification | No direct item. Constituent: Quiz 3, 2(a) (group 2a–c: 30 / 18 min), eigenvalue of an inverse | Eigenvalues of a derived matrix and of its inverse | The task is a parametrized construction with a verification step. The exam step is a one-line argument. **Above** (no direct comparator). |
| 1, classify all orthogonal (a,b); reflection action; determinant by dimension k | Quiz 3, 1(a)–(d) (group 40 / 24 min) | Symmetric matrix squares to identity; eigen-structure of a reflection; trace or determinant | The exam fixes the matrix and proves it directly for a general unit vector. The task is a reverse classification over all (a,b), has a parameter k, and adds a general singularity proof. **Comparable to above.** |
| 2, first-row cofactor recursion for general n, initial values | Final, 7(b)–(c) (whole problem 11 / 19.8 min); Quiz 2, 3(a) (group 3a–d: 40 / 24 min) | Cofactor or row-operation determinant | The exam uses fixed 4×4 matrices or a hinted family. The task requires a proven recursion for every n≥3, identification of submatrices, three families, and a corner variant. **Above.** |
| 2, system u_{n+1} = Au_n, closed form, growth with nonzero-coefficient check | Final, 4(a)–(b) (11 / 19.8 min); Quiz 3, 3(a)–(b) (group 3a–c: 30 / 18 min) | Expand the start vector in eigenvectors and propagate | The exam is a Markov limit, a differential equation or complex eigenvalues. The task requires a closed form for all n, a dominance argument and a coefficient check. **Above.** |
| 2, backward questions: which c gives growth factor 5; which x keeps the sequence bounded | Final, 4(c); Final, 2(c) | Reverse question: which start or data kills or selects a mode | The task is parametrized over a whole family, with a uniqueness argument. **Above.** |
| 3, Gram–Schmidt step, B, area, geometric reason | Final, 6(b) (11 / 19.8 min whole problem); Quiz 2, 2(c) (group 2a–c: 30 / 18 min) | Gram–Schmidt on columns; orthonormal projection | Final 6(b) asks for the output of the process on dependent columns. The task runs the step on independent vectors with non-integer ratios, in three steps up to C. **Above.** |
| 3, det(GᵀG) = (det R)², relation to area | Quiz 2, 2(b) (group 30 / 18 min): same algebra, different purpose | Orthonormal-column factor times triangular factor | No exam item uses the Gram determinant as area squared. **Not comparable.** The task is at least as demanding as the constituent. |
| 3, volume from lengths, cross-check with det K via K = QR | Final, 7(b) (identify the region whose volume the determinant gives) | Determinant as volume | The exam only identifies the region. The task constructs the height and links it to det through QR. **Above.** |

## 3. Steps and workload

I count independent steps, not points.

- **Task 1:** about 16 steps. These are the idempotency derivation, assignment, nullspace basis and checks, multiplicity, trace and determinant, singularity proof, invertibility, inverse and verification, M², pairs, reflection action, determinant, and k. I estimate 30–45 minutes.
- **Task 2:** about 19 steps. These are first-row expansion, D₁ and D₂, system, eigen-data, decomposition, closed form and checks, growth, E_n recursion and A_c, dominance and the nonzero coefficient, uniqueness of c, last-row recursion, U₂, x-dependent decomposition, closed form, bounded x, and growth. I estimate 55–85 minutes.
- **Task 3:** about 11 steps. I estimate 30–50 minutes.
- **Sum of ranges:** 30 + 55 + 30 = 115 and 45 + 85 + 50 = 180, so 115–180 minutes. This is my estimate, not an official limit. The task states no time limit.

**Comparison with the papers.**
- A quiz allots 60 minutes to three problems of 30–40 marks each (18–24 minutes per problem).
- A Final problem is 11–12 marks, about 20 minutes. The Final is 180 minutes in total.
- Task 2 alone is longer than a whole quiz and about three Final problems.
- The whole closing task is two to three quiz lengths and approaches one Final length. It covers only three topics, so its time per topic is far higher than in the exams.
- My time estimates for individual steps are uncertain by roughly ±30%.

## 4. Judgement per skill

- **A (projection eigen-structure):** above. It requires a proof from idempotency, ℝ⁴, and a basis of the complement. The exams ask for geometric reading in ℝ³.
- **B (aP + bI):** comparable to above. Quiz 3, Problem 1 matches the reflection pair, but the task adds a full classification and a parametrized determinant. The inverse construction has no direct comparator.
- **C (recursions):** above. There is no direct item. Every constituent is demanded at least at exam level, and the scale and reverse questions go well beyond.
- **D (area and volume via Gram–Schmidt):** above relative to the constituent exam uses, but no direct comparator exists. Hence the limitation is that the exam benchmark for Gram–Schmidt area and volume is inferred, not evidenced by a direct item.

## 5. Connecting block

- The task consists of three self-contained problems, one per goal. There is no cross-problem integration.
- Within each problem, several earlier topics are combined. Examples: nullspace, orthogonal complement, inverse, orthogonal matrices; cofactors, eigenvalues, difference equations; Gram–Schmidt, QR, determinant.
- The structures follow the examples in the goal texts closely:
  - the shifted-projection inverse and the orthogonal-reflection test;
  - the dimension rule for the determinant of a reflection;
  - the tridiagonal family and the corner-entry variant;
  - the backward area-from-parameter question and the normal-vector height.
- The novelty is therefore mostly new numbers, plus the classification of all (a,b), the growth-5 parameter search, and the volume cross-check through QR.
- This is evidenced as near transfer, not an unfamiliar problem. The MIT papers are also mostly separate sub-problems, so I do not count this against the task.

## Findings

- **note** · general · Workload: I estimate 115–180 minutes (Task 1: 30–45, Task 2: 55–85, Task 3: 30–50) against 60-minute quizzes and a 180-minute Final. Task 2 alone exceeds a whole quiz. Combined with a pass mark of 17/20, this is heavy, but there is no stated time limit and the task can be split across sittings. · Reason for the label: the load is high, but I cannot show it is clearly unfair, so it is a wish about demand and time, not category L.
- **note** · general · The task's three problems mirror the goal-text examples closely (shifted-projection inverse, reflection determinant, tridiagonal family with corner variant, area from a parameter, normal-vector height). Cross-topic integration is limited to within each problem, and the closing block is near transfer, not an unfamiliar combination. · Reason for the label: the standard compares against exam demand, and exam problems are similarly separate; this affects emphasis, not correctness.
- **note** · general · No direct MIT item exists for the derivation of a determinant recursion, or for Gram–Schmidt area and volume and the Gram determinant as area squared. The comparison rests on constituent steps (Final, Problem 6(b); Final, Problem 7(b); Final, Problem 7(c); Quiz 2, Problem 2(b); Final, Problem 4). The course's link to Quiz 2, Problem 2 is indirect, since it shares only the QR algebra. · Reason for the label: it is a limitation of the benchmark, not a defect of the task. The task meets or exceeds every constituent demand, so confirmation is not withheld.
- **note** · steps `rec-cofactor`, `rec-minor`, `rec-solve`, `rec-growth`, `rec-backward`, `rec-corner`, `rec-corner-split` · Weighting: the plain first-row derivation, the closed form and the growth (1.25 points in total), plus the c-search (0.5), carry little. The corner family carries 4.25 of Problem 2's 6.0 points. The recursion derivation can be credited both in `rec-corner` (0.5) and in the first point of `rec-corner-split`. A script that skips all of the plain D_n work and the c-problem can still reach 18.25 and pass, since neither is among the indispensable performances. · Reason for the label: all asked results carry some points, so this is not category D, and the skill is shown again in the corner family. It is a distribution wish.
- **note** · general (joint caps) · Joint caps are severe relative to step weights. Missing one of `proj-inverse`, `proj-orthogonal` and `proj-reflection` leaves the three together at 0.25. Missing a QR link can cap `vol-gram` and `vol-qr` at 0.5 together, even though the area link is complete. These follow explicit task requests and the indispensable-performance design, but they make an 85% pass mark brittle. · Reason for the label: the caps are explicit and match what the task asks for, so no correct route is wrongly penalized (not category C). It is a wish about point distribution.
- **listed (E)** · step `vol-qr` · The instructions for combining the three caps (vol-gram with vol-qr; vol-height with vol-qr; the "shortening" and "subtracting" order) are hard to apply when only the volume link is missing. · Reason for the label: every reading I tried leaves such a script below 17 (for example about 15.75 at best), so graders would not reach a wrong pass or fail result.
- **listed (E)** · task item 1 (last paragraph) · "die Matrix mit a>0" could be read as any M with a>0. The sentence follows the orthogonality question, so the referent is the orthogonal pair (2,−1). · Reason for the label: the context and the next sentence ("diesmal …") make the intended matrix clear, so a careful learner is not misled. The rubric also fixes it as 2P − I.

Overall level: above

Verdict: confirmed

