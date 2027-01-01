# Acceptance · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`ac6db76c-2192-58c5-ba0b-fef096e0cb8a`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:cefd364a674019a91147cf08ab74f8abc2dbff68219b102423f405008eaf085f` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `part-1-exam-path.md` `sha256:387c303e8e9390a975b722882d8c88a62194ddefd1f49c85a92e021c4fe5376d`, `part-1-exam-level.md` `sha256:9a4af45d6d55d6d343fcb683fa9198245e2f0e9c2a32eed8dd36678cc7b73538`, `part-1-exam-chat-manual.json` `sha256:ec3b34aefd0918d1162609386e5c2116e3ac596154e7c2b664b1fe34482deabf`, `part-1-exam-chat-autopilot.json` `sha256:f29097dbdf2865b3c88fd45758d544be3d53208873e83c95e37587abc9737ad6` |

The reader’s answer follows unedited.

## 1. One idea

Yes. A distribution is the number of states times the Boltzmann factor. Goal 2 finds the peak of that curve and goal 3 moves it with temperature. The path can be walked: goal 1 builds on equal-energy counting and the $v_x$ curve, goal 2 needs only the product and chain rules, and goal 3 needs the exponent and unit area.

My recomputation of the lessons agrees throughout:

- $m/(2k_BT)=5.56\cdot10^{-6}\,\mathrm{s^2/m^2}$
- band ratios $4\cdot0.513=2.05$ and $4\cdot0.069=0.28$
- $v_{\rm p}=424$ m/s, and 849 m/s at four times the temperature
- 43 % of particles below the peak (0.428)
- argon: 353 m/s, 675 K, height 2/3

## 2. Both editions

I found no physics error in either edition and no difference that changes what a learner understands. One nuance in `height-peak` (German "dabei") is covered in section 6.

## 3. Closing task

The official results are correct:

- peak at 1.97 mm, share below it 32.3 %
- layer ratio $25\cdot0.0173=0.43$ (2.3 for the lower layer)
- surface to step $500\cdot0.0080=3.99$
- $\Delta S=-6.7\cdot10^{-23}$ J/K, equal numbers at 233 K
- mean energies $4.14$, $6.21$ and $8.28\cdot10^{-21}$ J

The 14 steps add to 20.

| Performance | Best script lacking the core | Other valid method | Small slip, later work correct |
|---|---|---|---|
| Geometry × Boltzmann | $z^2$ copied from $v^2$, everything else right: **16.75** | volume $\propto z^3$, differentiated: **20** | $k_B$ dropped once in the exponent: **19.5–20** |
| Peak | $2k_BT/F$ quoted by analogy, no derivative: **16.75** | maximum of $\ln p$: **20** | power of ten in the height: **19.5** |
| Scaling | "twice as wide, half as high" asserted: **16.75** | substitution $u=Fz/(k_BT)$: **20** | $2\cdot10^{-3}$ K: **19.75** |

All three omission scripts fall below 17 and match the declared ceilings and partial points.

## 4. Level

The reading supports "comparable" for the three core abilities. It rates the peak derivation above the exams, and the new geometry and the rescaling comparable, with reasons. Its "comparable" for the entropy route and for counting quadratic terms rests on no exam counterpart, so those two ratings are unsupported either way. They concern small steps and do not change the overall verdict. I could not check the exam descriptions.

## 5. Chat path

| Phase | Without AutoPilot | With AutoPilot |
|---|---|---|
| Entry | correct goal, puzzle | correct goal, question |
| Instruction | three goals, each after learner work | the same |
| Pause, resumption | saved; resumed at goal 3 | saved; resumed at goal 3 |
| Closing task | complete, no help | complete, no help |
| Feedback | 19.25, passed | 19.75, passed |
| Next step | Part II on request | led back to block 1 |

**Saved goals.** None was saved without the ability. For goal 1 the coach showed the 3D derivation, and the learner then built the 2D case. For goal 2 both learners differentiated correctly. Goal 3 asks for prediction, which both showed, although neither was made to justify the scaling fully.

**Wrong statements.** There are three, listed below. None carried into a closing answer.

**Help before hand-in.** None.

**Scores.** 19.25 is right: −0.25 in 1d and −0.5 for 253 K. The program's finding that the planned slip cost 0.75 adds these two separate deductions. 19.75 is right on my reading. It depends on accepting "$z_0\propto T$" as showing the unchanged Boltzmann factor, since without `scaled-peak` that script would have 16.75.

