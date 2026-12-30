# Reading of the path · Woher die Temperatur kommt

| | |
|---|---|
| Block | Woher die Temperatur kommt (`003f6cbe-afb2-55b6-ad8e-1446ebaa7f72`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:181a18b04307d2750bafb97a17d97fd4eb246d9d0726ccea87a70dcb191454ea` |
| priorKnowledgeSha256 | `sha256:778bec9b4b62af578f9cee2a77c48c48620f9f63af9cc9457321b6c205ded365` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# 1. The path

**Starting point.** The big question is why the exponent contains k_BT. The learner arrives knowing that P₂/P₁ = e^(−ΔE/k_BT), stated without proof in the first block. They also know from counting that P₂/P₁ = Ω₂/Ω₁, and that a large reservoir gives w(E) = e^(−βE). The only open point is what β is. Goal 1 says this in its opening lines, so the entry is clear.

## Goal 1: Density of a gas versus height

- **Teaches:** n(z) = n(0)·e^(−βmgz), and β = ln 2 / (mg·h½).
- **Carried by:** the pairing argument. Two equal boxes are compared, and each state below has a partner above with the same velocity and mgz more energy. A common factor therefore carries over to the sums, the mean numbers and the densities. The nitrogen example then turns a half-height into β.
- **Learner can afterwards:** justify the exponential law, get β from a half-height, and say why the velocity distribution does not change with height.
- **Example to method:** The general formula comes before the numbers, so the method for gravity is explicit. The text does not say that the argument works for any position-dependent potential energy. The only variation offered is a change of mass.
- **Note:** That equal position-velocity cells count as states is asserted ("Teile deshalb …"), not justified. The learner can use it but cannot say why it holds.

## Goal 2: β = 1/(k_BT) from force balance

- **Teaches:** p′ computed twice, once from p = nk_BT with the Boltzmann factor and once from the weight of a thin layer. Comparing them gives β.
- **Carried by:** the general derivation itself. The nitrogen check links it back to goal 1. "Warum das für alles gilt" extends β to every system at the same reservoir.
- **Learner can afterwards:** run both routes and compare them.
- **Example to method:** The two routes are clearly labelled and separated. The method is shown only for a constant force per particle. It is not said which ingredients change when the force depends on position (the exponent in route 1, the force on the layer in route 2). Closing task item 2 asks for exactly that step.

## Goal 3: Boltzmann factor from reservoir entropy

- **Teaches:** S = k_B ln Ω and ΔS = Q/T, hence Ω₂/Ω₁ = e^(−ΔE/k_BT), and why a cold reservoir loses a larger fraction.
- **Carried by:** a three-line derivation and the 300 K / 150 K example.
- **Learner can afterwards:** derive the factor, compute the remaining fraction from ΔE and T or from ΔS, and compare hot and cold reservoirs.
- **Example to method:** Explicit. The derivation is general and the example applies it.
- **Note:** Both entropy relations are given without justification. This route answers "why k_BT" only as far as the learner accepts ΔS = Q/T.

## Order

- **Goal 1 before goal 2 helps.** Goal 2 needs n(z), and it closes the loop opened by the unexplained value of 1/β.
- **Goal 3 is logically independent of goals 1 and 2.** Placed last, it works as a second confirmation. Goal 2 has already declared the factor derived, though, so goal 3 can feel like a repeat.
- **The last sentence of goal 3 reads as if the gas column were still to come** ("Ein anderer Weg führt über eine Gassäule"), although the learner has just done it.

## From path to closing task

- Items 1a (first half), 1c and 3a can be answered largely by reproducing the goal texts.
- Item 1b, item 2 and the judgement in 3c require actual application.
- Part A shows no intermediate practice apart from the linked MIT problems, which I did not assess.

# 2. My solution of the closing task

## 1a) Exponential law and check of the data

The water is the heat reservoir, at the same temperature everywhere. The small system is one bead.

Take two equal boxes, one at height 0 and one at height z. Divide position and velocity into equal tiny intervals. To every state below there is a state above at the corresponding position with the same velocity. The kinetic energy is equal. The potential energy is higher by F·z, where F is the weight minus buoyancy (this replaces mg).

For every such pair, P_above / P_below = e^(−βFz). Since all pairs have the same factor, it also holds for the sums, that is, for finding the bead in the upper or lower box. The mean number in a box is the total number times this probability. Hence

n(z) = n(0)·e^(−βFz).

Equal height steps must therefore give equal factors. From the data, for steps of 30 µm:

- 101/200 = 0.505
- 49/101 = 0.485
- 25/49 = 0.510

The factor is practically constant, about ½. The deviations are small and compatible with random fluctuation of counts, since the law concerns mean numbers. The measurement fits.

## 1b) β and k_B

Over 90 µm the count falls from 200 to 25, a factor of 1/8 = (1/2)³. So h½ = 30 µm = 3.0·10⁻⁵ m.

From e^(−βF·h½) = ½:

- F·h½ = 9.4·10⁻¹⁷ N · 3.0·10⁻⁵ m = 2.82·10⁻²¹ J
- β = ln 2 / (F·h½) = 0.693 / 2.82·10⁻²¹ J = 2.46·10²⁰ J⁻¹

With β = 1/(k_BT):

k_B = 1/(βT) = 1/(2.46·10²⁰ J⁻¹ · 293 K) = **1.39·10⁻²³ J/K**

This agrees well with the known value, which I used only for comparison.

## 1c) "Fewer beads, so slower"

This is wrong. The factor e^(−βFz) is the same for every velocity. All velocities are therefore thinned out in the same proportion, and the velocity distribution above equals that below. There are fewer beads at the top, but they are not slower. This matches the temperature being the same everywhere.

## 2) Gas in the trap

**Route 1, Boltzmann factor.** A particle at x has ½Dx² more potential energy than one at x = 0. Pairing states of equal velocity gives

n(x) = n(0)·e^(−βDx²/2).

By the chain rule, n′(x) = −βDx·n(x). With p = nk_BT and T constant:

p′(x) = −βDx·n(x)·k_BT.

**Route 2, force balance.** Take a layer at x > 0 with area A and thickness Δx. It contains about nAΔx particles. Each is pulled towards x = 0 with force Dx, so the total force is Dx·nAΔx in the negative x-direction.

The layer is at rest, so the net pressure force points in the +x direction:

(p(x) − p(x+Δx))·A ≈ Dx·n(x)·AΔx.

Dividing by AΔx and letting Δx → 0 gives

p′(x) = −Dx·n(x).

**Comparison.** −βDx·n·k_BT = −Dx·n. For x > 0 and n > 0 this cancels to βk_BT = 1, so **β = 1/(k_BT)**.

## 3a) Ratio from entropy

The reservoir gives up ΔE as heat, so ΔS = −ΔE/T.

With S = k_B ln Ω, also ΔS = k_B ln Ω₂ − k_B ln Ω₁ = k_B ln(Ω₂/Ω₁).

Therefore Ω₂/Ω₁ = e^(−ΔE/(k_BT)).

All distributions of the fixed total energy are equally probable, so for two single states P₂/P₁ = Ω₂/Ω₁. Hence **P₂/P₁ = e^(−ΔE/(k_BT))**.

## 3b) Numbers

- ΔS = −2.0·10⁻²³ J/K
- ΔS/k_B = −2.0/1.38 = −1.449
- Remaining fraction: Ω₂/Ω₁ = e^(−1.449) = **0.23**
- Temperature: T = ΔE/|ΔS| = 5.0·10⁻²¹ J / 2.0·10⁻²³ J/K = **250 K**

## 3c) Reservoir twice as hot

- T = 500 K
- ΔS = −5.0·10⁻²¹ J / 500 K = −1.0·10⁻²³ J/K
- ΔS/k_B = −0.725
- Remaining fraction: e^(−0.725) = **0.48**

This is the square root of 0.23, as expected when the exponent is halved.

**The statement is false.** The remaining fraction is Ω₂/Ω₁ = e^(ΔS/k_B). It depends only on the change of entropy, not on how much entropy the reservoir has. For the same ΔE, the change −ΔE/T is only half as large for the hot reservoir. The hot one keeps about 48 % and loses about 52 %. The first keeps about 23 % and loses about 77 %. The hot reservoir therefore loses the smaller fraction.

**Methods.** I needed no method from outside the path.

# 3. Gaps

I found **no blocking gap**. Every item can be solved with this block, the listed prior knowledge and school mathematics and physics.

**Minor**

1. **Item 2 (and goals 1 and 2): position-dependent potential energy.** The path never states n(x) ∝ e^(−βE_pot(x)) in general, and shows the force balance only for a constant force. The learner has to transfer both. The tools are available (w(E) holds for any energy difference, plus the chain rule), so a learner can probably bridge it. A likely slip is to carry over the "equal steps, equal factor" pattern or a half-height to the quadratic exponent. Nothing in the path warns against that.

**Checked and not counted as gaps**

- **Effective weight after buoyancy (item 1):** replacing mg·z by F·z is school mechanics.
- **Suspended beads behaving like a gas (item 1):** the task states this.
- **Judging whether the counts fit (item 1a):** the equal-factor check is taught in the prior knowledge. The path gives no criterion for how much scatter is acceptable, but the data do not call for one.
- **S = k_B ln Ω and ΔS = Q/T (item 3):** goal 3 states both, although it does not justify them.
- **"A hot reservoir has more entropy" (item 3c):** the learner does not need to settle this premise. Refuting the conclusion only requires ΔS.

**Wording, not a knowledge gap:** item 1b forbids the tabulated k_B, while the closing instructions say to use it "where needed". The two are compatible, and a careful learner will not be misled.

## Call 2 · part A, the answer of call 1 and part B

# 1. Comparison of my first solution with the official one

| Item | My solution | Official solution | Verdict |
|:--|:--|:--|:--|
| 1a, argument | States paired at equal velocity, common factor e^(−βFz), carried over to mean numbers | Same | Agree |
| 1a, data | 0.505, 0.485, 0.510, all about ½ | Same ratios | Agree |
| 1b | β = 2.46·10²⁰ J⁻¹, k_B = 1.39·10⁻²³ J/K | Same | Agree |
| 1c | False, because the factor does not depend on velocity | Same | Agree |
| 2 | n(x), p′ from p = nk_BT, p′ = −Dx·n from the layer, comparison | Same | Agree |
| 3a | ΔS = −ΔE/T = k_B ln(Ω₂/Ω₁), then P₂/P₁ | Same | Agree |
| 3b | 0.23 and 250 K | Same | Agree |
| 3c | 0.48, statement false | Same | Agree |

I found no mathematical or physical error in the official solution or the scoring steps, and no mismatch with the task text.

- The accepted range for k_B (1.3 to 1.5·10⁻²³ J/K) covers every choice of counts. The single ratios give about 1.33, 1.41 and 1.43·10⁻²³ J/K.
- The step points sum to 12.
- Each performance's steps sum to 4.0. Each has 1.75 partial points and a ceiling of 9.75.

One sentence of my first answer referred to linked MIT problems. Part A shows none, so I withdraw it.

# 2. Grade of my first solution

| Step | Earned | Evidence |
|:--|--:|:--|
| `paired-states` | 2.25 | pairing and common factor (1.25), equal energy difference (0.5), mean numbers (0.5) |
| `measured-beta` | 0.75 | three ratios, β from the half-height |
| `boltzmann-constant` | 0.5 | 1.39·10⁻²³ J/K from the measured β |
| `same-speeds` | 0.5 | velocity independence |
| `trap-density` | 0.5 | n(x) and its derivative |
| `trap-pressure` | 0.25 | first p′ |
| `trap-balance` | 1.0 | layer balance and second p′ |
| `trap-comparison` | 2.25 | both derived and equated |
| `factor-from-entropy` | 2.25 | taken through to P₂/P₁ |
| `remaining-options` | 0.75 | 0.23 and 250 K |
| `hotter-reservoir` | 1.0 | 0.48 and refutation |
| **Total** | **12.0** | |

A learner who followed the path and worked this way would pass.

# 3. Fair grading

## Performance `density-with-height`

| Probe | What the candidate writes | Losses | Total |
|:--|:--|:--|--:|
| Core omitted | 1a: states n = n(0)e^(−βFz), compares the ratios, never pairs states. Everything else is correct, including "the factor does not depend on velocity" in 1c. | `paired-states` −2.25 | 9.75 |
| No work on the performance | none of its four steps | −4.0 | 8.0 |
| Alternative | weight e^(−β(mv²/2+Fz)), compared at fixed v, then summed over v; β from a fit of ln n (about 2.47·10²⁰ J⁻¹) | none | 12.0 |
| Slip | 30 µm = 3.0·10⁻⁶ m, so β and k_B are off by a factor of ten | `measured-beta` −0.5; `boltzmann-constant` follows correctly | 11.5 |

- The partial points are `measured-beta` 0.75 + `same-speeds` 0.5 + `trap-density` 0.5 = 1.75. The ceiling of 9.75 is attained and is below 10.
- The zero rule of `paired-states` blocks partial credit when no states are compared.
- One borderline reading of the 1c sentence is listed in the findings.
- The task explicitly requires states of equal velocity, so another justification cannot replace them.

## Performance `two-slopes`

| Probe | What the candidate writes | Losses | Total |
|:--|:--|:--|--:|
| Core omitted | derives both expressions for p′, never equates them or concludes; uses β = 1/(k_BT) in 1b | `trap-comparison` −2.25 | 9.75 |
| Alternative | the same comparison divided by k_BT: k_BT·n′ = −Dx·n against n′ = −βDx·n | none (equivalent route) | 12.0 |
| Different method | solves the balance equation for n(x) and compares exponents, without differentiating the Boltzmann density | `trap-density` −0.25, `trap-pressure` −0.25, `trap-comparison` −2.25 | 9.25 |
| Slip | n′ = −β(D/2)x·n, leading to β = 2/(k_BT) | `trap-density` −0.25; later steps follow correctly | 11.75 |

- The partial points are 0.5 + 0.25 + 1.0 = 1.75, and the ceiling of 9.75 is correct.
- Leaving out the force derivation instead gives 8.75. Leaving out the density-side expression gives 9.5.
- The deduction for the "different method" follows from the task, which explicitly asks for two derivations of p′(x).

## Performance `entropy-and-options`

| Probe | What the candidate writes | Losses | Total |
|:--|:--|:--|--:|
| Core omitted | 3a: only quotes the Boltzmann factor; 3b and 3c correct | `factor-from-entropy` −2.25 | 9.75 |
| Alternative | 3a through 1/T = dS/dE with S = k_B ln Ω | none | 12.0 |
| Alternative in 3b | T = 250 K first, then e^(−ΔE/(k_BT)) | none under the equivalence clause; 0.5 if the step text is read literally | 12.0 (11.5) |
| Slip | e^(−1.449) evaluated as 0.25, then 3c as √0.25 = 0.50 | `remaining-options` −0.5; `hotter-reservoir` follows correctly | 11.5 |

- The partial points are 0.75 + 1.0 = 1.75, and the ceiling of 9.75 is correct.
- The inverse check holds. 3b uses ΔS = k_B ln(Ω₂/Ω₁) and ΔS = −ΔE/T, but separately. Using them there does not show the general ratio. A script that does equate them there has in fact performed the core.

## Answers to (a) to (c)

- **(a)** Equivalent methods are protected by the general clause. The two exposed cases are the 3b route and the integration route in item 2.
- **(b)** Single slips cost at most 0.5, and follow-on work keeps its points.
- **(c)** No script without one of the three cores can pass. Each goal has one performance, and its core belongs to that goal.

# 4. Gaps

The official solution and rubric use nothing beyond the path, the listed prior knowledge and school mathematics and physics. There is no additional prior knowledge for the closing task.

My earlier minor gap stands as a note only: the transfer to a position-dependent potential and force in item 2 is not demonstrated in the path. The learner also has to take the boxes as thin there. Both follow from the local meaning of n(x), the general w(E) and the thin-layer method.

# 5. Cards

Both cards are correct and consistent with goals 2 and 3 and with the prior knowledge. No card here names additional origin goals, so there is no release condition to check. Two minor remarks are listed below.

## Findings

- **listed (E)** · step `paired-states` · A script with no pairing in 1a that writes in 1c only that slow and fast beads thin out in the same ratio (close to the model answer for 1c) might be read as a comparison at equal velocity, earning 1.25 and reaching 11.0. · Reason for the label: the step demands states set against states and has a zero rule, so a careful grader awards nothing for this bare claim.
- **listed (E)** · step `remaining-options` · "Aus $k_B$ und dem Entropieverlust" leaves open whether finding T first and then using the Boltzmann factor counts for the 0.23. · Reason for the label: the general clause on equivalent routes gives a careful grader the right result, and even a literal reading costs only 0.5 and the script still passes.
- **note** · step `trap-comparison` · Solving the force-balance equation for n(x) and comparing exponents is physically correct but fails (9.25 in my probe). · Reason for the label: the task explicitly requires two derivations of p′(x), so the deduction follows the required method.
- **note** · step `measured-beta` · The second part of the first goal, β from a half-height, can be missed entirely in a passing script (11.25). · Reason for the label: it is asked and scored, and the rules do not require a pass to prove every part of a goal.
- **note** · step `hotter-reservoir` · The third goal's "explain why" is not required, because comparing the two computed fractions is enough to refute the statement, without the argument about the entropy change ΔE/T. · Reason for the label: it concerns a further part of the goal beyond its indispensable core.
- **note** · task item 2 · The path never states n ∝ e^(−βE_pot(x)) for a general potential, shows the layer balance only for a constant force, and does not mention that the compared boxes must then be thin. · Reason for the label: the learner can bridge this with the general w(E), the chain rule and the local meaning of density, so the path remains walkable.
- **note** · Mit dem Boltzmann-Faktor bestimmen, wie die Dichte eines Gases mit der Höhe abnimmt · That equal position and velocity intervals count like states is asserted without justification. · Reason for the label: it is a clearly stated modelling assumption that the learner can apply, not an error.
- **note** · Den Boltzmann-Faktor aus der Entropie des Speichers herleiten · S = k_B ln Ω and ΔS = Q/T are stated without justification. · Reason for the label: both are correct and explicitly given as the starting relations of the derivation.
- **note** · Den Boltzmann-Faktor aus der Entropie des Speichers herleiten · The preceding goal already declares the factor derived, and the closing sentence about "another way" through a gas column reads as if that way were not yet known. · Reason for the label: this is a matter of wording and narrative order and misleads nobody about content.
- **note** · general · The closing instructions offer the value of k_B "where needed" although item 1b forbids its tabulated value. · Reason for the label: the prohibition in 1b is explicit and specific, so the two do not conflict for a careful learner.
- **note** · card 2 · "Je kälter der Speicher, desto kleiner ist der Anteil" does not repeat "for the same energy released". · Reason for the label: the front of the card already fixes one amount ΔE.
- **note** · general · Neither of the two cards covers the density law or β from a half-height from the first goal. · Reason for the label: this is a wish about card coverage, and the existing cards are correct.

Verdict: confirmed

## Call 3 · English edition

# Audit of the two editions

## Framing and goals

| Item | Checks made | Result |
|---|---|---|
| Block title and big question | Both ask why $k_BT$ appears in the exponent. | Same |
| Goal 1: statement and setup | Uniform temperature, exponential decrease, $\beta$ from the half-height, $mgz$ offset | Same |
| Goal 1: argument | Equal boxes, equal intervals, pairs at equal velocity, common factor carried to sums, probabilities and mean numbers; $n(z)$ and $\beta=\ln2/(mgh_{1/2})$ | Same |
| Goal 1: example | $mgh_{1/2}=2.60\cdot10^{-21}$ J, $\beta=2.67\cdot10^{20}$ J⁻¹, $1/\beta=3.75\cdot10^{-21}$ J; arithmetic checks in both | Same |
| Goal 1: closing remarks | Velocity distribution independent of height; the law is only approximate in the real atmosphere; twice the mass gives half the half-height | Same |
| Goal 1 image | Eight and two particles, equal arrows, halving every 5.7 km | Same |
| Goal 2: text | $p=nk_BT$, both expressions for $p'(z)$, direction of the force balance, cancellation, $\beta=1/(k_BT)$, scope of the result | Same |
| Goal 2: check | $k_BT=3.77\cdot10^{-21}$ J at 273 K | Same |
| Goal 2 image | Force below equals force above plus weight | Same |
| Goal 3: text | $S=k_B\ln\Omega$, the $3\times4$ example, $\pm Q/T$, signs in $\Delta S=-\Delta E/T$, $P_2/P_1=\Omega_2/\Omega_1$ | Same |
| Goal 3: example and interpretation | $9.57\cdot10^{-24}$ J/K gives 0.693 and one half; at 150 K one quarter; cold versus hot | Same |
| Goal 3 image | One quarter for the cold reservoir, one half for the hot one | Same |
| "Builds directly on" and prior-knowledge list | Same dependencies, same five goals, same usage rule | Same |

## Prior knowledge texts

| Goal | Checks made | Result |
|---|---|---|
| Comparing two states | Conditions for equilibrium, Boltzmann factor, 0.50 / 0.25 / 0.71, $9.5\cdot10^{-21}$ J, both limits, the $\Delta E>0$ condition | Same |
| Probabilities from ratios | Weights, $4/7$, $2/7$, $1/7$, mean $4\varepsilon/7$, $0.1/0.9=0.11$ | Same |
| Counting the reservoir's ways | 10 / 5 / 1, total 16, equal-likelihood assumption, binomials | Same |
| Same fraction per portion | Givers and takers, $2000/4001$, $1999/4002$, $1000/5001$, restriction to fewer than half filled | Same |
| Exponential function | $w(a+b)=w(a)w(b)$, 0.71, 0.35, 0.7, 0.24, straight-line value 0.07, $\beta=\ln2/\varepsilon$ and its unit | Same |

## Closing task and model solution

| Item | Checks made | Result |
|---|---|---|
| Instructions | Work and reasons required, equivalent methods, rounding, slip cap of 0.5, follow-through, calculator, no time limit, value of $k_B$ | Same |
| 1 stem | 293 K, $9.4\cdot10^{-17}$ N after buoyancy, all four heights and counts | Same |
| 1a | Same demand. Ratios 0.505, 0.485 and 0.510 are all near one half. | Same |
| 1b | Tabulated $k_B$ forbidden. $\beta=2.46\cdot10^{20}$ J⁻¹ and $k_B=1.39\cdot10^{-23}$ J/K check. | Same |
| 1c | Same claim and same rebuttal | Same |
| 2 | Same potential, force direction, conditions and prohibition; same derivation and signs | Same |
| 3a | Boltzmann factor may not be assumed; same entropy derivation and justification of $P\propto\Omega$ | Same |
| 3b | $e^{-1.45}=0.23$ and $T=250$ K | Same |
| 3c | 500 K, $e^{-0.725}=0.48$, same claim and refutation | Same |
| Catalog description | Same three demands, pass mark 10 of 12 | Same |

## Scoring rules

**General grading principle.** Both editions agree on the following:
- Evidence counts anywhere in the submission.
- Partial credit exists only where a criterion names it.
- Bare results and copied information earn nothing.
- "No points" conditions override partial credit.
- A maintained misconception is not a slip and also voids steps that depend on it.
- Own values count where a criterion allows them.

| Step | Points and split checked | Conditions checked | Result |
|---|---|---|---|
| `paired-states` | 2.25 = 1.25 + 0.5 + 0.5 | Zero if the equal-velocity pairing or the common factor is missing | Same |
| `measured-beta` | 0.75 = 0.25 + 0.5 | At least two ratios; one ratio or a fit is enough for $\beta$; tabulated route rejected | Same |
| `boltzmann-constant` | 0.5 | Range 1.3 to $1.5\cdot10^{-23}$ J/K (single-interval values of about 1.33 to 1.43 fall inside it); own measured $\beta$ accepted | Same |
| `same-speeds` | 0.5 | Either reason is enough | Same |
| `trap-density` | 0.5 = 0.25 + 0.25 | Setup and derivative | Same |
| `trap-pressure` | 0.25 | $p=nk_BT$ and first expression | Same |
| `trap-balance` | 1 = 0.5 + 0.5 | Balance and second expression | Same |
| `trap-comparison` | 2.25 | Both derivations and the comparison required | Same |
| `factor-from-entropy` | 2.25 | Stopping at $\Omega_2/\Omega_1$ costs 0.25; no entropy derivation means zero | Same |
| `remaining-options` | 0.75 = 0.5 + 0.25 | Fraction and temperature | Same |
| `hotter-reservoir` | 1 = 0.5 + 0.5 | Either refutation reason is accepted | Same |

The step points add to 12 in both editions.

## Indispensable performances

| Performance | Ceiling check (identical in both editions) | Result |
|---|---|---|
| `density-with-height` | Steps total 4.0. Without the 2.25 core, 0.75 + 0.5 + 0.5 = 1.75 remains, so the ceiling is 9.75. | Same, below 10 |
| `two-slopes` | Steps total 4.0. Without the 2.25 core, 0.5 + 0.25 + 1 = 1.75 remains, so the ceiling is 9.75. | Same, below 10 |
| `entropy-and-options` | Steps total 4.0. Without the 2.25 core, 0.75 + 1 = 1.75 remains, so the ceiling is 9.75. | Same, below 10 |

An omitted performance, a correct alternative method and a minor slip would each be graded the same way in both editions.

## Cards

| Card | Checks made | Result |
|---|---|---|
| Meaning of $\beta$ | $1/(k_BT)$; belongs to the reservoir, not the small system | Same |
| Entropy change | Sign, $k_B\ln(\Omega_2/\Omega_1)$, before and after labels, colder reservoir keeps a smaller fraction | Same |

## Divergences
None.

English edition: equivalent
