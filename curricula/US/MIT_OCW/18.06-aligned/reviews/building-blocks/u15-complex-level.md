# Level comparison · Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen

| | |
|---|---|
| Block | Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen (`864ba1c6-4412-5295-a85c-6e57f4e05006`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:762733e0c5b76790a2cc158b49d7924b4887053a68a9c27780e89df1198349f3` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Level review: closing task "Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen"

I recomputed every number in the model solution (products, quotient and check, `z − 3z̄`, eigenvalues of `R` and `R_t`, powers of `h`, the six roots, norms, `x^H y`, `c`, projection and error, eigenvector, `d`, `W`, `W^{-1}`, `W^{-1}(7,7i)`, `p, q, r`, `G`). I found no mathematical error. The rubric's points sum to 20.

## 1. Skills and mapping to the exams

The exam scope (Exam 3: chapters 1–8; Exam 2: chapters 1–5, 6.1, 6.2, 8.2) does not include complex vectors, Hermitian matrices or unitary matrices. Several skills therefore have no exam problem at all. Where that is so, I use the nearest real analogue or the level at which the exams use the skill as a step.

| Skill | Examined by | Real analogue or use as a step |
|---|---|---|
| A. Complex arithmetic (product, modulus, division by conjugate, conjugation equation) | none | Step in Quiz 3, Problem 3(a) and 3(b) (complex eigenvalues and eigenvectors, complex exponentials) |
| B. Complex eigenvalues and eigenvectors of a real 2×2 matrix, with a parameter, and the conjugate eigenvector | Quiz 3, Problem 3(a) | Final, Problem 5(b) |
| C. Powers and roots of unity, the six roots of `z⁶ = −64` | none directly | Final, Problem 5(b) (eigenvalues from `λ³ = 1`) |
| D. Complex length, inner product, orthogonality, Pythagoras, reverse question for `c`, projection onto a line | none | Quiz 2, Problems 1(a), 2(a), 2(c); Quiz 2, Problem 3(c); Final, Problem 5(a) |
| E. Unitary matrices: finding `d`, constructing `W`, inverse as `H`-transpose, solving with the inverse, `\|λ\| = 1` | none | Quiz 3, Problem 1(a); Quiz 2, Problem 2(b); Final, Problem 3(c); Final, Problem 8(a) |
| F. Hermitian theory: `a^H K a` real, real eigenvalues, orthogonality of eigenvectors, transfer to `B^H = −B`, building `G = UΛU^H` | none | Quiz 3, Problem 1(a)–(c); Quiz 3, Problem 2(a)–(b); Final, Problem 6(a); Final, Problem 5(c); Final, Problem 8(a)–(b) |

The two links given for this block are correct but cover only skills B and C. Skills D, E and F are not linked.

## 2. Demand per skill

- **A (arithmetic):** Routine computation, plus one reverse question (`z` from `z − 3z̄`). The exams use this only as a step.
- **B (complex eigenvalues of `R`):** Routine, plus a transfer with the parameter `t` and the conjugate-vector shortcut. Quiz 3, Problem 3(a) is routine, with a pure-imaginary case and eigenvectors that can be read off. `R` has a nonzero real part, so its eigenvector takes real elimination work.
- **C (roots):** Checking `h¹² = 1` is routine. Finding `k` and `m` needs a short justification. Deriving and justifying the whole family of `z⁶ = −64` is a transfer and a justification. Final, Problem 5(b) only needs the cube roots of 1, and the roots are given as a result.
- **D (complex vectors):** Routine, plus one reverse question (`c`) and a verification. The projection corresponds to Quiz 2, Problem 1(a) and 2(c), with complex conjugation added. The Pythagoras shortcut is a small transfer.
- **E (unitary):** Reverse question (`d` from orthogonality and norm), construction of `W` by transfer, an inverse without elimination, and a short proof (`|λ| = 1`). The real analogues are one-line facts or a statement such as `Q^T Q = I`.
- **F (Hermitian):** Two general proofs, a transfer to the skew case, and a reverse construction of `G`. The exams ask for short proofs only (e.g. `H² = I`, a subspace test, an eigenvalue argument). They never ask for the spectral theorem for symmetric matrices. They also never ask to build a matrix from prescribed eigen-data without geometry.

## 3. Steps and workload

I estimate the time for a well-prepared student without a calculator. These are my own estimates, not figures from the exams.

| Part | Solution steps | Estimated time |
|---|---|---|
| Task 1 | about 15 | 25–30 min |
| Task 2 | about 20 | 35–40 min |
| Task 3 | about 12, including 3 proofs | 30–35 min |
| **Total** | about 45 asked items | **about 95–110 min** |

- **Versus the mapped skills.** Quiz 3, Problem 3(a) is worth 10 of 100 points, which is about 6 minutes pro rata. The task's equivalent (eigenvalues, `t`-family, eigenvector and conjugate vector) takes about 10–12 minutes. Final, Problem 5(b) is a sub-part of an 11-point problem. The task's `h` and `z⁶ = −64` section is clearly larger.
- **Versus a whole quiz.** A full quiz has three or four problems in one hour. This task has the weight of about 1.6 to 1.8 quizzes. By count of sub-parts (about 45 asks versus about 28 in the whole final), it is larger than the whole final exam. The final's time is not stated, so I compare by points and content only.
- **Judgement on fairness.** This is heavy but a closing task covers a whole block. Its time budget is not stated, so I do not call it clearly unfair.

## 4. Judgement per skill

- **A:** Comparable. No exam problem examines it, and it is used at the level the exams use it.
- **B:** Comparable to slightly above. The task is a little broader and has nonzero real parts.
- **C:** Above. It requires derivation and justification of a full root family, where the final only needs cube roots.
- **D:** Comparable to slightly above, because of the complex conjugation, the reverse question and the verification.
- **E:** Above. It involves several constructions and the abstract proof, where the exams have only one-line orthogonal-matrix facts.
- **F:** Above. General proofs, a transfer to `B^H = −B` and a reverse construction exceed the proof level of all four exams.

Overall, no skill is below the exam level, and the workload is high but defensible.

## Findings
- **fix** · scoring (pass mark and weights of `he-skew`, `he-build`, `he-define`, `he-eigen`, `cv-project`, `cv-backward`) · The four heavy items sum to 14 points, so a learner can skip the Hermitian reverse construction of `G`, the skew case for `B`, the `p, q, r` question, the `a^H K a` proof, the projection and the `c` question (3 points in total) and still reach 17. The "reverse" and "transfer" parts of skill F, and the complex projection (skill D), are then not enforced. Raise the weights of `he-build` and `he-skew`, or require them for passing.
- **fix** · `he-eigen` and `he-orth` · The reality of the eigenvalues is scored twice, in `he-eigen` (0.25) and again inside `he-orth` (3.5). It is unclear whether a learner who gives one combined proof earns the points twice, or whether a learner who proves only reality earns both. Separate the two items clearly.
- **fix** · general (error rule) · One small error costs "at most 0.5 points, exactly once". Most items are worth only 0.25, so the cap exceeds the item value. It is also unclear whether "once" means once per item or once per submission. The mentions of units and rounding do not apply here.
- **note** · general · The two MIT links cover only skills B and C. Add links for Quiz 3, Problem 1(a) and 1(c) (short proofs on a symmetric matrix, orthonormal eigenvectors), Quiz 2, Problem 1(a) (projection onto a line), Quiz 2, Problem 2(b) (orthonormal columns and `Q^T`), and Final, Problem 8(a) (eigenvalues and `|λ| < 1`).
- **note** · general (workload) · The estimated 95–110 minutes with about 45 asks exceeds a one-hour quiz and the whole final's count of sub-parts. If a time limit applies, state it or shorten routine items, for example the checks in Task 1 and the second projection verification.

Overall level: above

Verdict: confirmed
