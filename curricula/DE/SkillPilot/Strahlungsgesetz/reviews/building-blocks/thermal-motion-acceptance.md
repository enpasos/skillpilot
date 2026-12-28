# Acceptance · Was Wärme bewegt

| | |
|---|---|
| Block | Was Wärme bewegt (`017dd9b9-b2d6-5e0f-8bba-41c6e95fe8b2`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:e57d4233ad58eb896a45a7798a11145c498311d7ca8effb6f9e65458083d8bc5` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `thermal-motion-path.md` `sha256:f25629cc5d628c6892ecf274f23e6fb817389f3fe2a1ba0a914816d330a3f371`, `thermal-motion-level.md` `sha256:62369c318b38289de46fdef1f88cb7e2e356948cea6d9ec1b2ec9b1ef27f6011`, `thermal-motion-chat-manual.json` `sha256:d09546603a5e64860843d0b7c04cb6d641a99de05d2c9eda41c7d5627e4c96ba`, `thermal-motion-chat-autopilot.json` `sha256:00e08bc3abc53927f516dde390e2b6332d33f64402fa403a1b60aa3eeec36ef1` |

The reader’s answer follows unedited.

# Independent M9 review: "Was Wärme bewegt / What heat sets in motion"

## 1. One idea

Yes. The block teaches one idea. The Boltzmann factor of a quadratic energy term is a Gaussian, its variance grows with T, and the term therefore carries k_BT/2 on average. Goal 1 does this concretely for v_x. Goal 2 generalizes it to other variables, states the conditions and counts terms. This answers the big question, and the closing task applies it.

At each step the needed knowledge is available:

- Equal intervals counting as equal numbers of states is secured by the gas-column goal.
- β = 1/(k_BT) is secured by the force-balance goal.
- The Gaussian density, its prefactor and the 68 % rule are school statistics. I accept them as baseline for an advanced Gymnasium course, and the goal text states each fact.
- The light-wave passage is only a preview and supports no earlier step.

## 2. Both editions

They are correct and equivalent. I compared goals, task, model solution, steps, performances and cards, and checked the numbers by hand (about 300 K, 1200 K, 433 m/s, 0.22, 286 K, 0.28 J). Call 3 lists no divergence, and I found none.

## 3. Closing task

The points add to 10 and the pass mark is 8. The declared partial points (1.75, 0.5, 1.0) and ceilings (7.75 each) are correct.

**Scripts that omit a core**

| Performance | Script | Steps earned | Total |
|---|---|---|---|
| `width-is-temperature` | Quotes σ² = k_BT/m and the density, or takes the width from equipartition. Everything else is right. | `gauss-reason` 0. `full-density`, `gas-temperature`, `hotter-gas`, `zero-mean`, `double-mass` 0.25 each, `three-directions` 0.5. All other steps 6.0. | **7.75**, fails |
| `half-kt-derived` | Quotes k_BT/2, or writes the φ factor and jumps to the result. Gets 286 K. | `mirror-idea` 0, `mirror-temperature` 0.5, all other steps 7.25. | **7.75**, fails |
| `count-quadratic` | Counts six terms (0.41 J), or writes a bare 2k_BT. | `count-terms` 0, `heating-energy` 0.25, `same-energy` 0.25, `not-quadratic` 0.5, all other steps 6.75. | **7.75**, fails |

Transfer from other items does not open a bypass:

- The 1a derivation concerns v_x, not the mirror's φ.
- A quoted result from 2a does not satisfy `gauss-reason`.
- A script that really carries the Gaussian argument from one variable to the other, starting from that variable's Boltzmann factor, has done the core.

**Valid different solutions**

| Performance | Method | Score |
|---|---|---|
| `width-is-temperature` | Width from the inflection points of the v_x factor (`gauss-reason`) | 10 |
| `half-kt-derived` | Integration by parts, or differentiating the logarithm of the integral over the factor (`mirror-idea`) | 10 |
| `count-quadratic` | Two independent oscillators, each carrying k_BT (`count-terms`) | 10 |

**Small slips with consequential errors**

| Performance | Slip | Effect | Total |
|---|---|---|---|
| `width-is-temperature` | σ² = k_BT/(2m) | `gauss-reason` 1.75. 600 K and 2400 K keep full points in `gas-temperature` and `hotter-gas`. | 9.5 |
| `half-kt-derived` | Mean energy evaluated as k_BT | `mirror-idea` 1.75. 143 K keeps full points in `mirror-temperature`. | 9.5 |
| `count-quadratic` | Four terms, but 4 · ½ evaluated as 4 | `count-terms` 1.75. 0.55 J keeps full points in `heating-energy`. | 9.5 |

**Two limits of the evidence**

- **Temperature determination is weakly protected.** Leaving out `gas-temperature` and `hotter-gas` still gives 9.5. Leaving out `mirror-temperature` as well gives 9.0. I hold this as a note, not a block. The relation between width and temperature is itself proved in `gauss-reason`, and `three-directions` still requires reading the width from the data. Only the inversion and insertion of numbers is missing.
- **The equal-states premise is never demanded.** The task tests only the "quadratic" condition.

## 4. Level

Comparable, and above for some skills. I cannot open the exams, so this rests on the level reading, whose item mapping and judgement I find plausible. The derivations in 1a and 2a are asked more explicitly than in the mapped exam items, but they are near transfer from the goal texts.

## 5. Chat path

Both modes are complete. I found no lost state, no skipped skill before mastery was saved, and no verdict before hand-in.

**AutoPilot off**

| Phase | Turns | What I verified |
|---|---|---|
| Entry | 0 | The single prepared goal is activated. The opener gives away the curve shape it then asks about. |
| Instruction | 1–2, 6–8 | The helium check (about 600 K) is correct. Mastery for both goals follows the learner's own work. The speed counterexample is a sound probe. |
| Pause | 3 | Progress is kept. |
| Resumption | 4–5 | A new session offers the due card and the next goal, and the learner chooses. |
| Cards and presentation | 9–10 | Both cards are stored, and the task is presented faithfully. |
| Assessment and feedback | 11 | My own score is 9.5. All steps are full except `mirror-temperature` (268 K). The rule caps a slip at 0.5 and this step names no partial credit, so 0 of 0.5 is right. The extra 3k_BT in 3c is correct. |
| Next step | 12–14 | The learner chooses area and goal. The coach's stated reason for its recommendation is false. |

**AutoPilot on**

| Phase | Turns | What I verified |
|---|---|---|
| Entry | 0 | The backend chooses, and the opening question is open. |
| Instruction | 1–2, 5–7 | The argon check (about 599 K) and the spring energies are correct. Mastery is justified. |
| Pause and resumption | 3–4 | The goal is preserved. The resumption message does not name it, but turn 5 does. |
| Cards and presentation | 8–9 | The task is presented faithfully. |
| Assessment and feedback | 10 | My own score is 10 of 10, matching the coach. |
| Next step | 11 | The coach chooses the area as the learner allowed, the backend chooses the goal, and due cards come first. |

The one recorded finding is Unicode notation in two manual coach turns. No meaning was lost, and I accept the decision to leave it.

## 6. Fix items

| Source | Blocking or fix items | Listed items |
|---|---|---|
| Path reading, call 1 | No blocking gap | None |
| Path reading, call 2 | None (notes only) | None |
| Path reading, call 3 | No divergence | None |
| Level reading | None | One (E), on task item 1c |
| Chat walkthroughs | No failures | None |

The listed item is that "the temperature from a)" is not repeated for the relative-frequency question in 1c. The content is unchanged and the item was declined. I accept this: the opening phrase reasonably covers both questions, and at most 0.25 points in `three-directions` are at stake.

## Remarks

- **note** · step `gas-temperature` · A script can omit `gas-temperature` and `hotter-gas` (9.5), and also `mirror-temperature` (9.0), and still pass, although goal 1 is named after finding the temperature; the relation itself stays protected by `gauss-reason` and reading the width by `three-directions`.
- **note** · step `gauss-reason` · Neither `gauss-reason` nor `mirror-idea` asks for the premise that equally narrow intervals hold equally many states, and no task item tests it, so a learner can pass without showing why the argument works for v_x but not for the speed.
- **note** · general · The derivations in 1a and 2a closely repeat those in the goal texts, so the closing task shows limited transfer there.
- **note** · task item 1c · The level reading's listed item (temperature not repeated for the relative frequency) is unchanged, and I accept the decision to decline it.
- **note** · chat phase entry (AutoPilot off) · The coach stated that the values form a bell curve around zero and then asked which curve results, so the learner's first answer is weak evidence; at the start of the second goal (turn 5) it likewise supplied the step from variance to mean square.
- **note** · chat phase instruction (both modes) · Neither conversation has the learner state or practise the normalized density that task item 1a demands, which therefore rests on the goal card alone.
- **note** · chat phase instruction (AutoPilot on) · The practice question in turn 1 is a near twin of task item 1a (same gas, same structure, other width), which weakens 1a as independent evidence in that run.
- **note** · chat phase resumption (AutoPilot on) · The first reply after the pause starts card practice without naming the goal or saying where the learner stopped.
- **note** · chat phase next step (AutoPilot off) · The coach said "Zwei Zustände im Vergleich" is the next area after the finished block, although it is an earlier area of Part I; the choice still leads to an open goal.
- **note** · general · Both simulated learners answered every instruction question correctly, and the only planned slip sits in a final step, so correction during teaching, follow-through grading and alternative methods in assessment were not exercised in chat.
- **note** · chat phase instruction (AutoPilot off) · The recorded Unicode-notation finding stands; no meaning was lost and I accept leaving it.
- **note** · general · The first-round chat runs that were repeated are not shown, so I cannot verify that they failed only because the test program did not recognize the task.

Verdict: approved
