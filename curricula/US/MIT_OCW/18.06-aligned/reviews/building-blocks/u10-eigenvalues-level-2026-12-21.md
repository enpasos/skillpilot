# Level comparison · Eigenvektoren, charakteristische Gleichung und Spur

| | |
|---|---|
| Block | Eigenvektoren, charakteristische Gleichung und Spur (`d344c5d1-365e-5852-84a1-8bab22af31d5`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:948ad503efa49c17a3901db2e1e752757b97ccf29301880dbe82d7aacc48ac96` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task: Eigenvektoren, charakteristische Gleichung und Spur (block 24)

I checked the task's mathematics and the scoring arithmetic first. Every model-solution result checks out: the eigenpairs of A, M and B₋₂, det(B₋₂−5I) = −144, k = 8/3, the third eigenvalue and det C, b = −1, the F/G/F+G spectra and the F,H spectrum. The steps sum to 20 points, and all seven ceilings in the indispensable-performance list recompute correctly (16.75 ×6, 16.25 ×1).

## 1. Skills and mapped exam problems

| Skill (task item) | Exam problems that examine it |
|---|---|
| S1 Eigenvectors from action, dependence, rank-one structure and coordinate parametrisation, without determinant (Task 1) | Linked: Quiz 2 P1(c), P3(c), P3(d), Final P5(c). Further: Quiz 3 P1(b), P1(c). Quiz 2 P1(c) and Final P5(c) are the closest. |
| S2 Characteristic equation, eigenpairs from nullspaces, "is not an eigenvalue", parameter reverse (Task 2) | Not linked. Quiz 3 P3(a) (eigenpairs of a small matrix with complex eigenvalues, plus expansion of a vector), Final P4(b) (eigenpairs used for a differential system), Final P6(a). Quiz 2 P3(d) only as a key alternative. |
| S3 Trace and determinant versus eigenvalues; reverse use; proof for a general 3×3 (Task 3) | Quiz 2 P1(c) (trace fill-in), Quiz 2 P3(d), Quiz 3 P1(d) (diagonal sum compared with eigenvalue sum). |
| S4 Shift by cI, eigenvalues of sums, construction of counterexamples and of a matrix sharing eigendirections (Task 4) | **No exam item examines this skill.** The nearest step-level uses are Quiz 3 P2(a) (eigenvalues of an inverse), Quiz 3 P2(b) and Final P8(a) (similarity keeps eigenvalues), and the "identity minus rank-one" structure in Quiz 2 P3 and Quiz 3 P1(b)(c). |

I checked the course's own links against the papers. Quiz 2 P1(c), P3(d) and Final P5(c) are valid comparators. Quiz 2 P3(c) fits only partly, because its orthogonality requirement is not part of this task.

## 2. Demand type, compared with the mapped problems

| SkillPilot item | MIT subpart | Common operation | Differences in help, reasoning, transfer, scale |
|---|---|---|---|
| T1: M from its action, 3 directions | Final P5(c) | Find a normal-type eigenvector and two independent kernel vectors without writing the matrix | Same structure. The task's rank-one operator is oblique (v ≠ u), so the eigenvalue needs a scalar product. The task asks for a written justification. |
| T1: A, dependency, test of 3 vectors | Quiz 2 P3(d) (eigenvector from a row-sum), Quiz 3 P1(b) | Read an eigenpair from structure, or test it by multiplying | The task is numeric and small. The MIT items are symbolic in general n. |
| T1: all eigenvectors, multiplicities | Quiz 2 P1(c) | Characterise eigenvectors | Quiz 2 P1(c) asks for all eigenvectors and multiplicities, plus a note on nonzero combinations. The task asks only for found vectors. |
| T1: (1,c) reverse | none direct | Coordinate comparison | A quadratic, routine. This is a reverse question that no exam asks. |
| T2: char. polynomial and 3 eigenpairs | Quiz 3 P3(a), Final P4(b) | Determinant, roots, nullspace vectors | MIT uses small matrices and uses the eigenpairs afterwards. The task has a 3×3 matrix with a convenient row, three nullspace solves and a parameter reverse, but no downstream use. |
| T2: "5 is not an eigenvalue" | Quiz 3 P1(c) and P2(c) (singular implies eigenvalue 0) | Link singularity to nonzero kernel | Justification-type step, small. |
| T3: third eigenvalue, det | Quiz 2 P3(d) | Trace/determinant shortcut | The same routine computation. |
| T3: reverse for b, proof for 3×3 | Quiz 3 P1(d) | Trace versus eigenvalue sum | The proof for a general matrix and the reverse parameter are not asked by any exam. |
| T4: shift of B₋₂ by 4I | step-level only (Quiz 3 P2(a), P2(b), Final P8(a)) | Eigenpairs transformed by a matrix operation | One-line proof, as in the exam steps. |
| T4: F, G, F+G, second pair, H | none | Open construction and comparison | No exam asks for a constructed example with prescribed spectra. This is above exam practice in kind. |

Demand types:
- **Routine computation.** About half of the task: the tests, the quadratic, the eigenvector solves, the trace sums.
- **Transfer.** Moderate. The rank-one eigenvectors, the 3×3 parameter reverse and the F/G/H construction.
- **Justification or proof.** Frequent: the trace identity, the shift proof, the common-eigenvector decision, "5 is not an eigenvalue".
- **Reverse questions.** (1,c), k, b, F/G/H.

## 3. Steps and workload

I estimate about 45 solution steps. Time estimates are for a well-prepared learner writing everything out, and they are uncertain.

| Item | Steps | Estimated time |
|---|---:|---|
| Task 1 | ~9 | 9–15 min |
| Task 2 | ~13 | 15–26 min |
| Task 3 | ~9 | 9–18 min |
| Task 4 | ~13 | 17–37 min |
| **Sum** | ~45 | **50–96 min** |

The sum of the four ranges is 9+15+9+17 = 50 and 15+26+18+37 = 96.

For scale, the whole linked MIT problems carry these proportional times:

| MIT problem | Marks | Proportional time |
|---|---:|---:|
| Quiz 2 P1(a–c), group | 30 | 18 min |
| Quiz 2 P3(a–d), group | 40 | 24 min |
| Final P5 | 11 | 19.8 min |
| **Sum** | | **61.8 min** |

The eigenvalue parts alone have no separate marks on the papers. The marks (30/30/40) are those of the question paper, not the key's 33/34/33. The task takes about as long as these three whole problems or longer, but it has no time limit, and the MIT quiz conditions do not transfer to it.

## 4. Judgement per skill

| Skill | Judgement | Why |
|---|---|---|
| S1 | comparable | Matches Final P5(c) and Quiz 3 P1(b)(c). It lacks Quiz 2 P1(c)'s completeness and multiplicity demand. It adds the oblique rank-one case and the reverse questions. |
| S2 | comparable to above | The same operations as MIT, at larger scale (3×3, three eigenvectors, parameter), but without any downstream application. |
| S3 | above | MIT uses trace and determinant as routine one-step tools. The task adds a general proof and a reverse question. |
| S4 | above (inferred) | There is no direct exam item. By step-level use in the exams, a constructed counterexample with a comparison of two pairs and a shared-eigenbasis matrix goes beyond anything the exams ask. This benchmark is inferred, not evidenced by an exam item. |

Overall I judge the level to be above. No skill is clearly below, and I could not show the workload to be clearly unfair.

## 5. Integration check (part exam)

- **Evidenced integration.** The task reuses B₋₂ in Tasks 2 and 4. It draws on cofactor expansion, nullspace solving, rank-one structure and projection.
- **Limits on novelty (checked against the German texts).** Several parts are close twins of worked examples in the text, with changed numbers:
  - the b-from-trace-and-eigenvalue reverse;
  - the (1,c) coordinate method;
  - the shift example;
  - the "same single spectra, different sum spectra" comparison.
- **What is new.** The 3×3 characteristic polynomial with a parameter, the open F/G/H construction, and the trace proof written for a 3×3 matrix.
- **Limitation.** The comparison for S4 rests on inferred step-level benchmarks. No direct exam item supports it, so I do not confirm that comparison at item level.

## Findings

- **note** · general · The level for S4 (shift, sums of spectra, constructions) is judged only through step-level uses in Quiz 3 P2(a), P2(b), Final P8(a) and the identity-minus-rank-one structure in Quiz 2 P3 and Quiz 3 P1. No exam item examines the skill, so the comparison for this skill is inferred, not confirmed. · Reason for the label: this is a limit of the evidence, not a defect of the task, and by the inferred benchmark the task is above, so no skill is below.
- **note** · task item 1 (M, A) · The task does not ask for all eigenvectors or for multiplicities, which Quiz 2 P1(c) demands. It matches Final P5(c), which asks for three eigenvalues and three independent eigenvectors. The oblique rank-one operator and the reverse question add demand. · Reason for the label: a gap against one comparator only, and the closest comparator is met, so the skill is not clearly below the exam level.
- **note** · task item 2 · The 3×3 characteristic polynomial, with three nullspace solves and a parameter reverse, has no exact exam counterpart. MIT uses small matrices and then applies the eigenpairs, for example in Quiz 3 P3(a)(b) and Final P4(b), which this task never does. · Reason for the label: a difference in scale and kind, not a shortfall.
- **note** · task item 3 · The trace proof for a general 3×3 matrix and the reverse question for b exceed the routine trace uses in Quiz 2 P1(c), Quiz 2 P3(d) and Quiz 3 P1(d). The reverse is close to a worked example in the German text. · Reason for the label: higher demand with near transfer, which is not a defect.
- **note** · step `shift-common` and step `char-vectors` · The request for H, with its non-multiple checks, shared directions, eigenvalues of F+H and a justification, carries 0.25 points. Two of the three eigenvector solves in Task 2 also sit under 0.25. The effort is much larger than the points. · Reason for the label: every asked result carries some point, so this is not category D, only a distribution wish.
- **note** · general (workload, pass mark) · My estimate is 50–96 min for about 45 steps. That is at or above the proportional time of the whole linked MIT problems (61.8 min). The pass mark is 17 of 20, and each of the seven indispensable performances alone pushes the ceiling below it, so one omission fails. No time limit or learner-time budget is documented. · Reason for the label: I cannot show the workload to be clearly unfair without a stated learner time, so this is not an L finding.
- **note** · general (integration, transfer) · Several parts mirror worked examples of the German text with changed numbers, so much of the transfer is near. The new elements are the 3×3 polynomial, the open construction and the 3×3 proof. · Reason for the label: this concerns how unfamiliar the problems are, not correctness or level.
- **note** · general (links and evidence caveats) · The course links cover S1 and part of S3 only. Quiz 2 P3(c) adds an orthogonality requirement that this task does not test. S2 and S4 have no link; Quiz 3 P3(a), Final P4(b) and Quiz 3 P1(d) are further comparators. The Quiz 2 key's 33/34/33 conflicts with the paper's 30/30/40, and Final P5(c)'s key has an incorrect eigenvalue. I used paper marks at group level and verified the mathematics myself. · Reason for the label: reference and evidence remarks that do not change the verdict.
- **listed (E)** · step `trace-backward` · The rubric accepts the "det(A−8I)=0" form only if the submission shows how it follows from trace 7+b and determinant 7b−9, while the task says "allein aus Spur und Determinante". · Reason for the label: the task names the required route and the rubric states the condition, so a careful learner who follows the task is not misled and gets full credit.

Overall level: above

Verdict: confirmed

