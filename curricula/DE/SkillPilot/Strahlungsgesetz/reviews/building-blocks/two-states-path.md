# Reading of the path · Zwei Zustände im Vergleich

| | |
|---|---|
| Block | Zwei Zustände im Vergleich (`aee28597-b45e-58d6-9a65-ecb0c91ea305`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:0f9e24a360826497a653e3bf281f0741605418ebffe10f724fa950112a53f205` |
| priorKnowledgeSha256 | `sha256:4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

## The path

I found no numerical or physical error. There is no blocking gap; three minor points are listed at the end.

### Goal 1: compare two states with the Boltzmann factor

- **Teaches:** reservoir, ground and excited state, thermal equilibrium, $P_2/P_1=e^{-\Delta E/(k_BT)}$, thermal energy $k_BT$.
- **Carried by:** a worked number (ratio 0.50 at 300 K), three doubling experiments, the inversion for $\Delta E$ and for $T$, two limiting cases and the two-curve picture. The rule itself is stated without a reason, and the text says openly that the reason comes in the next two blocks.
- **Learner can then:** compute a ratio, invert it, predict the effect of changing $\Delta E$ or $T$, and check the result against the limits.
- **Example to method:** the forward direction is explicit, since the general formula comes first. The inversion is shown only for the ratio 0.1.

### Goal 2: from ratios to probabilities

- **Teaches:** normalisation, weights, mean energy, fraction in a large sample equals probability, and recovering the factor from measured fractions.
- **Carried by:** the reason (the system is always in one of its states), the two-state count (one up, two down), the three-state table and the picture.
- **Learner can then:** turn any small set of single states into probabilities, check them, form a mean energy, and avoid dividing by the total when a ratio is wanted.
- **Example to method:** explicit. "Gib dem Zustand … das Gewicht 1 … Teile dann jedes Gewicht durch die Summe" is a general recipe. The mean energy has a verbal rule ("Jede Energie zählt so oft, wie sie vorkommt") and one example, which is enough.

### Goal 3: states of equal energy

- **Teaches:** energy level, number of states $g$, level ratio $(g_2/g_1)\,e^{-\Delta E/(k_BT)}$, level weights, and dividing by $g$ before comparing with the bound 1.
- **Carried by:** adding the probabilities of states that are equally likely, the CO example at three temperatures and the bar picture.
- **Learner can then:** compute level ratios and level fractions, and explain why a higher level can be more frequent than a lower one.
- **Example to method:** explicit, both for the ratio (formula) and for the fractions ("das Gewicht eines Niveaus ist jetzt die Zahl seiner Zustände mal dem Boltzmann-Faktor").

### Numbers recomputed

| Statement in the text | My value | Verdict |
|---|---|---|
| $k_BT$ at 300 K $=4.14\cdot10^{-21}$ J | $4.14\cdot10^{-21}$ J | correct |
| Exponent $-0.693$, ratio 0.50 | $-0.6932$; 0.500 | correct |
| Double $\Delta E$: 0.25; double $T$: 0.71 | 0.250; 0.707 | correct |
| $k_BT\ln10=9.5\cdot10^{-21}$ J | $9.53\cdot10^{-21}$ J | correct |
| Picture: at 600 K, ratio ½ at twice the distance | $5.74\cdot10^{-21}$ J | correct |
| Three states: 4/7, 2/7, 1/7; mean $\tfrac47\varepsilon$ | same | correct |
| $0.1/0.9=0.11$ | 0.111 | correct |
| CO, 300 K: 0.98 and 2.9 | 0.982 and 2.95 (2.94 from the rounded 0.98) | correct |
| CO, 10 K: 0.57 and 1.7 | 0.575 and 1.72 | correct |
| CO, 3 K: 0.158 and 0.47 | 0.158 and 0.474 | correct |
| CO, 3 K: 32 % in the upper level | 32.1 % | correct |

On "only these two levels count at 3 K": the text gives no data for the next level. Using the rotor values from my own knowledge (energy $3\,\Delta E$, five states), it holds about 1.3 % of the molecules. The upper fraction then becomes 31.7 %, which still rounds to 32 %.

### Order, and things used before they are explained

The order helps: ratio, then normalisation, then counting states. Each step needs the one before. The word "einzelner Zustand" is stressed in goal 1 although its contrast, the level, comes only in goal 3 (see Gaps). Nothing else is used before it is explained. The forward references at the end of goal 3 (gas speeds, oven modes) are not needed for anything here.

### Closing task against the path

| Item | Closest model in the path | What is new |
|---|---|---|
| 1a | Goal 3, CO at 10 K: factor per state, then times three | Other data. The learner judges someone else's conclusion instead of reading the result. |
| 1b | Goal 3, "Vom Niveau zum Anteil", with the three-row table of goal 2 | Three levels with $g=1,3,5$ at once. The path never combines three rows with degeneracy, but the rule covers it. |
| 1c | Goal 3, "Vorsicht bei der Umkehrung", with goal 1, $T=\Delta E/(k_B\ln 10)$ | The real combination in this task: set the level ratio to 1, get 1/3 per state, solve for $T$. |
| 2a | Goal 2, "Rückwärts gelesen" (10 % / 90 %), then goal 1 inversion | Almost only the numbers. The result is asked in units of $k_BT$. |
| 2b | Goal 1, doubling $T$ takes the square root; goal 2, normalisation | Chaining the two, then converting to a particle number. |
| 2c | Goal 1, last paragraph on limits | Essentially nothing. The answer is stated there, and the learner has to supply the reason. |

2a and 2c are very close to their models, so they show less independent transfer than 1a to 1c. This concerns how demanding the task is, not a gap in the path. Part A shows no points per item, so I could not check how the 12 points and the pass mark of 10 are distributed.

## Your own solution

### 1. Carbon atoms

Levels: $g=1$ at energy 0, $g=3$ at $3.26\cdot10^{-22}$ J, $g=5$ at $8.62\cdot10^{-22}$ J. The atoms are in equilibrium with the gas, so the gas is the reservoir.

**a)** $k_BT=1.38\cdot10^{-23}\cdot40=5.52\cdot10^{-22}$ J.

