# Level comparison · Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$

| | |
|---|---|
| Block | Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$ (`d093d65a-097b-59c9-8b24-87fd37b76b4f`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:1eeb0a51f5991d8a2bf7f2c0e0fd0bfe3ac9a045c729a9cb7076257939916c7d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), together with the items of the previous level comparison and the block's lines of the fix log, round 2, and asked for skills, demand, steps and workload per exam problem, whether each previous item is resolved or declined with a reason that holds, findings decided one by one with a reason (blocking for categories A to D, for a skill clearly below the exam level or an unfair workload, and for an E or F item that would lead to a wrong result; listed for other E and F items; note for the rest), an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Level review: closing task "Positive Definite Matrices, Ellipses and AᵀA"

I recomputed every matrix, vector and result in the task, solution and rubric (minors 1, 6, 6c−1; pivots 1, 6, 11/6; kernel (3,−1,6); AᵀA; k = 6 with kernel (5,−2); eigenvalues 30/4 of E; F; H with 14 and −12). All are correct. The rubric steps sum to 20.

## 1. Skills and mapped exam problems

| Skill | Exam problems |
|---|---|
| S1. Decide positive definiteness for numbers and a parameter (minors/pivots), including the boundary case (eigenvalue 0, kernel vector, semidefinite) | Quiz 3, Problem 2(b) and 2(c) (which test is used; semidefinite but not definite); Final, Problem 6(c). Eigenvector computation: Final, Problem 6(a) and Quiz 3, Problem 3(a) |
| S2. Quadratic form as a weighted sum of squares, a minimum without derivatives, and refuting a minimum (saddle) | Quiz 3, Problem 2(b) (energy test) and 2(c) (form zero when x+y=0). No exam asks for an explicit completed-square decomposition. |
| S3. Constructing positive definite matrices: AᵀA with full column rank, dependent columns, shift cI, sum of two semidefinite matrices, inverse with shift | Final, Problem 6(c); Quiz 3, Problem 2(a) and 2(c); Quiz 2, Problem 2(a) (independent columns, AᵀA invertible) |
| S4. Ellipse xᵀEx = 1: axis directions, semi-axis lengths, scaling | No exam problem examines this skill. Used as a step: Quiz 3, Problem 3(c) (eigenvalues and directions of AᵀA), Final, Problem 6(a), Final, Problem 4(b) |
| S5. Reverse question: matrix from prescribed axes and lengths | Final, Problem 3(a) and 3(c) (operator from its action on a basis); Quiz 3, Problem 3(c) (matrices from the SVD); Quiz 2, Problem 3(c) and 3(d) and Quiz 3, Problem 1(b) and 1(c) (identity plus rank-one structure) |
| S6. Recognise a hyperbola from eigenvalue signs; circle; why the axes follow the eigenvectors | No exam problem. Step level: Quiz 3, Problem 2(c) ("why not positive definite"), Final, Problem 6(c) |

The linked problems (Quiz 3 "Exam 3", Problem 2; Final, Problem 6(a) and 6(c)) fit S1, S3 and, partly, S4. Further relevant problems are Quiz 3, Problem 3(c), Final, Problem 3 and Quiz 2, Problem 3(c) and 3(d), as listed above.

## 2. Demand

- **S1.** The task is routine computation plus reverse questions. It asks for the parameter range of a 3×3 matrix, the kernel vector at the boundary, and a justified semidefinite verdict. The exams use the tests mostly conceptually (Quiz 3, Problem 2(b) and 2(c)); Final, Problem 6(c) is also conceptual. The task is more computational and more complete.
- **S2.** The task needs a transfer step (an explicit LDL-style decomposition with the pivots as weights) and a justification (unique zero versus a kernel line). It also asks for the saddle refutation. The exams only ask for the energy argument, so the demand is higher.
- **S3.** This is justification with the same core tests as Final, Problem 6(c) and Quiz 3, Problem 2(a) and 2(c). The task adds a transfer: concrete dependent columns, the shift, and a sum whose parts share no common kernel. The block matrix in Quiz 3, Problem 2(c) is structurally simpler. The task also has a case-split reverse question: for which k and c.
- **S4.** This is routine eigenvalue work, but with a geometric interpretation (axes, lengths, endpoints with normalisation, scaling by 4). No exam requires the interpretation. The computation corresponds to Quiz 3, Problem 3(c) and Final, Problem 6(a).
- **S5.** This is a pure reverse question needing a constructive transfer, namely a symmetric matrix from non-normalised directions. Final, Problem 3(a) is the same type but simpler (A = BV⁻¹). The rank-one route matches Quiz 2, Problem 3(c) and 3(d). The demand is higher.
- **S6.** The task needs justification from eigenvalue signs, a non-meeting line, the circle characterisation and a general derivation. At step level the exams only ask for "know why", so the task is higher.

