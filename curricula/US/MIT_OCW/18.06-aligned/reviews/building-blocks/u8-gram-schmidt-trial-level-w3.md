# Level comparison · Gram-Schmidt-Verfahren und $A = QR$

| | |
|---|---|
| Block | Gram-Schmidt-Verfahren und $A = QR$ (`f79ba00e-9ff6-5e49-b51e-a11dd07b4841`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:d1ae95f43c45d1c5722d37bc31cadd0406a9e871fb63b613d7bcb46e6d8fa052` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), together with the items of the previous level comparison and the block's lines of the fix log, round 2, and asked for skills, demand, steps and workload per exam problem, whether each previous item is resolved or declined with a reason that holds, findings decided one by one with a reason (blocking for categories A to D, for a skill clearly below the exam level or an unfair workload, and for an E or F item that would lead to a wrong result; listed for other E and F items; note for the rest), an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

I checked the task's arithmetic by hand and it is correct: A, B, C, the general C for (s,1,2,3) with s = 5, R, Qᵀd, x̂ = (2,1,−1), e = (0,1,1,−1) and the three orthogonality checks. The rubric weights add up to 11.0.

## 1. Skills and mapped exam problems

| Skill | Exam problems that examine it |
|---|---|
| S1. Gram-Schmidt on three vectors in R⁴: residuals, orthogonality check, normalising, span argument | None examines a full by-hand run. Quiz 2, Problem 3(c) uses Gram-Schmidt as a step (two vectors, guessing is allowed). Final, Problem 6(b) asks for the Gram-Schmidt output on a rank-deficient matrix. Quiz 2, Problem 2(c) is the projection onto orthonormal vectors. |
| S2. Termination: for which parameter, and why | Final, Problem 6(b) (linked): the construction fails because a column is dependent. |
| S3. A = QR: compute R, why the entries below the diagonal vanish, positive diagonal, invertibility, effect of scaling a column | Quiz 2, Problem 2(b) (linked) uses QR abstractly. No exam computes R. |
| S4. Least squares via Rx̂ = Qᵀd, back-substitution, error vector and orthogonality check | Quiz 2, Problem 2(b) (linked), Quiz 2, Problem 2(a), Final, Problem 2(b) and Final, Problem 2(c) (reverse question). |

Both links are valid. Quiz 2, Problem 2(b) matches S4's derivation and Final, Problem 6(b) matches S2. They do not cover S1 or the computational parts of S3.

## 2. Demand

- **S1.** The task requires routine computation (about 5 inner products with 3-component sums in R⁴) plus a checked orthogonality and a two-direction span justification. The exams only use Gram-Schmidt as a small step or ask what it outputs, so the task is clearly more demanding here.
- **S2.** The task asks the reverse question: determine s by computing the residual symbolically and explain why the residual is zero. Final, Problem 6(b) only asks for the reason, in a fixed dependent case. This is transfer plus a reverse question, above the exam.
- **S3.** The task asks for explicit R and for a justification of the zeros, naming the vectors for entry (3,2). It asks why the diagonal is positive and why R is invertible. It also asks for the factors of the matrix with a rescaled column, with a justification. This combines routine computation, justification and transfer. Quiz 2, Problem 2(b) needs only abstract algebra with Q and R, so the task is above it.
- **S4.** The derivation of Rx̂ = Qᵀd, with a stated reason, is the Quiz 2, Problem 2(b) level. The task adds a concrete 3×3 triangular solve and a verification of the error. Final, Problem 2(b) is a 2×2 normal-equation solve, so the task is above it in computation and equal in derivation.

## 3. Steps and workload

I estimate roughly 40–50 elementary steps and 25–40 minutes for a well-prepared student, covering the Gram-Schmidt run, the s-computation, R with its arguments, the derivation, Qᵀd, the back-substitution and the error check. Pro rata at 100 points per hour, 11 points would be about 7 minutes. The Quiz 2, Problem 2 block (parts (a)–(c), 30–34 points) comes to about 18–20 minutes. Final problems of 11 points have 3–4 parts, with no time stated. The task is therefore much heavier per point than the quizzes. It states "Es gibt keine Zeitvorgabe" and is a closing task, so I do not call this unfair.

## 4. Judgement

- **S1:** above the exam level. No exam asks for a full run, and the task adds the orthogonality check and the span proof.
- **S2:** above the exam level, because of the reverse question.
- **S3:** above the exam level. The exams never compute R or justify its structure on concrete data.
- **S4:** comparable to above. The derivation matches Quiz 2, Problem 2(b), and the concrete solve and check go beyond it.

The English edition was not supplied, so I could not check for divergences between the German and English texts.

## Earlier items

- **resolved** · step `qr-r` (entry (3,2)) · The task text is unchanged, but the rubric now accepts "q₃ ⟂ b" when it is reasoned by b lying in the plane of q₁, q₂ or of a, b, to which q₃ is orthogonal. It still requires a reason, which fits "Begründe". So naming q₃ with b, or q₃ with a and b, no longer loses the 0.5 P when a reason is given.

## Findings

- **listed (E)** · step `qr-scale` · The task asks why Gram-Schmidt gives exactly these factors, but the matrix-form route (AD = Q(RD), RD upper triangular with positive diagonal) earns full credit without naming uniqueness of such a factorisation. That route shows a valid factorisation, not that Gram-Schmidt returns it. · Reason for the label: the route is the taught one and the same-directions route is fully correct. The over-credit is at most 0.25 P, and no correct script loses points, so it does not mislead a careful learner or grader.
- **note** · general · The pass mark of 9/11 leaves 2 points of slack. A learner can skip the span proof, the breakdown explanation, the diagonal and invertibility reasons and the scaling question (1.0 P in total) and still pass. S2, a linked Final skill, therefore carries only 0.25 P. · Reason for the label: this concerns the distribution of points, not an error.
- **note** · steps `qr-derive` and `qr-least` · The specialisation with Qᵀd is credited in `qr-derive` (1 P) and its computation reappears in `qr-least`. This is a slight overlap of credited work, but each step has its own conditions. · Reason for the label: it is a wish about the point distribution, and no script is mis-graded.
- **note** · general · The workload is far above the quiz pro rata (about 30 minutes for 11 points), but the task has no time limit. · Reason for the label: this is a remark on time and demand, not a clearly unfair workload, since the stated conditions give the learner time.

Overall level: above

Verdict: confirmed
