# Reading of the path · Vom Ofen zur Sonne

| | |
|---|---|
| Block | Vom Ofen zur Sonne (`1ed5d1dd-5274-54ca-b7a3-6359c035192f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:3904657d154fd162920ef92b8e7070520723c2d0f25476364177a6a9027cf2fe` |
| priorKnowledgeSha256 | `sha256:0c38ffb5dbc381cf0ec18e7310dbf683d63c92fd6b492e8c1cbf5793ba48394b` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Independent review: block 11, "Vom Ofen zur Sonne"

## 1. The path

The big question is how to read a body's temperature from its light. The path answers it in four steps: how the whole curve depends on T, the peak as a thermometer, total power as a second thermometer, and the change of spectral variable.

### Goal 1: scaling the Planck curve

- **Teaches:** u_f(af, aT) = a³·u_f(f, T), Wien's law in frequency, total energy ∝ T⁴, emitted power σT⁴, and that the same scaling works for another power of f.
- **Carried by:** the "Alles mal a" argument. At af and aT, x is unchanged, so only the mode density (∝ f²) and photon energy (∝ f) change. The prior scaling goal for gas speeds is a good anchor. The 55 → 77 THz example shows how to use it.
- **Learner can afterwards:** map points between temperatures, find how peak and area scale, and apply the method to a different power of f.
- **Example to general method:** explicit. "Nicht nur für diese Formel" names the two conditions (T enters only through x; the prefactor is a power of f) and the question to ask. This is the strongest step in the block.
- **Weak points:**
  - The card is very full: scaling, Wien, T⁴, the c/4 emission factor, Stefan-Boltzmann, σ, generalisation and two misconceptions.
  - The angular average ½ is openly taken on trust.
  - "All black bodies at the same temperature radiate alike" is asserted in one sentence with no argument.

### Goal 2: temperature from the peak, and its accuracy

- **Teaches:** reading T from the per-hertz peak, turning a flat peak into a temperature interval, independence of distance, and when a non-black body misleads the peak thermometer.
- **Carried by:** the Sun (band construction) for the peak, and the lamp (160 to 200 THz) for the uncertainty. The Sun passage only says to ask which frequencies qualify; the lamp actually carries it out.
- **Learner can afterwards:** determine T and an interval from tabulated frequency data, and state when the result is biased.
- **Example to general method:** fairly explicit for the interval ("which frequencies can be the peak; convert both edges").
- **Weak points:**
  - The rule that the peak moves toward where the emitted fraction is larger is only stated. There is no reason and no example, although closing item 3b asks for a justification.
  - The order hurts here. The card warns against converting the per-wavelength peak with λ = c/f, and says the reason comes in a later goal. The learner must take the central caveat of the measurement on trust.

### Goal 3: effective temperature and size

- **Teaches:** T_eff from P = σAT⁴, why 5500 K and 5770 K can both be right, the grey body, and radius from power and temperature.
- **Carried by:** three examples (Sun, 40 % grey surface, half-temperature star).
- **Learner can afterwards:** compute T_eff, relate it to the true temperature of a grey body, and compare radii.
- **Example to general method:** explicit for T_eff. The grey-body and radius cases are shown with specific factors only, but generalising them is simple algebra.
- **Order:** it follows well on goal 2, because the discrepancy between the two temperatures motivates it.

### Goal 4: from frequency to wavelength

- **Teaches:** u_λ = u_f·c/λ², why the peak moves, Planck's law in λ, and the wavelength form of Wien's law.
- **Carried by:** the band-energy argument (u_λ·Δλ ≈ u_f·Δf) and the table of two 10 nm bands at 5800 K.
- **Learner can afterwards:** convert spectral densities and explain the two different peaks.
- **Example to general method:** the general formula is explicit. The worked example computes band energies, though, and never carries out a pointwise conversion to "per nanometre" with units.
- **Order:** this goal resolves what goal 2 left open. It depends only on goal 1 and prior goals, so its late position is what forces goal 2's forward reference.

### From the path to the closing task

Several items follow worked examples very closely:

| Closing item | Closely follows |
|---|---|
| 1a | the lamp example |
| 1b | the star-radius example |
| 2b | goal 4's opening question and its answer "both are right" |
| 4 | the grey-body example, run backwards and combined with the peak |

Item 3 asks for the most transfer.

## 2. Solution of the closing task

### 1a) Temperature of the supergiant

The largest value is at 205 THz:

T = 2.05·10¹⁴ Hz / (5.88·10¹⁰ Hz/K) ≈ **3.49·10³ K**

The heights are accurate to about 2 %. The values at 180 and 230 THz (0.98) are only 2 % below the maximum, so either could be the true peak. The values at 160 THz (0.93) and 250 THz (0.95) are clearly lower, even allowing 2 % error on both values compared. The peak therefore lies between about 180 and 230 THz:

- 180 THz / 58.8 GHz/K ≈ 3.06·10³ K
- 230 THz / 58.8 GHz/K ≈ 3.91·10³ K

So **T is between about 3.1·10³ K and 3.9·10³ K**.

The distance is not needed. It weakens the light at all frequencies by the same factor, so the peak stays where it is. This assumes nothing on the way absorbs some frequencies more than others.

### 1b) Radius

From P = σ·4πR²·T⁴:

R_star/R_sun = √(P_star/P_sun) · (T_sun/T_star)²
= √(1.0·10⁵) · (5800/3486)²
= 316 · 2.77
≈ **875**, about 9·10² (about 870 if T is rounded to 3500 K).

### 2a) Conversion to per nanometre

A narrow band holds the same energy however its limits are named: u_λ·Δλ = u_f·Δf. From f = c/λ, |Δf| ≈ (c/λ²)·Δλ. So u_λ = u_f·c/λ² = u_f·f²/c.

**At 205 THz** (λ = c/f = 1463 nm):
- f²/c = 4.20·10²⁸ / 3.00·10⁸ = 1.40·10²⁰ Hz/m = 0.140 THz/nm
- u_λ = 340 · 0.140 ≈ **47.6 µJ/(m³·nm)**

**At 361 THz** (λ = 831 nm):
- f²/c = 1.303·10²⁹ / 3.00·10⁸ = 4.34·10²⁰ Hz/m = 0.434 THz/nm
- u_λ = 206 · 0.434 ≈ **89.5 µJ/(m³·nm)**

**Over wavelength the curve is higher at 361 THz (831 nm)**, although over frequency it is lower there. The path teaches this method fully.

### 2b) The apparent contradiction

Both statements are correct. The first says where the most energy lies per hertz (per equally wide frequency band). The second says where the most lies per nanometre.

A fixed wavelength width covers more frequency at short wavelengths (Δf = f²/c·Δλ). This factor raises the short-wave side more strongly, so the maximum moves to a shorter wavelength.

The values from 2a show it:
- Per hertz: 340 at 205 THz against 206 at 361 THz.
- Per nanometre: 47.6 against 89.5.

The check with the wavelength law fits: λ_max = 2.90·10⁻³ m·K / 3486 K = 0.832 µm. A peak position may not be converted from one law to the other with λ = c/f.

### 3a) Dust, 20 K to 40 K

The emission of a black body per hertz is proportional to u_f, so to f²·(hf)·n̄. The dust has an extra factor K·f, so its curve is proportional to f⁴ / (e^(hf/(k_BT)) − 1).

At double temperature and double frequency, x = hf/(k_BT) is unchanged, so the occupation is unchanged. The factor f⁴ grows by 2⁴ = 16.

- Each point (f, height) of the old curve reappears at **(2f, 16 × height)**.
- The curve becomes 16 times as high and 2 times as wide. The area, and so the total power, grows **32-fold** (2⁵), for a grain of unchanged size.

### 3b) Temperature from the peak

The result is **too high**. The emitted fraction K·f rises with frequency. At the peak of the black-body curve, that curve is flat while the factor is still rising, so the product still rises there (product rule). The dust peak is therefore at a higher frequency than that of a black body at the same temperature. Reading it with Wien's black-body constant gives too large a T.

The product-rule argument is school mathematics. The card itself only states the rule.

### 4) The glowing metal

A = 40 cm² = 4.0·10⁻³ m².

**Effective temperature:**
- σA = 5.67·10⁻⁸ · 4.0·10⁻³ = 2.268·10⁻¹⁰ W/K⁴
- T_eff⁴ = 140 / 2.268·10⁻¹⁰ = 6.17·10¹¹ K⁴
- **T_eff ≈ 886 K**

**True temperature:** the fraction is the same at every frequency, so the shape and peak of the curve are those of a black body:

T = 7.1·10¹³ / 5.88·10¹⁰ ≈ **1.21·10³ K**

**Fraction:** σT_eff⁴ = ε·σT⁴, so ε = (T_eff/T)⁴ = (886/1207)⁴ ≈ **0.29**.

Cross-check: a black body would emit σAT⁴ ≈ 482 W, and 140/482 = 0.29.

## 3. Gaps

**No blocking gap.** Every item of the closing task can be done with this block, the listed prior goals and school mathematics.

**Minor gaps:**

1. **Goal 2, "Der Gipfel als Thermometer".**
   - *Assumed:* that the peak per hertz and the peak per nanometre differ. It also works with a measured spectrum given per wavelength.
   - *Where it is taught:* only in goal 4, so it cannot support this step.
   - *Severity:* minor. The card gives a procedure (frequency bands, sum the areas) that a learner can follow without the reason. No closing item depends on it at this point, since item 1 gives frequency data.

2. **Goal 3, "Die Größe eines Sterns".**
   - *Assumed:* that total power follows from the light received here and the distance, i.e. spreading over a sphere of radius d (inverse-square law). No listed goal develops this, and it is not in the school baseline as described.
   - *Severity:* minor. A learner can probably bridge it, and item 1b gives the power ratio directly.

**Not counted as gaps, but claims the learner only takes on trust:**
- the angular factor ½ in c/4 (goal 1, openly declared);
- the equal radiation of all black bodies (goal 1);
- the value λ_max·T = 2.90·10⁻³ m·K (goal 4);
- the direction of the peak shift for a frequency-dependent fraction (goal 2). This is the one that bears on the closing task, in item 3b.

I did not assess the linked practice problem (MIT 8.044, Exam 4 of 2003, Problem 1), as instructed not to rely on its content.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, step 2: block 11, "Vom Ofen zur Sonne"

## 1. Comparison of my first solution with the official one

| Item | Mine | Official | Judgement |
|---|---|---|---|
| 1a temperature | 3.49·10³ K | 3.5·10³ K | Agree (rounding) |
| 1a range | 180–230 THz, 3.1–3.9·10³ K | Same; 160–250 THz also accepted | Agree |
| 1a distance | Same factor at all frequencies | Same | Agree |
| 1b radius | about 875 | about 870 | Agree; the gap comes from rounding T |
| 2a per nanometre | 47.6 and 89.5, higher at 831 nm | 48 and 90, higher at 0.83 µm | Agree |
| 2b | Per hertz against per nanometre; frequency width per nanometre varies | Same | Agree |
| 3a | 2f, 16-fold height, 32-fold power | Same | Agree |
| 3b | Too high | Too high | Agree. I added a product-rule argument that the step does not require |
| 4 | 886 K, 1207 K, 0.29 | 890 K, 1210 K, 0.29 | Agree |

I found no mathematical or physical error in the official solution or the scoring steps, and no mismatch with the task text. The task data are consistent with a Planck curve at about 3500 K, both the seven heights and the two values of u_f. The step points add to 12.

## 2. Grade of my first solution

| Step | Points |
|---|---|
| `peak-temperature` | 2.25 |
| `peak-range` | 0.5 |
| `distance` | 0.25 |
| `star-radius` | 0.75 |
| `convert-density` | 2.25 |
| `two-questions` | 0.5 |
| `dust-scaling` | 2.25 |
| `dust-power` | 0.5 |
| `dust-peak` | 0.5 |
| `gray-body` | 2.25 |
| **Total** | **12 of 12** |

A learner who followed the path and worked this way would pass.

## 3. Fair grading

### (a) Other correct methods

All of these should receive full credit under the equivalence rule:

| Method | Steps | Total |
|---|---|---|
| T = hf/(2.82 k_B) for the star | `peak-temperature` 2.25 | 12 |
| R ratio = √(P ratio)·(T_sun/T)² in one line | `star-radius` 0.75 | 12 |
| u_λ = u_f·f²/c, or converting the limits of a 1 nm band | `convert-density` 2.25 | 12 |
| Substituting f = x·k_BT/h: height ∝ T⁴, area ∝ T⁵ | `dust-scaling` 2.25, `dust-power` 0.5 | 12 |
| Black-body power 16-fold times a doubled fraction Kf at corresponding frequencies | `dust-power` 0.5 | 12 |
| First ε = P/(σAT⁴), then T_eff = ε^(1/4)·T | `gray-body` 2.25 | 12 |

Computing u_λ from the finished wavelength formula and the temperature scores zero in `convert-density`. This is justified, because the task expressly asks to convert the two given values. I found no correct route that the step texts would penalize.

### (b) Small slips

| Probe | Ledger | Total |
|---|---|---|
| Star temperature miscalculated as 3.05·10³ K, then R ≈ 1.14·10³ | `peak-temperature` 1.75; `star-radius` 0.75 (own value) | 11.5 |
| 2⁴ written as 8, then power 16-fold | `dust-scaling` 1.75; `dust-power` 0.5 (own height) | 11.5 |
| 40 cm² taken as 4·10⁻² m², giving T_eff ≈ 500 K and ε ≈ 0.03 | `gray-body` 1.75 | 11.5 |
| Power-of-ten slip in the per-nanometre values | `convert-density` 1.75 | 11.5 |

Each is one error, propagated correctly. Small slips cost little.

### (c) Omission probes

**`scale`** (declared partial 0.5, ceiling 9.75)
- The script scales only a black body: 2f, 8-fold height, double width, 16-fold power. Everything else is right.
- `dust-scaling` 0, because the extra factor f is missing. `dust-power` 0.5, because an own height counts in full.
- Total 12 − 2.25 = **9.75**, which fails. The ceiling is correct and attainable.
- With no work on 3a at all, the total is 9.25.
- The partial credit does show some scaling of a black-body curve, but not the transfer to the dust curve.

**`peak-thermometer`** (declared partial 1, ceiling 9.5)
- In 1a the script gives only the frequency range 180–230 THz and the distance argument. It uses an assumed temperature in 1b and is right elsewhere.
- `peak-temperature` 0, `peak-range` 0.25, `distance` 0.25, `dust-peak` 0.5. These give 1.0.
- Total 12 − 2.25 − 0.25 = **9.5**, which fails. The ceiling is correct.
- If the script also never reads a temperature from the peak in item 4, `gray-body` drops to 1.25 and the total is 8.5.
- A temperature taken from the 0.83 µm in item 2b, using the wavelength law, earns nothing in `peak-temperature`.

**`effective`** (declared partial 0.75, ceiling 9.75)
- The script has no effective temperature in item 4. It may give the true temperature, and even ε = P/(σAT⁴).
- `gray-body` 0 under its zero rule. `star-radius` 0.75.
- Total 12 − 2.25 = **9.75**, which fails. The ceiling is correct.
- `star-radius` uses the same law in the reverse direction. It does not show that an effective temperature was determined.

**`wavelength`** (declared partial 0.5, ceiling 9.75)
- The script takes the values from the finished wavelength formula, or skips 2a. It explains 2b correctly.
- `convert-density` 0, `two-questions` 0.5.
- Total 12 − 2.25 = **9.75**, which fails. The ceiling is correct.
- Knowing that a nanometre covers different frequency widths is not yet a conversion of values.

No script can pass while leaving out one of these performances. Each of the four goals has one, and each core belongs to its goal.

## 4. Gaps again

The official solution and the rubric use nothing that was neither taught nor listed as prior knowledge. My first conclusion stands: there is no blocking gap.

- **Peak per hertz against per nanometre (goal 2):** still a forward reference, with no effect on the closing task.
- **Direction of the peak shift (goal 2, item 3b):** this concern is reduced. `dust-peak` asks only for the rule as goal 2 and the second card state it.
- **Inverse-square law (goal 3):** no step uses it.
- **Trusted claims:** the angular mean ½ and the equal radiation of all black bodies are not scored.

## 5. Cards

All four cards are correct and agree with the path. None depends on additional goals. They do not include the scaling relation or the wavelength form of Wien's law.

## Findings
- **note** · Goal "Aus dem Gipfel eines Spektrums die Temperatur bestimmen und ihre Genauigkeit beurteilen" · The warning that the peak per nanometre differs from the peak per hertz is explained only in the fourth goal. · Reason for the label: the band procedure can be followed without the reason, and the closing task gives frequency data at that point.
- **note** · Goal "Aus dem Gipfel eines Spektrums die Temperatur bestimmen und ihre Genauigkeit beurteilen" · The rule that the peak moves toward the larger emitted fraction is stated without a reason or an example. · Reason for the label: the rule is correct as used, and `dust-peak` asks for no more than the rule.
- **note** · Goal "Die Planck-Kurve einer Temperatur durch Skalieren aus einer anderen gewinnen" · The angular average ½ and the equal radiation of all black bodies are taken on trust. · Reason for the label: neither claim is asked or scored, and neither is wrong.
- **note** · Goal "Aus Strahlungsleistung und Oberfläche die effektive Temperatur bestimmen" · Getting a star's total power from the received light and its distance relies on the inverse-square law, which no listed goal develops. · Reason for the label: the closing task gives the power ratio directly, so no step depends on it.
- **note** · Goal "Ein Spektrum von der Frequenz auf die Wellenlänge umrechnen" · The worked example computes band energies and never carries out a conversion to a value per nanometre with units. · Reason for the label: the formula and its meaning are taught, and the unit conversion is school mathematics.
- **listed (E)** · step `convert-density` · The step names no cost for a script that gets both values but does not say where the curve is higher, although partial points exist only where named. · Reason for the label: the two values show the answer at once, so a careful grader would not void the step, and complete scripts are unaffected.
- **note** · step `dust-scaling` · All 2.25 points depend on showing that the occupation is unchanged, with no partial points, whereas `convert-density` charges only 0.25 for a missing reason. · Reason for the label: this concerns the distribution of points, and the unchanged ratio hf/(k_BT) is the core of the scaling argument.
- **note** · step `dust-scaling` · A script may cite the known 8-fold height of the Planck curve and multiply by 2 without showing why that height holds. · Reason for the label: it still has to transfer the curve to double frequency and apply the extra factor, so the core of the performance is shown.
- **note** · step `dust-power` · The own-height clause gives 0.5 points to a script that ignores the factor Kf and treats the dust as a black body. · Reason for the label: the rule is explicit and counted in the declared ceiling, and such a script still fails with at most 9.75.
- **note** · step `gray-body` · This step also needs a temperature read from the peak but is not listed among the steps of `peak-thermometer`. · Reason for the label: the declared ceiling of 9.5 still holds, and a script lacking the skill everywhere scores even lower, at most 8.5.
- **note** · task item 2b · The stated wavelength peak of 0.83 µm lets a learner get the star's temperature without using the table in item 1. · Reason for the label: that route earns nothing in `peak-temperature`, so no pass or fail result changes.
- **note** · card general · No card covers the scaling relation or the wavelength form of the displacement law. · Reason for the label: the existing cards are correct, and this is only a wish about coverage.

Verdict: confirmed

## One question on the correction

The author worked the blocking finding into the scoring. A fresh session of the same reader got the answer above, the changed passages in both languages and the current block.

## Step `convert-density`

German, now (2.25 points): Rechnet die Höhen um, weil die Energie in einem schmalen Band dieselbe bleibt, mit $\Delta f\approx c\,\Delta\lambda/\lambda^2$ oder mit umgerechneten Bandgrenzen. Erhält rund $48$ und $90\,\mathrm{\mu J/(m^3\,nm)}$ und damit bei $0{,}83\,\mathrm{\mu m}$ die höhere Kurve. Fehlt nur die Begründung oder nur die Angabe, wo die Kurve höher ist, kostet das je $0{,}25$. Wer die Höhen beibehält und nur die Frequenzen in Wellenlängen umrechnet, erhält nichts. Auch wer die Werte über der Wellenlänge aus einer fertigen Formel und der Temperatur des Sterns berechnet, hat nichts umgerechnet und erhält hier nichts.

English, now (2.25 points): Converts the heights because the energy in a narrow band stays the same, with $\Delta f\approx c\,\Delta\lambda/\lambda^2$ or with converted band limits. Obtains about $48$ and $90\,\mathrm{\mu J/(m^3\,nm)}$ and thus the higher curve at $0.83\,\mathrm{\mu m}$. If only the reason is missing, or only the statement of where the curve is higher, that costs $0.25$ each. Anyone who keeps the heights and only converts the frequencies into wavelengths earns nothing. Anyone who calculates the values over wavelength from a finished formula and the temperature of the star has not converted anything either and earns nothing here.

## Answer to the question

Review of the change to step `convert-density`

**Earlier blocking findings**

The earlier answer has no blocking finding, so there is none to resolve in either language. The change addresses its one "listed (E)" item: no cost was named for a script that gets both values but does not say where the curve is higher. Both editions now set that cost at 0.25.

**The changed passage**

- **Correct:** The conversion rule and both results hold. At 205 THz, one nanometre spans about 0.140 THz, giving 47.6 µJ/(m³ nm). At 361 THz it spans about 0.434 THz, giving 89.5 µJ/(m³ nm). The curve is therefore higher at 0.83 µm.
- **Equivalent:** The German and English texts set the same requirements, the same two accepted methods, the same deductions and the same two zero cases.
- **Unambiguous:** A script with correct converted values that lacks only the reason gets 2.0, and so does one that lacks only the statement of the higher curve. If both are missing, "je 0,25" / "0.25 each" gives 1.75. The two new deductions award nothing on their own to a script that has not converted the heights.

**Points and pass mark**

- The steps still add to 12: 2.25 + 0.5 + 0.25 + 0.75 + 2.25 + 0.5 + 2.25 + 0.5 + 0.5 + 2.25.
- `wavelength`: without the conversion, `convert-density` gives 0 and `two-questions` at most 0.5. The ceiling stays 9.75, below the pass mark of 10.
- `scale`, `peak-thermometer` and `effective`: their steps are unchanged, so their ceilings stay at 9.75, 9.5 and 9.75. None of these scripts passes.

**Findings**

- **note** · step `convert-density` · The word "nur" ("only") describes each omission on its own, so the case where both are missing is covered by "je" / "each" rather than stated outright. I read it as a 0.5 deduction, and I do not expect careful graders to differ. If the author wants it explicit, they could write "Die fehlende Begründung und die fehlende Angabe, wo die Kurve höher ist, kosten je 0,25" / "A missing reason and a missing statement of where the curve is higher cost 0.25 each."

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared the two full statements section by section. The arithmetic below is checked by hand.

## Big question, catalog description and images

| Item | Check | Result |
|---|---|---|
| Big question | Same question about reading a body's temperature from its light | Match |
| Catalog description | Same four sub-tasks; pass mark 10 of 12 | Match |
| Image, scaling goal | 1000 K and 2000 K; twice the frequency, eight times the height; one point is the peak | Match |
| Image, peak goal | 10 THz bands; 5772 K; strongest band 320–330 THz | Match |
| Image, effective-temperature goal | Half the temperature, 1/16 per square meter, four times the radius | Match |
| Image, wavelength goal | Equal wavelength bands are much wider in frequency at short wavelengths | Match |

## Learning goals

**1. Scaling**
- **Relations:** u_f(af,aT)=a³u_f(f,T), f_max/T, x≈2.82, the T⁴ law, the c/4 argument and the formula for σ all match.
- **Numbers:** 58.8 → 117.6 THz. 757 µJ × 16 ≈ 12.1 mJ. 1.4³ × 7.9 ≈ 21.7.
- **Conditions and fallacies:** Temperature enters only through x, and the prefactor is a power of f. Both editions state the same two fallacies.

**2. Peak thermometer**
- **Method:** The source table, the 10 THz banding, and the per-hertz versus per-nanometer warning match.
- **Numbers:** 325/0.0588 ≈ 5.5·10³ K. The 0.4 % flatness matches. The lamp range 160–200 THz gives about 2.7–3.4·10³ K.
- **Conditions:** Both treat distance, selective absorption, a constant fraction and a frequency-dependent fraction the same way.

**3. Effective temperature**
- **Numbers:** The Sun's power, radius, area and 5.77·10³ K match. 0.4^¼ ≈ 0.80. The star needs 16 times the area and 4 times the radius.
- **Conditions:** The black-body approximation and the need to know the distance are stated in both.

**4. Frequency to wavelength**
- **Relations:** The band-energy equality, u_λ=u_f c/λ², the wavelength form of Planck's law, the a⁵ scaling and λ_max T=2.90·10⁻³ m K match.
- **Table:** 12.0 × 940 ≈ 11.3 mJ and 3.87 × 1551 ≈ 6.0 mJ in both.
- **Negation:** Both say the two displacement laws must not be converted into each other with λ=c/f.

## Prior learning

The list of goals and the "builds directly on" links match. I compared the complete texts in these groups:

| Group | What was checked | Result |
|---|---|---|
| Boltzmann factor, probabilities, degeneracy | Ratios and limits; 4/7, 2/7, 1/7; 0.11 rather than 0.1; CO values | Match |
| Reservoir counting, exponential, gas column, β | 10/5/1 ways; large-reservoir fractions; w(E); 5.7 km example; sign of the force balance | Match |
| Velocity, equipartition, speed distribution, speed scaling | Widths, conditions of the theorem, band ratios, most probable speed, scaling rule | Match |
| Spectral curve, oven argument, black hole, three factors | Band energies, second-law argument, 0.9⁵⁰, mean occupation versus occupied fraction | Match |
| Standing waves, mode counting, mode density | Zero-number cases, one eighth, two polarizations, numerical examples | Match |
| Classical law, ultraviolet catastrophe, energy steps | Comparison table, factor of eight, convergence condition, frozen modes | Match |
| Photon probabilities, mean number, Planck's law, calculations | (1−q)qⁿ, the −1, assumptions, zero-point exclusion, inverse temperature calculation | Match |

## Closing task

The task-only requirements also match: show work and reasons, equivalent methods count, rounding is free, slips cost at most 0.5, follow-through is credited, a calculator is allowed and there is no time limit. The constants are the same.

| Item | Given data and question | Solution check |
|---|---|---|
| 1 a | Same seven data points, 2 % accuracy, three questions | 3.5·10³ K; 3.1–3.9·10³ K, or the wider 2.7–4.3·10³ K; same distance reason |
| 1 b | Same power ratio, 5800 K, black-body assumption | 0.133; 7.5·10⁵ times the area; radius about 870 times |
| 2 a | Same two densities and frequencies | 340 × 0.14 ≈ 48; 206 × 0.435 ≈ 90; almost twice as high |
| 2 b | Same claimed contradiction | Both values are valid, for the same reasons |
| 3 a | Same emission fraction, 20 → 40 K | Twice the frequency, 16 times the height, 32 times the power |
| 3 b | Same three-way judgement with reasons | Too high, for the same reason |
| 4 | Same area, power, peak and σ | About 890 K, about 1210 K, fraction about 0.29 |
| Linked practice | MIT 8.044 Exam 4 of 2003, Problem 1 (c) | Same scope, instruction and attribution |

## Scoring rules

The general grading principle matches, including the rules on copied information, missing work, maintained misconceptions, precedence of zero-point conditions and use of the learner's own values.

| Step | Points | Criteria compared | Result |
|---|---|---|---|
| `peak-temperature` | 2.25 | Zero without proportionality | Match |
| `peak-range` | 0.5 | 0.25 + 0.25; narrow, wide or intermediate limits; a whole-curve fit does not replace it | Match |
| `distance` | 0.25 | All heights change in the same ratio | Match |
| `star-radius` | 0.75 | Three parts of 0.25; own temperature counts | Match |
| `convert-density` | 2.25 | Missing reason costs 0.25; unchanged heights or a ready-made formula earn zero | Match |
| `two-questions` | 0.5 | 0.25 + 0.25 | Match |
| `dust-scaling` | 2.25 | 8 × 2 route allowed; zero without the extra factor f | Match |
| `dust-power` | 0.5 | Own height counts | Match |
| `dust-peak` | 0.5 | "Too high", with the shift toward high frequencies | Match |
| `gray-body` | 2.25 | 0.5 off for each of actual temperature and fraction; zero without effective temperature | Match |

The step points sum to 12 in both editions, and the pass mark is 10.

**Same script, same grade**
- **Minor slip:** Both cap the loss at 0.5 in the originating step only, with full follow-through.
- **Correct alternatives:** Both accept the wider or intermediate peak limits, converted band limits, the 8 × 2 route and other equivalent methods.
- **Partial omissions:** Missing only the conversion reason gives 2.0 of 2.25 in both. In `gray-body`, lacking both the actual temperature and the fraction leaves 1.25.

## Indispensable performances

| Performance | Ceiling check | Core-missing consistency | Result |
|---|---|---|---|
| `scale` | 12 − 2.75 + 0.5 = 9.75 | 0.5 is available from `dust-power` with an own height | Match |
| `peak-thermometer` | 12 − 3.5 + 1 = 9.5 | 1 can be 0.25 (frequency range) + 0.25 (distance) + 0.5 (dust peak) | Match |
| `effective` | 12 − 3 + 0.75 = 9.75 | 0.75 is available from `star-radius` | Match |
| `wavelength` | 12 − 2.75 + 0.5 = 9.75 | 0.5 is available from `two-questions` | Match |

All four ceilings are below the pass mark in both editions.

## Cards

| Card | Check | Result |
|---|---|---|
| Peak and total energy | Black-body condition, per-frequency peak, T⁴ for power per area and energy per volume | Match |
| When the peak is reliable | Black or constant fraction, no selective absorption, direction of the shift | Match |
| Effective temperature | Same surface area, same power, P=σAT⁴ | Match |
| Conversion and peak positions | u_λ=u_f c/λ² at f=c/λ; more frequency per band at short wavelengths | Match |

## Divergences
None.

English edition: equivalent
