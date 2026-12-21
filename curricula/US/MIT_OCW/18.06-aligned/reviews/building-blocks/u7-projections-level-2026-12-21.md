# Level comparison · $A^{\mathrm T}A$ und Projektionen

| | |
|---|---|
| Block | $A^{\mathrm T}A$ und Projektionen (`161cf88d-9efa-5ff0-b733-21ab2dc74ef8`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:3f88c87321cfafcd7985754832809af0ef2556d438dd13fabcfc5abff706e1bc` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review: closing task "A^T A und Projektionen" (block 18, MIT 18.06 Spring 2010 yardstick)

I checked all arithmetic in the task and the model solution by hand and found no mathematical error:
- the singular parameter and the Gram entries;
- the ranks;
- the line projection, with p, e and a column of P;
- the normal equations on the 4×2 matrix, with p, e and both probes;
- the shift and reverse parameters;
- P, I−P and the two reverse parameters in item 4.

The rubric weights sum to 20. The "indispensable performance" ceilings are arithmetically consistent with the weights. I did not rely on the MIT keys' known weak spots.

## 1. Skills and mapped exam problems

| Skill (task item) | Closest MIT items | Directness |
|---|---|---|
| S1 Decide invertibility and rank of A^T A and AA^T from nullspaces, with the length argument (item 1) | Final, Problem 6(c); Quiz 2, Problem 2(a); Final, Problem 9(b); Final, Problem 6(a) | Indirect. No exam asks for the nullspace-equality proof or a parametric singularity decision. |
| S2 Project onto a line, with x̂, p, e, orthogonality probe, a column of P, rank, reverse question, P²=P and scale invariance (item 2) | Quiz 2, Problem 1(a) and 1(b) | Direct for the matrix and its spaces. The probe, P²=P and scale invariance are not examined. |
| S3 Project onto C(A) with normal equations, uniqueness, probes, e∈N(A^T), reverse question and shift (item 3) | Final, Problem 2(b) and 2(c); Quiz 2, Problem 2(a) | Direct for the numerical solve and the "projection is zero" reverse question. Quiz 2, Problem 2(a) is conceptual. |
| S4 Derive P = A(A^T A)^−1 A^T, compute a plane P, I−P, action on C(A) and its complement, reverse questions (item 4) | Quiz 2, Problem 1(a) (the key gives the general formula for a line); Quiz 2, Problem 2(a) and 2(b); Final, Problem 5(c) | Partial. No exam computes a plane projection matrix or I−P. |

**Audit of the course's link.** Quiz 2, Problem 1 exists as stated and covers S2 and partly S4.
- It does not cover S1, S3 or the derivation in S4.
- Part 1(c) (eigenvalues and trace) belongs to a later topic and is rightly not assigned.
- Quiz 2, Problem 2, Final Problem 2 and Final Problem 6(c) are not linked but are the closest comparators for S1 and S3.

## 2. Demand: task versus mapped exam problems

| Task item | MIT subpart | Common operation | Differences (help, reasoning, transfer, scale) |
|---|---|---|---|
| 1 (t, kernel vector, length argument) | Final, 6(c) | Singularity of a Gram product from a rank argument | The task asks for an explicit proof (the length trick). It is a specific instance, and the course taught the proof and a near-identical parametric example (h). The exam argues generally for a tall matrix and needs no proof. |
| 1 (ranks, AA^T, M^T M) | Final, 6(c); Quiz 2, 2(a); Final, 9(b) | Rank and invertibility of A^T A and AA^T | The task requires a nullspace route ("ohne Elimination"). The exams accept any reason or state the result. The task has four small cases, where the exam has one general case. |
| 2 (x̂, p, e, probe) | Quiz 2, 1(a) | Line projection in a small space | The task works in R⁴ with fractions and requires the orthogonality probe, which the exam does not. The exam asks for the full matrix P. |
| 2 (column of P, rank, c, P²=P, scale) | Quiz 2, 1(a) and 1(b) | Structure of the rank-1 projection | The task asks for a single column and a justified rank. The exam asks for the whole P plus the column space and nullspace described geometrically with bases. The task adds proofs of P²=P and scale invariance, which are taught items. |
| 3 (numeric projection) | Final, 2(b) | Form A^T A and A^T b, solve 2×2, find p | The exam includes the modelling step (building A from a fitting setup). The task gives A. The task adds e, two probes, the uniqueness argument and why e∈N(A^T). |
| 3 (c, shift) | Final, 2(c) | Reverse question: when is the projection zero? | The exam asks for the whole family of data giving a zero projection, found from N(A^T). The task fixes one parameter in a vector with one free entry, which is easier. The shift question has no exam counterpart. |
| 4 (derivation) | Quiz 2, 2(a) and 2(b) | The formula for x̂ and P, and why A^T A is invertible | The exam states the equation. 2(b) adds symbolic transfer with the Q·R factors. The task requires a full general derivation, but no Q·R transfer. |
| 4 (compute P, I−P, action, reverse) | Quiz 2, 1(a); Final, 5(c) | Projection matrix, its fixed vectors and kernel | The exams never ask for a numeric 3×3 plane P or for I−P. Final 5(c) explicitly spares P. The task is above the exams in routine computation here. |

## 3. Steps and workload

I count independent steps and give a time range; the estimate is uncertain, and the per-part times are my own.

| Item | Steps | Estimate |
|---|---|---|
| 1 | 7 (t; A^T A; kernel vector; length proof; ranks; AA^T; M^T M) | 8–12 min |
| 2 | 9 | 8–12 min |
| 3 | 9 | 12–18 min |
| 4 | 10 | 18–28 min |
| **Total** | **35** | **46–70 min** |

Sum check: 8+8+12+18 = 46 and 12+12+18+28 = 70.

MIT comparators, using the question-paper points:
- Quiz 2, Problem 1 has 30 points, about 18 min for the group 1(a)–(c).
- Quiz 2, Problem 2 has 30 points, about 18 min for the group 2(a)–(c).
- Final, Problems 2, 5 and 6 each have 11 points, about 19.8 min for the whole problem.
- No per-part times exist.

Together the two Quiz 2 problems come to about 36 proportional minutes. The task is roughly 1.3–1.9 times that. It also asks for more written justification than any of those problems. The task states no time limit, so I judge this heavy but not clearly unfair. The 17/20 pass mark and the "indispensable" ceilings mean one missing explicit requirement fails the script.

## 4. Judgement per skill

- **S1: comparable to above.** The exam evidence (Final 6(c), Quiz 2 2(a)) shows only the conclusion level. The explicit proof demand is above any evidenced exam demand. That is an inferred benchmark, since no exam item tests the proof. Transfer is low because the taught examples are near-identical.
- **S2: comparable.**
  - The task is below on the full matrix P and the geometric description of the nullspace of P (Quiz 2, 1(a) and 1(b)).
  - It is above on the probe and the proofs.
  - Item 4 supplies the full-matrix and nullspace work for the plane.
- **S3: comparable.**
  - The task is above on verification (both probes, uniqueness, why e∈N(A^T)).
  - It is below on modelling and on characterizing the whole zero-projection family (Final 2(b) and 2(c)).
- **S4: above in computation and derivation.** No exam computes a plane P or I−P. The task is below in symbolic transfer (Quiz 2, 2(b)).

## 5. Connecting block check

This is an ordinary block closing task, not a labelled part exam. The four items follow goals 1–4 in order, with new numbers but taught formats; the parametric and reverse questions copy taught examples. Item 4 reuses items 1 and 3 only through citation of earlier results.
- The task does not evidence integration in an unfamiliar problem, as Final Problems 2 and 9 and Quiz 2 Problem 3 do.
- No exam comparison supports a claim of integration, so I make none.
- This limits the transfer claim for S1 to S4 but does not put any skill below the exam level.

## Findings

- **listed (E)** · step `ata-wide` · The rubric calls "equality of column spaces" insufficient. A script that derives rank 2 via N(AA^T)=N(A^T) and then states C(AA^T)=C(A) could be misread as rejected. · Reason for the label: the exclusion ends in "allein", so a careful grader credits a nullspace-based derivation. No wrong result follows for a careful grader.
- **listed (E)** · step `plane-normal` · Uniqueness evidence is defined only for elimination pivots or independence of rows 1 and 3. Substitution, inverse or Cramer routes are not addressed, although omitting the reason costs up to 3.25 points between `plane-normal` and `plane-error`. · Reason for the label: the task says the route may show uniqueness, and any visibly determined solve of the 2×2 system does. A careful grader accepts it.
- **note** · steps `line-error` and `plane-error` · The joint cap of 3.5 of 7 means one missing probe costs up to 3.5 points, against a nominal 1–1.5 for the probe itself. With the 17/20 pass mark this fails the script. · Reason for the label: the probes are requested explicitly in the task, so this concerns the distribution of points, not an error or a hidden rule.
- **note** · step `pmat-build` · The 3×3 plane P is the heaviest computation and exceeds any exam item, yet it carries 0.25 of 20. The derivation `pmat-derive` carries 4. · Reason for the label: this is a weighting choice and does not affect correctness.
- **note** · general · The workload of about 46–70 min over 35 steps is heavy compared with the proportional 36 min of Quiz 2 Problems 1 and 2. · Reason for the label: the task has no time limit and the uncertainty is wide, so I cannot call it clearly unfair.
- **note** · general · The task copies taught formats (parametric singularity, zero-projection parameter, shift, I−P reading). It shows no integration in an unfamiliar setting. · Reason for the label: the MIT items for these skills are also routine, so the transfer level is not clearly below the exams.
- **note** · task item 3 · The zero-projection question fixes one parameter, narrower than Final, Problem 2(c). The dependent-column consequence in Quiz 2, Problem 2(a) is not examined. · Reason for the label: goal 3 restricts itself to independent columns, so this is a demand gap and not a defect.
- **note** · task item 2 · The full line matrix P and the nullspace description with bases (Quiz 2, Problem 1(a) and 1(b)) are not asked for the line. · Reason for the label: item 4 covers the corresponding facets for the plane, so the skill is not below the exam level overall.
- **note** · general · The course links only Quiz 2, Problem 1. Quiz 2, Problem 2, Final, Problem 2 and Final, Problem 6(c) are closer comparators for S1, S3 and S4. · Reason for the label: this is a mapping gap with no effect on the task's marking.

Overall level: comparable

Verdict: confirmed

