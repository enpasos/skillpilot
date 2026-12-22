# Approval of the block · Was die Elimination zeigt

The reader first withheld the approval for one blocking finding on the English text. After the correction it approved the block. Both answers follow unedited.

## Second answer, after the correction: approved

See [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md). It binds contentSha256 `sha256:379ca9745fe95131f4600a3f90cb4ad51463bc84be115a2a1107190b2fca747a`.

## First answer: not approved

# Acceptance · Was die Elimination zeigt

| | |
|---|---|
| Block | Was die Elimination zeigt (`46ff39c9-c271-5f8f-88a5-c431cc07e1a8`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:a7912f96bb8b5fbdf81ee429a103ef39c217d5fedf583787d266e02634dec9ca` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | not approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u1-elimination-path-2026-12-21.md` `sha256:2068a49a4dfa25176609b3b3c3d2204bf99298140fcc0ffcf451b4f4a153dc6d`, `u1-elimination-level-2026-12-21.md` `sha256:dfcfe9843ba6d4ff5d5d21b3a0a4de4f30eb5fd178faf52735e1a9687ce9690c`, `u1-elimination-chat-manual.json` `sha256:908e6af1d28286f2cc845ad96931dc602bb14d9e6bd10fb9109ab63deeb5ff47`, `u1-elimination-chat-autopilot.json` `sha256:831f0cb995cdaf37c58c6c9d0a48cada9af1fc07a59342028b8650c85cef508d` |

The reader’s answers follow unedited.

## Answer

# Review of building block "Was die Elimination zeigt" / "What elimination reveals" (u1-elimination), M9

All digests tie the evidence to `contentSha256` a7912f…, and the receipts carry the current material, rubric and task revisions. The chat evidence for the two modes comes from different backend builds and course hashes (see the notes).

## 1. One idea
The block teaches one idea coherently. Elimination produces a triangular system, back substitution solves it, and the pivot pattern together with the last equation classifies the solutions. The path is ordered correctly, and the big question is answered by the three goals. I checked all the numbers in the goal texts, the model solution, the t-variant and the s-variant. They are correct:
- The original system gives the pivots 2, 2, 1 and the solution (2,3,2).
- The t-variant gives ty+z=2 and last pivot 1−2/t, so t=0 needs a swap and t=2 fails in both orders.
- The s-variant gives 0=s−5, with row 3 = 2·row 2 − 3·row 1.
- The witnesses (0,−1,2) and (1,1,2) both sum to (1,4,5).

The closing task goes beyond the taught examples in four places:
- a parametric pivot in the coefficient matrix;
- a skipped middle column in a 3×3 system;
- the free variable in the middle;
- the line where two planes meet.

The goal texts state the rule in general form, and I accept this as a transfer step. The chat never rehearsed the row picture of planes in 3D, though.

## 2. Both editions
They are not equivalent. Call 3 reports "none", but I find a divergence it denies.
- **German goal 1.** It defines two terms: the augmented matrix ("die erweiterte Koeffizientenmatrix, kurz erweiterte Matrix") and the multiplier ("der Quotient in der Klammer ist der Multiplikator").
- **English goal 1.** It contains neither definition. It says only "Append b to A", and "multiplier" appears only in the objective and the example.
- **Where the terms are used.** The English comic, the card ("augmented row") and the rubric step `elimination-multipliers` all rely on these terms.
- **Call 3.** Its statement that both editions have "the same definitions … augmented matrix" is wrong for the goal text.
- **Rest of the comparison.** Everything else I compared matches: goals 2 and 3, the task, the model solution, the scoring, the ceilings and the cards.

This divergence is unresolved, so it is blocking.

## 3. Closing task
Maximum 15, pass mark 12. The step sums are 3.5 (elimination), 3.5 (substitution) and 8.0 (classification). The step references 3, 12, 13 and 15 resolve by list position to `elimination-next-pivot`, `classification-missing-pivot`, `classification-consistent` and `classification-inconsistent`.

**Counterexamples per performance.** The script supplies everything else, including bare correct answers.

| Performance | Omission script | Maximum | Declared ceiling |
|---|---|---|---|
| `elimination-to-triangle` | Bare triangular system, pivots and "multipliers 2,1"; no operations on the original. Steps 1–5 are capped at 0.25. Substitution 3.5, `classification-unique` 0.25, `classification-missing-pivot` 1.25, `classification-consistent` 1.5, `classification-witnesses` 0.5, `classification-inconsistent` 1.5, `classification-elimination-cases` 3. | 11.75 | 11.75 ✓ |
| `back-substitution-upward` | Reads z=2 (`substitution-start` 0.25) and states the triple (2,3,2) with a check. Variant-only substitution and the check do not count. | 11.75 | 11.75 ✓ |
| `infinitely-many-case` | Bare count for s=5 plus the line from the s≠5 argument gives `classification-consistent` 0.5. The case step gives 0.75 for the other case only. | 11.75 | 11.75 ✓ |
| `no-solution-case` | The mirror image of the above. | 11.75 | 11.75 ✓ |
| `second-picture` | Row picture only: 0.5 + 0.5 + 0. | 10 | 10 ✓ |
| `variant-elimination` | Geometric condition s=5 only: `classification-missing-pivot` 0.75, `classification-elimination-cases` 0. | 11.5 | 11.5 ✓ |

- **Partial points for the two case performances.** The declared 1.25 describes one picture missing, not total omission. The ceiling is still exact.
- **Margins.** Five of the six ceilings sit 0.25 below the pass mark. That is thin but correct under the rubric's caps.

**Other correct methods.**
- Row addition instead of the swap (pivots 2, 2, −1) is accepted as an equivalent operation and scores 15.
- The one-step relation R3−2R2+3R1 scores 14.75.
- Parametrising by x instead of y scores 15.
- A componentwise column proof, as in the AutoPilot script, scores full marks.
- A column-only proof without eliminating the variant scores 11.5. That is consistent with the explicit "Eliminiere weiter" in the task.

**Small slips.**
- A wrong right-hand side in R3−R1 costs at most 0.5 in `elimination-first-column` and is followed through, giving about 14.5.
- y=4 instead of 3 costs `substitution-arithmetic` 0.5 only, giving 14.5.
- A slip that removes the zero pivot costs the swap quarter point under the local rule.
- A slip such as 0=s−4 in the last row costs 0.5. But the same script computes 1+4=5 in the row picture. The rubric does not say how the picture steps are then scored.

**The criterion-2 numbers hold.** My caveat is the exchange, described in the notes below.

## 4. Level
The level reader's "comparable" is supported. The exams use equal-sized or larger elimination. This task adds a zero pivot and a parametric pivot, and it asks for more written justification than Exam 1 Problem 4. The load is about 25–40 minutes and the guidance is heavy. The reading itself has flaws (see the notes), but the conclusion stands.

## 5. Chat path
Both walkthroughs have all phases observed, with no failures, and the receipts match the current material.

**Manual mode.**
- **Entry:** the coach offers two goals and the learner chooses.
- **Teaching:** each learner solution is correct, and I checked the arithmetic of all tasks. Mastery is saved only after learner work.
- **Pause and resumption:** state is kept (goals 1 and 2 true, resumed at goal 3).
- **Assessment:** the task is presented in full, with no hints or verdicts before hand-in and one evaluation read.
- **Planned slip:** the second witness (2,5,2) is wrong. I score 14.75: 0.25 lost in `classification-witnesses`, everything else full. This agrees with the receipt.
- **Feedback:** the coach finds and explains the slip.
- **Next step:** the learner chooses an area, then the coach starts the goal.

**AutoPilot mode.**
- **Entry:** the backend chooses goals 1, 2, 3 and the closing task in turn, and the coach continues each time.
- **Pause and resumption:** both are sound.
- **Assessment:** I get 14.75 to 15 independently. The learner's "Pivots: 2, 2, 1" is a bare list near the triangular system, and the coach awarded the 0.25 anyway.
- **Next step:** the learner chooses the area and the backend picks the goal. The recorded evidence ends at the card.

## 6. Fix items
- **Blocking and fix items of the readings:** none were labelled. The follow-up decisions decline nothing with a reason and give no judgement.
- **English comparison:** it lists none, but I found one divergence (section 2). It is unresolved and blocking.
- **Listed (E) items:**
  - `elimination-pivot-labels`: not resolved, but I accept it. The effect is at most 0.25 and cannot flip the pass.
  - `classification-missing-pivot` relation route: not resolved, but I accept it as an equivalent certificate.
  - The undefined "nicht wesentlich vereinfacht": not resolved, but I accept it because local rules settle the usual cases.
  - `classification-elimination-cases` with both pictures missing: not resolved, but I accept it because both readings fail.
  - The level reader's "nur mit Tausch" wording: not resolved, but I accept it. The three-way partition fixes the meaning.
- **Notes of the readings:** these are weighting or wording remarks. None keeps the block from M9 alone, and they appear below.

## Remarks
- **blocking** · goal "Eliminate to triangular form" (English edition) · The German goal text defines the augmented matrix and the multiplier ("der Quotient in der Klammer ist der Multiplikator"); the English goal text defines neither, although the English comic, card and rubric step `elimination-multipliers` use them. Call 3's "same definitions … augmented matrix" is wrong, so the editions diverge.
- **note** · general · The two chats come from different backend builds (02df0fc vs 4574077), course hashes and walkthrough-script hashes. Both are tied to the current block content through contentSha256 and the receipt fingerprints, but I cannot tell which backend is current.
- **note** · general · The English edition was never walked through in chat. Its equivalence rests on the reading only.
- **note** · `elimination-next-pivot` / performance `elimination-to-triangle` · The label names "Zeilentausch", but the pivot choice, swap and t-analysis together carry only 1.0 point, plus 0.25 for the no-arrangement argument. A script that omits all of that scores about 13.75, so the ceiling protects only the whole bundle, not the exchange. This is a weighting weakness, not a false ceiling.
- **note** · `elimination-pivot-labels` (listed E) · "Kennzeichne" is unspecific. The AutoPilot coach gave 0.25 for a bare list of pivots although the step text says a list without assignment does not suffice. The effect is 0.25 and cannot change a pass.
- **note** · `classification-missing-pivot` (listed E) · The relation R3−2R2+3R1 found by inspection is accepted although the task says "Eliminiere weiter". It is a valid certificate, scores 14.75, and goal 1 is tested separately.
- **note** · general, small-error clause (listed E) · "Wesentlich vereinfacht" is undefined. A last-row slip (0=s−4) leaves the row-picture value 1+4=5 inconsistent, and the rubric does not say how `classification-consistent` and `classification-inconsistent` are scored then. The local rules bound the damage.
- **note** · `classification-elimination-cases` (listed E) · When neither case has a second picture, a strict reading gives 0 (ceiling 10) and a lenient one gives up to 1.5 (11.5). Both fail, and the cases step is all-or-nothing per case, so one missing sentence costs up to 3.25.
- **note** · task item 1 (parameter t; listed E from the level reading) · "Nur mit Tausch" could be misread, but the three-way partition fixes it to t=0. No taught example has a parameter in the coefficient matrix (gaps 1 and 2).
- **note** · task item 2 · No example shows a skipped middle column, a 3×3 free variable or the line where two planes meet. The chat never practised the row picture of three planes before the closing task (gaps 3–5).
- **note** · scoring, step numbers · "Schritt 3/12/13/15" are unnumbered in the packet and resolve only by list position.
- **note** · scoring, `substitution-*` and performance `back-substitution-upward` · Back substitution carries 3.5 points. Omitting only the top substitution leaves 13.5, a pass. The ceiling is correct only for total omission.
- **note** · scoring, `classification-consistent` and `classification-inconsistent` · The declared partial 1.25 describes one picture missing, not total omission. The ceiling is unaffected.
- **note** · cards · The three cards are correct, but none covers the swap, free variables or the span statement.
- **note** · chat phase instruction, both modes · The coach hints before the learner works: "Dabei musst du an einer Stelle aufpassen" in manual, and "dich nicht wundern … eine Zeile ganz aus Nullen" in AutoPilot. In the manual chat it also answered goal-3 content (free variable, 0=5 means no solution) during goal 1. None of this was in the assessment phase.
- **note** · chat phase instruction, AutoPilot · Goal 3 was mastered on two 2×2 tasks, with no 3×3 singular case and no planes. The closing task is the first place these are met, although the learner passed 15/15.
- **note** · chat phase nextStep, AutoPilot · After the block, the learner chooses the area and the backend picks the goal. The evidence ends at the card, and the coach's start of the next goal is not shown in this run.
- **note** · chat phase feedback · The only slip is terminal (witness) with no follow-on error. The AutoPilot run has no planned slip, so carry-forward grading was not observed in chat.
- **note** · chat findings (notation) · The coach wrote maths with Unicode subscripts and symbols outside TeX (R₂, x₁, ≠) in 5 turns per run, while using TeX elsewhere. The content is correct, and I treat this as a style inconsistency.
- **note** · chat tools · The coach used the `Read` tool before saving mastery of goal 3 (both modes) and once in the manual chat's first teaching turn. The packet does not show what was read, so I cannot exclude that it was something it should not have seen.
- **note** · level reading · It calls Exam 1 "Quiz 1" and uses "Quiz 1 Problem 2(a)" as an elimination comparator while also excluding it as a later topic. Its Exam 1 comparisons beyond Problem 4 and its time proportions cannot be verified here. The row-picture and zero-pivot comparisons rest on inference, and the task is heavily scaffolded but requires more written justification.

Verdict: not approved

