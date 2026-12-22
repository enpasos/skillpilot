# Acceptance · Singulärwertzerlegung

| | |
|---|---|
| Block | Singulärwertzerlegung (`ca65d95e-b374-50e5-bcc4-ee6de16097c2`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:11604898ec5005031ecfaa0cdf697f86d02ae62a6500369985b57c5bb1636305` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u13-svd-path-2026-12-21.md` `sha256:67f0eafe7e2fcf5af2766cf7ba51137345d10b7a9d89ba9f16bc9a60306bc806`, `u13-svd-level-2026-12-21.md` `sha256:c84b253b23646c427a050919b58a14c8929384beea501bf7617aea0012fc90f7`, `u13-svd-chat-manual.json` `sha256:c8aa7da71abec22b2b51007a7b6e827974e36f7d4525f2ab1f932ffab498f66a`, `u13-svd-chat-autopilot.json` `sha256:382f0b9e4bbab3ccf8b41dce9ee3f3c38eefaf78cca0c3b5261f0e5476d21cdf` |

The reader’s answers follow unedited.

## Answer

# M9 review of block u13-svd (Singulärwertzerlegung)

I checked the German and English texts, the model solution and rubric, the criterion-2 report, the path, level and English-comparison readings, and both chat records. I recomputed the mathematics of every example and of the model solution. I found no arithmetic or conceptual error in the block.

All evidence is bound to the current content hash (`sha256:11604898…`). The material fingerprint, rubric revision and task revision in both receipts match the block. The two chat records come from different backend builds and course hashes, but the block content hash is identical in both.

## 1. One idea

The big question is how to find matching perpendicular directions for any matrix. Goal 1 builds A vᵢ = σᵢ uᵢ from AᵀA and covers three further points:
- The sign rule uᵢ = A vᵢ/σᵢ.
- Stretching: extremes, the ellipse, |det A|, and the symmetric case with a negative eigenvalue.
- The reverse routes: from the output space, and building a matrix from given σ, u, v.

Goal 2 completes the bases with N(A) and N(Aᵀ), gives the full and reduced SVD, the rank-one sum, the transpose, non-uniqueness, and a worked backward build.

Every closing-task item has a worked analogue in the goal texts, for example the 2×3 rank-one example and the 3×2 backward build. At each step I checked what was available:
- Goal 1 uses the column-times-row form, which is secured prior knowledge.
- Goal 2 uses Gram–Schmidt and orthogonal complements, which are also secured.
- No later topic is used early.

The idea is taught coherently. Only some thin spots remain (remarks 9 and 10).

## 2. Both editions

I spot-checked the goal texts, closing task, model solution, all 15 steps, the three performances and the cards in both languages. Numbers, point values and ceilings agree, and call 3 lists no divergence.

The one wording difference concerns the sentence in `sv-factor` that begins "Wenn auch die Determinantenrechnung…". In German this can be read as concessive. The English is an unambiguous conditional. The intent is the same in both editions, so I treat it as a wording note and not a divergence (remark 2).

## 3. Closing task

The ceilings in the central report hold: 11.75 each, below the pass mark of 12.

**`svd-of-a` (`sv-factor`).**
- Counterexample script: all results correct, uᵢ derived separately from AAᵀ with signs matching vᵢ by luck, no coupling argument, no column probe.
- Score: sv-sigma 0.5, sv-u 0.5, sv-factor 0.25, sv-det 0.25, sv-stretch 0.25, sv-curve 0.25, sv-symmetric 0.5, sv-build 0.5 = 3.0, plus 8.75 from item 2 = **11.75**. This is the exact ceiling, so it is not overstated.
- A bare list of results scores lower, because sv-sigma, sv-u and sv-factor are 0.
- A valid alternative route (AAᵀ with vᵢ = Aᵀuᵢ/σᵢ, with column check) earns 15.
- A single sign slip with a derived coupling falls under the 0.5 slip rule and costs about 0.25–0.5.

**`full-svd-of-r` (`fs-shapes`).**
- Script omitting the right null-space basis: fs-rank-one 0.25, fs-complete 0.25, fs-shapes 0.25, fs-subspaces 0 and fs-transpose 0. With fs-build 3.5, fs-free 0.5 and sv 6.25 this totals **11.0**.
- Script with all bases but the explicitly defended wrong assembly R = UΣV: 0.25 on fs-shapes, total **11.75**. The declared ceiling is therefore a safe upper bound, and it is reached by the misassembly script.
- The Gram–Schmidt or cross-product basis used by both learners earns full credit.
- A sign slip in v₃ costs at most 0.25 in fs-complete, and the follow-on steps are credited.
- The ban on RᵀR is enforced: computing RᵀR ends near 11.5.

**`build-c-with-left-null-line` (`fs-build`).**
- Script with the abstract Σσuvᵀ formula and conditions but no concrete C, plus fs-free: **11.75**.
- A bare C without proof gets at most 0.25 on fs-build.
- Alternative orthonormal pairs, including the learners' √145 vectors, earn full credit, and small check slips cost little.

**Bypass checks.**
- The bans on SᵀS and RᵀR are enforced step-wise.
- Role-listed bases without a product line still earn `fs-shapes`. This is not a bypass, because the roles fix U, Σ and V (remark 3).

## 4. Level

The overall level is above the exams. The direct comparator is Exam 3 · Problem 3 (c). Final exam · Problem 6 (a) is only a partial one. Estimated workload is about 58–107 minutes, with no time limit stated.

The level is acceptable (remark 10). The reader could not benchmark several skills against any exam item.

## 5. Chat path

**Manual mode (AutoPilot off).**
- Entry, instruction, pause, resumption, assessment, feedback and next step are all present, with 26 and 30 checks passed and no failures.
- The learner chose the next step in chat.
- State persisted across the pause: goal 1 mastered, resumption at goal 2.
- No verdicts or hints before hand-in, and the closing task was read once.
- My independent score is **14.5/15**. The planned slip, u₂ = v₂ in S, correctly earns 0 of 0.5 on `sv-symmetric` and does not spill over.
- The coach's explanation of the sign choice is correct.

**AutoPilot.**
- The backend chose goals 1, 2 and the closing task, and the coach continued.
- State persisted across the pause.
- Goal 1 was mastered only after a second task covering special cases.
- My score is **15/15**.
- The next step ends at card practice (remark 11).

**Recorded finding.** The coach wrote Unicode math outside TeX in turns 0, 1, 2 and 6 (remark 1).

**Grading note.** In both records the maxima and minima of ‖Ax‖ were stated without a written justification. The coach credited `sv-stretch` and, in AutoPilot, remarked that the justification could have been written. Under the strictest reading this is 14.25 and 14.75. Passing is unaffected (remark 8).

## 6. Fix items

No finding carries the label blocking or fix. The follow-up leaves the listed findings and notes unchanged and gives no reasons, so none is resolved by the current content. I judged each on its merits:

- **Path reading, listed (E) on fs-shapes:** not resolved; harmless, because the roles fix the factors (remark 3).
- **Path reading, listed (E) on the sum-of-squares route to σ₁:** not resolved; the route is not forbidden (remark 4).
- **Level reading, listed (E) on the sv-factor sentence:** not resolved; the intent is recoverable (remark 2).
- **Level reading, listed (E) on "zwei äußere Produkte":** not resolved; harmless (remark 5).
- **Level reading, listed (E) on "ohne RᵀR":** not resolved; same as the sum-of-squares item (remark 4).
- **Path reading, notes:**
  - the ceiling bound (remark 3);
  - thin symmetric case and ordering (remark 9);
  - Gram–Schmidt load (remark 10);
  - point-distribution cliffs (remark 6).
- **Level reading, notes:**
  - workload, MIT-benchmark gaps, partial comparator and "mirrors the taught examples" (remark 10);
  - the 0.25-point steps (remark 6);
  - not a part exam (remark 10).
- **English comparison:** no divergences.
- **Chat records:** no failures; the one recorded finding is the notation finding (remark 1).

None of these keeps the block from M9.

## Remarks

- **note** · general · AutoPilot chat records a notation finding: Unicode subscripts and symbols (₁ ᵀ ᵢ ≥ √) outside TeX in turns 0, 1, 2 and 6. The manual run used TeX. The text is readable and no phase check failed, but it is an unfixed coach-rendering inconsistency.
- **note** · sv-factor · The sentence "Wenn auch die Determinantenrechnung über AᵀA keine weitere Vorzeicheninformation nutzt…" is ambiguous in German, while the English edition is a clear conditional. The intent is identical, and only an unusual determinant-orientation justification of the second pair could be affected. It should be reworded.
- **note** · fs-shapes · The rubric credits role-listed columns without a product line or Σ size, while the task says "Zeige dabei, wie du … zuordnest". The roles fix U, Σ and V, so this is not a bypass. The ceiling of 11.75 is attained only by the misassembly script; a script omitting the right null basis reaches at most 11.0, so the ceiling is a safe bound.
- **note** · fs-rank-one · σ₁ from the sum of squared entries (a taught fact) is not named among the accepted routes. It does not compute RᵀR or RRᵀ and should be credited, but a literal grader could hesitate.
- **note** · Closing task, item 2 · The sentence "genügt eine Darstellung durch zwei numerisch bestimmte äußere Produkte" follows the request for R's reduced form, which has only one term. It is meant for C; the rubric is clear.
- **note** · general · sv-det, sv-stretch, sv-curve, sv-symmetric and sv-build (1.75 points) are not indispensable. A script can pass at 13.25 without the stretching interpretation or the negative-eigenvalue case, although the ability statement of goal 1 includes the stretching reading.
- **note** · chat manual, instruction phase · The manual coach marked goals 1 and 2 mastered after one standard exercise each. The negative-eigenvalue symmetric case, the reverse construction and the transpose were not practised there; the AutoPilot run covered them. The closing task caught the (planned) slip, but the manual evidence for those goal parts is thin.
- **note** · chat assessment · `sv-stretch` was credited in both runs although the maxima and minima were stated without a written justification, and the AutoPilot coach said so. A strict reading gives 14.25 and 14.75 instead of 14.5 and 15, with no effect on passing.
- **note** · Goal "Singulärwerte und Singulärvektoren einer Matrix bestimmen" · The symmetric case with a negative eigenvalue gets one sentence and no numeric example, and the ordering of σ by |λ| is not stated. The "Vom Bildraum oder von Messungen ausgehen" heading promises measurements that the text never treats. The goal text is a very dense single block.
- **note** · general · The level is above the exams, with an estimated workload of about 58–107 minutes. Final exam · Problem 6 (a) is only a partial comparator. Exam 3 · Problem 3 (c) is the direct one. Several skills have no exam counterpart. The task largely mirrors taught examples, with Gram–Schmidt arithmetic as the main new load, and it is not a part exam. All of this is acceptable.
- **note** · chat AutoPilot, next step · The transcript ends at card practice with 51 cards due, before the backend-chosen goal is presented. That goal is an early-course one, which is a harness artifact of the restored state. The two chat records were made on different backend builds and course hashes, with the block content hash identical.

Verdict: approved

