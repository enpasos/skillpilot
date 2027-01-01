# Reading of the level · Vom Sonnenlicht zum Sehen

| | |
|---|---|
| Block | Vom Sonnenlicht zum Sehen (`51af4a3c-d316-544b-83f1-978852219c41`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:6a10108762ffb7a59c72f48a3435ab8cb2f736537478609d59a8f0f6d4ff345a` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block and its prior knowledge, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Comparison of level: block 13, "Vom Sonnenlicht zum Sehen"

I recomputed the model solution, and its numbers are correct: 225 K (also 281, 206 and 232 K for the wrong routes), 62 W/m² (58 without the −1), 332 and 223 W/m², 67 % and 64 %, and the photon-energy ratio of about 14. The points add to 12, and all four ceilings of 9.75 are right.

## 1. Skills and exam problems

| Skill | Items | Exam problems | Kind of link |
|---|---|---|---|
| S1 Explain where light in an absorption gap comes from and why it is weaker or stronger | 1a, 1d | none | none |
| S2 Separate transmitted from emitted light, use emission share = absorbed share, invert Planck for T | 1b | Spring 2013, Exam 2, Problem 3 (b, c) | Selective absorber that emits as it absorbs, needed as a step. The inversion of Planck's law has no counterpart. |
| S3 Power per area from Planck's law with c/4, over a band | 1c, part of 1b | Spring 2013, Exam 2, Problem 3 (b). Spring 2004, Exam 4, Problem 1 (c) | The first is the same skill. The second derives the spectrum that the task supplies, so it is only a prerequisite link. |
| S4 Band share from strip areas | 2a | none | none |
| S5 Turn power into photon numbers and explain the different share | 2b | none | none |
| S6 Name the absorbing gas and predict the effect of humidity | 2c | none | none |
| S7 Single-photon energy and the eye's transmission | 3a, 3c | none | none |
| S8 Heat detector versus single-photon detector | 3b | none | none |

## 2. Demand

| Skill | In the task | In the exams | Distance from the worked examples |
|---|---|---|---|
| S1 | Judging a claim, justification; 1d is a reversed situation | not examined | Medium. The dark-line argument moves from the Sun to Earth's air. |
| S2 | New situation, judging a claim, reverse question | New situation, symbolic, a balance of powers | Far. The block reads T backwards from a brightness ratio, but has no mixture and no partly absorbing layer. |
| S3 | Routine with numbers | Application: choose the radiating surface, use a given low-frequency limit, integrate | Small |
| S4 | Routine | not examined | Very small. Same method as the two-strip example. |
| S5 | New situation and justification | not examined | Medium |
| S6 | Recall and a one-step prediction | not examined | None |
| S7 | 3a is mainly recall; 3c judges a claim | not examined | 3a small, 3c medium |
| S8 | Application to a new case, justification | not examined | Medium |

## 3. Steps and workload

The minutes are my estimates for a learner who has finished the block.

| Item | Steps | Minutes | Task points | Closest exam part and its points | Estimated minutes there |
|---|---|---|---|---|---|
| 1a | 4 | 6 | 2.25 | Spring 2004, Exam 3, Problem 2 (10), similar in form only | 5 |
| 1b | 10 | 15 | 2.25 | Spring 2013, Exam 2, Problem 3 (b and c, 10 + 10) | 15 |
| 1c | 5 | 6 | 1 | Spring 2013, Exam 2, Problem 3 (b, 10) | 8 |
| 1d | 2 | 2 | 0.5 | none | – |
| 2a | 3 | 4 | with 2b | none | – |
| 2b | 5 | 8 | 2.25 (2a and 2b) | none | – |
| 2c | 2 | 1 | 0.5 | none | – |
| 3a | 5 | 6 | 1 | none | – |
| 3b | 2 | 3 | with 3c | none | – |
| 3c | 3 | 4 | 2.25 (3b and 3c) | none | – |
| **Total** | **41** | **55** | **12** | | |

## 4. Judgement per skill

For skills that no exam examines, the judgement compares only the form of demand with the exams' short explanation or routine parts.

| Skill | Judgement | Reason |
|---|---|---|
| S1 | comparable (form only) | It asks for a physical argument against a plausible wrong claim. The stem gives much support. |
| S2 | comparable | The exam part has symbolic work and sphere geometry. The task has two sources, a complementary share and a numerical inversion, with more chained steps. |
| S3 | comparable, at the lower end | The exam adds geometry and an integral, and the course excludes integrals. The task uses the full Planck factor and a subtraction. It is not clearly below. |
| S4 | comparable to routine opening parts (form only) | It is correct work with little independence. |
| S5 | comparable (form only) | The learner has to find the conversion and explain the effect. |
| S6 | below (form only) | It is recall. It carries only 0.5 points, and no exam examines it. |
| S7 | 3a below, 3c comparable (form only) | 3a repeats the block's argument; 3c needs a claim to be refuted. |
| S8 | comparable (form only) | A known principle is applied to a new organ. |

## 5. Connecting block

This does not apply here.

## Findings

- **listed** · 1b, criterion `layer-temperature` · Rounding x for the sand early to 4.7 gives about 234 K, outside the full-credit window of 220 to 230 K, although the general rule says rounding costs nothing. · Reason for the label: three significant figures give results inside the window (a sand value of 1.3·10⁻¹¹ gives about 229 K), so a careful learner is not affected.
- **listed** · 1d, criterion `reversed` · The stem already says the air is warmer than the ground, so a strict grader could treat the bare answer "more, because the air is warmer" as copied from the task. · Reason for the label: applying that premise to the source of the light is the learner's own step, and a careful grader accepts it; only 0.5 points are concerned.
- **listed** · 3b, criterion `other-eyes` · The demand that the energies of many photons "add up" must be read by meaning, for answers such as "every absorbed photon helps to heat, however little energy it has". · Reason for the label: such an answer states the addition and counts as equivalent, while "it only gets warm" is explicitly excluded.
- **note** · 3a and 3c, criteria `dark-sand` and `other-eyes` · If the absorption by cornea and lens appears in neither a) nor c), this one gap costs 0.25 points in one step and all 2.25 points in the other. · Reason for the label: the rule is unambiguous, and the eye's transmission is a decisive idea of the goal.
- **note** · 2a, 2c, 3a · These items closely repeat the two-strip example, the statement on water vapour and the argument of goal 3 with its card. · Reason for the label: no exam examines these skills, and 2b, 3b and 3c add transfer.
- **note** · 1a · The stem supplies the strong absorption and the fall of temperature with height, so the learner mainly has to add that the air itself radiates and from where. · Reason for the label: this is still the decisive idea, and 1b carries the harder demand.

Overall level: comparable
Verdict: confirmed

## One question on the corrections

## 1. Blocking findings

The earlier answer had **no blocking finding**. It had three "listed" findings and three notes. The first listed one (early rounding gives about 234 K, outside 220 to 230 K) is now removed: 234 K lies inside 215 to 235 K, so that script earns 2.25 in 1b and 12 in total.

## 2. The changed passages

**Numbers.** I recomputed 1b: sand 1.33·10⁻¹¹ W/(m² Hz), remainder 1.02·10⁻¹², black-body value 1.86·10⁻¹², T = 225 K. 1c gives 1.94·10⁻¹¹ and 62 W/m².

**The wider window.** I checked these scripts, with everything else correct:

| Script for 1b | Result | 1b | Total |
|---|---|---|---|
| Correct, without the −1 | 227 K | 2.25 | 12 |
| Sand rounded to 1.3·10⁻¹¹ | 229 K | 2.25 | 12 |
| Divides by 45 % | 232 K | 1.75 | 11.5 |
| No division by 55 % | 206 K | 1.75 | 11.5 |
| Transmitted sand light not subtracted | e.g. 317 K | 0 | 9.75 |

The one typical wrong route that falls inside the window (45 %) is explicitly penalised. I found no other.

**Task text.** "That the layer absorbs the rest" and the equilibrium assumption close gaps in the premises. The learner must still see the mixture, use emission share = absorbed share, and invert Planck's law.

**`other-eyes`.** With everything else correct:

- The pit organ answer says only that the skin warms: 0 in this step, total 9.75.
- The reindeer claim is rejected and the lens named, but neither a) nor c) says that UV photons have more energy or enough energy: 0, total 9.75.
- The single-photon requirement appears nowhere: 0 here, and `dark-sand` loses at least 0.25, so the total is at most 9.5.

These zeros are stated clearly. Two edge cases remain (see Findings), and a careful grader can settle both.

**Ceilings.** All four remain 9.75: 12 − 2.25 for `layer-temperature` and `band-share`, and 12 − 2.75 + 0.5 for `cooler-layer`. For `photon-by-photon`, a zero in `other-eyes` gives 9.75. The retitled performance has the same content.

**Demand.** Nothing new is demanded that the task does not ask for. The reindeer reason is part of "Nimm dazu Stellung" with the required justification.

**Languages.** German and English agree in the task, model solution and criteria. The other English edits are wording only.

**Difficulty.** The task is slightly easier than before: the complement of 45 % is now given, the window is wider, and a second reindeer reason counts. This does not move it below the exams. The explicit zero conditions mostly spell out what was already required.

## 3. The rest of the earlier answer

I see no reason to change its judgement. The values 67 %, 64 % and the energy ratio of about 14 check out.

- Its S2 description ("complementary share") now overstates one small step in 1b. The comparison with Spring 2013, Exam 2, Problem 3 still holds as "comparable". I rely on the earlier answer's account of that exam and have not checked it independently.
- Its listed finding on `other-eyes` ("add up" must be read by meaning) is largely met by "in substance that many photons work together".
- Its finding on `reversed` and its three notes concern unchanged text and still stand.

## Findings

- **listed** · `other-eyes`, reindeer · "Steht keines von beiden irgendwo in der Abgabe, gilt die Behauptung als nicht beurteilt" says when the claim is not judged, but not whether a reason given only in a), with c) naming just the lens, is enough. · Reason for the label: the criterion still requires rejection, and naming the lens as what "really" differs rejects the claim implicitly, so a careful grader accepts it.
- **listed** · `other-eyes`, pit organ · "Dass eine Sehzelle ein einzelnes Photon mit genug Energie braucht, darf auch in a) stehen" leaves open whether "a sand photon has too little energy for a photoreceptor" already states this. · Reason for the label: it is a statement about what one photon must deliver, and `dark-sand` words the same idea that way, so a careful grader counts it.
- **note** · task 1b · "dass sie den Rest verschluckt" now hands the learner the 55 % as a premise. · Reason for the label: it is a legitimate clarification that excludes reflection and scattering, and the decisive use of the 55 % is still the learner's.

Overall level: comparable
Verdict: confirmed