$$\frac{P_{\text{one middle state}}}{P_{\text{ground}}}=e^{-3.26/5.52}=e^{-0.5906}=0.554$$

Each single middle state is a little more than half as frequent as the ground state. The middle level consists of three such states of equal energy, so their probabilities add:

$$\frac{P(\text{middle level})}{P(\text{lowest level})}=3\cdot0.554=1.66$$

The conclusion is wrong. It takes the ratio per state for the ratio of the levels. The middle level is about 1.7 times as frequent as the lowest one.

**b)** Factor of one top state: $e^{-8.62/5.52}=e^{-1.5616}=0.2098$.

| Level | Weight $g\cdot$factor | Fraction |
|---|---|---|
| lowest | 1 | $1/3.711=26.9\,\%$ |
| middle | $3\cdot0.554=1.662$ | $1.662/3.711=44.8\,\%$ |
| top | $5\cdot0.2098=1.049$ | $1.049/3.711=28.3\,\%$ |
| sum | 3.711 | 100 % |

Check: $44.8/26.9=1.66$, as in a).

**c)** The two levels are equally frequent:

$$3\,e^{-\Delta E/(k_BT)}=1\;\Rightarrow\;\frac{\Delta E}{k_BT}=\ln 3\;\Rightarrow\;T=\frac{\Delta E}{k_B\ln3}=\frac{3.26\cdot10^{-22}}{1.38\cdot10^{-23}\cdot1.0986}\ \text{K}=21.5\ \text{K}$$

The top level does not disturb this, because it does not change the ratio of the other two.

### 2. Two-state sample

**a)** 1800/5000 is the fraction in the upper state, that is, a probability. The Boltzmann factor is the ratio of upper to lower. There are $5000-1800=3200$ particles below:

$$e^{-\Delta E/(k_BT)}=\frac{1800}{3200}=\frac{9}{16}=0.5625$$

$$\Delta E=k_BT\ln\frac{16}{9}=0.575\,k_BT$$

**b)** The energy difference stays the same. Doubling $T$ halves the exponent, so the new factor is the square root of the old one: $\sqrt{9/16}=3/4$.

The weights are 1 and 3/4, so $P_{\text{upper}}=\dfrac{3/4}{7/4}=\dfrac37$.

The expected number is $5000\cdot\tfrac37\approx2143$. Check: $2143/2857=0.75$.

