# Level comparison · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`37b3558d-5f18-5e77-bdbd-1c9c0693b69f`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:00954b873c7c50dd68f42b4ea367275a97566411fd15d8c5f1e054de0a85e25c` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Level review: closing task "Prüfung zu Teil I", Linear Algebra (SkillPilot)

I checked all the mathematics in the task and the model solution (the reconstructed A, the factor solution, the solvability condition, the block matrix F and the true/false verdicts) and found no mathematical error. The findings concern grading weights, rule wording, time and links.

## 1. Skills and mapped exam problems

| # | Skill in the task | Exam problems that examine it |
|---|---|---|
| S1 | Reconstruct a matrix from the complete solution of Ax=b (Q1). Includes which columns the data fix, a family of valid completions, and the excluded cases. | Quiz 1, Problem 1(a) and 1(b): reverse direction from a complete solution to R, d and then A, b. Final, Problem 3(a) and 3(c): a matrix from its action on given vectors, and the uniqueness condition. Final, Problem 1(d): forward use of a complete solution. Quiz 1, Problem 3(b): dimension of the nullspace. |
| S2 | Solve and decide solvability through an invertible factor times a reduced factor, without multiplying out (Q2, first part). Covers nullspace, complete solution, the condition on b, and necessity and sufficiency. | Final, Problem 1(a) to 1(d): LU, rref, nullspace basis, complete solution. Quiz 1, Problem 2(a) and 2(b): special solutions and column space. Quiz 1, Problem 4(a) and 4(b): solvability, tested for one given b. Final, Problem 3(c): manipulation with factors and inverses. |
| S3 | Block-row elimination: an invertible block matrix F, a blockwise check, equal nullspaces, special solutions of a block matrix (Q2, second part). | Quiz 1, Problem 2(c): rref of a block matrix. Quiz 3, Problem 2(c): reasoning with a block matrix split into two vector blocks. |
| S4 | Judging statements with proof or a checked counterexample (Q3). Covers solutions versus nullspace, column space versus solution set, a space of matrices with its dimension, and rank/dimension arguments about C(A)=N(A). | Quiz 1, Problem 3(a) and 3(b), and Quiz 1, Problem 4(a): rank, solution count, explanation. Final, Problem 8(b) and 8(c): subspace test and basis in matrix space. Final, Problem 9(a) and 9(b): incidence matrix, rank, nullspace. Final, Problem 6(c): rank argument. |

- **No exam problem examines two parts of S4.** These are building a matrix with C(A)=N(A) and refuting a statement by a self-chosen counterexample. I judge them by the level at which the exams construct matrices in reverse questions (Quiz 1, Problem 1(b); Final, Problem 3(a)) and use rank and dimension counts as steps (Quiz 1, Problem 3(b); Final, Problem 6(c)).
- **The link of Exam 1 · Problems 1 to 4 fits S1 to S3, but not all of S4.** The proof-type demands of S4 match Final, Problems 8 and 9 and Quiz 3, Problem 2, which are not linked.

## 2. Demand

- **S1.**
  - The exams give a reverse question with a routine computation: read R and d from the complete solution, then undo given elimination steps (Quiz 1, Problem 1).
  - They also ask for A from the action on a basis, with a uniqueness condition (Final, Problem 3(a)).
  - The task needs the column relations from the nullspace vectors, the particular solution, a check, and a rank justification. That is transfer plus justification.
  - The B part is a reverse question with an underdetermined answer. It asks for two valid matrices, a proof that the solution set is exactly the line, a characterisation of all allowed third columns, and a demonstration of what an excluded choice does to the nullspace. No exam problem asks this.
  - Demand is above the exam level.
- **S2.**
  - Routine computation (reading special solutions from a reduced D, forward substitution with C) is lighter than Final, Problem 1 or Quiz 1, Problem 2(a). Those require real elimination or LU on a 3×4 matrix, and the task never does.
  - Justification is above exam level. It requires the C(B)=N(D) argument, an equation for every solvable b derived from C⁻¹b, and necessity and sufficiency from the factors. Quiz 1, Problem 4 only tests one given b, and Quiz 1, Problem 2(b) only describes the column space.
  - Comparable overall, above on justification.
- **S3.**
  - Quiz 1, Problem 2(c) is a routine rref of a block matrix.
  - The task needs an explicit F, a blockwise product, an invertibility argument, equality of nullspaces and block-wise special solutions. This is above routine, comparable to Quiz 3, Problem 2(c) in reasoning.
  - Comparable to above.
