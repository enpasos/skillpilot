# Level comparison · Transponierte, Permutationen und Symmetrie

| | |
|---|---|
| Block | Transponierte, Permutationen und Symmetrie (`502ed605-a898-56e5-9f81-c4e0222622d4`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:4cdd9dc3a06ea63bbe175105d17adea420be6dcb2deee829b31c97c361fa84df` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

The task examines four skills.

| Skill | Task part | Mapped exam problems |
|---|---|---|
| S1. Transpose rules: shapes, (AB)ᵀ = BᵀAᵀ, (Mᵀ)⁻¹ = (M⁻¹)ᵀ with a justification | 1 | No problem examines it alone. It is a step in Quiz 2, Problem 2(b) (symbolic derivation with Q, R and a transposed inverse). It is also used in Final, Problems 3(a) and 3(c) (order of factors and inverses) and in Quiz 3, Problem 2(b). |
| S2. Permutation matrices: build P from a row order, P⁻¹ = Pᵀ, column order of AP, counting | 2 | No exam problem examines it. The nearest is Final, Problem 5(b), where the rotation that cycles the unit vectors is a cyclic permutation matrix, used with A³ = I and its eigenvalues. |
| S3. PA = LU with one row exchange, check of a row, reverse question for a parameter and a new row order | 3 | Final, Problem 1(a) (LU of a 3×4 matrix, no exchange). Quiz 1, Problem 1(b) (product of elimination matrices, its inverse, reconstructing A from R). No exam problem has a row exchange. |
| S4. Symmetric matrices: condition for symmetry, RᵀR with a parameter, one-line proof that RᵀR is symmetric | 4 | No problem asks for this directly. It is used as a given fact in Quiz 3, Problem 1(a) (H = Hᵀ, H² = I), Quiz 3, Problem 2 (positive definite symmetric matrices), Final, Problem 6(c) (AᵀA and AAᵀ), and in AᵀA computations in Quiz 3, Problem 3(c), Final, Problems 2(b) and 9(b). |

The course links no exam problems to this block. S2 and S3 (row exchange) have no exam counterpart, so I judge them by how the exams use the same ideas as steps.

## 2. Demand

- **S1.** The task has a numeric shape and entry check, which is routine. It also has one transfer-and-justify item: the transposed inverse, justified by transposing M·M⁻¹ = I with the factor order reversed. Quiz 2, Problem 2(b) is symbolic and multi-step, with transposes, an inverse of a product and simplification. The task is lighter in algebraic fluency but adds an explicit justification.
- **S2.** Building P and P⁻¹ is routine. The column-order question for AP is a mild transfer. The counting question (4! and 2!) is a small combinatorial reasoning step with no exam counterpart. Final, Problem 5(b) uses a permutation matrix only implicitly.
- **S3.** The factorization is routine, with integer multipliers (one of them 0). The row check is a small justification. The parameter question is a reverse question: find d, then find a row order that avoids a further exchange. The exams do the LU factorization without exchanges, so the row exchange and the reverse question go beyond them. Quiz 1, Problem 1(b) is also a reverse question, from R back to A, but it needs no exchange.
- **S4.** Reading off a and b is routine. RᵀR with a parameter, then solving for c, is routine. The one-line proof is a short justification. The exams use symmetry in deeper settings (eigenvalues, definiteness, rank), which belong to later chapters than this block.

## 3. Steps and workload

| Part | Steps | Estimated time (well-prepared student) |
|---|---|---|
| 1 | about 5 | 6–7 min |
| 2 | about 6 | 6–7 min |
| 3 | about 9 | 10–12 min |
| 4 | about 5 | 5–6 min |
| Total | about 25 | 28–32 min with the written working |

- **Quiz comparison.** Pro rata, 16 points on the quiz scale would be about 10 minutes, so the task is about three times that. The task has its own 16-point scale and no stated time. Its four parts take about 7 minutes each. Quiz problems of 25–40 points take about 15–24 minutes each.
- **Final comparison.** Final problems of 11–12 points have 3–4 parts each. The task's 16 sub-parts are about half of a final's content.
- **Fairness.** The workload is roughly half a quiz hour, which is fair.
- **Mapped problems.** Quiz 1, Problem 1(b) (10 points, about 6 minutes) and Final, Problem 1(a) (one part of a 12-point problem) each take less time than task part 3. Part 3 does more: an exchange, a check and a reverse question.

## 4. Judgement

- **S1:** comparable, at the lower end. It is numeric where Quiz 2, Problem 2(b) is symbolic, but it adds a justification.
- **S2:** comparable to above. No exam problem asks for P, P⁻¹ or column permutation, and counting is beyond the exams.
- **S3:** comparable to above. The elimination is small, but the exchange, the check and the reverse question exceed what Final, Problem 1(a) and Quiz 1, Problem 1(b) demand.
- **S4:** comparable, at the lower end. The proof is one line, which matches how the exams use symmetry as a step. The deeper exam uses (definiteness, spectral facts) belong to later chapters.

I found no mathematical errors in the task or the official solution. I checked the shapes, the entry 13, the transposed inverse, P, P⁻¹, the column order 3, 2, 4, 1, the counts, L, U, the row check, d = 0, both orders 2, 3, 1 and 3, 2, 1, a = 4, b = −3, RᵀR and c = −2. No other order works for d = 0, and the rubric points add up to 16.

## Findings

- **fix** · task item 1, scoring step `transpose-inverse` · The given M⁻¹ is its own inverse (its square is I), so M = M⁻¹ and the asked matrix equals Mᵀ. A learner who computes M, or who wrongly writes Mᵀ, gets the point for the matrix without using the rule. Choose an M⁻¹ that is not an involution.
- **fix** · scoring step `palu-upper` · It bundles 0.25 for U, 2 points for "the coherent factor pair" and 1 point for the check. There is no split for the case where U is right and L wrong or the reverse, and the 2 points overlap with `palu-lower`. Split them into stated sub-criteria.
- **fix** · scoring step `permutation-inverse` · The rubric requires "P⁻¹ = Pᵀ and checks PᵀP = I", but the task asks for P⁻¹ and the check P⁻¹P = I. State whether a numeric 4×4 multiplication suffices, and whether a P⁻¹ found by undoing the row order earns the points.
- **fix** · general (pass mark and weights) · With 13 of 16 points required, a learner can drop 3 points. Dropping the symmetric proof (2), the counting (0.5) and the d-question (`palu-backward`, 0.25) still passes at 13.25. The reverse-question and justification skills therefore need not be shown, and the d-question at 0.25 is under-weighted for its demand.
- **note** · general · The generic wording about "Einheiten-, Rundungs-" errors is irrelevant here, and the task states no time or aids. State them so the workload can be judged against a real limit.
- **note** · task item 1 · To raise the demand towards Quiz 2, Problem 2(b), add a symbolic part, for example derive the transposed inverse of a product of three factors, or prove (AB)ᵀ = BᵀAᵀ entrywise.
- **note** · task item 3 · The row exchange is dictated ("Vertausche die Zeilen 1 und 2"). To raise transfer, let the learner choose the exchange, or use a 4×4 matrix that needs a second exchange.
- **note** · task item 4 · The symmetry proof is one line. To raise the demand, add a second proof such as R Rᵀ being symmetric, or a statement that connects symmetry with a rank or definiteness property as in Final, Problem 6(c).

Overall level: comparable

Verdict: confirmed
