# Reading of the level · Vom Ofen zur Sonne

| | |
|---|---|
| Block | Vom Ofen zur Sonne (`1ed5d1dd-5274-54ca-b7a3-6359c035192f`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:3904657d154fd162920ef92b8e7070520723c2d0f25476364177a6a9027cf2fe` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review: closing task "Vom Ofen zur Sonne"

I recalculated the numbers in the model solution and found no error. The points add to 12, and the four stated ceilings are correct.

## 1. Skills

| Skill | Task items | Direct exam comparators | Exam use as a step |
|---|---|---|---|
| **S1** Carry a radiation curve and its total power to another temperature by scaling, with a modified frequency dependence | 3a | Nearest: 2004 Exam 4, Problem 1(d). Related: 2013 Exam 2, Problem 3(b), 3(c) | 2013 Final, Problem 3(c), 4(e), 4(f) |
| **S2** Temperature from the spectral peak, with its accuracy and assumptions | 1a, 3b, part of 4 | None | None found |
| **S3** Effective temperature and size from power and area | 1b, 4 | 2013 Exam 2, Problem 3(a); 2003 Exam 4, Problem 1(c) (the linked practice) | 2013 Exam 2, Problem 3(c) |
| **S4** Convert a spectral density from frequency to wavelength and explain the shifted peak | 2a, 2b | None | 2013 Final, Problem 3(b), 4(b); 2004 Exam 4, Problem 1(b), 2(c); 2003 Exam 4, Problem 2(b) |

How necessary each skill is in the comparators:
- **2004 Exam 4, Problem 1(d):** asks how the total radiation law changes in a modified setting. Isolating the temperature dependence is a necessary intermediate skill, although no point-by-point mapping of the curve is requested.
- **2013 Exam 2, Problem 3(b), 3(c):** treat a frequency-selective surface by integration. Scaling is not required.
- **S4 step problems:** they build a density of states in a new variable. Differentiating a cumulative count is an equally valid method, so they do not strictly require a band-by-band conversion.

## 2. Demand

| Skill | SkillPilot demand | MIT demand |
|---|---|---|
| S1 | Moderate transfer to a selectively emitting body, with required justification. No reverse question. The goal text already announces the technique for a changed power of frequency. | 1(d) of 2004 Exam 4 follows the learner's own derivation of the modified spectrum. 2013 Exam 2, Problem 3(b), 3(c) need integration and a link between absorption and emission. |
| S2 | One routine division, a judgement of the uncertainty range, two short justifications (distance, direction of the error). | No benchmark. |
| S3 | Routine inversion, a reverse question (size from power), and a combination that yields the emitting fraction. | 2003 Exam 4, Problem 1(c) is a single direct application. 2013 Exam 2, Problem 3(a) asks for a symbolic radiative steady state between two bodies, which needs more modelling and less inversion. |
| S4 | Numerical application of a taught relation with justification, then resolution of an apparent contradiction. | The step problems require the learner to set up the change of variable, symbolically. They do not ask for an explanation of a shifted maximum. |

## 3. Steps and workload

There are about 20 to 22 elementary steps, depending on how finely one counts. These are estimates for a well-prepared school leaver, including reading and writing.

| Scoring item | Rationale | Minutes |
|---|---|---|
| `peak-temperature` | read the maximum, one division | 1.5–3 |
| `peak-range` | judge which heights are compatible, two divisions | 2–4 |
| `distance` | one sentence | 1–2 |
| `star-radius` | fourth power, ratio, root | 3–5 |
| `convert-density` | justify, two wavelengths, two factors, compare | 7–12 |
| `two-questions` | short written explanation | 3–5 |
| `dust-scaling` | recognise the extra factor, argue the mapping | 5–9 |
| `dust-power` | height times width | 2–3 |
| `dust-peak` | verdict and reason | 2–4 |
| `gray-body` | unit conversion, fourth root, peak temperature, fraction | 6–10 |
| **Total** | | **32.5–57** |

MIT scale, taken proportionally from points and only approximate:

| Comparator | Marked group | Points | Minutes |
|---|---|---|---|
| 2013 Exam 2, Problem 3(a), 3(b), 3(c) | each part marked separately | 10 each | about 9 each |
| 2003 Exam 4, Problem 1 | (a)–(d) together | 35 | about 32 |
| 2004 Exam 4, Problem 1 | (a)–(d) together | 35 | about 32 |
| 2013 Final, Problem 3 | (a)–(d) together | 20 | about 36 |
| 2013 Final, Problem 4 | (a)–(f) together | 20 | about 36 |

The closing task is about as much work as one to two whole MIT problems. It has no time limit, so the workload is fair.

## 4. Judgement

- **S1: comparable.** The task needs less calculus than the strongest MIT neighbours. It asks for a more explicit scaling argument, applied to a body the learner has not seen worked.
- **S2: not below.** The six papers neither examine this skill nor use it as a step, so its level cannot be measured against them. Nothing supports calling it too low.
- **S3: comparable.** It is clearly above the linked single-step practice. Against 2013 Exam 2, Problem 3(a), it has less symbolic modelling but more reverse and combined reasoning.
- **S4: comparable, at the lower edge.** The mathematical step is of the same kind and size as the changes of variable in the exams. Its transfer is weak, because the relation is the taught one. The required justification and the contradiction to resolve partly make up for this.

## 5. Connecting block

Not applicable. This is an ordinary building block, not a part exam.

## Findings

- **note** · general · No problem in the six papers examines or uses finding a temperature from a spectral peak, or judging its accuracy, so this level has no MIT benchmark. · Reason for the label: it limits the comparison but shows no shortfall in the task.
- **note** · card "Wie rechnet man $u_f$ in $u_\lambda$ um, und warum liegen die Gipfel an verschiedenen Stellen?" · The card and goal text give the conversion used in 2a, and a missing justification costs only 0.25 points, so recall earns most of `convert-density`. · Reason for the label: transfer is weak, but the operation is not clearly below the changes of variable the exams use as steps.
- **note** · general · Each task item has a close model in the goal texts (uncertainty range, star size, grey body, changed power of frequency, condition for the peak thermometer), so the task is mostly near transfer. · Reason for the label: it concerns the height of the demand, and no skill falls clearly below the exams for this reason.
- **note** · step `dust-scaling` · The strongest related exam parts treat a selective surface by integration, while the task asks only for a scaling argument. · Reason for the label: integration is not needed for the skill this goal states, and the required justification keeps the demand comparable.
- **note** · step `peak-temperature` · A single division carries 2.25 points, while the more thoughtful range, distance and error-direction judgements carry 0.25 to 0.5 points each. · Reason for the label: this is about the distribution of points, and no correct work is lost.
- **note** · step `gray-body` · Without the effective temperature the whole step scores nothing, even if the real temperature from the peak is correct. · Reason for the label: the effective temperature is explicitly asked and is the core performance, and equivalent routes to it are protected by the general rule.
- **listed (E)** · step `convert-density` · The step states no deduction for a script that converts and justifies correctly but does not say which point is higher, so graders could differ on such a script. · Reason for the label: only an incomplete script is affected, and a learner who answers every question is graded correctly.
- **note** · step `convert-density` · Computing both values from the taught wavelength form of the law and the star's temperature scores nothing. · Reason for the label: the task explicitly asks to convert the two given values, and the temperature is only roughly known, so this is not an equivalent route.
- **listed (F)** · task item 1a · The item does not say that the star is to be treated as a black body (or as emitting a constant fraction) with no selective absorption on the way; only 1b mentions a black body. · Reason for the label: the only route the data and the given constant allow already makes this assumption, so no careful learner reaches a wrong result.
- **note** · general · The only linked practice, 2003 Exam 4, Problem 1(c), is a one-step application well below the closing task and touches only S3. · Reason for the label: it concerns practice material, not the level of the closing task.
- **note** · general · The English edition was not supplied, so differences between the editions could not be checked. · Reason for the label: this is a limit of the review, not an observed divergence.

Overall level: comparable

Verdict: confirmed

## One question on the correction

The author worked the blocking finding into the scoring. A fresh session of the same reader got the answer above, the changed passages in both languages and the current block.

## Step `convert-density`

German, now (2.25 points): Rechnet die Höhen um, weil die Energie in einem schmalen Band dieselbe bleibt, mit $\Delta f\approx c\,\Delta\lambda/\lambda^2$ oder mit umgerechneten Bandgrenzen. Erhält rund $48$ und $90\,\mathrm{\mu J/(m^3\,nm)}$ und damit bei $0{,}83\,\mathrm{\mu m}$ die höhere Kurve. Fehlt nur die Begründung oder nur die Angabe, wo die Kurve höher ist, kostet das je $0{,}25$. Wer die Höhen beibehält und nur die Frequenzen in Wellenlängen umrechnet, erhält nichts. Auch wer die Werte über der Wellenlänge aus einer fertigen Formel und der Temperatur des Sterns berechnet, hat nichts umgerechnet und erhält hier nichts.

English, now (2.25 points): Converts the heights because the energy in a narrow band stays the same, with $\Delta f\approx c\,\Delta\lambda/\lambda^2$ or with converted band limits. Obtains about $48$ and $90\,\mathrm{\mu J/(m^3\,nm)}$ and thus the higher curve at $0.83\,\mathrm{\mu m}$. If only the reason is missing, or only the statement of where the curve is higher, that costs $0.25$ each. Anyone who keeps the heights and only converts the frequencies into wavelengths earns nothing. Anyone who calculates the values over wavelength from a finished formula and the temperature of the star has not converted anything either and earns nothing here.

## Answer to the question

Review of the change to step convert-density

**Blocking findings of the earlier answer**

There were none, so no blocking finding needed resolving in either language. Two of its other findings concern this step:

- "listed (E)", no deduction for leaving out which point is higher: resolved in German and English. That omission now costs 0.25.
- The note that computing from the wavelength form of the law scores nothing: both editions now say so explicitly, so graders no longer have to infer it from "convert".

Its remaining notes and "listed (F)" are not touched by the change.

**Check of the changed passage**

- **Correctness:** At 205 THz the wavelength is about 1.46 µm, and 340 × 0.140 gives about 48 µJ/(m^3 nm). At 361 THz it is about 0.83 µm, and 206 × 0.435 gives about 90 µJ/(m^3 nm). The higher value is at 0.83 µm.
- **Equivalence:** The German and English versions state the same requirements, deductions and two zero-point cases. I could compare only this passage, since the rest of the English edition was not supplied.
- **Formula route:** The task asks the learner to convert the two given values. Evaluating a ready-made law at the star's temperature does not do that, so awarding nothing is consistent with the task and the goal.
- **Points:** The step is still worth 2.25, and the steps still add up to 12.

**Indispensable performances**

| Performance | Ceiling | Below pass mark 10 |
|---|---|---|
| scale | 12 − 2.75 + 0.5 = 9.75 | yes |
| peak-thermometer | 12 − 3.5 + 1 = 9.5 | yes |
| effective | 12 − 3 + 0.75 = 9.75 | yes |
| wavelength | 12 − 2.75 + 0.5 = 9.75 | yes |

For wavelength, both a script that keeps the heights and one that uses the finished law get nothing on convert-density. At most they earn the 0.5 of two-questions, so neither passes.

**Remaining notes**

- **note, convert-density, both omissions:** "nur ... oder nur" ("only ... or only") does not spell out the case where both the reason and the comparison are missing. I read "je 0,25" ("0.25 each") as a total deduction of 0.5, giving 1.75. This could be stated outright: "Fehlen beide, kostet das zusammen 0,5." / "If both are missing, that costs 0.5 in total."
- **note, convert-density, self-derived law:** A script might derive the wavelength law itself, with the band-energy reason, and then insert the temperature. The sentence speaks of a "finished" formula and does not expressly cover this. It is an unlikely route when both frequency values are already given.

Verdict: confirmed
