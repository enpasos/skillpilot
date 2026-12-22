# Level comparison · Lösbarkeit und der Nullraum

| | |
|---|---|
| Block | Lösbarkeit und der Nullraum (`3f9769b8-a382-5d4b-a7ff-19ac4915adf0`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:010193e6c24327a92f42cfe1557e54241a3e11fb3f7b2eaaee2a2e8eec945cc2` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Review of the closing task "Lösbarkeit und der Nullraum"

## 1. Skills

| # | Skill | Mapped exam problems |
|---|---|---|
| S1 | Decide which right-hand sides are solvable, i.e. when b lies in C(A). This covers deriving a condition on b, both directions, an unreachable b, and finding the weights and the parameter t. | Quiz 1, Problem 4(a) and 4(b). Related: Quiz 1, Problem 2(b) and Final, Problem 3(b) (describing C(A)). |
| S2 | Construct b from a chosen x, and show closure of the solvable b under linear combinations. Append a column that leaves C(A) unchanged. | Quiz 1, Problem 4(a) (the link between solutions and C(A)). Final, Problem 8(b) uses the subspace test. No problem asks for an appended column. |
| S3 | Compute N(B) by elimination, starting from a column relation. Describe it as a line and name the ambient spaces of N(B) and C(B). | Quiz 1, Problem 2(a), Final, Problem 1(c), Quiz 1, Problem 3(b), Quiz 2, Problem 1(b), Final, Problem 9(b). |
| S4 | Prove in general that N(M) is a subspace. | No exam problem asks for exactly this. The nearest is Final, Problem 8(b), a subspace test for a set of matrices. |
| S5 | Show that the solution set of Bx = b with b ≠ 0 is not a subspace. Find a second solution and test a vector for membership in N(B). | Final, Problem 1(d) (particular plus nullspace solution). Quiz 1, Problem 1 (reasoning from solutions). No problem examines the non-subspace argument itself. |
| S6 | Reverse question: build a matrix with a prescribed nullspace line and justify it exactly. | Quiz 1, Problem 1(a) and 1(b) (from special solutions back to R, A and b). |

The course links only Quiz 1, Problem 4. That covers S1 and part of S2. The nullspace skills (S3 to S6) have no linked exam problem.

## 2. Demand

- **S1: above.**
  - The exam problem checks one given vector by elimination and explains the principle in words.
  - The task asks the learner to derive a general condition and prove both directions. That is a transfer and a justification, not routine computation.
  - The weights and t for (4,t,3) are routine and match the exam level.
  - The unreachable b is a small reverse question, and the exam has no counterpart.
- **S2: comparable.**
  - The closure argument is one line, like the "explain in words" part of Quiz 1, Problem 4(a).
  - The appended column is a small transfer with no exam counterpart.
- **S3: comparable, slightly below in computation.**
  - The elimination is routine, as in the exams.
  - Here it has a single free variable, whereas Quiz 1, Problem 2(a) has more.
  - The task adds the column-relation route, the ambient spaces and a requirement to justify the whole line. The exam problem asks mainly for the vectors and a verbal description.
- **S4: comparable.**
  - It is a pure justification and is general in M, which is a bit more abstract than Final, Problem 8(b).
  - It is standard material with a short proof.
- **S5: comparable.** It is a small transfer with a justification.
- **S6: comparable, slightly below Quiz 1, Problem 1 in size.**
  - The task builds only a 2×2 matrix from one direction.
  - It requires an exact justification of the kernel, which the exam does not.
  - Quiz 1, Problem 1 also demands the elimination-matrix bookkeeping.

## 3. Steps and workload

The task has about 18 separate requests and 40 or more micro-steps.

- **Part 1:** about 17–19 min for a well-prepared student. The derivation with both directions takes 6–8 min, and the other items together take about 10.
- **Part 2:** about 17–19 min.
- **Total:** about 30–40 min. This includes writing the required one-sentence justifications.

Comparison with the exams:

- **Pro rata by points:** 12 points correspond to about 7 min in a one-hour, 100-point quiz. The task is therefore 4 to 5 times heavier per point.
- **Pro rata by content:** the matching exam content is Quiz 1, Problem 4 (24 points, about 14 min), Problem 2(a) (16 points, about 10 min) and Problem 1(a) (14 points, about 8 min), plus a subspace proof. That is 55 or more quiz points, or 30–35 min.
- **Verdict on workload:** the task is heavy but not clearly unfair. It fits in a one-hour sitting like a full quiz and does not exceed it. The 12-point scale understates the effort.

## 4. Judgement

| Skill | Judgement | Why |
|---|---|---|
| S1 | **above** | General derivation with both directions, against a single numeric check in the exam. |
| S2 | comparable | One-line closure; the extra column adds some transfer. |
| S3 | comparable | Routine elimination at slightly smaller size, offset by the added justifications. |
| S4 | comparable | General proof, with no direct exam counterpart. |
| S5 | comparable | Small transfer with justification. |
| S6 | comparable | Smaller than the exam reverse problem, but needs an exact justification. |

No skill is clearly below the exam level. The workload is high but within a quiz hour, so it is not clearly unfair. The mathematics of the task, the model solution and the 12-point total (5.0 + 7.0) check out.

## Findings

- **note** · general · The course links only Quiz 1, Problem 4, which covers solvability (S1, S2). The nullspace skills are better mapped to Quiz 1, Problem 2(a), Quiz 1, Problem 1, Final, Problem 1(c) and Final, Problem 8(b), so the course link list should be extended.
- **note** · general · Workload is high: about 18 requests and an estimated 30–40 min, which is 4 to 5 times the pro rata time for 12 points. It is fair against the matching exam content (about 55 quiz points). Part 1 has seven closely linked requests, so merging the "choose x, give b" request with the t-request would trim it without lowering the level.
- **note** · general · With a pass mark of 10 of 12, losing any one of the three 2.75-point items (solvable-every, nullspace-line, nullspace-proof) means failing. This is acceptable for a closing task, but the item weights do make those three items decisive.
- **note** · general · The small-error rule allows a deduction of "höchstens 0,5" and mentions units and rounding, which do not occur here. Several items are worth only 0.25 points (solvable-column, nullspace-shifted, nullspace-backward), so the 0.5 cap is larger than the item. It would be clearer to state that a deduction cannot exceed the item's value.
- **note** · nullspace-line · The rubric says "Umgebungsräume des Kerns und des Bilds", while the task and course use "Nullraum" and "Spaltenraum" (N(B), C(B)). Align the terminology.
- **note** · solvable-column · The rubric accepts any linear combination of the two columns, so the zero column or a multiple of a single column earns the point. Requiring a nonzero column that is not a multiple of one column would make the item slightly more demanding.
- **note** · nullspace-shifted · To raise demand toward the exam's complete-solution skill, ask for the complete solution of Bx = (3,−1) (particular solution plus N(B)). The task currently asks only for a second solution.

Overall level: comparable

Verdict: confirmed
