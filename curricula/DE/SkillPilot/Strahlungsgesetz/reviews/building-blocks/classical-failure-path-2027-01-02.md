# Reading of the path with the new idea comic · Faktor 2 · Energie in Portionen

| | |
|---|---|
| Block | Faktor 2 · Energie in Portionen (`10c78a0f-202a-516f-8b29-8e2b5a4d5b90`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:076e96663baec2dd07b181e982a46e7fce45d4ce5351c9cffb4e6bae06800046` |
| comicsSha256 | `sha256:c7e560661a3b59492b402c22fcdb25eee90c31019c77a6e6858b4a6e1b8ebaad` |
| priorKnowledgeSha256 | `sha256:0139fd3d50e6a93f833d141823c8533aaf8b993f72ac1ca4044c1dbf32e31b2e` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Compare the energy steps of a mode with the thermal energy” (pull request #772: `p2-03-uv-katastrophe-und-energieportionen`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](classical-failure-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:c7e560661a3b59492b402c22fcdb25eee90c31019c77a6e6858b4a6e1b8ebaad`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p2-drei-faktoren/`:

| Picture | SHA-256 |
|---|---|
| `p2-03-uv-katastrophe-und-energieportionen.de.png` | `sha256:3e998ebd2eec2670a68c44aab5c7316c2c6742aa76b31b777741d605a6260360` |
| `p2-03-uv-katastrophe-und-energieportionen.en.png` | `sha256:5f0861751728f02a2a9ece2611b7efd4699a604010b5a4fdeb775a9b9896ed8b` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot's question

At 1000 K with the rounded mark of 20 THz:

1. x_A = 2/20 = 0.1, so Mode A is nearly classical. x_B = 80/20 = 4, so Mode B is largely frozen out.
2. Mode B has no state between 0 and hf_B = 4k_BT, so nothing can be stored in installments. It is not always empty: P(1)/P(0) = e⁻⁴ = 0.0183.

The answer on the page agrees.

## 2. What I recomputed

The values apply to both editions unless stated.

| Place | What stands there | My value | Verdict |
|---|---|---|---|
| Panel 1, classical curve | ∼f², leaves the frame near 40 THz at about 22 | u = 0.0129 f², about 21–22 at 41 THz | fits |
| Panel 1, blue curve | shape from 0 to 105 THz | 3.1 at 20, 6.8 at 40, 4.7 at 105 THz | fits |
| Panel 1, peak | 58.8 THz (7.9) | 58.8 THz, 7.94 µJ/(m³·THz) | correct, point well placed |
| Panel 1, 100 THz | 129 against 5.1 | 128.8 and 5.13 | correct; dashed arrow marks an off-scale value |
| Bubble 1, texts | each doubling ×8 (4 × 2) | 2² · 2 = 8 | correct |
| Core idea | 2·½k_BT, u_f, 1+8+64+… | same | correct |
| Panel 3, 1 THz | x ≈ 0.05, 20 steps, mean ≈ k_BT | 0.048; 20.8; 0.98 k_BT | correct |
| Panel 3, 20.8 THz | x = 1, levels and arrow | k_BT/h = 20.84 THz; levels at 0, 1, 2, 3 k_BT | correct |
| Panel 3, 62.5 THz | x = 3, e⁻³ ≈ 0.05 | 3.00; 0.0498; only levels 0 and 3k_BT | correct |
| Panel 3, first ladder | dense rungs | consistent with about 20 per k_BT, as far as I can resolve them | fits |
| Core idea | 208 THz, x = 10, e⁻¹⁰ ≈ 0.00005 | 9.98; 4.5·10⁻⁵ | correct |
| Panel 4, answer | 0.10; 4.0; 0.018, "nearly 2 %" | same (unrounded mark: 0.096; 3.84; 0.021) | correct as declared rounding |

Units and axis labels are correct in both languages.

## 3. The comic and the lesson

The comic uses only things available at this place: goals 1 to 3 of the block, the 1000 K spectrum, the density of modes and the Boltzmann factor. "Octave" is school vocabulary, but the lesson does not use it.

The conditions agree with the lesson: x compared with 1, no intermediate state, k_BT not an upper limit, one-photon state rare but possible. The symbols agree apart from E and E_Ph. I found no contradiction with the other lessons or the cards.

## 4. Both editions

Numbers, curves, ladders and conclusions match. The differences are small:

- The German subtitle adds "bei T = 1000 K".
- The English panel 3 adds a subheading and writes E_Ph.
- The English board shortens both questions.
- The German panel 2 uses a thought bubble, the English one a speech bubble.
- The coach entries phrase the role of x differently.

None of these changes what a learner has to understand or answer.

## 5. The closing task

**Short solution**

- **1a:** Electric and magnetic terms give k_BT. The shorter wavelength in glass lets more waves fit, so u_f = 8πf²k_BT/v³, which is 3.4 times the empty-oven value.
- **1b:** The energy up to F grows as F³. Half lies above about 790 THz, doubling F gives ×8, and the total diverges.
- **1c:** The room would glow brightly.
- **2:** x = 0.24 (lead) and 4.3 (diamond). The ratio is e^(−4.32) = 0.013. The matching temperature is about 17 K.
- **3a:** A single mode is almost always empty, but infinitely many equal mean energies diverge.
- **3b:** 8 · 2 · e⁻¹⁰ ≈ 0.0007, so the sum over ranges is finite.

**Does the comic hand over an indispensable performance?**

- **Classical law:** No. The comic gives k_BT per mode, as the lesson does, but not the change of the mode density in glass.
- **Classical disaster:** No. It states the factor 8 per doubling, as the lesson does. It gives neither F³ for the cumulative energy nor the half-energy frequency.
- **Judging a mode:** No. Pilot's question practises finding x and classifying. The core step also requires saying what happens on warming the diamond, which the comic does not do. The matching temperature is not practised.
- **Why high modes stay empty:** No. The comic explains why one mode is mostly empty. It has neither the divergence for equal portions nor the comparison of two bands.

## 6. The path

The block can still be walked from the prior knowledge to the closing task. The comic is optional and adds no prerequisite. Its ladders and the saving-up question support goal 3. The one defect I rate as **fix** is in the artwork and does not obstruct the path.

## Findings

- **fix** · English, page, panel 1 · The pasted chart box collides with Amina's face: its lower left corner runs through her profile, which is visible at normal size (strip 2) · The chart should stand clear of the figure.
- **note** · both, "In one sentence" · "Classically every mode would carry k_B T on average, making every frequency octave hold eight times as much" · The factor 8 also needs a mode density ∝ f² and the doubled width.
- **note** · both, title · "Why Ovens Don't Explode!" · The classical result is infinite energy and no possible equilibrium; the lesson predicts no explosion.
- **note** · both, panel 1 bubble · "selbst ein warmer Ofen" / "even a warm oven" · The lesson's stronger statement is "even a cold one".
- **note** · both, panel 1 chart · "Messung" / "Experiment" · The blue curve is calculated from Planck's law, which matches measurements.
- **note** · both, panels 3 and 4 · x = 1 at 20.8 THz and then at 20 THz · This is declared as rounding and model data, but may still make a learner pause.
- **note** · both, panel 4 bubbles · Pilot's hint and Amina's reply state the method before the learner can try · Leaving the method open would make a better check.
- **note** · both, panel texts · "verdoppelte Oktaven"; the panel 1 description mentions 4× height and 2× width, which the picture does not show · "Bereiche, die jeweils doppelt so weit reichen" is clearer.
- **note** · English, panel 4 board · "frozen out"; "save up partial k_B T amounts" · German has "weitgehend eingefroren" and saving the energy for a photon in installments of k_BT.
- **note** · German, coach entry · "auf der Energieskala x = hf / (k_B T)" · x is a dimensionless ratio; the English "compared against k_B T via x" is better.
- **note** · German, subtitle · "Portionen E = h · f bei T = 1000 K" · The portion does not depend on T; only the comparison does.

English edition: equivalent
Verdict: not confirmed

## What was done after call 1

- **English panel 1, chart box over Amina's face:** the left edge of the box was moved to the right. Face and hair are now clear of it, and the curves, numbers and labels are where they were.
- Note acted on: the German entry for the coach now says “über x = hf / (k_B T) mit k_B T verglichen” instead of “auf der Energieskala x”.
- Not a finding, but corrected as well: in panel 2 of both editions the pages of the open notebook were a white patch with ragged edges. They are redrawn.
- The other notes were left as they are. They concern wording, and nothing in them is wrong in the lesson's sense.

## Call 2 · after the corrections

## 1. The findings

| Earlier item | Status | What I see now |
|---|---|---|
| **fix** · English, panel 1: chart box ran through Amina's face | **settled** | The left edge of the box now stands just right of her nose, and face and hair are clear. Title, axis labels and tick numbers are complete, if close to the new edge. The curves still fit their numbers (section 2). |
| note, acted on · German coach entry "auf der Energieskala x" | **settled** | It now reads "über x = hf / (k_B T) mit k_B T verglichen". This is correct and matches the English "compared against k_B T via x". |

The redrawn notebook in panel 2 is clean in both editions. Pages, spine, hand and pencil or pen fit together. I see nothing new and wrong from either change.

## 2. The whole page once more

**Panel 1 chart, 1000 K, in µJ/(m³·THz)**

| Item | Recomputed | Drawing or label |
|---|---|---|
| Classical curve | 0.0129·f²; about 21.9 at 41 THz | arrow tip at about (41, 22): fits |
| Blue curve at 20, 40, 105 THz | 3.1; 6.8; 4.7 | fits |
| Peak | 7.94 at 58.8 THz | "58.8 THz (7.9)": correct |
| At 100 THz | classical 128.8; real 5.13 | "129", "5.1": correct |

**Panel 3**

- x is 0.048 at 1 THz, 1.00 at 20.8 THz and 3.00 at 62.5 THz.
- The rungs sit at the right heights against the k_BT lines. The dense ladder agrees with about 20 rungs per k_BT.
- At x = 0.048 the mean energy is 0.98 k_BT.
- e⁻³ = 0.050. In the text, x = 9.98 at 208 THz and e⁻¹⁰ = 4.5·10⁻⁵.

**Panel 4 and the answer**

- x_A = 0.10 and x_B = 4.0, with e⁻⁴ = 0.018.
- With the unrounded k_BT/h these are 0.096, 3.84 and 0.021. The rounding is declared.
- Both parts of the answer are right: there is no intermediate state, and the mode is not always empty.

**Comic and lesson:** The factor of eight, the two quadratic terms, the comparison of hf with k_BT, the impossibility of saving up and the absence of an upper limit all agree with the lesson. The speech bubbles, panel descriptions, core idea, coach entries and prerequisite line contain nothing I can show to be false.

**Editions:** Numbers, curves, ladders and conclusions match. The English board is shorter than the German one, the subheadings are placed differently, and panel 3 writes E_Ph where German writes E. The physics a learner takes away is the same.

## 3. The path and the closing task

The block can still be walked. The comic is optional and adds no prerequisite.

The closing task still proves what it should:

- **Classical law:** The comic repeats the lesson's k_BT per mode. It does not show how the mode density changes in glass.
- **Classical disaster:** It gives the factor of eight, as the lesson does. It gives neither the F³ growth, the half-energy frequency of about 794 THz, nor the bright room.
- **Judging a vibration:** Pilot's question practises finding x and classifying. It does not describe what happens on warming a crystal, which the core step requires, and it does not practise the matching temperature.
- **Why high modes stay empty:** It has neither the divergence for equal portions nor the comparison of two bands.

No indispensable performance is handed over.

## Findings

No blocking or fix findings. Open notes:

- **note** · both, "In one sentence" · "sodass jede weitere Frequenzverdopplung achtmal so viel Energie brächte" / "making every frequency octave hold eight times as much" · The factor also needs a mode density ∝ f² and the doubled width.
- **note** · both, title · "Warum kein Ofen explodiert!" / "Why Ovens Don't Explode!" · The classical result is infinite energy and no possible equilibrium, not a predicted explosion.
- **note** · both, panel 1 bubble · "selbst ein warmer Ofen" / "even a warm oven" · The lesson's sharper point is "even a cold one".
- **note** · both, panel 1 chart · "Messung" / "Experiment" · The blue curve is calculated from Planck's law, which matches measurements.
- **note** · both, core idea · "verdoppelte Oktaven" / "doubling octaves" · An octave is already a doubling, so "octaves" is enough.
- **note** · both, core idea, and English panel 3 · "ganzen Quanten", "whole quanta", "energy quantization" · The course says "Portionen" / "portions".
- **note** · English, panel 4 board · "which is frozen out?" and "save up partial k_B T amounts" · Better: "largely frozen out" and "save up the energy for a photon in installments of k_BT".
- **note** · English, core idea · "acts nearly classical" · "acts nearly classically".
- **note** · both, panel 4 bubbles · Pilot and Amina state the method before the learner has tried · An open method would make a better check.
- **note** · German, borders of panels 2 to 4 · some stretches are visibly thicker than the rest at full resolution · An even line; nothing is hidden.

English edition: equivalent
Verdict: confirmed
