# Acceptance · Kofaktoren, Inverse, cramersche Regel und Volumen

| | |
|---|---|
| Block | Kofaktoren, Inverse, cramersche Regel und Volumen (`953f3fe3-b26a-5c34-9fa7-37266310f4d9`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:fbcf5734f7379035d75cee988b516dd3e27f80987b74564a9935a0868beb08bc` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u9-cofactors-path-2026-12-21.md` `sha256:894cd1c0d57fddd9a5b0b7bd02b9ad55a2d5866751cb158b1e31ec6967e1e177`, `u9-cofactors-level-2026-12-21.md` `sha256:6a9d696f8f3e3a920aa374b73a2214864e09b967d3809eb49230dc7fe775faa9`, `u9-cofactors-chat-manual.json` `sha256:6399693525049adccfcc55b1316d5f69180e03f9e950d51ea035d35910816589`, `u9-cofactors-chat-autopilot.json` `sha256:da9c470192cea0ff6ad9e03c5bee344bd3b87494b2c2cbb18001e9b85b04e974` |

The reader’s answers follow unedited.

## Answer

# Review of building block u9-cofactors (M9)

All digests (content, prior knowledge, task and rubric revisions, and the chat, path and level files) match the current content. No evidence is stale. I recomputed every number in the German and English model solutions, the goal examples and comics, and both submitted scripts, and found no arithmetic error.

## 1. One idea
Yes. Goal 1 builds the cofactor expansion, which gives the inverse (goal 2) and the quotient formula for a single unknown (goal 3). Goal 4 then reuses the expansion for the triangle formula and ties volume to the determinant properties. The closing task reuses the same objects across items (`G_c`, the shared minor, `B_3` at `c=0`). Goal 3 lists "builds on goal 1" only, although its third derivation and item 3 of the task use goal 2. The worked examples and parameter cases are consistent and correct.

## 2. Both editions
The German and English texts are equivalent. I spot-checked the goals, examples, comics, task items, all 20 scoring steps with point values, the six performances with ceilings, the cards and the prior knowledge. I found no divergence, which agrees with call 3, so nothing from call 3 is outstanding.

## 3. Closing task
**Totals.** The steps sum to 20 (items 4.0 / 7.5 / 4.25 / 4.25) and the pass mark is 17.

**Counterexamples.** For each performance I scored a script that omits its core but supplies every other step as well as correct bare answers.

| Performance | Omitted steps | Maximum score | Declared ceiling |
|---|---|---|---|
| `column-cofactor-expansion` | `cof-value`, `cof-backward` | 16.75 | 16.75 |
| `cofactor-inverse` | `inv-inverse` | 16.75 | 16.75 |
| `adjugate-identity-proof` | `inv-offdiag` (keeps 0.25 for the worked (2,3) example) | 16.75 | 16.75 |
| `cramer-justification` | `cramer-reason` | 16.75 | 16.75 |
| `cramer-concrete-coordinates` | `x1` or the derivation (cap 0.75) | 16.75 | 16.75 |
| `box-volume-determinant` | the spat determinant (cap 0.5) | 16.75 | 16.75 |

- The computed numbers (criterion 2 met, no findings) hold under the rubric as written. The margin to the pass mark is only 0.25.
- Dropping a bundled performance completely gives lower maxima, which stay below the pass mark. For `cramer-concrete-coordinates` they are 16.5 with the derivation kept and 16.0 without it. For `box-volume-determinant` the maximum is 16.25.
- Three of the six ceilings are exposed to interpretation in the rubric (remarks 1, 3 and 4).

**Other correct methods.**
- Alternative determinant methods earn full credit.
- Alternative proofs, such as Cramer with all unit columns or column replacement, earn full credit.
- A 3×3 determinant with a ones column for the triangle earns full credit.
- A shear or height argument for the changed spat earns full credit.
- Elimination or Gauss–Jordan for the inverse, or for the `A_t` entry, is expressly excluded by the task.

**Small slips.**
- A wrong sign factor, a wrong minor, or the slip `y = −5/2` costs at most 0.25 and is followed through. The manual run confirms 19.75.
- A slip in a cofactor value does not trigger the all-or-nothing gates.
- A systematic omission of sign factors does zero out `cof-value`, which is reasonable.

## 4. Level
The level is comparable to the linked exams, and above them for item 2 (nine cofactors, the transposition and a general proof). Items 3 and 4 have no direct exam analogue, so they are judged through their constituent steps. The workload is large and no time limit is stated. The caveats are in remarks 12 to 14.

## 5. Chat path
Both modes complete all phases and no failures are recorded. The state is correct at every read.

- **Entry:** Both modes start on goal 1.
- **Instruction:** Instruction ran through all four goals. Both coaches gave a first goal-1 task with a fresh matrix.
- **Pause and resumption:** Pause and resumption preserved the mastered goals. In AutoPilot the mid-goal activation was preserved and the new session continued on goal 3.
- **Assessment:** No hints or verdicts came before hand-in, and the learner sent no messages before it.
- **Feedback:** The coach's per-part scores match my independent scoring. Manual scored 19.75: `vol-backward` loses 0.25 for the planned slip `y = −5/2`, and nothing else is affected. AutoPilot scored 20.
- **Next step:** The learner chose the next area in chat. In AutoPilot the backend then chose the goal.
- **Notation finding:** The recorded notation finding (Unicode math outside TeX in 4 manual and 6 AutoPilot turns) is cosmetic and unresolved (remark 15). The other chat observations are remarks 16 to 20.

## 6. Fix items
No finding in the readings carries the label blocking or fix. The English comparison lists no divergence.

**Listed items.** None is resolved in the content, which is unchanged. The follow-up gives no reason for declining them, so I judged each on its merits. I accept the readers' reasons for all of them, on the condition that the notes below stay open for a later edition. The listed items are:
- the `cof-value` elimination clause (remark 1);
- the "geometrischen Faktoren" wording (remark 2);
- the double charging of a slip at `cramer-x1` and `cramer-reason` (remark 3);
- the bundled performance partials (remark 4);
- three level items: the coupling sentence (remark 13), the unnamed minor (remark 10) and the 0.5 cap against 0.25 steps (remark 14).

**Remaining notes.** Every remaining reading note is carried, each once, in the remarks. I judge none of them blocking.

## Remarks
- **note** · `cof-value` / `cof-backward` · A script that gets −4s−2 by elimination, lists C32=−4 and C42=−2 from its own minors, and never writes the signed sum could earn 3.25 under the "nachgewiesene Zuordnung" clause. The task expressly requires the column expansion. The ceiling of 16.75 therefore holds only on the strict reading, and the clause should be operationalized. I accept it as non-blocking.
- **note** · `vol-box` / task item 4 · "Geometrische Faktoren" is undefined; the rubric means ½ for the triangle and the whole value for the spat. Both submitted scripts argued "base 7 × height 1, third edge perpendicular to the base". That is false for the spat as given (the base of edges 1 and 2 is not the xy-parallelogram and (0,0,1) is not perpendicular to it). Both graders affirmed the explanation, so the feedback overstated its correctness. Scores are unchanged and still pass.
- **note** · `cramer-x1` / `cramer-reason` · A single slip in det B₁ may be charged only at `cramer-x1` (19.75) or also inside the applications of `cramer-reason` (19.25–19.5). Both outcomes pass.
- **note** · performances `cramer-concrete-coordinates` and `box-volume-determinant` · The declared 16.75 is an upper bound reached through the group caps (0.75 and 0.5). The maxima when the whole bundle is dropped are 16.0–16.5 and 16.25. They are valid ceilings below the pass mark but not exact "left out entirely" values.
- **note** · `inv-inverse` and `cof-value` · The gates are all-or-nothing, so one missing division or a missing statement of s costs 3.25 and fails the task. This is explicit in the rubric, but harsh next to the 0.5 slip rule.
- **note** · `cof-row` · The check at s=0 tests only C42; a sign slip in C32 goes undetected for 0.25.
- **note** · general · All six ceilings sit only 0.25 below the pass mark. 2.25 points lie outside every indispensable performance. The shear and stretch reasoning (`vol-shear`, `vol-stretch`, 0.5 in total) is central to goal 4's geometric argument yet can be skipped while passing.
- **note** · goal "Eine Determinante nach Kofaktoren entwickeln" · Expansion along an arbitrary row i and the sign factor are asserted, not derived (only row 1 is derived). The closing proof relies on both. They are explicitly given and usable.
- **note** · goal "$A\mathbf{x}=\mathbf{b}$ mit der cramerschen Regel lösen" · The reading b=e₃ ⇒ column of the inverse is not stated, though it is derivable. "Builds directly on" lists only goal 1 although the third derivation and item 3 use goal 2. The manual mode offered goals 2, 3 and 4 together after goal 1, so a learner could take goal 3 before goal 2.
- **note** · task item 4 / `vol-box` · The shared minor is not taught. The cue "G_c bei c=0" points to G₀ although the spat's matrix is G₀ with column 3 replaced (B₃ at c=0). The rubric accepts a submatrix or expansion, so this is non-blocking.
- **note** · card 2 / cards · The card shows no visible release condition. The chats show it released after goals 2 and 3. Card practice was auto-rated "known" by the test program, so the card flow was never genuinely exercised.
- **note** · level reading · The workload is about 70–110 minutes with no time limit and an 85% pass mark. Item 2 is above exam level. No exam item benchmarks Cramer's rule or a numeric triangle area or box volume, so those are inferred.
- **note** · level reading · It calls the linked exams "Quiz 1/2/3", while the linked items are "Exam 2" and "Final exam". Its characterizations of the exam problems cannot be verified from the packet.
- **note** · task item 3, sentence "Diese Herleitung und die beiden konkreten Anwendungen werden gemeinsam bewertet" · The coupling is announced only briefly (level reading, listed). The sentence suffices as a warning.
- **note** · general scoring principle · The "at most 0.5" slip cap exceeds most step values (0.25), so it is effectively capped by the step (level reading, listed). No wrong outcome results.
- **note** · path reading, call 2 draft · The first-answer slips in call 2 (a garbled C₂₃ cell and an overbroad "elimination for Item 1" remark) were corrected in the reading itself and do not affect the block.
- **note** · chat, both modes (general) · The coach wrote math in Unicode (ᵀ ⁻¹ ₁ ₂) outside TeX in 4 manual and 6 AutoPilot turns, while later turns use TeX. The inconsistency is cosmetic and unresolved.
- **note** · chat manual, goal 1 and goal 4 · Goal 1 was mastered after a single 3×3 task. The coach did not require the 4×4 or parametric expansion that the AutoPilot coach elicited. The first goal-4 question re-ran the just-shown example (the learner noticed). Shear and stretch reasoning was never elicited in the manual run before mastery, whereas AutoPilot did elicit it.
- **note** · chat manual, goal 2 · The coach stated the complete off-diagonal argument before asking the learner to explain it "in own words", which weakens that mastery evidence. The AutoPilot coach left it to the learner.
- **note** · chat AutoPilot, goal 4 · The learner wrongly called y=3 parallel to a triangle side. The coach corrected it and saved mastery in the same turn, and the learner acknowledged the correction only afterwards. The mathematics of the answers was right.
- **note** · chat, general · No follow-on (consequential) slip was exercised in chat, and AutoPilot had no planned slip. The follow-through rules were checked on paper only.

Verdict: approved

