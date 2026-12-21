# Acceptance · Kompression in einer guten Basis

| | |
|---|---|
| Block | Kompression in einer guten Basis (`d04f4760-2510-5e42-93e8-0ee7d2b46147`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:0dcb59b455d8fb13a06ddc598d3d93765d196194f2d186f7f4bf9c7c39fe7667` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u14-compression-path-2026-12-21.md` `sha256:133f794bd3c0e8ec63f8931b2d8183146f419f860f905e6334d1f5d97cf85293`, `u14-compression-level-2026-12-21.md` `sha256:793e2a79472a70c9d761492e824994fb92fe66c31e743a14b7befa18ae906493`, `u14-compression-chat-manual.json` `sha256:e4617abeadbd5adfe28af68129cd7f7e2bba6677ff526f60aefc7539129fa475`, `u14-compression-chat-autopilot.json` `sha256:724d1c9ba933948dd91ea374767c30a38036359685ef94155b6c4624ceb4add4` |

The reader’s answers follow unedited.

## Answer

# Review of "Kompression in einer guten Basis" (block 34, `u14-compression`) against M9

I recomputed every number of the task, the model solution, the goal-text examples and the scoring arithmetic. I found no mathematical error. The scoring steps sum to 10, and the three worked "one proof missing" examples each give 7.75. The digests of both chat runs, the path reading, the level reading and the computed numbers all carry the current content hash. I could not check the level reading's MIT exam references; I treated them as data.

## 1. One idea
The block teaches one idea coherently:
- **Setup:** signal as vector, basis change, keep some coefficients, error equals the dropped pieces.
- **Orthogonal case:** coefficients by dot product over squared length, error as a sum of piece lengths, selection by c²·wᵀw rather than |c|, reconstruction equals projection.
- **Non-orthogonal case:** coefficients need W⁻¹ or elimination, cross terms appear, and x̂ is not the nearest vector.
- **Worked examples:** the ℝ⁴, ℝ² and ℝ³ examples all check out. This includes W⁻¹ = [[−1,1],[4,−3]], the cross term 2·2·3·7, the projection error 9/25, and the "cross term can be negative" case.

Prior knowledge is sufficient:
- Elimination replaces W⁻¹ for 3×3.
- Pythagoras for the "closest vector" claim is in the projection goals.
- Nothing in a teaching step relies on a later topic.

## 2. Both editions
Call 3 lists no divergence, and my spot check agrees. Goal text, task, model solution, all eleven scoring steps, the three performances and the card match in numbers, conditions and what is asked. The only wording difference I saw is the Part III title (see remarks), which is navigation metadata. No divergence needs resolving.

## 3. Closing task
**Counterexample scripts.** For each named performance I built a script that omits its core and supplies everything else:

| Performance | Script | Steps earned | Maximum |
|---|---|---|---|
| `keep-pair-in-orthogonal-basis` | All lengths, the general rule, the magnitude rule (`comp-orth-size`) and an orthogonality check for a trial pair; the optimal pair is never named | `comp-orth-keep` 0.25; `comp-orth-coeffs` 0.5, `comp-orth-size` 0.25, `comp-orth-closest` 0.25 (trial plane counts); every Part 2 step and `comp-why` in full | 1.25 + 6.5 = **7.75** |
| `keep-single-in-non-orthogonal-basis` | Residual (16,5,10) with 381 for c₂, but "largest piece 236" or only two of three alternatives compared | `comp-single` 0.25 (no justified choice); cross-term explanation anywhere keeps `comp-why` at 1 | 10 − 2.5 + 0.25 = **7.75** |
| `cross-term-of-the-error` | Choice by 392/381/921 and row (10,6,10); no expansion of 381 versus 261 | `comp-single` 0.5 + 0.25 = 0.75 (capped); `comp-why` 0.25 + 0.25 = 0.5 (the two gated contributions drop) | 6.5 + 0.75 + 0.5 = **7.75** |

All three ceilings are below 8 and match the declared values; criterion 2 is met. The same total arises if only one of the two explanations is missing, as the rubric's third example says.

**Different valid solutions.** All score 10:
- Comparing all six pair errors and all three single errors directly.
- Elimination or F⁻¹ for the coefficients.
- Averaging, normal equations or direct minimisation for (23,11,23).
- Any valid probe value; the full valid set is g ∈ {0…4} ∪ {36…38}.

**Slips.**
- **Slip in Part 1:** c₂ = 3 instead of 4. The own pair equals the magnitude pair, and the rubric accepts the stated tie. Loss is 0.5 at `comp-orth-coeffs`, so 9.5.
- **Slip in Part 2:** 256+25+100 written as 391. It still stays below 392, so only the 0.25 row step is lost, giving 9.75.
- **Slip in Part 2:** f₁ᵀf₃ = 3. The sentence "Ein einzelner Rechenfehler beim Skalarprodukt … kein fachlicher Irrtum" prevents the explanation gate from firing, so the loss is ≤ 0.5, giving ≥ 9.5.
- **Consequential slip:** c₃ = 5. Own pieces are 225, 236 and 25, and the rubric's "own values" rule applies, so about 9.5.

The nearest-vector comparison is not a named performance. Omitting `comp-orth-closest`, `comp-closest` and the best-approximation part of `comp-why` still allows 8.75 (see remarks).

## 4. Level
The reading finds the level comparable. No MIT problem tests selecting coefficients, so the benchmark is inferred from constituent skills (coefficient expansion, projection, justification). The block's own text already contains the same constellation, so transfer demand is moderate. Workload is heavy: 41–69 minutes against about 20 for a Final problem. With no time limit this is not clearly unfair. I accept "comparable".

## 5. Chat path
**Manual (AutoPilot off).** Every phase is present.
- **Entry:** plain "continue", coach activates the goal.
- **Instruction:** two tasks with fresh data. The coach corrects the learner's false claim about w₂ versus w₄ length (both 20). Mastery is saved after learner work.
- **Pause:** state kept.
- **Resumption:** new session, card first, then the closing task with no hints or verdicts before hand-in.
- **Assessment:** the planned slip is 64 instead of 66 for the magnitude-rule error. The learner uses g = 36 (801 < 921), which is valid.
- **My score:** 9.75; the 0.25 off at `comp-orth-size` is defensible. Strictly, `comp-closest` ("mit Begründung") could lose another 0.25, since (23,11,23) was only asserted. The coach itself remarked that the justification could be rounder. So 9.5–9.75; the pass is unaffected. The coach caught the self-contradiction between Part 1 (64) and Part 3 (66).
- **Next step:** the learner chooses in chat. The coach first stated that choosing the whole course would auto-select a goal, then corrected itself. The correct state is recorded.

**AutoPilot.** Every phase is present.
- **Entry and assessment:** the backend chose the goal at entry and the closing task on resumption. The learner's submission is fully correct: g = 0 gives 400 > 236 > 225, errors 921 versus 225, and the cross terms 120/460 are right. The garbled line "332 + 60?" is self-corrected and is not a maintained error. The score is 10.
- **Next step:** the area is chosen by the learner, the goal by the backend (closing task of the A^T A block), and the coach continues.
- **Recorded finding:** Unicode mathematics outside TeX in 6 turns (discussed in the remarks).

No chat failure in either mode.

## 6. Fix, listed and note items
The readings carry no blocking or fix label. The follow-up defers everything without a reason, so I judged each item myself. None is resolved in the content, and I accept all as non-blocking because none changes a score:

| Item | Source | Status |
|---|---|---|
| Σ_{i≠j} without a factor-2 statement | Path reading, listed | Not resolved; accepted: the formula is correct for ordered pairs and the factor appears in 2·2·3·7 |
| `comp-why` wording "36 und 18 … entfällt" | Path reading, listed | Not resolved; accepted: context fixes it |
| "Welches Paar ist optimal?" | Level reading, listed | Not resolved; accepted: the intro fixes unchanged transmission |
| "bei y in Teil 2" | Level reading, listed | Not resolved; accepted: the rubric credits the explanation anywhere |
| Remaining notes from path and level readings | Path and level readings | Not resolved; none affects a score |
| English comparison | Call 3 | No divergence |

## Remarks
- **note** · general · The best-approximation comparison named in the catalog text is not a named performance. A script omitting all of it (`comp-orth-closest`, `comp-closest`, the best-approximation part of `comp-why`) still reaches 8.75 and passes; I accept this because the skill as stated (select, reconstruct, justify) is covered by the three performances.
- **note** · `comp-single` / `comp-why` · The cliffs are steep: one missing explanation costs 2.25 points and drops a script to 7.75; the text is consistent with this and with the declared ceilings.
- **note** · goal "Ein Signal mit wenigen Basiskoeffizienten annähern", error formula · The sum over i≠j does not state that ordered pairs carry the factor 2; the formula is correct and the R² example shows the factor (listed finding, not resolved, accepted).
- **note** · `comp-why` · "Ein Unterschied wie … 36 und 18 … entfällt" omits "in der orthogonalen Basis" when read alone; the context makes the reading clear (listed finding, not resolved, accepted).
- **note** · task Part 2 "Zwei Koeffizienten" · "Welches Paar ist optimal?" could be read as the best refit pair, where span(f₁,f₃) would give error 4/5 instead of 18. The intro (values transmitted unchanged) and "rekonstruierte Zeile" fix the reading (listed finding, accepted).
- **note** · task Part 3 · "bei y in Teil 2" can be mistaken for the pair case; the rubric credits the cross-term explanation anywhere, so no wrong score results (listed finding, accepted).
- **note** · task Part 2 "Probe" · No taught method for searching a parameter family; trial with elimination suffices, and the valid set {0…4, 36…38} is wider than the single model value.
- **note** · goal text / Part 2 · W⁻¹ is named as the tool, but computing an inverse is not in the secured prior goals; elimination is secured and accepted by `comp-coeffs`, and the learner is never blocked.
- **note** · Part 3 / `comp-why` · The necessity direction (a = b = 1) is not taught, carries only 0.25 and is gated by the two explanations.
- **note** · card · The back gives no selection rule for the non-orthogonal case (compare the actual residuals); it is correct but incomplete relative to what the task tests.
- **note** · level · No MIT problem tests selecting coefficients, so the benchmark rests on constituent skills; it is inferred, and I could not verify the exam references.
- **note** · level · Estimated workload of 41–69 minutes is well above a single exam problem; acceptable with no time limit.
- **note** · chat manual, next step · The coach wrongly promised that choosing the whole course would auto-select a goal, then corrected itself one turn later; the end state is correct.
- **note** · chat AutoPilot, recorded notation finding · Unicode mathematics outside TeX in 6 coach turns; the manual run was clean and no mathematical content is altered, so I accept it as non-blocking.
- **note** · chat manual, assessment · The 0.75 for `comp-closest` is generous because (23,11,23) was asserted rather than derived; the correct score is 9.5–9.75 and the pass is unaffected.
- **note** · chat AutoPilot, instruction · The first exercise (x = (8,6,6,4), c₃ = 0) gives the same pair under both rules and does not exercise the |c| versus length contrast; the contrast is covered by the goal text and the closing task.
- **note** · general, English edition · The Part III title differs in wording ("Eigenvalues at work, the SVD and changes of basis" versus "Eigenwerte, Singulärwerte und Basiswechsel"); this is metadata only and does not affect teaching content.

Verdict: approved

