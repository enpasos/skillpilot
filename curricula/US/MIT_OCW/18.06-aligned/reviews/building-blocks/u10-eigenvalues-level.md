# Level comparison · Eigenvektoren, charakteristische Gleichung und Spur

| | |
|---|---|
| Block | Eigenvektoren, charakteristische Gleichung und Spur (`d344c5d1-365e-5852-84a1-8bab22af31d5`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:a1b58b550565231f65d37c92d34518df82185ad0f21dff1b71b1cfa332d9b801` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Review of the closing task "Eigenvektoren, charakteristische Gleichung und Spur"

I rechecked every number in the model solution: the eigenpairs of A, M and B₋₂, det(B₋₂ − 5I), k = 8/3, the trace and determinant items, F, G, F+G and H. All are correct. The rubric weights sum to 20.

## 1. Skills and exam mapping

| Skill in the task | Exam problems that examine it |
|---|---|
| S1. Test given vectors by direct multiplication, read an eigenvalue 0 from a column relation, find which c makes (1, c) an eigenvector (item 1) | Step level only, in Quiz 3 Problem 1(b),(c) (checking a given vector is an eigenvector), Final Problem 4(c) (which starting vectors give straight-line solutions) and Quiz 2 Problem 3(c) |
| S2. Eigenstructure of a rank-one map without writing the matrix: eigenvalue from u·w, null plane gives two independent eigenvectors (item 1, M) | Quiz 2 Problem 1(c) (linked), Final Problem 5(c) (linked), Quiz 3 Problem 1(b),(c) |
| S3. Characteristic equation of a 3×3 matrix, roots, null-space vectors, "why not eigenvalue 5", k for a given eigenvalue (item 2) | No exam asks for a 3×3 characteristic polynomial from scratch. Closest are Quiz 3 Problem 3(a) and Final Problem 4(b) (2×2 equation and eigenvectors), Final Problem 6(a) (eigenvalues of 2×2 and 3×3 Gram matrices), and Quiz 2 Problem 3(d) (cubic as one alternative route) |
| S4. Trace and determinant: third eigenvalue, det, 2×2 eigenvalues, backward for an unknown entry, general trace proof (item 3) | Quiz 2 Problem 1(c) (trace, linked), Quiz 2 Problem 3(d) (linked; trace or determinant gives the third eigenvalue), Quiz 3 Problem 1(d) (trace against eigenvalue sum, for one family of matrices), Final Problem 6(a) |
| S5. Shift by cI: eigenvalues and eigenvectors with proof (item 4, first part) | Not examined on its own. It appears as a step in Quiz 3 Problem 1(a)–(c) (identity minus a rank-one matrix) and in the alternative solution of Quiz 2 Problem 3(a)–(d) |
| S6. Eigenvalues of sums do not add: construct F and G, compare with a second pair, show there is no common eigenvector, build H with F's eigenvectors (item 4, second part) | No exam problem examines this. The nearest are Final Problem 8(b),(c) (matrices diagonalised by the same S, so sums and combinations stay diagonal) and Final Problem 3(a) (building a matrix from prescribed vector relations) |

The three linked problems are valid, but they cover only S2 and S4. Quiz 3 Problem 1(b)–(d), Quiz 3 Problem 3(a), Final Problem 4(b),(c), Final Problem 6(a) and Final Problem 8(b),(c) also bear on the skills and are not linked.

## 2. Demand

- **S1.** Verifying given vectors is routine. The column relation is a small transfer. The (1, c) question is a short reverse question, a standard "find the eigenvector direction" step. The exams use this at step level, so the task is comparable.
- **S2.** The task needs recognising a rank-one structure, a justified eigenvalue that is not 1 (it must compute u·w = 3), and two independent null-space vectors. Quiz 2 Problem 1(c) and Final Problem 5(c) need the same, but the learner must recognise the projection geometry unaided. The task is a little more guided and a little more computational, so it is comparable.
- **S3.** This is routine computation (a 3×3 expansion along a one-entry row, with 3 null-space solves), plus a justification ("why not 5") and a reverse question (k). The exams stay at 2×2 for the characteristic equation. Three 3×3 null-space solves and a parametric reverse step exceed that, so the task is above.
- **S4.** The routine parts match Quiz 2 Problem 3(d). The reverse question (unknown entry plus eigenvalue 8, two unknowns, two invariants) has no exam counterpart. The general proof for 3×3 via the λ² coefficient exceeds anything asked: Quiz 3 Problem 1(d) is a concrete check, not a proof. Above.
- **S5.** The justification is one line from Ax = λx. The exams use shifting inside a larger structure and ask for the same reasoning (Quiz 3 Problem 1(b),(c)). Comparable, but light.
- **S6.** This is open-ended construction, comparison, justification and reverse reasoning, with no exam analogue. Each individual step is modest. Triangular F and G already satisfy every condition, and F, F is accepted as the second pair. By number of steps and conceptual load it is above anything in the exams.

## 3. Steps and workload

For a well-prepared student, handwritten and with justifications:

| Item | Steps | Time |
|---|---|---|
| 1 | about 10 | 10–12 min |
| 2 | about 12 | 15–18 min |
| 3 | about 8 | 10–12 min |
| 4 | about 12 | 22–30 min |
| Total | about 40 | 60–70 min |

- **Pro rata at 100 points per hour:** 20 points correspond to about 12 min.
- **Linked exam parts:** Quiz 2 Problem 1(c), 3(c) and 3(d) are 10 points each in the solution rubrics, so about 18 min together. Final Problem 5(c) adds a few minutes. By content, items 1–3 take about twice to three times as long as the linked parts, and item 4 has no exam counterpart.
- **Quiz 2 point totals:** the exam page (30/30/40) and the solution page (33/34/33) differ. I used the stated 100 points per quiz and the solution rubrics for sub-parts.
- **Fairness:** the learner's available time is not stated, so I cannot show the workload is clearly unfair. It is clearly heavier than one exam hour's share.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| S1 | comparable | Routine checks and a short reverse step, as exams use them. |
| S2 | comparable | Same structure as Quiz 2 Problem 1(c) and Final Problem 5(c), with slightly more computation and slightly less geometric recognition. |
| S3 | above | The exams stop at 2×2 characteristic equations. |
| S4 | above | The backward question and the general proof go beyond the exams. |
| S5 | comparable | Light, but at the exams' step level. |
| S6 | above | No exam counterpart, and the task adds construction, comparison and non-existence arguments. |

No skill is below the exam level.

## Findings

- **note** · general · Time and workload: about 60–70 min estimated versus about 12 min pro rata for 20 points and about 15–20 min for the linked exam parts. This is not shown unfair because no learner time is stated; state an expected duration or trim optional pieces (e.g. the second pair).
- **fix** · task item 3 (last sentence) · "mit Vielfachheiten gezählt" does not say algebraic multiplicity or that complex eigenvalues count. The rubric (`trace-reason`) requires algebraic multiplicity; geometric multiplicity would be wrong for defective matrices. State the convention.
- **fix** · trace-backward · The task says "nur aus Spur und Determinante" and the rubric accepts the characteristic equation with trace and determinant as coefficients. It is unclear whether the direct route det(A − 8I) = 0 gives b = −1, followed by the trace for the other eigenvalue, earns full credit. Name it as an accepted alternative.
- **note** · general · Weights: char-poly (3.25) and shift-reason (3.5) each exceed the 3-point slack under the pass mark of 17, and eig-rank-plane and trace-backward (2.75 each) nearly do. Single sub-skills therefore decide pass or fail, with sharp cliffs (e.g. the 0.25 cap in shift-reason).
- **note** · shift-reason · F, F is accepted as the second pair, so the comparison is easy for 3.5 points. The harder reasoning, a first pair with no common eigenvector, is already rewarded elsewhere. Consider requiring a second pair of distinct matrices with a shared eigenvector.
- **note** · trace-reason · The general trace proof, above exam demand, is worth only 0.25 P, far less than its effort.
- **note** · shift-common · Constructing H and justifying the eigenvalues of F + H is worth 0.25 P, which is out of proportion with the effort.
- **note** · shift-vectors · The one-line shift argument carries 2 P, and with shift-values 3.25 P. This is light for what the exams ask. To raise demand, combine the shift with a rank-one structure as in Quiz 3 Problem 1.
- **note** · eig-test · The general grading rules are embedded in the 0.25 P criterion. Move them into a rubric header.
- **note** · general · The closing error rule names "Einheiten-, Rundungs-" errors, which do not occur in this task. Trim it.
- **note** · general · Add the unlinked exam problems named in section 1 (Quiz 3 Problem 1(b)–(d) and 3(a), Final Problem 4(b),(c), 6(a) and 8(b),(c)) to the course links. No exam problem examines the non-additivity of eigenvalues of sums.

Overall level: above

Verdict: confirmed
