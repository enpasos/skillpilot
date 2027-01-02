# Acceptance with the new idea comic · Was ein Spektrum zeigt

| | |
|---|---|
| Block | Was ein Spektrum zeigt (`c014ef0b-2ce4-5ac4-93ef-3d8acc97418a`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:d21d1e812cae8c644b0806c48342db808e3a85796716f24905aef6eab9fe139a` |
| comicsSha256 | `sha256:201b90155313b8c10dcbbbea5a40059518d435a1bcc273d7639309371fe9e40d` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | approved |
| Occasion | An idea comic was added to the goal “Describe the energy in a band as a product of three factors” (pull request #772: `p2-01-spektrum-und-drei-faktoren`) and corrected before this reading. |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call got the current packets A and B in both languages, the prior knowledge, the new comic as a picture in both languages, its other texts and its package entry, the exact facts on what the coach gets, the [reading of the path with the comic](reading-spectra-path-2027-01-02.md), the [level reading](reading-spectra-level.md) and the [approval of 31 December 2026](reading-spectra-acceptance.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `reading-spectra-path-2027-01-02.md` `sha256:e17b28f085231054309ecfd31ec4e6ee5ff94fb64fcea44f54d6eb96039911b8`, `reading-spectra-level.md` `sha256:9abd3a0e8448b012b69967e483fcb31dc19a6228d4c04abc805bd6bb62b4587d`, `reading-spectra-acceptance.md` `sha256:252b69507bd469c7351ac1743050727d9e6e04b545f21332fbdb6eb3a8de9a15` |

The reader’s answer follows unedited.

## Answer

## 1. One idea

The comic serves the idea of goal 4: the energy in a narrow band is the number of modes times the photon energy times the mean occupation. Panel 1 picks up goal 1's 79 µJ/m³, and panel 3 takes that same number apart. The snapshot of four modes guards against the confusion the lesson names. The block's goals and sequence are unchanged.

I recomputed these from the Planck and mode formulas:

| Quantity | My value |
|---|---|
| Peak at 1000 K | 58.79 THz, height 7.95 |
| u_f at 50, 55, 60 THz | 7.72, 7.91, 7.94 |
| g(f)·Δf at 55 THz, Δf = 10 THz | 2.82·10¹⁶ m⁻³ |
| hf at 55 THz | 3.644·10⁻²⁰ J |
| n̄ at 55 THz, 1000 K | 0.0769 |
| Band energy | 79 µJ/m³ |
| Snapshot 0, 0, 1, 3 | half occupied, 1.0 photon per mode |
| Pilot's question | 8.0·10¹⁴ photons/m³, 20 µJ/m³, new n̄ = 0.60 |

All agree with the comic and the lesson. The drawn curves fit their axes, including the band edges and both dots.

## 2. Today's reading of the path

Both **fix** findings are settled, and there was no **blocking** one.
- The German stacked lines are now four boxes side by side, labelled as modes with photons.
- Neither picture calls the snapshot's 1.0 "n̄". Both core ideas define n̄ over very many moments, as the lesson does.

None of the findings left open is more than a note. The one I weighed longest is the title (first remark below).

## 3. The closing task

- **1a:** 40 to 80 THz; 513 µJ/m³; 102.6 µJ.
- **1b:** 87 against 131 µJ/m³; 3.75 against 2.33·10¹⁵ photons/m³.
- **1c:** 6.8 against 17.4 µJ/m³.
- **2b:** 11 hits.
- **2c:** 1.96 %.
- **2d:** one quarter comes back, so three quarters are emitted.
- **3a:** n̄ = 0.30.
- **3b:** 1.5·10⁻¹¹ J/m².
- **3d:** factor 2.

The points sum to 12, and all four ceilings are 9.75.

No core step can be earned by repeating practised work with other numbers:

| Performance (core step) | What the comic touches | What the core step still asks beyond it |
|---|---|---|
| Area (`strip-areas`) | height × width for one given band | turn photon energies into band limits, select four strips, add them, include the volume |
| Temperature (`black-cup`) | nothing | the whole argument: one cup, two unconnected ovens, the contradiction, the step to energy density |
| Hole (`leaky-hole`) | nothing | compare wall and hole per path, find the returned share, turn it into the emitted share |
| Factors (`flat-cavity`) | the three-factor product; which factor depends on T | see that the flat cavity is another space with another mode count, reject the rescaling by energy density, justify carrying over hf and n̄, compute per square meter |

Pilot's question and its answer rehearse the first half of 3d (0.25), and the snapshot rehearses 3c (0.5). Neither is a core step, and the lesson already teaches both. The German table's "nur Raum & f" and "nur f" come close to reasons wanted in 3b. The goal text already says as much, and applying it to the flat cavity remains the learner's work.

## 4. Level and conversations

The level reading still holds. The task is unchanged, and the comic brings 3b no nearer to a worked example. The other steps it touches were already judged as close to the goal texts.

Both conversations still describe the default way, since the coach gets nothing of the comic. They do not show a coach with the optional package. The added title, link and sentence agree with goal 4, but how a coach would use them is untested. I did not see the transcripts and rely on the approval's account of them.

## 5. Both editions

The two comics mean the same: factors, numbers, snapshot, question and answer agree. They fit their lesson editions in symbols and terms. The differences do not change the physics:
- Only the German page has the summary table.
- The frequency axes end at different values.
- English says "cavity" in places where German says "Ofen" or "Raum".

## Remarks

- **note** · Title, both · "Modendichte mal Photon mal Besetzung" / "Mode Density Times Photon Times Occupation" · Taken literally this product is the height u_f, since the area also needs Δf, and "Photon" means photon energy. · It is headline shorthand: the subtitle speaks of the spectral energy density, and panel 3 and the one sentence have g(f)·Δf.
- **note** · German, panel 3, column 3 · "(Momentaufnahme, Modelldaten: …" stands below "Bei 55 THz, 1000 K: n̄ = 0,0769". · A hasty reader might tie the boxes to that value; the label would be better placed with them.
- **note** · Both, panel 3, column 3 · "yet 1.0 on average!" / "doch im Mittel 1,0 Photonen je Mode" · The pictures do not say that n̄ averages over very many moments, and the English omits "photons per mode". · The statement is true of the snapshot, and it is not called n̄.
- **note** · German, table · "Nein (nur Raum & f)" for "Moden im Band g(f) · Δf" · The number in a band also depends on Δf. · The column's question, temperature dependence, is answered correctly.
- **note** · German, board · "Besetzung n̄ = 0,20" · The lesson's term is "mittlere Besetzung". · The overbar carries the meaning.
- **note** · English, panel 4 · "Do the mode count in the same cavity or the photon energy … depend" · It should read "Does …", and "oven" would match the board. · Wording only.
- **note** · Both, panel 4 · "welcher Faktor als einziger die Temperatur T enthält" together with Pilot's bubble · They nearly answer part 2. · This weakens the comic's own check, not the closing task.
- **note** · English, subtitle · "Factors Into Electrodynamics, Quantum Mechanics & Thermodynamics" · A density factors into quantities, one from each field. · Wording only.
- **note** · English, panel 3 heading · The "y" in "Physical" looks clipped. · The word remains legible.

Verdict: approved
