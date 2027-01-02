# Reading of the path with the new idea comic · Zwei Zustände im Vergleich

| | |
|---|---|
| Block | Zwei Zustände im Vergleich (`aee28597-b45e-58d6-9a65-ecb0c91ea305`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:0f9e24a360826497a653e3bf281f0741605418ebffe10f724fa950112a53f205` |
| comicsSha256 | `sha256:4895141b2679e70bb8790e160b9484e3d4b66b424193e8cd5e09c62008ad98c5` |
| priorKnowledgeSha256 | `sha256:4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Add up states of equal energy correctly” (pull request #763: `p1-01-einzelzustand-und-energieniveau`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](two-states-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:3ba9398f90bc1535d02f1a75518441c70e46020deec6ad45ed21adc016baa26d`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p1-boltzmann-faktor/`:

| Picture | SHA-256 |
|---|---|
| `p1-01-einzelzustand-und-energieniveau.de.png` | `sha256:c5c4f654a4592e459112264f83f7097abdcaf1ec8ea7153965e2b117ca9a9ad7` |
| `p1-01-einzelzustand-und-energieniveau.en.png` | `sha256:4e01d32c9949910416befcdcc8711405e4903b1c2c2b23d2e0bef9108033bf2b` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot’s question

Each single upper state weighs 0.50 relative to a single lower state.

1. P(E₂)/P(E₁) = (6·0.50)/(2·1) = **1.5**.
2. Fraction in E₂ = 3/(2+3) = **60 %**.

The page's answer agrees, by both of its routes.

## 2. What you recomputed

| Place | What stands there | My value | Verdict |
|---|---|---|---|
| Panel 1, both | ΔE = 7.64·10⁻²³ J | h·115.3 GHz = 7.64·10⁻²³ J | correct |
| Panels 1, 3 | factor ≈ 0.57 at 10 K | ΔE/k_BT = 0.554; 0.575 | correct |
| Panels 1, 3, table | 3·0.57 ≈ 1.7; "nearly twice" | 1.72 | correct |
| Panel 3, table | factor ≈ 0.158 at 3 K | e^(−1.845) = 0.158 | correct |
| Panel 3, table | 3·0.158 ≈ 0.47 | 0.474 | correct |
| Panel 3 | 0.47/1.47 ≈ 32 % | 32.0 % (31.7 % with the next level) | correct |
| Formula, both | (g₂/g₁)·e^(−ΔE/k_BT) | same | correct |
| German table | level weight = g₂·factor | valid since g₁ = 1 | correct |
| English table | state counts 3/1, level ratios 1.7 and 0.47 | same | correct |
| German core idea | "Erst" at 3 K is the upper level rarer | it is rarer below ΔE/(k_B ln 3) = 5.0 K | **wrong** |
| Panel 4 and answer | 2, 6, 0.50; 1.5; 60 % | same | correct |
| Panel 4, Mia | weight levels "by g₁ and g₂" | taken literally: ratio 3, share 75 % | **incomplete** |
| German panel 1 drawing | two levels, arrow E₁→E₂, rotation arrows | matches labels | correct |
| English panel 1 drawing | 5 molecules on E₂, 3 on E₁ | 5/3 = 1.67 ≈ 1.7 | consistent |
| Panel 3 drawings | 3 upper boxes, 1 lower | counts correct; box sizes not to scale | see findings |
| English panel 3 icons | orientations of the three states | differ between 10 K and 3 K | **misleading** |
| Coach entry, sheet prerequisites | 10 K, 3 K, k_B = 1.38·10⁻²³ J/K | same | correct |

## 3. The comic and the lesson

The comic uses only what the learner knows here. Its example, numbers and formula are those of goal 3, and weights and normalising come from goal 2. Equilibrium is stated, and so is the two-level condition at 3 K.

E₁ and E₂ now name levels, whereas goal 1 uses them for single states. This does no harm. "Besetzungszahlen" and "Rotationsniveau" are not lesson words but can be understood.

The problems are the German "Erst", Mia's shortened recipe and the English state icons.

## 4. Both editions

The titles, main numbers, formula, Pilot's question, answer and coach entry agree. The differences that matter:

- Only the German core idea says "Erst".
- Only the English page draws the three states as dumbbells at different tilts.

Smaller differences are listed as notes.

## 5. The closing task

- **1a:** k_BT = 5.52·10⁻²² J, so the factor is e^(−0.591) = 0.554. The level ratio is 1.66, so the conclusion is wrong.
- **1b:** The weights are 1, 1.66 and 1.05, with sum 3.71. The shares are 27 %, 45 % and 28 %.
- **1c:** 3e^(−ΔE/k_BT) = 1 gives T = ΔE/(k_B ln 3) = 21.5 K.
- **2a:** The ratio is 1800/3200 = 9/16, so ΔE = ln(16/9)·k_BT = 0.58 k_BT.
- **2b:** The factor is 3/4, so 3/7·5000 ≈ 2143 particles are in the upper state.
- **2c:** No. The factor stays below 1.

The comic hands over no indispensable performance.

- **Comparing states:** it only states the factors and never shows ΔE/k_BT being formed.
- **Counting states:** Panels 2 and 3 are close to 1a (0.57 → 1.7 against 0.55 → 1.66). The lesson already contains exactly this CO example, so the comic adds nothing. The core also needs 1c, setting the level ratio to 1 and solving for T, which the comic does not do.
- **Normalising:** Pilot's question practises two levels, as the lesson does. Task 1b has three levels, and 2a and 2b require going from counts to a ratio and back.

## 6. The path

The block can still be walked from school knowledge to the closing task. The comic is optional and mostly helps, because it sets single state against level side by side. The defects below can leave a wrong idea but do not break the path.

## Findings

- **fix** · German, core idea · "Erst bei starker Abkühlung auf T = 3 K … sinkt der Einzelfaktor …, sodass auch das gesamte obere Niveau … seltener wird" · The level is already rarer below about 5.0 K. 3 K is only an example, so drop "Erst" or name the threshold.
- **fix** · Both, panel 4, Mia's bubble · "Niveaus mit g₁ und g₂ gewichten" / "weight each level by g₁ and g₂ to get their ratio" · A level's weight is the number of states **times the Boltzmann factor**: 2 and 6·0.50 = 3. The board gives 0.50, but the bubble's recipe leaves it out.
- **fix** · English, panel 3 · The three "equal-energy states" are resting dumbbells at different tilts. At 10 K one is horizontal, like the ground-state icon. The set of tilts also changes at 3 K (vertical replaces horizontal). · A learner could think the states are resting positions of the molecule. The lesson says they differ in how the **rotation** is oriented. Show that, consistently, or use plain boxes as in German.
- **note** · German, panel 3 · A broad empty band sits where the English page has a heading, with a small grey remark floating in it · Add the heading or close the gap. Nothing a learner needs is hidden.
- **note** · Both, panel 3 · The boxes for 1.00, 0.57 and 0.158 have the same size beside a baseline, so they can look like bars three times as long even at 3 K · The numbers make clear that the boxes count states. Sizing them by weight would help.
- **note** · English, panel 2 · "the Boltzmann factor is always below 1" · The German adds "je Einzelzustand", which is the hinge of the explanation.
- **note** · English, panel 4 board · "E₂ = E₁ + ΔE" and the words "lower" and "upper level" beside g₁ and g₂ are missing · The German board has them. The indices and panel 3 make the meaning inferable.
- **note** · English, panel 4, Pilot · "Remember in step 2" · "For question 2, remember" is clearer.
- **note** · Both, panel 4 · Mia states the method before the learner has tried the question · Better left to the learner.
- **note** · Both, panels 1 and 3 · "the rotating level" appears as if it were the only one · At 10 K higher levels are populated too (the next has weight about 0.95). The 1.7 remains right.
- **note** · German, panel 1 and title · "Grundzustand E₁" stands beside "Grundniveau E₁", and the English title says "Ground Level" · These coincide here because g₁ = 1.
- **note** · German, subtitle · "Das Paradoxon der Besetzungszahlen" uses a term the lesson does not introduce, and the English page has no subtitle · "Häufigkeiten" would match the lesson.

English edition: not equivalent

Verdict: not confirmed

## What was done after call 1

- **Core idea, German, “Erst bei starker Abkühlung …”:** now “Bei T = 3 K (wo noch schnellere Drehungen praktisch unbesetzt bleiben) beträgt der Einzelfaktor nur noch ≈ 0,158, sodass auch das gesamte obere Niveau … seltener ist”. 3 K is an example, no threshold.
- **Mia's bubble in panel 4, both editions:** it now says that the weight of a level is its number of states times its Boltzmann factor, and that for the fraction she divides by the sum (the total).
- **English panel 3, dumbbells at different tilts:** the molecules are gone. Plain boxes stand for the states, as on the German page.
- Note on the empty band in German panel 3: it now carries the heading “Einzelzustand und Energieniveau (Drehung von CO)”, like the English page.
- Note on Pilot's “Remember in step 2”: now “Remember for question 2”.
- Not a finding, but corrected as well: in English panel 2 the pages of the open notebook were a white patch with ragged edges. They are redrawn.
- The other notes were left as they are. The boxes count states, and the numbers beside them say so. “Two-level molecules … only two levels populated” is stated as model data in panel 4. Mia names the method, not the numbers.

## Call 2 · after the corrections

## 1. The findings

| Item from Answer 1 | Settled? | What I see now |
|---|---|---|
| **fix**: German core idea, "Erst bei … 3 K" | settled | It now reads "Bei T = 3 K … auch das gesamte obere Niveau … seltener ist". No threshold is claimed (the crossover is near 5.0 K). The factor 0.158, the product 0.47 and the share 32 % are right, and it matches the English text. |
| **fix**: Mia's recipe in panel 4 | settled | Both editions say number of states times Boltzmann factor, then divide by the sum or total. This gives 2·1 = 2 and 6·0.50 = 3, so the ratio is 1.5 and the share 3/5 = 60 %. |
| **fix**: English panel 3, tilted dumbbells | settled | There are now plain boxes, three above and one below, at both temperatures. |
| **note**: empty band in German panel 3 | settled | The heading "Einzelzustand und Energieniveau (Drehung von CO)" is there. The 3 K remark sits below it, over the right column. |
| **note**: "Remember in step 2" | settled | It now reads "Remember for question 2". |
| Notebook in English panel 2 (not a finding) | redrawn | The pages look intact. |

The corrections bring in nothing wrong. The only side effect is that Mia's lower-level weight (2) now uses a different reference from the page answer's first route (1). Both give 60 %.

## 2. The whole page once more

**Numbers, recomputed:**
- ΔE = h·115.3 GHz = 7.64·10⁻²³ J.
- At 10 K, ΔE/k_BT = 0.554 and the factor is 0.575. Three times that is 1.72.
- At 3 K the exponent is −1.845 and the factor 0.158. Three times that is 0.474, and the share is 32 % (31.7 % with the next level).
- At 300 K the factor is 0.98 and the level ratio 2.9.
- Pilot's question gives 1.5 and 60 %, by both routes on the page.

**Drawings:**
- German panel 1 shows two levels, an upward arrow and a rotating molecule on the upper level. This fits its labels.
- English panel 1 shows five molecules on E₂ and three on E₁. 5/3 fits "≈ 1.7".
- Panel 3 has the right state counts in both editions. The boxes count states and are not bars to scale, and their values are written beside or inside them.
- Both tables and formulas are correct. Since g₁ = 1, the German "Niveaugewicht" and the English "Level Ratio" are the same numbers.
- I found no wrong letters and no damage that cuts or hides anything.

**Comic against lesson:** The example, values, formula and weighting rule agree with goals 2 and 3. Equilibrium is stated, and the 32 % carries its two-level condition.

**Editions:** The claims, numbers, question and answer agree. The remaining differences are in wording and emphasis and are listed below.

## 3. The path and the closing task

The block can still be walked. The comic is optional and uses nothing the lesson has not introduced.

I recomputed the closing task:
- 1a: factor 0.554 and level ratio 1.66.
- 1b: 27 %, 45 % and 28 %.
- 1c: 21.5 K.
- 2a: 0.575 k_BT.
- 2b: about 2143 particles.
- 2c: no.

The task still proves what it should. Mia's fuller bubble states the level weight and the normalising step, but goal 3 already states both. The CO case resembles 1a, and the lesson contains that same case. The comic does not set a level ratio to 1 and solve for T (1c). It also does not work from counts back to an energy gap (2a) or on to a new temperature (2b). It hands over no indispensable performance.

## Findings

- **note** · German, panel 1, Mia · "Oberes Niveau dominiert" · E₂ outnumbers E₁ and is the most populated level, but at 10 K it holds under half of all molecules (about 44 %). "Häufiger als das Grundniveau" would be exact.
- **note** · Both, panel 1 · "das rotierende Niveau E₂"; "E₁, the level without rotation" beside an E₂ shown as rotating · E₂ is the level of the slowest rotation. Higher rotating levels are also populated at 10 K.
- **note** · German, panel 1 and title · "Grundzustand E₁" and "Grundniveau E₁"; the English title says "Ground Level" · They coincide here because g₁ = 1.
- **note** · German, subtitle · "Das Paradoxon der Besetzungszahlen", with no English counterpart · "Häufigkeiten" would match the lesson.
- **note** · English, panel 2 · "the Boltzmann factor is always below 1" · This is true. Adding "for each single state", as in German, would sharpen the point.
- **note** · English, panel 4 board · "Given: g₁ = 2, g₂ = 6" · The board does not say that E₂ is the upper level, as the German one does. The indices and panel 3 make it inferable.
- **note** · English, panel 1 axis · "Energy Level" · The axis shows energy.
- **note** · Both, panel 3 · equal-sized boxes for 1.00, 0.57 and 0.158 beside a baseline · They could be glanced at as bars, although the numbers make clear that they count states.
- **note** · Both, panel 4, Mia · the whole method is spoken before the learner has tried the question · It would be better left to the learner.
- **note** · Both, page answer to question 2 · "weight 1 to the lower level and 1.5 to the upper" · Mia's rule gives 2 and 3. Adding "relative to the lower level" would link the two.

English edition: equivalent

Verdict: confirmed
