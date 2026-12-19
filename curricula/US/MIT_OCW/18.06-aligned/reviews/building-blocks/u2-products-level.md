# Level comparison · Vier Arten, Matrizen zu multiplizieren

| | |
|---|---|
| Block | Vier Arten, Matrizen zu multiplizieren (`d0e61447-a6e7-5baa-b0a4-9265bbaee0e1`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:8ffffc20a8e359dda1ee9c316168312ddca9a25adf76649238fe3c332c2e4b52` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Review of the closing task "Vier Arten, Matrizen zu multiplizieren"

I recomputed the whole model solution and the rubric. Every number is correct: AB, the entry 5−t, w, the three rank-one terms, the factorisation, M², and Y. The rubric points add up to 16.

## 1. Skills and mapping

No exam problem examines matrix multiplication as a topic. The four skills appear in the exams only as steps inside other problems, so the mapping below is to those steps. The course links none.

| Skill in the task | Exam problems that use it |
|---|---|
| **A.** Formats and entries of a product, including an entry as a function of a parameter (Part 1) | Quiz 1, Problem 1(b) (product of elimination matrices to rebuild A); Quiz 3, Problem 3(c) (forming AᵀA); Final, Problem 2(b) (AᵀA and Aᵀb); Final, Problem 6(a) (AᵀA and AAᵀ, 2×2 and 3×3); Final, Problem 9(b) |
| **B.** Product by columns and by rows, plus the reverse question of choosing an input column to get a prescribed output column (Part 2) | Final, Problem 3(a) (column equations as one matrix equation, solve for A); Final, Problem 1(d) (right side as a sum of columns); Final, Problem 6(c) (columns of AAᵀ lie in the column space of A); Quiz 1, Problem 4 (b as a combination of columns) |
| **C.** Column times row, sum of rank-one terms, rank-one factorisation, why a matrix is not rank one (Part 3) | Quiz 3, Problem 1(a) and 1(d) (symbolic algebra with uuᵀ); Quiz 2, Problem 1(a) and 2(c) (projection as column times row); Final, Problem 6(c) (rank of AAᵀ) |
| **D.** Block multiplication, naming blocks, a block "inverse" step (Part 4) | Quiz 1, Problem 2(c) (rref of a repeated block matrix); Quiz 3, Problem 2(c) (block matrix with equal blocks) |

## 2. Demand

- **A.**
  - The task asks for two dot products, two formats, and one backward step: solve for the parameter that zeroes an entry.
  - Mostly routine, with a mild reverse question.
  - The exams use the same mechanics at similar size. The product of 3×3 matrices in Quiz 1, Problem 1(b) and the 3×3 AAᵀ in Final, Problem 6(a) involve more entries, but they ask nothing reversed.
- **B.**
  - Routine: two linear combinations.
  - Transfer and reverse: construct a column w from a target output.
  - Justification: one sentence, via the distributive law.
  - Final, Problem 3(a) asks the same idea in general form, with a condition on the vectors and a formula, which is more abstract. The task is numeric but more explicit.
- **C.**
  - Routine: three outer products and their sum.
  - Transfer/reverse: factor a given matrix into column times row.
  - Justification: a numeric counter-example for a non-rank-one matrix.
  - The exams' highest demand here is symbolic. Quiz 3, Problem 1(a) and 1(d) expand and trace an expression with uuᵀ for general n. Nothing in the task is symbolic or general.
- **D.**
  - Routine: a block product with a block-triangular matrix.
  - Transfer/reverse: find Y so that a block product becomes I. This needs P² = I and the row-swap reading of P.
  - Justification: a block-wise check.
  - Quiz 1, Problem 2(c) and Quiz 3, Problem 2(c) ask for structural reasoning about block matrices. The task is more computational but demands a comparable amount of understanding.

## 3. Steps and workload

I count about 25 elementary steps:

- Part 1: 2 formats, 2 dot products, the t-equation.
- Part 2: 3-term and 3-term combinations, w, its check, one sentence.
- Part 3: 3 outer products, their sum, the factorisation, one counter-example.
- Part 4: block naming, 3 block products, assembling M², the equation for Y, its check.

My estimate for a well-prepared student, including writing out the method:

| Part | Time |
|---|---|
| 1 | about 3 min |
| 2 | about 8 min |
| 3 | about 7 min |
| 4 | about 9–10 min |
| Total | about 25–30 min |

- **Quiz pro rata.** 16 points at 0.6 min per point is about 10 min. The task runs at roughly 2.5–3 times the quiz pace.
- **Final exam, by points and content.** Its problems carry 11–12 points and have 3–4 sub-parts. The task is about 1.5 final problems in size, with similar content density per point.
- **Fairness.** This is a closing task, not a timed quiz, so about 30 minutes is plausible. The task states no time, though.

The scoring is balanced: 4 points per part, and the pass mark of 13/16 cannot be reached by skipping a whole part or by missing all the reverse questions (3.5 points).

## 4. Judgement per skill

- **A:** comparable. It is the same mechanics the exams use as steps, with an added reverse question.
- **B:** comparable. The reverse question is a genuine transfer. It is less general than Final, Problem 3(a) but more explicit about the column and row views.
- **C:** comparable on the numeric mechanics, slightly below on abstraction. The exams use outer products symbolically (Quiz 3, Problem 1), while the task stays numeric. I do not consider this clearly below the level, because the exams never examine the numeric outer-product view itself.
- **D:** comparable. The task asks for more block computation than Quiz 1, Problem 2(c). It asks for less structural argument than Quiz 3, Problem 2(c).

Overall the task reaches the exam level for the skills it examines. No skill is clearly below it, and the workload is demanding but not clearly unfair.

## Findings
- **note** · general · Workload is about 25–30 min for 16 points, roughly 2.5–3× the quiz pace of 0.6 min/point. This is fair only if learners have about 30 min. The task states no time, so state one or confirm it.
- **note** · Teilaufgabe 3 · All outer-product work is numeric. The exams' highest demand on this skill is symbolic (Quiz 3, Problem 1). Consider one short general item, such as showing that a column times its own transpose, scaled and subtracted from I, has a stated property.
- **fix** · Teilaufgabe 2 · "nenne die Koeffizienten und berechne sie" is ambiguous: it could mean computing the coefficients or computing the combination. The rubric (`by-columns-combination`) expects both the coefficients and the resulting column. Reword so both are asked explicitly.
- **fix** · `blocks-cut` · The rubric demands the names P, Q, 0, I, but the task names only P. Say that any consistent naming earns the point.
- **fix** · `by-columns-construction` / `by-columns-reason` · For a w other than (1,1,5), the same act (comparing the verified product with the required output) earns both points. A learner can lose both points for one slip. Separate the two criteria, for example by awarding the reason for stating why the comparison suffices.
- **note** · scoring rule, general text · The boilerplate mentions "Einheiten-, Rundungs-" errors, which cannot occur in this integer-only task. Trim it for clarity.

Overall level: comparable

Verdict: confirmed
