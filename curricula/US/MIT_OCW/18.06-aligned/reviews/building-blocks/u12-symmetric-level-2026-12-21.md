# Level comparison · Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen

| | |
|---|---|
| Block | Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen (`b2960393-9679-56e7-8803-3d3056010a51`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:beca2e806b2e6a25dc35426d728b7875bc6650b20c6851af03d38c59a60e4a5f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Level review: closing task "Symmetrische Matrizen, QΛQᵀ und Pivotvorzeichen" (block 29 of 38)

I checked the task data, the model solution and the scoring arithmetic independently of the course texts. All numerical claims in the task and solution hold. That includes k, the third eigenvector, the two orthogonal vectors in the plane for D, S with its P₁, P₂ and S⁻¹, the constructed matrix, the pivot sequences of T, T−2I and the c-family, and the nonsymmetric example. The step points sum to 15, and the three ceilings of 11.75 are correct.

## 1. Skills and mapping to the exams

| Task skill | Closest exam problems |
|---|---|
| **S1.** Symmetric 2×2: real eigenvalues, orthogonality of eigenvectors, orthonormal eigenbasis, repeated eigenvalue with a free choice of basis, and completing 3×3 eigendata (task item 1) | Quiz 2, Problem 3(c) and 3(d); Quiz 3, Problem 1(b) and 1(c); Final, Problem 5(c); Final, Problem 6(a) (the only problem the course links) |
| **S2.** S = QΛQᵀ, A as a weighted sum of projectors, S⁻¹ from the projectors, constructing a matrix from eigendata (item 2) | Quiz 2, Problem 1(a) and 1(c); Quiz 2, Problem 2(c) (the building block q qᵀ); Quiz 3, Problem 3(c); Quiz 3, Problem 1 (reflection as identity minus projector, eigen-structure); Final, Problem 3(a) and 3(c) (reconstruction from the action on a basis, an alternative route) |
| **S3.** Counting eigenvalue signs and thresholds from pivots, with a shift, boundary and hypothesis checks; constructing a nonsymmetric counterexample (item 3) | No direct item in any of the four papers. The nearest uses are Quiz 3, Problem 2(b) and 2(c), where definiteness tests are applied. Quiz 3, Problem 2(b) also covers orthogonal similarity, which the test-signal step needs. Elimination and pivots appear as routine steps in Final, Problem 1(a). |

- **Course link.** Final, Problem 6(a) matches the link label. It covers only the computational part of S1: orthonormal eigenbases of symmetric Gram matrices, including a repeated eigenvalue on a plane. It contains no proof of reality or orthogonality, no projector decomposition and no pivot counting.
- **Quiz 1.** Nothing is mapped. Only its nullspace and elimination routines appear as background.
- **Key values.** I rely on the question papers and not on key values for Final, Problem 5(c).

## 2. Demand per skill

| Skill | Task demand | Exam demand |
|---|---|---|
| S1 computation | Routine and small transfer. The task gives a missing component, a third eigenvector perpendicular to two given ones, and two orthogonal vectors in a plane whose normal is given. | Quiz 2, Problem 3(c) must find the eigenspace itself. Final, Problem 6(a) computes full eigen-structure of 3×3 and 2×2 matrices. The task's 3×3 work is lighter. |
| S1 proof | Reality of eigenvalues, orthogonality from symmetry, existence of an orthonormal eigenbasis, and a necessary-and-sufficient condition for two eigenbases with no common direction. The first three are recalls of derivations taught in the course. The last is a mild new argument. | No exam problem asks for these proofs. The exams treat the facts as given. Proof-type items exist elsewhere: Quiz 3, Problem 1(a) and 1(c); Quiz 3, Problem 2(a)–(c); Final, Problem 8(a) and 8(b). They are short and use given structure. **This is an inferred benchmark, not a direct match.** |
| S2 | Routine computation for a 2×2 symmetric matrix. One short derivation (columns times rows), taught almost verbatim. A reverse construction, also close to a taught example. | The exam items are of comparable size, but they work in 3D or general n (Quiz 3, Problem 1; Quiz 2, Problem 3). The task stays in 2×2. |
| S3 | Routine pivots for two 3×3 matrices. Hypothesis and boundary justification. A parameter case split. A reverse construction, whose recipe is partly taught. **The test-signal part is the only real transfer:** it combines orthogonal similarity, eigenvalue scaling by 1/2, the pivot count and a maximal orthogonal family. The task explicitly forbids computing the eigenvalues, so the pivot route is prescribed. | There is no direct item. Quiz 3, Problem 2(b) is similar for orthogonal similarity. Quiz 3, Problem 2(c) is the only context where pivots are used for signs. |

## 3. Steps and workload

I count about 26 independent steps: item 1 has about 8, item 2 about 7 and item 3 about 11. Time ranges for a well-prepared student, with real uncertainty on proof writing and on the counterexample search:

| Item | Range (min) | Rationale |
|---|---|---|
| 1 | 25–40 | Two short proofs, a missing component and a third eigenvector, a plane pair, and the free-choice argument |
| 2 | 28–40 | Eigendata and normalisation of S, the derivation, P₁ and P₂ with checks, the inverse, and the construction with a √26 normalisation |
| 3 | 35–55 | Two pivot computations with checks, the test-signal argument, the c case split, and a counterexample search plus verification |
| **Sum** | **88–135** | |

| SkillPilot part | Closest MIT comparator, whole-group mark and proportional time | Common operation | Differences |
|---|---|---|---|
| Item 1, eigen-structure | Quiz 2, Problem 3: group 3(a)–(d), 40 pts, 24 min. Quiz 3, Problem 1: group 1(a)–(d), 40 pts, 24 min. Final, Problem 6: 11 pts, 19.8 min. | Orthogonal eigenvectors, plane eigenspace | The task adds proofs and the free-choice argument. It has less 3×3 computation. |
| Item 2 | Quiz 3, Problem 3: group 3(a)–(c), 30 pts, 18 min. Quiz 2, Problem 2: group 2(a)–(c), 30 pts, 18 min. Final, Problem 6: 11 pts, 19.8 min. | Orthonormal factors and projectors | The task is 2×2 only and has strong scaffolding from the taught example. |
| Item 3, pivots | No direct item. Quiz 3, Problem 2: group 2(a)–(c), 30 pts, 18 min. | Pivot-based sign decisions and orthogonal similarity | The task has more steps, a threshold shift and a counterexample. |

- **Scale.** Quiz 3, Problems 1 and 2 together cover the same lecture content in about 42 min of proportional time. A whole quiz is 60 min. The task's estimated 88–135 min is about 2–3 times the 42 min and about 1.5–2.25 times a quiz.
- **No time limit.** The task states none, and the learner's available time is not documented. The MIT per-problem times are proportional estimates from the stated marks, not official timings.
- **Scoring weights.** The three indispensable performances carry 11 of the 15 points, in 3.75, 3.75 and 3.5 steps. The remaining 4.0 points sit in 12 small steps.

## 4. Judgement per skill

- **S1:** comparable on computation, above the exams on proof demand. The proofs are taught derivations that the exams never ask for. This is an inferred benchmark.
- **S2:** comparable, at the lower end. The computation is routine and confined to 2×2, though the exam analogues are of similar size.
- **S3:** no direct exam item exists, so equivalence cannot be confirmed. By the step-use benchmark (Quiz 3, Problem 2(b) and 2(c)) it is not below the exams and is above on shift counting. I withhold confirmation of an exact match for this skill.
- **Overall:** no skill is clearly below the exam level.

## 5. Connecting-block check

- **Integration.** Only the test-signal part of item 3 integrates earlier topics in an unfamiliar setting. It uses orthogonal similarity as in Quiz 3, Problem 2(b), eigenvalue scaling, pivot counting with a shift, and a maximal orthogonal family.
- **Items 1 and 2.** These are closely parallel to the taught examples with changed numbers: the example matrix with eigenvalues 56 and 3, the plane example with a given normal, and the taught shift counting.
- **Pass mark.** The pass mark of 12 can be reached without the constructions and counterexamples (see the findings).

## Findings

- **note** · general · The estimated workload is 88–135 min over about 26 steps, against about 42 min proportional for the nearest MIT groups (Quiz 3, Problems 1 and 2) and 60 min for a whole quiz. It is heavy, but the task has no time limit and the learner's time budget is undocumented · Reason for the label: the proportional MIT times are estimates and the learner's available time is unknown, so the workload is not clearly unfair, which category L requires.
- **note** · general (skill S3, pivot-sign counting) · No problem in any of the four papers examines counting eigenvalues from pivots or shifted pivots. The only nearby uses are Quiz 3, Problem 2(b) and 2(c), so the exam-level claim for this skill rests on an inferred step-use benchmark · Reason for the label: an unsupported comparison limits confirmation but is not a defect of the task; the task exceeds the step-use level, so it is not below.
- **note** · task item 1 (proofs of reality, orthogonality and free choice) · The proof demand goes beyond anything the exams ask for these facts. The first three proofs are recalls of derivations taught in the course; only the necessary-and-sufficient argument is new · Reason for the label: this is an observation about level, not an error or a risk to grading.
- **note** · task item 2 · The work is a close variant of the taught example, with a different matrix and different weights, and it stays in 2×2. The exam analogues work in 3D or general n, so the level is comparable at the low end · Reason for the label: a remark on demand, not a defect.
- **note** · general (course link) · The single link, Final, Problem 6(a), supports only the orthonormal-eigenbasis computation. It does not cover the proofs, the projector decomposition or the pivot counting, and no other exam problem is linked · Reason for the label: a wish about linking, with no effect on correctness or grading.
- **note** · general (integration) · Only the test-signal passage of item 3 combines prior topics in a new setting. Items 1 and 2 are separate, close variants of taught patterns · Reason for the label: this is a remark on the integration quality of a part exam, not a failure to reach exam level.
- **note** · general (scoring distribution) · The reverse constructions and parametrised parts (`spec-build`, `spec-inverse`, `piv-backward`, `piv-counter`) total 1.75 points and are not indispensable. A learner can omit all of them and still reach 13.25 of 15, above the pass mark of 12 · Reason for the label: this is a wish about point distribution. Those parts are routine and close to taught examples, so their low weight is consistent with their difficulty.
- **note** · item 3, instruction not to compute eigenvalues · The ban is prescribed and consistent with the rubric. The cubic has a rational root, so the direct route would be easy. A script that computes eigenvalues instead of using pivots is capped at 0.25 for the whole `piv-between` step, which is covered by the rule on prescribed methods · Reason for the label: the prescribed route is stated in the task and applied consistently by the rubric, so it is not a category C defect.
- **listed (F)** · item 3, counting "how many eigenvalues" · The convention of counting with multiplicity is not stated in the task. The rubric needs it for the maximum of 1 (the one eigenvalue in (0,1) must be simple). A careful learner counts with multiplicity automatically because the taught pivot rule does, and the task also demands a justification of the maximum · Reason for the label: no wrong result follows, since all eigenvalues of T are in fact simple and the taught rule already counts with multiplicity.
- **listed (E)** · scoring step `piv-between` · The sentence "Für beide Matrizen genügt jeweils eine gemeinsame Begründung" can be read as one shared justification for both matrices or one per matrix. The effect is at most 0.25 for the exclusion of 0 and of 2 · Reason for the label: the effect is at most 0.25, and a grader following either reading reaches a defensible result.

Overall level: comparable

Verdict: confirmed

## Addendum · 23 December 2026

After this reading, idea comics were added to all three goals of the block. The closing task, its model solution, its scoring and the lessons are unchanged. The reading is carried over to contentSha256 `sha256:836cbfa9701665fbf1b7413dca01f62126d6125eb42712d622c2faa65b217275`. The check is recorded in [u12-symmetric-acceptance-2026-12-23.md](u12-symmetric-acceptance-2026-12-23.md).
