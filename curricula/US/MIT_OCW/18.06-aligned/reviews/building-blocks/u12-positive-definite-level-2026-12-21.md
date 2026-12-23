# Level comparison · Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$

| | |
|---|---|
| Block | Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$ (`d093d65a-097b-59c9-8b24-87fd37b76b4f`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:39fa540f979fc6bf92c88dc2480d90ec682064b586a9c88c95e263f377a33a33` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review: closing task "Positiv definite Matrizen, Ellipsen und A^T A" (block 30 of 38)

## Preliminary checks

I recomputed every number of the task and the model solution, and all of it is correct. This covers the three leading minors of K_c and the threshold c > 1/6. It also covers the boundary eigenvector, the weighted squares of K_2, and the form matrix N with its negative test vector. On Q2 I checked A^T A, the column dependence of B_k at exactly one k and its kernel vector, and the second kernel line of C (the two lines meet only at 0). The threshold 1/9 is also correct. On Q3 I checked the eigenpairs of E, the axis endpoints and their substitution check, the level-4 lengths, and F in both of its representations. I also checked the eigenvalues and eigenvector of H, and the form value on the line through the negative-eigenvalue direction.

The scoring weights sum to 6.00 + 4.75 + 9.25 = 20. The four ceilings of 16.75 follow from the weights and the partial points.

The course's two links are accurate. Exam 3 Problem 2 is about positive definiteness: the inverse, orthogonal similarity, and a block matrix that is semidefinite but not definite. Final Problem 6(a) is about the spectra and orthonormal eigenbases of the two Gram matrices of a rank-one 3×2 matrix. Final Problem 6(c) is about why AA^T of a tall matrix cannot be positive definite, and about the test on A for A^T A.

## 1. Skills and mapped MIT problems

| Skill | Exam problems that examine it |
|---|---|
| S1: test positive definiteness (criteria, parameter threshold, boundary case, weighted squares, indefinite case, minimum without derivatives) | Quiz 3, Problem 2(b) (name and apply a test) and 2(c) (semidefinite but not definite). The linked Final, Problem 6(c) touches the concept. No exam item asks for a pivot-weighted sum of squares or a minimum argument. |
| S2: A^T A, sums of semidefinite matrices, and the inverse | Quiz 3, Problem 2(a) (inverse). Final, Problem 6(c) (Gram matrix and a rank test on A). Quiz 2, Problem 2(a) (dependent columns). Final, Problem 9(b) (kernel of a Gram matrix) as a side comparator. No item asks whether a sum of two singular Gram matrices is definite. |
| S3: ellipse axes, reverse construction, hyperbola, circle, axis reasoning | No exam problem examines ellipse or hyperbola geometry. Only the eigen step has comparators: Final, Problem 6(a); Quiz 3, Problem 3(a); Quiz 2, Problem 3(c)–(d); Quiz 3, Problem 1(b)–(c) for rank-one structure. |

## 2.–4. Comparison rows, demand type, and judgement

| SkillPilot item | MIT subpart | Common operation | Differences (help, reasoning, transfer, scale) | Demand type | Judgement |
|---|---|---|---|---|---|
| Q1: decide V, W, K_2 and name the criterion | Quiz 3, 2(b); Final, 6(c) | Apply a definiteness test | MIT is abstract and general-n. The task uses concrete 2×2 and 3×3 matrices and leaves the test free. | Routine | Comparable in demand, below in abstraction |
| Q1: threshold in c, boundary eigenpair, semidefinite justification | Quiz 3, 2(c) (nearest); eigenvector steps in Quiz 2, 3(c)–(d) | Show semidefinite but singular | MIT proves a structured general-n case in an unfamiliar form. The task is one concrete 3×3 family. The family-limit argument is stated in the goal text. | Routine with one reverse step (finding c) | Below the exam on the abstract proof, comparable overall |
| Q1: weighted squares of K_2, minimizer, comparison with the boundary nullspace, N, negative vector, "no minimum" | No direct item. Quiz 3, 2(c) uses a quadratic form only inside its key. | Complete squares, read off the sign | Method is taught, with a 3×3 example of the same pattern. | Routine plus short justification and reverse (form → matrix) | Not benchmarkable. Step level is comparable to the exam's use. |
| Q2: A^T A with independent columns; B_k, dependent columns, kernel vector, shift c | Final, 6(c) second half; Quiz 2, 2(a) | Gram matrix is positive definite iff the columns are independent | MIT states it for an arbitrary tall matrix. The task is concrete with a parameter k and an explicit kernel vector. | Routine and reverse (find k) | Comparable |
| Q2: sum of two singular Gram matrices | No direct item. Nearest: Quiz 3, 2(c). | Combine nullspaces, or stack the matrices | The teaching text contains the same pattern. Only the data are new. | Near transfer | Comparable to slightly above in novelty for MIT, but fully taught |
| Q2: inverse is positive definite, and exact c < 1/9 | Quiz 3, 2(a) | Positive eigenvalues of the inverse, or the energy argument | The task adds the shift and sharpness of the bound, which is a small genuine transfer. | Proof plus a small transfer | Comparable to slightly above |
| Q3: axes and lengths of E, endpoints and check, level 4 | Final, 6(a); Quiz 3, 3(a) | Eigenpairs of a symmetric 2×2 | Final 6(a) also has a 3×3 case with a repeated zero eigenvalue and an orthonormal choice. | Routine | Eigen step slightly below the highest comparator. The ellipse reading has no benchmark. |
| Q3: build F from axis lengths and directions | No direct item. Constituent: Final, 3(a) and 5(b) (reconstructing a matrix from given data). | Assemble Σ λ_i q_i q_i^T | The formula is given in the goal text, and the direction pair is reused from the teaching example. | Reverse, low transfer | Not benchmarkable. Close to the taught example. |
| Q3: H is a hyperbola, a line that misses it, circles, general axis reasoning | No item | Read eigenvalue signs and principal-axis form | Taught with the same direction pair. | Justification, short | Not benchmarkable |

## 3. Steps and workload

I count about 32 separate deliverables: 13 in Q1, 8 in Q2 and 11 in Q3.

Time estimates for a well-prepared student, with uncertainty in each item:

| Block | Estimate |
|---|---|
| Q1 | 24–41 min |
| Q2 | 20–36 min |
| Q3 | 27–46 min |
| Total | about 70–125 min |

For comparison, Quiz 3, Problem 2 is worth 30 points, a proportional estimate of 18 min. Final, Problem 6 is worth 11 points, about 19.8 min. The whole quiz is 60 min.

The task is therefore roughly two to three times the proportional time of the two linked MIT problems. It also exceeds a full quiz. The task states no time limit and the available learner time is unknown. The two score scales are not converted.

## 5. Integration and part-exam check

This is a topical block, not a connecting part exam. Only moderate integration of earlier topics is visible: LDU and pivots, kernels, eigenvalue shift, and projectors.

Direct evidence from the teaching texts: Q2's sum part reproduces the taught stacking and kernel-line pattern with new numbers. In Q3, F and H reuse the taught direction pair (2,7)/(−7,2), and the matrix-from-axes formula is given verbatim in the goal text. The boundary-case argument for the family K_c is also stated in the goal text.

Everything about the exam level of the ellipse-specific parts (S3) is inferred. No exam item supports it. I confirm only the step-level comparison of the eigen computation. The task is therefore mostly near transfer, while the MIT problems on this topic (Quiz 3, Problem 2 and Final, Problem 6(c)) are less scaffolded.

## Findings

- **note** · general · Estimated workload is about 70–125 min for roughly 32 deliverables, against about 38 proportional minutes for the two linked MIT problems and a 60-minute quiz. The task states no time limit and the learner's available time is unknown, so fairness cannot be confirmed or refuted · Reason for the label: the standard calls a workload unfair only when it is clearly so, and this cannot be shown from the given conditions, so it is a note rather than blocking (L)
- **note** · Q3 (axes, F, H, circle, axis reasoning) · No exam problem examines ellipse or hyperbola geometry, so there is no direct comparator for roughly 9.25 of the 20 points. Only the eigen step is benchmarkable (Final, 6(a); Quiz 3, 3(a)), and there the task is slightly below the highest comparator. The geometric steps are close to taught examples. The level of the ellipse-specific parts is inferred, not evidenced · Reason for the label: the step-level benchmark shows no skill clearly below the exam level, so (L) does not apply, and it is a limitation of the evidence
- **note** · Q2 vs Final, 6(c) · The task never asks why AA^T of a tall matrix is singular, which is the first half of the linked Final 6(c). Only the A^T A test with a parameter is covered. The goal text does not teach that AA^T half either · Reason for the label: an incomplete overlap with a linked comparator, not an error and not a clearly lower skill
- **note** · scoring `build-inverse`, `build-ata`, `ell-hyperbola`, `pd-param` · These directly MIT-linked or goal-listed performances carry only 0.25, 0.5, 0.75 and 0.5 points. A learner may omit up to 3.0 points and still pass at 17. That total covers the whole inverse and A^T A discussion, the shift, the hyperbola and the circle. Each goal still has one indispensable performance (`pd-three`, `build-two`, `ell-axes`, `ell-backward`), but the inverse and A^T A skills of Quiz 3, 2(a) and Final, 6(c) are not enforced · Reason for the label: this is a matter of point distribution, and every asked result carries a point, so (D) and (L) do not apply
- **note** · general · Transfer is mostly near transfer. The sum of Gram matrices, the use of the same direction pair in F and H, and the matrix-from-axes formula appear in the teaching texts, while the exam items link several ideas in unfamiliar form. The task integrates only modestly across topics · Reason for the label: a remark about demand and novelty, not an error
- **listed (E)** · scoring `ell-hyperbola` · "Nullrichtung" in the line criterion can be read ambiguously (isotropic direction versus the zero vector) · Reason for the label: the same sentence requires d ≠ 0 and a checked d^T H d ≤ 0, so a careful grader reaches the right result

Overall level: comparable

Verdict: confirmed

## Addendum · 23 December 2026

After this reading, idea comics were added to all three goals of the block. The closing task, its model solution, its scoring and the lessons are unchanged. The reading is carried over to contentSha256 `sha256:9315e34bd56e4c11223150358d0adeca721d6bab91e02457828c89a38eec670f`. The check is recorded in [u12-positive-definite-acceptance-2026-12-23.md](u12-positive-definite-acceptance-2026-12-23.md).
