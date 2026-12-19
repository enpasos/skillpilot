# Level comparison · Lineare Abbildungen, ihre Matrizen und ein Basiswechsel

| | |
|---|---|
| Block | Lineare Abbildungen, ihre Matrizen und ein Basiswechsel (`e55e49e3-f9de-5fe1-8461-81012eaeb083`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:38361de4bcd1815cee831854b43d158c3a74a227a70b25d8de3bbd111bb2062c` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapping to the exams

The task examines five skills:

- **A. Deciding linearity.** This means a general justification for linear rules, a numeric counterexample for the others, and the closure/zero-vector reasons. No exam problem examines it. The nearest use as a step is the "test the requirements" argument in Final, Problem 8(b), and the "show directly / show that" derivations in Quiz 3, Problem 1(a) and (c).
- **B. A linear map from basis images.** This covers coordinates in a given basis, the full standard matrix, and the existence and uniqueness question when images of dependent vectors are prescribed.
  - Final, Problem 3(a)–(c) examines this in general form: images of n vectors determine A exactly when those vectors are independent, with A found from the two matrices.
  - Final, Problem 5(a)–(b) builds a matrix from the images of the unit vectors.
  - Quiz 2, Problem 1(a) (second remark in the solution) builds a matrix from the images of the unit vectors.
- **C. A map between matrix spaces in chosen bases.** This covers the matrix in input and output bases, applying it, a kernel basis in matrix form with the rank argument, and a composition as a product.
  - No exam problem examines it.
  - The kernel step matches the special-solution/nullspace-basis work in Quiz 1, Problem 2(a), Final, Problem 1(c) and Quiz 2, Problem 1(b).
  - A basis for a subspace of matrices appears in Final, Problem 8(c).
  - Final, Problem 3(a) is the only example of a product with an inverse basis matrix.
- **D. Change of basis in the plane.** This covers coordinates, B = W⁻¹AW, the two ways to get the image coordinates, the reason for equal trace and determinant, a diagonalizing basis, and the reverse direction.
  - Final, Problem 8(a) examines the similarity reasoning.
  - The eigenbasis and coordinate step appears in Final, Problem 4(b) and (c), Quiz 3, Problem 3(a)–(b), Final, Problem 5(c) and Quiz 3, Problem 1(c).
  - No exam problem asks for the matrix of a map in a non-standard basis, or the reverse conversion.
- **E. Converting coordinates between two bases.** No exam problem examines it directly. It is only a step in Final, Problem 4(b) (initial vector as an eigenvector combination).

The course links Final, Problem 3 and Final, Problem 8(b)/(c).
- Final, Problem 3 is a good match for skill B.
- Final, Problem 8(b)/(c) fits only loosely. It concerns a subspace of matrix space and a basis built by similarity, and touches skill C (basis of a matrix subspace) and a little of D.
- The better matches for D are Final, Problem 8(a), Final, Problem 4(b) and Quiz 3, Problem 3(a).

## 2. Demand

I checked every number in the model solution and rubric (images, coordinates, M, kernel, [2 7]M, B, eigenbasis, back-conversion, the Z⁻¹ conversion, and the 20-point total). All are correct.

- **A. Linearity.**
  - Transfer: five rules in different spaces, including a matrix-space map and the determinant.
  - Justification: a general argument for two rules, a computed counterexample for three, and a short explanation of why one counterexample suffices.
  - The arguments are one-liners. The exams demand more formal proof in Quiz 3, Problem 1 and Final, Problem 8(a)/(b), but the task is comparable in kind to the 8(b) closure test.
- **B. Map from basis images.**
  - Routine: the coordinates, T(2,7), and the 3×2 matrix via a 2×2 inverse.
  - Reverse question and justification: the dependent-vector consistency question, with the unique possible value and why it then exists.
  - Final, Problem 3 asks the symbolic version of "which condition on which vectors" (the images of independent vectors determine the map). The task applies it to a failing case, which is at least as demanding.
- **C. Matrix space.**
  - Transfer: coordinates in the E_ij basis and a non-standard output basis, with an arithmetic check.
  - The kernel needs a translation back to matrices and a rank argument, followed by a composition.
  - Conceptually this goes beyond what the exams ask: the only matrix-space problems are the subspace-test/basis problem Final, Problem 8(b)/(c) and the Quiz 3, Problem 1–2 proofs about matrix properties.
  - The arithmetic is light, since the rref is 2×4, smaller than the one in Quiz 1, Problem 2(a).
- **D. Basis change.**
  - Routine: B = W⁻¹AW, the eigen-decomposition with integer eigenvalues, and the reverse conversion.
  - Justification: why the invariants agree, and why AW = WB.
  - Reverse questions: the standard matrix from a basis matrix.
  - It is comparable to Final, Problem 8(a) and 4(b). It is below Quiz 3, Problem 3(a), which has complex eigenvalues.
- **E. Coordinate conversion.** This is a short routine chain through the standard basis, at the level of a step inside Final, Problem 4(b).

## 3. Steps and workload

I count about 40 solution steps:
- Part 1: about 13 steps (five decisions, coordinates, the value of T, the matrix with its inverse, and the F argument).
- Part 2: about 13 steps (four coordinate pairs, assembling M, applying it, the check, the rref, the kernel basis, the rank argument, and the product).
- Part 3: about 14 steps (coordinates, the two products for B, two image paths, the similarity reason, characteristic polynomial and eigenvectors, the diagonal matrix, the reverse matrix, and the double conversion).

I estimate 45–55 minutes for a well-prepared student, with no calculator.

For comparison:
- A whole 100-point quiz is about 25–30 steps in one hour.
- Quiz 2, Problem 1 (30 points, about 18 minutes pro rata) is about 8 steps.
- Final, Problem 3 (11 points) is about 5–6 steps.
- Pro rata, this task's 20 points are small relative to its time. The task is better compared with a whole quiz hour concentrated on one topic. At about 40 steps it is at the top of that range.

Two details keep the workload fair:
- The numbers are small and the integers are friendly.
- The rubric allows several routes.

The task states no time budget, so I cannot call the workload unfair.

## 4. Judgement

- **A. Linearity:** comparable. There is no direct exam problem, and the step-level demand is on a par with Final, Problem 8(b). The proof depth is at the lower end of what the exams ask.
- **B. Map from basis images:** comparable to above. It matches Final, Problem 3 and adds the dependent-vector case and a non-square target.
- **C. Matrix space:** comparable. It is conceptually broader than any exam item but computationally lighter. The exams contain no direct counterpart, and I judge it by the kernel/rref and matrix-basis steps.
- **D. Basis change:** comparable. The similarity justification matches Final, Problem 8(a), and the eigen-computation is lighter than Quiz 3, Problem 3.
- **E. Coordinate conversion:** comparable, as a step-level skill.

Overall, the task reaches the exam level without a clearly weak skill, and the workload is high but not clearly unfair.

## Findings
- **note** · general · The course links Final, Problem 3 (apt for the basis-image skill) and Final, Problem 8(b)/(c) (only a loose match: matrix-space subspace and basis). Final, Problem 8(a) (similar matrices), Final, Problem 5(a)–(b) (matrix from images) and Final, Problem 4(b) fit the basis-change skill better and could be added.
- **fix** · mat-similar · The rubric accepts only the "same characteristic polynomial" argument. A fair, taught alternative is det(W⁻¹AW) = det(A) via the product rule, together with the trace as the sum of the (identical) eigenvalues, and this is not named. List the accepted routes so that it does not lose the point.
- **note** · general · The workload is about 40 steps and 45–55 minutes, comparable to a full one-hour quiz on a single topic, and the 17/20 pass mark leaves little room. State the intended time budget so that fairness can be judged.
- **note** · lin-linear · The justification demand is lighter than the proof items in Quiz 3, Problem 1 and Final, Problem 8(a)/(b). To raise it, ask for a proof that the kernel of G is a subspace of the matrix space, or for a general derivation of why prescribed images of independent vectors determine the map.
- **note** · mat-compose · The task text does not name the intermediate basis of S. The rubric accepts standard coordinates as well as the z-basis, and both give the same row, but the statement should name the basis.

Overall level: comparable

Verdict: confirmed
