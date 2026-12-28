# Acceptance · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`ac6db76c-2192-58c5-ba0b-fef096e0cb8a`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:9b86f34835c50b93adbc3783c57f27ff7dbe71af77185463f921a77129a88bf8` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `part-1-exam-path.md` `sha256:9f80cdfdf75670f4680de2988f7449b2dac83aed33b565ef1a3f867fe5f4cc02`, `part-1-exam-level.md` `sha256:c2bbed00bad7f7d7602619e2f198457d964890291228abe432778a250d1c13b6`, `part-1-exam-chat-manual.json` `sha256:9e706d546398b3bbbabf7a6a552d7971da6cd66f4a27702a72c75c9ab518b0ef`, `part-1-exam-chat-autopilot.json` `sha256:f98e234c056449b249fac730a7716ce7323211c80b58da9d28982303b0b2f89d` |

The reader’s answer follows unedited.

# Review: building block "Teil I verbinden" (part-1-exam)

I find nothing blocking. The notes below are real weaknesses, but none lets a script pass without a core performance, breaks an edition or fails a chat phase.

## 1. One idea

Yes. The block teaches one idea: a distribution is the number of states belonging to a value times the Boltzmann factor of each.

- **Path:** The big question exposes the tempting inference from "v_x = 0 is most frequent" to "many particles are at rest". Goal 1 answers it, goal 2 locates the peak, and goal 3 moves the curve with temperature.
- **Availability at each step:** Each teaching step uses only the listed prior knowledge, school mathematics and earlier goals. Entropy and equipartition support no learning goal.
- **One loose end:** Goal 2 asserts that the root of the mean of v² lies above the other two speeds, with nothing in the block to support it. No later step uses it.
- **Independent use:** The closing task moves to a ring in position space with an energy linear in r. This can be reached from goal 1's instruction to count again, the gas-column goal and the goal 3 principle of keeping the decisive ratio fixed.
- **Connecting role:** Items 3 and 4 add earlier Part I ideas. That suits a connecting block.

## 2. Both editions

They are correct and equivalent. Call 3 lists no divergence, so none needs resolving. My own checks of the goal texts, task, model solution, scoring and cards agree. The values I recomputed by hand also hold: band ratios 2.0 and 0.27, 422 m/s, 43 %, 0.30 mm, 26 %, 1.48, about 4000 atoms, 233 K, and the three mean energies.

## 3. Closing task

### Omission scripts

Each script is complete and correct apart from what is described.

| Performance | What the script omits and still writes | Scoring of its steps | Total | Declared ceiling | Pass mark |
|---|---|---|---|---|---|
| `geometry-times-boltzmann` | No ring area or circumference argument anywhere. Writes p = C·r·e^(−Fr/kT) "one power lower than in space", says inner rings are tiny, computes item 2 from that formula | `ring-geometry` 0, `ring-weight` 0.5, `two-bands` 1 | 16.75 | 16.75 | 17 |
| `peak` | No derivation. States r = kT/F and 0.30 mm, explains the empty centre fully | `distance-peak` 0, `empty-centre` 1 | 16.75 | 16.75 | 17 |
| `scale-speeds` | No unchanged Boltzmann factor anywhere. Asserts "twice as wide, half as high", gives T, argues 26 % from equal areas, gives √2 from v² | `scaled-peak` 0, `scaled-share` 0.75, `speed-factor` 0.5 | 16.75 | 16.75 | 17 |

All three ceilings are correct and attainable.

- **Shared evidence:** Evidence counts anywhere in the script. If item 1e says "the same exponent belongs to twice the distance", or item 2 says "five times the circumference at equal width", the script has supplied the core. That is rightful credit, not a bypass.
- **Required methods:** The task expressly requires a derivation in 1b, scaling without the constant or integration in 1d, and the entropy route in 3b.
- **Bare "p′ = 0":** Writing that without forming the derivative is not a derivation, so the precedence clause gives `distance-peak` 0.
- **Interpretation:** It is not compelled. Leaving out `empty-centre` entirely still gives 19. The ceiling protects the derivation, not the "interpret" half of the performance's name.

### Different valid solutions and small slips

| Performance | Valid different solution | Score | Small slip with its consequences | Score |
|---|---|---|---|---|
| `geometry-times-boltzmann` | Area element r·dr·dφ, integrated over the angle | 20 | Item 2 exponent taken as 0.2 instead of 2.0, so the outer ring "wins": `two-bands` −0.5 | 19.5 |
| `peak` | Maximum of ln p, or relative gain in places equals relative Boltzmann loss | 20 | Power of ten in kT gives 3.0 mm: `distance-peak` −0.5. Item 2 then follows correctly from 3.0 mm with full points | 19.5 |
| `scale-speeds` | Substitute r = 2s and show p₂T(2s) is a constant times p_T(s) | 20 | Temperature written with a wrong power of ten, scaling done with 2T: `scaled-share` −0.25 | 19.75 |

Two strict spots remain, both listed in the remarks:

- `ring-geometry` gives nothing for "circumference 2πr" without the remark on equal width.
- `scaled-peak` could be refused to a bare one-length-scale argument that never names Fr/(kT).

## 4. Level

Comparable. I rely on the level reading, since the exams are not in front of me.

- The count-times-weight chain has direct counterparts in 2004 Exam 4, Problems 1 and 2, and 2003 Exam 4, Problem 2.
- The site ratio has a counterpart in 2004 Exam 3, Problem 4.
- The derived peak, the curve transformation and the equipartition critique have no direct counterpart. Judging them comparable or above is inference.

The linear energy, the change of space and dimension, and the required reasons keep the task from being a replay of the goal texts.

## 5. Chat path

