# Level comparison · Lineare Unabhängigkeit, Basis und Dimension

| | |
|---|---|
| Block | Lineare Unabhängigkeit, Basis und Dimension (`e96ffbb9-7d54-5276-b036-addc69c6d974`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:8d4e1bb5f2a39cb0ef0dbea311e507c7f246bb3379293116304546d9097c37ce` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review: closing task of "Lineare Unabhängigkeit, Basis und Dimension"

I checked all arithmetic in the task, the model solution and the scoring against each other, and recomputed it independently. That covers the reduction of the three drive vectors, the relation at k = −3, the plane x−y−z=0 and the pivot b−a for w=(a,b,0). It also covers the sum/difference runs, the reduction of B and the t-variant. I found no mathematical error. The 20 points reconcile (3.5 + 4.0 + 4.25 + 8.25), and every ceiling of 16.75 is correct. I compare with MIT by exam and problem number only. I did not rely on the Final key for 1(c)–(d), which is flagged as faulty.

## 1. Skills and mapping

| Skill | Closing-task items | Mapped MIT items |
|---|---|---|
| S1 Decide independence with a parameter, derive an explicit dependency from a free variable, justify the regular case, handle "four vectors in R³", the zero vector and a pairwise non-collinear dependent triple | Item 1 (also the dimension-of-span part of item 3) | Course link: Final, Problem 1(b), second question only (count independent columns of a 3×4 matrix). Further: Quiz 1, Problem 2(a) and Final, Problem 1(c) (special solutions, i.e. the dependency-producing technique); Final, Problem 3(a),(c) (independence of given vectors as the condition, stated, not computed); Final, Problem 6(b) (dependence detected via Gram–Schmidt); Final, Problem 6(c) (full column rank criterion); Quiz 2, Problem 2(a) (dependent columns). |
| S2 Span versus independence, basis of a plane versus of R³, completing to a basis, alternative bases | Item 2 | Quiz 2, Problem 1(b) (bases of a line and a plane); Quiz 1, Problem 2(b) and 3(b) (describe a column space); Final, Problem 3(b); Final, Problem 5(c) (independent eigenvectors in a plane); Final, Problem 8(c) (bases of matrix subspaces, not comparable at this stage). Quiz 3, Problem 1(c) and 3(a) only use bases as a step. |
| S3 Dimension arguments: basis from d independent vectors, counting bounds, dimension of a span | Item 3 (also the minimality argument in item 4) | No direct item asks for the shortcut "d independent vectors in a d-dimensional space form a basis". Dimension appears as a number to be computed: Quiz 1, Problem 3(a–b); Final, Problem 9(a),(b); Quiz 2, Problem 1(b),(c) and Quiz 3, Problem 1(c) (multiplicities). |
| S4 Basis of C(B) from original pivot columns, dim C(B), echelon versus original columns, other minimal selections, parameter variant | Item 4 | Final, Problem 1(b) second question; Quiz 1, Problem 2(b) (the key uses pivot columns); Quiz 1, Problem 4(b) (membership); Quiz 1, Problem 3(b). |

The course's link to Final, Problem 1(b) is accurate but covers only the rank count. It does not test choosing a basis, independence or spanning proofs, or the echelon-versus-original distinction. Skills S1 and S3 have no direct exam item. I judge them by how the exams use them as steps inside other problems.

## 2. Demand type, compared

| Closing-task item | Type | Exact MIT comparator | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| 1: eliminate with parameter k, relation, regular case | Routine computation plus transfer (parameter) plus justification | Final 1(b); Quiz 1, 2(a) | MIT matrices are numeric and no parameter is attached to a rank or independence question. Here k must be read off the last pivot, the relation derived and checked, and the other case argued (uniqueness via the nullspace). The task is more scaffolded (method named). |
| 1: four vectors, zero vector, non-collinear triple | Justification and reverse construction | No direct item. Closest are Final 6(b),(c) and Quiz 2, 2(a). | These are recall of theorems that were taught, with the same example type in goal 1. They are small but explicit. MIT never asks for them separately. |
| 2: basis of P, then R³, failing vector | Justification | Quiz 2, 1(b) | MIT asks for bases and a geometric description. Here the learner must say which of the two basis properties fails and exhibit a witness. This is explicit, not asked at MIT. |
| 2: choose w under a constraint, matrix check, four vectors | Transfer plus reverse question | Final 5(c) (construct independent vectors) | The constraint a+b=4, a,b>0 hides the exclusion a=b. This is a mild reverse question. |
| 2: two bases of P at k=−3 | Routine plus justification | Quiz 2, 1(b) | Comparable. |
| 3: runs forming a basis "by dimension", counts in V⊂R⁵ | Justification | No direct item. Quiz 1, 3(b) uses dimensions only as numbers. | Theorem application, not computation. MIT uses dimension as a count (Final 9(a)). |
| 4: eliminate, pivots, dim, geometry | Routine | Final 1(b); Quiz 1, 2(b) | Comparable. A basis may stand in for an equation, as at Quiz 1, 2(b). Quiz 2, 1(b) is stricter about naming the plane. |
| 4: minimal selection with maintenance constraint, proof, why fewer fail | Transfer plus justification | Quiz 1, 2(b) | Quiz 1, 2(b) needs only the pivot-column description. The constraint here forces leaving the pivot-column choice. |
| 4: why echelon pivot columns fail, other pairs and exclusions | Justification | None | MIT never asks why echelon columns fail or to classify all pairs. |
| 4: parameter t | Reverse question | Final 7(c) (parameter, different tool) | A classic transfer element. Standard. |

## 3. Steps and workload

**Task steps.** I count about 36 separate requests (7 + 9 + 9 + 11 across the items). Realistic working time for a well-prepared student, including written justification, is uncertain by about ±20%:

- Item 1: 12–16 min (parametric elimination 3–4, relation and check 3, regular case and uniqueness 2–3, four vectors and zero vector 2–3, triple 3).
- Item 2: 15–20 min (basis of P 1–2, witness 3–4, w and matrix 3–4, four vectors 2–3, two bases at k=−3 6–7).
- Item 3: 9–12 min.
- Item 4: 21–28 min (elimination and pivots 4–5, geometry 2–4, minimal selection with proof 3–4, U-pivot failure 3, six-pair classification 4–5, t-case 5–6).
- **Sum: 57–76 min.**

**MIT comparators**, using paper points and the proportional 60-min (quiz) or 180-min (final) scale. The scale is only an estimate and gives no timing for individual parts:

- Quiz 1, Problem 2(b): 10 pts ≈ 6 min.
- Quiz 1, Problem 3(a–b) (shared mark): 16 pts ≈ 9.6 min.
- Quiz 1, Problem 2(a–c) (shared): 36 pts ≈ 21.6 min.
- Quiz 2, Problem 1(a–c) (shared): 30 pts ≈ 18 min. The key's own rubric splits this problem differently, which is ignored here.
- Quiz 3, Problem 1(a–d) (shared): 40 pts ≈ 24 min.
- Final, Problem 1 (a–d, shared): 12 pts ≈ 21.6 min.
- Final, Problems 3, 5, 6, 8, 9 (a–c, shared): 11 pts ≈ 19.8 min each.

On the mapped skills the closing task is several times larger than the closest comparators. It is about one whole 60-minute quiz of work for a single block, whereas the quizzes also cover several topics. The task states no time limit, and I do not know how much time the learner has. I therefore do not call the workload clearly unfair. The pass mark of 17/20 together with the 16.75 ceilings means almost every request must be correct.

## 4. Judgement per skill

- **S1: above.** No exam item decides independence for a parametric set. The nearest items (Final 1(b), Quiz 1, 2(a)) are numeric. The task adds a parameter, an explicit checked dependency and the uniqueness interpretation.
- **S2: comparable to slightly above.** Bases are requested at Quiz 2, 1(b) and elsewhere. The explicit "which property fails" and the constrained completion add justification beyond MIT. Final 8(c) is a different stage and I do not count it.
- **S3: above, with limited evidence.** The exams use dimension only as a count. The task's shortcut and counting arguments are not examined directly. This is a judgement from step-level use, not a direct comparison.
- **S4: above.** Final 1(b) and Quiz 1, 2(b) stop at pivots, dimension and a basis description. The task adds the original-versus-echelon contrast, alternative selections and a parameter variant.

## 5. Integration and novelty

This is a block closing task, not a connecting part exam. It integrates elimination, special solutions, invertibility, column space and subspaces of R²/R³ with the block's four goals. The context (positioning table) is new.

Novelty is modest. The pair-plus-completing-vector structure in item 2, the sum/difference basis in item 3, and the original-versus-U pivot columns in item 4 all mirror worked examples in goals 2–4, with new numbers. Genuinely new demands are the constraint on w, the maintenance constraint, the pair classification, the t-variant and the k-parameter. MIT exam problems are unseen by students, whereas these item shapes were taught. For that reason I withhold any claim of "unfamiliar problem" beyond this. The workload comparison above uses inferred timings, not an official limit.

## Findings

- **note** · general · Estimated working time is 57–76 min for four skills, several times the proportional time of the closest comparators and about one whole quiz hour for one block; with pass 17/20 and ceilings of 16.75 nearly every request must be right · Reason for the label: no time limit is given and the learner's available time is unknown, so the workload is demanding but not clearly unfair, which rules out L.
- **note** · general · Items 2 to 4 closely follow taught examples (plane plus completing vector, sum/difference basis, U versus A pivot columns), and the prompts name the method, so transfer beyond new numbers is limited · Reason for the label: parameter and constraint twists and pair enumeration still go beyond the taught examples, and no exam comparator for S3 is stricter, so this is a wish about novelty rather than a below-level skill.
- **note** · steps `colbasis-echelon`, `colbasis-pairs`, `colbasis-backward`, `colbasis-dimension` · The reverse question (t), the echelon-versus-original distinction and the pair classification are worth 0.25 each and are not indispensable, while short arguments (`dimension-basis` 3.25, `colbasis-independent` and `colbasis-spanning` 3.5 each) carry most points; a script can skip the t-question and the U-pivot explanation and still pass · Reason for the label: it concerns point distribution only, and the catalogue's core claim (a justified original-column basis) is secured by the indispensable steps.
- **note** · step `colbasis-independent` · Choosing drive 1 with columns 1 and 4 despite the maintenance instruction costs only 0.25, so a script ignoring the constraint still passes · Reason for the label: deliberate leniency with correct mathematics, and `colbasis-pairs` still tests the choice of columns, so it is a wish about emphasis.
- **listed (E)** · step `independence-dependent` · The rule says the relation must be derived by elimination or the free variable; a learner who finds k via the plane and obtains the relation by solving u₃ as a combination of u₁ and u₂ in components could be read as having "guessed" · Reason for the label: the task text prescribes free variables, and the scoring names substitution in the components as full elimination, so a careful grader credits it and no wrong result follows.
- **listed (F)** · item 4 · "Antrieb 1" being column 1 of B (drive j = column j) is not stated · Reason for the label: it is the only natural reading and the model solution uses it, so no careful learner or grader goes wrong.

Overall level: above

Verdict: confirmed

