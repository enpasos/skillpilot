# Level comparison · Kofaktoren, Inverse, cramersche Regel und Volumen

| | |
|---|---|
| Block | Kofaktoren, Inverse, cramersche Regel und Volumen (`953f3fe3-b26a-5c34-9fa7-37266310f4d9`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:fbcf5734f7379035d75cee988b516dd3e27f80987b74564a9935a0868beb08bc` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task, block "Kofaktoren, Inverse, cramersche Regel und Volumen"

**Audit of the mathematics.** I recomputed every result of the model solution and found no error:
- Item 1: det K = −4s − 2, so s = −1/2. The row check at s = 0 gives −2.
- Item 2: the cofactor matrix, det A = 7 and A⁻¹ = Cᵀ/7 are correct. The (1,1) entry of AZ is 7 and the (2,3) entry is 0. For A_t, C₂₁ = 1 − 2t, det A_t = 7 + t, t ≠ −7, and the entry vanishes at t = 1/2.
- Item 3: det G_c = −5 for every c. det B₃ = 2c − 7 and det B₁ = 2 − 2c, so x₃ = (7 − 2c)/5 and x₁ = (2c − 2)/5. This gives c = 7/2 and c = 9/4. Also x₃ = C₃₃/det G_c.
- Item 4: area 7/2, y = −7/2 or 9/2, volume 7 (shear) and 21 (stretch), and the shared 2×2 minor is correct.

The scoring sums to 20 (4 + 7.5 + 4.25 + 4.25). Each of the six ceilings of 16.75 follows from its steps and partial points. Only the German edition is supplied, so I could not check German/English divergence.

**Course links audited.** Quiz 2, Problem 3(b) fits the inverse-by-cofactors skill. Final, Problem 7(b) fits cofactor expansion and the determinant-as-volume idea. Further relevant items are Final 7(a), 7(c) and Quiz 2, Problem 3(a). For proof-style demands see Quiz 3, Problems 1(a), 1(c), 2(b), 2(c) and Final 8(a), 8(b). For the elimination alternative to Cramer's rule see Quiz 1, Problem 4(b) and Final 1(d).

## 1. Skills and mapped exam problems

| Task item | Skill | Direct exam item | Related items |
|---|---|---|---|
| 1 | Expand a 4×4 determinant along a prescribed column with a parameter, find the singular parameter, cross-check along a row | Final 7(b), 7(c) | Quiz 2, 3(a) (row operations); Final 7(a) |
| 2 | Inverse from all nine cofactors; the adjugate identity (diagonal and off-diagonal); one parametric inverse entry | Quiz 2, 3(b) (one entry) | Final 7(b) (cofactor as a step) |
| 2 (proof) | General proof for any invertible matrix | None | Short proofs: Quiz 3 1(a), 1(c), 2(c); Final 8(a), 8(b) |
| 3 | Solve with Cramer's rule, parameter in the matrix, which inverse entry x₃ is, proof for any right-hand side | None | Quiz 2, 3(b) (inverse-entry step); Final 7(c); elimination in Quiz 1, 4(b) and Final 1(d) |
| 4 | Triangle area from vertices, parameter, box volume, shared minor, effect of shear and stretch | Final 7(b) (names the region whose volume the determinant gives; this is the only direct item) | Quiz 2, 3(a) and Final 7(c) (the same row properties) |

No exam problem solves a system by Cramer's rule or proves it. No exam problem computes a triangle area from vertices, or a box volume from edges, as a numerical task.

## 2. Demand per skill

| Task part | MIT subpart | Common operation | Differences (help, reasoning, transfer, scale) |
|---|---|---|---|
| Item 1 | Final 7(b)/(c) | Cofactor evaluation of a 4×4 with a variable entry; the zero case is the reverse question | The task prescribes the column and requires signs and values. It needs two 3×3 minors from unstructured integer entries, plus two more for the row check. The exam uses highly structured small-entry matrices in a chain where later parts reuse earlier results, and its part (c) gives only a linearity hint. The task is heavier in computation and comparable in concept. |
| Item 2, inverse | Quiz 2, 3(b) | Inverse entry from cofactors | The exam asks for one diagonal entry of a structured family member, so the index swap does not arise. The task asks for all nine cofactors and the transposition, then an off-diagonal parametric entry where C₂₁ must be chosen over C₁₂. It names the method; the exam leaves a blank to fill. The task is clearly heavier. |
| Item 2, proof | None | A general index argument | The exams' justifications are short. The task asks for a general-n proof over all (i, j), which is longer and more abstract. |
| Item 3 | None directly | Replace a column, evaluate two 3×3 determinants with a parameter | This is a constituent skill comparable to Final 7(c). Task 3 adds the identification of an inverse entry (the Quiz 2, 3(b) type). The exams use elimination for systems. |
| Item 3, proof | None | Justify a rule for an arbitrary right-hand side | The taught derivations are a few lines, so this is comparable to the short exam proofs. The requirement is explicit. |
| Item 4 | Final 7(b) | Determinant as volume | The exam only names the region (in R⁴). The task computes area and volume, solves for a vertex parameter and explains sign and factors. |
| Item 4, shear and stretch | Quiz 2, 3(a); Final 7(c) | Determinant invariance under adding a row multiple, and scaling | The exam applies these inside a computation. The task states them as a geometric conclusion. |

**Scaffolding.** Almost every task item names its method. The exam items mostly leave the method free (hints only in Quiz 2 3(a) and Final 7(c)).

**Novelty.** Each task item mirrors a worked parameter example from the German texts with new numbers:
- Item 1 mirrors the parameter h example.
- Item 2 mirrors the (A⁻¹)₁₂ example with parameter t.
- Item 3 mirrors the right-hand-side parameter example with x₁ = x₂.
- Item 4 mirrors the vertex-parameter example.

## 3. Steps and workload

Estimates are for a well-prepared learner writing everything out. Uncertainty is about ±25% per step.

| Item | Steps | Minutes | Rationale |
|---|---|---|---|
| 1 | 8–10 | 10–16 | Two minors, signs, sum, root; row check with two more minors |
| 2 | 22–27 | 24–39 | Nine 2×2 cofactors, det A, assembling the inverse, two AZ entries with their matrices, general proof (the largest block), A_t entry |
| 3 | 13–16 | 20–34 | Three 3×3 determinants, two coordinates, two equations, inverse-entry link, proof |
| 4 | 12–15 | 15–23 | Two or three small determinants, parameter, link, explanation, two no-recompute arguments |
| Sum | 55–68 | 69–112 | |

**MIT scale.** A quiz is 60 minutes for 100 points; the final is 180 minutes. Final 7 is 11 points, about 19.8 proportional minutes for all three parts together. Quiz 2 Problem 3 carries 40 points on the paper (about 24 minutes for parts a–d together). Neither paper gives part-level timing.

The task total is about 1.2 to 1.9 quiz lengths, about 38 to 62% of the final, or about 3.5 to 5.7 times the proportional time of Final 7. Item 1 alone is the same order as the whole of Final 7. Item 2 alone exceeds the group budget of Quiz 2, Problem 3. The task gives no time limit, so I do not convert its points to minutes.

## 4. Judgement per skill

- **Cofactor expansion:** comparable. The concept matches Final 7(b)/(c); computation volume is higher; transfer is lower because the method is prescribed.
- **Inverse via cofactors:** above Quiz 2, 3(b), in computation (nine cofactors, transposition, off-diagonal entry) and in the general proof.
- **Cramer's rule:** no direct exam item, so equivalence cannot be confirmed. The exams use the underlying cofactor idea only as a single step (Quiz 2, 3(b)). By its constituent steps the task is at least at that level, so it is not below.
- **Area and volume:** comparable to Final 7(b) on the shared idea. Triangle area and the parameter question have no exam benchmark, so confirmation is withheld for those. They are not clearly below, since the constituent determinant steps are at or above exam level.

## 5. Connecting block

Direct exam evidence supports only the Quiz 2 3(b) and Final 7(b)/(c) comparisons. The Cramer, triangle-area and proof benchmarks are inferred.

The task integrates only within the block. Items 3 and 4 share G_c, and the shared minor links the triangle, the spat and the replacement matrix. The task itself cues that link ("Betrachte G_c … bei c=0. Welchen Minor …"). Items 1 and 2 are independent of the rest. Earlier-block topics such as elimination or the product rule appear only as permitted tools. Since every part is a re-skinned taught example, the "unfamiliar problem" demand is modest. It is offset by the computational volume and the proofs.

## Findings

- **note** · general · Workload is about 55–68 steps and 69–112 minutes with no time limit, a pass mark of 17/20, and no stated rule on aids. This is above a 60-minute quiz and about 38–62% of the 180-minute final. Hand computation covers about ten 3×3 determinants. · Reason for the label: without an intended session length, unfairness cannot be shown, and a heavier workload is a demand remark rather than an error.
- **note** · task item 2 · The inverse part is above the exam level. Nine cofactors, the transposition, an off-diagonal parametric entry and a general-n adjugate proof all exceed the single-entry demand of Quiz 2, Problem 3(b), and no exam asks for such a proof. · Reason for the label: a higher level is not a defect.
- **note** · task item 3 · No exam problem solves a system by Cramer's rule or proves it. Equivalence is withheld and the skill is judged through the constituents (Final 7(c), Quiz 2 3(b)). · Reason for the label: a missing benchmark limits the comparison but does not show the skill is below the exam level.
- **note** · task item 4 · No exam problem computes a triangle area or box volume numerically. Only Final 7(b) names the volume region. The shear and stretch reasoning rests on properties the exams use only as steps. · Reason for the label: the comparison is incomplete, but the demand is not clearly below.
- **note** · general · Transfer is low. Each item replicates a taught parameter example and prescribes its method, whereas the exam items leave the method open. The only new connection (the shared minor) is cued in the task text. · Reason for the label: this concerns novelty, not a result error, and the extra computation and proof volume compensates.
- **note** · general · No item uses an n-general determinant family, which Quiz 2, Problems 3(a) and 3(b) use and which the course text teaches as the recursion for D_n. · Reason for the label: the task does not examine this skill, so it cannot be "below" on it.
- **note** · step `cramer-reason` · The justification, the intellectually central part, is worth 0.5 points, while the routine concrete applications carry 2.75 points gated on it plus 0.75 elsewhere. · Reason for the label: this is a distribution wish; every asked result still carries points.
- **note** · step `vol-box` · Two points go to the trivial assignment "half of |det| for the triangle, all of it for the spat". Single-computation steps elsewhere are worth only 0.25. · Reason for the label: this is a distribution wish, not an error.
- **note** · general · All-or-nothing gates (for example `inv-inverse` is zero if one cofactor value is absent, `cof-value` is zero without the root, `cramer-reason` is zero without the identity). Combined with a pass mark of 85%, a single omission fails the task. The gates are explicit and the omission is the learner's own. · Reason for the label: a rule-design remark; no correct script is graded down.
- **listed (E)** · task item 3, sentence "Diese Herleitung und die beiden konkreten Anwendungen werden gemeinsam bewertet" · The coupling is announced only briefly, so a learner might skimp on the proof and lose 2.75 points of the applications. · Reason for the label: the sentence does warn that the two are co-scored, so a careful learner is not misled into a wrong result.
- **listed (E)** · task item 4, question "Welchen Minor … gemeinsam nutzen?" · The matrix is not named. The spat's edge matrix is G₀ with column 3 replaced by b (that is, B₃ at c = 0), and the minor is the shared 2×2 matrix. · Reason for the label: the rubric accepts identification by submatrix or expansion, and a careful learner finds the same minor.
- **listed (E)** · general (scoring principle) · A small error costs "at most 0.5" although most steps are worth 0.25. · Reason for the label: a deduction cannot exceed the step's own points, so no wrong result follows.

Overall level: comparable

Verdict: confirmed