**c)** No. $\Delta E>0$ and $T>0$, so the exponent $-\Delta E/(k_BT)$ is negative at every temperature. Hence $P_{\text{upper}}/P_{\text{lower}}<1$. Heating moves the ratio towards 1 but never reaches or exceeds it. The upper fraction approaches one half from below, here at most about 2500 of 5000 particles.

I needed nothing beyond what the path teaches, and I would not prefer another method.

## Gaps

No blocking gap: every item can be solved from the three goal texts and the school knowledge listed. Three minor points:

1. **State and level are separated late (minor).** Goals 1 and 2 say "einzelner Zustand" without saying that several states can share one energy. A learner who knows "energy levels of an atom" from school may read the factor as a ratio of levels until goal 3 corrects this. One sentence in goal 1 would prevent it, for example: "Several states can have the same energy; the factor compares single states, more on this in goal 3."

2. **The inversion is not written in general form (minor).** Goal 1 solves backwards only for the ratio 0.1. Items 1c and 2a need other ratios (1/3 and 9/16). School logarithms are enough, but adding $\Delta E=k_BT\ln(P_1/P_2)$ would make the step from example to method explicit.

3. **No example with a degenerate lowest level (minor).** The formula has $g_2/g_1$, but in CO and in the closing task $g_1=1$. A learner could come to use only $g_2$ and not notice. This has no effect on this closing task. One short line with numbers, such as $g_1=2$ and $g_2=6$, would cover it.

## Call 2 · part A, the answer of call 1 and part B

# Review, step 2: block 1, “Zwei Zustände im Vergleich”

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|---|---|---|---|
| 1a, factor per state | 0.554 | 0.55 (exponent −0.59) | agree |
| 1a, judgement | wrong; the middle level is 1.66 times as frequent as the lowest | wrong; 1.66 | agree |
| 1b | 26.9 %, 44.8 %, 28.3 % | 27 %, 45 %, 28 % | agree, rounding only |
| 1c | 21.5 K | 21.5 K | agree |
| 2a, error | 0.36 is a share of all particles; the factor is 1800/3200 = 9/16 | same | agree |
| 2a, energy gap | 0.575 k_BT | 0.58 k_BT | agree (ln(16/9) = 0.5754) |
| 2b | factor 3/4, share 3/7, about 2143 | 3/4, 3/7, about 2140 | agree, rounding only |
| 2c | no; factor below 1, share below ½ | same | agree |

The level data match the fine-structure levels of neutral carbon as I know them (about 16.4 and 43.4 cm⁻¹, with 1, 3 and 5 states).

## 2. My grade

| Step | Evidence in my solution | Points |
|---|---|---|
| `ratio-single` | exponent −0.5906, factor 0.554 | 2.25 / 2.25 |
| `level-claim` | wrong; 3 · 0.554 = 1.66; state and level confused | 2.25 / 2.25 |
| `level-weights` | 1.662 and 1.049 | 0.5 / 0.5 |
| `level-shares` | divided by 3.711 | 2.25 / 2.25 |
| `equal-temperature` | 3e^(−ΔE/k_BT) = 1, 21.5 K | 1.25 / 1.25 |
| `share-not-ratio` | share recognised, 1800/3200 | 0.75 / 0.75 |
| `gap-from-ratio` | k_BT ln(16/9) | 0.75 / 0.75 |
| `doubled-temperature` | exponent halves, 3/4 | 0.75 / 0.75 |
| `new-count` | 3/7, 2143 | 0.75 / 0.75 |
| `upper-limit` | ratio below 1 at every T | 0.5 / 0.5 |
| **Total** | | **12 / 12** |

## 3. Fair grading

### (a) Other correct methods

All of these should get full points under “Gleichwertige richtige Wege”:

- **1a:** Form ΔE/k_B = 23.6 K and take the exponent as 23.6/40, or put all numbers into one exponent. Either one is the comparison with k_BT.
- **1a and 1b:** Treat nine single states and add them instead of multiplying by g.
- **1b:** Compute the probability per state first (0.269, 0.149, 0.056), then multiply by 1, 3 and 5.
- **1c:** Scale from a): T = 40 K · 0.591/1.099.
- **2a:** Solve f/(1+f) = 0.36, which gives f = 0.5625.
- **2b:** Solve n/(5000−n) = 3/4. Or compute the new exponent 0.288 numerically, which shows the halving.
- **2c:** Argue that the factor approaches 1 from below as T grows. Or argue that more particles above than below would need a negative T.

