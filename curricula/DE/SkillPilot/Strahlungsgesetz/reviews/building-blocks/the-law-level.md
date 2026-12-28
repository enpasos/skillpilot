# Reading of the level · Das Gesetz aus drei Faktoren

| | |
|---|---|
| Block | Das Gesetz aus drei Faktoren (`56366ec8-72b0-5eec-bc2f-272b2550aefb`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:00d78151a752f171fa0ec15759e3dbe583e035c96edb0eec6b1eb2fb4ff9b2ba` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review of the closing task "Das Gesetz aus drei Faktoren"

I recomputed the official solution by hand, and its results and formulas are correct. The point values add to 13, and each of the four indispensable ceilings is 10.75. Every asked result carries a point. I had only the German texts, so I could not check the editions against each other. No MIT problem is linked to this block as practice.

## 1. Skills

| Skill (task item) | MIT problems examining it |
|---|---|
| S1 Tie each error in a formula to a false assumption (1a) | None directly. Deciding the polarisation count is a necessary step in 2004 Exam 4, Problem 1(b). |
| S2 Count standing-wave modes and get a density per frequency (1b) | 2004 Exam 4, Problem 1(a), (b). Related counting for other waves or particles: 2013 Final, Problem 3(a), (b); 2013 Final, Problem 4(a), (b); 2003 Exam 4, Problem 2(a), (b); 2004 Exam 4, Problem 2(a)–(c). |
| S3 Derive the mean photon number from the Boltzmann factor (1b) | None requires it. The oscillator result is supplied with 2013 Exam 2, the 2013 Final and 2004 Exam 4. Nearest: 2013 Final, Problem 2(a), (b), (d). |
| S4 Assemble the spectrum (1b) | 2004 Exam 4, Problem 1(c). As a step: 2013 Final, Problem 3(c) and 5(a). |
| S5 Transfer to a new wave system (1c) | 2004 Exam 4, Problem 1(a)–(c); 2013 Final, Problem 3(a)–(c). |
| S6 Decide on the curve's shape and justify it (1c) | None for a thermal spectrum. Nearest: 2013 Final, Problem 3(b), (d). |
| S7 Both limits and the peak (1d) | 2003 Exam 4, Problem 3(c); 2013 Exam 2, Problem 2(c). Both concern other quantities. |
| S8 Numerical photon number and band energy (2a) | None numerical. A symbolic energy rate over a frequency range: 2013 Exam 2, Problem 3(b). |
| S9 Solve for the temperature (2b) | 2013 Exam 2, Problem 3(a), (c), without inverting an exponential. |
| S10 Judge the accuracy of an approximation (3a, 3b) | None. 2013 Exam 2, Problem 3(b), (c) applies a supplied approximation under a stated condition. |

## 2. Demand

- **S1:** The task asks for justification in reverse, from a faulty formula back to its assumption. The exams have no such question. Both assignments are explained in the course text.
- **S2:** In 3D this is a rehearsed derivation, and the lattice-point representation is given. 2004 Exam 4, Problem 1(a), (b) asks the student to set up the allowed modes and apply them in a changed geometry. That is more transfer than 1b.
- **S3:** This is a real derivation that the exams never ask for. 2013 Final, Problem 2 asks for mean excitation numbers only in limiting regimes.
- **S4:** Routine on both sides.
- **S5:** This is transfer. The learner must get the allowed modes from the boundary condition and redo the count. 2004 Exam 4, Problem 1 is harder in its geometry and in that the polarisation count must be worked out. Its part (d) concerns total radiation, which is not a goal of this block, so I do not count it.
- **S6:** A short justification about a new curve. The exams ask for sketches and short explanations, but not this.
- **S7:** Two limits and an existence argument for the peak. The closest match, 2003 Exam 4, Problem 3(c), also asks for two limits, plus a sketch. The SkillPilot argument is verbal only.
- **S8:** Routine numerical chain with unit handling. The exams are symbolic.
- **S9:** A reverse question with an exponential inversion and a justification against proportional reasoning. This goes beyond the power-balance solving in 2013 Exam 2, Problem 3.
- **S10:** A quantitative error bound and a validity decision. No exam asks for this, although the course text already works out nearly the same cases.

## 3. Steps and workload

By my count there are about **33 solution steps**: 1a has 2, 1b 7, 1c 5, 1d 3, 2a 5, 2b 4, 3a 4 and 3b 3.

Estimated time for a well-prepared learner (my estimate, uncertain for individual steps):

| Scoring step | Rationale | Minutes |
|---|---|---|
| `two-errors` | recall two assignments | 2–4 |
| `correct-law` | two derivations written out | 10–15 |
| `cable-law` | new but short count | 4–7 |
| `cable-shape` | short argument | 2–4 |
| `two-ends` | two limits and an explanation | 5–8 |
| `band-energy` | numerical chain | 6–9 |
| `back-to-temperature` | inversion | 4–7 |
| `not-proportional` | one or two sentences | 1–3 |
| `classical-thermometer` | one ratio and a reason | 3–5 |
| `wien-error` | bound and one check | 3–5 |
| **Total** | | **40–67** |

MIT comparators, with proportional times that are only estimates:

| Comparator | Points | Time |
|---|---|---|
| 2004 Exam 4, Problem 1 (whole problem, no part marks) | 35 | about 32 min of 90 |
| 2013 Final, Problem 3 (whole problem) | 20 | about 36 min of 180 |
| 2013 Final, Problem 2 (whole problem) | 20 | about 36 min of 180 |
| 2003 Exam 4, Problem 3 (whole problem) | 30 | about 27 min of 90 |
| 2013 Exam 2, Problem 3(a), (b), (c) | 10 each | about 9 min each |
| 2013 Exam 2, Problem 2(c) | 10 | about 9 min |

The task is long, roughly two large exam problems in content. With no time limit set, the workload is fair.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| S1 | comparable | It is recall-based, but the same assumptions must be used actively in 1b. |
| S2 | comparable | The 3D geometry is complete but rehearsed. |
| S3 | above | The exams supply or bypass this result. |
| S4 | comparable | The same assembly. |
| S5 | comparable, at the lower edge | It is simpler than 2004 Exam 4, Problem 1, but it still requires a new count from a boundary condition. |
| S6 | comparable | A short justification of similar weight. |
| S7 | comparable | Two limits as in the closest items; a peak argument replaces the sketch. |
| S8 | above | The exams have no numerical counterpart. |
| S9 | above | The inversion is harder than the exams' temperature solving. |
| S10 | above | The exams set no error bound, even though the task's cases are well rehearsed. |

No skill is clearly below the exam level.

## 5. Connecting block

This point does not apply. The block is a regular content block, not a part exam.

## Findings

- **note** · task item 1a · The wording of 1c (quanta as with light, arbitrarily many of them, only one oscillation direction) largely gives away the assumptions asked for in 1a. · Reason for the label: It affects only a 0.5-point step, and the same assumptions must still be applied in 1b.
- **note** · step `cable-law` · The one-dimensional transfer is simpler than the transfer in 2004 Exam 4, Problem 1(a)–(c), partly because the polarisation count is handed to the learner. · Reason for the label: This is a wish about demand. Together with the full derivation in 1b, the skill is not clearly below the exam level.
- **note** · step `cable-shape` · The bare statement that the mean energy per mode falls with frequency earns the point, with no reason why it falls. · Reason for the label: It concerns the depth of a 0.25-point justification, and no exam demands a proof of this kind.
- **note** · step `two-ends` · The peak is explained in words only, while several exam items on limiting behaviour or densities also ask for a sketch. · Reason for the label: This is a wish about demand. The limits and the peak argument already reach the comparable level.
- **note** · general · Much of the task closely follows worked passages in the course texts, especially 3a and 3b, whose ratio and threshold are almost stated in the second goal. These items therefore test recall more than independent judgement. · Reason for the label: The exams set no comparable accuracy question, and 1c still provides transfer, so no skill falls below the exam level.
- **listed (E)** · step `back-to-temperature` · The step's fixed deduction for omitting the −1 (also present in `band-energy`) sits uneasily with the general rule that an explicitly held error earns nothing. A grader could treat a silent omission and an argued one very differently. · Reason for the label: The step names this exact case, so a careful grader can apply the specific rule, and no correct script is affected.
- **note** · step `back-to-temperature` · Using the Wien form in 2b gives roughly 1070–1120 K instead of about 790 K but costs only 0.5 points. A script that drops the −1 in both 2a and 2b still passes with 12.25. · Reason for the label: This concerns how points are distributed. The deduction is stated clearly, and the inversion has no exam counterpart that it would fall below.

Overall level: comparable

Verdict: confirmed
