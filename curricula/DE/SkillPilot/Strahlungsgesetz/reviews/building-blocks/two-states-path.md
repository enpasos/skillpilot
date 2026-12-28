# Reading of the path · Zwei Zustände im Vergleich

| | |
|---|---|
| Block | Zwei Zustände im Vergleich (`aee28597-b45e-58d6-9a65-ecb0c91ea305`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:7b5e9b77aa711b7cf6f23fbed548fa3ac03f5fc03299ea43bf9e69e7727bc79c` |
| priorKnowledgeSha256 | `sha256:4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Independent review: block 1, "Zwei Zustände im Vergleich"

## 1. The path

The big question is how much rarer a state is when it costs more energy. The learner needs no earlier course goals.

### Goal 1: compare two states with the Boltzmann factor

- **Teaches:** heat reservoir, thermal equilibrium, P₂/P₁ = e^(−ΔE/(k_BT)) for two single states, thermal energy k_BT. The rule is stated without justification, and the text says the reason comes in later blocks.
- **Carried by:** the 300 K example with ratio 0.50; the three doubling cases (ΔE, T, both); the backwards reading for ΔE and T at ratio 0.1; the two limits and the bound 0 to 1.
- **Learner can then:** compute a ratio, solve for ΔE or T, predict how the ratio changes when T or ΔE is scaled, and check plausibility.
- **Example to general method:** explicit for the forward direction and for the scaling ("only ΔE compared with k_BT matters"). The inversion is shown only for the ratio 0.1, with no symbolic ratio r. School algebra closes this easily.

### Goal 2: from ratios to probabilities

- **Teaches:** normalisation, the weights recipe for any number of states, mean energy, and inferring the factor from observed fractions.
- **Carried by:** the 2:1 case, the three-state table (1, ½, ¼), and the 10 % / 90 % reading.
- **Learner can then:** get all probabilities of a small system, compute a mean energy, and turn fractions into a Boltzmann factor.
- **Example to general method:** explicit. The recipe is stated before the example, and two checks are named (same ratios, sum 1). The equivalence of share and probability in a large sample is also stated.
- **Wording point:** "Teile also **immer** durch den Anteil des anderen Zustands" is meant for the two-state case in the sentence before it. "Immer" invites over-generalising, since with three or more states there is no single "other" state. The rule that carries over is to divide by the share of the reference state.

### Goal 3: states of equal energy

- **Teaches:** single state versus energy level, the factor g₂/g₁, level weights, and the fact that the bound of 1 holds per state only.
- **Carried by:** CO at 300 K, 10 K and 3 K, then the level shares at 3 K.
- **Learner can then:** compute level ratios and level shares, and explain why a higher level can be more frequent.
- **Example to general method:** explicit, both as a formula and as "weight = number of states × Boltzmann factor, divide by the sum".
- **What is not shown:** shares are worked for two levels only. Three levels need goal 2's recipe combined with goal 3's weights, and the text points there ("wie vorher"). The reverse direction with degeneracy (find T from a level ratio) has no worked example. The warning "divide by the number of states first" plus goal 1's inversion gives it.

### Order

The order 1 → 2 → 3 helps. Each goal adds exactly one thing: a ratio, then normalisation, then multiplicity. Goal 1 says "einzelner Zustand" carefully, so goal 3 refines its bound without contradicting it. I see no step that depends on a later goal.

### Distance to independent application

The closing task stays close to the worked examples:

| Task item | Closest model in the path |
|---|---|
| 1a | CO example (goal 3) |
| 1b | "Vom Niveau zum Anteil" (goal 3), extended to three levels |
| 1c | Inversion (goal 1) combined with level weights (goal 3); the least rehearsed step |
| 2a | 10 % reading (goal 2), with other numbers |
| 2b | "Doubled temperature gives the square root" (goal 1), then normalisation (goal 2) |
| 2c | Limits and bound (goal 1) |

Mean energy, taught in goal 2, is not tested in the closing task. It appears only in the linked practice.

## 2. My solution of the closing task

### 1a

k_BT = 1.38·10⁻²³ J/K · 40 K = 5.52·10⁻²² J

Per single state of the middle level:

x₁ = 3.26·10⁻²² / 5.52·10⁻²² = 0.5906, so e^(−x₁) = **0.554**

Each single middle state is 0.554 times as frequent as the ground state. The conclusion about the level is **wrong**, because the factor compares single states and the middle level has three of them:

P(middle level) / P(lowest) = 3 · 0.554 = **1.66**

The middle level is about 1.7 times as frequent as the lowest.

### 1b

Top level, per state: x₂ = 8.62/5.52 = 1.562, so e^(−x₂) = 0.2098.

| Level | Weight | Share |
|---|---|---|
| lowest | 1 | 1/3.711 = **26.9 %** |
| middle | 3 · 0.554 = 1.662 | **44.8 %** |
| top | 5 · 0.2098 = 1.049 | **28.3 %** |
| sum | 3.711 | 100.0 % |

### 1c

Equal frequency of the two levels means:

3 · e^(−ΔE/(k_BT)) = 1, so ΔE/(k_BT) = ln 3 = 1.0986

T = 3.26·10⁻²² J / (1.38·10⁻²³ J/K · 1.0986) = **21.5 K**

The top level does not affect this ratio.

### 2a

The error is that 1000/5000 is the upper state's share of all particles, which is its probability. The Boltzmann factor is the ratio upper to lower:

P₂/P₁ = 1000/4000 = **0.25**

e^(−ΔE/(k_BT)) = 0.25, so ΔE = ln 4 · k_BT ≈ **1.39 k_BT** (T is the original temperature).

### 2b

Doubling T halves the exponent, so the new factor is √0.25 = 0.5.

P₂ = 0.5/1.5 = 1/3, so N₂ = 5000/3 ≈ **1667 particles**

### 2c

**No.** The upper state has the higher energy (ΔE > 0). For every finite T > 0 the exponent −ΔE/(k_BT) is negative, so P₂/P₁ < 1 and P₂ < ½. Stronger heating moves the ratio towards 1, so both states approach 50 %, but the upper one never overtakes. Each particle has two single states, so no multiplicity can tip the balance.

### Methods

I needed no method from outside the path. I would not naturally use anything it does not teach. A partition-function notation would be the textbook alternative in 1b, and the weights recipe is equivalent to it.

## 3. Gaps

**I found no gaps, blocking or minor.** Every item can be solved with goals 1–3 plus school mathematics (logarithms, roots, basic probability).

Two points I checked and do not count as gaps:

- **1c:** solving for T with a factor of 3 in front of the exponential is not modelled in any single example. It is a direct combination of goal 1 (solve for T) and goal 3 (level ratio).
- **2b and 2c:** reading "1000 of 5000" as a probability, and predicting an expected count from a probability, rest on goal 2's statement about large samples and on basic school probability.

I spot-checked the numbers in the worked examples of goals 1–3 (300 K example, ΔE at ratio 0.1, the three-state table, the CO values at 300, 10 and 3 K, the 32 % share) and found no errors. I did not rely on, or assess, the content of the linked MIT practice problem.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, part B: block 1, "Zwei Zustände im Vergleich"

## 1. Comparison with the official solution

| Item | My first answer | Official | Verdict |
|---|---|---|---|
| 1a, single state | exponent −0.591, ratio 0.554 | −0.59, 0.55 | agree |
| 1a, claim | false, three states, 1.66 | false, three states, 1.66 | agree |
| 1b | 26.9 %, 44.8 %, 28.3 % | 27 %, 45 %, 28 % | agree (rounding) |
| 1c | 3e^(−x) = 1, 21.5 K | same, 21.5 K | agree |
| 2a | divide by 4000, ΔE = 1.39 k_BT | same | agree |
| 2b | factor ½, about 1667 | same | agree |
| 2c | no, factor below 1, P₂ < ½ | same | agree |

I found no mathematical or physical error in the official solution or the scoring steps, and none of them contradicts the task text. The step points add to 12.

## 2. My grade

| Step | Points |
|---|---|
| `ratio-single` | 2.25 |
| `level-claim` | 2.25 |
| `level-weights` | 0.5 |
| `level-shares` | 2.25 |
| `equal-temperature` | 1.25 |
| `share-not-ratio` | 0.75 |
| `gap-from-ratio` | 0.75 |
| `doubled-temperature` | 0.75 |
| `new-count` | 0.75 |
| `upper-limit` | 0.5 |
| **Total** | **12 of 12** |

A learner who followed the path and worked this way would pass.

## 3. Fair grading

In the ledgers below, every step not listed earns full points.

### (a) Other correct methods

| Method | Steps | Score |
|---|---|---|
| 1a via ΔE/k_B = 23.6 K, then e^(−23.6/40) | `ratio-single` 2.25 | 12 |
| Adding 0.554 three times and 0.21 five times | `level-claim` 2.25, `level-weights` 0.5 | 12 |
| 1b via x + 1.66x + 1.05x = 1 | `level-shares` 2.25 | 12 |
| 1c via "each middle state must be ⅓ as frequent" | `equal-temperature` 1.25 | 12 |
| 2b via √¼, then N = (5000 − N)/2 | `doubled-temperature` 0.75, `new-count` 0.75 | 12 |

No correct approach clearly loses points. Two step texts could be read too literally:

- `level-claim` asks for "Malnehmen", while goal 3 also teaches adding.
- `doubled-temperature` asks for the halved exponent, while a learner may only write the square root.

In both cases the clause on equivalent methods gives full credit.

### (b) Small errors

| What the script writes | Losses | Total |
|---|---|---|
| Middle exponent 0.69, ratio 0.50, carried on (1.5; 28/42/30 %) | `ratio-single` −0.5 | 11.5 |
| Sum 3.61 instead of 3.71 | `level-shares` −0.5 | 11.5 |
| 3 · 0.554 = 1.56, carried into 1b | `level-claim` −0.5 | 11.5 |
| ln 3 = 1.01, T = 23.4 K | `equal-temperature` −0.5 | 11.5 |
| 5000/3 = 1567 | `new-count` −0.5 | 11.5 |

Single slips are cheap, and follow-on errors are protected.

One edge case is a k_BT that is wrong by a factor of ten. The single-state ratio becomes about 0.0027, and the level then comes out rarer than the ground level (about 0.008). `level-claim` literally asks the script to show that the level is *more* frequent. Its own-value clause gives full credit, for a total of 11.5. A literal reading that ignored the clause would give 9.25, which fails.

### (c) Omission probes

**`compare-states`** (declared: partial 1.5, ceiling 9.75)

| Script | Ledger | Total |
|---|---|---|
| Writes a bare "0.55" in 1a, everything else right, including 3 · 0.55 and 5 · 0.21 | `ratio-single` 0; `level-claim` 2.25 (own ratio); `gap-from-ratio` 0.75; `doubled-temperature` 0.75 | 12 − 2.25 = **9.75** |

- `ratio-single` has a zero rule, so no script without the comparison can exceed 9.75.
- The ceiling is attained, and the script fails.
- The 1.5 partial points come from the inverse and scaling uses in 2a and 2b. The forward calculation that 1a asks for is still missing.

**`normalise`** (declared: partial 1.5, ceiling 9.75)

| Script | Ledger | Total |
|---|---|---|
| Bare 27/45/28 % in 1b, everything else right | `level-shares` 0; `share-not-ratio` 0.75; `new-count` 0.75 | **9.75** |
| Never normalises; also takes the factor ½ as the share in 2b | `level-shares` 0; `new-count` 0; `share-not-ratio` 0.75 | 12 − 2.25 − 0.75 = **9.0** |

The ceiling holds and is attained. Without dividing by the sum, `level-shares` earns nothing.

**`count-states`** (declared: partial 1.75, ceiling 9.75)

| Script | Ledger | Total |
|---|---|---|
| Does not multiply by 3 in the 1a judgement, counts correctly in 1b and 1c | `level-claim` 0; `level-weights` 0.5; `equal-temperature` 1.25 | **9.75** |
| Never counts states: weights 1, 0.554, 0.210, shares 56.7/31.4/11.9 % | `level-claim` 0; `level-weights` 0; `equal-temperature` 0; `level-shares` 2.25 (own weights) | 12 − 4.0 + 0 = **8.0** |

The ceiling holds and is attained.

**Result:** no script can pass while leaving out one of the three cores. Each goal has its own indispensable performance, and each core belongs to its goal.

**Further parts that a passing script can miss**

| Script | Ledger | Total |
|---|---|---|
| Takes 0.2 as the Boltzmann factor in 2a, halves the exponent (√0.2), then normalises correctly (about 1545) | `share-not-ratio` 0; `gap-from-ratio` 0; `doubled-temperature` 0.25; `new-count` 0.75 | 12 − 2.0 = **10.0**, passes |
| Misses 1c and 2c | `equal-temperature` 0; `upper-limit` 0 | **10.25**, passes |

Neither script leaves out a named core.

## 4. Gaps

My first result stands: there are no gaps. The official solution and the rubric use only the Boltzmann factor, the scaling with T, normalisation, level multiplicity, logarithms and roots. All of these are taught in goals 1 to 3 or are school mathematics. No additional prior knowledge is declared for the closing task.

## 5. Cards

All three cards are correct and consistent with the path:

- **Card 1:** the ratio of two states.
- **Card 2:** ⅓ for the upper of two states.
- **Card 3:** (g₂/g₁) e^(−ΔE/(k_BT)) for two levels.

None depends on a later goal or on goals outside the block.

## Findings
- **listed (E)** · step `level-claim` · After a large slip (own single-state ratio below ⅓) the script cannot show that the level is more frequent than the ground level, although the step text asks for exactly that. · Reason for the label: the explicit own-ratio clause and the promise on follow-on errors lead a careful grader to full credit, so no wrong score is expected.
- **listed (E)** · step `level-claim` · The zero rule names multiplication by the number of states, while goal 3 also teaches adding the equal contributions. · Reason for the label: adding three equal terms is plainly the same consideration and is covered by the equivalent-methods clause.
- **listed (E)** · step `doubled-temperature` · A script may use the taught square-root rule without saying separately that the exponent halves, which the step text asks it to justify. · Reason for the label: taking the root is the halved exponent in another notation, so a careful grader gives full credit.
- **note** · step `share-not-ratio` · A script that takes 0.2 as the Boltzmann factor, yet halves the exponent and normalises in 2b, passes with exactly 10 points. · Reason for the label: inferring a ratio from observed shares is a further part of goal 2, not the core of its indispensable performance.
- **note** · general · A script can miss both the temperature in 1c and the upper-limit argument in 2c and still pass with 10.25 points. · Reason for the label: these are further parts of goals 3 and 1, and every named core is still required.
- **note** · Aus Verhältnissen die Wahrscheinlichkeiten aller Zustände berechnen · The mean energy taught in this lesson is not asked in the closing task and appears only in the linked practice. · Reason for the label: it is a part of a lesson that is not tested, not a missing indispensable performance.
- **note** · Aus Verhältnissen die Wahrscheinlichkeiten aller Zustände berechnen · The sentence telling the learner always to divide by the share of the other state is phrased more generally than its two-state setting. · Reason for the label: the context and the weights recipe in the same lesson make the meaning clear, so this is a wording matter only.

Verdict: confirmed

## Call 3 · English edition

# Audit

## Framing and goals

| Item | Checks | Result |
|---|---|---|
| Course position and big question | Block 1 of 13, Part I; "how much rarer" and "costs more energy" | Match |
| Goal 1: statement and theory | Single states, reservoir at unchanged T, exchange only with the reservoir, no external driving, equilibrium, formula with E₂ = E₁ + ΔE, negative exponent, value of k_B, kelvins | Match |
| Goal 1: example | k_BT: 1.38·10⁻²³ × 300 = 4.14·10⁻²¹ J. 2.87/4.14 = 0.693, giving 0.50. Doubling the gap gives 0.25, doubling T gives 0.71, doubling both changes nothing | Match |
| Goal 1: backward reading and limits | 4.14·10⁻²¹ × ln 10 = 9.5·10⁻²¹ J; same expression for T; ratio between 0 and 1 for ΔE > 0; "never more common" for single states | Match |
| Goal 1: image | Same two temperatures, same gap value, twice the gap at 600 K | Match |
| Goal 2: statement and method | Ratio is not a probability; normalisation; lowest state has weight 1; divide by the sum of all weights | Match |
| Goal 2: examples | 1/3 and 2/3; weights 1, ½, ¼ with sum 7/4; probabilities 4/7, 2/7, 1/7; mean energy 4ε/7, not attained in a single observation | Match |
| Goal 2: backward reading and image | 0.1/0.9 = 0.11, not 0.1; divide by the other state's fraction, not by the whole; image values agree | Match |
| Goal 3: statement and formula | State versus level; factor g₂/g₁ times the Boltzmann factor; same conditions | Match |
| Goal 3: carbon monoxide example | Factors 0.98, 0.57 and 0.158 give level ratios 2.9, 1.7 and 0.47. 0.47/1.47 = 32 %. Only two levels count at 3 K; higher ones are needed at 10 K | Match |
| Goal 3: caveats, outlook and image | Collision condition; the limit 1 applies per state, not per level; many velocities per speed; many vibration patterns per frequency band; bar heights 1, 3 × 0.57 and 1.7 | Match |
| Prerequisites and prior knowledge | Same chain within the block; none from outside it | Match |

## Task items and model solution

| Item | Checks | Result |
|---|---|---|
| Common instructions | Work and reasons required; alternatives accepted; rounding free; slip costs at most 0.5 in its step; follow-through; calculator; no time limit; k_B | Match |
| 1 (setup) | Three levels with 1, 3 and 5 states; same two energies; equilibrium assumed | Match |
| 1a | k_BT = 5.52·10⁻²² J; exponent −0.59; factor 0.55; level ratio 1.66; "slightly more than half" matches "gut halb so oft" | Match |
| 1b | 8.62/5.52 = 1.56; 5 × 0.210 = 1.05; sum 3.71; 27 %, 45 %, 28 % | Match |
| 1c | "Exactly equally often"; 3·factor = 1; ln 3 = 1.10; T = 21.5 K | Match |
| 2 (setup) and 2a | Two single states; 1000 of 5000; 4000 below; ratio ¼; ΔE = 1.39 k_BT | Match |
| 2b | Absolute temperature doubled; factor ½; one third; about 1667 | Match |
| 2c | Answer "no"; factor stays below 1; probability below ½; fewer than 2500 on average | Match |
| Linked practice | Same exam, problem and part (8.044 Exam 2, Problem 2 (a)), same restriction to that part, same attribution and licence | Match |
| Catalog description | Same activities; pass mark 10 of 12 | Match |

## General scoring rules

| Rule | Result in both editions |
|---|---|
| Correct alternative method or notation | Full points |
| Rounding deviation | No deduction |
| Minor arithmetic, sign or unit slip with a correct core | At most 0.5 lost, only in that step; correct follow-through earns full points |
| Evidence location and partial credit | Credited anywhere; partial credit only where a criterion names it |
| Bare result, missing reason, or information copied from the task | No points |
| "No points without X" clauses | Override partial credit |
| Maintained misconception | Not a slip; no credit for work resting on it, even if the result is right, or for steps that merely continue with its value |
| Explicitly allowed own values | Always count in that step |

## Scoring steps

The step total is 2.25 + 2.25 + 0.5 + 2.25 + 1.25 + 0.75 + 0.75 + 0.75 + 0.75 + 0.5 = 12 in both editions.

| Step | Checks | Result |
|---|---|---|
| `ratio-single` (2.25) | Comparison with k_BT required, otherwise zero | Match |
| `level-claim` (2.25) | Wrong verdict, three states, comparison with the lowest level; own ratio allowed; zero without multiplying. 3 × 0.55 ≈ 1.7 | Match |
| `level-weights` (0.5) | Weight 1.05; other reference accepted | Match |
| `level-shares` (2.25) | All three weights over their sum; own weights allowed; zero without that division | Match |
| `equal-temperature` (1.25) | 0.5 + 0.75 = 1.25; factor ⅓ accepted as equivalent; zero if the three states are ignored | Match |
| `share-not-ratio` (0.75) | 0.25 + 0.5 = 0.75 | Match |
| `gap-from-ratio` (0.75) | Logarithm from ¼; zero if 0.2 is used as the factor | Match |
| `doubled-temperature` (0.75) | 0.25 + 0.5 = 0.75 | Match |
| `new-count` (0.75) | Own wrong factor counts if converted correctly; zero if the factor is taken as the fraction | Match |
| `upper-limit` (0.5) | Factor below 1, so the upper state is never more likely | Match |

## Indispensable performances

| Performance | Ceiling check | Result |
|---|---|---|
| `compare-states` | Its steps total 2.25 + 0.75 + 0.75 = 3.75. 12 − 3.75 + 1.5 = 9.75, below 10 | Match |
| `normalise` | Its steps total 2.25 + 0.75 + 0.75 = 3.75. 12 − 3.75 + 1.5 = 9.75, below 10 | Match |
| `count-states` | Its steps total 2.25 + 0.5 + 1.25 = 4.00. 12 − 4.00 + 1.75 = 9.75, below 10 | Match |

The step lists, linked goals and upper-bound wording are also the same.

## Cards

| Card | Checks | Result |
|---|---|---|
| 1 | Formula, sign of the exponent, equilibrium, comparison of ΔE with k_BT | Match |
| 2 | Two states, factor ½, probability ⅓, two lower observations per upper one | Match |
| 3 | g₂/g₁ times the Boltzmann factor; the factor applies to single states | Match |

## Divergences
None.

English edition: equivalent
