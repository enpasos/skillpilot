# Level comparison · Teil III verbinden

| | |
|---|---|
| Block | Teil III verbinden (`148ecf55-89d2-592a-989d-a93efceef8c0`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:4b48a700c7872d18004444545f9c8722255f60ad4e2274ba409dd40dcc8106e3` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |
| Edition | Only the English text has changed since the first readings. They saw the identical German text.  |

The reader’s answers follow unedited.

## Answer

# Review of the closing task "Prüfung zu Teil III"

I checked the task's mathematics myself. The singular values 25 and 9, the eigenvectors of S, the images of the basis vectors, N⁻¹, the family with t², the Markov eigenvalues, the error value, the eigenpair of M and the scoring arithmetic are all correct. The scoring totals (20; ceilings 16.75, 13.25 and 16.25) and the sums of the bas-/cmp-/run- steps also add up.

## 1. Skills and mapped exam problems

| Skill | Closest exam comparators | Basis |
|---|---|---|
| S1 Paired orthonormal bases (SVD) of a 2×2 matrix; why no common basis change diagonalizes it; non-similarity | Quiz 3, Problem 3(c) (two-step SVD); Quiz 3, Problem 1(c) (diagonalizability with reason); Final, Problem 6(a) (orthonormal eigenvectors of the Gram matrices); Final, Problem 8(a) (similarity preserves eigenvalues) | direct |
| S2 U=V in an SVD ⇔ symmetric positive semidefinite, with a shift threshold | Quiz 3, Problem 2(a)–(c); Quiz 3, Problem 1 | direct for the tests, step-level for the shift |
| S3 Real eigenvalues versus singular values: proved bound, exact attainable set, realizability of pairs by a triangular matrix | No exam item. Only constituent steps appear: Quiz 3, Problem 3(a),(c); Quiz 2, Problem 3(a); Final, Problem 7 | inferred |
| S4 Rectangular diagonal forms, the pseudoinverse rule, the perpendicular residual, N⁻¹ in both coordinate systems | No exam item for the pseudoinverse. Step-level: Final, Problem 2(b),(c) and Quiz 2, Problem 2 (least squares and projection, orthogonal error); Final, Problem 3(a),(c) (matrix and inverse from basis pairs) | inferred |
| S5 Markov chain on a circle, Fourier eigenvectors, limit, truncation error | Final, Problem 4(a) (Markov limit via eigenvector); Quiz 2, Problem 2(c) (projection on orthonormal vectors, loosely). The Fourier basis is not examined | partly direct |
| S6 Trace/determinant decay criteria for complex pairs (continuous and discrete), parameter family with boundary cases, norm growth | Quiz 3, Problem 3(a),(b); Final, Problem 4(b),(c); Final, Problem 8(a) (eigenvalue moduli and powers). No exam derives the criteria or runs a parameter case analysis | step-level |

The course links only Quiz 3, Problems 1–3. That covers S1, S2 and the eigenvalue/ODE parts of S6, but not S3, S4, S5 or the discrete case of S6. The Final problems above are better comparators for those.

## 2. Demand per skill

- **S1.** The task has the same routine core as Quiz 3, Problem 3(c), but harder. The Gram matrix is not diagonal, so orthonormal eigenvectors with square roots are needed, or an eigenvector computation on S plus its transfer to N. It adds two justification items: non-diagonalizability and non-similarity. The first resembles Quiz 3, Problem 1(c) in reverse and is short here. A "why not" for a defective matrix is a reverse question that the exams do not pose.
- **S2.** A justification and reverse question: determine all μ and defend the boundary, including equal singular values. Quiz 3, Problem 2 asks for tests and applications, not a threshold with a two-way equivalence.
- **S3.** This is proof plus construction plus reverse decisions. The student proves a general inequality, derives a one-parameter family, checks both spectra, and then decides pairs by the bound, by the determinant and by a witness. No exam asks for a general inequality, a realizability construction or a "which pairs exist" classification.
- **S4.** The computations are light, because R is N padded with a zero row. The new element is conceptual: concrete rectangular representations in two basis pairs, and a rule that includes the error h. This is a transfer beyond Final, Problem 2 and Final, Problem 3, which use matrices and normal equations without a basis-pair formulation.
- **S5.** A 4×4 Markov matrix with complex eigenvectors given as columns, followed by a closed form for P^k e₁ and an error norm. The Markov exam item is a 2×2 real eigenvector limit, so this is transfer and clearly more work.
- **S6.** The task requires derivation of both criteria, an eigenpair for a task-specific matrix, a full case analysis over all real c including c=0 and both discrete boundaries, and a norm-growth argument. Exams ask for solving specific ODEs and, in Final, Problem 8(a), a short proof about powers. The case analysis and the derivation of the criteria are above that.

## 3. Steps and workload

I count about 45–50 distinguishable steps. My estimate for a well-prepared student who writes the justifications is below. The minute figures are my estimates and are uncertain.

| Item | Estimate |
|---|---|
| 1(a) | 16–25 min |
| 1(b) | 20–34 min |
| 1(c) | 15–24 min |
| 2(a) | 12–17 min |
| 2(b) | 23–37 min |
| Total | about 85–140 min |

The comparators:

- A whole quiz is 60 min.
- The final is 180 min.
- Final, Problem 2, Problem 3, Problem 6 and Problem 8 are 11 points each, about 19.8 min.
- Quiz 3, Problem 3 (30 points for parts a–c) is about 18 min.
- Quiz 3, Problem 1 (40 points for parts a–d) is about 24 min.
- Quiz 3, Problem 2 (30 points for parts a–c) is about 18 min.

The task thus holds roughly five problem-sized units. That is about 1.4–2.3 quiz-equivalents, or about half to three-quarters of the final's time. The task states no time limit, so this figure is a comparison and not a criterion.

## 4. Judgement per skill

| Skill | Level | Why |
|---|---|---|
| S1 | above | Non-diagonal Gram matrix, plus justified non-diagonalizability and non-similarity. |
| S2 | above | A two-way equivalence with an exact threshold is demanded, where the exam asks for test application. |
| S3 | above | There is no exam benchmark. Each constituent step is single-step in the exams, and the task chains proof, family and decisions. The benchmark is inferred. |
| S4 | comparable to above | There is no direct exam item. The arithmetic is light, but the representation and error rule in basis pairs go beyond Final, Problem 2 and Final, Problem 3. Inferred. |
| S5 | above | A 4×4 circulant with complex modes and a closed-form error, against a 2×2 limit in the exam. |
| S6 | above | The criteria are derived, then applied to a family over all real c with boundary cases. |

No skill is below the exam level.

## 5. Connecting-block check

The task integrates several earlier topics in an unfamiliar setting: SVD, eigen-theory, determinant, positive semidefiniteness, Markov chains, projection, and ODE/difference stability. A direct exam item exists for S1, S2 and part of S5 and S6. For S3, S4, the Fourier part of S5 and the parameter analysis of S6, the "above" judgement rests on inferred benchmarks only. Nothing there is clearly below the exams, so I do not withhold confirmation.

## Findings
- **note** · general · Workload is heavy. I estimate about 85–140 min, which is more than a whole quiz and a large fraction of the final. The pass mark is 17 of 20, and the caps in `bas-sigma` and `run-criteria` mean almost every performance is needed. · Reason for the label: I cannot call this clearly unfair, because there is no time limit and the learner's available time is unknown, so it stays a note and not (L).
- **note** · step `cmp-bound` · The general bound proof is explicitly requested ("Beweise") but is worth only 0.25, and `cmp-range`(1) pays the application without it. A script can omit the proof and still pass. · Reason for the label: this is a distribution-of-points matter. The step carries a point, so (D) does not apply, and nothing blocks.
- **note** · steps `run-markov` and `run-compress` · All of Problem 2(a) (a 4×4 Markov matrix, Fourier action, limit and error, about 12–17 min) is worth 1 of 20 points, while about 2.4 points go to the quick facts in the `run-` steps. · Reason for the label: the weighting is a point-distribution wish, not an error.
- **note** · general · The course links Quiz 3 Problems 1–3 only. The bound/realizability, the pseudoinverse and the Fourier truncation have no exam item, so those comparisons are inferred. Final, Problem 4, 6, 8, 2 and 3 and Quiz 2, Problem 2 supply the closest step-level comparators. · Reason for the label: this is a limitation of the benchmark and not a defect of the task.
- **note** · steps `run-eigen-de`, `run-scale`, `run-criteria` · The same outcomes (continuous range c>0, discrete range, c=0) are credited in more than one step, so one slip can cost in two places. The local caps limit this. · Reason for the label: double crediting is a distribution matter and does not make any script wrongly graded.
- **listed (E)** · step `run-criteria` · The sentence that the continuous range "decides both discrete boundary values for the differential equation" is garbled. · Reason for the label: the preceding sentences and the model solution make clear that this means ± 1/√5 are decided by c>0 for the ODE, so a careful grader reaches the right result.
- **listed (E)** · step `bas-sigma` · The cap wording "einer der Nachweise" does not name which two proofs (construction versus distinction from a common basis change) are meant. · Reason for the label: the stated totals 16.25 and 13.25 fix the intended reading.
- **listed (E)** · task item 1(b), pairs (i)–(iii) · The decision question does not say explicitly that the pairs are candidate eigenvalue pairs of a real 2×2 matrix with singular values 25 and 9. · Reason for the label: the preceding sentence fixes the setting, so a careful learner would not go wrong.

Overall level: above

Verdict: confirmed

