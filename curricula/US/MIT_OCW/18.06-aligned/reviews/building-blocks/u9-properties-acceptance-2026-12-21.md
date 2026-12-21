# Acceptance · Determinanten: Eigenschaften, Elimination und Leibniz-Formel

| | |
|---|---|
| Block | Determinanten: Eigenschaften, Elimination und Leibniz-Formel (`d59125b9-4788-55fd-9835-8b60fa0c25e4`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:225475d4e0e6e322c0756823154aaa417cc8fac6cb3ed90b732ebbfc4103b01f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u9-properties-path-2026-12-21.md` `sha256:80c0bc23d818ef8858ee44021e0faa395a29f212f5b65c58932c0295e7fec17a`, `u9-properties-level-2026-12-21.md` `sha256:2e43c3e986aebfa01dd53afe6769fc7db6eaf0d45d094bda7c3abe65225bd9d2`, `u9-properties-chat-manual.json` `sha256:f7ab4ce67a06eb85646b6a615c1690973d60c99614effd7a05e50ea466966cbe`, `u9-properties-chat-autopilot.json` `sha256:bca2570c01fd272a78026c2c498e93d53e22b6ea000babd5b7e6431b899bc4c7` |

The reader’s answers follow unedited.

## Answer

# Review of block u9-properties (M9)

## 1. One idea
The big question is how three properties fix a determinant. The path answers it in order:
- Goal 1 derives ad−bc from the properties.
- Goal 2 turns the rules into elimination.
- Goal 3 uses uniqueness to prove the product and transpose rules.
- Goal 4 derives the n! sum.

I recomputed every worked example and comic number in both editions; all are correct. These include the permutation 2,4,1,3 with three exchanges, the h-matrix with both routes giving −4(h−2), M = −126, and B = 34. Each step uses only the goal's own prior goals or earlier goals of the block. Goal 3 defines "orthogonal" itself, so it does not lean on the closing-task-only goals. I found no topic reserved for a later goal supporting an earlier step.

## 2. Both editions
I spot-checked the goals, the task, the model solution, all 20 scoring steps with their caps, the performances and the cards. I found no divergence, which agrees with call 3. The digests match across all files, and the receipts in both chats carry the current fingerprints.

## 3. Closing task
I recomputed the model solution and it is correct.
- **Item 1:** −2, 15, t = 4/3, 4 versus 1, and 12.
- **Item 2:** U and U₂ both give det M = 88−20q, so q = 22/5, and the final operation gives 20q−88.
- **Item 3:** −8, 16, −1/2, −4, and ±1.
- **Item 4:** four terms +15x, −5, −24x, +8, so 3−9x and x = 1/3. The signs are + for 4×4 and − for 3×3.

The step points sum to 20 (4.5 + 5.0 + 4.75 + 5.75).

**Counterexample scripts (each omits the core and supplies everything else):**

| Performance | Script | Maximum | Ceiling |
|---|---|---|---|
| `row-linearity-sum` | Bare "4 ≠ 1" plus a general sentence on row linearity, no factor-4 link. `prop-sum` is capped at 0.25. | 16.75 | 16.75 |
| `pivot-determinant` | U and U₂ shown with their explanations but no evaluation or comparison. `elim-value` 0.25, `elim-reduce` 0.5, `elim-backward` 0.5, `elim-second` 0.25, `elim-ops` 0.25. | 16.75 | 16.75 |
| `product-and-transpose-rules` | Bare 16 and −1/2, plus 0.25 for det AB and 0.25 for an isolated 1/4. The shared cap gives 0.5. | 16.75 | 16.75 |
| `signed-leibniz-expansion` | Table of terms and signs with no result. `big-terms` 0.75, `big-signs` 0.5, `big-value` capped at 0.5, `big-backward` 0, `big-count` 0.25. | 16.25 | 16.25 |

All four ceilings are below 17, and none is overstated. A table followed by the bare result earns the full 3.75, but that is the sum done mentally and counts as the performance. An unsupported block rule or an elimination route is capped at 0.5 or earns nothing.

**Valid alternatives:**
- The 8-term multilinear expansion for det(A+W) is accepted.
- Different pivot choices, for example two swaps with diagonal 4, 2, −3/2, (5q−22)/3 and sign +, are accepted and score 20.
- Dividing det Bᵀ by det A is accepted, as is counting inversions instead of exchanges.

**Small slips** cost 0.5 in their own step, and the follow-through rules carry the consequences:
- An (−2)² slip or a 20x slip in the Leibniz sum costs 0.5 and the totals stay at 19.5.
- A slip in the entry of U (for example −4 in place of −5) gives a different own det M and a different own q, both followed through.

I independently graded the manual submission at 19.5/20, matching the coach. The only loss is the −1/4 slip in `prod-inverse` (1.0 of 1.5). I graded the autopilot submission at 20.

## 4. Level
The reading rates the task comparable. Item 1 is slightly above the linearity item of the Final, Problem 7 (a)/(c). Item 2 is comparable to Exam 2, Problem 3 (a). Items 3 and 4 have no direct exam counterpart, so the comparison there is inferred. The workload is heavy (about 55–90 minutes against about 20–25 minutes proportional for the exams' determinant material), but there is no time limit. I accept "comparable, partly above". The reading's exam facts (points, durations, "Quiz" naming) cannot be checked from the packet.

## 5. Chat path
Both walkthroughs have all phases, correct tool order and sound state:
- **Entry:** the manual run starts from the learner's plain request to continue, the AutoPilot run from the backend.
- **Instruction:** feedback is correct throughout, including the Leibniz tasks (108, 6−2t, −63, 3t²−12).
- **Pause and resumption:** state is kept in both runs (two goals mastered, active goal restored).
- **Assessment:** the task is presented in full, with no help or verdict before hand-in.
- **Feedback:** the coach's feedback was correct, with one point about the A+W explanation under 3.5 (see remarks). The slip was handled correctly in the manual run, and the AutoPilot run graded a perfect submission at 20.
- **Next step:** the learner chose in the manual run; the backend chose the goal in AutoPilot.

There are no failures. The recorded notation finding is cosmetic, and the issues I did find are listed in the remarks.

## 6. Fix items and listed items
No finding carries the label blocking or fix. The agent decision leaves everything unchanged and offers no reasons, so none is resolved and none is declined with a stated reason. I assessed each on substance:
- **`prop-sum`, multilinear allocation:** the sub-points are unspecified, but the rubric names the route as valid and the swing cannot fail a correct script. Not blocking.
- **`elim-second` and `elim-value`, scaling versus "unveränderter Determinante":** the swing is at most 0.25. Not blocking.
- **`prod-product` and `prod-inverse`, slip versus misconception:** the harness showed the −1/4 slip graded correctly as a slip. Not blocking, though it is a reliability risk.
- **`elim-reduce`, leniency versus "bei jedem Schritt":** nobody is graded wrongly. Not blocking.
- **English comparison:** no divergences.

## Remarks
- **note** · general · Workload is about 55–90 minutes against about 20–25 minutes proportional for the exams' determinant material. Items 3 and 4 have no direct exam counterpart, so the level comparison there is inferred. The level reading calls the exams "Quiz 2/3" where the block links "Exam 2", and its point and duration figures cannot be verified from the packet.
- **note** · `prop-sum` · For the 8-term multilinear route the 1/1/0.5/1 split is only said to apply "entsprechend", and the cap does not say which isolated piece earns the 0.25. It cannot move a correct script across 17.
- **note** · `elim-second` · The task says "mit unveränderter Determinante", but `elim-value` allows scale factors and `elim-second` says "insgesamt erhalten". A route with compensated scaling can be graded 0 or 0.25 here.
- **note** · `prod-inverse` · The shared cap with `prod-product` separates a slip from a misconception only by the phrase "fachlicher Irrtum". Forgetting the reciprocal in one expression removes 3.25 points including the correct, independent det(AᵀB²), giving 16.75 and a fail, whereas a slip scores 19.5. This is harsh and depends on the grader's reading, but the manual run showed the slip case graded correctly.
- **note** · `elim-reduce` · The rubric accepts one shared explanation, while the task says "bei jedem Schritt". Nobody is graded wrongly.
- **note** · `big-signs` · The Leibniz-specific parts (`big-terms`, `big-signs`, `big-count`) carry only 1.5 points. The parts `prod-square`, `prod-orthogonal` and `prod-columns` carry 1.0, and none of these is indispensable. Inversion counting is used in the model solution but not taught in the path. It is an accepted alternative only.
- **note** · cards · Goal 4 has no in-block card, because the only Leibniz card is the shared card that needs the cofactor goal. The central stumbling block (det(tA) = tⁿ det A, non-additivity) is on no card. The test program rated all card practice "known", so the card flow with a real learner was not exercised.
- **note** · chat manual, instruction · The coach saved mastery of goal 1 right after a learner sentence that wrongly said mixed terms in A+B disappear when the matrices differ in one row. The coach corrected it only softly ("etwas zu kurz gefasst"), and the learner confirmed afterwards. Mastery was saved before that confirmation.
- **note** · chat manual, notation finding · The coach wrote mathematics with Unicode symbols outside TeX (ᵀ, ⁻¹, ᵏ) in the goal titles at resumption (turns 10 and 11). This is cosmetic and caused no failure.
- **note** · chat AutoPilot, instruction · The first goal-3 task item c) asks whether a real C with CᵀC = A exists but gives only det A = 2, which is underdetermined. The coach handled it honestly. It then declared "alle Teile" shown although the orthogonal-matrix application (det Q = ±1) was never exercised in this run. The closing task tests it, and the learner passed.
- **note** · chat both runs, feedback · The only planned slip (manual) was terminal, so the follow-on-error rule was not exercised. The AutoPilot run had no slip. The evidence comes from a headless host only (claude.ai not tested).

Verdict: approved

