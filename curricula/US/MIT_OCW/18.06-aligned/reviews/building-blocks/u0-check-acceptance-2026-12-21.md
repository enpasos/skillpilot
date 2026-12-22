# Acceptance · Auffrischung: Rechnen mit Vektoren

| | |
|---|---|
| Block | Auffrischung: Rechnen mit Vektoren (`0910a75b-c873-5463-9b31-4c2a291b3dba`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:d9faca2c497081ea593bb301f373457d822dc5fb11a313f606eeccdcbdc71a44` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u0-check-path-2026-12-21.md` `sha256:2a5eca6bd0475fedfe9b8100d5e4fa169c21c99d9d6b19020c6a249284504541`, `u0-check-level-2026-12-21.md` `sha256:96b547fe2af5291365b81c2e442f0e2e217d4ba852302d38e580d4e2c880123b`, `u0-check-chat-manual.json` `sha256:66ef8166b7575b040197211f5e63f1be8304fda75e308c031d7c64e294cd0d13`, `u0-check-chat-autopilot.json` `sha256:0b6c41a5551e453c5426244606d4c1302f324a34e4aa274ee30be96773830992` |

The reader’s answers follow unedited.

## Answer

# M9 review: "Auffrischung: Rechnen mit Vektoren" (u0-check)

**Evidence binding.** The chat records, the criterion-2 numbers and the readings all carry content hash `sha256:d9faca…`. The receipt fingerprint, the task revision and the rubric revision in the chat match the material bindings. The evidence therefore belongs to the current content. The file hashes of the four report files could not be recomputed from the supplied text.

## 1. One idea
The big question is how to describe arrows with numbers and how to calculate with them.
- Goal 1 (components) is the base.
- Goals 2 to 4 each build on goal 1 only: displacement, linear combination, dot product.
- The order is sound, and no goal uses material from a later goal.
- I recomputed every worked example in the goals and every number in the model solution. All are correct.

The four goals are four techniques, not one theorem. Under the big question that is still a coherent refresher.

There are transfer gaps, listed as notes below:
- The closing task reads components as signed count changes in bins, which no goal or chat exercise rehearses.
- The goal examples use only positive weights and 2D vectors.
- The linked practice covers only goal 4, in the plane.

## 2. Both editions
I compared every goal, worked example, image description, closing-task item, scoring step, cap, ceiling and performance in German and English. All numbers, caps and sub-point splits agree. I agree with call 3 that there is no divergence.

One difference is not mathematical. The German image description for goal 3 prints the calculation "2 mal (1,2) plus (0,1) gleich (2,5)", while the English description names only the endpoint. I cannot see the images, so this is a note and not a divergence.

## 3. Closing task
The 12 steps at 1 point each give 12 points, with pass mark 10. All four performances have partialPoints 0.75 and ceiling 9.75.

**Counterexamples.** In each, the other three items are perfect (9 points).

- **`components-read-write`**
  - Both arrows are correct and the entry (0,1,−1) is not interpreted.
  - `plane-components` 1, `space-components` 1, `component-order` 0. The cap leaves 0.25 + 0.5 + 0 = 0.75, so the total is 9.75.
  - A "y→z, allowed" misreading with correct arrows gives the same 9.75.
  - A valid labelled drawing scores 12.
  - A sign slip in (−1,0,1) costs 0.5 in `space-components`, so 11.5.
- **`displacement-both-directions`**
  - Bare vectors only: the shared zero rule applies, so the total is 9.0.
  - Forward fully worked, reverse bare, start bare: 1 + 0.5 + 0 is capped to 0.75, so 9.75.
  - Only the start worked: 0 + 0.5 + 1 is capped to 0.75, so 9.75.
  - Forward by a check, reverse from the swapped points, start by a component equation: 12.
  - A slip in the third forward coordinate costs 0.5 in `displacement-forward`. The reverse by negation of the learner's own forward vector still scores 1. Total 11.5.
- **`linear-combination-and-weight`**
  - Bare answers with no combining setup score 0 in all three steps, so the total is 9.0.
  - Multiples, a bare difference, and c derived via 3−c=0: 1 + 0 + 1 is capped to 0.75, so 9.75.
  - Difference worked and c bare: capped to 0.75, so 9.75.
  - Using −2q as a summand scores 12.
  - A slip of −14 in `subtract-vectors` gives 11.5, as in the chat.
  - c=−3 from a solving slip gives 0.5 + 0 + 0.25 in `combination-weight`, so 11.75.
  - 3+c=0 gives 11.5.
- **`dot-product-both-directions`**
  - Bare −11 and t=5: total 9.0.
  - The list 2, −3, −10 followed by −11 with no addition marked, and t solved: 1 + 0 + 1 is capped to 0.75, so 9.75.
  - Sum fine and t omitted: 9.75.
  - t=6−3+2 scores full.
  - 2−3−10=−9 costs 0.5 in `dot-product-sum`, so 11.5.
  - A single product sign slip also gives 11.5.

No script that omits a performance exceeds 9.75, and the slip rules cost little. The criterion-2 numbers hold. The ceiling is tight only when exactly one piece of evidence is missing. Omitting a whole performance gives 9.0, so the performance header overstates this slightly.

Several rubric clauses are lenient or in tension with the task text. None of them lets an omitted performance pass, and I treat them as notes:
- the c=3 plus substituted-equation case (`combination-weight`)
- the zero-sum justification versus the shared zero rule (`displacement-reverse`)
- the six-products route without written vectors (`scale-vectors`)
- the forward calculation being skippable (`displacement-forward`)
- the check-only route for t (`dot-product-unknown`)

## 4. Level
The reading names exam problems only by exam and number, and the block links no exam problems. I could not verify the exam comparisons from the supplied material. The reading says outright that every benchmark is inferred from step use inside larger exam problems.

On that basis the reading's "comparable" is generous.
- Item 3 asks for a single weight, which the reader itself says is easier than the exam weight problems.
- Item 1 adds a transfer step that no exam step has.
- For a first refresher block the level is acceptable, and the workload estimate of 18–28 minutes is plausible.

## 5. Chat path
I recomputed both submissions.
- **Manual:** the planned z-slip (−14) costs 0.5 in `subtract-vectors` and nothing else, so 11.5. This matches the receipt.
- **AutoPilot:** 12, which matches the receipt.

The phases check out in both modes.
- **Entry:** the coach starts goal 1, as the only choice (manual) or by backend start (AutoPilot).
- **Instruction:** mastery is saved only after learner work.
- **Pause and resumption:** state is kept and the right goal is resumed. In AutoPilot the backend keeps goal 3 active across the pause.
- **Assessment:** the task is presented without judgement or solution, and the learner sends no message before hand-in.
- **Feedback:** the evaluation is read once, the scores are right, and the deduction is fair.
- **Next step:** the manual learner picks the area and goal. In AutoPilot the learner picks the area and the backend picks the goal.

I found no early help, no lost state and no failure. Recorded findings and limits:
- **Notation finding (manual):** the Unicode symbols ᵀ and ≠ appear outside TeX in turns 16 and 18, in the next-step phase outside the block.
- **Goal 1 in manual mode:** the coach claims mastery "in der Ebene und im Raum", but no space arrow was written by the learner. Only a plane arrow was written and a space entry was read.
- **Slip handling:** the one planned slip does not propagate, so follow-through handling is not exercised in chat. AutoPilot had no slip.

## 6. Fix items
The readings carry no blocking or fix items, and call 3 lists no divergence. The follow-up leaves every listed finding and note unchanged and gives no reasons of its own. So none is resolved in the content. I assess each myself.

| Item | Status in the content | My assessment |
|---|---|---|
| E1, `displacement-reverse` vs shared zero rule | Unresolved | The ambiguity changes no pass/fail result (9.0 vs 9.75). Not blocking; note. |
| E2, `combination-weight`, substituted equation | Unresolved | Task text and rubric example are in tension. This is not an omission of the performance, so non-blocking; note. |
| E3, `scale-vectors` vs "als Vektoren" (path call 2 and level reading) | Unresolved | Leniency only; note. |
| Performance-header description, `plane-components` cap, steep caps, item 1 transfer, items 3 and 4 notation gaps (call 2 notes) | Unresolved | I accept the readers' reasons. Notes. |
| Call 1 gaps 1 to 5 | Unresolved | Minor. I accept them as notes. |
| Level notes | Unresolved | Accepted as notes. |
| Chat notation finding | Unresolved | Cosmetic; note. |
| English comparison | Nothing to resolve | Only the goal-3 image-description note is mine. |

None of these changes a pass/fail result or breaks M9.

## Remarks
- **note** · combination-weight · The rubric says the line (1,3,−2)+3(2,−1,5)=(7,0,13) "shows all three" and earns the full point. The task says value plus final vector alone is insufficient and asks for the derivation or check at the second component. The line shows neither the 3−c equation nor the arithmetic of the second component, so the rubric overstates what it shows.
- **note** · displacement-reverse · The zero-sum justification is accepted here, but the shared zero rule says a script without the start/displacement/end relation on the given data scores 0. This is a genuine clause conflict (0 vs 0.75 for the same script), but every reading stays at or below 9.75.
- **note** · scale-vectors · The task says "Gib die beiden Vielfachen als Vektoren an", but six assigned products earn full credit without writing the vectors. This is leniency only and causes no wrong pass.
- **note** · displacement-forward · The task expressly asks for the forward and the start calculations, but the rubric needs only two of three applications. A script with a bare forward vector, a sign-flip reverse and a computed start scores 11 without ever computing a displacement from two points.
- **note** · general · The report describes partialPoints 0.75 and ceiling 9.75 as the result of leaving a performance out entirely. Omitting a whole performance gives 9.0. The 9.75 is a tight bound only when exactly one piece of evidence is missing.
- **note** · plane-components · The part-1 cap needs only one of the two arrows. A script without the plane arrow still scores up to 11, and omitting only the rule judgement scores 11.5.
- **note** · dot-product-sum · A missing numeric value or unmarked addition drops an otherwise 2.5-point part to 0.75. Part 3 handles the same omission much more gently. The cap is consistent with the explicit task wording but steep.
- **note** · dot-product-unknown · The task says "Rechne auch t bis zum Zahlenwert aus", yet a bare check 5+3−2=6 earns full credit without solving the equation.
- **note** · task item 1 · Reading components as signed count changes between bins, and judging an earlier-to-later rule, is a transfer that no goal text or chat exercise in either mode rehearses. The task text states the convention. The component-reading performance depends on this transfer.
- **note** · Eine Linearkombination berechnen · Goal examples show only positive weights and 2D vectors. The bold p, q notation and the 3D difference 3p−2q are not introduced. The chat exercises covered a negative weight but no 3D combination.
- **note** · Ein Skalarprodukt berechnen · The goal examples and the linked practice are 2D only, with the unknown in the first slot, while the task uses 3D.
- **note** · Verschiebungsvektor zwischen zwei Punkten berechnen · The goal never states that the reverse displacement is the negative of the forward one. It also treats points as coordinate triples although goal 1 reads only arrows from the origin. Both are derivable from end minus start.
- **note** · Eine Linearkombination berechnen · The German image description for goal 3 prints the calculation line, while the English description names only the endpoint. This is not a mathematical divergence, but the image itself cannot be checked here.
- **note** · general · The level comparison rests wholly on inferred step-level benchmarks (no linked exam problems, no stand-alone exam item). The task is easier than the exam weight-finding problems and adds one transfer step. "Comparable" is acceptable for a first refresher but generous. The exam problems named could not be verified from the supplied material.
- **note** · general · With a pass mark of 10 of 12 and 0.5 per slip, five small slips fail the task. No time limit compensates, but the pass mark is stated openly.
- **note** · chat phase instruction (manual, goal "Komponenten eines Vektors lesen und schreiben") · Mastery was saved with the claim "in der Ebene und im Raum", but the learner never wrote a space arrow from a described move. Only a plane arrow was written and a space entry was read. The AutoPilot run did cover it.
- **note** · chat phase nextStep (manual) · The coach used Unicode ᵀ and ≠ outside TeX in turns 16 and 18. The harness recorded this as a finding, not a failure. It is outside the block and cosmetic.
- **note** · chat phase feedback · The one planned slip (z-component of 3p−2q) is terminal and propagates nowhere. The AutoPilot run had no slip. Follow-through grading was therefore not exercised in chat, although the scores that were given are correct.

Verdict: approved

