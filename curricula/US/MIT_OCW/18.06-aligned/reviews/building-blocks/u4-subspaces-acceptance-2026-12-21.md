# Acceptance · Unterräume und der Spaltenraum

| | |
|---|---|
| Block | Unterräume und der Spaltenraum (`93c6400b-bb83-5885-b7cb-648f5ca0e365`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:1d15a295bf0975297127fba52e2080c6da26704ab84c1d2e1bad9788f8f06202` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u4-subspaces-path-2026-12-21.md` `sha256:b3e7380b9746f66cd213a7f78530f3ab05d41aa8807cba01b1683fddb7f045f6`, `u4-subspaces-level-2026-12-21.md` `sha256:f6af43e37afee8911739d0b091342624640d2d01ebc09dfc8c92375f2f6a70ed`, `u4-subspaces-chat-manual.json` `sha256:c8811236b48d1eb0e8e0b6c57a40895a66909c9aea2514c127c3fec683acec70`, `u4-subspaces-chat-autopilot.json` `sha256:84f417520bf90d1175a70dc02dd01e69fdbc98c7a1ca9a6ddca841e91e916576` |

The reader’s answers follow unedited.

## Answer

# Review of the block "Unterräume und der Spaltenraum" (u4-subspaces) against M9

I found nothing blocking. Content, rubric, chats and readings all carry `contentSha256` 1d15a295…, and the receipts carry the same fingerprint and revisions as the material, so the evidence matches the current content. The two chat runs come from different backend builds and harness-script versions, but on the same content. I recomputed all the mathematics of the task, the model solution and the worked examples. The point sums are 5+5+5=15, and the scoring examples 11.5, 11.75 and 11.75 reconcile.

## 1. One idea
The big question is which vectors a matrix can reach. The path is coherent and each step has what it needs:
- Goal 1 gives closure, the zero vector, counterexamples and the parameter method.
- Goal 2 gives the list of subspaces, intersection, union and the line construction.
- Goal 3 gives C(A), the plane and line cases, the redundant column and the construction of a matrix for a plane.

Nothing from a later goal is needed earlier. Task 2(b) uses "a column space is closed under sums", which is available because the closing task comes after all goals. Gaps:
- The converse in 3(b) ("a column outside the span enlarges the set") is not taught. It follows from c₃ = A(0,0,1) ∈ C(A) and the definition.
- Solving for two coefficients is triangular school algebra.
- The non-linear set xy=0 is covered by the counterexample method.
- The closing task never asks the learner to enumerate the subspaces of R² and R³, nor to say that a line in R² is not R¹. These are part of goal 2's stated skill.

## 2. Both editions
I compared the goals, examples, the closing task, the model solution, all scoring steps, caps, performances and cards in both languages. I found no divergence. This agrees with call 3, so there is nothing to resolve. The English edition was not walked through in chat.

## 3. Closing task
I constructed one counterexample script per performance, with every other step at full marks.

**`closure-proof` (`space-proof`)**
- A script with the zero vector and general closure under scalar multiplication only gets 0.25+0.25 = 0.5 in `space-proof`, because the "höchstens 0,5" rule applies. Everything else gives 11.25, total 11.75.
- A script with the zero vector only gets 0.25, total 11.5.
- A parametrisation t(−2,1,0) still earns `space-backward` 0.5, but is not a proof for (a).
- If the script proves general closure for the k=0 homogeneous system and refers to it with "analog", that counts as supplying the core. This is legitimate transfer, not a bypass.
- A different valid method is writing (a) as y(−4,1,0)+z(2,0,1) with "all and only" argued. It scores 3.75, total 15.
- A sign slip in the sum expansion costs at most 0.5, so about 14.5.

**`intersection-union` (five steps)**
- Each of the following scripts has raw sum R ≥ 3.25 and is cut by the cap to min(R, 1.75), total 11.75:
  - no general intersection proof;
  - only nonemptiness missing (R = 4.75);
  - bare "Nein" in 2(b) without a union proof;
  - one test line unjustified.
- A test-2 vector w ∈ Q∖P does not supply the union proof. A script that says P∩Q is a line, so neither plane contains the other, so the union fails, is a sound proof and legitimately earns the credit.
- A valid different union proof by the theorem without vectors gets 1.0+0.25, total 14.75. A cross-product direction for `subspace-line` gets 0.75.
- The slip (1,−4,−9) gives `subspace-line` 0.25, keeps 0.5 in `subspace-construct`, and triggers no cap. Total 14.5, which matches the manual chat.

**`column-space-construction` (`column-construct`)**
- B with columns (1,0,1) and (0,1,2), membership in P shown, and C(B)=P merely asserted gets 0.25+0.25, capped at 0.5. Total 11.75.
- With no inclusion proved it gets 0.25, total 11.5.
- The geometric route ("two non-collinear columns span the unique plane") or a parametrisation gets 3.75.
- A sign slip in rearranging the plane equation, with consistent proofs, loses only 0.25–0.5.

The ceilings of 11.75 are correct upper bounds and are attainable. The declared partial points overstate what a complete omission earns (0.25, which gives 11.5). This is a labelling imprecision, not a false ceiling. Other correct methods lose nothing, and small slips cost 0.5 or less. The numbers hold.

## 4. Level
I accept the level reading's "comparable". Its basis is the mapping to Exam 1 Problem 2(b) and to other quiz and final problems, which I did not re-derive. The intersection/union skill (task 2) has no direct exam counterpart, so its level is inferred. The task closely follows the taught examples, so transfer is low. Workload is plausibly heavy but fair, since there is no time limit.

## 5. Chat path
My own scores match the recorded ones (manual 14.5, AutoPilot 15). The manual 14.5 is Task 1: 5, Task 2: 4.5, Task 3: 5, with the planned slip z = −9x costing 0.5 at `subspace-line` only.
- **Entry, instruction, pause, resumption, assessment, feedback, next step:**
  - Both modes complete all phases.
  - Mastery is saved only after the learner's own work. Coach feedback on partial work in goal 3 correctly withheld mastery in both runs.
  - Before hand-in there were no verdicts, hints or messages.
  - Recorded state matches: pause with two goals, receipt, focus switched afterwards.
- **STALE_STATE at turn 8 (manual):**
  - The first `set_skillpilot_active_goal` after card practice failed with STALE_STATE and was repaired in the same turn.
  - Nothing was lost and the learner saw nothing. At turns 3 and 13 the coach re-read the context first, so turn 8 was inconsistent, but it is not a phase failure.
- **Unicode ℝ² ℝ³ ℝᵐ (turns 8, 9, 10, 17):** cosmetic inconsistency with the course's TeX notation.
- **Wrong direction credited in the manual run:**
  - The wrong direction (1,−4,−9) is not even in Q, yet it earned the full 0.5 for Test 1. This follows the declared follow-through policy.
  - The coach explained it honestly in turn 15.
- **AutoPilot coach beyond the course:**
  - The AutoPilot coach discussed a determinant after the assessment. Determinants come in Part II, but the coach flagged this.
  - The manual learner used a cross product, which the course does not teach. The rubric accepts it.
- **AutoPilot goal 2:** the coach supplied the union criterion and its proof, and "line ≠ R¹", at the learner's question. The learner only applied them. The mastery wording is slightly generous but defensible.
- **Evidence limits:**
  - Cards were rated "known" by the test program, not by a learner.
  - The AutoPilot run had no planned slip.
  - Claude.ai as host was not tested.

## 6. Fix items
No finding carries a blocking or fix label. The follow-up leaves every listed finding and note unchanged and gives no reasons of its own. I judge each on its merits, and none is resolved in the content:
- **E1 (`space-proof`, 0.75 conclusion step undefined):** at most 0.75, so no pass/fail effect.
- **E2 (`subspace-construct`/`subspace-zero` wording on references):** the text is consistent, since a reference counts and a bare direction does not. A grader will reach the intended result.
- **E3 (`column-construct`, "two suitable columns"):** both readings are capped at 0.5.
- **E4 (2(c), "choose a direction" suggests free choice):** the rubric accepts any nonzero multiple of the intersection direction.
- **Declared partial points:** imprecise label, safe direction.
- **All path and level notes:** cross product, unique-plane route, union without vectors, weighting, the nonemptiness cliff, wrong B with follow-through, converse not taught, near-isomorphic transfer, no exam counterpart for task 2, links, workload. I accept the readers' reasons for not blocking.
- **English comparison:** no divergences.

## Remarks
- **note** · general · The declared partial points (0.5, 1.75, 0.5) are the "one component missing" values. They overstate what a complete omission earns, which is 0.25 for `space-proof` and `column-construct`. The ceiling of 11.75 is still an attainable and correct upper bound.
- **note** · `space-proof` · The 0.75 for "the subspace conclusion" is undefined. The task asks "Entscheide", so it is unclear what extra a grader needs. The effect is at most 0.75 and cannot flip pass/fail (reader finding E1).
- **note** · `subspace-construct` / `subspace-zero` · Reference rule versus "bare direction fails": the text is consistent, but a missing justification sentence costs 3.25 points and a fail through the shared cap. Graders must read "reference to (a) or (b)" as sufficient (reader finding E2).
- **note** · `column-construct` · "Two suitable columns" is undefined. Collinear columns inside P end at the same 0.5 cap, so there is no ceiling effect (reader finding E3).
- **note** · task item 2(c) · "Choose a direction" suggests freedom, but test 1 admits only multiples of the intersection direction. The rubric states this (level reader finding E4).
- **note** · `subspace-intersection` · A missing "0 ∈ S∩T" costs 0.25 in 1(a) but 3.25 points through the Task 2 cap and fails the script at 11.75. This is explicit and requested in the task, but it is a steep cliff.
- **note** · general · Refuting non-subspaces and the parameter exclusion are worth only 1.25 of 15 and belong to no named performance, so a script that never refutes still scores 13.75. The refutation-by-sum skill is still exercised in the indispensable union proof, so I do not treat this as an unnamed indispensable performance.
- **note** · `column-construct` · A consistently carried sign slip yields a mathematically wrong B that still scores about 14.5–14.75. This follows the declared policy and the learner is told so.
- **note** · `subspace-line` · The cross-product alternative is accepted, but the course does not teach it. It is baseline knowledge judged by review, and the model route is fully taught.
- **note** · goal "Den Spaltenraum einer Matrix beschreiben" · The converse (a column outside the span enlarges C(A)) is not stated. It is derivable from c₃ = A(0,0,1) and the definition of C(A).
- **note** · task item 1 / 3(b) · Non-linear sets (xy=0) and a two-coefficient system have no worked example. The counterexample method and triangular algebra transfer.
- **note** · goal "Die Unterräume von $\mathbf{R}^2$ und $\mathbf{R}^3$ beschreiben" · The closing task does not assess listing the subspaces or "a line in R² is not R¹", although the goal states both.
- **note** · general · The closing task closely follows the taught examples (plane pair, parameter, plane-column construction). The task 2 skill has no exam counterpart, so the level for it is inferred, not benchmarked.
- **note** · resumption (manual, turn 8) · `set_skillpilot_active_goal` returned STALE_STATE after card practice and was repaired in the same turn. No state was lost and the learner saw nothing, but the coach had not re-read the context first.
- **note** · resumption / nextStep (manual) · The coach used Unicode ℝ², ℝ³, ℝᵐ outside TeX in four turns, which is inconsistent with the course notation.
- **note** · assessment (manual) · Test 1 earned its full 0.5 with the learner's wrong direction (1,−4,−9), which lies in neither plane. This is consistent with the follow-through rule, and the coach explained it to the learner.
- **note** · nextStep (AutoPilot) · After the assessment the coach used a determinant, a Part II topic, to answer a learner question. It flagged this, and it falls outside the graded work.
- **note** · instruction (AutoPilot, goal 2) · The coach supplied the union criterion and its proof, and "line ≠ R¹", on request. The learner only applied them, so "you showed everything" in the mastery message is slightly generous.
- **note** · general · Card ratings were set to "known" by the test program, so real card feedback was not exercised.
- **note** · general · The AutoPilot run had no planned slip (the manual run covers it). The two runs used different backend builds and harness-script versions. Only the German edition was walked through, and Claude.ai as host is untested.

Verdict: approved

