# Level comparison · Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen

| | |
|---|---|
| Block | Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen (`b2960393-9679-56e7-8803-3d3056010a51`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:4d116c3ef9c293761990325ef89d2bcd9d22875f7de0f609b82d32975f081119` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapped exam problems

The course links no exam problems to this block. Looking through all four exams, I map as follows.

| Skill in the task | Closest exam problems |
|---|---|
| A. Symmetric matrices: real eigenvalues, orthogonality of eigenvectors for different eigenvalues, reverse questions (finding k, a third eigenvector, a basis of a double eigenspace), merging this into an orthonormal eigenbasis of a 2×2 matrix | Quiz 2, Problem 3(c) and 3(d) (orthogonal eigenvectors for a double eigenvalue, third eigenvalue and eigenvector). Quiz 3, Problem 1(b)–(c) (eigenvectors and eigenvalues of a symmetric reflection-type matrix, repeated eigenvalue, diagonalizability). Final, Problem 5(c) (eigenvalues and eigenvectors of a plane projection). Final, Problem 6(a) (orthonormal eigenvectors of symmetric matrices). |
| B. Spectral form QΛQᵀ, its sum-of-projections form, projectors from concrete data, inverse from projectors, building a symmetric matrix from prescribed eigen-directions | Quiz 2, Problem 1(a)–(c) and Quiz 2, Problem 2(c) (projections onto a line and a plane). Quiz 3, Problem 1 (a matrix built from a unit vector). Quiz 3, Problem 3(c) and Final, Problem 6(a) (orthonormal eigen-decompositions). |
| C. Counting eigenvalue signs from pivots, using a shift, boundary cases, the symmetry requirement | Only as a step: Quiz 3, Problem 2(c) (pivot test for semidefiniteness) and Quiz 3, Problem 2(a)–(b) (positive-definiteness tests). Final, Problem 6(c) (positive definiteness). Final, Problem 1(a) (3×3 elimination, routine). |

No exam problem asks for the following:
- a general proof that a symmetric matrix has real eigenvalues or orthogonal eigenvectors;
- writing a matrix as a sum of eigenvalue-weighted projectors;
- an inverse built from projectors;
- counting eigenvalues in an interval via a shifted pivot computation;
- a nonsymmetric counterexample to the pivot rule.

For skills B (the projector form) and C, I therefore judge by the level at which the exams use them as steps inside other problems.

## 2. Demand

**A. Symmetric matrices.**
- Routine: the discriminant for the 2×2 case, k from orthogonality, a vector perpendicular to two given ones, and an orthogonal pair in a plane.
- Reverse questions: all of these are reverse questions, and they match Quiz 2, Problem 3(c)–(d) and Quiz 3, Problem 1(c).
- Justification: the two short proofs (real eigenvalues for 2×2 via completing the square, orthogonality via xᵀAy) go beyond the exams. The exams ask for justification only for specific matrices.
- Transfer: the closing synthesis (orthonormal eigenbasis in both cases) is a mild transfer step.

**B. Spectral form.**
- Routine: finding the eigenvalues and eigenvectors of S is at the level of Final, Problem 6(a). The normalisation by √29 is slightly heavier than the exam numbers, but fair.
- Projectors: the projector formula qqᵀ is routine, as in Quiz 2, Problem 1(a) and 2(c).
- Derivation via outer products: this is a short justification the exams do not ask for.
- Inverse from P₁ and P₂: this is a transfer the exams do not ask for.
- Construction from prescribed actions: this is a reverse question. It is comparable to Quiz 2, Problem 3(c)–(d) and Quiz 3, Problem 1, but more open.

**C. Pivot signs.**
- Routine: two 3×3 eliminations and one with a parameter. This is comparable to Final, Problem 1(a) and Quiz 3, Problem 2(c).
- Transfer: the shift by 2I, the interval count and the boundary values are new situations the exams do not test.
- Justification: "why does the rule hold for both matrices" and the symmetry hypothesis go beyond the exams.
- Reverse and counterexample: constructing a nonsymmetric matrix with prescribed pivots and eigenvalue signs is a reverse question with a free search. The exams do not ask for it.

## 3. Steps and workload

Estimates for a well-prepared student:

| Item | Solution steps | Estimated time |
|---|---|---|
| Item 1 | about 9 sub-answers, including 2 short proofs and a synthesis | 20–25 min |
| Item 2 | about 7 sub-answers (eigenpairs, normalisation, derivation, 2 projectors with 2 checks, inverse, construction) | 25–30 min |
| Item 3 | about 7 sub-answers (2 eliminations, comparison and boundary values, rule justification, parametric elimination, counterexample with check) | 25–30 min |
| Total | | roughly 70–85 min |

The task carries 15 points. Pro rata (100 points per 60 minutes) that is about 9 minutes. The task's content is comparable to, or larger than, a whole quiz hour, and it is graded with a pass mark of 80%.

For comparison, Quiz 3, Problem 1 (40 points, about 24 min) covers about as much as Item 1. Quiz 2, Problem 1 (30 points, about 18 min) covers about half of Item 2's routine content. Item 3 has no exam counterpart.

For a capstone with no stated time limit this is demanding but not clearly unfair, since each part is short.

## 4. Judgement

- **A. Symmetric matrices:** comparable to above. The computations match Quiz 2, Problem 3(c)–(d) and Quiz 3, Problem 1(c). The two general proofs and the synthesis exceed what the exams demand.
- **B. Spectral form and projectors:** above. The routine parts are at exam level, but the derivation, the inverse from projectors and the open construction are transfer and justification that no exam asks for.
- **C. Pivot signs:** above. The pivot computations are routine, but the shifted count, the boundary analysis, the rule justification and the counterexample have no exam counterpart.

## Findings

- **fix** · general · Workload of about 70–85 min for 15 points exceeds one quiz hour. This is acceptable only if the learner has well over an hour. State the intended time, or trim one sub-question, for example the closing synthesis in Item 1 or the inverse in Item 2.
- **fix** · scoring step `sym-perp` · The rubric asks to show real eigenvalues "im allgemeinen Fall", but the task only asks for the 2×2 case. It is unclear whether an n×n proof is expected. It also re-scores the real-eigenvalue result already scored in `sym-real`, so the 3.75 points are partly a double count. Specify that the 2×2 proofs suffice and separate what is new.
- **fix** · scoring step `sym-repeat` · Explaining why the whole normal plane is the eigenspace for 7 needs the spectral theorem or diagonalizability for 3×3. The task proves only orthogonality for distinct eigenvalues and the 2×2 case. The rubric should state that citing the spectral theorem is accepted and what counts as sufficient.
- **fix** · scoring step `piv-between` · "Begründe, warum die Regel gilt" does not say whether symmetry plus an elimination without row exchange suffices, or whether a congruence argument (Sylvester's law of inertia) is required. The rubric and model solution give only the symmetry argument. State the expected depth and the hypotheses of the rule, including no row exchange.
- **fix** · general (point weights) · The weights are very uneven. Three synthesis items carry 3.75, 3.75 and 3.5 points. Routine and reverse computations (k, third eigenvector, inverse, construction, parametric c, counterexample) carry 0.25–0.5 each, although comparable exam parts weigh about 10 of 100 points. With a pass mark of 80%, a student can lose most of the demanding reverse questions yet still pass, or fail through the explanation items. Rebalance toward the independent computations and constructions.
- **fix** · scoring step `piv-counter` · The counterexample construction (a search for entries, a check of pivots, a real-root check, naming the violated hypothesis) is worth only 0.25 points. This is out of proportion to its demand.
- **note** · general (error clause) · The deduction rule mentions unit and rounding errors that do not occur here. A 0.5-point deduction can also exceed the 0.25-point items it hits. Clarify that the cap is per item.
- **note** · scoring step `sym-real` · The general grading rules are attached to this 0.5-point item, which hides them. Move them to a separate general line.
- **note** · task Item 3 · To raise demand further without raising workload, the learner could be asked to count the eigenvalues in an interval with one more shift. This is optional, since the demand is already above the exam level.

Overall level: above

Verdict: confirmed