I found no correct method that loses points.

### (b) Small slips

| Slip | Cost | Total |
|---|---|---|
| Rounding (0.55, or 2140 against 2143) | 0 | 12 |
| Power of ten in k_BT in 1a, then used consistently | 0.5 in `ratio-single` | 11.5 |
| Sign in the exponent in 1a | 0.5 | 11.5 |
| Addition error in the sum of weights | 0.5 in `level-shares` | 11.5 |
| 5000 − 1800 = 3300 | at most 0.5 in `share-not-ratio`; later steps count | 11.5 |
| Missing unit K in 1c | at most 0.5 | at least 11.5 |

Slips are treated proportionately.

### (c) Omission probes

**Without `compare-states`.** The script uses (3/2)k_BT as the thermal energy, a plausible carry-over from the mean kinetic energy.

- 1a: factor 0.67; level 2.02 times as frequent, so the claim is wrong.
- 1b: shares 21 %, 42 %, 37 %.
- 1c: sets the factor to 1/3 and gets 14.3 K.
- 2a: 1800/3200, ΔE = 0.86 k_BT.
- 2b and 2c: correct.

Points: 0 + 2.25 + 0.5 + 2.25 + 0.5 + 0.75 + 0 + 0.75 + 0.75 + 0.5 = **8.25**. It is 7.75 if a grader refuses `level-weights`, and 9.0 if a grader also gives the solving part of 1c. **Fails.**

**Without `normalise`.** Everything is right, but 1b stops at the weights 1, 1.66 and 1.05, and 2b takes 3/4 as the share (3750 particles).

Points: 2.25 + 2.25 + 0.5 + 0 + 1.25 + 0.75 + 0.75 + 0.75 + 0 + 0.5 = **9.0**. **Fails.**

**Without `count-states`.** The claim in 1a is accepted. The weights in 1b are 1, 0.55 and 0.21, giving 57 %, 31 % and 12 %. Item 1c finds no temperature. Question 2 is correct.

Points: 2.25 + 0 + 0 + 2.25 + 0 + 0.75 + 0.75 + 0.75 + 0.75 + 0.5 = **8.0**. **Fails.**

All three stay below 10 and within the declared ceiling of 9.75. The ceiling holds robustly because each performance has one step worth 2.25 points that is lost entirely.

**Further parts a passing script can miss** (up to 2 points):

| Missed | Total |
|---|---|
| all of 1c | 10.75 |
| all of 2b | 10.5 |
| all of 2b and 2c | 10.0 |
| all of 2a and 2c | 10.0 |
| the share-versus-ratio error, kept throughout question 2 | 10.0 |

The last case is the notable one. Question 1 is fully right (8.5). The script keeps 0.36 as the factor, so `share-not-ratio` and `gap-from-ratio` get 0. In 2b it halves the exponent (0.25), gets the factor 0.6, and converts it to 0.6/1.6, or 1875 particles (0.75 through the own-factor clause). Item 2c is right (0.5). The total is 10.0, a pass.

## 4. Gaps

My three minor points from step 1 still stand, as notes only. None affects the closing task:

- State and level are separated late.
- The inversion is shown only for the ratio 0.1.
- No example has a lowest level with more than one state.

The model solution and the scoring use nothing that was not taught. They demand nothing beyond the task together with its instruction to write down working and reasons.

## 5. Cards

All three cards are correct and match the lessons.

- **Card 1** gives the ratio for single states and the role of ΔE against k_BT, as in goal 1.
- **Card 2** gives the weight recipe of goal 2, and 2/3 and 1/3 are right.
- **Card 3** gives the level formula of goal 3 and keeps the distinction between state and level.

## Findings

