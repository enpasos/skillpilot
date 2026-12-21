# Acceptance · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`37b3558d-5f18-5e77-bdbd-1c9c0693b69f`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:58fc320e291b87e40faef781c0075a2fdb57a2d435efc7766f5086b0776be214` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `part-1-exam-path-2026-12-21.md` `sha256:051a0a0263fe147c4b393946e6abd05a84c18c2197e42ed636ca762936001a01`, `part-1-exam-level-2026-12-21.md` `sha256:192f58969a26467cb66f81412e6c3a814035d0e6f6909b1247303fc2a7844fd8`, `part-1-exam-chat-manual.json` `sha256:26198fc802f95963dec85c732eab4642d521e12360c19d7b19cbe20841e46645`, `part-1-exam-chat-autopilot.json` `sha256:f7cdd4997f3fa3b42d8e42c080d7da9738bbd4278304bef2f63ef9a2ab02a32f` |

The reader’s answers follow unedited.

## Answer

# Review of "Teil I verbinden" (M9)

I confirm the block as it stands. Two caveats: the 0.25-point margin below the pass mark, and a thin step in the manual walkthrough's (c) answer. Neither blocks. Every remark is collected at the end.

## 1. One idea
The big question is what you can say about a matrix without knowing it fully. All three goals answer it from different sides:
- reconstruct a matrix from its solution set,
- use a factor to find the nullspace and solutions without multiplying out,
- judge general statements with a reason or a counterexample.

Goal order is sound: the tools from goals 1 and 2 are used in goal 3 and in the exam, and no step leans on a later topic. I recomputed the worked examples in the German and English goal texts and the goal-card examples. They are correct, including the goal-1 variants (one direction, redundant direction, F excluded) and the goal-2 block factor.

The closing-task-only goals are used only in 3(c), as permitted.

Two transfers are not taught explicitly:
- a block factor with −I in the upper-right position (goal 2 shows only the lower-left +2I form);
- building a counterexample to "no such matrix exists" and the even-n family.

Both are reachable from the prior goals. Both walkthroughs bridged them.

## 2. Both editions
I spot-checked data and statements in goals, closing task, solution, scoring, cards and the prior texts: matrices, vectors, step weights, caps, ceilings and the 20-point sum. I found no divergence. Call 3 lists none, so there is nothing to resolve. The only wording difference is on card 2 ("must not enlarge the kernel" versus "must preserve the specified nullspace"), which is equivalent here.

## 3. Closing task
I verified the model solution independently: A, B₁ and B₂, c = (3,−1,0), x_p = (3,0,0,−1), the condition −b₁+4b₂+2b₃ = 0, F = [[I,−I],[0,I]], s = (3,1,0), verdicts (a)–(e), and n even. F is unique because M has rank 4. The steps sum to 20.

**Omission scripts.** Each omits the named core and supplies everything else, including correct bare answers.

| Performance | Script | Scoring | Total | Declared ceiling |
|---|---|---|---|---|
| `admissible-b` | B₁ and B₂ with probes and the excluded-column analysis, but no argument that N(B) has no further vector for admissible columns | `rebuild-choose` 0.25 + 0.25 = 0.5 (−3.25); `rebuild-forbidden` keeps 0.25 | 16.75 | 16.75 |
| `general-condition` | c(b) derived, only necessity proved | `factor-general` 0.25; vector plus condition capped at 0.5 (−3.25) | 16.75 | 16.75 |
| `general-condition` | same, but no general vector | `factor-condition` 0.25 only | 16.5 | below ceiling |
| `solution-through-factors` | no x_p or family; kernel, c, c(b) and a contradiction check present | six factor steps capped at 1.25 (−3.75) | 16.25 | 16.25 |
| `solution-through-factors` | multiply out CD and solve | `factor-special`, `factor-substitute`, `factor-complete` and the condition earn 0 | far below | — |
| `checked-counterexamples` | (e) complete, (b) shows only equal column spaces, (c) complete | `judge-column` 0.75, `judge-four` 1.5 (−3.25) | 16.75 | 16.75 |
| `block-transfer` | F and FM given, invertibility asserted without a reason, or a direct kernel proof without F | the three steps `factor-condition`, `factor-block`, `factor-block-special` capped at 0.75 (−3.25) | 16.75 | 16.75 |
| `incidence-proof` | (b) and (e) complete, (c) only the rank bound | `judge-column`, `judge-product`, `judge-four` capped at 3 (−3.25) | 16.75 | 16.75 |

