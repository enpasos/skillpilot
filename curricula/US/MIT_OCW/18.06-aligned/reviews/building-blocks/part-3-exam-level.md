# Level comparison · Teil III verbinden

| | |
|---|---|
| Block | Teil III verbinden (`148ecf55-89d2-592a-989d-a93efceef8c0`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:2b06920107e260e5d175325daac5f785d0c2f26b8b39e04044ac63f45c3bc9db` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Review of the closing task "Prüfung zu Teil III" (Linear Algebra, SkillPilot)

I checked the arithmetic of the task and its model solution and found no mathematical error. The eigenvalues and singular values of A, the family t² = (625−λ²)(λ²−81)/λ², the threshold μ ≥ 20, the Markov matrix with eigenvalues 1, (1∓i)/2, 0, the error (1/2)^(k+1), σ = 16 and 1 for N, N⁻¹, R⁺b and the residual all hold.

## 1. Skills and mapping to the exams

The course links the block to Quiz 3, Problems 1–3 (called Exam 3 in the course). The fit is uneven, so I map each skill separately.

| # | Skill examined | Exam problems that examine it |
|---|---|---|
| S1 | Eigenvalues and singular values of a 2×2 matrix, and the bound σ_min ≤ \|λ\| ≤ σ_max with proof | Computation only: Quiz 3, P3(a) and P3(c); Final, P6(a). No exam problem asks for a relation between eigenvalues and singular values. |
| S2 | Reverse construction: which real eigenvalues are possible for given singular values, and explicit triangular witnesses | No exam problem. The nearest reverse-type questions are Final, P3(a) and P3(c) (recover a matrix from its action on vectors) and Final, P8(c). |
| S3 | SVD with U = V, i.e. symmetric positive semidefinite, plus a shift | Quiz 3, P2(b) and P2(c) (positive (semi)definite tests); Quiz 3, P1(a) (symmetric and orthogonal); Final, P6(c). |
| S4 | Long-term behaviour of ODE and difference equation from complex eigenvalues, a scaling family, trace/determinant criteria in both directions | Quiz 3, P3(a) and P3(b); Final, P4(b) and P4(c); Final, P8(a) (A^k → 0 iff all \|λ\| < 1); Final, P5(b). |
| S5 | Markov chain on a cycle, Fourier eigenvectors, limit, compression error | Final, P4(a) (limit of a Markov matrix); Quiz 2, P3(c) and P3(d) and Quiz 3, P1(b) and P1(c) (eigenvectors of a structured matrix); Quiz 2, P2(c) (projection onto orthonormal vectors). No exam problem uses the Fourier matrix or compression. |
| S6 | Not diagonalizable, so SVD with two bases, Σ built from T(v_j), and the similarity subtlety | Quiz 3, P1(c) (diagonalizable? why?); Quiz 3, P3(c) (SVD in two steps); Final, P3(a) (matrix from its action on basis vectors); Final, P8(a). |
| S7 | Inverse from the SVD bases, without elimination | No exam problem. Closest: Final, P3(c) (inverse from a basis relation). |
| S8 | Rectangular Σ, pseudoinverse, action on the complement of the image, prediction and residual | No exam problem on the pseudoinverse. Closest: Final, P2(b) and P2(c); Quiz 2, P2(a)–(c); Final, P6(a) (SVD data of a 3×2 matrix of rank one). |

**Link check.** Of the linked block, Quiz 3 Problem 3 fits well, covering S4 and S6. Problem 2 fits S3 only partly, since it tests PSD criteria but not "U = V". Problem 1 fits only through the diagonalizability argument and the symmetric/orthogonal structure. The links miss Final P4, P6 and P8(a), and Quiz 2 P2.

## 2. Demand per skill

- **S1.**
  - The task computes the singular values by a shortcut (Frobenius norm and determinant) or via AᵀA with an irrational result. This is more than the exam SVD, whose AᵀA is already diagonal.
  - It also asks for a proof of a general bound and a numerical check. The exams ask for computation only.
  - Level: transfer plus proof.
- **S2.**
  - Three yes/no decisions, then a complete set of admissible eigenvalues.
  - The set needs a necessary condition from the bound, and a sufficiency construction by a parametrised family that must be verified. This is a genuine reverse question.
  - The exams contain nothing of this kind.
- **S3.**
  - Both directions are needed: U = V ⇔ symmetric PSD, then the eigenvalues of S + μI.
  - The degenerate case μ = 3/2, where the singular vectors are not unique, must be handled.
  - The exam analogue (Quiz 3, P2) asks only to justify a test. The task is a justification with an edge case.
- **S4.**
  - The routine parts are comparable to Quiz 3, P3(a),(b) and Final, P4(b).
  - The growth argument for every real nonzero start (conjugate eigenvectors, no monotone norm), the scaling family with boundary points, and the derivation of both criteria in both directions go beyond the exams. Final, P8(a) only uses "A^k → 0 iff all \|λ\| < 1" as a known fact.
- **S5.**
  - Verification of the eigenvectors with complex entries, a limit from the eigenvalues, and an exact error formula via orthogonality.
  - No exam problem examines this, so I judge it by the exams' use of eigenvector verification and Markov limits. The chain is longer and uses complex arithmetic, so it sits above that level.
- **S6.**
  - The non-diagonalizability argument is routine, at Quiz 3, P1(c) level.
  - The SVD of N needs a non-diagonal NᵀN and a non-trivial pairing of U and V, which is more than Quiz 3, P3(c).
  - Building Σ_N from the images of the input basis and explaining why the similarity rule does not apply is conceptual transfer. The exams do not test it.
- **S7.** A short computation on top of S6 (V Σ⁻¹ Uᵀ, one column checked). It is comparable to Final, P3(c) and routine, but it forbids the usual shortcuts.
- **S8.**
  - The explanation of R⁺ on the image and on its orthogonal complement, the basis change between R and R⁺, and the prediction and residual are conceptual and above Quiz 2, P2.
  - Computationally it is light, since R is N with a zero row added. This is lighter than Final, P6(a) or Final, P2(b).

## 3. Steps and workload

Estimates for a well-prepared student, working by hand:

| Part | Steps | Time |
|---|---|---|
| Task 1 | about 20 (eigenvalues and singular values, bound proof, three pairs, witness check, general family, S and μ) | 40–45 min |
| Task 2 | about 20 (eigenvalues, ODE, growth argument, scaling, two criteria, P, F₄ verification, limit, error) | 50–55 min |
| Task 3 | about 22 (non-diagonalizability, SVD of N, Σ_N, similarity, N⁻¹, R and R⁺, b) | 50–55 min |
| Total | about 60 steps, about 30 sub-requests | **about 2.5–3 hours** |

- **Quiz 3, pro rata.** Problem 3 (30 points, about 18 min) holds the nearest parts: eigenpairs, ODE, SVD. The task needs about 35 min for S4 and S6 alone, so about twice the pro-rata time per unit of comparable content. In total the task is about 2.5 one-hour quizzes.
- **Final, by points and content only.** The final has nine problems of 11 points with about 27 mostly routine sub-parts. The task has about 30 deeper sub-requests, so its volume is at least that of the whole final.
- **Fairness.** No time budget is stated, so I cannot call the workload clearly unfair. It is at the upper end.

## 4. Judgement per skill

| Skill | Level | Why |
|---|---|---|
| S1 | **above** | Adds a proof and a harder SVD; the exams only compute. |
| S2 | **above** | Reverse construction and a complete admissible set; no exam analogue. |
| S3 | **comparable to above** | Both directions plus the degenerate case μ = 3/2; Quiz 3, P2 asks for a test only. |
| S4 | **above** | The exam-level core is routine, but criteria derived in both directions, the scaling family and the boundary points go beyond it. |
| S5 | **above** (no direct exam problem) | Longer chain with complex arithmetic, a limit and an exact error; judged by eigenvector verification and Markov limits as steps. |
| S6 | **above** | The SVD is harder than Quiz 3, P3(c); the similarity discussion is conceptual. |
| S7 | **comparable** | Short and routine, but forced through the SVD bases. |
| S8 | **comparable** | The conceptual explanation is above Quiz 2, P2, while the computation is below Final, P6(a) because of the padded zero row. |

No skill is clearly below the exam level. The overall level is above, with a heavy but not clearly unfair workload.

## Findings

- **note** · general · The course links only Quiz 3 Problems 1–3. Problem 3 fits S4 and S6; Problem 2 fits S3 only partly; Problem 1 fits only through the diagonalizability and symmetric/orthogonal reasoning. The most relevant problems are missing: Final P4, P6 and P8(a), Final P2 and P3, and Quiz 2 P2.
- **fix** · general · The pass gate rewards only the four heavy items (16.25 of 20 points) plus 0.75 from the rest. The Markov/Fourier/compression block (1.0 point), the "U = V" question (0.25) and the smaller items can be skipped while still passing, so the pass does not prove those skills. Consider moving some weight onto them or adding them to the pass requirements.
- **fix** · Task 3 (similarity question) · The task states the rule as "representation matrices of the same map with respect to different bases are similar", without saying that input and output must use the same basis. As written it is false, and the learner has to correct it silently. Reword it, for example "with one common basis for input and output".
- **fix** · cmp-numbers · The rule "a small error costs at most 0.5 points, exactly once" is ambiguous when applied to items worth 0.25. It is unclear whether it caps at the item value or applies to the whole task. With a pass margin of only 0.75 points beyond the heavy items, this matters. Clarify the cap.
- **note** · run-criteria · This criterion is worth 4 points and is pass-critical, yet the content (completing the square, Re λ = τ/2, \|λ\|² = δ, transfer to c) is of about quiz level. The proof-type items cmp-bound and cmp-shift are worth only 0.25 each, which is out of proportion. Rebalance the weights.
- **note** · run-criteria · In the model solution, the closing paragraph (c = 0, c = ±1/√5, positive boundary) sits at the end of Task 3 but belongs to Task 2. Move it.
- **note** · run-markov · The convention for F₄ (the sign in w = e^(±2πi/4) and the column order) is not stated. The rubric accepts a renumbering, so there is no point risk. Stating the convention would avoid confusion.
- **note** · bas-pinv · R is N with an added zero row, so R⁺ = [N⁻¹ 0] is computationally light. To raise the demand toward the rectangular case in Final, P6(a), use a 3×2 matrix with a nonzero third row, so that the image is a tilted plane and the complement direction must be found.
- **note** · general · The estimated workload is about 2.5–3 hours, roughly 2.5 quizzes, and at least the content of the whole final. No time budget is stated. State the available time, and shorten Task 2 or Task 3 if the learner has much less than about 2 hours.

Overall level: above

Verdict: confirmed
