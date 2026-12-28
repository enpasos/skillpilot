# Reading of the path · Was Wärme bewegt

| | |
|---|---|
| Block | Was Wärme bewegt (`017dd9b9-b2d6-5e0f-8bba-41c6e95fe8b2`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:e57d4233ad58eb896a45a7798a11145c498311d7ca8effb6f9e65458083d8bc5` |
| priorKnowledgeSha256 | `sha256:4befe366edd2bc76bde64c31d73c8921469e2b9bee67a9cd1ebc69ceba2b80fc` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review: building block 4, "Was Wärme bewegt"

## 1. The path

**Starting point.** The big question asks what grows on heating if nothing moves on average. The learner brings the Boltzmann factor, its derivation by counting, the idea that equal small intervals of position and velocity count as states (from the gas-column goal), and β = 1/(k_BT).

### Goal 1: temperature from the width of the velocity distribution

- **Teaches:** Each velocity component is Gaussian with mean zero and σ_x² = k_BT/m.
- **Carried by:**
  - A symmetry argument for mean zero.
  - The Boltzmann factor of ½mv_x², with equal state counts in equal intervals.
  - A comparison with exp(−v_x²/2σ_x²).
  - The nitrogen example (300 K to 1200 K), the reverse reading from a 68 % interval, and the mass dependence.
- **Learner can then:** derive the shape, write the normalised density, convert between T and σ_x, and scale with T and m.
- **Example to method:** Explicit for T = mσ_x²/k_B. The rule "half-width of the symmetric 68 % interval = σ_x" is stated for the Gaussian and then shown in the reverse example.
- **Thin spots:**
  - The prefactor and the 68 % rule are taken from school statistics, not explained.
  - The step from "weight of a narrow interval" to "probability density" is not spelled out.
  - The three directions are dismissed in one sentence ("same factor for every v_x"). No example treats a full velocity triple.

### Goal 2: k_BT/2 per quadratic contribution

- **Teaches:** Equipartition, its conditions, and how to count contributions.
- **Carried by:**
  - Variance = mean square, giving ½m·mean(v_x²) = ½k_BT.
  - The same Gaussian argument for a spring.
  - A verbal extension to a twisted wire.
  - A counting table (3 contributions for a monatomic particle, 2 for a one-dimensional spring).
  - The optical-trap example.
  - The conditions, with speed v as a counterexample and a remark on quantised energy.
- **Learner can then:** derive ½k_BT for a quadratic coordinate, count contributions, and infer T or a spread from measured fluctuations.
- **Example to method:** Explicit. The general rule is named and its premises listed.
- **Thin spots:**
  - The rule's first statement omits "practically unbounded", which appears only in the following paragraph on conditions.
  - The only counterexample concerns state counting (speed). No non-quadratic energy term is ever examined, so "must be quadratic" is asserted rather than illustrated.
  - The counting table has no case with several position coordinates.

### Order and independent application

The order helps. Goal 1 gives one fully concrete case, and goal 2 generalises it. The reverse order would leave the generalisation without an anchor. The light-wave preview at the end of goal 2 is not needed for the closing task. I see nothing in the order that hurts.

Much of the closing task is near transfer:
- 1a repeats goal 1's derivation.
- 1b repeats the "four times T, twice the width" example.
- Item 2 is the spring derivation and trap inversion applied to the wire, which goal 2 already names.

The more independent steps are in 1c, 3a (counting four contributions) and 3c.

## 2. Solution of the closing task

### 1a

The energy contribution of the x-motion is ½mv_x². The other components and the position contribute factors that do not depend on v_x, so they cancel in ratios. Equally narrow v_x intervals contain equally many states. Therefore, for equal intervals:

P(at v_x) / P(at 0) = exp(−mv_x²/(2k_BT))

This depends only on v_x², so it is symmetric about zero with its maximum there. It has the Gaussian form exp(−v_x²/(2σ_x²)) with

σ_x² = k_BT/m, so σ_x = √(k_BT/m)

The area under a probability density is 1, so

**p(v_x) = √(m/(2πk_BT)) · exp(−mv_x²/(2k_BT))**

68 % of values lie within ±250 m/s, so σ_x = 250 m/s.

T = mσ_x²/k_B = 6.63·10⁻²⁶ · 62 500 / 1.38·10⁻²³ K = 4.14·10⁻²¹ / 1.38·10⁻²³ K ≈ **300 K**

### 1b

Now σ_x = 500 m/s. Since T is proportional to σ_x², doubling σ_x quadruples T: **T ≈ 1200 K**.

The statement is wrong. Velocities to the right and to the left remain equally likely, so the mean of v_x is still zero. What grows is the spread, and with it the mean of v_x² and the typical magnitude |v_x|. The curve becomes twice as wide and half as high.

### 1c

By equal status of the directions:

mean(v_x² + v_y² + v_z²) = 3σ_x² = 3 · 62 500 = **187 500 m²/s²**

Its square root is √3 · 250 m/s ≈ **433 m/s**.

By independence the three factors multiply, which is the Boltzmann factor of the total kinetic energy. For equally small regions:

ratio = exp(−m(v_x² + v_y² + v_z²)/(2k_BT)) = exp(−3·250²/(2·250²)) = e^(−1.5) ≈ 0.22

That velocity is **about 4.5 times rarer** than (0,0,0).

### 2a

The Boltzmann factor is exp(−Dφ²/(2k_BT)). Equal intervals of φ contain equally many states, and φ is continuous and practically unbounded for these small twists. So φ is Gaussian with mean zero and σ² = k_BT/D. Hence mean(φ²) = σ², and

**mean energy = ½D·mean(φ²) = ½D · k_BT/D = ½k_BT**

A natural alternative is to integrate ½Dφ²·p(φ) by parts. The path instead uses the meaning of σ² as the variance, which is equivalent and sufficient.

### 2b

The mirror is in equilibrium with the air, so both have the same T.

T = D·mean(φ²)/k_B = 9.4·10⁻¹⁶ · 4.2·10⁻⁶ / 1.38·10⁻²³ K = 3.95·10⁻²¹ / 1.38·10⁻²³ K ≈ **286 K**

### 3a

There are four independent quadratic contributions (v_x, v_y, x, y), so the mean energy per particle is 4 · ½k_BT = 2k_BT.

ΔE = N · 2k_B · ΔT = 10²⁰ · 2 · 1.38·10⁻²³ · 100 J ≈ **0.28 J**

### 3b

σ_x = √(k_BT/m), so doubling m changes the width by the factor **1/√2 ≈ 0.71**. The mean energy stays **2k_BT**, because the mass drops out. The position spread is also unchanged.

### 3c

**Not for the position part.** c|x| and c|y| are not quadratic. The factor exp(−c|x|/(k_BT)) is not a Gaussian, so the step σ² = k_BT/D has no counterpart, and ½k_BT per term is not justified. The two velocity terms are still quadratic and together give k_BT. The position part needs its own calculation.

This answers the question with what the path teaches. As a side check beyond what is asked: integrating the exponential distribution (using integration by parts) gives mean(c|x|) = k_BT. The total would be 3k_BT, not 2k_BT. The path does not demonstrate this calculation.

## 3. Gaps

I found **no blocking gap**. Every item can be completed with this block, the listed prior knowledge and school mathematics.

| Where | What is assumed | Seriousness |
|---|---|---|
| Goal 1 and goal 2; items 1a, 2a | Knowledge of the normal distribution: its density with prefactor 1/(σ√(2π)), the 68 % rule, and that σ² of this curve is the mean square deviation. The text appeals to it as known from statistics. This goes beyond "mean and standard deviation" if the school baseline is read strictly. The needed facts are all stated, so they can be applied. | Minor |
| Goal 1; items 1a, 1c | The meaning of a probability density for a continuous quantity: probability in a narrow interval ≈ density × width, so density ratios are ratios for equally small regions. The goal moves from intervals to density without saying this. | Minor |

Two points are thinly modelled but are not knowledge gaps:
- **Item 1c:** combining three components is never shown. The product rule for independent events, or the Boltzmann factor of the total energy, covers it, and the item itself states the independence.
- **Item 3c:** no non-quadratic energy term appears in the path. The stated premise "the contribution must be quadratic" is enough for the requested justification.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, step 2: "Was Wärme bewegt"

## 1. Comparison of the two solutions

| Item | My first answer | Official | Judgement |
|---|---|---|---|
| 1a derivation | Boltzmann factor, equal intervals, Gaussian at zero, σ_x² = k_BT/m | Same | Agree |
| 1a density | √(m/(2πk_BT)) · exp(−mv_x²/(2k_BT)) | Same | Agree |
| 1a temperature | 300 K | 300 K | Agree |
| 1b | 1200 K; the mean stays zero, the spread grows | Same | Agree |
| 1c mean square and root | 187 500 m²/s², 433 m/s | 1.9·10⁵ m²/s², 433 m/s | Agree (rounding) |
| 1c ratio | e^(−3/2) ≈ 0.22, about 4.5 times rarer | e^(−3/2) ≈ 0.22 | Agree |
| 2a | Gaussian with variance k_BT/D, mean energy ½k_BT | Same | Agree |
| 2b | 286 K | 286 K | Agree |
| 3a | Four terms, 2k_BT, 0.28 J | Same | Agree |
| 3b | Factor 1/√2, energy unchanged | Same | Agree |
| 3c | Counting is valid for the velocity terms, not for the position terms | Same | Agree |

I found no mathematical or physical error in the official solution or the scoring steps, and no mismatch with the task text. Every asked result carries points.

## 2. Grade of my first solution

| Step | Points |
|---|---|
| `gauss-reason` | 2.25 / 2.25 |
| `full-density` | 0.25 / 0.25 |
| `gas-temperature` | 0.25 / 0.25 |
| `hotter-gas` | 0.25 / 0.25 |
| `zero-mean` | 0.25 / 0.25 |
| `three-directions` | 0.5 / 0.5 |
| `mirror-idea` | 2.25 / 2.25 |
| `mirror-temperature` | 0.5 / 0.5 |
| `count-terms` | 2.25 / 2.25 |
| `heating-energy` | 0.25 / 0.25 |
| `double-mass` | 0.25 / 0.25 |
| `same-energy` | 0.25 / 0.25 |
| `not-quadratic` | 0.5 / 0.5 |
| **Total** | **10 / 10** |

A learner who followed the path and worked this way would pass.

## 3. Fair grading

### (a) Other correct methods

| Probe | What the candidate writes | Steps | Total |
|---|---|---|---|
| Width | Gets σ_x² = k_BT/m from the inflection points or from the integral of v_x² over the Boltzmann factor | `gauss-reason` names both routes | 10 |
| Mirror | Integrates ½Dφ² over the normalised Boltzmann factor by parts | `mirror-idea` names the integral | 10 |
| Counting | Treats x and y as two independent spring pendulums, each with velocity and displacement, k_BT each | `count-terms`, as an equivalent way of counting the four terms | 10 |
| Counting | Computes the mean squares of v_x, v_y, x, y from their widths and adds the four energies | `count-terms` | 10 |
| 1c | Writes mean square speed = 3k_BT/m and one exponential with the total kinetic energy | `three-directions` | 10 |

I found no correct approach that the step texts would penalise.

### (b) Small errors

| Slip | Affected steps | Total |
|---|---|---|
| T = 3000 K in 1a, then 12 000 K in 1b by the factor four | `gas-temperature` −0.25; `hotter-gas` full as follow-on | 9.75 |
| σ_x² = 2k_BT/m as a single factor slip, then 150 K and 600 K | `gauss-reason` −0.5; both temperatures full | 9.5 |
| Mirror temperature off by a power of ten | `mirror-temperature` at most −0.5 | at least 9.5 |
| Four terms listed, 4·½k_BT evaluated as 4k_BT, then 0.55 J | `count-terms` −0.5; `heating-energy`, `same-energy` full | 9.5 |

Small slips cost little, and follow-on errors are protected. A stated and maintained wrong rule, such as "each quadratic term carries k_BT", is different. It loses `count-terms`, while `heating-energy` still counts because it expressly allows own values. With `same-energy` and `not-quadratic` intact, the total is 7.75. That is the intended treatment of a conceptual error.

### (c) Omission probes

**`width-is-temperature` (declared partial 1.75, ceiling 7.75)**

The candidate quotes σ_x² = k_BT/m and the full density without derivation, then does everything else correctly.

| | Points |
|---|---|
| Lost: `gauss-reason` | −2.25 |
| Earned in this performance: `full-density` 0.25, `gas-temperature` 0.25, `hotter-gas` 0.25, `zero-mean` 0.25, `three-directions` 0.5, `double-mass` 0.25 | 1.75 |
| Earned elsewhere: `mirror-idea` 2.25, `mirror-temperature` 0.5, `count-terms` 2.25, `heating-energy` 0.25, `same-energy` 0.25, `not-quadratic` 0.5 | 6.0 |
| **Total** | **7.75** |

- The x-direction factor that appears in 1c, and the derivation for φ in 2a, do not satisfy `gauss-reason`. The step asks for the derivation for the motion in x and refuses the ready-made width.
- The step names no partial credit. Setting up the factor without obtaining the width earns 0.
- With no work at all on the seven steps of this performance, the total is 6.0.

**`half-kt-derived` (declared partial 0.5, ceiling 7.75)**

The candidate writes "by equipartition the mean is ½k_BT", then Dφ̄² = k_BT and 286 K. Everything else is correct.

| | Points |
|---|---|
| Lost: `mirror-idea` | −2.25 |
| Earned in this performance: `mirror-temperature` | 0.5 |
| Earned elsewhere | 7.25 |
| **Total** | **7.75** |

- Writing the factor exp(−Dφ²/(2k_BT)) followed only by "so ½k_BT" also earns 0 on `mirror-idea`.
- With item 2 left empty, the total is 7.25.
- The derivation in 1a gives a width for v_x, not the mirror's variance or mean energy, so it cannot replace 2a.

**`count-quadratic` (declared partial 1, ceiling 7.75)**

The candidate counts six terms (three positions, three velocities), gets 3k_BT and 0.41 J, and does the rest correctly. A bare "2k_BT" without counting scores the same way.

| | Points |
|---|---|
| Lost: `count-terms` | −2.25 |
| Earned in this performance: `heating-energy` 0.25, `same-energy` 0.25, `not-quadratic` 0.5 | 1.0 |
| Earned elsewhere | 6.75 |
| **Total** | **7.75** |

- With no work on the four steps of this performance, the total is 6.75.
- The evidence behind the partial points does not establish the count. A wrongly counted energy is allowed in `heating-energy`, and mass independence or "not quadratic" does not show that there are four terms.

All three ceilings are correct and attainable, and all lie below the pass mark of 8. The required method cannot be bypassed in any of the three. Each goal has at least one indispensable performance, and each core belongs to its goal.

A further part of goal 1 is not protected. A script that skips both temperature determinations loses only 0.5 and passes with 9.5.

The model solution states that equally narrow intervals hold equally many states. Neither `gauss-reason` nor `mirror-idea` asks for this premise.

## 4. Gaps

Part B changes nothing in my gap list. The official solution needs the normal distribution from school statistics, the addition of mean squares, and the product of Boltzmann factors. The last two follow from school mathematics and the prior knowledge. Inflection points and integrals are only optional routes.

There is no blocking gap. The remaining points are minor:
- The facts about the normal distribution are borrowed from school.
- The link between probability density and an equally small region is not spelled out.
- Combining three components is not shown before 1c.
- No non-quadratic energy term is examined before 3c.
- The first statement of the equipartition theorem omits "practically unbounded".

## 5. Cards

Both cards are correct and match the path.
- **Card 1:** the curve stays centred at zero, becomes wider and lower, and σ_x² = k_BT/m.
- **Card 2:** it gives the theorem with all the conditions taught in goal 2, including the limit for energy that comes in portions.

The block lists no shared card that needs additional goals.

## Findings
- **note** · goal "Aus der Breite der Geschwindigkeitsverteilung die Temperatur eines Gases bestimmen" · The Gaussian prefactor and the 68 % rule are taken from school statistics without explanation. · Reason for the label: every fact needed is stated in the goal text, so the path can be walked.
- **note** · goal "Aus der Breite der Geschwindigkeitsverteilung die Temperatur eines Gases bestimmen" · The step from the weight of an equally small region to a probability density, used in 1c, is not spelled out. · Reason for the label: the density concept and the equal-interval argument are enough to answer correctly.
- **note** · goal "Aus der Breite der Geschwindigkeitsverteilung die Temperatur eines Gases bestimmen" · No example combines the three velocity components before item 1c asks for it. · Reason for the label: this concerns demand only, since independence, the Boltzmann factor and exponent rules suffice.
- **note** · goal "Jedem quadratischen Energiebeitrag im Mittel $k_BT/2$ zuordnen" · No non-quadratic energy term is examined before item 3c. · Reason for the label: the condition "quadratic" is stated clearly and is enough for the requested justification.
- **note** · goal "Jedem quadratischen Energiebeitrag im Mittel $k_BT/2$ zuordnen" · The first statement of the equipartition theorem leaves out "practically unbounded", which only the next paragraph adds. · Reason for the label: the full list of conditions follows immediately and card 2 repeats it, so this is a matter of wording.
- **note** · general · The premises of equally many states in equal intervals and of a continuous quantity are neither demanded nor scored (`gauss-reason`, `mirror-idea`, item 3). · Reason for the label: these are further parts of the lesson, and both goals keep their indispensable performances.
- **note** · step `gas-temperature` · A script can skip determining the temperature from the width, including `hotter-gas`, and still pass with 9.5 points. · Reason for the label: this part of goal 1 is asked and scored, while the core performance, deriving the curve and its width, stays indispensable.

Verdict: confirmed

## Call 3 · English edition

# Audit

## Big question and goals

- **Big question:** Both ask what grows on heating when nothing moves on average.
- **Goal "width of the velocity distribution / temperature":**
  - The goal statement, sign convention, zero mean and equal-interval state counting match.
  - Both give the same Boltzmann factor, Gaussian, σ² = k_BT/m, T = mσ²/k_B, 68 % rule, prefactor and full density.
  - Nitrogen example: √(4.14·10⁻²¹ / 4.65·10⁻²⁶) ≈ 298 m/s. At four times the temperature this gives ≈ 597 m/s, with the peak half as high.
  - Reverse reading: 4.65·10⁻²⁶ · 422² / 1.38·10⁻²³ ≈ 600 K.
  - A quarter of the mass gives twice the width in both.
- **Goal "k_BT/2 per quadratic term":**
  - The statement, derivation and spring and torsion cases match.
  - The equipartition conditions match: quadratic, continuous, practically unlimited, equal state counts.
  - Both exclude speed as a counting variable and give the same two-part restriction for energy in portions.
  - The table gives 3k_BT/2 and k_BT in both.
  - Bead example: 4.14·10⁻¹⁵ m², giving ≈ 64 nm.
  - The outlook to standing light waves matches.
- **Goal images:** Both editions show 300 K and 1200 K curves with doubled width, and systems with 3, 2 and 2 quadratic terms.
- **Prior knowledge:**
  - The same seven goals are listed.
  - In all seven full texts, the formulas, numbers, conditions and negations correspond.
  - No separately labelled task-only requirement appears in either edition.

## Closing task and solution

| Item | Comparison of task and solution | Hand check |
|---|---|---|
| 1a | Same data and same three demands: derivation, full density, temperature | ≈ 300 K |
| 1b | Same data, same quoted misconception, same rejection | 1200 K |
| 1c | Same two questions and the "equally small range" condition | 3 · 250² = 187 500; root ≈ 433 m/s; e^(−3/2) ≈ 0.22 |
| 2a | Both require a derivation and reject merely quoting the theorem | k_BT/2 |
| 2b | Same data and solution | ≈ 286 K |
| 3a | Same energy expression and particle number; four terms | 2.76·10⁻²¹ J per particle; ≈ 0.28 J in total |
| 3b | Same questions and answers | factor 1/√2; mean energy unchanged |
| 3c | Same potential and same answer: counting works for the motion, not for the potential energy | — |

- **Instructions:** Both editions match on showing work, equivalent methods, rounding, the 0.5-point limit for slips, follow-through, calculator use, time limit and k_B.
- **Catalog description:** Equivalent, with a pass mark of 8 out of 10 in both.
- **Linked practice:** Same exam, problem part, description, restriction to part (b) and licence.

## Scoring rules

**General rules.** These match in both editions:
- Evidence counts wherever it appears.
- Partial credit exists only where a criterion names it.
- Unsupported or copied results earn nothing.
- "No points without" conditions override partial credit.
- A maintained misconception is not treated as a slip.
- Explicit permission to use the learner's own values is honoured.

**Steps.**

| Step | Points | Result of comparison |
|---|---|---|
| `gauss-reason` | 2.25 | Same requirements, alternatives (inflection points, integral) and zero rule |
| `full-density` | 0.25 | Same two accepted prefactor forms; no justification needed |
| `gas-temperature` | 0.25 | Same |
| `hotter-gas` | 0.25 | Same two accepted routes |
| `zero-mean` | 0.25 | Same minimum answer |
| `three-directions` | 0.5 | Same split of 0.25 + 0.25 |
| `mirror-idea` | 2.25 | Same requirements, integral alternative and zero for quoting the theorem |
| `mirror-temperature` | 0.5 | Same |
| `count-terms` | 2.25 | Same; a different number of terms earns nothing |
| `heating-energy` | 0.25 | Both accept a wrongly counted mean energy |
| `double-mass` | 0.25 | Same |
| `same-energy` | 0.25 | Same need for a reason |
| `not-quadratic` | 0.5 | Same; the remark about the motion is optional |

The points add to 10 in both editions.

## Indispensable performances

| Performance | Points in its steps | Most still available without the core | Ceiling |
|---|---|---|---|
| `width-is-temperature` | 4.0 | 1.75 | 10 − 4.0 + 1.75 = 7.75 |
| `half-kt-derived` | 2.75 | 0.5 | 10 − 2.75 + 0.5 = 7.75 |
| `count-quadratic` | 3.25 | 1.0 | 10 − 3.25 + 1.0 = 7.75 |

All three ceilings are below 8 in both editions, and the step and goal assignments match.

**Grading cases, identical in both editions:**
- **Omitted performance:** The script reaches at most 7.75 and fails.
- **Correct alternative:** It earns full points, including the named inflection-point or integral routes.
- **Minor slip:** It costs at most 0.5 in the step where it occurs, and correct follow-through keeps full points.
- **Wrong term count:** `count-terms` earns nothing, but `heating-energy` can still be earned with the learner's own value.

## Cards

- **Card on heating the v_x distribution:** Both say it stays a Gaussian around zero, becomes wider and lower, and has σ² = k_BT/m.
- **Card on equipartition:** Both give the same statement, classical-equilibrium condition, continuity and state-counting conditions, and restriction for energy in portions.

## Divergences
None.

English edition: equivalent
