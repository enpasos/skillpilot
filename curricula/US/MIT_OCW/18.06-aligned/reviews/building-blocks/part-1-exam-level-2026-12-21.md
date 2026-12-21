# Level comparison · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`37b3558d-5f18-5e77-bdbd-1c9c0693b69f`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:58fc320e291b87e40faef781c0075a2fdb57a2d435efc7766f5086b0776be214` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Independent level review: closing task "Prüfung zu Teil I" (Linear Algebra, SkillPilot)

I checked all task data, the model solution and the scoring arithmetic myself. The model solution is correct throughout: the column relations, A, both B examples, the C/D computations, the solvability condition (a scalar multiple of −b₁+4b₂+2b₃=0), F and its inverse, the basis vectors of A and M, and all five true/false verdicts with their examples and the "n even" result. The step weights sum to 20, and every indispensable-performance ceiling (16.25 or 16.75) recomputes correctly.

I used the exam question papers for what each part asks. For Final 1(c)–(d) I did not rely on the key's printed vectors. For Final 9 I used the question paper and the reading note, not the inconsistent part (c).

## 1. Skills and mapping to the exams

| Skill (task item) | Closest exam problems | Link status |
|---|---|---|
| S1. Reconstruct a matrix from a complete solution; decide which columns are fixed and which are free (item 1) | Quiz 1, Problem 1(a), 1(b); Final, Problem 3(a) (uniqueness condition for a map from prescribed images) | Course link to Quiz 1, Problem 1 is apt. Final 3(a) is the better partner for the "which columns are free" part. |
| S2. Solve and characterize solvability through an invertible factor; block-row operation (item 2) | Final, Problem 1(c), 1(d); Quiz 1, Problem 2(a), 2(c); Quiz 1, Problem 4(a), 4(b) (solvability); Final, Problem 3(b) | Course links to Quiz 1, Problems 2 and 4 are apt. Problem 3 does not examine this skill. |
| S3. Judge general matrix statements with a proof or counterexample, including the incidence matrix, a matrix space, and an existence/size question (item 3) | Quiz 1, Problem 3(a)–(b), 4(a) (rank and dimension consequences, explanation); Final, Problem 8(b), 8(c) (subspace and basis in matrix space); Final, Problem 9(a), 9(b) (incidence rank and nullspace) | No exam item asks for true/false with a counterexample. Quiz 3, Problems 1 and 2, and Final 8(a) demand proofs but cover later topics. I use them only for the style of justification. |

Course link check: the link to Exam 1, Problems 1 to 4 is reasonable. Problem 1(b) (elimination matrix) and Problem 4(b) (a specific membership test) are not directly examined by the task. The task replaces them with general-b and structural questions.

## 2. Demand

| SkillPilot item | Exam subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| Item 1, A from the solution set | Quiz 1, 1(a)–(b) (24 pts total; 1(a) 14 pts, 8.4 min; 1(b) 10 pts, 6 min) | Move between a complete solution and a matrix | The exam supplies the elimination steps. The task prescribes the column-relation route and asks for checks. The task adds a completeness proof for N(A) via rank and independence. The exam asks for no such proof. |
| Item 1, B with a free column | Final 3(a) | Decide what the given data fix and what they leave open | Final 3(a) names the uniqueness condition. The task asks the learner to characterize all admissible third columns, show the excluded ones enlarge the nullspace, and prove "exactly this line" for two concrete matrices. This is a reverse question with justification, above Final 3(a). |
| Item 2, N(B), x_p, general solution through C and D | Final 1(c)–(d) (problem total 12 pts, 21.6 min, no part marks); Quiz 1, 2(a) (16 pts, 9.6 min) | Basis of the nullspace, then the complete solution | The exams require computation, including row reduction. The task gives D already reduced, so the computation is lighter. It adds a justification of N(CD)=N(D) and the ban on multiplying out. |
| Item 2, general b, condition, necessity and sufficiency | Quiz 1, 4(a) (10 pts, 6 min), 4(b) (14 pts, 8.4 min) | Decide solvability | The exam tests one given vector and an explanation in words. The task derives a general condition, proves both directions from the factors, and checks a violating b. This is above. |
| Item 2, block part | Quiz 1, 2(c) (10 pts, 6 min) | Treat a block matrix of repeated copies of one matrix | The exam asks only for the reduced form. The task requires an explicit invertible block factor, a blockwise check, a kernel-equality proof, and the basis of the nullspace of M. This is above. |
| Item 3(a),(b),(d) | Quiz 1, 3(a)–(b) (group 16 pts, 9.6 min) | Consequences of solution structure, column space and rank | These parts are short. (a) is a one-line difference argument. (b) is a diagonal-scaling counterexample. (d) is a parity count. All are comparable to the exam's rank-based reasoning and slightly more proof-oriented. |
| Item 3(c) | Final 8(b)–(c) (problem 11 pts, 19.8 min); Final 9(a)–(b) (problem 11 pts, 19.8 min) | Subspace and dimension of a matrix space; nullspace of an incidence matrix | The task is general, not a given network: any connected graph with four nodes and five edges. It combines three ideas: columns of AB, the null line of the incidence matrix, and the dimension of the resulting matrix space. Final 8(c) and Final 9 each do about one of these. Comparable to somewhat above. |
| Item 3(e) and the final n-question | No direct item. Nearest are Quiz 2, 1(a) and Final 3(a), which are reverse constructions | Construct an object with a prescribed property and verify it | The task requires a 4×4 example, a verification of column space and nullspace, and a general construction for every even n. This is above the exam level for construction. |

