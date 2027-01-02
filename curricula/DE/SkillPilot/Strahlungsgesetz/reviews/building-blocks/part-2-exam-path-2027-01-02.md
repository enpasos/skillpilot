# Reading of the path with the new idea comic · Das ganze Gesetz

| | |
|---|---|
| Block | Das ganze Gesetz (`23871615-35b1-5e18-b4b3-301e35f1f788`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:11550e616a25ded18e0e0ef451faa0477e1dd4b7a62f0dd00b369f494c066f5d` |
| comicsSha256 | `sha256:91d7b442b36dd5a0d8c9970bc31d92d180238c14cdcc5a72594951e02657e8ac` |
| priorKnowledgeSha256 | `sha256:425bf254a3f35c5ae4e095f1083ad23ecd7a01e745ae1c8d30a8e677bab36f08` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Check a radiation law and find the error in its derivation” (pull request #775: `p3-04-herleitung-pruefen-und-uebertragen`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](part-2-exam-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Four fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:53b6290b1e103976a138fc5661a0f56aa1bc23d4ebf8861c8470752a51000102`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (comicsSha256 `sha256:3c4c79c3c0a4332762dccca78260e192cf722f61a76ac46f131529b05d8943b1`). Call 3 got all earlier answers, what was done with each finding, and everything except the prior knowledge as it was then (comicsSha256 `sha256:c67ef47dc446dda85550b7809e39e4e38d9516f0a237d6f92fbc6d1a1a2403e4`). Call 4 got all earlier answers, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p3-sonne-einstein-sehen/`:

| Picture | SHA-256 |
|---|---|
| `p3-04-herleitung-pruefen-und-uebertragen.de.png` | `sha256:b78f603d5e08df742c05eef25a5ad8af6e30db97a26c0dd494f7b790d0859204` |
| `p3-04-herleitung-pruefen-und-uebertragen.en.png` | `sha256:5dc5f3017b1419ec767e6f21e84f238dd28fc381b311f0e351aa922e1b8761d5` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot's question

I solved this before comparing with the page. The candidate is 4πhf³/c³ · 1/(eˣ−1).

- **Units:** hf³/c³ is J s/m³, and x is a pure number. It passes.
- **Scaling:** at af and aT, x is unchanged and f³ gives a³. It passes.
- **Small x:** it gives 4πf²k_BT/c³, half the correct value.
- **Large x:** it gives 4πhf³e⁻ˣ/c³, also half.
- **Ratio to Planck's law:** ½ for every x, so I would look first in the mode counting. Two polarizations are a natural suspect, but the final formula alone cannot show which factor 2 was lost.

The page's arithmetic agrees with mine. Its last claim, that the polarizations *were* forgotten, goes too far.

## 2. What you recomputed

| Place | What stands there | My value | Verdict |
|---|---|---|---|
| Panel 1, A | 8πhf²/c³/(eˣ−1), f missing | units J s²/m³, scaling a² | correct |
| Panel 1, B | πhf³/c³/(eˣ−1) | ⅛ of Planck for all x | correct |
| Panel 1, C | 8πhf³e⁻ˣ/c³ | ratio 1−e⁻ˣ: →x (small), →1 (large) | Wien's law; wrong only as a general law |
| x | hf/(k_BT) | dimensionless | correct |
| Units, core idea | J s/m³ = J/(m³ Hz) | same | correct |
| Scaling test | a³u_f | a³ | correct |
| Small-x target | 8πf²k_BT/c³ | same | correct |
| Large-x target | 8πhf³e⁻ˣ/c³ | same | correct |
| Quarter ring, g₂D | ¼·2πrΔr, 2πf/c² | with r = 2Lf/c: 2πfL²Δf/c² | correct |
| 2D scaling | height a², width a, T³; 3D T⁴ | same | correct |
| Pilot's answer | ½ at both ends | ½ | correct; cause overstated |
| German ring drawing | quarter ring with wavy line, unlabelled axes | area label fits | schematic; wavy line unexplained |
| English peak sketch | one curve, arrow "aT" | no second curve | schematic |
| English f² and decay sketches | rising convex; falling | fit their limits | correct |
| English ring sketch | quarter ring, radius arrow | fits | correct |
| English "2D scaling" sketch | square with straight diagonal | 2D spectrum has a peak; height and width scale differently | misleading |

## 3. The comic and the lesson

The physics uses what the learner knows. "Cavity/Hohlraum" is not the course's word (oven/Ofen).

Conditions are the weak point:
- The one-sentence summary drops the lesson's explicit condition for blaming the occupation.
- The boards call Wien's expression faulty and "definitely wrong" without "as a general law". The German board also uses that same expression, marked "Wien", as the large-x benchmark.
- The answer names a cause that, by the lesson, only the written steps can show.
- The coach entry says the four checks rebuild the law in 2D. The lesson does that with the three factors, and its check formulas hold only in three dimensions.

## 4. Both editions

The main statements, formulas, question and answer agree. The coach entries agree, including their shared error. The differences are small:

- The English page has no subtitle. Its panel 1 omits "u_f =" and does not call the candidates faulty.
- The English page has extra sketches and an extra sentence on T⁴.
- The footer says "Bestanden ≠ Beweis" in German and "Passing ≠ proof of every step" in English.
- The answer says "fast immer" in German and "most likely" in English.

The defective square sketch appears only in English. It is a fault of that drawing; the statements of the two editions still match.

## 5. The closing task

- **1a:** r = 2L√(f/b), giving π/b lattice points per area and bandwidth. The three states weigh 1, q, q, so u = (π/b)·hf·2q/(1+2q).
- **1b:** x = 0.960, mean number 0.434, energy 1.20·10⁻⁶ J/m².
- **1c:** factor 4. The one-photon limit does not affect it. 2^(3/s+1) = 4 gives s = 3.
- **1d:** ⅔ at low and 2q at high frequency. M/(M+1) = 0.80 gives M = 4, hence twice as many photons at high frequency.
- **2:** 2.72 K. Then about 2.99·10³ K.
- **3a, b:** units and scaling pass. The result is half at small x and falls like e⁻²ˣ. Step (4) counts the energy twice.
- **3c:** step (2) halves wrongly, step (3) doubles wrongly, and the two cancel.
- **3d:** the ratio of (6) to the true law is 0.496, 0.382 and 1/123 at the three frequencies. Measure at 300 THz. No spectrum reveals the errors of 3c.

**The comic hands over no core step.**
- Its 2D rebuild (g ∝ f, T³) is already in the lesson. Task 1 needs a new dispersion relation and a three-state count, and copying T³ would be wrong.
- Its candidate has a constant factor ½. Task 3 has an x-dependent error from counting energy twice.
- "Two errors can cancel" (core idea) hints at the judgment in 3c. It does not find or explain either counting error.
- It does nothing of the state arguments in 1d, the stretching in 2b or the choice of measurement in 3d.

## 6. The path

The block can still be walked from the prior knowledge to the closing task, and the comic is optional. It helps as a compact recap of the checks and of the change to a flat world. Its shortcuts could misdirect a learner who takes them as rules, for example by sending formula A's x-dependent error to the occupation. The lesson states this correctly.

## Findings

- **fix** · both, one-sentence summary · "x-abhängige bei der Besetzung" / "x-dependent errors to occupation" · Only if units and scaling are correct. Formula A on the same page deviates by an x-dependent ratio at fixed T, yet its fault is not the occupation.
- **fix** · both, Pilot's question and answer · "Vergessen wurde der Faktor 2 für die zwei … Polarisationen" / "the author forgot the factor of 2" · A bare formula only makes this a plausible suspect. Other counting slips also give ½, and the written derivation must decide.
- **fix** · both, panels 1 and 3 · C = Wien's expression, "fehlerhafte" (German), "Nicht bestanden = sicher falsch" / "Failing 1 test = definitely wrong" · It is wrong *as a general law* and remains a valid approximation for large x, as the lesson says.
- **fix** · both, coach entry · the four checks "übertragen das Gesetz z. B. auf 2D" / "rebuild the radiation law in 2D" · The checks test a 3D formula. The three-factor analysis rebuilds the law.
- **fix** · English, panel 3, sketch beside "2D scaling" · a shaded square with a straight rising diagonal, among curve sketches · It invites reading the 2D spectrum as a straight line, with height and width growing alike. A peaked curve and its stretched copy (height a², width a) would be right.
- **note** · both, core idea and English footer · passing does not prove "every step" · Passing does not prove the formula either.
- **note** · both, panel 1 bubble · "fast immer sofort, wo der Fehler sitzt" · The lesson says the checks usually narrow it down.
- **note** · both, stumbling block · asks how to spot a photon-energy error · The comic never says how.
- **note** · both, core idea · checks numbered units, scaling, small x, large x · The lesson puts scaling fourth.
- **note** · both · "Hohlraum/cavity"; English "mode density" · The course says "Ofen/oven" and "density of modes".
- **note** · German, panel 3 · wavy line inside the ring, axes unlabelled · Lattice points and m_x, m_y would be clearer.
- **note** · English, panel 3 · one curve with arrow "aT" · A second curve would show the scaling.
- **note** · English, page and panel 4 · no subtitle; "is a pure constant missing?"; "missing property" · German has "bleibt eine reine Zahl übrig" and "Eigenschaft der Lichtwelle".

English edition: equivalent
Verdict: not confirmed

## What was done after call 1

- **Summary, both editions:** it now says that, once units and scaling match, x-independent errors point to mode counting and x-dependent ones to occupation.
- **Factor 2, both editions:** the board and Pilot's question now ask which factor of 2 may be missing. The answer calls the two polarizations the obvious suspect and says that only a look into the derivation settles it.
- **Formula C, both editions:** failing a test now means “not the general law” / “kein allgemeines Gesetz”. The German heading in panel 1 is “Drei Vorschläge für 3D-Ofenlicht”. The description of panel 1 says that each formula is wrong as a general law and that C is good only for large x.
- **Coach's entry, both editions:** the checks narrow down errors in the 3D law, and the three-factor plan rebuilds it in 2D.
- **English panel 3, sketch beside “2D scaling”:** it now shows two peaked curves, one for T and its stretched copy for aT with twice the width and four times the height.
- Notes acted on: passing all tests is no proof of the formula; the bubble in panel 1 now says that the checks usually narrow it down; the ring in German panel 3 shows lattice points, and its axes are labelled mₓ and m_y; a missing comma.
- The other notes were left as they are.

## Call 2 · after the corrections

## 1. The findings

There were no blocking findings.

| Earlier finding | Status | What I see now |
|---|---|---|
| Fix: summary blamed occupation without a condition | Settled | Both editions require matching units and scaling. Formula A, with its x-dependent ratio ∝ 1/x, is now excluded. |
| Fix: "the polarizations were forgotten" | Settled | The board asks what "may be missing". The answer says "obvious suspect" and sends the reader to the derivation. |
| Fix: Wien's expression called simply faulty | Settled | "Not the general law" appears on both boards, and C is "good only for large x". Its ratio to Planck's law is 1−e⁻ˣ, so this is right. |
| Fix: the four checks "rebuild the law in 2D" | Settled | Checking and rebuilding are now separate. Only the English entry says "3D law". |
| Fix: English square sketch | Settled | It shows two peaked curves, with aT visibly higher and wider than T. No numbers or value of a are claimed. |
| Note: passing is no proof | Settled on the boards | The core idea still says only "not yet every intermediate step". |
| Note: "almost always at once" | Settled | Now "meist" / "usually narrow down". |
| Note: German ring | Settled | It has lattice points and axes mₓ and m_y. |
| Note: missing comma | Nothing open | The earlier answer names no place, and I find no missing comma. |

I found no new error introduced by the corrections.

## 2. The whole page once more

**Numbers.**
- A has units J s²/m³ and scales as a².
- B is ⅛ of Planck's law for every x.
- C is q instead of q/(1−q).
- The candidate is ½ everywhere, including both limits.
- The quarter ring gives g = 2πf/c² per area.
- In 2D, height a² times width a gives T³.

All of these are correct.

**Drawings.** The ring, the limit sketches and the peak sketches fit their labels as schematics. The speech tails reach the right speakers. I see no damaged lettering that matters.

**Against the lesson.** The rule "x-independent: mode counting; x-dependent: occupation" matches the lesson as a search rule. The lesson calls it probable, not certain. The answer behind the click says that only the derivation settles it.

One shortcut in the core idea is looser than the lesson. It infers independence of x from equal factors at the two ends. The lesson divides the whole formula by the correct law. For example, a ratio (1+q²)/(1+q) is 1 at both ends but 0.83 at q = ½. I rate this a note: it is attached to B, where the conclusion is true, and panel 4 teaches the division.

**Editions.** The claims, formulas, question and answer agree. The English page adds sketches, "q instead of q/(1−q)" and the origin of T⁴. The German page adds a subtitle and the names Rayleigh-Jeans and Wien. The differences in strength of wording are listed below; none changes what a learner should do.

## 3. The path and the closing task

The block can still be walked. The lessons are unchanged and the comic is optional.

The comic hands over no core step:
- **Task 1** needs a new dispersion relation and a three-state count. The comic's T³ holds for a fixed wave speed and would be wrong there.
- **Task 2** needs the transfer to stretched wavelengths, which the comic does not treat.
- **Task 3a and 3d** use checks that the lesson already teaches. The comic's candidate has a constant error, while (6) has an x-dependent one.
- **Task 3b and 3c:** neither the double-counted energy nor the two counting errors appear. "Two errors can cancel" anticipates the remark worth 0.25 points in `repair`, but finds neither error.

The closing task still proves what it should.

## Findings

- **note** · both, core idea, test 4 · "hängt der Fehler nicht von x ab" / "is independent of x", concluded from both ends · Equal limits alone do not show this; divide for every x.
- **note** · both, core idea · passing does not prove "every intermediate step" · It does not prove the formula either.
- **note** · English, core idea · "narrow down where any error hides" · Cancelling errors stay hidden, as the same paragraph says.
- **note** · English, panel 3 bubble and summary · "points straight to mode counting"; the summary lacks German "meist" · "Look there first" is the lesson's strength.
- **note** · German, answer · "fast immer in Faktor 1" (English: "most likely") · The lesson says that most purely numerical factors arise there.
- **note** · coach entry · German lacks "3D"; English says "isolate" · Both editions would best say that the checks narrow down errors in the 3D law.
- **note** · both, one-sentence summary · a³ scaling without "3D" · It holds for the three-dimensional law.
- **note** · German, panel 3 · "Rayleigh-Jeans", "Wien" · This block's lesson does not use these names, and the English board omits them.
- **note** · English, panel 3 · "3 dimensions + 1 photon" · The fourth factor comes from the energy per photon.
- **note** · English, panel 3 · a single curve with an arrow "aT" · A second curve would show the scaling.
- **note** · both, stumbling block · asks how to spot a photon-energy error · The comic does not say how.
- **note** · both · "Hohlraum/cavity"; English "mode density" · The course says "Ofen/oven" and "density of modes".
- **note** · English, title area and panel 4 · no subtitle; "is a pure constant missing?"; "missing property" · German has a subtitle, "bleibt eine reine Zahl übrig" and "Eigenschaft der Lichtwelle".

English edition: equivalent
Verdict: confirmed

## What was done after call 2

After answer 2 the block went to approval. That reader withheld the approval for one finding that answer 2 had listed as a note. It was corrected, and a few notes with it. No picture was changed.

- **Core idea, test 4, both editions:** equal factors at both ends no longer serve as proof that the error is independent of x. The text now says to divide the whole formula by the correct law; only if every x gives the same number is the error independent of x, and then one looks first at mode counting.
- **Core idea, both editions:** four passed tests now prove “weder die Formel noch jeden Zwischenschritt” / “neither the formula nor every intermediate step”.
- **English core idea:** “where an error hides” instead of “where any error hides”.
- **German answer:** “Stimmen Einheiten und Skalierung, sitzt ein solcher reiner Zahlenfehler meist in Faktor 1” instead of “fast immer”.
- **English summary:** “usually point to”, like the German “meist”.
- Left as it is: the names Rayleigh-Jeans and Wien on the German board, “Hohlraum” / “cavity” and “mode density”, the single curve in the English panel 3, and the small differences between the two boards that the earlier answers call notes.

## Call 3 · after the corrections

## 1. The findings

No finding was labelled blocking.

| Finding | Status | What I see now |
|---|---|---|
| Fix: summary blamed occupation without a condition | Settled | Both editions require matching units and scaling. This excludes A, whose ratio to Planck's law is 1/f. |
| Fix: "polarizations were forgotten" | Settled | The board asks what may be missing. The answer names a suspect and refers to the derivation. |
| Fix: Wien's expression called simply faulty | Settled | Boards and texts say "not the general law". C divided by Planck's law is 1−e⁻ˣ, so "good only for large x" is right. |
| Fix: checks "rebuild the law in 2D" | Settled | The coach entry now separates checking from rebuilding. |
| Fix: English square sketch | Settled | Two peaked curves. To the eye, aT peaks about twice as far out and four times as high. |
| Fix (approval): equal ends taken as proof of x-independence | Settled in the core idea | Both editions now divide for every x. The boards keep a short form for B (note below). |
| Note: passing is no proof | Settled | Boards and core idea say so. |
| Note: "almost always at once" | Settled | "meist" / "usually". |
| Note: German ring | Settled | Lattice points, axes mₓ and m_y. |
| Note: missing comma | Nothing open | No missing comma seen. |
| Note: "any error" | Settled | "an error". |
| Note: German "fast immer" | Settled | "meist", matching "most likely". |
| Note: English summary | Settled | "usually point to". |

The corrections brought in nothing false. One new wording is slightly loose: "neither the formula nor every intermediate step, because two errors can cancel". Cancelling errors explain only the second half.

## 2. The whole page once more

**Numbers.**
- A has units J s²/m³ and scales as a².
- B is ⅛ of Planck's law for every x.
- C misses the factor 1/(1−e⁻ˣ), so it fails at small x and holds at large x.
- The candidate is ½ everywhere, so its limits are 4πf²k_BT/c³ and 4πhf³e⁻ˣ/c³.
- The quarter ring with r = 2Lf/c gives 2πf/c² per area and bandwidth.
- In 2D, height a² times width a gives T³.

All agree with the page.

**Drawings.** The quarter rings, limit curves and peak curves fit their labels as schematics. The German bubbles and Pilot's English bubbles point to their speakers. Noah's last English bubble has a short tail aimed up and to the right, toward him past Pilot; its first-person wording leaves no real doubt. I see no damaged lettering that matters.

**Against the lesson.** "x-independent: look at mode counting; x-dependent: look at occupation" is the lesson's search rule, with its condition on units and scaling. Summary and answer keep it probable. The three cases A, B and C match the lesson's treatment.

The German board says "Faktor 1/8 an BEIDEN Enden → Modenzählung". Equal ends alone would not justify this: a ratio (1+q²)/(1+q) is 1 at both ends and 0.83 at q = ½. But the line speaks about B, where the ratio is ⅛ everywhere, and the bubble in the same panel states the condition "nicht von x ab". Panel 4 teaches the division. I therefore rate it a note.

**Editions.** Formulas, claims, question and answer agree. The remaining differences are in wording and in extra sketches, and none changes what a learner would do.

## 3. The path and the closing task

The block can still be walked. Lessons are unchanged and the comic is optional.

The comic hands over no indispensable performance:
- **Task 1** needs a new dispersion relation and a three-state count. The comic's T³ and unchanged occupation belong to a different flat world. Copying them gives a wrong result (the task's factor is 4, not 8).
- **Task 2** needs the transfer of the occupation to stretched waves, which the comic does not show.
- **Tasks 3a and 3d** use checks that the lesson already teaches. The error in (6) depends on x, unlike the comic's candidate.
- **Tasks 3b and 3c** need the double-counted energy and two counting errors. None of these appears. "Two errors can cancel" finds neither, and the lesson already warns of multiple errors.

The closing task still proves what it should.

## Findings

- **note** · both, panel 3 board, B · "Faktor 1/8 an BEIDEN Enden → Modenzählung" / "at BOTH ends (x-independent number ⇒ mode counting!)" · The decisive fact is ⅛ for every x.
- **note** · both, core idea · "neither the formula nor every intermediate step, because two errors can cancel" · The formula is unproven because the tests see only units, scaling and the two ends.
- **note** · both, one-sentence summary · a³ scaling without "3D" · It holds for the three-dimensional law.
- **note** · English, panel 3 bubble · "points straight to mode counting" · "Look there first", as in German and in the lesson.
- **note** · coach entry · German lacks "3D"; English says "isolate" · The checks narrow down errors in the 3D law.
- **note** · both, stumbling block · "tell in seconds whether" the error is in mode counting, photon energy or occupation · The checks only suggest where to look, and the comic hardly treats photon energy.
- **note** · German, panel 3 · "Rayleigh-Jeans", "Wien" · This block's lesson does not use these names.
- **note** · both · "Hohlraum/cavity", English "mode density" · The course says "Ofen/oven" and "density of modes".
- **note** · English, panel 3 · one curve with an arrow "aT" · A second curve would show the scaling.
- **note** · English, panel 3 · "3 dimensions + 1 photon" · The fourth factor comes from the energy per photon.
- **note** · English, title and panel 4 · no subtitle; "is a pure constant missing?"; "missing property" · German has a subtitle, "bleibt eine reine Zahl übrig" and "Eigenschaft der Lichtwelle".

English edition: equivalent
Verdict: confirmed

## What was done after call 3

After answer 3 the block went to approval again. That reader withheld the approval for one finding that no earlier answer had named. It was corrected, and with it the notes that several answers had repeated. Both pictures were changed for this.

- **German description of panel 2:** the question no longer promises “den genauen Fehlerort”. Both editions now ask where the error *probably* hides.
- **Both pictures, panel 3, box 4:** B is exposed because it gives 1/8 of the true value “für JEDES x” / “for EVERY x”, no longer “an BEIDEN Enden” / “at BOTH ends”. The description of panel 3 says the same.
- **Both pictures, panel 3, Pilot's bubble:** the rule now needs matching units *and* matching scaling, and it says where to look *first*.
- **English picture, panel 3:** “height × a³ · width × a ⇒ total energy ~ T⁴” replaces “3 dimensions + 1 photon”.
- **English picture, panel 4:** Pilot asks whether “a pure number” is left, and Noah looks for the forgotten property of the light wave, as on the German page.
- **Both pictures, heading in panel 3:** “3D-Ofen” / “3D Oven” instead of “Hohlraum” / “Cavity”.
- **Core idea, both editions:** four passed tests prove neither the formula nor its derivation, “denn sie sehen nur Einheiten, Skalierung und die beiden Enden” / “because the tests see only units, scaling and the two ends”, and two errors can cancel.
- **Summary, stumbling block and coach's entry, both editions:** the tests narrow down errors in the 3D law and suggest where to look first. The German summary speaks of “Fehler”, no longer of x-dependent “Zahlenfehler”.
- **German picture:** the bubbles, one heading in panel 3 and the heading on the board in panel 4 now have the type of the page.
- Left as it is: the names Rayleigh-Jeans and Wien on the German board, which earlier blocks introduce, the single curve in the English panel 3, the term “mode density”, and the recap of the flat world of goal 1.

## Call 4 · after the corrections

## 1. The findings

No finding was ever labelled blocking.

| Finding or acted-on note | Status | What I see now |
|---|---|---|
| Fix: summary blamed occupation without a condition | Settled | Both editions require matching units and scaling. This excludes A, whose ratio to Planck's law is 1/f. |
| Fix: "the polarizations were forgotten" | Settled | The question asks what may be missing. The answer names a suspect and refers to the derivation. |
| Fix: Wien's expression called simply faulty | Settled | "Not the general law". C divided by Planck's law is 1−e⁻ˣ, so "good only for large x" is right. |
| Fix: checks "rebuild the law in 2D" | Settled | Checking and the three-factor rebuild are separate. |
| Fix: English square sketch | Settled | Two peaked curves, with aT higher and wider. |
| Fix (approval): equal ends taken as proof of x-independence | Settled | The core idea divides for every x. |
| Fix (approval): "den genauen Fehlerort" | Settled | Both editions say where the error probably hides. |
| Passing is no proof, with its reason | Settled | The tests see only units, scaling and the two ends, and errors can cancel. |
| "Almost always", "fast immer", "points straight to" | Settled | "Usually", "meist", "first". |
| "Any error"; missing comma | Settled | "An error"; I see no missing comma. |
| German ring | Settled | Lattice points, axes mₓ and m_y. |
| B judged "at both ends" | Settled | Boards and description say "every x". |
| Pilot's rule | Settled | Requires units and scaling, and says where to look first. |
| 3D scope and "look first" in summary, coach entry, stumbling block; German "Fehler" | Settled | Summary and entry name the 3D law. The stumbling block asks where to look first. |
| "3 dimensions + 1 photon" | Settled | Height × a³ times width × a gives T⁴. |
| English panel 4 wording | Settled | "Pure number" and "property of the light wave" match the German. |
| "Hohlraum/cavity" headings | Settled | "3D-Ofen", "3D Oven". |
| German lettering | Settled | Bubbles and headings are legible and complete. |

The corrections brought in nothing false.

## 2. The whole page once more

**Numbers.**
- A has units J s²/m³ and scales as a².
- B is ⅛ of Planck's law for every x.
- C is q instead of q/(1−q). It fails for small x and holds for large x.
- The candidate is ½ everywhere. Its limits are 4πf²k_BT/c³ and 4πhf³e⁻ˣ/c³.
- With r = 2Lf/c, the quarter ring gives 2πf/c² per area and bandwidth.
- In 2D, height a² times width a gives T³.

All agree with the page.

**Drawings.** The quarter rings, limit curves and the two 2D peaks fit their labels as schematics. The German tails and Pilot's English tails reach their speakers. Noah's last English tail is short, but his first-person sentence leaves no doubt. Neither picture has damage that hides anything.

**Against the lesson.** The search rule (x-independent: mode counting first; x-dependent: occupation first, given units and scaling) is the lesson's. A, B and C are treated as the lesson treats its three cases. The 2D rebuild matches the lesson's example.

The panel 3 description shortens the rule and leaves out the condition for the x-dependent case. The bubble in that panel, the summary and the core idea all state it, and the description names the units and scaling checks first. I rate this a note.

**Editions.** Formulas, claims, question and answer agree. The English page adds curve sketches, "q instead of q/(1−q)" and the 3D scaling line. The German page adds a subtitle and the names Rayleigh-Jeans and Wien. None of this changes what a learner would do.

## 3. The path and the closing task

The block can still be walked. The lessons are unchanged and the comic is optional. The ceilings for a script lacking an indispensable performance are still 16.75, below 17.

The comic hands over none of these performances:
- **Rebuild (1a, b):** the task has a new dispersion relation and a three-state count. The comic's unchanged occupation and 2πf/c² would be wrong there.
- **Temperature law (1c, 2):** the height-times-width method is already in the lesson. Copying T³ gives a factor 8 instead of 4. The stretching argument of 2b does not appear.
- **Examine (1d, 3a, 3d):** the checks are the lesson's. The comic has neither the state argument of 1d nor the choice of measurement.
- **Correct (3b, c):** neither the double-counted energy nor either counting error appears. "Two errors can cancel" hints at the judgement in 3c but finds neither error.

The closing task still proves what it should.

## Findings

- **note** · both, panel 3 description · "x-abhängige Abweichung bei x ≪ 1 weist auf die Besetzung" / "x-dependent low-x failure points to occupation" · Add "once units and scaling match"; A also deviates in an x-dependent way.
- **note** · English, answer · "while units match" · "While units and scaling match", as in German.
- **note** · English, panel 3, box 3 · "q instead of q/(1−q)" · The page never says q = e⁻ˣ; the lesson does.
- **note** · both, stumbling block · offers "photon energy" as a place to look · The comic gives no sign that points there.
- **note** · English, panel 1 description and core idea · "3D cavity light", "2D cavity"; also "mode density" · The course says "oven" and "density of modes".
- **note** · English, panel 3, first sketch · one curve with an arrow "aT" · A second curve would show the scaling.
- **note** · English, panel 4 · Noah's bubble has a very short tail · A longer one would reach him more clearly.
- **note** · English, title area · no subtitle · The German page has one.

English edition: equivalent
Verdict: confirmed
