# Acceptance · Woran die klassische Physik scheitert

| | |
|---|---|
| Block | Woran die klassische Physik scheitert (`10c78a0f-202a-516f-8b29-8e2b5a4d5b90`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:4a6a33a462cdfe6b7f6a31b472a90e250a28f169fe6f5bfad78012da0b7dceb6` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `classical-failure-path.md` `sha256:79bef0b41bab122d54fa16ad4729b2bbe40bed21eceb171716bfdd4e75e56024`, `classical-failure-level.md` `sha256:8f0886d586a24b6265455f1b3d9504d44f9c8be94144548ae76f2e067890e092`, `classical-failure-chat-manual.json` `sha256:f70fc8657ec83eb60a2c042d6d178447df087828692a470013975d4134295cb1`, `classical-failure-chat-autopilot.json` `sha256:6202f0e556204a787bce32f7ef917b3e6e3e626b4a88055296fb842c8e8cf52a` |

The reader’s answer follows unedited.

# Independent M9 review: "Where classical physics fails"

## 1. One idea

Yes. The block teaches one idea: the classical assumption that a mode can have any energy leads to an absurdity, and whole portions hf compared with k_BT remove it.

- **Goal 1** builds the classical law from the density of modes and equipartition. Both are secured prior knowledge.
- **Goal 2** needs only that law and "energy is the area under the curve".
- **Goal 3** needs the Boltzmann factor, counting the reservoir's ways, and photons and modes, all secured.

No step depends on the mean occupation, which comes in the next block. The last part of item 3 can be answered from the end of goal 3, plus "an exponential falls faster than any power grows" from the speed-distribution goal. I therefore accept that the path can be walked with secured knowledge.

## 2. Both editions

Both are correct and equivalent. Call 3 lists no divergence, so there is nothing to resolve.

I recomputed these by hand and they hold in both editions:
- the 1000 K table, both columns;
- the factors 8 and 27;
- the x values in goal 3;
- the three results of item 2.

Task wording, step criteria, points, pass mark, performances and cards match in my comparison.

## 3. Closing task

The task proves the three named performances, and the criterion-2 numbers hold. The ten steps add to 10 points.

**`classical-law`** (`equal-share`, `refute-a`)

| Script (everything else correct) | Score |
|---|---|
| Core omitted: "By equipartition every mode has k_BT", then the finished law | `equal-share` 0, `refute-a` 0.25: **7.75** |
| Bypass: "each mode is an oscillator, so k_BT", with no terms counted | **7.75** |
| Bypass: "two polarisations with k_BT/2 each" (a maintained wrong reason) | **7.75** |
| Different valid route: spring analogy, or a Boltzmann average of both field terms | **10** |
| Slip: c² instead of c³ in g(f) | **9.5**; the ratio in 1b is unaffected |

The ceiling of 7.75 is true and below the pass mark of 8.

**`classical-disaster`** (`growing-ranges`, `bright-room`)

| Script (everything else correct) | Score |
|---|---|
| Core omitted: factor 27 with no continuation; 1c correct | `growing-ranges` 0, `bright-room` 0.5: **7.75** |
| Recall only: "the classical energy is infinite", with no comparison | **7.75** |
| Different valid route: integrate both bands, then continue | **10** |
| Slip: ratio 25 instead of 27, carried on correctly | **9.5** |

The ceiling is true and below 8. The task expressly orders the comparison of ranges. An integral to infinity alone is discussed in section 6.

**`steps-against-kt`** (six steps, 4.75 points)

| Script (everything else correct) | Score |
|---|---|
| Core omitted: item 2 complete, both refutations, then only "the Boltzmann factor falls faster than the modes grow" | `frozen-modes` 0: **7.75** |
| Different valid route: counting the wall's ways, or a mean energy of about hf·e^(−x) | **10** |
| Slip: x = 48 in 2a, carried on correctly | `step-ratio` −0.25: **9.75** |
| Slip: wrong power of ten in the ratio | **9.5** |
| Item 2 left blank entirely | **8.5**, passes |

The ceiling is true and below 8. The words "exactly one photon" in 2a come from the task, so they cannot by themselves supply the missing explanation.

The blank-item-2 script passes without ever computing x. I do not count this as blocking: `frozen-modes` still demands the comparison of hf with k_BT and its consequence, so the performance is not left out entirely.

**Limits of the rubric.** None of these lets a script without a core pass:
- `frozen-modes` accepts "very unlikely" without a Boltzmann factor or a counting reason.
- `decay-beats-growth` sets the exponential only against the number of modes.
- `bright-room` accepts a rising curve as the ground for brightness.
- Goal 1's "where it agrees with measurement" is not asked.

## 4. Level

Comparable. I could not open the MIT papers, so this rests on the level reading. Its closest comparisons are 2004 Exam 3, Problems 3(b) and 4(b); 2004 Exam 4, Problem 1; 2013 Exam 2, Problems 2(c) and 3(b); and 2013 Final, Problems 2 and 3(d).

The task asks for a justification, a divergence argument and two refutations with a causal account. Its calculations are light and its transfer is modest. I see nothing that puts it below the level.

## 5. Chat path

Both modes are complete, and I find no phase that fails.

| Phase | AutoPilot off | AutoPilot on |
|---|---|---|
| Entry | Coach activates goal 1 on a plain request | Backend's goal is taken up |
| Instruction | All three goals saved after the learner's own work | Same |
| Pause and resumption | State kept; goal 3 comes next in a new session | Goal 3 still active; card first, then the goal |
| Assessment | Full task shown, no help or verdict before hand-in | Same |
| Feedback | 9.5 of 10 | 10 of 10 |
| Next step | Learner asks for a recommendation and accepts it | Learner picks the area, backend the goal |

**Grading.** My own scoring agrees with both results. In the first chat, only 2c is wrong (1404 K). The deduction of 0.5 is the most the slip rule allows, and it equals that step's value. In the second chat every step is met.

**Shortcomings in the dialogue:**
- In the first chat the coach called the computed Planck values "measured". The goal text says they are calculated. The conclusion drawn is still right.
- In the same chat the coach confirmed infinite energy at every temperature above zero before goal 2 opened. The learner had raised the divergence and still did the comparison of ranges alone.
- In the second chat goal 1 was saved on a hedged "presumably" about where the law agrees; the coach showed the values only afterwards.
- In neither chat does goal 3 compare one photon with the empty state, or show why the growing number of modes does not bring the catastrophe back. The second chat poses that question and never returns to it. The goal's stated ability was still checked.
- At the end of the first chat only one of three open goals was offered, as "the next". It passes over the block on photon numbers that goal 3 announces.
- The simulated learner answered goals 1 and 2 before any teaching and used results from the next block. These runs therefore show little about helping a learner who is stuck, or about the course's knowledge being enough.

**Recorded finding.** The only one is the Unicode notation in two turns of the second chat. I accept the decision to leave it: the formulas read correctly.

## 6. Fix items

No reading and no edition comparison has a blocking or fix item. The English comparison and the level reading have no listed item either. The path reading has three listed items.

| Listed item | Status |
|---|---|
| `growing-ranges`: integral to infinity without comparing the two bands | **Neither.** The wording is unchanged, and the general "equivalent methods" principle does not settle it. My reading is 0 points: the task orders the comparison and the step refuses points without it, so "integration counts" means integrating the bands. A grader could read it otherwise, but such a script does show unlimited energy, so this is not blocking. |
| `bright-room`: an argument from the number of visible modes | **Declined, accepted.** The rule on equivalent methods covers it. |
| `frozen-modes`: does "first photon" already show whole portions? | **Declined, accepted.** It does. |

## Remarks
- **note** · growing-ranges · "An integration counts as well" leaves open whether an integral to infinity without comparing the two given bands scores 0 or 2.25; I read it as 0, and the general equivalence principle cited in the follow-up does not settle it.
- **note** · bright-room · A rising curve shows that the visible range holds more than the infrared but not that it is bright enough to see; the model solution gives no magnitude, although a magnitude argument is covered as an equivalent method.
- **note** · frozen-modes · "First photon" is enough to show whole portions, but the step also accepts a bare "very unlikely" with neither a Boltzmann factor nor a counting reason.
- **note** · decay-beats-growth · The step and the model solution set the exponential only against the number of modes, not also against the growing photon energy, and the answer jumps from shrinking contributions to a finite total.
- **note** · task item 2 · A script with item 2 blank still passes with 8.5, so computing x for a concrete mode is not needed to pass, although the qualitative comparison in item 3 remains indispensable.
- **note** · Derive the classical prediction for the spectrum · The closing task does not ask where the classical law agrees with measurement, which is part of this goal.
- **note** · chat instruction (AutoPilot off, goal 1) · The coach presented values computed from Planck's law as measured values, although the goal text says they are calculated.
- **note** · chat instruction (AutoPilot off, before goal 2) · The coach confirmed infinite energy at every temperature above zero before goal 2 opened, which answers part of the later question in advance.
- **note** · chat instruction (AutoPilot on, goal 1) · Mastery was saved on a tentative "presumably" about where the law agrees, and the comparison values were shown only afterwards.
- **note** · chat instruction (goal 3, both modes) · The coach never had the learner compare the one-photon state with the empty one or explain why the growing number of modes does no harm; with AutoPilot on it posed that question and never closed it.
- **note** · chat next step (AutoPilot off) · The coach offered only one of three open goals as "the next", passing over the announced block on photon numbers without showing the alternatives, though the learner had asked for a recommendation.
- **note** · general · The simulated learner solved goals 1 and 2 before any teaching and used next-block results, so the chats are weak evidence about helping a stuck learner or about the course's knowledge being sufficient.
- **note** · general · The coach wrote a few formulas with Unicode signs instead of TeX in two turns with AutoPilot on; they read correctly and I accept leaving this.

Verdict: approved