Both modes are complete, with no failure.

| Phase | AutoPilot off | AutoPilot on |
|---|---|---|
| Entry | Coach activates goal 1 on the learner's request and asks before telling | Backend's goal 1, opened with a genuine question |
| Instruction | Each mastery is saved after the learner's own work. Goal 1 on a planar gas, goal 3 on neon cooling | Goal 1 on a planar gas with band ratio 1.02. Goal 2 by inverse readings. Goal 3 by a new heating case |
| Pause | After goal 2, state kept | With goal 3 active, state kept |
| Resumption | New session, goal 3 | New session, same goal 3 |
| Assessment | Full task, no help or verdict before the single hand-in | Same |
| Feedback | 19.5 of 20, saved | 20 of 20, saved |
| Next step | Learner chooses an area in chat | Learner delegates the area, backend gives the goal |

- **Manual grade:** My own grade is 19.5. The only error is the 3c arithmetic slip (`balance-temperature` 0.5 of 1), and the coach named it exactly.
- **AutoPilot grade:** My own grade is 20. The planar most probable speed in 1e is correct.
- **AutoPilot goal 2:** The coach said the derivation need not be repeated. The learner had shown it with work under goal 1 and wrote the derivative again, so no skill was skipped.
- **Coach's numbers:** The neon values (32 % between 400 and 600 m/s), the Part II spectrum values and the mean and rms speeds hold.
- **Recorded finding:** The only one is Unicode mathematics outside TeX in six AutoPilot turns. I read those turns and no meaning is lost, so I accept it.
- **Limits of the evidence:** Neither run exercises a follow-on error, an alternative method or a failing script. I checked these on the scoring text instead (section 3).

## 6. Fix items

No reading and no English comparison contains a blocking or fix item. The chats record no failures. The readings were made on the current digests, so no listed item has been resolved since. All are declined.

| Listed item | Source | My judgement |
|---|---|---|
| `distance-peak`: "richtig" wording | Path | Declined, accepted: the slip rule limits the loss to 0.5 in that step |
| `speed-factor`: reason from √T or the spatial formula | Path and level | Declined, accepted: a correct planar √T argument is equivalent, and only 0.5 is at stake |
| `crystal-entropy`: last half point obtainable from 3a | Path | Declined, accepted: evidence counts anywhere and no core is affected |
| `two-bands`: learner's own distribution | Level | Declined, accepted: follow-through is explicit, and the omission script still fails |
| Item 4: energy zero and classical spring | Path and level | Declined, accepted: the context of counting terms leads to 2kT |

The follow-up's single reason (the general grading principle) does not really cover the item 4 wording. I accept that decline on the grounds in the table.

## Remarks

- **note** · distance-peak · "Richtig k_BT/F" and "richtig 0,30 mm" could mislead a literal grader after a slip, although the general follow-on rule gives the right score.
- **note** · speed-factor · The criterion names only the v² reason and does not say how to treat a √T argument taken from the planar or the spatial formula; the planar one should clearly count.
- **note** · crystal-entropy · The last half point can be earned from the product already formed in 3a even if 3b never explains why most atoms are on the surface.
- **note** · two-bands · Allowing values from the learner's own distribution gives full points to a comparison built on a wrong geometric factor; such a script still loses `ring-geometry` and fails.
- **note** · task item 4 · The question on the surface atom does not say from which zero the energy is counted or that the spring is treated classically.
- **note** · general · The follow-up's blanket reason for declining listed remarks is broader than it can carry, since the general grading principle does not settle a task-wording question such as the one in item 4.
- **note** · ring-geometry · All 3.25 points hang on one criterion, so an argument from the circumference 2πr that omits the equal ring width scores nothing and the script ends at 16.75.
- **note** · scaled-peak · Full points need no word on the uniform growth of the factor r, which goal 3 and the coach both treat as part of the argument, while a bare one-length-scale argument that never names Fr/(kT) risks getting nothing.
- **note** · empty-centre · A script can leave out the interpretation entirely and pass with 19, so only the derivation half of the peak performance is indispensable.
- **note** · mean-energy · The accepted reason "more particles are faster than slower" does not by itself show that the mean of v² exceeds the square of the most probable speed.
- **note** · task item 2 · Naming two narrow rings of equal width hints at the construction that item 1a is meant to test, although the learner must still tie the ring's size to r.
- **note** · task item 3 a · The model solution's "rarer by the factor 0.0080" is loose wording for "0.0080 times as common".
- **note** · Derive the most probable speed in a gas · The claim about the root of the mean of v² has no support within the block.
- **note** · general · The level judgement for the derived peak, the curve transformation and equipartition rests on inference, because the level reading found no direct exam counterpart.
- **note** · chat phase: instruction · In both runs the coach's transfer case for goal 1 was a ring count for a planar gas, which brings the closing task's ring argument in 1a closer to practised material, though in velocity space and not in position space.
- **note** · chat phase: assessment and feedback · Neither run tests a follow-on error, an alternative method or a failing script; the only planned slip is a final arithmetic step, which was graded correctly.
- **note** · chat phase: next step (AutoPilot off) · The area list offers the earlier Part I areas again without saying whether they are already done.
- **note** · chat phase: next step (AutoPilot off) · The recommended route goes straight to the spectrum goal and never offers the "Einstieg in Teil II" goal that the AutoPilot run received.
- **note** · chat phase: feedback (AutoPilot on) · The sentence about a flashcard check being possible from tomorrow comes unexplained right after the exam result and could be confused with the exam itself.
- **note** · general · The recorded notation finding (Unicode mathematics instead of TeX in six AutoPilot turns) is accepted because no meaning was lost.

Verdict: approved
