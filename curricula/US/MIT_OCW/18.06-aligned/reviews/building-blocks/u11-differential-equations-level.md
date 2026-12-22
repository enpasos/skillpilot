# Level comparison · $d\mathbf{u}/dt = A\mathbf{u}$ lösen

| | |
|---|---|
| Block | $d\mathbf{u}/dt = A\mathbf{u}$ lösen (`59134b59-0941-5d10-b1be-d343c6ba8b77`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:d12f4fb7c89877f9e554c8944a5e8044092ebace957ae113db2ed34273649128` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

| Skill in the task | Mapped exam problems |
|---|---|
| A. Exponential e^{λt}, its derivative, backward determination of C and λ, decay or constancy by the sign of the exponent (item 1) | No exam problem examines this alone. It appears only as a step in Final, Problem 4(b), and Quiz 3, Problem 3(b). The discrete analogue of the decay criterion is Final, Problem 8(a). |
| B. Solve du/dt = Au with an initial value by eigenvalues and eigenvectors, long-term behaviour, invariant lines, steady state, parameter condition for decay (item 2) | Final, Problem 4(b) and 4(c) (the course's link). Also Quiz 3, Problem 3(a) and 3(b), and Final, Problem 4(a) for the steady state as an eigenvector. |
| C. Derive e^{At}, give its entries, apply it to an eigenvector, give its inverse, recover B from e^{Bt} (item 3) | No exam problem examines e^{At}. Final, Problem 3(a) and 3(c) (rebuilding a matrix from eigen-data as BV⁻¹) is the closest in method. The decoupled eigen-solution is a step in Final, Problem 4(b) and Quiz 3, Problem 3(b). |
| D. Second-order ODE via a first-order system, backward question on k, characteristic equation (item 4) | No exam problem examines this. The routine part is the same computation as Final, Problem 4(b). The trace shortcut for the second eigenvalue appears in Quiz 2, Problem 3(d). |

I checked all the task's mathematics and found no error.

- The eigenpairs −1 with (3,1) and −2 with (5,2).
- The solution u(t), the limits, c = 5 and 6, and the steady state (6,2).
- The decay condition k < −2/3, the matrix e^{At}, and the control value ¼[[7,−15],[2,−4]].
- B = [[4,1],[−20,−5]] with eigenvalues 0 and −1.
- Item 4: y = −e^{5t} + 2e^{−6t}, k = −15, the eigenvector (−5,1), and λ² + bλ + k.

The points add to 5 per item and 20 in total.

## 2. Demand

**A.**
- It is purely routine: differentiate, evaluate at 0, solve λ = rate/value.
- The backward step (C and λ from value and rate) and the one-line justification are slight transfer.
- This is clearly below an exam problem if taken alone, but the exams only use it as a step.

**B.**
- The core is routine: a 2×2 matrix, integer eigenvalues, and an initial vector expanded in two eigenvectors. This matches Final, Problem 4(b).
- The invariant-line question matches Final, Problem 4(c). The task adds the requirement to justify why no other c works, which is above the exam.
- The steady-state question for the singular matrix G is a small transfer, comparable to Final, Problem 4(a).
- The parameter-k decay question is a new transfer. It uses the trace and determinant of a parametrised matrix, and no exam asks it.
- Quiz 3, Problem 3(a) and 3(b) demands complex eigenvalues. The task has only real ones, so on that point it is below the highest comparable demand.

**C.**
- The derivation is a short justification. The explicit matrix is routine: S e^{Λt} S⁻¹ with the eigenvectors from item 2 reused.
- The eigenvector action and the inverse are short justifications.
- Finding B from e^{Bt} is a reverse question, solved by differentiating at t = 0 or by the spectral parts.
- Reading the exponents as eigenvalues is a mild transfer. No exam asks anything like it, so this is above the exams' use of the step.

**D.**
- Setting up the companion matrix and solving with both initial data is routine, the same computation as Final, Problem 4(b).
- The reverse question on k and the general characteristic equation with its justification are above any exam use.

## 3. Steps and workload

| Item | Steps | Estimated time, well-prepared student |
|---|---|---|
| 1 | about 8 deliverables, all one or two lines | about 5 min |
| 2 | about 12 deliverables; the second eigenpair of A, the eigenpair for G and the k-condition are separate computations | about 20 min |
| 3 | about 10 deliverables; S⁻¹, two matrix products, the check, the inverse, B | about 15 to 20 min |
| 4 | about 10 deliverables: companion matrix, eigenpairs, weights, the k-problem, the general characteristic equation | about 20 min |

The total is about 60 to 80 minutes, with roughly 40 separate asks for 20 points.

**Comparison with the exams:**
- Quiz 3, Problem 3 as a whole carries 30 points, which is about 18 minutes pro rata. Its parts (a) and (b), the analogue here, are less than that.
- Final, Problem 4 has 11 points for three parts, and its (b) and (c) are a few minutes of work. The Final's time is not stated, so I compare by points and content only.
- The task is several times the volume of the mapped exam work. This is partly because it covers four skill clusters where the exams cover about one.
- The pass mark of 17 of 20 (85%) leaves almost no slack at this volume.

## 4. Judgement

- **A:** Taken alone it would be below the exam level. No exam examines it, and judged as a step it is comparable. It is also overweighted at 5 of 20 points.
- **B:** Comparable. The core matches Final, Problem 4(b) and 4(c). The justification and parameter questions raise it above, but the missing complex case keeps it from clearly exceeding Quiz 3, Problem 3.
- **C:** Above the level at which the exams use the underlying step. It is routine matrix work plus several short reverse and justification asks.
- **D:** Comparable for the routine part, above for the reverse and general-parameter part.

No skill is clearly below the exam level. The workload is heavy, but the learner's available time is not given, so I cannot call it clearly unfair.

## Findings

- **fix** · general · No time budget is stated. My estimate is 60–80 min for about 40 asks, where a pro-rata exam share for the mapped skill is 12–18 min, and the 85% pass mark leaves no slack. State the time and trim sub-asks, such as the a-range, the k-range or the G-case, or lower the pass mark.
- **fix** · scoring step `exp-value` · The step carries a general grading paragraph (partial credit, own intermediate results, "Obergrenzen") glued onto a 0.25-point criterion. Move it to a general rules block and rewrite "die genannten Obergrenzen", which refers to nothing.
- **fix** · general (error rule) · "genau einmal" for small errors is ambiguous. It could mean once in the whole task or once per criterion. If it means once overall, several independent slips cost only 0.5 in total, which inflates scores against an 85% pass mark. State the scope.
- **fix** · general (scoring weights) · Every transfer, reverse and justification step is worth 0.25 or 0.5 points, so a learner who skips all of them still reaches exactly 17.0 with zero margin. Those steps are `sys-line`, `sys-steady`, `sys-decay`, `mexp-derive`, `mexp-eigen`, `mexp-inverse`, `mexp-backward`, `ode-backward`, `ode-reason` and `exp-sign`. The pass mark therefore does not require the skills the task claims to examine. Raise their weight or tie the pass mark to them.
- **fix** · task item 3 · "ohne Inversion einer 2×2-Matrix" is ambiguous. The model solution itself inverts S in order to build e^{At}. Write "ohne e^{At} selbst zu invertieren".
- **note** · task item 1, steps `exp-rate` and `exp-backward` · Item 1 is step-level content but carries 5 of 20 points, with 2 P for two derivatives and one evaluation. Shift weight to items 2–4.
- **note** · task item 2 and item 3 · Several hints give away results the exams leave open. They are "beide Werte", "reelle Eigenwerte für jedes k", "Determinante 0", the named methods for justifying e^{At}, and the instruction to avoid matrix–vector multiplication. Dropping some would raise the demand towards Final, Problem 4(c).
- **note** · task item 2 (skill B) · No complex-eigenvalue case occurs anywhere, though Quiz 3, Problem 3(a) and 3(b) uses one. If that is within the course's scope, add a rotation-type system.
- **note** · scoring step `ode-backward` · The asked companion matrix for y'' + 2y' + ky = 0 earns no explicit point and is only implicit in the derivation of k. Name it in the criterion.

Overall level: comparable

Verdict: confirmed