## 3. Steps and workload

I count about 13 sub-requests in item 1, about 8 in item 2 and about 10 in item 3, so about 30 in all. A well-prepared student needs roughly 25–30 min for item 1, 20–25 for item 2 and 25–30 for item 3, so about 70–90 min in total.

For comparison, Quiz 3, Problem 2 (30 points, three short arguments) corresponds to about 18 min pro rata. Final, Problem 6 (11 points, three parts) is compared by points and content only. The task therefore carries clearly more than the exam material on these skills, in total more than a whole one-hour quiz. The task states "no time limit" and has no fixed exam setting. The workload is on the heavy side but not clearly unfair.

## 4. Judgement per skill

- **S1:** above. It has a parameter, 3×3 and a boundary eigenvector, whereas the exams stay conceptual.
- **S2:** above. It requires an explicit decomposition and a comparison of zero sets, where the exams ask for a one-line energy argument.
- **S3:** above to comparable. The core is that of Final, Problem 6(c) and Quiz 3, Problem 2, with extra concrete case work.
- **S4:** above. No exam problem tests it directly, and the task uses it at higher than step level.
- **S5:** above. It is a constructive reverse task, and the exams' reverse questions are simpler.
- **S6:** above. It is justified from eigenvalue signs; the exams only touch it as a step.

No skill is below the exam level.

## 5. Earlier items

E1 and E2 both concern the hyperbola promise in the goal intro versus `ell-hyperbola`. The current task asks "welche Kurve xᵀHx = 1 ist … mit den Vorzeichen der Eigenwerte von H". The solution gives det H = −168 < 0, the eigenvalues 14 and −12, and the form 14y₁² − 12y₂² = 1. The rubric step is now 0.75 points (0.5 for the type with its reason, 0.25 for the line), and the bare name earns nothing of the 0.5. Both items are resolved by commit `b0e5bc62a6`, and the earlier "not fixed" entries are superseded.

## Earlier items
- **resolved** · goal intro / `ell-hyperbola` (E1) · the item now asks for the curve type with its reason from the eigenvalue signs. The solution gives det H = −168 and 14y₁² − 12y₂² = 1. The step awards 0.5 for the type with its reason and 0.25 for the line, so the intro's promise "eine Hyperbel erkennen" is now examined.
- **resolved** · goal intro / step `ell-hyperbola` (E2) · the type of curve and the eigenvalue signs are now asked and graded. The line is only a 0.25 part, and the bare word "Hyperbel" without a sign argument earns nothing.

## Findings
- **note** · general · The workload is heavy: about 30 sub-requests and an estimated 70–90 min, more than an entire one-hour MIT quiz on one topic, and the pass mark is 85% (17/20). There is no time limit, and the rubric gives most points to few large performances, so the workload is not clearly unfair · Reason for the label: a wish about time and distribution, not a demonstrable unfairness, because "Es gibt keine Zeitvorgabe" applies and the block covers three skill clusters.
- **note** · general · No MIT 18.06 Spring 2010 problem examines the ellipse xᵀEx = 1, the construction of F from the geometry, or hyperbola recognition. These skills were judged by the level at which the exams use eigenvalues of AᵀA, the SVD and the PD tests as steps, and the task is above that level · Reason for the label: this is information on the comparison, not a defect of the task.
- **listed (E)** · task item 3, last sentences · The letter R is first the circle matrix (aI) and then "jeder symmetrischen positiv definiten 2×2-Matrix R". A learner might read the last question as concerning only aI · Reason for the label: the wording "jeder symmetrischen positiv definiten" makes the general scope explicit and the rubric `ell-reason` asks for the general derivation, so a careful learner or grader is not led to a wrong result.
- **note** · step `pd-three` (3.5 P) · One decomposition plus a comparison of two zero sets carries 3.5 points, while related sub-requests such as `pd-border-semi` or `pd-energy` carry 0.5 · Reason for the label: a wish about the distribution of points, since the rubric is internally consistent and the task text asks for exactly these performances.

Overall level: above

Verdict: confirmed