- **listed** · Scoring, `new-count` with pass mark 10 · A script that never finds the error in 2a and keeps 0.36 as the factor still passes with exactly 10.0, helped by the clause “Ein eigener falscher Faktor zählt voll, wenn er ebenso in einen Anteil umgerechnet wird.” If that clause excluded the uncorrected factor from 2a, the script would get 9.25. · Reason for the label: the three declared performances are still proven, the reverse reading is not part of the ability stated for goal 2, and graders following the text reach the same 10.0.
- **listed** · Scoring, `level-weights` · “$3\cdot0{,}55\approx1{,}66$ für das mittlere ($0{,}25$) und $5\cdot0{,}21\approx1{,}05$ für das oberste” does not say whether a learner's own wrong factor counts, although `level-claim`, `level-shares` and `new-count` do say so. After a retained error in the factor, graders may differ by up to 0.5. · Reason for the label: when the error is in the factor formula, `ratio-single` is lost too, so the script fails under either reading.
- **note** · Indispensable performances, `compare-states` · The step list “`ratio-single`, `gap-from-ratio`, `doubled-temperature`” omits `equal-temperature`, whose solving part also needs ΔE compared with k_BT. The “partial points 1.5” are generous, since `gap-from-ratio` can hardly be earned without that comparison. · Reason for the label: both are declared as upper bounds, and the ceiling still holds.
- **note** · Goal 1 · “Für zwei einzelne Zustände mit den Energien $E_1$ und $E_2=E_1+\Delta E$ gilt” stresses single states before the text has said that several states can share one energy. · Reason for the label: goal 3 resolves this, and the closing task says “einzelner Zustand” where it matters.
- **note** · Goal 1, “Rückwärts gelesen” · The inversion is worked only for one ratio, “Beobachtest du bei $300\,\mathrm K$ den oberen Zustand zehnmal so selten wie den unteren”, with no general form. · Reason for the label: school logarithms are enough for the ratios 1/3 and 9/16.
- **note** · Goal 3 · “Hat das untere Niveau $g_1$ und das obere $g_2$ Zustände” is never followed by an example with $g_1>1$. · Reason for the label: the formula and card 3 state the quotient correctly, and the closing task has $g_1=1$.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions, block 1

I found no difference in meaning, numbers or scoring. I recomputed the values by hand. The remarks under “Divergences” are all matters of style.

## Frame, goal texts and pictures

| Place | What I compared | Result |
|---|---|---|
| Course head, block title, part title, big question | Wording and numbering (1 of 14, Part I) | Same |
| Goal 1: title and can-do statement | Action, object, “single state”, interpretation via gap and thermal energy | Same |
| Goal 1: setup paragraph | Reservoir, ground and excited state, exchange only with the reservoir, not driven, equilibrium, $E_2=E_1+\Delta E$, $k_B$, forward reference to the next two blocks | Same |
| Goal 1: example and three bullets | 300 K, the two energies, exponent, 0.50, 0.25, 0.71, doubling both | Same |
| Goal 1: working backward, two limits | Ratio 0.1, both solved forms, both limiting cases, range 0 to 1 for $\Delta E>0$ | Same |
| Goal 2: text | Normalisation condition, two states, weight rule, three-state setup, mean energy, two-state sample with 10 % | Same |
| Goal 2: table | Three headers and nine entries, sum 7/4 | Same |
| Goal 3: level paragraphs | Definition of level, addition and multiplication, $g_1$, $g_2$, competing influences | Same |
| Goal 3: carbon monoxide | $\Delta E$, three temperatures, factors, level ratios, share at 3 K, warning about 10 K, radio astronomy | Same (one style note) |
| Goal 3: reasoning backward, outlook | Division by number of states, limit 1 per state, speed versus velocity, frequency band and vibration patterns | Same (one style note) |
| “Builds directly on” (goals 2 and 3), prior knowledge | References and statement “none” | Same |
| Three goal images | Titles and descriptions, including 300 K and 600 K, weights and probabilities, 1, 0.57 and 1.7 | Same |

## Formulas and numbers (same in both editions)

| Quantity | Recomputed | Text |
|---|---|---|
| $k_BT$ at 300 K; $2.87/4.14$ | $4.14\cdot10^{-21}$ J; 0.693 | agrees |
| $k_BT\ln10$ | $9.53\cdot10^{-21}$ J | agrees |
| CO factors at 300, 10, 3 K | 0.982; 0.575; 0.158 | agrees |
| CO level ratios; share at 3 K | 2.9; 1.7; 0.47; 32 % | agrees |
| Task 1a: exponent, factor, level ratio | −0.591; 0.554; 1.66 | agrees |
| Task 1b: weights, sum, shares | 1, 1.66, 1.05; 3.71; 26.9 %, 44.8 %, 28.3 % | agrees |
| Task 1c | 21.5 K | agrees |
| Task 2a, 2b | $\ln(16/9)=0.575$; $5000\cdot3/7=2143$ | agrees |
| Displayed formulas, units, decimal signs | Comma in German, point in English, used consistently | agrees |

