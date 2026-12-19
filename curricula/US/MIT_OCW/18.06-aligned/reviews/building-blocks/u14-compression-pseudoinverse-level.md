# Level comparison · Einseitige Inverse und Pseudoinverse

| | |
|---|---|
| Block | Einseitige Inverse und Pseudoinverse (`573e5c23-a226-5850-8aff-286fea01873b`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:f10e828f19aee71dc7c23f2b3c1db04fbb38b72c57e397a01bdf756fbd535a99` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

The task examines these skills. The exams contain no pseudoinverse problem and no minimum-norm right inverse, so those two are judged by the steps the exams use.

| # | Skill | Closest exam problems |
|---|---|---|
| S1 | Left inverse via normal equations, applied to one data vector, checked by LA = I, plus a second left inverse and why no right inverse exists | Quiz 2, Problem 2(a) and 2(b); Final, Problem 2(b); Quiz 2, Problem 1(a) (projection operator for a line); Final, Problem 3(a) (finding a matrix from its action) |
| S2 | Right inverse and shortest solution (row space ⟂ nullspace, norm argument) | No problem examines this. Nearest are Quiz 1, Problem 2(a); Final, Problem 1(c) and 1(d) (nullspace, complete solution); Quiz 2, Problem 1(b) (orthogonality of the spaces) |
| S3 | Reduced SVD of a rank-1 3×3 matrix, then C⁺ | Quiz 3, Problem 3(c); Final, Problem 6(a) (eigenvectors of AᵀA and AAᵀ for a rank-1 matrix) |
| S4 | CC⁺ and C⁺C as projections, with their spaces | Quiz 2, Problem 1(a), 1(b) and 1(c); Quiz 2, Problem 2(c) |
| S5 | Least-squares fit for one data vector: prediction, residual ⟂ image, all LS solutions, minimum norm | Final, Problem 2(b) and 2(c) (2(c) is a reverse question); Quiz 2, Problem 2(a) |
| S6 | Pseudoinverse of a diagonal matrix and why it is not a one-sided inverse | Only as a step in Quiz 3, Problem 3(c) and Final, Problem 6(a) |
| S7 | Identifying A⁺ = L and B⁺ = R (justification, reverse direction) | No direct problem. Nearest: Final, Problem 3(a) and 3(c); Quiz 2, Problem 2(a) ("what goes wrong if dependent") |

**Link check.** The linked Final, Problem 6(c) is about why AAᵀ cannot be positive definite for m > n and when AᵀA is. It touches the full-column-rank condition behind S1, but it examines none of the task's skills. Final, Problem 6(a) is the better match for S3.

## 2. Demand

- **S1.** The exams use the formula x̂ = (AᵀA)⁻¹Aᵀb mostly in general form (Quiz 2, Problem 2) or for one fit (Final, Problem 2(b)). The task asks for the explicit 2×3 operator with denominator 17, a check LA = I, an application, and a second left inverse. That is routine computation plus a construction question (transfer), so it is above Final, Problem 2(b).
- **S2.** This is a transfer to a skill the exams do not test directly. It needs BBᵀ, its inverse (denominator 121), R, the check BR = I and a norm argument. It is above the exam level, mainly in arithmetic.
- **S3.** Reading off a rank-1 factorisation and the norms resembles Final, Problem 6(a) and is clearly harder than Quiz 3, Problem 3(c), whose SVD is found by inspection. The task adds the inversion of σ = 99, so it is comparable to slightly above.
- **S4.** The exams ask for projection matrices and their spaces (Quiz 2, Problem 1) for a line. The task asks for two 3×3 projectors of a rank-1 map. Routine plus identification of spaces, comparable.
- **S5.** The task combines the prediction, the residual, orthogonality, the solution set and the minimum-norm argument. The exams ask for a fit (Final, Problem 2(b)), a reverse question (Final, Problem 2(c)) and a general explanation (Quiz 2, Problem 2(a)), but never the solution set with minimum norm. This is justification in a new situation, so above.
- **S6.** Only a step in the exams. The task makes it a stand-alone item with justification. Comparable.
- **S7.** This is the only genuinely reverse or justification part. It is thin: 0.5 points in total, plus 0.25 and 0.25 inside pinv-a and pinv-b. The intro promises "umgekehrte Fragestellungen", but nothing resembles Final, Problem 2(c) or Final, Problem 3, where data must be found from a required outcome. The "second left inverse" and "second LS solution" items are the closest, at 0.5 each.

## 3. Steps and workload

Estimated steps and time for a well-prepared student without a calculator:

- **Part 1:** about 15 steps, 20–25 min. AᵀA and its inverse, L, LA = I, one application, a second left inverse, the rank argument, BBᵀ and its inverse, R, BR = I, one application, and the norm argument.
- **Part 2:** about 20 steps, 30–40 min. Rank-1 factorisation and norms, C⁺ (9 entries), CC⁺ and C⁺C (18 entries), x⁺, prediction and residual, the solution set, a kernel vector, D, and the identification of L and R.
- **Total:** roughly 50–65 min for 20 points.

Comparison with the exams:

- **Quiz pro rata:** 20 points correspond to about 12 min. The task is about 4–5 times that.
- **Final, by points and content:** 20 points correspond to about two problems of 3–4 parts each, so roughly 6–8 parts. The task has about 15 separate requests, roughly twice the density.

The workload is heavy, especially with denominators 17, 121 and 9801 by hand. Because the learner's time is not stated, I cannot show that it is clearly unfair.

## 4. Judgement

- **S1:** above the exam level (explicit operator, check, construction).
- **S2:** above (no exam analogue; heavier arithmetic).
- **S3:** comparable to above (Final, Problem 6(a) level plus inversion).
- **S4:** comparable.
- **S5:** above (solution-set and minimum-norm justification is beyond Final, Problem 2 and Quiz 2, Problem 2).
- **S6:** comparable.
- **S7:** comparable in kind but low in weight. The task never checks it strictly.

Every skill reaches the exam level. The mathematics I rechecked (L, R, C⁺, x⁺, the projectors, the kernel vectors, the norms 106 + 121t² and +2 / +85, the point sum of 20) is correct.

## Findings

- **fix** · general · The linked Final, Problem 6(c) (positive definiteness of AAᵀ and AᵀA) does not examine any skill of this task. Link Final, Problem 6(a) and 2(b)/2(c), Quiz 2, Problem 2(a)/(b) and Quiz 3, Problem 3(c) instead.
- **fix** · pinv-solve · The cap of 0.5 points reads ambiguously. It is unclear whether missing any one of the three elements (derivation of the back-computation, projection, uniqueness of the minimum norm) triggers it, or only missing all of them. Read the strict way, a nearly complete answer can lose 4 points and fail the 17-point threshold. State it as "per missing element".
- **fix** · general · The deduction rule "höchstens 0,5 Punkte, genau einmal" does not say whether "once" applies per criterion or per submission. With a margin of only 3 points the pass decision depends on this. State it explicitly.
- **note** · general · The workload is about 4–5 times a quiz pro rata and about twice the density of a final-exam problem. Fine as an untimed closing task, but state a time budget or work mode. Ways to relieve it: drop one of the two checks LA = I and BR = I, or merge the duplicate requests.
- **note** · general · The justification and reverse items (pinv-other, pinv-row, pinv-shortest, pinv-colproj, pinv-rowproj, pinv-a, pinv-b) carry 3.0 points in total. A learner who skips all of them can still reach exactly 17, so the reverse skill the intro promises is not required to pass. Consider a real reverse item (for example, which d gives zero residual, or recovering the matrix from its pseudoinverse) with more weight.
- **note** · closing task item 2, last paragraph · The paragraph repeats earlier requests (x⁺ is an LS solution, why x⁺ is shortest). It also uses unexplained terms ("Messvorhersage", "Urbild", "Messwert" in the rubric) for a purely algebraic problem, and mentions "Einheiten" and "Rundung", which do not occur. Unify and shorten the wording.
- **note** · pinv-left / pinv-right · The rubric lists SVD or spectral routes as admissible, but for A and B the singular values are irrational (11 ± √104 and 15 ± √104), so these routes are impractical by hand. Say that the normal equations are the intended route, or state which routes are realistic.

Overall level: above

Verdict: confirmed
