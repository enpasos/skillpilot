# Level comparison · Gram-Schmidt-Verfahren und $A = QR$

| | |
|---|---|
| Block | Gram-Schmidt-Verfahren und $A = QR$ (`f79ba00e-9ff6-5e49-b51e-a11dd07b4841`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:aa618e1a5fb28f644a34210da6d017b9972a687ca5c33f91bea78e2c462e82d1` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review: closing task "Gram-Schmidt-Verfahren und A = QR" (block 21)

I checked all of the task's arithmetic by hand. The task's own data are consistent:
- A, B, C = (1,1,0,1), (1,−1,1,0), (−1,0,1,1). All three have length √3 and are pairwise orthogonal.
- The remainder for the s-variant is a multiple of (1,0,−1,−1), so the procedure stops at s = 5.
- R = √3·[[1,1,2],[0,1,1],[0,0,1]].
- Q^T d = √3(1,0,−1), giving weights (2,1,−1).
- The recalibrated weights are (1,1,−1).
- The display value is (2,1,−1,0), and the error vector d − p is (0,1,1,−1). It is orthogonal to a, b and c.

The rubric also adds up: 3.75 + 3.5 + 3.75 = 11. The three ceilings are 11 − 3.25 + 1 = 8.75, 11 − 3.25 + 0.5 = 8.25 and 11 − 3.75 + 1.5 = 8.75, all below the pass mark of 9. The worked examples in the German texts are also correct. No German/English divergence can be checked, because only the German edition was supplied.

## 1. Skills and mapped MIT problems

| Skill in the task | Closest MIT items | Direct item? |
|---|---|---|
| S1. Gram-Schmidt on three vectors in R⁴: projections, orthogonality check, normalising, same span | Final 6(b) (output of the procedure for a given small matrix); Quiz 2, Problem 3(c) (orthogonal pair, Gram-Schmidt only optional) | Partial. Neither item asks for a full three-vector run with justification. |
| S2. Stop condition of the procedure, found from a parameter | Final 6(b), at most at recognition level | Weak. |
| S3. Build R in A = QR from q_iᵀa_j; justify the zeros, positive diagonal and invertibility | Quiz 2, Problem 2(b) uses R as a given upper triangular invertible factor | **No.** No exam asks for computing or justifying R. |
| S4. Derive the triangular system for least squares and solve it by back substitution | Quiz 2, Problem 2(b) (symbolic, QR factors only); Quiz 2, Problem 2(a); Final, Problem 2(b) (concrete normal equations) | Yes, partly. |
| S5. Effect of scaling a column on Q, R and the weights (reverse question) | none | **No.** |
| S6. Display formula Q Qᵀ y and its check against both weight sets | Quiz 2, Problem 2(b) (projection from the QR factors); Quiz 2, Problem 2(c) (projection onto an orthonormal pair) | Yes. |

The two links the course gives are accurate. Quiz 2, Problem 2(b) matches S4 and S6. Final, Problem 6(b) matches only S1 and S2, and only loosely. Neither link covers S3 or S5.

## 2. Demand

| Skill | Task | MIT comparator |
|---|---|---|
| S1 | Routine computation with justification. Two nested projections, three orthogonality checks, normalising, and a two-direction span argument. | Final 6(b) is a short output-level task. Quiz 2, Problem 3(c) allows the method without requiring it. The task is more extensive. |
| S2 | Light transfer: a parameter has to be determined, and the zero remainder explained. | Final 6(b) is at best a recognition step. The task asks for a computed parameter and a reason. |
| S3 | Routine computation (6 dot products) plus justification of 3 zeros, the positive diagonal and invertibility. | Quiz 2, Problem 2(b) only uses R. No exam demands the construction or the proof. |
| S4 | Justification (derivation) plus routine back substitution on a 3×3 triangular system. | Quiz 2, Problem 2(b) is a symbolic derivation, with no numbers and no solving. Final 2(b) is a concrete solve without a derivation. The task asks for both. |
| S5 | Reverse question, answered by recalling a rule the goal text states explicitly. | No comparator. |
| S6 | Transfer. Choose a QQᵀ formula, say whether it holds for both calibrations, and compare predictions and the error vector. | Quiz 2, Problem 2(b)/(c) give the same formula. The task adds the check on concrete data. |

## 3. Steps and workload

I estimate the steps and times for a well-prepared student working by hand. The time ranges are uncertain.

| Item | Independent steps | Estimated time |
|---|---|---|
| 1 | about 12: A·b, B, two dot products for C, C, 3 checks, normalising, span argument, s-variant (2 dot products, remainder, s = 5 and reason) | 12–20 min |
| 2 | about 15: 6 entries of R, zeros, diagonal and invertibility, derivation, Qᵀd, back substitution, scaling (Q′, R′, x′), display formula, comparison, error vector | 25–38 min |
| Total | | about 37–58 min |

For scale:
- A whole MIT quiz is 60 minutes.
- Quiz 2, Problem 2 is worth 30 points on the paper (a–c as one group, proportional ≈18 min). The key shows 34.
- Final problems are worth 11 points each (≈19.8 min proportional). Final 6 and Final 2 are both 11-point problems.

The task is therefore about one full quiz-hour for two goals, or two to three final-problem equivalents. The two point scales differ, so I do not convert them. It is at the heavy end, but the task states no time limit.

## 4. Judgement per skill

- **S1:** above the exam level. No exam asks for a full three-vector run with checks and a span argument.
- **S2:** comparable to above in demand. Its weight in the rubric is negligible (see the note below).
- **S3:** no direct exam item. Against the exams' use of R as a given, the task is above. The comparison is inferred from constituent steps, not from a direct item.
- **S4:** comparable to above. It combines Quiz 2, Problem 2(b)'s derivation with Final 2(b)'s concrete solving.
- **S5:** no exam benchmark. It is the task's lowest demand, since it recalls a taught rule.
- **S6:** comparable.

No skill is below the exam level.

## 5. Integration

This is a single-block closing task, not a connecting part exam. The data thread from item 1 to item 2 is genuine, because Q is reused. The "Messgerät" setting is a thin wrapper. Most patterns repeat taught examples with new numbers:
- the parameter breakdown test;
- back substitution for the weights;
- the column-scaling rule.

The real novelty is the display formula QQᵀy, the check across two calibrations, and the written justifications. For S3 and S5 no exam item exists. Only the constituent comparisons above are supported, so confirmation for these two rests on the step-level inference.

## Findings

- **note** · general · Estimated workload is about 37–58 minutes of hand work, roughly a full MIT quiz-hour (60 min) and two to three final-problem equivalents (≈19.8 min each, 11 points). That is heavy for a two-goal block. No time limit is set, so it is not clearly unfair. · Reason for the label: the load is a wish about time, not a demonstrable unfairness. L requires a clearly unfair workload.
- **note** · general · No MIT item asks for a full three-vector Gram-Schmidt run (only Final, Problem 6(b) is close), for computing R (Quiz 2, Problem 2(b) only uses it), or for the column-scaling reverse question. The course's two links are accurate but cover only part of the task, so the "above" benchmark for these skills is inferred from steps, not shown by a direct exam item. · Reason for the label: this is a limitation of the evidence, not an error in the task.
- **note** · steps `gs-backward` and `gs-span` · Recognising the stop condition and the span argument carry only 0.25 each and are not indispensable, so a learner can skip both and still pass (10.5 of 11). The skill is asked at a level above the closest exam item but barely affects the result. · Reason for the label: this concerns the distribution of points, which the note category covers, not the level of demand.
- **note** · steps `qr-least` (probe) and `qr-scale` · The task asks for many separate results: the display formula with justification for both calibrations, the new weights, the comparison with the display, the error vector, and Q′/R′ with a reason. These share two 0.25-point blocks in `qr-least` and one in `qr-scale`. The reverse question in `qr-scale` merely recalls a rule stated in the goal text. · Reason for the label: every result earns some credit, so none is unpointed (not D). The thin weighting is only a distribution wish.
- **note** · general · The task closely follows the taught examples: the parametric breakdown, back substitution on a small system, and the scaling rule. Transfer is modest, mainly the QQᵀ display and the cross-check across calibrations. · Reason for the label: this is a remark on novelty, not an error or level defect.
- **listed (F)** · task item 2, last paragraph · The sign convention of the error vector is not stated in the task; the rubric expects d − p = (0,1,1,−1). · Reason for the label: the goal text defines e = b − Ax̂ and the task refers to "Fehlervektor". A careful learner using that definition lands on the rubric answer. A sign slip would cost at most 0.5 under the general error rule, so no wrong result follows.

Overall level: above

Verdict: confirmed

