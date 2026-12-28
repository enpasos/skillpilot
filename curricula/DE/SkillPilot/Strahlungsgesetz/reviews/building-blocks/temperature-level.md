# Reading of the level · Woher die Temperatur kommt

| | |
|---|---|
| Block | Woher die Temperatur kommt (`003f6cbe-afb2-55b6-ad8e-1446ebaa7f72`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:181a18b04307d2750bafb97a17d97fd4eb246d9d0726ccea87a70dcb191454ea` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review: closing task "Woher die Temperatur kommt"

The course links no exam problem to this block. I checked all six papers for the same skills.

## 1. Skills

| # | Skill (task item) | Closest MIT problems |
|---|---|---|
| S1 | Justify and apply the exponential density in a potential (1a; density in 2) | 2003 Exam 3, Problem 1(b). More distant: 2004 Exam 3, Problems 3(a) and 4(b) |
| S2 | Test the law on counts and infer β and k_B (1a check, 1b) | None |
| S3 | Explain that the velocities do not change with height (1c) | None directly. 2003 Exam 3, Problem 1(a) with 1(b) is adjacent |
| S4 | Derive β = 1/(k_BT) from two expressions for the pressure gradient (2) | None. Adjacent: 2003 Exam 3, Problem 1(d); 2013 Exam 2, Problem 2(d) |
| S5 | Derive the probability ratio from the reservoir's entropy (3a) | None directly. Partial: 2013 Final, Problem 1(c), (d) |
| S6 | Evaluate the remaining fraction and the temperature; judge hot against cold (3b, 3c) | 2004 Exam 3, Problem 2; a shared step in 2013 Final, Problem 1(d); 2003 Exam 3, Problem 3(b) |

Other problems with level systems (for example 2013 Exam 2, Problem 2(a), or 2004 Exam 4, Problem 3) apply the Boltzmann factor to probabilities and averages. That belongs to earlier blocks, so I do not use them as comparators here.

## 2. Demand

**S1.**
- 2003 Exam 3, Problem 1(b) explicitly asks for a normalised position density of one gas particle in a confining potential. The Boltzmann factor is a necessary step, taken as known.
- The task asks why the exponential law must hold (1a). This is a justification that the exam does not ask for.
- It also applies the law to a position-dependent force (2). This is a modest transfer, without normalisation.
- 2004 Exam 3, Problem 4(b) is a routine population ratio. Problem 3(a) is a density for other variables.

**S2.**
- This is a reverse question from data: check the law, then infer two constants.
- The calculation is routine. No exam has a comparable data item.

**S3.**
- This is a short conceptual rebuttal.
- 2003 Exam 3, Problem 1(a) and (b) ask for velocity and position densities separately. Their independence is not an explicit requirement. The task asks for no explicit velocity distribution.

**S4.**
- This is a two-route proof, transferred from gravity to a trap force. The learner has to set up the slice balance for a force that varies with position.
- No exam asks for this. The exams use the temperature dependence of the Boltzmann factor as given.
- 2003 Exam 3, Problem 1(d) asks for a force on a wall. A force balance on a gas slice is not required there.
- 2013 Exam 2, Problem 2(d) asks for a pressure through thermodynamic relations, which is a different skill.

**S5.**
- This is a derivation, taught almost step for step in the third goal.
- 2013 Final, Problem 1(c) explicitly asks for an entropy from a count of arrangements. Part (d) asks for the energy as a function of temperature in a new system. That is more transfer and more calculation than in the task.
- The entropy route in (d) is one valid method, not the only one. A free-energy or canonical route also works.
- The counting and large-number technique is not a goal of this block.

**S6.**
- 3b is routine: two one-line calculations. 3c adds a third calculation and a judgement of a false claim, which is a small transfer.
- 2004 Exam 3, Problem 2 asks the learner to choose and justify the qualitative behaviour of a total entropy change. It is a comparable piece of reasoning, in a different setting.
- 2003 Exam 3, Problem 3(b) uses the link between heat, temperature and entropy for bodies whose temperature changes. That goes beyond this block.

## 3. Steps and workload

There are about 20 elementary solution steps in 11 scoring steps.

| Item | Steps | Rationale | Estimated time |
|---|---|---|---|
| 1a | 4 | Written argument plus three ratios | 6–10 min |
| 1b | 2 | Two substitutions with units and powers of ten | 4–6 min |
| 1c | 1 | Short statement with a reason | 2–3 min |
| 2 | 6 | Density, derivative, gas law, slice balance, limit, comparison | 10–15 min |
| 3a | 3 | Known derivation with an explanation | 4–7 min |
| 3b | 2 | Two calculations | 3–5 min |
| 3c | 2 | One calculation and a judgement | 3–5 min |
| **Total** | **20** | | **32–51 min** |

Proportional times of the closest MIT comparators, from points (estimates only):

| Comparator | Points | Proportional time |
|---|---|---|
| 2003 Exam 3, Problem 1(b) | 45, shared by parts (a)–(e) | about 40.5 min for the group |
| 2013 Final, Problem 1(c), (d) | 20, shared by parts (a)–(d) | about 36 min for the group (three-hour final) |
| 2004 Exam 3, Problem 2 | 10 | about 9 min |
| 2004 Exam 3, Problem 3(a) | 10 | about 9 min |
| 2004 Exam 3, Problem 4(b) | 4 | about 3.6 min |
| 2013 Exam 2, Problem 2(d) | 10 | about 9 min |
| 2003 Exam 3, Problem 3(b) | 25, shared by parts (a)–(b) | about 22.5 min for the group |

The whole task is about as much work as one large MIT problem. With no time limit, the workload is fair.

The scoring adds up to 12 points. Each of the three indispensable performances has a ceiling of 9.75, below the pass mark of 10. The numerical results in the model solution are correct.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| S1 | Comparable | The exam asks for more technique (normalisation). The task asks for a justification and applies the law to a new force. |
| S2 | Above | A reverse question from data that no exam asks. |
| S3 | Comparable | A small conceptual demand, consistent with its use as an implicit step in the exam. |
| S4 | Above | A full two-route derivation, where the exams take the result as given. |
| S5 | Comparable | No exam asks for this derivation. The heavier Final chain rests on technique outside this block. |
| S6 | Comparable | Routine calculation plus a short justified judgement, at the level of the entropy reasoning used in the exams. |

Overall, the task asks for more justification than the exams and for less mathematical technique. No examined skill is clearly below the exam level.

## 5. Connecting block

This is not a connecting block, so this check does not apply.

## Findings

- **listed (E)** · step `paired-states` · The criterion speaks of "denselben Faktor" without saying that it is the exponential Boltzmann factor in force times height, although item 1a asks why the law is exponential. · Reason for the label: it would not lead a careful grader to a wrong result, because the model solution names the factor explicitly and 1b needs the exponential form.
- **note** · task items 1a, 1c, 3a, 3b, 3c · These items stay very close to the goal texts, with a new setting or new numbers at most. The clearest new work is in task 2 and in the data evaluation of 1b. · Reason for the label: this is a wish about transfer; the exams do not ask for these derivations, so no skill falls clearly below their level.
- **note** · task item 3 · The task has no counterpart to the longer chain from a counted entropy to a temperature-dependent result in a new system (2013 Final, Problem 1(c), (d)). · Reason for the label: that chain needs counting technique that is not a goal of this block, so it is not the same skill at the same level.
- **note** · task item 2 · The density is only required relative to its value in the central plane, while 2003 Exam 3, Problem 1(b) asks for a normalised density. · Reason for the label: normalising a continuous distribution is not a goal of this block, so this is a remark on demand and not a shortfall.

Overall level: comparable

Verdict: confirmed
