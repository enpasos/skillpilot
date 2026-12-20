# Level comparison · Kleinste Quadrate

| | |
|---|---|
| Block | Kleinste Quadrate (`454f042d-d860-5ce6-bce2-c7883585301e`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:6b10e755bcaa96d4e0f8797f52e485bf4f95c37fb448b0bc93962acf2783e366` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), together with the items of the previous level comparison and the block's lines of the fix log, round 2, and asked for skills, demand, steps and workload per exam problem, whether each previous item is resolved or declined with a reason that holds, findings decided one by one with a reason (blocking for categories A to D, for a skill clearly below the exam level or an unfair workload, and for an E or F item that would lead to a wrong result; listed for other E and F items; note for the rest), an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Level review: closing task "Kleinste Quadrate" (Linear Algebra, SkillPilot)

I recomputed the task from scratch, and all figures in the solution check out.
- **Part 1:** AᵀA = [[6,4],[4,6]], Aᵀb = (8,2), x̂ = (2,−1), p = (0,−1,3,−2), e = (1,−2,0,1), ‖e‖² = 6. The split 52 = 6 + 46 and the sum-of-squares form 6 + 6(u+⅔v)² + (10/3)v² are correct. The third column equals col₁ + col₂, and the null vector is (1,1,−1).
- **Part 2:** the sums are 4, 16, 90, 18, 85. The fit is C = 5/2, D = 1/2, with heights 3, 4, 9/2, 13/2 and errors −1, 1, 1/2, −1/2. Both check sums are 0, and b₅ = 11/2.
- **Points:** the rubric points sum to 11 (5.5 + 5.5), and the sub-splits add up.
- **Rule block:** the task text and the solution carry the same rule block. The fix-log claims on `fit-errors` and `fit-sums` are present in the current rubric.

## 1. Skills and mapped exam problems

| Skill | Exam problems |
|---|---|
| A. Normal equations for an inconsistent 4×2 system, with p and e | Quiz 2, Problem 2(a); Final, Problem 2(b); related: Quiz 2, Problem 1(a) (projection onto a line), Quiz 1, Problem 4 (membership in C(A)) |
| B. Proof that x̂ minimises ‖Ax−b‖² and is the only minimiser | No exam problem asks for this proof. Closest: Quiz 2, Problem 2(a) (error perpendicular to C(A)); Final, Problem 6(c) (when AᵀA is positive definite). Proofs of comparable length occur in Quiz 3, Problem 1(a) and Final, Problem 8(a)/(b) |
| C. Dependent columns: the full set of least-squares solutions, and p unchanged | Quiz 2, Problem 2(a) (verbal, "what goes wrong"); related: Final, Problem 1(d) and Quiz 1, Problem 2(a) (complete solution = particular solution + nullspace) |
| D. Line fit from data: sums, solve, heights, errors, two check sums and their orthogonality meaning, picture in R⁴ | Final, Problem 2(a)/(b); Quiz 2, Problem 2(a) |
| E. Reverse question (b₅ that leaves the line unchanged, with justification in both directions) | Final, Problem 2(c) (data for which the best curve is zero, i.e. b ∈ N(Aᵀ)) |

The course's two links, Quiz 2 Problem 2(a) and Final Problem 2, are the right anchors for A, D and E. For B, no exam problem examines the skill, so I judge it by the level at which proofs appear inside other problems.

## 2. Demand

- **A (routine computation):** a 4×2 system with small integers and a 2×2 solve by elimination. This matches Final, Problem 2(b) (3×2, solved by an inverse). The unsolvability argument is a one-line elimination, comparable to Quiz 1, Problem 4.
- **B (justification/proof):** the task demands a general-x proof built from the decomposition, orthogonality of e and C(A), and Pythagoras. It also demands the minimum value and the equality case, and it explicitly rejects checking single vectors. The exams only ask for statements of the orthogonality (Quiz 2, Problem 2(a)) or short algebraic proofs (Quiz 3, Problem 1(a); Final, Problem 8). The demand here is more rigorous.
- **C (transfer plus reverse):** the learner must find the complete solution set for the 4×3 system and reason about the column space. Quiz 2, Problem 2(a) asks for a verbal remark only. Final, Problem 1(d) uses the complete solution, but for an ordinary system.
- **D (routine plus interpretation):** this is routine, like Final, Problem 2(a)/(b). The orthogonality interpretation of the two sums and the picture in R⁴ correspond to Quiz 2, Problem 2(a).
- **E (reverse question):** Final, Problem 2(c) asks for a whole vector in N(Aᵀ). The task asks for one scalar b₅ but requires both directions of the argument. This is comparable.

## 3. Steps and workload

- **Task:** about 14 steps in Part 1 and about 13 in Part 2, so about 27 in all. For a well-prepared student without a calculator I estimate 20–25 min for Part 1 (the proof about 8) and 15–20 min for Part 2, so roughly 40–45 min in total. There is no time limit.
- **Quiz 2, Problem 2 (34 points):** pro rata about 20 min, with about 6–8 conceptual steps.
- **Quiz 2, Problem 1 (33 points):** pro rata about 20 min.
- **Final, Problem 2 (11 points):** about 6–8 steps, around 10 min of work. I make no time-per-point claim for the final.

The task therefore carries about two to three times the workload of a single quiz problem on this topic. That is about two thirds of a quiz hour, and it is fair as a closing task with no time limit.

## 4. Judgement per skill

- **A:** comparable. It matches the routine level of Final, Problem 2(b) and Quiz 2, Problem 2(a).
- **B:** above. The proof is rigorous and general, and it includes the equality case, which no exam problem on this topic asks for.
- **C:** above. It requires the explicit complete solution set where the exams ask only a verbal question.
- **D:** comparable. It is routine like Final, Problem 2, with the interpretation at the level of Quiz 2, Problem 2(a).
- **E:** comparable. Both directions must be justified, but the unknown is a scalar.

No skill is below the exam level, and the workload is fair.

## 5. Earlier items

None were listed. The fix-log items for this block (`fit-errors`, `fit-sums`, rule block, second paragraph) are visibly implemented in the current rubric, so I raise nothing against them.

## Earlier items
None.

## Findings
- **note** · general · The weights are lopsided. `fit-sums` carries 3.5 of 11 points for a routine check of two sums plus naming dot products, while the reverse questions (`fit-backward` 0.25, `ls-dependent` 0.75) are light. With a pass mark of 9, a learner can skip both reverse items and still pass (11 − 1.0 = 10). The proof items (`ls-split` + `ls-inequality` = 2.75) are effectively indispensable, since without them 8.25 < 9. · Reason for the label: a wish about the distribution of points. Every asked result carries a point, and the skills attempted are at or above exam level, so it is not category L.
- **note** · step `ls-dependent` · The rubric asks for the family (2,−1,0)+s(1,1,−1) and for p unchanged. It does not require any argument that these are all least-squares solutions (that is, that the nullspace is exactly the line through (1,1,−1)). The model solution states this without showing it. · Reason for the label: the general rule "Begründe deine Schritte" lets a grader ask for it, and it would not change a result, so this is a wish about emphasis.
- **listed (E)** · step `ls-equality` · The equality case is described only through Pythagoras (A(x−x̂)=0) or the sum-of-squares form. A learner who proves the minimum by calculus or a positive-definite Hessian is not told that strict definiteness gives uniqueness. · Reason for the label: the grading principle accepts equivalent correct routes, and `ls-split` names the "positiv definiter Gramterm" route. A careful grader would therefore award the points, so no wrong result follows.
- **note** · general · Quiz 2, Problem 2(b)/(c) (least squares through Q and R, projection onto orthonormal vectors) are not examined by this task. They belong to a different skill, orthogonalisation, so the omission is not a gap in this task. · Reason for the label: a remark on scope only, with no effect on the points.
- **note** · general · The workload is about 40–45 min with no time limit. It is higher than any single exam problem on this topic, but it is spread over two parts, and the extra demand is the proof and the dependent-columns case. · Reason for the label: the workload is fair for a closing task, so there is no category-L finding.

Overall level: comparable

Verdict: confirmed
