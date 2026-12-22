# Acceptance · Teil II verbinden

| | |
|---|---|
| Block | Teil II verbinden (`8e630992-f976-5d0e-9b9a-25a1b98e60a8`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:eb644a644ee29678c0ba9febb93d83955c63f6620aa4eb0c4e16394f90b2fdcb` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `part-2-exam-path-2026-12-21.md` `sha256:09ef9e9158aa4e21e920725ca47560de295816c102cdffdaf094ce321bc79151`, `part-2-exam-level-2026-12-21.md` `sha256:e838888a658013d150e1aa78b2bca01ca442bdb99cd05a498f44981ad38ea4e7`, `part-2-exam-chat-manual.json` `sha256:be247e90bb2a313d4aec87ad718732e4f08800e5d96d719232dd078e0d66cc85`, `part-2-exam-chat-autopilot.json` `sha256:5c3eec236ccd0ceb680cf4f8411d1c9200a09b8e66141b59aabb41235d27a20e` |

The reader’s answers follow unedited.

## Answer

# Review of block "Teil II verbinden" (block 26, MIT 18.06 aligned)

**Evidence binding.** Path reading, level reading, criterion-2 numbers and both chat records carry the current `contentSha256` (eb644a…) and the same prior-knowledge digest. Nothing is stale. The two chat runs used different backend commits, course digests and harness versions, but both are bound to this block content (see remarks).

## 1. One idea

The block asks one question: what do projections, determinants and eigenvalues say about each other? Each of the three goals answers it with the same device, a good basis that makes the problem diagonal.

I recomputed every worked example in the German and English goals and every figure in the model solution. These all hold:
- The 3×3 projection and its reflection, the oblique projection, and the six-dimensional trace measurement.
- The tridiagonal families, including the (t,p) measurement example.
- The Gram–Schmidt example and the normal-vector example.
- The task data, including the coefficient r²/(r−s).

No step relies on a topic reserved for a later goal. Every prior item used is in the listed prior knowledge.

Two small gaps remain, as the path reader found. The exclusion of other c in the growth-5 search is only indirectly modelled. The symbolic corner x is taught only through numeric start vectors. Both are bridgeable from the taught coefficient-check warning and the decomposition technique.

## 2. Both editions

Call 3 lists no divergence. My spot checks of the goal texts, the task, the model solution, the scoring wording and the six cards agree with that. The only difference is idiom ("strictly larger in size" against "übertrifft im Betrag"). No divergence needs resolving.

## 3. Closing task

**Ceilings.** Step sums are 7.75 + 6.0 + 6.25 = 20. I recomputed all six ceilings, which are 16.75, 16.75, 16, 16, 16.75 and 15.5, and each is attainable and below 17.

**Counterexamples.** I built these scripts, each supplying everything except the named core:

- **`idempotent-eigenvalues`.**
  - Counterexample: the script states 0 and 1 and justifies the action on S and S⊥ without deriving λ² = λ.
  - Score: `proj-eigen` is capped at 0.25. Total 16.75.
- **`combinations-of-p-and-i`.**
  - Counterexample: the script gives bare inverse, pairs and k, plus only the justified invertibility condition.
  - Score: the three steps share a 0.25 cap. Total 16.75.
- **`corner-family-*` (both).**
  - Counterexample: the script gives an unjustified or first-row-only recurrence, or a formula without the weight argument.
  - Score: the three steps share a 0.25 cap. Total 16.
- **`third-height-and-qr-check`.**
  - Counterexample: the script has a determinant and a general QR argument but no constructed C.
  - Score: 0.25 + 0.5 under the 0.75 joint cap. Total 16.75.
- **`qr-links-to-measures`.**
  - Counterexample: the script computes the Gram determinant, C and det K without any QR link.
  - Score: 0.25 for `vol-gram` plus 0.75 shared by `vol-height` and `vol-qr`, under the 1-point total cap. With the unaffected `vol-area` and `vol-backward` and Tasks 1–2, the total is 15.5.

The ceilings are not overstated. Bare correct answers and the quantities transferable from Task 1 earn nothing in the capped steps.

**Alternative methods and slips.**
- Full credit is accepted for: the minimal-polynomial argument, the Ansatz cP + dI, the eigenvalue-sign route to the orthogonal pairs, the normal-vector route for C, the U₀ = 1 start, and the first-row identity U_n = xD_{n−1} − 3D_{n−2}.
- A slip in U₂ is charged only in `rec-corner`. A slip in z is charged only in `vol-backward`, as the planned slip in the manual run shows.
- A wrong Bᵀc with a recognised mismatch loses only 0.5 in `vol-height`.

**Cliff structure.** The joint caps are cliffs, as in finding 8 of the path reading. They fall on explicit requirements, not on calculation slips, so I do not count them against small-slip tolerance.

## 4. Level

The level reader confirmed "above": no direct MIT comparator exists for the recursion derivation or for the Gram-Schmidt area and volume items, and the constituents are met or exceeded. Workload is estimated at 115–180 minutes against a 60-minute quiz and a 180-minute final. With an 85% pass mark this is heavy, but the task states no time limit. "Comparable to or above" is satisfied.

## 5. Chat path

Both runs pass all checks (28 and 30) and the failure lists are empty.

**Manual mode.**
- Entry is chosen by the learner. Instruction ends with each goal mastered after learner work.
- The pause, resumption in a new session at the correct goal, and exam presentation without early scoring or help all hold.
- Assessment and feedback follow, then the next-step choice.
- The planned slip (z = ±√34 instead of ±6) was caught, with a deduction of 0.25 in `vol-backward` only. Nothing was charged twice.
- My independent score is 19.75. The rec-backward argument uses the signed-limit reading, in which 5 must be an eigenvalue with nonzero weight, and the only candidate is r = 2+√(4−c). That matches the rubric's shorter route, so full credit is defensible.
- The geometric reason for C is thin but sufficient. State is consistent at each read.

**AutoPilot mode.**
- The backend chooses goals 1–3 and then the exam, and the coach continues. The pause and resumption at the active goal are correct, and no early verdicts appear.
- I scored 19.75 independently and agree. The 0.25 deduction in `rec-backward` is right: the learner considered c = −45 under the magnitude reading but did not show a nonzero weight. After the exam the learner repaired it and the coach accepted the repair correctly.

**Recorded findings.** I discuss them in the remarks. None is a phase failure.

## 6. Fix items

The readings carry no blocking or fix item. Their listed items and notes were left unchanged in this edition, and the follow-up gives no reasons for doing so. The content does not resolve them. On the merits, I accept each as non-blocking, because none changes a pass or fail outcome for a careful grader or a careful learner:
- `proj-eigen`/`proj-vectors` slip ambiguity (≤0.5).
- `proj-reflection` split (≤1 point).
- `proj-orthogonal` independence of P and I. The rubric already accepts the comparison of coefficients in the analogous inverse step.
- `proj-inverse` necessity of the conditions (≤0.25).
- "Aufgabenteil" scope.
- The `third-height-and-qr-check` label.
- The first-row-only route for U_n against the cap. The task explicitly demands the last-row recursion first.
- The level reading's `vol-qr` cap wording. Every reading leaves such a script below 17.
- The "a > 0" referent. Context fixes it.
- Gaps 3 and 4.

All are carried as notes below.

## Remarks

- **note** · general · The criterion-2 numbers (ceilings 16.75, 16.75, 16, 16, 16.75, 15.5) are correct and attainable, and I found no bypass.
- **note** · scoring `proj-eigen` / `proj-vectors` · A wrong coordinate in a complement eigenvector may be charged in both steps (proj-eigen calls it "einzelner Rechenfehler", proj-vectors drops the 0.25). The general slip rule says "only in the step where it arises", so this costs at most 0.25–0.5. It does not decide any pass or fail.
- **note** · scoring `proj-reflection` · The 1 point has no internal split between action, determinant and the k answer. The joint cap exempts a missing determinant, so a defensible score is reachable and at most 1 point is at stake.
- **note** · scoring `proj-orthogonal` · The joint cap could be read to require an explicit remark that P and I are independent. A careful grader would accept the coefficient comparison, as the rubric does in `proj-inverse`. The strict reading would cost 3.25 points, so a clarification would help.
- **note** · scoring `proj-inverse` · An Ansatz-only script proves sufficiency. Whether necessity of b ≠ 0 and a+b ≠ 0 is required for the 0.25 is unstated, but the stake is at most 0.25.
- **note** · task item 1 · "Aufgabenteil" in "ohne die Einträge von P auszurechnen" is ambiguous in scope. The rubric applies the ban to the whole item. General a, b and general k cannot use entries anyway, so no learner is misled into a wrong answer.
- **note** · scoring `rec-corner` / `rec-corner-split` / `rec-corner-growth` · The split's "both routes equal" and the first-row relation worth 1 point conflict with the joint cap that demands the last-row recursion. The task demands it explicitly, so a first-row-only script is capped at 0.25. This is a wording tension, not a hole.
- **note** · indispensable performances · The two corner-family performances have identical step sets and ceiling 16. One is redundant, and only the labels differ.
- **note** · scoring `vol-gram` / `vol-height` / `vol-qr` · The cap coupling is hard to apply when only the volume link is missing. Every reading I tried gives about 15.75 at most, so no wrong pass is possible.
- **note** · scoring `rec-backward` / `vol-backward` · About 0.75 points sit on the backward skills and neither is in a performance. A script that omits the c-search entirely can still pass, though the corner family exercises the same coefficient reasoning.
- **note** · scoring `rec-solve` · The quoted decompositions fit only the orientation (D_{n+1}, D_n). They are introduced with "etwa", so no grader is misled.
- **note** · goal "Determinanten einer Matrizenfamilie…" · The uniqueness argument for the growth-5 search (r²/(r−s) > 0) is not modelled in the goal. It is reachable from the taught coefficient warning. The symbolic corner x is also taught only through numeric start vectors.
- **note** · general · The level is above the exams by workload (about 115–180 minutes). The task mirrors the goal examples closely (near transfer), and there is no direct MIT comparator for the recursion and Gram-Schmidt area items.
- **note** · general · The plain D_n steps carry only 1.25 points and are not in any performance. The corner family carries the same skills.
- **note** · AutoPilot chat · Turns 9–17 were written with Unicode math symbols outside TeX, while turns 0–8 and the whole manual run used TeX. This is a presentation inconsistency of the coach, not a content or phase failure.
- **note** · AutoPilot chat phase "assessment" · The recorded taskCoverage of 0.85 does not reflect missing text. I compared the presented exam sentence by sentence with part A and found nothing omitted. The figure coincides with the Unicode rewriting of formulas.
- **note** · general · The two chat runs used different backend commits, course digests and harness scripts, and cards were rated "known" by the test program, not by a learner. Both runs are bound to the current block content, so this does not invalidate them.

Verdict: approved

