# Level comparison · Einseitige Inverse und Pseudoinverse

| | |
|---|---|
| Block | Einseitige Inverse und Pseudoinverse (`573e5c23-a226-5850-8aff-286fea01873b`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:54e626ad21fc893a0adb1f8591a0453aa55ef26090734ae17d60aa21a791bf39` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task, "Einseitige Inverse und Pseudoinverse" (block 35 of 38)

I checked every number in the task, the model solution and the scoring. The one-sided inverses, the second left inverse, the minimum-norm solution, the rank-one decomposition, the pseudoinverse, both projectors, the null vectors and the length increments are all correct. The point sum is 20, and the stated ceilings (15.75, 15.75, 16, 14.5) follow from the entries.

## 1. Skills and mapping to the exams

| # | Skill examined by the task | Exam problems that examine it or its steps |
|---|---|---|
| S1 | Build the left inverse as a least-squares operator for a given tall matrix, verify it, apply it, and give a second left inverse. Explain why no right inverse exists (rank argument). | Final 2(a)–(b), Quiz 2 1(a), Quiz 2 2(a). Reverse direction: Final 2(c). |
| S2 | Build the right inverse as a minimum-norm solution operator, verify it, apply it, and justify minimal length for all data by orthogonality and Pythagoras. | **No direct item.** Steps only: nullspace and complete solution (Quiz 1 2(a), Final 1(c)–(d)). The only orthogonality statement of this kind is Final 5(a), on a geometric vector relation. |
| S3 | Reduced SVD of a rank-deficient square matrix. General action of the pseudoinverse. Both projectors and the spaces they project onto. | Quiz 3 3(c), Final 6(a), Quiz 2 1(a)–(b). Projection eigenstructure: Final 5(c). |
| S4 | Least squares without full column rank for specific data. Prediction, residual, perpendicularity. All minimizers and the unique shortest one. A second minimizer. | Quiz 2 2(a) (what goes wrong with dependent columns), Quiz 2 2(c), Final 2(b)–(c), Final 1(d). |
| S5 | Pseudoinverse of a diagonal rectangular matrix. Why it is neither a left nor a right inverse. Why the pseudoinverse equals the one-sided inverse at full column or row rank. | No exam item. |

**Linked item.** The course links only Final 6(c). That problem asks for a rank argument on a Gram matrix and a full-column-rank test for positive definiteness. It supports one small step of the task: the invertibility of A^T A and the rank bound behind "no right inverse". It does not examine the block's main skills. Final 2, Final 6(a), Quiz 3 3(c) and Quiz 2 1–2 are closer comparators and are not linked.

**Limitation.** No paper or key asks for a left, right or pseudo-inverse or a minimum-norm solution. I searched all four papers and keys. The exam extraction has gaps, so this is evidence of absence only within the extracted text. Judgements on S2 and S5 are therefore inferred from step-level comparators, not from a direct item.

## 2. Demand and comparison (one row per comparison)

| SkillPilot item | MIT subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| 1, L, LA=I, apply, second left inverse | Final 2(b) | Least-squares fit via a small Gram-type system | The task builds a whole matrix operator (6 entries), verifies it, and applies it. Final 2(b) solves for one fixed data vector. The task is slightly heavier and has equal scaffolding. |
| 1, second left inverse | Final 2(c) | Reverse construction: use the left nullspace | Both use the left nullspace constructively. The task asks for it with an explicit target, so it is comparable. |
| 1, "no right inverse" | Final 6(c), Quiz 1 3(a) | Rank argument | Comparable. This is a one-line explanation in all three. |
| 1, R, BR=I, apply | None directly. Step level: Quiz 1 2(a), Final 1(c)–(d) | Nullspace, complete solution, 2×2 inversion, products | Explicit R takes about 3 dot-product blocks. The task's R-with-proof is new relative to all exams (inferred, not evidenced). |
| 1, "R gives the shortest solution for all data" | Quiz 3 1(a)/(c), Quiz 3 2(c), Final 8(b) | Short general proofs from structure | Comparable rigor, with some guidance from the task text. No exam proof uses the row space ⟂ nullspace argument for minimality. |
| 2, reduced SVD of C | Quiz 3 3(c), Final 6(a) | SVD, or orthonormal eigenbases of the two Gram matrices | The task's matrix has a visible column-times-row structure and clean norms, and asks only the reduced form. Quiz 3 3(c) asks a full SVD, in two stated steps. Final 6(a) needs complete orthonormal eigenbases for both Gram matrices of a specific rectangular matrix, with no hints. The task's SVD step is slightly lighter. |
| 2, general action of C⁺, CC⁺, C⁺C | Quiz 2 1(a)–(b) | Projector onto a line, and its column space and nullspace | Same operation, plus the new transfer: invert on the row-space/column-space pair and send the left nullspace to 0. |
| 2, x⁺, LS check, p, e ⟂ C(C) | Quiz 2 2(a), Quiz 2 2(c), Final 2(b) | Prediction, residual, orthogonality | Routine, with one-dimensional geometry. |
| 2, all LS solutions, shortest, second solution | Quiz 2 2(a) (dependent columns), Final 1(d) | Solution set = particular + nullspace | The exam question on dependent columns is conceptual and open. The task demands the full solution set, a norm argument and a concrete second solution. The task goes beyond that exam item. |
| 2, D⁺, DD⁺, D⁺D | None | Trivial diagonal case | Below any exam step, but only about 1 point. |
| 2, why A⁺=L, B⁺=R | None | Conceptual identification | New transfer, but short and matched to the teaching text. |

Overall demand profile. The task is mostly routine computation with verification. It has a few justification items (minimality, and which spaces the projectors project onto). It has one constructive reverse item (a second left inverse). It has no reverse or reconstruction items in the sense of Final 3(a) or 3(c).

## 3. Steps and workload

**Independent steps.** I count about 23 steps.

- Part 1: A^T A, inversion, L, LA=I, apply, nullspace vector, second left inverse, rank argument. For B: BB^T and its determinant, inversion, R, BR=I, apply, nullspace vector, orthogonality, general minimality argument, concrete length comparison.
- Part 2: factorization and norms, reduced SVD, C⁺ action, two projectors with spaces, x⁺, LS check, second solution, D case, link to A⁺ and B⁺, p and e, all minimizers and minimality, connection to C⁺ d.

**Time for a well-prepared student (the task has no time limit).**

- Part 1: 40–65 min.
- Part 2: 40–80 min. Several items overlap, so a student can reuse work.
- Total: about 80–140 min. This is a rough range with large uncertainty on the explanation items.

**MIT yardstick (marks and proportional minutes follow the question papers).**

| Comparator | Marks (whole problem or group) | Proportional minutes |
|---|---|---|
| Final 2 | 11 | 19.8 |
| Final 6 | 11 | 19.8 |
| Quiz 3, Problem 3 (3a–c group) | 30 | 18 |
| Quiz 2, Problem 1 (1a–c group) | 30 | 18 |
| Quiz 2, Problem 2 (2a–c group) | 30 | 18 |

- Quiz total: 60 min. Final total: 180 min.
- The task spans portions of several of these problems and adds material no exam asks. Its estimated time is therefore about 1.3–2.3 times a quiz. That is above a quiz, but without a time limit I do not see it as clearly unfair.
- I do not convert the 20 SkillPilot points into MIT minutes.

## 4. Judgement per skill

- **S1 (left inverse, least squares):** comparable, slightly above. The explicit operator, its verification and the second left inverse go beyond the fixed-data fit in Final 2(b).
- **S2 (right inverse, minimum norm):** comparable by step-level inference. No exam item supports a direct comparison. The task's justification is at least as rigorous as the exam proof items.
- **S3 (SVD and pseudoinverse action):** comparable. The SVD step is slightly lighter than Final 6(a). The use of the SVD to build an inverse operator is extra transfer.
- **S4 (rank-deficient least squares, shortest solution):** above Quiz 2 2(a), at the level of Final 2 elsewhere, because it demands the full solution set and a norm argument.
- **S5 (diagonal case, link to one-sided inverses):** no exam benchmark. It is trivially light. It is not a skill the exams would test separately.

## 5. Connecting-block check

**Integration.** The task combines normal equations, projectors, nullspace and row space, Pythagoras, rank, the SVD and the shortest-solution idea. This is genuine integration.

**Novelty relative to the teaching texts.** It is limited.

- Part 1 follows the taught 3×2 example almost step for step: L, LA=I, a second left inverse through a vector of the left nullspace, a right inverse for a wide matrix, and a shortest solution.
- Part 2 follows the taught rank-one example: the pseudoinverse from a column-times-row decomposition, the two projectors, adding a nullspace vector to get a longer solution, and the diagonal case.
- The concrete differences are:
  - new data;
  - B's right inverse computed directly from BB^T (the text obtains the analogue by transposition);
  - general-data justifications;
  - the C⁺ action on arbitrary data;
  - the link question.
- The taught reverse and limit items are not examined: an operator fixed by prescribed images, the A=0 case, and recovery of A from two projectors plus one measurement. Final 3(a)/(c) and Final 2(c) do examine reverse directions.

**Evidence status.**

- The exam benchmarks used are direct only for least squares, projection, SVD, nullspace and rank. They are inferred for the one-sided inverses, the pseudoinverse and the minimum norm.
- I cannot support a direct exam comparison for those. Confirmation of the task at exam level therefore rests on the step-level benchmarks above and on none of its skills being clearly below them. It is not backed by a direct item.

## Findings

- **note** · general · No exam problem examines left, right or pseudo-inverse or a minimum-norm solution, and the linked Final 6(c) covers only the Gram-matrix rank step. The exam-level judgement for S2 and S5 rests on step-level inference, not on a direct item. · Reason for the label: this is a limit on the evidence, not a demonstrated shortfall in the task, so it is not label L.
- **note** · general · Estimated 80–140 min (about 23 steps) against a 60-minute quiz and about 20 minutes for an 11-point final problem. The workload is high, but the task states no time limit, so I do not call it clearly unfair. · Reason for the label: a workload remark on a task with no stated limit, with large timing uncertainty on the explanation items.
- **note** · general · Part 1 and Part 2 largely repeat the structure of the taught examples with new numbers. The taught reverse and limit items (operator fixed by prescribed images, A=0, reconstruction from two projectors) are not examined, whereas the exams include reverse items (Final 3, Final 2(c)). · Reason for the label: it concerns the depth of transfer, not an error or a skill clearly below the exam level.
- **note** · step `pinv-svd` / skill S3 · The SVD step (reduced form, visible column-times-row structure, clean norms) is lighter than Final 6(a) and no heavier than Quiz 3 3(c). The pseudoinverse transfer built on it compensates. · Reason for the label: a comparison remark that does not change the overall level.
- **note** · steps `pinv-left`, `pinv-right`, `pinv-solve` · The scoring is steeply gated. Omitting a single 1-point check (LA=I, BR=I, or the general minimality argument) cuts that item from 4.5 to 0.25 and puts the script below the pass mark. MIT papers award partial credit more smoothly. · Reason for the label: this concerns the distribution of points, which is a wish, and each ceiling is stated and consistent.
- **listed (E)** · task text, "Für d … leite die Vorhersage p … her" and "Zeige den Zusammenhang mit der Wirkung deines C⁺ auf d" · The closing paragraph partly repeats earlier demands, and "Zusammenhang" is vague. · Reason for the label: the scoring ties it to x⁺ = C⁺d in `pinv-solve` (1), so a careful learner or grader reaches the same result.
- **listed (E)** · steps `pinv-left`, `pinv-right`, `pinv-colproj`, `pinv-rowproj` · The task says a formula for an operator suffices, while the scoring examples name explicit inverses and matrices. · Reason for the label: the scoring says "genügen etwa", accepts equivalent routes and accepts algebraic cancellation as the check, so a formula answer with the invertibility shown is not graded down.
- **listed (E)** · steps `pinv-matrix` / `pinv-solve` · It is not stated how a partial derivation of the general C⁺ action interacts with the "any one of four proofs missing" gate in `pinv-solve`. · Reason for the label: the scoring names the boundary case (inversion only along u with the left nullspace open), and a careful grader reaches 0.5 in `pinv-solve` for it.

Overall level: comparable

Verdict: confirmed

## Addendum · 23 December 2026

After this reading, an idea comic was added to the only goal of the block. The closing task, its model solution, its scoring and the lessons are unchanged. The reading is carried over to contentSha256 `sha256:d3aae7755a775cf06e5f57300f22927f16a47d0665e69da61d32e2a0829a8dd4`. The check is recorded in [u14-compression-pseudoinverse-acceptance-2026-12-23.md](u14-compression-pseudoinverse-acceptance-2026-12-23.md).
