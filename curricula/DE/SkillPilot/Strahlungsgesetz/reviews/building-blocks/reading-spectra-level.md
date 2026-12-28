# Reading of the level · Was ein Spektrum zeigt

| | |
|---|---|
| Block | Was ein Spektrum zeigt (`c014ef0b-2ce4-5ac4-93ef-3d8acc97418a`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:7ab2be39ac3593f607d0c16c05ed06d24082704ba5345eaecff51b27dae695f0` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review: closing task "Was ein Spektrum zeigt"

I checked the arithmetic by hand. The four tabulated heights agree with Planck's law at 1200 K, the strip sum (513), the reflection fraction (about 0.6 %) and the mean occupation (0.30) are correct, the step points add to 12, and the four stated ceilings of 9.75 follow from the step points. The course links no exam problem to this block. I compared against all six papers.

## 1. Skills and exam problems

| Skill | Task items | Closest exam problems |
|---|---|---|
| S1: band energy as area under a spectral density | 1a | 2013 Exam 2, 3(b), also used in 3(c). More weakly, over the whole spectrum: 2004 Exam 4, 1(d); 2013 Final, 3(c) |
| S2: a density carries no energy at a single frequency | 1b | None asks it. It is assumed in 2013 Final, 3(b) and 4(b), and 2004 Exam 4, 1(b) |
| S3: the spectrum depends only on temperature (second-law argument) | 2a | None. The universality is given on the information sheets (2013 Exam 2; 2003 Exam 4; 2004 Exam 4). The nearest second-law justification is 2004 Exam 3, 2 |
| S4: hole as black body; black versus glowing | 2b, 2c | None asks why. Black or absorbing surfaces are used in 2013 Exam 2, 3(a)–(c), and 2003 Exam 4, 1(c) |
| S5: energy as modes × occupation × energy per quantum | 3a | 2004 Exam 4, 1(c); 2013 Final, 3(c), 4(e); more weakly 5(a), which counts particles |
| S6: mean occupation versus share of occupied modes; which factor depends on temperature | 3b, 3c | None asks it. Population fractions are computed in 2004 Exam 3, 4(b), (d) |

## 2. Demand

- **S1.** The task asks for a routine computation: a midpoint sum with the method prescribed. In 2013 Exam 2, 3(b), the learner integrates a given spectrum over the absorbed range inside a new energy-transfer situation. The band integral itself is elementary. The extra demand there (absorption and emission, geometry) belongs to other skills.
- **S2.** A short justification and interpretation. The exams only use this as a step.
- **S3.** A proof by contradiction, applied to a specific counter-claim. No exam asks for a chain of this kind. 2004 Exam 3, 2, asks for a shorter second-law justification in a different context.
- **S4.** A routine power calculation plus two explanations, one of them rejecting a misconception. The exams take the black-body property as given.
- **S5.** A reverse question: solve the product for one factor and name all three. The exams require composing the product in unfamiliar systems (necessary step in 2004 Exam 4, 1(c); 2013 Final, 3(c), 4(e)). Their harder work, deriving densities of states and setting up or reducing integrals, is not part of this block.
- **S6.** A counterexample and a causal justification. Neither has a direct exam counterpart.

## 3. Steps and workload

| Item | Solution steps | Estimated time (well-prepared learner) |
|---|---|---|
| 1a | 3 | 2–4 min |
| 1b | 2 | 2–3 min |
| 2a | 5 | 6–9 min |
| 2b | 4 | 4–6 min |
| 2c | 2 | 2–3 min |
| 3a | 4 | 3–5 min |
| 3b | 2 | 2–3 min |
| 3c | 3 | 2–4 min |
| **Total** | **25** | **23–37 min** |

For scale, at about 0.9 min per point in term exams and 1.8 min per point in the final:

- 2013 Exam 2, 3(b): 10 points, about 9 min. The whole of Problem 3: 30 points, about 27 min.
- 2004 Exam 4, 1: 35 points for parts (a)–(d) together, about 31.5 min.
- 2013 Final, 3 and 4: 20 points for each whole problem, about 36 min each.
- 2004 Exam 3, 2: 10 points, about 9 min.

The task has no time limit. Its length is about that of one long exam problem, with much less mathematics. The workload is fair.

## 4. Judgement

| Skill | Judgement | Why |
|---|---|---|
| S1 | Comparable | The like performance in the exams is also an elementary band total. This is the thinnest part of the task. |
| S2 | Above | It is explicitly justified here and only assumed in the exams. |
| S3 | Above | A full argument is required where the exams give the result. |
| S4 | Above | The exams use the property without asking for its explanation. |
| S5 | Comparable | The task has less transfer to new systems but adds a reverse direction. The exams' further demand rests largely on later material. |
| S6 | Above | These distinctions are not examined in the six papers. |

## 5. Connecting block

This is not a connecting block, so this point does not apply.

## Findings

- **note** · step `strip-areas` · Item 1a gives the heights already read off, at the strip midpoints, and prescribes four equal strips. The learner neither reads a curve, although the first goal names that ability, nor chooses a method. · Reason for the label: the comparable exam step is also an elementary band total, so the skill is not clearly below exam level.
- **note** · general · Items 2a, 2b, 3b and 3c stay close to the lesson's worked arguments and examples (two ovens with a filter, repeated reflections, photons spread over a few modes, temperature entering only the occupation). No item carries a skill to a new system. · Reason for the label: this is a wish about demand. The task still asks for justifications and reverse reasoning that reach the exams' level for these skills.
- **listed (E)** · step `two-ovens` · The criterion describes the contradiction as one oven warming and the other cooling. A valid variant with a small body in each oven that absorbs only the disputed band would instead show that body departing from the oven temperature, and the criterion does not mention this. · Reason for the label: a careful grader would still give full points, because the criterion names the filter only as an example and the general rule awards equivalent correct routes equally.
- **note** · step `hole-is-black` · All 2.25 points, including those for the correctly computed fraction, depend on a statement about repeated losses next to the calculation. · Reason for the label: the task explicitly asks for that explanation, one sentence is enough, and the rule is stated clearly. This concerns how the points are distributed.
- **note** · goal “Erklären, warum ein kleines Loch in einem Ofen ein schwarzer Körper ist” · The lesson text also links weak absorption to weak emission, and the closing task does not examine this link. The exams use it quantitatively (2013 Exam 2, 3(b), (c)). · Reason for the label: it is not part of the goal statement, and the quantitative exam use goes beyond this block's skills.

Overall level: comparable

Verdict: confirmed
