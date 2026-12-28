# Reading of the path · Woran die klassische Physik scheitert

| | |
|---|---|
| Block | Woran die klassische Physik scheitert (`10c78a0f-202a-516f-8b29-8e2b5a4d5b90`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:4a6a33a462cdfe6b7f6a31b472a90e250a28f169fe6f5bfad78012da0b7dceb6` |
| priorKnowledgeSha256 | `sha256:538004963a79285fc3ee9cf1ea7e91cec1e6eb1d9ba2401d04768a3599451e89` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review: Woran die klassische Physik scheitert

## 1. The path

The block opens with "Why can't every light wave in the oven have the same energy?" The goals answer it in a sensible sequence: what classical physics predicts, why that is absurd, and which assumption fails.

### Goal 1: Derive the classical spectrum

- **Teaches:** A standing wave has two quadratic contributions (electric and magnetic). Equipartition gives k_BT per mode, and multiplying by g(f) gives u_f = 8πf²k_BT/c³.
- **Carried by:** The derivation itself, plus the 1000 K table comparing classical and real values. I spot-checked the table and it is consistent.
- **Learner can then:** Derive Rayleigh-Jeans and say that it agrees at low frequencies and fails at high ones.
- **Example to method:** The derivation is already general, so nothing has to be transferred. The new step is why a light mode counts as two quadratic terms with continuous, equally weighted values. It is stated compactly but explicitly. The prior equipartition goal announces it in advance.
- **Note:** "Low" and "high" frequency get no criterion until goal 3.

### Goal 2: Infinite energy

- **Teaches:** In each band reaching twice as far as the last, the curve is 4 times higher and the band 2 times wider, so it holds 8 times the energy. The sum therefore diverges.
- **Carried by:** The doubling example, with a useful counterexample (1 + ½ + ¼ + … = 2) showing that infinitely many bands alone prove nothing.
- **Learner can then:** Show the divergence for doubling bands.
- **Example to method:** Only partly explicit. The text says any factor above 1 works and temperature doesn't matter, but never writes the general rule (factor q gives q³). The learner has to repeat the height-times-width argument for another q.
- **Note:** The closing paragraph announces that mode counting and the Boltzmann factor are right and the "any energy" assumption is wrong. At this point that is asserted, not shown. Goal 3 then supplies the replacement.

### Goal 3: Energy steps and x = hf/(k_BT)

- **Teaches:** A mode has energies 0, hf, 2hf, …. Comparing hf with k_BT tells whether it behaves classically or is frozen out. There is no upper limit on photon energy, and many modes can compensate for rare occupation.
- **Carried by:** Numerical cases at 1000 K (x = 0.05, 3, 10, and about 20 for red light), the "why saving up is impossible" argument and the red-glow example.
- **Learner can then:** Compute x, judge the regime, and compare the one-photon state with the empty state.
- **Example to method:** Explicit. x is defined generally and the small, large and intermediate regimes are stated. Solving x = 1 for T is not shown, but it is trivial algebra.
- **Note:** The resolution of the catastrophe (exponential decay beats the growth of mode number and photon energy) appears only in the last paragraph, as a statement. The mean energy per mode is deferred to the next block. The goal's "can do" sentence does not mention explaining why the total stays finite, although task item 3 asks for it.

### Order and coverage

The order helps: each goal creates the problem the next one treats. I see no place where the order hurts seriously. The one weakness is the early verdict at the end of goal 2.

The closing task does not directly ask where the classical law agrees with measurement, which is the second half of goal 1. Item 2b touches it only through x.

## 2. My solution of the closing task

### 1a)

A standing light wave stores energy in its electric and magnetic fields. Each contribution is proportional to the square of the field value. Classically, both values can take any positive or negative value continuously, and equal intervals contain equally many states.

So the equipartition theorem applies: each contribution has mean energy ½k_BT, whatever the constant in front of the square. Each mode therefore has mean energy k_BT, independent of frequency.

At 300 K this is k_BT = 1.38·10⁻²³ · 300 J = 4.14·10⁻²¹ J.

With g(f) = 8πf²/c³ (modes per volume and bandwidth):

u_f = g(f) · k_BT = 8πf²k_BT/c³

### 1b)

The energy per volume is the area under u_f:

U = (8πk_BT/(3c³)) · (f₂³ − f₁³)

- 300³ − 100³ = 2.6·10⁷ THz³
- 900³ − 300³ = 7.02·10⁸ THz³
- The ratio is 702/26 = **27**.

As a check: tripling the frequency makes the curve 9 times higher and the band 3 times wider, giving 27.

In absolute terms, the prefactor is 8πk_BT/(3c³) ≈ 1.28·10⁻⁴⁵ J/(m³·Hz³). This gives about 0.033 J/m³ and 0.90 J/m³.

The next bands (900–2700 THz, 2700–8100 THz, …) each hold 27 times the previous one. The sum 1 + 27 + 729 + … grows without bound. So the room, and any body above 0 K, would have to contain infinite radiation energy, and the walls would lose all their energy to the light. This is the ultraviolet catastrophe.

The goals teach the doubling version. The integral is school mathematics.

### 1c)

U(400–750 THz) = 1.28·10⁻⁴⁵ · (750³ − 400³)·10³⁶ J/m³
= 1.28·10⁻⁴⁵ · 3.58·10⁴⁴ J/m³
≈ **0.46 J/m³**

This is about 1.1·10²⁰ modes per m³, each with 4.14·10⁻²¹ J.

For comparison, a 1000 K oven glows faintly red with about 10¹⁰ red photons per m³, roughly 3·10⁻⁹ J/m³. The prediction is about 10⁸ times that.

The "dark" room would have to shine brightly with visible light, more strongly toward violet because u_f ∝ f². We see no such thing, so the classical assumption is wrong.

### 2a)

x = hf/(k_BT) = (6.626·10⁻³⁴ · 3·10¹³) / (4.14·10⁻²¹) = 1.988·10⁻²⁰ / 4.14·10⁻²¹ ≈ **4.80**

P₁/P₀ = e^(−4.80) ≈ **0.0082**

The mode contains exactly one photon about 1/120 as often as it is empty. It is empty almost all the time (about 99 %) and largely frozen.

### 2b)

x = (6.626·10⁻³⁴ · 1·10⁸) / (4.14·10⁻²¹) ≈ **1.6·10⁻⁵**

This is much smaller than 1: about 62 000 energy steps fit into k_BT. The energy is practically continuous, so **yes, the mode behaves classically**.

### 2c)

hf = k_BT gives T = hf/k_B = 1.988·10⁻²⁰ / 1.38·10⁻²³ K ≈ **1.44·10³ K**

### 3)

**A is false.** g(f) = 8πf²/c³ grows with frequency. At twice the frequency, a narrow band of equal width holds 4 times as many modes.

**B is false.** k_BT is a scale for comparison, not a maximum. A photon of frequency f always carries hf, which can be far larger than k_BT. Such states are merely rare, with relative frequency e^(−x). The red glow of a 1000 K oven shows it: there x ≈ 20, yet red photons exist.

**Correct explanation.** A mode can only have the energies 0, hf, 2hf, …. For hf ≫ k_BT, even the first step is very unlikely (e^(−x)), and higher steps are rarer still. The wall cannot deliver part of a step, so these modes are almost always empty. Their mean energy is therefore not k_BT but approximately hf·e^(−x).

The energy per bandwidth then behaves like f² · hf · e^(−hf/(k_BT)). The powers of f grow, but the exponential falls faster than any power grows, so the product goes to zero.

In doubling bands, the energy changes by about 2 (width) · 4 (modes) · 2 (photon energy) · e^(−x) = 16e^(−x). For large x this is far below 1, and it keeps shrinking. The sum is therefore finite, even though the number of modes grows without limit.

The estimate hf·e^(−x) follows from the prior goal on weights and mean energy. The exact mean for infinitely many steps is not taught in this block, and the argument does not need it.

## 3. Gaps

I found **no blocking gap**. Every item can be solved from the block, the listed prior goals and school mathematics. The following are minor.

| Where | What is assumed | Seriousness |
|---|---|---|
| Task 1c | That the learner can judge when radiation energy would be noticeable. No goal discusses what the classical law predicts for visible light at room temperature or gives a visibility scale. The nearest anchor is the red-glow example in goal 3, given in photon numbers rather than energy. | Minor: a qualitative answer (about 10²⁰ visible modes, each with k_BT, so the room should glow) is within reach. |
| Task 3, last part | That the learner can turn "the one-photon state is rare" into "the energy in high-frequency modes, summed over all of them, stays small". Goal 3 states the conclusion in one sentence but does not work it out: no mean energy per mode, no band comparison like goal 2's. | Minor: the learner can repeat that sentence and support it with "exponential beats power", which the prior goal on the speed distribution states. A quantitative justification needs a step of their own. |
| Goal 3, red-glow example | "About 10¹⁹ modes, therefore billions of photons" silently uses a mean occupation of about e^(−20) per mode. The text does not say this. | Minor: the learner can reconstruct it, and no task item depends on it. |

Task 1b uses a factor of 3 where goal 2 demonstrates a factor of 2. I do not count this as a gap, because height times width, or integrating f², covers it.

## Call 2 · part A, the answer of call 1 and part B

# Review of the block "Woran die klassische Physik scheitert", step 2

## 1. My first solution against the official one

| Item | Comparison | Who is right |
|---|---|---|
| 1a | Same argument (two quadratic field contributions, ½k_BT each, times g) and same law. I also gave the value of k_BT at 300 K. | Both |
| 1b | Same factor 27, same continuation, same conclusion. I added the integral and absolute band energies. | Both |
| 1c | Same conclusion. The official answer argues only from the rising curve. I also gave an absolute amount. | Both |
| 2a | x ≈ 4.8 and ratio ≈ 0.008, about 1 : 120, in both. | Both |
| 2b | x ≈ 1.6·10⁻⁵, classical, in both. | Both |
| 2c | About 1440 K in both. | Both |
| 3, refutations | Same. | Both |
| 3, finiteness | The official answer sets only the f² growth of the mode number against the Boltzmann factor. It then says the contributions shrink and the total stays finite. I also included the photon energy hf and compared successive bands. | Mine is more complete |

I find no false statement and no numerical error in the official solution or the scoring steps, and they fit the task text. The one weakness is the compressed finiteness argument. For energy, the growth to beat is that of mode number times photon energy, which goal 3 itself says. "Contributions get smaller" alone would also not give a finite sum, as goal 2 warns. The conclusion is still true, because the exponential beats any power.

## 2. Grade of my first solution

| Step | Points | Earned |
|---|---|---|
| `equal-share` | 2.25 | 2.25 |
| `growing-ranges` | 2.25 | 2.25 |
| `bright-room` | 0.5 | 0.5 |
| `step-ratio` | 0.75 | 0.75 |
| `radio-mode` | 0.25 | 0.25 |
| `matching-temperature` | 0.5 | 0.5 |
| `refute-a` | 0.25 | 0.25 |
| `refute-b` | 0.5 | 0.5 |
| `frozen-modes` | 2.25 | 2.25 |
| `decay-beats-growth` | 0.5 | 0.5 |
| **Total** | **10** | **10** |

A learner who followed the path and worked this way would pass. The integral I used is not needed, since the height-and-width argument earns the same points.

## 3. Fair grading

### (a) Other correct methods

| Method | Outcome |
|---|---|
| Mode treated like a spring pendulum with two quadratic terms, or an explicit Boltzmann average of each term | `equal-share` in full ("oder gleichwertig") |
| Integration in 1b, with the two bands compared | `growing-ranges` in full |
| Integration to unlimited frequency only, without comparing the two bands | Probably full. "Auch eine Integration zählt" stands beside "Fehlt der Vergleich … keine Punkte" |
| 1c argued from the number of visible modes times k_BT | Equivalent, so credited under the general rule, although `bright-room` names the rising curve |
| Mean energy of a high-frequency mode, approximate or exact, with the energy steps stated | `frozen-modes` in full |
| Finiteness shown by comparing successive bands, photon energy included | `decay-beats-growth` in full |

I find no correct approach that a careful grader must penalize.

### (b) Small slips

The rule limits a slip to 0.5 points in the step where it arises, and follow-on work keeps its points. On the 0.25 and 0.5 steps, that limit can equal the whole step, which is still cheap. The probes below confirm this.

### (c) Omission, alternative and slip probes

Every total is 10 minus the losses.

**Performance `classical-law`** (`equal-share`, `refute-a`; declared partial 0.25, ceiling 7.75)

| Probe | What the candidate writes (all else correct) | Affected steps | Total |
|---|---|---|---|
| Core omitted | 1a: "By equipartition each mode has k_BT", then the finished law. | `equal-share` 0, by its explicit zero rule; `refute-a` 0.25 | 10 − 2.25 = **7.75** |
| No work on either step | As above, and no refutation of A. | `equal-share` 0; `refute-a` 0 | 10 − 2.5 = **7.5** |
| Valid alternative | Spring-pendulum equivalence with both quadratic terms. | none lost | **10** |
| Slip | c² instead of c³ in g, reasoning intact, 1b carried on correctly. | `equal-share` loses at most 0.5 | **9.5** |

The ceiling is correct and attained. The evidence for `refute-a` (mode density grows) does not establish equal energy per mode.

**Performance `classical-disaster`** (`growing-ranges`, `bright-room`; declared partial 0.5, ceiling 7.75)

| Probe | What the candidate writes (all else correct) | Affected steps | Total |
|---|---|---|---|
| Core omitted | 1b: the factor 27, with no continuation and no conclusion. 1c correct. | `growing-ranges` 0; `bright-room` 0.5 | 10 − 2.25 = **7.75** |
| No work on either step | 1b and 1c blank. | both 0 | 10 − 2.75 = **7.25** |
| Valid alternative | Both bands integrated, then the upper limit taken to infinity. | none lost | **10** |
| Slip | Arithmetic error giving 25 instead of 27, then continued correctly. | `growing-ranges` loses at most 0.5 | **9.5** |
| Misconception | Compares only the heights (factor 9), ignores the width, keeps this. | `growing-ranges` 0, since a maintained error is not a slip | **7.75** |

The ceiling is correct and attained. A bright room does not establish unlimited total energy. The task expressly requires the comparison of ranges.

**Performance `steps-against-kt`** (six steps worth 4.75; declared partial 2.5, ceiling 7.75)

| Probe | What the candidate writes (all else correct) | Affected steps | Total |
|---|---|---|---|
| Core omitted | Item 2 as bare calculations with brief verdicts. Item 3: both refutations, then only "the Boltzmann factor falls faster than the mode number grows". | `frozen-modes` 0; `step-ratio` 0.75, `radio-mode` 0.25, `matching-temperature` 0.5, `refute-b` 0.5, `decay-beats-growth` 0.5 | 10 − 2.25 = **7.75** |
| Valid alternative | Energies 0, hf, 2hf, …, hf far above k_BT, approximate mean energy, band comparison. | none lost | **10** |
| Slip in 2c | Power of ten wrong in T. | `matching-temperature` loses at most 0.5 | **9.5** |
| Slip in 2a | x = 48 instead of 4.8, ratio then formed and read correctly. | `step-ratio` loses 0.25 | **9.75** |
| Calculations skipped | Item 2 blank, item 3 complete. | `step-ratio`, `radio-mode`, `matching-temperature` 0 | 10 − 1.5 = **8.5** |

The ceiling is correct and attained. The calculations in item 2 alone do not amount to the explanation that `frozen-modes` asks for. If a candidate gives that explanation inside item 2, they have shown the core, and crediting it there is right.

The last probe passes, but its explanation in item 3 still carries goal 3's central comparison. What it misses is applying x to concrete modes.

All three goals have a performance whose omission fails. No script that lacks a core can pass.

## 4. Gaps again

Neither the official solution nor the rubric needs anything outside the path and the listed prior knowledge. Integration appears only as an optional route.

- **Task 1c, scale for "bright":** largely resolved, because the rubric asks only for a qualitative conclusion. No absolute scale is needed.
- **Task 3, finiteness:** withdrawn as a gap. The rubric asks only that the exponential fall beats the growth. Goal 3 states this, and the prior goal on the speed distribution supplies "faster than any power".
- **Red-glow example:** unchanged and minor. It leaves the mean occupation implicit, and no task item depends on it.

## 5. Cards

All three cards are correct and consistent with the path. Card 2's doubling argument (2 × 4 = 8) matches goal 2, and card 3 matches goal 3's criterion. No card shown here requires additional goals, so no deferred release has to be checked.

## Findings

- **note** · step `decay-beats-growth` · The step and the official answer to item 3 set only the growth of the mode number against the Boltzmann factor. They leave out the growth of the photon energy, and the answer moves briefly from shrinking contributions to a finite total. · Reason for the label: every statement and the conclusion are true, since the exponential beats any power, and a more complete argument is credited, so no script is graded wrongly.
- **listed (E)** · step `growing-ranges` · "Auch eine Integration zählt" does not say whether an integral to unlimited frequency, without comparing the two given ranges, satisfies "Fehlt der Vergleich … keine Punkte". · Reason for the label: a careful grader has an explicit sentence that admits integration, and such a script does show the core of unlimited energy.
- **listed (E)** · step `bright-room` · The step names the rising curve as the ground. A rising curve alone says nothing about absolute brightness, and a candidate may instead argue from the large number of visible modes, each with k_BT. · Reason for the label: the general rule on equivalent methods covers that argument, and the expected qualitative conclusion is correct.
- **listed (E)** · step `frozen-modes` · It is not said whether "the first photon hf is far above k_BT, so it is rare" already shows the required "only whole portions", or whether the script must say that nothing lies between 0 and hf. · Reason for the label: speaking of a first photon already implies whole portions, so a careful grader would not refuse the points.
- **note** · step `equal-share` · The step does not require that the field values can take any value continuously, although the official answer says it and it is the assumption the block later overturns. · Reason for the label: the two quadratic contributions of ½k_BT still carry the core, so this concerns how demanding the step is.
- **note** · Die klassische Vorhersage für das Spektrum herleiten · The second part of the goal, saying where the classical law agrees with measurement, is not asked in the closing task. · Reason for the label: a part of a lesson that is not asked is a note, and the goal's derivation is indispensable.
- **note** · Die Energiestufen einer Mode mit der thermischen Energie vergleichen · A script can leave all of item 2 blank and still pass with 8.5, so applying x to concrete modes is not required for a pass. · Reason for the label: this further part is asked and scored, and the core explanation in `frozen-modes` remains indispensable.
- **note** · general · `refute-a` is assigned to the performance `classical-law`, although refuting explanation A is not part of deriving the law. · Reason for the label: it only enters the partial points, and the declared ceiling of 7.75 is still true and attained.
- **note** · Die Energiestufen einer Mode mit der thermischen Energie vergleichen · The red-glow example goes from about 10¹⁹ modes to billions of photons without stating the mean occupation behind that step. · Reason for the label: the statement is correct and no task item or scoring step depends on it.

Verdict: confirmed

## Call 3 · English edition

# Independent parity review: block 8, German and English editions

I compared the two editions statement by statement and checked the numbers by hand. Decimal comma versus decimal point and klass/class in the subscripts are language conventions and are not counted.

## Audit

### Framing

| Item | Checks | Result |
|---|---|---|
| Block position and part title | Block 8 of 13, Part II in both | Same |
| Big question | Same negation ("not every wave can have the same energy") | Same |
| Catalog description | Three activities match; pass mark 8 of 10 in both | Same |
| Prior-knowledge index | The same 17 goal IDs in the same order, with the same rule of use | Same |
| Task-only requirements | Neither edition shows a separately labeled set beyond the 17 goals | Same |

### Learning goals and images

**1. Classical prediction**
- The goal statement is the same: derive from mode density and equipartition, and say where the law agrees with measurement.
- The two quadratic field terms, their independence, positive and negative values, equal intervals containing equal numbers of states, and the result k_BT all match. So does the Rayleigh-Jeans formula.
- The table agrees in all six values and in units.
  - At 1000 K the mode density at 1 THz is about 0.933 per m³ per Hz. Multiplied by k_BT ≈ 1.38·10⁻²⁰ J, this gives about 0.0129 µJ/(m³ THz).
  - The values at 10 and 100 THz scale by 100 each time, giving 1.29 and 129.
  - The Planck factors at x ≈ 0.048, 0.48 and 4.8 give about 0.0126, 1.00 and 5.1.
- The three ingredients, "one of them is wrong", and both prerequisite links match.
- The image "The curve that never stops" has the same description.

**2. Infinite energy**
- The goal statement matches, including "every temperature above zero".
- The ranges 10–20, 20–40 and 40–80 THz match. Four times the height and twice the width give a factor of 8.
- The series, the arbitrary starting point, the range factor greater than 1, the half-temperature remark and the convergent counterexample (sum 2) match.
- The image "Eight times as much at every step" matches: 1000 K, three bars, factor 8.

**3. Energy steps**
- The goal statement and the allowed energies 0, hf, 2hf, … match.
- Numbers in both editions:
  - k_BT/h = 20.8 THz at 1000 K.
  - x = 0.05 at 1 THz, about 20 steps.
  - x = 3 at 62.5 THz, factor 0.05.
  - x = 10 at 208 THz, factor 0.00005.
  - x ≈ 20 for red light.
  - About 10¹⁹ modes per m³ between 400 and 480 THz, and billions of photons.
- "No saving up", "no upper limit", the gradual transition and exponential decay beating the growth of mode number and photon energy together all match.
- The image "How high is the first step?" matches: 5, 20.8 and 62.5 THz.

### Prior-knowledge texts

| Goal | Checks | Result |
|---|---|---|
| Boltzmann factor | 4.14·10⁻²¹ J; 2.87·10⁻²¹ J; 0.50, 0.25, 0.71; 9.5·10⁻²¹ J; limits and condition ΔE>0 | Same |
| Probabilities from ratios | 4/7, 2/7, 1/7; sum of weights 7/4; mean 4ε/7; 10 %/90 % gives 0.11 | Same |
| Degenerate levels | g₂/g₁ formula; level ratios 2.9, 1.7, 0.47; 32 %; limit 1 applies per state | Same |
| Counting reservoir ways | 10, 5, 1; total 16; probabilities; Ω ratio; binomials | Same |
| Large reservoir | Givers/takers ratio; 2/4, 1/5; 2000/4001, 1999/4002; 1000/5001; restriction to fewer than half | Same |
| Exponential function | w(a+b)=w(a)w(b); 0.71, 0.35; 0.7, 0.24; linear counterexample 0.07 | Same |
| Gas column | n(z); half-height formula; 5.7 km; 2.60·10⁻²¹ J; 2.67·10²⁰ J⁻¹; 3.75·10⁻²¹ J | Same |
| β = 1/(k_BT) | Both pressure derivatives, their signs, and 3.77·10⁻²¹ J | Same |
| Velocity component | Gaussian, prefactor, σ² = k_BT/m; 298 and 597 m/s; 422 m/s gives 600 K | Same |
| Equipartition | Conditions, term counts, 4.14·10⁻¹⁵ m², 64 nm, restriction for fixed portions | Same |
| Speed distribution | v² times Boltzmann factor; 4, 0.51, 2.0, 0.067, 0.27 | Same |
| Spectral curve | 7.7 to 7.9; 79 and 184 µJ/m³; 58.8 THz; no energy at a single frequency | Same |
| Temperature only | Filter band, three-step argument, second law, independence of shape and material | Same |
| Three factors | Product formula; occupation example giving 1; 2.8·10¹⁶, 0.077, 3.64·10⁻²⁰ J, 2.2·10¹⁵ | Same |
| Standing waves | Boundary condition, cosine derivation, r = 2Lf/c; 2.45, 2.45 µm, 122 THz | Same |
| Shell counting | Polarization and zero-number rules; 1/8 and factor 2; 7.6·10⁸ and 7.62·10⁸ | Same |
| Density of modes | 8πf²/c³; 2.8·10³; 2.8·10¹⁶; 7.6·10⁸; independence of oven size | Same |

### Closing task and model solution

| Item | Checks | Result |
|---|---|---|
| Instructions | Work and reasons required; equivalent methods accepted; rounding free; slip costs at most 0.5 in one step; follow-through credit; calculator allowed; no time limit; same constants | Same |
| 1a | 300 K, mode density given, reason and size of the mean energy required; solution gives k_BT and the same law | Same |
| 1b | 100–300 and 300–900 THz; width factor 3, height factor 9, energy factor 27; next range 900–2700 THz; unlimited energy | Same |
| 1c | 400–750 THz; the room should glow by itself, but is dark | Same |
| 2a | 30 THz, 300 K; x ≈ 1.99·10⁻²⁰/4.14·10⁻²¹ ≈ 4.8; e^(−4.8) ≈ 0.008; about 120 empty per single-photon observation | Same |
| 2b | 100 MHz; x ≈ 1.6·10⁻⁵; 1/x ≈ 62 500, so "more than 60 000" holds in both | Same |
| 2c | T = hf/k_B ≈ 1440 K | Same |
| 3 | Explanations A and B are identical in meaning; both require refutation, the correct explanation and the mode-growth point | Same |

### Grading rules and scoring steps

**General rules.** Both editions agree on each of these:
- Evidence counts anywhere in the submission.
- Partial credit exists only where a criterion names it.
- Unsupported results and copied information earn nothing.
- "No points without X" clauses override partial credit.
- A maintained misconception is not a slip and also blocks steps that depend on it.
- Values of the learner's own count where a criterion explicitly allows them.

| Step | Points | Criterion checks | Result |
|---|---|---|---|
| `equal-share` | 2.25 | Two quadratic terms or equivalent, times mode density; bare k_BT or bare theorem earns zero for the whole step | Same |
| `growing-ranges` | 2.25 | Factor 27, or higher and wider without a number, or integration; comparison and conclusion both required | Same |
| `bright-room` | 0.5 | Visible glow inferred from the rising curve | Same |
| `step-ratio` | 0.75 | Split 0.25 + 0.5; reciprocal accepted if correctly interpreted | Same |
| `radio-mode` | 0.25 | Number required; same two examples | Same |
| `matching-temperature` | 0.5 | From hf = k_BT, about 1440 K | Same |
| `refute-a` | 0.25 | Growing mode density | Same |
| `refute-b` | 0.5 | No upper limit; photon carries hf | Same |
| `frozen-modes` | 2.25 | Both whole portions and the comparison with k_BT are required | Same |
| `decay-beats-growth` | 0.5 | Boltzmann factor falls faster than the number of modes grows | Same |

The points total 10 in both editions: 2.25 + 2.25 + 0.5 + 0.75 + 0.25 + 0.5 + 0.25 + 0.5 + 2.25 + 0.5.

### Indispensable performances

| Performance | Ceiling check (both editions) | Result |
|---|---|---|
| `classical-law` | 10 − (2.25 + 0.25) + 0.25 = 7.75, below 8 | Same |
| `classical-disaster` | 10 − (2.25 + 0.5) + 0.5 = 7.75, below 8 | Same |
| `steps-against-kt` | Steps total 4.75; 10 − 4.75 + 2.5 = 7.75, below 8 | Same |

The step lists, linked goals and partial-point values are identical.

### Grading scenarios

- **Omitted performance:** the same ceiling of 7.75 applies, so both editions fail the script.
- **Correct alternative:** integration, the comparison without a number, the reciprocal ratio and the step count are accepted alike.
- **Minor slip:** the same cap of 0.5 applies, confined to the step where the slip occurs. In a step worth 0.25, no more than the step's value is at stake in either edition.

### Cards

| Card | Checks | Result |
|---|---|---|
| Mean classical energy | k_BT at every frequency, from two terms of ½k_BT | Same |
| Ultraviolet catastrophe | Doubling ranges; width ×2, modes per hertz ×4, energy ×8; unlimited sum | Same |
| Allowed energies and criterion | 0, hf, 2hf; x = hf/(k_BT); classical for small x, frozen for large x | Same |

## Divergences
None.

English edition: equivalent
