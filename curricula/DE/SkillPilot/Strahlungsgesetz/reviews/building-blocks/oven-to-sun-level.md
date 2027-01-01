# Reading of the level · Vom Ofen zur Sonne

| | |
|---|---|
| Block | Vom Ofen zur Sonne (`1ed5d1dd-5274-54ca-b7a3-6359c035192f`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:c22a0c96ffb8ba47b0ef34bd9cd6673078abf61b6a4e62ebfd5851440a7ec0c4` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block and its prior knowledge, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level comparison: block 11, “Vom Ofen zur Sonne”

I recomputed all model-solution results (3.5·10³ K; 1.3 % and 1.2 % drop at the edges; radius ratio 870; 48 and 90 µJ/(m³ nm); 700 and 740 µJ/m³; n = 2 and factor 32; 2.48·10²⁶ W and 5.18·10³ K). They are correct. The points add to 12, and the stated ceilings are consistent.

## 1. Skills and exam problems

| Skill (items) | Exam problems | Kind of link |
|---|---|---|
| A. Temperature from the peak; why distance drops out (1a) | none | No exam in the set asks about a spectral peak or Wien's law. |
| B. Height accuracy needed for a given temperature accuracy (1b) | none in physics; Spring 2004, Exam 1, Problem 2(d) | Same kind of question only: what data quality a target precision requires. |
| C. Frequency-dependent emitter: scaling, exponent from total power, effect on the peak thermometer (3a, 3b) | Spring 2004, Exam 4, Problem 1(d); Spring 2013, Exam 2, Problem 3(b), (c); Spring 2013, Final, Problems 3(c) and 4(e), (f) | 2004: same skill (a changed spectral power changes the temperature law). 2013 Exam 2: non-black body as a step. Final: same method outside radiation. |
| D. Power, area and temperature; effective temperature (1c, 4) | Spring 2013, Exam 2, Problem 3(a); Spring 2003, Exam 4, Problem 1(c) | Direct: the Stefan–Boltzmann law is the core or a step. |
| E. Per-hertz to per-nanometre, band energies, peak position (2a–c) | Spring 2003, Exam 1, Problem 3(c); density-of-states parts such as Spring 2013, Final, Problems 3(b), 4(b) and Spring 2004, Exam 4, Problem 1(b) | Same mathematical step (transforming a density to another variable). No spectral counterpart. |

## 2. Demand

| Skill | Closing task | Exams | Distance from the block's worked examples |
|---|---|---|---|
| A | Routine, plus a short justification | not examined | Near: the solar example and its distance paragraph |
| B | Reverse question in a new situation, with justification | not examined; the analogue is a forward use of statistics | Far: the lamp example goes from errors to temperature range; 1b goes the other way and needs Planck values |
| C | 3a: new situation, reverse question (find n), justification. 3b: one recall, then judging a claim | Derivation of a spectrum or total energy and its temperature dependence; forward direction | 3a is moderate: the text says how to treat another power, but the step from total power to n is new. The first half of 3b is stated in the text. |
| D | 1c: routine, solved for the radius. 4: new situation and judging a claim | Routine to application; symbolic energy balance | 1c is very near (half-temperature star). 4 is moderate (the grey-body example has only one temperature). |
| E | 2a: routine with justification. 2b, c: new band definition and explanation | Derivation of a transformed density as a function | 2a is near (10 nm table); 2b, c are moderately far |

## 3. Steps and workload

Minutes are my estimate for a learner who has just finished the block. The material gives no exam durations, so the exams are compared by points only (each exam with a stated split has 100).

| Item (task points) | Elementary steps | Minutes | Closest exam part and its points |
|---|---|---|---|
| 1a (0.75) | 3 | 4 | no counterpart |
| 1b (2.25) | 7 | 15–20 | Spring 2004, E1, P2(d): part of a 40-point problem |
| 1c (0.75) | 3 | 5 | Spring 2013, E2, P3(a): 10 |
| 2a (0.5) | 6 | 8 | Spring 2003, E1, P3(c): part of 35 |
| 2b, c (2.25) | 6 | 10 | none close |
| 3a (2.75) | 6 | 10 | Spring 2004, E4, P1(d): part of 35; Spring 2013, E2, P3(b): 10 |
| 3b (0.5) | 4 | 6 | Spring 2013, E2, P3(c): 10 |
| 4 (2.25) | 5 | 10 | Spring 2013, E2, P3(a): 10; Spring 2003, E4, P1(c): part of 35 |

The total is about 70 minutes.

## 4. Judgement per skill

- **A: comparable.** It is a warm-up part, like the opening parts of the exam problems. There is no direct counterpart.
- **B: above.** It asks for a reverse argument with numerical evaluation and two opposing errors. Nothing in the exams asks as much on this kind of point.
- **C: comparable.** The exams need more calculus, which the course excludes. 3a makes up for this with an inverse question and an explicit justification.
- **D: comparable.** 1c is light. Item 4 is at least as demanding as the Stefan–Boltzmann parts of the exams.
- **E: comparable.** The exams ask for a more general transformation. The task adds a transfer to another kind of band and an explanation. Whether passing proves the conversion is a separate matter (first finding).

## 5. Connecting block

This does not apply here.

## Findings

- **blocking** · Item 2a, step `convert-density`, performance `wavelength` · A script with a wrong conversion (for example without the factor c/λ²) and everything else right scores 11.5 of 12 and passes. Item 2b does not catch this, because a band 1 % wide in wavelength is also 1 % wide in frequency, so 700 and 740 follow from u_f·0.01 f without any conversion to per nanometre. Possible repairs: make 2b depend on u_λ (bands of a fixed width in nanometres), or make the conversion indispensable. · Reason for the label: passing does not prove the operation named in the title of goal 4.
- **listed** · Items 1a and 3b, goal “Aus dem Gipfel …” · The precondition of the peak thermometer is never needed to pass: a script that calls the dust temperature correct loses at most 0.5 P. The direction “too high” can also be recalled directly from goal text 2 and card 2. · Reason for the label: the precondition is still asked and graded, and the central part of the goal (temperature with accuracy) is indispensable through `flat-peak`.
- **listed** · Item 2, given data · 340 and 206 µJ/(m³ THz) belong to about 3500 K, whose peak is near 206 THz. For a peak at 205 THz (3486 K), Planck's law with the task's constants gives about 336 and 203. · Reason for the label: the deviation is 1–2 % and changes no comparison or conclusion the learner has to draw.
- **listed** · Step `flat-peak` · The criterion requires the reason “temperature proportional to peak frequency”, but this is not in its list of zero-point conditions and no partial credit is named for leaving it out. For a script that simply sets the edges at ±10 %, the wording leaves 2.25 or 0 open. · Reason for the label: setting those edges for a 10 % temperature error applies the proportionality, so a careful grader can accept it.
- **listed** · Step `spotted-star`, explanation · A numerical disproof answers the question fully: 5050 K over the whole area gives 2.25·10²⁶ W instead of 2.48·10²⁶ W. The criterion names only the argument about the weighting by T⁴, with 0.5 P at stake. · Reason for the label: the clause on equivalent correct ways covers it, though naming it would be safer.
- **listed** · Step `spotted-star`, zero-point clause · “No points unless T_eff comes from the total power”, combined with the rule that such clauses override partial points, sits awkwardly with the −0.25 for averaging T⁴ without stating the power. · Reason for the label: the criterion says explicitly that averaging T⁴ is the same thing, so a careful grader gets it right.
- **note** · Step `flat-peak`, rounding · Rounding the lower-edge x = 2.54 to 2.5 gives a drop of 1.7 % instead of 1.3 %, and about 0.85 % per height. Asking for three digits in x would avoid this. · Reason for the label: it arises only from coarse rounding, and the two-error argument is still visible.
- **note** · Item 1c · It is very close to the half-temperature star in goal 3. · Reason for the label: it is a routine part, and item 4 carries the transfer for this skill.

Overall level: comparable
Verdict: not confirmed

## One question on the corrections

**Yes, the verdict has to change.** The one blocking finding is removed, and I find no new one.

## 1. The blocking finding

It described a script with a wrong conversion (for example without the factor c/λ²) and everything else right, which scored 11.5 and passed.

`convert-density` is now part of `band-widths` (2.75 P), which gives no points if the conversion uses neither c/λ² nor converted band limits. The script now scores 0.5 + 0.25 + 2.25 + 0.75 + 0 + 2.75 + 0.5 + 2.25 = **9.25** and fails. A script that leaves out 2a gets the same. **Removed.**

## 2. The changed passages

**Recomputed.**
- The step points add to 12.
- The ceilings are 9.25 (`scale`), 9.75 (`peak-thermometer`), 9.75 (`effective`) and 9.25 (`wavelength`).
- The results are 47 and 88 µJ/(m³ nm), and about 690 and 730 µJ/m³.
- The relative drops at the range ends are 1.30 % and 1.16 %, so half the smaller one is 0.58 %.
- The 5050 K check gives 2.25·10²⁶ W.
- In part A, the maximum at y = 4.97 and the lamp temperatures are correct.

**Grading.**
- `flat-peak` now settles the ±10 % edges, the use of one or both ends, and which difference counts.
- `spotted-star` now accepts the numerical check and the T⁴ average consistently.
- In `dust-scaling`, accepting 16·2ⁿ = 64 is sound. The extra factor 2ⁿ and the inference from total power are still required.

**Taught and asked.** Both range ends, the justification of the conversion and the explanation using the bands are all asked for in the task. The merged step makes more points depend on one explanation, which follows the course's rule for core steps.

**Languages.** They agree, apart from one small shift listed below.

**Difficulty.**
- Passing item 2 is now harder, because the conversion is indispensable.
- Item 1b is slightly more guided. The task states the measuring situation and the precision to use, and the lamp example spells out the two opposite errors.
- Items 3a and 4 accept a little more.

None of this moves the task away from the level of the exams.

## 3. The rest of the earlier answer

The corrections also dealt with its remarks on the given data, the `flat-peak` wording, both `spotted-star` points and the rounding. The remark on the peak thermometer's precondition still holds as a listed point. I see no reason to doubt the skill-by-skill comparison. Skill E now rests on a conversion that passing really requires.

## Findings

- **listed** · `band-widths`, zero-point clause · "weder den Faktor $c/\lambda^2$ noch umgerechnete Bandgrenzen benutzt": a learner could instead derive T from 205 THz and evaluate the wavelength form of Planck's law, taught in goal 4. This gives correct values but literally earns nothing. · Reason for the label: the task says "Rechne beide Werte … um", so recomputing from T is a remote route that does not convert the given values.
- **listed** · `band-widths`, English edition · "A statement in words is enough" against German "Diese Aussage zählt in Worten". The English can be read as accepting any verbal statement. · Reason for the label: the preceding sentence and "Merely calculating widths is not enough" show which statement is meant.
- **listed** · Items 1a and 3b · `dust-peak` (0.5 P) is still the only place where the learner must apply the peak thermometer's precondition to reach a judgement, and a script can lose it and pass. · Reason for the label: the precondition is asked and graded, and the core of the goal (temperature with accuracy) is indispensable through `flat-peak`.
- **note** · Item 2, data · "$337$ … $203$": unrounded constants give about 337.0 and 203.6, and the task's constants about 335.7 and 202.6. · Reason for the label: the differences are below 0.5 % and change no conclusion.
- **note** · `flat-peak` · "Voll zählt die Hälfte des kleineren Unterschieds … und ebenso jeder kleinere Wert": a statistical combination of the two errors (about 0.8 %) is not addressed. · Reason for the label: the course argues with worst-case errors, so this answer is unlikely.
- **note** · Item 1c · "Wievielmal so groß wie der Radius der Sonne ist sein Radius?" stays close to the half-temperature star in goal 3. · Reason for the label: it is a routine part, and item 4 carries the transfer.

Overall level: comparable
Verdict: confirmed
