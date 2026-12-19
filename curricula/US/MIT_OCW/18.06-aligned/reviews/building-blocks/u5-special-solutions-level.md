# Level comparison · Pivots, Basislösungen und $R$

| | |
|---|---|
| Block | Pivots, Basislösungen und $R$ (`c4de9da1-bca0-535c-b913-8aa95bbe4f3c`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:6064677924e3aa1a554ccf82e4a2b99eb47018809097768910ba639be71582a5` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Review of the closing task "Pivots, Basislösungen und R"

I recomputed the model solution by hand and found it correct. Elimination gives the last row (0 0 0 q+4). The rank is 2 only for q = −4, and the row relation r3 = 3r1 + r2 holds. The special solutions (5,−1,1,0) and (−6,2,0,1) lie in N(A). R, F and N are right, and so is R̃ with pivot columns 1 and 3. The rubric points sum to 15.

## 1. Skills and mapped exam problems

| Skill | Exam problems that examine it |
|---|---|
| A. Elimination of a rectangular matrix with a parameter, with a skipped pivot column. This covers rank and pivot/free columns by case, the row relation read from the steps, and N(A)=N(U) by invertibility of the steps. | Quiz 1, Problem 2(a) (elimination with a skipped column, numeric). Quiz 1, Problem 1(b) (elimination steps as invertible matrices). Quiz 1, Problem 4(b) (elimination decides solvability). Final, Problem 1(a) and 1(b) (LU, rref, rank). **No exam problem has a parameter that changes the rank**; Final, Problem 7(c) has a parameter only for a determinant. No exam asks to justify N(A)=N(U) as a separate item. |
| B. Special solutions, completeness of the nullspace, their number for a full-rank case | Quiz 1, Problem 2(a). Final, Problem 1(c). Quiz 1, Problem 3(a) and 3(b) (counting via n−r). |
| C. R, F and N read off, and the reverse question (R from given special solutions) | Quiz 1, Problem 2(c) and Final, Problem 1(b) (rref). Quiz 1, Problem 1(a) (R from given solutions, the reverse question). |

The course links only Exam 1 · Problem 2 (Quiz 1, Problem 2). That problem covers special solutions and rref well. It does not cover the parameter, the reverse question, or the justification items.

## 2. Demand

- **A.**
  - The routine elimination is comparable to Quiz 1, Problem 2(a) and Final, Problem 1.
  - The rank case split by parameter is a transfer to a new situation. No exam asks for it.
  - The row relation read from the multipliers is a small reverse question. Quiz 1, Problem 1(b) uses elimination matrices in a comparable direction.
  - The justification of N(A)=N(U) is one sentence. The exams use this fact but never ask for it.
- **B.**
  - Two special solutions are routine, as in Quiz 1, Problem 2(a) and Final, Problem 1(c).
  - The completeness argument "why do combinations give all of N(A)" asks for a little more than the exam's "describe in words".
  - The count for the other q is routine, as in Quiz 1, Problem 3.
- **C.**
  - Forward R, F and N is routine, comparable to Quiz 1, Problem 2(c) and Final, Problem 1(b).
  - The reverse question (R̃ from special solutions) is a reverse question like Quiz 1, Problem 1(a).
  - In the task the pivot columns are interleaved (1 and 3), so the learner must work out where they sit. That makes it slightly harder than Quiz 1, Problem 1(a).
  - The uniqueness argument is an extra justification.

## 3. Steps and workload

- **Task:** about 27 elementary steps.
  - Part 1: about 10 (3 row operations, the q case, two column lists, the relation, the justification).
  - Part 2: about 8.
  - Part 3: about 9.
  - A well-prepared student needs about 25–35 minutes including the written one-sentence reasons.
- **Mapped exam problems:**
  - Quiz 1, Problem 1(a) is 14 points, about 8 minutes pro rata.
  - Quiz 1, Problem 2(a) is 16 points, about 10 minutes.
  - Quiz 1, Problem 2(c) is 10 points, about 6 minutes.
  - Together that is about 24 minutes, with roughly 12–15 steps.
  - Final, Problem 1(a)–(c) is 12 points for the whole problem, about 8–10 steps. I compared it by content only.
- The task is about 1.2–1.5 times the pro-rata effort. That comes from the parameter, the written reasons and the reverse question. It is heavier but fair for a closing task. The task states no time budget, so this estimate cannot be checked against one.

## 4. Judgement per skill

- **A: above the exam level.** There is a parameter case split, a skipped-column explanation, and justifications that no exam asks for. The computation itself is comparable.
- **B: comparable.** The routine part matches Quiz 1, Problem 2(a) and Final, Problem 1(c). The completeness argument adds slightly.
- **C: comparable, in the reverse part slightly above.** It matches Quiz 1, Problem 2(c) and Quiz 1, Problem 1(a). The interleaved pivot columns and the uniqueness argument raise it a little.

Nothing is below the exam level, and the workload is fair, so I find nothing blocking.

## Findings
- **fix** · Task item 1 / `echelon-staircase` · "Gib die Multiplikatoren an" is asked, but no scoring step awards points for the multiplier values. The sign convention is also unstated: the solution uses ℓ21 = −2 while "adding 2 times row 1", so a learner who reports 2 has no clear rule.
- **fix** · Task item 1 · "Sage, was in Spalte 3 geschieht" is vaguer than the rubric, which requires an explanation of why column 3 is skipped and the same row is kept for column 4. Ask for a reason, for example "Begründe, warum Spalte 3 kein Pivot liefert".
- **fix** · `echelon-rows` · One 0.5-point step bundles two separate asks: the relation r3 = 3r1 + r2 and the justification of N(A)=N(U). Their partial credit is not split, and the justification can be ignored without much loss.
- **fix** · `special-first` / `special-second` · Only `special-second` accepts "reading off from the reduced matrix" as equivalent. A learner who does Part 3 first and reads s1 from N has no clear rule for `special-first`. Make the rule the same for both.
- **fix** · general (pass mark and weights) · The pass mark of 12 of 15 allows 3 lost points. A learner can skip the whole reverse question (`reduced-pivots` and `reduced-backward`, 1.25 points) and still pass. Alternatively they can skip the parameter case work (`echelon-backward`, `echelon-rank`, `echelon-columns`, 1.25 points) and still pass. These are the reverse and transfer skills that go beyond routine work and are the parts that exceed Quiz 1, Problem 1(a) or Problem 2. Meanwhile the short two-step computation of R carries 2.25 points. Rebalance the weights or add a rule that the reverse question and the parameter cases must reach a minimum.
- **note** · Task item 3 · "Basislösung" is not defined. It must mean the special solution with free values (1,0) and (0,1). The reverse question depends on that reading, so one defining phrase would help.
- **note** · general (course link) · The course links only Exam 1 · Problem 2. Add Exam 1 · Problem 1(a) for the reverse question, Exam 1 · Problem 3 for the count n−r, and Final, Problem 1(a)–(c).
- **note** · general · The error rule mentions "Einheiten, Rundung", which do not occur in this task. The task also states no recommended working time, and its workload is about 25–35 minutes.
- **note** · general · Ideas to raise demand: add a right-hand side b with a complete solution (compare Final, Problem 1(d)). Or ask for the column space (compare Quiz 1, Problem 2(b)). Or ask for rref of a repeated-block matrix (compare Quiz 1, Problem 2(c)).

Overall level: comparable

Verdict: confirmed
