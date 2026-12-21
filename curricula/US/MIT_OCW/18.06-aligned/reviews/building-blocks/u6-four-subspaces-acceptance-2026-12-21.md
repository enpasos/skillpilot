# Acceptance · Die vier Unterräume

| | |
|---|---|
| Block | Die vier Unterräume (`34250386-73cf-513e-951b-63228f1a5249`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:a4b1861ef18e1b7ed9797d6bce570afcfc40b9df3b6ef0209dad74b1c32ef6f5` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u6-four-subspaces-path-2026-12-21.md` `sha256:da89cf1d934efe950c9cd66e9d526e0931e97a9fd5bb1f2a5dc0f58125d61d3c`, `u6-four-subspaces-level-2026-12-21.md` `sha256:d4332b265fee3c24702908c584a4596d5c24d7bab03d328fb603541a1a973acc`, `u6-four-subspaces-chat-manual.json` `sha256:6d2f2151d6f92008fff36af3114f032532a2b6e1e079a45e4029ab57db39f003`, `u6-four-subspaces-chat-autopilot.json` `sha256:af7dc3690df62992e369261c2c51aedb5ea67431e7b31909a08316f3eed5a6c3` |

The reader’s answers follow unedited.

## Answer

## 1. One idea
The block teaches one idea coherently: what a single elimination, A → R with E tracked, tells you about all four subspaces. The order is N(A) from the free coordinates, then the four dimensions, then the row space from R, then the left nullspace and solvability from [A | I] → [R | E]. Each goal builds on the previous one, and no step uses a topic reserved for a later goal. I recomputed every worked example in the goal texts and in the prior-knowledge texts, and they are correct. These include the E of the 4×3 example, the rows (1,0),(2,0),(1,1) example and the 2×3 construction. The transfer from goals to closing task is mostly direct. The small gaps are listed in the remarks: the t-question, a construction with two free columns, and the independence of the rows of E.

## 2. Both editions
Call 3 lists no divergence. I spot-checked the goal texts, the closing task, the scoring wording, the caps, the ceilings and the cards, and found none either. Nothing is open.

## 3. Closing task
I recomputed the full model solution: U, s₁ and s₂, R, E, y, the t-value, the 3×4 construction and the refusal of the 4×3 case. All of it is correct. The steps sum to 20, and every ceiling is 20 − (steps of the performance) + partialPoints = 16.75, below the pass mark of 17.

Counterexample scripts, computed with the actual step language:

- **`nullspace-basis`.**
  - Script: correct s₁ and s₂ with derivation, independence shown, and spanning inferred from dimension only (0 points for that argument).
  - Group before the cap: 1.0 + 0.75 + 0 + 0.25 + 0.75 + 0.25 + 0.25 = 3.25. The cap limits the group to 0.75, so the total is 16.0 + 0.75 = 16.75.
  - Declared ceiling 16.75: holds, below 17.
- **`four-subspaces`.**
  - Script: one ambient space or one dimension for A is missing, everything else correct (M, the invertible case, the refusal and the sums).
  - Uncapped total is 3.75; the cap gives 0.75. Total 16.75.
  - Declared ceiling 16.75: holds.
- **`row-space-from-r`.**
  - Script that reads weights by solving instead of reading at the pivots: 1.5 + 0.25 + 0 + 0.25 = 2.0, capped to 0.5, total 16.75.
  - Script missing the row-space justification: 3.5, capped to 0.5, total 16.75.
  - All three parts missing: 16.25 + 0.25 = 16.50.
  - Declared ceiling 16.75: holds.
- **`left-nullspace-from-e`.**
  - Script with no E, y from Aᵀy = 0 and the dimension m − r: 0 + 0.5, total 16.5.
  - Script with a complete E and a row check, but y from the transposed system: 0.25 + 0.5, total 16.75.
  - Declared ceiling 16.75: holds.
- **`left-nullspace-condition`.**
  - Script with the condition, necessity and the violating b, but no sufficiency: tier "at least one direction" gives 0.75, total 16.75.
  - The tiers read as exclusive totals. The no-proof tier is 0.25 + 0.25, and a proved direction adds 0.25 for 0.75.
  - If a grader read the counterexample as additive, it would give 17.0 and a pass. I judge the exclusive reading correct, but the margin is 0.25 and the sentence should say so explicitly.

Other correct methods:
- **Credited:** special solutions read from R, any other valid column pair, a different complete E, sufficiency by explicit solution or by equal dimensions, Task 5 via orthogonality or via column relations, and the completeness argument via "E invertible". The AutoPilot run's version of that last one was credited.
- **Not credited, but expressly required by the task:** spanning by dimension alone, weights found by solving, and y found without E.

Slips:
- Slip in s₂: about 19.5.
- A dimension slip: 19.5.
- A last-entry slip in R: 19.5, or 19.25 without the stated contradiction.
- A wrong entry in a non-critical E row: 19.75.
- A sign transcription slip in the condition: 19.5.

Bypass observations:
- `row-combination` accepts a bare "Pivotkoordinaten (2,1)" for 1.75 points.
- The explicitly asked link b₂ = 2z₁ + z₂ is not required.
- Both are weak but are not ceiling errors.

## 4. Level
The level reading says the task is above the exams. This is acceptable under "comparable or above". Skills 1 and 2 (nullspace basis; the four subspaces and their dimensions) are benchmarked directly. The row-space basis, the left-nullspace basis with the solvability condition, and matrix construction are inferred only from constituent skills. The workload is estimated at 54–84 minutes, comparable to or above a whole quiz, but the task is untimed and confined to one chapter, so I do not call it unfair.

## 5. Chat path
- **Both modes.** Entry, instruction, pause, resumption, assessment, feedback and next step are present in both. State is kept across the pause: activeGoal and mastered goals match at pause and resumption. Mastery is saved only after learner work, the closing task is shown without hints, and exactly one evaluation read follows hand-in.
- **AutoPilot.** The backend chooses goals 1 → 2 → 3 → 4 → closing task. I recomputed the 20/20.
- **Manual.** The learner chooses the next goal in chat. I recomputed 19.75 for the planned slip d = 4 (correct is d = 5). Deducting the whole 0.25 step is permitted, and 19.875 would also be defensible.
- **Recorded findings.** The English working note and the Unicode notation are discussed in the remarks. Neither is a phase failure.
- **Unrecorded issues.** Several further issues are in the remarks. None changes a grade or a state, and none is a phase failure.

## 6. Fix items
- No item carries the label blocking or fix.
- The follow-up decisions leave every listed finding and note unchanged, with no reason given.
- The listed items L1–L5 (all from the path reading; call 2) and L7 (the level reading's t-question wording) are therefore neither resolved nor declined.
  - L1: "Herleitung" vs checking by substitution.
  - L2: the `left-condition` tier.
  - L3: "ersetzt nicht das Ablesen".
  - L4: `left-rows`.
  - L5: "fünf Schritte".
  - L7: the "jeweils" wording in the t-question (task item 3), flagged in the level reading.
- I judge each as not keeping the block from M9: every ceiling holds under the structurally consistent reading, and each ambiguity is resolved by the task wording or sits inside a tier that cannot move a script across 17. The one exception is L2, where the margin is only 0.25.
- All the points are carried into the remarks below.

## Remarks
- **note** · null-basis · The boundary between "Herleitung der Basislösungen" (full credit) and "bloße Prüfung durch Einsetzen" (0.25 each) is undefined. A script with its own U and verified s₁, s₂ but no displayed back-substitution is either capped at 16.75 or scores about 19.5. The cliff is large and the wording should be made explicit.
- **note** · null-construct · "die fünf Schritte aus Aufgabe 1 und der Konstruktion in Aufgabe 5" miscounts. Task 1 has four steps and the performance has five steps in total. The group is unambiguous (the five steps of the performance), so the cap is unaffected.
- **note** · left-condition · The one-direction tier (0.75) does not say that it includes the violating-b credit. The exclusive-tier reading gives the declared ceiling 16.75, whereas an additive reading would give 17.0 and a pass. Only the sentence needs fixing.
- **note** · left-basis · "Sie ersetzt nicht das Ablesen" is cryptic. The task's expressly required reading from E and the 0.5 tier settle it, so the ceiling is unaffected.
- **note** · left-rows · Three asks (relation check with "left" explanation, the (6,−3,3) combination, uniqueness) share 0.25 with no partial rule. The effect cannot cross the pass mark.
- **note** · row-combination · The explicitly asked link "b₂ aus z" is not scored, and a bare "Pivotkoordinaten (2,1)" earns 1.75. The interpretation can be skipped without loss.
- **note** · general · The caps tie 3.25+ points to single 0.25 sentences, for example the one-dimension justification, the ambient-space assignment or the row-space justification in `row-same`. One omitted sentence fails an otherwise perfect script. This is the declared design and the ceilings are arithmetically correct.
- **note** · row-same · Two asks (reversible row operations and the triple-set comparison via a column) are bundled in 0.25 and both are needed. Half of the work earns nothing.
- **note** · Task 3 item "t" · Goal 3 does not teach the step "same display for every input ⇔ equal coefficient rows". The free weight on the always-zero z₃ is not discussed. "alle … Werte … jeweils eine Kombination" suggests several t-values, but only one exists. Both chat learners solved it unaided.
- **note** · Task 5 / `nullspace-basis` · The only construction taught is a rank-1 example with one free column in goal 2. Task 5 needs two independent free columns and two determined ones. The performance maps the construction to goal 1 although goal 2 teaches it.
- **note** · Eine Basis des linken Nullraums bestimmen · The independence of the m − r rows of E is asserted ("Produkt invertierbarer Schritte") without the short derivation. The task needs only one nonzero row.
- **note** · cards · There is no card for goal 1 or for the [A | I] → [R | E] method. Card 3 says "eigene Pivotspalte" without "where the others have 0". In the walkthroughs the program rated the cards "known" in the learner's place, so card content and spacing were not exercised.
- **note** · general · Level evidence for the row space, the left nullspace and construction is inferred from constituent skills only, because no MIT item asks for them directly. "Above" is acceptable, but the benchmark is indirect for three of five skills.
- **note** · general · The level reading says the task has no English edition, but one exists and call 3 compared it. This is a misstatement in the reading and does not affect the edition equivalence.
- **note** · practice link (MIT Final exam Problem 1) · The level reading reports that the published key's nullspace vector for part (c)–(d) is invalid. I could not verify this. If true, the learner is pointed at a key that can mislead, and the block gives no warning.
- **note** · chat manual, instruction (turn 0) · The coach's own task asserted that a vector with first entry 5 lies in N(A); the correct first entry is 7. The learner caught it and the coach retracted it cleanly. The harness did not record this.
- **note** · chat manual, turn 2 · An English working note ("Your evidence is complete. Write mastery.") appeared in the learner-visible German turn. The harness recorded it as a finding. It does not affect grading or state, and it is not a phase failure.
- **note** · chat, both modes (notation) · The coach wrote maths in Unicode outside TeX in 1 turn (manual) and 6 turns (AutoPilot), unlike the course texts. It is presentation only.
- **note** · chat manual, goal 2 and goal 3 turns · The coach introduced "Nullraum steht senkrecht auf dem Zeilenraum" (a Part II topic) in an aside. Goal 2 was mastered without practising construction. The learner then solved Task 5 by orthogonality, which was credited as a valid alternative. Task 5 success in manual mode is therefore not evidence for the secured route, whereas the AutoPilot run practised construction in goal 2 and used the secured relation method.
- **note** · chat manual, goal 4 mastery · The coach said "beide Richtungen gezeigt" on the basis of one solvable and one unsolvable instance. General sufficiency and completeness of the basis were first elicited in the closing task. The learner succeeded.
- **note** · chat manual, feedback · The per-task breakdown groups the construction and refusal credit under tasks 1 and 2, so "Aufgabe 1 (3,75 von 4)" lists items that sum to 3.5. The full-step deduction for the d slip is permitted but at the strict end.
- **note** · general (chat evidence) · The only planned slip was terminal (d), so no consequential-error grading was tested in chat. AutoPilot had no slip. The two walkthroughs ran on different backend builds and course hashes, with identical block content, material fingerprints and rubric and task revisions.

Verdict: approved

