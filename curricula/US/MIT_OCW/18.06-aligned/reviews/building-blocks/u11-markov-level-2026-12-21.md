# Level comparison · Markov-Matrizen und stationäre Verteilungen

| | |
|---|---|
| Block | Markov-Matrizen und stationäre Verteilungen (`aac58c3a-f1f2-5bbd-85c9-2651a368b2ac`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:104abb1df9a7d6e39e6a9585dda6a67432c053307fc6b7dae1a0aba70c9ed44f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review: closing task "Markov-Matrizen und stationäre Verteilungen"

I checked the task's mathematics and the rubric arithmetic myself. The task data, the model solution and the scoring are internally consistent.

- **Task data:** P and Q are not Markov, and M is. The fixed vector (7,13,9) satisfies M x = x. The second eigenvalue is 1−a−f.
- **Closed form:** u_k = u* + (300−h*)(1−a−f)^k (1,−1) holds for every k≥0. It gives f=2a and (1−3a)²=1/25, so exactly two admissible pairs. Both give h₁ values consistent with the model solution, and I confirmed one of them directly.
- **Rubric sums:** The step points add to 12.00. The three indispensable-performance ceilings (12−2.75+0.5, 12−2.5+0.25 and 12−3.5+1.25) are each 9.75. All three are consistent with the pass mark of 10.

## 1. Skills and mapping to the exams

| # | Skill in the task | Closest exam comparators |
|---|---|---|
| S1 | Test the Markov conditions (nonnegativity, column sums) and show that 1 is an eigenvalue without a determinant | Final, Problem 4(a) (transition matrix; steady state implies λ=1). Quiz 2, Problem 3(d) key only (row-sum eigenvector). |
| S2 | Compute a fixed vector of a 3×3 matrix | Final, Problem 1(c)–(d), Quiz 1, Problem 2(a), Final, Problem 4(a) |
| S3 | Prove |λ|≤1 for every Markov matrix of any size, including zero entries, and show sharpness at a fixed vector | No exam item bounds eigenvalues. Proof-type neighbours: Quiz 3, Problem 1(a) and 1(c), Quiz 3, Problem 2(a)–(c), Final, Problem 8(a) and 8(b). |
| S4 | Characterise the vectors that can be eigenvectors (λ≠1) of some Markov matrix: necessary condition plus construction | Reverse/characterisation neighbours: Final, Problem 4(c), Final, Problem 2(c), Quiz 2, Problem 3(c) (sum-zero eigenvectors, found by guessing). |
| S5 | Two-state chain: matrix with symbolic probabilities, eigenvalues and an eigenvector without the characteristic equation, stationary state from an interpreted flow balance, total conserved | Final, Problem 4(a). For eigenvalues without the characteristic equation: Quiz 2, Problem 3(d) key, Quiz 2, Problem 1(c). |
| S6 | Closed formula for u_k from a given start, with symbolic a, f | Final, Problem 4(b) (continuous analogue, numeric). Quiz 3, Problem 3(a)–(b) (initial vector in eigenvectors). Final, Problem 4(a) asks only for the limit. |
| S7 | Reverse design: find all (a,f) from a stationary share and a two-night value, with a completeness argument | Final, Problem 2(c), Final, Problem 7(c) (parameter determination, linear), Final, Problem 4(c) |

The course links only Final, Problem 4(a). That covers S1, S2 and S5. It does not cover S3, S4, S6 and S7.

## 2. Demand type per skill

- **S1** is routine computation, like Final, Problem 4(a). The exams never ask for a rejection of non-Markov matrices, so the classification of P and Q has no direct exam counterpart. It is easy.
- **S2** is routine. A 3×3 system with rational entries is no harder than Final, Problem 1(c)–(d) or Quiz 1, Problem 2(a).
- **S3** is a general proof with an inequality chain: the triangle inequality, an exchange of summation order and use of the column sums. It must hold for arbitrary n. The nearest exam proofs are shorter or more concrete. Quiz 3, Problem 1(a) is a direct matrix identity. Final, Problem 8(a) is a one-line eigenvalue argument. Quiz 3, Problem 2(b) names a test and applies it. No exam asks the learner to produce an eigenvalue bound for a whole family, so I judge this from the nearest items only.
- **S4** is a reverse question with an existence quantifier over matrices (a necessary condition plus a construction). Final, Problem 4(c) and Final, Problem 2(c) are reverse characterisations, but they quantify over vectors or data, not over matrices. The necessary condition is one line (the component sum is preserved). The construction is a rank-one matrix with identical columns.
- **S5** is transfer with symbolic probabilities, plus a prescribed interpretation (expected flows in both directions, with a justification). That interpretation is not requested in Final, Problem 4(a), whose key just gives the eigenvector.
- **S6** is a derivation, not a computation. The symbolic parameters go beyond Final, Problem 4(b), which is a numeric 2×2 case. The deviation-from-equilibrium route keeps the algebra short.
- **S7** needs a nonlinear step: a squared condition with two roots, an admissibility check and a completeness argument. Final, Problem 7(c) is linear in its parameter, and Final, Problem 2(c) is linear. This is a reverse question with a justification demanded.

## 3. Steps and workload

I counted about 17 separate performances and roughly 25 elementary solution steps. The time ranges below are estimates for a well-prepared student. Individual step times are uncertain.

| Item | Estimated minutes |
|---|---|
| Classification of P, Q, M | 3–4 |
| Eigenvalue 1 for M | 2–3 |
| Fixed vector | 4–6 |
| General bound proof | 8–12 |
| Sharpness | 1–2 |
| Sum-zero characterisation and construction | 6–10 |
| **Part 1 total** | **24–37** |
| Matrix A | 2–3 |
| Eigenvalues and eigenvector | 3–5 |
| Balance, justification of the balance and total | 6–10 |
| Closed formula with the start | 8–14 |
| Reverse design with completeness | 8–12 |
| **Part 2 total** | **27–44** |
| **Whole task** | **51–81** |

**MIT comparison (proportional estimates, 60 minutes per quiz and 180 for the final):**
- Final, Problem 4 as a whole: 11 points, about 19.8 minutes. That covers three parts, only one of which is Markov-like. No subpart is timed.
- Final, Problem 8: 11 points, about 19.8 minutes.
- Quiz 3, Problem 1: 40 points, about 24 minutes.
- Quiz 2, Problem 1: 30 points, about 18 minutes.
- A whole quiz: 60 minutes.

The task's workload is therefore about 2.5–4 final problems, or roughly one full quiz, on one narrow topic. It has no time limit and the learner's available time is not stated, so I cannot call it clearly unfair. I flag it as heavy.

## 4. Judgement per skill

- **S1:** comparable, and easy. Final, Problem 4(a) uses the same facts.
- **S2:** comparable.
- **S3:** above the exam level. Nothing in the four papers demands a general eigenvalue bound or a proof that must survive zero entries. This is inferred from the nearest items, with no direct exam counterpart.
- **S4:** comparable to above. It is a reverse question over a class of matrices, which the exams do not pose. The necessary condition is short and the construction is easy.
- **S5:** comparable, slightly above because of the symbolic parameters and the interpretation demanded.
- **S6:** comparable to above. The closed form from a given start has no direct discrete counterpart in the papers, and the symbolic parameters add generality.
- **S7:** above. A nonlinear reverse question with two admissible roots and a required completeness argument is beyond Final, Problem 7(c) and Final, Problem 2(c).

No skill is below the exam level. The overall level is above.

## 5. Connecting-block check

**Integration.**
- The task integrates the eigenvalue and eigenvector work, the nullspace and singularity of M−I, linear systems (the fixed vector), invariant sums, the expansion of an initial vector in eigenvectors and parametric algebra.
- Evidenced by a direct exam item: the two-state chain, the steady state and the eigenvector expansion (Final, Problem 4(a)–(b)).
- Inferred benchmarks only: the general inequality proof (S3), the "exists a Markov matrix" characterisation (S4) and the two-root reverse design (S7).
- It does not draw on orthogonality, projections, determinants or the SVD, so it integrates one unit's worth of ideas more than the whole course.
- The bike story is a close relative of the exam's two-state Markov setting, but the proof and reverse parts are unfamiliar. I judge the task to be a genuine unfamiliar problem.

**Limitations.**
- For S3, S4 and S7 there is no exam item at the same skill, so "above" rests on the nearest neighbours.
- I cannot check any scanned-page details of the final answer key, and I did not rely on them.

## Findings

- **note** · general · The whole task is estimated at about 51–81 minutes of work. That is roughly a full quiz, or about 2.5–4 final problems at 19.8 minutes each, on a single topic. The task has no time limit and the learner's available time is not stated, so I cannot judge it unfair, but it is heavy. · Reason for the label: no documented time budget exists, so "clearly unfair" (L) cannot be shown. This is a remark about time.
- **note** · general · The course links only Final, Problem 4(a), but the task also examines proofs, closed forms from an initial vector and reverse design. Those relate to Final, Problem 4(b)–(c), Final, Problem 2(c), Final, Problem 7(c), Final, Problem 8(a)–(b), Quiz 3, Problem 1 and Quiz 3, Problem 2. · Reason for the label: this is a wish about link completeness, not an error in the task or rubric.
- **note** · step `markov-size` (general bound proof) · The bound proof has no direct exam counterpart, so the judgement "above" is inferred from neighbouring proof items. I withhold a direct exam-level confirmation for this skill. · Reason for the label: it is a limit on the evidence, not a defect in the task.
- **listed (F)** · task item 1 · "Markov-Matrix für Spaltenvektoren" is not defined in the task text (nonnegative entries and column sums 1). · Reason for the label: the phrase "für Spaltenvektoren" and the course convention point to the standard column-stochastic definition, so a careful learner or grader would reach the same result.
- **listed (E)** · task item 2, last paragraph · "es" in the second wish ("im Mittel 780") has no explicit referent. It naturally refers to the bikes in Hill from the preceding sentence. · Reason for the label: reading it as Harbor gives an irrational parameter and is unnatural, so a careful learner is not misled.
- **listed (E)** · general scoring principle · A small error is said to cost "höchstens 0,5 Punkte", but several steps are worth only 0,25 (`chain-reason`, `chain-total`, `markov-second`, `chain-matrix`). The cap is not explicitly tied to the step's own value. · Reason for the label: the error rule says the deduction applies only in the step where it arises, so a grader would not take more than that step is worth.
- **note** · step `markov-size` · An erroneous "fixed vector" still counts as showing sharpness, and a complete general proof alone earns only 0,5. Both rules are explicit and consistent with the stated error policy. · Reason for the label: a design choice about point distribution, not an error or an unreachable result.
- **note** · step `chain-uk` and indispensable performance `expected-counts-for-every-step` · A correct, complete general trajectory without the reverse computation is capped at 1,25 of the 2,25 it would otherwise earn. This is explicit and consistent with the 9.75 ceiling. · Reason for the label: it is a stated, deliberate rule, so no correct route loses points unexpectedly.
- **note** · scoring distribution · The weights are very uneven. The general bound with sharpness carries 2,75 points, while the matrix and the eigenvalue step carry 0,25 each. · Reason for the label: this is a wish about distribution of points.

Overall level: above

Verdict: confirmed

