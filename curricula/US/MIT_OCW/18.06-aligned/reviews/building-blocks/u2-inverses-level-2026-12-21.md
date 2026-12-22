# Level comparison · Rechengesetze und inverse Matrizen

| | |
|---|---|
| Block | Rechengesetze und inverse Matrizen (`33f4fdbc-a4f6-5668-989f-385f57232e08`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:c1fc27dbebe413d6912636c7d1f828abab24e866ce600facec3de9593939dc66` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Level review: closing task "Rechengesetze und inverse Matrizen" (SkillPilot Linear Algebra, block 5)

I checked every mathematical statement and every worked example in the task, model solution and scoring. All of them are correct, including the intermediate values in the scoring examples (11.75, 11.25, 11.5, 10.75 and 10.5) and the probe vectors in the error cases. The scores sum to 15 (5 + 5 + 5). Each of the three indispensable performances caps the total at 11.75, below the pass mark of 12, as the text states.

## 1. Skills and mapped exam problems

The course links no exam problems to this block, so I searched all four papers.

| Skill (task items) | Exam problems that examine it, directly or as a step |
|---|---|
| S1. Laws of matrix multiplication: order of factors, associativity, formats (1a, 1b) | No exam asks for a non-commuting example. As a step: Quiz 3, Problem 1(a) (proves an identity by multiplying out); Quiz 2, Problem 2(b) (simplifies a product of given factors); Final, Problem 3(a),(c) (solves a matrix equation for an unknown matrix); Final, Problem 8(a),(c) (conjugation); Final, Problem 6(a),(c) (the two Gram products of a rectangular matrix). |
| S2. Decide invertibility by elimination, using a nonzero null vector and the existence/uniqueness argument (2) | Quiz 1, Problem 2(a) and Problem 3(a),(b) (pivots, rank, null vectors); Final, Problem 1(c); Final, Problem 3(c) (invertibility condition); Final, Problem 7(c) (parameter-dependent determinant); Final, Problem 6(c) and Quiz 3, Problem 2(c) (justifying singularity in general). |
| S3. Compute an inverse by Gauss–Jordan and check it column by column (3) | No exam asks for a numerical inverse. As a step: Quiz 1, Problem 1(b) (undoing elimination); Quiz 1, Problem 2(a),(c) and Problem 4(b); Final, Problem 1(a),(b),(d) (row reduction of 3×n arrays); Final, Problem 3(c) (symbolic inverse). |

## 2. Demand type and comparison

| SkillPilot item | Closest MIT subpart | Common operation | Differences (help, reasoning, transfer, scale) |
|---|---|---|---|
| 1(a), two 2×2 products and comparison | No direct item (nearest: Final, Problem 6(a)) | Entry computation | Routine. It nearly repeats the taught diagonal-times-general example. The exams use such products only as setup, so this item is at or below exam level. |
| 1(b), formats and exclusion of all other s | Quiz 3, Problem 1(a); Quiz 2, Problem 2(b); Final, Problem 3(a) | Regrouping products by associativity | The task is a reverse and proof question. It derives a necessary condition from two equations, for arbitrary rectangular pairs, with a chain of about five regroupings. The exam items are one-step derivations or simplifications. Above exam level. |
| 1(b), construction of B and verification of both equations | Final, Problem 3(a),(c); Final, Problem 8(c) | Building a matrix from given pieces | The task gives no recipe. The learner must find an ansatz that uses CF = G and then verify two equations for every pair C, F. Final 3 follows from one multiplication. Final 8(c) is guided by the problem statement. Above exam level. |
| 2, pivot entry as a function of t and the t for which M is singular | Final, Problem 7(c); Quiz 1, Problem 2(a) | Parameter-dependent elimination | The task is 3×3 with two row operations and explicit prompts. Final 7(c) is 4×4 and asks "for any value" with only a hint. Slightly below to comparable. |
| 2, null vector and "no inverse" | Quiz 1, Problem 2(a); Final, Problem 1(c); Final, Problem 6(c); Quiz 3, Problem 2(c) | Null vector, then a justification of singularity | One vector against two special solutions plus a description in Quiz 1 2(a). The justification is the argument taught verbatim, whereas Final 6(c) and Quiz 3 2(c) argue in a new, general setting. Comparable in computation, lighter in reasoning. |
| 2, true/false on existence and uniqueness | Final, Problem 3(c); Quiz 1, Problem 4(a) | Short general argument | Recall of the taught proof. The exam items are of similar length but set in a new situation. Comparable to slightly below. |
| 3, Gauss–Jordan on [M \| I] with named operations | Quiz 1, Problem 2(a),(c); Quiz 1, Problem 4(b); Final, Problem 1(b),(d); Quiz 1, Problem 1(b) | Row reduction with back-elimination | The task is a 3×6 array with about 5–6 row operations and a normalisation. The exam reductions are 3×4 or 3×3 plus a right-hand side. The method is prescribed in the task. Comparable. |
| 3, column probe and one-sentence reason | Final, Problem 3(c) | Reading A·A⁻¹ = I column by column | Short, as in the exam. Comparable. |

## 3. Steps and workload

I estimate the steps and ranges for a well-prepared student. The ranges are rough, and the largest uncertainty is the search for B in 1(b).

| Item | Steps | Estimate |
|---|---|---|
| 1(a) | Two products and the comparison | 2–4 min |
| 1(b) | Formats, exclusion chain, finding B, verifying two equations | 11–25 min |
| 2 | Two row operations, the singular t, a null vector, the reason, true/false | 8–15 min |
| 3 | Setup, 2 downward operations, 3 upward operations including normalisation, read-off, probe and sentence | 10–14 min |
| Total | About 22–25 steps | 31–58 min (2+11+8+10 = 31; 4+25+15+14 = 58) |

The comparators, from the question-paper marks and the proportional minutes (an estimate):

| Comparator | Marks | Proportional minutes |
|---|---|---|
| Quiz 1, Problem 2(a) | 16 | 9.6 |
| Quiz 1, Problem 4(b) | 14 | 8.4 |
| Quiz 1, Problem 1(b) | 10 | 6 |
| Final, Problem 1 (four parts together) | 12 | 21.6 |
| Final, Problems 3, 6 and 7 (each as a whole) | 11 | 19.8 |
| Quiz 3, Problem 1 (four parts together) | 40 | 24 |
| Quiz 2, Problem 3 (four parts together) | 40 | 24 |
| Whole quiz | 100 | 60 |

The task's range is about 1.3–2.4 times the longest single-problem allotment. It is roughly half a quiz to a full quiz of paper time, spent on three goals. There is no time limit.

## 4. Judgement per skill

- **S1: above.** Item 1(b) is a reverse, proof and construction question across rectangular formats that exceeds any exam use of the same skill. Item 1(a) is routine, but it is only a small part.
- **S2: comparable.** The computation is slightly lighter than the exams. The justification reproduces the taught argument, so it is lighter than the exams' transfer-style items. This is not clearly below the exam level, because the exams' own demands on this skill are short.
- **S3: comparable.** The comparison rests on an inferred step-level benchmark; see section 5.

## 5. Connecting-block check

**Evidenced directly.** The exams contain items for the operation of row reduction (Quiz 1, Problem 2(a); Final, Problem 1(b)). They also contain items for associativity-based simplification and for null vectors. These are step-level comparators for all three skills.

**Inferred only.** No exam item asks for a numerical inverse by Gauss–Jordan. I judge it by the step-level row-reduction demand. I cannot confirm more than "comparable" for S3, but the step-level support is adequate.

**Integration.** Tasks 2 and 3 are scaled-up versions of taught 2×2 templates, and the true/false item repeats a taught proof. Task 1(a) nearly repeats the taught diagonal example. Only 1(b) is a genuinely unfamiliar problem. It integrates formats, associativity, diagonal scaling and the inverse of the diagonal matrix G. Task 1 and Tasks 2–3 are not connected by one problem. The task therefore integrates prior topics only in 1(b).

## Findings

- **note** · task item 1(b) · The construction of B, the general exclusion argument and the two verifications put skill S1 above the exam level. The closest MIT items are shorter derivations (Quiz 3, Problem 1(a); Quiz 2, Problem 2(b); Final, Problem 3(a),(c); Final, Problem 8(c)). The time needed to find the ansatz is the main uncertainty. · Reason for the label: A higher demand is not a defect under the standard, and nothing in it is wrong, so it is a note rather than a blocking finding.
- **note** · general · The estimated workload of 31–58 min is at the upper end for one block's closing task. It is up to about 2.4 times the longest single-problem proportional allotment. Task 1 carries the least predictable time for 5 of 15 points, and Task 3 takes 10–14 min for another 5. · Reason for the label: There is no time limit and the task covers three goals, so it is not clearly unfair, which rules out label L. This is a remark about time and the distribution of points.
- **note** · task item 2 (steps `invert-reason`, `invert-unique`) · The justification for S2 is the taught argument reproduced, and the computation is a 3×3 case of a taught template. It is lighter than the exams' transfer-style justification items (Final, Problem 3(c); Final, Problem 6(c); Quiz 3, Problem 2(c)). · Reason for the label: The exams' own demands on this skill are brief, and the item also needs a parameter-dependent elimination and a null vector. It is not clearly below the exam level, so it is a note rather than L.
- **note** · general · No exam problem asks for a numerical inverse by Gauss–Jordan. The comparison for S3 is an inferred step-level benchmark through the row-reduction items (Quiz 1, Problem 1(b), Problem 2(a),(c), Problem 4(b); Final, Problem 1(b),(d)), not a direct exam item. · Reason for the label: This is a limitation of the evidence. The step-level operation is directly evidenced, so it does not make the task wrong or clearly below the exam level.
- **note** · general · Tasks 2 and 3 and item 1(a) stay close to taught examples, and only item 1(b) is an unfamiliar integrating problem. Task 1 and Tasks 2–3 are independent of each other. · Reason for the label: This is a remark on the novelty and integration of the connecting work, not an error in the task.
- **note** · step `order-regroup` (with the joint cap on steps `order-products` to `order-shapes`) · The omission of one of two symmetric verifications triggers both the loss in this step and the cap on steps 1–4. A learner with otherwise complete work who writes "analog" for one equation reaches only 11.25, below the pass mark of 12. · Reason for the label: The text is explicit and consistent with the stated performance structure, so no correct script is graded down. It is a wish about the distribution of points.
- **listed (E)** · task item 1(b) · The wording "für jeden möglichen Wert" suggests several admissible s although only one exists. "Alle s, für die es ein B gibt" does not say whether the pair C, F is fixed. · Reason for the label: The result is the same for every admissible pair, so a careful learner reaches the right answer.
- **listed (E)** · scoring text · Cross-references such as "Schritt 4", "Schritt 9" and "Schritt 12–14" use ordinal numbers, not step ids. · Reason for the label: The 15 steps are listed in a fixed order, and the numbers I checked in the examples match it, so a careful grader gets the right mapping.
- **note** · general · I used the paper marks and not the key's subscores, because the Quiz 2 key totals differ from the paper marks. The Final, Problem 1(c)–(d) key contains a null-basis vector that fails the multiplication check (confirmed by the reading note and my own multiplication). This affects only the key, not the paper's demand, and none of my comparisons depend on it. · Reason for the label: This is source handling and does not concern the SkillPilot task.

Overall level: comparable

Verdict: confirmed

