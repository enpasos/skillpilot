# Acceptance · Faktor 2 · Energie in Portionen

| | |
|---|---|
| Block | Faktor 2 · Energie in Portionen (`10c78a0f-202a-516f-8b29-8e2b5a4d5b90`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:076e96663baec2dd07b181e982a46e7fce45d4ce5351c9cffb4e6bae06800046` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `classical-failure-path.md` `sha256:53c40e5367de01c9f1abb944a4005178443f36423d1e169a4f56efe662e6f538`, `classical-failure-level.md` `sha256:9e59b62b9bc0f3a4647efea296e2dc01da3b9cccfd0703b9124d2698b646b9d9`, `classical-failure-chat-manual.json` `sha256:dc1cc41e2eb152201b08ed74334e030cc72801f109446bcf824ceb821ca6832c`, `classical-failure-chat-autopilot.json` `sha256:d06ac20d1bca13807a5d205078354356d5d7ebafb129de46df0f3cfc79190fc5` |

The reader’s answer follows unedited.

## 1. One idea

The block teaches one idea: equal energy per mode leads to a contradiction, and whole portions $hf$, compared with $k_BT$, remove it. The three goals are consecutive steps of that argument. The prior knowledge carries them, and no integral is needed.

I recomputed the lessons:

- Classical values at 1000 K for 1, 10 and 100 THz are 0.0129, 1.29 and 129. The real values are 0.0126, 1.00 and 5.13.
- Doubling ranges give $4\cdot2=8$.
- $x=1$ at 20.8 THz. $e^{-3}=0.050$ and $e^{-10}=4.5\cdot10^{-5}$.
- For red light, $x$ runs from 20.6 to 23.0, with $9.7\cdot10^{18}$ modes per m³, $e^{-22}=2.8\cdot10^{-10}$ and about $3\cdot10^9$ photons per m³.

All agree with the text. The one stretch is in task 1b, which needs ranges starting at zero and a general factor $s$. "Height $s^2$, width $s$" follows directly from goal 2.

## 2. Both editions

I found no error of physics or arithmetic and no difference in meaning in lessons, task, solution, scoring or cards. The English wording is stiff in places, which changes no grade.

## 3. Closing task

Recomputed results:

- 1a: factor $1.5^3=3.375$.
- 1b: half the energy lies above 794 THz, and doubling gives 8 times.
- 1c: 713 µJ/(m³ THz) at 430 THz, against a 7.9 peak at 1000 K.
- 2: $x=0.240$ and 4.32, ratio 0.0133, 16.7 K. The Einstein heat capacity of diamond is 0.255 of classical, so "a quarter" holds.
- 3b: $16e^{-10}=7.3\cdot10^{-4}$.

The step points sum to 12.

| Performance | Best script lacking the core | Another valid method | Small slip, later work correct |
|---|---|---|---|
| classical-law | Glass density right, $k_BT$ only quoted: 9.75 | Wave-number counting: 12 | Wrong exponent of $v$: 11.5 |
| classical-disaster | $s^3$, factor 8 and infinity, but no half-energy frequency; 1c right: 9.75 | Mode count in the lattice ball: 12 | Cube root misevaluated: at least 11.5 |
| judge-mode | Numbers and verdicts, nothing on warming diamond: 9.75 | Compare $f$ with $k_BT/h$: 12 | 15.7 K instead of 16.7 K: 11.75 |
| steps-against-kt | 3a without a reason for emptiness, 3b complete: 9.75 | Counting the wall's ways, or mean occupation: 12 | $e^{-10}$ misevaluated: 11.75 |

All four ceilings of 9.75 hold and lie below the pass mark of 10. A script with nothing on 3b passes with 10.5, but it still has the core step of its performance.

## 4. Level

The reading rates three skills above the exams (A, D, J) and the other seven comparable, none below. That supports "comparable", which is if anything cautious. Two rows are weakly supported: H has no counterpart and E only a side check. Both carry little weight (0.5 points each). The minute estimate has no exam figure beside it and carries nothing. I could not check the exam descriptions.

## 5. Chat path

| Stage | Without AutoPilot | With AutoPilot |
|---|---|---|
| Entry | First goal, on request | First goal, set by backend |
| Instruction | Three goals, each with learner work | Same |
| Pause, resumption | Two goals saved; resumed at goal 3 | Same |
| Closing task | Complete, no help | Same |
| Feedback | 11.75, passed | 12, passed |
| Next step | Factor 3, chosen by learner | Same area, goal by backend |

**Saved goals.** No goal was saved without the ability being shown.

**Help before hand-in.** None.

**Scores.** Both are right in outcome. Without AutoPilot, the 0.25 deduction for 15.7 K is correct. That script also contains a false argument in 1b which the coach missed. It could justify a small further deduction but cannot change the pass. With AutoPilot, all steps are met, and $F^3$ by integration is allowed by the scoring.

**Practice against the core steps:**

- **equal-share:** The $k_BT$ derivation was practised, as the goal requires. The change of mode density in glass was not.
- **growing-ranges:** Factor 8, general $q^3$ or 27, divergence and (by integral) $f^3$ were practised. Ranges from zero solved backwards for half the energy were not, and the step is worth nothing without that.
- **judge-modes:** Computing $x$ and giving a verdict was practised, once at 300 K. Explaining heat uptake on warming was not, and the step is worth nothing without it for diamond.
- **frozen-modes:** The reason a mode stays empty was taught. The constant-portion world with its divergence was not practised.

No core step can be earned by repeating practised work with other numbers. Both automated learners reached $F^3$ through integration or bare assertion. The integral-free route in 1b is therefore supported by the text, not by these walkthroughs.

## 6. Items of the readings

| Item | Status | Accept? |
|---|---|---|
| Path, blocking: script without the contradiction passes | Corrected; it now gets 9.75 | Yes |
| Path: missing half-frequency outweighs missing conclusion | Settled; both now cost the step | Yes |
| Path: lattice-sphere route not named | Corrected | Yes |
| Path: power-of-ten slip on diamond loses 2.25 | Left | Yes: the zero clause takes precedence, and "a quarter" warns the learner |
| Path and level: script without 3b, or agreeing with the objection, passes; own factors count | Left | Yes: frozen-modes still forces the core, and the rule is clear |
| Path: goal 2 gives no general factor | Left | Yes: a direct generalisation |
| Path: "frozen" not linked to warming | Left | Yes: a short inference that the task leads to |
| Path: "and"/"or" in growing-ranges | Left | Yes: the zero clause decides, and the two statements are equivalent here |
| Level: bright-room accepts a rising curve | Left | Yes: the criterion is explicit, so graders agree |
| Level: two-photon neglect unnamed | Corrected in the task | Yes |
| Level: "in between" accepted for lead | Left | Yes: it requires the addition about small portions, and the transition is gradual |
| Level: two sentences on the reason in equal-share | Left | Yes: read together, bare substitution of $v$ earns nothing |

## Remarks

- **listed** · Without AutoPilot, turn 14 · The learner wrote "Der Bereich 1000–2000 THz ist doppelt so breit wie 0–1000 THz, und die Kurve ist dort im Mittel 4-mal so hoch". Both claims are false (equal width, 7 times the mean height). The coach gave full marks without saying so and praised "4-mal so hoch, 2-mal so breit". · Reason for the label: $F^3$ is justified separately, the correct doubling-range rule was taught and confirmed, and the pass is unaffected.
- **listed** · Without AutoPilot, turn 2 · The coach confirmed before the closing task: "Das Integral über \(f^2\) wächst wie \(f^3/3\) und divergiert". · Reason for the label: the core step still needs the half-energy frequency, which was not practised.
- **listed** · Without AutoPilot, turn 10 · At \(T = 300\,\mathrm K\) the coach asked "Entscheide jeweils: klassisch, eingefroren oder dazwischen?", which is the first half of 2a with other frequencies. · Reason for the label: the core step also needs the warming explanation.
- **listed** · With AutoPilot, turn 2 · "Zu deiner Frage nach der Mindestenergie: Sie ist proportional zur Frequenz". $hf$ is the step size, not the least energy of a mode, which may be empty. · Reason for the label: turn 9 gives the ladder starting at $0$.
- **note** · With AutoPilot, turn 11 · "Daraus folgen \(P(0) = 1 - e^{-x}\) und \(P(n \ge 1) = e^{-x}\)" anticipates the next block's derivation. · Reason for the label: it answers the learner's question and touches no core step here. It is worth a look when block 9 is checked.
- **note** · With AutoPilot, turn 0 (also other turns in both runs) · Mathematics written outside TeX, for example "g(f) = 8πf²/c³". · Reason for the label: it is readable and teaches nothing wrong.

Verdict: approved
