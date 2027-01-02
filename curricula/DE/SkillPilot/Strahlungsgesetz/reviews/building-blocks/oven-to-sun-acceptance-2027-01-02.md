# Acceptance with the new idea comic · Vom Ofen zur Sonne

| | |
|---|---|
| Block | Vom Ofen zur Sonne (`1ed5d1dd-5274-54ca-b7a3-6359c035192f`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:c22a0c96ffb8ba47b0ef34bd9cd6673078abf61b6a4e62ebfd5851440a7ec0c4` |
| comicsSha256 | `sha256:5c1a30ece315f8b7cb6950ee74b14cba78b4c217a96f09225c3187a9bb1159ca` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | approved |
| Occasion | An idea comic was added to the goal “Obtain the Planck curve for one temperature from another by scaling” (pull request #775: `p3-01-skalierung-und-sonnentemperatur`) and corrected before this reading. |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call got the current packets A and B in both languages, the prior knowledge, the new comic as a picture in both languages, its other texts and its package entry, the exact facts on what the coach gets, the [reading of the path with the comic](oven-to-sun-path-2027-01-02.md), the [level reading](oven-to-sun-level.md) and the [approval of 31 December 2026](oven-to-sun-acceptance.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `oven-to-sun-path-2027-01-02.md` `sha256:04a64ad36821527b225a066b5cb117aef64f919a3992cdd53ead9df628ffc790`, `oven-to-sun-level.md` `sha256:17ce0130f970ee41e35481629ea48e3d2777d2dcd14f899fe3f53b33fefdf776`, `oven-to-sun-acceptance.md` `sha256:15616418c03c9ef47ae6e0c878e997e5a614a841886deeaa1cc0346ebf83ffd6` |

The reader’s answer follows unedited.

## Answer

## 1. One idea

Yes. The comic serves the idea of goal 1: stretch frequency and temperature together, and one Planck curve gives every other. The goals for the peak thermometer, effective temperature and wavelength appear only as asides, so the block still teaches one idea, reading temperature from light.

My recomputation, with the course constants:

| Quantity | My value | Page or lesson |
|---|---|---|
| Peak at 1000 K and 2000 K | 58.8 and 117.6 THz | same |
| u_f(50 THz, 1000 K) | 7.69 µJ/(m³ THz) | 7.7 |
| Total energy at 1000 K, 4σT⁴/c | 756 µJ/m³ | 757 |
| Factors for a = 2 (height, area) | 8, 16 | same; 12.1 mJ/m³ |
| a = 3: frequency, height, new peak | 150 THz, about 208, 176.4 THz | same |
| a = 3: total energy | ×81, 61.3 mJ/m³ | same |
| Sun from 325 THz | 5.53·10³ K | about 5500 K |
| Lesson example, 1.4³·7.9 | 21.7 | same |

In both graphs of panel 3 the peaks stand at 1 : 2 in frequency and about 1 : 8 in height. The right-hand tails fit Planck's law to reading accuracy.

## 2. Today's reading of the path

There were no blocking findings. All three fix findings are settled in what I see:

- **The 27-fold height:** both answers now compare the new curve at 150 THz with the old one at 50 THz.
- **Black-body condition:** box 2 and the core idea name it in both editions.
- **"Modelldaten" / "Model Data":** gone from panel 4 and from Pilot's question.

None of the open notes is more than a note. The closest case is the Sun's 5500 K without "approximately a black body". The page says "rund" or "roughly", and the Sun is approximately black, so the statement is not false.

## 3. The closing task

| Item | Result |
|---|---|
| 1a | 3.49·10³ K; distance scales all heights equally |
| 1b | x = 2.539 and 3.104; drops of 1.30 % and 1.16 %; heights to about 0.58 % |
| 1c | 875 (868 with 3500 K) |
| 2a, b | 47.2 and 88.2 µJ/(m³ nm); 691 and 733 µJ/m³ |
| 2c | peak at a higher frequency |
| 3 | n = 2, height ×32; reading too high by the same percentage at every T |
| 4 | 2.48·10²⁶ W; 5.18·10³ K |

The comic, its question and its answer give no learner a core step by changing numbers only:

| Performance | Overlap with the comic | What the core step still asks |
|---|---|---|
| Scaling | Same x, height a³, area a⁴, including 8 and 16 for a = 2 | Add the factor fⁿ, combine it with the doubled width, and find n backward from 64 |
| Peak thermometer | One temperature from one peak (worth 0.5 P in the task) | Turn a 10 % temperature error into a peak range, evaluate Planck's law at its ends, and allow for two opposite errors |
| Effective temperature | σT⁴ and the bare number 5772 K | Add the powers of two areas, get T_eff from the total, and say why T is not averaged |
| Wavelength | Δf ≈ (c/λ²)Δλ | Convert two densities with a reason, find the energies in 1 % bands, and explain the peak with their widths |

The comic's 8 and 16 are already in goal 1, so it adds no shortcut for the dust item.

## 4. Level and conversations

The level reading still holds. The task is unchanged, and the comic practises only plain Planck scaling, so item 3a is no nearer to a worked example than before.

Both conversations still describe the default way, because the coach then gets nothing of the comic. With the optional package, the coach gets the title, link and one sentence for goal 1. No recorded conversation shows that case. The sentence restates goal 1 and mentions the Sun's temperature, and I see nothing in it that would change the path or touch the closing task.

I have not seen the conversations themselves, only the approval's account of them.

## 5. Both editions

They mean the same. The English edition adds a subtitle and graph headings, labels the axes "Height", and marks THz values where the German marks f and 2f. Questions, answers, formulas and the black-body condition agree. Both fit their lesson's symbols, values and terms.

## Remarks

- **note** · both, panel 1 · "verrät sofort rund 5500 Kelvin!" / "pointing straight to roughly 5500 kelvins!" omits that the Sun is only approximately a black body and that its flat peak fixes T only roughly · the value is hedged and goal 2 supplies both points.
- **note** · both, panel 1 · "(effektiv 5772 K)" / "(effective 5772 K)" is unexplained and could be read as a more exact value of the same quantity · goal 3 separates the two.
- **note** · both, panel 1 drawings · the two peaks sit at the same place and height although Pilot says "weiter rechts" / "farther right" · these are schematic sketches on separate axes with their own numbers.
- **note** · German, panel 3 box 2 · "(P/A: schwarzer Körper · 2000 K: × 16)" leaves out "compared with 1000 K", and the dot looks like multiplication · the graph beside it gives the comparison.
- **note** · both, panel 3 box 2 · "Gesamtfläche = Breite (× a) · Höhe (× a³)" / "Total area = width (× a) · height (× a³)" reads as if the area were width times height · the bracketed factors show that growth is meant.
- **note** · English, panel 3 bubble · "proving the fourth-power temperature law" follows the single case a = 2 · box 2 gives the general a⁴.
- **note** · both, core idea · "den Gipfel auf ein eigenes Gesetz" / "shifts the per-nanometer peak to λ_max T ≈ …" moves a peak to a law · wording only.
- **note** · both, package entry · "und die Sonnentemperatur" / "and the Sun's temperature" as a yield of scaling · it also needs the measured solar peak and the constant, which the page shows.
- **note** · German, panel 2 bubble · uneven line spacing at "T⁴-Gesetz der / Gesamtenergie aus einer" · tiny blemish.
- **note** · German, panel 3 graph · the small lettering is hard to read on the reduced page · it is legible at full resolution.

Verdict: approved
