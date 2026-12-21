# Level comparison · Diagonalisierung, Potenzen und Differenzengleichungen

| | |
|---|---|
| Block | Diagonalisierung, Potenzen und Differenzengleichungen (`36768484-4bb8-5066-9e16-2763bfff1d22`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:8730e1f522f73be8950c719498e4e12873eed2c8f86838d53ba12f793f9196b2` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Independent level review: closing task "Diagonalisierung, Potenzen und Differenzengleichungen"

I checked the task, model solution and rubric against the four MIT papers and keys. All task numbers are consistent: t = −1, the double eigenvalue 4, the defective example, S and S⁻¹, the constructed matrix, A^k, the (1,2) entry of A⁵, the limit matrix, G, y_k, y₁₀ and y₁ = 3. The step weights sum to 20, and all five ceiling values in the indispensable-performance list are correct.

## 1. Skills and mapped exam problems

| Task item | Skill | Closest MIT comparators (subpart level) | Support |
|---|---|---|---|
| 1 (rotation, M_t, 4I, defective example) | Recognise the missing real eigenbasis, from a rotation or from AV > GV, and count eigenspace dimensions | Quiz 3, Problem 1(c): multiplicity count and "diagonalizable or not". Quiz 2, Problem 3(c)–(d): double eigenvalue with a two-dimensional eigenspace. Quiz 3, Problem 3(a) and Final, Problem 5(b): rotation-type matrices handled with complex eigenvalues. | **No exam item asks for a defective matrix (AV > GV) or constructs one.** The rotation part is only a step in the comparators. |
| 2 (S, Λ, check, other S, build from eigenpairs, decide) | Diagonalise, reconstruct from eigendata, decide diagonalizability | Quiz 3, Problem 3(a) and Final, Problem 4(b): eigenpairs and expansion. Quiz 3, Problem 1(c): diagonalizability argument. Final, Problem 3(a): reconstruct a matrix from its action on a basis. Final, Problem 8(b)–(c): matrices diagonalized by a fixed S. | Direct for eigenpairs and reconstruction. Partial for diagonalizability. |
| 3 (eigendata of A³ and A⁻¹, A^k, entry, scaling, limit) | Powers via SΛᵏS⁻¹, the criterion for Aᵏ → 0, and the limit matrix | Final, Problem 4(a): limit of powers via the eigenvalue-1 eigenvector. Final, Problem 8(a): the criterion for Aᵏ → 0. Final, Problem 5(b): power identity and spectrum. | **No exam asks for a closed form of A^k or a single entry of a power.** Judged through steps only. |
| 4 (recursion, G, expansion, y_k, y₁₀, growth, backward) | Difference equation by eigen-expansion, recursion to system, dominant mode, single-mode start | Quiz 3, Problem 3(a)–(b) and Final, Problem 4(b): expansion in eigenvectors and the solution (differential, not difference, equation). Final, Problem 4(c): starts that give a single-mode solution. | **No exam has a difference equation, a recursion-to-system conversion or a growth-factor question.** The backward question matches Final 4(c). |

**Checks of the course's own links.**
- Quiz 3, Problem 1(b)–(d) is only partly relevant. 1(c) bears on multiplicity and diagonalizability. 1(b) is trivial. 1(d), trace versus eigenvalue sum, is prior knowledge.
- Final, Problem 5(b) is relevant only for "eigenvalues of a power". The 3D rotation always has a real axis, so it does not examine "no real eigenvector".
- Final, Problem 8(b)–(c) concerns the subspace structure of matrices SΛS⁻¹. The task never examines this, and the block's learning texts do not teach it. The link is loose.
- Other relevant problems: Quiz 2, Problem 3(c)–(d); Final, Problem 4(a) and 4(c); Final, Problem 5(c) and 6(a), for double eigenvalues with enough eigenvectors.

## 2. Demand type and comparison

| SkillPilot item | MIT subpart | Common operation | Differences (help, reasoning, transfer, scale) |
|---|---|---|---|
| 1: rotation without real eigenvector | Quiz 3, Problem 3(a); Final, Problem 5(b) | Rotation-type matrix versus eigenvectors | The task needs only a decision plus the characteristic polynomial. The exams compute complex eigenpairs or the spectrum. The course defers complex numbers, so the task is easier here. |
| 1: M_t, AV/GV, all eigenvectors | Quiz 3, Problem 1(c); Quiz 2, Problem 3(c) | Multiplicity and eigenspace dimension | The task works on a concrete parametrised 2×2 with an unknown t found first, then the eigenline. Quiz 3 1(c) argues in general n but with a given structure. The task is comparable, and it is the only place where AV ≠ GV is examined. |
| 1: 4I unique, non-triangular defective example, comparison | No exam counterpart | Reverse questions and construction | Beyond anything in the papers, though short. |
| 2: S, Λ, check without S⁻¹, other S | Quiz 3, Problem 3(a); Final, Problem 4(b) | Eigenpairs of a 2×2, assignment | The exams use the pairs as a step. The task examines the S-Λ pairing explicitly, which is routine but explicit. |
| 2: build from eigenpairs | Final, Problem 3(a) | A from images of a basis | Final 3(a) is symbolic (A from V and B). The task needs the numeric product SΛS⁻¹. Comparable. |
| 2: two decisions | Quiz 3, Problem 1(c) | Count eigenvectors | The task works on two concrete 2×2 matrices. Quiz 3 1(c) argues for general n. The task is somewhat below on generality. |
| 3: A^k, entry of A⁵ | Final, Problem 4(a), 8(a) (steps only) | SΛᵏS⁻¹ | A routine product with an inverse and symbolic powers. No exam asks for the closed form. |
| 3: |c| < 1/3, boundary, limit matrix | Final, Problem 8(a), 4(a) | Eigenvalue criterion for Aᵏ → 0 and the limit | The task gives the full limit matrix. Final 4(a) asks only a limit vector. Final 8(a) is a proof about similarity, which the task does not touch. Comparable to above. |
| 4: system, expansion, y_k, y₁₀ | Quiz 3, Problem 3(a)–(b); Final, Problem 4(b) | Expand the start in eigenvectors, then solve | Fractional expansion coefficients; exact y₁₀ as a power expression. Comparable, with an extra recursion-to-system step that no exam has. |
| 4: growth, backward y₁ | Final, Problem 4(c) | Single-mode start | Final 4(c) asks the characterisation; the task asks for a numeric value and the uniqueness reason. Comparable. |

## 3. Steps and workload

The task has about 45–55 elementary steps by my count. Estimates below are for a well-prepared learner with no time limit.

| Block | Minutes (range) |
|---|---|
| Task 1: rotation and polynomial 3–5, M_t and AV 3–5, eigenvectors and GV 2–4, 4I uniqueness 2–4, defective example 4–8, comparison 2–4 | 16–30 |
| Task 2: diagonalise 5–8, check 2–4, other S 1–2, build matrix 5–9, two decisions 4–7 | 17–30 |
| Task 3: eigendata 3–5, A^k 8–14, entry 2–4, c-range 3–5, boundary and limit 5–9 | 21–37 |
| Task 4: system 2–3, eigen and expansion 5–8, y_k 3–5, y₁₀ 2–4, growth 2–4, backward 4–7 | 18–31 |
| **Total** | **72–128** |

MIT comparators, using proportional estimates only. Parts have no separate time allocation.
- **Quiz 3, Problem 1(a)–(d):** 40 points, about 24 minutes for the whole problem.
- **Quiz 3, Problem 3(a)–(c):** 30 points, about 18 minutes for the whole problem.
- **Quiz 2, Problem 3(a)–(d):** 40 points on the paper, about 24 minutes (the key shows 33 for the problem).
- **Final, Problems 3, 4, 5 and 8:** 11 points each, about 19.8 minutes per whole problem.

Whole quiz papers are 60 minutes, so the task is about 1.2–2.1 quiz papers of work on one narrow block. Against the final it is about 3.6–6.5 problem-equivalents. The step-level difficulty is the same as in the exams. The extra length comes from the number of requested items. The learner's available time is unknown and the task states none, so I cannot call this unfair.

## 4. Judgement per skill

| Skill | Judgement | Why |
|---|---|---|
| Missing real eigenbasis | Comparable (above for the defective example, below for the rotation) | Defective matrices and their construction are examined nowhere in the exams, so the task asks more. The rotation case is only decided, not computed. |
| Diagonalise, reconstruct, decide | Comparable | Numeric 2×2 routine matches Quiz 3 3(a), Final 4(b) and Final 3(a). There is no general-n or structural reasoning as in Quiz 3 1(c) and Final 8(b)–(c). |
| Powers and limits | Comparable to above | The explicit A^k and the limit matrix go beyond the exam use. There is no similarity-invariance proof as in Final 8(a). |
| Difference equations | Comparable | The operation equals Quiz 3 3(b) and Final 4(b). The backward question matches Final 4(c). The recursion step and the growth factor have no exam analogue, so they are judged by constituents only. |

## 5. Connecting block: integration and novelty

The task integrates the block's four goals in order and uses prior knowledge (characteristic equation, trace and determinant, nullspaces, 2×2 inverse, Gauss–Jordan).

**Direct evidence of unfamiliar situations:**
- The learning texts contain near-identical worked patterns. Examples: a double eigenvalue with an eigenline, a swap of eigenvalues, A^k with 3ᵏ and 2ᵏ and the limit of (1/3)A, a rotation matrix with a rational cosine, a recursion with a vanishing mode, and the corresponding start value.
- The task mostly changes numbers. New items are the defective non-triangular example, the uniqueness argument for 4I, the c-scaling with limit matrix, and the "only one y₁" argument.
- It is scaffolded step by step, but so are the MIT parts.
- It has no verbal modelling (as in Final 4(a)), no geometric setting (Final 5) and no abstract n×n reasoning (Quiz 3 1(c), Final 8).

**Inferred, not evidenced by an exam item:** the benchmark for recursion conversion, closed-form A^k and defective construction rests on the exams' step-level use. Confirmation of level for these skills is therefore inferred, not shown by a direct exam problem.

## Findings

- **note** · general · The estimated working time is 72–128 minutes (about 45–55 steps), i.e. 1.2–2.1 quiz papers or about 3.6–6.5 final-problem-equivalents, for one block with no stated time limit and a pass mark of 17 of 20; step-level difficulty matches the exams, so the length comes from the number of items and fairness depends on an unknown learner time budget · Reason for the label: no stated time limit and no known learner budget, so "clearly unfair" cannot be established; it is a wish about scale.
- **note** · general · The pass mark of 17 can be reached while omitting every reverse or constructive item (4I uniqueness 0.25, defective example 0.5, matrix from eigenpairs 0.5, backward y₁ 0.5, total 1.75; the maximum without them is 18.25), although Final 3(a), 4(c) and 8(c) examine reverse operations · Reason for the label: this is a distribution-of-points wish; every constructive item does carry points, so no asked result is unpaid.
- **note** · general · The task is largely a numeric re-parametrisation of the worked examples in the learning texts and contains no verbal modelling, geometry or general-n reasoning, whereas Quiz 3 Problem 1(c), Final Problem 4(a) and Final Problem 8 ask for these; the exams' routine parts are equally close to lecture patterns, so this limits the transfer evidence rather than showing a deficit · Reason for the label: it concerns emphasis and novelty, not a skill clearly below the exam level.
- **note** · general · The course's links are only partial: Quiz 3 Problem 1(b)–(d) supports only 1(c) for the block, Final Problem 5(b) supports only the "eigenvalues of a power" idea (a 3D rotation always has a real axis), and Final Problem 8(b)–(c) concerns subspace structure that neither the learning texts nor the task examine · Reason for the label: a documentation limitation of the mapping; the task's examined skills are unaffected.
- **note** · general · No exam problem examines defective eigenspaces, explicit powers A^k, recursion-to-system conversion or growth factors, so these four are judged only by their use as steps in Quiz 3 Problem 3, Final Problem 4 and Final Problem 8 · Reason for the label: this is a stated limitation of the evidence, and the task's demand is at or above the step-level use, so no deficiency is shown.
- **note** · task item 1 (rotation) · The task only asks the learner to decide that a rotation has no real eigenvector, while Quiz 3 Problem 3(a) and Final Problem 5(b) compute complex eigenvalues of rotation-type matrices; the course defers complex numbers, so this is below the exam level only for a skill the block does not teach · Reason for the label: the difference is a scope decision of the course, not a skill the task claims to examine at exam level.
- **note** · steps `rep-geometric`, `diag-check`, `pow-formula`/`pow-entry`/`pow-steady`, `de-formula` · The large gated steps make independent correct work forfeit points when a companion piece is missing (e.g. a correct eigenspace and GV for the parametrised matrix, worth 2.0 points, collapses to 0.25 if the rotation cause is absent), and weights are uneven (computing S⁻¹ 1.5 points versus 0.5 for the whole constructed matrix in `diag-build`); the rules are stated explicitly and consistently with the ceilings 16–16.75 · Reason for the label: it is a point-distribution wish; a grader following the text reaches the intended result.
- **listed (E)** · step `diag-check` · It is unclear whether a learner who only derives the eigenvectors from the two nullspaces, with no separate verification, earns the 3.5 points, since the text both accepts the "über die beiden Nullräume" route and gives 0 for eigenvalues and independent columns alone · Reason for the label: the explicit mention of the nullspace route lets a careful grader credit the normal derivation, so no wrong result is forced, although the swing between 3.5 and 0.25 is large.
- **listed (E)** · task item 3, last two sentences · "Für das positive c am Rand" is not defined in the task text and depends on the learner having found the critical value from the previous question · Reason for the label: the only positive boundary of the preceding answer is c = 1/3, so a careful learner and grader read it the same way.
- **note** · MIT Final Problem 4(b) key · I found a sign inconsistency in the key's final printed combination for 4(b), by checking its stated eigenstructure and start vector myself; the demand of the problem is unaffected · Reason for the label: it is a defect of the MIT key and not of the task.

Overall level: comparable

Verdict: confirmed

