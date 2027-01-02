# Reading of the path with the new idea comic · Vom Sonnenlicht zum Sehen

| | |
|---|---|
| Block | Vom Sonnenlicht zum Sehen (`51af4a3c-d316-544b-83f1-978852219c41`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:6a10108762ffb7a59c72f48a3435ab8cb2f736537478609d59a8f0f6d4ff345a` |
| comicsSha256 | `sha256:6ddb29a32729cb93f45efb90bfad0d23956fa633484cee9a10e4355bc1d80976` |
| priorKnowledgeSha256 | `sha256:49756ff335d1a96ac78f1587016facba1afd108f1a4a5d7ff6a9bb6f8c9b2bd7` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Explain why we see only part of sunlight” (pull request #775: `p3-03-vom-sonnenlicht-zum-sehen`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](sunlight-to-sight-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:0fe9df2658541b277103df0a21e9da59bb8f5e5592b8778302d8505c88f18701`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p3-sonne-einstein-sehen/`:

| Picture | SHA-256 |
|---|---|
| `p3-03-vom-sonnenlicht-zum-sehen.de.png` | `sha256:4d5aa80f7ccc6093c4d725dc4022f4503d6bd9057d239e39427c679fb375a9c2` |
| `p3-03-vom-sonnenlicht-zum-sehen.en.png` | `sha256:a4b59d727e50b53576d2875cd5f4b65f3ea716e95a47f43d9a6fde4689e9b8b1` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot’s question

1. $E_{\mathrm{Ph}}=hc/\lambda$ gives $3.61\cdot10^{-19}$ J at 550 nm and $1.81\cdot10^{-19}$ J at 1100 nm. At 20 W/m² this is $5.5\cdot10^{19}$ and $1.11\cdot10^{20}$ photons per second and square meter. Band 2 delivers twice as many.
2. In the model, $1.81\cdot10^{-19}\,\mathrm J<2.8\cdot10^{-19}$ J, and the molecule cannot add up photons. Doubling the power only doubles the number of photons that are too weak. Air is not the reason, because the 20 W/m² are already measured at the ground.

The page’s answer agrees. Its extra argument about a “window around 1100 nm” is unnecessary and doubtful (see Findings).

## 2. What you recomputed

| Place (both editions unless stated) | Stands | My value | Verdict |
|---|---|---|---|
| Panel 1 | ≈5800 K; Na 589.0/589.6 nm, cooler gas | as in lesson | ok |
| Panel 1, core | 81 % | 430/530 = 81.1 % | ok |
| Panel 1, core | 43 %; 52 % above 700 nm | 430/1000; rest 5 % UV | ok, condition missing |
| Panel 1, core | 98 %, 1000–1100 nm | 0.65/0.66 = 98.5 % | ok |
| Panel 1, core | 1000 W/m²; 74 % of 1348 | 74.2 % | ok only for the lesson’s clear day |
| German panel 2, box, core | 500 nm per nm | $2.90\cdot10^{-3}/5800$ = 500 nm | ok |
| Box, core | 341 THz, 880 nm per Hz | 341 THz; 880 nm | ok |
| German graph | blue and red curves, colored band, λ axis | taking the vertical axis as λ = 0 and blue peak as 500 nm, red peak is near 880 and band near 400–700 | ok as a sketch; two quantities share an unlabeled axis |
| Panel 3 UV | >5.0·10⁻¹⁹ J; 53 % | 4.97 to 6.31·10⁻¹⁹ J; 53.1 % | ok |
| Panel 3 visible | 5.0 to 2.8·10⁻¹⁹ J | 4.97 to 2.84 | ok |
| Panel 3 IR | 2.0·10⁻¹⁹ J at 1000 nm | 1.99 | ok |
| Panel 4 | 3.6; 1.8; 2.8 (model data) | 3.61; 1.81 | ok |
| Answer | 5.6·10¹⁹, 1.1·10²⁰, factor 2; 20 W = 20 J/s | 5.5 (5.6 with rounded energies), 1.11, 2 | ok |
| English bubble | $I=\Phi\,E_{\mathrm{Ph}}$ | (s⁻¹m⁻²)·J = W/m² | ok for one wavelength |
| Alt text | pigments require photons above 2.8·10⁻¹⁹ J | that is just the energy at 700 nm | not a real threshold |
| Panel 4, answer | window at 1100 nm | upper edge of the 98 % strip | see Findings |
| Panel 1 drawings | short violet ray stops in the air, others reach the ground; leader lines | match labels | ok |
| Eye drawings | UV stops at the front; visible (and English IR) reaches the back | match text | ok |
| Molecule drawings | shape change; vibration or heat | schematic | notes below |

## 3. The comic and the lesson

The core physics is the lesson’s: one photon must suffice, no saving up, human cornea and lens absorb near UV, the peak depends on the axis, variation and selection. $E_{\mathrm{Ph}}$ is used as before.

New and not needed are “Fraunhofer-Linien”, “Globalstrahlung”, irradiance, UV-C, “ocular media” and the symbols $I$ and $\Phi$. Conflicts arise where conditions are dropped (clear day, “human”) and where a sharp threshold is stated although the lesson says there is no sharp limit.

## 4. Both editions

They are not the same. The English page lacks the spectrum graph, the words “per nanometer”, any statement that photons cannot be saved up, and the explicit “why not the air?” question. It also has no subtitle, its robot’s panel 3 bubble omits evolution, and it adds a formula.

Of the short texts, only the German one-sentence summary and alt text omit “human”. The coach entries agree.

## 5. The closing task

- **1a:** CO₂ blocks the sand’s light. The light comes from high air that radiates itself and is colder.
- **1b:** The sand emits $1.33\cdot10^{-11}$, of which $5.97\cdot10^{-12}$ gets through. The layer gives $1.03\cdot10^{-12}$; dividing by 0.55 gives $1.87\cdot10^{-12}$, so T ≈ 225 K (fluxes in W m⁻² Hz⁻¹).
- **1c:** $(1.94-0.39)\cdot10^{-11}\cdot4\cdot10^{12}$ = 62 W/m².
- **1d:** More, because the emitting air is warmer than the ground.
- **2:** 223/332 = 67 % of the power; 299 150/467 600 = 64 % of the photons. Water vapor; more humidity lowers the share.
- **3a:** $1.99\cdot10^{-20}$ J is 1/14 of a red photon, and photons do not add up. UV is absorbed by cornea and lens.
- **3b:** Heating adds up many photons.
- **3c:** UV photons have more energy, so the claim does not follow. Reindeer eye media transmit more UV.

**No handover of an indispensable performance.**
- The comic says nothing on CO₂, thermal emission of our air, or finding a layer temperature.
- Pilot’s question practices “same power, longer wavelength, more photons”. Task 2b still needs strip areas, two weighted sums and the link to where the losses are.
- For task 3, the photon argument and UV absorption are already in the lesson. The comic adds that bee eyes transmit UV, which is a hint for 3c. The pit organ, which that core step also requires, is not treated.

## 6. The path

The block can still be walked from the prior knowledge to the closing task, and the comic is optional. It helps with the photon-number idea. In places it can mislead (threshold, missing conditions), and the English page leaves out part of the central argument.

## Findings

- **fix** · English, whole page · No panel says that photons cannot be saved up; German has “kein Ansparen mehrerer Photonen!” and asks whether the molecule can add “Teilbeträge” · State it in panel 3.
- **fix** · English, panel 2 · “why doesn’t the Sun’s 500 nm peak explain what we see?”, and “per nanometer” appears nowhere on the page · The peak is at 500 nm only per nanometer, as the German panel shows.
- **fix** · English, panel 4, question 2 · “at double power, given high air transparency?” · Ask why air is not the reason, as the German board, English text and answer do.
- **fix** · Both, panel 4 texts and answer (German board too) · “Atmosphärenfenster um 1100 nm” / “1100 nm atmospheric window transmits sunlight almost unimpeded” · The course’s 98 % is for 1000–1100 nm. From my knowledge of the solar spectrum (not derivable from the course data), a strong water vapor band begins at about 1100 nm. Use, for example, 525 and 1050 nm, which keeps factor 2.
- **fix** · Both, panel 1 · “Erdboden: 1000 W/m²” / “Ground Level: 1000 W/m²” with 43, 52, 81 and 98 % · These hold for a clear day with the lesson’s Sun height and surface orientation; at least “clear day” is needed.
- **fix** · Both, alt text and one-sentence summary · “require single photons above roughly 2.8 times 10 to the minus 19 joules”; “enough energy (400..700 nm)” · There is no sharp limit, 2.8 is a model threshold in panel 4, and UV photons also have enough energy.
- **fix** · German, one-sentence summary and alt text · “Hornhaut und Linse nahes UV schlucken”; “Hornhaut und Linse UV filtern” · Add “beim Menschen”, as the English does.
- **note** · Both, panel 1, English especially · “entirely invisible” / “unsichtbar” · The lesson says “next to nothing” above 700 nm.
- **note** · Both, panel 3 bubble · “not total irradiance” / “statt bloßer Gesamtleistung” · For photons that can act, the amount of light still matters.
- **note** · German, panel 3 bubble · “bevorzugte genau dieses wirksame Lichtfenster” · The available light only sets limits.
- **note** · German, panel 4 bubble · “Einzelphoton-Schwelle gegenüber dem offenen Atmosphärenfenster” is hard to understand · Check the threshold; the window is open.
- **note** · German, panel 3 drawings · The IR molecule (three red atoms) differs from the visible-light one (two red, one white); the dotted outgoing arrow looks like re-emitted light · Use the same molecule and show heat.
- **note** · English, panel 3 · The pigment “molecule” is a large blob in front of the retina · It sits in photoreceptors in the retina.
- **note** · English, panel 3 · “Blocked by human cornea and lens” · “Almost all”.
- **note** · Both · New terms and symbols listed in section 3 · Use the lesson’s wording.
- **note** · Both · “Bienenaugen lassen es durch” / “transmitted in bees” goes beyond the lesson toward 3c · Could be dropped.

English edition: not equivalent

Verdict: not confirmed

## What was done after call 1

- **English page, photons cannot be saved up:** the text under the right eye in panel 3 now says so.
- **English panel 2, 500 nm peak:** the bubble now says “(per nanometer)”.
- **English panel 4, question 2:** now “Why does Band 2 fail even at double irradiance — and why is the air NOT the reason?”, as on the German board.
- **Window at 1100 nm, both editions:** the claim is gone. Band 2 is now called “infrared, 1100 nm”, and the answer gives as the reason that the 20 W/m² have already arrived at the ground. The two wavelengths stay, because the closing question only needs the factor 2 and the energy of one photon.
- **1000 W/m² at the ground, both editions:** panel 1 now says “clear day” / “klarer Tag”.
- **Sharp limit in the alternative text and the summary, both editions:** both now ask for one single photon with enough energy, without a limit in joules or a range of wavelengths.
- **Cornea and lens, German:** the summary and the alternative text now say “beim Menschen”.
- Notes acted on: Amina's German bubble in panel 4 now says that she compares the number of photons per watt and then checks whether a single photon reaches the threshold; the ragged outline of the robot in German panel 4 is smooth.
- The other notes were left as they are. The molecules are schematic. Bees are a contrast in one short clause.

## Call 2 · after the corrections

## 1. The findings

All seven findings were labelled fix; none was blocking.

| Earlier finding or note | What I see now | Status |
|---|---|---|
| English: saving up not mentioned | Panel 3: "which can't pool photon energies" | settled |
| English panel 2: 500 nm peak | "(per nanometer)" added | settled |
| English question 2: air | "why is the air NOT the reason?" | settled |
| Window at 1100 nm | Claim gone from both boards, the panel texts and the answers. The 98 % stays with 1000–1100 nm. The new reason (the 20 W/m² are given at the ground) is correct. | settled |
| 1000 W/m² without condition | "clear day" / "klarer Tag" | settled |
| Sharp limit in summary and alternative text | Both ask only for one photon with enough energy | settled |
| German: human cornea and lens | "beim Menschen" in both texts | settled |
| Note: German learner bubble, panel 4 | Photons per watt, then threshold. This is correct (about 2.8·10¹⁸ and 5.5·10¹⁸ per joule). There is a small letter gap in "einzelnes". | settled |
| Note: robot outline | Smooth | settled |

The corrections brought in no new error of substance.

## 2. The whole page once more

**Numbers.**
- Photon energies at 315, 400, 550, 700, 1000 and 1100 nm are 6.31, 4.97, 3.61, 2.84, 1.99 and 1.81·10⁻¹⁹ J.
- With the rounded values, 20 W/m² gives 5.6·10¹⁹ and 1.1·10²⁰ photons per second and square meter, a factor of 2.
- The shares are: 430/530 = 81 %, 430/1000 = 43 %, about 524/1000 = 52 % above 700 nm, 0.65/0.66 ≈ 98 %, 1000/1348 = 74 % and 45.4/85.5 = 53 %.
- The peaks are at 500 nm per nanometer and at 341 THz (880 nm) per hertz.

All agree with the page and the lesson.

**Drawings.**
- Panel 1: the short violet ray stops high up, and the long rays reach the ground, as labelled.
- German graph: if the vertical axis is taken as λ = 0 and the blue peak as 500 nm, the red peak falls near 880 nm and the colored band near 400–700 nm. The slower fall of the red curve is also right.
- Eyes: UV stops at the front, while visible light (and, in English, infrared) passes inward.
- Molecules and the pigment blob are plainly schematic, with small weaknesses listed below.

**Lesson.** The comic's argument is the lesson's: one photon must suffice, no saving up, human cornea and lens absorb near-UV, the peak depends on the axis, and variation and selection explain the fit. Some short phrases are more absolute than the lesson; I rate them as notes.

**Editions.** The German page has a subtitle and a graph that the English page lacks. The English page adds I = Φ·E_Ph, which is correct for one wavelength. The per-hertz argument, saving up and the air question are now on both pages. The summaries say "Rund die Hälfte" and "Over half"; both fit 52 %.

## 3. The path and the closing task

The block can still be walked from the prior knowledge to the closing task. The comic is optional and needs nothing new to be followed on its main line.

The task still proves what it should:
- **Task 1:** the comic gives nothing on the CO₂ gap, the temperature of the ozone layer or the missing power. "Cooler gas" for the sodium lines is already in the lesson.
- **Task 2:** Pilot's question practices that a watt at longer wavelength holds more photons. It does not show strip areas, weighted sums or where the band loses light.
- **Task 3:** the photon argument and the absorption of UV are already in the lesson and cards. "Bees" is a small hint for the reindeer, which the lesson's "Bees see such light" already largely gives. The summing of many photons in the pit organ is not explained. "Tissue can lose absorbed energy as heat" does not supply it.

No indispensable performance is handed over.

## Findings

No blocking or fix findings are open.

- **note** · English, panel 3 robot · "depends on single-photon quantum energy thresholds, not total irradiance" · Photon energy decides whether a photon can act; how well we see also depends on the amount of light.
- **note** · German, panel 3 robot · "bevorzugte genau dieses wirksame Lichtfenster" · "genau" is too strong, since selection favored suitable photoreceptors and the light only set limits.
- **note** · English, panel 1 bubble (also "can't activate" in panel 3) · "entirely invisible" · The lesson says "next to nothing" and "practically never".
- **note** · English, panel 3 and alternative text · "Blocked by human cornea and lens" · "Almost all" is blocked, as the German page says.
- **note** · English, text for panel 3 · "IR photons fall below threshold and cannot save up" · It is the molecule that cannot save up their energy.
- **note** · English, panel 4 learner bubble · "compare photon flux versus single-photon energy thresholds" · Compare the photon fluxes, then check one photon against the threshold.
- **note** · German, panel 4 learner bubble · visible gap in "einzel nes" · "einzelnes".
- **note** · Both, panel 3 middle eye · A glowing spot (German) or large blob (English) sits inside the eyeball, in front of the back wall · The pigment is in the photoreceptors of the retina.
- **note** · German, panel 3 right · The molecule differs from the middle one, and the dashed outgoing arrow can look like re-emitted light · Use the same molecule and show heat.
- **note** · German, panel 2 graph · Two different quantities share one unlabelled vertical axis · Say that the heights are scaled and not comparable.
- **note** · English, panel 1 · "52% invisible IR (> 700 nm)" is in very small type · It is the comic's main point and should be as large as the 43 % line.

English edition: equivalent

Verdict: confirmed
