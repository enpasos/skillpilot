# Acceptance · Räume von Matrizen, Summen und Rang eins

| | |
|---|---|
| Block | Räume von Matrizen, Summen und Rang eins (`0913a6db-1ef8-5a3b-964c-cb8079928ab2`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:02134a66dacbf55d96004eb56176320f5e75cac1d45eea98a5b399f2262bc9b6` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u6b-matrix-spaces-path-2026-12-21.md` `sha256:cc99048af9060439eeabab3d777e527efdd90a8c2fac11867034c5e72d010c72`, `u6b-matrix-spaces-level-2026-12-21.md` `sha256:ea5541804746f77760e26c7da9e304880129c22916bf1b69b803620d01d7c4f7`, `u6b-matrix-spaces-chat-manual.json` `sha256:2f0ae9b87e5d878e5862fd38ef6987870e1a9fcc0d6e5cea461a0cdd506e1b3e`, `u6b-matrix-spaces-chat-autopilot.json` `sha256:3ea40956b2355723526c786203df6197da26bdd13fb69e538dac4cd7bededdc4` |

The reader’s answers follow unedited.

## Answer

# Review of block u6b "Räume von Matrizen, Summen und Rang eins" against M9

I found nothing that blocks approval. Every point below is a note.

## 1. One idea

The block teaches one idea: matrices are vectors, and their spaces are built from parts. The path runs from matrix spaces (goal 1) through intersection and sum (goal 2) to rank one as column times row (goal 3), and item 4 combines all three.

I re-solved every worked example, comic panel, special-solution list and rank claim in goals 1–3, and I found no mathematical error. Goals 1 and 2 stay inside the secured prior goals and the block's own goals. Goal 3 relies on the four subspaces and on columns times rows, both prior goals. Item 4 needs "a subspace of a line is {0} or the line", which prior dimension knowledge supplies. The model solution avoids it by computing the trace of sA directly.

Small bridges remain, and the path can be walked without them being fixed (see the path-gap remark):
- G needs a mixed weight, so the third column is d−c.
- The kernel equations Kx = u(vᵀx) are shown in detail only in the B example.
- The rank-one pair for "no subspace" is left to the learner.

## 2. Both editions

I spot-checked the German and English texts: matrices, comics, answers, prior goals, task, model solution, scoring splits and ceilings. Call 3 lists no divergence, and I found none. Nothing is open, and the editions are equivalent.

## 3. Closing task

**Step totals.** The steps add up to 12 (0.25 + 1.5 + 0.25 + 1.25 + 0.25 + 1.25 + 0.25 + 1.25 + 1 + 1.75 + 2.75 + 0.25). Each of the four ceilings is exactly 12 − (steps lost) + (partial points) = 9.75, below the pass mark of 10. The criterion-2 numbers hold, and no ceiling is overstated.

**Counterexamples per named performance:**

| Performance | Counterexample script | Maximum | Valid different solution | Small slip |
|---|---|---|---|---|
| `trace-zero-basis` (`matrix-basis`, `matrix-extend`) | Bare basis {E11−E22, E12, E21} with dim 3 and no spanning or independence argument; item 4 gives A = [p q; −3p −3q], the condition p ≠ 3q and the labelled example [1 0; −3 0], but no intersection or formula decision for all candidates. `matrix-basis` gets ≤0.25 for the dimension only. `matrix-extend` raw is 0.25 for the description plus 0.25 for the example, and the shared cap holds the pair at 0.5. | 9.25 + 0.5 = 9.75 | A = uvᵀ with vᵀu ≠ 0, or the trace test as the intersection: 12 | tr(sA) = s(p+3q) loses 0.25 in the intersection criterion, and the own-value follow-through keeps its points: 11.75 |
| `dimension-formula` (`sum-dimension`, `sum-diagonal`) | S+W = M by explicit decomposition, D∩W justified, D+W = M by "basis of W plus E11", and the relation never used in part 2. The shared cap allows 0.25, spent on D∩W. Using the relation in item 4 does not help. | 9.5 + 0.25 = 9.75 | Justified basis count that subtracts the shared directions once: 12 | 2+3−1 = 5 loses only the 0.25 result: 11.75 |
| `rank-one-factors` (`rank-backward`, `rank-spaces`) | t = −12 from row proportionality (0.25), no K = uvᵀ, four spaces by elimination as bare lists. The shared cap holds `rank-backward` and `rank-spaces` together at 0.5. | 9.25 + 0.5 = 9.75 | u = (2,−6), v = (1,−½,2): 12 | Sign slip in v costs 0.5 at `rank-backward`; own-factor spaces keep 1.75: 11.5 |
| `rank-two-split` (`rank-split`) | Rank 2 recognised and one justified summand (or a correct pair with no construction and no check): 0.5. | 9.25 + 0.5 = 9.75 | Row pair (1,0,1)ᵀ(1,3,2) + (0,1,1)ᵀ(2,1,−1): 12 | Sign error in a weight row with honest own composition: −0.5 at the source, 11.5 |

**Required methods.** The methods that are capped in the rubric are expressly required in the task text: the intersection and dimension formula, "mit der Beziehung", "ohne Elimination" and "aus den Faktoren". The caps therefore do not punish a convenient alternative. A script that uses a direct independence check in item 4 loses points because the task says "Verwende dazu den Schnitt…", not because the method is wrong.

## 4. Level

The level reading finds it comparable. Only Final Problem 8(c), first question, is linked. Final Problem 8(b) and the second question of 8(c) are closer comparators for goal 1. No exam item asks for intersection, sum or the dimension formula. No exam item asks for a rank-two split into outer products, or for the item 4 reverse construction. For those skills the level is inferred from their constituent skills. The workload is about 30 performances, estimated at 39–68 minutes, with no time limit. That is roughly quiz-length in time but more lettered parts, and I accept "comparable" with that qualification.

## 5. Chat path

**Manual mode.**
- Entry, three instruction cycles, pause, resumption, closing task, feedback and next step are all present. The state reads are consistent: goals 1 and 2 true at pause and resumption, receipt 11.75 at the end.
- I re-scored the hand-in independently and got 12 − 0.25 = 11.75. Item 3 N(K) basis (2,0,1) gives 2·2 − 0 + 4·1 = 8 ≠ 0 and costs only that 0.25 criterion. Every other part is correct, including the general decomposition and both outer-product sums.
- There was no verdict before hand-in, and the feedback after hand-in is accurate.

**AutoPilot mode.**
- The backend chose goals 1, 2, 3 and the closing task in turn. Pause, resumption and next step behaved correctly.
- I re-scored 12/12. The learner's confused sentence about (p,q) = (1,3) in item 4 is corrected within the same sentence, and the example was not required, so no deduction is right.

**Recorded findings.**
- The Unicode-outside-TeX finding appears in 1 turn (manual) and 6 turns (AutoPilot).
- The AutoPilot task coverage of 0.8 against 1.0 in manual means the coach dropped the slip and maintained-error paragraph when presenting the closing task.

Neither is a phase failure, but both are recorded as notes below. There are no failures in either walkthrough.

## 6. Fix items

- **Blocking and fix items:** none exist in the readings or in the English comparison. Call 3 reports "Divergences: None."
- **Listed `rank-split` wording** (construction clause versus "pair without check"): not changed in the content, and the follow-up agent gave no reason. I accept leaving it. The rubric's own sentence says a construction explaining every row or column contains the check, and the model solution does exactly that. The risk is a mis-grade from 12 to 9.75 by a careless grader, so I record it as a note.
- **Listed `rank-spaces` threshold** for "aus den Faktoren hergeleitet": not changed. I accept leaving it. The rubric names Kx = u(vᵀx) with u ≠ 0 and "Begründe" in the task asks for a stated reason. A derivation from the row factor of K is equivalent.
- **Listed "beide Kerne"** in task item 3: I accept leaving it. It reads as N(K) and N(Kᵀ), and both learners read it that way.
- **Level notes and reader notes:** left unchanged. None of them keeps the block from M9.

## Remarks

- **note** · `rank-split` · The construction clause ("jede Zeile oder jede Spalte … enthält die Probe") reads against "richtiges Paar ohne Probe verdient 0,5". A script that explains each column by weights but does not expand the products could be graded 0.5 and fail at 9.75. The rubric's own clause resolves it, but the wording invites the error.
- **note** · `rank-spaces` · The rubric does not state how little counts as "aus den Faktoren hergeleitet". A bare kernel equation or a row-multiple argument could trigger the 9.75 cap. A careful reading with "Begründe" and "gleichwertige Darstellung" is workable.
- **note** · task item 3 · "beide Kerne" does not name N(K) and N(Kᵀ), and the prior goals call both of them "Kern". Both chat learners read it correctly.
- **note** · general · The joint caps in `matrix-basis`/`matrix-extend`, `sum-dimension`/`sum-diagonal` and `rank-backward`/`rank-spaces` remove correct work elsewhere. The rigorous "W basis plus E11" route for D+W is denied under `sum-diagonal`. This follows the task's explicit method requirements and matches the declared ceilings.
- **note** · goal "Eine Matrix vom Rang eins als Spalte mal Zeile schreiben" (comic alt text) · It calls the planes "senkrecht" to the row and column, a word the practice note says comes later in the course, in both editions. The closing task does not need it.
- **note** · rubric steps `matrix-subspace`, `sum-split`, `rank-backward` · The accepted alternatives mention the trace map and minors, which are not taught. They are optional routes, and the model solution does not use them.
- **note** · performance `trace-zero-basis` · Its goal list names only goal 1, although the decision uses goal 2's dimension formula and K from goal 3. The diagnostic mapping is imprecise, though every goal still has an indispensable performance.
- **note** · goals 1–3, path gaps · S+W = M from dimension 4 alone, the mixed weight for G, the general proof of Kx = u(vᵀx) and the rank-one pair for "no subspace" are taught only in prose, in a single example or via prior goals. Each can be bridged by the learner.
- **note** · general (level) · No MIT exam item asks for intersection or sum, the dimension formula, the rank-two outer-product split or the item 4 construction. The match for those skills is inferred, and only Final Problem 8(c) first question is linked.
- **note** · general (level, workload) · About 30 performances in roughly 39–68 minutes is quiz-length in time with about three times a quiz's lettered parts. The task has no time limit, and each performance is small.
- **note** · `matrix-subspace`, `rank-not` · At 0.25 points each and not indispensable, a script can skip both and still pass. This is a point distribution choice.
- **note** · chat phase instruction (both modes) · The coach practised the closing task's own objects before the task: trace-zero W with its basis, S∩W with S+W and the decomposition, and the extension by one matrix. This weakens the closing task as independent evidence. K, G and the item 4 formula decision remain new.
- **note** · chat phase instruction, manual goal 1 · Mastery was saved without any practice of basis extension in a matrix space. That skill is secured by prior goals and was done correctly in item 4.
- **note** · chat phase assessment, AutoPilot · The closing task was presented with task coverage 0.8: the slip, follow-on and maintained-error paragraph is missing, whereas manual shows full coverage. The grading was fair, but the learner was not shown all the rules.
- **note** · chat phases feedback and instruction · The planned slip was run only in manual mode (a kernel basis vector with no downstream dependency), and AutoPilot had none. Credit for follow-on errors was never exercised in chat. The 0.25 deduction is correct.
- **note** · chat, cards · The test program auto-rated the opened cards "known" in the learner's place, and in manual mode 3 cards stayed due. The block's three cards therefore have no real learner evidence.
- **note** · chat notation · The coach wrote Unicode math outside TeX (∩ in 1 manual turn; ≠, ᵀ, subscripts, ∩, ∈ in 6 AutoPilot turns). It is readable, but not the course's TeX convention.

Verdict: approved

