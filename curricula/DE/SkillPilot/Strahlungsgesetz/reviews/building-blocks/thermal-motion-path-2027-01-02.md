# Reading of the path with the new idea comic · Was Wärme bewegt

| | |
|---|---|
| Block | Was Wärme bewegt (`017dd9b9-b2d6-5e0f-8bba-41c6e95fe8b2`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:bdc9e7d482e7539d3dd0f1bb902f91cf291eaf2e52f19cd6868d24d216636817` |
| comicsSha256 | `sha256:7334eb44e5157a5c016b3e360013ca19eecf79d19157abf589261a74269785d8` |
| priorKnowledgeSha256 | `sha256:cfef3bd3e6fe19c8644189a48a9477db3b53077112e6a4c3082872085a6a3c54` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Assign $k_BT/2$ on average to each quadratic energy term” (pull request #763: `p1-04-thermische-bewegung-gleichverteilung`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](thermal-motion-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Three fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:9edd576d8de41c29d9dce3ed232a9a134816ec388b8e6e0807b8972391c28900`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (comicsSha256 `sha256:c99696056496cf21c7cd870eeeac5012b766905f9d33a7f92ce13d59a3685178`). Call 3 got all earlier answers, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p1-boltzmann-faktor/`:

| Picture | SHA-256 |
|---|---|
| `p1-04-thermische-bewegung-gleichverteilung.de.png` | `sha256:168bbab85d85680ce0fb4cfe8544d4bf03902701f392a4a89829398ceb96fce1` |
| `p1-04-thermische-bewegung-gleichverteilung.en.png` | `sha256:0a3de1837f77f21f0320105b77379017cc15b0276c3d8cce27357b6fc8ed3b4b` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot's question

At fixed T, the factor exp(−4Dx²/(2k_BT)) is a Gaussian with σ² = k_BT/(4D). So σ halves, from 64 nm to **32 nm**. The mean elastic energy is ½·4D·k_BT/(4D) = ½k_BT = 2.07·10⁻²¹ J, **unchanged**. The page's answer agrees in both languages.

## 2. What you recomputed

| Place | What stands there | My value | Verdict |
|---|---|---|---|
| Panel 1 bubble and text | mass m against 4m: twice as wide, same mean energy | σ ∝ 1/√m gives 2; energy ½k_BT per direction | correct |
| Panel 1 curves, DE and EN | heavy σ_x/2; light σ_x, half as tall, area 1 | drawn peaks about 2:1, widths and crossings fit | correct |
| EN panel 1 inset | blue and orange particles | heavy ones have no motion marks | wrong idea |
| Panel 3, motion | E, exp, σ_x² = k_BT/m, product | same | correct |
| Panel 3, spring | E, exp, σ² = k_BT/D, product | same | correct |
| Panel 3 number | D = 10⁻⁶ N/m, 300 K: σ ≈ 64 nm | √(4.14·10⁻¹⁵ m²) = 64.3 nm | correct |
| Panel 3 counting | 3·½ = 3/2; 2·½ = 1 (in k_BT) | same | correct |
| Panel 3 triads | DE: v_x, v_y up, v_z; EN: v_x, v_y, v_z up | both right-handed | correct |
| Panel 3 spring drawing | DE: one spring plus trap; EN: two springs, bracket "D" | D is a stiffness, not a span | EN wrong |
| Panel 3 text | "σ ≈ 64 nm at 300 K" | also needs D | incomplete |
| Panel 4 and answer | 64 nm, 4D, 300 K, 32 nm, ½k_BT | D implied by 64 nm is 1.01·10⁻⁶ N/m | correct |
| Stumbling block | four times lighter, twice as fast | true of the typical speed | correct |
| Core idea | ½, 3/2 and 1 times k_BT | same | correct |
| Printed sheet | Boltzmann factor, β, both energies | same | correct |

## 3. The comic and the lesson

The Gaussian comparison, σ² = k_BT/m and k_BT/D, the counting table and the trap example all come from the lesson. The one unfamiliar term is "Zustandsdichte" / "state density"; the lesson says that equally narrow intervals contain equally many states.

The main disagreement concerns the conditions. The lesson insists on equal numbers of states and shows that the speed v fails this. The texts beside the page keep the condition, but the page itself never states it, and Pilot's general law in panel 3 omits it.

## 4. Both editions

The texts and coach entries largely say the same. The pages differ in substance:

- The English title says "Mean"; the German does not.
- Only the German panel 1 says "Ruhendes Gas" and "Modelldaten".
- Only the English panel 1 has the particle inset.
- The spring drawings differ, and only the English one has the wall-to-wall bracket "D".

The other differences (room, axis label, order of the velocity axes) do not matter.

## 5. The closing task

1. **Jet.**
   - p(v_x) = √(m/(2πk_BT))·exp(−m(v_x−500 m/s)²/(2k_BT)).
   - σ = 100 m/s gives T = 48 K.
   - At four times T, about 68 % lie between 300 and 700 m/s.
   - The common motion is not temperature.
   - The mean kinetic energy is 3/2·k_BT = 9.9·10⁻²² J, and the count is 100·e^(−3/2) ≈ 22.
2. **Dish.**
   - x and y are two quadratic terms, each with variance Rk_BT/G, so the mean is k_BT.
   - T = G·s̄²/(2Rk_B) = 290 K.
   - s is not a variable with equally many states in equal intervals.
3. **Beads.**
   - Three velocities and two extensions give 5/2·k_BT.
   - Heating 10²⁰ systems by 100 K takes 0.345 J.
   - The width changes by 1/√2 and the mean energy stays.
   - With walls, the four extensions are not independent.

**No indispensable performance is handed over.**
- The comic treats only a gas at rest, while `gauss-reason` needs the shifted Gaussian.
- It derives one-dimensional terms, as the lesson does. `dish-idea` also needs the dish recognised as two terms in x and y.
- It never counts extensions in a free chain and never treats dependent terms.

The mass and stiffness cancellations reappear only in small steps.

## 6. The path

The block can still be walked; lessons and task are unchanged, and the comic is optional. Its side-by-side curves and parallel derivations help. The English drawings can mislead. The unqualified law in panel 3 could encourage the very shortcut that task 2c asks the learner to refute.

## Findings

- **fix** · EN, panel 3, middle drawing · A bracket from wall to wall is labelled "D", above two springs; it reads as the distance between the walls. · D is the spring constant; label the spring or trap stiffness, for instance with one spring as in German.
- **fix** · EN, panel 1, inset · Blue particles sit clumped with no motion marks while orange ones streak; heavy particles seem to be at rest. · Heavy ones move too, typically half as fast; show that or drop the inset.
- **fix** · both, panel 3 bubble · "Jeder unabhängige, stufenlose quadratische Beitrag erhält im Mittel (1/2) k_B T" / "Every independent, continuous quadratic term gets ½k_BT". · Add that equally narrow intervals hold equally many states, which stands nowhere on the page. Otherwise ½mv² with the speed v would qualify, although its mean is 3/2·k_BT.
- **fix** · both, text for panel 3 · "(σ ≈ 64 nm bei 300 K)" / "(σ ≈ 64 nm at 300 K)". · This holds only for D = 1.0·10⁻⁶ N/m, which must be stated.
- **fix** · both, text for panel 3 · "kürzt sich der Vorfaktor weg" / "cancel their prefactors". · m or D cancels. In the lesson, "Vorfaktor"/"prefactor" means 1/(σ√(2π)), which is not what cancels here.
- **fix** · DE against EN, title · "gleiche Energie!" against "Same Mean Energy!". · Only the mean is equal; write "gleiche mittlere Energie".
- **note** · both, "In one sentence" and core idea · "Zustandsdichte" / "state density" is not introduced. · Use the lesson's wording.
- **note** · both, "In one sentence" · It lacks "classical equilibrium" and "practically without limit". · Add them.
- **note** · both, end of core idea · "großen festen Portionen" / "large discrete portions". · Say large compared with k_BT, or not much smaller than it.
- **note** · DE, core idea · "sie tragen" grammatically refers to the v_x values. · "die Teilchen tragen".
- **note** · DE, panel 1 bubble · "keinen Bruchteil mehr" is unidiomatic. · "kein bisschen mehr".
- **note** · EN, panel 1 · "gas at rest" and "Model Data" are missing, unlike in German. · Add them.
- **note** · DE, panel 3 drawing · The bead has a mechanical spring and sits beside the beam's focus. · Show spring and trap as alternatives, with the trapped bead at the focus.
- **note** · panel 4 · Pilot's bubble (both) and Noah's (DE) use visibly smaller, different lettering; Noah's German tail ends at his arm. · Match the lettering and point the tail to his head.

English edition: not equivalent

Verdict: not confirmed

## What was done after call 1

- **English panel 3, bracket “D”:** the drawing now shows one wall, one spring and D directly above the spring, as on the German page.
- **English panel 1, inset with resting particles:** removed. In its place stands “Gas at rest (Model Data)”.
- **Condition for the rule, both editions, panel 3:** a line at the top left now states it: classical equilibrium, and equally narrow intervals hold equally many states.
- **σ ≈ 64 nm in the text for panel 3, both editions:** D = 1.0 · 10⁻⁶ N/m now stands beside it.
- **“Vorfaktor” / “prefactors” in the same text:** the text now says that m or D cancels.
- **German title:** now “gleiche mittlere Energie!”, on the page, on the sheet and in the coach's entry.
- Notes acted on: summary and core idea use the wording of the lesson instead of “Zustandsdichte” / “state density”, and the summary names classical equilibrium and “practically without limit”; the portions are now compared with k_B T; German “die Teilchen tragen”; German bubble “im Mittel trotzdem nicht mehr Bewegungsenergie”; the lettering of the bubbles in panel 4 matches the page; the damaged open book in German panel 2 is redrawn.
- Left as it is: the bead in German panel 3 beside the focus of the beam, and the tail of Noah's German bubble in panel 4. Both are sketches without a claim.

## Call 2 · after the corrections

## 1. The findings

| Finding from answer 1 | Status | What I see now |
|---|---|---|
| **fix**: EN bracket "D" from wall to wall | settled | One wall, one spring, D above the spring; no bracket. |
| **fix**: EN inset with resting particles | settled | Inset removed; "Gas at rest (Model Data)" stands there. |
| **fix**: condition for the rule | settled | Both pages state classical equilibrium and equal states in equal intervals. This rules out counting ½mv² in the speed v. |
| **fix**: σ ≈ 64 nm without D | settled | D = 1.0·10⁻⁶ N/m is given; √(4.14·10⁻²¹/10⁻⁶) m = 64.3 nm. |
| **fix**: "Vorfaktor"/"prefactors" | settled | m or D cancels. The English sentence now leaves the second verb implied. |
| **fix**: German title | settled | "gleiche mittlere Energie!" on the page, in the card entry and in the coach's entry. |
| note: "Zustandsdichte"/"state density" | settled | Gone; the lesson's wording is used. |
| note: equilibrium and "practically without limit" in the summary | settled | Both are there, but the sentence is now awkwardly built (see below). |
| note: size of portions | settled | Compared with k_BT, consistent with the lesson. |
| note: "die Teilchen tragen" | settled | Correct. |
| note: German panel 1 bubble | settled | Idiomatic and correct. |
| note: EN "gas at rest", "Model Data" | settled | Both present. |
| note: lettering in panel 4 | largely settled | Pilot's bubble is still a little tighter, most visibly in English. |
| note: damaged book | settled | I see no damage. |

No correction brought in a physical error. The new blemishes are matters of wording.

## 2. The whole page once more

**Numbers.**
- A quarter of the mass gives σ_x larger by √4 = 2. With area 1, the peak is then half as high. The drawn peak ratios are about 1.95 (German) and 2.0 (English), and the widths fit.
- At 4D, σ = 32 nm. The mean elastic energy stays ½k_BT = 2.07·10⁻²¹ J.
- The stiffness implied by 64 nm at 300 K is 1.01·10⁻⁶ N/m, consistent with panel 3.
- The counts 3·½k_BT and 2·½k_BT are right.
- Both sets of velocity axes are right-handed.

**Comic and lesson.** The formulas, the trap example and the counting agree with the lesson. The page itself does not say "practically without limit". The sentence shown with the picture does, so I rate this a note. Pilot's question, both bubbles in panel 4 and the answer match one another.

**Editions.** "Atom" against "Teilchen", the place of "T = 300 K", the style of the trap drawing and the room differ without changing the meaning. The conditions, formulas, data and questions agree.

## 3. The path and the closing task

The block can still be walked. Lessons, task and scoring are unchanged, and the comic is optional.

I recomputed the task's results: 48 K; 300 to 700 m/s; 9.9·10⁻²² J; about 22 atoms; 290 K; 0.345 J. All agree with the model solution.

No indispensable performance is handed over:
- **Jet:** the comic treats only a gas at rest. The learner still has to set up the Gaussian shifted to 500 m/s.
- **Dish:** the comic derives the mean for one quadratic term in one variable. The learner still has to recognise two terms, in x and y, and reject counting s as one.
- **Beads:** the comic has no chain of three beads and no dependent extensions.

The mass and stiffness scaling helps with small steps such as `double-mass`, which the lesson already prepares. The new condition line supports task 2c.

## Findings

- **note** · both, "In one sentence" · "Geht eine Größe … quadratisch, stufenlos und praktisch unbegrenzt in die Energie ein" / "a quantity enters the energy quadratically, continuously and practically without limit" · The quantity enters quadratically and *can vary* continuously and practically without limit.
- **note** · both, core idea · "Beitrag, dessen gleich schmale Abschnitte" / "term whose equally narrow intervals" · The intervals belong to the quantity (v_x, x), not to the energy term.
- **note** · both, panel 3 condition line · It does not say what the intervals are intervals of, and omits "practically without limit". · "Equally narrow intervals of the quantity"; add the range condition.
- **note** · EN, text for panel 3 · "with position variance … the stiffness D ⇒" · Write "the stiffness D cancels".
- **note** · DE, panel 3 drawing · The bead sits beside the beam's focus, with a spring attached as well. · A trapped bead sits at the focus; spring and trap are alternatives.
- **note** · DE, panel 4 · Noah's bubble tail ends at his arm. · Point it towards his head.
- **note** · both, panel 4 · Pilot's bubble has slightly smaller, tighter lettering than in panel 1. · Match it.

English edition: equivalent

Verdict: confirmed

## What was done after call 2

After answer 2 the block went to approval. That reader withheld the approval for two findings that answer 2 had listed as notes. Both were corrected, and a few notes with them.

- **Range condition, both editions, panel 3:** the note at the top left now says “Werte praktisch unbegrenzt” / “values practically without limit” between classical equilibrium and the equally narrow intervals. Both pictures were changed for this.
- **Whose intervals, both editions, core idea:** the theorem now speaks of the quantity: “wenn seine Größe stufenlos und praktisch unbegrenzt jeden Wert annehmen kann und gleich schmale Abschnitte dieser Größe gleich viele Zustände enthalten” / “if its quantity can take on any value, continuously and practically without limit, and equally narrow intervals of this quantity hold equally many states”.
- **“In one sentence”, both editions:** the quantity enters the energy quadratically and *can take on* any value continuously and practically without limit.
- **English text for panel 3:** “the stiffness D cancels”.
- Left as it is: the bead in German panel 3 beside the focus of the beam, the tail of Noah's German bubble in panel 4, and the lettering of Pilot's bubble in panel 4. They are sketches or tiny differences without a claim.

## Call 3 · after the corrections

## 1. The findings

| Earlier finding or note | Status | What I see now |
|---|---|---|
| **fix**: English bracket "D" from wall to wall | settled | One wall, one spring, D above the spring. |
| **fix**: English inset with resting particles | settled | Inset gone; "Gas at rest (Model Data)" is there. |
| **fix**: condition for the rule | settled | Both pages state it beside Pilot's bubble. |
| **fix**: 64 nm without D | settled | D is given. √(4.14·10⁻²¹ J / 10⁻⁶ N/m) = 64.3 nm. |
| **fix**: "Vorfaktor"/"prefactors" | settled | The texts say that m or D cancels. |
| **fix**: German title | settled | "gleiche mittlere Energie!" on the page and in the entries. |
| Range condition, panel 3 | settled | "Werte praktisch unbegrenzt" / "values practically without limit". |
| Whose intervals, core idea | settled | "Abschnitte dieser Größe" / "intervals of this quantity". |
| "In one sentence": the quantity *can take on* values; equilibrium and range named | settled | Correct and grammatical in both languages. |
| English "the stiffness D cancels" | settled | Complete sentence. |
| "Zustandsdichte" / "state density" | settled | Gone. |
| Size of portions | settled | Compared with k_BT, in line with the lesson. |
| "die Teilchen tragen"; German panel 1 bubble | settled | Both read correctly. |
| English "gas at rest", "Model Data" | settled | Present. |
| Lettering in panel 4 | largely settled | Pilot's bubble is still slightly smaller and tighter. |
| Damaged book | settled | I see no damage. |

I find no new error brought in by a correction.

## 2. The whole page once more

**Numbers**
- A quarter of the mass gives twice σ_x, and with area 1 half the peak height.
- At 300 K and D = 1.0·10⁻⁶ N/m, σ ≈ 64 nm. At 4D it is 32 nm.
- The mean elastic energy stays ½k_BT = 2.07·10⁻²¹ J.
- The counts 3·½k_BT and 2·½k_BT are right.

**Drawings**
- The peak ratio of the curves is about 1.9 in German and 2.0 in English.
- The widths fit a ratio of 2, and the crossing points lie plausibly near ±0.68 σ_x of the light particle.
- Both sets of velocity axes are right-handed.
- In the full-resolution strips I found no wrong letters and no hidden content.

**Comic and lesson.** The Gaussian comparison, both variances, the conditions, the counting and the trap example agree with the lesson. Panel 4, Pilot's question and the printed answer fit together. The sheet's list of what students should know and the coach's entry claim nothing false.

**Editions.** The formulas, data, conditions and questions agree. "Atom" against "Teilchen", the place of "T = 300 K", the axis label, the style of the trap drawing and the room do not change the meaning.

## 3. The path and the closing task

The block can still be walked. Lessons, task and scoring are unchanged, and the comic is optional. Pilot's question can be solved with the lesson's material.

I recomputed the task:
- **Task 1:** 48 K; 300 to 700 m/s; 9.9·10⁻²² J; about 22 atoms.
- **Task 2:** 290 K.
- **Task 3:** 0.345 J and a factor of 1/√2.

All agree with the model solution.

No indispensable performance is handed over:
- **Width and temperature:** the comic treats only a gas at rest. The learner must still set up the Boltzmann factor with v_x − 500 m/s.
- **Deriving ½k_BT:** the comic shows one quadratic term in one variable, as the lesson does. It does not show that the dish has two terms, in x and y, or why s cannot be counted like them.
- **Counting:** the comic has no chain of three beads and no dependent extensions.

The task therefore still proves what it should.

## Findings

- **note** · both editions, panel 3 condition line · "gleich schmale Abschnitte" / "equally narrow intervals" does not say intervals of what. · "of this quantity", as the core idea now says.
- **note** · both editions, core idea · "einatomiges Gas im Raum … 3/2 k_B T" / "monatomic 3D gas … 3/2 k_B T". · This is the value per atom, as the page itself says.
- **note** · German edition, panel 3 drawing · The bead has a spring attached and sits beside the beam's focus. · Spring and trap are alternatives, and the trap's rest position is at the focus.
- **note** · German edition, panel 4 · The tail of Noah's bubble ends at his arm. · It should point towards his head.
- **note** · both editions, panel 4 · Pilot's bubble has slightly smaller, tighter lettering than in panel 1. · Match the lettering.

English edition: equivalent

Verdict: confirmed
