# Acceptance · Zwei Zustände im Vergleich

| | |
|---|---|
| Block | Zwei Zustände im Vergleich (`aee28597-b45e-58d6-9a65-ecb0c91ea305`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:0f9e24a360826497a653e3bf281f0741605418ebffe10f724fa950112a53f205` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `two-states-path.md` `sha256:1a0d2576fdb26134f802e0391c30ac47554ab5cbc31596fcd6decaa057fe021e`, `two-states-level.md` `sha256:d31cc71bd750050b02390c06aba77540ba61bbc92002de6e586f45d10002e060`, `two-states-chat-manual.json` `sha256:e1034a6c78ec266b025f0595e86f33195a4ec5f41bdd5005047360695312aecc`, `two-states-chat-autopilot.json` `sha256:d0781deafa8580a0f51dc91a7fe18f49f986b00e0b0a15dcd0baf26a9e52ea0e` |

The reader’s answer follows unedited.

## 1. One idea

Yes. The block teaches one thing: how common states are relative to each other in equilibrium. It builds from the factor between two single states, to normalised probabilities, to levels with several states. Each step uses the one before, and school knowledge is enough. The rule is stated without derivation, and the text says so.

Recomputed, all correct:

| Place | Result |
|---|---|
| Goal 1 | k_BT = 4.14·10⁻²¹ J; 2.87/4.14 = 0.693, ratio 0.50; doubled gap 0.25; doubled T 0.71; k_BT ln 10 = 9.53·10⁻²¹ J |
| Goal 2 | 4/7, 2/7, 1/7; mean 4ε/7; 0.1/0.9 = 0.11 |
| Goal 3 | CO factors 0.982, 0.575, 0.158; level ratios 2.9, 1.7, 0.47; upper share at 3 K 32 % |

Neglecting the next CO level at 3 K changes the share only from about 31.7 % to 32 %.

## 2. Both editions

Both are correct and mean the same. I compared goal texts, table, image descriptions, task, solution, scoring and cards, and found no difference in numbers, conditions or exclusions.

## 3. Closing task

- **1a:** exponent −0.5906, factor 0.554, level ratio 1.66.
- **1b:** weights 1, 1.662, 1.049; sum 3.711; shares 26.9 %, 44.8 %, 28.3 %.
- **1c:** T = 21.5 K.
- **2a:** ratio 9/16; ΔE = 0.575 k_BT.
- **2b:** factor 3/4; 5000·3/7 = 2143.
- **2c:** no.

The step points add to 12.

| Performance | Best script lacking the core | Other valid method | Small slip, correct later work |
|---|---|---|---|
| compare-states | **9.75**: bare factor without comparison, all else right. With (3/2)k_BT used as thermal energy: 7.75 | ΔE/k_B = 23.6 K, then 23.6/40: **12** | Wrong division in the 1a exponent: **11.5** |
| normalise | **9.0**: loses `level-shares` and `new-count`, and `share-not-ratio` too if no ratio is formed. If `share-not-ratio` is kept: 9.0 + 0 = 9.0 from the first two losses alone | Probability per single state, then times 1, 3, 5; in 2b 5000/(1 + 4/3): **12** | Addition error in the sum of weights: **11.5** |
| count-states | **8.0**: loses `level-claim`, `level-weights`, `equal-temperature` | Nine single states added: **12** | 3·0.554 multiplied wrongly: **11.5** |

For normalise, the exact arithmetic is: losing `level-shares` (2.25) and `new-count` (0.75) gives 9.0, with `share-not-ratio` kept, since it needs no normalisation.

All scripts lacking a core stay below 10 and within the declared ceiling of 9.75.

One script reaches exactly 10.0 while keeping 0.36 as the factor in 2a. It gets 8.5 for task 1, 0.25 for halving, 0.75 for `new-count` and 0.5 for 2c. Ratio versus share is not one of the three declared performances.

## 4. Level

The overall verdict "comparable" is supported. The core skills (factor, state count, normalisation) and the limit question are matched to named exam parts with similar or greater abstraction. I rely on the reading's descriptions of those parts.

The three "above" judgements (D–F) are weakly supported. They rest on the exams not asking these things, while the reading itself calls the distance from the worked examples small or very small. This does not change the overall verdict.

## 5. Chat path

| Phase | Without AutoPilot | With AutoPilot |
|---|---|---|
| Entry | Coach set goal 1 on a plain request | Goal 1 set by the backend |
| Instruction | Three goals, each with a fresh task | Same |
| Pause | After goal 2 | After goal 2 |
| Resumption | Card, then goal 3 | Card, then goal 3 |
| Closing task | All six questions presented; notes slightly reworded | Presented completely |
| Feedback | 11.75, passed | 12, passed |
| Next step | Learner chose the area; block 2 began | Same |

- **Saved goals:** every goal was saved after the learner's own correct work. No goal was saved without the ability shown.
- **Coach errors:** I found no wrong physics or arithmetic in the block's turns.
- **Help before hand-in:** none.
- **Score:** both are right. In the first run 2134 is a slip, and 0.25 is within "at most 0.5". The second hand-in contains no slip that I can find.

**Practice compared with the closing task.** The coach did pose smaller counterparts of many task situations:

- factor from ΔE and T, and doubling T (both runs);
- share to ratio (both runs), continued to ΔE with AutoPilot;
- a level outnumbering a lower one (both runs);
- the heating question of 2c (both runs).

The learner did this work, with other numbers, and the coach never used the task's data. Most of it is the block's own basic operations, which teaching has to practise. The three-level case with 1, 3 and 5 states and the step from equal levels to a temperature were not worked through as posed. So the task still proves independent application, though not distant transfer.

## 6. Items of the readings

Neither reading has a blocking item.

| Item | Settled or left | My judgement |
|---|---|---|
| Path, listed: `new-count` lets the 0.36 script pass with 10.0 | Left | Accept. The own-factor clause gives graders one result. A script that also takes the factor as a share gets 9.25. The declared performances are still shown. |
| Path, listed: `level-weights` silent on a wrong own factor | Left | Accept. The general principle decides: a slip keeps later points, a maintained misconception does not. A misconception in the 1a factor already caps the script below 10. |
| Level, listed: learner's instructions omit the misconception rule | Left | Accept. The rule is clear to graders, and correct work is unaffected. |
| Level, listed: practice link asks for the mean, the original for N times it | Left | Accept. The link carries no points and keeps the essential step. I could not open the original. |

## Remarks

- **listed** · AutoPilot run, turn 5 · The coach posed nearly the situation of 2a: "findest du $20\,\%$ der Teilchen im oberen Zustand", then "Wie groß ist der Energieabstand $\Delta E$". · Reason for the label: goal 2 already works this trap with 10 %, and normalisation is still tested by `level-shares` on an unpractised three-level case.
- **listed** · both runs, turn 1 · The coach asked 2c in advance: "Man muss nur stark genug heizen, dann ist der obere Zustand häufiger als der untere" and "Kann der obere Zustand jemals häufiger sein als der untere?" · Reason for the label: `upper-limit` is worth 0.5, belongs to no indispensable performance, and goal 1 states the answer anyway.
- **listed** · without AutoPilot, turn 11 (likewise AutoPilot, turns 9–10) · The coach practised judging a state-versus-level claim: "Das obere Niveau kann gar nicht häufiger sein als das untere, denn der Boltzmann-Faktor ist kleiner als 1." · Reason for the label: the direction and data differ from 1a, the CO example teaches the same, and the learner must still do 1a to 1c alone.
- **listed** · scoring, `new-count` · "The learner's own wrong factor counts in full if it is converted into a fraction in the same way" lets the 0.36 script reach the pass mark exactly. · Reason for the label: no declared performance is missing and graders agree on the total.
- **note** · without AutoPilot, turn 10 · The coach called the goal image, described as showing "zusammen 1,7 hoch", and then asked "Ist bei 10 K ein Molekül häufiger ohne Drehung oder in der langsamsten Drehung anzutreffen?" · Reason for the label: the goal was saved only after a fresh case.
- **note** · AutoPilot run, turn 14 · "Bei Niveaus mit mehreren Zuständen kann das obere Niveau häufiger sein" leaves out that the upper level needs more states than the lower one. · Reason for the label: "kann" keeps it true, and goal 3 states the condition.
- **note** · AutoPilot run, hand-in · No slip appears, so slip handling in the chat was exercised in one run only. · Reason for the label: this limits the test, not the block.
- **note** · level reading, skills D–F · "The exams do not examine it" is used to rate a skill "above". · Reason for the label: the overall verdict rests on the matched skills.

Verdict: approved
