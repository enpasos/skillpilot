# Level comparison · Orthogonale Vektoren und Unterräume

| | |
|---|---|
| Block | Orthogonale Vektoren und Unterräume (`073299b6-59a3-596e-83b0-338a771d4480`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:9c480eb80484315dcbda05b65c4cd34a3e211af332c555eaf956f4cd8b6304d6` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Independent level review: closing task "Orthogonale Vektoren und Unterräume" (block 17)

## 1. Skills and mapping to exam problems

No exam problem examines these skills as a stand-alone item. Orthogonality (chapter 4.1) falls in Quiz 2's range. The closest links are therefore step-level, and the course names none. I found the following by checking all four papers.

| Task skill | Closest MIT items (exam and number only) | Kind of link |
|---|---|---|
| A. Orthogonality of two vectors by dot product, a parameter condition, the length relation (Pythagoras, mixed term), unit vector, zero vector as the only vector orthogonal to everything (Task 1) | Quiz 2, 3(c): produce an orthogonal pair. Final, 5(a): verify that a difference vector is orthogonal to an axis vector. Final, 6(a)/6(b): orthonormal eigenbases, normalising a vector. Quiz 3, 1(a)/1(c): algebra with a unit vector and a perpendicular vector | Step inside larger problems. No direct item. |
| B. Orthogonality of two subspaces from generator pairs, the dimension and intersection consequences, a non-example (Task 2) | Quiz 2, 1(b): nullspace described as the plane perpendicular to a line. Quiz 2, 2(a): all vectors perpendicular to the error. Final, 5(c): plane against its normal | Implicit only. The generator-pair test, the intersection-only-zero argument and the dimension bound have no exam counterpart. |
| C. The pairs N(A)⊥C(Aᵀ) and N(Aᵀ)⊥C(A): proof for a general matrix, plus applications (new row, unsolvability) (Task 3) | Quiz 2, 2(a) (column space as everything perpendicular to the error; this is the left-nullspace pair). Final, 2(c) (data giving a zero projection, i.e. a vector orthogonal to the columns; a reverse question). Final, 6(c) (rank argument for a Gram matrix). Final, 9(a) (left nullspace dimension). For proof style: Quiz 3, 1(a), 1(c), 2(c) and Final, 8(a)/8(b) | Direct for the application; proof demand is compared by style only. |
| D. Complement basis, dimension sum, double complement, unique decomposition, row-space membership by nullspace tests (Task 4) | Quiz 2, 1(b) (basis of the complement of a line). Final, 5(c) (complement of a normal, eigenvectors). Final, 1(c) (nullspace basis). Quiz 2, 2(b)/2(c) relate to the decomposition b = p + e, but projection is a later topic and not a fair comparator for this block. | Direct for the basis. Double complement, unique decomposition and row-space membership via nullspace have no exam item. |

## 2. Demand per skill

| Task item | MIT subpart | Common operation | Differences (help, reasoning, transfer, scale) |
|---|---|---|---|
| Task 1 (parameter, Pythagoras check, mixed term, unit vector, zero vector) | Quiz 2, 3(c); Final, 5(a); Final, 6(a)/6(b) | Dot product, orthogonality, normalising | The exams use these as sub-steps with little justification. The task adds a parameter condition, a justified shortcut (why one dot product suffices) and a short uniqueness proof. Little help is given. The length arithmetic is routine. **Above** as a stand-alone skill. |
| Task 2 (c, four products, closure under combinations, dimension, S∩W, non-orthogonal lines) | Quiz 2, 1(b); Quiz 2, 2(a); Final, 5(c) | Orthogonal complement or orthogonality to a span | Routine computation, plus justification and a reverse question (find c). The dimension and intersection arguments are not examined anywhere. Taught patterns are partly cited, so those items are close to recall (see note below). **Above** the step-level use. |
| Task 3 (rows ⟂ nullspace, new row, y ⟂ C(B), unsolvability, general proof) | Quiz 2, 2(a); Final, 2(c); Final, 6(c); Quiz 3, 1(a) (proof length) | Orthogonality of fundamental subspaces | The general proof is two lines of transposition algebra. It is comparable in length to the "show directly" item in Quiz 3, 1(a). The applications are scaffolded: y is given, and a choice between two candidate rows is offered. Final, 2(c) asks the learner to characterise the whole set. The task has more asks in the shared matrix B, but each is smaller. **Comparable.** |
| Task 4 (complement basis in R⁴, dimension sum, orthogonal plane, dim-3 uniqueness, double complement, decomposition, c) | Quiz 2, 1(b); Final, 5(c); Final, 1(c) | Nullspace of a 1×n matrix as the complement | Same operation as the exam items, in R⁴ with three basis vectors instead of two. The conceptual items (double complement, decomposition, dimension argument) are not examined. The reverse question (c) is a small transfer. **Comparable**, with an unexamined conceptual layer. |

Note on citation rules: the task permits citing the dimension sum, the intersection fact and independence of combined bases. The "dimension 3" argument in Task 2, the "dimension 3 equals V⊥" argument in Task 4 and the unique-decomposition argument then become short recall.

## 3. Steps and workload

I counted 24 distinct asks. Task 1 has 5, Task 2 has 6, Task 3 has 7 and Task 4 has 6. Estimated time for a well-prepared student, including written justification (uncertain, steps vary in length):

| Task item | Estimate (min) |
|---|---|
| Task 1 | 8–12 |
| Task 2 | 12–16 |
| Task 3 | 15–22 |
| Task 4 | 15–22 |
| **Sum** | **50–72** (central about 60) |

The MIT comparators, using the points on the question papers and the proportional estimate:

- **Quiz 2:** Problem 1(a–c) is 30 points, about 18 min as a group. The key's rubric gives 1(b) 10 points. Problem 2(a–c) is 30 points, about 18 min as a group. The key's own totals (33/34/33) differ from the paper (30/30/40).
- **Quiz 3:** Problem 1(a–d) is 40 points, about 24 min as a group. The key gives 1(a) 5 points, so about 3 min by proportion, which is uncertain.
- **Final:** one problem is 11 points (Problem 1 is 12), about 19.8 min (Problem 1: 21.6 min), covering three parts.

Overall comparison: the task asks for about a full 60-minute quiz of work, for the content of one lecture. A quiz carries about 10 parts, while this task has 24 shorter asks. The Final has 27 parts in 180 minutes. The workload is at the upper edge but not clearly unfair, because no time limit is set. The learner's actual available time is unknown.

## 4. Judgement per skill

- **A. Vectors:** above the exam level, because the exams only use it as a step. The comparison is inferred, not evidenced by a direct item.
- **B. Subspaces:** above the exam level, with no direct item. I withhold any claim of exam-matched level beyond step use. The task's demand exceeds every step-level use I found.
- **C. Four-subspace pairs:** comparable. The proof demand is comparable and the application is somewhat scaffolded.
- **D. Complements:** comparable. The basis task matches Quiz 2, 1(b) and Final, 5(c). The extra conceptual asks are unexamined and mostly recall-level under the citation rules.

## 5. Integration check (block closing task)

The task integrates goals 1–4 genuinely only through the shared matrix B. Task 3 and Task 4 use the same B for the nullspace tests, the left-nullspace test and the row-space test. Beyond that, each part closely mirrors a worked pattern in the teaching text. Examples are an R⁴ parameter test for two spans, a "which new row keeps the nullspace" question, unsolvability via a left-null vector, and an R⁴ plane complement. Novelty is therefore small and it is mainly new numbers. That is still comparable to the exams, where Quiz 2 and Quiz 3 problems also follow taught patterns. The row-space reverse question and the general proof are the least templated items.

I checked all arithmetic in the model solution (inner products, norms, kernel bases, row combinations, the c values) and found it correct. The points add to 20. The ceilings of 16.75 for the four indispensable performances are consistent with the step totals.

## Findings

- **note** · general · The task asks 24 items, estimated at 50–72 min (central about 60), roughly one full 60-minute quiz of work for one lecture's content. No time limit is given and the learner's available time is unknown. · Reason for the label: this is at the upper edge of fair workload but not clearly unfair, so it is not L.
- **note** · general · The comparison with MIT rests on step-level links only. No exam problem examines vector Pythagoras and the mixed term, the generator-pair test, the dimension/intersection arguments, the double complement or the unique decomposition. These benchmarks are inferred, not evidenced by a direct item. · Reason for the label: a limitation of the evidence, not a defect of the task.
- **note** · scoring steps `orth-unit`, `orth-zero`, `sub-line`, `sub-dimension`, `sub-meet`, `sub-lines`, `perp-new-row`, `perp-solvable`, `comp-largest`, `comp-double`, `comp-split`, `comp-rowspace` · These twelve steps are worth 0.25 each, 3.0 in total. A script can skip all of them and still reach the pass mark of 17. The application and reverse items (new row, unsolvability, row-space test, orthogonal plane) carry only 1.0 together. The reverse question in Task 4 carries 0.25 for three asks. · Reason for the label: a distribution-of-points wish. Every asked result does carry points, so it is not D, and the demand itself is not below the exams.
- **note** · scoring steps `perp-row`, `perp-left`, `perp-pairs` · One idea (a vector orthogonal to every generator is orthogonal to every combination, and its transposed version) can earn 1.25 + 1.25 + 2 = 4.5 points across three asks, since a shared proof counts for each. · Reason for the label: a weighting observation. The task text allows a shared argument, so no result is wrongly graded.
- **note** · general · The task's items mirror the worked examples in the goal texts closely, with new numbers. Transfer is limited. Only the shared matrix B and the row-space reverse question add integration. · Reason for the label: a comment on novelty and demand, not an error.
- **note** · Task 2 dimension argument, Task 4 "dimension 3 equals V⊥" and unique decomposition (steps `sub-dimension`, `comp-largest`, `comp-split`) · The allowed citations (dimension sum, intersection only zero, independence of combined bases) reduce these items to short recall, so they are lighter than the surrounding computations. · Reason for the label: a comment on demand, not a defect.
- **listed (E)** · task item 3, last paragraph ("Für den allgemeinen Nachweis brauchst du beide Beziehungen") · "beide Beziehungen" does not say whether it means the two orthogonal pairs or two relations to prove. The next sentence about a unified argument makes the intent recoverable. · Reason for the label: a careful learner and grader would read it as the two pairs, so no wrong result follows.
- **listed (E)** · step `comp-double` · It is unclear whether the cited fact C(Bᵀ)=N(B)^⊥ may be applied to the 1×4 matrix of Task 4. That would make the double complement a pure citation, while the task text excludes citing a statement whose justification the item asks for. The dimension argument in the model solution is clearly accepted, and at most 0.25 is at stake. · Reason for the label: the stake is tiny and the model route is unambiguous, so it would not lead to a wrong result for a careful grader.
- **listed (E)** · step `perp-left` · The wording "einen beliebigen linken Kernvektor" could be read as requiring generality beyond the given y. The model solution earns the 1.25 points with the argument for y alone (orthogonal to each column, hence to every combination), and the general proof is paid under `perp-pairs`. · Reason for the label: a consistent grader follows the model solution, so no script is wrongly graded.

Overall level: comparable

Verdict: confirmed

