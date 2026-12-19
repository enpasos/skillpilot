# Level comparison · Was die Elimination zeigt

| | |
|---|---|
| Block | Was die Elimination zeigt (`46ff39c9-c271-5f8f-88a5-c431cc07e1a8`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:710f2ea68fe692df4cc92a7b1fa9078c34916a069c11340349383f5161e37510` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

| Skill | What the task asks | Mapped exam problems |
|---|---|---|
| A. Forward elimination with a zero pivot and a row exchange, upper-triangular form, pivots, back substitution (3×3 system) | Part 1; the start of Part 2 | Quiz 1, Problem 4(b) (elimination on an augmented matrix, then reading off the weights). Quiz 1, Problem 1 and Problem 2(a), Final, Problem 1(a)–(c) (elimination as a step in larger problems). No exam problem examines the row exchange or a stand-alone back substitution. |
| B. Solvability depending on the right side, counting solutions, a family of solutions with two witnesses | Part 2 | Quiz 1, Problem 4(a) and 4(b) (is the vector in the column space?). Quiz 1, Problem 3(a) (rank decides the number of solutions). Quiz 1, Problem 1(a) and Final, Problem 1(d) (complete solution with free variables). |
| C. Explaining the outcome in both pictures (row picture: planes; column picture: combinations of columns) | Part 1 (unique) and Part 2 (line / no solution) | No exam problem asks for the two pictures. The nearest are the descriptive items Quiz 1, Problem 4(a), Problem 3(b) and Problem 2(b), which describe column space and nullspace in words and geometry. |

Check of the course's link: "Exam 1 · Problem 4" is Quiz 1, Problem 4. It is a good match for skill B and for elimination on an augmented matrix. It does not cover the zero pivot, the parametric condition on the right side, the case split, the family of solutions, or the two pictures. Quiz 1, Problems 1–3 and Final, Problem 1 should be linked too.

The mathematics checks out. The solution is (2,3,2) with pivots 2,2,1. The variant gives 0 = s−5, which matches row 3 = 2·row 2 − 3·row 1. The witnesses (0,−1,2) and (1,1,2) satisfy all three equations, and c₁ = −2c₂ holds. The rubric sums to 15.

## 2. Demand

**A. Elimination and back substitution**
- The task is routine computation. The only twist is the forced swap of the two lower rows.
- The exams use elimination on augmented matrices as routine and give no hints. Quiz 1, Problem 4(b) leaves the method to the student.
- Final, Problem 1 asks for more bookkeeping, with several connected outputs: a factorization, a reduced form, a nullspace basis and a complete solution.
- Quiz 1, Problem 1 is a reverse question (rebuilding the original system from the reduced one and the elimination multipliers). The task has none.
- The task prescribes the pivot row, asks for the multipliers, announces the zero pivot and asks for the pivot labels. That scaffolding makes it easier than the exam items of the same kind.

**B. Solvability and solution counts**
- The task requires transfer: a parameter s, a condition derived for all real s, and a case split into none or infinitely many.
- It also requires justification of the count in each case.
- Quiz 1, Problem 4(b) tests one given right side with a yes/no answer. Quiz 1, Problem 3(a) is a rank-based statement.
- Final, Problem 1(d) asks for the full complete solution, which is more than two witnesses.
- Overall the task is at least as demanding as these on structure and justification, and less demanding on the form of the final answer.

**C. Two pictures**
- The task asks for justification in every case: unique, a line of solutions, and an empty intersection. Each case needs a row-picture and a column-picture argument.
- The exams ask for this kind of reasoning only in short descriptive items such as Quiz 1, Problem 4(a).
- The task is above the exam level here.
- Scoring enforces it. Routine work alone reaches about 7.25 of 15 points. With only one picture per case, the maximum is about 11, below the pass mark of 12. So the pass mark requires both pictures in at least one Part 2 case.

## 3. Steps and workload

**Part 1**
- Two eliminations, one swap, a triangular system, three back-substitution steps, and two short explanations.
- That is about 10 steps and roughly 6–8 minutes for a well-prepared student.

**Part 2**
- Observe the zero y-entries, eliminate to 0 = s−5, and state the condition.
- Describe the line, give two witnesses, and write the column relation and the weight shift.
- Justify the empty case in both pictures.
- That is about 12 steps and roughly 9–12 minutes.

**Total**
- About 15–20 minutes. Pro rata at 100 points per hour, 15 points correspond to about 9 minutes.
- Quiz 1, Problem 4(b) (14 points, about 8 minutes pro rata) needs about 3–4 minutes of real work. So the task is two to three times denser per point.
- By points and content, the task roughly equals Final, Problem 1 (12 points, four connected computations on a larger matrix) plus a small Quiz 1, Problem 4-type item.
- No time limit is stated for the task, so I do not call the workload unfair. It would become heavy if the task were timed pro rata.

## 4. Judgement

- **A (elimination, back substitution):** comparable. It is routine, like the exam steps. The scaffolding lowers autonomy, and the matrices are smaller than in Final, Problem 1. The row exchange, the multipliers and the labelling are demanded explicitly.
- **B (solvability and counting):** comparable to above. It is a parametric condition with a case split and a justified count, beyond Quiz 1, Problem 4(b)'s single yes/no. The complete-solution formula is not required.
- **C (both pictures):** above. No exam requires it, and the scoring makes it decisive for passing.
- **Overall:** comparable. Nothing is clearly below the exam level, and the workload is not clearly unfair.

## Findings

- **fix** · classification-consistent and classification-inconsistent · The split of the 3.5 points between the two pictures is not stated. The rubric gives "count 0.25", "one complete picture ≤ 1.5", and "both with a correct conclusion 3.5". It does not say how two half-complete pictures are scored, or what the second picture is worth.
- **fix** · classification-missing-pivot · One 0.25 point bundles three asked results: the answer to the swap question (no y-pivot), the last equation, and the condition s = 5. The conclusion "solvable exactly for s = 5" and the answer to the swap question have no separate credit.
- **fix** · task item 2 · "Gib die letzte Gleichung an" is ambiguous. After the first column the last equation is 2z = s−1; only after eliminating z does it read 0 = s−5. The model solution gives both, but the task does not say which is meant.
- **note** · classification-unique · The asked two-picture explanation of uniqueness carries only 0.25 of 15 points. That is far below the weight of the same kind of explanation in Part 2, so skipping it costs almost nothing.
- **note** · general · Part 1 is heavily scaffolded: pivot row, multipliers, zero pivot and labels are all dictated. Exam items leave the method to the student. Raise demand by dropping some of the hints, for example by not announcing the zero pivot.
- **note** · general · There is no reverse question, although Quiz 1, Problem 1 contains one. One could add: "choose s or the right side so that the solution set is a given line", or "reconstruct the system from its triangular form and the multipliers".
- **note** · general · Only Quiz 1, Problem 4 is linked. Add Quiz 1, Problems 1–3 and Final, Problem 1, which examine the same skills (complete solutions, rank and number of solutions, elimination as a step).
- **note** · general · The workload is about 15–20 minutes against a pro-rata 9 minutes. That is acceptable without a stated time limit, but heavy if the task is timed. The case-by-case written justification in two pictures drives the length.
- **note** · general · The error rule mentions units and rounding, which cannot occur in this exact-integer task. The first scoring step also carries a long generic block about phrases ("erhält den Punkt nicht") that do not appear in it. This is boilerplate that could be trimmed.

Overall level: comparable

Verdict: confirmed
