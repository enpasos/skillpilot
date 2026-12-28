# Reading of the path · Einsteins Weg zum selben Gesetz

| | |
|---|---|
| Block | Einsteins Weg zum selben Gesetz (`a2600f1b-3e19-5d71-9b68-2b54c901574c`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:705a688c804a5bdd0e2ae2e049d7e7f84791d55a752c54eef4fc000c39cbc4aa` |
| priorKnowledgeSha256 | `sha256:6baa33c6788d7b5b310613ebadb9d5755603ca990eea02f37e5d49f0837d9ad1` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Independent review: "Einsteins Weg zum selben Gesetz"

## 1. The path

**Big question to goal 1.** The question asks why light *must* be able to stimulate emission. Goal 1 answers it directly, so the block opens on its own question.

### Goal 1: balancing absorption and emission

- **Teaches:** the two-state atom, the ratio N₂/N₁ = e^(−x) with x = hf/(k_BT), absorption at rate B₁₂u_fN₁, spontaneous emission at rate AN₂, and "up = down" in equilibrium.
- **Carried by:** a symbolic argument. With only these two processes, u_f = (A/B₁₂)e^(−x), which stays bounded as T grows. The earlier result u_f ∝ T at high temperature has no bound. A second argument says that downward transitions are capped at AN, while upward ones keep increasing.
- **Afterwards the learner can:** write the balance, show that spontaneous emission alone fails, and complete the balance with B₂₁u_fN₂. The number example (4000, 9000, 5000) shows how to find a missing rate.
- **Example to method:** explicit. The balance principle is stated in general words before it is applied.

### Goal 2: Planck's law from the balance

- **Teaches:** solving for u_f, B₁₂ = B₂₁ from the hot limit, A/B = 8πhf³/c³ from the classical limit, and stimulated/spontaneous = n̄.
- **Carried by:** the derivation in the steps "Auflösen", "Sehr heiß" and "Der Vorfaktor", then the n̄ = 1 example and the image for n̄ = 2.
- **Afterwards the learner can:** derive the law, convert between n̄, transition rates and level populations, and attribute the −1 to stimulated emission.
- **Example to method:** the derivation is clearly ordered. It is not restated as a reusable recipe (insert the population ratio, use the hot limit for the B's, use the small-x limit for A/B). It is carried out only for one state per energy.

### Goal 3: when light is amplified

- **Teaches:** net gain Bu_f(N₂ − N₁), population inversion, why neither heating nor two-state optical pumping gives inversion, three-state pumping and the laser.
- **Carried by:** the gain-minus-loss expression, two numerical Boltzmann factors and the steady-state ratio N₂/N₁ = Bu_f/(A + Bu_f).
- **Afterwards the learner can:** decide whether a two-state medium amplifies and justify the decision.
- **Example to method:** explicit for one state per level. For several states per level there is only a warning ("Dann musst du Gewinn und Verlust neu gegeneinander aufrechnen"), with no worked instance.
- **A muddy sentence:** "schwächt einen Strahl immer, sofern …" combines "always" with a condition. A learner may be unsure whether thermal matter always attenuates a beam.

### Order

The order 1 → 2 → 3 helps. B₂₁ is introduced because it is needed, then determined, then used. Goal 2's n̄ interpretation also links back to the mode picture. I see no place where the order hurts.

The degenerate case appears only as side remarks in goals 2 and 3. The one place where it must actually be carried out is the closing task.

### Path to independent application

The closing items differ a lot in how much is new:

| Item | Relation to the goal texts |
|---|---|
| 1 | Short application of goal 2 |
| 2a | The derivation is in goal 1 almost as it stands. Only the doubling is new |
| 2b | Prior knowledge plus the explanation in goals 1 and 2 |
| 3a | Real transfer (degenerate levels) |
| 3b | Repeats goal 2's prefactor step |
| 3c | Transfer back to an earlier block |
| 4a | Real transfer |
| 4b, 4c | Largely reproduce the goal 3 paragraphs "Heizen hilft nicht" and "Auch dauerndes helles Licht genügt nicht" |

## 2. My solution

### 1a)

In thermal radiation, stimulated/spontaneous = Bu_f/A = n̄ (goal 2).

- Stimulated emissions: 0.25 · 8000 = **2000 per second**.
- In equilibrium, up equals down, so absorptions = 8000 + 2000 = **10 000 per second**.

### 1b)

From N₁n̄ = N₂(1 + n̄):

N₂/N₁ = 0.25/1.25 = 0.2.

The fraction in the upper state is N₂/(N₁ + N₂) = 0.2/1.2 = **1/6 ≈ 0.17**.

Check: absorption per spontaneous emission is n̄N₁/N₂ = 0.25 · 5 = 1.25, and 1.25 · 8000 = 10 000. ✓

### 2a)

The balance is B₁₂u_fN₁ = AN₂. With N₂/N₁ = e^(−x):

**u_f = (A/B₁₂) · e^(−hf/(k_BT))**

Doubling T takes x from 0.10 to 0.05:

u_f,new/u_f,old = e^(−0.05)/e^(−0.10) = e^(0.05) ≈ **1.05**

With further heating, x → 0 and e^(−x) → 1. So u_f approaches the fixed value A/B₁₂ and never exceeds it. Measured from the starting point, the total growth is at most e^(0.10) ≈ 1.11.

### 2b)

In our world u_f = (8πhf³/c³) / (e^x − 1). Therefore:

factor = (e^(0.10) − 1)/(e^(0.05) − 1) = 0.10517/0.05127 ≈ **2.05**

This is close to the classical factor 2.

Our balance has a second downward path: B u_f N₁ = AN₂ + B u_f N₂. In net form this is B u_f (N₁ − N₂) = AN₂. At high temperature N₂ approaches N₁, so absorption and stimulated emission nearly cancel. u_f must then grow without bound to balance spontaneous emission. **Stimulated emission** produces the −1.

### 3a)

With three states in the upper level (prior knowledge on states of equal energy), N₂/N₁ = 3e^(−x). The balance is B₁₂u_fN₁ = AN₂ + B₂₁u_fN₂, so:

u_f = A/(B₁₂N₁/N₂ − B₂₁) = **A/((B₁₂/3)e^x − B₂₁)**

For T → ∞, e^x → 1 and u_f must grow without bound. The denominator must therefore go to zero: **B₁₂ = 3B₂₁**.

### 3b)

Now u_f = (A/B₂₁)/(e^x − 1). For small x, e^x ≈ 1 + x, so u_f ≈ (A/B₂₁) · k_BT/(hf). Setting this equal to 8πf²k_BT/c³ gives:

**A/B₂₁ = 8πhf³/c³**

**u_f = (8πhf³/c³) · 1/(e^(hf/(k_BT)) − 1)**

### 3c)

The equilibrium radiation in an oven depends only on T and f, not on the wall material (earlier block, second-law argument). The atoms belong to the wall. If walls made of different atoms gave different spectra, two ovens at the same temperature could create a temperature difference on their own. The atomic coefficients therefore have to fit the one law, here through B₁₂ = 3B₂₁.

An equivalent view is that mode density, n̄ and hf contain nothing about the atoms. The path teaches both.

### 4a)

The coefficients belong to the atom, so B₁₂ = 3B₂₁ also holds out of equilibrium.

- Loss: B₁₂u_f · 100 = 300 B₂₁u_f.
- Gain: B₂₁u_f · 130 = 130 B₂₁u_f.

Per 100 absorptions there are 130/300 · 100 ≈ 43 stimulated emissions. The beam therefore **loses about 57 photons per 100 absorptions**, although more atoms are in the upper level than in the lower one.

Amplification needs B₂₁N₂ > B₁₂N₁, that is **N₂/N₁ > 3**.

### 4b)

In thermal equilibrium N₂/N₁ = e^(−x) < 1 for every finite T. The change in the beam, Bu_f(N₂ − N₁), is therefore always negative. Heating brings the ratio towards 1, so the gas becomes more transparent, but it **never amplifies**. The proposal cannot work.

### 4c)

After a long time the populations are steady:

Bu_fN₁ = AN₂ + Bu_fN₂, so N₂/N₁ = Bu_f/(A + Bu_f) < 1.

Brighter light moves the ratio towards 1 but never above it. Spontaneous emission always adds to the downward side. **Gas B cannot amplify the beam.** At most it becomes nearly transparent.

### Methods

I needed no method outside this block, the listed prior knowledge and school mathematics. The constants h, k_B and c given with the task are not needed numerically in any item.

## 3. Gaps

**Closing task: no gap found.** Every ingredient is available:

| Ingredient | Source |
|---|---|
| Stimulated/spontaneous = n̄ | Goal 2 |
| Converting a ratio into a fraction | Prior knowledge |
| The factor 3 for three states | Prior knowledge |
| e^x ≈ 1 + x and the classical law | Prior knowledge |
| Independence from wall material | Prior knowledge |
| Gain and loss | Goal 3 |

Items 3a and 4a are harder because the degenerate case is never worked through. I do not count this as a gap, since the balance method and the state counting are both taught.

**Teaching path: two minor gaps.**

1. **Goal 3, "schwarzer Körper" (minor).** The term is used twice, in the brightness condition and in "Der Laser ist das Gegenstück zum schwarzen Körper". Neither this block nor the listed prior knowledge introduces it, and it is not among the stated school topics. The related idea of comparing a directed beam's brightness with thermal radiation is not explained either. A learner can probably read it as "an ideal oven", but the text never says so. No task item depends on it.
2. **Goal 3, a "mode" with a direction (minor).** The prior knowledge defines modes as standing-wave patterns in a box. Goal 3 speaks of the mode of a travelling beam, fixed by frequency, direction and polarisation. That idea is not developed. The text openly asks the learner to accept from quantum theory that the added photon enters the same mode, but not what a travelling mode is. No task item depends on it.

## Call 2 · part A, the answer of call 1 and part B

# Second-step review: "Einsteins Weg zum selben Gesetz"

## 1. Comparison with the official solution

| Item | My solution and the official one | Who is right |
|---|---|---|
| 1a | Same values and same argument | Both |
| 1b | Same | Both |
| 2a | Same law, growth factor and limit | Both |
| 2b | Same factor. I argued with a second downward path and the net flow. The official solution says stimulated emission grows with the light | Both, equivalent |
| 3a | Same | Both |
| 3b | Same | Both |
| 3c | I gave wall-material independence and the atom-free derivation. The official solution gives the first. The step accepts either | Both |
| 4a | Same comparison, number and threshold | Both |
| 4b | Same | Both |
| 4c | I derived the steady-state ratio from the balance with spontaneous emission. The official solution only asserts that light at most equalises the populations | The conclusion is right in both. The official reason is thin because it does not say why equality cannot be exceeded |

I found no mathematical or physical error in the official solution or the step texts, and no mismatch with the task text. The step points add to 12.

## 2. Grade of my first solution

| Step | Points |
|---|---|
| `transitions-count` | 0.75 / 0.75 |
| `upper-share` | 0.5 / 0.5 |
| `without-stimulation` | 2.25 / 2.25 |
| `hot-balance` | 0.75 / 0.75 |
| `three-upper-states` | 2.25 / 2.25 |
| `full-law` | 1.25 / 1.25 |
| `same-law` | 0.5 / 0.5 |
| `net-count` | 2.25 / 2.25 |
| `net-number` | 0.5 / 0.5 |
| `no-heating` | 0.5 / 0.5 |
| `no-bright-light` | 0.5 / 0.5 |
| **Total** | **12 / 12** |

A learner who followed the path and worked this way would pass.

## 3. Fair grading

### (a) Other correct methods

- **Equivalent routes receive full credit.** Examples are the two-process balance written as the full balance with B₂₁ = 0, the growth factor in 2b from the classical limit, and a pair-by-pair gain and loss count in 4a.
- **Comparing with the known Planck law in 3a or 3b scores nothing for that step.** This is fair, because the task expressly requires the high-temperature behaviour in 3a and the classical law in 3b.
- **The net-flow explanation in 2b** is not the wording of `hot-balance`. The equivalence rule covers it.

### (b) Small errors

Single slips cost at most 0.5, and follow-on work keeps its points. The probes below show this.

### (c) Omission, alternative and error probes

Every script is fully correct except for what is listed.

**Performance `balance`** (declared partial 1.5, ceiling 9.75)

| Probe: what the candidate wrote | Affected steps and points | Total |
|---|---|---|
| Omission: quotes the Wien form for the imagined world, gives factor and limit, writes no two-process balance anywhere | `without-stimulation` 0; `transitions-count` 0.75; `hot-balance` 0.75 | 9.75 |
| Omission: balance and law, neither consequence | `without-stimulation` 0 | 9.75 |
| Further part missed: balance, law, factor, no limit | `without-stimulation` 2.0 | 11.75 |
| Alternative: full balance with B₂₁ = 0 | none | 12 |
| Slip: one exponential evaluated wrongly in 2a | `without-stimulation` 1.75 | 11.5 |

The ceiling is correct and attainable, and it is below 10. Neither of the other two steps establishes the two-process balance. The third script still shows the misfit through its factor, so it does not lack the core.

**Performance `coefficients`** (declared partial 2.25, ceiling 9.75)

| Probe: what the candidate wrote | Affected steps and points | Total |
|---|---|---|
| Omission: only states B₁₂ = 3B₂₁, then writes the law and does the small-x comparison | `three-upper-states` 0; `upper-share` 0.5; `full-law` 1.25; `same-law` 0.5 | 9.75 |
| Alternative: divides the balance by u_f and lets u_f grow without bound, and also solves for u_f | none | 12 |
| Method not allowed by the task: matches coefficients with Planck's law | `three-upper-states` 0 | 9.75 |
| Slip: factor 3 correct at the start, lost in rearranging, so B₁₂ = B₂₁ | `three-upper-states` 1.75; `full-law` 1.25; `net-count` 2.25; `net-number` 0.5 | 11.5 |
| Misconception: factor 3 never used | `three-upper-states` 0; later steps follow the candidate's own ratio | 9.75 |

The ceiling is correct and attainable. The small-x comparison does not establish the high-temperature derivation. The slip is one error carried forward. It also makes 4a easier, and the gas is then judged to amplify.

**Performance `amplification`** (declared partial 1, ceiling 9.25)

| Probe: what the candidate wrote | Affected steps and points | Total |
|---|---|---|
| Omission: judges gas C only by occupation per upper state, with no photon gain or loss; 4b and 4c correct | `net-count` 0; `net-number` 0; `no-heating` 0.5; `no-bright-light` 0.5 | 9.25 |
| Ignores the ratio it derived in 3a | `net-count` 0; `net-number` 0 | 9.25 |
| Alternative: gain and loss for each of three state pairs | none | 12 |
| Slip: arithmetic error in the per-100 number only | `net-number` 0 | 11.5 |
| Slip: threshold inverted after a correct comparison | `net-count` 1.75 | 11.5 |

The ceiling is correct and attainable. Working out the photons lost per 100 absorptions is itself a gain and loss comparison. A script with that evidence therefore does not lack the core. Even a grader who gave it `net-number` alone would reach only 9.75.

No script lacking a core can pass, and each of the three goals has its own indispensable performance.

## 4. Gaps again

The official solution and the rubric use nothing beyond the block, the listed prior knowledge and school mathematics. Part B does not change my gap list:

- **Closing task:** no gap. The case with three upper states is new to the learner, but it can be solved with the prior knowledge on states of equal energy.
- **Teaching path:** two minor points in goal 3, the unexplained "schwarzer Körper" and the undeveloped idea of a travelling mode. No task item depends on either.

## 5. Cards

All three cards are physically correct and consistent with the lessons. All come from this block, so none needs deferred release. The second card leaves out that its ratio statement refers to thermal radiation.

## Findings

- **note** · step `no-bright-light` · The step, like the official 4c, gives full credit to the claim that light at most equalises the populations, without requiring why (spontaneous emission also acts downward). · Reason for the label: the claim is correct and no wrong script gains from it; this is a wish for more demand.
- **note** · step `without-stimulation` · One of the two consequences, for instance the fixed upper limit, can be left out for only 0.25, so the script still passes. · Reason for the label: the remaining factor still shows the misfit, so only a further part of the goal is missable, not the core.
- **note** · step `hot-balance` · Attributing the −1 to stimulated emission, which goal 2 names, is worth only 0.25 and can be missed in a passing script. · Reason for the label: it is asked and scored, and it is not the core of goal 2.
- **note** · step `no-heating` · That heating never suffices, part of goal 3, can be missed with a total of 11.5. · Reason for the label: it is asked and scored; the goal's core is carried by `net-count`.
- **listed (E)** · step `hot-balance` · The step names one explanation (stimulated emission grows with the light) and does not mention the equivalent net-flow argument. · Reason for the label: the equivalence rule lets a careful grader credit it, so no correct script should be graded down.
- **listed (E)** · step `three-upper-states` · A factor 3 inverted already in the starting ratio is not explicitly classed as a missing factor or a small error, and the readings give 9.75 or 11.5 for a script that then works on consistently. · Reason for the label: the slip clause applies only when the factor is correct at the start, so a careful grader reaches zero for this step.
- **listed (E)** · step `net-count` · It is not stated whether a purely numerical per-100 comparison, without the symbolic gain and loss terms, meets the required comparison, which overlaps with `net-number`. · Reason for the label: it is an equivalent comparison that a careful grader accepts, and the script fails or passes correctly under the declared ceiling either way.
- **note** · goal "Aus der Bilanz das Plancksche Gesetz gewinnen" · The case with several upper states is never practised in a lesson, yet forgetting the factor 3 loses all of `three-upper-states` and leaves 9.75, even if the rest of the method is shown. · Reason for the label: the factor follows from secured prior knowledge and the lessons warn of the case, so the path can be walked; this concerns demand and point distribution.
- **note** · step `net-count` · With the candidate's own wrong ratio (equal coefficients), 4a becomes much easier and the wrong verdict that gas C amplifies still earns full follow-on points. · Reason for the label: this follows the stated follow-on rule, and a script that never used the factor 3 still fails.
- **note** · goal "Begründen, wann Licht beim Durchgang durch Atome stärker wird" · Pumping through a third state and the laser principle are not asked in the closing task. · Reason for the label: a part of a lesson that is not asked does not affect the proof of the goal's core.
- **note** · goal "Begründen, wann Licht beim Durchgang durch Atome stärker wird" · The term "schwarzer Körper" is used without being introduced in the block or the listed prior knowledge. · Reason for the label: it occurs in side remarks that no task item needs, so the path can still be walked.
- **note** · goal "Begründen, wann Licht beim Durchgang durch Atome stärker wird" · A mode of a travelling beam with a direction is used, while the prior knowledge develops only standing-wave modes. · Reason for the label: the text openly takes the point from quantum theory and no task item depends on it.
- **listed (E)** · goal "Begründen, wann Licht beim Durchgang durch Atome stärker wird" · The sentence that thermal matter "always" weakens a beam, provided the beam is bright enough, is hard to parse. · Reason for the label: the statement is physically correct with its condition, and the task lets spontaneous emission be neglected, so it leads to no wrong answer.
- **listed (F)** · card "Was sagt die mittlere Photonenzahl …" · The card gives the ratio of stimulated to spontaneous emission as the mean photon number without saying that this refers to thermal radiation. · Reason for the label: the course defines that mean only for thermal equilibrium, so a careful learner will not be misled.

Verdict: confirmed

## Call 3 · English edition

# Audit: German and English editions of building block 12

I compared the two editions by reading them side by side. All arithmetic was done by hand.

## Framing, big question and images

| Item | Check | Result |
|---|---|---|
| Big question | Light must be able to make an excited atom emit even more light | Same |
| Index and catalog description | Block 12 of 13, Part II; count transitions, three upper states, three gases, pass mark 10 of 12 | Same |
| Image "One way up, two ways down" | Absorption goes up; spontaneous emission goes down with one photon; stimulated emission has one photon in and two out | Same |
| Image "Two up, three down" | n̄ = 2; 3 atoms below × 2 = 6 up, 2 above × 3 = 6 down | Same |
| Image "More above than below" | More atoms below weakens the beam; more above strengthens it | Same |

## Learning goals

**Goal 1, balance.** Both ask the learner to balance the transitions and show that spontaneous emission alone does not fit Planck's law.
- Both give the same N₂/N₁, B₁₂u_fN₁, AN₂ and B₂₁u_fN₂.
- Both give the same two-process result, u_f = (A/B₁₂)e^(−x).
- Both keep the negations: B₁₂ does not depend on temperature, spontaneous emission needs no light, and u_f stays below A/B₁₂.
- Both give the upper bound of AN transitions down.
- Numbers: 9000 − 4000 = 5000 in both.

**Goal 2, Planck's law from the balance.** The goal statements match.
- Both give u_f = A/(B₁₂eˣ − B₂₁).
- Both state B₁₂ = B₂₁ only under the condition of one state per energy.
- Both give A/B = 8πhf³/c³ and say the ratio also holds without equilibrium.
- Both give N₁n̄ = N₂(1 + n̄), the example n̄ = 1 with N₂/N₁ = ½, and n̄ ≈ 0.001 for red light at 3000 K.

**Goal 3, amplification.** Both require a population inversion and say heating is never enough.
- Gain minus loss is Bu_f(N₂ − N₁) in both, with the same three cases.
- Both take the "same mode" property from quantum theory.
- Both limit the result to one state per energy.
- Heating values are 0.14 and 0.90 in both.
- Both state the black-body brightness condition and the distinction between own glow and amplification.
- Both give N₂/N₁ = Bu_f/(A + Bu_f) < 1.
- The pumping, mirror and laser statements match.

## Prior-knowledge goals (24)

| Goal (English short name) | Checked | Result |
|---|---|---|
| Boltzmann factor | 4.14 and 2.87·10⁻²¹ J; 0.50, 0.25, 0.71; inverse formulas; limits | Same |
| Probabilities from ratios | 4/7, 2/7, 1/7; 4ε/7; 0.11, not 0.1 | Same |
| States of equal energy | g₂/g₁ formula; CO values at 300, 10 and 3 K; 32 % | Same |
| Counting reservoir ways | 10, 5, 1; total 16; binomials | Same |
| Large reservoir | Givers over takers; 2000/4001, 1999/4002; model limit | Same |
| Exponential function | w(a+b) = w(a)w(b); 0.71, 0.35; 0.49, 0.7, 0.24, 0.07 | Same |
| Density with height | Half-height formula; 5.7 km; 2.67·10²⁰ J⁻¹ | Same |
| β = 1/(k_BT) | Both pressure slopes; 3.77·10⁻²¹ J | Same |
| Velocity distribution width | σ² = k_BT/m; 298, 597, 422 m/s; 600 K | Same |
| Equipartition | Conditions; 3k_BT/2 and k_BT; 64 nm | Same |
| Speed distribution | v² e^(…); factors 4, 0.51, 2.0, 0.067, 0.27 | Same |
| Spectral curve | 79 and 184 µJ/m³; no energy at a single frequency | Same |
| Only temperature matters | Filter argument and second law | Same |
| Three factors | g·n̄·E; example values; mean occupation is not the occupied fraction | Same |
| Standing waves | √(Σm²) = 2L/λ; 122 THz | Same |
| Shell counting | Zero-index rules; πr²Δr; 7.6·10⁸ | Same |
| Density of modes | 8πf²/c³; 2.8·10³; independent of oven size | Same |
| Classical prediction | k_BT per mode; all table values | Same |
| Infinite energy | Factor of 8; convergence caveat | Same |
| Energy steps | x = 1, 0.05, 3, 10; frozen modes; no saving up | Same |
| Exactly n photons | (1 − q)qⁿ; at least n is qⁿ; numerical examples | Same |
| Mean photon number | n̄ = q(1 + n̄); origin of −1; both estimates | Same |
| Planck from three factors | Factor values; where each assumption sits; zero-point energy | Same |
| Limiting cases | Rayleigh-Jeans, Wien, table, ratios, e⁵ ≈ 150 | Same |

## Closing task and model solution

| Item | What is asked | Solution check |
|---|---|---|
| Instructions | Show work; 0.5 slip cap; follow-through; calculator allowed; no time limit; same constants | Same |
| 1a | n̄ = 0.25, 8000 spontaneous | 0.25 × 8000 = 2000; 8000 + 2000 = 10 000, in both |
| 1b | Fraction in upper state | 0.25/1.25 = 1/5, so the fraction is 1/6 ≈ 17 %, in both |
| 2a | Law without stimulated emission; hf = 0.10 k_BT, temperature doubled | e^0.05 ≈ 1.05; limit A/B₁₂, in both |
| 2b | Factor in our world and origin of −1 | 0.1052/0.0513 ≈ 2.05, in both |
| 3a | Three equivalent upper states | N₂/N₁ = 3e^(−x) and B₁₂ = 3B₂₁, in both |
| 3b | A/B₂₁ and the full law | 8πhf³/c³, in both |
| 3c | Why the same law results | Independence from wall material, in both |
| 4a | 100 lower to 130 upper | 100 × 130/300 ≈ 43; loss ≈ 57; threshold N₂ > 3N₁, in both |
| 4b | Can heating make gas A amplify? | No, N₂/N₁ < 1 at every temperature, in both |
| 4c | Gas B under bright light only | No, the populations can at most equalize, in both |

## Scoring rules

**General rules.** These match in both editions:
- Equivalent methods earn the same points, and rounding costs nothing.
- A slip costs at most 0.5, only in its own step, with follow-through.
- A result without work or reason earns nothing, as does information copied from the task.
- "No points without X" overrides partial credit.
- A maintained misconception earns nothing, including in later steps that only reuse its value.
- Explicitly allowed own values always count.

| Step | Points | Criteria compared | Result |
|---|---|---|---|
| `transitions-count` | 0.75 | 0.25 + 0.5; route via 1 + 1/n̄ accepted | Same |
| `upper-share` | 0.5 | Recognizable method required | Same |
| `without-stimulation` | 2.25 | −0.25 for one missing conclusion; zero if both or the balance are missing | Same |
| `hot-balance` | 0.75 | Three parts of 0.25 | Same |
| `three-upper-states` | 2.25 | Zero without balance, factor 3 or inference; −0.5 for factor lost in rearranging; bare statement insufficient | Same |
| `full-law` | 1.25 | 1 + 0.25; zero if quoted without the comparison | Same |
| `same-law` | 0.5 | Two accepted justifications; second law need not be repeated | Same |
| `net-count` | 2.25 | Own ratio; −0.5 without threshold; zero without comparison or if ratio is ignored | Same |
| `net-number` | 0.5 | Own ratio | Same |
| `no-heating` | 0.5 | Below 1 at every temperature | Same |
| `no-bright-light` | 0.5 | At most equal populations | Same |

The points total 12 and the pass mark is 10 in both editions.

## Indispensable performances

| Performance | Value of its steps | Ceiling check | Result |
|---|---|---|---|
| `balance` | 0.75 + 2.25 + 0.75 = 3.75 | 12 − 3.75 + 1.5 = 9.75 < 10 | Same |
| `coefficients` | 0.5 + 2.25 + 1.25 + 0.5 = 4.5 | 12 − 4.5 + 2.25 = 9.75 < 10 | Same |
| `amplification` | 2.25 + 0.5 + 0.5 + 0.5 = 3.75 | 12 − 3.75 + 1 = 9.25 < 10 | Same |

Omitted performances, correct alternatives and minor slips are therefore graded the same way in both languages.

## Cards

| Card | Check | Result |
|---|---|---|
| 1, three processes | Same three rates; only spontaneous emission needs no light | Same |
| 2, n̄ and −1 | n̄ stimulated per spontaneous emission; −1 from stimulated emission | Same |
| 3, amplification | One state each; N₂ > N₁; equilibrium ratio always below 1 | Same |

## Divergences
None.

English edition: equivalent
