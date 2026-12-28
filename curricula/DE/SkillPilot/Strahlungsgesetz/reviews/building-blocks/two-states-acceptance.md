# Acceptance · Zwei Zustände im Vergleich

| | |
|---|---|
| Block | Zwei Zustände im Vergleich (`aee28597-b45e-58d6-9a65-ecb0c91ea305`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:7b5e9b77aa711b7cf6f23fbed548fa3ac03f5fc03299ea43bf9e69e7727bc79c` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `two-states-path.md` `sha256:475dcbed5de5b7ca78f32646414ea8d2ebd15d352db12273d0f86d944701b303`, `two-states-level.md` `sha256:27582a1f86519b3a3d1880f4f8805e4e8ce8ce71375b84375a17bbd873579c1d`, `two-states-chat-manual.json` `sha256:f547e45997f68ed904eb5824e86192c4a6fa459c1c7fdcaad7790b3f2db9b75b`, `two-states-chat-autopilot.json` `sha256:b3b334fc8cd6fae45c490a39c7c2e01b8d596581b6365e9411516f763acd34be` |

The reader’s answer follows unedited.

# Independent M9 review: "Comparing two states" (two-states)

## 1. One idea

Yes. The block teaches one idea, how much rarer a state is when it costs more energy, and builds it in three steps:

- the ratio for two single states,
- normalising the ratios into probabilities,
- counting the states that share an energy.

Each step uses only what came before it. No prior block is needed, and the unproved status of the Boltzmann rule is stated openly. The closing task asks for all three steps together, on new data.

I checked the worked numbers by hand: the 300 K example, the inversion at ratio 0.1, the table giving 4/7, 2/7, 1/7, and the carbon monoxide values at 300, 10 and 3 K. They hold.

## 2. Both editions

Both are correct and equivalent. I compared goals, task, scoring, performances and cards and found no difference in conditions, numbers or point rules. Call 3 lists no divergence, so none is left to resolve.

## 3. Closing task

The model solution is correct:

- **1a:** factor 0.554, level ratio 1.66.
- **1b:** 26.9 %, 44.8 %, 28.3 %.
- **1c:** 21.5 K.
- **2:** ratio ¼, ΔE = 1.39 k_BT, about 1667 particles, and the upper state never becomes the likelier one.

The points add to 12. In the scripts below, every step not named earns full points.

### `compare-states` (declared ceiling 9.75, pass mark 10)

- **Omission in the main step:** bare 0.554 and 0.210, everything else right. `ratio-single` gets 0, `level-claim` keeps 2.25 through the own-value clause. Total **9.75**, fail.
- **No comparison of ΔE with k_BT anywhere:**
  - `ratio-single` 0 and `gap-from-ratio` 0.
  - `equal-temperature` 0.5 (factor ⅓ set up but not solved).
  - `doubled-temperature` at most 0.5 (square-root rule only).
  - The total is at most **8.0**, fail.
- **Bypass:** none. Deriving the factor from θ = ΔE/k_B, or by rescaling in temperature, is still the required comparison.
- **Other method:** e^(−23.6 K/40 K) in 1a, and in 2b the new exponent 1.386/2. Score **12**.
- **Slip with consequences:** k_BT = 5.25·10⁻²² J gives 0.537, a level ratio of 1.61, a top weight of 0.97 and shares of 27.9, 45.0 and 27.0 %. Only `ratio-single` loses 0.5. Score **11.5**.

### `normalise` (declared 9.75)

- **Omission in the main step:** bare shares in 1b but correct normalising in 2b. `level-shares` gets 0. Total **9.75**, fail.
- **Never divides by a sum:** bare shares, and ½ taken as the share in 2b. `level-shares` 0 and `new-count` 0; `share-not-ratio` keeps 0.75. Total **9.0**, fail.
- **Bypass:** none for `level-shares`.
- **Other method:** x + 1.66x + 1.05x = 1. Score **12**.
- **Slip with consequences:** 5000 − 1000 = 3000 gives a ratio of ⅓, ΔE = 1.10 k_BT, a new factor of 0.577 and 1830 particles. `share-not-ratio` loses at most 0.5 and later steps keep their points. Score at least **11.5**.

### `count-states` (declared 9.75)

- **Omission in the main step:** no multiplication by 3 in 1a, correct counting elsewhere. `level-claim` gets 0. Total **9.75**, fail.
- **Never counts states:** weights 1, 0.554, 0.210. `level-claim`, `level-weights` and `equal-temperature` get 0; `level-shares` keeps 2.25 on own weights. Total **8.0**, fail.
- **Bypass:** none. Asserting "there are three states" without multiplying earns nothing.
- **Other method:** add 0.554 three times; in 1c require each middle state to be ⅓ as common. Score **12**.
- **Slip with consequences:** 3 · 0.554 = 1.56 gives a sum of 3.61 and shares of 27.7, 43.2 and 29.1 %. Only `level-claim` loses 0.5. Score **11.5**.

### Verdict on the numbers

All three ceilings are true upper bounds below the pass mark. They are loose, because the declared partial points include steps that themselves use the core. The error runs in the safe direction and does not overstate the evidence.

### A further part that a passing script can miss

A script that keeps 0.2 as the Boltzmann factor, halves the exponent, and then normalises √0.2 correctly loses `share-not-ratio` (0.75), `gap-from-ratio` (0.75) and 0.5 of `doubled-temperature`. It passes with **10.0**.

I do not treat this as a missing indispensable performance, for these reasons:

- The inverse direction is the secondary clause of goal 2.
- The script must be flawless everywhere else.
- A learner who holds the misconception consistently also reads √0.2 as the share (2236 particles). They lose `new-count` too and fail with **9.25**.

## 4. Level

Comparable. This rests on the level reading, since I cannot open the linked exams.

- The Boltzmann factor, level counting and normalising match the exam steps.
- The inverse questions and the two judgements of flawed claims go beyond them.
- The exams' general symbolic expressions are more abstract than the numerical 1b.

This does not put the block clearly below the exams.

## 5. Chat path

Both modes are complete. I found no phase failure.

| Phase | AutoPilot off | AutoPilot on |
|---|---|---|
| Entry | Goal 1 started on request, no early verdict | Backend chose goal 1 |
| Instruction | Each goal saved only after correct work on new data, including the inverse directions | Same; one wrong number and one look ahead to goal 3 (see remarks) |
| Pause and resumption | State kept; resumed before goal 3 with the choice of cards or next goal | State kept; card first, then goal 3 |
| Assessment | Whole task shown, no help or judgement before the hand-in | Same |
| Feedback | 11.5 of 12; my own grading agrees | 12 of 12; my own grading agrees |
| Next step | Learner asked for a recommendation; correct next goal | Area chosen in chat, goal by the backend |

On the planned slip (1567 for 1667), deducting 0.5 in `new-count` only is right.

The one recorded finding is Unicode mathematics in AutoPilot-on turns 0 to 2. It is not fixed in these runs. I accept declining it, because it is readable, loses no meaning and concerns the host model.

## 6. Fix items

No reading contains a blocking or fix item, and the English comparison lists nothing. There are four listed items:

| Listed item | Status |
|---|---|
| `level-claim`: after a large slip the level no longer comes out more common | Declined, accepted: the own-value clause gives full credit |
| `level-claim`: wording says multiply, adding is also taught | Declined, accepted: equivalent method |
| `doubled-temperature`: square root without saying the exponent halves | Declined, accepted: the same step in another notation |
| Practice link says "mean energy", the exam asks about the whole set of impurities | Declined, accepted only because it is optional, unscored and the learner reads the original question. The grading-principle reason does not apply to it |

## Remarks
- **note** · share-not-ratio · A script that keeps 0.2 as the Boltzmann factor but normalises correctly in 2b, with everything else flawless, passes with exactly 10, so the pass mark does not protect the inverse half of goal 2.
- **note** · general · The declared partial points (1.5, 1.5, 1.75) are loose: a script lacking the core everywhere reaches at most 8.0, 9.0 and 8.0, so 9.75 is a true but generous upper bound.
- **note** · new-count · Turning a factor of ½ into a share of ⅓ is the worked example of goal 2 and one of the cards, practised just before the task in the AutoPilot-off chat, so this step can be earned by recall.
- **note** · Use the Boltzmann factor to compare how common two states are · The goal's interpreting clause is asked in words only in 2c (0.5 points); a script without 2c scores 11.5, and one without both 1c and 2c still passes with 10.25.
- **note** · Calculate the probabilities of all states from ratios · The mean energy is taught here but not asked in the closing task.
- **note** · Calculate the probabilities of all states from ratios · "Always divide by the fraction in the other state" is worded more generally than its two-state setting; with more states the divisor is the reference state's fraction.
- **note** · level-claim · After a large slip the step's demand that the level be more common cannot be met; the own-value clause settles it, so declining the change is acceptable.
- **note** · level-claim · The zero rule speaks of multiplying although adding the three equal terms is also taught; the equivalent-methods rule covers it.
- **note** · doubled-temperature · A learner may write only the square root without saying that the exponent halves; a careful grader should treat this as the same reason.
- **note** · general · The practice link's short description differs from what the exam part asks (whole set of impurities); it affects no score, but the grading principle cited for declining it does not address it.
- **note** · general · Transfer is near and 1b asks only for numbers at one temperature, while the closest exam parts ask for general expressions; the overall level is still comparable.
- **note** · chat instruction (AutoPilot on, turn 2) · The coach told the learner that the temperature is "more precisely about 1081 K"; the exact value is 1080.5 K, so the learner's 1080 K needed no correction. The mastery judgement is unaffected.
- **note** · chat instruction (AutoPilot on, turns 4 and 5) · The goal 2 check already asked for adding states of equal energy, and the coach then stated 3 · 0.4 = 1.2, the same numbers as the later goal 3 question; goal 2's evidence stands without this, and goal 3 was also shown on other parts.
- **note** · chat instruction (AutoPilot on, turns 0 to 2) · Formulas were written in Unicode instead of TeX; readable and acceptably declined as host behaviour.
- **note** · chat next step (AutoPilot off, turn 14) · The coach named Part I, which contains the block just finished, as the next area; it led to the correct next goal but may sound like a step back.
- **note** · chat assessment · The chats tested only one slip, in the last step of its chain, so follow-through, a different method, a zero rule and a failing script were not observed in live grading.

Verdict: approved
