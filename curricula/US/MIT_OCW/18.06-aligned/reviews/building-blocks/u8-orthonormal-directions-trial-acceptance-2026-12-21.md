# Acceptance · Orthonormale Richtungen

| | |
|---|---|
| Block | Orthonormale Richtungen (`45b97b20-336d-5408-9eac-12f3017d9a6b`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:a4c033ec5b4fff11c57be61b5ed4f3daefd94e17374a6f03f0972e8b554a6f59` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u8-orthonormal-directions-trial-path-2026-12-21.md` `sha256:d532defae8a3081530519d93a0a9f9f89b443c003404a32ec0c70bd57f8b3933`, `u8-orthonormal-directions-trial-level-2026-12-21.md` `sha256:a85bda5b99e4d2cb478119eb11b5d744b44392e8833178791c3c5044d84e3c90`, `u8-orthonormal-directions-trial-chat-manual.json` `sha256:2bbf23f585252f2599f698fcdb2f1f203e0007f93d8fd0f2d5f5e24911643a4a`, `u8-orthonormal-directions-trial-chat-autopilot.json` `sha256:216f55c020d240ad43b4a1479cd4079812d4eae0f0f2c8f58d26bfa71bdedf8d` |

The reader’s answers follow unedited.

## Answer

# Review of block "Orthonormale Richtungen" (M9)

I recomputed the closing-task answers myself and spot-checked the German and English texts. I did not rely on the earlier readings, which used the same model as me. The block, path reading, level reading and both chat records all carry content digest `a4c033…`, so the evidence matches the current content. Remarks are collected at the end.

## 1. One idea

The big question is "Which directions make projecting easy?". Goal 1 builds the tool: `QᵀQ = I`, `x = Qᵀb`, and `QQᵀ ≠ I` for a tall `Q`. Goal 2 spends it: `x̂ᵢ = qᵢᵀb`, `P = QQᵀ`, and centred times that make the columns of a line fit orthogonal.

I checked the worked examples and comics by hand: the 4×2 pair, the 1/7 matrix, the completion example, weights 3 and 6, `Pe₁ = (1,0,2,0)/5`, the line `1 + t`, and both comics. They are correct. Prior goals cover everything the texts use. There is no "additional prior knowledge" section, and no teaching step leans on a later topic. The rank-at-least-n step, `QQᵀQ = Q`, is only implicitly supported by the earlier column-space goals. That is minor.

The path is coherent. The only transfer step not rehearsed is the reverse problem in item 3 (see the remark on goal 2 and item 3).

## 2. Both editions

Call 3 lists no divergence. I spot-checked the following and found them equivalent:

- the closing task text and the scoring text, including the 3.25 cap group, the 7.75 example and the 0.25/0.5/0.75 tiers
- the three indispensable performances (partial points 1, 0.5, 0.5; ceiling 7.75)
- the cards, the comics and the number-bearing prior goals

I found no difference in meaning, numbers, formulas, conditions or scoring.

## 3. Closing task

**Model solution.** I recomputed it: `(a,b,c) = ±(4,7,−4)`, `x = (2,1,2)`, `w₃ = 1/3`, `h = 4`, `c = 3`, `d = 1/2`, `p = (3/2, 5/2, 3, 5)`, `Pe₁ = (31,19,13,−11)/52`, and `m = ±2`. The heights are `(−1,1,2,6)` and `(−5,−3,−2,2)`. The residual directions are `(1,−3,2,0)` and `(0,4,−5,1)`. The step points sum to 10.0, and every step asks for something the task requests.

**Performance `orthogonal-matrix-use`** (steps `onc-backward` 0.75, `onc-inverse` 2, `onc-weight` 0.5; group cap 1 of 3.25):

| Counterexample script | Group before cap | Group after cap | Total |
|---|---|---|---|
| Everything correct, but `w₃` by elimination (`onc-weight` 0) | 2.75 | 1 | 6.75 + 1 = 7.75 |
| Bare `Q` (`onc-backward` 0), justified coordinates, `w₃` by dot product | 2.5 | 1 | 7.75 |
| Bare `x = (2,1,2)` plus length check (`onc-inverse` 0.25) | 1.5 | 1 | 7.75 |

The ceiling is true and is below 8.

- Valid alternatives: the row-norm route, a normalised cross product, or addition of the two equations all earn full credit.
- Small slips: `w₃ = 1/9` (the slip in the manual chat) costs 0.25 and gives 9.75. A wrong coordinate costs 0.5 with no cap. A slip in the third column is carried forward as the intended column, which gives about 9.5–9.75.

**Performance `projector-column-from-components`** (`onp-column` 2.75):

- The counterexample derives both weights (0.5) and adds a correct bare column or a numeric `QQᵀ` read-off. The rubric allows only the higher of the two amounts, at most 0.5. The total is 7.25 + 0.5 = 7.75.
- `Q(Qᵀe₁)` in one line, or entry sums for all four rows, earns the full 10.
- A sign slip in the last entry costs 0.25 and gives 9.75. A consistent weight slip is carried forward.

**Performance `projected-data-family`** (`onp-length` 0.25, `onp-backward` 2.5):

- The counterexample gives bare heights (0.25) and a bare family (0.25). The cap is 0.5 for the pair, so the total is 7.75.
- Omitting only the heights half gives 7.5. A script with a perfect proof but a single sign of `m` also gives 7.5. The declared ceiling of 7.75 is therefore a true upper bound.
- The original-time route (`4C² + 32C + 48 = 0`, so `C = −2` or `−6`, then the same family) earns full credit.
- An arithmetic slip in `42 − 26` with both roots carried forward costs 0.25 and gives 9.75.

The criterion-2 numbers hold. The central report's "met" is correct.

I also checked that the three performances are not the only way to fail. One design observation: scripts that skip small steps still pass. These are the shift and line-fit justification, length preservation, the `QQᵀ ≠ I` rank argument, the dot-product projection `p`, and the `P` form. The task still proves the three named performances (see the remark on `onp-weights`).

## 4. Level

The level reading is "comparable", with item 3 above the linked exam parts. Exam 2 Problem 2(c) and Exam 3 Problem 1(a) are the only linked comparators. The reading cites other exam problems by number, and I could not check those against sources, so I take them from the reading.

The task is about one quiz long (roughly 40–80 minutes, no time limit). That is heavy but not unreasonable for three skills. I accept "comparable or above".

## 5. Chat path

**Manual mode** (all phases observed, checks 26 and 30 passed, no findings):

- **Entry.** The coach starts goal 1 with an example and a question.
- **Instruction.** It applies a task, then saves mastery of goal 1 only after the learner's work. It does the same for goal 2.
- **Pause and resumption.** On the pause the state is saved. A new session offers the due card and the choice of goal.
- **Assessment.** The closing task is presented with no judgement before hand-in.
- **Feedback.** I score the submission 9.75/10, as the coach did. The planned slip `w₃ = 1/9` costs 0.25. The self-corrected check slip is a side calculation, not a requested result.
- **Next step.** The learner chooses the next area in chat.

**AutoPilot mode:**

- The backend chose goal 1, goal 2 and then the closing task, and the coach continued each time.
- The state at pause and at resumption was kept.
- I independently score 10/10. I checked the family, the `P e₁` entries and the dimension argument.
- The next area was still chosen in chat after the block ended, which is consistent with the recorded design.

I found no early verdicts, lost state or fairness errors. Two observations remain (see the remarks on the manual instruction phase and on the AutoPilot record).

## 6. Fix items

The readings contain no blocking or fix item, and the English comparison lists none. The follow-up leaves all listed items and notes unchanged. It gives no reason for declining and no judgement of its own.

- **Listed: `onc-backward`** (a verified guess earns an unclear 0.25). Not resolved. The effect is at most 0.25, and the group cap makes it irrelevant for pass/fail. I accept it as non-blocking. A guess-and-check bypass of the completion skill remains.
- **Listed: `onp-column`** (a bare combination without stated weights, 2 against 2.75). Not resolved. A learner can lose 2.25 points on a presentation gap. The task says "Zeige", and the rubric's own one-liner shows `Qᵀe₁`, so I accept it as non-blocking.
- **Listed: `onp-backward`** (an implicit family against the demanded parameters). Not resolved. The task explicitly demands parameters, so a strict grade is defensible and I accept it as non-blocking.
- **Listed: carry-forward clauses.** Not resolved. They give credit for false statements about the learner's own object. The clauses are bounded and take precedence over the general "substantially easier" sentence, so I accept it as non-blocking.
- **Listed (level): letters `a`, `b`, `c`** are reused across items 1 and 2. Not resolved. The items are separate and the model solution is unambiguous, so I accept it as non-blocking.
- **Notes of the path reading** (lopsided weights, ceiling not tight, reverse problem, cross product, cards) and the five minor gaps of call 1. They are unchanged. The ceiling note is not an error (see the section 3 `projected-data-family` analysis).

I raise none of these as blocking. I do not accept the weighting point as a defect, but I state it as a remark.

## Remarks

- **note** · `onc-backward` · A verified guess earns completion credit, since the rubric accepts "Probe beider Bedingungen". So the completion skill taught in goal 1 can be bypassed by a guess, and it is unclear whether the 0.25 for the derived direction is awarded for a guess. The normalised cross product is accepted but is not taught in the course.
- **note** · `onp-column` · A bare combination `½q₁ − (3/√26)q₂ = (31,19,13,−11)/52` without stating that the weights are first entries of `q₁` and `q₂` can be graded as 0.5 or as 2.75. That swing decides pass or fail.
- **note** · `onp-backward` · A complete, proved implicit description (`Σb = ±8` and `−3b₁ − b₂ + 4b₄ = 26`) is equivalent but not parametrised. It can be graded as conditions only (0.25) or as complete, and the rubric does not say which.
- **note** · general · The carry-forward clauses for a slip in the completion or the shift credit statements that are false for the learner's own column. They conflict with the "substantially easier" sentence. It is also unaddressed whether the 0.25 length comparison survives after a coordinate slip.
- **note** · `onp-weights` · The closing task has skills outside the three indispensable performances. Examples are the shift and orthogonal-column line fit, `onc-length`, `onc-rect`, `onp-unit` and `onp-matrix`. A script with no centring, no length preservation and no rank argument still passes. The point distribution is lopsided: 0.25 for the line fit against 2.75 for one `Pe₁` line. This is a design observation, not an error under the stated criterion.
- **note** · Closing task item 1/item 2 · The letters `a`, `b`, `c` and `b`, `c` carry different meanings in the two items.
- **note** · general · The level reading names only two linked exam parts, and some comparators are missing from the course links. Item 3 is above the comparable exam part, and the workload is heavy. These are limits of the evidence, not flaws.
- **note** · Goal "Mit orthonormalen oder orthogonalen Spalten projizieren" and task item 3 · Item 3 is a reverse problem (recover all data from a prescribed fit). It is only hinted at in the goal text, and neither chat run rehearsed it. The AutoPilot conversation touches only a data-addition `d)` part. The tools come from prior goals, so the path is still walkable.
- **note** · chat manual, instruction · The coach saved mastery of goal 1 after one task and said "alle Teile gezeigt". The learner never did the completion, independence or "exactly rank 2" work, and the coach supplied the rank argument. The AutoPilot coach did elicit completion and independence. The goal's capability sentence does not name completion, so this is not a phase failure. The learner model passed the closing task anyway.
- **note** · chat manual, assessment · A card was due (`cardsDueAtOffer: 1`) when the closing task was presented, and the coach did not mention it. It offered the card only after grading. Cards are not a prerequisite, so this is harmless.
- **note** · general · The two walkthroughs ran on different backend builds, course digests and harness files. Their block digest is identical. The AutoPilot run has no planned slip, so slip handling is evidenced only in the manual run.
- **note** · cards · The two cards are correct. They omit the tall-`Q` caveat and the centring trick, and part B gives no release data to check.

Verdict: approved

