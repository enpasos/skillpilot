# Acceptance · Vom Ofen zur Sonne

| | |
|---|---|
| Block | Vom Ofen zur Sonne (`1ed5d1dd-5274-54ca-b7a3-6359c035192f`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:3904657d154fd162920ef92b8e7070520723c2d0f25476364177a6a9027cf2fe` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `oven-to-sun-path.md` `sha256:71092f3593312c3b82fb6ef1c91014a6184c5ec2b98a6f8e825efb34cd9d9db2`, `oven-to-sun-level.md` `sha256:3bc2ba8af500f35133964ed33bbd3869c84fef77b77e7b3794b3d6a683cea75a`, `oven-to-sun-chat-manual.json` `sha256:77d8076c4a6682def3d5710cdc61ffe0a46fb1c5ece3ac1fd95a806e3175e0e6`, `oven-to-sun-chat-autopilot.json` `sha256:a0ce1e1f5ba42d669222f5cc4269aaee79445978e81baddc03d67a6c0c2a359b` |

The reader’s answer follows unedited.

**Verdict in short:** nothing I found is blocking. I checked the arithmetic by hand. I could not see the images or the MIT exams, so the level judgement rests on the level reading.

## 1. One idea

Yes. The block asks how light reveals a body's temperature, and each goal serves that question:

1. Scaling shows how the whole curve moves with temperature.
2. The peak serves as a thermometer, with its accuracy and assumptions.
3. Total power gives a second temperature, the effective one, and a size.
4. The conversion to wavelength guards against reading the peak on the wrong axis.

The secured prior knowledge and school mathematics are enough for every closing item.

Goal 2 refers forward once, to why the peak per nanometre differs from the peak per hertz. Its procedure (frequency bands, areas under the measured curve) does not depend on that reason. The later topic therefore does not support the earlier step.

## 2. Both editions

I found them correct and equivalent. I compared the four goals, the closing task, the model solution, the ten scoring steps and the cards, and found no difference in data, conditions, deductions or zero rules. Call 3 lists no divergence, so none is left to resolve.

## 3. Closing task

My values are:

| Item | Result |
|---|---|
| 1a | about 3490 K, range 3060–3910 K |
| 1b | radius ratio about 875 (870 with 3500 K) |
| 2a | 47.6 and 89.5 µJ/(m³·nm) |
| 3a | 16-fold height, 32-fold power |
| 4 | 886 K, 1207 K, fraction 0.29 |

The task data fit a Planck curve near 3500 K, and the step points add to 12.

### Omission scripts

Each script gets everything else right. The pass mark is 10.

**`scale`**
- The script treats a black body only (8-fold height), or states "2f, 16-fold" without reasons.
- `dust-scaling` scores 0. `dust-power` scores 0.5, because an own height counts.
- The total is **9.75**, equal to the declared ceiling, so it fails.
- The permitted route "known 8-fold height × 2" is not a bypass. The learner still has to choose the corresponding frequency and apply the extra factor.

**`peak-thermometer`**
- The script never uses peak-to-temperature. In 1a it gives only the frequency window and the distance argument.
- For 1b it gets the star's temperature by inverting Planck's law from the value in item 2, which prior knowledge allows.
- `peak-temperature` 0, `peak-range` 0.25, `distance` 0.25, `dust-peak` 0.5, `star-radius` 0.75.
- `gray-body` scores 1.25, because actual temperature and fraction are missing.
- The other steps are full, for a total of **8.5**.
- The declared 9.5 assumes the script still reads the peak in item 4. It is a valid but loose upper bound, not a false one.

**`effective`**
- The script finds the actual temperature from the peak and the fraction from P/(σAT⁴), but never gives an effective temperature.
- `gray-body` scores 0 under its zero rule. `star-radius` scores 0.75.
- The total is **9.75**, so it fails. The ceiling is correct.

**`wavelength`**
- The script evaluates the finished wavelength law at the star's temperature, or keeps the heights and converts only the frequencies.
- `convert-density` scores 0 and `two-questions` 0.5.
- The total is **9.75**, so it fails. The ceiling is correct.
- Quoting u_λ = u_f·c/λ² without a reason scores 2.0 of 2.25. That skips the justification but still performs the conversion.

### Other methods and small slips

| Performance | Other valid method (score) | Small slip with follow-through |
|---|---|---|
| `scale` | substitute x = hf/(k_BT), so power ∝ T⁵ (12) | 2⁴ taken as 8, then 16-fold power: `dust-scaling` 1.75, `dust-power` 0.5, total 11.5 |
| `peak-thermometer` | T = hf/(2.82 k_B) (12) | T miscalculated as 3050 K, then radius about 1140: `peak-temperature` 1.75, `star-radius` 0.75, total 11.5 |
| `effective` | fraction first, then T_eff = fraction^¼·T (12) | area 10 times too large, T_eff about 500 K, fraction 0.029: `gray-body` 1.75, total 11.5 |
| `wavelength` | converted limits of a 1 nm band, or u_f·f/λ (12) | both per-nm values off by a factor of 10: `convert-density` 1.75, total 11.5 |

Other methods get full credit and slips cost little. The criterion-2 numbers hold.

The secondary half of goals 2 to 4 can be left out and the script still passes:

| Omitted | Score |
|---|---|
| accuracy range | 11.5 |
| range, distance and dust judgement together | 10.75 |
| size inference (`star-radius`) | 11.25 |
| explanation of the two peaks | 11.5 |

I accept this, because each goal's core operation is gated and all of these are asked and scored.

## 4. Level

Comparable, on the evidence of the level reading. Scaling and effective temperature match the named exam parts in demand. The wavelength conversion sits at the lower edge. The peak thermometer has no exam benchmark, and nothing suggests it is too easy for this course.

## 5. Chat path

Both modes are complete, and I found no failed phase.

| Phase | AutoPilot off | AutoPilot on |
|---|---|---|
| Entry | The only offered goal is activated on a request to continue. | The backend's goal is taken up. |
| Instruction | All four goals are saved only after the learner's own work. The numbers are correct. | Same. It also includes a transfer to a different power of f. |
| Pause | Two goals are saved. | Two goals are saved, and goal 3 stays active. |
| Resumption | Options are offered and the learner chooses. | A due card comes first, then the active goal. |
| Assessment | The full task is shown, with no help or verdict before hand-in. | Same. |
| Feedback | 11.75 of 12, which I confirm: the only slip is the final product in 1b, so `star-radius` gets 0.5. | 12 of 12, which I confirm. |
| Next step | The coach picks Part II, the learner does the cards, and the announced closing task starts. | The coach picks the whole course, the backend activates "Einstieg in Teil I", and a card stack follows. |

**Recorded finding:** the manual run has one Unicode "³" in turn 18. The meaning is unaffected, and I accept the decision to keep it as a host-model matter. The autopilot run records no finding.

**Limits of the evidence:**
- The learner model was almost never wrong or stuck, so the coach's remediation was hardly observed.
- The planned slip had no dependent step, so follow-through grading was not exercised in chat.

## 6. Fix items

No reading has a blocking or fix item. The listed items are:

| Item | Source | Status |
|---|---|---|
| (E) `convert-density`: no deduction for not saying which point is higher | path call 2 and level reading | **Resolved** in both editions (0.25). |
| (F) item 1a: black-body assumption and unabsorbed path not stated | level reading | **Declined, and I accept it.** The given data and constant allow only the route that makes this assumption. The follow-up's general scoring reason does not really address a wording remark. |
| English comparison | call 3 | No divergences. |

## Remarks

- **note** · Find the temperature from the peak of a spectrum and assess its accuracy · The reason why the peak per nanometre differs from the peak per hertz comes only in the fourth goal; the band procedure works without it.
- **note** · general · The secondary half of goals 2 to 4 (accuracy and assumptions, size inference, explanation of the two peaks) can each be omitted and the script still passes, since only the core operations are gated.
- **note** · general · The declared peak-thermometer ceiling of 9.5 is loose, because `gray-body` also needs the peak temperature; a script without that skill anywhere reaches at most 8.5.
- **note** · peak-temperature · A learner could use the 0.83 µm from item 2b with the wavelength displacement law; the zero rule names only the frequency proportionality, so graders could differ on this unlikely route.
- **note** · convert-density · "Only the reason or only the statement costs 0.25 each" does not say outright that missing both costs 0.5.
- **note** · convert-density · The zero rule for a "finished formula" does not say how to score a learner who first derives the wavelength law by band conversion and then inserts the temperature.
- **note** · dust-peak · Item 3b is largely recall of the rule stated in goal 2 and its card, and both chats rehearsed almost the same question as "body B".
- **note** · task item 1a · The unstated black-body and no-absorption assumption can stay as it is, because no careful learner reaches a different result.
- **note** · general · The level comparison has no exam benchmark for the peak thermometer and places the wavelength conversion at the lower edge; I could not check the exams or view the goal images myself.
- **note** · chat instruction · For goal 1 the goal image already shows the eight-fold height that the first question asks for, and the manual-mode coach also supplied the doubled frequency.
- **note** · chat instruction · For goal 4 the coach gives the band-energy equation before asking for the conversion in both modes, and in autopilot mode also says that both peak statements are right.
- **note** · chat instruction · In autopilot mode goal 4 was saved as mastered after a symbolic derivation and explanation, without the learner converting any value to a per-nanometre number.
- **note** · chat instruction · In manual turn 15 the coach ties the learner's constant-factor comparison to the grey body, although the learner had referred to scaling.
- **note** · chat instruction · The simulated learner was almost never wrong or stuck, and the one planned slip had no follow-on step, so remediation and follow-through grading remain largely unobserved in chat.
- **note** · chat feedback · One manual-mode turn writes a unit exponent in Unicode instead of TeX; nothing is misread.
- **note** · chat next step · With AutoPilot off, the coach activates the announced next goal on a general "continue" without showing every offered alternative (turns 5 and 21).
- **note** · chat next step · With AutoPilot on, the coach's choice of the whole course sends a learner who has just passed a Part II block back to "Einstieg in Teil I"; choosing Part II, as in manual mode, would have connected better.
- **note** · general · The main texts of path call 2 and the level reading describe the earlier `convert-density` wording, which contradicts the follow-up's "worked in before these readings"; the later check and my own cover the current wording, and the discarded first chat runs could not be checked.

Verdict: approved
