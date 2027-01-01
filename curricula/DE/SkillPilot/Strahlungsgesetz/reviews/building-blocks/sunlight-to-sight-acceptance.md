# Acceptance · Vom Sonnenlicht zum Sehen

| | |
|---|---|
| Block | Vom Sonnenlicht zum Sehen (`51af4a3c-d316-544b-83f1-978852219c41`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:6a10108762ffb7a59c72f48a3435ab8cb2f736537478609d59a8f0f6d4ff345a` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 was the approval: it assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. After that, passages in earlier blocks changed, which are prior knowledge here. The block, the reading of its level and both conversations stayed exactly as they were. Call 2 got the approval, the changed passages in both languages, the answer of the path reader about them and the block, and gave the verdict again. |
| Inputs of call 1 | `sunlight-to-sight-path.md` `sha256:36d878b31d91059ccf99bbea7e30473cbc1624dd3bb0a0eebe4249e6e0c6e5e5`, `sunlight-to-sight-level.md` `sha256:d4ac65e23fa1c5c751b520a15fadc396f46d19cbada4a2b8c2e09a8a55e0067a`, `sunlight-to-sight-chat-manual.json` `sha256:cd6e6c3310cf0e5db12bebff3ba0864b46d4826fba975640b8fe76997e41ee50`, `sunlight-to-sight-chat-autopilot.json` `sha256:6434fc6576f1eeb00c452837662800c9d505eabb3eaa4d8d86e52f1b6dde802c` |
| Inputs of call 2 | `sunlight-to-sight-path.md` `sha256:3bbe319f3ccf7ef662c18e6d050dcd431a0f965d01efde80be4b39de26619384`, `sunlight-to-sight-level.md` `sha256:d4ac65e23fa1c5c751b520a15fadc396f46d19cbada4a2b8c2e09a8a55e0067a`, `sunlight-to-sight-chat-manual.json` `sha256:cd6e6c3310cf0e5db12bebff3ba0864b46d4826fba975640b8fe76997e41ee50`, `sunlight-to-sight-chat-autopilot.json` `sha256:6434fc6576f1eeb00c452837662800c9d505eabb3eaa4d8d86e52f1b6dde802c` |

The answers follow unedited.

## Call 1 · the approval

## 1. One idea

The block teaches one idea: whether light reaches us and is seen depends on its frequency. The Sun's gas, the Earth's air and the eye are three stages of that question. The path can be walked with the secured prior knowledge. The least prepared step is 1b: transmitted light plus the layer's own emission. It combines the stated 45 %, goal 1 and the absorption–emission rule from the oven-hole goal.

I recomputed the lessons, and all values hold:

- **Line example:** x = 4.14 and 4.80, brightness ratio 0.51; the backward case gives 4.5·10³ K.
- **Strips and bands:** 60 % against 65 %; the band shares are 4, 53, 81, 0.5 and 95 %; 1000/1348 = 74 %; x ≈ 36 for air at 1400 nm.
- **Eye:** 5.0, 3.6, 2.8 and 2.0·10⁻¹⁹ J; 341 THz corresponds to 880 nm.

## 2. Both editions

I compared the goal texts, task, solution, scoring and cards. I found no error of substance and no difference in meaning. The conditions, deductions and exclusions agree.

## 3. Closing task

- **1b:** the sand radiates 1.33·10⁻¹¹ W/(m² Hz), the remainder is 1.02·10⁻¹², and T = 225 K. The wrong routes give 281, 206, 232 and, without subtraction, 317 K.
- **1c:** 62 W/m² (58 without the −1).
- **2:** 332 and 223 W/m², 67 %; photons 64 %.
- **3a:** energy ratio 14.3; x ≈ 69.
- **Points:** 2.25+2.25+1+0.5+2.25+0.5+1+2.25 = 12.

| Performance | Best script without its core | Another valid method | Small slip, later work correct |
|---|---|---|---|
| `cooler-layer` | 1a: "remainder of the sand's light", all else right: **9.75** | Also finds about 210 K for the emitting air: **12** | "Great height" omitted: **11.75** |
| `layer-temperature` | No subtraction, 7.0·10⁻¹² = 0.55·B(T): **9.75** | Same steps with mean photon numbers, 225 K: **12** | eˣ−1 = 114 instead of 104, then 241 K: **11.5** |
| `band-share` | Strip shares averaged (59 %), 2c right: **9.75** | Strip shares weighted by outside power; photons by dividing by hc/λ: **12** | 0.34·700 = 248, then 65 % and 62 %: **11.5** |
| `photon-by-photon` | `other-eyes` fails at the pit organ: **9.75**. No single-photon idea at all: 9.0 | Compares 30 THz with 430 THz: **12** | 10 µm energy off by a power of ten, conclusion unchanged: at least **11.5** |

All scripts without a core stay below 10 and within the declared ceilings of 9.75. No indispensable performance can be bypassed.

## 4. Level

The verdict is supported, but more narrowly than "comparable" suggests. Only 1b and 1c (3.25 points) have an exam counterpart in content. The other items are compared in form only or not at all, and two skills are rated partly or wholly below. I cannot check the exam descriptions. My own reading is that 1b is a long chain on a new situation and 2b asks for real transfer. I see no reason to overturn the verdict.

## 5. Chat path

**Without AutoPilot**

- **Entry and instruction:** clean. All three goals were saved after the learner's own work showed the ability.
- **Pause and resumption:** resumed at the right goal.
- **Closing task:** presented in full, with no help or judgement before the hand-in.
- **Feedback:** 12/12 is correct under the rubric. The planned slip (232 K) lies inside the stated window. The coach named the arithmetic error and gave the right value.
- **Next step:** follows the learner's choices.
- **Errors:** the coach accepted two faulty statements while teaching (turns 2 and 7, see Remarks).

**With AutoPilot**

- **Entry and instruction:** all three goals were justly saved.
- **Pause and resumption:** resumed correctly, with the due card first.
- **Closing task:** complete, with no prior help.
- **Feedback:** 11.75 is correct, since the factor 1000 costs only the 0.25 multiplication step. The later explanation about reindeer is right.
- **Next step:** follows the area the learner chose.

**Practice against the task** (both conversations)

- **`cooler-layer`:** the Sun's dark-line argument was practised. Moving it to sand and air, and rejecting the "leftover" claim, was not.
- **`layer-temperature`:** inverting an occupation ratio was practised. A mixture and a partly absorbing layer were not.
- **`band-share`:** the area share was practised with two strips. Photon counting was not.
- **`photon-by-photon`:** single photon, no saving up, and UV with bees were practised. The pit organ's adding-up was not.

So no core step can be earned just by repeating practised work.

## 6. Items of the readings

| Item | Status | My judgement |
|---|---|---|
| Path: partly transparent glowing layer (first blocking, then listed) | Task now states "absorbs the rest" and equilibrium; lessons unchanged | Accept: all pieces are secured, and combining them is the transfer 1b tests |
| Path: reindeer rejection without energy reason (blocking) | Corrected: "counts as not judged" | Settled |
| Path: thin gas against equilibrium in high air | Settled for 1b, left for 1a and 1d | Accept: the measured weakness still leads to colder air, and 1d states the temperature order |
| Path and level: pit organ, energies "add up" | Criterion now accepts "in substance"; goal 3 unchanged | Accept: school-level energy bookkeeping |
| Path: misconception rule against the 0.5 for missing 55 % | Left | Accept: the specific criterion names the case and its cost |
| Level: early rounding gives 234 K | Window widened to 215–235 K | Settled |
| Level: 1d reason may look copied from the stem | Left | Accept: saying that this air is the source is the learner's own step |
| Level: reindeer reason given only in a) | "Anywhere in the submission" covers the reason | Accept: naming the lens as the real difference rejects the claim |
| Level: single-photon wording in a) for the pit organ | Left | Accept: "one sand photon has too little energy" says the same in substance |

## Remarks

- **listed** · without AutoPilot, turn 7 · The coach approved "Das Eigenleuchten der Luft ist damit etwa \(10^{-15}\)-mal so groß wie das Sonnenlicht" with "Alle vier Teile sind richtig". This compares occupations only and ignores that sunlight arrives from a tiny solid angle. The ratio of fluxes is nearer 10⁻¹⁰. · Reason for the label: it is the learner's aside beyond the goal, not block text. "Negligible" remains right, and no card or closing step rests on it.
- **listed** · without AutoPilot, turn 2 · The learner wrote "Die Mitte wäre bei etwa 5500 K" and placed 5800 K "etwas unterhalb der Mitte"; the coach answered "gut eingeordnet". The lesson gives only the end temperatures, and they do not justify an even fall with height. · Reason for the label: the calculated temperature is right, and nothing later asks for heights.
- **listed** · with AutoPilot, turns 11 and 15 · "Unsere Sehfarbstoffe sind nur für den Bereich etwa 400 bis 700 nm gebaut" and later "haben unsere Sehfarbstoffe dort kaum Empfindlichkeit" were not corrected at the time. · Reason for the label: the learner also names cornea and lens, which earns the points, and turn 16 says that people without a lens partly perceive UV.
- **listed** · both conversations, turn 5 and the single-photon turns · Teaching covered parts of the task, for example "Welcher Anteil des Lichts in diesem Band kommt am Boden an?" (2a) and the UV question with bees (close to 3c). · Reason for the label: each core step also needs something not practised (see section 5).
- **listed** · scoring `layer-temperature` · "values between 215 and 235 K count in full" also absorbs a final arithmetic slip, although the stated reason is rounding. · Reason for the label: the window is explicit, so careful graders following it agree.
- **note** · level reading · "comparable (form only)" carries most of the points. · Reason for the label: it limits the strength of the evidence but shows no defect in the block.

Verdict: approved

## Call 2 · one question on the changed prior knowledge

**No, the approval does not have to change.**

## 1. The changed passages

The only change is the added remark on lattice points with a zero half-wave number, in the mode-counting text.

**It is correct.** A cavity mode with three non-zero half-wave numbers has two polarizations. With exactly one zero, only one field direction satisfies the wall condition. With two zeros, none does. The main count stays 2·⅛·4πr²Δr = πr²Δr.

**The neglect is justified.** The octant shell holds about πr²Δr/2 lattice points, and its three boundary faces about 3πrΔr/2. The affected share is therefore about 3/r. For a 1 m cube at 5·10¹⁴ Hz, r = 2Lf/c ≈ 3.3·10⁶, so the share is about 10⁻⁶.

**The block is unaffected.** It relies on the resulting mode density 8πf²/c³, through the Planck formula in the task and "Modendichte und Energie je Photon sind bei gleicher Frequenz gleich". That result is unchanged. The addition contradicts nothing in the block. It works through none of the four indispensable performances: emitting cooler gas, Planck inversion for a mixed signal, band shares, or what eyes see.

**German and English have the same meaning**, including "genau eine / exactly one", "eine Mode statt zwei / only one mode instead of two" and the large-shell condition.

## 2. The answer about the path

It raises nothing against the approval. It reports that its one blocking finding, the reindeer rejection without an energy reason, is removed. The approval already judged the corrected rule ("gilt die Behauptung als nicht beurteilt"). The script in question now gets 12 − 2.25 = 9.75 and fails.

Its ceilings agree with the approval's. Its "at most 9.25" and the approval's 9.0 for a missing single-photon idea differ only in how much of `dark-sand` the script keeps (0.5 or 0.25). Both fail.

The points it carries over (thin gas in 1a, snake answered with "warmth") concern unchanged text, and it rates neither as blocking.

## 3. Everything else

I spot-checked the numbers that carry the verdict, and they agree:

| Item | My values |
|---|---|
| 1b, correct route | 225 K |
| 1b, wrong routes | 281 K (raw value), 206 K (no 55 %), 232 K (divided by 45 %), 317 K (no subtraction) |
| 1c | 62 W/m², or 58 without the −1 |
| 2a, 2b | 67 % and 64 % |
| Line example in the lesson | 0.51 and 4.5·10³ K |

On practice against the task, 1a is the closest to the lesson. It still asks the learner to carry the Sun argument over to carbon dioxide at 20 THz and to reject the "transmitted remainder" explanation. That is more than the same work with other numbers. The `band-share` and `other-eyes` core steps also each need something the lessons do not work through (photon counting, the pit organ).

I see no reason to doubt the approval. I did not have the conversations or the level reading, so for those I rely on its account and have not checked it.

## Remarks

- **note** · approval, section 5, compared with the lesson of goal 2 · The approval says of `cooler-layer` that "Moving it to sand and air […] was not" practised, but does not mention that the lesson already says of the air: "Leuchtet die Luft nicht auch selbst? Doch, so wie das Gas der Sonne." · Reason for the label: this gives away only that air emits. The learner must still decide that practically no sand light gets through at 20 THz and that the emitting air is high and colder.

Verdict: approved
