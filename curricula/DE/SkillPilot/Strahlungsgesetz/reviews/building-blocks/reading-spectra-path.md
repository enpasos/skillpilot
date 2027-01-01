# Reading of the path · Was ein Spektrum zeigt

| | |
|---|---|
| Block | Was ein Spektrum zeigt (`c014ef0b-2ce4-5ac4-93ef-3d8acc97418a`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:d21d1e812cae8c644b0806c48342db808e3a85796716f24905aef6eab9fe139a` |
| priorKnowledgeSha256 | `sha256:09d08e6b765a48097b2fb4252b1bc9e78313c034b2b410f74601fbb539cf55ed` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block and its prior knowledge, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

**Summary:** The numbers in the path and the data in the closing task are correct. Ten of the eleven sub-items can be solved from the path. Item 2d is not properly carried, and one sentence in goal 3 points the learner to the wrong answer there.

## 1. The path

### Goal 1: Energy in a band from a spectral curve
- **Teaches:** the height u_f is a density, the area u_f Δf is an energy per volume, and a single frequency carries no energy.
- **Carried by:** the analogy with the speed distribution, the unit check, the 50–60 THz example and the three-curve picture.
- **Learner can:** read off a narrow band and reject "energy at one frequency".
- **Example to method:** explicit for a narrow band. For a broad band, the method (cut into strips and add) is stated but not demonstrated.
- **Numbers:** all correct.
  - At 1000 K: u_f = 7.71, 7.91 and 7.94 at 50, 55 and 60 THz. The maximum is about 7.95, and the band holds 78.8 µJ/m³.
  - At 1400 K: 18.40, hence 184 µJ/m³.
  - The peak is at 58.8 THz.

### Goal 2: Oven radiation depends only on temperature
- **Teaches:** universality of the spectrum.
- **Carried by:** two different ovens, a tube with a filter and the second law.
- **Learner can:** reproduce and adapt the argument.
- **Example to method:** explicit ("the filter was chosen arbitrarily").
- **Weak point:** the condition "large compared with the wavelength" appears only in the conclusion. No step of the argument visibly uses it.

### Goal 3: A small hole is a black body
- **Teaches:** repeated reflection, the definition of a black body, black versus dark, weak absorbers are weak emitters, and the Sun.
- **Carried by:** 0.9⁵⁰, the example "1/5000 against 10 %", and the metal piece inside a filter.
- **Learner can:** explain the blackness and estimate the escaping fraction when it is very small.
- **Example to method:** **not explicit** in two places.
  - How "500 times as much" becomes "0.2 %" is not said.
  - The filter argument stops at "the second law forbids both". It never draws the quantitative conclusion about how much a poor absorber emits.
- **Numbers:** 0.9⁵⁰ = 0.0052, and 1/501 = 0.20 %. Both are correct.

### Goal 4: Three factors
- **Teaches:** u_f = g · E_Ph · n̄, and that mean occupation is not the fraction of occupied modes.
- **Carried by:** modes on a string, the three questions, the four modes holding 0, 0, 1, 3 photons, and the numerical example.
- **Learner can:** multiply the factors, or solve for a missing one.
- **Example to method:** explicit, including the backward reading.
- **Numbers:** all correct: 2.82·10¹⁶ modes/m³, 3.64·10⁻²⁰ J, n̄ = 0.0769, 2.17·10¹⁵ photons/m³ and 79 µJ/m³. This agrees with goal 1.

### Order and terms
The order helps. Goal 3 needs goal 2. Goal 4 depends only on goal 1, but it works well as the bridge to the next blocks. I found no term that blocks understanding by appearing early. "Possible frequencies" in goal 1 precedes "mode", but the prior knowledge already mentions oscillation patterns.

### Closing task against the path

| Item | Closest model | What is new |
|---|---|---|
| 1a | Goal 1: band example, "Breite Bänder" | Convert photon energies to frequencies, select and add four strips, multiply by the volume |
| 1b | Goal 1 strips, goal 4 "Rückwärts gelesen" | Compare energy and photon number between two bands |
| 1c | Goal 1: the false sentence at 55 THz | Essentially only the numbers |
| 2a | Goal 2 argument, goal 3 metal piece with filter | One test body visits two unconnected ovens |
| 2b | Goal 3: repeated reflection, 0.9⁵⁰ | Wedge instead of cavity; solve for the number of hits |
| 2c | Goal 3: "1/5000 against 10 %" | Other numbers (ratio 50) |
| 2d | Goal 3: same example, and "schlecht verschluckt, wenig aus" | Ratio only 3, so the total split matters; emission must be quantified; a general claim in the text must be limited |
| 3a | Goal 4: "Rückwärts gelesen" | Numbers only |
| 3b | Goal 4 product, goal 2 condition "large" | Flat cavity, modes per area, identify which factor changes |
| 3c | Goal 4: four modes | Ten modes, own example |
| 3d | Goal 4: "Nur in der mittleren Besetzung kommt die Temperatur vor" | Infer a ratio without knowing T |

## 2. My own solution

**1a)** f = E/h gives 2.65·10⁻²⁰ J → 40.0 THz and 5.30·10⁻²⁰ J → 80.0 THz. The band 40–80 THz consists of the strips centred at 45, 55, 65 and 75 THz.

Energy per volume ≈ (11.2 + 12.8 + 13.6 + 13.7) · 10 µJ/m³ = 513 µJ/m³.

In the whole oven: 513 · 0.20 = **103 µJ ≈ 1.0·10⁻⁴ J**.

**1b)**

| Strip | Energy per m³ | Energy per photon | Photons per m³ |
|---|---|---|---|
| around 35 THz | 87 µJ | 2.32·10⁻²⁰ J | 3.75·10¹⁵ |
| around 85 THz | 131 µJ | 5.63·10⁻²⁰ J | 2.33·10¹⁵ |

There is **more energy at 85 THz but there are more photons at 35 THz**. Each photon at 85 THz carries 85/35 = 2.4 times as much energy, while the strip holds only 1.5 times as much.

**1c)** A single frequency is a band of width zero, so its area and energy are zero. The value 13.6 is a density: 13.6 µJ per m³ **and per THz**. A narrow band of width Δf around 65 THz holds about 13.6 µJ/(m³ THz) · Δf.

**2a)** The cup stays in the first oven until it is at 1250 K. A body at the oven's temperature can become neither warmer nor colder by itself. So it absorbs each second exactly what it emits. The same holds in the second oven.

Its emission depends only on its own temperature, so it is the same in both. Hence it absorbs the same in both. It absorbs everything that hits it, and more radiation per m³ would mean more hitting it. So both ovens hold **the same radiation per m³**.

For one band, surround the cup with a filter that passes only this band and reflects the rest. The same reasoning then applies to the band alone.

**2b)** We need 0.65ⁿ < 0.01, so n > ln 0.01 / ln 0.65 = 10.7. **At least 11 hits** (0.65¹⁰ = 1.35 %, 0.65¹¹ = 0.88 %).

In the wedge, light is reflected back and forth many times before it can get out, losing 35 % each time. On a single blade it hits once, and 65 % comes back. The geometry makes the stack black, not the material.

**2c)** On each path the wall takes 0.05 and the hole 0.001 of what is still there, a ratio of 50 : 1. The ratio is the same on every path, so the total divides in the same way. The fraction coming out is 1/51 ≈ **2 %**.

The full geometric series, with a wall hit first, gives 0.95·0.001/(1 − 0.95·0.999) = 1.9 %.

**2d)** Now wall : hole = 3 : 1. Of foreign light, 1/(1+3) = **25 %** comes out again and 75 % is absorbed (the series gives 24.9 %). So this hole is not a black body.

To get its own emission, place it opposite the hole of an ideal black oven, also at 1250 K, with any narrow filter between them. Let B be what the ideal hole sends over. Of this, 0.25 B comes back, and the third oven adds its own emission e. Neither side may warm up by itself, so 0.25 B + e = B. Therefore e = 0.75 B.

**One measures about three quarters of black-body radiation.** The hole takes away a quarter of everything the walls would need to make up for full equilibrium.

**3a)** The photon energy is h · 30 THz = 1.99·10⁻²⁰ J. The photon number is 6.0·10⁻⁶ J / 1.99·10⁻²⁰ J = 3.02·10¹⁴ per m³. Divided by 1.0·10¹⁵ modes per m³, this gives **n̄ = 0.30**.

**3b)** The claim is wrong. Going through the factors:
- Photon energy: unchanged, since the frequency is the same.
- Mean occupation: unchanged (0.30), since f and T are the same.
- Number of modes: different. It depends on which waves fit, and this cavity is not large compared with the wavelength (10 µm). The oven's mode density therefore cannot be carried over.

The energy is 2.5·10⁹ · 0.30 · 1.99·10⁻²⁰ J = **1.5·10⁻¹¹ J/m²**, not 1.2·10⁻¹¹ J/m².

**3c)** Let one mode of ten hold 3 photons and the other nine none. The mean is 0.30, but only 10 % of the modes are occupied.

**3d)** In the oven, the mode number and photon energy are fixed, so doubled energy means doubled n̄. The flat cavity has the same f and T, hence the same n̄, and its mode number is also fixed. Its energy grows **by a factor of 2**. This does not mean the temperature doubles.

**Where I needed more than the path states:** in 2c and 2d I supplied the reason for the split hole/(hole + wall). In 2d I also had to build the argument that turns "absorbs 75 %" into "emits 75 %".

## 3. Gaps

### Blocking (all affect 2d)

**B1. A sentence in goal 3 is too general, and 2d contradicts it.**
"Wie viel Licht jeder Frequenz aus einem Quadratmillimeter des Lochs kommt, hängt nur von der Temperatur ab, nicht vom Ofen."
- The third oven has a tiny hole and is at 1250 K, yet emits only about 75 %.
- "Das Licht, das drinnen im Gleichgewicht ist" assumes the same thing.
- Goal 2's "Schon ein schwacher Austausch mit der Wand genügt" reinforces it. That holds for a closed oven, but with a hole the exchange must be strong compared with the leak.

A learner who trusts these sentences will confirm the claim that 2d asks them to test. *Fix:* state the condition where the sentence stands: the hole must let out far less light than the walls absorb.

**B2. The rule for the escaping fraction is missing.**
The only example has a ratio of 500, where "hole/wall" and "hole/(hole + wall)" give the same result. At the ratio of 3 in 2d they give 33 % and 25 %, so a learner copying the example can reasonably arrive at 2/3 instead of 3/4. *Fix:* add one sentence: wall and hole share every loss in the same ratio, so the total divides as 500 : 1 and 1 part in 501 comes out.

**B3. "Emits the same fraction as it absorbs" is never stated.**
The text says only that a poor absorber emits "wenig". The filter argument would give the equality, but its conclusion is left out, as is the comparison with a black body. 2d asks for a number. *Fix:* close the argument with "it gives off in each band exactly what it absorbs", and add an example with a different number, say a body absorbing 40 % emits 40 % of black-body radiation.

### Minor

**M1. The condition "large compared with the wavelength" is unexplained (goal 2, used in 3b).**
The argument rests on radiation running equally in all directions. This is asserted without reason and not connected to the size condition. 3b is still solvable, because the task gives the direction restriction and the mode number. *Fix:* one sentence saying that in a very small cavity the waves that fit are different, so this step fails.

**M2. Broad bands have no worked example (goal 1, used in 1a).**
Adding two or three strips, each with its mid-height times its width, would make the step from one band to many explicit.

**M3. That n̄ is the same in every cavity is only implied (goal 4, used in 3b and 3d).**
It can be read from the notation n̄(f, T) and from "Nur in der mittleren Besetzung kommt die Temperatur vor". A short explicit sentence would help.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, step 2: "Was ein Spektrum zeigt"

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|---|---|---|---|
| 1a | 40–80 THz, 513 µJ/m³, about 103 µJ | the same, "rund 100 µJ" | agree |
| 1b | more energy at 85 THz (131 vs 87 µJ/m³), more photons at 35 THz (3.75·10¹⁵ vs 2.33·10¹⁵) | the same, rounded to 3.8 and 2.3·10¹⁵ | agree |
| 1c | zero width gives zero energy; 13.6 is per m³ and per THz | the same | agree |
| 2a | cup in both ovens, equal emission, equal absorption, equal density; filter for one band | the same | agree |
| 2b | 11 hits; many hits in the wedge, one on a single blade | the same | agree |
| 2c | 1/51 ≈ 2 % (series with a wall hit first: 1.9 %) | about 2 % | agree |
| 2d | 25 % comes back; about 3/4 of black-body radiation | the same | agree |
| 3a | n̄ = 0.30 | n̄ = 0.30 | agree |
| 3b | 1.5·10⁻¹¹ J/m²; only the mode number changes | the same | agree |
| 3c | 3 photons in one of ten modes | the same, plus the 30 % case | agree |
| 3d | factor 2 | factor 2 | agree |

There is no substantive difference. The model solution is numerically and physically correct. I also checked that the data of 3b fit together: the 2.5·10⁹ modes/m² match the oven's 1.0·10¹⁵ modes/m³ for one polarisation in two dimensions.

## 2. Grade of my own solution

| Step | Points | Comment |
|---|---|---|
| `strip-areas` | 2.25 / 2.25 | limits, four strips, volume |
| `more-photons` | 0.5 / 0.5 | finding and reason |
| `density-not-energy` | 0.5 / 0.5 | both halves |
| `black-cup` | 2.25 / 2.25 | The contradiction is compressed ("can become neither warmer nor colder by itself"), but present. Density link and filter are there. |
| `razor-stack` | 0.5 / 0.5 | |
| `leaky-hole` | 2.25 / 2.25 | 25 %, 3/4, justification, 2 % in c) |
| `photons-per-mode` | 0.5 / 0.5 | |
| `flat-cavity` | 2.25 / 2.25 | value, mode number, both other factors justified |
| `mean-not-share` | 0.5 / 0.5 | |
| `changed-factor` | 0.5 / 0.5 | |
| **Total** | **12 / 12** | pass |

## 3. Fair grading

### (a) Other correct methods

| Method | Points? |
|---|---|
| 1a: trapezoids from 40 to 80 THz (about 101 µJ), or mean height × 40 THz | yes, as equivalent methods |
| 1b: compare the ratios 1.5 and 2.4 | yes, named in the scoring |
| 2b: logarithm; 2c: geometric series | yes |
| 2d: balance inside the oven, series, or comparison with an ideal hole | yes |
| 2a: "the cup stays at 1250 K, so it absorbs what it emits" | probably, but a strict grader may say the contradiction is missing, which costs all 2.25 |
| 3b: energy per mode, 6.0·10⁻²¹ J × 2.5·10⁹, "same f and T" | **no, 0 of 2.25**, unless photon energy and occupation are named separately. The task does ask for the three factors. |
| 3d: "the ratio flat/oven is fixed" without naming n̄ | may lose 0.25 to 0.5 |

### (b) Small slips

- **1a:** a forgotten volume costs 0.25, one wrong limit 0.5, a unit slip at most 0.5.
- **0.5-point steps:** a slip costs at most the step.
- **2b:** 10.7 counts in full. For a bare "10", the wording "zwischen 10 und 11" is open to either reading (0.25).
- **3b:** an arithmetic or power-of-ten slip in the final value is contradictory. The general rule says at most 0.5. The step says no points "wenn der richtige Wert je Quadratmeter fehlt". The result is 11.5 or 9.75, so pass or fail.

### (c) Omission probes

| Performance | Best script lacking it | Total | Declared ceiling |
|---|---|---|---|
| `area-is-energy` | adds heights without any width in 1a; all else right | 9.75, fails | 9.75, holds |
| `only-temperature` | no contradiction at the cup; all else right | 9.75, fails | 9.75, holds |
| `three-factors` | accepts 1.2·10⁻¹¹ in 3b; all else right | 9.75, fails | 9.75, holds |
| `black-hole` | see below | **11.25, passes** | 9.75, **does not hold** |

**The `black-hole` script:**
- In c) it says: "The wall absorbs 5 %, so 95 % comes out again." This costs 0.25.
- In d) it says: "The wall absorbs 0.3 %, so 99.7 % comes out. The hole therefore absorbs 0.3 % and emits only 0.3 % of black-body radiation. The claim is false."
- The d) answer costs only 0.5, because the fraction is wrong but the conclusion from it is correct. The criterion explicitly allows this.
- With 2b right the total is **11.25**. With 2b also missing it is **10.75**.

This script denies the effect goal 3 teaches, that repeated reflection makes the hole much blacker than the wall, and it still passes.

A possible repair: an own value in d) counts only if it is formed from **both** the wall's loss and the hole's loss. Then 1/3 still earns credit, but 99.7 % does not.

**Further parts a passing script can miss** (2 points of slack):
- 1b, 1c, 2b and 3c together (10.0).
- The single band and the density link in 2a, both justifications in 3b, and 2c together (10.0).
- The justification in 2d (11.5).

## 4. Gaps

| Step-1 gap | Now |
|---|---|
| **B1**, unconditional "nicht vom Ofen" in goal 3 | **Stands, blocking.** The model solution states the needed condition ("viel weniger Licht wegnimmt als die Wände"). The goal text never does. |
| **B2**, no general rule for the escaping fraction | Stands, **lowered to listed.** The split in a fixed ratio is elementary, and the 1/3 error costs only 0.5. |
| **B3**, "emits what it absorbs" not spelled out | Stands, **lowered to listed.** The goal text excludes both "less" and "more", so equality follows. The step to "3/4" is a fair transfer. |
| **M1**, condition "large" unexplained | stands, note |
| **M2**, no worked broad band | stands, note |
| **M3**, n̄ the same in every cavity only implied | stands, note |

The model solution uses nothing that a careful learner cannot get from the lessons and prior knowledge, apart from the condition in B1. The scoring demands nothing that the task does not ask for. The problems lie in how it weighs and words what it asks.

## 5. Cards

| Card | Correct? | Fits the lessons? |
|---|---|---|
| 1, height and area | yes | yes |
| 2, black body | The statement about the black body is correct. "Ein kleines Loch in einem Ofen kommt dem sehr nahe" lacks the condition that 2d tests. | It repeats the looseness of goal 3. |
| 3, three factors | yes | yes |

## Findings

- **blocking** · Scoring `leaky-hole` and the `black-hole` ceiling · "Ist der Anteil, der wieder herauskommt, falsch berechnet, der Schluss auf die Strahlung des Lochs damit aber richtig gezogen, kostet das ebenfalls $0{,}5$" lets a script that says 99.7 % comes back out reach 10.75 to 11.25, against a declared ceiling of 9.75 · Reason for the label: the task does not prove the ability.
- **blocking** · Scoring `flat-cavity` against the general rule · "Keine Punkte gibt es, […] wenn der richtige Wert je Quadratmeter fehlt" conflicts with "Ein kleiner Rechen-, Vorzeichen- oder Einheitenfehler […] kostet höchstens $0{,}5$ Punkte" and also with "Eigene Werte aus a) zählen voll" · Reason for the label: two careful graders can differ by 1.75 points, which decides pass or fail.
- **blocking** · Goal 3, "Was das Loch zum Maßstab macht" · "Wie viel Licht jeder Frequenz aus einem Quadratmillimeter des Lochs kommt, hängt nur von der Temperatur ab, nicht vom Ofen" is false without a condition on the hole relative to the wall's absorption; the oven in 2d has a tiny hole and gives about 3/4 · Reason for the label: a taught statement is wrong as worded and points to the claim that 2d asks the learner to refute.
- **listed** · Goal 3, "In Zahlen" · "nimmt die Wand mit ihren $10\,\%$ jedes Mal rund $500$-mal so viel weg. Insgesamt kommen dann nur rund $0{,}2\,\%$ wieder heraus" does not say how the ratio gives the total, and at ratio 500 "hole/wall" and "hole/(hole + wall)" cannot be told apart · Reason for the label: a careful learner can derive the fixed-ratio split, giving 1/4 in 2d.
- **listed** · Goal 3, filter argument · "Beides verbietet der zweite Hauptsatz" stops before saying that the piece gives off exactly what it absorbs, and how that compares with a black body · Reason for the label: equality follows directly from the two excluded cases.
- **listed** · Card 2 · "Ein kleines Loch in einem Ofen kommt dem sehr nahe" omits that the hole must take far less light than the walls absorb · Reason for the label: it is true for the usual case, but it is memorised without the limit that 2d tests.
- **listed** · Scoring `flat-cavity`, energy-per-mode route · "Dass eine Mode in beiden gleich viel Energie hat, genügt dafür nicht" gives 0 of 2.25 for a correct value and a correct mode-number reason · Reason for the label: the task explicitly asks to go through "die drei Faktoren einzeln", so a careful learner does so.
- **listed** · Scoring `black-cup` · "Keine Punkte gibt es, wenn […] der Widerspruch fehlt" does not say whether "it stays at 1250 K, so it absorbs what it emits" already counts, with 2.25 points depending on it · Reason for the label: the task names the premise to use, and the model wording shows a careful learner and grader what is expected.
- **note** · Scoring `razor-stack` · "auch eine Zahl zwischen $10$ und $11$" leaves open whether a bare "10" counts · Reason for the label: the natural reading excludes it, and only 0.25 is at stake.
- **note** · Goal 2 · "Im Gleichgewicht läuft die Strahlung in jedem Ofen in alle Richtungen gleich stark" is not connected to the later condition "groß […] gegen die Wellenlängen" · Reason for the label: 3b gives the direction restriction and the mode number itself.
- **note** · Goal 1, "Breite Bänder" · "zerlege es in schmale Streifen und addiere deren Flächen" has no worked example · Reason for the label: the method is stated clearly enough for 1a.
- **note** · Goal 4 · "Nur in der mittleren Besetzung kommt die Temperatur vor" only implies that n̄ is the same in every cavity at equal f and T · Reason for the label: the notation $\bar n(f,T)$ carries it.

Verdict: not confirmed

## One question on the corrections

**Yes, the earlier verdict has to change.** All three blocking findings are removed, and I found no new blocking problem.

## 1. The blocking findings

**A. The 99.7 % script passed: removed.** The script says in c) "the wall absorbs 5 %, so 95 % comes out". In d) it says "99.7 % comes out, so the hole emits only 0.3 %; the claim is false". Everything else is right.

- `leaky-hole` now gives 0 of 2.25, because hole and wall are not compared. The criterion names this very case.
- The total is **9.75, fail** (9.25 if 2b is also missing). The `black-hole` ceiling of 9.75 holds.
- A script that compares correctly but gets one third instead of one quarter, with a matching conclusion, gets 1.75 and a total of 11.5. That is reasonable.

**B. Two rules for a slip in 3b: removed.** The script has correct reasons and factors but writes 1.5·10⁻¹⁰ J/m². It now loses exactly 0.5, giving 1.75 of 2.25 and a total of **11.5**. The criterion and the general rule agree. A script that accepts 1.2·10⁻¹¹, or computes no value per square metre, still gets 0, for a total of 9.75.

**C. "Nicht vom Ofen" without a condition: removed.** Goal 3 now states that the hole must take away much less light on each path than the walls. Card 2 states the condition too. A script saying "a tiny hole is always black" still gets 0 on `leaky-hole` (total 9.75), and it now contradicts what was taught.

## 2. The changed passages

**Two graders.** The new rules for `leaky-hole`, `flat-cavity` and `razor-stack` are clearer than before. A bare "10" is now excluded. The new alternative in `black-cup` settles the main doubtful wording; a small residue is listed below.

**Passing without an indispensable performance.** I recomputed the four ceilings:

| Performance | Core missing | Highest total |
|---|---|---|
| `area-is-energy` | `strip-areas` 0, both small steps full | 9.75 |
| `only-temperature` | `black-cup` 0 | 9.75 |
| `black-hole` | `leaky-hole` 0 | 9.75 |
| `three-factors` | `flat-cavity` 0 | 9.75 |

The `black-cup` alternative opens no gap. Equality of absorption and emission without a reason still does not count. With the reason, the argument is physically sound.

**Taught and asked.**
- The new 1c is correct: 13.6·0.5 = 6.8 and 8.7·2 = 17.4 µJ/m³. It asks for both things that are scored, and goal 1 teaches both.
- For 2d, goal 3 now teaches both needed steps. The first turns the hole-to-wall ratio into shares (one escaped part per three absorbed gives one quarter). The second says that a body absorbing a share of the light emits that share of black-body radiation.
- The filter experiment in the model solution of 2d is correct, and the scoring rightly does not require it.

**Prior knowledge.** The changes are correct, including "höchstens die Hälfte" and the generalisation to q.

**Languages.** The German and English changed passages have the same meaning in task, scoring, lessons and card.

## 3. Everything else

I see no reason to doubt the numbers or the model solution. Two earlier listed points are resolved by the new goal 3 text (ratio to total, and emission equals absorption), as are those on card 2 and the bare "10". The energy-per-mode point and three notes stand unchanged.

## Findings

- **listed** · Scoring `black-cup` · "wenn als Grund dasteht, dass er sonst von selbst wärmer oder kälter würde" does not mention the positive form "it stays at 1250 K, so it absorbs what it emits" · Reason for the label: a constant temperature states the same reason, so a careful grader can count it, and the model solution opens in just this way.
- **listed** · Scoring `flat-cavity` · "Dass eine Mode in beiden gleich viel Energie hat, genügt dafür nicht" leaves a correct value with a correct mode-number reason at 0 if the two equal factors are not named · Reason for the label: the task explicitly asks for "die drei Faktoren einzeln", and the rule is unambiguous for graders.
- **note** · Goal 2 · "Im Gleichgewicht läuft die Strahlung in jedem Ofen in alle Richtungen gleich stark" is not connected to the later condition that the oven is large compared with the wavelengths · Reason for the label: 3b states the restriction on direction itself.
- **note** · Goal 1 · "zerlege es in schmale Streifen und addiere deren Flächen" has no worked example · Reason for the label: the method is clear enough for 1a.
- **note** · Goal 4 · "Nur in der mittleren Besetzung kommt die Temperatur vor" only implies that n̄ is the same in every cavity at equal f and T · Reason for the label: the notation n̄(f,T) carries it.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions: block 6, "What a spectrum shows"

I found no divergence that would change what a learner understands or what a script scores. There are a few matters of style, listed after the tables.

## Checks

### Frame, goal texts and pictures

| Place | What I compared | Result |
|---|---|---|
| Block title, part, position, big question | Wording and scope of the question | Same |
| Goal 1: title, goal statement, opening paragraph | Claims about the oven, the spectrum, the dense frequencies and the THz definition | Same |
| Goal 1: "Höhe und Fläche" / "Height and area" | Density and fraction analogy, definition of $u_f$, formula, unit check | Same |
| Goal 1: example | 1000 K and 1400 K values, rounding remark | Same |
| Goal 1: single frequency, wide bands, "what such curves show" | The quoted false statement, the limit towards zero, the peak, heating, the red limit | Same |
| Goal 2: title, statement, "Why an oven?" | Equilibrium between walls and light | Same |
| Goal 2: thought experiment | Two ovens, filter, isotropy, assumption, steps 1–3, second law | Same |
| Goal 2: conclusion and "What this is worth" | Restriction to large ovens, one curve $u_f(f,T)$, outlook to the cube | Same |
| Goal 3: statement, "The hole is black", "In numbers" | Reflections, conditions on the walls and hole, both numerical examples, wavelength condition | Same |
| Goal 3: black body, "Black and yet bright" | Definition, room temperature and 1200 K | Same |
| Goal 3: standard, filter argument, Sun | Condition on the hole, shiny metal, share absorbed and share emitted | Same |
| Goal 4: statement, modes, three questions, formula | Definitions of mode, photon, density of modes, mean occupation | Same |
| Goal 4: "mean occupation is not a fraction", example, "Working backward" | Four-mode example, numbers, order of the next three blocks | Same |
| Four goal images | Titles and descriptions, temperatures, band, photon counts, chain of factors | Same |
| "Builds directly on" (4×) and prior-knowledge list (10 goals) | Goal names, identifiers, the knowledge-context rule, "portion" | Same |

### Closing task

| Place | What I compared | Result |
|---|---|---|
| 1 introduction and table | Temperature, volume, all 7 frequencies and 7 heights | Same |
| 1a, 1b, 1c | Energy limits, strips, widths, the quoted claim, the questions asked | Same |
| 2 introduction, 2a | Soot and metal ovens, cup, permitted principle, single-band follow-up | Same |
| 2b, 2c | 35 %, 1 %, 5 %, one thousandth, what is asked | Same |
| 2d | 0.3 %, 1250 K, no outside light, order of the sub-questions | Same |
| 3 introduction, 3a–3d | 30 THz, 6.0 µJ, mode numbers, 2.0 µm, quoted calculation, ten modes, doubling | Same |
| Instructions and constant | Work shown, slips, follow-through, calculator, time, $h$ | Same |

### Model solution, scoring, performances, cards

| Place | What I compared | Result |
|---|---|---|
| Catalog description, grading principle | All rules, including the misconception rule and the learner's own values | Same |
| Solutions 1a–1c, 2a–2d, 3a–3d | Every step, value and justification | Same in content (style notes on 2d) |
| `strip-areas`, `more-photons`, `density-not-energy` | Points, partial credit, deductions, exclusions | Same |
| `black-cup`, `razor-stack` | Accepted alternatives, deductions, exclusions, "10.7 counts, 10 does not" | Same |
| `leaky-hole` | Core, accepted reasons, 0.5 and 0.25 deductions, four exclusions | Same (style notes) |
| `photons-per-mode`, `flat-cavity`, `mean-not-share`, `changed-factor` | Points, deductions, equivalent route, exclusions | Same (style note) |
| Four indispensable performances | Steps, goals, partial points 1 / 0 / 0.5 / 1.5, ceilings 9.75 | Same |
| Three cards | Fronts and backs | Same |

### Recomputed numbers (identical in both editions)

| Place | Recomputation | Result |
|---|---|---|
| Goal 1 | $7.9\cdot10=79$; $18.4\cdot10=184$ | Correct |
| Goal 3 | $0.9^{50}=0.0052$; $10\,\%\,/\,(1/5000)=500$; escape about 0.2 % | Correct |
| Goal 4 | $2.82\cdot10^{16}\cdot0.0769=2.17\cdot10^{15}$; times $3.64\cdot10^{-20}$ J gives 78.9 µJ | Correct |
| 1a | Limits 40 and 80 THz; $513\cdot0.20=102.6$ µJ | Correct |
| 1b, 1c | 131 and 87 µJ/m³; $2.3\cdot10^{15}$ and $3.8\cdot10^{15}$ per m³; 6.8 and 17.4 µJ/m³ | Correct |
| 2b | $0.65^{10}=0.0135$; $0.65^{11}=0.0088$ | Correct |
| 2c, 2d | Escaping share 0.0196 and 0.250 | Correct |
| 3a, 3b | $\bar n=0.30$; $1.5\cdot10^{-11}$ J/m²; $1.25\cdot10^{15}$; half wavelength 5 µm | Correct |
| Scoring | Points sum to 12; all four ceilings are 9.75 | Correct |

## Divergences

- **note** · Scoring, `leaky-hole` · "Als Begründung zählt, dass dieses Loch Licht schlechter verschluckt" · "The accepted reason is that this hole absorbs light less well" · "The accepted reason" suggests there is only one, although the next sentence admits a second. Propose: "It counts as a reason that this hole absorbs light less well than a black body and therefore also gives off less".
- **note** · Model solution 2d and scoring `leaky-hole` · "Die Wände liefern nur wenig nach" · "The walls supply very little new light" · "Very little" is slightly stronger than "nur wenig". Propose in both places: "only a little new light".
- **note** · Model solution 2d · "Deshalb wird es im Ofen nur drei Viertel so hell, wie es ohne Loch wäre." · "So it becomes only three quarters as bright in the oven as it would be without the hole." · The construction is awkward, and "it" can briefly be read as referring to something named before. Propose: "So the inside of the oven gets only three quarters as bright as it would be without the hole."
- **note** · Scoring, `black-cup` · "wenn der Becher nicht beide Öfen vergleicht" · "if the cup does not compare both ovens" · A cup that "compares" reads oddly in English. Propose: "if the cup is not used to compare the two ovens".
- **note** · Scoring, `flat-cavity` · "Gleichwertig ist es, die Energie im Ofen mit dem Verhältnis der beiden Modenzahlen umzurechnen" · "It is equivalent to rescale the energy in the oven by the ratio of the two numbers of modes" · This follows the German sentence pattern too closely. Propose: "Rescaling the energy in the oven by the ratio of the two numbers of modes is equally valid, provided that …".
- **note** · Goal 4, first paragraph · "eine ganze Zahl von Halbwellen" · "a whole number of half waves" · The usual English term is different. Propose: "a whole number of half-wavelengths".
- **note** · Goal 3, black body · "Das Wort beschreibt, was er mit fremdem Licht tut." · "The word describes what it does with light from elsewhere." · "Black body" is two words. Propose: "The term describes …".
- **note** · Closing task heading · "Closing task · Abschlussaufgabe · Was ein Spektrum zeigt" · "Closing task · Closing task · What a spectrum shows" · The label appears twice in English. This may come only from how the review copy was assembled. If learners see it, propose: "Closing task · What a spectrum shows".

English edition: equivalent
