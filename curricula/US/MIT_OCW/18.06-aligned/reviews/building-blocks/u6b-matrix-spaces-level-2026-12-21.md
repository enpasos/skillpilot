# Level comparison · Räume von Matrizen, Summen und Rang eins

| | |
|---|---|
| Block | Räume von Matrizen, Summen und Rang eins (`0913a6db-1ef8-5a3b-964c-cb8079928ab2`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:02134a66dacbf55d96004eb56176320f5e75cac1d45eea98a5b399f2262bc9b6` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task, block 14 "Räume von Matrizen, Summen und Rang eins"

**Checks done first**
- I re-solved every item of the task and the model solution.
  - W is the trace-zero space, with dim 3 and basis E11−E22, E12, E21.
  - S has dim 3, S∩W has dim 2 and S+W = M.
  - D∩W has dim 1, so dim(D+W) = 4.
  - K has rank 1 exactly for t = −12.
  - The kernel bases check out by substitution.
  - G has rank 2 and both outer-product decompositions reproduce it.
  - In Item 4 the extension condition is tr A ≠ 0, i.e. p ≠ 3q.
  - I found no mathematical error.
- The scoring steps sum to 12.
  - Each of the four indispensable performances gives a ceiling of 12 − 2.75 + 0.5 = 9.75, or 12 − 2.5 + 0.25 = 9.75 for the dimension formula.
  - Both are below the pass mark of 10, as stated.
- The course links only Final, Problem 8(c), first question. That link is accurate, but it covers only the easiest comparator (see the findings).

## 1. Skills and mapping to the exams

| Skill examined | Task item | Closest MIT problems | Direct item? |
|---|---|---|---|
| S1 Subspace test, basis and dimension in a matrix space, including a coupled (non-standard) basis | 1, 2 | Final 8(b) (subspace test), Final 8(c) (both questions; only the first is linked) | Yes, partly |
| S2 Intersection, sum and dimension formula | 2, 4 | none | **No** |
| S3 Rank-one matrix as column times row; four subspaces read from the factors; parameter chosen for rank 1 | 3 (K) | Quiz 2 1(a)–(c); Quiz 1 2(a)–(b); Final 1(c); Final 6(c) (rank argument); Final 7(c) (parameter problem) | Only constituents |
| S4 Rank-2 matrix as a sum of two outer products, with a check | 3 (G) | none; constituents in Quiz 1 1(b), Quiz 1 2(b), Final 1(b) | **No** |
| S5 Counterexample showing "not a subspace" | 3 | Final 8(b) (the opposite direction, a proof) | Partly |
| S6 Reverse construction: all rank-one A with a given column space that extend a basis of W to M | 4 | none; weak constituent in Final 8(c), second question | **No** |

## 2. Demand type per skill, compared with the exams

| Task item | MIT subpart | Common operation | Differences in help, reasoning, transfer and scale |
|---|---|---|---|
| Item 1: subspace proof for W | Final 8(b) | Closure test for a defined family | Task: one linear condition on 2×2 matrices, simpler than the 3×3 similarity-defined family. Both are proof items. Task rubric weight is only 0.25. |
| Item 1: basis of W and S, with spanning and independence | Final 8(c), first and second questions | Basis of a matrix space | Task: coupled bases (trace-zero, symmetric) with explicit justification, which carries 1.25 of 1.5 points. Final 8(c), first question, is routine. Second question needs recognising structure, a transfer comparable to the task's. |
| Item 2: S∩W, S+W, D∩W, D+W | none | Dimension counting (rank-nullity as in Quiz 1 3(a–b), Final 9(a)) | The formula is named in the task. Routine computation plus one justification (why every matrix decomposes). |
| Item 3: t, K = column·row, bases of C(K) and C(Kᵀ), kernel equations, kernel dimensions and bases | Quiz 2 1(b), Quiz 1 2(a–b), Final 1(c) | Bases and description of column space and nullspace | Task prescribes "without elimination", so less computation. Each space must be justified from the factors, and the rubric makes this critical. Quiz 2 1(b) also asks for a geometric description. t is a reverse question, with a loose analogue in Final 7(c). |
| Item 3: G as a sum of two outer products, with check | none | Pivot columns and weights (Quiz 1 2(b)); matrix product (Quiz 1 1(b)) | Synthesis of two known skills. Small 3×3 data, so low arithmetic load. |
| Item 3: rank-one matrices are not a subspace | Final 8(b) | Subspace criterion | Disproof by a counterexample, easier than a proof. |
| Item 4: all A with C(A)=K's column space, extension decided via the intersection and the formula | none | Basis extension and dimension counting | Reverse question with a parametric family and a two-case analysis. The method is prescribed. |

The standard-in-the-course routines are computation (rank-one reading, the formula, bases). Justification and proof appear in Items 1, 2 (decomposition) and 3 (kernel equations). Reverse and transfer demands appear in the choice of t, G and Item 4.

## 3. Steps and workload

I count about 30 required performances (32 at my finest count), against 9–10 lettered parts in each quiz and 28 in the final.

My time estimate for a well-prepared student writing full justifications is below; it is uncertain, and the task has no time limit.

| Item | Range |
|---|---|
| 1 | 5–9 min |
| 2 | 7–13 min |
| 3 | 16–28 min |
| 4 | 11–18 min |
| Sum | **39–68 min** |

- This is roughly one quiz length (60 min) but about three times a quiz's lettered-part count. Each performance is smaller than a typical MIT part.
- It is well below the 180-minute final.
- The MIT proportional figures I used are:
  - Quiz 2 1(a–c): 30 points, 18 min as a group.
  - Quiz 1 2(a) and 2(b): 9.6 and 6 min.
  - Final problems: 11 points, 19.8 min each, except Final 1 (12 points, 21.6 min).
- I do not convert the task's 12 points into MIT minutes.
- I judge the workload not clearly unfair, since the task has no time limit.

## 4. Judgement per skill

- **S1:** comparable. The justification demand (explicit spanning and independence) is higher than the exam's key, and the 2×2 size is smaller than the 3×3 comparators. The extension to M is beyond the exams.
- **S2:** no exam item examines it, and the exams do not use it as a step either (only rank-nullity counting). The task's use is routine plus one reverse application. I cannot confirm an exam-level match for this skill, but nothing shows it is below.
- **S3:** comparable to slightly above. The breadth and the justification-from-factors demand exceed the single rank-one items in the exams. The reading of spaces involves less computation than Quiz 1 2(a–b).
- **S4:** no direct comparator. The constituents are at exam level, and the task adds one synthesis step.
- **S5:** at or slightly below Final 8(b) in difficulty, but it is a minor item.
- **S6:** above the exam level in construction and reverse reasoning, but the method is prescribed.

## 5. Integration as a connecting block

- Item 4 genuinely combines the three goals: rank-one column-space constraint, the trace-zero basis of W and the sum formula.
- Items 2 and 3 largely re-perform worked examples of the course texts:
  - S+W = M mirrors the taught S+U example.
  - K with t mirrors the taught 2×3 example with a parameter.
  - G follows the taught rank-2 weights recipe.
  - The "no subspace" argument is nearly verbatim in the text.
- The extension idea is partly modelled in the goal 1 text, which uses a coefficient functional rather than intersection and formula.
- The task is therefore integrative mainly in Item 4. That is a fact from the texts. The higher-level exam benchmark is inferred.
- Where no direct exam item exists (S2, S4, S6), I make no claim of exam-level confirmation. I judge only by the step-level use of constituent skills.

## Findings

- **note** · general · No exam problem asks for the intersection or sum of subspaces or the dimension formula, and the exams do not use it as a step either. The comparison for S2 (and for S4 and S6) is therefore inferred from rank-nullity counting, and I make no claim that the exam level is matched for those skills. · Reason for the label: this is a limit of the benchmark, not a defect, and nothing shows the skill is below the exam level, so it is not an L finding.
- **note** · general (course links) · The course links only Final 8(c), first question, the easiest comparator. The closer comparators for goal 1 are Final 8(b) and the second question of 8(c). No links exist for goals 2 and 3. · Reason for the label: a wish about the link set; the existing link is correct.
- **note** · general (integration and novelty) · Items 2 and 3 closely mirror worked examples in the goal texts. Only Item 4 is a genuinely new combination, and its method is prescribed. · Reason for the label: a comment on demand and novelty, not an error; the exams themselves are largely routine variants.
- **note** · steps `matrix-extend`, `sum-diagonal`, `rank-spaces` (shared caps) · The caps are severe. A script that does S+W correctly with the formula but omits the formula for D+W keeps only 0.25 for both sum steps, so it drops to about 9.75 even if everything else is right. A script that decides the extension only by the trace test, or only by the coefficient-functional route taught in goal 1, is capped at 0.5 of 2.75. If one of the four spaces of K is justified outside the factors (for example by elimination), the two K steps are capped at 0.5 of 2.75. · Reason for the label: the task explicitly prescribes these routes ("Verwende dazu…", "mit der Beziehung", "ohne Elimination", "aus den Faktoren"), so a grader would not be wrong. This is a matter of point distribution, not category C.
- **note** · steps `matrix-subspace` and `rank-not` · The subspace proof for W and the counterexample for rank-one matrices carry only 0.25 each, and neither is indispensable. A script can skip both and still pass, whereas Final 8(b) is one of three parts of an 11-point problem. · Reason for the label: a comment on how points are distributed.
- **note** · general (workload) · About 30 performances and an estimated 39–68 minutes. This is the size of a quiz in time, with about three times as many lettered parts. The task has no time limit and each performance is small, so the workload is not clearly unfair. The estimate is uncertain. · Reason for the label: no L, since the workload is not clearly unfair.
- **listed (E)** · task Item 3 ("beide Kerne") · The task does not define which two kernels are meant. The prior knowledge names both N(K) and the left nullspace as "Kern" (the latter as the Kern of the transpose), so a careful learner reads it correctly. · Reason for the label: it would not lead a careful learner or grader to a wrong result.

Overall level: comparable

Verdict: confirmed