All ceilings are exact and below 17. The computed report agrees.

**Valid different solutions** earn full credit:
- other third columns, a family argument, or direct solving for B;
- back substitution, C⁻¹, or a dimension argument for the condition;
- 1×1 or diag(1,0) versus diag(2,0) for (b);
- [[0,I],[0,0]] for (e) and for even n;
- B = 1rᵀ via a linear injective map for (c).

**Small slips:**
- c₁ = (2,−1,4): `rebuild-columns` loses 0.5, follow-through is full, total 19.5.
- Sign slip in a probe for (b): total 19.5.
- Sign slip in c₂ of the general vector: total 19.75.
- Sign slip in A's basis solution (the manual run): total 19.75.
- Exception: any slip in the forward substitution makes c₃ ≠ 0, because b was chosen consistent. A script that stops at "unlösbar" then lands at about 16.0–16.25 and fails; one that continues conditionally loses 0.25.

**Required-method bypass.** The derivation of the columns from the relations is guarded only by points (`rebuild-relations`, `rebuild-columns`, `rebuild-fixed`, at most 2.0). A correct bare A or an A built via [b,0,0]P⁻¹, plus checks and the B part, still scores about 18.0–18.25 and passes. Goal 1's central reconstruction skill is therefore not protected by a named indispensable performance.

**Chat scores:**
- The autopilot submission scores 20, which I confirm.
- The manual submission scores 19.75, with a 0.25 loss at `factor-block-special` for the sign slip. That grading follows the rubric.
- That 19.75 holds only if the (c) argument "B = 1rᵀ, uniquely corresponding to r ∈ ℝ³, a subspace of dimension 3" counts as the subspace and dimension proof. Under the strict reading of `judge-product`, the caps give about 16.5 (fail).

## 4. Level
The reading finds the level comparable to MIT 18.06 Exam 1 · Problems 1 to 4 and the other published exams, with items 1 and 2 above on justification and 3(e) and the n-question above on construction. I find that credible. I could not check the exam contents myself and rely on the reading. The workload is high (83–132 min estimated against about 70–95 min for the closest comparators, no time limit) but "comparable or above" is met. No exam item has the true/false-with-counterexample format; only its component steps are comparable.

## 5. Chat path
**Manual (AutoPilot off).**
- Entry: the learner chooses a topic.
- Instruction: three goals, each with two tasks, mastery saved only after learner work.
- Pause: state kept, goals 1 and 2 saved.
- Resumption: new session at goal 3, cards first.
- Assessment: no hints or verdict before hand-in, full task presented.
- Feedback: step-by-step grading, planned slip found and deducted once, follow-up question answered correctly.
- Next step: the learner chooses Teil II.

**AutoPilot.**
- The backend chooses goals 1, 2, 3 and the exam in order.
- The pause and resumption kept the active goal 3.
- The exam is scored 20, correct.
- The next area is chosen by the learner and the goal by the backend.

I found no lost state, no skipped skill and no early help in the assessment. The coach's mathematics in both runs is correct. The planned slip was graded correctly once, with correct follow-through. Both runs carry the current content digest.

Issues, all recorded as remarks and none a phase failure:
- the thin (c) credit in the manual run,
- the coach using exam statement (d) as practice in the autopilot run,
- no "no matrix exists" statement in the manual goal-3 practice,
- one Unicode "≤" in turn 13 (the recorded notation finding),
- the two modes ran on different backend commits.

## 6. Fix items
There is no blocking or fix item in the readings or in the English comparison. Call 3 lists no divergence, so nothing is open there.

