# Level comparison · Determinanten: Eigenschaften, Elimination und Leibniz-Formel

| | |
|---|---|
| Block | Determinanten: Eigenschaften, Elimination und Leibniz-Formel (`d59125b9-4788-55fd-9835-8b60fa0c25e4`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:d19ae7d53a2ab60c809527a67800c990dbc1dc39c03a5f7ca0fceb1e7499a3ac` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

## 1. Skills and mapping to the exams

I checked the course's two links. Quiz 2 Problem 3(a) (determinant of a structured matrix family of general size, using row operations) and Final Problem 7(a) and 7(c) (equal-row reasoning, parameter-dependent determinant via row linearity) exist and are relevant. Only part of the closing task is matched by them. I also searched all four papers for further determinant-related items. Quiz 1 and Quiz 3 contain none. The relevant ones are Final 7(b) (a cofactor and determinant of a 4×4, plus a volume interpretation), Quiz 2 3(b) (an inverse entry as a ratio of determinants) and Quiz 2 3(d). Quiz 2 3(d) has a key-only route through the product of eigenvalues, which is not a stated requirement.

| Closing-task item | Skill | Closest exam item | Status |
|---|---|---|---|
| 1 | Row linearity, factoring scalars, row swaps, sum ≠ sum of determinants | Final 7(c); Final 7(a) for equal rows | direct but partial |
| 2 | Determinant by elimination in two ways, with signs, singularity via a missing pivot | Quiz 2 3(a) (row operations) | direct but partial |
| 3a | det(AB), det Aᵀ, det A⁻¹, columns as rows | none | no direct item |
| 3b | Non-existence of a real S with S² = B, and the 2×2 contrast | none | no direct item |
| 3c | det Q = ±1 for orthogonal Q | none | no direct item; Quiz 3 1(a) only reaches "orthogonal" and never asks for a determinant |
| 4 | Leibniz expansion of a sparse 4×4 with a parameter, with signs and count | none | no direct item; Final 7(b) uses cofactors, which this task excludes |

## 2. Demand, comparison and judgement

| Closing-task item | MIT subpart | Common operation | Differences | Judgement |
|---|---|---|---|---|
| 1 (values, t, A+W, row order) | Final 7(c), 7(a) | Row linearity and equal rows, parameter-dependent value | The task gives determinants of related matrices, so no cofactors are needed. It adds a reverse question (t) and an explanation of why additivity fails. The exam asks for a parameter-dependent value inside a 4×4 and gives the linearity hint. | comparable; routine plus a short justification |
| 2 (U, U₂, q, final operations) | Quiz 2 3(a), Final 7(c) | Row operations and triangular product | The task uses a concrete 4×4 with parameter q and fractional pivots, a second route without swaps, a sign comparison and a reverse question. The exam item is general-n and needs pattern recognition, which the task never asks for. | comparable to above in computation, below in generality (see Findings) |
| 3a (product, transpose, inverse) | none | Rule application | Nothing to compare. Within the block it is routine (one line each). | not benchmarkable |
| 3b, 3c (S², Q) | none | Determinant used as an obstruction or restriction | Reverse and existence questions, plus constructing examples. The exams never use this. | not benchmarkable |
| 4 (Leibniz) | none; Final 7(b) only as a loose neighbour | Determinant of a sparse 4×4 with parameter | The method is prescribed (not elimination, not cofactors). It needs permutation signs and the anti-diagonal sign for n = 4 and n = 3, each justified. It is a heavier demand than the cofactor in Final 7(b). | above for the stated method, but there is no exam evidence for it |

**Integration and novelty.** This is a single block's closing task, not a connecting block. Each item is a near transfer of a taught example:
- Item 1 matches the taught u + t·v zero-determinant and whole-matrix-sum example.
- Item 2 matches the taught swap/no-swap route with a parameter.
- Item 3b matches the taught D = diag(−1, 4) and −4·I example.
- Item 4 matches the taught symbolic Leibniz example.

The matrices and numbers are new, but the moves are not. Nothing is integrated with earlier blocks beyond the stated prerequisites.

## 3. Steps and workload

The scoring has 22 steps, worth 20 points. My estimate for a well-prepared learner is as follows.

| Item | Estimated time |
|---|---|
| 1 | 8–12 min |
| 2 | 19–27 min |
| 3 | 11–20 min |
| 4 | 14–21 min |
| Total | about 52–80 min |

The ranges are uncertain, mainly in the written justifications.

For scale, Final Problem 7 carries 11 of 100 points, about 19.8 proportional minutes for three parts. I take no sub-allocation from it. Quiz 2 Problem 3 carries 40 points, about 24 minutes for four parts that include eigenvalue work. The closing task therefore asks for roughly 2.5–4 times the proportional time of the Final's determinant problem. It also covers four goals, whereas the exams touch only two or three determinant skills. The task states no time limit. The pass mark is 17 of 20.

## 4. Verdict on the arithmetic and scoring

I recomputed all four items and agree with every model-solution value:
- Item 1: −2, 15, 4/3, 4 against 1, and 12.
- Item 2: det M = 88 − 20q, q = 22/5, and the post-operation determinant 20q − 88. I confirmed q = 0 giving 88 by an independent cofactor expansion.
- Item 3: −8, 16, −1/2, −4, the S example (S² = −I), and det Q = ±1.
- Item 4: the four terms with signs +, −, −, +, det N = 3 − 9x, x = 1/3, 24 terms, and anti-diagonal signs + for n = 4 and − for n = 3.

The step points sum to 20 (4.5 + 5.0 + 4.75 + 5.75). The four indispensable-performance ceilings (16.75, 16.75, 16.75, 16.25) are arithmetically correct and all lie below 17. I found no error, no unscored requested result, and no correct alternative route that is wrongly penalised.

## Findings

- **note** · general · No exam problem examines the product and transposition rules, the reverse or existence questions about S² and orthogonal Q, or the Leibniz expansion. Final 7(b) (cofactors) and Quiz 2 3(b) are only loose neighbours. The level of these skills is therefore judged on content alone, and no exam benchmark confirms it. This is not a connecting block, so I do not withhold on that ground. · Reason for the label: a missing benchmark is a limit on the evidence, not a flaw in the task.
- **note** · general · The course links (Quiz 2 P3(a), Final P7(a), 7(c)) are valid. They cover only items 1 and 2 of the task. · Reason for the label: a remark about the mapping, with no effect on the result.
- **note** · task item 2 · Quiz 2 3(a) requires a determinant for general n. The closing task asks only for a specific 4×4, so that transfer is not tested. The task compensates with heavier computation (fractions, two routes, sign comparison). · Reason for the label: the task still reaches the level on the skill that the exams test directly, so no skill is clearly below it.
- **note** · general · The whole task is a close variation of the block's taught examples (items 1, 2, 3b and 4 each parallel one taught example). It tests application more than novel integration. · Reason for the label: this is a wish about novelty, and no wrong result follows.
- **note** · general · The estimated workload is about 52–80 minutes, with a pass mark of 17/20 and a heavy justification load. This is clearly more determinant work than the exams' determinant items, but there is no time limit and it spans four goals, so I do not call it clearly unfair. · Reason for the label: the comparison is uncertain and depends on the learner's actual time, so it is not a clear L.
- **note** · scoring steps `prod-product`, `prod-inverse`, `prop-sum`, `big-count` · The weighting is skewed. The product-rule calculations (one line each) carry 3.75 points, `prop-sum` carries 3.5, and `big-count` (count plus two justified signs) carries only 0.25. The shared cap on both product steps (0.25 each if either expression lacks an evaluation) is harsh but clearly stated. · Reason for the label: this is a matter of point distribution, and the rules are unambiguous.

Overall level: comparable

Verdict: confirmed

