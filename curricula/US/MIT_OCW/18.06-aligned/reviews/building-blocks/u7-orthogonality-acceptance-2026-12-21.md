# Acceptance · Orthogonale Vektoren und Unterräume

| | |
|---|---|
| Block | Orthogonale Vektoren und Unterräume (`073299b6-59a3-596e-83b0-338a771d4480`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:9c480eb80484315dcbda05b65c4cd34a3e211af332c555eaf956f4cd8b6304d6` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u7-orthogonality-path-2026-12-21.md` `sha256:8950d41807d35136a94bb6a1bf0e5dbdab30c09be7e949eca10c59da5844c7f0`, `u7-orthogonality-level-2026-12-21.md` `sha256:cde3f8737817c11155c7845251e12b284512a7924f21752f749ac49faf940fd3`, `u7-orthogonality-chat-manual.json` `sha256:9957b26c5378845e58e25fc7443f819179e0fe04a04619d046389d3eba3d0f4e`, `u7-orthogonality-chat-autopilot.json` `sha256:9beae20e8e7493ab0d53a8eef17c57aeb5e7e5781fbb400c6be57f91c8f6c17f` |

The reader’s answers follow unedited.

## Answer

# Review of block u7-orthogonality (M9)

I checked every number in Part A, Part B, the comics and the chat transcripts myself, in German and English. I found no arithmetic error in the goals, comics, closing task or model solution. The block meets M9 as it stands. Everything I raise is a note; nothing blocks.

## 1. One idea

The big question is "What does perpendicular mean for whole spaces?" The four goals answer it in order:

1. Vectors: the cross-term identity ‖x+y‖² = ‖x‖² + 2xᵀy + ‖y‖² shows why xᵀy = 0 means a right angle.
2. Subspaces: a generator-pair test, bilinearity, intersection only in 0, and dim S + dim T ≤ n.
3. The four-subspace pairs: Ax = 0 read row by row, the same argument applied to Aᵀ, and the new-row and unsolvability uses.
4. The complement: V^⊥ = N(B), the dimension sum, the double complement and the unique split.

Each goal uses only earlier goals or the listed prior knowledge. The two small gaps from the path reading are covered by the prior goals:
- Goal 3 does not say that an added row cannot enlarge the kernel. This follows from the definition of the nullspace.
- Goal 4 states the dimension criterion only as "only if". The converse follows from the prior dimension goal ("d independent vectors in a d-dimensional space are a basis").

## 2. Both editions

I compared the big question, all four goals with their examples, comics (alt text, panels, answers) and lecture links, the prior knowledge, the closing task, Part B (weights, caps and ceilings) and the cards. I found no content divergence, and call 3's "equivalent" holds. Only wording differs:
- The English goal 3 title is "Show which of the four subspaces are orthogonal", where the German title is "…nachweisen".
- "Zeige … warum" is rendered as "Prove" in task item 3.
- "ausreicht" is rendered as "gives it" in task item 1.

None of these changes a requirement or a score. Call 3 lists no divergence, so none is open.

## 3. Closing task

The step weights sum to 4.25 + 4.5 + 5.75 + 5.5 = 20. Each ceiling is 20 − (group weight) + partial = 16.75, below the pass mark of 17. The central report (`met: true`) agrees with my calculation.

| Performance | Counterexample script (core omitted, everything else correct) | Result | Valid different solution | Small slip |
|---|---|---|---|---|
| vector-orthogonality-and-lengths (`orth-*`) | Bare k = −1/2, numeric probe 18+27=45, cross term −4, unit vector, zero vector. The five steps give 0+0.5+1.5+0.25+0.25 = 2.5, capped to 1 because the parameter condition is missing. | 15.75 + 1 = **16.75** | k from 4k+2 = 0 via the squared-length difference: the rubric states this is equivalent, so 20. | 3−8+6 written as 2 gives k = −1. `orth-backward` loses 0.5, the Pythagoras check is correctly concluded as "fails", and the cap does not trigger: **19.5**. |
| generator-pair-test (`sub-backward`) | Four correct products and c = −1 with no sufficiency argument, or a bare c: capped at 0.25. | 15.5 + 1.0 (`sub-line`, `sub-dimension`, `sub-meet`, `sub-lines`) + 0.25 = **16.75** | The product matrix SᵀT = [[0, c+1],[0, 0]] with the bilinear expansion: 3.5, so 20. | s₁·t₂ = c+3 gives c = −3: `sub-backward` 3.0, so **19.5**. |
| four-subspaces-orthogonality-proof (`perp-row`, `perp-left`, `perp-pairs`) | A general proof for one pair only: 1.5 + 0.25 + 0.25 = 2.0. With numbers only, at most 0.75, which is lower. | 14.75 + 2.0 = **16.75** | The identity route (Mᵀu)ᵀx = uᵀMx = 0 and yᵀMz = (Mᵀy)ᵀz = 0, or a clearly structural argument written on B: the rubric counts it as general, so 20. | A sign slip in 2r₁−r₃ costs 0.25 in `perp-row`: **19.75**. Swapping the R³/R⁴ labels costs the 0.25 for naming: also 19.75. |
| complement-basis (`comp-basis`) | A bare list of three correct directions: at most 1.25. The four 0.25 steps (`comp-largest`, `comp-double`, `comp-split`, `comp-rowspace`) still hold. | 15.5 + 1.25 = **16.75** | The parametrisation x₁ = (−3x₂+x₃−4x₄)/2, or the manual learner's basis (1,0,2,0), (0,1,3,0), (0,0,4,1) with checked independence and rank 1: 4.5, so 20. | A sign slip in a visible derivation: `comp-basis` 4.0, and `comp-largest` is scored on the learner's own basis: **19.5**. |

Where the task expressly requires a method, the rubric withholds the points when that method is bypassed:
- Adding the vectors in `orth-difference` earns 0.
- Elimination in `perp-new-row` earns 0.
- Solving for weights in `comp-rowspace` earns 0.
- Citing C(Bᵀ)=N(B)^⊥ in `perp-row` or `perp-left` earns no credit for the proof the item asks for.

Limits of this closing task:
- All four ceilings sit only 0.25 below the pass mark. Each rests on a careful reading of a rubric clause. The sufficiency argument in `sub-backward` and the recognisability clause for B-only arguments in `perp-row`/`perp-left`/`perp-pairs` are the two the readings flagged. A lenient grader could push a script over the mark.
- A script that adds the vectors but does the numeric Pythagoras probe scores 18.5 and passes. The cap's second leg accepts the probe alone, so the cross-term identity is not protected.
- Omitting all twelve separately asked 0.25-point steps gives exactly 17.0. The packet does not say whether exactly 17.0 passes.

These are weighting and clarity points. They do not make any declared ceiling false.

## 4. Level

The level reading finds the task comparable to MIT 18.06 Spring 2010, and above it for vector and subspace skills taken as stand-alone items. The workload is 24 asks, about 50–72 minutes, which is the upper edge of fair; the task has no time limit. Exam links are step-level only. The packet carries no exam content, so I cannot confirm the item-level mappings. They are consistent with the task's demands. The task mirrors its worked examples with new numbers, and the shared matrix B gives real integration. Both of M9's "comparable or above" criteria are met.

## 5. Chat path

Both chats walk entry, instruction, a pause, resumption, assessment, feedback and the next step. Both used the current content hash. State was kept across the pause: the active goal was saved, and the resumption started at goal 3. No verdict or solution appeared before work was handed in. The closing task was presented without hints, and the learner sent no message before hand-in.

**Manual mode**
- Exercises were checked by hand and are correct: h=2 and h=1, the A = [[1,2],[2,4],[1,3]] left null vector (−2,1,0), the V⊥ basis, and the decomposition (10,0) = (1,3)+(9,−3).
- The planned slip was 2·(−2) = 4 in `orth-difference`. The coach deducted 0.5, giving 1.0/1.5 and 19.5 in total. I recomputed the same total from the rubric, and there is no follow-on error.
- The learner's alternative basis for V^⊥ received full marks, which is correct under the rubric.

**AutoPilot mode**
- The backend chose each next goal and the coach continued. The 20/20 score matches my own calculation of the submission, which was complete.
- Cards were released at the right goals (1, 3 and 4) in both runs.
- The next area was recommended and a goal set. The backend chose "when is AᵀA invertible". That goal is available without the projection goal, since both were offered in manual mode.
- No slip was planned in this run. Slip handling is verified only in the manual run, which is enough because grading is identical in both modes.

**Recorded findings**
- **Unicode maths outside TeX** (1 turn manual, 7 turns AutoPilot): cosmetic, and the harness did not count it as a failure.
- **English working note in the AutoPilot turn 7 chat**: "All aspects shown. Save mastery." appears in a German chat. It is a plugin behaviour leak, not a content or phase failure.
- **Different backend builds and course hashes between the two runs**: the block content hash is the same in both, so the evidence applies to the current content.
- **Manual turn 1**: the learner was marked as having mastered goal 1 after one exercise with no non-orthogonal case and no zero vector. The closing task covers these later.
- **Manual turn 12**: the coach accepted the projection formula, a later goal, as the learner's own method. It was not used to teach.

No chat phase failed.

## 6. Fix items

The readings carry no blocking or fix label. The follow-up gives no reasons and leaves every listed finding unchanged, so none is "resolved by a change" or "declined with an accepted reason". I judged each on its merits. None changes an M9 outcome.

| Finding | Source | Disposition |
|---|---|---|
| B-only arguments: 20 vs 15.5 | path listed (E) | Neither. The rubric text "an argument developed for B counts as general" already settles it. Not blocking. |
| `sub-backward` transfer from item 3 | path listed (E) | Neither. The step text names bilinearity, so 16.75 holds under a careful reading. Not blocking. |
| "beide Beziehungen" ambiguity | path and level listed (E) | Neither. Both readings lead to proving both pairs. Not blocking. |
| `comp-largest` covers two requests | path listed (E) | Neither. At most 0.25 is at stake. Not blocking. |
| Simplification clause with no stated amount | path listed (E) | Neither. It is bounded to the affected derivation. Not blocking. |
| Whether exactly 17.0 passes | path listed (F) | Neither. All ceilings sit below 17 on either reading. Not blocking. |
| `comp-double` citation | level listed (E) | Neither. At most 0.25. Not blocking. |
| `perp-left` "beliebigen linken Kernvektor" | level listed (E) | Neither. The model solution earns the points with y alone. Not blocking. |
| Chat findings (English working note, Unicode, build hashes) | chat records | Neither. Not phase failures. Not blocking. |

## Remarks

- **note** · general · All four ceilings (16.75) are only 0.25 below the pass mark and rest on careful readings of rubric clauses; a lenient grader could cross the mark.
- **note** · perp-row, perp-left, perp-pairs · A script with structural arguments written only for B scores 20 under the recognisability clause but 15.5 under a strict reading of the 0.75 cap. The clause supports the 20 reading, but the rubric states both readings.
- **note** · sub-backward · A script that gives four products and c without justification, plus a correct item-3 generator argument, scores 16.75 or 20 depending on whether the one-sided argument counts as equivalent. The step text names bilinearity, so 16.75 is the careful reading.
- **note** · task item 3 · "Für den allgemeinen Nachweis brauchst du beide Beziehungen" does not say whether it means the two pairs or two relations to prove; both readings lead the learner to prove both pairs.
- **note** · comp-largest · One 0.25 covers two requests (the plane, and the dimension-3 uniqueness argument) with no split for a half-complete answer; at most 0.25 is at stake.
- **note** · scoring principle · A slip that simplifies later work forfeits carry-forward credit, but the amount is unspecified; it is bounded to the affected derivation.
- **note** · general · The pass mark's treatment of exactly 17.0 is not stated, and 17.0 is reachable by omitting the twelve unprotected 0.25-point steps; "Bestehensgrenze" normally means ≥17, and no ceiling is affected.
- **note** · orth-difference · A script that adds the vectors instead of using the cross term loses only 1.5 and scores 18.5; the cross-term identity is not protected, because the cap's second leg accepts a numeric probe alone.
- **note** · comp-double · It is unclear whether the cited C(Bᵀ)=N(B)^⊥ may be applied to the 1×4 matrix, which would make the double complement a pure citation; the model route is clear and at most 0.25 is at stake.
- **note** · perp-left · "einen beliebigen linken Kernvektor" could be read as requiring generality beyond y; the model solution pays full for the y argument and puts the general proof under `perp-pairs`.
- **note** · general · One structural argument is paid 1.25 + 1.25 + 2.0 = 4.5 points (22.5% of the total) across three steps; this is a weighting observation, and shared proofs are explicitly allowed.
- **note** · Zwei Unterräume / Die orthogonalen Paare der vier Unterräume nachweisen · The goal text does not state that an added row cannot enlarge the kernel; it follows from the nullspace definition.
- **note** · Das orthogonale Komplement eines Unterraums bestimmen · The "only if" dimension criterion is stated without its converse; the converse follows from the prior dimension goal.
- **note** · cards · Three correct single-origin cards are released at the right goals in both editions, there is no card for goal 2, and the unit-vector and zero-vector facts are not carded; this is a design wish only.
- **note** · general · English edition wording differs slightly (goal 3 title "Show which…", "Zeige" rendered as "Prove", "ausreicht" as "gives it") with no change in requirements or scoring.
- **note** · general · The level comparison rests on step-level links only and I cannot confirm the exam-item mappings from this packet; the workload (24 asks, about 60 minutes) is at the upper edge of fair.
- **note** · AutoPilot chat · Turn 7 shows an English working note ("All aspects shown. Save mastery.") in a German chat; it is a plugin behaviour leak and not a phase failure.
- **note** · general · The coach used Unicode math symbols outside TeX (1 turn in the manual run, 7 in AutoPilot); cosmetic, and the harness did not count it as a failure.
- **note** · general · The two chat runs used different backend builds and course hashes, but both match the block's current content hash, so the evidence applies to the current content.
- **note** · manual chat · Goal 1 was marked mastered after one exercise with no non-orthogonal case and no zero vector; the closing task covers both.
- **note** · manual chat · The coach accepted the projection formula, a later goal, as the learner's own method in goal 4's exercise; it was not used to teach.
- **note** · AutoPilot chat · No slip was planned in this run, so slip handling is verified only in the manual run; grading is identical in both modes.

Verdict: approved

