# Acceptance · Das ganze Gesetz

| | |
|---|---|
| Block | Das ganze Gesetz (`23871615-35b1-5e18-b4b3-301e35f1f788`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:11550e616a25ded18e0e0ef451faa0477e1dd4b7a62f0dd00b369f494c066f5d` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `part-2-exam-path.md` `sha256:7a100ea6eb5e262f7271d5371170978404aa0e9d2a383ef1c5d474537233fd4f`, `part-2-exam-level.md` `sha256:1a44c8bbd96df808025d2b1c2d8475420b928c150cd79d280394297f4b3c3976`, `part-2-exam-chat-manual.json` `sha256:369d3b5fbaa604bcb5363d5ca4613458d107b2ce9d1c2060084474c358b1604e`, `part-2-exam-chat-autopilot.json` `sha256:8348e276edf9f7c5f7d3240c5d975cc13a79946a32b0f7a0f7824c27c06ee405` |

The reader’s answer follows unedited.

## 1. One idea

Yes. The block treats Planck's law as three separable factors: goal 1 changes one, goal 2 finds which one is wrong. The path can be walked with the stated prior knowledge.

I recomputed the lessons' central results, and all are correct:

| Place | Result |
|---|---|
| Flat world | g = 2πf/c², total energy ∝ T³ |
| Sound | 12πf²/v³ |
| Deep-water basin | r = 2Lf²/K, g = 4πf³/K² |
| At most one particle per mode | 1/(eˣ+1) |
| Second case of goal 2 | one eighth of the correct law |
| k_BT counterexample | ratio 1/x |
| 1000 K | x = 0.048 with 2.4 % excess; x = 4.8 with factor 25 |

## 2. Both editions

Both are correct and mean the same, in the goal texts, task, model solution and scoring. The one looser rendering (model solution 3b, "compares the number of ways … with the number before") still describes the same ratio.

## 3. Closing task

- **Question 1:** π/b, 2q/(1+2q), x = 0.960, 0.434 photons, 1.20·10⁻⁶ J/m², factor 4, s = 3, limits 2/3 and 2q, M = 4, ratio 2.
- **Question 2:** 2.72 K and 2.99·10³ K.
- **Question 3:** half the classical value; the counting errors ½ and 2 cancel; 0.496, 0.38 and about 1/123.

All official results hold. The steps sum to 20.

| Performance | Best script lacking the core | Other valid method | Small slip, later work correct |
|---|---|---|---|
| `rebuild` | No own count, or a wrong joint occupation; `plane-law` 0: **16.75** | Per mode, 2π/b with q/(1+2q): 20 | ½ lost in the derivative of √f: 19.5 |
| `temperature-law` | `plane-scaling` 0 (e.g. s missing): **16.75** | Integral with substitution, or counting modes: 20 | Arithmetic slip in 2a: 19.5 |
| `examine` | `test-limits` 0 (e.g. no M): **16.75** | M from 0.80/0.20: 20 | Slip in one limit of the own formula: 19.5 |
| `correct` | `repair` 0: **16.75** | (4) explained by the mode's energy rise only: 20 | Slip in the final law: at least 19.5 |

All four ceilings match the declared 16.75 and lie below 17.

## 4. Level

The comparison supports "comparable", as far as it can be checked without the exams. Every skill it matches to an exam is rated comparable or above. The unmatched items (1b, 2a, 3a, 3d) are mostly routine and carry less than a quarter of the points. The second call relied on the first call's description of the exams, and its revised view of 1d is consistent with that description. For a learner who came through the chat, the distance on item 1 is smaller than the reading suggests (see remarks). That does not put it below the stated level.

## 5. Chat path

**Without AutoPilot**
- **Entry and instruction:** Both goals were saved after real work: a 1D world, a 2D dispersive basin with restricted occupation, and errors located in written steps.
- **Pause and resumption:** These worked, and learning resumed at goal 2.
- **Closing task and feedback:** No help or judgement came before the hand-in. 19.5 is right: the power-of-ten slip costs 0.5, the permitted maximum.
- **Next step:** Handled properly.

**With AutoPilot**
- **Entry and instruction:** Both goals were justified. The coach made three imprecise statements (see remarks).
- **Pause and resumption:** Both correct.
- **Closing task and feedback:** No help came before the hand-in, and 20 is right.
- **Next step:** Handled, with a card-count mismatch.

**Practice against the core steps**
- **`plane-law`:** The 2D dispersive count was practised almost as asked. The joint three-state occupation of two modes was not, and the step scores zero without it.
- **`plane-scaling`:** The forward scaling and the irrelevance of the cap were practised. The inverse step to s was not.
- **`test-limits`:** Limits from equally likely states were practised. Joint states and the inference of M were not.
- **`repair`:** Neither the double counting nor the two counting errors were practised.

So no core step can be earned by repeating practised work with new numbers.

## 6. Items of the readings

| Item | State | Acceptable? |
|---|---|---|
| Path, blocking: averaging rule counts numbers, not states (also listed in call 2) | Settled: "every allowed state", equal energies count separately | Yes |
| Path, blocking: pass without limit checks | Settled: zero rule in `test-limits` | Yes |
| Path, blocking: "same portion" explanation of (4) | Settled: accepted statements named | Yes |
| Level, blocking: "own factor" in scaling | Settled: must follow from the own density | Yes |
| Path, listed: earlier goal demands k_BT per mode without condition | Left | Yes: 1d starts from the states |
| Path, listed: does u(2f,2T) = 2u name the energy doubling? | Left | Yes: the factor can only come from hf |
| Path, listed: "one of these statements" | Left | Yes: the list reading is natural, 0.5 at stake |
| Path, listed: no price for a wrongly evaluated limit | Left | Yes: the slip rule applies |
| Path, listed: literal zero for an arithmetic slip in scaling | Left | Yes: with the doublings written out, such a case is very unlikely |
| Level, listed: "Ebenso wenig" | Settled by rewording | Yes |
| Level, listed: only one end of own formula evaluated | Left | Yes: the three priced results cover the substance |
| Level, listed: wrong explanation of (4) not priced | Left | Yes: a careful grader treats it as missing |

## Remarks

- **listed** · without AutoPilot, turns 1–2 · The coach set a square basin with dispersion and "in jede Mode passt höchstens ein Teilchen", then stated that the cap changes "nicht die Potenz von \(T\)". This rehearses much of 1a and 1c. · Reason for the label: the core steps still need the joint states and the inverse step to s.
- **listed** · with AutoPilot, turns 2–3 · "Angenommen, die Energie je Teilchen wäre \(2hf\) statt \(hf\)": the learner expanded e^{2x}−1 ≈ 2x, which is close to the limit checks of (6). · Reason for the label: it touches `both-ends` (1 point) and leaves the core of `repair` untouched.
- **listed** · with AutoPilot, turn 6 · The coach asked whether a corrected formula passing all four checks makes the derivation "sicher fehlerfrei", nearly the closing judgement of 3c. · Reason for the label: only small deductions depend on it, and the goal text teaches the point anyway.
- **listed** · both conversations (without: turn 6; with: turn 7) · The coach had the learner choose the frequency at which a measurement separates two laws, the pattern of 3d. · Reason for the label: it is a smaller step of `examine`, and the goal text shows the same pattern.
- **listed** · with AutoPilot, turn 3 · "Die Gesamtenergie ist um \(1/8\) kleiner" is wrong: it is one eighth of the old value, so smaller by 7/8. · Reason for the label: the learner had just computed "1/8 des bisherigen Wertes" correctly.
- **listed** · with AutoPilot, turn 7 · The learner wrote "Falsch ist Schritt 3 (zusammen mit der Zählung in Schritt 2)", although step 3 only carries step 2's error on. The coach answered "Alles richtig". · Reason for the label: the missing polarization was found and repaired, and turn 8 located a faulty step correctly.
- **listed** · with AutoPilot, turn 8 · "also siehst du den Unterschied schon ab etwa \(x \approx 0{,}2\)": there the deviation only equals the 10 % uncertainty, while the goal text requires it to be "deutlich größer". · Reason for the label: the closing task uses clear-cut deviations, so the result is unaffected.
- **listed** · without AutoPilot, turn 7 · The learner argued that steps 1–3 are right "denn der Vorfaktor … stimmt", and the coach called the answer "fehlerfrei". This is the inference that 3c rejects. · Reason for the label: those steps were in fact right, the goal text warns against the inference, and the learner rejected it in the exam.
- **note** · with AutoPilot, turn 10 · The learner suggested that "eine andere Art von Messung" could expose the counting errors, and the feedback left this standing. · Reason for the label: it is a side remark after the correct answer.
- **note** · with AutoPilot, turn 12 · The coach announced "32 Lernkarten", while the tool returned 10 due cards. · Reason for the label: this is outside the block's teaching.
- **note** · both conversations · Some formulas use Unicode outside TeX. · Reason for the label: they remain readable.
- **note** · big question · "wenn man eine seiner Annahmen ändert" announces goal 1 only. · Reason for the label: goal 2 rests on the same three factors.

Verdict: approved
