# Level comparison · Auffrischung: Rechnen mit Vektoren

| | |
|---|---|
| Block | Auffrischung: Rechnen mit Vektoren (`0910a75b-c873-5463-9b31-4c2a291b3dba`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:5ce0293e1610bdc2994d7b93bf3c1756707a71cc236cda3c69430531d3d373d2` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

The task examines four skills. All are prerequisite-level vector arithmetic in R² and R³.

| Skill | What the task asks | Exam problems that examine it |
|---|---|---|
| A. Ordered components and displacements | Read components from a verbal description, interpret a swapped pair, compute a displacement as end minus start, reverse it, recover a start point. | None examines it as the subject. |
| B. Linear combination | Scalar multiples, componentwise subtraction, choose a coefficient so that one component vanishes. | None examines it as the subject. Used as a step in Quiz 1 Problem 1 (complete solution as a combination of vectors), Quiz 1 Problem 4(b), Quiz 3 Problem 3(a) and (b), Final Problem 1(d), Final Problem 3, Final Problem 4(b). |
| C. Dot product | Compute the sum of componentwise products, solve for an unknown entry. | None examines it as the subject. Used as a step in Quiz 2 Problem 1(a), Quiz 2 Problem 2(c), Quiz 2 Problem 3(c), Final Problem 5(a) (a difference vector tested against an axis vector), Final Problem 6(a). |
| D. Reverse questions | Choose c, find t, find a start point from the end point and displacement. | Only as steps, for example Quiz 3 Problem 3(a) and Final Problem 4(b), which find coefficients of a combination. |

The course links no exam problems to this block. I found no exam problem that tests these skills directly, so each skill is judged by the level at which the exams use it as a step.

## 2. Demand

- **A (components, displacement):** This is routine computation plus two short justifications: the swapped pair and the reversed displacement. The exams never ask for it explicitly, so there is no direct comparison. The exam steps that come closest (Final Problem 5(a)) use vector differences in R³ without comment.
- **B (combination):** This is routine computation with small integers, plus one reverse question with a single unknown and a single linear equation. The exams' combination steps are harder: Quiz 3 Problem 3(a) and Final Problem 4(b) find two coefficients, and Quiz 1 Problem 1 reads a complete solution. In those problems the combination is part of a larger task.
- **C (dot product):** This is a routine computation with three entries, plus one reverse question for an unknown entry. The exams use the dot product inside projections (Quiz 2 Problem 1(a), Quiz 2 Problem 2(c)) and orthogonality checks (Quiz 2 Problem 3(c), Final Problem 5(a), Final Problem 6(a)). The arithmetic there is of the same size, but it is embedded in transfer and justification.
- **D (reverse):** One-unknown linear reverse questions are slightly above the pure step level. The exams' reverse questions (Quiz 3 Problem 3(a), Final Problem 4(b), Final Problem 2(c)) are multi-step and need more structure.
- Overall, the task has no transfer to new situations and no proof. Its only justification is two brief explanations.

## 3. Steps and workload

The task has 12 scoring items. Each needs 1–3 elementary operations on integers, so about 25–30 elementary operations in total. A well-prepared student needs roughly 10–15 minutes, including writing the working.

I cannot compare this pro rata against mapped problems, because there are none. As a sanity check, Quiz 1 Problem 4(b) (14 points, about 8 minutes on the quiz scale) is a single elimination with one conclusion. The closing task has more time per point, but it consists of independent, trivial items with explicit working required. This is fair and clearly feasible. The pass mark of 10 of 12 requires near-complete accuracy, but with only simple arithmetic this is not unfair.

## 4. Judgement

- **A:** Comparable. It matches the step level in the exams. Its added demand comes only from the justification of the reversal and the swapped pair.
- **B:** Comparable at the step level, but lighter than the exams' combination steps, which need two coefficients. The one-unknown choice of c is a fair minimum.
- **C:** Comparable at the step level. The unknown-t reverse question adds a little.
- **D:** Comparable, at the lower end. The reverse questions are single-equation and carry no multi-step structure.

No skill is clearly below the level at which the exams use it. The task is also not above it, since it contains no transfer problems. Because the exams never examine these skills as stand-alone problems, "exam level" can only be judged at the step level.

## Findings

- **fix** · task item 3 (`combination-weight`) · The task asks for the vector p + c·q ("gib diesen Vektor an"), but the rubric treats it only as a check and awards no point for it, even when it is wrong. Either state in the task that this vector is for self-checking, or give it a point. As written, an asked result carries no point.
- **fix** · general (scoring rule) · "kostet … höchstens 0,5 Punkte, genau einmal" is ambiguous. It is unclear whether "once" means once per scoring step, once per area, or once in the whole task. The rule is written only under `plane-components` but claims to apply to all steps. State the scope and repeat or link it for every step.
- **fix** · task item 1 (`space-components`) · The component order x, y, z for the spatial arrow is not stated, only the order x, y for the plane. Learners must infer it. Add one phrase, for example "in der Reihenfolge x, y, z".
- **note** · general · To raise demand without unfair workload, add one transfer or two-unknown item. Examples: write a target vector as a combination of two given vectors, which matches the combination steps in Quiz 3 Problem 3(a) and Final Problem 4(b). Or decide whether a difference vector is perpendicular to a given vector with the dot product, as in the steps of Final Problem 5(a) and Quiz 2 Problem 3(c).
- **note** · general · The task consists of four independent routine blocks of three points each, with a pass mark of 10 of 12. This is feasible, but the whole task rests on the step level. Because the exams offer no direct comparison for this block, a reviewer can only confirm that it is at least step-level. Keeping the justification parts (swapped pair, reversed displacement) is valuable and should not be removed.

Overall level: comparable

Verdict: confirmed
