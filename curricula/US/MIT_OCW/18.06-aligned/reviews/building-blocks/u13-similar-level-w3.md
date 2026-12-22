# Level comparison · Ähnliche Matrizen und jordansche Normalform

| | |
|---|---|
| Block | Ähnliche Matrizen und jordansche Normalform (`37a275b6-7e31-5396-9e53-fe45ab88edc7`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:89d2fcf2e2515bee6e294af564b25dac571e72c4ad6a719de582a5f6b3f4feec` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), together with the items of the previous level comparison and the block's lines of the fix log, round 2, and asked for skills, demand, steps and workload per exam problem, whether each previous item is resolved or declined with a reason that holds, findings decided one by one with a reason (blocking for categories A to D, for a skill clearly below the exam level or an unfair workload, and for an E or F item that would lead to a wrong result; listed for other E and F items; note for the rest), an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Level review: closing task "Ähnliche Matrizen und jordansche Normalform"

I recomputed every matrix in the task, solution and rubric by hand. All of them check out: the eigenpairs of P and R, M and its product check, W⁻¹ and the transferred vectors, T₁, T₂, c ∈ {3, 8}, the three ranks of K₁, K₂, K₃ (with K₃ − 5I nilpotent of order 3), the t = 0 case of L_t, the chain for G, the alternative chains, and the alternative M for P and R. The rubric points sum to 6 + 9 = 15.

## 1. Skills and mapped exam problems

| # | Skill in the task | Mapped exam problems |
|---|---|---|
| S1 | Build and verify a connecting matrix M for two similar 2×2 matrices (eigenbasis route or solving PM = MR), with invertibility and a product check | No exam problem builds a similarity matrix. Closest uses: Final, Problem 3(a) and 3(c) (a matrix from its action on a basis, the invertibility condition); Final, Problem 8(c) (matrices S·D·S⁻¹); Quiz 3, Problem 3(a) and Final, Problem 4(b) (eigenpairs as the raw material) |
| S2 | Transfer eigenvalues and eigenvectors to a similar matrix without computing it | Final, Problem 8(a) (the eigenvalue statement); Quiz 3, Problem 2(b) (the solution relies on equal eigenvalues). No exam asks for the eigenvector transfer. |
| S3 | Accept or refuse similarity by invariants (determinant, trace, distinct eigenvalues ⇒ diagonalizable), and solve a one-parameter family | Final, Problem 8(a); Quiz 3, Problem 1(c) (diagonalizability argued from the eigenvector count); Quiz 2, Problem 3(a) and 3(d) (determinant, trace and eigenvalue relations); Final, Problem 7(c) (a parameter inside a determinant) |
| S4 | Jordan blocks from ranks or eigenspace dimensions (three 3×3 matrices, a parameter family), and which are similar | None. Jordan form is not examined in any of the four exams. Judged by the steps used inside other problems: Quiz 1, Problem 2(a) and Final, Problem 1(b)–(c) (rank, nullspace); Quiz 3, Problem 1(c) and Final, Problem 5(c) (counting independent eigenvectors). |
| S5 | A Jordan chain and connecting matrix for a double eigenvalue, with invertibility and a product check | None. Judged by Quiz 3, Problem 3(a) and Final, Problem 4(b) (eigenvectors of a 2×2 matrix) plus one extra solve of (G + 3I)z = v. |
| S6 | Reverse construction: a 2×2 matrix with no zero entry similar to a given Jordan block | None directly. Comparable reverse questions: Final, Problem 3, Quiz 1, Problem 1 and Quiz 2, Problem 3(c) (building an object from properties). |

## 2. Demand

- **S1:**
  - The task is routine computation plus a verification step, with a mild transfer: the learner chains two diagonalizations into M and checks PM = MR and det M ≠ 0.
  - Final, Problem 3(a) and 8(c) are comparably light, short manipulations.
  - The task asks for more explicit verification, which the rubric makes decisive (1.75 P, with a cap if one proof is missing).
- **S2:** The task asks for concrete transfer: the learner applies W⁻¹ to the eigenvectors, or solves Wy = x. Final, Problem 8(a) is a short general justification via common eigenvalues. The task asks for no general proof; it expects the fact to be cited, as the exam solution also does.
- **S3:**
  - The task has real justification and reverse content: a refutation that traps equal traces, an acceptance that needs distinct eigenvalues, and a parameter family. The learner must also say why the family members are similar and not merely isospectral.
  - This is at or above the level of the mapped problems, which demand only the diagonalizability argument or the invariance statement.
- **S4:**
  - This is routine rank computation on 3×3 matrices (three matrices and a parametric family), combined with a classification and a similarity argument.
  - It is the same routine level as the rank and nullspace steps in Quiz 1, Problem 2(a) and Final, Problem 1, but needs a conceptual layer on top, namely Jordan's theorem.
- **S5:** This is transfer into a new situation: a defective 2×2 matrix needs a generalized eigenvector. The rubric demands a concrete complete chain, a determinant or independence argument, and a column-wise product check. No exam demands this, and it is above the eigenvector-finding steps of the mapped problems.
- **S6:** This is a reverse question with a justification (trace and determinant, not 7I, hence one eigenvector, hence the Jordan block). It is equal to or above the reverse constructions in the quizzes.

## 3. Steps and workload

- **Part 1:** about 12 solution steps: eigenpairs of P and R, S_R⁻¹, M, PM, MR, det M, W⁻¹ and two transfers, T₁, T₂, the c-equation, the reason. This is roughly 25–30 minutes.
- **Part 2:** about 14 steps: three rank computations, the similarity argument, L_t in two cases, the characteristic polynomial of G, the chain, det, the product, and the built matrix. This is roughly 30 minutes.
- **Total:** about 26 steps and 55–65 minutes for a well-prepared student, with no time limit.
- **Comparison:**
  - A whole quiz is one hour for about ten parts, and Final, Problem 8 has three short parts (11 points).
  - So the task is about one quiz-hour on a single block, and several times the load of Final, Problem 8.
  - This is heavy, but with "no time limit" and the closing role it is not clearly unfair.

## 4. Judgement per skill

- **S1:** comparable to above. No exam constructs a similarity matrix, but the neighbouring problems are at most as demanding, and the task adds invertibility and a product check.
- **S2:** comparable. It uses the exam's idea, with an extra concrete eigenvector step. The general justification of Final, Problem 8(a) is not demanded, but the exam's own solution of it is one line.
- **S3:** comparable to above. The justification, the trap and the parameter go beyond the invariance statement of the exam.
- **S4:** no exam problem exists. The step level is comparable to the rank steps of the exams; the classification layer makes it above.
- **S5:** above. It is a new construction with no exam counterpart.
- **S6:** comparable to above.

No skill is clearly below the exam level.

## 5. Earlier item E1

The learner text no longer says "genau einmal" and no longer says "Folgefehler kosten keine weiteren Punkte". It now says that a small slip costs "höchstens 0,5 Punkte, und zwar nur in dem Schritt, in dem er entsteht". It adds that follow-on steps keep full credit unless the slip substantially simplifies them. This is word for word the grading principle at the head of the model solution, so the mismatch is gone. The maintained-conceptual-error sentence also agrees in both places.

## Earlier items
- **resolved** · general (learner rule on slips) · The task text now carries the same wording as the grading principle ("höchstens 0,5 Punkte … nur in dem Schritt, in dem er entsteht", follow-on steps keep their points); "genau einmal" is gone, so learners and graders read one rule.

## Findings
- **note** · general · Jordan blocks, chains and building (S4–S6) have no exam problem; they were judged by the step level of rank, eigenvector and reverse-construction steps, where the task is comparable or above · Reason for the label: an observation about the yardstick, not a defect.
- **note** · general · The task asks for no general proof, while Final, Problem 8(a) and Quiz 3, Problems 1 and 2 ask for general justifications. Its justifications are concrete and the facts used are cited, as the exam solutions cite them; the demand is comparable · Reason for the label: a remark on the type of demand, not an error.
- **note** · general · The workload (about 26 steps, roughly 1 hour) is about one quiz-hour on one block and several times Final, Problem 8; it is fair given "keine Zeitvorgabe" · Reason for the label: a remark on time; not clearly unfair, so not category L.
- **note** · scoring distribution · Pass mark 12 of 15 lets a learner skip about 3 points. The transfer of eigenpairs (0.75 P) and the similarity decisions on T₁, T₂, C_c (1.5 P) together weigh 2.25 P, so both skills could be omitted entirely and the task still passed · Reason for the label: a wish about the distribution of points, which the categories class as a note.
- **note** · general (slip rule) · "Höchstens 0,5 Punkte … in dem Schritt" does not say whether two slips in one multi-point step (for example `jor-blocks`) cost 0.5 once or twice. The rule is the same as in the solution, and steps are small · Reason for the label: a wording wish; no wrong result follows.
- **listed (E)** · task item 2, "Du darfst dazu die Wirkung auf beide Basisspalten verwenden" · "Basisspalten" could be misread as the standard basis columns, but in context (a connecting matrix and its product check) it means the two columns of M, and it is only a permission · Reason for the label: a careful learner cannot be led to a wrong result, because the product check by columns is accepted anyway.
- **listed (E)** · step `sim-vectors` · The criterion names the transfer equation as the reason, and does not say whether a bare vector from solving Wy = x suffices. The same criterion explicitly accepts solving Wy = x, so a correct script keeps its points · Reason for the label: no correct script is graded down and no wrong script gains points.

Overall level: above

Verdict: confirmed
