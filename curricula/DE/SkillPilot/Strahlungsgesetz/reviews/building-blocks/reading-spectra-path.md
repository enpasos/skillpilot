# Reading of the path · Was ein Spektrum zeigt

| | |
|---|---|
| Block | Was ein Spektrum zeigt (`c014ef0b-2ce4-5ac4-93ef-3d8acc97418a`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:7ab2be39ac3593f607d0c16c05ed06d24082704ba5345eaecff51b27dae695f0` |
| priorKnowledgeSha256 | `sha256:b1edc9e6257fa7063c835d6b4885ea52e2d53a8c872d87e227392e981f7f9396` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# 1. The path

**Big question** ("What does the height of a spectral curve tell you, and what only its area?"). Goal 1 answers it and goal 4 refines it by decomposing the height. Goals 2 and 3 (universality, black body) do not address it. They answer a different question, namely what the curve depends on and where it can be observed. The block therefore has two threads, and the big question announces only one.

### Goal 1: energy in a frequency band
- **Teaches:** u_f is a density, u_f·Δf is energy per volume, a single frequency holds no energy, and wide bands are cut into strips.
- **Carried by:** the analogy to the speed distribution (secured prior goal), the unit check, and the 50–60 THz example at 1000 K and 1400 K.
- **Learner can then:** read a height, estimate a band energy and reject "energy at one frequency".
- **Example to method:** explicit for one narrow band, since the formula precedes the example. Taking the height at the band middle is shown in the example but not stated as a rule. Summing several strips is stated in one sentence and never carried out.
- **Small inaccuracy:** the text says the curve "rises from 7.7 to 7.9" between 50 and 60 THz. It also places the peak at 58.8 THz, inside that band, so the rise is not monotonic. The mid-band value also equals the quoted end value, which may puzzle a careful reader.

### Goal 2: radiation depends only on temperature
- **Teaches:** the two-oven thought experiment with a filter.
- **Carried by:** the three-step argument to a contradiction with the second law, which the goal states itself.
- **Learner can then:** argue that two ovens at equal temperature have the same spectrum.
- **Example to method:** the generalisation "the filter was arbitrary, so every frequency agrees" is explicit. The text does not say why the filter is needed, namely that comparing only total flow would allow differences in different bands to cancel. The learner has to see this alone in task 2a.
- **Asserted without argument:** radiation is equally strong in all directions; flow through the tube follows the band energy density by the same rule in both ovens; the result holds for ovens large compared with the wavelength. The last condition appears at the end with no link to the argument.

### Goal 3: the hole as a black body
- **Teaches:** repeated reflection makes a small hole absorb nearly everything, "black" refers to incoming light, and the hole can still glow.
- **Carried by:** the 0.9^50 example and the paragraph "Schwarz und trotzdem hell".
- **Learner can then:** compute the escaping fraction, and explain why the hole looks dark when cold and glows when hot.
- **Example to method:** the general form (1 − absorbed fraction)^(number of hits) is not written out, but the step is very small.
- **Extras:** the emission–absorption link for bare metal gets a one-sentence justification. That and the Sun paragraph are not tested.

### Goal 4: three factors
- **Teaches:** u_f = g·n̄·hf, mean occupation versus fraction of occupied modes, temperature enters only through n̄, and reading the product backwards.
- **Carried by:** the string analogy, the four-mode example (0, 0, 1, 3) and the numerical band example.
- **Learner can then:** find a missing factor and tell the three apart.
- **Example to method:** explicit. The backward direction is described in words but not computed with numbers.

### Order
The order mostly works. Goal 1 gives a concrete object before goal 2 argues it is unique, and goal 3 depends properly on goal 2. Goal 4 builds only on goal 1, so goals 2 and 3 interrupt the quantitative thread. In return, goal 4 leads into the next blocks. I found no step that rests on a later goal; the forward references are only announcements.

### Step to independent application
The closing task stays very close to the worked material:

| Item | Relation to the goal text |
|---|---|
| 1a | Summing four strips is new in execution only |
| 1b | Same false sentence as in goal 1, with another value |
| 2a | Goal 2's argument with other walls; the compensation objection is the one new element |
| 2b | 0.9^50 with other numbers |
| 2c | Answered almost directly by goal 3's text |
| 3a | Goal 4's backward reading |
| 3b | The four-mode example with ten modes |
| 3c | Follows from "only the mean occupation contains temperature" |

# 2. My solution

### 1a
The four strips are 40–50, 50–60, 60–70 and 70–80 THz, each 10 THz wide. The given frequencies are their midpoints.

E/V ≈ (11.2 + 12.8 + 13.6 + 13.7) · 10 µJ/m³ = 51.3 · 10 µJ/m³ = **513 µJ/m³**, about 5.1·10⁻⁴ J/m³.

Method: goal 1.

### 1b
A single frequency has zero bandwidth, so it holds no energy. As the band around 65 THz narrows, the energy in it goes to zero.

13.6 µJ/(m³·THz) is the spectral energy density: energy per cubic metre **per terahertz of bandwidth** near 65 THz. A narrow band of width Δf there holds about 13.6·Δf µJ/m³. For example, 64.5–65.5 THz holds about 13.6 µJ/m³.

Method: goal 1.

### 2a
Connect the two ovens, both at 1200 K, by a tube with a filter that passes only an infrared band and reflects everything else.

1. Suppose the blackened oven had more energy density in that band.
2. Then more energy would pass from it to the shiny oven than back.
3. The shiny oven would warm and the blackened one cool, by itself.
4. A temperature difference would arise from equal temperatures and could drive a machine. The second law forbids this.

The reverse assumption fails in the same way, so the densities in this band are equal. The band was arbitrary and can be any narrow band, visible ones included. The spectra therefore agree at every frequency. A surplus in the infrared offset by a deficit in the visible is impossible, even with equal totals.

Method: goal 2.

### 2b
Each hit leaves 95 %. The fraction that escapes is 0.95¹⁰⁰ ≈ **0.0059**, about 0.6 %.

So about 99.4 % of the incoming light is swallowed, although one wall reflection swallows only 5 %. At room temperature the oven's own radiation from the hole is almost entirely invisible infrared. The eye therefore receives practically nothing, neither returned light nor visible emission, and the hole looks black.

Method: goal 3 and school powers.

### 2c
The statement is wrong. "Black body" describes what happens to **incoming** light: it is (almost) all absorbed. Heating leaves the hole and the repeated reflections as they were, assuming the walls still absorb about the same share. The glow is the oven's own thermal radiation, not reflected outside light. Black does not mean dark.

Method: goal 3.

### 3a
Energy per volume in the band = (modes per volume, g·Δf) × (mean photons per mode, n̄) × (energy per photon, hf).

- Number of photons: 6.0·10⁻⁶ J/m³ ÷ 2.0·10⁻²⁰ J = 3.0·10¹⁴ per m³.
- Mean occupation: n̄ = 3.0·10¹⁴ ÷ 1.0·10¹⁵ = **0.30**.

Method: goal 4. The learner has to notice that the given mode number is g·Δf, not g, and goal 4's example shows this.

### 3b
Take ten modes: eight empty, one with 1 photon and one with 2. The mean is 3/10 = 0.30, but only 2/10 = 20 % of the modes are occupied. So n̄ = 0.30 does not imply that 30 % of the modes contain photons.

Method: goal 4.

### 3c
- The **number of modes** is unchanged: it depends only on which waves fit into the oven, not on temperature.
- The **energy per photon** hf is unchanged: it is the same band and the same frequency.
- The **mean occupation** therefore doubles, from 0.30 to 0.60.

Method: goal 4.

For no item would I need a method the path does not teach.

# 3. Gaps

**None found, neither blocking nor minor.** Every item can be solved with this block, the secured prior goals and school mathematics and physics. The teaching steps also have what they need when they need it.

The unargued premises noted under goals 2 and 3, and goal 4's claim that temperature enters only through n̄, are stated inside the block. The learner may use them, so I do not count them as gaps. The missing demonstration of a multi-strip sum (1a) and the missing explanation of the filter's role (2a) are thin spots in the teaching, not missing prerequisites.

## Call 2 · part A, the answer of call 1 and part B

# 1. Comparison with the official solution

| Item | My first answer | Official | Verdict |
|---|---|---|---|
| 1a | four midpoint strips of 10 THz, 513 µJ/m³ | 513, about 510 µJ/m³ | agree |
| 1b | zero width means no energy; 13.6 is energy per m³ and per THz | same | agree |
| 2a | infrared filter, net flow, one oven warms, second law, both directions, every band | same | agree |
| 2b | 0.95¹⁰⁰ ≈ 0.0059; own emission at room temperature is infrared | 0.006; same explanation | agree |
| 2c | black refers to incoming light; the glow is the oven's own | same | agree |
| 3a | 3.0·10¹⁴ photons per m³, n̄ = 0.30 | same | agree |
| 3b | 1 and 2 photons in two of ten modes: 20 % occupied, mean 0.3 | 3 in one mode (10 %), or 1 in each of three (30 %) | both right |
| 3c | n̄ doubles; reasons for the other two | same | agree |

I found no mathematical or physical error in the official solution or the scoring steps, and no mismatch with the task text. The four heights in item 1 fit Planck's law at 1200 K. The data of item 3 are consistent with each other. The step points add to 12.

# 2. Grade of my first solution

| Step | Evidence | Points |
|---|---|---|
| `strip-areas` | midpoint strips, width 10 THz, 513 | 2.25 |
| `density-not-energy` | both parts | 0.5 |
| `two-ovens` | isolated band and contradiction | 2.25 |
| `hole-is-black` | "each hit leaves 95 %", 100 hits, about 0.6 % | 2.25 |
| `hole-glows` | room-temperature infrared; rejection in 2c | 0.5 |
| `named-factors` | product with meanings | 0.75 |
| `photons-per-mode` | division by the mode number, 0.30 | 2.25 |
| `mean-not-share` | 20 % against 0.3 | 0.5 |
| `changed-factor` | n̄ named, both others justified | 0.75 |
| **Total** | | **12 of 12** |

A learner who followed the path and worked this way would pass.

# 3. Fair grading

## (a) Other correct methods

| Method | Steps | Total |
|---|---|---|
| 1a: mean height times 40 THz | `strip-areas` 2.25 (equivalent) | 12 |
| 2a: a body that absorbs only in one band, or a filter for visible light | `two-ovens` 2.25 ("etwa durch einen Filter") | 12 |
| 2b: (0.95¹⁰)¹⁰ or logarithms, with one sentence on repeated loss | `hole-is-black` 2.25 | 12 |
| 3a: energy per mode (energy ÷ modes), then ÷ photon energy | `photons-per-mode` 2.25 (divides by the mode number) | 12 |
| 3a: energy ÷ (modes × photon energy) | `photons-per-mode` 2.25 ("Produkt nach n̄ aufgelöst") | 12 |
| 3b: two distributions with the same mean and different shares | `mean-not-share` 0.5 | 12 |

No substantial correct route is penalized. A trapezoid rule over 45–75 THz only would answer a different band. The task expressly asks for four equal strips over 40–80 THz. The borderline wordings are listed in the findings.

## (b) Small errors

| Probe | Affected steps | Total |
|---|---|---|
| 1a: adds the heights to 52.3, then ×10 | `strip-areas` 1.75 | 11.5 |
| 2b: decimal slip, 0.06 instead of 0.006, explanation right | `hole-is-black` 1.75 | 11.5 |
| 3a: 3.0·10¹⁵ photons, then n̄ = 3.0; 3b uses a mean of 3 | `photons-per-mode` 1.75; `mean-not-share` 0.5; `changed-factor` 0.75 | 11.5 |
| 3a: inverted quotient, modes ÷ photons | `photons-per-mode` 0 (not a slip: no division by the mode number) | 9.75 |

Single slips cost little, and follow-on work keeps its points.

## (c) Omission probes

In each script everything not mentioned is correct.

**`area-is-energy` (declared ceiling 9.75)**

| Script | Steps | Total |
|---|---|---|
| 1a: adds the four heights, no width anywhere in 1a | `strip-areas` 0; `density-not-energy` 0.5 | 9.75 |
| 1a: bare "513", no working | `strip-areas` 0; `density-not-energy` 0.5 | 9.75 |

The 0.5 comes from 1b alone. Explaining the density does not determine the energy of the band in 1a. The case where the width is named but not used is listed as an ambiguity.

**`only-temperature` (ceiling 9.75, partial 0)**

| Script | Steps | Total |
|---|---|---|
| Open pipe, warming and cooling | `two-ovens` 0 | 9.75 |
| Filter, then "so the densities are equal", no contradiction | `two-ovens` 0 | 9.75 |
| Only "good absorbers are good emitters" | `two-ovens` 0 | 9.75 |

No other item can supply this argument.

**`black-hole` (ceiling 9.75)**

| Script | Steps | Total |
|---|---|---|
| 0.95¹⁰⁰ = 0.006 with no words on repeated loss anywhere; infrared and 2c right | `hole-is-black` 0; `hole-glows` 0.5 | 9.75 |
| "Black because it only emits infrared", no reflections | `hole-is-black` 0; `hole-glows` 0.5 | 9.75 |

The evidence for `hole-glows` does not contain the repeated-reflection idea.

**`three-factors` (ceiling 9.75, partial 2)**

The script writes and explains the product, stops at 3.0·10¹⁴ photons, uses 5 photons in one of ten modes in 3b, and answers 3c correctly.

| Steps | Total |
|---|---|
| `named-factors` 0.75; `photons-per-mode` 0; `mean-not-share` 0.5; `changed-factor` 0.75 | 9.75 |

The 3b example divides photons by modes in a toy case. It does not get from a band energy to an occupation, so it does not establish the omitted core.

All four ceilings are correct and attainable, and all lie below the pass mark of 10. No script without one of these cores passes. Every goal has one indispensable performance, and each core belongs to its goal.

# 4. Gaps again

Part B changes nothing in the gap list: there are **no gaps**. The second law, the filter, midpoint strips, repeated losses, room-temperature infrared and the three factors are all taught in the block. The rest is school arithmetic. There is no section of additional prior knowledge for the closing task.

The two thin spots from my first answer remain notes (strip sum and role of the filter). I also withdraw my remark that "rises from 7.7 to 7.9" is inaccurate: at the stated precision it is acceptable.

# 5. Cards

All three cards are correct and agree with the path. In card 2, "the spectrum of its light" means the light coming from the hole, as goal 3 teaches. No card depends on goals outside the block, so none needs deferred release.

## Findings
- **note** · general · A script with all four cores right can miss 1b, the 2c rejection, 3b and 3c and still pass with exactly 10 points (12 − 0.5 − 0.25 − 0.5 − 0.75). · Reason for the label: these are further parts of goals, asked and scored, and no indispensable core is missing.
- **listed (E)** · step `strip-areas` · For "strips 10 THz wide, E = 11.2 + 12.8 + 13.6 + 13.7 = 51.3 µJ/m³", one grader could see a factor slip (total 11.5) and another "only heights added" (total 9.75). · Reason for the label: adding heights does not meet "addiert die Flächen", so a careful grader can resolve it, and a script naming no width is clearly covered by the zero rule.
- **listed (E)** · step `two-ovens` · The step does not say whether the second law must be named; a script may stop at "one oven warms by itself and the other cools", or name the wrong law. · Reason for the label: the step text defines spontaneous warming at equal temperature as the contradiction, and the general rule on retained errors covers a wrong law.
- **listed (E)** · step `hole-is-black` · It is open how explicit the sentence beside the calculation must be, for example when a script only contrasts "95 % reflected per hit" with "0.6 % comes out". · Reason for the label: the step states that the calculation alone is not enough and names the idea (a loss at each of many reflections), so a careful grader can look for exactly that.
- **note** · step `hole-is-black` · The 2.25 points are all or nothing for calculation and explanation together, so a good explanation with 0.95¹⁰⁰ left unevaluated can end at 9.75. · Reason for the label: this concerns the distribution of points; the task asks for both, and no wrong script gains.
- **listed (E)** · step `hole-glows` · The second 0.25 joins two reasons (black concerns foreign light; the glow is the oven's own), and it is open whether the first alone suffices. · Reason for the label: naming foreign light already implies the distinction, so a careful grader credits it, and only 0.25 is at stake.
- **listed (E)** · step `changed-factor` · It is open whether "neither depends on temperature" counts as the required justification for mode number and photon energy. · Reason for the label: the goal text itself argues that only the occupation contains temperature, so accepting it gives no wrong answer credit.
- **note** · Aus einer Spektralkurve die Energie in einem Frequenzband bestimmen · The sum over several strips is stated in one sentence but never carried out, and reading the height at mid-band appears only in the examples. · Reason for the label: the step to item 1a is small and can be taken with what is taught.
- **note** · Aus einer Spektralkurve die Energie in einem Frequenzband bestimmen · The example's "rises from 7.7 to 7.9" spans a band containing the peak, which I earlier called inaccurate. · Reason for the label: the deviation from a monotonic rise is below the stated precision, so it is not an error.
- **note** · Begründen, warum die Strahlung in einem Ofen nur von seiner Temperatur abhängt · The text does not say why a filter is needed (differences between bands could cancel in the total), and it asserts isotropy, the flow rule and the large-oven condition without argument. · Reason for the label: the filter argument is shown in full and the learner can transfer it to item 2a.
- **note** · Erklären, warum ein kleines Loch in einem Ofen ein schwarzer Körper ist · The weak emission of bare metal and the Sun paragraph are not asked in the closing task. · Reason for the label: parts of a lesson that are not asked count only as a note.
- **note** · Die Energie in einem Band als Produkt aus drei Faktoren beschreiben · Reading the product backwards is described in words but not computed with numbers. · Reason for the label: the worded recipe is enough for item 3a.
- **note** · general · Goals 2 and 3 do not answer the big question about height and area, so the block has a second thread that the question does not announce. · Reason for the label: this is a matter of framing and affects neither correctness nor grading.
- **note** · card · The three cards are correct, but none practises the thought experiment of goal 2 or the difference between mean occupation and share of occupied modes. · Reason for the label: this is a wish about coverage, not an error.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared the English edition with the German one item by item and found no difference in content. Numbers are identical apart from the decimal separator. The arithmetic below is done by hand.

## Big question and goals

| Item | Checks | Result |
|:---|:---|:---|
| Big question | What the height reveals, and what only the area reveals | Same |
| Goal 1: energy in a band | Goal statement; THz definition; u_f as energy per volume and bandwidth; narrow-band formula; units; 7.9 × 10 = 79; 7.7 to 7.9; 18.4 × 10 = 184; "no energy at a single frequency"; strips for wide bands; total area; peak at 58.8 THz; red at about 400 THz | Same |
| Goal 2: only temperature | Two ovens; 50 to 60 THz filter that reflects the rest; isotropy; three-step contradiction; second law; arbitrary band, hence every frequency; independence of shape, material and color; weak wall exchange; size compared with wavelength | Same |
| Goal 3: black hole | Repeated reflection; many directions; 10 % absorption; 50 hits; 0.9^50 ≈ 0.0052, about half a percent; definition of black body; room temperature and 1200 K; shiny metal glows more faintly; poor absorption means poor emission at the same frequency; Sun | Same |
| Goal 4: three factors | Modes, mean occupation, photon energy hf; product formula; temperature only in the occupation; (0+0+1+3)/4 = 1; 2.8·10^16 × 0.077 = 2.16·10^15; times 3.64·10^-20 J ≈ 78.5 µJ, stated as about 79 µJ unrounded; working backward | Same |
| Four goal images | Temperatures, shaded band and 79 µJ; equal flow both ways; weakening ray; occupations 0, 0, 1, 3 and the product chain | Same |
| Dependencies and prior-goal list | The same direct links and the same ten IDs | Same |

## Prior knowledge

| Prior goal | Checks | Result |
|:---|:---|:---|
| Boltzmann comparison | Formula, constants, 0.50, 0.25, 0.71, inversions, limits | Same |
| Probabilities | Normalization, 4/7, 2/7, 1/7, mean energy, 0.1/0.9 | Same |
| Levels | Degeneracy formula, CO values 0.98/2.9, 0.57/1.7, 0.158/0.47, 32 % | Same |
| Counting | 10, 5, 1 out of 16; ratio of Ω; binomials | Same |
| Large reservoir | Givers and takers, 2000/4001, 1999/4002, 1000/5001, model limit | Same |
| Exponential | Composition rule, 0.71, 0.35, the zJ values, 0.07 for the straight line | Same |
| Gas column | Density law, half-height, the numerical example, conditions | Same |
| β = 1/(k_BT) | Both pressure derivations, signs, numerical check | Same |
| Velocity component | Gaussian, width, normalization, 298, 597, 422 m/s, 600 K | Same |
| Speed distribution | v² factor, three-dimensional condition, factors 4, 0.51, 2.0, 0.067, 0.27 | Same |

## Closing task and solution

| Item | Checks | Result |
|:---|:---|:---|
| 1a | Same table, interval and four strips; 51.3 × 10 = 513, about 510 µJ/m³ | Same |
| 1b | Same false statement; zero width gives no energy; value is a density | Same |
| 2a | Same claim and same demand for a contradiction; filter, flow, temperature difference, reverse case | Same |
| 2b | 5 % absorption, exactly 100 hits; 0.95^100 ≈ 0.0059; shiny wall versus black hole; infrared at room temperature | Same |
| 2c | Black refers to absorbing; the glow is the oven's own light | Same |
| 3a | 6.0·10^-6 / 2.0·10^-20 = 3.0·10^14; divided by 1.0·10^15 gives 0.30 | Same |
| 3b | Ten modes; 10 % versus 30 % occupied | Same |
| 3c | Occupation doubles; mode number and photon energy unchanged, with reasons | Same |
| Learner instructions and catalog description | Work required; equivalent methods; rounding; 0.5 slip cap; follow-through; calculator; no time limit; pass mark 10 of 12 | Same |

## Scoring rules and steps

| Rule or step | Checks | Result |
|:---|:---|:---|
| General principle | Evidence anywhere; only named partial credit; no credit without work or for copied data; "no points without" overrides partial points; maintained misconceptions; own values where allowed | Same |
| `strip-areas` | 1.75 + 0.5 = 2.25; heights added without a width earn 0 | Same |
| `density-not-energy` | 0.25 + 0.25 | Same |
| `two-ovens` | 2.25; isolated band and contradiction both required; open tube insufficient | Same |
| `hole-is-black` | 2.25; 0.95 per reflection; about 0.6 %; calculation alone insufficient | Same |
| `hole-glows` | 0.25 + 0.25 | Same |
| `named-factors` | 0.5 + 0.25 | Same |
| `photons-per-mode` | 2.25; no points without dividing by the mode number | Same |
| `mean-not-share` | 0.5; an example with a different mean also counts | Same |
| `changed-factor` | 0.25 + 0.5 | Same |

The step points add to 12 in both editions.

**Grading scenarios**
- **Correct alternative:** both editions give equal credit, including a solution for the occupation from the product or a different example for 3b.
- **Minor slip:** both cap the loss at 0.5, in the originating step only, with full follow-through.
- **Omitted performance:** the ceilings below are the same in both.

## Indispensable performances

| Performance | Ceiling check | Result |
|:---|:---|:---|
| `area-is-energy` | 12 − 2.75 + 0.5 = 9.75 | Same, below 10 |
| `only-temperature` | 12 − 2.25 + 0 = 9.75 | Same, below 10 |
| `black-hole` | 12 − 2.75 + 0.5 = 9.75 | Same, below 10 |
| `three-factors` | 12 − 4.25 + 2 = 9.75 | Same, below 10 |

## Cards

| Card | Checks | Result |
|:---|:---|:---|
| 1 | Height per volume and bandwidth; area per volume | Same |
| 2 | Black body, small hole, dependence on temperature only | Same |
| 3 | Same formula and same three factor names | Same |

## Divergences
None.

English edition: equivalent
