# Level comparison · Teil II verbinden

| | |
|---|---|
| Block | Teil II verbinden (`8e630992-f976-5d0e-9b9a-25a1b98e60a8`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:dd5235bea1cc48982ec7bc837076676d9d480964523f04ec98865b80c4efc6cb` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapping

I re-checked the closing task's mathematics (eigenvectors of S⊥, the pairs (2,−1) and (−2,1), D_n, E_n with c = −5, U_n, the Gram-Schmidt vectors, area √205, volume 5, det K = −5). I found no mathematical error.

| Skill | Mapped exam problems |
|---|---|
| A. Eigenvalues and eigenvectors of an orthogonal projection P (from P²=P, trace, determinant, singularity of P≠I) | Quiz 2, Problem 1(c); Final, Problem 5(c); Quiz 2, Problem 1(b) (null space and column space of a projection) |
| B. The family M=aP+bI: invertibility, inverse, orthogonality (reverse question), reflection and its determinant for dimension k | Quiz 3, Problem 1(a)–(d) (a reflection that is symmetric, orthogonal, with eigenvalues ±1, trace); Quiz 3, Problem 2(a) (eigenvalues of an inverse) |
| C. Determinants of tridiagonal families by cofactor expansion, recursion, 2×2 recursion matrix, closed form, growth rate, reverse question on the parameter, changed corner entry | Quiz 2, Problem 3(a),(b),(d) (determinant for general n, cofactor ratio, eigenvalue from det/trace); Final, Problem 7(b),(c) (cofactor and linearity in row 1 with a free corner entry); Final, Problem 4(a),(b) and Quiz 3, Problem 3(a),(b) (powers and exponentials via eigenvectors and decomposing the start vector) |
| D. Gram-Schmidt, area and volume, det(GᵀG), QR and determinant | Final, Problem 6(b) (Gram-Schmidt on dependent columns); Quiz 2, Problem 2(b),(c) (QR, projection with Q); Quiz 2, Problem 3(c) (orthogonal vectors); Final, Problem 7(b) (determinant as volume, identification only) |

The course links only Quiz 2 ("Exam 2"), Problems 1 to 3.
- Problem 1 fits skill A.
- Problem 3 fits skill C in part.
- Problem 2 fits only the QR step of skill D.
- Skill B's closest analogue is Quiz 3, Problem 1, which is not linked.
- No exam problem examines area or volume via Gram-Schmidt, or det(GᵀG) for a rectangular G. For that part of skill D I judge by the level at which Gram-Schmidt and QR appear as steps.

## 2. Demand

**A.** The exams ask for the eigenvalues and eigenvectors of a projection by geometry only (Quiz 2, Problem 1(c); Final, Problem 5(c)). The task demands that and more:
- a general derivation from P²=P;
- a link to the actual action on S and S⊥;
- four independent eigenvectors;
- a justification of the multiplicities;
- a general proof that P≠I is singular.

That is routine plus justification, whereas the exams are routine plus geometry.

**B.** Quiz 3, Problem 1 is the nearest analogue: show H²=I, find eigenvalues, count multiplicities, check the trace. The task adds:
- a family with two parameters;
- an invertibility condition;
- an inverse with a check;
- a reverse question ("for which pairs is M orthogonal?") with exclusion of all other pairs;
- a determinant question over all subspace dimensions k.

This is transfer and reverse reasoning, which the exams use only sparingly.

**C.** The exams ask for a determinant of general n via elimination or eigenvalues, the (1,1) cofactor ratio (Quiz 2, Problem 3), and a numeric 4×4 cofactor and linearity argument with a free corner entry (Final, Problem 7). Eigen-decomposition of a start vector appears only for matrix powers and ODEs (Final, Problem 4; Quiz 3, Problem 3). The task combines these in a single chain:
- a general-n recursion proved by cofactors, with the minors named;
- a closed form via the recursion matrix;
- a reverse parameter question with an exclusion argument and a coefficient check;
- a second derivation for a changed corner, valid for all x.

That is clearly more than one exam problem asks.

**D.** The exams use Gram-Schmidt for one vector (Final, Problem 6(b)) or by guessing orthogonal vectors, and QR only symbolically (Quiz 2, Problem 2(b)). The task asks for:
- a numeric two-step and three-step Gram-Schmidt with a denominator of 41;
- a geometric justification of base × height;
- det(GᵀG) tied to R for a rectangular G;
- a reverse question on z;
- an independent determinant check linked to the diagonal of R.

This is more computation and more justification than any exam problem demands.

## 3. Steps and workload

Estimates for a well-prepared student, writing the full justifications:
- **Part 1:** about 15 sub-questions, about 35 steps, 35–45 min.
- **Part 2:** about 17 sub-questions, about 45 steps, 55–65 min. The recursion machinery is derived three times (D_n, E_n, U_n).
- **Part 3:** about 12 sub-questions, about 30 steps, 35–40 min.
- **Total:** about 45 sub-questions, about 110 steps, roughly 2–2.5 h.

Comparison with the exams:
- **Quiz 2 problems:** Problem 1 (30 points, pro rata about 18 min) and Problem 3 (40 points, about 24 min) each have 4 sub-parts and about 10–12 steps. Quiz 2 as a whole is 60 min.
- **Final:** it has 9 problems with about 27 sub-parts, and its length is not stated. By content, the task has about 1.7 times the sub-parts of the whole Final and about 3–4 times those of a one-hour quiz.
- **Points scale:** the task's 20 points are on a different scale, so a pro-rata time per point is meaningless here.

The task states no time limit and no setting, so I cannot call the workload clearly unfair. It is, however, heavy and combined with an 85% pass mark it is risky.

## 4. Judgement

- **A. Projection eigenstructure:** above the exam level. The exams accept geometry; the task also demands the derivation from P²=P and the justifications.
- **B. M=aP+bI, orthogonality, reflection:** above. The core is comparable to Quiz 3, Problem 1, but the reverse and parametric questions go beyond it.
- **C. Tridiagonal recursions, spectral solution, corner family:** above. Each exam problem tests one of these ingredients; the task chains all of them and adds a reverse question and a general-x solution.
- **D. Gram-Schmidt, area, volume, QR:** above, and partly unexamined. No exam problem asks for area or volume this way, and as a step Gram-Schmidt appears at a lower level than here (Final, Problem 6(b); Quiz 2, Problem 3(c)).

The skills are all at or above the exam level. The workload is high but not demonstrably unfair, because no time is stated.

## Findings
- **fix** · general · No time or setting is stated. The task has about 45 sub-questions and about 2–2.5 h of work, roughly 3–4 times a quiz hour in sub-parts and more than the whole Final by content, with an 85% pass mark. State the available time, or trim repeated machinery (for example, one of the c-family and the corner family could be shortened).
- **fix** · scoring steps vol-height and vol-qr (with proj-eigen and rec-corner-split) · Omitting one justification caps a large item (3.5 to 0.25 for proj-eigen and rec-corner-split; 1.75 to 0.25 for vol-height; 2.25 to 0.5 for vol-qr). A missing third orthogonal component is penalised in both vol-height and vol-qr, about 3.25 points together. With a pass mark of 17/20 (3 points of slack), one gap in reasoning then decides pass or fail. Soften the caps or avoid the double count.
- **note** · scoring steps rec-solve and rec-corner-split · The weights do not mirror effort: the main spectral solution of D_n gets 0.5 points while the corner family gets 3.5, and proj-eigen gets 3.5 while proj-vectors and proj-count get 0.25 each.
- **note** · task item 1 · "Verwende dasselbe Paar (a,b)" is ambiguous, since two pairs were found. The answer k = 1 and k = 3 is the same for both pairs because the dimension of R⁴ is even, so no points are at risk, but the wording could say "das Paar mit a>0".
- **note** · scoring step rec-backward · The rubric's check uses E_0 = 1, which the task never defines (the task defines E_n only for n ≥ 1). The model solution's start (E_2, E_1) works, so this is only a convention to state.
- **note** · general · The course links only Quiz 2, Problems 1–3. Closer analogues are missing: Quiz 3, Problem 1 (reflection, orthogonality, eigenvalues); Final, Problem 5(c) (projection eigenvalues without computing P); Final, Problem 7 (cofactor with a free corner entry); Final, Problem 4 and Quiz 3, Problem 3 (start-vector decomposition); Final, Problem 6(b) (Gram-Schmidt).
- **note** · task item 3 · Area and volume via Gram-Schmidt, and det(GᵀG) for a rectangular G, are not examined by any exam problem. The demand here is above the exams' use of these tools as steps.

Overall level: above

Verdict: confirmed
