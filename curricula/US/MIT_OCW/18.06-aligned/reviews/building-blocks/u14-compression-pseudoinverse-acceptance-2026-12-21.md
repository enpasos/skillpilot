# Acceptance · Einseitige Inverse und Pseudoinverse

| | |
|---|---|
| Block | Einseitige Inverse und Pseudoinverse (`573e5c23-a226-5850-8aff-286fea01873b`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:54e626ad21fc893a0adb1f8591a0453aa55ef26090734ae17d60aa21a791bf39` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u14-compression-pseudoinverse-path-2026-12-21.md` `sha256:dd9d3905220ec2cfeda1a420e4012cad054a523248bfd5ae238eb21b1e10c1ae`, `u14-compression-pseudoinverse-level-2026-12-21.md` `sha256:c983dd54d2bbf87527ed88599dc3459c0918cda45ad6613d2172d1b592381da9`, `u14-compression-pseudoinverse-chat-manual.json` `sha256:bceffe8f8d6cbd3d2f15b3521998df570833224aeb1e841efe9bb282cbba36cb`, `u14-compression-pseudoinverse-chat-autopilot.json` `sha256:f7c674b320e97cdde8ec1d6f626c6dfd7bdc07aeb4583b8695a2c966e6da139b` |

The reader’s answers follow unedited.

## Answer

# Review of block u14-compression-pseudoinverse (M9)

I recomputed every number in the German and English parts A and B, the cards, both chat submissions and the criterion-2 report. I found no arithmetic error. Examples of what I checked:
- L = (1/17)[−4 13 −6; 7 −10 2], x̂ = (1,1), residual (2,2,3).
- R = (1/121)[39 −30; −4 31; −6 −14], x = (9,3,−4), ‖x‖² = 106 + 121t².
- σ₁ = 99, C⁺ = vuᵀ/9801, x⁺ = v/121, p = (4,4,−7), e = (1,−1,0).
- The step weights sum to 20.

## 1. One idea
The block teaches one idea coherently. Least squares gives a left inverse. The minimum-norm solution gives a right inverse. Inverting A between row space and column space gives the pseudoinverse for every rank. The big question, the goal text, the image, the two examples (A with L, M with M⁺) and the closing task all follow this thread. The goal text covers everything the closing task asks for:
- L + Y with the rows of Y in N(Aᵀ), and the rank argument against a right inverse.
- Pythagoras for the minimum-norm solution.
- A⁺ = VΣ⁺Uᵀ, the two projectors, and Σ⁺ for a diagonal matrix.
- Why A⁺ = L at full column rank and B⁺ = R at full row rank.

No topic reserved for a later goal supports an earlier step. There is no "closing task only" prior-knowledge section.

## 2. Both editions
Call 3 lists no divergence. My spot checks of both editions found none:
- Goal text, the examples (38, 17, 121, 833, 9801) and the closing-task wording.
- Every scoring step, including the 0.25/0.5/15.75/16/14.5 caps, the ceilings and the cards.
- A sample of the prior-knowledge numbers.

There is nothing to resolve.

## 3. Closing task and criterion 2
The task proves the skills. The central report (met, ceilings 15.75/15.75/16 against pass mark 17) holds up when I rebuild each counterexample.

**least-squares-left-inverse (`pinv-left`)**
- *Counterexample script.* It has no L entries and no LA = I. It gives the formula and Aᵀb = (19,23) = AᵀA(1,1). It also gives Y with rows (0,1,0) and (1,−2,0)/3, YA = I, Y(7,3,−1) = (3,1/3), and the rank argument. Everything else is complete.
- *Score.* `pinv-left` 0.25, `pinv-other` 0.5, `pinv-right` 4.5, `pinv-row` 0.5, `pinv-svd` 1, `pinv-matrix` 1.5, `pinv-colproj` 0.5, `pinv-rowproj` 0.5, `pinv-solve` 4.5, `pinv-shortest` 0.5, `pinv-diag` 1, `pinv-a` 0.25 (determinant −3 plus the SVD identity), `pinv-b` 0.25. Total 15.75, which equals the declared ceiling and is below 17.
- *Valid different method.* Rowwise conditions LA = I and L(2,2,3) = 0 earn 4.5, because the step names the geometric route.
- *Slip.* A wrong entry in "−28+39+6" costs 0.5 in `pinv-left`, giving 19.5.
- *Bare matrix.* A bare L with LA = I and L(2,2,3) = 0 does count as derivation. Together the two conditions fix L uniquely, so this is a legitimate verification, not a bypass.

**minimum-norm-right-inverse (`pinv-right`)**
- *Counterexample script.* It gives the formula, BBᵀ(3,−1) = (41,17), Bᵀ(3,−1) = (9,3,−4), and a concrete argument with N(B) = span(2,6,9) and 106 + 121t². It has no R, no BR = I and no general argument. Everything else is complete.
- *Score.* `pinv-right` 0.25, `pinv-row` 0.5, the rest full. Total 15.75, equal to the ceiling.
- *Why a single datum cannot fix R.* The right inverses are R + n·wᵀ for any w, so one b leaves a free parameter. The rubric is right that this does not show general minimality.
- *Valid different method.* Constructing the columns as shortest preimages of the unit vectors earns 4.5.
- *Slip.* A sign slip in one entry of R is exposed by an honest BR = I check and repaired, giving 20. A consistent slip costs 0.5.
- *Reading note.* A check that is merely asserted, not computed, collapses the step to 0.25, giving about 15. That follows the stated rule.

**shortest-least-squares-solution (`pinv-matrix`, `pinv-solve`)**
- *Counterexample script.* It has the full C⁺, (1) and (2), and the checked second solution x⁺ + (1,0,−1), but only "optimal by the theorem" for (3).
- *Score.* `pinv-matrix` 1.5, `pinv-solve` 0.5, `pinv-shortest` 0.5, the rest 13.5. Total 16.0, equal to the ceiling.
- *Omitting the general action instead.* This gives 14.5.
- *Valid different method.* The geometric route (plane vᵀx = 1, foot of the perpendicular from the origin, C⁺y = v(uᵀy)/9801) earns 20.
- *Slip.* The sign slip e = (−1,1,0) (the chat's planned slip) costs 0.5, giving 19.5. A wrong σ is a 0.5 slip in `pinv-svd`, but the check Cx⁺ = p then fails. The consequential treatment in that case is not fully specified, though the total stays above 17.

A script that omits any one performance cannot pass.

## 4. Level
The level is comparable. The level reading finds the task at or slightly above Final 2, Final 6(a) and Quiz 3 3(c). It finds no 2010 item on one-sided or pseudo-inverses, so those skills rest on step-level inference. The workload is about 80–140 minutes with no time limit, which I do not count against it. I accept the comparison.

## 5. Chat path
Both modes run through all phases: entry, instruction, pause, resumption, assessment, feedback, next step.
- **Handing in.** The closing task is presented without solution content, handed in once, and evaluated once.
- **Scores.** The manual run (19.5/20) and the AutoPilot run (20/20) match my own grading.
- **Planned slip.** The manual run's sign slip in e costs exactly 0.5, once, with no follow-on penalty. The learner's visible N(B) trial-and-error was self-corrected and was rightly not penalised.
- **State.** The backend state is consistent: mastery was saved after learner work, no verdicts came early, and nothing was lost across the pause. No findings are recorded.

I see no phase failure. The deviations below are notes.

## 6. Fix items
There are no blocking or fix items in the readings. The English comparison lists no divergences. The listed items are:
- **Path reading, call 2 (2 items).** The 16-point example wording is ambiguous. The treatment of item (3) as "missing" or as "detail" is not drawn clearly.
- **Level reading (3 items).** The closing paragraph's "Zusammenhang" is vague. The task allows a formula where scoring examples show matrices. The interplay of partial general action with the pinv-solve gate is unclear.

The agent left these unchanged and gave no reason. I tested each one independently:
- **16-point example.** The arithmetic bounds hold either way: 16.0 with the example, 15.5 without.
- **Item (3) reading.** Neither reading lets a script without the orthogonality argument pass; the "detail" reading applies only where the argument is recognisably present.
- **"Zusammenhang".** `pinv-solve` (1) fixes it as x⁺ = C⁺d.
- **Formula versus matrices.** Scoring accepts equivalent routes and justified cancellation.
- **Partial general action.** Complete omission stays at 14.5. Even in the worst reading a partial derivation cannot lift a script that omits the performance entirely.

None keeps the block from M9, so I treat them as non-blocking and list them as notes.

## Remarks
- **note** · `pinv-solve` · The 16-point paragraph says "ohne … dem Vergleich mit x⁺+(1,0,−1)" yet credits the checked example in `pinv-shortest`; the arithmetic works (16 with the example, 15.5 without), but the wording should be fixed in a later edition.
- **note** · `pinv-solve` item (3) · Missing proof versus missing detail is not drawn for a script that describes all solutions and asserts x⁺ ⟂ N(C) without writing the Pythagoras identity; the result stays below 17 on a strict reading, and a recognisable application counts.
- **note** · `pinv-matrix` / `pinv-solve` · Interplay of a partial general action (0.5) with the "all four proofs" gate is only implied; complete omission still caps at 14.5.
- **note** · closing task, last paragraph · "Zeige den Zusammenhang mit der Wirkung deines C⁺ auf d" is vague; `pinv-solve` (1) and the model solution fix its meaning.
- **note** · `pinv-left`, `pinv-right`, `pinv-colproj`, `pinv-rowproj` · The task says a formula for an operator suffices, while the examples show explicit matrices; scoring accepts equivalent routes, so no wrong grade results.
- **note** · general · The reduced SVD of C is expressly demanded, but its absence costs only 1 point (19/20 still passes), and no ceiling protects it.
- **note** · general · A script can lose exactly 3 points (D, both projectors, second left inverse and "no right inverse", the extra solution) and still pass at 17.0; this is a weighting wish, not a defect, since the three performances cover the core.
- **note** · `pinv-left`, `pinv-solve` · Only `pinv-right` states what a failed check requires; the general slip rule leads to the same grading.
- **note** · card 1 · The last sentence (other one-sided inverses give non-orthogonal projections) is true but not taught in the goal text.
- **note** · general (level) · No 2010 exam item tests one-sided inverses, pseudoinverses or minimum norm, so those level judgements rest on step-level comparators; the task largely mirrors the taught examples with new numbers and has no reverse or limit items such as the A = 0 case.
- **note** · general (level) · The scoring gates are steep: omitting one 1-point check cuts an item from 4.5 to 0.25, whereas MIT papers award partial credit more smoothly.
- **note** · chat manual, instruction · The coach never states A⁺ = VΣ⁺Uᵀ or the row-space/column-space inversion before assigning "Bestimme mit der SVD die Pseudoinverse C⁺". The synthetic learner supplied it from outside knowledge. The AutoPilot run does state the formula up front.
- **note** · chat AutoPilot, resumption · The visible coach text "Normal learning start → card step first." looks like leaked internal routing text.
- **note** · chat AutoPilot, next step · Because the focus area was exhausted, the coach asked the learner to choose an area ("kein automatisch vorgegebener nächster Schritt"). Backend-chosen continuation appears only after that choice.
- **note** · general · The two walkthroughs ran on different backend builds and course digests (7ce31488… and 47fd9945…, courseSha 808169… and ebc1f25d…), though the block contentSha is identical in both.
- **note** · general · The three readings and this review used the same model, so independence of judgement is limited; I re-derived all numbers myself.

Verdict: approved