- **S4.**
  - (a), (d) and the necessity part of the last question are short proofs from dimension or from the general solution, at the level of Quiz 1, Problem 3.
  - (c) combines the incidence matrix, a nullspace of A (Final, Problem 9(b) level), a subspace test and a basis (Final, Problem 8(b) and 8(c) level). Comparable.
  - (b) and (e) need counterexamples chosen by the learner. This is transfer, which no exam asks for in this form.
  - Comparable to above.

## 3. Steps and workload

I count about 14 steps in Q1, about 17 in Q2 and about 13 in Q3, so about 44 in total. Quiz 1 as a whole has roughly 20 to 22.

| Part | Estimate for a well-prepared student | Exam comparison, pro rata |
|---|---|---|
| Q1 | 25 to 30 min | Quiz 1, Problem 1 (24 points): about 14 min |
| Q2 | 30 to 35 min | Quiz 1, Problems 2 and 4 (60 points): about 36 min, but with far more elimination work |
| Q3 | 30 to 35 min | Quiz 1, Problem 3 (16 points): about 10 min. Final, Problems 8 and 9 have no stated time and are compared by content only. |
| Total | about 90 to 100 min, written in German with justifications | One full quiz: 60 min |

The task covers roughly 1.6 to 2 times the content of Quiz 1. It is fair only if the learner has about 100 to 120 minutes, and the task states no time.

## 4. Judgement per skill

- **S1: above.** The exams ask for the reverse construction once, with a given elimination matrix. The task asks for a derivation from column relations, a rank proof, an underdetermination analysis and a characterisation of the exceptions.
- **S2: comparable.** The justification is above exam level. Raw elimination or LU computation is clearly lighter. The skill is still reached because the solvability condition for general b and the necessity/sufficiency proof go beyond any exam problem.
- **S3: comparable, leaning above.** The justification is higher than in Quiz 1, Problem 2(c).
- **S4: above.**
  - The subspace and dimension proof, and the incidence-matrix nullspace in (c), are comparable to Final, Problems 8 and 9.
  - The counterexample and construction items are above the exams, which never ask for them.
  - (b) accepts a 1×1 example, which is the lowest possible level of that skill.

No skill is clearly below the exam level.

## Findings

- **fix** · general (scoring weights) · At 17/20 a learner can pass while skipping whole skills. The block-matrix part (`factor-block` plus `factor-block-special`) is worth 0.5 of 20, and the justifications of the true statements (a), (c), (d) (`judge-two`, `judge-product`, `judge-three`) are worth 1.5. Raise these weights or add a minimum per skill, so that passing proves S3 and the proof skill.
- **fix** · `factor-complete` · The cap of 1.25 points for "the six steps to C and D" does not name the six steps. It also zeroes the independently derivable steps `factor-general` and `factor-condition` when only the concrete solution of Bx=(6,−4,11) is missing. List the steps and limit the cap to the concrete-solution chain, or state the coupling in the task text.
- **fix** · general (time) · The workload is about 90 to 100 min, or 1.6 to 2 times Quiz 1 content, and no time budget is given. State a time (about 100 to 120 min) or trim the task.
- **fix** · task item 1 / `rebuild-check` · The rubric requires proof that the two nullspace vectors are linearly independent, but the task text asks only for the rank argument. A learner who gives rank 1 and dim N(A)=2 loses points for an unasked result. Add the request to the text, or make independence optional when the plane is given.
- **note** · general (elimination demand) · Real elimination appears only as one row operation on a 2×3 matrix. The linked exam problems (Quiz 1, Problem 2(a) and 4(b); Final, Problem 1(a) to 1(c)) require elimination on a 3×4 matrix or LU. Consider giving A or D in unreduced form, or asking for one LU or rref computation, so the exam-level computation is also examined.
- **note** · task item 3(c) · The task does not state the convention "rows = edges, columns = nodes". It is only implied by AB being defined for a 4×3 matrix B. Add one sentence.
- **note** · task item 3, final question · It does not say n ≥ 1 (n=0 is degenerate), and it largely repeats (d) and (e). Keep it, but fix the domain.
- **note** · task item 3(b) / `judge-column` · The 1×1 counterexample is accepted and earns 2.25 points. Consider requiring a format of at least 2×2 to examine the skill at exam level.
- **note** · general (notation) · The names A, B, C and b are reused with different meanings across items (B in Q1 versus B=CD in Q2; the matrix C versus the column space C(A)). Rename within items.
- **note** · general (scoring text) · The boilerplate "Einheiten-, Rundungsfehler" does not apply to this purely algebraic task. Remove it.
- **note** · general (course links) · The block links only Quiz 1, Problems 1 to 4. Add Final, Problem 3, Final, Problem 8 and 9 and Quiz 3, Problem 2(c), which cover the matrix reconstruction, subspace proof, incidence matrix and block-matrix reasoning of the task.

Overall level: above

Verdict: confirmed
