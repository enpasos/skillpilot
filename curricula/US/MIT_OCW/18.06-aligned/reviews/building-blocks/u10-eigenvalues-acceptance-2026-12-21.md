# Acceptance · Eigenvektoren, charakteristische Gleichung und Spur

| | |
|---|---|
| Block | Eigenvektoren, charakteristische Gleichung und Spur (`d344c5d1-365e-5852-84a1-8bab22af31d5`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:948ad503efa49c17a3901db2e1e752757b97ccf29301880dbe82d7aacc48ac96` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u10-eigenvalues-path-2026-12-21.md` `sha256:9e02a2369d5d96a64c12a07f1956231856dd792675c9779535dd8b9f595d85d6`, `u10-eigenvalues-level-2026-12-21.md` `sha256:ab4b8aff137d13dc151fd1950239c2fab5efc18b05c3b60f82e7c332e0ecb17e`, `u10-eigenvalues-chat-manual.json` `sha256:30e1b075fd74a8df9867a3a4500a1dde423accf18c3bab653d50bb14a5acfa8a`, `u10-eigenvalues-chat-autopilot.json` `sha256:a1931c9633fc968055224a62e238673dc6e8ec2e052efb46133b908d0d8ddb6a` |

The reader’s answers follow unedited.

## Answer

# Review of u10-eigenvalues (M9)

## 1. One idea

Yes. The big question is "which directions does a matrix keep, and how are they found". The four goals build on each other in a coherent line:

1. Recognise eigenvectors from the action, without a determinant.
2. Find eigenvalues from det(A−λI)=0 and eigenvectors from the nullspace.
3. Check eigenvalues with trace and determinant.
4. Shift by cI, and see why spectra of sums are not determined by the single spectra.

The same matrix (6,1;−12,−1) runs through all four goals, so every new idea can be checked against known pairs.

I recomputed every worked example, comic and image in goals 1–4, and every number in the model solution. I found no mathematical error. All of these held:

- A's eigenpairs, M with λ=3, and c=4/3 or −3.
- The B₋₂ polynomial (−1−λ)(λ+3)(λ−2) and its three eigenvectors.
- det(B₋₂−5I)=−144 and k=8/3.
- b=−1.
- The pair F, G with det(F+G)=−212 and eigenvalues 3±√221.
- H=F+I, with F+H=2F+I and eigenvalues 3 and 5.

The scoring steps sum to 20 (item 1: 4.0, item 2: 4.25, item 3: 4.25, item 4: 7.5).

Two minor assertions are not developed by any goal:

- Goal 1 speaks of orthogonal projection onto arbitrary subspaces. Only a one-sentence nearest-point argument backs this, while the prior knowledge covers only projection onto a line.
- Goal 3 asserts that the characteristic polynomial factors completely over the complex numbers, and no goal develops complex numbers.

Neither is needed by the closing task. The closing-task skills are otherwise all taught, and no topic reserved for a later goal supports an earlier teaching step.

## 2. Both editions

Call 3 lists no divergence. My spot checks of the goals, comics, prior knowledge, task items, model solution, all 20 scoring steps, the 7 performances and the 4 cards found none either. Specifically:

- The numbers match.
- The scoring conditions match, including the joint-zero rule on M, the 0.25 caps in `shift-reason`, and the partial awards in `trace-backward`.
- The prohibitions match.
- The ceilings match.

The editions are equivalent, and there is no edition-related fix item.

## 3. Closing task

For each performance I built an omission script that supplies every other result. I then recomputed its score from the actual step text, tried a valid alternative method, and tried a small slip with follow-on errors.

| Performance | Omission script | Max | Declared / pass | Valid alternative | Small slip |
|---|---|---|---|---|---|
| `rank-one-eigenvectors` (`eig-rank-u`, `eig-rank-plane`) | M is written out as a matrix and its directions are found by elimination or a determinant, with only a numerical check afterwards. Joint zero on both steps. `eig-test` 0.25, `eig-zero` 0.25, `eig-backward` 0.25. Items 2–4 give 16.0. | 16.75 | 16.75 / 17 ✓ | Parametrising x₁=−3x₂−x₃ gives 20. | (1,0,1) copied instead of (1,0,−1): the joint zero is explicitly lifted, so −0.5 → 19.5. |
| `characteristic-equation` (`char-poly`) | Bare (−1−λ)(λ²+λ−6), factorised, eigenpairs checked by Bx=λx. `char-poly` 0, then `char-roots`, `char-vectors`, `char-reason`, `char-backward` at 0.25 each (item 2 = 1.0). | 16.75 | ✓ | det(λI−B) gives 20. | Dropping the −4 gives roots 1 and −2 plus −1. Cost −0.5 at `char-poly`. The root −1 still gives an eigenpair. The trivial kernels of the wrong roots are allowed. → 19.5. |
| `roots-to-eigenpairs` (`char-poly`, `char-vectors`) | Derivation and roots are present, but the vectors (2,0,1), (1,0,−2), (1,3,−2) are a bare list. `char-poly` 0.25, `char-vectors` 0. `shift-vectors` stays 2 by the explicit rule. | 16.75 | ✓ | A guessed vector verified by Bx=λx gets full credit by the rubric (see note). | A copy slip costs at most 0.25–0.5 at its source → 19.5–19.75. |
| `trace-determinant-reverse` (`trace-pair`, `trace-backward`) | b=−1 and μ=−2 are stated with only the check 6=8−2 and −16=8·(−2). `trace-backward` 0. Item 3 gives 1.0. | 16.75 | ✓ | The quadratic 8²−8(7+b)+(7b−9)=0 gives 1.75+1+0.5, so 20. | det written 7b−3: relation −0.5, then b=5 and μ=4 are followed → 19.5. |
| `shift-by-ci` (`shift-values`, `shift-vectors`) | The values 3, 1, 6 and the vectors are copied, with only the rule "values +4, vectors stay" and no (B+4I)x=(λ+4)x. Both steps 0. | 16.75 | ✓ (gray zone, see note) | Comparing nullspaces gives 20. | One shifted value wrong: `shift-values` 0.75 → 19.5. |
| `sum-spectra-comparison` (`shift-reason`) | F, G are verified and the shared-eigenvector decision is correct, but there is no second pair. `shift-reason` is capped at 0.25. `shift-pair` 0.5. | 16.75 | ✓ | A second pair (F,F) or (G,G) gives 20. | 2F quoted with the wrong spectrum: −0.5 → 19.5. |
| `sum-counterexample` (`shift-pair`, `shift-reason`) | F, G share both eigenvectors (diag(1,2) and diag(2,1), so F+G=3I), or the claims are unverified. `shift-pair` 0, `shift-reason` 0.25, `shift-common` 0.25. | 16.25 | ✓ | My own pair F=diag(1,2), G=[[0,1],[−2,3]], with F+G eigenvalues 3±√2, gives 20. | det(F+G) written 3 instead of 7 gives roots 3±√6, still outside {2,3,4}, with full follow-on: −0.5 → 19.5. |

- The criterion-2 report (findings [], met) holds. Every ceiling recomputes as 20 − (steps) + (partial points), and every omission script stays below 17. No ceiling is false.
- Each omission script stays below the pass mark only because the rubric's explicit rules zero the relevant steps. Those are the joint zero on M, "ohne Herleitung null" and "ohne diesen Zusammenhang null". These rules fire exactly where the performance is missing.
- The caps do not hurt fair grading. The recomputed valid-alternative scores are all 20, and the slip scores are all 19.5–19.75.
- The task expressly requires the methods the rubric zeroes: "aus der Wirkung, ohne ausgeschriebene Matrix", "allein aus Spur und Determinante", "Definition und det(B−5I)", and "zweites Paar". The rubric does not impose a merely convenient method of the model solution.
- The ceilings sit only 0.25 under the pass mark. Any single 0.25 of leniency would flip the result, which the notes below cover.

## 4. Level

The level reader's finding of "above" stands. S1 matches the linked MIT 18.06 Final Problem 5(c). S2 uses the same operations as MIT 18.06 Exam 2 Problem 3(d) and Problem 1(c) but at larger scale. S3 goes beyond the routine trace uses in the exams. S4 has no exam counterpart, so that part of the comparison is inferred, not evidenced at item level.

The estimated workload of 50–96 minutes is at or above the proportional time of the whole linked exam problems. The task has no time limit. I judge "above" acceptable. No skill is clearly below the exams.

## 5. Chat path

**Manual mode.**

- Entry, instruction, pause, resumption, assessment, feedback and next step are all present and in order.
- State survived the pause: two goals were mastered and active=null before and after.
- The learner chose each next goal.
- No early verdict was given before hand-in, and the task was presented with about 1% solution share.
- The planned slip (det C=8) was found and cost 0.25.

My independent score is 19.75 (20 − 0.25). The one disputable point is the learner's slip "höchstens zwei Diagonaleinträge … also Grad 1" in `trace-reason`. The coach noticed it but did not deduct. A deduction of up to 0.25 would be allowed, giving 19.5. The result passes either way.

**Autopilot mode.**

- The backend selected each goal.
- Mastery was saved only after learner work.
- State was kept across the pause and resumption.
- The final score of 20/20 recomputes correctly. The complex-eigenvalue pair F+G (3±i) is accepted by the rubric's "outside {2,3,4}".

**Per-item subtotals, both runs.** The line items add up correctly and the totals are right. However, the headings show item 2 as /4.5 and item 4 as /7.25, where the rubric gives 4.25 and 7.5.

**Recorded harness finding.** The coach used Unicode symbols outside TeX in two turns of the manual run (≠ and ²). This is a cosmetic notation issue, not a phase failure.

I found no failed phase in either mode.

## 6. Fix items

There are no blocking or fix items in the readings, and the follow-up leaves the listed findings unchanged without comment. Per listed finding:

| Finding | Status |
|---|---|
| (E) `shift-values` / `shift-vectors`: rule recital vs justification | Neither resolved nor declined. In my judgement the rubric text ("Zahlen erhöhen und Vektoren übernehmen genügt allein nicht") makes the intended reading clear. It does not keep the block from M9, but it is the closest to a leak. |
| (E) `char-poly` / `char-vectors`: guess-and-verify | Unchanged. It is mathematically complete, so it does not block. |
| (E) `trace-backward`: the sentence on (7−8)(b−8)−9=0 | Unchanged, cosmetic. The next sentence states the condition. |
| (F) nonreal eigenvalues of F+G | Unchanged. Goal 2, goal 3 and item 3 count nonreal roots and the rubric credits "outside {2,3,4}", so it does not block. |
| Level reading: its evidence caveats | The notes stand. They concern limits of the evidence, not defects. |

I accept none of these as declined with reasons, because the follow-up gives none. Each is non-blocking on its merits.

## Remarks
- **note** · Eigenwerte durch cI verschieben (`shift-values`, `shift-vectors`) · The gray zone between a bare rule recital and the required "warum" is only separated by the rubric wording. The same one-line identity also appears in the `shift-reason` decision, so cross-credit for a script without the shift step is not textually excluded.
- **note** · Eigenwerte aus det(A−λI)=0 bestimmen (`char-poly`, `char-vectors`) · The task says "aus dem Nullraum bestimmen", but the rubric allows guess-and-verify by Bx=λx. This is mathematically sound but does not show the nullspace computation.
- **note** · `trace-backward` · The sentence on (7−8)(b−8)−9=0 is cryptic. The following sentence states the condition correctly.
- **note** · `shift-pair` / `shift-reason` · The task and rubric are silent on whether F+G may have nonreal eigenvalues, though goal 1's comic fixes real eigenvalues. Such an answer is currently credited fully.
- **note** · `shift-reason` · A perfect shared-eigenvector decision (1 point) is lost whenever the second-pair comparison is missing. Without this cap the omission script would reach 17.75 and pass.
- **note** · general (criterion 2) · All six main ceilings are 16.75, only 0.25 under the pass mark. A single 0.25 of grader leniency would flip the outcome.
- **note** · general · Points are weighted toward gate steps: `eig-rank-plane` 2.75, `char-poly` 3.25, `trace-backward` 3.25. The general trace proof (`trace-reason`) is worth only 0.25, and the projection, triangular and defective-shift skills are not examined.
- **note** · `shift-pair` and item 4 (F, G, H, decision) · The contrapositive needed for the common-eigenvector decision and a recipe for building F and G are not stated in goal 4. Both are one-step reversals from goal 3 and the worked examples.
- **note** · Eigenvektoren und Eigenwerte erkennen · Orthogonal projection onto subspaces beyond a line rests on a one-sentence nearest-point argument, although only projection onto a line is prior knowledge. The linked Final Problem 5(c) practice relies on it.
- **note** · Eigenwerte mit Spur und Determinante prüfen · The complete factorisation of the characteristic polynomial over the complex numbers is asserted, and no goal develops complex numbers. The closing task only counts nonreal roots.
- **note** · card 1 · The back text "Wenn Ax=λx … gilt, seinen Eigenwert" is an elliptical, ungrammatical clause in both editions. No card covers the rank-one or projection reading of eigenvectors.
- **note** · chat feedback (both modes) · The headings show item 2 as /4.5 and item 4 as /7.25, but the rubric gives 4.25 and 7.5. The line items and the totals are correct.
- **note** · chat feedback (manual) · The learner's `trace-reason` slip ("höchstens zwei Diagonaleinträge … Grad 1") was noticed but not deducted. The correct score is 19.5–19.75, which passes either way.
- **note** · chat instruction (manual) · Mastery was saved before several skills the closing task needs were practised: the (1,c) coordinate method, backward questions, the general trace argument, the same-spectra/different-sum comparison, and construction of F and G. The learner model supplied them, and the goal cards cover them. The autopilot run practised more of them.
- **note** · chat instruction (autopilot, goal 3 task 2c) · The task requires computing the complex eigenvalues 1±2i, although the manual coach says complex numbers come later. Also, the coach's answer to the learner's follow-up question uses symmetric-matrix facts that are not yet taught.
- **note** · chat feedback (manual) · The planned slip was in a terminal result (det C), so the follow-on carry-forward rule was exercised in neither mode.
- **note** · general (evidence) · The two chat walkthroughs ran on different course hashes, backend builds and harness script versions, with the same block content hash. Only the headless host was used, and Claude.ai was not tested. The block digest matches, so I accept the evidence, but I cannot confirm which build is "current".
- **note** · chat entry/instruction (manual) · Recorded finding: the coach wrote Unicode symbols (≠, ²) outside TeX in two turns. This is cosmetic and the harness did not treat it as a failure.
- **note** · chat resumption (autopilot) · The coach opens with "Kein Lernplan eingerichtet …" and gives no recap of where the learner stopped. The state itself was correctly kept.
- **note** · general (level) · The S4 comparison (shift, sums, constructions) is inferred from step-level uses, because no exam item examines it. The workload of 50–96 minutes is at or above the proportional exam time, and the level is "above".

Verdict: approved

