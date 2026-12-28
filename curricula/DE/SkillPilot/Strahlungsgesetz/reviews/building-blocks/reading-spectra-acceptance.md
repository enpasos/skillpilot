# Acceptance · Was ein Spektrum zeigt

| | |
|---|---|
| Block | Was ein Spektrum zeigt (`c014ef0b-2ce4-5ac4-93ef-3d8acc97418a`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:7ab2be39ac3593f607d0c16c05ed06d24082704ba5345eaecff51b27dae695f0` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `reading-spectra-path.md` `sha256:2c138b552264f4ab0d90c6e3e50775cacc912648a6194b28e5254fa36ca7cf86`, `reading-spectra-level.md` `sha256:c18b3960c9bf82bf7e182d2b6e78407345f6369ef0001c0fccb9c95c58844123`, `reading-spectra-chat-manual.json` `sha256:4def722f47738be6c9f649ff744a68310f09ecd72b0a5d82791072e705c3fda1`, `reading-spectra-chat-autopilot.json` `sha256:6189761882140d5cd1985f41df655c8c3260159e4a30db4a1edf1b6092e9da05` |

The reader’s answer follows unedited.

I find nothing blocking. The notes below are real weaknesses, but none breaks one of the five M9 conditions. All arithmetic was checked by hand. I did not have the MIT papers, so the level judgement relies on the level reading.

## 1. One idea

Yes. The block teaches how to read a spectrum:

- The height is a density and the area is an energy.
- The curve depends only on the temperature.
- A small hole shows that curve.
- The height splits into modes × mean occupation × photon energy.

Each step uses only what is available at that point: the secured speed-distribution idea, school physics, and the second law, which goal 2 states itself. No step rests on a later goal. Goals 2 and 3 form a second thread beside the height-and-area question, but they explain why there is one curve worth reading.

## 2. Both editions

Both are correct and equivalent. I found no difference in numbers, conditions, scoring rules or cards, and call 3 lists no divergence.

The tabulated heights agree with Planck's law. The strip sum 513, the fraction 0.95¹⁰⁰ ≈ 0.0059, the mean occupation 0.30 and the step total of 12 are right.

## 3. Closing task

In each omission script, everything not mentioned is correct.

| Performance (ceiling) | Script without the core | Score | Different valid method | Small slip |
|---|---|---|---|---|
| `area-is-energy` (9.75) | 1a adds the four heights with no width, or gives a bare result. `strip-areas` 0, `density-not-energy` 0.5 | **9.75** | Mean height × 40 THz: 12 | Heights mis-added, then × 10: `strip-areas` 1.75, total 11.5 |
| `only-temperature` (9.75) | Open tube, or filter followed by "so they are equal" with no contradiction. `two-ovens` 0 | **9.75** | A body absorbing only the disputed band, tried in both ovens: 12 by the equivalence rule | Warmer and colder oven swapped once, flow argument right: `two-ovens` 1.75, total 11.5 |
| `black-hole` (9.75) | Bare 0.95¹⁰⁰ with no word on repeated loss, or "black because it emits only infrared". `hole-is-black` 0, `hole-glows` 0.5 | **9.75** | Logarithms plus one sentence on repeated loss: 12 | 0.06 instead of 0.006, explanation right: `hole-is-black` 1.75, total 11.5 |
| `three-factors` (9.75) | Product explained, stops at 3.0·10¹⁴ photons, then correct 3b and 3c. `named-factors` 0.75, `photons-per-mode` 0, `mean-not-share` 0.5, `changed-factor` 0.75 | **9.75** | Energy per mode ÷ photon energy: 12 | Power-of-ten slip gives 3.0, carried into 3c: `photons-per-mode` 1.75, others full, total 11.5 |

- The declared partial points (0.5, 0, 0.5 and 2) are true upper bounds. All ceilings lie below the pass mark of 10.
- No other item supplies a missing core. The 3b toy example does not get from a band energy to an occupation.
- The required methods (four strips, a thought experiment ending in a contradiction, a ten-mode example) are stated in the task itself.

## 4. Level

Comparable, as the level reading judges. The band-energy computation is the thinnest part. The justifications in 1b, 2 and 3b–c ask for more than the exams do, according to that reading.

## 5. Chat path

Both modes are complete and I find no phase failure.

| Phase | AutoPilot off | AutoPilot on |
|---|---|---|
| Entry | Goal 1 opened on a plain request to continue | Backend chose goal 1 |
| Instruction | Four goals saved, each after the learner's own correct work | Same |
| Pause | After goal 2, state kept | At goal 3, state kept |
| Resumption | New session, goal 3 | New session, goal 3 |
| Assessment | Full task shown; no hint or verdict before hand-in | Same |
| Feedback | My grade is 11.5; only `strip-areas` drops to 1.75 for the planned 503. The coach agrees | My grade is 12. The coach agrees |
| Next step | Learner took the coach's recommendation | Learner chose the area; the next goal followed |

The weaknesses in single turns are listed as notes. The only recorded finding in either run is Unicode notation outside TeX. It stays readable, and I accept it for this block.

## 6. Listed and fix items

The readings contain no blocking or fix items, and the English comparison contains no item at all. The six listed items are all unchanged in the content and were declined. I accept each decline:

| Listed item | Status | Why I accept it |
|---|---|---|
| `strip-areas`: width named but not used | Declined, accepted | The zero rule for ignoring the width takes precedence over partial credit |
| `two-ovens`: second law not named | Declined, accepted | Spontaneous warming at equal temperature is the second-law contradiction |
| `hole-is-black`: how explicit the sentence must be | Declined, accepted | The step names the idea required |
| `hole-glows`: two reasons in one quarter point | Declined, accepted | At most 0.25, no core affected |
| `changed-factor`: "independent of temperature" as a reason | Declined, accepted | At most 0.5, no core affected |
| `two-ovens` (level reading): small-body variant | Declined, accepted | The equivalence rule covers it |

## Remarks
- **note** · general · Goals 2 and 3 do not answer the big question about height and area, so the block carries a second thread that the question does not announce.
- **note** · general · A script with all four cores can omit 1b, the rejection in 2c, 3b and 3c and still pass with exactly 10 points, although these test parts of the goals.
- **note** · general · The closing items stay very close to the lesson, and the coach practised near copies of 2c, 3b and 3c shortly before the task in at least one run.
- **note** · general · The follow-up's blanket reason (equivalent methods, slip cap, follow-through) does not by itself settle the step-wording questions; my acceptance rests on the wording of each step.
- **note** · strip-areas · The heights are given already read off and the four strips are prescribed, so the closing task never shows that the learner can read a spectral curve.
- **note** · strip-areas · For a script that names the 10 THz width but only adds the heights, the 9.75 ceiling holds only if the grader applies the zero rule rather than the slip rule.
- **note** · two-ovens · The step does not say whether the second law must be named; spontaneous warming and cooling at equal temperature is enough on a careful reading.
- **note** · two-ovens · A valid variant with a band-selective body does not match the wording "this contradiction" (one oven warming, the other cooling) and depends on the grader applying the equivalence rule.
- **note** · hole-is-black · How explicit the sentence on repeated losses beside the calculation must be is left to the grader.
- **note** · hole-is-black · The 2.25 points are all or nothing, so a correct mechanism with 0.95¹⁰⁰ left unevaluated ends at 9.75 and fails.
- **note** · hole-glows · It is open whether "black concerns only light from elsewhere" earns the second quarter point without "the glow is the oven's own".
- **note** · changed-factor · It is open whether "neither depends on temperature" is a sufficient reason for the unchanged mode number and photon energy.
- **note** · chat instruction (AutoPilot off) · Goal 1 was saved although the learner took every height from a table and never read one off a curve; I do not block, because reading a value from an axis is school knowledge.
- **note** · chat instruction (AutoPilot on) · In the text plot every star sits one column to the right of its axis tick, so the learner had to assume which frequency was meant.
- **note** · chat instruction (AutoPilot on) · The coach confirmed that the 130 µJ estimate was rather too high, but with the rounded readings it lies below the real 1000 K curve, which gives about 138 µJ; mastery did not rest on this aside.
- **note** · chat instruction (AutoPilot on) · Goal 3 was saved after one first answer with no new case, and the coach stated the black-but-glowing distinction instead of asking for it.
- **note** · chat instruction (AutoPilot off) · The coach never introduced mode density, the per-bandwidth product or E = hf (the AutoPilot-on run introduced only the mode density of these), although the block's card asks for the product with mode density.
- **note** · chat resumption (AutoPilot off) · The coach activated goal 3 without offering the choice between two open goals; it was the goal announced before the pause.
- **note** · chat assessment · Neither submission used a different method or produced a follow-on error, so those grading rules were not exercised in chat.
- **note** · chat feedback (AutoPilot on) · The 2b answer says "practically no visible light" at room temperature without naming infrared; I count it as equivalent, so 12 points is right.
- **note** · general · Both chats record that the coach wrote some mathematics in Unicode instead of TeX; no meaning was lost.

Verdict: approved
