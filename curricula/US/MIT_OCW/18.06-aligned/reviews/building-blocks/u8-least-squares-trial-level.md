# Level comparison · Kleinste Quadrate

| | |
|---|---|
| Block | Kleinste Quadrate (`454f042d-d860-5ce6-bce2-c7883585301e`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:8df7b2e780bb2c846f8479e40ed3ab4747a6cb259771294b8028207e272aad9e` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

The task examines five skills. The exam problems below are the ones I judge to examine each.

| # | Skill in the task | Exam problems that examine it |
|---|---|---|
| S1 | Normal equations for a 4×2 system, plus p and e; and the straight-line fit with heights and errors (4 points) | Final, Problem 2(a)–(b). Quiz 2, Problem 2(a) for the normal-equation idea. |
| S2 | Proof that x̂ minimizes ‖Ax−b‖² for every x, with the minimum value and the equality case | No exam problem asks for this proof. The nearest comparisons are Quiz 2, Problem 2(a), which states the minimality and asks only for the determining equation, and the short proofs in Final, Problem 8(a)–(b) and Quiz 3, Problem 1(a),(c). |
| S3 | Orthogonality of e to the columns, and the picture in R⁴ (b projected onto the plane C(A), with p and e) | Quiz 2, Problem 2(a). Quiz 2, Problem 1(a),(b) and Problem 2(c) for projection as a step. |
| S4 | Dependent columns: the set of all least-squares solutions and the unchanged p | Quiz 2, Problem 2(a), last question. Final, Problem 1(d) for a complete solution of the form particular + nullspace. |
| S5 | Reverse question: which fifth value leaves the fitted line unchanged, with proof | Final, Problem 2(c). |

The two linked problems, Exam 2 Problem 2(a) and Final Problem 2, are correct and relevant. I would also link Quiz 2, Problem 1 and Problem 2(b),(c) for projection, and Final, Problem 1(d) for S4.

## 2. Demand

I checked the model solution and found no arithmetic error. The values are:
- x̂ = (2, −1) and p = (0, −1, 3, −2)
- e = (1, −2, 0, 1) with ‖e‖² = 6, and the check value 52
- the line b = 5/2 + t/2
- b₅ = 11/2
- the rubric points sum to 11

- **S1: routine computation.** The task asks for the same demand as Final, Problem 2(a)–(b): set up, form AᵀA, and solve a 2×2 system. It has no transfer, because the model is the plain line. Final, Problem 2 uses a non-linear basis function, which adds a small transfer step.
- **S2: justification or proof.** The learner must prove optimality for an arbitrary x, state the minimum value and prove the equality case. No exam problem asks for this, so the demand is higher than any mapped exam problem. It is the standard Pythagoras or completing-the-square argument, so it is still fair.
- **S3: justification.** Checking two dot products is routine. The explanation in words matches the conceptual explanation asked in Quiz 2, Problem 2(a), so the demand is comparable.
- **S4: transfer.** The learner must find the null vector of the new matrix and the full solution family. This is comparable to Quiz 2, Problem 2(a) and Final, Problem 1(d).
- **S5: reverse question with justification.** Final, Problem 2(c) is a reverse question about the right-hand side. The task adds the uniqueness direction ("why exactly this value"), so it is comparable to slightly above.

## 3. Steps and workload

- **Part 1:** about 8–9 steps. They are:
  1. Show unsolvability.
  2. Form AᵀA and Aᵀb.
  3. Eliminate to get x̂.
  4. Compute p and e.
  5. Decompose b−Ax and argue orthogonality.
  6. Apply Pythagoras.
  7. Give the minimum value and the equality case.
  8. Treat the third column.

  I estimate 20–25 minutes for a well-prepared student, written out with the required justification.
- **Part 2:** about 7 steps. They are the sums, solving the system, heights and errors, the two checks and their interpretation, the picture, and b₅ with proof. I estimate 12–15 minutes.
- **Total:** roughly 35–40 minutes.

By content, this equals Final, Problem 2 plus about the weight of Quiz 2, Problem 2. Quiz 2, Problem 2 is worth 34 of 100 points, so about 20 minutes pro rata. That is about 1.3–1.5 times the combined exam workload. The final's time per point is unknown, so I compare it by content only. The workload is on the upper edge but not clearly unfair for a closing task. The learner's available time is not stated here.

## 4. Judgement

- **S1:** comparable. It is routine, with slightly less transfer than the final's problem.
- **S2:** above the exam level, because the exams contain no minimality proof.
- **S3:** comparable.
- **S4:** comparable.
- **S5:** comparable, tending above, because the uniqueness direction is demanded.

The task as a whole reaches the level of the exams. However, the point weights and the pass mark undercut part of it, as the findings show.

## Findings
- **fix** · scoring step `fit-sums` · 3.5 of 11 points go to two routine dot-product checks and their reading. That is out of proportion to the proof (`ls-split` 1.25, `ls-inequality` 1.5) and the transfer skills. The sub-credits are also ambiguous. "Exactly one of the two independent directions" earns 1.75, and "both sums without interpretation" also earns at most 1.75. It is unclear how the remaining credit divides between the second check and the interpretation, and what a complete answer with both checks and the interpretation earns beyond 1.75.
- **fix** · scoring step `fit-backward` and pass mark · The only reverse question (S5) is worth 0.25 points, and `fit-picture` is also worth 0.25. With the pass mark at 9 of 11, a learner can pass while skipping `fit-backward`, `fit-picture`, `ls-dependent` and `ls-equality` entirely (11 − 0.25 − 0.25 − 0.75 − 0.75 = 9.0). The reverse and dependent-column skills are then not required to pass. I suggest raising their weights, for example by moving points from `fit-sums`.
- **fix** · task item 2 (straight-line fit) · The sign convention for the errors eᵢ is not stated in item 2. It is defined only in item 1, as e = b − p. The rubric requires signed errors, so a learner using p − b loses points under `fit-errors` and `fit-sums`. State eᵢ = bᵢ − pᵢ in item 2.
- **note** · general (error rule in the task text) · The small-error clause mentions "Einheiten-" and "Rundungsfehler", but the task has no units and every answer is an exact fraction. The clause is boilerplate and could be trimmed.
- **note** · general (workload) · I estimate 35–40 minutes of written work for a prepared student. That is above the combined content of the mapped exam problems, but acceptable for a closing task if the time allowed is at least about 45 minutes. This should be confirmed against the course's actual time budget.
- **note** · task item 2 · The fitted model is the plain line with four standard points, so there is no transfer beyond routine. Using a non-linear basis function, as Final, Problem 2 does, or asking for the QR route of Quiz 2, Problem 2(b), would raise the demand if the weights are rebalanced.

Overall level: comparable

Verdict: confirmed
