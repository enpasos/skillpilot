# Acceptance · Das ganze Gesetz

| | |
|---|---|
| Block | Das ganze Gesetz (`23871615-35b1-5e18-b4b3-301e35f1f788`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:05822c91f685b4ba8393eeb95187743a7e9785621f2e464d8ca87b8d4de29b45` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `part-2-exam-path.md` `sha256:1f988c927895679268c4015cbe0d5891d3a0d476d61dcf341065ca4868d06a82`, `part-2-exam-level.md` `sha256:5443e5761020032876d3234ef2a2322040279912e7f7f8d188157b3b83676ed8`, `part-2-exam-chat-manual.json` `sha256:a07eee298ce4fe0da902bf04f7380fe711306087ab1d5eb801fffdc0a779ee36`, `part-2-exam-chat-autopilot.json` `sha256:7a1abb25559b3e03ff32448d5137026b572413eb3b69ec8a11aed53007c1d153` |

The reader’s answer follows unedited.

# Independent M9 review: "The whole law" (part-2-exam)

I found nothing blocking. The notes below are real weaknesses, but none lets a script without an indispensable performance pass, breaks a chat phase or separates the two editions.

## 1. One idea

Yes. The idea is that Planck's law is a three-factor structure you can rebuild when an assumption changes and check when someone else has built it.

- **Path.** Goal 1 answers the big question directly, with a change table, a full flat-world derivation, sound and dispersion. Goal 2 adds four checks and the difference between refuting and proving.
- **Use.** Task item 1 tests goal 1 and item 3 tests goal 2. Item 2 is cumulative material, which is reasonable for a part exam.
- **Knowledge.** No step relies on a topic reserved for a later goal. The closing-task-only goals are not needed to teach either goal.

The link between the two goals is thin. Goal 2 states its reference values for light in three dimensions without saying so. The dispersive example stops at Δr, and a finite set of modes at high temperature is never practised. Both can be inferred from secured knowledge.

## 2. Both editions

Both are correct and equivalent in what matters. Call 3 lists no divergence, so none needs resolving. My spot checks of the changed `repair` step, the model solution, the task text and the conditions in goals 1 and 2 agree.

I recomputed the task by hand:

| Item | Result |
|---|---|
| 1a | density of modes π/β |
| 1b | x = 4.80, n̄ = 0.00829, 5.75·10⁻⁷ J/m² |
| 1c | factor 4, against 16 for light |
| 2 | 2.72 K and about 2990 K |
| 3c | 1/(1−q) = 10.9, 1.62 and 1.0017 |

All agree with the model solution within rounding.

## 3. Closing task

The points add to 20 and the pass mark is 17. The declared ceilings of 16.75 hold.

### `rebuild` (core: own counting, `layer-law`)

**Counterexample.** The script puts c = λf = √(βf) into the flat-world density 2πf/c², gets 2π/β without counting, and is otherwise correct.

| Step | Points |
|---|---|
| `layer-law` | 0 |
| `layer-factors` | 1 |
| `layer-energy` (own density) | 1 |
| `layer-scaling` | 1.75 |
| `layer-hot` | 1.25 |
| `background-temperature` | 0.5 |
| `background-stretch` | 2 |
| `check-units`, `test-limits`, `repair`, `choose-measurement` | 9.25 |
| **Total** | **16.75, fail** |

If a grader also withholds `layer-factors`, the total is 15.75.

- **Other method.** Counting a quarter disc in wave-number space and then differentiating earns 20.
- **Slip.** A correct count with a factor-2 slip in the derivative loses 0.5 in `layer-law`. Follow-through is kept, giving 19.5.

### `examine` (core: limits of (6), `test-limits`)

**Counterexample.** The script checks units and only says that (6) differs from Planck's law by 8/(1−q), taking no limit. It answers 3c fully. It gets `check-units` 0.5, `test-limits` 0, `choose-measurement` 2.25 and 14 elsewhere: **16.75, fail**.

- **Other method.** Evaluating that ratio at both ends (8/x and 8) is a real limit examination and earns full points.
- **Slip.** Losing the square on k_BT at low frequency, while still rejecting the power of f, loses 0.5: 19.5.

### `correct` (core: normalization, `repair`)

**Counterexample.** The script repairs the eighth, quotes Planck's law from memory and never normalizes. It answers 3c with the ratio. It gets `repair` 0 and 16.75 elsewhere: **16.75, fail**.

- **Other method.** n̄ = Σn·qⁿ / Σqⁿ, or summing the "at least k" probabilities qᵏ, earns 3.25.
- **Slip.** A copying slip in the final law loses 0.25 to 0.5: 19.5 to 19.75.
- **Partial work.** Normalizing but missing the eighth gives about 19 (18.75 if the wrong final law also costs 0.25). That passes, rightly, because the performance is not omitted.

### Required methods and overstatement

- "Count the modes yourself" is enforced.
- "Without an integral" in 1c is not addressed by `layer-scaling`.
- The proof in 2b can be shortened to the occupation alone.
- `rebuild` lists two background steps that involve no counting. Its partial points treat them as earnable without the core, so the ceiling is not inflated.

## 4. Level

Comparable. I cannot open the exams, so this rests on the level reading together with my own reading of the task.

- The chain from counting to law to temperature dependence has direct counterparts (2004 Exam 4, Problem 1; 2013 Final, Problem 3).
- The stretching proof, the error analysis and the choice of measurement demand justification beyond routine. Their benchmarks are inferred.

## 5. Chat path

Both modes are complete and I found no failure.

| Phase | AutoPilot off | AutoPilot on |
|---|---|---|
| Entry | Goal 1 activated on a plain "continue" | Goal 1 chosen by the backend |
| Instruction | Water waves (g ∝ f³, T⁵) correct; faulty n ≥ 1 derivation correctly diagnosed and repaired | Line world (T²) and capillary waves (T^{7/3}) correct; three checking cases correct |
| Mastery | Saved only after learner work | Saved only after learner work |
| Pause and resumption | Resumed at goal 2, nothing lost | Resumed at goal 2, nothing lost |
| Assessment | Full task, no help or verdict before hand-in | Same |
| Feedback | 19.5 | 20 |
| Next step | Learner asked for a recommendation; area and goal set | Learner delegated the area; goal set |

I scored both submissions independently.

- **AutoPilot off:** 19.5 is right. The only error is the power of ten in the last line of 1b, costing 0.5 in `layer-energy`. Every other step is full.
- **AutoPilot on:** 20 is right. The different argument in 1c (counting modes in matching bands) is validly credited.

The remaining weaknesses are in the remarks.

## 6. Fix items

| Item | Status |
|---|---|
| Path, blocking: `repair` rejected placing the eighth in (3) | **Resolved** in both languages |
| Level, blocking: "only carried on" earned no point | **Resolved** in both languages |
| Path, listed: 3c could count as the large-frequency check | **Declined, accepted.** A comparison at one frequency takes no limit, and the step excludes a mere comparison with Planck's law. |
| Path, listed: count without the quarter | **Declined, accepted.** It is a counting error rather than a calculation slip, and no script without a count passes. A grader spread remains. |
| Path, listed: checks hold only for light in space | **Declined, accepted** on the reader's ground that 8π and c show the setting. The follow-up's grading-principle reason does not bear on a lesson text. |
| Level, listed: zero-point energy not mentioned in the task | **Declined, accepted.** The course secures the convention, and 1c makes sense only with it. |
| Level, listed: scope of "not even for the other factors" | **Declined, accepted.** A script without a count fails under either reading. |
| English comparison | No divergences, nothing to resolve |
| Chat finding: notation outside TeX (AutoPilot on) | **Declined, accepted.** The formulas remain readable. |

## Remarks

- **note** · Check a radiation law and find the error in its derivation · The four checks use the values for light in three dimensions without saying so, so the correct flat-world law of goal 1 would fail them as worded and the two goals are not connected.
- **note** · Transfer the derivation to other waves and other spaces · The dispersive example stops at Δr, and a finite number of modes at high temperature (needed in task item 1d) is never practised.
- **note** · task item 3 · Scaling, which goal 2 names as one of its checks, is never required as a check on a given formula.
- **note** · task item 1a · The task does not say that zero-point energy is left out, although the course's convention and item 1c make this inferable.
- **note** · layer-law · For a count that drops the factor one quarter, one grader may deduct 0.5 (total 19.5) and another the whole step (total 16.75, fail).
- **note** · layer-law · It is unclear whether "not even for the other factors" also removes `layer-factors`, although a script without a count fails either way.
- **note** · test-limits · A careless grader could count the 200 THz comparison in 3c as the large-frequency examination and give 2 points to a script with no limit check in 3a.
- **note** · layer-scaling · The task forbids an integral in 1c, but the step does not say how to score a correct justification that uses one.
- **note** · background-stretch · Full points need only the occupation, not that the density of modes and the photon energy keep their form, although the requested proof needs this.
- **note** · repair · The model solution's "the other steps only carry the errors on" is too broad, since step (1) is simply correct and so is (2) when the error is placed in (3).
- **note** · repair · It is unclear whether a final law still containing the factor from the missed eighth also costs the 0.25 for a missing law.
- **note** · general · The `rebuild` performance lists `background-temperature` and `background-stretch`, which involve no mode counting, though the ceiling is still correct.
- **note** · chat entry (AutoPilot off) · The coach activated one of two offered goals without telling the learner there was a choice.
- **note** · chat instruction (AutoPilot off) · The coach's first task repeated the goal card's worked example, and the second reused the card's r and Δr for water waves, so the mastery evidence for goal 1 is weaker than it looks.
- **note** · chat instruction (AutoPilot on) · "Dein Fehler war ein reiner Zahlenfaktor" reads as if the learner had made the error that was in the given derivation.
- **note** · chat instruction (AutoPilot on) · Several formulas were written as plain text with Unicode signs or carets instead of TeX.
- **note** · chat assessment · The walkthroughs used only near-perfect scripts with one end-of-chain slip, so follow-through after an early error and feedback on a failing script were not exercised.
- **note** · chat next step (both modes) · The introduction to Part I presents deriving the Boltzmann factor and applying it to a gas as still ahead, although this learner has already mastered those goals.

Verdict: approved
