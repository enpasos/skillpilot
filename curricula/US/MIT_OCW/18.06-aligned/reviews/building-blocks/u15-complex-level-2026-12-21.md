# Level comparison · Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen

| | |
|---|---|
| Block | Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen (`864ba1c6-4412-5295-a85c-6e57f4e05006`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:aecf107d3cc7e32dadb061e5208b4475fd208477018b6bd86936e4e365ffef3e` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |
| Edition | Only the English text has changed since the first readings. They saw the identical German text.  |

The reader’s answers follow unedited.

## Answer

## 1. Skills and mapping to the exams

The course links two exam problems: Quiz 3 (course's "Exam 3"), Problem 3(a), and Final, Problem 5(b). Both links are valid but cover only part of the task. I searched all four papers for further matches.

| # | Skill in the task | Exam problems that examine it |
|---|---|---|
| S1 | Complex arithmetic: modulus, quotient, check by multiplication (Item 1) | None directly. Complex values appear only as steps in Quiz 3, Problem 3(a)–(b) and Final, Problem 5(b). |
| S2 | All sixth roots of a negative real number, as a family, with proofs that they solve the equation and that there are no others (Item 1) | No exam examines this. The nearest is Final, Problem 5(b), where complex roots of a unit-type equation arise as a step in finding a spectrum, with no completeness argument requested. |
| S3 | Eigenvalues and eigenvectors of a real 2×2 matrix with complex eigenvalues; second eigenvector by conjugation (Items 1–2) | Quiz 3, Problem 3(a) (direct). Final, Problem 5(b) for the eigenvalue part only. |
| S4 | Complex norm and inner product, orthogonality decision, reverse question for an unknown component (Item 2) | None directly. Real analogues are Quiz 2, Problem 2(a) and 2(c), Quiz 2, Problem 3(c), and Final, Problem 6(a). |
| S5 | Unitary matrix: finding the unknown entry, inverse as adjoint without elimination, solving a system, check (Item 2) | None directly. The closest real analogues are Quiz 2, Problem 2(b)–(c) (orthonormal columns used instead of inversion) and Quiz 3, Problem 1(a). The Quiz 3 key mentions "unitary" only in passing. |
| S6 | Hermitian entries, plus two general proofs: real eigenvalues, and orthogonal eigenvectors for distinct eigenvalues (Item 3) | None directly. The proof genre appears in Quiz 3, Problems 1(a), 1(c) and 2(a)–(c), and Final, Problem 8(a)–(b). |
| S7 | Build a Hermitian matrix as UΛU^H from spectral data (Item 3) | Final, Problem 3(a) and 3(c), Final, Problem 8(c), Quiz 2, Problem 3(c) (orthogonal vectors), Quiz 3, Problem 3(c) (orthonormal factor). |

Limitation: only S3 has a direct exam item. No exam uses the complex inner product, unitary matrices or Hermitian proofs, even as steps. I judge S4–S6 by the real-case analogues, and those benchmarks are inferred, not evidenced.

## 2. Demand type, compared with the mapped problems

- **S1:** Routine computation. No exam examines it; it is easier than any exam problem in that it is a short, closed calculation.
- **S2:** Transfer plus justification. The task asks for a derivation of the full family and a proof of completeness. Final, Problem 5(b) asks only for the spectrum, and its key states the values. This is above the exam demand.
- **S3:** Routine. The matrix has eigenvalues with nonzero real part and a complex-entry eigenvector, so the arithmetic is slightly heavier than in Quiz 3, Problem 3(a). Quiz 3, Problem 3(a) adds an expansion of an initial vector, which the task does not require. Overall comparable.
- **S4:** Routine, plus a transfer (the conjugation convention) and a reverse question (find c). The reverse question is like Final, Problem 2(c) in kind. The demand is comparable to the real analogues, with extra complex arithmetic.
- **S5:** The unknown-entry question is reverse and routine. Deriving V^{-1} from unitarity, with elimination and determinants excluded, is a transfer of Quiz 2, Problem 2(b)'s idea. The solve-and-check is routine. Comparable.
- **S6:** The proofs are the highest-justification demand in the task. The exam proofs (Quiz 3, Problem 1(a); Final, Problem 8(a)–(b)) are short one-idea arguments. The Hermitian proofs need conjugate-transpose manipulation and a nonzero-norm argument, so this is at or slightly above the exam level.
- **S7:** A reverse construction in 2×2 with one orthogonal complement. It is easier than Quiz 2, Problem 3(c) in dimension, but it adds conjugation and normalisation. Comparable.

## 3. Steps and workload

I counted about 50 elementary steps and about 25 separately requested results.

| Part | My estimate |
|---|---|
| Item 1: modulus and quotient with check 3–5 min; R's eigenvalues 2–3 min; six roots with both proofs 8–14 min | 13–22 min |
| Item 2: norms and orthogonality 5–8; c 3–5; eigenvectors 5–8; d with V^{-1} 5–8; solving for s with check 6–10 | 24–39 min |
| Item 3: p, q, r 1–2; two proofs 8–15; G 10–15 | 19–32 min |
| **Total** | about 55–95 min, uncertain at the level of individual steps |

MIT comparators (proportional estimates, 60 min per quiz and 180 min for the final):

- **Quiz 3, Problem 3(a)–(c):** 30 points, about 18 min for the group. Part (a) has no separate mark on the paper.
- **Quiz 3, Problem 1(a)–(d):** 40 points, about 24 min for the group.
- **Quiz 2, Problem 2(a)–(c):** 30 points, about 18 min for the group.
- **Final, Problem 5:** 11 points, about 19.8 min for the whole problem, with no mark for part (b) alone.

The task is therefore about the length of a full 60-minute quiz, or somewhat more at the upper end. Each of its three items is a little heavier than a single quiz problem, and Item 2 is the heaviest. Exam candidates had no calculators or notes. The task states no time limit, so I do not judge the workload clearly unfair. It is an upper-end load for a closing task.

## 4. Judgement per skill

- **S1:** Comparable. No exam item exists, so it is judged by step use. The task is at least as demanding as those steps.
- **S2:** Above. It asks for a derivation and a completeness proof, where Final, Problem 5(b) asks only for the values.
- **S3:** Comparable. The arithmetic is slightly heavier, and the Quiz 3, Problem 3(a) expansion is absent.
- **S4:** Comparable, inferred from the real analogues.
- **S5:** Comparable, inferred.
- **S6:** Comparable to above. No exam has an equivalent proof, and the task's two proofs are more demanding than the short proofs on the exams.
- **S7:** Comparable.

No skill is clearly below the exam level.

## 5. Connecting block

The task integrates earlier topics in a new setting. It uses eigenvalues and eigenvectors, orthogonality, inverses via orthonormal columns, and orthogonal diagonalisation, all transferred to complex entries. The three items are largely independent, and only R links Items 1 and 2. The integration is therefore moderate. The exams integrate more strongly within a single problem, for example the chains in Quiz 2, Problem 3 and Final, Problem 5.

Exam-evidenced parity exists only for S3, and partly for S2 and S7. I do not confirm parity for S4–S6 from direct items. I judge them by inference and find them not below the exam level. No blocking shortfall follows.

I rechecked all numerical results of the task and the model solution: the quotient, the eigenvalues of R, the six roots, the norms, x^H y, c, the eigenvector, d, V^{-1}, s with its check, p, q, r, and G. All are correct. The rubric weights sum to 20, and every 16.75 ceiling is arithmetically consistent.

## Findings

- **note** · general · No exam problem examines complex arithmetic, complex inner products, unitary matrices or Hermitian proofs. Direct exam evidence covers only complex eigenpairs (Quiz 3, Problem 3(a)) and, partly, roots (Final, Problem 5(b)). The remaining comparisons rest on inferred real-case benchmarks. · Reason for the label: it is a limitation of the evidence, not a shortfall of the task. No skill is shown to be clearly below the exam level, so it is not category L.
- **note** · step `he-build` and step `cv-eigen` (second eigenvector without elimination) · The reverse construction of G is worth 1.25 of 20 points and the conjugation shortcut 0.5. A learner can skip both entirely and still pass, so the pass mark does not prove these skills although the task examines them. G also takes roughly 10–15 minutes, which is large relative to its points. · Reason for the label: it concerns weight distribution and demand. G is a minor part, and the Final, Problem 3 and 8(c) analogues are not undercut, so it does not reach category L.
- **note** · step `un-backward` (0.25 P) and the follow-through rule · The unknown entry d is worth only 0.25, but a wrong d invalidates everything downstream. Under the rubric's follow-through rule, a learner with a wrong d who continues consistently with V^H keeps most of the 3.5 points in `un-inverse`. Only the final check, 0.5, is lost. · Reason for the label: this is a design choice about point distribution. It does not produce a wrong result for a careful grader and does not breach a stated rule.
- **note** · general (workload) · I estimate about 55–95 minutes in total. That is the length of a whole quiz, with Item 2 heavier than a typical quiz problem. No time limit is given. · Reason for the label: workload is at the upper end but not clearly unfair, so it is not category L.
- **listed (E)** · task item 3 · "Begründe deine Antworten anhand der konkreten Daten" sits next to the instruction to prove both statements from K^H = K without computing eigenvalues. The rubric asks for general proofs. · Reason for the label: "Beweise aus K^H = K" and the ban on computing the eigenvalues make the general proof clear. A careful learner is not misled, and the rubric states that it requires a general proof.
- **listed (E)** · step `cv-eigen` · The task asks for the eigenvector of the eigenvalue with positive imaginary part first. The rubric says that it does not matter which eigenvalue the learner starts with. · Reason for the label: a learner who eliminates for the other eigenvalue and then conjugates still does one elimination and finds both vectors. The extra leniency harms no learner and gives points to no wrong script.

Overall level: comparable

Verdict: confirmed

