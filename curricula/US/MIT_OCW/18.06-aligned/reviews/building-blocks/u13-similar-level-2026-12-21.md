# Level comparison · Ähnliche Matrizen und jordansche Normalform

| | |
|---|---|
| Block | Ähnliche Matrizen und jordansche Normalform (`37a275b6-7e31-5396-9e53-fe45ab88edc7`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:3a80203585c7500668bd157f99342602b3ccec81735f9ffc2c912de03387bcb4` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Level review: closing task of block 31, "Ähnliche Matrizen und jordansche Normalform"

I checked the task's mathematics myself. The model solution holds up: the constructed M, the Jordan data of K_s and L_t, the solution family for G, and the 15-point arithmetic of the scoring steps.

## 1. Skills and mapped exam problems

| # | Skill examined | Task item | Closest exam problems | Direct item? |
|---|---|---|---|---|
| S1 | Connect two similar matrices by a concrete invertible M, verified without an inverse. This uses eigenbases. | 1 (first part) | Final 3(a) (matrix from images of basis vectors, uniqueness condition, formula via V and B). Final 8(c) (S D S⁻¹ built from a diagonal basis). Quiz 3 3(a) (eigenpairs). | No exam item constructs a connecting matrix. Only the constituents are examined. |
| S2 | Transfer eigenvalues and eigenvectors along M⁻¹ without computing the product. | 1 (W part) | Final 8(a) (similarity and eigenvalues). Quiz 3 2(b) (similar matrix, same spectrum). | Partial. Neither asks for eigenvector transfer. |
| S3 | Decide similarity from invariants. Find the parameter values for which a family is similar. Justify. | 1 (T₁, T₂, C_c), 2 (K_r~K_s) | Final 8(a). Quiz 3 2(b). | Partial. Both use the eigenvalue consequence, not a decision problem. |
| S4 | Eigenspace dimensions, algebraic multiplicities and Jordan form of 3×3 families with a parameter. | 2 | Constituents only: Quiz 3 1(c) (diagonalizability by counting eigenvectors). Quiz 2 3(c),(d) and Final 5(c) (repeated eigenvalue with its eigenspace). Final 7(c) (parameter-dependent determinant). Final 1(c) and Quiz 1 2(a) (nullspace bases). | **No.** No exam examines Jordan form or non-diagonalizable matrices. |
| S5 | All change-of-basis matrices M with M⁻¹GM=J. Derive AM=MB. Subspace question with basis. | 3 (first two parts) | Final 8(b),(c) (subspace test, basis of a matrix subspace). Final 3(a) (uniqueness condition). Quiz 1 2(a) (solution set described by a basis). | Partial. Final 8(b),(c) is the course-linked item. |
| S6 | Construct a matrix with a prescribed Jordan form and no zero entry. | 3 (last part) | Final 3(a),(c) (A from V and B). Final 5(b) (constructing a matrix from its action). | No. Final 3 is the nearest reverse construction. |

The course links only Final 8(a),(b),(c). Those fit S3 (partly), S5 and S2 loosely. They do not touch Jordan form (S4, S6, and half of S5). No further exam problem examines Jordan form. For S4 I therefore judge the level from how the exams use its constituent steps.

## 2. Demand per skill, compared with the exam problems

| Skill | Task item | Exam subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|---|
| S1 | 1, M | Final 3(a) | Matrix identity AV=B from columns, then solve for the unknown matrix | The task has no prescribed formula. The learner chooses the direction and builds both eigenbases for two different matrices. A product check without an inverse is required. The exam item gives the structure and asks for the formula. The task is routine plus transfer, with a short justification. It is larger in scale and less guided. |
| S2 | 1, W part | Final 8(a) | Use similarity to carry spectral data | The exam item is an abstract proof. The task is concrete: carry vectors via the transfer rule and do not compute the product. The reasoning is lighter, but two vector transfers are required. Comparable. |
| S3 | 1, T₁/T₂/C_c; 2, K_r~K_s | Final 8(a); Quiz 3 2(b) | Same eigenvalues for similar matrices | The task adds a reverse question (find c) and the converse (equal distinct eigenvalues give similarity). The exams use only the forward consequence. Above on reverse and justification. |
| S4 | 2, K_s and L_t | Quiz 3 1(c); Quiz 2 3(c),(d); Final 7(c) | Count eigenvectors against multiplicity. Handle a parameter in a determinant. | The task needs a symbolic 3×3 characteristic polynomial with an intermediate step. It needs rank casework in s for three cases. It needs a second family with its own casework. The exam eigen-problems have structure or a given eigenvalue. The exams do not do symbolic rank casework on eigenspaces. Above. |
| S5 | 3, all M_G and subspace | Final 8(b),(c) | Subspace test, basis of a matrix subspace | Final 8(c) gives the structure: conjugate a diagonal basis. The task must solve a linear matrix equation, parametrize all solutions, show which are invertible, and show closure for arbitrary A, B including singular solutions. The task has more steps and more reasoning. Above or at least comparable. |
| S6 | 3, build | Final 3(a),(c) | Product S J S⁻¹ with a 2×2 inverse | The task sets a constraint (no zero entry) and asks for a justification. Routine. Comparable. |

## 3. Steps and workload

The task has about 28 separate derivations (my count, approximate).

| Item | Content | Estimated range for a well-prepared learner |
|---|---|---|
| 1 | Eigenpairs of P and R, 4–7 min. M, invertibility and check, 6–10. W transfer, 4–7. T₁, T₂ and C_c with justification, 6–10. | 20–34 min |
| 2 | Symbolic characteristic polynomial of K_s, 10–20. Kernels for three cases with bases, 8–14. Similarity decisions, 2–4. L_t polynomial, eigenspace and Jordan form, 8–14. | 28–52 min |
| 3 | J of G, 3–5. General chain, family, example and check, 10–16. AM=MB, subspace proof and basis, 8–14. Construction and justification, 5–8. | 26–43 min |
| Sum | | **74–129 min** (uncertain, including writing) |

The MIT comparators use the real granularity of each paper.

- **Quiz conditions.** Each quiz is 100 points in 60 min, without calculator or notes.
- **Final conditions.** The final is 100 points in 180 min.
- **Final 8.** A whole problem of 11 points, about 19.8 min proportionally. Parts are not marked separately.
- **Final 3.** 11 points, about 19.8 min.
- **Quiz 3, Problem 1(a)–(d).** A group of 40 points, about 24 min.
- **Quiz 2, Problem 3(a)–(d).** A group of 40 points, about 24 min.
- **Quiz 3, Problem 3(a)–(c).** A group of 30 points, about 18 min.

The task estimate is about 1.2–2.2 times a whole quiz and about 41–72 % of the final. That equals roughly four to six and a half final problems of workload on one topic. No time limit is stated for the task, and the MIT conditions say nothing about SkillPilot. The two point scales are different, so I do not convert them. All three major performances are indispensable, and each omission caps a script at 11.75 of 15. A passing script therefore needs close to the full workload.

## 4. Judgement

| Skill | Judgement | Why |
|---|---|---|
| S1 | Above | The exams only apply AV=B. Here the learner chooses the direction, builds two eigenbases and verifies without an inverse. |
| S2 | Comparable | Concrete transfer, versus the exam's abstract statement. |
| S3 | Above | A reverse parameter question and the converse are added. The exams only use the forward consequence. |
| S4 | Above, by inference | No exam examines Jordan form. At the level where the exams use eigenspace counting, the task demands symbolic casework, a symbolic polynomial and two families. |
| S5 | Above | It needs more reasoning than Final 8(b),(c), and the task solves for the solution set instead of using given structure. |
| S6 | Comparable | A reverse construction at the level of Final 3(a),(c). |

No skill is below the exam level.

## 5. Connecting block check

The block genuinely integrates earlier topics in unfamiliar problems:
- eigenvalues, eigenvectors and diagonalization;
- nullspaces, ranks and kernel dimensions;
- determinants with a parameter;
- matrix subspaces;
- products and inverses.

The teaching texts give a parameter-free 3×3 Jordan example (K, rank 1) and 2×2 chains, plus a 2×2 "all possible M" computation for a diagonal pair. They contain no parameter family and no general intertwiner subspace. The task differs by adding:
- parameter families with rank casework;
- the Jordan case of "all M";
- the subspace statement for arbitrary A, B.

Evidence status:
- **Direct exam evidence.** Final 8(a),(b),(c) for similarity and matrix subspaces. Final 3(a),(c) for building a matrix from basis images.
- **Inferred benchmarks.** All of S4, and the Jordan-specific parts of S5 and S6.

For S4 I therefore withhold a direct-item confirmation. The "above" judgement rests on the constituent steps only.

## Findings

- **listed (E)** · step `jor-blocks` · The alternative route accepts the claim "expansion gives 125 for all s" without any shown work. The direct route requires a checkable intermediate step. The task text also says to show the work, and it says a bare statement of the polynomial is not enough. · Reason for the label: the claim is true for every s, and the rubric states the exception explicitly. A grader will not reach a wrong result, but the heaviest symbolic step can be skipped by assertion, which lowers the demand there.
- **note** · step `jor-similar` · The decisions for the three pairs are asked explicitly, yet a script that decides only those pairs, even with reasons, gets 0. The main question, similarity for all r and s, carries only 0.25 of 15. · Reason for the label: this concerns the distribution of points. The pair decisions follow from the general criterion, so the main result is not unscored.
- **note** · step `jor-diag` and `jor-block-t` (task item 2, L_t) · The task asks for the algebraic multiplicities of every matrix, but no step scores the characteristic polynomial of L_t. It is used only implicitly by `jor-diag`. · Reason for the label: a script cannot justify its diagonalizability decision without it, so nothing is lost. This is a wish about explicit scoring.
- **note** · general · Workload is high. The estimate is 74–129 min, with no stated time limit, and a pass requires all three major performances. · Reason for the label: it is heavy relative to a whole 60-minute quiz. It is not clearly unfair for one block's closing task without a time limit, and the time estimate itself is uncertain.
- **note** · general · No exam problem examines Jordan form, non-diagonalizable matrices or eigenvector-chain construction. The comparison for these skills (S4, S6, the Jordan part of S5) uses only constituent steps. The links to Final 8(a),(b),(c) cover similarity and matrix subspaces, not Jordan form. · Reason for the label: this is a limit of the comparison and not an error in the task.
- **note** · general · The task never asks for an abstract proof about arbitrary similar matrices of the kind in Final 8(a). Similarity invariants are applied concretely or cited. · Reason for the label: this slightly narrows S3 and S2 toward concrete use. Other demands more than offset it.

Overall level: above

Verdict: confirmed

## Addendum · 23 December 2026

After this reading, idea comics were added to both goals of the block. The closing task, its model solution, its scoring and the lessons are unchanged. The reading is carried over to contentSha256 `sha256:0ae6f7873a358d44ca1e327479bd30e168baf1685d4840450c2f1029dc0ac9a3`. The check is recorded in [u13-similar-acceptance-2026-12-23.md](u13-similar-acceptance-2026-12-23.md).
