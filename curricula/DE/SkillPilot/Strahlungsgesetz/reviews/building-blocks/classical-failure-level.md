# Reading of the level · Faktor 2 · Energie in Portionen

| | |
|---|---|
| Block | Faktor 2 · Energie in Portionen (`10c78a0f-202a-516f-8b29-8e2b5a4d5b90`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:076e96663baec2dd07b181e982a46e7fce45d4ce5351c9cffb4e6bae06800046` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level comparison: block 8, “Faktor 2 · Energie in Portionen”

I recomputed the model solution, and its numbers hold:

| Quantity | Result |
|---|---|
| Glass factor | 3.375 |
| Half-energy frequency | 794 THz |
| Classical value at 430 THz, 300 K | about 710 µJ/(m³·THz) |
| Real peak at 1000 K | about 7.9 µJ/(m³·THz) |
| x for lead and diamond | 0.240 and 4.32 |
| Excitation ratio | 0.0133 (about 1 : 75) |
| Matching temperature | 16.7 K |
| Band ratio | 7.3·10⁻⁴ |

The Einstein heat capacity at x = 4.32 is 0.25 of the classical value, so the diamond premise is right. The points add to 12, and the four ceilings of 9.75 are consistent. In the exam material, Spring 2004 Exam 4 has no solution, so I used its problem text only.

## 1. Skills and exam problems

| Skill | Items | Exam problems | Kind of link |
|---|---|---|---|
| A. Justify a mean energy of k_BT per mode from two quadratic terms | 1a | Spring 2003 Exam 2 P3(d); Spring 2004 Exam 3 P3(b); Spring 2013 Exam 2 P3 | The first two use classical quadratic energies as a step. The third supplies the classical spectrum ready-made. |
| B. Mode density times mean energy in a new setting | 1a | Spring 2004 Exam 4 P1(b, c); Spring 2013 Final P3(a–c) | Same skill |
| C. Energy up to a cutoff grows as F³; half-energy frequency | 1b | Spring 2013 Exam 2 P3(b) | Needs the F³ result as a step. No exam part asks for the half-energy frequency. |
| D. Classical total is unbounded; judge the programmer's opinion | 1b | none | No exam problem examines the divergence. |
| E. Draw an observable consequence | 1c | Spring 2003 Exam 4 P1(d) | Weak link: a plausibility check against experience |
| F. Compare hf with k_BT; classical or frozen; explain the heat uptake | 2a | Spring 2013 Exam 2 P2(b, c); Spring 2004 Exam 3 P3(e), P4(c, f); Spring 2003 Exam 4 P3(d); Spring 2013 Final P2(b), P3(d) | Same skill in the gap-behaviour parts; a step in the heat-capacity parts |
| G. Boltzmann ratio of two states | 2b | Spring 2004 Exam 3 P4(b) | Same skill |
| H. Temperature of equal freezing | 2c | none | No counterpart |
| I. A mode with ε ≫ k_BT is nearly empty, yet equal portions give an infinite total | 3a | Spring 2013 Final P2(b) | A step for the first half (ground state dominates). None for the divergence. |
| J. Judge the objection with growing portions; show the sum is finite | 3b | Spring 2004 Exam 4 P1(c, d); Spring 2013 Final P3(d), P5(c, d) | Loose links: a finite thermal total, an argument across many frequencies, and the testing of a claim |

## 2. Demand

| Skill | In the closing task | In the exams | Distance from the block's worked examples |
|---|---|---|---|
| A | Justification | Mostly used or computed, seldom argued | Small: goal 1 gives the argument. |
| B | Application in a new situation, with justification | New situation with a derivation from the start (other dimension or dispersion) | Small to moderate: only c becomes v, with a reason. |
| C | Application and reverse question | Routine integration | Factor 8 is close to goal 2. The half-energy frequency is clearly further. |
| D | Judging a claim, justification | Not examined | Small to moderate: whole ranges from zero instead of successive ones |
| E | Qualitative application | A side check | Moderate in context, small in content |
| F | Application in a new system (crystals), with justification | Short justifications, up to full heat-capacity calculations | Moderate: goal 3 treats light; heat uptake is new. |
| G | Routine | Routine | None: goal 3 does the same computation. |
| H | Reverse question, one-step scaling | Not examined | Moderate in form, very easy |
| I | Justification, judging a claim | Partly justification | First half close to goal 3; second half new |
| J | Judging a claim, multi-step bounding argument | Claim testing occurs; no convergence argument of this kind | Moderate to large. Goals 2 and 3 give the tools, and the sub-questions guide strongly. |

## 3. Steps and workload

Minutes are my estimate for a well-prepared learner. Exam points are out of 100 per exam.

| Item | Elementary steps | Minutes | Closest exam part and its points |
|---|---|---|---|
| 1a | 6: two field terms; k_BT; shorter wavelength; v³; product; ratio | 10 | Spring 2004 Exam 4 P1(b, c), part of a 35-point problem |
| 1b | 6: height s²; width s; s³; half-energy frequency; factor 8; unbounded total and verdict | 12 | Spring 2013 Exam 2 P3(b), 10 points |
| 1c | 2: large visible energy; glowing room | 3 | Spring 2003 Exam 4 P1(d), no separate points given |
| 2a | 7: k_BT; two ratios; two judgements; two descriptions with explanation | 12 | Spring 2013 Exam 2 P2(b), 10 points; Spring 2004 Exam 3 P3(e) and P4(f), 3 points each |
| 2b | 2: exponent; ratio with its direction | 2 | Spring 2004 Exam 3 P4(b), 4 points |
| 2c | 2: equal x; T | 3 | none |
| 3a | 4: why empty; same nonzero mean; infinitely many modes; verdict | 10 | Spring 2013 Final P2(b), part of a 20-point problem |
| 3b | 7: three factors; band ratio; transfer to ranges; bound; finite sum | 15 | Spring 2013 Final P3(d), part of a 20-point problem |
| **Total** | **36** | **about 67** | |

The task's chains of reasoning are as long as those in multi-part exam problems. The mathematics is much lighter, and the written justification is heavier.

## 4. Judgement per skill

| Skill | Level | Reason |
|---|---|---|
| A | above | The exams mostly use the classical mean energy; here it must be argued from the two fields. |
| B | comparable | Matches the step from mode density to energy density. Counting modes from the start belongs to an earlier block. |
| C | comparable | Scaling replaces the integral, and the half-energy question adds a reversal. |
| D | above | It demands a verdict and a limit argument that the exams do not ask for. |
| E | comparable | As light as the exam's plausibility check, and worth little (0.5 points). |
| F | comparable | It equals or exceeds the short gap-behaviour parts. The full heat-capacity calculations are harder but need the mean oscillator energy, which this block does not teach. |
| G | comparable | Both are one-line Boltzmann ratios. The exam adds a weighting by number of sites, which is an earlier block's skill. |
| H | comparable | A routine scaling step with no direct counterpart |
| I | comparable | Simple formulas, but a real two-sided argument |
| J | above | A guided but complete bounding argument that refutes a plausible claim |

## 5. Connecting block

This does not apply here.

## Findings

- **listed** · Scoring `decay-beats-growth` (3b) · A script that gets the factors and the 0.07 %, justifies the transfer to ranges and then agrees with the objection still earns 11.75 of 12; one with nothing on 3b earns 10.5 and passes, although the catalog description promises that the learner shows why portions must grow. · Reason for the label: a finite total with portions hf is not among the three block goals, the pass mark still forces each of those goals, and the criterion is unambiguous, so graders agree.
- **listed** · Scoring `bright-room` (1c) · “The classical curve rises” is accepted without any size or comparison, but rising alone does not show that the room would be bright. · Reason for the label: the conclusion is right, the model solution gives the comparison, and the criterion says plainly that none is required.
- **listed** · Task and model solution 3b · The band energy is taken from modes with one photon only, and dropping modes with two or more photons is not named as an approximation. · Reason for the label: the neglected share is of order e⁻¹⁰, so the result stands, and the task itself leads the learner to the one-photon fraction.
- **listed** · Scoring `judge-modes` (2a) · “In between” is accepted for lead although x = 0.24 is clearly below 1, which by goal 3 points to classical behaviour. · Reason for the label: the transition is gradual (the mean energy is about 0.89 k_BT), the answer must still say that a portion is clearly smaller than k_BT, and graders reach the same score.
- **note** · Scoring `growing-ranges` (1b) · A missing half-energy frequency removes all 2.25 points, even if factor 8 and the unbounded total are shown, so the script cannot pass. This is defensible, since that question goes furthest beyond the worked example, but it makes one sub-question decisive.
- **note** · Task 1a · With the empty-oven mode density given, the adaptation is only the replacement of c by v with a reason. This is lighter than the mode counting in Spring 2004 Exam 4 P1, but that counting is the subject of earlier blocks.

Overall level: comparable
Verdict: confirmed

## One question on the corrections

# Does the earlier verdict have to change? No.

## 1. Blocking findings

The earlier answer had **none**, only four "listed" items and two notes, so there is no blocking script to add up. One listed item is now removed: task 3b says that modes with two or more photons may be left out. That is justified, since at x = 10 their share relative to the one-photon energy is of order e⁻¹⁰.

## 2. Changed passages

**Task 1a and `equal-share`.** The task now announces what the scoring already required: a reason for the change in mode density. "By how much" is answered by v in place of c, or by the factor 1.5³ = 3.375. Nothing untaught is demanded.

- A script whose only reason is "light is slower, so v replaces c" gets 0 on this step, so 9.75 and a fail. The criterion says this reason alone "is not enough".
- A script with a sound reason but no comparison gets 11.75.

**Task 1b and `growing-ranges`.** This is the one change that moves scores. Take a script that is complete except that it draws no conclusion about the total or the unbounded growth. It used to get 11.5 and pass. It now gets 9.75 and fails. That matches the indispensable performance "lead the classical prediction to a contradiction", and it follows the rule for a missing decisive idea.

- Missing only the factor of eight still costs 0.25 (11.75).
- The two forms of the conclusion, infinite total or growth beyond every limit, are equivalent. The wording "the conclusion … that … or that" lets either one count.
- The lattice-sphere route is correct: the number of modes grows as F³, each with k_BT.

**Task 3b.** The added sentence removes an unstated approximation and creates no new demand.

**Model solution 2a.** The new sentences about lead are correct. In Einstein's model the heat uptake at x = 0.24 is about 0.995 of the classical value. They now show the grader what a lead description looks like.

**Remaining edits** (3a wording, card, English style in 1, 1b, 1c and 2) do not affect scoring.

**Points and ceilings.** The total is still 12. Each of the four performances, if its core is missing, leaves at most 12 − 2.25 = 9.75.

**Languages.** The German and English passages have the same meaning.

**Difficulty.** 1a asks the same as before, stated more clearly. 1b is slightly stricter in scoring. 3b is very slightly easier. None of this shifts the comparison with the exams.

## 3. Everything else

I rechecked the main numbers: 794 THz, x = 0.240 and 4.32, the ratio 0.0133, 16.7 K, the band ratio 7.3·10⁻⁴, and about 713 µJ/(m³·THz) at 430 THz. They hold.

The one point worth a second look is that a script with nothing on 3b still passes with 10.5. I agree that this is not blocking. All three block goals are still forced, and 3a already shows why equal portions at all frequencies cannot work.

I did not have the exam texts. The level comparison rests on the earlier answer's description of them, and I see no internal reason to doubt it.

## Findings

- **listed** · Scoring `decay-beats-growth` and catalog description · A script without 3b passes with 10.5, although the description promises "zeigen, warum die Energieportionen mit der Frequenz wachsen müssen". · Reason for the label: the three block goals are still proven, 3a covers part of the promise, and graders agree on the score.
- **listed** · Scoring `bright-room` (1c) · "Eine Rechnung oder ein Vergleich mit einem glühenden Ofen ist nicht nötig", yet a rising curve alone does not show that the room would be bright. · Reason for the label: the conclusion is right, the model solution supplies the comparison, and the criterion is clear to graders.
- **listed** · Scoring `judge-modes` (2a) · "„Dazwischen“ zählt ebenfalls, bei Blei mit dem Zusatz, dass eine Portion deutlich kleiner ist als $k_BT$", although x = 0.24 points to classical behaviour under goal 3. · Reason for the label: the transition is gradual and graders reach the same score.
- **listed** · Scoring `equal-share` (1a) · The zero clause says "wenn jede Begründung für ihre Änderung fehlt", while an earlier sentence rejects one particular reason: "das genügt allein nicht". · Reason for the label: read together, a script giving only that reason has no valid reason and gets 0.
- **note** · Scoring `growing-ranges` · The full-credit sentence joins the two conclusions with "und die gesamte Energie klassisch unendlich wäre", while the zero clause joins them with "oder". · Reason for the label: they are equivalent and no deduction is named for stating only one.
- **note** · Scoring `growing-ranges` · "wenn die Frequenz für die Hälfte der Energie fehlt" makes that one sub-question decisive for passing. · Reason for the label: defensible, since it goes furthest beyond the worked example.
- **note** · Task 1a · "Die Modendichte für einen leeren Ofen darfst du als bekannt benutzen", so the adaptation is lighter than mode counting in the exams. · Reason for the label: that counting belongs to earlier blocks.

Overall level: comparable
Verdict: confirmed