**Practice against closing task.** No core step was rehearsed:

- The 2D ring counts velocities, not layers of a cone.
- The practised peaks have $v^2$ in the exponent, which the rubric rejects for the height.
- Scaling was applied as a rule, with $a^2T$ and $av$. The task needs the learner to find that $T$ and $z$ scale alike and to show it.

Smaller steps were rehearsed.

## 6. Items of the readings

Neither reading has a blocking item.

| Listed item | Status | Accept? |
|---|---|---|
| Path: goal 1, product never written | left | Yes: "number times Boltzmann factor" precedes the formula |
| Path: slip in exponent against own-distribution rule | settled by the slip sentence | — |
| Path, after corrections: `scaled-share` reason thin | left | Yes: 0.5 P, the proof sits in `scaled-peak` |
| Path, after corrections: goal 1 product | left | Yes, as above |
| Level: `two-layers` ratio 58 | left | Yes: such a script has no peak and fails anyway |
| Level: dropped $k_B$ | settled | — |
| Level: "with a reason" undefined | settled | — |
| Level: justifying the maximum is not asked | left | Yes: goal 2 teaches it, and reasons are demanded |
| Level: 1f, "factor for the height" after the tube | left | Yes: the sentence points to d); both learners read it so |
| Level: $z^2$ guessable by analogy | left | Yes: a copied factor earns nothing |
| Level: quoting $e^{\Delta S/k_B}$ suffices | left | Yes: explicit, and derived in an earlier block |
| Level, after corrections: English drops "dabei" | left | Yes: the context fixes the sense; wrong numbers fall under the slip rule |
| Level, after corrections: `height-peak` against `two-layers` | left | Yes: the step's own condition governs |

## Remarks

- **listed** · with AutoPilot, turn 5 · The coach confirmed "Links gewinnt $v^2$, weil der Boltzmann-Faktor noch fast 1 ist." This is false near the peak, where the factor falls to 0.37. · Reason for the label: it holds only near zero, but which influence prevails and the derivative are right, the goal text is correct, and no task step uses it.
- **listed** · with AutoPilot, turn 7 · "Bei dieser Temperatur sind 70 % der Teilchen langsamer als 600 m/s", with the peak at 400 m/s. The Maxwell distribution gives about 79 % below $1.5\,v_{\rm p}$. · Reason for the label: it is an invented exercise datum, and the method practised (the share moves along) is right.
- **listed** · without AutoPilot, turn 6 · "Das doppelte Tempo $v_\mathrm p^2$ verlangt die doppelte Temperatur". It is $v_{\rm p}^2$ that doubled, not the speed. · Reason for the label: the symbol shows what was meant, and the learner later used factor 4 in $T$ for factor 2 in speed correctly.
- **listed** · coaching of goal 3, both runs · With AutoPilot the coach only stated the rule ("Jeder Punkt der alten Kurve wandert zum a-fachen Tempo"). Without it, the coach named the exponent but not the common factor from $v^2$. Both closing scripts lost 0.25 on exactly that factor. · Reason for the label: the goal card carries the full argument, and both learners passed.
- **listed** · `scaled-peak` · The criterion does not say whether naming the scale is enough. One script wrote only "denn $z_0\propto T$, und die Form $z^2e^{-z/z_0}$ bleibt ähnlich". · Reason for the label: a length $z_0$ in the exponent that grows with $T$ is the required idea in compact form, so a careful grader credits it. One half-sentence in the criterion would remove the doubt.
- **listed** · practice against `two-layers`, `empty-tip`, `scaled-share`, `speed-factor` · For example, "warum die Kurve $p(v)$ bei $v=0$ den Wert null hat, obwohl der Boltzmann-Faktor dort am größten ist". · Reason for the label: only smaller steps are touched.
- **note** · with AutoPilot, turns 9 and 14 · English working notes reached the learner: "Correct and complete. All aspects shown. Write mastery." and "Card step first." · Reason for the label: no effect on the physics.
- **note** · with AutoPilot, turns 13–15 · The coach listed 16 areas without recommending one, and the learner landed in block 1. · Reason for the label: this is navigation after the block has ended.

Verdict: approved
