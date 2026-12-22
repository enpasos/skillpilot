# Level comparison · Gram-Schmidt-Verfahren und $A = QR$

| | |
|---|---|
| Block | Gram-Schmidt-Verfahren und $A = QR$ (`f79ba00e-9ff6-5e49-b51e-a11dd07b4841`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:a046d2f877759c4607ed0a01e92dd331d0dc99c69e6f42d0807d9ec22ac61ead` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Independent level review: closing task "Gram-Schmidt-Verfahren und A = QR"

I recomputed the task data independently.
- A, B, C, the three norms and the orthogonality checks are correct.
- The breakdown value s = 5 is the only one where C vanishes.
- R is correct, and so are Q^T d, the back-substitution result, R′, the weights x̂′ and the display vector.
- The scoring points sum to 11.
- The three caps and ceilings (8.75, 8.25, 8.75) are consistent with the step weights.
- I found no mathematical error in the task, solution or rubric.

## 1. Skills and mapped exam problems

| Skill in the task | Closest MIT items |
|---|---|
| S1. Full Gram-Schmidt on three vectors in R⁴: projections shown, orthogonality check, normalisation, span equality | Final, Problem 6(b) (small two-column application). Quiz 2, Problem 3(c) (orthogonal pair; the key makes Gram-Schmidt optional) |
| S2. Breakdown of the process for a parameter value, with reason (reverse question) | Final, Problem 6(b) (probes when the process can continue) |
| S3. Construct R in A = QR, justify the zeros, the entry (3,2), the positive diagonal and invertibility | No direct item. Quiz 2, Problem 2(b) uses QR with R given as invertible triangular |
| S4. Triangular system from A = QR, justified as the least-squares solution, solved numerically | Quiz 2, Problem 2(b) (symbolic) and 2(a) (orthogonal error). Final, Problem 2(b) (numeric, normal equations) |
| S5. Effect of scaling a column on Q and R, and the new weights | No direct item |
| S6. Display formula for the best approximation, validity under recalibration, comparison and error vector | Quiz 2, Problem 2(b) (projection from Q), 2(c) (projection on an orthonormal span) and 1(a) (projection). Final, Problem 2(c) is only loosely related (reverse question on data) |

The two course links are accurate. Quiz 2, Problem 2(b) matches S4 and S6 symbolically. Final, Problem 6(b) matches S1 and S2 only partly, as a small two-column case. Final, Problem 3(c) is a weak analogue for "invertible because of independence" in S3.

## 2. Demand per skill

- **S1.** This is routine computation (B, C, norms) plus justification (showing the projections, span in both directions). The MIT items are lighter. Final 6(b) is a two-column application. In Quiz 2, Problem 3(c) a valid guess avoids the procedure. No MIT item requires a full three-vector run in R⁴ with checks.
- **S2.** This is a reverse and transfer question: find the parameter and explain. Final 6(b) probes the same phenomenon on a given matrix and does not ask for a parameter.
- **S3.** This combines computation with justification and proof-like explanation: zeros, a named pair for (3,2), positivity from normalisation, invertibility. Quiz 2, Problem 2(b) supplies these properties as givens. The exams never ask for R to be constructed or its structure explained.
- **S4.** It requires derivation (the paper-level demand of Quiz 2, Problem 2(b)) plus a concrete 3×3 triangular back-substitution. Final 2(b) is numeric but uses normal equations with two unknowns. The task is comparable on the derivation and above on the numeric and justification load.
- **S5.** This is a reverse and uniqueness argument ("why exactly these factors without recomputing"). No exam item does this. By step-level use, the exams only meet QR as given.
- **S6.** The formula is a routine result, as in Quiz 2, Problem 2(b) and 2(c). Validity under recalibration is a transfer step (unchanged column space). Comparing predictions and giving the error vector is routine.

## 3. Steps and workload

My estimate for a well-prepared student, with uncertainty on every item:

| Item | Minutes |
|---|---|
| 1: B and C with projections | 8–12 |
| 1: checks and normalisation | 3–5 |
| 1: span | 2–3 |
| 1: parameter s | 5–8 |
| 2: R, zeros, diagonal, invertibility | 10–15 |
| 2: derivation and solve for d | 8–12 |
| 2: recalibration | 5–8 |
| 2: display, comparison, error vector | 6–10 |
| **Sum** | **47–73** |

That is about 50 written steps in total. The low sum is 8+3+2+5+10+8+5+6 = 47, and the high sum is 12+5+3+8+15+12+8+10 = 73.

The proportional MIT scale is as follows.
- Quiz 2, Problem 2 carries 30 points on the paper, about 18 min proportionally. The key shows 34 points, which does not reconcile.
- Final, Problem 6 and Final, Problem 2 each carry 11 points, about 19.8 min proportionally.
- Allocations for the individual subparts are not given on the papers.

The task is therefore roughly 2.4–3.7 times a single final problem and 2.6–4.1 times Quiz 2, Problem 2. The exam times are proportional estimates under no-notes, no-calculator conditions. The task states no time limit, and I have no data on the learner's available time. The pass mark is 9 of 11.

## 4. Judgement

| Skill | Judgement | Why |
|---|---|---|
| S1 | above | Full three-vector run in R⁴ with checks, which no MIT item demands |
| S2 | above (demand); weakly proven (see findings) | Reverse parameter question, whereas Final 6(b) probes the same phenomenon on a given matrix |
| S3 | above | No exam item constructs R or justifies its structure; Quiz 2, Problem 2(b) gives it as given |
| S4 | comparable to above | Derivation on a par with Quiz 2, Problem 2(b); numeric solve and justification add to it |
| S5 | above | No exam item; judged by exam use of QR as a given step |
| S6 | comparable | Matches Quiz 2, Problem 2(b) and 2(c) plus a modest transfer |

No skill is below the exam level.

## 5. Connecting block

The block is a single-topic block (Gram-Schmidt and QR), not evidenced as a part exam, so the connecting-block condition does not trigger. It does draw on projection, least squares, independence, span and invertibility. Within MIT, the direct items cover only S4 and S6 (Quiz 2, Problem 2) and part of S2 (Final 6(b)). No MIT item integrates Gram-Schmidt computation, QR construction, least squares and rescaling. Integration at exam level is therefore an inferred benchmark, not an evidenced one.

## Findings

- **note** · general · The estimated workload (47–73 min) is about 2.4–3.7 times a single final problem and more than a whole quiz problem, with a pass mark of 9 of 11 and many strict caps. The task states no time limit and the learner's available time is unknown, so the workload cannot be shown to be unfair · Reason for the label: unfairness is not demonstrable (L needs a clear case), so this is a remark about demand and time.
- **note** · steps `gs-backward`, `gs-span`, `qr-diagonal` · Each is worth only 0.25 of 11 and none is indispensable, so a learner can reach 10.75 and pass without the breakdown explanation, the span argument or the diagonal/invertibility reasoning. The breakdown skill is the one with a direct MIT comparator (Final 6(b)) · Reason for the label: this concerns the distribution of points, since the demanded task itself is above the exam level, so it is not L.
- **listed (E)** · step `gs-backward` · The rubric says C = 0 together with the in-plane reason earns the point. It is unclear whether the point is earned with only "C becomes 0" and no mention of the dependence on a and b · Reason for the label: the task asks "warum", the rubric spells out both parts, and at most 0.25 is affected, so a careful grader will not reach a wrong pass or fail result.
- **note** · step `qr-r` · A correct R with full zero-justification drops from 3 to at most 0.25 if the submission never says where the entries come from. That is up to 2.75 of 11 for a missing sentence, although the task explicitly asks "zeige für jede Spalte" and the rubric accepts a very short statement · Reason for the label: the cap follows an explicit task requirement and does not grade down a script that meets it, but it is disproportionate.
- **listed (F)** · task item 2, step `qr-least` · The sign convention of the "Fehlervektor" (d − p versus p − d) is not stated, and the rubric lists only (0,1,1,−1) · Reason for the label: a consistently stated opposite convention falls under the sign-slip rule and affects at most a fraction of 0.25, so it would not change a pass decision.
- **note** · general · Constructing R and the effect of column scaling have no direct MIT item. They are judged only by the exams' use of QR as a given step (Quiz 2, Problem 2(b)), and the integration level is an inferred benchmark rather than an evidenced one · Reason for the label: this is a limitation of the evidence, not a defect of the task.

Overall level: above

Verdict: confirmed

