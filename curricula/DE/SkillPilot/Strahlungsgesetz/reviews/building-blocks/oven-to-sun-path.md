# Reading of the path · Vom Ofen zur Sonne

| | |
|---|---|
| Block | Vom Ofen zur Sonne (`1ed5d1dd-5274-54ca-b7a3-6359c035192f`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:c22a0c96ffb8ba47b0ef34bd9cd6673078abf61b6a4e62ebfd5851440a7ec0c4` |
| priorKnowledgeSha256 | `sha256:f42ac447b32b515797974d2a478fdb7133095e199ac9c238eaee154413c0de93` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block and its prior knowledge, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

## The path

I found no numerical error in the four goal texts. Everything I could recompute agrees. The ASTM band powers (24.9 W and 24.8 W) are of plausible size, but I could not recompute them without the table.

### Goal 1: Get one Planck curve from another by scaling

- **Teaches:** $u_f(af,aT)=a^3u_f(f,T)$, Wien's law per hertz, total energy and emitted power proportional to $T^4$, the factor $c/4$, and how to scale a law with a different power of $f$.
- **Carried by:** The reason is that $x=hf/(k_BT)$ stays fixed, mode density gives $a^2$ and photon energy gives $a$. The examples are 1000 K against 2000 K and 55 THz against 77 THz. The picture shows two points moving to double frequency and eightfold height.
- **Afterwards the learner can:** move any point of a curve to another temperature, find the peak frequency, scale the total, and use $P/A=\sigma T^4$.
- **Example to method:** Explicit for the Planck curve. For other powers it is a recipe ("ask what becomes of the power at $af$") without a worked case. That is enough, because the area argument carries over directly.

| Claim | My value |
|---|---|
| $x$ at 58.8 THz, 1000 K | 2.82 ✓ |
| $x^3/(e^x-1)$ at $x=2,\ 2.82,\ 4$ | 1.25, 1.42, 1.19: maximum confirmed ✓ |
| 757 µJ/m³, then 16 times as much | 12.1 mJ/m³ ✓ |
| $\sigma$ from $h,c,k_B$ | $5.67\cdot10^{-8}$ ✓, and $\tfrac c4\cdot757$ µJ/m³ $=56.7$ kW/m² $=\sigma(1000\,\mathrm K)^4$ ✓ |
| $1.4^3\cdot7.9$ | 21.7 ✓ |

The mean value ½ of $\cos\theta$ and the formula for $\sigma$ are openly taken without calculation.

### Goal 2: Temperature from the peak, with its accuracy

- **Teaches:** using the peak as a thermometer, comparing bands of equal width in hertz, turning measurement errors into a temperature interval, and what a non-black emitter does to the reading.
- **Carried by:** the Sun (band powers), the lamp (error analysis), and the argument about a fraction that is constant, rising or falling. The picture shows the Sun's bands against a 5772 K curve.
- **Afterwards the learner can:** quote $T$ with an interval and state the assumption, and say in which direction the reading is wrong.
- **Example to method:** Stated ("ask which frequencies can be the peak, convert both edges") and then carried out on the lamp. The rule that two errors can add is said only once, in passing.

| Claim | My value |
|---|---|
| 320–330 THz in wavelength | 908–937 nm ✓ |
| $325$ THz $/\,5.88\cdot10^{10}$ | 5527 K ✓ |
| 305 THz; 24.8 against 24.9 W | 5187 K; 0.4 % ✓ |
| Lamp edges 140 and 220 THz | 2381 K and 3741 K, i.e. −22 % and +22 % about 180 THz ✓ |
| Is the lamp data compatible with a Planck curve? | Peak at 180 THz gives −1.6 % / −1.4 % at 160 / 200 THz and −6.8 % / −5.3 % at 140 / 220 THz ✓ |

The lamp logic is sound: with a single peak, 3 % of combined error cannot hide a 5 % drop.

**Before its explanation:** the spectrum per nanometre, and the statement that its peak lies elsewhere. The text announces that a later goal explains this.

### Goal 3: Power, surface, effective temperature

- **Teaches:** $P=\sigma AT^4$ solved for any of the three quantities, effective temperature, the grey body, and a star's radius from flux, distance and spectrum.
- **Carried by:** the Sun, the 40 % grey surface, and the star with half the temperature. The picture matches the last one.
- **Afterwards the learner can:** compute effective temperature or radius and explain why it can differ from the peak temperature.
- **Example to method:** Explicit for $T$. For the radius only the equal-power case is worked. The general relation $R\propto\sqrt P/T^2$ follows by simple algebra.

Recomputed: $A=6.09\cdot10^{18}$ m² ✓, $T=5772$ K ✓, $0.4^{1/4}=0.795$ ✓, radius factor 4 ✓.

### Goal 4: From frequency to wavelength

- **Teaches:** $u_\lambda\Delta\lambda\approx u_f\Delta f$, $u_\lambda=u_f\,c/\lambda^2$, Planck's law over wavelength, and the second displacement law.
- **Carried by:** the puzzle of 500 nm against 880 nm, the band derivation, the table of two 10 nm bands, and the picture of unequal band widths.
- **Afterwards the learner can:** convert heights and band energies and explain why the peak moves.
- **Example to method:** Explicit. The general formulas are derived and then used.

| Claim | My value |
|---|---|
| 1 nm at 500 and 1000 nm | 1.2 and 0.3 THz ✓ |
| Band at 500 nm | 11.99 THz; 940; 11.3 mJ/m³ ✓ |
| Band at 880 nm | 3.87 THz; 1551; 6.0 mJ/m³ ✓ |
| Heights $u_\lambda$ | 1.13 and 0.60 mJ/(m³ nm) ✓ |
| Peaks at 5800 K | 341 THz, 500 nm, $c/f=880$ nm ✓ |
| $u_\lambda$ formula and the factor $a^5$ | ✓ |

### Order

1 → 2 → 3 is a good chain: scaling, then one point of the spectrum, then the whole area. Goal 4 builds only on goal 1 and prior knowledge. The order **1, 4, 2, 3** would remove the forward reference in goal 2, and the Sun data would then be read with the per-nanometre idea already understood.

### Closing task against the path

| Item | Closest model | What is new |
|---|---|---|
| 1a | Goals 1 and 2: Wien's law; "distance does not matter" | Only the object |
| 1b | Goal 2, lamp example | Reversed direction (tolerance on $T$ → required height accuracy), and Planck heights must be computed |
| 1c | Goal 3, star with half temperature | Power and temperature both differ from the Sun |
| 2a | Goal 4, $u_\lambda=u_fc/\lambda^2$ and the 10 nm table | Given data, unit change THz → nm |
| 2b | Goal 4, band energies | Band width proportional to $\lambda$, not constant |
| 2c | Goal 4, "both are right" | A third way of choosing bands; direction of the shift |
| 3a | Goal 1, "not only for this formula" and the area argument | Unknown exponent, found backwards from the total |
| 3b | Goal 2, rising fraction; goal 1, moving peak | The percentage error is independent of $T$ |
| 4 | Goal 3, effective temperature and grey body | Two regions with different temperatures, powers added |

## Your own solution

I used only what the path teaches.

### 1a

$$T=\frac{2.05\cdot10^{14}}{5.88\cdot10^{10}}\ \mathrm K\approx3.49\cdot10^3\ \mathrm K$$

Distance weakens the light by the same factor at every frequency, so the peak stays where it is. This assumes that the frequencies do not change on the way and that no frequencies are preferentially absorbed or scattered.

### 1b

Since $T\propto f_{\max}$, an error of at most 10 % in $T$ means the frequency read off must lie between 184.5 and 225.5 THz. I use the star's curve, $T=3486$ K, $k_BT=4.811\cdot10^{-20}$ J, and $u_f=\frac{8\pi h}{c^3}\frac{f^3}{e^x-1}$.

| $f$ / THz | $x$ | $e^x-1$ | $u_f$ / µJ/(m³ THz) | Below the peak |
|---|---|---|---|---|
| 184.5 | 2.541 | 11.69 | 331.3 | 1.3 % |
| 205 | 2.823 | 15.83 | 335.7 | – |
| 225.5 | 3.106 | 21.32 | 331.7 | 1.2 % |

Frequencies farther out are lower still, because there is only one peak. So the edges decide. One measured value may be too high and the other too low, so twice the relative error must be smaller than about 1.2 %. **The heights must be accurate to about 0.5 %** (at most about 0.6 %).

### 1c

From $P=\sigma\,4\pi R^2T^4$:

$$\frac{R}{R_\odot}=\sqrt{\frac{P}{P_\odot}}\left(\frac{T_\odot}{T}\right)^2=\sqrt{10^5}\cdot\left(\frac{5800}{3486}\right)^2=316\cdot2.77\approx8.8\cdot10^2$$

### 2a

A narrow band holds the same energy however its limits are named: $u_\lambda\Delta\lambda=u_f\Delta f$, with $\Delta f\approx\frac{c}{\lambda^2}\Delta\lambda=\frac{f^2}{c}\Delta\lambda$.

| $f$ | $\lambda=c/f$ | THz per nm | $u_\lambda$ |
|---|---|---|---|
| 205 THz | 1463 nm | 0.1401 | $340\cdot0.1401=47.6$ µJ/(m³ nm) |
| 361 THz | 831 nm | 0.4344 | $206\cdot0.4344=89.5$ µJ/(m³ nm) |

### 2b

- At 205 THz: $\Delta\lambda=14.6$ nm, so $47.6\cdot14.63\approx$ **697 µJ/m³**.
- At 361 THz: $\Delta\lambda=8.31$ nm, so $89.5\cdot8.31\approx$ **744 µJ/m³**.

Check: $\Delta f/f=\Delta\lambda/\lambda=1\,\%$ for a narrow band, so $340\cdot2.05=697$ and $206\cdot3.61=744$.

### 2c

**Higher.** The energy in such a band is $u_f\cdot0.01f$.

- Below 205 THz both $u_f$ and the band width are smaller than at 205 THz.
- Just above 205 THz, $u_f$ is nearly flat while the width keeps growing, so the energy still rises.
- At 361 THz it is already larger (744 against 697).

Bands of equal width in hertz compare $u_f$ alone. These bands compare $f\cdot u_f$, which gives the higher frequencies more width. "Where is the most energy?" therefore has an answer only once the bands are fixed. Optionally, trying values in $x^4/(e^x-1)$ puts this peak near $x=3.9$, about 285 THz.

### 3a

A black body emits $\tfrac c4u_f$ per hertz and square metre. The dust emits $Kf^n\cdot\tfrac c4u_f$, which is a constant times $f^{n+3}/(e^{hf/(k_BT)}-1)$.

At $2T$ and $2f$, $x$ is unchanged and the prefactor grows by $2^{n+3}$. So the point $(f,\,y)$ reappears at $(2f,\;2^{n+3}y)$.

The curve is twice as wide and $2^{n+3}$ times as high, so the area grows by $2^{n+4}$. From $2^{n+4}=64=2^6$ follows **$n=2$**. The point is at $2f$ with **32 times** the height.

### 3b

**Too high.** The dust curve is the black-body curve times a rising fraction. Below the black-body peak both factors are smaller than at that peak. At the peak the black-body curve is flat and the fraction still rises. So the dust peak lies higher.

**He is wrong about the percentage.** By 3a the whole dust curve scales with $T$, so its peak frequency is proportional to $T$. The temperature read off is then a fixed multiple of the true one. The percentage error is the same at every temperature, and the error in kelvin even grows. Optionally: the peak of $x^5/(e^x-1)$ is near $x=4.96$, so the factor is $4.96/2.82\approx1.76$, or 76 % too high (20 K read as 35 K, 40 K as 70 K).

### 4

The two parts radiate independently, so their powers add:

$$P=\sigma A\,(0.3\cdot4000^4+0.7\cdot5500^4)\,\mathrm{K^4}=5.67\cdot10^{-8}\cdot6.09\cdot10^{18}\cdot7.17\cdot10^{14}\ \mathrm W\approx2.48\cdot10^{26}\ \mathrm W$$

$$T_{\text{eff}}=\left(\frac{P}{\sigma A}\right)^{1/4}=(7.17\cdot10^{14})^{1/4}\ \mathrm K\approx5.18\cdot10^3\ \mathrm K$$

The effective temperature is defined by the total power. Power goes as $T^4$, so one must average $T^4$ over the area, not $T$. The hot part counts for more than its share in a plain mean. A uniform star at 5050 K would radiate only $2.25\cdot10^{26}$ W, about 9 % too little.

### Where I needed or preferred something else

I needed nothing outside the path. Two remarks on the task itself:

- **1b is sensitive to rounding.** The differences are about 1 %. With heights rounded to two figures (340, 330, 330) one gets a drop of 3 % and an answer near 1.5 %. The task invites rounded values, so "keep at least three figures, better four" would help. In the ratio form $x^3/(e^x-1)$ the same care is needed.
- **The data in item 2** (340 and 206) correspond to about 3500 K. With 3486 K from a peak at exactly 205 THz I get about 336 and 203. The difference is harmless, since the values are given.

## Gaps

**Blocking: none.** Every item of the closing task can be solved from the path and the prior knowledge.

**Minor:**

1. **Forward reference in goal 2.** The per-nanometre spectrum and its differently placed peak appear before goal 4 explains them. The learner has to accept the band recipe on trust. Reordering to 1, 4, 2, 3 would fix this.
2. **Error rule in goal 2 only implicit.** "A difference counts only if it exceeds the errors of both values together" appears only inside the lamp example. Item 1b depends on it and uses it in reverse. One general sentence would secure it.
3. **Flatness of the Planck peak never shown on the curve.** Goal 2 says the peak is flat and shows this with measured data. It never computes how little $u_f$ drops at, say, 10 % from the peak. The learner can do this with prior knowledge, and item 1b asks exactly for it, so I see this as acceptable transfer. The coach could practise it once with another percentage.
4. **$x^3/(e^x-1)$ is not tied to $u_f$ in goal 1.** One line saying that at fixed $T$, $u_f$ is a constant times this expression would show why its maximum is the peak. Item 1b profits from the same line.
5. **$\lambda_{\max}T=2.90\cdot10^{-3}$ m K comes without a source of the number.** Goal 1 says how 2.82 is found. Goal 4 could say likewise that here one maximises $x^5/(e^x-1)$, with $x\approx4.97$. The closing task does not need it.

**Not counted as gaps:** the radius with both ratios different (1c), bands proportional to $\lambda$ (2b, 2c) and two surface temperatures (4) are new in the task, but each needs only one short step from what is taught.

**Not checked:** the linked MIT exercise, whose text I do not have, and the split of the 12 points over the items, which part A does not show.

## Call 2 · part A, the answer of call 1 and part B

# Step 2 review: block 11, “Vom Ofen zur Sonne”

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|---|---|---|---|
| 1a temperature | 3.49·10³ K | 3.5·10³ K | agree |
| 1a distance | same weakening at all frequencies; frequencies unchanged, no selective loss | same | agree |
| 1b | peak allowed at 184.5–225.5 THz; drops of 1.3 % and 1.2 %; heights to about 0.5 % | 185–226 THz; 1.3 % and 1.2 %; about 0.5 % | agree |
| 1c | 8.8·10² | 870 | agree: 875 with 3486 K, 868 with 3500 K |
| 2a | 47.6 and 89.5 µJ/(m³ nm) | 48 and 90 | agree |
| 2b | 697 and 744 µJ/m³ | 700 and 740 | agree |
| 2c | higher; width grows with f | higher; same reason | agree |
| 3a | (2f, 2³⁺ⁿ·height), n = 2, factor 32 | same | agree |
| 3b | too high; same percentage at every T | same | agree |
| 4 power, T_eff | 2.48·10²⁶ W, 5.18·10³ K | 2.5·10²⁶ W, 5.2·10³ K | agree |
| 4 mean of T | average T⁴, not T; 5050 K gives about 9 % too little power | T⁴ counts, hot parts weigh more | agree |

No result differs. The one recomputation worth recording is in the official 2a: at 361 THz, 1 nm spans 0.4344 THz, not 0.435. The result of 90 is unaffected.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| `peak-temperature` | 0.5 / 0.5 | value from f and the constant |
| `distance` | 0.25 / 0.25 | same factor at all frequencies |
| `flat-peak` | 2.25 / 2.25 | range justified, both edges computed, two errors considered |
| `star-radius` | 0.75 / 0.75 | T⁴, area ratio and root, combined in one formula |
| `convert-density` | 0.5 / 0.5 | both values, energy in the band unchanged |
| `band-widths` | 2.25 / 2.25 | both energies, position, explanation with widths |
| `dust-scaling` | 2.75 / 2.75 | unchanged x, 2³⁺ⁿ, doubled width, n = 2, factor 32 |
| `dust-peak` | 0.5 / 0.5 | too high; comfort rejected with a reason |
| `spotted-star` | 2.25 / 2.25 | powers added, T_eff from total power, T⁴ explained |
| **Total** | **12 / 12** | pass |

## 3. Fair grading

### (a) Other correct methods

| Method | Points? |
|---|---|
| 1b with x³/(eˣ−1) or with heights u_f | full |
| 1c with R/R☉ = √(P/P☉)·(T☉/T)², or with the Sun's absolute power and radius | full |
| 2a with u_λ = u_f f²/c, or with numerically computed band limits | full |
| 2b with u_λΔλ; 2c arguing that the band energy is proportional to f·u_f | full |
| 3a: “the black-body total grows 16-fold (T⁴), the fraction adds 2ⁿ” | Should be full, since the doubled width sits inside the 16. The exclusion “ohne die doppelte Breite” invites a strict grader to refuse it. |
| 4: averaging T⁴ | full, or −0.25 without the power, as stated |
| 4: “5050 K gives only 2.25·10²⁶ W, so it is not T_eff” | Unclear. This proves the claim from the definition, but the criterion asks for the T⁴ weighting, so it may lose 0.5. |

### (b) Small slips

| Slip | Cost |
|---|---|
| Power of ten in 1a | at most 0.5; 1c counts in full with the learner's own T |
| Two-figure rounding in 1b (340, 330, 330, giving a 3 % drop) | 0 or at most 0.5 |
| Only one measurement error considered in 1b | 0.25 |
| Unit slip in 2a | at most 0.5 (the whole step is 0.5, and the cap leaves 0.25 or 0.5 to the grader) |
| Arithmetic slip in 2b, 3a or 4 | at most 0.5; later steps count |
| Factor 32 missing | 0.25 |

No single slip of this kind fails an otherwise complete script.

### (c) Omission probes

The step points add to 12. A script passes if it loses at most 2.

| Performance | Best script lacking exactly it | Points | Declared ceiling | Result |
|---|---|---|---|---|
| `scale` | Everything right, but cannot carry the dust curve to 40 K, so no n | 12 − 2.75 = **9.25** | 9.25 | fails |
| `peak-thermometer` | T, distance and 3b right; in 1b claims 10 % heights suffice, or states 0.5 % with no Planck height | 12 − 2.25 = **9.75** | 9.75 | fails |
| `effective` | 1c right; in 4 averages the temperatures | 12 − 2.25 = **9.75** | 9.75 | fails |
| `wavelength` | 2a right; both band energies given, but no explanation with widths | 12 − 2.25 = **9.75** | 9.75 | fails |

All four ceilings are correct for the performances as worded.

**Parts a passing script can miss:**
- **The whole of 2a, the conversion to wavelength (0.5).** The script writes “1 % of λ is 1 % of f”, computes 340·2.05 and 206·3.61, explains the widths and scores **11.5**. The same holds if it converts the densities wrongly. This is the headline ability of goal 4 (see Findings).
- **The condition on the peak thermometer.** A script that judges the dust reading “correct” loses 0.25, or 0.5 if the comfort answer fails too.
- **Combinations up to 2 points.** `star-radius`, `convert-density`, `dust-peak` and `distance` can all be missing together, giving exactly **10**.
- **The direction of the band peak** costs only 0.5.

## 4. Gaps

| Gap from step 1 | Does it stand? |
|---|---|
| Forward reference in goal 2 (per nm against per Hz) | Yes, listed |
| Rule for two measurement errors only inside the lamp example | Yes, but only as a note; missing it costs 0.25 |
| Flatness of the Planck peak never computed in a lesson | Not a gap. The task says what to compare, and the learner has the formula. |
| x³/(eˣ−1) not explicitly tied to u_f | Note |
| Origin of 2.90·10⁻³ m K not stated | Note; the closing task does not need it |

The model solution uses nothing that was not taught. The remark that the band energies have only one peak is true and is used only by the grader. The scoring demands nothing the task does not ask for. I did not check the linked MIT exercise, since I do not have its text.

## 5. Cards

| Card | Correct? | Fits the lessons? |
|---|---|---|
| 1, peak and total energy | yes | yes |
| 2, when the peak gives the right temperature | yes, as a sufficient condition | Mostly. It omits that the constant 5.88·10¹⁰ belongs to the peak per hertz. |
| 3, effective temperature | yes | yes |
| 4, u_f to u_λ | formula and reason are right | The last sentence compares a wavelength with the peak of u_f, which is a frequency. |

## Findings

- **blocking** · Scoring `convert-density` and `band-widths`, and performance `wavelength` · The energies may be obtained “über ihre Breite in der Frequenz, $1\,\%$ von $f$, oder über $u_\lambda\,\Delta\lambda$ mit den Werten aus a)”, and `convert-density` is worth only “0.5 P”. A script with no conversion at all, or a wrong one, therefore passes with 11.5. Goal 4 says “Die lernende Person kann die spektrale Energiedichte von der Frequenz auf die Wellenlänge umrechnen”. One possible repair is to put the justified conversion into the no-partial-credit core, for example by merging `convert-density` into `band-widths`. · Reason for the label: the task does not prove the ability.
- **listed** · Scoring `band-widths` · “Diese Erklärung zählt auch in Worten und an jeder Stelle der Lösung, auch mit den Breiten in der Wellenlänge.” It does not say what an explanation with wavelength widths must contain, or whether the widths computed in b) already count. · Reason for the label: the criterion also says “Erklärt an diesen Bändern, warum …”, so a careful grader will still require a stated reason, not bare numbers.
- **listed** · Scoring `dust-scaling` · “Ohne den zusätzlichen Faktor $f^n$, ohne die doppelte Breite oder ohne den Schluss von der gesamten Leistung auf $n$ gibt es keine Punkte.” The correct route 16·2ⁿ = 64 never names the width. · Reason for the label: the clause on equivalent methods covers it, because the 16 contains the doubled width. One added sentence would remove the doubt.
- **listed** · Scoring `spotted-star` · “Erklärt, dass für die Leistung $T^4$ zählt und die heißeren Teile deshalb mehr Gewicht haben … Fehlt diese Erklärung, kostet das $0{,}5$.” It does not say whether showing that 5050 K gives the wrong power counts. · Reason for the label: the task asks “warum”, so a careful learner will name T⁴, but the grading rule should settle the numerical counter-check.
- **listed** · Closing task, instructions, with 1b · “Rechne mit gerundeten Werten, wo es sich anbietet”. Item 1b rests on differences of about 1 %. With two figures, x³/(eˣ−1) gives 1.4 at the peak and at both edges. The task should ask for at least three figures, better four. · Reason for the label: a careful learner sees that more figures are needed, and the slip rule caps the loss at 0.5.
- **listed** · Goal 2 against the scoring · The goal demands a temperature “samt Genauigkeit und Voraussetzung”. In the scoring, the condition is probed only by the 0.25 verdict in `dust-peak`, and for `distance` it “ist vorausgesetzt und muss nicht genannt werden”. A script without it passes. · Reason for the label: temperature and accuracy, the main parts of the ability, are indispensable, and 3b does probe the condition, though not decisively.
- **listed** · Card 4 · “Deshalb liegt der Gipfel von $u_\lambda$ bei einer kürzeren Wellenlänge als der von $u_f$.” The peak of u_f is at a frequency. It should say “kürzer als $c/f_{\max}$”. · Reason for the label: a careful learner reads it that way, as goal 4 works the example.
- **listed** · Card 2 · “Wenn der Körper schwarz ist oder bei jeder Frequenz denselben Bruchteil …” The list of conditions omits that 5.88·10¹⁰ Hz/K applies to the peak per hertz. · Reason for the label: goal 2 states this, and card 4 says that the two peaks lie in different places.
- **listed** · Goal 2 · “Den Grund zeigt ein späteres Lernziel dieses Bausteins.” The band recipe has to be taken on trust until goal 4. The order 1, 4, 2, 3 would avoid this. · Reason for the label: the recipe is complete, so the learner still gets the right result.
- **note** · Model solution 2a · “ein Nanometer umfasst $0{,}435\,\mathrm{THz}$”. The unrounded value is 0.434. · Reason for the label: the result of 90 does not change.
- **note** · Closing task, item 2 · “Ihr Wert ist dort $340\,\mathrm{\mu J/(m^3\,THz)}$”. The values 340 and 206 belong to 3500 K. A peak at exactly 205 THz gives about 336 and 203. · Reason for the label: the values are given data, and no step depends on the difference.
- **note** · Scoring `band-widths` · “dafür genügt der Vergleich der beiden Werte”. This holds only if the value at 361 THz is the larger one. If a slip reverses the values, “lower” does not follow from them. · Reason for the label: an edge case after an arithmetic error.
- **note** · Goal 2, lamp example · The rule needed in 1b appears only as “Das ist mehr, als die Fehler zweier Messwerte zusammen ausmachen können.” A general sentence would help. · Reason for the label: it is taught, and missing it costs 0.25.
- **note** · Goal 1 · “indem du in $x^3/(e^x-1)$ verschiedene Werte von $x$ einsetzt”. The lesson does not say that u_f at fixed T is a constant times this expression. · Reason for the label: it follows directly from Planck's law in the prior knowledge.
- **note** · Goal 4 · “$\lambda_{\max}\,T=2{,}90\cdot10^{-3}\,\mathrm{m\,K}$”. The lesson does not say how the number is found (the maximum of x⁵/(eˣ−1)). · Reason for the label: the closing task does not need it.

Verdict: not confirmed

## One question on the corrections

**Yes, the earlier verdict has to change.** Its one blocking finding is removed, and I found no new blocking problem.

## 1. The blocking finding

**Finding:** a script with no conversion to wavelength, or a wrong one, passed with 11.5.

**Script:** everything is right except 2a, which is missing or wrong (for example u_λ = u_f, or u_f·c/λ). In 2b it uses 1 % of λ = 1 % of f, gets 337·2.05 and 203·3.61, explains the widths and answers "higher".

**Today:** `band-widths` gives 0 of 2.75. The rest is 0.5 + 0.25 + 2.25 + 0.75 + 2.75 + 0.5 + 2.25 = **9.25**, so it fails. **The finding is removed.**

A correct conversion without its justification still scores 11.75, and an arithmetic slip costs at most 0.5. Both are appropriate.

## 2. The changed passages

**Points and ceilings.** The steps add to 12. The ceilings are: `scale` 9.25, `peak-thermometer` 9.75, `effective` 9.75, `wavelength` 9.25 (partial points 0). All are below 10.

**Numbers recomputed:**

| Passage | Result |
|---|---|
| 2a | 47 and 88 µJ/(m³ nm) |
| 2b | 691 and 733 µJ/m³, so "higher" still follows |
| 1b | 1.421, 1.403, 1.405; drops of 1.30 % and 1.16 %; half the smaller is 0.58 % |
| Lamp example | 3.1, 2.4 and 3.7·10³ K |
| λ_max | maximum at y = 4.965 |
| Star | 5175 K; 2.48·10²⁶ W against 2.25·10²⁶ W at 5050 K |

**Indispensable performances.**
- The counter-check in `spotted-star` does not let averaged temperatures pass; that script still gets 0 on the step.
- The sentence on 16·2ⁿ concerns only the width. The demands for the doubled frequency and the height 2³⁺ⁿ still stand.

**Taught and asked.** The task now asks for both ends of the range, which goal 2 teaches. The lamp example now states how two errors add. The four significant figures are stated in the task.

**Languages.** German and English agree in substance. There are two small differences in explicitness, listed below. The changed prior-knowledge passages create no conflict with the task or the scoring.

## 3. The rest of the earlier answer

The correction also changed text behind several of the earlier non-blocking items. These are now removed:
- the explanation with wavelength widths
- the width in `dust-scaling`
- the numerical counter-check
- rounding in 1b
- cards 2 and 4
- the values 340 and 206
- the two-error rule
- the link between u_f and x³/(eˣ−1)
- the origin of 2.90·10⁻³ m K

The earlier omission figures for `convert-density` no longer apply. Dropping `star-radius`, `dust-peak` and `distance` together now gives 10.5.

I see no reason to doubt the remaining items. The weak test of the condition in goal 2 and the forward reference stay listed.

## Findings

- **listed** · Scoring `band-widths` · "Rechnet beide Energiedichten … um" against "wenn die Umrechnung in a) fehlt": no cost is named if only one of the two values is converted. A phrase such as "one value missing costs 0.25" would settle it. · Reason for the label: the decisive idea is shown, and under the course's convention a smaller gap costs only what is named; the task also says "beide Werte".
- **listed** · Scoring `band-widths` · "weder den Faktor $c/\lambda^2$ noch umgerechnete Bandgrenzen benutzt": a learner could compute both values from the wavelength form of Planck's law, with T taken from the peak, and use neither. · Reason for the label: the task says "Rechne beide Werte … um", and this route does not convert the given values, so the explicit exclusion applies.
- **listed** · Goal 2, lamp example, German · "Zwischen den Messpunkten kennst du sie nicht": the inserted sentence moves "sie" further from "die Kurve". The English says "the curve". · Reason for the label: the next sentences show that the curve is meant.
- **listed** · Scoring `band-widths`, English · "A statement in words is enough", where the German says "Diese Aussage zählt in Worten". The English could be read as accepting any verbal statement. · Reason for the label: the sentences before and after fix which explanation is required.
- **note** · Model solution 2a, both languages · "ein Nanometer umfasst $0{,}435\,\mathrm{THz}$": the value is 0.4344. · Reason for the label: the result of 88 does not change.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions, block 11

I found no divergence that would change what a learner understands or what a script scores. There are six style notes. For the pictures, I could compare only their titles and descriptions.

## Part A: learning texts

| Place | What I compared | Result |
|---|---|---|
| Title, part, big question | Wording and meaning | Same |
| Goal 1: title and statement | Scaling; peak and total radiation | Same |
| Goal 1: opening, “Everything times $a$” | Link to gas speeds, $x$, occupation, mode count, photon energy, $u_f(af,aT)=a^3u_f$ | Same |
| Goal 1: peak | 58.8 and 117.6 THz, $5.88\cdot10^{10}$ Hz/K, $x\approx2.82$, instruction to try values | Same; style note on “insert” |
| Goal 1: total energy | $a^3$, $a$, $a^4$; 757 µJ, factor 16, 12.1 mJ | Same |
| Goal 1: “From the oven to the outside” | $c/4$, the two factors ½, $\cos\theta$, black-body argument, $\sigma$ and its formula | Same |
| Goal 1: example, other power laws, two fallacies | 55 → 77 THz, 7.9 → 21.7; conditions for scaling; both fallacies | Same |
| Goal 2: statement, “peak as a thermometer” | ASTM column, per hertz vs. per nanometer, band construction, 908–937 nm, 24.9 W, 5.5·10³ K, distance condition | Same |
| Goal 2: accuracy and lamp example | 24.8 W, 0.4 %; 1.5 %, 5 %, 3 %; 140–220 THz; 2.4, 3.1, 3.7·10³ K; “a little over 20 %” | Same; style note on a missing “so” |
| Goal 2: presupposition, the Sun | Constant, rising and falling fraction; layers, absorption, atmosphere | Same |
| Goal 3: all paragraphs | $3.83\cdot10^{26}$ W, radius, area, 5.77·10³ and 5772 K, effective temperature, gray body (0.80 $T$), size of a star, factors 1/16, 16 and 4 | Same |
| Goal 4: opening to band widths | 5800 K, 500 nm, 341 THz, 880 nm, $u_\lambda\Delta\lambda\approx u_f\Delta f$, derivation of $\Delta f$, 1.2 and 0.3 THz | Same |
| Goal 4: table and following text | Headings, units, all eight entries, 1.13 and 0.60, “three times as wide” | Same |
| Goal 4: Planck law and displacement laws | Formula, $a^5$, $2.90\cdot10^{-3}$ m K, $y=4.97$, warning about $\lambda=c/f$ | Same |
| Four goal images | Titles and descriptions | Same |
| “Builds directly on”, 28 prior-knowledge goals | Titles, order, IDs | Same |
| Practice link | Task, part (c), instruction, license | Same |

## Closing task

| Place | What I compared | Result |
|---|---|---|
| Lead-in | Constant and its unit | Same |
| 1 a–c | Data, questions, 10 %, four significant figures, $1.0\cdot10^5$, 5800 K | Same; style note on 1 b |
| 2 a–c | 205 and 361 THz, 337 and 203, 1 % bands, required reasons | Same |
| 3 a–b | $Kf^n$, 20 → 40 K, factor 64, order of steps, quoted claim | Same |
| 4 | Area, 30 %, 4000 and 5500 K, 5050 K, $\sigma$ | Same |
| Instructions and constants | Credit rules, slip rule, calculator, time, $h$, $k_B$, $c$ | Same |

## Part B: grading

| Place | What I compared | Result |
|---|---|---|
| Catalog description, grading principle | All sentences, override rules, misconception rule | Same |
| Model solution 1–4 | Every step, number, unit and reason | Same |
| `peak-temperature`, `distance` | Points, condition not required to be stated | Same |
| `flat-peak` | All deductions, 0.58 %, three exclusions | Same |
| `star-radius` | 0.25 + 0.25 + 0.25, own value counts | Same |
| `band-widths` | Routes, deductions of 0.25 and 0.5, three exclusion conditions | Same; two style notes |
| `dust-scaling`, `dust-peak` | Alternative routes, deduction, exclusions, split of points | Same |
| `spotted-star` | Alternative route, deductions of 0.25 and 0.5, exclusion | Same |
| Four indispensable performances | Titles, steps, partial points, ceilings | Same |
| Four cards | Fronts and backs, conditions, formulas | Same; style note on card 2 |

## Recomputation (values shared by both editions)

| Check | My result |
|---|---|
| Energy density in the oven at 1000 K and 2000 K | 757 µJ/m³ and 12.1 mJ/m³, as stated |
| Goal 4 table | About 939 and 1550 µJ/(m³ THz), 11.3 and 6.0 mJ/m³, as stated |
| Task 1 b: $x^3/(e^x-1)$ at 2.539, 2.821, 3.104 | 1.403, 1.421, 1.405, as stated |
| Task 1 c | Radius ratio about 868, stated as ≈ 870 |
| Task 2 | 47 and 88 µJ/(m³ nm); about 690 and 730 µJ/m³ |
| Task 4 | $2.48\cdot10^{26}$ W and about 5180 K; $2.25\cdot10^{26}$ W at 5050 K |
| Points and ceilings | Total 12; ceilings 9.25, 9.75, 9.75, 9.25 |

## Divergences

- **note** · Scoring, `band-widths` · „Diese Aussage zählt in Worten und an jeder Stelle der Lösung“ · “A statement in words is enough, wherever it stands in the solution” · “Diese” points to one specific statement, while “A statement” could be read as any verbal remark; propose “This statement counts when made in words, wherever it stands in the solution”.
- **note** · Scoring, `band-widths` · „Fehlt diese Lage oder passt sie nicht zu den eigenen Werten“ · “If this position is missing or does not fit the learner's own values” · A “missing position” is awkward English; propose “If the statement of where this peak lies is missing or does not fit the learner's own values”.
- **note** · Card 2, back · „Gemeint ist der Gipfel je Hertz.“ · “This means the peak per hertz.” · It can sound like “this implies”; propose “Here, “peak” means the peak per hertz.”
- **note** · Goal 1 (peak) and goal 4 (law and displacement laws) · „durch Einsetzen“, „Setze … ein“ · “by inserting numbers”, “Insert different values of $x$”, “Insert $f=c/\lambda$”, “by inserting values” · “Insert” is a Germanism here; propose “by trying numbers”, “Try different values of $x$”, “Substitute $f=c/\lambda$” and “by trying values”.
- **note** · Goal 2, lamp example · „Hat sie nur einen Gipfel, liegt er also irgendwo zwischen $140$ und $220\,\mathrm{THz}$.“ · “If it has only one peak, the peak lies somewhere between $140$ and $220\,\mathrm{THz}$.” · The “also” that marks the conclusion is missing; propose “If it has only one peak, that peak therefore lies somewhere between …”.
- **note** · Closing task 1 b · „höchstens um $10\,\%$ falsch sein“ · “should be wrong by at most $10\,\%$” · The usual English for a numerical error is “off”; propose “should be off by at most $10\,\%$”.

English edition: equivalent
