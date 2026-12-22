# Level comparison · Determinanten: Eigenschaften, Elimination und Leibniz-Formel

| | |
|---|---|
| Block | Determinanten: Eigenschaften, Elimination und Leibniz-Formel (`d59125b9-4788-55fd-9835-8b60fa0c25e4`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:225475d4e0e6e322c0756823154aaa417cc8fac6cb3ed90b732ebbfc4103b01f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task "Determinanten: Eigenschaften, Elimination und Leibniz-Formel"

**Mathematical check.** I recomputed every value in the model solution and found no error.
- Task 1: the values are −2, 15, t = 4/3, 4 versus 1, and 12.
- Task 2: both triangular forms, both determinants, q = 22/5, and the sign flip.
- Task 3: −8, 16, −1/2, −4, the 2×2 example and the ±1 argument.
- Task 4: four non-vanishing terms, det N = 3 − 9x, x = 1/3, and the signs +/− for 4×4 and 3×3.

The point weights sum to 20. The four ceilings of the indispensable performances (16.75, 16.75, 16.75, 16.25) are arithmetically correct.

## 1. Skills and mapped exam problems

| Skill in the task | Closest exam problems |
|---|---|
| (a) Row linearity and row scaling or exchange, including reverse use, a non-additivity explanation, and a cyclic row reordering with scaling | Final, Problem 7(c) (linearity in the first row, parameter-dependent). Final, Problem 7(a) (a determinant fixed by a row property). Quiz 2, Problem 3(a) (factoring a constant out of one row) as a step. |
| (b) Determinant by elimination, with the effect of each step, a second route without exchange, a parametric singularity condition, and a determinant after two further row operations | Quiz 2, Problem 3(a) (row operations). Final, Problem 7(c) (singularity check at a parameter value, as a check only). |
| (c) Product, transpose and inverse rules; column reversal; non-existence of a square root by determinants; determinant of an orthogonal matrix | No exam problem examines these directly. The nearest uses are as steps: Quiz 2, Problem 3(a) and 3(d) (determinant as a product of eigenvalues, a different route). Quiz 3, Problem 1 (an orthogonal matrix appears, but its determinant is not asked). |
| (d) Leibniz formula for a structured 4×4 matrix, with term enumeration, permutation signs, term count and anti-diagonal signs | No exam problem examines it. The exams evaluate determinants by cofactors, linearity, elimination or eigenvalues: Final, Problem 7(b); Quiz 2, Problem 3(b). |

The course's links are partly appropriate. Quiz 2, Problem 3(a) fits the elimination skill. Final, Problem 7(c) fits the linearity skill. Final, Problem 7(a) is a one-line reason and is below the task's demand. The links omit Final, Problem 7(b) and Quiz 2, Problem 3(b), which test cofactor and volume ideas. The task deliberately does not use those, so this is not a gap.

## 2. Demand by skill

**(a) Linearity**
- The task has routine computation (three values) and a reverse question (find t).
- It adds a conceptual explanation of why the determinant of a sum differs from the sum of determinants.
- Final, Problem 7(c) is one linearity computation with a hint. Final, Problem 7(a) is recognition only.
- The task is somewhat above these in demand.

**(b) Elimination**
- The task is routine computation with a parameter in a 4×4 matrix, done twice.
- The second route has no exchange, so the learner has to see that a lower row must be added to the first row. This is a mild transfer.
- It also asks a reverse question (which q gives a singular matrix) and justification of every step.
- Quiz 2, Problem 3(a) works with a general n and a given path. That is a transfer to a pattern that the task, which is entirely numeric, does not require.
- The task has more arithmetic and justification. The exam item has more structural transfer.

**(c) Product rules**
- This is mostly plug-in computation, plus two short proofs (no real root, ±1) and one constructed example.
- There is no direct exam comparator. As a step, the exams use determinants in the form of eigenvalue products, which is lighter.

**(d) Leibniz**
- The task needs structural insight (which permutations survive), sign determination by inversions or transpositions, and a derivation of the signs for n = 4 and n = 3.
- No exam item asks for permutation expansion or signs.

## 3. Steps and workload

The rubric has 20 steps. Counted by sub-result, the task has roughly 40 separate results or justifications.

My estimate for a well-prepared student, without a fictional time limit:

| Part | Estimated time |
|---|---|
| Task 1 | 6–10 min |
| Task 2 (two 4×4 parametric eliminations plus justification) | 20–30 min |
| Task 3 | 13–20 min |
| Task 4 | 13–18 min |
| **Total** | **52–78 min** (about 55–90 min with the written reasoning demanded) |

The step estimates are uncertain.

Comparators:
- Final, Problem 7 has 11 points for parts (a)–(c) together. That is about 19.8 min proportional, with no separate allocation per part.
- Quiz 2, Problem 3 has 40 points on the paper for parts (a)–(d) together, about 24 min. The key's 33-point total conflicts with the paper.
- A whole quiz is 60 min proportional. The final is 180 min.

The task is therefore about 3–4 times the proportional time of the exams' determinant material. It is also one closing task for a single topic, and no time limit is given. I do not consider this clearly unfair, but it is heavy.

## 4. Judgement per skill
- **(a) Linearity:** comparable, slightly above, because of the reverse and explanation demands.
- **(b) Elimination:** comparable. The task is heavier in computation and justification, and the exam is heavier in general-n transfer.
- **(c) Product rules:** no direct exam item. This is an inferred benchmark. It is not below the step-level use in the exams, so I judge it above, with that limit stated.
- **(d) Leibniz:** no direct exam item. This is an inferred benchmark. The task is at least as demanding as any determinant evaluation in the exams, and above it for enumeration and signs.

## 5. Connecting block
This is a single-topic closing task, not a part exam. It does not integrate earlier topics such as projections or eigenvalues, so point 5 does not apply.

## Findings
- **note** · general · The estimated workload is about 55–90 min, against roughly 20–25 min proportional for the exams' determinant material. The pass mark is 17/20, and four performances are indispensable, each capping the total below 17 if missing. The load is high but not clearly unfair, since no time limit is given and the task closes a whole topic. · Reason for the label: a workload remark with no evidence of clear unfairness, so (L) does not apply.
- **note** · task item 4 (Leibniz formula) and steps `big-terms`, `big-signs`, `big-value`, `big-count` · No exam problem examines the big formula, permutation signs or term counts. The exams use cofactors, linearity or elimination instead, so the exam-level comparison is inferred only. · Reason for the label: a limit on the comparison, not a defect in the task.
- **note** · task item 3 and steps `prod-product`, `prod-inverse`, `prod-columns`, `prod-square`, `prod-orthogonal` · No exam problem asks for the product, transpose or inverse rules, the determinant of an orthogonal matrix, or a square-root argument. The comparison rests on step-level use, such as eigenvalue products. · Reason for the label: a limit on the comparison, not a defect in the task.
- **note** · steps `prod-columns`, `prod-square`, `prod-orthogonal`, `prop-split`, `prop-combination`, `prop-backward`, `prop-exchange` · The justification and reverse parts of task 3 are worth 1.0 point together and none is indispensable. A submission can omit all of them and still score 19.0 and pass. By contrast, `prop-sum` alone is worth 3.5. · Reason for the label: a wish about the distribution of points, not an error or an unscored result.
- **listed (E)** · steps `elim-reduce` and task item 2 · The task says "Gib bei jedem Schritt an, wie er auf die Determinante wirkt". The rubric accepts one shared explanation that covers all steps. A learner who gives a general statement is credited, and a learner who annotates every step also scores fully, so no wrong result follows. · Reason for the label: the rubric is more lenient than the task wording, but no one is graded wrongly.
- **note** · course links to exam problems · Quiz 2, Problem 3(a) and Final, Problem 7(c) are fitting anchors. Final, Problem 7(a) is a one-line check and is clearly below the task. The general-n transfer of Quiz 2, Problem 3(a) has no counterpart in the task. · Reason for the label: a remark on the mapping and demand, not a defect.

Overall level: comparable

Verdict: confirmed

