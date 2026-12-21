# Acceptance · Elimination als $A = LU$

| | |
|---|---|
| Block | Elimination als $A = LU$ (`684be705-e7a9-58bb-9922-03def1d1e305`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:86bbc672ad9d6b6fee534340dfd06fbfb4e1a6350dd06e87ddcd75b4aea03b5c` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u3-lu-path-2026-12-21.md` `sha256:e4a632d00d4b8ee3b2b642358bf02e2f9812e99755e8e8c858549d93da2445d9`, `u3-lu-level-2026-12-21.md` `sha256:5970afa989fb9148026ec702ec2a8ab984a22ff564ff97af65104fd271b897c4`, `u3-lu-chat-manual.json` `sha256:b0d0599cd9d86404f7820008a4aac94f7247026ee0e820d9fa231a273d48df27`, `u3-lu-chat-autopilot.json` `sha256:55668ba309147cd2ac96913e2bf5cb9ba62a7fb60f84b0db27c98b418de4ce2a` |

The reader’s answers follow unedited.

## Answer

# M9 review: building block u3-lu, "Elimination als A = LU" (4 goals and a closing task)

I judged the block as it stands. All four evidence files carry the block's `contentSha256` (86bb…). The path reading's prior-knowledge digest (c6b8…) also matches. Both chat receipts carry the same task, rubric and material fingerprints as the block. The evidence is therefore on the current content.

## 1. One idea
Yes. The big question is how to record an elimination and what that saves for every new right-hand side. The four goals answer it in order:
- elimination steps as matrices;
- inverting a product, which supplies the reversed order;
- L and U, with D split off;
- what the stored factors cost per right-hand side.

The goal texts, the worked examples and the comics are mathematically correct, and I rechecked their numbers. They include the entry −7 in E, the s-sensitivity with a failure at s = 2, and the cost figures for n = 300.

Weak points in the path:
- The payoff skill, solving with stored L and U, appears only as one prose paragraph in the cost goal. There is no worked numeric example.
- Forward substitution is not in the prior knowledge.
- No goal's "can" sentence owns this skill.
- It still has a clear route: it mirrors back substitution, and both chat learners solved it correctly in the closing task.
- The exact count at n = 5 (divisions plus pairs) is partly bridged only by the task hints and the comic's (n−1)².

## 2. Both editions
I found no divergence. Call 3 lists none. I spot-checked the following and found the numbers, point values and caps equal in both editions:
- goal texts and comics;
- the closing task;
- the model solution;
- the 18 scoring steps, which sum to 20 in both, with pass mark 17;
- the five performances (partial points 0, 0.5, 0.25, 1, 0.75; ceilings 16.5, 16.75, 16.75, 16.25, 16.75);
- the cards.

The German goal 3 has an extra "LR-Zerlegung" naming sentence. It is terminology only, not a content difference.

## 3. Closing task and criterion-2 numbers
The step points sum as follows: 3.5 (item 1) + 3.75 (item 2) + 8.75 (item 3) + 4 (item 4) = 20. I solved the whole task independently and got the model values:
- multipliers −3, 2, −1; U with diagonal 1, 2, 3;
- C⁻¹ = [[2,2],[−1,1]];
- c = (−3,−1,3); x = (2,−1,1);
- q = −5;
- 10 divisions and 30 pairs;
- T_S = kn², T_G = 8n³/3 + 4mn², threshold 1800.

Counterexample scripts, one per performance. Each script omits the core and supplies everything else, including bare answers and transferable facts.

- **`elimination-matrices`** (steps `elimination-multipliers`, `elimination-matrices`, `elimination-order`, `elimination-undo`)
  - The script has multipliers, U by row work, the row-2 combination phrased as an operation, factor names in the product, the order explained, undo as "subtract row 2 again", and all of items 2–4.
  - No entries of any E appear. The shared Part 1 rule then gives 0 of 3.5. Evaluating L as a product of inverses does not show the individual entries, so nothing is recovered.
  - Maximum: 20 − 3.5 = 16.5, which matches the ceiling and is below 17.
  - A different valid order (E32E21E31) earns 20. A sign slip in E31 costs at most 0.5 in `elimination-matrices` (19.5).
  - If the script attributes the check coefficients to row 2 of E21, it supplies entries for one matrix. It then scores about 19 (see remark 1). That is partial inclusion, not total omission.
- **`product-inverse`** (steps `inverse-reverse`, `inverse-check`, `inverse-backward-formula`, `inverse-backward-value`)
  - The script proves the rule by multiplication (`inverse-check` 1), gives the E-order (`inverse-reverse` 1.25), and gives a bare C⁻¹ (`inverse-backward-value` 0.5).
  - The step `inverse-backward-formula` gets 0, and the Part 2 cap of 0.5 applies. Maximum: 16.25 + 0.5 = 16.75, which matches.
  - The mirror script, with the formula but no proof, is capped identically.
  - The (KB)C = I derivation covers both demonstrations and earns 20. A slip in the matrix product costs 0.5 in `inverse-backward-value`, so 19.5.
  - Inverting explicitly is barred by the task wording.
- **`ldu-split`** (step `lu-ldu`)
  - With isolated D and U₁ and no link to A: 0.25, so 16.75. With D = I and U₁ = U: 0, so 16.5.
  - "D = diag of the pivots, U₁ = D⁻¹U" together with A = LU earns 3.5 (1 + 1.5 + 1), so 20.
  - A wrong entry in U₁ costs at most 0.5, so 19.5.
- **`lower-factor`** (steps `lu-lower`, `lu-check`, `lu-ldu`)
  - With no L, the shared cap gives at most 1 point for the three steps, and the E-based product gives exactly 1 in `lu-ldu`.
  - `lu-forward` through the E-matrices stays at 1.5. Maximum: 20 − 0.75 − 0.5 − 3.5 + 1 = 16.25, which matches.
  - Evaluating the product of inverses earns full credit.
  - A sign slip L₃₂ = +1 costs 0.5 in `lu-lower`. Follow-through is credited, and the probe reveals the slip, so the total is about 19.25–19.5.
- **`elimination-cost`** (steps `cost-matrix`, `cost-right-side`, `cost-scaling`, `cost-reuse`)
  - Bare estimates earn 0.75 (3 × 0.25) and `cost-reuse` earns 0 (all-or-nothing). Maximum: 16.75, which matches.
  - Purely numeric decisions at k = 1500 and k = 2100 do not replace the general cost expressions.
  - Separate counting (2n³/3, 2n²) leaves the same threshold and earns 20. A count of 31 instead of 30 costs at most 0.5 and triggers no zero. A "2n³" scaling slip costs 0.25.
- **Unlisted but fatal omission:** skipping the solve with L and U gives `lu-forward` 0 and `lu-back` at most 0.25. Maximum: 16.75, so it fails anyway.

All five ceilings hold, none overstates the evidence, and every one is below 17. Other correct methods are credited: any consistent elimination order, evaluating the product of inverses for L, solving via D·w = c then U₁x = w, applying the E-matrices to b, and separate counting. Small slips stay local at 0.5 or less.

## 4. Level
The level reading is "comparable". I take Final exam Problem 1(a), Quiz 1 Problem 1(b) and Quiz 2 Problem 2(b) as the anchors.
- Items 1–2 (elimination matrices, order, undo, and proving the reversal rule with a missing factor) are at or slightly above the exam use of those skills.
- Item 3's L and U content is comparable to Final Problem 1(a).
- The pivot split, solving with factors, the parameter question and the whole cost item have no exam counterpart. That is roughly 11.5 of 20 points. Nothing in them is below exam level, but equivalence cannot be shown.
- The workload is estimated at 48–82 minutes with no stated time limit.

The level is comparable or above, with no part below.

## 5. Chat path
The harness reports no findings or failures in either run (26 and 30 checks). I verified the dialogues independently.

**Manual mode (AutoPilot off)**
- *Entry:* the coach offered two goals and the learner chose.
- *Instruction:* all four goals were mastered only after learner work. Tasks were independent: a second matrix for goal 1 with correct E, U and E⁻¹, and a new matrix for LU. I checked the learner's and coach's arithmetic and found no error.
- *Pause and resumption:* both worked. Two goals stayed saved, the session restarted with cards or the next goal offered, and the learner resumed at LU.
- *Assessment:* no verdict before hand-in, and the coach read the rubric once. The planned slip was q = 5. The coach deducted 0.25 in `lu-backward`, which is within the 0.5 allowance. I compute 19.75, and 19.5 would also be defensible, so the recorded score is accepted. The receipt fingerprints match the block.
- *Feedback:* the coach's correction of the probe (the sign of ℓ₃₂) is right.
- *Next step:* the learner chose, the coach set the goal, and state was consistent.

**AutoPilot mode**
- The backend chose each goal. Pause and resume worked, with the coach resuming at goal 3 and cards due first.
- Goal work was correct, including E = 5 in position (3,1) and u₃₃ = 4 + s.
- I scored the closing task at 20/20, matching the receipt.
- The coach's answer on commuting elimination steps is correct.
- The next area was chosen by the learner and the goal by the backend.

## 6. Fix items and listed findings
There are no blocking or fix-labelled items anywhere. Call 3 lists no divergences. The chat records hold no findings. Disposition of the rest:

| Item | Current content resolves it? | Declined? | My view |
|---|---|---|---|
| Call 2 `elimination-matrices` (partial credit for 1–2 matrices) | no | collected for a later edition | accepted: affects partial credit only |
| Call 2 `inverse-reverse` vs `inverse-backward-formula` | no | collected | accepted: in context the sentence targets the rule proof, and both chat coaches graded it correctly |
| Call 2 `lu-ldu` (link left implicit) | no | collected | accepted: the task asks for A = LDU₁ and the ceiling stands |
| Call 2 `cost-reuse` (miscount such as 55) | no | collected | accepted: a miscount is a local slip under the rubric |
| Call 2 goal "Rechenaufwand" (n² vs (n−1)², divisions) | no | collected | accepted: the comic and the task hint bridge it, and both learners derived it |
| Call 2 notes (all-or-nothing gating, unlisted solve performance, forward substitution, mirrored side, q vs s, uniqueness) | no | collected | accepted |
| Call 1 gaps 1–4 | no | collected | all minor |
| Level `cost-scaling` (listed) | no | collected | accepted: the 2n terms in the comparison suffice |
| Level notes | no | collected | accepted |

None of these keeps the block from M9.

## Remarks
- **note** · `elimination-matrices` · Partial credit for entries of only one or two matrices is unspecified. The row-2 check of E21A, if its coefficients are attributed to a row of E21, may count as entries; a script with only that would score about 19 rather than 16.5. The ceiling for total omission is still correct.
- **note** · `inverse-reverse` · The sentence that "(BC)⁻¹B = C⁻¹B⁻¹B = C⁻¹" only applies the rule reads as contradicting `inverse-backward-formula`, which accepts that line. In context it targets the rule proof, and both chat coaches graded it correctly.
- **note** · `lu-ldu` · Numeric D and U₁ plus A = LU without a stated link U = DU₁ could earn 0.25 or 3.5. The task asks explicitly for A = LDU₁, so the ceiling holds.
- **note** · `cost-reuse` · A wrong exact count (such as 55 pairs) is not clearly separated from "missing proof". Under the small-slip rule it should cost at most 0.5 and not zero the 3.25.
- **note** · goal "Den Rechenaufwand der Elimination abschätzen" · The text starts at n² per step and never counts divisions, but the closing task demands an exact n = 5 count. The comic's (n−1)² and the task hint bridge it; both learners found 10 and 30.
- **note** · general · Solving Ax = b with stored L and U (about 3.5 points, the block's payoff) has no owning "can" sentence and no worked numeric example, and forward substitution is not in the prior knowledge. It is not a declared performance, and omitting it gives at most 16.75, so it still fails. It was never practised before the closing task in either chat.
- **note** · task item 2 · The known factor stands on the opposite side from goal 2's worked case. The stated side rule covers it.
- **note** · task item 3 · The task uses q, the goal uses s. This is a one-line substitution.
- **note** · `inverse-check` · The conclusion KB = C⁻¹ from (KB)C = I rests on uniqueness of the inverse, which the goals do not state.
- **note** · `cost-scaling` · The task never asks for the factors 8 and 4. The step is satisfied automatically by the terms in T_G.
- **note** · general · Gating is harsh: omitting one 0.5-point element (the undo, or the justification per right-hand side) costs 3.5 or 3.25 points. With an 85% pass mark this is designed behaviour and the declared ceilings are accurate, but it is strict.
- **note** · general, level · Skills S4–S7 have no exam comparator, about 11.5 of 20 points. The cost item is above anything the exams use, and the stated workload is one full exam hour for one block. The only linked exam item is Final Problem 1(a); Quiz 1 Problem 1(b) and Final Problem 3(c) would be better anchors.
- **note** · chat, both runs · The two walkthroughs ran on different backend builds, course digests and harness file hashes, though both are bound to the same block content and receipt fingerprints. Card practice was auto-rated "known" by the test program, so the card flow is simulated.
- **note** · chat, both runs · Learner-side goal work was flawless, and the only planned slip was a final-answer sign error with no follow-on. Equal-credit alternative methods, consequential errors, and remediation of conceptual mistakes were not exercised in dialogue; I covered them by reasoning in section 3.
- **note** · chat, manual instruction (cost goal) · The coach supplied the per-right-hand-side cost and the triangular breakdown before asking the learner to estimate them. Mastery was therefore saved without the learner independently deriving that estimate (the AutoPilot learner did).
- **note** · chat, instruction and next step · The coach used out-of-course tools: an integral and the sum-of-squares formula (manual), and e_i e_jᵀ notation (AutoPilot). The coach also stated the answer E₃₁ = row [−2 0 1] inside the first manual teaching turn, matching the goal's own worked example. The e_i e_jᵀ answer was correct and learner-requested.
- **note** · chat, AutoPilot next step · The activation is recorded "by coachFocus", yet the coach also called `set_skillpilot_active_goal` explicitly. It is ambiguous whether the backend or the coach fixed the goal, though the same goal resulted.
- **note** · general · The reviewer, the path and level readers, and the learner model are all the same model family. Independence is limited to fresh sessions.

Verdict: approved

