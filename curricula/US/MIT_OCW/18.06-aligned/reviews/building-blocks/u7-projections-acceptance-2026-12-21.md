# Acceptance · $A^{\mathrm T}A$ und Projektionen

| | |
|---|---|
| Block | $A^{\mathrm T}A$ und Projektionen (`161cf88d-9efa-5ff0-b733-21ab2dc74ef8`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:3f88c87321cfafcd7985754832809af0ef2556d438dd13fabcfc5abff706e1bc` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u7-projections-path-2026-12-21.md` `sha256:aa79ab60ec9c51ba40571b9c944a680231b963e0cd32e40adce2548d8d1daceb`, `u7-projections-level-2026-12-21.md` `sha256:0511ab6eae0c764b75ff58f4fcdd5525bd0096cfef0f257e7154ce96dc093490`, `u7-projections-chat-manual.json` `sha256:e406d2008e46d77c2d00d7fbe3b83ea632991b4651166a6adcfaac09d376ee52`, `u7-projections-chat-autopilot.json` `sha256:c84f2ee01d0e6364ba54417d178e1588e53204bc6c3c3f0f9f749c4af07da49e` |

The reader’s answers follow unedited.

## Answer

## Verdict summary

I found no blocking problem. The ceilings hold, the two editions agree, the closing task proves the abilities it claims to, and both chat walkthroughs are complete and sound. I list several non-blocking weaknesses in the remarks.

## 1. One idea

The block teaches one idea in a sound order. Goal 1 gives N(AᵀA)=N(A) and invertibility. Goal 2 is the one-column case. Goal 3 gives the normal equations with uniqueness from goal 1. Goal 4 packages everything as P and I−P.

I recomputed every worked example, comic and pilot answer in goals 1–4, and every model-solution number in items 1–4, and found no arithmetic error. Each teaching step uses only what is secured at that point. The 2×2 inverse in goal 4 is the one gap (see remarks). The big question is answered by goals 2–4, and the closing task asks for each goal.

## 2. Both editions

I compared the goals, comics, closing task, model solution, step splits and caps, performance ceilings and cards. I found no divergence, which confirms call 3. The German and English texts are the same on numbers, caps, splits and the stated slip and follow-through rules. No divergence needs resolving.

## 3. Closing task

The weights sum to 4.75 + 4.75 + 5.5 + 5.0 = 20.

**Counterexample scripts, one per performance**

- **`gram-invertibility-and-rank`**
  - Omission script: t=3 from column dependence (`ata-backward` 1.5), A^TA and x=(3,−1), bare ranks, bare AA^T and M^TM answers, no nullspace argument.
  - The item-1 group cap of 1.25 applies, so the ceiling is 20−4.75+1.25 = **16.5**.
  - A valid alternative (x first, then t via N(A)≠Z) scores 20. A slip of 90 for a₂·a₂ scores 19.75.
- **`line-projection-and-error`**
  - Omission script: x̂, column 2 of P, c, P²=P and the −3a argument, but no p, e or probe.
  - `line-error` alone allows at most 0.25 here. The shared 3.5-of-7 cap with `plane-error` absorbs it, because the missing line probe triggers the cap.
  - The ceiling is **16.5**, so the declared partial of 0 is effectively right.
  - Minimising ‖b−ca‖² earns `line-hat`. A slip a^Tb=14 with an honest failing probe loses at most 0.5.
- **`column-space-projection-and-error`**
  - Omission script: bare p and e, no uniqueness reason, no probes.
  - `plane-normal` ≤0.25 and `plane-error` ≤1.25 (the cap when either fact is missing), so the ceiling is **16.75**.
  - Finding the coefficients another way and then showing independence from rows 1 and 3 scores 20. A slip of 8 for an A^Tb entry costs about 0.5.
- **`both-residual-checks`**
  - Omission script: bare p and e in both items.
  - `line-error` ≤2, `plane-error` ≤1.5, and the shared cap is 3.5. The ceiling is **16.5**.
- **`projection-matrix-derivation`**
  - Omission script: bare formula, normal equations from item 3, invertibility from item 1, no passage from b to p.
  - `pmat-derive` ≤0.75, so the ceiling is **16.75**.
  - The basis-matrix N route scores 4. A sign slip in (AᵀA)⁻¹ costs 0.25 in `pmat-build`, and later steps follow through on the learner's own P.

All five declared ceilings are true, and every one is below 17. The computed criterion-2 numbers hold. Other correct methods receive full credit where the task does not prescribe a method. The task does prescribe the length argument, the nullspace route, the normal equations for the shift, and the item-4 evaluation "aus P und I−P". The rubric enforces exactly these.

## 4. Level

The level reading is "comparable overall", above the exams in S1 (the proof demand) and S4 (the concrete plane P, I−P, derivation). I accept this. It is not below the MIT problems on any skill.

## 5. Chat path

**Manual mode (AutoPilot off)**
- **Entry:** the coach offered two goals and the learner chose in chat.
- **Instruction:** each goal began with a question and no early verdict.
- **Pause and resumption:** state was kept across the new session, and the coach resumed at the normal-equations goal.
- **Assessment:** the task was presented with no pre-judgement, and the evaluation was read after hand-in.
- **Score:** I got 19.75–19.875 independently. The coach gave 19.875, with half credit for the planned sign slip in d. That is defensible.
- **Feedback and next step:** the feedback was accurate, and the learner chose the next area in chat.

**AutoPilot mode (AutoPilot on)**
- The backend started goal 1 and switched goals after each mastery save.
- Resumption landed on the stopped goal.
- The learner's submission scored 20/20, which I confirmed.
- The next goal was set via focus.

Every phase completes in both modes, and no phase failed. I discuss all recorded findings and weaknesses in the remarks below.

## 6. Fix items

The readings carry no blocking or fix item. The follow-up leaves everything unchanged and gives no reasons of its own, so I decided each listed item myself.

| Listed item | My verdict |
|---|---|
| `line-error` equivalence clauses | Declined with a reason I accept. The shared cap makes the ceiling 16.5 under either reading. |
| `plane-normal` / `plane-error` uniqueness swing | Declined with a reason I accept. The task text allows the Rechenweg to carry the proof. The swing is 3.25 points and chat did not exercise the ambiguous case. |
| `ata-sizes` bare answer | Declined with a reason I accept. The cap is reached through `ata-backward` alone. |
| `ata-wide` exclusion of C(AAᵀ)=C(A) | Declined with a reason I accept. The task expressly requires the nullspace route. |
| Level reading, `plane-normal` substitution routes | Same as the uniqueness item. |

## Remarks

- **note** · `line-error` · Listed item on "concrete" versus unevaluated p and e: accepted; the shared cap keeps the ceiling at 16.5. The accepted check a^Tb=(a^Ta)x̂ is an identity and cannot expose a slip in the concrete e.
- **note** · `plane-normal` · Listed item on the uniqueness swing: accepted. A correct forced elimination without the word "unique" must be credited, but a mis-grader could swing the score by 3.25, and neither chat run exercised that case.
- **note** · `plane-error` · Same uniqueness and shared-cap interplay as above; one missing sentence or probe moves the result from about 20 to 16.5–16.75. The design is steep but consistent.
- **note** · `ata-sizes` · Listed item: it is unstated whether a bare "4×4, rank 4, invertible" earns the 0.5. The ceiling is unaffected.
- **note** · `ata-wide` · Level-reading listed item: accepted. The nullspace-based derivation is credited, and only C(AAᵀ)=C(A) alone is rejected.
- **note** · `ata-reason` · The length argument, the core proof of goal 1, is worth only 0.25 and is in no indispensable performance. A script that cites N(AᵀA)=N(A) without proof still scores 19.75.
- **note** · general · Steps outside every indispensable performance total 3.0 points. A script that skips the concrete P, I−P, c, d, the backward questions and the line-matrix parts still reaches 17. The "use its properties" half of goal 4 is not protected.
- **note** · `pmat-build` · The 2×2 inverse is used in goal 4's example and in the model solution, but no listed goal teaches inversion. The task offers the column-wise and normal-direction routes, so the task can still be walked.
- **note** · `pmat-backward` · The coach's post-hoc ruling in the manual run accepted the Aᵀv=0 route for d. The task wording says "aus P und I−P". The ruling is more lenient than the text; the rubric is vague here.
- **note** · chat phase instruction (manual, turns 4–14) · The coach never had the learner do the zero-projection parameter questions (goals 2 and 3) or the Pv=0 question (goal 4) before saving mastery. The goal texts include them and the closing task asks them; the AutoPilot coach did cover them.
- **note** · chat phase instruction (manual, turn 11) · The learner's goal-3 reply led to P and the "do not split the inverse" question. The coach answered with goal-4 content before that goal was active. The answer was accurate.
- **note** · chat phase instruction (manual, turn 14) · The coach's side answer on trace=rank uses the trace, a topic reserved for a later goal. It was an aside outside the goal's mastery.
- **note** · chat phase instruction (AutoPilot, turn 7) · Recorded finding: a visible English working note ("All correct; save mastery.") appeared before the German verdict in the same turn. It is a coach-host language slip, absent from the manual run. No phase was harmed and no verdict was early, but a learner would see it.
- **note** · chat phase feedback (manual) · The planned slip sat in the last step, so no consequential-error grading was ever exercised in chat. The learner also asserted a false confirmation (the "12" check) without cost.
- **note** · general · The manual and AutoPilot runs used different backend builds, harness scripts and course hashes (the check counts differ: 26 versus 28). The block hash is identical, but the manual run was never re-checked under the newer harness.
- **note** · cards · The cards were rated "known" by the test program, so card practice was not actually walked. The cards are mathematically correct, but their origin goals are not named, and card 4 writes c where the goals use x̂.
- **note** · general · The level reading names the linked exam "Quiz 2", while the course links "Exam 2". The estimated workload is 46–70 minutes against about 36 proportional minutes for the nearest exam problems, which is heavy but not unfair without a time limit.

Verdict: approved

