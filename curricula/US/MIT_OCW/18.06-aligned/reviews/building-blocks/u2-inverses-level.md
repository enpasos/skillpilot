# Level comparison · Rechengesetze und inverse Matrizen

| | |
|---|---|
| Block | Rechengesetze und inverse Matrizen (`33f4fdbc-a4f6-5668-989f-385f57232e08`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:218b9569deadca146dcd6114dc9ae8693bd57a0801c984f0d662f0cbbb015b80` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

The course links no exam problems to this block. I searched all four exams. No exam problem asks for commutativity of two matrices, a Gauss-Jordan inversion, or the parameter at which a matrix becomes singular. Where an exam never examines a skill, I judge it by how the exams use it as a step.

| Skill in the task | Exam problems that examine it or use it as a step |
|---|---|
| A. Laws of matrix multiplication: commuting, shape argument, regrouping with BC = I (item 1) | Not examined directly. Step use: Quiz 1, Problem 1(b) (product and inverse of elimination matrices). Quiz 2, Problem 2(b) (simplifying a product of inverses and transposes). Quiz 3, Problem 1(a) (showing a matrix identity directly). Final, Problem 3(a) and 3(c) (solving a matrix equation where the order matters). |
| B. Elimination with a parameter, singular case, null vector, "no inverse" argument, unique solvability (item 2) | Quiz 1, Problems 1, 2(a), 3(a), 4(a) and 4(b) (elimination, rank, solvability, conceptual statements). Final, Problem 7(c) (a parameter in a determinant, zero at one value). Quiz 2, Problem 3(a) (row operations on a symbolic matrix). Quiz 3, Problem 2(a) (an argument about an inverse). |
| C. Inverting a 3×3 matrix by Gauss-Jordan, with a column check (item 3) | Not examined directly. Step use: Quiz 1, Problems 1(a), 2(a), 2(c) and 4(b), and Final, Problem 1(a) and 1(b) (elimination, LU, rref). Final, Problem 3(c) and Quiz 2, Problem 3(b) (inverses used symbolically). |

## 2. Demand

**A.**
- Items 1(a), 1(b) and 1(c) are routine 2×2 products with one parameter. 1(b) is a mild reverse question, because the learner constructs a commuting matrix.
- 1(c) is a one-sentence shape argument.
- 1(d) is a one-line justification: name associativity and use BC = I.
- The exams use the same ideas with more at stake. Quiz 3, Problem 1(a) expands a symbolic product and uses a scalar identity. Quiz 2, Problem 2(b) cancels inverses and transposes across several factors. Final, Problem 3(a) and 3(c) are reverse questions in which the order of factors decides the answer.
- The task's justification is therefore lighter than the exam level. Its computation is lighter than the 3×3 products in Quiz 1, Problem 1(b).

**B.**
- Elimination with one parameter is routine.
- Finding a null vector at the singular parameter is a small reverse question.
- The "no inverse" sentence and the true/false question are short conceptual justifications.
- This is comparable to Quiz 1, Problems 3(a) and 4(a) and Quiz 3, Problem 2(a), though somewhat easier than Quiz 3's argument.
- Recognising a singular parameter from a zero third pivot is about as demanding as the zero check in Final, Problem 7(c).

**C.**
- A full 3×3 Gauss-Jordan inversion is pure routine, with six or seven row operations on a 3×6 array.
- The integer entries keep it fair.
- The column check and its one-sentence reason add a little understanding.
- The exams only use elimination at this size inside larger problems, never with a six-column augmented array.
- The computation is comparable to Final, Problem 1(a) and 1(b), and its length is at least as great.

## 3. Steps and workload

I estimate the time for a well-prepared student, working without a calculator.

| Part | Estimated time |
|---|---|
| Item 1(a) to (d) | about 5–6 min |
| Item 2 (elimination 2, null vector 1.5, explanation 0.5, true/false 1.5, plus the rest) | about 6 min |
| Item 3 (Gauss-Jordan about 6, check and reason 2) | about 8 min |
| Total | about 18–22 min |

- Pro rata in a quiz, 15 points would be 9 minutes, so the task is roughly twice the quiz pace.
- The nearest comparison is Quiz 1, Problem 4(b), whose elimination of a 3×3 system with 14 points gets about 8 minutes pro rata. The Gauss-Jordan part here is worth 5 points but takes about 6 minutes.
- By points and content, Final, Problem 1 (12 points) holds LU, rref, a nullspace basis and a complete solution on one 3×4 matrix. That is a similar amount of work to items 2 and 3 together, which are worth 10 points. The task is somewhat denser per point.
- The learner's available time is not stated. A quiz pace is a strict yardstick for a closing task, so I do not call the workload clearly unfair.

## 4. Judgement

- **A:** at the lower edge of comparable. Computation and justification, especially 1(d), are below the symbolic reasoning in Quiz 2, Problem 2(b), Quiz 3, Problem 1(a) and Final, Problem 3. The exams never examine this skill separately, and what they need from it is covered. It is not clearly below.
- **B:** comparable.
- **C:** comparable in difficulty and above in the length of one computation.
- **Overall:** comparable.

## Findings

- **note** · 1(d) · The regrouping proof is a single associativity step. It is easier than Quiz 3, Problem 1(a) and Final, Problem 3(a) and 3(c). To raise demand, ask for a reverse step where order matters, for example solving a matrix equation of the form XV = B for X given that V is invertible, and justifying why X must stand on the left.
- **note** · 1(b) · Any diagonal matrix with distinct entries is accepted, including G itself. A stronger reverse question would ask for all matrices that commute with G, which is exactly the diagonal matrices.
- **note** · general · The estimated working time is about 18–22 min for 15 points, roughly twice the quiz pro rata of 9 min. This is acceptable because the task is a closing task and the learner's time is unstated. If the learner's time is short, trimming the true/false part or 1(b) would restore balance.
- **note** · `gauss-jordan-result` · Reading off the inverse earns 1.75 of the 5 Gauss-Jordan points, while the elimination downward earns only 0.5. The weighting does not match the effort, and the correct final M⁻¹ has no clearly separate credit. Moving some weight into the downward phase, or into a separately credited correct inverse, would be more transparent.
- **note** · general · Item 2 bundles five questions in one paragraph with no (a) to (e) labels. The intro refers to "Teilaufgaben 2 und 3" although these are numbered tasks, not sub-parts. The true/false question at the end is easy to overlook. Letters are also reused: C and F in 1(c) against B and C in 1(d), and A in 1(d) against A in the true/false question.

Overall level: comparable

Verdict: confirmed
