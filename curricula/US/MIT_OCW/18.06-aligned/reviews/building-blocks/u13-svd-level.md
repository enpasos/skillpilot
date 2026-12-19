# Level comparison · Singulärwertzerlegung

| | |
|---|---|
| Block | Singulärwertzerlegung (`ca65d95e-b374-50e5-bcc4-ee6de16097c2`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:41883964e7c2182b28b9d3a7d50154f7ddfbc18ecf1c62c67f35e73fd087fd18` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Review of the closing task "Singulärwertzerlegung"

I recomputed every number in the task and the model solution: the decompositions of A, S, G, R and C, the orthogonality checks, the norms and the left-null-space check. All are correct.

## 1. Skills and mapping to the exams

| # | Skill | Exam problems that examine it |
|---|---|---|
| S1 | SVD of a nondiagonal 2×2 matrix: eigenpairs of AᵀA, σ = √λ, u = Av/σ, check on a column | Quiz 3, Problem 3(c) (a 2×2 matrix whose AᵀA is already diagonal); Final, Problem 6(a) (eigenpairs of AᵀA and AAᵀ) |
| S2 | Justify \|det A\| = ∏σ | None directly. Proof-type steps appear in Quiz 3, Problem 1(a) and Final, Problem 8(a). |
| S3 | Maximum and minimum of ‖Ax‖, and the image ellipse (axes, semi-axes) | None |
| S4 | SVD of a symmetric matrix from its eigenpairs, with sign handling for a negative eigenvalue | None as such. Eigenpairs of symmetric matrices are used in Quiz 3, Problem 1(b)–(c), Quiz 2, Problem 3(c)–(d) and Final, Problem 5(c). |
| S5 | Construct a matrix with prescribed σ and a prescribed input/output direction (reverse question) | None for SVD. Reverse construction in other settings: Final, Problem 3(a); Quiz 1, Problem 1(b). |
| S6 | Full SVD of a rank-one 2×3 matrix with an orthonormal basis of the null plane, plus orthonormal bases and dimensions of the four subspaces | Final, Problem 6(a) (rank-one matrix, orthonormal eigenvectors including the null directions). Subspace bases: Quiz 1, Problem 2(a)–(b); Quiz 2, Problem 1(b); Final, Problem 1(c); Final, Problem 9(a). |
| S7 | SVD of the transpose | None directly. Final, Problem 6(a) treats the AᵀA/AAᵀ pair. |
| S8 | Rank-one decomposition (reduced form and outer products) | Final, Problem 6(a) (rank-one matrix); Quiz 3, Problem 3(c) (columns of U and V assembled) |
| S9 | Construct a 3×2 matrix of rank 2 with prescribed σ and prescribed left null line; explain the free column of U | None. Nearest are Quiz 2, Problem 1(b) and Final, Problem 5(c), where a null space is described rather than constructed. |

**Check of the links.** Both links are appropriate. Quiz 3 Problem 3(c) maps to S1. Final Problem 6(a) maps to S6 and S8. They cover only a small part of the task. S2 to S5, S7 and S9 have no exam problem. For these I judge the level by the steps the exams use inside other problems (eigenpairs, null-space bases, proof of a short identity).

## 2. Demand per skill

- **S1.** Routine computation. The task asks for more than the exam does: Quiz 3 Problem 3(c) can be solved by inspection, while here AᵀA is a full 2×2 matrix, the eigenvalues come from a quadratic, v must be normalised, and the sign coupling of u is required. Final Problem 6(a) asks for similar eigenwork but no assembled SVD.
- **S2.** Short justification with the product rule and |det Q| = 1. Comparable to the proof steps in Quiz 3 Problem 1(a) and Final Problem 8(a).
- **S3.** Transfer, with an interpretation of the SVD (ellipse). No exam problem examines it. The demand is small, because it follows directly from ‖Ax‖² = Σσᵢ²cᵢ².
- **S4.** Transfer. The learner must see that the singular values are |λ| and that a negative eigenvalue flips a sign in U. This is a conceptual step no exam asks for.
- **S5 and S9.** Reverse questions. S9 is clearly harder than the exam constructions: an orthonormal basis of a plane perpendicular to a given vector must be found, then the SVD built, the free column of U explained, and the left null space argued from the factors. No exam asks for a matrix with a prescribed SVD structure.
- **S6.** Routine computation plus transfer. The full 2×3 SVD needs an orthonormal basis of a plane given by a normal vector. Final Problem 6(a) asks for the same kind of eigenvectors, but as one part of an 11-point problem.
- **S7.** Short transfer, which the exams do not ask for.
- **S8.** The task requires both the reduced and the full form and numeric outer products. The exams use rank-one structure only as a step.

## 3. Steps and workload

- **Task, part 1.** About 35 steps: AᵀA, eigenvalues, v, u, check, determinant argument, stretch and ellipse, S, G with a check. I estimate 25–30 minutes for a well-prepared student without a calculator.
- **Task, part 2.** About 35 steps: the rank-one factorisation, the null-plane basis with checks, U, Σ and Vᵀ, the four subspaces, the transpose, C with all checks, the full and reduced forms, and the explanation. I estimate 30–35 minutes.
- **Total.** About 60 minutes, possibly up to 70, for 15 points.
- **Quiz comparison.** Pro rata, 15 points of a quiz is about 9 minutes. Quiz 3 Problem 3(c) is a part of a 30-point problem and corresponds to about 5–6 minutes. The task is therefore roughly 6 to 7 times the quiz rate.
- **Final comparison.** The final problems carry 11 points each. Final Problem 6 (three parts) covers less than either half of this task.
- **Reading.** I judge this heavy but acceptable for a cumulative closing task of a whole unit, assuming the learner has a session of an hour or more. It is the upper limit of what is fair.

## 4. Judgement per skill

| Skill | Judgement | Reason |
|---|---|---|
| S1 | above | A full nondiagonal 2×2 SVD with sign coupling, where the exam example is diagonal after AᵀA. |
| S2 | comparable | A short product-rule justification, like the exam proofs. |
| S3 | above | No exam problem asks for it. It is also a small step. |
| S4 | above | Sign handling for a negative eigenvalue and the restriction on the method have no exam counterpart. |
| S5 | above | A reverse SVD construction, absent from the exams. |
| S6 | above | A full 2×3 SVD with a null-plane basis plus four subspaces, where Final Problem 6(a) is only a part of its problem. |
| S7 | above | Not examined. A short step. |
| S8 | comparable to above | The exams use rank-one structure only as a step. Here it must be produced and presented. |
| S9 | above | A construction with a prescribed left null line, the free column and a justification. |

No skill is below the exam level. Overall the task is above the exam level, and the workload is high but fair.

## Findings

- **note** · general · The workload is about 60 minutes of hand computation for 15 points, roughly 6 to 7 times the quiz rate. This is acceptable only if the learner has at least an hour. If time is short, shorten part 1 (e.g. drop S or the ellipse question) rather than weaken the core items.
- **fix** · general · The pass mark of 12 can be reached while omitting skills the task names, such as the symmetric SVD, the construction of G, the determinant argument, the stretch and ellipse questions, the four subspaces, the transpose and the free column of U. These items carry 0.25–0.5 points each and together less than 3. The core items alone (sv-sigma, sv-u, sv-factor, fs-rank-one, fs-complete, fs-shapes, fs-build) total 12.25. Raise the weights of the reverse construction G and the symmetric case, or make some of them required.
- **fix** · task item 2 · "Eine Darstellung durch zwei numerisch bestimmte äußere Produkte genügt" is ambiguous. It can be read as releasing the learner from the full 3×2-Σ decomposition and the third column of U, which the task and fs-shapes/fs-free still require. State whether it applies only to the reduced form of C.
- **fix** · sv-det · The model solution says the orthogonal matrices U and V have determinants "1 und −1". Each has determinant 1 or −1, as the rubric text itself says. Correct the model solution accordingly and state |det U||det V| = 1.
- **note** · general · The exam links cover only S1 and part of S6/S8. Add Final Problem 6(a) for S1 and S8, Quiz 1 Problem 2 and Final Problem 1(c) for subspace bases, Final Problem 3 for the reverse construction, and Final Problem 8(a) for the justification. Mark S3, S4, S5, S7 and S9 as having no exam counterpart.

Overall level: above

Verdict: confirmed