- **Listed (E), `factor-block` cap wording.** Unchanged in the content. Declined with a reason I accept: "Ohne einen der drei Bestandteile … null" and the performance text "Umkehrbarkeit begründen" settle it, and the ceilings hold under either reading.
- **Listed (E), `rebuild-columns`** (in both readings). Unchanged. Declined with a reason I accept: the task expressly requires the route, and a componentwise solution that uses the relations is creditable. The bypass remains a note.
- **Listed (E), `factor-substitute` versus "Multipliziere nicht aus".** The rubric sentence settles it explicitly, so I treat it as resolved in text.
- **Listed (F), names A and B reused across items.** Each item defines its own objects. Declined, accepted.
- **Chat notation finding (one "≤" outside TeX).** Neither resolved nor declined, but it is cosmetic and the chat checks passed, so it does not block.

## Remarks
- **note** · `rebuild-columns` / general · Reading the columns from the relations is guarded only by points (at most 2.0). A correct bare A or an A built via [b,0,0]P⁻¹ plus checks and B still passes at about 18.0–18.25, so goal 1's central skill has no named indispensable performance, unlike the factor method.
- **note** · `factor-block` · The cap wording "Fehlt die geprüfte umkehrbare Umformung" can be read as absent or as incomplete. The three-component rule settles it as incomplete (script with F and FM but no invertibility reason ≈16.75, not 19.75), and the performance ceilings hold either way.
- **note** · `factor-substitute` · The task forbids multiplying out, yet the rubric tolerates an extra product check without penalty. The rubric is explicit, so no wrong grade results.
- **note** · general · Names A and B are reused with different meanings across items 1–3. Each item defines its own objects.
- **note** · `factor-condition` · The 3-point proof of the condition is coupled to the block part by the 0.75 cap, so a perfect first half of item 2 plus no F scores 16.75 (fail). This is explicit and tied to goal 2's block factor.
- **note** · general · Five of six ceilings sit exactly 0.25 below the pass mark, so a single mis-granted 0.25 flips an omission script to a pass. Graders must apply the caps exactly.
- **note** · `factor-complete` · Any arithmetic slip in the forward substitution yields c₃ ≠ 0. A script that stops at "unlösbar" loses about 4 points and fails, while a conditional continuation loses 0.25. This is intended and discoverable from the task's premise, but harsh against "small slips cost little".
- **note** · `judge-product` / chat phase assessment (manual) · The (c) answer asserts "subspace of dimension 3" through a unique correspondence with r ∈ ℝ³ without a closure argument. The coach itself noted this gap and still gave 0.75. I scored 19.75 accepting the parametrization. Under the strict `judge-product` cap it would be about 16.5 (fail).
- **note** · chat phase instruction (AutoPilot) · The goal-3 practice statement "no 3×3 matrix with C(A) = N(A)" is verbatim exam item (d), with a verdict before the exam. The follow-up 2×2 nilpotent statement foreshadows (e) and the n-question. The learner derived the answers, but the practice weakens the independence of those items (0.25 for (d)). The manual run used different practice items.
- **note** · chat phase instruction (manual) · Goal 3 was marked mastered after a true statement and a counterexample, with no "no matrix of this kind exists" statement, although the goal text includes that case. The exam later covered it successfully.
- **note** · chat phase instruction (manual, turn 13) · The coach wrote "≤" outside TeX (the recorded notation finding). It is one cosmetic instance and the checks passed.
- **note** · general · The two walkthroughs ran on different backend commits, course digests and harness files, although the block content digest, task fingerprint and rubric revision match. Both are valid for this content.
- **note** · goal "Über einen invertierbaren Faktor lösen, ohne auszumultiplizieren" · Only the lower-left +2I block factor is shown. The exam needs the upper-right −I form (F is unique), and sufficiency of the condition is not argued in the goal text. Both transfers are small and supported by prior goals.
- **note** · goal "Eine Aussage über Matrizen mit einer Begründung oder einem Gegenbeispiel beurteilen" · There is no worked pattern for building a counterexample to "no such matrix" (e), the even-n family, or the fact that equal column spaces do not give equal solution sets (b).
- **note** · cards · No card covers the block-row factor or the r = n − r dimension count, although both are tested.
- **note** · general (level) · The workload is high (about 83–132 min against about 70–95 min for the closest exam comparators, no time limit). Items 1 and 2 follow the taught examples with new numbers, and no exam item uses the true/false-with-counterexample format.

Verdict: approved

