# Level comparison · Diagonalisierung, Potenzen und Differenzengleichungen

| | |
|---|---|
| Block | Diagonalisierung, Potenzen und Differenzengleichungen (`36768484-4bb8-5066-9e16-2763bfff1d22`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:661be12f430bd32df096cd79732d7560044939ae9679ab58f48a2df63e37a10d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Level review: closing task "Diagonalisierung, Potenzen und Differenzengleichungen"

I recomputed every result of the model solution (eigenvalues and eigenvectors, the second matrix, A^k, the entry −422, the limit matrix, y_k, y_10, y_1 = 3). All are correct. The rubric points sum to 20.

## 1. Skills and mapped exam problems

| # | Skill of the task | Exam problems that examine it |
|---|---|---|
| A | Spot matrices with too few eigenvectors: rotation without real eigenvector, algebraic vs. geometric multiplicity, a defective matrix, constructing one | **No exam problem examines multiplicities or defective matrices.** Neighbours: Quiz 3 P1(c) (counts independent eigenvectors to decide diagonalizability), Quiz 3 P3(a) and Final P5(b) (matrices without real eigenvalues), Quiz 2 P3(c) (a repeated eigenvalue with a full eigenspace) |
| B | Diagonalize a 2×2 matrix, check S and Λ, other eigenvector matrices | Quiz 3 P3(a), Final P4(b), Final P6(a), Quiz 3 P1(c) |
| C | Build a matrix from prescribed eigenpairs, and decide diagonalizability | Final P3(a) and P3(c) (matrix from its action on a basis), Final P8(b) and P8(c) (matrices S D S⁻¹), Quiz 2 P1(c) (eigenstructure from geometry) |
| D | Powers: eigenpairs of A³ and A⁻¹, closed form of A^k, convergence of (cA)^k, limit matrix | Final P8(a) (A^k → 0 iff all |λ| < 1), Final P4(a) (limit of A^k, steady state). **No exam asks for a closed-form matrix A^k.** |
| E | Recurrence → first-order system, eigen-expansion of the start, closed form, growth rate | Final P4(a) (system with a limit), Quiz 3 P3(a) and P3(b) (expand the start vector, solve; continuous analogue), Final P4(b). **No exam turns a higher-order recurrence into a system.** |
| F | Reverse questions (which t, which c, which y_1) | Final P4(c) (starting vectors that keep the solution on one line), Final P3(a) |

The linked problems Quiz 3 P1(b)–(d), Final P5(b) and Final P8(b)/(c) fit only fragments. They cover diagonalizability counting, rotation eigenvalues, and the S D S⁻¹ structure.

## 2. Demand

- **A.** The task asks for transfer and justification: a rotation has no real eigendirection, a parameter value creates a double root with a one-dimensional eigenspace, 4I is the only matrix with both multiplicities equal to 2, and a non-triangular defective example must be built and justified. It ends with a comparison of the two obstacles. The exams contain no defective matrix. In them, eigen-structure is routine (Quiz 3 P1(c) is a short justification). So the demand is above the exams.
- **B.** This is routine: a 2×2 matrix with integer eigenvalues, plus a column-wise check. It is comparable to Quiz 3 P3(a) and Final P4(b). The second eigenvector matrix is trivial.
- **C.** The construction is a concrete 2×2 basis change, simpler than the symbolic Final P3(a). The two decisions (defective / distinct eigenvalues) are justifications of the same size as Quiz 3 P1(c). Comparable.
- **D.** The task asks for a full closed-form A^k, an entry of A⁵, the exact range of c with justification, and the limit projection. That is more than Final P8(a) (a proof about convergence) and Final P4(a) (a steady state). Above.
- **E.** The task asks for a companion system, an expansion of the start, a closed form, y_10, the dominant factor and the pure-mode start. That is more than Final P4(a) or Quiz 3 P3(a) and P3(b). It is above to comparable, and 2×2 with integer eigenvalues keeps it fair.
- **F.** The reverse questions are 2×2 and one-step (t, c, y_1), at the level of Final P4(c). Comparable.

## 3. Steps and workload

- **Steps.** About 32 separate asks in 4 problems: Q1 about 9, Q2 about 8, Q3 about 7, Q4 about 8.
- **Time for a well-prepared student, by hand and with written justification:**
  - Q1 ≈ 20 min
  - Q2 ≈ 18–20 min
  - Q3 ≈ 18–20 min
  - Q4 ≈ 20–25 min, including 3¹⁰ and 6¹⁰
  - Total ≈ 75–90 min
- **Pro rata against the quizzes.** At 20 points this task would get about 12 min, if read as a share of a 100-point hour. The relevant content of Quiz 3 P3 (30 points, about 18 min) is less than half of Q2–Q4. The relevant parts of the Final (P3, P4, P8: 33 points) are comparable in content to Q2–Q4 alone, and Q1 comes on top. By points and content only, the task is much denser per point than the exams. The pass mark of 17/20 (85%) leaves little slack.

## 4. Judgement

| Skill | Judgement | Why |
|---|---|---|
| A (multiplicities, defective) | **Above** | The topic is absent from the exams, and the task demands construction, uniqueness and comparison. |
| B (diagonalize, check) | **Comparable** | Same size as the exam 2×2 eigenproblems. |
| C (construction, decisions) | **Comparable** | Concrete numbers, fewer symbols than Final P3(a). |
| D (powers, limits) | **Above** | Closed-form A^k and the exact range of c go beyond the exams. |
| E (difference equation) | **Above / comparable** | The conversion step is new, and the rest matches the exams. |
| F (reverse) | **Comparable** | Matches Final P4(c). But see finding 1 on how little the rubric weights it. |

No skill is below exam level. The workload is high, but no time limit is stated, so it cannot be called clearly unfair (see finding 2).

## Findings

- **fix** · general (scoring weights and pass mark) · The reverse items carry about 2.5 points in total: parameter t (rep-algebraic), uniqueness of 4I (rep-compare), the defective construction (rep-construct), the matrix from eigenpairs (diag-build), the range of c (pow-limit) and y_1 = 3 (de-backward). The four 3.5-point blocks give 14, so a learner who answers none of the reverse items still reaches 17.5 and passes. The stated skill "rückwärts anwenden" is therefore not required. Raise the weight of these items, or require a minimum on them.
- **fix** · general (time and aids) · The task states neither a time nor whether calculators are allowed (the MIT exams ban them). Estimated hand effort is 75–90 minutes for about 32 asks. State the time and the aids, or trim the task.
- **fix** · de-formula · y_10 = 20194758 needs the hand computation of 3¹⁰ and 6¹⁰ and gives no skill beyond the closed form. The rubric does not say whether the unevaluated expression (2·3¹⁰ + 6¹⁰)/3 earns full credit. State that it does.
- **fix** · general (scoring steps rep-geometric, diag-check, pow-formula, de-formula) · The four 3.5-point criteria have no numeric split for partial credit. Phrases such as "mehr Teilpunkte" or "Volle Bewertung für die vier Einträge" leave graders to guess, for example for three of four correct entries of A^k. At a pass mark of 17/20 this decides pass or fail. Give each block sub-points, such as eigenvalues, each eigenvector, and the check.
- **fix** · rot-none · The general deduction rules and the rule on partial credit sit inside a 0.5-point content criterion about the rotation. Move them to a separate line. The criterion also carries two asked results (the geometric reason and the characteristic equation) for only 0.5 points.
- **fix** · task item 3 · "Multipliziere A nicht mit sich selbst" stands between the A³/A⁻¹ part and the A^k part. It is unclear whether it covers the A^k formula and the entry of A⁵ or only the first part. The rubric reads it as banning repeated multiplication in the entry. Say so in the task text.
- **note** · task item 3 (last sentence) · "für das positive c am Rand" is hard to parse. Name the boundary values ±1/3 and ask for the limit at the one where it exists. The rubric already excludes the boundary from the convergence range.
- **note** · pow-eigen · The step to A⁻¹ needs λ ≠ 0, that is, A invertible (det A = 6). The rubric does not require this to be mentioned.
- **note** · general (course links) · The links cover only diagonalizability counting (Quiz 3 P1(b)–(d)), rotation eigenvalues (Final P5(b)) and the S D S⁻¹ structure (Final P8(b)/(c)). Add Final P4(a)–(c), Final P3(a), Final P8(a), Quiz 3 P3(a)/(b) and Quiz 2 P1(c) as the nearer matches for the power, difference-equation and reverse skills. State that no exam problem covers defective matrices.

Overall level: above

Verdict: confirmed
