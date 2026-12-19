# Level comparison · Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$

| | |
|---|---|
| Block | Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$ (`d093d65a-097b-59c9-8b24-87fd37b76b4f`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:eb6ff66117f80559fe0b86e6c709755df1b8d5adc56043137f81f6a631bd7176` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Level review: closing task "Positiv definite Matrizen, Ellipsen und AᵀA"

I recomputed the whole model solution. I found no mathematical error:
- The minors and pivots 1, 6, 11/6, and c > 1/6 with null vector (3, −1, 6).
- The sum-of-squares form, N and its determinant −10.
- AᵀA, k = 6 with kernel vector (5, −2), the common-kernel argument, and c < 1/9.
- E (eigenvalues 30 and 4), the endpoint check, the level-4 lengths, F, H and the eigenvector (5, −1).

## 1. Skills and mapping to the exams

Link check: the linked problems fit only partly.
- Quiz 3 (course "Exam 3"), Problem 2 fits the definiteness tests and the "semidefinite but not definite" argument.
- Final, Problem 6(c) fits the Gram matrix AᵀA being definite exactly when the columns are independent.
- Final, Problem 6(a) only supplies the routine computation of eigenvalues and orthonormal eigenvectors of symmetric Gram matrices. That is a step inside the ellipse axes, not the ellipse skill.

| Skill | Mapped exam problems |
|---|---|
| A. Decide positive definiteness (minors, pivots, parameter, border case with eigenvector, semidefinite) | Quiz 3, Problem 2(b), 2(c); Final, Problem 6(c) |
| B. Quadratic form as a weighted sum of squares, minimum without derivatives, saddle detection | None directly. Quiz 3, Problem 2(b) (energy test) and 2(c) (where the form vanishes) use it as a step. |
| C. Definiteness of AᵀA, shift by cI, sum of Gram matrices (common kernel), inverse shifted | Quiz 3, Problem 2(a), 2(c); Final, Problem 6(c); Quiz 2, Problem 2(a) (dependent columns); Final, Problem 9(b) (rank and nullspace of AᵀA) |
| D. Ellipse xᵀAx = 1: axes, semi-axes, scaling, endpoints | None. Step level only: Quiz 3, Problem 3(c) and Final, Problem 6(a) (eigen-decomposition of a symmetric 2×2 or Gram matrix). |
| E. Reverse construction of the matrix from axes and lengths; hyperbola; circle; general principal-axes argument | None directly. Related: Final, Problem 3(a), 3(c) and Final, Problem 8(c) (build a matrix from vectors or eigenvectors); Quiz 3, Problem 1 (rank-one structure). |

## 2. Demand per skill

- **A.** The exam problems are conceptual and justification-based on general matrices. The task adds concrete 3×3 minors with a parameter, an eigenvector at the boundary, and a justified semidefinite decision. It is routine computation plus justification, and a little more computation than the exams.
- **B.** The task asks for a concrete decomposition, a strictness argument, a comparison of null sets, and a negative-value argument. The exams only touch this as a step, so this is a transfer that they do not examine.
- **C.** Quiz 3, Problem 2 and Final, Problem 6(c) ask for a short justification. The task asks for transfer to concrete data: finding the exceptional k, giving a kernel vector, and shifting by cI. It also asks for a reverse question (which c) and a sum whose strict positivity needs a trivial common kernel. The sum is the main step beyond the exams. The M⁻¹ − cI item is routine, simpler than the justification asked in Quiz 3, Problem 2(a).
- **D.** The eigen-computation is routine, as in Quiz 3, Problem 3(c) and Final, Problem 6(a). Interpreting it geometrically (semi-axis lengths 1/√λ, level scaling, normalised endpoints) is new relative to the exams.
- **E.** Building F from prescribed semi-axes is a genuine reverse question with a multi-step construction. The exams ask for reconstruction only from eigenpairs (Final, Problem 3(a), 8(c)). The H line item is almost trivial. The circle and general-axes items need justification or proof.

## 3. Steps and workload

I count roughly 30 sub-asks in total, and my estimate for a well-prepared student is 80–100 minutes including writing.

- **Part 1:** about 13 sub-asks, 25–30 min.
- **Part 2:** about 8 sub-asks, 18–22 min.
- **Part 3:** about 9 sub-asks, 30–40 min.

Pro rata for a quiz (100 points in 60 min), Quiz 3, Problem 2 (30 points) is about 18 min, and Final, Problem 6 has 11 points. The only exam material on this content is therefore about 20–30 minutes, so the task is roughly 1.5 quizzes of work.

No exam covers the ellipse part. By step level, the eigen-computation (Final, Problem 6(a), Quiz 3, Problem 3(c)) takes about 5–10 min, but the task adds about 25 min of interpretation and construction on top.

The workload is heavy but not clearly unfair. No time budget is stated, and the pass mark of 17/20 is high.

## 4. Judgement per skill

- **A:** comparable. The tests are the same, with a somewhat higher computation load.
- **B:** above. The exams examine it only as a step.
- **C:** above. The concrete transfer, the reverse questions and the common-kernel argument go beyond the conceptual exam justifications. The M⁻¹ item alone is at exam level.
- **D:** above. Only the eigen-computation is exam level.
- **E:** above for the reverse construction and the general argument. The hyperbola and circle items are at or below exam level.

No skill is below the exam level, so nothing is blocking.

## Findings

- **note** · general · No time budget is stated. My estimate is 80–100 min, about 1.5 quizzes of work. A stated expected time would show that the workload is fair, especially with a pass mark of 17/20.
- **fix** · scoring step pd-energy (with pd-three) · Both steps credit the same reasoning (strict positivity and the unique minimum at the origin, explained from the positive weights). pd-three already says "erklärt daran die strikte Positivität". The double credit is ambiguous. Separate what each step rewards.
- **fix** · general (pd-three, build-two, ell-backward, ell-axes) · These four steps carry 14.25 of 20 points, with cliffs such as "höchstens 0,25 ohne konkrete Zerlegung" or "ohne begründete Unterscheidung". With a pass mark of 17, missing a single 3.5-point step means failing. Give each large step explicit sub-credits (for example decomposition, strictness argument, null-set comparison).
- **fix** · general (error rule) · "Höchstens 0,5 Punkte" per slip exceeds the value of many criteria (0.25 P). It is unclear whether the deduction is capped by the criterion's value or can be taken from other criteria. The mention of "Einheiten-, Rundungs-" errors is irrelevant here, since the task has no units or rounding.
- **fix** · goal intro / scoring step ell-hyperbola · The intro promises "eine Hyperbel erkennen", but no item asks to classify the curve of H, for example via the signs of the eigenvalues. The item only asks for a non-meeting line, and a coordinate axis such as e₁ already works (H₁₁ < 0). The step is worth 0.25 P and is nearly trivial. Ask for the curve type or the eigenvalue signs, or drop the claim from the intro.
- **note** · task item 3, last sentences · "wann die Achsenrichtungen frei gewählt werden können" repeats the circle question (equal eigenvalues). The symbol R is also used for two different things: the circle-producing matrices and an arbitrary positive definite matrix.
- **note** · task item 2, M⁻¹ − cI · The step only reads off eigenvalues of the inverse. It sits below the justification asked in Quiz 3, Problem 2(a). Adding "begründe, warum M⁻¹ positiv definit ist" would raise it to exam level.

Overall level: above

Verdict: confirmed