## 3. Steps and workload

I count about 50 solution steps (a rough count; several are joint).

| Item | Steps | Estimated time, well-prepared student | Rationale |
|---|---|---|---|
| Item 1 | ~14 | 23–35 min | Two relations, A, three checks, rank argument, B fixed columns, two examples, exactness proof, characterization and exclusion |
| Item 2 | ~17 | 30–45 min | Invertibility of C, N(B), particular solution, general vector, condition with both directions and a violating b, F with check and invertibility, kernel equality, bases of A and M |
| Item 3 | ~20 | 30–52 min | Five verdicts, of which (c) and (e) are long, plus the final n-question |
| Total | ~50 | 83–132 min | Sum of the three ranges |

The arithmetic checks: 23+30+30 = 83 and 35+45+52 = 132. The time estimates are uncertain by step, especially (c) and (e).

MIT scale for comparison:
- Quiz 1 (all four problems, 100 pts) is 60 min.
- Its Problem 1 is 24 pts (14.4 min), Problem 2 is 36 pts (21.6 min), Problem 3 is 16 pts (9.6 min), Problem 4 is 24 pts (14.4 min).
- Final Problems 1, 3, 8 and 9 are 21.6, 19.8, 19.8 and 19.8 min respectively. These are proportional estimates, and the final's parts carry no separate marks.

The closest comparators for the three items add up to roughly 70–95 min. The task is therefore about 1.0–1.7 times that. It is about 1.4–2.2 times the full Quiz 1 hour. The task has no time limit, and the learner's available time is unknown. The load is high but not clearly unfair.

## 4. Judgement per skill

- **S1 (reconstruct a matrix): above.** It adds the completeness proof, the characterization of all admissible columns, and the exact-solution-set proof. Computation is at the Quiz 1 level. The route is heavily scaffolded in the prompt, which limits the independent identification the learner must do.
- **S2 (solve through a factor, block row): comparable on computation, above on justification.** The general solvability condition with both directions is above Quiz 1, 4. The block part is above Quiz 1, 2(c). The nullspace computations are lighter than Quiz 1, 2(a), since D is already reduced and A needs one elimination step. This is a step skill here, not a goal of the block.
- **S3 (judge statements): comparable.** There is no direct exam analogue for counterexample construction, so this is judged by the steps the exams use. Item 3(c) compares with Final 8 and 9. Items 3(a), (b) and (d) are light. Item 3(e) and the n-question are above.

## 5. Connecting block

The task does integrate prior topics. It uses the column picture, factorization and null-space reasoning, block multiplication, four-subspace dimensions, the incidence matrix and matrix-space dimension. The strongest new combination is item 3(c).

The limits of this claim:
- Items 1 and 2 closely mirror the taught examples. Both reuse the same shape as the taught examples: the same-shape 3×3 reconstruction, the lower-triangular C with a reduced D and a general-b condition, and a block factor with a sign and position change. Item 2's numerical novelty is mostly new numbers.
- The exam benchmark for integration is inferred. Final 8 and 9 combine ideas, but no exam item matches the task's pattern.
- No exam item supports the true/false-with-counterexample format. For that skill I cannot confirm an exam-level comparison. I judge it only by the level the exams use for its steps.

## Findings

- **note** · general · The pass mark of 17/20 combined with six indispensable performances and cross-step caps makes some small gaps very costly. A correct solvability proof earns almost nothing if the block part is missing, because the three steps are capped together at 0.75. The refutations of (b) and (e) lose their 1.25-point bonus if (c) is incomplete. · Reason for the label: The rules are stated explicitly, so a grader will not reach a wrong result. This is a wish about the distribution of points, not an error.
- **listed (E)** · step `rebuild-columns` · The rubric says a bare formula A=[b,0,0]P⁻¹ earns zero. It also accepts a computation with the given vectors as input basis if the relations are made clear. It does not say whether a fully worked inverse route counts. · Reason for the label: The task itself prescribes the route "aus den Beziehungen", and the rubric names the required clarity. The possible loss is at most 1.75 points, from 20 to 18.25, which stays above the pass mark, and no indispensable performance depends on these steps.
- **note** · general · Workload is about 83–132 min against about 70–95 min for the closest exam comparators. Quiz 1 as a whole is 60 min. There is no time limit and the learner's available time is unknown. · Reason for the label: The workload is high, but nothing documents it as clearly unfair.
- **note** · steps `factor-special` and `block-special` · Nullspace computation is examined only lightly. D is already reduced and A needs one elimination step, while Quiz 1, 2(a) demands a full reduction. · Reason for the label: The skill belongs to earlier blocks and is a step here, not a goal of the block. It is therefore not clearly below the level in a way that makes the task fail.
- **note** · items 1 and 2 · Both items follow the taught examples in structure, with new numbers. The transfer demanded is small compared with the explicit proofs requested. · Reason for the label: This concerns the strength of the integration, not correctness or fairness.
- **note** · item 3 · The exams contain no item asking for true/false with a counterexample, so the exam-level comparison for that format cannot be confirmed. Only the component steps are comparable. · Reason for the label: This is a stated limitation of the benchmark, not a defect of the task.
- **listed (F)** · item 2 and item 3 · The names A and B are reused for different matrices in the three items. · Reason for the label: Each item defines its own objects explicitly, so a careful learner or grader is not led to a wrong result.

Overall level: comparable

Verdict: confirmed