## Closing task and model solution

| Place | What I compared | Result |
|---|---|---|
| Task 1, stem and a) to c) | Energies, state counts 1, 3 and 5, 40 K, quoted conclusion (“gut halb” / “slightly more than half”), what is asked | Same |
| Task 2, stem and a) to c) | 5000 and 1800, quoted error, multiple of $k_BT$, doubled absolute temperature, reasons required in c) | Same |
| Instructions to the learner | No points for a bare result, equivalent methods, rounding, slip rule with 0.5, follow-through, calculator, no time limit, $k_B$ | Same |
| Practice link | Description, restriction to part (a), source and licence | Same (one note on the label) |
| Catalog description | Three activities, 10 of 12 | Same |
| Grading principles, both paragraphs | Partial credit, bare results, copied information, precedence of exclusions, maintained misconception, own values | Same |
| Model solution 1a to 2c | Every step, value and justification | Same (one style note) |

## Scoring, indispensable performances, cards

| Place | What I compared | Result |
|---|---|---|
| `ratio-single`, `level-claim` | 2.25 P each, conditions, own values, exclusions | Same |
| `level-weights`, `level-shares` | 0.5 P (0.25 + 0.25) and 2.25 P, other reference, own weights, exclusion | Same |
| `equal-temperature`, `share-not-ratio` | 1.25 P (0.5 + 0.75) and 0.75 P (0.25 + 0.5), exclusion | Same (one style note) |
| `gap-from-ratio`, `doubled-temperature` | 0.75 P each, exclusion, 0.25 + 0.5 | Same (one style note) |
| `new-count`, `upper-limit` | 0.75 P and 0.5 P, own wrong factor, exclusion | Same |
| Total | Criteria add to 12, pass mark 10 | Same |
| Three indispensable performances | Names, step lists, goals, partial points 1.5, 1.5 and 1.75, ceiling 9.75 | Same |
| Three cards | Fronts and backs, formulas, example weights | Same |

## Divergences

- **note** · Goal 3, “Vom Niveau zum Anteil” · „Bei $3\,\mathrm K$ kommen noch schnellere Drehungen kaum vor“ · “At $3\,\mathrm K$ even faster rotations hardly occur” · The meaning matches, but “even faster” can at first be read as “even the faster”. Proposed: “At $3\,\mathrm K$, rotations faster than these hardly occur”.
- **note** · Goal 3, “Vorsicht bei der Umkehrung” · „Teile zuerst die Häufigkeit jedes Niveaus durch die Zahl seiner Zustände.“ · “First divide how often each level occurs by its number of states.” · The meaning matches, but the English is awkward. Proposed: “First, for each level, divide how often it occurs by the number of its states.”
- **note** · Model solution 1a · „Das gilt für jeden einzelnen der drei Zustände.“ · “This holds for each single one of the three states.” · Stiff phrasing. Proposed: “This holds for each of the three states individually.”
- **note** · Scoring, `share-not-ratio` · „dass $0{,}36$ der Anteil an allen Teilchen ist“ · “that $0.36$ is the fraction of all particles” · The English leaves the reference less explicit. Proposed: “that $0.36$ is the upper state's fraction of all particles”.
- **note** · Scoring, `doubled-temperature` and `upper-limit` · „Begründet, dass sich der Exponent halbiert“ / „Begründet, dass der Faktor unter $1$ bleibt“ · “Explains that the exponent is halved” / “Explains that the factor stays below $1$” · “Explains that” can sound like merely stating. The general rule on required reasons prevents a scoring difference. Proposed: “Justifies that …” in both places.
- **note** · Practice link, label · „Aufgabe 2 (a) · Problem 2 (a)“ · “Problem 2 (a) · Problem 2 (a)” · The English label repeats itself. Proposed: show “Problem 2 (a)” only once. The heading “Closing task · Closing task” repeats in the same way, in case it comes from the course text and not from the export.

English edition: equivalent
