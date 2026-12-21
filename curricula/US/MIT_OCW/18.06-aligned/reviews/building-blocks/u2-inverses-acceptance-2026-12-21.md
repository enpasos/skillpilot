# Acceptance · Rechengesetze und inverse Matrizen

| | |
|---|---|
| Block | Rechengesetze und inverse Matrizen (`33f4fdbc-a4f6-5668-989f-385f57232e08`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:c1fc27dbebe413d6912636c7d1f828abab24e866ce600facec3de9593939dc66` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u2-inverses-path-2026-12-21.md` `sha256:ca9505dff750579a4462a583f222179dde5e428e9b60515f1fb1c0da8934f413`, `u2-inverses-level-2026-12-21.md` `sha256:2c9bd23a9e0856b9bc74b5f456aa6cc18c703ae826356eca6b3247db28808df7`, `u2-inverses-chat-manual.json` `sha256:cf9b7e36d240ae26fb108c541fb0d6310fc7472559c2962fd9bab77000d08b69`, `u2-inverses-chat-autopilot.json` `sha256:2c302fde6e28744e5a3768eec667ab2b4a88417bb74cc4bfe0af092be2849d9b` |

The reader’s answers follow unedited.

## Answer

# Review of block u2-inverses (Rechengesetze und inverse Matrizen) against M9

All hashes and receipt fingerprints match the current block content (`c1fc27db…`, material fingerprint `0af40a86…`). The evidence therefore refers to this content.

I recomputed the model solution independently and it holds in both editions:
- HG and GH, D = diag(1/3, 2), B = FDC and B = (5I₃ − FC)/2.
- Third pivot 5 − t and null vector (2, −1, 1).
- M⁻¹ = [[5,2,−2],[−2,−1,1],[2,2,−1]], checked on all three columns.
- The sign-slip example, M(−3, 2, −2) = (1, 0, 4), also checks out.

## 1. One idea

The big question is when the effect of a matrix can be undone, and the block answers it in three steps:
- Goal 1 supplies the tools: associativity, the identity, and non-commutativity.
- Goal 2 gives the criterion (a nonzero kernel vector excludes an inverse, and elimination decides the case), proved with goal 1's regrouping.
- Goal 3 gives the computation.

Items 2 and 3 of the closing task follow this arc closely. Item 1(b) is the weakest link to the question: its construction is a regrouping puzzle with CF = G, and (5I − FC)/2 uses no inverse at all. It still belongs to the block through goal 1, and both learner models solved it unaided. I judge the block coherent.

## 2. Both editions

I checked the following in both editions and found no differences:
- the goal texts and their numbers;
- the comics and goal images;
- the closing task;
- all 15 scoring steps, including caps and example totals;
- the three performances (partial points 0.75, 0.75 and 1; ceiling 11.75);
- the cards.

Call 3 lists no divergence, so none is open. The editions are equivalent.

## 3. Closing task

### Omitting each named performance

**`order-of-factors`**
- Counterexample script: it has HG and GH, an entrywise comparison giving s = 0, the formats, the bare claim "only s = 0", and B = (5I₃ − FC)/2 with both equations proved. It omits the C(BF) = (CB)F chain.
- Scoring: `order-products` and `order-condition` are jointly capped at 0.25, `order-construction` at 0.25, and `order-shapes` at 0.25 (formats only). `order-regroup` gives 1 and items 2–3 give 10. Total 11.75, as declared, below 12.
- Omitting the construction instead gives 0.25 + 0 + 0.25 = 0.5 for steps 1–4 and 0 for `order-regroup`, so 10.5, as the rubric states.
- The bare "für s≠0 verschieden, also kein B" and a single pair C, F are expressly excluded.

**`singular-by-elimination`**
- Counterexample script: pivot 5 − t, t = 5, and (2, −1, 1) verified by substitution, but no inference to "no inverse".
- Scoring: `invert-pivot`, `invert-condition` and `invert-null-vector` get 0.25 each, and `invert-reason` gets 0. Add 11 for the rest and the total is 11.75.
- With no elimination, or with a bare t = 5 plus the vector, I get 11.5 and 11.25.

**`gauss-jordan`**
- Counterexample script: [M|I], downward operations named, row 3 normalised, columns by back substitution, and the check with its explanation.
- Scoring: start 0.25, the capped group 1, check 0.5 and 10 elsewhere. Total 11.75.
- A bare correct inverse plus the check gives about 10.75. The method is expressly required in the task text.

All three declared ceilings are reachable and below 12. The stated ceilings are bounds from the listed steps. The `order-of-factors` text also names the proofs (`order-regroup`), which are not among its listed steps, so omitting that performance as a whole scores less than 11.75. That does not change any pass or fail outcome.

### Other correct methods

| Method | Score |
|---|---|
| B = (5I − FC)/2 | 15 |
| Row swap first in item 2 | 15, provided t = 4 is checked separately |
| Vector-first route (substitute x = 2z, y = −z, the third equation gives (5 − t)z = 0) | 14, because the pivot expression is requested explicitly |
| Any order of Gauss–Jordan operations | 15 |
| Normalising first | 15 |

### Small slips

| Slip | Score |
|---|---|
| D typo in `order-construction`, no cap | 14.5 |
| t − 3 instead of t − 4 in `invert-pivot`, rest followed through | 14.5 |
| Sign slip in the right half of `gauss-jordan-up` (the manual chat run) | 14.5 |
| The same slip with a false "check passed" claim | 14 |
| Copying slip in GH, top right | 14.5 (see the `order-products` remark) |

### Cliffs

- Proving only one of the two equations with "analog" scores 11.25 and fails.
- Omitting the exclusion, the inference from the vector, or the upward elimination fails by design.
- The true/false item (`invert-unique`) is unguarded: skipping it scores 14. I regard that as acceptable.

The criterion-2 numbers hold, including `criterion2.met = true`.

## 4. Level

The reader's verdict is "comparable".
- Items 2 and 3 are scaled-up templates of taught material and sit at or slightly below exam demand.
- Item 1(b) is a proof-and-construction problem above exam level. The estimated workload is 31–58 minutes for 15 points.
- There is no exam anchor for a numerical Gauss–Jordan inverse; the reader inferred it at step level.
- I could not and did not check the exam problems myself, and I rely on the reader's mapping.
- Both learner models solved 1(b) alone, so the demand is demanding but reachable.
- I accept "comparable, with 1(b) above".

## 5. Chat path

Both runs have all phases: entry, instruction, pause, resumption, assessment, feedback and next step.
- Backend state is preserved across the pause: the two mastered goals persist and the active goal is correct at resumption.
- The solution share in the task presentation is 0, and there is no judgement before hand-in.
- The mastery records follow learner work.

**Manual run**
- I graded the submission independently at 14.5/15, equal to the receipt. The planned slip is the (1,2) entry of M⁻¹, and the first-column check legitimately passes.
- The coach's feedback tip is wrong: it says M·(−2,−1,2) = (−4, 0, −8), but the middle entry is 1. The learner caught it and the coach corrected it. This does not affect the score.
- Goal 1 was marked mastered without the diagonal-commutation part of the goal text ever being taught or tested. The AutoPilot run did cover it, and the learner still handled it in the closing task.

**AutoPilot run**
- I graded the submission independently at 15/15, equal to the receipt.
- The visible breakdown reads 2 + 2 + 5 + 5, which adds up to 14 while 15 is stated. Item 1(b) should be 3.
- The coach had written the contradiction proof out in its explanation, then credited the learner with "selbst hergeleitet".
- The run has no planned slip, and neither run exercises an alternative method.

None of this breaks a phase or changes a grade. I record these as notes, not failures.

## 6. Fix items

No finding of the readings is labelled blocking or fix, and call 3 lists no divergence. None of the listed items or notes was resolved in the current content. The follow-up decision gives no reason of its own for leaving them. I assessed each independently:

- **Listed, call 2, performance ceilings:** not resolved. The stated ceilings are bounds from the listed steps. I accept the reader's reason, because no outcome changes.
- **Listed, call 2, `order-products` (GH slip):** not resolved. The rubric names the case explicitly, so I accept it, but it is generous.
- **Listed, call 2, `order-shapes` (bare "folgt HG = GH"):** not resolved. The text excludes unexplained assertions, so I accept it. The swing is 3.25 points.
- **Listed, call 2, `invert-null-vector` / `invert-reason` (family with arbitrary z):** not resolved. "Jede gleichwertige Begründung" covers it, so I accept it.
- **Listed, call 2, `gauss-jordan-down` (task-2 elimination credit):** not resolved. A script without Gauss–Jordan still reaches at most about 11.25, so I accept it.
- **Listed, level reading, wording "für jeden möglichen Wert":** not resolved. The result is the same for every admissible pair, so I accept it.
- **Listed, level reading, ordinal step references:** not resolved. I checked that the ordinals map consistently to the 15 steps, so I accept it.
- **Notes of the readings** (`order-regroup` cliff, check on the first column only, unmodelled associativity as a proof tool, untaught z = 1 scaling, card 3, workload, inferred comparator, source handling): not resolved. All are demands or wishes, and I accept them as notes.
- **Chat finding (Unicode ≠ in turn 1):** not resolved. It is cosmetic, so I accept it as a note.

Nothing is blocking.

## Remarks

- **note** · general · The stated ceiling 11.75 for `order-of-factors` is a bound from the listed steps. The performance text includes the proofs of both equations, yet `order-regroup` is not among its steps, so omitting the performance entirely scores 10.5 or less. The same single-component reading applies to the other two ceilings. No pass or fail outcome changes.
- **note** · order-regroup · One missing proof (for example "analog") costs 0.5 plus the cap on steps 1–4, so 15 falls to 11.25. This is a harsh cliff, but it follows from the stated performance and the proofs are not literally analogous.
- **note** · order-products · A copying slip in GH (s instead of 3s) can yield "equal for all s", a false final answer, yet the rubric gives 14.5. It is rubric-explicit and consistent with "small slips cost little". It strains the "not substantially simplified" clause, because the exclusion becomes vacuous.
- **note** · order-shapes · A bare assertion "folgt HG = GH" without a stated multiplication is not clearly covered, and the swing is 3.25 points through the cap. The text excludes unexplained assertions, so a careful grader reaches the intended result.
- **note** · invert-null-vector · A solution family such as x = z(2, −1, 1) with "z beliebig" and no nonzero choice is borderline between "family suffices" and "free variable alone does not suffice". "Jede gleichwertige Begründung" covers it.
- **note** · gauss-jordan-down · "Umformungen ganzer Zeilen" does not say whether the elimination on M in item 2 earns credit without operations on [M|I]. Even if credited, such a script stays below 12.
- **note** · invert-condition · The vector-first route scales a nonzero solution to z = 1, which no goal teaches. It scores 14, and the model route needs nothing untaught.
- **note** · gauss-jordan-check · Only the first column is checked, so slips in other columns survive. The manual run shows this, and it follows the task text.
- **note** · card 3 · The singular-matrix sentence on the back is derivable from goals 2 and 3 but is not stated in goal 3.
- **note** · goal "Entscheiden, ob eine quadratische Matrix invertierbar ist" · "n pivots ⇒ invertible" is asserted with the inverse's construction deferred to the next goal. That is acceptable at this level but relies on later material.
- **note** · task item 1(b) · Associativity as a proof tool and the construction B = F·D·C are never modelled on the path, and the level reader places 1(b) above exam level. Both learner models solved it, and practice links exist.
- **note** · task item 1(b) · The wording "für jeden möglichen Wert" suggests several admissible s, and "alle s" is unclear about whether C, F are fixed. The result is the same for every admissible pair.
- **note** · general · The scoring text uses ordinal "Schritt n" instead of ids. I checked the mapping and it is consistent, but it is fragile.
- **note** · general · The estimated workload of 31–58 minutes is high for one block. There is no time limit, and 5 of 15 points rest on the hard and unpredictable item 1(b).
- **note** · general · The level comparison for the numerical Gauss–Jordan inverse is an inferred step-level benchmark, and I did not verify the exam mapping myself.
- **note** · general · The two chat runs used different backend builds and course hashes. The block content hash and the grading fingerprints are identical, so the evidence applies to this block.
- **note** · chat phase instruction (manual) · Goal 1 was marked mastered without the diagonal-commutation part being taught or tested, although the AutoPilot run covered it and the learner handled it in the closing task.
- **note** · chat phase instruction (AutoPilot) · The coach wrote the contradiction proof out in its explanation, then credited the learner with "selbst hergeleitet". Independent proof is shown only in the closing task.
- **note** · chat phase feedback (manual) · The coach's tip states M·(−2,−1,2) = (−4, 0, −8) where the correct value is (−4, 1, −8). The learner caught it and the coach corrected it, and the score of 14.5 is right.
- **note** · chat phase feedback (AutoPilot) · The visible breakdown 2 + 2 + 5 + 5 sums to 14 while 15/15 is stated (item 1(b) should be 3). The receipt and score are correct.
- **note** · chat phase · Recorded harness finding: the coach used Unicode "≠" outside TeX in turn 1 of the manual run. It is cosmetic.
- **note** · chat phase · The planned slip appears only in the manual run, and no run exercises an alternative correct method. Card practice was rated "known" by the test program. The manual coach did not mention due cards at two goal offers.
- **note** · chat phase nextStep (AutoPilot) · After the closing task no next goal was auto-selected. The learner chose the area, and the backend then set a closing task of another block, which the coach started at once.

Verdict: approved

