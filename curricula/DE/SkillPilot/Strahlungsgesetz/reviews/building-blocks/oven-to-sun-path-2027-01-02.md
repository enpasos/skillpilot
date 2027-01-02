# Reading of the path with the new idea comic · Vom Ofen zur Sonne

| | |
|---|---|
| Block | Vom Ofen zur Sonne (`1ed5d1dd-5274-54ca-b7a3-6359c035192f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:c22a0c96ffb8ba47b0ef34bd9cd6673078abf61b6a4e62ebfd5851440a7ec0c4` |
| comicsSha256 | `sha256:5c1a30ece315f8b7cb6950ee74b14cba78b4c217a96f09225c3187a9bb1159ca` |
| priorKnowledgeSha256 | `sha256:f42ac447b32b515797974d2a478fdb7133095e199ac9c238eaee154413c0de93` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Obtain the Planck curve for one temperature from another by scaling” (pull request #775: `p3-01-skalierung-und-sonnentemperatur`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](oven-to-sun-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:a78e7fe159819633b5620f7eb5fe9376a89dda21d16731d44d9cdb59ae2154c7`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p3-sonne-einstein-sehen/`:

| Picture | SHA-256 |
|---|---|
| `p3-01-skalierung-und-sonnentemperatur.de.png` | `sha256:ecd56a63d799586cdcef440bed3ceb36cec9276029a827b557d328c3d912bb31` |
| `p3-01-skalierung-und-sonnentemperatur.en.png` | `sha256:3f95d40f38eff7b71d772cde54bf0f8d6c484cfe93acb8cae320543c7cbe3aa6` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot's question

The same occupation needs the same $x=hf/(k_BT)$. With $a=3$:

- **Point:** $f_2=3\cdot50=150$ THz. The height is $27\cdot7.7=207.9\approx208$ µJ/(m³ THz), compared with the old point at 50 THz.
- **Peak:** $3\cdot58.8=176.4$ THz.
- **Total energy:** width ×3 and height ×27 give ×81, so $81\cdot757$ µJ/m³ $=61.3$ mJ/m³.

The page's numbers agree. One sentence of its reasoning is wrong (first finding).

## 2. What I recomputed

The numbers are the same in both languages unless stated.

| Place | What stands there | My value | Verdict |
|---|---|---|---|
| Panel 1, oven | peak 58.8 THz at 1000 K | 58.79 THz | right |
| Panel 1, Sun | band 320–330 THz, middle 325 THz | matches goal 2 | right |
| Panel 1 | $325/58.8\cdot1000$ K ≈ 5500 K | 5527 K | right |
| Panel 1, bubble | "gut / about five and a half times" | 5.53 | right |
| Panel 1 | effective 5772 K | 5771 K from goal 3's rounded data | right |
| Panel 1, drawings | two unscaled curves, marker at each peak | marker sits at the top | schematic; see notes |
| Panel 3 | $u_f(af,aT)=a^3u_f(f,T)$; $a^2$ modes, $a$ photon | same | right |
| Panel 3 | $f_{max}/T\approx5.88\cdot10^{10}$ Hz/K | $5.879\cdot10^{10}$ | right |
| Panel 3 | 58.8 → 117.6 THz | same | right |
| Panel 3 | $\Delta f\approx(c/\lambda^2)\Delta\lambda$ | units Hz | right |
| Panel 3 | $a\cdot a^3=a^4$; $2\cdot8=16$ | same | right |
| Panel 3 | $P/A=\sigma T^4$ | holds for a black body | condition missing |
| German graph | $f$, $2f$; $(f;u_f)$, $(2f;8u_f)$; arrow | abscissae 1 : 2, heights about 1 : 8, arrow joins the peaks, tail fits | right |
| English graph | 58.8, 117.6 THz; $u_f$, $8u_f$ | 1 : 2 and 1 : 8; right-hand tails fit scaling | right |
| Panel 4 | 7.7 µJ/(m³ THz) at 50 THz, 1000 K | 7.71 | right, but labelled as invented |
| Panel 4 | 757 µJ/m³ | 756.6 | right, same remark |
| Answer | 150 THz; 27; 208; 176.4 THz | same | right |
| Answer | 81; 61.3 mJ/m³ | same | right |
| Answer | "Dort wächst die Höhe um 27" / "There … grows by 27" | at 150 THz: ×133 | wrong |
| Core idea | $\lambda_{max}T\approx2.90\cdot10^{-3}$ m K | 2.898 | right |
| Sheet | Planck's law | same as lesson | right |
| Title, alt text | four panels | four | right |

## 3. The comic and the lesson

The symbols $a$, $x$, $\bar n$ and $u_f$ and the main scaling argument agree with goal 1.

The comic reaches ahead at several places:

- the solar spectrum in 10 THz bands (goal 2),
- "effective" 5772 K (goal 3),
- the per-nanometer peak, $c/\lambda^2$ and $\lambda_{max}T$ (goal 4).

None of this is false, but the effective temperature is not explained at this point.

"Black body" appears nowhere on the page or in its texts. The lesson states it for the radiated power and also explains the step from oven energy to radiated power through the hole. The comic skips both.

## 4. Both editions

Numbers, formulas, question, answer and the coach entry say the same. The differences do not change the meaning:

- English adds a subtitle and the headings "Scaled Planck curves …" and "Visual Consequences".
- The English graph uses THz ticks, while the German uses $f$ and $2f$.
- English labels "Height" in panel 1.
- Pilot's panel 3 bubble ends "proving … without a single integral" in English and states the $T^4$ growth of the energy in German.
- "Every feature" in English stands for "Jeder Punkt".

## 5. The closing task

- **1a:** $T=205\,\mathrm{THz}/5.88\cdot10^{10}\approx3.5\cdot10^3$ K. Distance weakens all frequencies equally.
- **1b:** The range is 184.5–225.5 THz, so $x=2.539$ to $3.104$. $x^3/(e^x-1)$ is 1.403, 1.421 at the peak, and 1.405. The smaller difference is 1.15 %, so each height needs about 0.5 %.
- **1c:** $\sqrt{10^5}\,(5800/3500)^2\approx870$.
- **2a:** 47 and 88 µJ/(m³ nm), from equal band energy.
- **2b:** A 1 % band in wavelength is 1 % in frequency, giving 691 and 733 µJ/m³.
- **2c:** The peak is at a higher frequency, because such bands cover more hertz there.
- **3a:** Height grows by $2^{3+n}$ and power by $2^{4+n}=64$, so $n=2$ and the height factor is 32.
- **3b:** The temperature is too high, by the same percentage at every temperature.
- **4:** $P=2.48\cdot10^{26}$ W and $T_{eff}\approx5.18\cdot10^3$ K. The power goes with $T^4$, not $T$.

The comic hands over no indispensable performance:

- **Scaling:** It practises plain Planck scaling. The dust step also needs the extra $f^n$ and the inference from total power to $n$.
- **Peak thermometer:** It reads a temperature from a peak, but does nothing on the accuracy analysis.
- **Wavelength:** It quotes $c/\lambda^2$, as the lesson does, but has no 1 % bands and no explanation using them.
- **Effective temperature:** It gives only the number 5772 K.

## 6. The path

The block can still be walked from the prior knowledge to the closing task. The comic is optional and its two-curve graph supports goal 1 well. The answer's "There the height grows by 27" can feed the very fallacy the lesson warns against: that heights at a fixed frequency grow by $a^3$.

## Findings

- **fix** · both editions, answer to Pilot's question · "Dort wächst die Höhe um $a^3=3^3=27$" / "There the curve height grows by $a^3$" · At 150 THz the height rises from about 1.56 (1000 K) to 208 (3000 K), about 133-fold. It should say that the new point at 150 THz is 27 times as high as the **old point at 50 THz**.
- **fix** · both editions, panel 3 box 2 and "Core idea" · "Leistung $P/A=\sigma T^4$" / "power $P/A=\sigma\cdot T^4$" with no condition anywhere · It should say the radiated power per area **of a black body** (for example the small hole).
- **fix** · both editions, panel 4 and Pilot's question · "Modelldaten" / "Model Data" · 58.8 THz, 7.7 µJ/(m³ THz) and 757 µJ/m³ are Planck-law values, not invented ones, and panel 1 uses 58.8 THz as real. Remove the label.
- **note** · both editions, panels 1 and 3, texts · "effektiv/effective 5772 K", per-nanometer peak, $\lambda_{max}T$ · These belong to later goals. A short "later in this block" would help.
- **note** · both editions, panel 1 · The Sun's 5500 K is given without "approximately a black body" or the flatness of the peak. Goal 2 supplies both.
- **note** · both editions, "Core idea" · "sodass/so $f_{max}/T\approx5.88\cdot10^{10}$" · Scaling gives only $f_{max}\propto T$. The number comes from inserting values ($x\approx2.82$).
- **note** · both editions, panel 3 box 2 and Mia's last bubble · "Gesamtfläche = Breite · Höhe" / "width times height for total energy" · It is the growth **factors** that multiply, not literally width and height.
- **note** · both editions, panel 1 drawings · The two peaks are drawn at the same position and height on separate unscaled axes, although one is said to lie 5.5 times farther right.
- **note** · both editions, panel 4 · Mia's bubble states the method before the learner has tried Pilot's question.
- **note** · German, panel 3 graph · The lettering is very small at normal size.

English edition: equivalent

Verdict: not confirmed

## What was done after call 1

- **Answer to Pilot's question, both editions:** it now says that at 150 THz the new curve is 27 times as high as the old one at 50 THz.
- **P/A = σT⁴ without condition, both editions:** box 2 in panel 3 and the core idea now name the black body.
- **“Modelldaten” / “Model Data” in panel 4 and in Pilot's question:** removed on the page and in the texts.
- Note acted on: the core idea now says that f_max/T is constant, with about 5.88 · 10¹⁰ Hz/K as its value.
- Not a finding, but corrected as well: in panel 2 of both editions the pages of the open notebook were a white patch with ragged edges. They are redrawn.
- The other notes were left as they are. The two small spectra in panel 1 are schematic and carry their own numbers.

## Call 2 · after the corrections

## 1. The findings

| Finding from answer 1 | Status | What I see now |
|---|---|---|
| **fix**: the answer to Pilot's question said the height "grows by 27" at 150 THz | settled | Both editions compare the new curve at 150 THz with the old one at 50 THz. 27 · 7.7 = 207.9 ≈ 208 µJ/(m³ THz). |
| **fix**: P/A = σT⁴ without the black-body condition | settled | Box 2 and the core idea name the black body in both editions. Doubling T gives 2⁴ = 16. The new parenthesis is correct and cuts nothing. |
| **fix**: "Modelldaten" / "Model Data" on real Planck values | settled | The label is gone from panel 4 and from Pilot's question. |
| **note**: "sodass/so f_max/T ≈ 5.88 · 10¹⁰" | settled | The core idea now says that the ratio is constant and then gives its value. |
| Redrawn notebook in panel 2 | settled | Both notebooks are intact, and I see no new damage. |

The corrections brought in nothing wrong.

## 2. The whole page once more

**Numbers**
- The oven peak is 5.879 · 10¹⁰ Hz/K · 1000 K = 58.8 THz, and at 2000 K it is 117.6 THz.
- (325/58.8) · 1000 K = 5527 K ≈ 5500 K. The ratio 5.53 fits "gut / about five and a half times".
- At 50 THz and 1000 K, x = 2.401 and u_f = 7.69 µJ/(m³ THz).
- The total is 4σT⁴/c = 756 µJ/m³ with the rounded constants, against 757 on the page.
- f₂ = 150 THz, f_max,2 = 176.4 THz, and 81 · 757 µJ/m³ = 61.3 mJ/m³.
- a² · a = a³, a · a³ = a⁴, and Δf ≈ (c/λ²)Δλ is right.
- λ_max T ≈ 2.90 · 10⁻³ m K is right.

**Drawings**
- In the German panel 3 graph (pixel estimates), the peak abscissae are 1 : 2 and the heights about 1 : 7.9. The arrow joins the two peaks.
- In the English graph they are 1 : 2 and 1 : 8.
- In both graphs the right-hand tails agree with Planck's law to reading accuracy.
- The two spectra in panel 1 are schematic. Each has its own axis and its own number.

**Comic against lesson**
- The scaling argument, the symbols and the values agree with goal 1.
- Effective temperature, the per-nanometer peak and λ_max T belong to later goals and are only mentioned.
- Panel 1 omits that the Sun is only approximately a black body. Goal 2 supplies this.

**Editions**
- Questions, answers, formulas, conditions and coach entries agree.
- The English subtitle and graph headings are additions that do not change the meaning. "Without calculus" holds for the two proportionalities shown.
- The English THz ticks say the same as the German f and 2f.

## 3. The path and the closing task

The block can be walked as before. The comic is optional, adds no prerequisite and supports goal 1.

The closing task still proves what it should:

| Performance | What the comic gives | What the learner must still do |
|---|---|---|
| Scaling | Plain Planck scaling, also in the lesson | Bring in the extra fⁿ and infer n from the total power |
| Peak thermometer | One temperature from a peak | Analyse the accuracy on the flat peak and judge the dust case |
| Effective temperature | σT⁴ and the number 5772 K | Add the powers of two areas and explain why T is not averaged |
| Wavelength | Δf ≈ (c/λ²)Δλ, also in the lesson | Convert both densities and explain the peak with 1 % bands |

## Findings

No blocking or fix findings are open. These notes remain:

- **note** · both, panels 1 and 3 and core idea · "effektiv/effective 5772 K", per-nanometer peak, λ_max T · These are explained only in later goals; "later in this block" would help.
- **note** · both, panel 1 · "rund/roughly 5500 K" for the Sun · Adding "approximately a black body" would prepare goal 2.
- **note** · both, panel 1 drawings · Both peaks sit at the same place and height although the bubble says "farther right" · The sketches are not to scale; a common axis would show the shift.
- **note** · German, panel 3 box 2 · "(P/A: schwarzer Körper · 2000 K: × 16)" · The dot looks like a multiplication sign, and "gegenüber 1000 K" is left implicit; a semicolon and that phrase would be clearer.
- **note** · both, panel 3 box 2 and Mia's last bubble · "Gesamtfläche = Breite · Höhe" / "width times height" · What multiplies are the growth factors of width and height.
- **note** · English, Pilot's panel 3 bubble · "proving the fourth-power temperature law" after the case a = 2 · The general proof is the a⁴ in box 2.
- **note** · both, core idea · "verschiebt Δf ≈ … den Gipfel auf ein eigenes Gesetz" / "shifts the per-nanometer peak to λ_max T ≈ …" · Better: per nanometer the peak lies elsewhere and follows its own law.
- **note** · both, panel 4 · Mia's bubble states the method before the learner has tried the question.
- **note** · German, panel 3 graph · The small lettering is hard to read on the reduced page.

English edition: equivalent

Verdict: confirmed
