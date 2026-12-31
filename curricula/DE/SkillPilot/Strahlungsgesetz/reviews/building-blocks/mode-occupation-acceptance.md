# Acceptance · Faktor 3 · Wie eine Mode besetzt ist

| | |
|---|---|
| Block | Faktor 3 · Wie eine Mode besetzt ist (`43a0aa0b-fbe1-5114-b2cc-70ab02c1831a`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:5db00461107a93f74971c413feac6223bed2d38467f56723c24be05aac103591` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `mode-occupation-path.md` `sha256:795b8b3312d9f8be91be34813b9c4d9512f8b15e5bdcef364bc2502296a05097`, `mode-occupation-level.md` `sha256:c755226abae7975ef721626a9b20567dc23587c95997a2e92231f25ca0de3305`, `mode-occupation-chat-manual.json` `sha256:cc5e68beedcbe78553190602c6e88ec23491e5d16cdb92ea872734294c2560cc`, `mode-occupation-chat-autopilot.json` `sha256:8eefa0d9ab3dfbc8255789229db22d53f56ece68dc436481cd31cfe28c8ea9b5` |

The reader’s answer follows unedited.

## 1. One idea

Yes. The block teaches how one mode is occupied. Equal Boltzmann steps give the distribution, and the same self-similarity gives the mean. The path can be walked with the prior knowledge. The only new tool the closing task needs is school probability: two independent modes.

Recomputed:
- At 20.8 THz and 1000 K, x = 0.999, q = 0.37 and the mode is empty in 63 %. Doubling f gives 0.14, and doubling T gives 0.61.
- For q = ½ the values are 50, 25, 12.5 and 75 %.
- At 55 THz, x = 2.64 and n̄ = 0.077.
- At x = 0.05, n̄ = 19.5, and without the −1 it would be 0.95.

All are correct.

## 2. Both editions

I found both correct and equal in meaning, including tasks, slip rule, exclusions, points and cards. The differences are matters of idiom.

## 3. Closing task

Recomputed:
- **1:** x = 0.960, q = 0.383, P(0) = 0.381, P(1) = 0.292, P(≥2) = 0.327, and 2q − q² = 0.619 against 2q = 0.766.
- **2:** q = 0.1, f = 95.9 THz, mean 0.222. The wrong route gives 69 THz.
- **3:** P(0) = 0.526, mean 1.18, 1.5 without the boundary cost, limit 50.

The points add to 10. The partial points are 3 and 2.5, and both ceilings are 7.75.

| Performance (core step) | Best script without the core | Another valid method | Small slip, later work right |
|:--|:--|:--|:--|
| distribution (`both-modes`) | Quotes (1−q)qⁿ, derives it nowhere, adds the n+1 cases, all else right: **7.75** | Pair weights qⁿ, n+1 splits, quoted 1/(1−q)²; 1b as q²(3−2q): **10** | Wrong x in 1b, carried through: at least **9.5** |
| mean (`mean-flipped`) | Right boundary weights and P(≥1)(1+m), but m = q/(1−q) only quoted: **7.75** | Σ P(≥k) with P(≥k) = q^(k+1)/((1−q)Z): **10** | 1.28 for 1.18: **9.75** (at worst 9.5) |

Both omissions stay below the pass mark of 8 and reach exactly the declared ceiling.

## 4. Level

The comparison supports "comparable" where the weight lies. 1a, 3a and 3b (5.5 points) are set against named exam parts, with a plausible account of what is harder here: two modes, and a separate first step.

It is weaker for the inverse inference, the transfer conditions and the role of the −1. By the reading's own account these have no direct or only a loose exam counterpart, so "comparable" is judgement there. These small parts could not turn the overall verdict. I could not check any exam content.

## 5. Chat path

**Without AutoPilot**
- **Entry, pause, resumption:** These work. The learner resumes at goal 2, with the due card offered first.
- **Instruction:** Both goals were saved after the learner's own derivations and applications. The premise for "why the same factor" came from the coach first.
- **Closing task:** It was shown completely, with no help before the hand-in.
- **Score:** 9.75 is right. The 3b summation is terse but valid, and only the number 1.28 is wrong.
- **Feedback and next step:** The feedback is correct. One later justification of the deduction is not in the scoring (see remarks). The next step was reached, although the coach first listed areas without recommending one.

**With AutoPilot**
- **Entry, pause, resumption:** These work.
- **Instruction:** Both goals were saved after real work. The coach said one overstated thing about the −1.
- **Closing task:** No help before the hand-in.
- **Score:** 10 is right. I found no slip in the submission, so slip handling was exercised only in the other run.
- **Feedback and next step:** The answer on quoted sum formulas matches the scoring. The next step works.

**Practice against the closing task**
- The coach never treated two modes or counted n+1 splits, so the core of `both-modes` is untouched.
- It never treated a first step with a different weight, so the core of `mean-flipped` is untouched. It did practise the restart argument, and in one run the conditioning on "at least one photon". The boundary, P(≥1) from new weights and the combination remain new.
- Smaller steps were practised: the role of the −1 in both runs, and a capped mode in the AutoPilot run.

## 6. Items of the readings

| Item | Settled or left | My view |
|:--|:--|:--|
| Path and level, blocking: quoted one-mode law in 1a | Settled: task and criterion demand the derivation | Such a script now gets 7.75 |
| Path, blocking: 1.5 required in `same-formula` | Settled | Agreed |
| Level, listed: the same 1.5 | Settled | Agreed |
| Path, listed: no cost for a missing number in `no-flip` | Settled: 0.25 | Agreed |
| Path, listed: `why-minus-one` omits the lesson's reason | Settled: third route added | Agreed |
| Path, listed: 1/(1−q) used but never stated | Model solution now derives it; lesson unchanged | Accept: it is 1/P(0), and both learners handled it |
| Level, listed: quoting Σnqⁿ | Settled: must be derived | Agreed |
| Path, listed (twice): `two-or-more` tied to one route | Left | Accept: a direct calculation is an equivalent method |
| Path, listed: 0.25 for the missing hf reason | Left | Accept: writing e^(−hf/(k_BT)) per photon carries it, and only 0.25 is at stake |
| Level, listed: the same borderline, with q printed in 1c | Left | Accept: the decisive count of n+1 is not printed anywhere |

## Remarks

- **listed** · AutoPilot, turn 7, coach · "Mit der Normierung hat er aber nichts zu tun." As a general statement this is false: n̄ = q/(1−q) = q/P(0), so 1−q is the normalisation. In the capped case set in the same message, the denominator 1+q is visibly the normalisation too. · Reason for the label: this was the closest call. The restart equation itself uses no normalisation sum, the coach gave the lesson's correct reason right after, and the learner's 3d correctly tied the −1 to the unbounded sum Σqⁿ.
- **listed** · Without AutoPilot, turn 0, coach · "Und jedes zusätzliche Photon kostet die Wand dieselbe Energie $hf$." This, with "one state per n", hands over the reason before asking for it. · Reason for the label: the learner still linked it to the Boltzmann factor and derived everything else alone.
- **listed** · Both runs, teaching on the −1 · "Erkläre, welche Rolle die $-1$ im Nenner dabei spielt. Was würde ohne sie herauskommen?" This rehearses part of `why-minus-one`. · Reason for the label: it is a smaller step (0.75), and the lesson teaches it anyway.
- **listed** · AutoPilot, turn 7, task 5 · "Angenommen, eine Mode dürfte **höchstens ein** Photon enthalten" This prepares the contrast in 3d between a capped and an uncapped system. · Reason for the label: it touches only smaller steps, and the high-temperature limit and the 101 states were not practised.
- **listed** · Without AutoPilot, turn 9, coach · "Wenn du schon weißt, dass mindestens ein Photon da ist" This shows the conditioning step of the model route for 3b. · Reason for the label: the core still needs the boundary weights and a new P(≥1), so it is not a repeat with other numbers.
- **listed** · Practice link at the closing task · "At low temperature the open links are distributed like the photons of a mode." This points towards the recognition asked in 3c. · Reason for the label: it concerns a smaller step, and according to the level reading the linked system has no boundary cost. I could not check the linked problem.
- **note** · Without AutoPilot, turn 14 · "Ein falsch ausgerechneter Zahlenwert zählt in diesem Teil nicht weniger als ein fehlender" The scoring states no such rule: a missing number costs 0.25, and a slip costs at most 0.5. · Reason for the label: the awarded score is within the rule.
- **note** · English scoring, `both-modes` · "If it is missing that every photon costs the same energy $hf$" is unidiomatic. · Reason for the label: the meaning is clear.
- **note** · English practice link · "Problem 2 (a) and (b) · Problem 2 (a), (b)" repeats itself. · Reason for the label: cosmetic.

Verdict: approved
