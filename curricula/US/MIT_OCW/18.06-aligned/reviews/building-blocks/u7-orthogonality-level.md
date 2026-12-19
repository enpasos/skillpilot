# Level comparison · Orthogonale Vektoren und Unterräume

| | |
|---|---|
| Block | Orthogonale Vektoren und Unterräume (`073299b6-59a3-596e-83b0-338a771d4480`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:d3841fdb8baafb1f3de2313046be06722e8564ec3ece9729a875581d98d951bc` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

The task examines five skills. The block has no linked exam problems, and no exam problem asks for the formal statements the task proves, so I looked through all four exams for related problems.

| Skill | Closest exam problems |
|---|---|
| A. Orthogonality of vectors: dot-product test, Pythagoras, expansion of ‖u+w‖², unit vector, only the zero vector is orthogonal to everything (Task 1) | Quiz 3, Problem 1(c) and Final, Problem 5(a) use "perpendicular" as a dot-product test. Quiz 3, Problem 3(c) and Final, Problem 6(a) use normalisation. No problem examines Pythagoras, the expansion identity or the zero-vector argument. |
| B. Orthogonality of two subspaces via generators, dimension limits, intersection argument, non-orthogonal lines (Task 2) | None directly. Quiz 2, Problem 2(a) ("all vectors perpendicular to the error") touches it. Quiz 2, Problem 3(c) and Final, Problem 5(c) use it as a step. |
| C. The orthogonal pairs of the four subspaces: row-space and column-space arguments, solvability test, appending a row, general proof for any M (Task 3) | Quiz 2, Problem 2(a) (error ⟂ C(A)). Final, Problem 2(c) (reverse question: which b have Aᵀb = 0). Final, Problem 9(a),(b) (dim N(Aᵀ), nullspace). Quiz 1, Problem 4 (is b in C(A)). No exam asks for a proof of N(M) ⟂ C(Mᵀ). |
| D. Orthogonal complement: basis, dimension, (V⊥)⊥, unique splitting (Task 4) | Quiz 2, Problem 1(b) (nullspace of a rank-one projection as the plane perpendicular to a line, with basis). Final, Problem 5(c) (plane through a normal vector, eigenvectors). Quiz 3, Problem 1(c) (complement of u has dimension n−1). Quiz 2, Problem 3(c). Final, Problem 1(c) for the basis computation itself. |
| E. Reverse use: find c from orthogonality, decide a vector's membership in a space via its complement, decide which row may be appended | Final, Problem 2(c) is the closest. Quiz 1, Problem 4(b) and Quiz 2, Problem 3(c) solve the same kind of question by elimination or guessing instead. |

## 2. Demand

- **A.**
  - Computation is routine: a dot product, three squared lengths, a normalisation. The exams use these only as steps.
  - The expansion identity and the "why only 0" argument are justification. That is above anything asked in the exams on this topic.
  - The comparison with Quiz 3, Problem 1 is apt. That problem asks for short "show that" derivations from uᵀu = 1.
- **B.**
  - Computing the four products is routine.
  - The bilinearity argument, the dimension bound (2+3 > 4), the intersection vector and the counterexample lines are justification and transfer.
  - The exams never ask for any of these. At most they ask for recall, as in Quiz 2, Problem 2(a).
- **C.**
  - The B-specific checks are routine.
  - The row-space and column-space arguments, the general proof for any M, the "append a row" decision and the "no solution" argument are all justification, transfer or reverse questions.
  - The exams ask for the facts, not their proofs. Final, Problem 2(c) is the one reverse question, and it is computational.
- **D.**
  - The null-space basis of a 1×4 matrix is routine and slightly more than Quiz 2, Problem 1(b), which is rank one in R³.
  - It is easier than Final, Problem 1(c), a 3×4 matrix of rank 2.
  - The dimension formula, (V⊥)⊥ = V, uniqueness of the decomposition and the "dimension 3 ⇒ equals V⊥" argument are justification. They go beyond Quiz 3, Problem 1(c), which only states the dimension n−1.
- **E.**
  - The task gives x₁, x₂ and y and forbids elimination.
  - That turns every reverse step into a conceptual argument. It is a harder form than Final, Problem 2(c).

## 3. Steps and workload

- Task 1 has about 5 sub-requests and needs about 7 minutes.
- Task 2 has about 6 sub-requests and needs about 12 minutes.
- Task 3 has about 7 sub-requests, including a general proof, and needs about 17–20 minutes.
- Task 4 has about 6 sub-requests and needs about 13–15 minutes.
- The total is about 24 sub-requests, each with a written German justification, or roughly 50–55 minutes for a well-prepared student. I assume nearly all of the 24 are attempted.

For comparison, a full 100-point quiz is one hour. The mapped single problems are small. Quiz 2, Problem 1(b) is worth 10 points (about 6 minutes). Quiz 3, Problem 1 is worth 40 points (about 24 minutes) and has five parts. The task therefore asks for roughly a whole quiz hour, but on a single chapter. The conceptual density per minute is far above the exams. The routine arithmetic is lighter than in the exams, because nothing is eliminated from scratch. The learners' time budget is not given, so I cannot call the load unfair.

## 4. Judgement

- **A. Orthogonality of vectors:** comparable to above. The routine part is at exam level, and the justification parts (identity, zero vector) exceed it.
- **B. Orthogonal subspaces:** above. No exam examines it as a skill, and the task demands proofs and dimension arguments the exams only use as background.
- **C. Pairs of the four subspaces:** above. The exams ask for the facts, while the task asks for general proofs and reverse arguments without elimination.
- **D. Orthogonal complement:** comparable for the basis computation, above for the justification parts.
- **E. Reverse use:** above, because the task forces the argument through the complement and forbids the elimination route used in the exams.

Nothing is below the exam level, and the mathematics of the task and the model solution is correct. I recomputed all dot products, the null-space vectors, rank(B) = 2, the dependency r₃ = 3r₁ − r₂, p = r₁ + r₂, and (2,3,4,7) = −r₁ + 3r₂. The rubric points sum to 20.

## Findings

- **fix** · sub-dimension · The facts "orthogonal subspaces meet only in 0" and "dim U + dim U⊥ = n" are used without being established. The model solution asserts that the two bases together are independent. It also asserts that (V⊥)⊥ has dimension 4 − 3 and that v plus the three basis solutions are independent (comp-double, comp-split). The rubric asks for a justification of "only 0 in common" that the model solution never gives. Say whether these two facts may be quoted or must be shown.
- **fix** · comp-rowspace · The rubric accepts "C(Bᵀ) is the orthogonal complement of N(B)" as the reason why two checks suffice. The task so far only proved C(Bᵀ) ⊂ N(B)⊥, not equality. Sufficiency needs the count rank 2 = 4 − dim N(B). State whether the rubric requires that dimension argument or allows the bare equality as a taught fact.
- **fix** · general · The scoring puts little weight on reverse and transfer work, although the title names it. Items worth 0.25 or 0.5 points carry about 3.25 of the 20 points: sub-line, sub-dimension, sub-meet, sub-lines, perp-new-row, perp-solvable, comp-largest, comp-double, comp-split. Against the 3 points the pass mark allows to lose, a learner can skip almost all of them and still pass. Seven items worth 0.25 points are also hard to grade consistently. comp-basis, the most routine item, carries 4.5 points. Consider moving weight toward the reverse items.
- **note** · perp-pairs · The same general proof (N(M) ⟂ C(Mᵀ), N(Mᵀ) ⟂ C(M)) can earn credit three times: 1.25 in perp-row, 1.25 in perp-left and 2.0 in perp-pairs, up to 4.5 points. This is allowed explicitly, but it concentrates a quarter of the grade on one idea. Consider shifting some of these points to the reverse items.
- **note** · general · The workload is about 24 written sub-requests, roughly 50–55 minutes, close to a whole quiz hour for one chapter. The conceptual load per minute is above the exams. Check this against the actual time budget. If it is tight, cut Task 1 items (unit vector, Pythagoras) rather than the proofs.
- **note** · Task 4 · "Gib eine zu V orthogonale Ebene an, die von V⊥ verschieden ist" is trivially satisfied, since a plane and the 3-dimensional V⊥ differ by dimension. Consider asking for a plane orthogonal to V and for why it is not the whole complement. Alternatively, drop the clause.

Overall level: above

Verdict: confirmed
