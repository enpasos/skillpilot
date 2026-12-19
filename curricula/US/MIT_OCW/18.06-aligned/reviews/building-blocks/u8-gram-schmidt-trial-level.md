# Level comparison · Gram-Schmidt-Verfahren und $A = QR$

| | |
|---|---|
| Block | Gram-Schmidt-Verfahren und $A = QR$ (`f79ba00e-9ff6-5e49-b51e-a11dd07b4841`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:378c96cec61d6395d66f15e74899fc4cf7ec77cff49e8f5b0151566426ef6cb0` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

| Skill in the task | Mapped exam problems |
|---|---|
| S1. Gram-Schmidt on three vectors in R⁴: orthogonal residuals, orthogonality check, normalising, equal span | No exam problem asks for a full numeric run on three vectors. Closest: Final, Problem 6(b) (Gram-Schmidt on the columns of a given matrix), and Quiz 2, Problem 3(c) (orthogonal vectors, where Gram-Schmidt is only one permitted route). Quiz 2, Problem 2(c) uses orthonormal vectors as a given. |
| S2. Reverse question: for which parameter does the process stop, and why | Final, Problem 6(b) (linked). It covers the breakdown, but for a fixed matrix with no parameter. |
| S3. Build A = QR: entries as qᵢᵀaⱼ, zeros below the diagonal, positive diagonal and invertibility, effect of scaling a column | Quiz 2, Problem 2(b) (linked) uses A = QR only symbolically. No exam problem asks for an explicit R, a justification of its zeros, or the effect of scaling a column. These count as steps inside other problems. |
| S4. Least squares via QR: derive Rx̂ = Qᵀd, back-substitute, compute the error and check orthogonality | Quiz 2, Problem 2(b) (linked, symbolic derivation), Quiz 2, Problem 2(a) (normal equations, error orthogonal to C(A)), Final, Problem 2(b) (numeric least-squares fit). |

The links are correct. Quiz 2, Problem 2(b) matches S4 and the A = QR part of S3. Final, Problem 6(b) matches S2 and partly S1.

## 2. Demand

- **S1.** Routine computation: three projections, a three-fold orthogonality check, normalising. The task adds a justification (equal span in both directions) that no exam problem asks for at this size. The numbers are friendly: all three lengths equal √3 and all coefficients are integers. That is lighter arithmetic than Final, Problem 2(b). Demand: above the exams in extent, comparable in difficulty per step.
- **S2.** Reverse question with transfer: the learner keeps a parameter in the third vector, derives where the residual vanishes, and explains why. Final, Problem 6(b) only asks the learner to notice the failure for a fixed matrix. Demand: above.
- **S3.** Routine computation of R, plus justification (zeros, with the named vectors for entry (3,2); diagonal equals lengths; invertibility) and transfer (scaling a column without rerunning the process). Quiz 2, Problem 2(b) needs none of this. Demand: above.
- **S4.** Justification (the derivation via normal equations or error orthogonality) and routine computation (Qᵀd, back-substitution, error check). Quiz 2, Problem 2(b) asks for the derivation without numbers, and Final, Problem 2(b) asks for the numbers by the normal equations. The task joins both and adds the orthogonality check. Individually comparable, together above.

## 3. Steps and workload

- Estimated steps: about 35 to 40 small steps, in about 12 asked sub-questions.
- Estimated time for a well-prepared student, written out with justifications: about 30 to 40 minutes.
  - Gram-Schmidt with check and normalising: 8–10 min.
  - Span argument and parameter case: 4–5 min.
  - R and its justifications: 6–7 min.
  - Scaling: 2 min.
  - Derivation: 3–4 min.
  - Solving, error vector and check: 5 min.
- Quiz pro rata (100 points per hour): Quiz 2, Problem 2(b) is 10 points of 34, about 6 min. Final, Problem 6(b) has no stated time, but its content is a few minutes.
- The 11-point weight would suggest about 7 min pro rata. The task is clearly heavier than any single mapped problem.
- Taken as a whole, it equals roughly all of Quiz 2, Problem 2 plus the content of Final, Problem 6 plus a numeric least-squares step. At quiz rates that is about 55 to 65 points, or 33 to 40 min.
- That is a fair load for a closing task, though the upper end is demanding for a written-out solution.

## 4. Judgement

- S1: above. No exam asks for a full three-vector run with span justification.
- S2: above in what is asked (parameter plus explanation). The rubric weight is very low (see findings).
- S3: above. The exams use A = QR only as a given symbolic factorisation.
- S4: comparable for each part, above as a combination.

## Findings

- **fix** · general (pass mark and scoring weights) · The pass mark of 9 of 11 can be reached while skipping the whole breakdown question (S2: `gs-backward`, 0.25 P), the span justification (`gs-span`, 0.25 P), the diagonal and invertibility reasons (`qr-diagonal`, 0.25 P) and the scaling (`qr-scale`, 0.25 P). Those four items total only 1.0 P and leave 10 P. S2 is a linked skill (Final, Problem 6(b)), yet it is not required to pass. Raise these weights or add a condition such as "each skill block needs at least a minimum".
- **fix** · task item 1 / scoring step `gs-backward` · The task asks for the value of s, but the computation of C(s) = (s−5)/3·(1, 0, −1, −1) earns no point of its own. Only the final s = 5 with the explanation earns 0.25 P. The rubric also says that deriving s from linear dependence without the statement "C becomes 0" is not enough. That is stricter than the exam style for Final, Problem 6(b), where the failure is explained by the dependence of the columns. A fair route can lose points. Award points for the parametric residual, and accept "c lies in the plane of a and b, so the residual is 0" as sufficient.
- **fix** · task items 1 and 2 (notation) · Bold **A**, **B**, **C** denote the orthogonal vectors and the matrix is called A (also A = QR, Aᵀd). The task asks for "the vectors for entry (3, 2)", which in the model solution are **A** and **B**. The reader can confuse these with the matrix A, and **C** with the least-squares C(A). Rename the residual vectors (for example **a′**, **b′**, **c′**) in task, solution and rubric.
- **note** · general (workload) · About 30 to 40 min of written work for 11 points is well above a pro rata quiz share. It matches the combined content of several exam problems, so it is fair for a closing task. State an expected working time to the learner.
- **note** · `qr-derive` and `qr-least` · A missing justification of the system is penalised twice: it caps `qr-derive` at 0.25 P and also caps `qr-least` at 0.25 P. Together this can cost 3 P or more, enough to fail the task for one gap. Consider capping the combined loss.
- **note** · task item 1 (idea to raise demand) · All three lengths are √3 and all coefficients are integers, so the arithmetic is lighter than Final, Problem 2(b). A less uniform third vector, or a request for the sign convention behind the positive diagonal (uniqueness of QR), would add demand without much more workload.
- **note** · scoring step `gs-second` · The general scoring rule is attached to the step for **B**. Move it to a header, so that this step is not read as carrying extra weight.

Overall level: above

Verdict: confirmed
