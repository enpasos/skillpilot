# Reading of the level · Das Gesetz aus drei Faktoren

| | |
|---|---|
| Block | Das Gesetz aus drei Faktoren (`56366ec8-72b0-5eec-bc2f-272b2550aefb`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:f507c59bbd3ce1b92ef93bc5a054d6fc5b9f65fbb9eb5e920b2d55eb740b6f5f` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level comparison: block 10, “Das Gesetz aus drei Faktoren”

I recomputed the numbers in the model solution and the main worked values in the goal texts, and found no error. The problem is in one scoring rule.

## 1. Skills and exam problems

| Skill | Items | Exam problems | Kind of link |
|---|---|---|---|
| S1 Diagnose a wrong radiation formula and name the false assumptions | 1a | Spring 2013, Final, P5c; Spring 2004, Exam 3, P2 | Same kind of demand (judging), different content. No exam asks to diagnose a radiation law. |
| S2 Count modes and obtain a mode density | 1b, 1c | Spring 2004, Exam 4, P1a–b and P2a–b; Spring 2013, Final, P3a–b and P4a–b; Spring 2003, Exam 4, P2a–b | Same skill |
| S3 Derive the mean photon number | 1b | Spring 2013, Final, P3c and P5 use such occupation factors | Needed as a step only. The exams supply the result; none asks for its derivation. |
| S4 Assemble a spectral energy density and name its assumptions | 1b, 1c | Spring 2004, Exam 4, P1c; Spring 2013, Final, P3c | Same skill. Naming the assumptions has no counterpart. |
| S5 Take limits and explain the shape of a curve | 1c (peak), 1d, 3a, 3b | Spring 2013, Exam 2, P2c and P3b; Spring 2013, Final, P2b–d and P3d; Spring 2003, Exam 4, P3c; Spring 2004, Exam 3, P4c–d | Same skill, mostly in other physical systems. Exam 2, P3b uses the low-frequency limit as a step. |
| S6 Get frequency and temperature from band measurements | 2a, 2b | Spring 2013, Exam 2, P3a and P3c | Only loosely related (solving a condition for a temperature). No direct counterpart. |
| S7 Judge the range of validity of a measuring method | 2c, 3b | The limit problems under S5 | Limits are needed as a step. No exam judges an instrument. |

## 2. Demand

| Skill | In the task | In the exams | Distance from the block's worked examples |
|---|---|---|---|
| S1 | Judging a given formula, short | Judging a claim or graphs, with justification | Moderate. The text explains where −1 and 8π come from; the learner must work out which assumption gives +1 and 12π. |
| S2 | New situation (periodic cube, 1D cable), full justification | New situations: 2D, other dispersion relations | Moderate. Shell counting is known; running waves and one dimension are new. |
| S3 | Derivation with reasons | Not demanded | Small. It repeats block 9. |
| S4 | Derivation, then transfer to the cable | Application | Small for light, moderate for the cable. |
| S5 | New quantity (photon number), justification, comparison of peak positions, numerical use | Routine expansions, often with a sketch | 1d moderate. 3a and 3b very small (see findings). |
| S6 | Reverse questions, multi-step | Rarely reversed, mostly symbolic | 2a moderate (the frequency is now unknown). 2b clearly new: a ratio that removes the prefactors. |
| S7 | Justification | Limit behaviour, without judging a method | 2c moderate, 3b very small. |

## 3. Steps and workload

The minutes are my estimates for a well-prepared learner. The exam texts give points but no time per problem.

| Item | Task points | Elementary steps | Minutes | Closest exam parts and points |
|---|---|---|---|---|
| 1a | 0.5 | 3 | 4 | Spring 2004, Exam 3, P2 (10) |
| 1b | 2.25 | about 13 | 22 | Spring 2004, Exam 4, P1a–c (part of 35); Spring 2013, Final, P3a–c (part of 20) |
| 1c | 1.5 | 6 | 10 | Spring 2004, Exam 4, P1 (35, four parts) |
| 1d | 2.25 | 7 | 15 | Spring 2003, Exam 4, P3c (part of 30); Spring 2013, Exam 2, P2c (10) |
| 2a | 2.25 | 8 | 10 | Spring 2013, Exam 2, P3c (10) |
| 2b | 2.25 | 9 | 14 | Spring 2013, Exam 2, P3c (10) |
| 2c | 0.5 | 2 | 3 | Spring 2013, Final, P3d (part of 20) |
| 3a | 0.75 | 4 | 5 | Spring 2013, Exam 2, P3b (10) |
| 3b | 0.75 | 4 | 4 | Spring 2004, Exam 3, P4c (10) |
| **Total** | **13** | **about 56** | **about 85** | |

Within one block this is a substantial workload. It is not lighter than the comparable exam parts.

## 4. Judgement per skill

| Skill | Judgement | Reason |
|---|---|---|
| S1 | Comparable | A short conceptual judgement, similar in depth to the exams' short judging item. |
| S2 | Comparable | The exams vary dispersion relation and dimension more. The task demands fuller justification of each factor. |
| S3 | Above | The task demands a derivation where the exams hand out the result. |
| S4 | Comparable | The same assembly as for two-dimensional radiation, plus named assumptions. |
| S5 | Comparable | 1d is at least as demanding as the exams' limit parts. 3a and 3b are easier but carry little weight. No integrals are needed, in line with the course. |
| S6 | Comparable | There is no direct counterpart. In number of steps and need for a strategy, 2a and 2b match a full 10-point exam part. |
| S7 | Comparable | 2c needs a limit and an argument about sensitivity; 3b is routine. |

## 5. Connecting block

This does not apply here.

## Findings

- **blocking** · Scoring `two-ends` (item 1d) · A script that never explains why the photon curve has a peak loses only 0.5 and can reach 12.5 of 13, while one that simplifies both ends and explains the peak but lacks the justified peak position loses all 2.25 and fails with 10.75. · Reason for the label: the task does not prove “explain the peak from the limits”, which the indispensable performance `limits` requires; the all-or-nothing gate belongs on the peak explanation, with a partial deduction for the position.
- **listed** · Scoring `two-ends` · “Numerical values of both curves show it” does not say which values are enough to justify the peak position. · Reason for the label: a careful grader can still require values showing the photon curve already falling where the energy curve still rises.
- **note** · Items 3a and 3b · The goal text of goal 2 already states both ratios needed, x/(eˣ−1) and 1−e⁻ˣ, and works the second for 1 %, so little more than new numbers remains. · Reason for the label: these are routine items worth 1.5 points, and the skill is also tested in 1d.
- **note** · Item 1b, task text · The remark that (5,0,0) and (−5,0,0) are different waves almost hands over the step to the full shell, which the scoring still counts as the learner's own. · Reason for the label: it eases one sub-step, and the rest of the counting stays with the learner.
- **note** · Item 1c, task text · The text supplies one mode per number of half-waves and the same energy rule as for light, so less has to be decided than in Spring 2004, Exam 4, P1. · Reason for the label: 1b and 1c together still match the exam demand.
- **note** · Whole closing task · No sketch of a curve is asked, although several exam parts on limits or densities of states ask for one. · Reason for the label: 1c and 1d demand the shape of the curves in words.

Overall level: comparable
Verdict: not confirmed

## One question on the corrections

**Yes, the verdict changes to "confirmed".** The one blocking finding is removed, and I find no new blocking problem.

## 1. The blocking finding

There was one, on the `two-ends` gate (item 1d). Both scripts below are otherwise perfect.

| Script | Before | Today |
|---|---|---|
| A: simplifies both ends and justifies the peak position, but never explains why there is a peak | 2.25 − 0.5 = 1.75, total 12.5, passes | `two-ends` 0, total 10.75, **fails** |
| B: simplifies both ends and explains the peak, but gives no justified position | total 10.75, fails | total 10.75, fails |

**Removed.** The task can no longer be passed without explaining the peak from the limits. The authors did not follow the suggested remedy of a partial deduction for the position. Instead they gate both parts and name both in the indispensable performance. That is consistent, and item 1d asks for both.

## 2. The changed passages

**Points and ceilings.** The steps still add to 13. All four ceilings are 13 − 2.25 = 10.75, below 11. The partial points (2; 1.5; 0; 0.5) are correct.

**Two graders.**
- The numerical route in `two-ends` now says what the values must show, which settles the earlier listed finding. For example, from x = 2 to x = 2.5 the photon curve (∝ x²/(eˣ−1)) goes from 0.63 to 0.56, while the energy curve (∝ x³/(eˣ−1)) goes from 1.25 to 1.40.
- "Even if the sum … is written down but not worked out" closes a real gap.
- "Altogether" (missing 2) and "missing altogether" leave small edges, listed below. Neither makes me expect different results from careful graders.

**Passing without a performance.** "Altogether" softens the zero rule in `correct-law`. It matches the 0.5 deductions for partial occupation arguments, which already existed. A bare quoted formula still earns nothing.

**Taught and asked.** The new sentence on zero half-wave numbers is correct physics and adds no scored demand. The speck "made of very many atoms", the symbol v and the reworded item 2b change no demand. I recomputed item 2b: x = 1.69, T ≈ 1140 K, about 9·10⁻⁶ J/m³. The new reason why the cube gives the same law as a large oven is sound.

**Languages.** German and English have the same meaning in all changed passages.

**Difficulty.** It is practically unchanged against the exams. The `two-ends` gate is stricter, and the `correct-law` wording is marginally milder.

## 3. The rest of the earlier answer

I see no reason to doubt its level judgements or its four notes (items 3a/3b, 1b, 1c, no sketch). I could not check the exam problems themselves and rely on its description of them.

## Findings

- **listed** · Scoring `correct-law`, zero rule · The boundary of a partial derivation is not stated: "or if the derivation of the density of modes or of the occupation is missing altogether, not even for ready-made formulas." · Reason for the label: a careful grader can decide from the named cases. Justified weights for n photons with a stated mean lose 0.5, while a formula with only the keyword "Boltzmann factor" earns nothing.
- **listed** · Scoring `correct-law`, missing 2 · "If the $2$ itself is missing, that costs $0.5$ altogether" does not say expressly whether this includes the 0.25 for not naming "two polarizations" as an assumption. · Reason for the label: "altogether" reads as the whole price of that omission.
- **listed** · Indispensable performance `limits` · "explain why the curve has a peak and where it lies relative to another one" goes beyond its goal, "Explain the peak of Planck's law from its limiting cases", whose goal text does not compare two peaks. · Reason for the label: item 1d asks for the comparison expressly, school mathematics is enough for it, and the gate on the position existed before.
- **listed** · Scoring `two-ends`, numerical route · "Values show that the photon curve already falls between two frequencies while the energy curve is still rising there." Comparing only two far-apart values would not show this: at x = 1 and x = 4 the photon value drops and the energy value rises, yet both peaks lie in between. · Reason for the label: the wording requires rising "there", so a careful grader rejects such a wide pair.
- **note** · Scoring `two-ends`, explanation · "at high ones it falls back toward zero, so there is a highest point in between" no longer asks why it falls, although the model solution still says that the exponential function wins. · Reason for the label: the limit of f²e⁻ˣ counts as school knowledge, and the criterion itself is clear.

Overall level: comparable
Verdict: confirmed
