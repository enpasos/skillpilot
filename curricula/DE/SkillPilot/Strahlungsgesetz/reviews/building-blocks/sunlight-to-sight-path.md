# Reading of the path · Vom Sonnenlicht zum Sehen

| | |
|---|---|
| Block | Vom Sonnenlicht zum Sehen (`51af4a3c-d316-544b-83f1-978852219c41`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:6a10108762ffb7a59c72f48a3435ab8cb2f736537478609d59a8f0f6d4ff345a` |
| priorKnowledgeSha256 | `sha256:49756ff335d1a96ac78f1587016facba1afd108f1a4a5d7ff6a9bb6f8c9b2bd7` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block and its prior knowledge, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

## 1. The path

I recomputed all the numbers in the three goal texts and found no arithmetic error. The ASTM G173 values are consistent with each other. I could not check them against the table itself.

### Goal 1: Dark lines and cooler gas

- **Teaches:** Atoms absorb strongly at particular frequencies. At those frequencies you therefore see only higher, cooler layers, and these glow more weakly.
- **Carried by:** the reason (short penetration depth, then local equilibrium, then black-body brightness at the layer's temperature), the four-layer picture and a worked example at 500 THz, run forwards and backwards. The limit of the method (strong lines formed in thin gas) is stated.
- **Afterwards the learner can:** compute the brightness ratio of line to surroundings from two temperatures, and the line temperature from the ratio.
- **Example to method:** explicit enough. "Only the occupation counts, brightness ∝ 1/(eˣ − 1)" is the general rule, and the backward calculation shows every step. Only one physical case is treated: a layer that absorbs almost everything.
- **Numbers:** x = 4.14 and 4.80; eˣ − 1 = 61.8 and 121; ratio 0.51; backwards 206, x = 5.33, T = 4.50·10³ K. All correct.

### Goal 2: The fraction that reaches the ground

- **Teaches:** fraction = area at ground / area outside, the strip method, which gases cause which gaps, scattering, and why the air's own emission can be ignored in the near infrared.
- **Carried by:** a two-strip example with two named wrong shortcuts, a band table and the absorption mechanism from goal 1.
- **Afterwards the learner can:** compute the transmitted fraction of any band from strip values and attribute the main gaps.
- **Example to method:** fully explicit ("height times width, add first, divide at the end").
- **Numbers:** 60 % against 65 %; table fractions 4, 53, 81, 0.5 and 95 %; 1000/1348 = 74 %; 43 % visible and 52 % at longer wavelengths; x ≈ 36 at 1400 nm and 288 K. All correct.

### Goal 3: Why we see only part of it

- **Teaches:** One photon must have enough energy for one pigment molecule, energy cannot be saved up, and cornea and lens block the ultraviolet. It also covers evolution and the "peak of the Sun" fallacy.
- **Carried by:** the photon-energy table, the 1000–1100 nm case, the UV case and bees.
- **Afterwards the learner can:** check for a wavelength range whether the light arrives, whether it reaches the retina and whether one photon suffices.
- **Example to method:** explicit. The paragraph "Dazwischen passt alles zusammen" names the three conditions.
- **Numbers:** 5.0, 3.6, 2.8 and 2.0·10⁻¹⁹ J; 70 %; 341 THz corresponds to 880 nm; the peak per nanometre is at 500 nm. All correct.

### Order and terms

The order helps. Goal 2 reuses the mechanism of goal 1, and goal 3 needs goal 2's "it does arrive" to separate arriving from being seen. I found no term used before it is explained in a way that would stop a learner. "Gestreut" appears a few lines before its bullet, which is harmless.

### Closing items and their closest models

| Item | Closest model in the path | What is new |
|:---|:---|:---|
| 1a | Goal 1, "Dunkel heißt hier kühler" | Earth instead of Sun, a solid source below the gas, and a "leftover transmission" claim to reject |
| 1b | **No close model.** Pieces: goal 1 (temperature from brightness), goal 2 (filter), prior goal on the oven hole (absorbed fraction = emitted fraction) | A partly transparent layer that also glows; adding the two contributions and solving for the layer |
| 1c | Goal 2 (areas); prior goal on band energy | Area *between* two levels; THz to Hz |
| 1d | Goal 1 | Reversed temperature order, so brighter instead of darker |
| 2a | Goal 2, two-strip example | Practically nothing (three strips) |
| 2b | Goal 2 strips plus prior photon counting | Weighting each strip by λ, and explaining the difference |
| 2c | Goal 2, water-vapour bullet | The direction of the change with humidity (easy) |
| 3a | Goal 3, "Ankommen heißt nicht gesehen werden" and "am anderen Ende" | 10 µm instead of 1000 nm |
| 3b | Goal 3, "Was eine Sehzelle braucht" | A warmth detector that *does* add up energy |
| 3c | Goal 3, bees, cornea and lens | Refuting a wrong inference |

## 2. My own solution of the closing task

The black-body power per m² and Hz is B = (c/4)·u_f = (2πhf³/c²)/(eˣ − 1), with x = hf/(k_BT).

### Task 1

**a)** At 20 THz, CO₂ absorbs so strongly that practically none of the sand's light gets through the air. The CO₂ also emits. In each layer collisions keep it near equilibrium at its own temperature, and where it absorbs almost everything it glows like a black body of that temperature. The satellite therefore sees light emitted by CO₂ high up, the highest region from which light can still escape. The air there is colder than the sand. At the same frequency a colder body has a smaller occupation 1/(eˣ − 1), so the light is weaker.

As a check: x = 3.00 for the sand, eˣ − 1 = 19.1, B_sand = 1.94·10⁻¹¹ W/(m² Hz). The measured 3.9·10⁻¹² gives eˣ − 1 = 94.9, x = 4.56 and T ≈ 210 K.

**b)** The measured light has two sources: 45 % of the sand's light that passes through, and the ozone's own emission. The layer absorbs the other 55 %, so it emits 55 % of black-body radiation at its temperature. This rule comes from the prior goal on the oven hole. The value 281 K treats the sum as coming from one black body, and it describes neither the ozone nor the sand.

- x_sand = 4.65 at 31 THz and 320 K, so eˣ − 1 = 103.7.
- B_sand = 1.33·10⁻¹¹ W/(m² Hz).
- Transmitted: 0.45·B_sand = 5.98·10⁻¹².
- From the ozone: 7.0·10⁻¹² − 5.98·10⁻¹² = 1.02·10⁻¹².
- B(T_ozone) = 1.02·10⁻¹²/0.55 = 1.86·10⁻¹².
- eˣ − 1 = 742, so x = 6.61.
- **T = hf/(k_B x) ≈ 225 K.**

**c)** Missing per Hz: 1.94·10⁻¹¹ − 0.39·10⁻¹¹ = 1.55·10⁻¹¹ W/(m² Hz). The gap is 4·10¹² Hz wide, so **about 62 W/m²** is missing.

**d)** **More.** The satellite again sees the CO₂'s own light from high up, not the ground's. That air is warmer than the ground, so its occupation and brightness at 20 THz are larger than the ground's. Where the Sun shows a dark line, this case shows a bright one.

### Task 2

**a)** Each strip is mean value times width.

| Strip (nm) | Outside (W/m²) | Ground (W/m²) |
|:---|---:|---:|
| 1000–1100 | 66 | 65 |
| 1100–1800 | 238 | 154 |
| 1800–2000 | 28 | 4 |
| Sum | 332 | 223 |

Fraction: 223/332 = **67 %**.

**b)** The photon number is P/(hf) = Pλ/(hc), so hc cancels and each strip is weighted by its middle wavelength.

| Middle λ (nm) | Outside P·λ | Ground P·λ |
|:---|---:|---:|
| 1050 | 69 300 | 68 250 |
| 1450 | 345 100 | 223 300 |
| 1900 | 53 200 | 7 600 |
| Sum | 467 600 | 299 150 |

Fraction: **64 %**. A long-wavelength photon carries less energy, so each watt there means more photons. The long-wavelength strips lose the most. They therefore count for more in the photon number than in the power, and the fraction is lower.

**c)** Probably **water vapour**, which has a band around 1900 nm. In more humid air more light is absorbed, there and around 1400 nm, so the fraction for the whole band gets **smaller**.

### Task 3

**a)** E(10 µm) = hc/λ = 2.0·10⁻²⁰ J and E(700 nm) = 2.8·10⁻¹⁹ J. The infrared photon has only about 1/14 of the red one's energy. A pigment molecule needs enough energy from *one* photon. It cannot save energy up, because what it receives is passed on as heat long before the next photon arrives. So large numbers do not help. The sand emits practically no visible photons of its own (x ≈ 69 for 700 nm at 300 K). Long-wave UV has more than enough energy per photon, but cornea and lens absorb almost all of it before the retina.

**b)** The pit organ does not need any single photon to switch anything. All absorbed photons warm the thin skin, their energy adds up, and the organ responds to the rise in temperature. A thin skin needs little energy to warm noticeably. A visual cell responds only when one photon changes one molecule, and a 10 µm photon cannot do that.

**c)** The claim is wrong. A UV photon carries *more* energy than a visible one: at 350 nm it is 5.7·10⁻¹⁹ J, against 3.6·10⁻¹⁹ J at 550 nm. Human cells do not fail for lack of energy; the light does not reach them. The reindeer's cornea and lens presumably let long-wave UV through to the retina.

**Where I needed or would prefer something else:** 1b needs the absorbed-equals-emitted rule from outside this block, applied to a case no text shows. In 1a, 1b and 1d I had to assume that high, thin air is still in local equilibrium, although goal 1 warns that thin gas may not be.

## 3. Gaps

**1. Blocking: the partly transparent layer that also glows (needed in 1b).**
- Goal 1 treats only a layer that absorbs "almost everything".
- Goal 2 treats air that only filters. It says this fails at much smaller frequencies but does not say what replaces it.
- The fraction rule exists in prior knowledge, in the last sentences of the oven-hole goal. There it is stated for a body exchanging radiation with an oven, not for a gas layer that lets light through.
- Nowhere is "transmitted light plus own emission" put together.

This is the decisive idea of 1b, and the filter picture from goal 2 leads the wrong way. A strong learner can assemble it, but nothing in the path models it. With a pass mark of 10 out of 12, there is little room to miss it.

*Suggested fix*, after "Leuchtet die Luft nicht auch selbst?" or at the end of goal 1:
- A layer lets 60 % through, so it absorbs 40 % and emits 40 % of black-body radiation at its own temperature.
- Take a background of brightness 100 and a black body at the layer's temperature of brightness 20. You see 60 + 0.4·20 = 68.
- Two checks: if both have the same temperature, you see 100 and the line vanishes. If the layer is opaque, you get goal 1's case.

**2. Minor: the reverse of "dark means cooler" is never stated (1d).** It follows from the reasoning of goal 1, but the headline rule runs in one direction only. One sentence would do: "If the higher layer were hotter, the line would be brighter than its surroundings."

**3. Minor: equilibrium in Earth's high air (1a, 1b, 1d).** Goal 1 teaches that in thin gas the brightness may not reveal the temperature. The closing task then reads temperatures from high, thin air. A careful learner may doubt that this is allowed. One sentence would settle it: for these infrared bands, collisions are still frequent enough at the heights concerned.

**4. Minor: detectors that add up energy (3b).** Goal 3 stresses that energy is not saved up and mentions an infrared detector without saying how it works. It never says that warming collects the energy of many photons. The task's wording ("erwärmt sie ein wenig") and school physics largely cover this.

I found no other gap. Items 2a–c, 3a and 3c are well prepared.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, step 2: block 13, "Vom Sonnenlicht zum Sehen"

## 1. Comparison

I recomputed the official values. My answers and the official ones agree on every item.

| Item | My first answer | Official answer | Verdict |
|:---|:---|:---|:---|
| 1a | Sand light practically all absorbed; CO₂ emits from high up; colder, so weaker | Same | Agree |
| 1b | Mixture; sand 1.33·10⁻¹¹; transmitted 5.98·10⁻¹²; layer 1.02·10⁻¹², divided by 0.55; 225 K | Same, 225 K | Agree (recomputed 225.2 K; also 281 K, 206 K and 232 K for the named variants) |
| 1c | 1.94·10⁻¹¹ − 0.39·10⁻¹¹, times 4·10¹² Hz: 62 W/m² | 62 W/m² (58 without the −1) | Agree |
| 1d | More, because the emitting air is warmer than the ground | Same | Agree |
| 2a | 223/332 = 67 % | 67 % | Agree |
| 2b | 299 150/467 600 = 64 %; more photons per watt at long λ, where more is lost | 64 %, same reason | Agree |
| 2c | Water vapour; smaller | Same | Agree |
| 3a | 2.0·10⁻²⁰ J against 2.8·10⁻¹⁹ J; no saving up; UV stopped by cornea and lens | Same | Agree |
| 3b | Energies of many photons add as warmth; a visual cell needs one sufficient photon | Same | Agree |
| 3c | Claim wrong, since UV photons carry more energy; cornea and lens presumably transmit more | Same | Agree |

## 2. My grade

| Step | Points | What earns them |
|:---|---:|:---|
| `cooler-layer` | 2.25 / 2.25 | Own emission, colder, nothing from the sand, great height |
| `layer-temperature` | 2.25 / 2.25 | Mixture, subtraction, 55 %, 225 K |
| `missing-power` | 1 / 1 | All three parts |
| `reversed` | 0.5 / 0.5 | With reason |
| `band-share` | 2.25 / 2.25 | Both fractions and the explanation |
| `humid-air` | 0.5 / 0.5 | Both parts |
| `dark-sand` | 1 / 1 | All three parts |
| `other-eyes` | 2.25 / 2.25 | Both animals, with reasons and the real difference |
| **Total** | **12 / 12** | |

## 3. Fair grading

### (a) Other correct methods

| Method | Result |
|:---|:---|
| 1b through occupation numbers (n̄ measured 5.08·10⁻³, sand share 4.34·10⁻³, divided by 0.55) | Same 225 K; full points by the equivalence rule |
| 1b converting the measurement to u_f with 4/c, or using Wien's form | Full points |
| 2a as strip fractions weighted with the outside power | 67 %; full points, since this is not equal weighting |
| 2b dividing each power by hc/λ | Named in the criterion |
| 3a comparing 30 THz with about 430 THz | Full points |
| 3c refuting through the lens alone, without the photon energy | **Not settled** (first finding) |

### (b) Small slips

| Slip | Cost |
|:---|:---|
| Arithmetic or unit slip in any step | At most 0.5, with follow-through |
| 1b without the 55 %, or divided by 45 % | 0.5 |
| 1b without c/4 | 0.5 |
| 1b transmitted light not subtracted, or T⁴ used | 2.25 |
| 2b explanation missing | 0.5 |
| 2b powers divided by λ | 2.25, so the script fails at 9.75, even with 67 % correct |

### (c) Omission probes

| Performance lacking | Best script | Points | Ceiling declared | Passes? |
|:---|:---|---:|---:|:---|
| `cooler-layer` | 1a: "what arrives is the small remainder of the sand's light". All else right, including 1d | 9.75 (9.25 if 1d is consistently wrong) | 9.75 | No |
| `layer-temperature` | 1b: sets 7.0·10⁻¹² = 0.55·B(T) without subtracting (about 317 K), or stops before solving for T | 9.75 | 9.75 | No |
| `band-share` | 2a: averages the strip fractions (59 %) or adds heights only (78 %); 2c right | 9.75 | 9.75 | No |
| `photon-by-photon`, without the single-photon idea | Only the UV/lens quarter of `dark-sand`; `other-eyes` zero | 9.0 | 9.75 | No |
| `photon-by-photon`, without eye transmission | `dark-sand` 0.75; `other-eyes` zero | 9.5 | 9.75 | No |

All four ceilings hold as upper bounds.

A passing script can miss the following:
- All of 1c, 1d and 2c together (−2.0, giving exactly 10.0).
- The 55 % in 1b (11.5). Such a script treats a partly transparent layer as a black body.
- All of 3a (11.0), provided 3b and 3c still carry what `other-eyes` requires.
- The explanation in 2b (11.5).
- "Nothing from the sand" and "from great height" in 1a (11.5).

## 4. Gaps

| Gap from step 1 | Does it stand? |
|:---|:---|
| Partly transparent layer that also glows | It stands, but I lower it from **blocking** to **listed**. The task gives the 45 %, goal 1 teaches that gas emits, and the prior goal states the fraction rule. Missing that rule costs only 0.5. |
| Reverse of "dark means cooler" | Stands as a note |
| Equilibrium in Earth's high air | Stands as listed |
| Detectors that add up energy | Stands as listed. It matters more than I thought, because the scoring makes it a condition for 2.25 points. |

**Untaught content or unasked demands:**
- The model's "und so ist es auch" about reindeer states a fact the path does not teach, but no points depend on it.
- The two 0.25 items in `cooler-layer` are covered by "woher das Licht … wirklich kommt" and by the claim the learner has to answer.
- I found no other demand beyond the task.

## 5. Cards

All three cards are correct and fit the lessons.
- Card 1 keeps the collision condition that limits the ratio rule.
- Card 2 matches goal 2's method.
- Card 3 matches goal 3, including "no saving up" and "cornea and lens together".

## Findings

- **blocking** · Scoring `other-eyes`, reindeer · "Weist die Behauptung zurück, weil ein Photon von Ultraviolett mehr Energie hat als eines von sichtbarem Licht" names no cost for a rejection that lacks this reason. Take a script with 3a "Hornhaut und Linse verschlucken das UV" and 3c "Nein, ihre Zellen brauchen nicht weniger, ihre Linse lässt das UV durch", with no energy statement anywhere. One grader gives 0 of 2.25 ("Teilpunkte gibt es nur, wo das Kriterium sie nennt", "ohne die verlangte Begründung … keine Punkte"), for a total of 9.75. Another finds both animals judged correctly and the difference named, so no named zero or deduction applies, for a total of 12. A fix is to state either that without the energy reason the reindeer counts as not judged, or what its absence costs. · Reason for the label: two careful graders reach different results on opposite sides of the pass mark.
- **listed** · Goals 1 and 2, needed in 1b · The path treats a layer that absorbs "fast alles Licht" and air as "einen bloßen Filter", but never adds transmitted light to a layer's own emission. · Reason for the label: all the pieces are secured, so a careful learner can combine them.
- **listed** · Goal 1 against tasks 1a and 1b · Goal 1 warns of thin gas, "Dort stoßen die Atome nur selten zusammen", while the model assumes high air radiates "fast wie ein schwarzer Körper mit ihrer eigenen Temperatur". The path never says collisions suffice there. · Reason for the label: the task asks for the layer's temperature, which leads a careful learner to assume equilibrium.
- **listed** · Goal 3 against scoring `other-eyes` · The scoring requires "dass sich die Energien vieler Photonen addieren". Goal 3 only says that the molecule passes energy on "als Wärme" and never says that a warmth detector sums it. · Reason for the label: this is school-level energy bookkeeping, and the grading rule itself is explicit.
- **listed** · Grading principle against `layer-temperature` · "Ein ausdrücklich vertretener und beibehaltener fachlicher Irrtum ist kein kleiner Fehler" could be applied to a script stating that the ozone layer radiates as a black body, although the criterion says "Fehlen die $55\,\%$ … kostet das $0{,}5$". · Reason for the label: the specific criterion names this case and its cost, so a careful grader follows it.
- **note** · Scoring `other-eyes` · "Keine Punkte gibt es, wenn eines der beiden Tiere nicht oder falsch beurteilt ist": a script with 3a and the reindeer right, but only "reacts to warmth" for the snake, ends at 9.75. · Reason for the label: the rule is unambiguous and allowed by the course convention, though it is severe for a part that is not about an eye.
- **note** · Scoring `band-share` · "wenn die Leistungen falsch in Photonen umgerechnet sind" also removes the points for a correct power fraction. · Reason for the label: the rule is unambiguous, and the script lacks a central part of the step.
- **note** · Goal 1 and task 1d · Only "Kühleres Gas leuchtet also schwächer" is stated, not that hotter gas above gives a brighter line. · Reason for the label: it follows directly from the same reasoning.
- **note** · Model solution 1c · "$x=\dfrac{1{,}33\cdot10^{-20}}{4{,}42\cdot10^{-21}}=3{,}00$": the printed numbers give 3.01, while the unrounded ones give 3.001. · Reason for the label: a rounding matter with no effect on the result.

Verdict: not confirmed

## One question on the corrections

# Check of the correction, block 13

**Yes, the verdict has to change.** The one blocking finding is removed, and I found no new problem in the changed passages.

## 1. The blocking finding

**Script:** Everything else is correct. In 3a the UV is explained only by "Hornhaut und Linse verschlucken das UV". In 3c the answer is "Nein, ihre Zellen brauchen nicht weniger, ihre Linse lässt das UV durch". Nothing anywhere says that a UV photon has more energy, or enough energy.

**Today's rule:** "Steht keines von beiden irgendwo in der Abgabe, gilt die Behauptung als nicht beurteilt, auch wenn der Unterschied der Augen richtig genannt ist." Together with "Keine Punkte gibt es, wenn eines der beiden Tiere nicht oder falsch beurteilt ist", `other-eyes` earns 0.

| Step | Points |
|:---|---:|
| `cooler-layer` | 2.25 |
| `layer-temperature` | 2.25 |
| `missing-power` | 1 |
| `reversed` | 0.5 |
| `band-share` | 2.25 |
| `humid-air` | 0.5 |
| `dark-sand` | 1 |
| `other-eyes` | 0 |
| **Total** | **9.75, fail** |

Both graders now reach this result. **The finding is removed.** If the same script states the UV energy in 3a, it gets 12, and that is equally unambiguous.

## 2. The changed passages

**`other-eyes`**

| Script (otherwise complete) | Total |
|:---|---:|
| 3b says only that the organ gets warm | 9.75 |
| Single-photon requirement stated nowhere (`dark-sand` then at most 0.5) | at most 9.25 |
| Human cornea and lens absorption stated nowhere | 9.5 |
| UV energy stated nowhere | 9.75 |

- A 3a answer such as "beim UV liegt es nicht an der Energie" says that the energy suffices, so the equivalence rule covers it.
- The wording "Dem Sinn nach … viele Photonen zusammenwirken" sets a clear minimum for the pit organ.
- The UV energy reason is taught ("Im Ultravioletten hätte jedes Photon genug Energie") and asked for in 3a and 3c.

**`layer-temperature`**

I recomputed the values:

| Route | Temperature | Total |
|:---|---:|---:|
| Correct | 225 K | 12 |
| Sand value rounded to 1.3·10⁻¹¹ | 229 K | 12 |
| Sand exponent rounded to 4.7 | 234 K | 12 |
| Divided by 0.45 (named deduction, although inside the range) | 232 K | 11.5 |
| 55 % missing | 206 K | 11.5 |
| Transmitted light not subtracted | 281 or 317 K | 9.75 |

- The wider range of 215 to 235 K covers reasonable rounding. I found no unnamed method error that falls inside it.
- The task now states that the layer absorbs the rest and is in equilibrium. This removes assumptions the learner had to guess, and it leaves the decisive steps (subtracting, applying 55 %, inverting Planck's law) to the learner. The fraction rule is secured by prior knowledge.

**Ceilings:** All four declared ceilings of 9.75 still hold.

**Model solution:** The units are now correct. In 1c, 1.325/4.416 gives 3.000, and 62 W/m² is unchanged.

**Prior knowledge:** The changed statements are correct, including the modes with one or two zero half-wave numbers. They add no demand to the closing task.

**Languages:** The German and English passages have the same meaning. In the working-backward example, English now uses "=" where German keeps "wäre", with no difference in content.

## 3. The rest of the earlier answer

I see no reason to doubt its grade or its remaining assessments. The correction affects these points:

- **Thin gas against equilibrium (listed):** This is now settled for 1b. For 1a it remains as a listed point, since a careful learner still concludes that the air itself shines.
- **Printed numbers in 1c (note):** This is resolved.
- **Snake answered with "warmth" only (note):** The severity remains, and the rule is now even more explicit.

The other listed points and notes concern unchanged text and stand as they were. None of them blocks.

## Findings

none (no new findings; the points carried over are in section 3)

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions, block 13

I found no divergence that changes what a learner or grader would understand. There are five style notes.

## 1. Goal texts

| Place | What I compared | Result |
|---|---|---|
| Header, big question | block number, part, question | match |
| Goal 1, title and goal sentence | "begründet abschätzen, wie kühl" / "estimate, with reasons, how cool" | match |
| Goal 1, "Woher das Sonnenlicht kommt" | 400 km, 6600 K, 4400 K, 5800 K, spectroscope, absorption lines | match |
| Goal 1, "Warum nur bei bestimmten Frequenzen?" | condition for absorption; 589.0 and 589.6 nm; strong versus weak absorption | match |
| Goal 1, "Dunkel heißt hier kühler" | higher and cooler layers, own emission, equilibrium, black-body brightness | match |
| Goal 1, example and "Rückwärts gelesen" | assumptions, reasoning, conclusion | match |
| Goal 1, "Wo die Rechnung versagt" | rare collisions, re-emission, temperature possibly too low | match |
| Goal 1, "Ein Fingerabdruck", "Aufgepasst" | sodium; oxygen at 687 and 760 nm | match |
| Goal 2, goal sentence, "Vorher und nachher" | ASTM G173-03, "global tilt", 42 degrees, orientation, blue sky | match |
| Goal 2, "Der Anteil eines Bandes" | area ratio, strip method, both shortcuts, worked example | match |
| Goal 2, filter bullets | ozone, water vapor, windows, scattering ("knapp die Hälfte" / "almost half") | match |
| Goal 2, "Warum gerade diese Bereiche?", "Leuchtet die Luft…?" | jumps, bands, transparency, mere filter | match |
| Goal 2, "Alles zusammen" | 280 to 4000 nm; 1348 W, 1000 W, 74 %, 43 %, 52 % | match |
| Goal 3, "Was eine Sehzelle braucht" | one photon, shape change, no saving up, "gewöhnliches Licht" | match |
| Goal 3, visible range, rods and cones | 400 to 700 nm, 750 to 430 THz, no sharp limit | match |
| Goal 3, "Ankommen…", "Und am anderen Ende?", "Dazwischen…" | 98 %, 70 %, cornea and lens, bees | match |
| Goal 3, evolution | variation, inheritance, no plan, limits set by the light | match; two notes |
| Goal 3, fallacy | 500 nm, 341 THz, 880 nm, argument about the axis | match; one note |
| "Builds directly on" (all three goals) | referenced titles and "prior knowledge" / "this block" labels | match |

## 2. Pictures

| Picture | What I compared | Result |
|---|---|---|
| "Dunkel heißt kühler" / "Dark means cooler" | four temperatures, source layers, widened line at 500 THz, curve for 5000 K | match; one note |
| "Was die Luft … übrig lässt" / "How much sunlight the air lets through" | two spectra, scattering, ozone, oxygen, water vapor, window 1500 to 1750 nm | match |
| "Ein Photon muss reichen" / "One photon has to be enough" | four wavelengths, which bars suffice, second photon | match |

## 3. Numbers, tables and formulas (identical in both editions, recomputed)

| Place | Recomputed | Result |
|---|---|---|
| Line example | x = 4.14 and 4.80; eˣ−1 = 61.8 and about 121; ratio 0.51 | correct |
| Working backward | 206; x = 5.33; T = 4.50·10³ K | correct |
| Strip example | 60 % against 65 % | correct |
| Filter table | all five rows and shares | shares consistent with the powers |
| Air emission | x ≈ 35.7 at 1400 nm and 288 K | correct |
| Photon energy table | 4.97, 3.61, 2.84, 1.99 (·10⁻¹⁹ J) | correct |
| Peaks at 5800 K | 500 nm, 341 THz, 880 nm | correct |
| Task 1b | 1.38·10⁻⁹; 1.33·10⁻¹¹; 1.02·10⁻¹²; 1.86·10⁻¹²; 225 K; also 281, 206 and 232 K | correct |
| Task 1c | 1.94·10⁻¹¹; 1.55·10⁻¹¹; 62 W/m²; 58 W/m² without the −1 | correct |
| Task 2 | 332 and 223 W/m²; 67 %; 64 % | correct |
| Task 3 | 2.0·10⁻²⁰ J; factor 14; x ≈ 69; 460 W/m² | correct |
| Constants, units, decimal notation | h, k_B, c; comma and point used consistently | match |

## 4. Prior knowledge

| Place | What I compared | Result |
|---|---|---|
| Introductory rule | condition for using earlier goals and baseline knowledge | identical |
| List of secured goals | titles, identifiers and order, entry by entry, including "Portion" / "portion" | match |

## 5. Closing task

| Place | What I compared | Result |
|---|---|---|
| Task 1, introduction and black-body formula | givens, "alle Richtungen nach oben", cooling with height | match |
| 1a | quoted claim and both requests | match |
| 1b | all five assumptions, measured value, 281 K claim, requests | match |
| 1c | simplification 18 to 22 THz, sand value, question | match |
| 1d | Antarctic situation, "Höhen, auf die es ankommt", request for reasons | match |
| Task 2, introduction, table, a to c | values, mid-strip wavelength, equal counting, humidity | match |
| Task 3, introduction | 300 K, 460 W, 430 W, conditions | match |
| 3a | comparison, "so viele", ultraviolet | match; one note |
| 3b, 3c | pit organ, "Haut" / "membrane" (used consistently), reindeer claim | match |
| Instructions and constants | evidence requirement, rounding, 0.5 slip rule, follow-through, calculator, time | match |

## 6. Model solution

| Place | What I compared | Result |
|---|---|---|
| Catalog description, grading principle | pass mark, partial credit, precedence, misconceptions, own values | match |
| 1a to 1d | each argument step, value and conclusion | match |
| 2a to 2c | calculation, explanation, water vapor | match |
| 3a to 3c | each reason, including "und so ist es auch" | match |

## 7. Scoring (points sum to 12 in both)

| Step | What I compared | Result |
|---|---|---|
| `cooler-layer` 2.25 | two essential ideas, exclusion, two deductions of 0.25 | match |
| `layer-temperature` 2.25 | required steps, 215 to 235 K, approximation, three deductions of 0.5, exclusions | match |
| `missing-power` 1 | 0.5 + 0.25 + 0.25, approximation | match |
| `reversed` 0.5 | prediction and required reason | match |
| `band-share` 2.25 | method, own areas, deduction of 0.5, four exclusions | match |
| `humid-air` 0.5 | 0.25 + 0.25, no reason required | match |
| `dark-sand` 1 | 0.5 + 0.25 + 0.25, lens alone enough, cornea alone not, credit from c) | match |
| `other-eyes` 2.25 | both animals, evidence from a), deduction of 0.5, all exclusions | match |

## 8. Indispensable performances and cards

| Place | What I compared | Result |
|---|---|---|
| Introductory rule | meaning of `partialPoints` and ceiling | identical |
| Four performances | titles, steps, goals, partial points (0.5, 0, 0.5, 1), ceilings (9.75) | match, arithmetic consistent |
| Cards 1 to 3 | fronts and backs, sentence by sentence | match |

## Divergences

- **note** · Goal 1, picture description · „unten 6600 Kelvin, dann 5800, 5000 und oben 4400 Kelvin“ · "6600 kelvins at the bottom, then 5800, 5000 and 4400 kelvins at the top" · "At the top" can be read as covering all three values. Proposed: "6600 kelvins at the bottom, then 5800, then 5000, and 4400 kelvins at the top".
- **note** · Goal 3, "Wie das Auge zum Licht passt" · „Lebewesen einer Art unterscheiden sich ein wenig“ · "Living things of one species differ a little" · The English is slightly unidiomatic. Proposed: "Living things of the same species differ a little".
- **note** · Goal 3, "Wie das Auge zum Licht passt" · „die Anlagen für Sehzellen“ · "the inherited traits for photoreceptors" · "Anlagen" means the hereditary basis, while "traits" usually means the resulting features. Proposed: "the hereditary factors for photoreceptors that respond to the light of the surroundings".
- **note** · Goal 3, "Ein beliebter Fehlschluss" · „Als Begründung taugt er deshalb nicht.“ · "so it cannot serve as a reason" · German "er" clearly means the peak, but English "it" follows "the axis" and is briefly ambiguous. Proposed: "so the peak cannot serve as a reason".
- **note** · Closing task 3a · „Erkläre, woran es bei diesem Licht liegt.“ · "Explain why that is so for this light." · The meaning is the same, but the English is stiff. Proposed: "Explain what the reason is in the case of this light."

English edition: equivalent
