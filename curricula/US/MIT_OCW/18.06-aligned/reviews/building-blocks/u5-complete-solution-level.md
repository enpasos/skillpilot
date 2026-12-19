# Level comparison · Die allgemeine Lösung und der Rang

| | |
|---|---|
| Block | Die allgemeine Lösung und der Rang (`b79acd45-f20f-5935-a312-8f10a2113a02`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:c96957175b2d26713c89d2573a9f3c9feacc53e04a2ec47128757eeccb1af1a7` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapping to the exams

| Skill in the task | Exam problems that examine it |
|---|---|
| **S1.** Solvability condition on a symbolic b by elimination on [A b] (item 1, first part; 2(d)) | Quiz 1, 4(a) and 4(b) (solvability decided by elimination). Quiz 1, 1(b) treats b transformed by elimination. |
| **S2.** Complete solution: particular solution with free variable 0, plus nullspace line. Also a specific solution, and a right side built from a chosen solution (item 1, middle and last parts) | Quiz 1, 1(a) and 1(b), Quiz 1, 2(a), Final, 1(b)-(d). The "right side from a known solution" idea is Final, 1(d) and Quiz 1, 1(b). |
| **S3.** Justifying the complete solution in both directions; describing the solution set and why it is not a subspace | Quiz 1, 4(a), Quiz 1, 2(a)-(b) and 3(b) (descriptions in words), Final, 8(b) (subspace test, the opposite direction). |
| **S4.** Rank → free variables, nullspace, R, number of solutions, rank bound, rank-dependent parameter (item 2(a)-(f)) | Quiz 1, 3(a) and 3(b). Rank used as an argument: Final, 6(c). Rank and nullspace of concrete matrices: Final, 9(a) and 9(b). Conditions for uniqueness and invertibility: Final, 3(a) and 3(c). |

The course's links (Quiz 1, Problems 1 and 3) are correct. Quiz 1, Problem 4 (S1, S3) and Final, Problem 1(d) (S2) are missing.

No exam problem examines a rank-dependent parameter such as 2(e) as a question of its own. I judge it by how the exams use rank inside other problems.

## 2. Demand

- **S1** is a routine elimination. Two features go beyond Quiz 1, 4(b): b is symbolic, and the answer is a condition (a row relation) rather than a yes/no check. The rubric also asks for the necessity/sufficiency reasoning. This is transfer plus a little justification, above the routine check in the exam.
- **S2** is a routine forward computation: a 3×3 matrix with one free variable. Final, 1(d) is heavier, with two free variables and a nullspace basis, and Quiz 1, 1 is a genuine reverse problem. The task's reverse part is lighter: choosing b = A(1,1,1) and shifting the particular solution. Overall this is comparable.
- **S3** asks for two one-sentence arguments (solves, and every solution is of this form), plus "0 not contained". The exams ask for justification of a similar size (Quiz 1, 4(a), Final, 8(b)). The explicit both-directions argument is slightly more rigorous than Quiz 1, 4(a). Comparable.
- **S4** is mostly recall: given the rank, state the consequences. This is the same kind of demand as Quiz 1, 3. The task covers more cases (full row, full column, square, r<m and r<n) than the single case in the exam. The parameter question in 2(e) and the format argument in 2(a) are small transfer steps. 2(a) is easier than Final, 6(c). 2(f) is below it, since it is pure recall. Comparable, with greater breadth.

## 3. Steps and workload

- **Item 1:**
  - Elimination with b symbolic and the condition: about 5 steps, 4 min.
  - Particular solution, special solution and family: about 4 steps, 3 min.
  - Two explanatory sentences, shape and non-subspace: 3 min.
  - Component 0: 1 min.
  - b = A(1,1,1) and the shifted family: 2 min.
  - Total about 13 min.
- **Item 2:** six short items of 1 to 3 min each, with (e) the longest: about 11 min.
- **Total** is about 25 to 30 min, including the one-sentence justifications.

Quiz 1, 1 and 3 together carry 40 points, which pro rata is about 24 min. The material the task actually covers corresponds to Quiz 1, 1, 3 and 4(b), plus parts of 2. That is about 80 points, or roughly 48 min pro rata. The task is lighter than that pooled comparison but fully fair. It is slightly longer than the two linked problems alone.

## 4. Judgement

- **S1:** above the exam level, because of the symbolic b and the derivation of the condition.
- **S2:** comparable. The forward part is lighter than Final, 1(d), the reverse part lighter than Quiz 1, 1, and the symbolic b compensates.
- **S3:** comparable, slightly above in rigor.
- **S4:** comparable. Breadth is above the exams, depth is the same (recall of consequences).

The pass mark of 11/13 forces the justification: dropping only the reason for the solution family gives 10.75 and fails. No skill is clearly below the exam level, and the workload is fair.

## Findings
- **fix** · complete-condition · 1.5 of the 2.5 points go to justifying necessity (1 P) and sufficiency (0.5 P) of the condition. The task only says "eliminiere … und bestimme die Bedingung" and never asks for this justification. Either add the request to the task or move those points to the derivation.
- **fix** · complete-other · The 0.5 P require the sentence that any single solution can serve as x_p while the nullspace part stays. The task only asks to give b and write the general solution with (1,1,1). A correct answer without that sentence is of unclear value. Ask for the sentence or award the points for b and the family.
- **fix** · rank-column and rank-row · Each step carries 2.25 P (13 points total, pass mark 11) with no sub-weights. The rubric lists N(M), R, the count and the reason (or: no zero row, every b, free variables, infinitely many) at once. Partial credit is therefore undefined. Split the points per component.
- **fix** · task item 1, last sentences · "Nenne neben den möglichen Anzahlen jeweils auch den Grund für Existenz oder Eindeutigkeit" stands at the end of item 1, but it concerns item 2. Item 1 has no counting question. Move it to item 2. The sentence about an equivalent parameter choice belongs to item 1 and should stay there.
- **note** · general · The course's exam links should also include Quiz 1, Problem 4 (solvability by elimination, S1 and S3) and Final, Problem 1(d) (complete solution for a b built from a known solution, S2).
- **note** · general · To raise the demand towards Quiz 1, Problem 1, add a reverse question: from a given complete solution and the elimination steps, rebuild A and b. In item 2, ask for the rank from a description (for example by a parameter) instead of giving it in (b), (c) and (f).
- **note** · task item 2(b) and (f) · "R" (reduced echelon form) and "Z" in the model solution (zero space) are not introduced in the task, while 2(c) also uses R². Define R as rref(M) and write {0} or "Nullraum = {0}" for the zero space.
- **note** · task item 1, "Welche Lösung hat die erste Komponente 0?" · The task does not say that this refers to b = (4,1,5). Add "für b = (4,1,5)".

Overall level: comparable

Verdict: confirmed
