# Acceptance · Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$

| | |
|---|---|
| Block | Positiv definite Matrizen, Ellipsen und $A^{\mathrm T}A$ (`d093d65a-097b-59c9-8b24-87fd37b76b4f`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:39fa540f979fc6bf92c88dc2480d90ec682064b586a9c88c95e263f377a33a33` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u12-positive-definite-path-2026-12-21.md` `sha256:5932583f6ab56f6c561d6d5407367cb7a202029e1a0ba9b8201fcff0dbdcb36b`, `u12-positive-definite-level-2026-12-21.md` `sha256:4676e3f40293bb4513fd1bc9d746549a3a57043d03545c83e25977647501ae6c`, `u12-positive-definite-chat-manual.json` `sha256:7a48f708712c94fa4732ae2245d635005effa6da16bac4850683b1335418f25b`, `u12-positive-definite-chat-autopilot.json` `sha256:2aef428dfd50f1a8def91a4bf77f27fb1ade9bf6ff58ad78b5385a9e4ce93a8d` |

The reader’s answers follow unedited.

## Answer

## Review of block u12 "Positive definite matrices, ellipses and AᵀA" against M9

I recomputed every number in the task, the model solution, the goal texts and the scoring, and found no mathematical error. All numbers also agree between the German and English editions. The checks covered the minors 1, 6, 6c−1, the eigenvector (3,−1,6), the weights 1, 6, 11/6, AᵀA = [[19,19],[19,33]], k = 6 with kernel (5,−2), C(5,−2) = −4 and the bound 1/9. They also covered E (30 and 4), F = (1/53)[[232,70],[70,457]], H (14 and −12) and the point values −312 and −53. The weights sum to 6.00 + 4.75 + 9.25 = 20.

### 1. One idea
The idea is coherent: how to recognise positivity of xᵀAx, how to build positive definite matrices without computing, and which shape belongs to them. Goal 1 gives the tests, goal 2 the constructions, and goal 3 the ellipse and hyperbola. No step relies on a topic reserved for a later goal.

Goal 1 is very dense: four tests, the LDLᵀ uniqueness proof, the semidefinite and indefinite cases, and minima. It is still workable.

### 2. Both editions
Call 3 lists no divergence. My own spot checks of the goal texts, task, solution, scoring steps, performances and cards found none either. The wording "Nullrichtung" (German) against "isotropic direction" (English) in `ell-hyperbola` means the same thing, because the same sentence requires d ≠ 0 and a verified dᵀHd ≤ 0. This is not a divergence.

### 3. Closing task
I constructed omission scripts for each performance. All supply every other step, including correct bare answers and facts transferred from other items.

- **`weighted-squares-of-k2` (`pd-three`):** the script gives K₂ positive definite by minors (`pd-decide` .25) and c > 1/6 (`pd-param` .5). It gives the eigenvector (3,−1,6) (`pd-border-pair` .25) and semidefiniteness at the border by a limit argument (`pd-border-semi` .5). It states "zero set is a line at the border, only the origin for K₂" without squares (`pd-three` ≤ .25). It concludes the origin is the minimum from positive definiteness (`pd-energy` .5), and also gives N (`pd-fails` .25) and (−4,1) (`pd-negative` .25). That is 2.75 for item 1, so 2.75 + 4.75 + 9.25 = **16.75**.
  - A valid alternative via LDLᵀ and Lᵀx earns full marks, 20.
  - An arithmetic slip such as 13/6 instead of 11/6 costs 0.5 in `pd-three`, giving 19.5.
- **`sum-of-two-gram-matrices` (`build-two`):** the script has ‖Bx‖² + ‖Cx‖² and both kernels but never intersects them. Item 2 gives .5 + .25 + .25 + .25 + .25 = 1.5, so 6.0 + 1.5 + 9.25 = **16.75**.
  - A stacked 4×2 matrix with independent columns earns 3.5, giving 20.
  - Writing the kernel of C as (7,2) instead of (7,−2) costs 0.5, giving 19.5.
- **`axes-of-ellipse-e` (`ell-axes`):** the script gives the eigenvalues 30 and 4 (.5), and bare checked endpoints (`ell-ends` .25), the level-4 lengths (`ell-scale` .25) and everything else. Item 3 gives .5 + .25 + .25 + 3.5 + .75 + .25 + .5 = 6.0, so **16.75**.
  - E = 4I + vvᵀ with v = (1,5) earns the full 3.75, giving 20.
  - A slip of 1/30 for 1/√30 costs 0.5, giving 19.5.
- **`matrix-of-given-ellipse` (`ell-backward`):** the script gives the eigenvalues 9 and 4 but no F (.25), so **16.75**.
  - SΛS⁻¹, or 4I + (5/53)wwᵀ, earns 3.5, giving 20.
  - A lost 1/53 after visible normalisation costs 0.5, giving 19.5.

All four ceilings of 16.75 are below the pass mark of 17, and the computed criterion-2 numbers hold. Bare answers with no evidence are not a loophole, because the task requires "Rechenweg", "leite her" and "zeige". A bare answer with a verifying check, such as F(2,7) = 9(2,7), is itself a valid derivation. Computing the sum explicitly in `build-two` violates the task wording and falls under the 0.25 cap for a missing kernel proof.

### 4. Level
The level reading confirms "comparable" and I accept it. The workload is the weak point: about 32 deliverables and roughly 70–125 minutes, against 60 minutes for a whole MIT quiz. The task states no time limit. The ellipse part (about 9 of the 20 points) has no MIT counterpart, so its level is inferred. The task is mostly near transfer. Step by step, nothing is clearly below the exam level.

### 5. Chat path
Both modes run entry, instruction, pause, resumption, assessment, feedback and next step.
- **Mastery:** it is saved only after learner work.
- **Hand-in:** no verdict or score before hand-in, and no solution in the presentation of the task.
- **State and receipts:** state survives the pause, and the receipts match the fingerprints.

I scored both submissions independently and agree with the coach. The manual run gives 19.75, with the single deduction for 34 instead of 33, which costs 0.25 in `build-ata`; I found no other error. The AutoPilot run gives 20. The coach's feedback and its answer on the slip were correct.

Weaknesses (listed in the remarks):
- Goal 1 was certified in both runs on 2×2 evidence only.
- The manual run used an older backend build.
- The follow-on grading rule was not exercised.

### 6. Fix items
- No finding of any reading is labelled blocking or fix.
- The listed (E) items are unchanged in the content, and the follow-up gives no reason of its own. I accept the readers' own reasons for the labels: the wording settles each case and no pass/fail outcome flips.
- The notes remain and are all non-blocking.
- No divergence between the editions exists.

## Remarks
- **note** · `pd-three`, `build-two`, `ell-backward` · The 0.25 "passender/begründeter Teilansatz" is undefined. A script that computes the forbidden explicit sum in `build-two` gets 0 or 0.25, and the sentence "Zeigt die Rechnung schon … positiv" could be misread to credit it fully. The ceiling 16.75 is unaffected.
- **note** · `pd-three` · A fully correct decomposition drops from 3.5 to at most 0.25 if the zero-set comparison is "missing". The step says no separate sentence is needed, so a careful grader is not misled.
- **note** · `ell-axes` · One mislabelled eigenvalue–direction pair can be read as an incomplete assignment (cap 0.5) or as a labelling slip (−0.5). The slip wording and the `ell-ends` check settle it.
- **note** · `build-dependent` · "Die Rechnung verwendet die Spaltenbeziehung" could literally penalise the taught elimination or 2×2-minor route. The weight is only 0.25.
- **note** · `ell-hyperbola` · "Nullrichtung" (German) and "isotropic direction" (English) could be misread as the zero vector. The requirement d ≠ 0 with a verified dᵀHd ≤ 0 settles it.
- **note** · general · Only four performances carry the ceilings. The inverse and shift transfer (`build-inverse`), the hyperbola, the circle, `pd-param` and `pd-fails` together carry about 3 points and can be skipped while still passing at 17. The inverse skill of MIT Exam 3 Problem 2 is therefore not enforced.
- **note** · cards · Only three cards exist. None covers sums, the inverse, the construction of F or the hyperbola.
- **note** · task item 3, `ell-backward` · F uses the same direction pair as the worked example in the goal text and the prior projector example. This lowers the demand but does not affect the grading.
- **note** · goals 1–3 · Minor teaching gaps from call 1:
  - the 3×3 border case is stated only abstractly;
  - the multipliers of the 3×3 example are not computed;
  - M⁻¹ − cI is not worked;
  - the converse c ≤ 0 for BᵀB + cI is not modelled;
  - the circle converse is not stated.
  All are bridgeable from the taught tools.
- **note** · general (level) · The estimated workload of about 70–125 minutes exceeds the proportional time of the linked MIT problems and a full quiz. The learner's time budget is unknown, so fairness cannot be confirmed or refuted.
- **note** · task item 3 (level) · No MIT exam item tests ellipse or hyperbola geometry, so the level of that part is inferred. The tail of Final Problem 6(c), on why AAᵀ of a tall matrix is singular, is not asked.
- **note** · chat instruction, goal 1 · In both runs mastery of goal 1 was saved on 2×2 evidence only. The 3×3 completing the square and the border family, worth 3.5 points plus 0.75, first appear in the closing task. Both learner models still did it correctly.
- **note** · chat entry to next step (manual run) · The harness finding "coach wrote mathematics with Unicode symbols outside TeX in 8 turns" is unresolved in this run. The AutoPilot run shows consistent TeX. It is a presentation defect only.
- **note** · chat, both runs · The manual run was made on backend commit 47fd994 and course hash ebc1f25…, while the AutoPilot run used commit 0468305 and course hash ac68dae…. The harness script hashes also differ. Both match the block's content hash, but the two modes were not run on one system state.
- **note** · chat next step (AutoPilot) · The coach says the singular value decomposition is "in der MIT-18.06-Reihenfolge der direkte nächste Schritt". In 18.06, Lecture 28 (similar matrices) comes between positive definiteness and the SVD, and the course's own area list also puts similar matrices first. The statement is minor and false.
- **note** · chat feedback and pause · The planned slip was a leaf result with no dependent steps, so the follow-on grading rule was not exercised in chat. Both pauses fall between goals, and no mid-goal or mid-task pause was tested.

Verdict: approved

