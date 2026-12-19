# Level comparison · Orthonormale Richtungen

| | |
|---|---|
| Block | Orthonormale Richtungen (`45b97b20-336d-5408-9eac-12f3017d9a6b`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:7549306b12fe21e3c671d4f5be02e063aac70c031065327a17016b040b3b67b1` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Level review: closing task "Orthonormale Richtungen"

I checked the model solution and found no mathematical errors. In particular, Q with columns (4,7,−4)/9, x=(2,1,2), w₃=1/3, c=3, d=1/2, p, ‖p‖²=85/2, the first column of P and b₄=7/4 are all correct. The rubric points add up to exactly 10.

## 1. Skills and mapped exam problems

| Skill | Exam problems that examine it |
|---|---|
| A. Complete an orthogonal matrix, use Qᵀ=Q⁻¹, norm preservation, coefficients by one dot product, rank argument for QQᵀ≠I | No exam problem asks for completing an orthogonal matrix or solving Qx=b via Qᵀ. Used as steps or proofs: Quiz 3, Problem 1(a); Quiz 2, Problem 2(b); Quiz 2, Problem 2(c); Final, Problem 6(c); Quiz 2, Problem 3(c) and Final, Problem 6(a) for orthogonal vectors |
| B. Least-squares line, with the shortcut for orthogonal columns, and a reverse question (data that gives a prescribed line) | Final, Problem 2(a)–(c); Quiz 2, Problem 2(a). The orthogonal-column shortcut is examined nowhere. |
| C. Projection with orthonormal columns: p, ‖p‖², P=q₁q₁ᵀ+q₂q₂ᵀ, P²=P, column of P | Quiz 2, Problem 2(c); Quiz 2, Problem 2(b); Quiz 2, Problem 1(a) (a column of P as the projection of a unit vector) |

The course's link, Quiz 2 ("Exam 2"), Problem 2(c), is valid. It covers only the orthonormal projection formula in skill C, not skills A and B.

## 2. Demand

- **A.**
  - The exams ask for proofs about orthogonal matrices (Quiz 3, Problem 1(a)) and for Qᵀ at the level of formulas (Quiz 2, Problem 2(b)).
  - The task adds a reverse question: it finds the missing column by solving two orthogonality conditions and normalising, and it gives both solutions.
  - It also asks for a numerical solve, a norm proof, an expansion coefficient and a rank argument. The rank argument matches Final, Problem 6(c).
  - This is above the exam level in breadth and in reverse reasoning.
- **B.**
  - Final, Problem 2(b) is routine normal equations on three points.
  - The task asks for the same result through orthogonal columns, plus a check against the given line.
  - The reverse question (the last measurement for a horizontal line) matches Final, Problem 2(c).
  - Comparable to slightly above.
- **C.**
  - Quiz 2, Problem 2(c) is a one-line formula. Quiz 2, Problem 2(b) is a short derivation. Quiz 2, Problem 1(a) needs a matrix P or its columns.
  - The task asks for numerical p, ‖p‖² from the coefficients, P²=P from the q-form, and an explicit column of P built from components.
  - Clearly above in justification and in the number of linked demands.

## 3. Steps and workload

- **Task:** roughly 25 requested results.
  - Part 1: about 7 steps, 18–22 minutes.
  - Part 2: about 12 steps, 25–30 minutes.
  - Writing out reasons, as the task demands, brings the total to 45–55 minutes for a well-prepared student.
- **Exams, pro rata at one hour per 100 points:**
  - Quiz 2, Problem 2(c) is roughly 10 points, so about 6 minutes.
  - Quiz 2, Problems 1 and 2 together are 64 points, about 38 minutes.
  - Final, Problem 2 is 11 points and covers about a third of the task's Part 2 by content.
- The task therefore equals the content of about one whole quiz, with a workload 20–40 % above the pro-rata equivalent of the linked problems. That is heavy but still fits a one-hour sitting.

## 4. Judgement

- **A:** above the exam level.
- **B:** comparable to slightly above.
- **C:** above.

Nothing is below the exam level, and the workload is not clearly unfair.

## Findings
- **fix** · general · The course links only Quiz 2, Problem 2(c). That problem covers one part of skill C and none of skills A and B. Add Quiz 2, Problem 2(b) and Quiz 2, Problem 1(a) for projection, Final, Problem 2(a)–(c) for least squares, and Quiz 3, Problem 1(a) with Final, Problem 6(c) for orthogonal matrices and the rank argument.
- **fix** · `onp-column` · Partial credit is defined only at two levels: at most 0.5 for a formula or column without a component computation, and 2 for both components determined. It is undefined for one correct component, correct but unjustified components, or a column from QQᵀ with an error. With a pass mark of 8 and 3.75 of 10 points in this item, such cases decide pass or fail. Add intermediate levels.
- **note** · task item 1 · No MIT exam asks for completing an orthogonal matrix. The level here is above the exams, which use the skill only inside proofs and eigenvector problems.
- **note** · task item 2 · The task supplies the shift T=t−4 and the final line b=1+t/2. The learner does not have to recognise that centring makes the columns orthogonal, and the line serves only as a check. To raise the transfer demand, let the learner choose the shift or withhold the line.
- **note** · general · The estimated 45–55 minutes with no stated time limit is about a whole quiz. It is still fair, but ‖p‖², P²=P and the column of P overlap in content. If time becomes a concern, merge or shorten these sub-requests rather than lowering the demand elsewhere.

Overall level: above

Verdict: confirmed
