# Scoring review · 12 December 2026

The table and detailed early and later readings below describe the **12 December edition**. In the first review on 13 December eight assessments received revised rubric weights after a second review separated independent performances within covered goals. All maxima, pass marks, assessment IDs and covered goal IDs remain the same. The revised U15 complex task also includes a second unitary matrix and its inverse. See the [current review with the old and new omission scores](reviews/assessment-omissions.md) and the [U15 scoring trials](unit-15-quality.md#current-scoring-and-independent-work--13-december-2026). The subsequent U1 review revised both closing assessments. The figures in this 12 December table retain their historical meaning. Stored results continue to describe the edition taken.

The course uses the general Product Owner rule of 24–25 November 2026 in [AGENTS.md](../../../../AGENTS.md): pass marks at most 85 percent, indispensable performances protected by weight, and a minor arithmetic, sign, unit, rounding or labeling slip with a visibly correct mathematical core costing at most half a point once, without follow-on deductions. The earlier whole-point slip trials in the unit quality cards remain historical records. This dated review governs current scoring of small errors. Their omission trials and method requirements continue to apply.

Each of the 36 assessments publishes the minor-slip rule in both its learner task and the first criterion of its grading rubric. The rubric criteria describe full credit and permit partial credit. Wording such as “does not earn the point” concerns a missing or conceptually wrong performance; it does not turn a small arithmetic slip into loss of a full point. A conceptual error that is explicitly stated and maintained loses the points of the affected performance. The assessment result supports fractions: `VerifiedExamPassIntegrationTest` records 7.5 points and `LearnerExamPassControllerTest` returns 8.5; maxima and pass marks need no schema change.

For grading, locate the origin of an error in the submitted work. For example, a correct normal-equation setup with one sign copied wrongly loses at most 0.5 points at its origin, and later correct calculations from that value keep their method credit. Treating projections onto nonorthogonal columns as independent projections is a conceptual error in the method. An omitted proof or checked counterexample is an omitted carrying performance, with the corresponding rubric deduction. A wrong answer without visible work does not by itself establish that its cause was a minor slip. The historical rows headed “Two slips” include underspecified or conceptual errors; their scores cannot all be changed mechanically by replacing a deduction of two with one.

The current arithmetic fixture is explicit: complete correct work, except two independent minor slips with the correct mathematical setup shown, costs at most one point altogether. A second fixture omits an entire least-weight carrying goal while completing every other goal. The table rechecks both fixtures; all 36 pass the first and fail the second. The weight column is the reviewed sum of the criteria for that carrying goal. U14 uses the final two-task division: transformation goals 9/11 points; compression and pseudoinverse goals 7/13 points. Its second assessment is `3781448c-9a53-5143-92fe-7d20005d204d`.

| Assessment short key | Maximum | Pass mark | Two independent minor slips | Least carrying weight | Whole goal omitted |
|---|---:|---:|---:|---:|---:|
| `u0-check` | 12 | 10 | 11 (pass) | 3 | 9 (fail) |
| `u1-closing-task` | 16 | 13 | 15 (pass) | 4 | 12 (fail) |
| `u1-closing-task-elimination` | 15 | 12 | 14 (pass) | 5 | 10 (fail) |
| `u2-closing-task-products` | 16 | 13 | 15 (pass) | 4 | 12 (fail) |
| `u2-closing-task-inverses` | 15 | 12 | 14 (pass) | 5 | 10 (fail) |
| `u3-closing-task-lu` | 16 | 13 | 15 (pass) | 4 | 12 (fail) |
| `u3-closing-task-permutations` | 16 | 13 | 15 (pass) | 4 | 12 (fail) |
| `u4-closing-task-subspaces` | 15 | 12 | 14 (pass) | 5 | 10 (fail) |
| `u4-closing-task-nullspace` | 12 | 10 | 11 (pass) | 6 | 6 (fail) |
| `u5-closing-task-special-solutions` | 15 | 12 | 14 (pass) | 5 | 10 (fail) |
| `u5-closing-task-complete-solution` | 13 | 11 | 12 (pass) | 6 | 7 (fail) |
| `u6-closing-task-independence` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `u6-closing-task-four-subspaces` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `u6b-closing-task-matrix-spaces` | 12 | 10 | 11 (pass) | 4 | 8 (fail) |
| `u6b-closing-task-graph` | 12 | 10 | 11 (pass) | 4 | 8 (fail) |
| `part-1-exam` | 20 | 17 | 19 (pass) | 6 | 14 (fail) |
| `u7-closing-task-orthogonality` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `u7-closing-task-projections` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `u8-closing-task-least-squares` | 17 | 14 | 16 (pass) | 5 | 12 (fail) |
| `u8-closing-task-gram-schmidt` | 15 | 12 | 14 (pass) | 5 | 10 (fail) |
| `u9-closing-task-properties` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `u9-closing-task-cofactors` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `u10-closing-task-eigenvalues` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `u10-closing-task-diagonalization` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `part-2-exam` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `u11-closing-task-differential-equations` | 20 | 17 | 19 (pass) | 5 | 15 (fail) |
| `u11-closing-task-markov` | 12 | 10 | 11 (pass) | 6 | 6 (fail) |
| `u12-closing-task-symmetric` | 15 | 12 | 14 (pass) | 5 | 10 (fail) |
| `u12-closing-task-positive-definite` | 20 | 17 | 19 (pass) | 7 | 13 (fail) |
| `u13-closing-task-similar` | 15 | 12 | 14 (pass) | 7 | 8 (fail) |
| `u13-closing-task-svd` | 15 | 12 | 14 (pass) | 7 | 8 (fail) |
| `u14-closing-task-transformations` | 20 | 17 | 19 (pass) | 9 | 11 (fail) |
| `u14-closing-task-compression-pseudoinverse` | 20 | 17 | 19 (pass) | 7 | 13 (fail) |
| `u15-closing-task-complex` | 20 | 17 | 19 (pass) | 6 | 14 (fail) |
| `u15-closing-task-fourier` | 20 | 17 | 19 (pass) | 6 | 14 (fail) |
| `part-3-exam` | 20 | 17 | 19 (pass) | 6 | 14 (fail) |

The table is an author-side scoring replay, not an observed learner trial or independent acceptance. Numeric task data, maximum points, pass marks and stored learner results are preserved.

The early-task audit read all 17 assessments from U1 through U7, including U6b and the Part I exam: 273 rubric criteria with 273 available points and 57 distinct covered understanding goals. German and English task/solution mathematics agree; the only original TeX difference is decimal-comma notation in the U3 operation counts. The Part I exam assesses its three integrating goals; the unit tasks retain their own coverage, including U6b graphs and matrix spaces.

Four additional rubric repairs were made in both languages:

- U3 accepts a consistent count of multiplication/subtraction pairs or of the two operations separately for both matrix elimination and each right-hand side. Doubling both estimates leaves the break-even count at 200 right-hand sides.
- U4 requires a second solution together with a reason that the solution set is not a subspace. The former final sentence could award the point for the second solution alone. Complete work without the reason now loses this performance point; it is not an arithmetic slip.
- U6b accepts rank-one matrices whose sum has rank zero as well as a sum of rank two. For a rank-one matrix $X$, $X$ and $-X$ are a valid pair, with zero as their sum. Complete work using this argument earns 12/12.
- U7 distinguishes the correctly stated projection formula from its derivation and evaluation. Omitting its derivation loses only `pmat-derive`; using another calculation route loses only `pmat-build`. Correct downstream work with $P$ and $I-P$ keeps its credit when the formula is stated. Either isolated omission leaves 19/20 in otherwise complete work. The historical trial with no projection formula still earns 15/20 and fails.

These repairs add no MIT task, numerical example or source claim. They clarify SkillPilot's own assessment contracts.

The later-task audit read all 18 assessments from U8 through U15, including the Part II and Part III exams: 324 rubric criteria with 329 available points. Tasks, complete solutions and grading conditions were inspected together. Independent exact arithmetic and symbolic recomputation with SymPy checked 109 matrix products, normal-equation solutions, characteristic polynomials, eigenvalue and singular-value decompositions, inverses, parameter formulas, Fourier products and determinant recursions. All passed. These computations establish the checked mathematical claims; they are not learner trials.

Four further precision repairs preserve the task data and scores:

- U8 calls the line-fitting errors signed vertical differences in the English rubric, matching the German text and the displayed negative values.
- U13 accepts the correct product $U\Sigma V$ when the chosen $V$ is symmetric, as it is in the worked answer. Then $V=V^{\mathsf T}$. A genuinely different right factor or unmatched columns still fails the factorization criterion.
- U14 states the squared-length divisor when calculating coefficients in an orthogonal basis. A dot product alone gives the coefficient only when its basis vector has unit length.
- U15 asks in English to multiply numerator and denominator by the denominator's conjugate when dividing complex numbers, matching the German task and both solutions.

The U14 coverage split is separate from grading tolerance: its first task checks linear transformations and matrices in bases, and its replacement second task checks compression and pseudoinverses. Either task previously credited the one bundled goal even though it did not test the other half. The new compression goal and the distinct coverage contracts remove that false credit. The retained original numerical tasks still exercise all four performances.

The early review also executed 115 exact SymPy assertions over the assessment numbers: unique and singular systems, parameter conditions, inverses, $LU$ factorization with and without row exchanges ($PA=LU$), row reduction, special and complete solutions, constructed column/null spaces, incidence ranks, spanning-tree rows, loop currents, normal equations and projection matrices. All passed. This checks the arithmetic and matrix identities alongside the reading of every task, solution and criterion; it does not simulate a coach or a learner.

An independent sanity check by the early-assessment reviewer covered the later reviewer's substantive edits in U8, U13, U14 and U15 and the coordinator's U0 grading note. The signed vertical errors of the prescribed line, the equivalent right factor when $V$ is symmetric, coefficient computation for orthogonal basis vectors of arbitrary nonzero length, and division of complex numbers using the denominator's conjugate are mathematically consistent. U0 carries the half-point rule in its task and first rubric criterion. This bounded AI cross-review found no blocking defect in those changes; it is not acceptance of unrelated course content or a learner trial.
