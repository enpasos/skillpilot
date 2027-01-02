# Reading of the path with the new idea comic · Das Gesetz aus drei Faktoren

| | |
|---|---|
| Block | Das Gesetz aus drei Faktoren (`56366ec8-72b0-5eec-bc2f-272b2550aefb`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:f507c59bbd3ce1b92ef93bc5a054d6fc5b9f65fbb9eb5e920b2d55eb740b6f5f` |
| comicsSha256 | `sha256:7aa6a165225104eb71a1e37cfb405a1721d7fc33b508dfe4607ecf405c98fdce` |
| priorKnowledgeSha256 | `sha256:93686f229a629f86021ac74d04d2e3d89a51adfe5413544ebdb40a3a6bc0287b` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Derive Planck's radiation law from three factors” (pull request #772: `p2-05-plancksches-gesetz-und-grenzfaelle`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](the-law-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:d6c33a7accb691b0946b635700f3889603eb8162a070283e379337fd8f867087`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p2-drei-faktoren/`:

| Picture | SHA-256 |
|---|---|
| `p2-05-plancksches-gesetz-und-grenzfaelle.de.png` | `sha256:e09b22f56fd3d32e4c5b61de6f2b4687b5e81b9ccb1fa296b8dfa01361e7bbac` |
| `p2-05-plancksches-gesetz-und-grenzfaelle.en.png` | `sha256:ca838d74a002fc0152f51081850def2d57164192fb9afd9f190d9e9e33952153` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot's question

Equal widths and doubled frequency give 4 × the modes and 2 × the photon energy, so g·hf grows by **8**. With n̄ = q/(1−q), n̄₁ = **1/19** and n̄₂ = **1/399**, so n̄₂/n̄₁ = 19/399 = 1/21. The band energy ratio is **8/21 ≈ 0.38**, so Band 2 holds less.

The curve has one peak and rises up to it. If 2f₁ were at or below the peak, Band 2 would hold more than Band 1. So 2f₁ is **right of the peak**.

The answer on the page agrees. Band 1 is itself already beyond the peak (x₁ = ln 20 = 3.00 > 2.82). Neither the question nor the answer says otherwise.

## 2. What you recomputed

Both editions unless marked.

| Place | What stands there | My value | Verdict |
|:--|:--|:--|:--|
| P1 law, both forms | 8πf²/c³ · hf · n̄ = (8πh/c³)·f³/(eˣ−1) | same | correct |
| P1 brackets and arrows | three factors labelled | each on its term | correct |
| P1 f³ | two powers from modes, one from hf | same | correct |
| P1 check | 7.9 µJ/(m³·THz); 79 µJ/m³ per 10 THz | g = 2816, x = 2.64, n̄ = 0.0769, u = 7.89 | correct |
| P1 EN factor list | g, E_Ph, n̄, x | same | correct |
| P3 peak | 58.8 THz | x = 2.821, f = 58.8 THz | correct |
| P3 curve | 0–200 THz, starts at (0,0) | u/u_peak at 50, 100, 150, 200 THz: 0.97, 0.65, 0.20, 0.04; drawing agrees | correct |
| P3 dashed line, point, arrows | peak; low end; falling tail | as labelled | correct |
| P3 Rayleigh-Jeans | eˣ−1 ≈ x, u ∝ f² | same | correct |
| P3 Wien formula | (8πhf³/c³)e^(−hf/k_BT) | same | correct |
| P3 Wien remark | DE "Exponent schlägt f³"; EN "exponential beats f³" | the exponential beats f³ | **DE wrong** |
| P3 table | 1; 2.67; 4.27; 2.01 | 1; 8/3; 64/15; 512/255 | correct |
| P3 "15 of 16 empty" | at 4f₀ | 1−q = 15/16 | correct |
| P3 Pilot | factor-eight criterion | 8·n̄(2f)/n̄(f) > 1 | correct |
| P3 EN bullet | ×8 wins "up to the peak" | changes at eˣ = 7, not at the peak | **wrong** |
| P4 data | q₁ = 1/20, q₂ = 1/400 | q₂ = q₁² | correct |
| Answer | 8; 1/19; 1/399; 1/21; 0.38 | same | correct |
| Core idea | 757 µJ/m³ at 1000 K | 756.6 | correct |
| Sheet | factors; eˣ ≈ 1+x for \|x\| ≪ 1 | same | correct |

## 3. The comic and the lesson

The symbols u_f, g, n̄, q and x match the lessons. The tangent approximation, x, q and the classical law are prior knowledge. The 58.8 THz peak is known too.

The Wien limit (under that name), the doubling table, the 757 µJ/m³ and the explanation of the peak belong to goal 2, so the comic previews them at goal 1. Each is shown with enough formula to be followed.

Goal 1 asks for the assumption behind each part. The comic hardly does this: it names shell geometry and, in English, standing waves. It does not name two polarisations, light quanta, or the Boltzmann factor with any number of photons.

The faults against physics are the two marked in section 2.

## 4. Both editions

The law, table values, curve, data and answer agree. The differences are:

- **Wien remark:** "Exponent" in German, "exponential" in English.
- **Panel 3 bullet:** German repeats "15 of 16 empty". English has that in the table and adds the "up to the peak" claim.
- **Panel 1:** English has a subtitle, a cube drawing and a factor list defining x. German has an f³ paragraph.
- **Panel 4:** the order of the two bubbles is reversed.
- **Texts:** only the English Panel 4 summary gives "8×". Only the German coach entry says "ohne Integrale".

## 5. The closing task

- **1a:** 12π means a third polarisation. +1 means at most one photon.
- **1b:** r = Lf/c, full shell, two polarisations, so g = 8πf²/c³. n̄ = q(1+n̄). Multiply by hf.
- **1c:** (2/v)·hf/(eˣ−1). It has no peak and falls from 2k_BT/v.
- **1d:** n = g/(eˣ−1). The limits are 8πk_BT f/(hc³) and g·e^(−x). The peak lies below the energy peak (x = 1.59 against 2.82).
- **2a:** 40 THz, n̄ = 0.27, x = 1.55, T ≈ 1240 K.
- **2b:** 8/(eˣ+1) = 1.25, x = 1.69, T ≈ 1140 K, E ≈ 9·10⁻⁶ J/m³.
- **2c:** the ratio tends to 4, so it hardly depends on T.
- **3a:** about 950 K.
- **3b:** x > 6.91. Here x = 14.4, so it may be used.

No indispensable performance is handed over.

- **Derivation:** the comic states the law and factors. It gives no travelling-wave count, no derivation of n̄, no diagnosis of the errors and no cable.
- **Limits:** it treats the energy curve. The task needs the photon curve, the comparison of the two peak positions, and the error estimates.
- **Band readings:** the comic only calculates forward.
- **Ratio thermometer:** this is the closest overlap. Panel 4 sets up the same 4 · 2 · n̄-ratio between f and 2f. The goal 2 table already practises this. The comic never solves the ratio for x or T, which is the core step.

## 6. The path

The block can still be walked from the prior knowledge to the closing task. The comic is optional and Pilot's question is solvable at this place. It helps connect the three factors to the peak, though it leans toward goal 2. The faults below could leave wrong ideas but block nothing.

## Findings

- **fix** · German, panel 3, Wien label · "(Exponent schlägt f³)" · The exponent is only linear in f. The exponential factor e^(−hf/k_BT) beats f³, so it should read "Exponentialfunktion schlägt f³".
- **fix** · English, panel 3, bullet below table · "(→ ×8) beats occupation decay up to the peak — then e^−x wins!" · A doubling stops gaining where u(2f) = u(f), at x = ln 7 = 1.95 (about 41 THz), not at the peak (x = 2.82). In the table, the step from 4f₀ (x = 2.77, still below the peak) already loses. Pilot's factor-eight criterion is the correct statement.
- **fix** · German, panel 1 book and panel 2 notebook · Flat white patches with ragged, stair-stepped edges and lost outlines, biting into the drawing around the hands; visible at normal size · Restore the pages and hands. The sheet in English panel 4 has the same, smaller flaw.
- **note** · both, panel 4 against the text of Pilot's question and the answer · The picture's item 1 asks for n̄ and the energy comparison, item 2 for "left or right". The answer is numbered after the differently split text version. · Align them.
- **note** · both, Pilot's question text and panel 4 summary · "why must Band 2 … already lie to the right" / "Lage … rechts vom Gipfel" · This gives away what the picture asks.
- **note** · both, panel 1 bubble · "keine Eigenschaft der Ofenwand bleibt übrig" / "zero trace of the oven's walls" · The wall temperature T remains. The lesson's "construction of the oven" is more exact.
- **note** · both, comic as a whole · It previews goal 2 and barely names goal 1's assumptions.
- **note** · both, panel 3 table title · "Modelldaten" / "Model Data" · These values are computed from the law, not made up.
- **note** · German, panel 3 table header · "Photon" · "Energie je Photon" would be clear.
- **note** · English, panel 1 cube · Unexplained curved arrows beside "standing waves" could suggest circulating waves.
- **note** · English, panel 4 · Lena announces the method above Pilot's hint. Pilot's pasted box also covers part of the board and of Lena.
- **note** · texts · "8×" appears only in the English summary, "ohne Integrale" only in the German coach entry.

English edition: not equivalent
Verdict: not confirmed

## What was done after call 1

- **German panel 3, “Exponent schlägt f³”:** now “e-Funktion schlägt f³”.
- **English panel 3, line below the table:** now “wins until the occupation falls more than eightfold!”.
- **Damaged books and paper:** the open book in German panel 1, the open books in panel 2 of both editions and the sheet in English panel 4 are redrawn with clean edges and complete fingers.
- Notes acted on: Pilot's question and its answer are now split like the board in panel 4 (1: occupations and energy, 2: left or right of the peak), and neither the question nor the description of panel 4 gives away the side; the robot's bubble in panel 1 now says that of the oven's walls only the temperature remains; the tail of that bubble stops before the face in the German edition.
- The other notes were left as they are. The table starts from a chosen q = 1/2, which is what “Modelldaten” / “Model Data” refers to.

## Call 2 · after the corrections

## 1. The findings

| Earlier finding | State | What I see now |
|:--|:--|:--|
| **fix**: German panel 3, "Exponent schlägt f³" | settled | It reads "(e-Funktion schlägt f³)", which is correct and matches "exponential beats f³". |
| **fix**: English panel 3, line below the table | settled | "×8 wins until the occupation falls more than eightfold" is correct per octave. The step 1/3 → 1/15 (factor 5) still gains. The step 1/15 → 1/255 (factor 17) loses. |
| **fix**: damaged books and paper | settled | The books in German panels 1 and 2 and English panel 2, and the sheet in English panel 4, have clean edges. I see no broken fingers. |
| note: split of Pilot's question and answer | settled | Both now have 1) occupations and energy and 2) side of the peak, like the board. 1/19, 1/399, the ratio 1/21 and 8/21 ≈ 0.38 are right. The argument for "right" is valid. |
| note: question and description gave away the side | settled | Neither gives it away now. |
| note: "no property of the oven's walls" | settled | "Only the temperature remains" is correct in both editions and fits the lesson. |
| note: bubble tail at Pilot's face (German) | settled | The tail ends clear of the face. The bubble itself still overlaps the side of his head (note). |

I found no new error brought in by the corrections.

## 2. The whole page once more

**Numbers**
- At 55 THz and 1000 K: g = 2.82·10³, x = 2.64 and n̄ = 0.0769 give 7.9 µJ/(m³·THz), so 79 µJ/m³ in 10 THz.
- The peak is at x = 2.821, which is 58.8 THz.
- The table values 1, 8/3, 64/15 and 512/255 are right.
- 4f₀ has x = 2.77, so "peak zone" is fair, and 1 − q = 15/16 of the modes are empty.
- q₂ = q₁² = 1/400.
- The total energy at 1000 K is 757 µJ/m³.

**Drawings**
- The dashed line sits at about 59 THz on the axis.
- The curve starts at zero, rises quadratically and has one peak. Its height at 200 THz is about 4 % of the peak, as it should be.
- The arrows for Rayleigh-Jeans and Wien point to the correct ends.
- All brackets and arrows under the law label the right factor.
- The cube is schematic.

**Comic and lesson**
The law, the factors, both limits and the factor-eight criterion agree with goals 1 and 2. Panel 3 previews goal 2, with enough formula to be followed.

**Editions**
The physics, data, question and answer are the same. The layout differs: English has a subtitle, a cube and a product-form table. The two bubbles in panel 4 also come in a different order. This changes the flow of the dialogue but not what is claimed or asked.

## 3. The path and the closing task

The block can still be walked. The comic is optional, and Pilot's question can be solved with what is available at goal 1.

The closing task still proves what it should:
- **1a, 1b:** The comic shows the correct law. The lesson does too. It gives no travelling-wave count, no derivation of n̄ and no diagnosis of the two errors.
- **1c:** There is no cable or one-dimensional count.
- **1d:** The comic treats the energy curve only. It gives neither the photon-number limits nor the comparison of the two peaks.
- **2a:** Nothing leads backward from energy and photon number to f and T.
- **2b, 2c:** This is the closest overlap, since the comic compares bands at f and 2f. It only calculates forward from a given q. Setting up 8/(eˣ+1) = 1.25, solving it for x and T, and finding the band energy remain the learner's work.
- **3a, 3b:** The comic names the two approximations but gives no error estimate.

No indispensable performance is handed over.

## Findings

- **note** · English, panel 4 · Lena's "I'll combine the f³ doubling factor …" stands above Pilot's "Weigh the growth factor …", so her reply reads before his hint · Put the hint first, as in German.
- **note** · English, panel 4 · Pilot's flat bubble box covers the lower right corner of the board and part of Lena; no text is hidden · Move it clear.
- **note** · German, panel 1 · Pilot's bubble overlaps the right side of his head · Shift the bubble slightly.
- **note** · German, panel 3 bubble · "um weniger als Faktor acht" · "um weniger als den Faktor acht".
- **note** · German, panel 3 table header · "Photon" · "Energie je Photon" is clearer.
- **note** · English, panel 1 cube · Unexplained curved arrows beside "standing waves", and "hf" written on a face, could suggest circulating waves or one quantum for the whole box · Drop them or explain them.
- **note** · both, stumbling block · German "die meisten Moden", English "almost every mode"; both are true just below the peak · Align to "most modes".
- **note** · both, panel 3 description · "(q = ½)" holds only for the first band · "starting at q = ½".
- **note** · texts, package entry · "ohne Integrale" appears only in German · Align.
- **note** · both, comic as a whole · It leans toward goal 2 and says little about goal 1's assumptions (two polarizations, Boltzmann factor for any number of photons).

English edition: equivalent
Verdict: confirmed
