# Level comparison · Lineare Abbildungen, ihre Matrizen und ein Basiswechsel

| | |
|---|---|
| Block | Lineare Abbildungen, ihre Matrizen und ein Basiswechsel (`e55e49e3-f9de-5fe1-8461-81012eaeb083`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:8502fd17a4bedfe51aad7374694a3f79982b702df03c3e479a72fc7e6327fc51` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task "Lineare Abbildungen, ihre Matrizen und ein Basiswechsel"

I checked all numbers in the task, the model solution and the scoring.

- The solution is correct in every item. This covers the linearity decisions, both coordinate solves, the 3×2 standard matrix, the consistency contradiction and the line values.
- It also covers the matrix of G (four columns), the 82/−23 evaluation, the kernel basis, the composition row, and B, the eigenpairs, the reconstruction and the coordinate change in Part 3.
- The rubric's point sums are consistent: 9.75 + 5 + 5.25 = 20. All seven "indispensable" ceilings recompute correctly.
- Only the German text was supplied, so I could not check German/English divergence (category B).

## 1. Skills and mapping to the exams

| Skill examined | Exam problems that examine it |
|---|---|
| S1. Decide linearity, prove it for all inputs, refute with a numerical counterexample | None. No exam problem asks for a linearity decision or a counterexample. |
| S2. Reconstruct a linear map from images of a basis, find its standard matrix, check consistency of images of dependent vectors | Final, Problem 3(a) (closest). Final, Problem 3(b) and 3(c) are not examined by the task. |
| S3. Matrix of a map between matrix space and R² in chosen bases, applying it, full kernel with dimension from the rank, matrix of a composite | No direct item. Components: Quiz 1, Problem 2(a); Final, Problem 1(c); Final, Problem 8(c); Quiz 2, Problem 1(a) and 1(b). |
| S4. Change of basis (B from the action of H), same map in two bases, trace and determinant invariance, diagonalizing basis, reconstruction of the standard matrix, coordinate change between bases | Final, Problem 4(b) and 4(c); Quiz 3, Problem 3(a) and 3(b); Final, Problem 8(a); Quiz 2, Problem 3(c) and 3(d). |

The course links Final, Problem 3 and Problem 8(b) and 8(c). The checks:

- Problem 3(a) is genuinely examined by Part 1.
- Problem 3(b) (describing the column space of the map from the given images) and Problem 3(c) (invertibility condition and inverse from the given data) are not asked anywhere in the task.
- Problem 8(b) (subspace test) is not examined. The kernel of G is a subspace, but the task never asks for a check.
- Problem 8(c) is touched only in part. The task builds a basis of a matrix subspace and counts its dimension, but there is no construction by conjugation.

## 2. Demand and comparison (one row per comparison)

| SkillPilot item | Exact MIT subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| Part 1, linearity of five maps | None | Linear maps appear only as matrices, e.g. Quiz 2, Problem 1(a) | The exams never ask for a general proof or a counterexample. The task demands a proof for all inputs, an explanation of why one counterexample suffices, and a map on a matrix space. These are justification demands with no exam benchmark. |
| Part 1, coordinates, T(2,7), standard matrix | Final, Problem 3(a) (11 points of 100, about 19.8 min as a proportional estimate for the whole problem) | Basis images determine the map and give its matrix | The exam is symbolic and short. The task is numerical (3×2 target, a 2×2 inverse, a product, a check) and demands derivation. The computation is heavier, the idea is the same. |
| Part 1, F with three prescribed images, then the line | Final, Problem 3(a), the "which condition on which vectors" question | Dependence of the inputs restricts the images | The task turns the condition into two concrete reverse questions (a contradiction, and forced values on a whole line with existence). This is more than the exam asks. The text teaches a very similar inconsistent-data example and a family example. |
| Part 2, matrix of G in the two bases | No direct item. Closest: Final, Problem 3(a); Quiz 2, Problem 1(a), where the key's alternative builds a matrix column by column from images | Column rule: images of basis vectors written in the target basis | This is a new representation (matrices as vectors, non-standard target basis, four 2×2 coordinate solves). It is closely modelled on the taught symmetric-matrix example. |
| Part 2, evaluate on X, check | None | Matrix times coordinate vector | Routine, with a built-in check. |
| Part 2, kernel basis and dimension from the rank | Quiz 1, Problem 2(a) (16 points, about 9.6 min); Final, Problem 1(c) (part of a 12-point, about 21.6 min problem, no part marks); Final, Problem 8(c) | Nullspace, special solutions, dimension count | The matrix is 2×4 with a single elimination step, so the computation is lighter than the exam 3×4 cases. The task adds the translation back to matrices and an explanation. Together this is comparable. |
| Part 2, composite S after G | None direct | Product of coordinate matrices | A free choice of intermediate basis and an entry check. The text's example is analogous. Light, but no exam counterpart. |
| Part 3, coordinates, B, H(x) both ways | Final, Problem 4(b) (11 points, about 19.8 min as a whole); Quiz 3, Problem 3(a) and 3(b) (30-point group, about 18 min) | Express a vector in a non-standard basis, operate in that basis | The exams use an eigenbasis. The task uses a non-eigenbasis and a derivation of AW = WB. Slightly higher, and a direct copy of the taught reflection example. |
| Part 3, why trace and determinant stay equal | Final, Problem 8(a) | Consequence of similarity | The exam proves a new property (powers tend to zero). The task asks for taught invariants. The rubric accepts a cited theorem (see the findings). |
| Part 3, eigenvalues, eigenbasis, diagonal matrix | Final, Problem 4(b) and 4(c); Quiz 3, Problem 3(a); Quiz 2, Problem 3(c) and 3(d) (part of a 40-point, about 24 min group) | Characteristic equation, eigenvectors, check | A 2×2 case with integers and a quick factorization. Comparable or lighter than the exam eigenwork. |
| Part 3, standard matrix from the coordinate matrix; coordinates between two bases | Final, Problem 3(a) (reverse use); Final, Problem 8(c) (matrices rebuilt from diagonal ones) | Undo a basis change | Concrete 2×2 products. The text teaches both directions explicitly. |

Reasoning types by skill:

- **S1:** justification and counterexample.
- **S2:** routine computation, a reverse question (consistency), and some transfer (the line).
- **S3:** transfer to a matrix space, routine kernel work, and a justification (rank explanation).
- **S4:** routine computation, a reverse question (reconstruction), and a justification (invariants, AW = WB).

Novelty relative to the text: nearly every sub-item repeats a taught example with new numbers. Examples are the images (1,2) and (4,7) with the inconsistent third image, the shift and product and absolute-value counterexamples, T(X) = X + Xᵀ with its kernel, the two-basis composition example, and the reflection basis change. The least familiar parts are G(X) = Xu, the det counterexample and the free intermediate basis.

## 3. Steps and workload

I count about 45–55 independent steps. The estimates below are for a well-prepared student and include writing out the demanded justifications.

- **Item 1:** about 14 steps, 17–29 min.
- **Item 2:** about 17 steps, 17–28 min.
- **Item 3:** about 20 steps, 21–35 min.
- **Total:** 55–92 min (17+17+21 = 55; 29+28+35 = 92). The uncertainty is mainly in the written explanations.

MIT proportional comparators:

- Final, Problem 3 and Problem 8 and Problem 4 each carry 11 points, about 19.8 min of the 180-min final. These are whole problems, and the task covers only parts of 4 and 8.
- Quiz 3, Problem 3(a–c) is a 30-point group, about 18 min.
- Quiz 1, Problem 2(a) is 16 points, about 9.6 min.
- Quiz 2, Problem 3(a–d) is a 40-point group, about 24 min.
- The task's content corresponds to roughly 3–4 final-problem equivalents, about 60–80 min at the proportional rate.

The task has no time limit. Its estimated working time sits at the upper end of this range but is not clearly unfair. The exam times are estimates and say nothing about SkillPilot conditions.

## 4. Judgement per skill

- **S1 (linearity): no exam item.** The skill can only be judged by its step-level use in the exams, where it is never examined. The task asks for more than any step-level use, so it is not below. A comparison with an exam item cannot be confirmed.
- **S2 (map from basis images): comparable.** It is above Problem 3(a) in computation and in the reverse consistency questions. It omits Problem 3(b) and 3(c).
- **S3 (matrix in bases, kernel, composite): comparable.** The kernel computation is lighter than Quiz 1, Problem 2(a). The matrix-space transfer and the explanation demands compensate.
- **S4 (change of basis): comparable.** The computation is routine and parallels Final, Problem 4(b). The reverse reconstruction and the AW = WB derivation go beyond the exams. The invariants step is weaker than Final, Problem 8(a) in transfer.

## 5. Connecting-block check

This is a regular block (33 of 38), not a part exam. It does integrate earlier topics: inverses, elimination, nullspace and rank, determinant and trace, eigenvalues and similarity. The integration is largely guided by the taught templates, so the problems are not unfamiliar. The MIT papers show the same level of template-following, with the clearest transfer in Final, Problem 8(c). The exam comparison for S1 and for the composite in S3 is limited to inferred component benchmarks and is not supported by a direct item.

## Findings

- **note** · general · No exam problem asks for a linearity decision, a general linearity proof or a counterexample, so the exams give no direct benchmark for skill S1. It is judged only by how the exams use linear maps as matrices, which is a lower level than the task's demand. · Reason for the label: this is a limit on the comparison, not a defect, and the task demands more than the step-level use in the exams, so it is not below the exam level (not L).
- **note** · general · Only the German texts were supplied, so equivalence with an English edition (category B) could not be checked. · Reason for the label: this is a limit of the review, not an observed divergence.
- **note** · task items 1–2 (links to Final, Problem 3 and Problem 8(b), (c)) · The task never asks for the column space of a map in terms of its given images or an invertibility condition and inverse (Final, Problem 3(b) and 3(c)), nor for a subspace test (Final, Problem 8(b)). Final, Problem 8(c) is touched only through a kernel basis and dimension. The links are therefore only partial. · Reason for the label: these are skills the task does not examine, so they cannot make an examined skill "below"; this is a matter of coverage and emphasis.
- **note** · step `mat-similar` · The rubric gives full points for stating that trace and determinant belong to the map and so are basis independent, or for citing the similarity theorem without proof. This is retrieval of a taught fact, with less transfer than Final, Problem 8(a), which asks for a proof of a new consequence of similarity. It matches the level of the 8(a) key, which also cites equal eigenvalues. · Reason for the label: it is a demand and leniency remark. It is below 8(a) only in the new-property transfer, and the same skill is otherwise demanded at or above the exam level in `mat-new`, so it is not clearly below (not L).
- **note** · whole task · Nearly every sub-item repeats a taught example with new numbers, so the transfer and novelty are modest. The exams are themselves mostly standard patterns, with the clearest transfer in Final, Problem 8(c) and Final, Problem 3. The task's unfamiliar parts are G(X) = Xu, the determinant counterexample and the free choice of the intermediate basis. · Reason for the label: this concerns the distribution of demand, with no skill clearly below the exams.
- **note** · whole task, workload · I estimate 55–92 min with about 45–55 steps. The proportional MIT time for the closest items is about 60–80 min, and the task has no time limit. The workload is at the upper end but fair. The caps on grouped steps mean that omitting a single demanded component, such as the composite or the eigenbasis, costs about 3 points. · Reason for the label: a workload and point-distribution remark. The workload is not clearly unfair, and the caps follow from the explicit requests in the task text.
- **listed (F)** · task item 2, composite of S after G · The output basis of the composite (a scalar target) is unstated. The model solution uses the basis (1), and the rubric accepts the standard basis. · Reason for the label: a careful learner uses the standard scalar basis, so the unstated convention cannot lead to a wrong result or a wrongly graded script.

Overall level: comparable

Verdict: confirmed

## Addendum · 23 December 2026

After this reading, idea comics were added to both goals of the block. The closing task, its model solution, its scoring and the lessons are unchanged. The reading is carried over to contentSha256 `sha256:78cc1bce90fdfe6dc30365c029912e1f4d08e6bfb31bcc6c85d80dfecb138cc1`. The check is recorded in [u14-transformations-acceptance-2026-12-23.md](u14-transformations-acceptance-2026-12-23.md).
