# Acceptance · $d\mathbf{u}/dt = A\mathbf{u}$ lösen

| | |
|---|---|
| Block | $d\mathbf{u}/dt = A\mathbf{u}$ lösen (`59134b59-0941-5d10-b1be-d343c6ba8b77`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:b7a132f88b8d09ab0c2a1d03527eaf34fd5d4192679836dd17cc559fbcf21a26` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u11-differential-equations-path-2026-12-21.md` `sha256:9c2c9b32f8228c88bcb8a6efa9c268835043807726bb8c8ad83c535505b71041`, `u11-differential-equations-level-2026-12-21.md` `sha256:ebd988417d17741cac626d7992dd9dfa3d20914741ea251b60a8af3b466b4140`, `u11-differential-equations-chat-manual.json` `sha256:dd74d99ddb905763eae66b02e0a0c8f380043551139f998b9f97ad57f55f4bce`, `u11-differential-equations-chat-autopilot.json` `sha256:2c417006e483b3933b4d52789b45434b68c9c700736c3288a90e5ecfc2b486cb` |

The reader’s answers follow unedited.

## Answer

# Review of "dU/dt = Au lösen" (block 27), M9

## 1. One idea

Yes. The path runs from the scalar exponential (goal 1) to the eigen-expansion of the system (goal 2). It then packages the solution as e^{At} (goal 3) and reduces y'' + by' + ky = 0 to the same machinery (goal 4). Every closing-task item uses only what these goals teach, together with the listed prior knowledge:

- **Item 1** needs goal 1.
- **Item 2** needs goal 2. The discriminant check for the real eigenbasis comes from the prior eigenvalue goals.
- **Item 3** needs goal 3. The left null vector for the data-sufficiency question comes from the four-subspaces goal.
- **Item 4** needs goal 4, plus the b,k generalisation that goal 4 teaches.

I recomputed every worked example, comic and model-solution number in both editions. They are correct, including:

- the closing-task values: λ = 3(s−3)/(s+3), A, the weights 3 and −1, c = 5 and 6, k < −2/3, the limit (12,2), e^{At} and its value at e^t = 2, B, y = −e^{5t} + 2e^{−6t}, and k = −15;
- the e^{At}, S⁻¹ and eigenvector checks in the goal texts.

One weakness is that several texts compare with λ^k, matrix powers and difference equations, which the listed prior knowledge does not secure. These are comparisons only, and the closing task never needs them (see the first remark).

## 2. Both editions

I compared the goal texts, comics, closing task, model solution, scoring text, cards and prior-knowledge examples in German and English. I found no divergence, and call 3 of the path reading lists none.

- Step ids and points are identical and sum to 20.
- The caps, the pass mark of 17 and the four ceilings (16.5, 16.75, 16.75, 16.75) are identical.
- All numbers agree.

Every divergence that call 3 lists is resolved, because it lists none. The editions are equivalent.

## 3. Closing task and criterion 2

The ceilings are right: 20 − 3.75 + 0.25 = 16.5, 20 − 3.75 + 0.5 = 16.75, 20 − 3.75 + 0.5 = 16.75, and 20 − 3.5 + 0.25 = 16.75. The computed report says `met: true`, and I confirm it performance by performance.

**P1 `exponential-rate-and-backward` (`exp-rate`, `exp-backward`).**
- **Counterexample script.** It gives f_s(0) = −3−s (`exp-value` 0.25). It gives bare answers for the s = 1 pair, the s = −3 exclusion and −3 < s < 3. It gives the decay reasoning (`exp-sign` 0.25) and the C = 0, λ-free reasoning (`exp-reason` 0.25). It has no derivative and no equation λC = rate.
- **Score.** The joint cap leaves 0.25 for `exp-rate` plus `exp-backward` (for example C = −4). Item 1 totals 1.0, items 2–4 total 15.5, so the maximum is 16.5, below 17.
- **Valid different route.** Guess g = −(3+s)e^{λt} and verify value and rate, or use the quotient directly. This earns 4.5, so 20.
- **Small slip.** At s = 1 the rate is miscomputed as 5, giving λ = −5/4. It costs about 0.25 in `exp-backward` and the s = 1 part of `exp-rate`, so the total is about 19.5. A slip such as f'(0) = 9 + 3s collapses the structure (λ = −3, and the s = −3 case vanishes), so the "wesentlich vereinfacht" clause applies and more is lost. The script still passes at about 18.5.

**P2 `system-solution-from-start` (`sys-solution`, `sys-line`).**
- **Counterexample script.** It omits the (4,1) solution and the (c,2) argument. It keeps `sys-pure` 0.25, `sys-steady` 0.5 and `sys-decay` 0.5. Its partial work is the two weight equations and the single line c = 6, which the cap holds to 0.5 together. Item 2 totals 1.75, items 1, 3 and 4 total 15.0, so the maximum is 16.75.
- **Valid different route.** Guess-and-verify for all t, plus Au(0) ∥ u(0), which gives −2(c−5)(c−6) = 0, earns 2.25 + 1.5, so 20. Applying a derived e^{At} to (4,1) in item 3 also counts. That is a genuinely different valid method, not an omission.
- **Small slip.** Writing c₂ = +1 with c₁ = 3 costs 0.5 in `sys-solution` and the limit is still 0, so the total is about 19.5.

**P3 `matrix-exponential-entries` (`mexp-build`).**
- **Counterexample script.** It writes S·diag(e^{−t}, e^{−2t})·S⁻¹ with numbers but unevaluated, plus a time sample, which the cap holds to 0.5. It keeps `mexp-derive` 0.5, `mexp-eigen` 0.25, `mexp-inverse` 0.25 (factor form) and `mexp-backward` 0.5. Item 3 totals 2.0, the other items total 14.75, so the maximum is 16.75.
- **Valid different route.** Columns from two starts, e^{−t}P + e^{−2t}Q, or a verified X(0) = I, X' = AX earns 3.75, so 20.
- **Small slip.** A sign error in S⁻¹ costs about 0.5 in `mexp-build`, the evaluation keeps its follow-on credit, and the total is about 19.5. Entrywise e^{a_ij t} is a maintained conceptual error and gives 0 for `mexp-build`, so about 16.25 and a fail.

**P4 `second-order-through-system` (`ode-solution`).**
- **Counterexample script.** It has the matrix, eigenpairs, the decay set via c₁ = (p+6q)/11, k = −15 and the λ²+bλ+k argument. It has general weight equations but never substitutes (−17,1). Item 4 totals 1.75 + 0.25 (cap) = 2.0, so the maximum is 16.75.
- **Valid different route.** A scalar solution with y' computed and the matrix stated earns the full 3.5. The task allows this.
- **Small slip.** c₂ = −2 after correct equations costs about 0.5, so the total is about 19.5.

The numbers hold. The margin of 0.25 below the pass mark is thin but correct. The rubric is generous to alternative methods: guess-and-verify, A u(0) ∥ u(0), P/Q projectors, a conservation law, and a scalar start. Slips are capped at 0.5 in their own step. The one weak spot is that the joint caps make a small omission expensive (see remarks).

## 4. Level

The level reading finds the task above the MIT 18.06 Spring 2010 level. Part 2 has direct comparators in Final Problem 4(b) and 4(c). The reconstruction part is comparable to Final Problem 3(a) and 3(c). Part 1, the e^{At} entries, the B part and the second-order part have no exam item, so the reader withheld exam-level confirmation for them. The reader estimates 87–140 minutes of work with no time limit. "Comparable or above" is met.

## 5. Chat path

I recomputed the coach's tasks and feedback in both walkthroughs (for example A = [[−4,1],[2,−3]] with weights 3 and 1, C and M with their lines, and the e^{At} task for [[4,−2],[1,1]]) and found them correct. The worked values in the similarity and symmetric-matrix openings and in the projector explanation are also correct.

**Manual mode (AutoPilot off).**
- **Entry.** The coach opens goal 1 and the learner continues.
- **Instruction.** Goals 2 to 4 are chosen by the learner. Mastery is saved only after the learner's own work.
- **Pause and resumption.** The pause comes after goal 2. The resumption is a new session that restores the state and offers cards and a choice of topics.
- **Assessment.** The task is presented without hints. It is handed in once, evaluated once, and nothing is judged before hand-in.
- **Feedback.** The planned slip is the e^t = 2 entry (9/4 instead of 7/4). The deduction of 0.25 is right, giving 19.75 and a pass.
- **Next step.** The coach shows the options. The learner chooses and the coach starts the next goal.
- **Grading leniency.** Under strict reading I would put the score at 19.5 to 19.75. The `mexp-derive` credit rests on the series argument, which does not show that e^{At}u₀ solves the equation, and the block says "Hier verwendest du nur Se^{Λt}S⁻¹". Pass or fail is unaffected.

**AutoPilot mode.**
- **Goal choice.** The backend selects goals 1 to 4 and then the closing task in order. The coach teaches continuously, and mastery follows learner work.
- **Pause and resumption.** The pause comes at goal 3 and resumes at the same goal after cards.
- **Assessment.** It is handed in once. The score of 20/20 is correct, since I checked every part of the submission.
- **Next step.** The area is chosen by the learner and the goal by the backend.

The harness reports no findings or failures. In both modes the phases are sound, and I found no early verdict or lost state. The cards are correct. Two observations are noted below: the AutoPilot subtotals, and the different backend builds.

## 6. Fix and listed items

No blocking, fix or listed item of the readings or the English comparison is carried as blocking. The English comparison found no divergence, and the chat harness has no findings. The follow-up statement leaves the listed items unchanged without giving a reason, so none is "resolved" or "declined". I judged each one myself.

| Item | Resolved by current content? | Declined with accepted reason? | My decision |
|---|---|---|---|
| `exp-rate`: bare f'(0) without f'(t) | No | No reason given | Does not keep M9. The task explicitly demands f_s'(t), the step text requires both derivative contributions to be visible, and the joint cap still protects the ceiling. |
| `mexp-inverse`: rubric silent on "ohne zu invertieren" | No | No reason given | Does not keep M9. At most 0.25 is at stake, `mexp-eigen` already bars multiplying out, and the ceilings are unaffected. |
| `ode-solution`: matrix stated plus scalar solution | No | No reason given | Does not keep M9. The task itself allows a scalar start, and the system skills are scored in `ode-system`, `ode-eigen`, `ode-backward` and `ode-reason`. |
| Task item 1: "unterscheiden" | No | No reason given | Does not keep M9. "damit" ties the question to the two measurements, and the answer is only s = −3. |
| Level reading: "das gemessene Signal" | No | No reason given | Does not keep M9. Both readings give "no". |

The "note"-labelled readings (point weighting of omissions, the thin Y(t) teaching, the shifted-time example, the power and recursion comparisons, the card without the trace/determinant test) are recorded below. None blocks.

## Remarks
- **note** · general · The goal texts, the goal 1 comic, and the goal 4 coach task (b, which asks for a matching recursion) rely on matrix powers λ^k and difference equations, which the listed prior knowledge does not secure. The comparisons are non-load-bearing for the closing task, but a learner holding only the secured knowledge cannot follow them.
- **note** · `exp-rate` · A bare f_s'(0) = 9−3s without f_s'(t) leaves "mindestens bei null erkennbar" open. The task asks for f_s'(t) explicitly, and the shared cap keeps the 16.5 ceiling intact.
- **note** · `mexp-inverse` · The step text does not state the task's "ohne e^{At} selbst zu invertieren" (while `mexp-eigen` bars multiplying out), so a direct 2×2 inversion with det ≠ 0 might earn 0.25. This does not affect any ceiling.
- **note** · `ode-solution` · A script that states the matrix and solves scalar earns the full 3.5. The performance label "über das System" therefore slightly overstates what is required, but the task text allows the scalar start and the system skills are scored elsewhere.
- **note** · task item 1 · "unterscheiden" is not defined and f_0 is itself of the form g. The clause "damit" fixes the measurement-level reading, and the level reading's "das gemessene Signal" ambiguity gives the same answer on both readings.
- **note** · `sys-solution` · A missing limit (the step text says the negative exponents "begründen ihn schon", so it is unclear whether stating it is required), or any other missing element of the joint caps, drops a fully solved performance from 20 to 16.75. This is a deliberate gating design, not an error, but it is severe for one small omission.
- **note** · general · The partial reverse questions (`mexp-backward`, the Y(t) half of `mexp-derive`, `ode-backward`, the start set in `ode-eigen`, `ode-reason`) can be skipped for 1.75 points and still reach 18.25. The catalogue says "jeweils auch die umgekehrte Fragestellung", so this is a weighting matter only.
- **note** · task item 3, Y(t) question · Uniqueness and non-uniqueness of T is not taught as such. It has to be assembled from the inverse and the left null space of the prior knowledge, which is sufficient.
- **note** · `mexp-derive` · A series-only argument ("(At)^k = S(Λt)^kS⁻¹") shows the formula but not that e^{At}u₀ solves the system, and the block says the learner uses only Se^{Λt}S⁻¹. The manual run credited it (19.75), where a strict reading gives about 19.5.
- **note** · goal "Die Exponentialfunktion e^{λt} und ihre Ableitung verwenden" · The shifted-time example (y(1), y'(1) leading to e^{−(t−1)/4}) extends the uniqueness statement, which is given only for the start at t = 0. The closing task does not use it.
- **note** · cards · The card on long-run behaviour omits the trace-negative-and-determinant-positive test and the warning that the trace alone is not enough, although `sys-decay` tests it. The cards are not wrong.
- **note** · level · Only part 2 and the reconstruction part have direct MIT comparators. Part 1, the e^{At} entries, the B part and the second-order part were judged at step level only, and the estimated 87–140 minutes is well above the proportional time of the closest exam problems. No part is below exam level.
- **note** · chat feedback (AutoPilot, assessment) · The sub-scores per part (Part 2 5.5/5.5, Part 4 4.75/4.75) do not match the rubric's grouping by step prefix (5.0 and 5.25, as the manual run reports). The total of 20 is correct and the work deserved full marks.
- **note** · chat evidence · The two walkthroughs ran on different backend commits, course hashes and harness versions (manual 7ce31488 / 808169c…, AutoPilot 47fd9945 / ebc1f2…), although the block content hash is identical. The AutoPilot run is the older build. I accept it because the block content binding matches and the in-block flow is linear.

Verdict: approved

