# Level comparison · $A^{\mathrm T}A$ und Projektionen

| | |
|---|---|
| Block | $A^{\mathrm T}A$ und Projektionen (`161cf88d-9efa-5ff0-b733-21ab2dc74ef8`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:ddab009df36c4fe63170c44276238a430e8ce0f669a4d42fcca8cdd5a3d39817` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapping to the exams

| # | Skill in the task | Exam problems that examine it |
|---|---|---|
| S1 | Decide invertibility and rank of AᵀA and AAᵀ via N(AᵀA)=N(A), including the proof with ‖Ax‖² (Task 1) | Quiz 2, Problem 2(a), which states what goes wrong for dependent columns. Final, Problem 6(c), on AAᵀ versus AᵀA and the full-column-rank test. Final, Problem 9(b), on rank and nullspace of AᵀA. |
| S2 | Project onto a line: x̂, p, e, orthogonality check, a column of P, rank 1, P²=P, scaling invariance (Task 2) | Quiz 2, Problem 1(a) and 1(b), which the course links. Quiz 2, Problem 2(c) is the same idea with orthonormal vectors. |
| S3 | Project onto a column space via the normal equations, with the reason e ∈ N(Aᵀ) (Task 3) | Quiz 2, Problem 2(a) and 2(b). Final, Problem 2(a) to 2(c), a least-squares fit solved with the normal equations. |
| S4 | Derive P = A(AᵀA)⁻¹Aᵀ, compute P for a plane, show P fixes C(A) and kills C(A)^⊥, I−P, and a basis of the complement (Task 4) | Quiz 2, Problem 1(a) and 1(b) for the line case only. Quiz 2, Problem 2(a) and 2(b) for the derivation idea. Quiz 3, Problem 1 for properties of a matrix of the form I − (rank-one projector). Final, Problem 5(c) for the geometry of a plane projection. |
| S5 | Reverse questions: which parameter gives a zero projection or a fixed vector, and how x̂ and p shift under a change of b (Tasks 2 to 4) | Final, Problem 2(c), where b is chosen so that the projection is zero. Final, Problem 5(c) for the eigen-geometry of P. |

**Link check.** The course links only Exam 2, Problem 1. That covers S2 and part of S4, but not the AᵀA skills, the normal equations, or the derivation of P. See the note in the findings.

## 2. Demand per skill

- **S1.** The exams ask for conclusions: rank, singularity, or a test on A (Final 6(c), 9(b), Quiz 2 2(a)). The task requires the proof N(AᵀA)=N(A) through the length ‖Ax‖. It also requires the exact rank of the wide product AAᵀ and a transfer to a 6×4 matrix M with independent columns. This is justification and transfer, above what the exams demand.
- **S2.** Mostly routine computation, comparable to Quiz 2, Problem 1(a) and 1(b). It adds a reverse question and short justifications (P²=P, invariance under scaling a), which are light proofs.
- **S3.** Final, Problem 2(b) is a routine 2×2 normal system, and 2(c) is the same reverse question. The task matches this and adds the justification of e ∈ N(Aᵀ) (as in Quiz 2, Problem 2(a)). It also adds the shift question (b + 5·a₁), a transfer with no exam counterpart.
- **S4.** The exams never ask for a numerical projection matrix onto a plane. Quiz 2, Problem 1(a) is a rank-one matrix, and Quiz 2, Problem 2(a) and 2(b) stay symbolic. The task asks for a general derivation with an invertibility argument and a concrete 3×3 matrix. It also asks for proofs of Pv=v and Pv=0 on the two subspaces, and I−P with a basis. This is above the exams.
- **S5.** Individual items are at Final 2(c) level. They carry little weight (see findings).

## 3. Steps and workload

Estimated times for a well-prepared student, with no calculator:

| Task | Content | Time |
|---|---|---|
| 1 | Seven short justified answers | about 10 min |
| 2 | About ten results | about 10 min |
| 3 | Normal system, p, e, two checks, reason, c, shift | about 14 min |
| 4 | Derivation, 2×2 inverse and 3×3 product (or normal route), proofs, I−P, two reverse questions | about 20 to 25 min |

The total is about 55 to 60 minutes.

- **Pro rata, the task is far denser than a quiz.** Twenty points would be about 12 minutes at the quiz rate of 100 points per hour.
- **By content, the load is plausible.** The task covers roughly Quiz 2, Problems 1 and 2, plus Final, Problem 2 and the AᵀA problems from Final 6(c) and 9(b). By points that is around 80 points of exam material, or about 50 minutes at the quiz rate.
- **The workload is heavy but not clearly unfair for a closing task of about one hour.** The learner text states no time budget.

## 4. Judgement

| Skill | Judgement | Why |
|---|---|---|
| S1 | Above | Asks for the proof and for transfer. The exams ask only for conclusions. |
| S2 | Comparable | Routine computation plus short justifications. |
| S3 | Comparable to above | Matches Final 2(b) and 2(c) and adds justification and the shift question. |
| S4 | Above | The derivation, the concrete plane matrix and the subspace proofs go beyond any exam problem. |
| S5 | Comparable | Same type as Final 2(c), but with very low weight in the scoring. |

I checked all numerical results in the model solution (the A^TA entries, x̂=5/7, p, e, c=1/4, x̂=(1,2), p=(1,4,2,3), c=1, (6,14,2,8), P, I−P, c=2, d=3) and found no errors. The 20 rubric points add up correctly.

## Findings

- **fix** · general · Reverse questions (line-backward, plane-backward, plane-shift, pmat-backward) carry only 1 of 20 points in total. With a pass mark of 17 a learner can miss all of them and still pass, although the goal names this skill; raise their weight or tie the pass to them.
- **fix** · line-error · The routine results after x̂ (p, e, orthogonality check) carry 3.5 points here and 3.5 in plane-error, 7 of 20 in all, while the reasoning for x̂ carries only 0.5 (line-hat) and 1.25 (plane-normal). Plane-error also keeps the check points when the check merely exposes a wrong x̂. Shift weight toward derivation and justification.
- **fix** · general · "genau einmal" for small errors is ambiguous: once per whole task, per sub-task, or per skill. With a 3-point margin to the pass mark this decides pass or fail.
- **fix** · plane-shift · The task says "mit ihrer Hilfe", but a correct alternative argument (a₁ ∈ C(A), so P a₁ = a₁ and P is linear) may be read as "ohne Begründung aus den Normalgleichungen" and lose the point. State whether it is accepted.
- **fix** · pmat-derive · The task asks for a formula "für eine Matrix mit unabhängigen Spalten", but the rubric accepts a normal-direction shortcut for a one-dimensional complement. Clarify that the shortcut must come from a general derivation via a basis N of the complement; otherwise this route skips the Gram-matrix demand.
- **note** · general · The course links only Exam 2, Problem 1. Add Quiz 2, Problem 2; Final, Problem 2; Final, Problems 6(c) and 9(b); and Quiz 3, Problem 1.
- **note** · general · The estimated workload is about 55 to 60 minutes for 20 points, with no time budget stated. Consider stating one or trimming overlapping asks (P²=P together with the −3a question, and the many sub-questions in Task 3).
- **note** · ata-backward · The global scoring rules sit inside the first step's text, and the mention of "Einheiten-" and "Rundungsfehler" is generic boilerplate that does not fit this purely algebraic task. Move the rules to a general section and tailor the wording.

Overall level: above

Verdict: confirmed
