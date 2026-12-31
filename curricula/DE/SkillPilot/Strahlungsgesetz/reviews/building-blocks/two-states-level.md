# Reading of the level · Zwei Zustände im Vergleich

| | |
|---|---|
| Block | Zwei Zustände im Vergleich (`aee28597-b45e-58d6-9a65-ecb0c91ea305`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:0f9e24a360826497a653e3bf281f0741605418ebffe10f724fa950112a53f205` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review of the closing task, block 1, “Zwei Zustände im Vergleich”

I recomputed the model solution. The values are a factor of 0.554, a level ratio of 1.66, shares of 26.9 / 44.8 / 28.3 %, T = 21.5 K, ΔE = 0.575 k_BT and 2143 particles. The step points add to 12. I found no error in these or in the worked numbers of the three goal texts.

Exam labels: S03, S04 and S13 are the spring terms; E is the exam (F is the final); P is the problem.

## 1. Skills and exam problems

| Skill | Items | Exam problems | Kind of link |
|---|---|---|---|
| A. Boltzmann factor of one state relative to another, from ΔE and T | 1a (first part), inside 1b | S13 E2 P2(a); S04 E3 P4(a), (b); S04 E4 P3(a); S13 F P2(a), (b) | Needed as a step |
| B. Level = number of states × factor | 1a (claim), weights in 1b | S04 E3 P4(b); S13 E2 P2(a); S04 E4 P3(a) | Same skill in S04 E3 P4(b), otherwise a step |
| C. Divide weights by their sum | 1b, end of 2b | S13 E2 P2(a); S04 E3 P4(a), (d); S04 E4 P3(a)–(c); S13 F P2(b) | Needed as a step |
| D. Temperature from an observed level ratio | 1c | none | — |
| E. Observed counts → state ratio → gap; find the error | 2a | none (S13 F P1(d) has an occupation ratio, but runs in the forward direction from entropy) | — |
| F. Effect of doubling T on the factor | 2b | none; the exams use T-dependence through derivatives, which is a different skill | — |
| G. Upper bound at high temperature, with reason | 2c | S04 E3 P4(d); S13 E2 P2(b); S04 E2 P3(e) | Same kind of limit reasoning in S04 E3 P4(d), related in the other two |

## 2. Demand

| Skill | In the task | In the exams | Distance from the block's worked examples |
|---|---|---|---|
| A | Routine with real data | Routine step, symbolic | Very small (300 K example, CO example) |
| B | Judging a given claim, with a calculation | Application in a new system, no claim to judge | Very small. The CO example at 10 K has the same structure and nearly the same numbers |
| C | Application: three levels with 1, 3 and 5 states, method not prompted | Application: the learner sets up the sum of weights for a new system, then usually derives a further quantity | Small. It joins the three-state table with the CO level weights |
| D | Reverse question | not examined | Small. It joins “solve for T” from goal 1 with the factor 3 from goal 3 |
| E | Judging a claim, then a reverse question | not examined | Very small. Goal 2 works the same trap, goal 1 the same logarithm |
| F | Application | not examined | Very small. Goal 1 works the doubling |
| G | Justification | Mostly stating a limit | None. The last sentence of goal 1 states the answer |

The task's contexts are new or generic, but its structures are mostly the rehearsed ones. The exam parts ask for more abstraction (general T, symbolic Δ). The task asks for more judging and more reverse reasoning.

## 3. Steps and workload

The minutes are my estimates for a learner or student working alone.

| Item | Elementary steps | Minutes | Closest exam part | Its steps, minutes, points (of 100 per exam) |
|---|---|---|---|---|
| 1a | 6: k_BT, exponent, factor, count states, multiply, verdict | 5 | S04 E3 P4(b) | 2 steps, 2 min, 4 points |
| 1b | 7: second exponent, factor, weight, sum, three shares | 6 | S13 E2 P2(a); S04 E3 P4(a) | 4 steps, 5 min, 10 points; 3 steps, 4 min, 7 points |
| 1c | 3: condition, logarithm, T | 3 | none | — |
| 2a | 4: name the error, 3200, ratio, logarithm | 4 | none | — |
| 2b | 4: halve the exponent, square root, share, count | 4 | none | — |
| 2c | 2: bound on the factor, conclusion | 2 | S04 E3 P4(d) | 1–2 steps, 1–2 min, 3 points |
| **Total** | **26** | **about 24** | | |

The task is longer than the related exam parts, mainly because of numerical work and the items with no exam counterpart.

## 4. Judgement per skill

| Skill | Level | Reason |
|---|---|---|
| A | comparable | The exams never ask for more than this as a step. The task also requires a number from physical data. |
| B | comparable | It uses the same relation as S04 E3 P4(b). The task is numeric rather than symbolic but adds the judgement of a claim. Its closeness to the CO example keeps it from being above. |
| C | comparable | The method is the same and unprompted, with more distinct weights than in S13 E2 P2(a). It is less abstract, and it stops before the average that some exam parts ask for. |
| D | above | The exams do not examine it. The step itself is short. |
| E | above | The exams do not examine it. The trap is rehearsed in goal 2. |
| F | above | The exams do not examine it. It is a small step. |
| G | comparable | The exam limit questions are equally short. The task asks for a reason, but the reason can be recalled. |

## 5. Connecting block

This does not apply here.

## Findings

- **note** · 1a and goal 3 · The claim to be judged is resolved by the CO example with other numbers (three upper states; 0.57 → 1.7 there, 0.55 → 1.66 here), so the judgement is largely recognition. · Reason for the label: the calculation and the reason must still be produced alone, and the demand stays at the level of S04 E3 P4(b).
- **note** · 2c and goal 1 · The last sentence of the goal text already states the answer, so the 0.5 points test recall more than reasoning. · Reason for the label: the related exam limit question is just as short, and nothing is wrong or ambiguous.
- **note** · rubric for 2a and 2b, pass mark · A script that does 1a–1c and 2c correctly but takes 0.36 as the Boltzmann factor throughout passes with exactly 10.0: 8.5 (item 1) + 0 (`share-not-ratio`) + 0 (`gap-from-ratio`) + 0.25 (halved exponent) + 0.75 (`new-count` with its own factor 0.6, giving 1875) + 0.5 (2c). If this error should fail, `new-count` could exclude a factor that comes from it, which gives 9.25. · Reason for the label: the script still shows all three declared indispensable performances, including normalisation in 1b, and the rubric gives graders one result.
- **listed** · grading instructions, learner's version against grader's version · The learner is told that follow-up steps using a wrong result get full points. The rubric also withholds them after a retained misconception, unless the criterion admits own values. · Reason for the label: the grader's version states which rule takes precedence, so careful graders agree, and a learner who solves correctly is not affected.
- **listed** · practice link to S13 E2 P2(a) · The link text asks for the mean energy, while the original part asks for the contribution of all N impurities to the internal energy, which is N times that mean. · Reason for the label: a learner who finds the mean has done the substantive step and can see the factor N in the solution.
- **note** · goal 2 and the closing task · Goal 2 teaches the mean energy with a worked example, but the task never asks for it. Only the optional practice link exercises it, although exam parts such as S13 E2 P2(a) and S04 E4 P3(b) ask for it. · Reason for the label: the goal statement covers probabilities only, so the task does not fail to prove a stated ability.

Overall level: comparable
Verdict: confirmed
