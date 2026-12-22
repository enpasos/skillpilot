# Acceptance · Lineare Unabhängigkeit, Basis und Dimension

| | |
|---|---|
| Block | Lineare Unabhängigkeit, Basis und Dimension (`e96ffbb9-7d54-5276-b036-addc69c6d974`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:8d4e1bb5f2a39cb0ef0dbea311e507c7f246bb3379293116304546d9097c37ce` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u6-independence-path-2026-12-21.md` `sha256:91c84fb1124f4e6d29dfd697b5e0080c8b57c70fb3b1e1b7b6813bc715e610b6`, `u6-independence-level-2026-12-21.md` `sha256:a49caa337739eb82a4954a3686abbdd640d2ad3f4ec3c2c692764ceaef4b97c6`, `u6-independence-chat-manual.json` `sha256:20edec738a3b877424dffc52d0567755910da120cd069b2b055de0d1650469f9`, `u6-independence-chat-autopilot.json` `sha256:f286000efc9869f307b3b620b7fd47b024137f481baa0dbd0c3d308b1425bc3b` |

The reader’s answers follow unedited.

## Answer

# Review of block u6-independence ("Lineare Unabhängigkeit, Basis und Dimension")

I used only the supplied materials. Digests: the content hash, the prior-knowledge hash and the task and rubric revisions agree across both chat records, the path reading and the level reading. The two chat receipts carry the same fingerprint as the block material. All evidence therefore refers to the current content.

## 1. One idea
The block teaches one idea, independence → span and basis → dimension → a basis of C(A) from the original pivot columns, and it answers its big question. Each goal builds on the previous one, and each worked example matches a closing-task item type. I rechecked the arithmetic of all four goal examples and comics and found no error. I also rechecked the prior-knowledge examples used by the task and the model solution, and found no error there either.

- **Elimination:** the pivots 1, 3, k+3 and the relation 2u₁−u₂+u₃=0 hold.
- **Plane P:** x−y−z=0 holds, and u₃ gives −3−k.
- **Choice of w:** w=(3,1,0) gives third pivot −2=b−a. The excluded choice is a=b.
- **Test runs:** u₁±u₂ are (3,0,3) and (−1,−2,1).
- **Matrix B:** U has pivots in columns 1 and 4, and C(B) is x−y−z=0. The t-variant gives a new entry t+2, so rank 3 holds exactly for t≠−2.

Every step of the task is reachable from the goals and the listed prior knowledge. Three small bridges are supplied by prior goals rather than by the block's own goals:
- independent ⇔ unique settings;
- a spanning set stays spanning when a vector is added;
- equal basis sizes outside R^m.

## 2. Both editions
I compared goals, comics, examples, task, model solution, all 22 scoring steps (including the point arithmetic), the five performances and the cards. I found no content difference. Call 3 lists no divergence, so there is nothing to resolve.

## 3. Closing task
**Point arithmetic.** The groups are 3.5 + 4.0 + 4.25 + 8.25 = 20, with pass mark 17. All five ceilings are 20 − (lost steps) + partial points = 16.75. The 16.5 variant when the regular case is missing everywhere is also correct.

**Counterexamples per performance** (omit only the core, supply everything else):

| Performance | Counterexample script | Steps and total |
|---|---|---|
| `independence` | Bare k=−3, a guessed and checked relation (2,−1,1), the plane equation x−y−z=0 as geometric proof of the regular case, plus the four-vector, zero-vector and triple items | `independence-dependent` 0 (a guessed relation does not replace the derivation). Raw 0.75+0.25+0.25+0.25+0.5 = 2.0 is capped to 0.25. Then 0.25+4+4.25+8.25 = **16.75**. If the regular case is missing everywhere, `dimension-span` also drops and the total is 16.5. |
| `basis-properties` | Basis of P, w with a matrix check, two bases at k=−3, but no "independent but not spanning" distinction and no four-vector discussion | `basis-plane`, `basis-complete` and `basis-choose` give 0.75. `basis-outside` and `basis-properties` give 0. Total **16.75**. A bare witness without the distinction earns 0 in `basis-outside`. |
| `dimension-arguments` | Correct runs, independence via the second component, spanning via the half sum and half difference, but a pure definition proof with no dimension conclusion | `dimension-basis` 0; the other four steps give 1.0. Total **16.75**. |
| `column-basis-independent` | Choose (c₃,c₄), show c₁=c₃/2 and c₂=−c₃/2, state dim=2, write no independence and no basis conclusion | `colbasis-independent` 0.25, `colbasis-spanning` 3.5, others 1.25, so 5.0 in the group. Total **16.75**. |
| `column-basis-spanning` | Same pair, independence by the first two components, dim=2, no relations and no conclusion | `colbasis-spanning` 0.25, `colbasis-independent` 3.5. Total **16.75**. |

The declared ceilings are not overstated. The "bypass" of proving spanning plus dim 2 and then concluding "basis" is a valid dimension argument from goal 3, so it counts as full credit rather than as an omission.

**Other correct methods:**
- Substitution with c₃=1 and the matrix written down earns 3.5 in item 1.
- Any a≠b for w, and any admissible pair of test runs, earns full credit.
- (c₂,c₄) with pivots −1 and −5 earns 3.5+3.5.
- Independence plus rank 2, or spanning plus rank 2, each concluding "basis", earns the joint credit.
- A coefficient argument for independence of u₁±u₂ with a dimension conclusion earns 3.25 under the rubric text.

**Small slips:**
- A sign slip in t+2=0 costs 0.25 (the whole `colbasis-backward` step), which is what happened in the manual run.
- A pivot slip at w costs only 0.25 in `basis-complete`, and the follow-on `basis-outside` and `basis-properties` points survive.
- An arithmetic slip in (3,0,2) costs at most 0.5, not the 3.25 step.
- Ignoring the maintenance condition costs 0.25.

**Verdict on the numbers:** the criterion-2 report (met, no findings) holds on my recomputation.

## 4. Level
The level reading finds the task above the 18.06 exams on all four skills, with limited evidence for the dimension-shortcut skill. It estimates 57–76 minutes of work with no time limit. I cannot check exam point values against the source, so I rely on the reading for those. The level is comparable or above, which is acceptable. The workload is demanding but not unfair.

## 5. Chat path
**Manual mode:**
- **Entry and instruction:** the entry is a plain "continue", and the coach teaches without early verdicts.
- **Pause and resumption:** the pause is respected. Resumption returns to goal 3 with state intact (goals 1 and 2 true, goals 3 and 4 false).
- **Assessment:** the closing task is given with no help before hand-in. The learner made no messages before hand-in, and the coach evaluates once.
- **Score:** my independent score is 19.75. The planned t=2 slip costs exactly the 0.25 of `colbasis-backward`, and the other 19.5 points are earned. The receipt shows 19.75.
- **Feedback and next step:** the coach's feedback is correct. The next goal is the nullspace goal of "Die vier Unterräume", chosen by the learner in chat.

**AutoPilot mode:**
- The backend chooses every goal in the block, the coach continues, and the pause and resumption are correct.
- My independent score for the submission is 20, matching the receipt. At the block's end the learner picks an area and the backend picks the goal.

**Recorded finding:** the AutoPilot record flags coach Unicode math outside TeX in 8 turns. This is not a phase failure. It is a presentation inconsistency of the coach, and the manual run has none.

**Verdict on the chat:** both modes are complete and sound, with no failure.

## 6. Fix items
The follow-up leaves everything unchanged and gives no judgement or reason for declining. No item carries the labels blocking or fix, so no item is blocking by the fix-item rule. I judge the listed items on their merits.

| Item | Status | My assessment |
|---|---|---|
| Path, listed (E), `independence-dependent` and `independence-other`: component solving of u₃=αu₁+βu₂ with k from the plane equation, scored either ~19.75 or capped to 16.75 | Neither resolved in the content nor declined by the follow-up | Not blocking. The task expressly demands the column matrix and the free variable. A substitution with c₃=1 earns full credit. The two readers describe the careful grader differently, so a one-line rubric clarification is advisable. |
| Path, listed (E), `independence-four`: "four vectors in 3-space are always dependent" could be read as crediting a bare restatement | Neither | Not blocking. The effect is ≤0.25, and the task says "allein das Matrixformat". |
| Path, listed (E), `dimension-basis`: a two-equation coefficient argument against "ohne Gleichungssystem" | Neither | Not blocking. The rubric text ("ein kurzer Nachweis genügt", definition proof without dimension conclusion = 0) supports 3.25. It is a 3.25-point swing, so clarify. |
| Level, listed (E): same ambiguity as the first row | Neither | Not blocking, for the same reason. |
| Level, listed (F): "Antrieb 1" taken as column 1 | Neither | Not blocking. It is the only natural reading. |
| Path and level notes (see Remarks) | Unchanged | All non-blocking. |
| English comparison | None to resolve | Nothing to do. |
| Chat finding: notation | Unchanged | Note. |

Nothing is blocking.

## Remarks
- **note** · scoring steps `independence-dependent` / `independence-other` (shared cap) · The component-substitution route with k from the plane equation and no matrix or free variable is graded either ~19.75 or 16.75 depending on the reading. The task expressly demands both, so the strict reading is defensible, but the two readers described the careful grader differently; a clarifying sentence in the rubric would remove the swing.
- **note** · scoring step `independence-four` · The sentence that "four vectors in a three-dimensional space are always dependent" already expresses both facts could be read as crediting a bare restatement; effect ≤0.25.
- **note** · scoring step `dimension-basis` · A coefficient argument for the independence of u₁±u₂ with a dimension conclusion may be judged a forbidden "Gleichungssystem", which would drop an otherwise perfect script to 16.75; the rubric text supports full credit, but a clarification is advisable.
- **note** · task item 4, "Antrieb 1" · Drive j = column j is never stated; it is the only natural reading and the model solution uses it.
- **note** · scoring steps `independence-*` (shared cap) · Omitting one sentence about the regular case k≠−3 drops an otherwise perfect script to 16.5 and fails it; this is a declared, deliberate point distribution.
- **note** · scoring step `colbasis-independent` · Ignoring the maintenance condition and choosing columns 1 and 4 costs only 0.25, so the explicit instruction carries little weight.
- **note** · scoring step `colbasis-dimension` · Three requested results (dim C(B), geometric description, why fewer than two drives fail) share one 0.25 step.
- **note** · card "Welche Vektoren bilden eine Basis von C(A) …" · It mentions the reduced form R, which no listed prior goal develops; goal 4 itself says only "falls sie vorliegt", so no learner is blocked.
- **note** · goal "Entscheiden, ob Vektoren linear unabhängig sind" · The link "independent ⇔ unique coefficients" used by task item 1 is supplied only by the prior goals on classifying solutions and on invertibility.
- **note** · goals "Entscheiden, ob Vektoren einen Raum aufspannen …" and "Die Dimension eines Raums bestimmen" · The facts that a spanning set stays spanning when a vector is added, and that all bases have equal size outside R^m, are used but not proved; both follow from the definitions and the dimension rule.
- **note** · general, plane equation by inspection · Reading x−y−z=0 off the spanning vectors is used in the model solution but taught nowhere in this direction; it is optional, because the component comparison is taught.
- **note** · closing task, general · It never asks for dim Z or the empty basis, although goal 3 teaches them; each goal still has an indispensable performance.
- **note** · general, level · The workload (57–76 min, pass 17/20 with 16.75 ceilings) is demanding and the items echo taught examples with new numbers, but the level is comparable or above.
- **note** · chat, AutoPilot (coach turns 9–11, 13–14, 18–20) · The coach wrote math in Unicode outside TeX in 8 turns; this is a rendering and consistency flaw of the coach, not a phase failure, and it is unresolved.
- **note** · chat phases instruction and feedback, both modes · The learner model used determinants and the cross product, which belong to later topics, and the coach validated them without caution; elimination was also shown, so no step depends on them.
- **note** · chat phase nextStep, both modes · In manual mode the coach used "ein-dimensional" (nullspace of the 2×3 matrix) before its goal. In AutoPilot the coach said "Die allgemeine Lösung und der Rang" builds directly on basis and dimension, although that area precedes this block in course order; neither affects the walked path.
- **note** · general, chat evidence · The walkthrough ran in a headless Claude Code host (claude.ai not tested), and the cards were rated "known" by the program in the learner's place, so card presentation was not walked.

Verdict: approved

