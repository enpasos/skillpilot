# Acceptance · Gram-Schmidt-Verfahren und $A = QR$

| | |
|---|---|
| Block | Gram-Schmidt-Verfahren und $A = QR$ (`f79ba00e-9ff6-5e49-b51e-a11dd07b4841`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:a046d2f877759c4607ed0a01e92dd331d0dc99c69e6f42d0807d9ec22ac61ead` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u8-gram-schmidt-trial-path-2026-12-21.md` `sha256:b3ea3cad9e2d3a5bc14afe45302a8a89a52d5510b18084e69c901a4061a6e95b`, `u8-gram-schmidt-trial-level-2026-12-21.md` `sha256:3069db8f9ce588ad0d96d6e86fb2a733c2811ac5bc35f6c2a82d2d0839ff10c1`, `u8-gram-schmidt-trial-chat-manual.json` `sha256:9ca654f54b83e2d36f595b2a122aa6196a9f390cccf5974372c187c55f368d3c`, `u8-gram-schmidt-trial-chat-autopilot.json` `sha256:8cd1187adba43c9256de79d2a9ff53ccde14ea4f2e282663aa6411cbdb3ada6f` |

The reader’s answers follow unedited.

## Answer

# Review of block u8-gram-schmidt-trial for M9

## Evidence validity
Every piece of evidence carries the current `contentSha256` `a046d2f8…`. The path reading and the level reading also carry the matching prior-knowledge hash. Both chat receipts carry the task fingerprint, task revision and rubric revision from the bindings. The criterion-2 report names the same content hash. I could not recompute the file digests themselves.

I recomputed the task data and the model solution independently and found no error:
- **Orthogonal vectors:** A=(1,1,0,1), B=(1,−1,1,0), C=(−1,0,1,1).
- **Breakdown:** the general remainder is (s−5)/3·(1,0,−1,−1), so the process stops at s=5, where c=a+2b.
- **Triangular factor:** R=√3·[[1,1,2],[0,1,1],[0,0,1]]. I checked RᵀR=AᵀA entry by entry.
- **Least squares:** Qᵀd=√3(1,0,−1), x̂=(2,1,−1), x̂′=(1,1,−1), display (2,1,−1,0), error (0,1,1,−1).
- **Scoring:** the step weights sum to 11.

I also re-verified the worked examples, comic data and pilot answers in both Part A texts.

## 1. One idea
One idea is taught coherently: subtract projections onto already-orthogonal directions, then record the coefficients as the triangular R, which turns the normal equations into a triangular system.
- Goal 1 builds on line projection and orthonormal columns, both secured prior goals.
- Goal 2 builds on goal 1 and on least squares.
- Nothing is used before it is taught, with two exceptions.
  - The display formula p=QQᵀy is never stated as a result. It is derivable from the normal equations with Q in place of A, and a sentence in goal 2's worked example points to it.
  - Uniqueness of QR, which `qr-scale` accepts, is not taught.

Both exceptions are minor. The chat learners walked the path to independent application.

## 2. Both editions
Call 3 lists no divergences. My spot checks agree: the comics, breakdown examples, closing task, step points, caps and the three ceilings are identical in both editions. Nothing is left unresolved.

## 3. Closing task and criterion 2
The ceilings hold. In each case I built a script that omits the core and supplies every other result.

**`gram-schmidt-process` (`gs-second`, `gs-third`, `gs-unit`):**
- **Script:** correct bare A, B, C and q's, the three orthogonality checks, the span identities in both directions, s=5 by dependence with "C=0", and a complete item 2.
- **Scoring:** `gs-second` 0, `gs-third` 0.5 (checks only), `gs-unit` 0.5. The shared cap limits these three to 1.
- **Total:** 1+0.25 (`gs-span`)+0.25 (`gs-backward`)+3+0.25+0.25+1.5+2.25 = **8.75**, which equals the declared ceiling and is below 9.
- **Different valid solution:** immediate normalization with (qᵢᵀb)qᵢ earns 11.
- **Slip:** AᵀC computed as 5 instead of 6 costs 0.5 in `gs-third`. An honest failed check still counts, and later steps follow through. Total 10.5.

**`triangular-factor` (`qr-r`, `qr-scale`):**
- **Script:** bare correct R and a justified R′, with no stated source for the entries.
- **Scoring:** `qr-r` is capped at 0.25 and `qr-scale` earns 0.25. The other steps are worth 7.75.
- **Total:** **8.25**, which equals the ceiling.
- **Different valid solution:** R from A, B, C coefficients times lengths earns 3 for `qr-r`.
- **Slip:** r₂₃=2√3 costs 0.5 in `qr-r`. `qr-derive` and `qr-least` follow through with the own R. Total 10.5.

**`triangular-least-squares` (`qr-derive`, `qr-least`):**
- **Script:** the derived system with concrete Qᵀd, then stop.
- **Scoring:** `qr-derive` 1.5, `qr-least` 0. Bare x̂, or back substitution without the derivation, earns less (at most 0.5 for the two steps together).
- **Total:** **8.75**, which equals the ceiling.
- **Different valid solution:** deriving via Qᵀ(y−QRx̂)=0 earns the full 1.5.
- **Slip:** x̂₁ = 1−1−2 = −2 costs 0.5 in the 1.75 back-substitution part. The probe follows through with own values. Total 10.5.

Different methods are credited by explicit text: classical and modified Gram–Schmidt, immediate normalization, coefficients from orthogonality equations, minimization in orthonormal coordinates, Rx=0⇒Ax=0, and AD=Q(RD). Small slips cost 0.5 at most (a whole 0.25 step where the step is worth 0.25). The criterion-2 numbers hold: 8.75, 8.25, 8.75, all below 9.

Remaining weaknesses are small and appear in the remarks.

## 4. Level
The level reading finds the task above the published exams. It requires a full three-vector run in R⁴ and a constructed, justified R, and it estimates 47–73 minutes. No skill is below exam level. I cannot verify the exam comparisons from the materials supplied, but the demand is evident from the task itself. The task states no time limit, so the workload is not shown to be unfair.

## 5. Chat path
Both modes pass all phases, and the harness lists no failures.

**Manual (AutoPilot off):**
- The coach set up the goal and gave no early verdict.
- It graded the learner's goal-1 work correctly: coefficients ½, ½, ⅓, C=(−⅔,⅔,⅔), and zero remainder for c′=a+b.
- The learner paused. On resumption, state was kept: goal 1 mastered, goal 2 offered, the due card offered first.
- The goal-2 task data check out: R=[[5,5],[0,5]], x̂=(1,1), residual (4,0,−3).
- The closing task was presented without hints or an early score.
- My grade of the submission matches the coach's 10.75/11.
  - The only loss is the error vector (0,1,1,1). The correct value is (0,1,1,−1), so the learner's slip cost the 0.25 check part of `qr-least`.
  - The learner's determinant argument for invertibility is mathematically correct.
- The learner then chose the next area and goal in chat.

**AutoPilot on:**
- The backend selected goal 1, then goal 2, then the closing task; the coach continued each time.
- The goal-1 data (h=2, c=2b, remainder (h−2)/3·(−1,1,1)) and the goal-2 data (R=[[3,3],[0,3]], x̂=(2,1), residual (−1,−2,2)) check out.
- The 11/11 grade is correct. The learner's work contains no error, and the error vector is (0,1,1,−1).
- The learner picked Teil II, and the backend picked the next goal.

Each recorded finding:
- **Notation (autopilot, turn 2: "q₃"):** cosmetic and not a phase failure.
- **Manual run, no recorded finding:** its turn 1 also contains "½" outside TeX, which the detector missed.
- **Automated review points:** each lists "notation" or "no failure" without a failure code.

## 6. Fix items and listed items
No finding carries the label blocking or fix. The follow-up leaves everything unchanged, with no reasons declined. Formally, none of the listed items is resolved or declined, so I judged each myself.

| Item | Status | My judgement |
|---|---|---|
| (E) plane-projection route for C, `gs-third` | not changed | Covered: `gs-third` credits coefficients "aus den Orthogonalitätsgleichungen", and C⊥a, C⊥b is exactly that. Not blocking. |
| (E) `gs-backward` dependence wording | not changed | Ambiguous by at most 0.25, since the task asks "warum". Not blocking. |
| (E) `qr-least`, back substitution only on R′ | not changed | The task orders the original system first, so the rubric reading is defensible. Not blocking. |
| (F) sign convention of the error vector | not changed | The course's prior goals define e=b−Ax̂, so d−p is course-consistent. Not blocking. |
| `qr-scale` accepts uniqueness | not changed | Accepted. The direct argument is easy. |
| Weights of sub-skills | not changed | Accepted. A design choice, not an error. |
| Caps on `gs-second`/`gs-third`/`gs-unit` and `qr-r` | not changed | Accepted. They match the declared ceilings. |
| `qr-least` formula QQᵀ | not changed | Accepted. Derivable from taught material. |
| Cards | not changed | Accepted. Both cards are correct. |
| Level and workload | not changed | Accepted. Above exam level, no unfairness shown. |
| Call 1 minor gaps | not changed | Resolved. Goal 1 supplies the missing step for r_jj=‖A_j‖, and the scaling rule and QQᵀ are derivable. |
| Chat notation finding | not changed | Accepted. Cosmetic. |

## Remarks
- **note** · `gs-third` · The normal-equations route to C=c−a−b via span(a,b) is not named in any step text. It is covered by "Koeffizienten aus den Orthogonalitätsgleichungen" and the equivalence clause, so a literal grader could still hesitate; an explicit clause would be safer.
- **note** · `gs-backward` · The step is ambiguous on whether "C=0, no unit vector" without naming (5,1,2,3)=a+2b earns the 0.25. The effect is at most 0.25, but at the pass boundary it could flip an outcome.
- **note** · `qr-least` · A script that solves R′x′=Qᵀd fully and gets x̂ by doubling, without back substitution in the original R-system, scores 0 for the whole step. This is defensible because the task asks for the original system, but it is harsh.
- **note** · `qr-least` · The sign convention of the "Fehlervektor" is not stated in the task. The course's prior goals use e=b−Ax̂, so d−p is the expected form; the opposite convention would cost 0.25 under the slip rule.
- **note** · `qr-scale` · The step accepts citing the uniqueness of QR, which no goal teaches. The goal's scaling rule is only stated, not proved, though the direct projection argument is credited and easy.
- **note** · general · The explanatory sub-skills carry little weight (zero justification 1.0, entry (3,2) 0.5, `qr-diagonal` 0.25, `gs-span` 0.25, `gs-backward` 0.25). A script that omits the triangularity reasoning (qr-r zero justifications 1.5) still scores 9.5. Omitting those plus `qr-diagonal` still scores 9.25. Only omitting all of them as well as the span and breakdown steps drops it to 8.75. No declared ceiling is wrong; this is a design choice.
- **note** · `gs-third` · A missing derivation of either remainder caps the three steps `gs-second`, `gs-third` and `gs-unit` at 1 point in total. This is steep but matches the declared ceiling of 8.75.
- **note** · `qr-r` · A missing statement of where the R entries come from caps the whole 3-point step at 0.25. This is disproportionate for one omitted sentence, but it follows an explicit task requirement ("Zeige für jede Spalte…").
- **note** · `qr-diagonal` · The learners' "det R ≠ 0" argument was credited in both chats, although determinants come later in the course. The rubric accepts "triangular with nonzero diagonal", which is available, so this costs at most 0.25.
- **note** · cards · Only two cards exist. Card 2's back never states the conclusion r_ij=0 below the diagonal. The breakdown, the positive diagonal, the scaling rule and the triangular least-squares system have no card.
- **note** · general · The display formula p=QQᵀy is not stated by any goal; it is derivable from the normal equations with Q. The worked example's last sentence points to it, and both learner models derived it, so the path is walkable.
- **note** · chat (autopilot, turn 2) · The recorded finding is a Unicode subscript "q₃" outside TeX. The manual run also contains "½" outside TeX, which the detector missed. Both are cosmetic with no effect on any phase, and they remain unfixed.
- **note** · chat (autopilot, turn 1) · The coach explains the sign convention of q₂ by the positive diagonal of R in A=QR, a topic of the next goal. It is an aside and supports no required step.
- **note** · chat evidence · A planned slip was exercised only in the manual run and only as a terminal slip, in the error vector. No chat tested consequential errors, an alternative method, or an omission script. Card practice was rated "known" by the test program, and the evidence comes from a headless host (claude.ai not tested). The rubric reading covers these points, but the chat evidence does not.
- **note** · general · The path reader, level reader, learner model and I are the same model, which gives correlated blind spots. The level comparison with the MIT exams rests on the reader's account and could not be verified from the supplied materials.

Verdict: approved

