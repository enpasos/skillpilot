# Reading of the level · Das ganze Gesetz

| | |
|---|---|
| Block | Das ganze Gesetz (`23871615-35b1-5e18-b4b3-301e35f1f788`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:11550e616a25ded18e0e0ef451faa0477e1dd4b7a62f0dd00b369f494c066f5d` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level of the closing task, block 14 “Das ganze Gesetz”

I recomputed the model solution. The mode density π/b, the mean 2q/(1+2q), 1.2·10⁻⁶ J/m², s = 3, 2.7 K, 3000 K and the ratios 0.496, 0.382 and 1/122 are correct. The points add to 20, and the four ceilings of 16.75 are consistent.

Abbreviations: S03, S04, S13 are the spring terms; E1 to E4 are the exams and F is the final. “F 3b” means final, problem 3, part b.

## 1. Skills and exam problems

| Skill | Item | Exam problems | Kind of link |
|---|---|---|---|
| Count modes for another dimension and dispersion law | 1a | S13 F 3a–b; S13 F 4a–b; S04 E4 1a–b; S04 E4 2a–c; S03 E4 2a–b | Same skill |
| Mean occupation from the allowed states and their weights | 1a | S13 E2 2a; S04 E4 3a–b; S04 E3 4a–b | Same skill. S13 E2 2a has the same weight structure (one ground state, two equal excited states) |
| Assemble the spectrum and say which factor changes | 1a | S04 E4 1c; S13 F 4e | Assembly: same skill. Naming the changed factors: none |
| Evaluate a band energy numerically | 1b | None | None |
| Temperature dependence of the total energy | 1c | S04 E4 1d; S13 F 3c; S13 F 4e–f; S04 E4 2f | Same skill, by integral or argument instead of scaling |
| Infer the dispersion exponent from the temperature law | 1c | S13 F 3 and 4 need the forward direction | Step only; no reverse question |
| Limits of a result, what must come out, judging a demand | 1d | S13 E2 2b–c; S03 E4 3c–d; S13 F 2b–d; S13 F 3d; S13 F 5c; S04 E4 3 (suggested self-check) | Limits: same skill. Judging a claim: related (F 5c) |
| Temperature from the spectral peak | 2a | None | None |
| Spectrum under a slow change with occupations kept | 2b | S13 E1 2; S13 E1 3d; S03 E3 1e | Analogue: adiabatic change, there through entropy or the first law |
| Test a result by units, scaling and limits | 3a | S13 E2 2d and S04 E4 3 (only as suggested checks) | Weak |
| Find, explain and repair a faulty step | 3b | None | None |
| Judge “correct result, so correct steps” | 3c | None | None |
| Choose a discriminating measurement | 3d | None (S04 E1 2d concerns statistical uncertainty, a different skill) | None |

## 2. Demand

R = routine, A = application in a new situation, Rev = reverse question, J = justification, C = judging a claim or derivation.

| Skill | Task | Exams | Distance from the block's worked examples |
|---|---|---|---|
| Counting | A | A (quadratic dispersion, graphene, square energy contours) | Medium. The flat world and a non-linear dispersion are shown, but this exponent is new |
| Restricted occupation | A, J | R, since the states are given | Large. The text restricts one mode; here the restriction couples two modes |
| Assembly and factors | R, J | R | Small to medium |
| Numerics | R | Not examined | Small |
| T law forward | A, J | A | Small. The scaling argument is shown for a flat world |
| Exponent s | Rev | Not examined | Large |
| Limits and demand | J, C | R to J; some C | Large. The end at small f behaves unlike every example |
| Peak temperature | R | Not examined | Small |
| Stretched spectrum | A, J | A | Medium. It uses earlier scaling, and the key assumption is given |
| Four checks | R | Not examined as such | Very small. This applies the listed four questions |
| Repair of (4) | C, J | Not examined | Large. The double counting is new |
| Compensating errors | C, J | Not examined | Large |
| Measurement | A, J | Not examined | Small to medium. The block ends with an example of the same structure |

## 3. Steps and workload

The minutes are my estimates for a well prepared learner. Exam points are out of 100 per exam, task points out of 20.

| Item | Steps | Minutes | Task points | Closest exam part (points) |
|---|---|---|---|---|
| 1a | 9 | 15 | 4 | S04 E4 1a–c (part of 35); S13 E2 2a (10) |
| 1b | 5 | 6 | 0.75 | None |
| 1c | 8 | 12 | 3.25 | S13 F 3c (part of 20); S04 E4 1d (part of 35) |
| 1d | 6 | 10 | 3.25 | S13 E2 2b (10) and the limits in 2c (10) |
| 2a | 1 | 1 | 0.5 | None |
| 2b | 4 | 6 | 1.5 | S13 E1 3d (8) |
| 3a | 5 | 8 | 1.5 | None |
| 3b and 3c | 7 | 11 | 3.25 | None |
| 3d | 6 | 10 | 2 | None |
| Total | about 51 | about 80 | 20 | |

Item 1 alone (about 28 steps) is longer than any single radiation or mode-counting problem in these exams. The exams need more mathematics per step (integrals, implicit differentiation), which the course excludes. They also often ask for sketches, which this task does not.

## 4. Judgement per skill

| Skill | Judgement | Reason |
|---|---|---|
| Counting | Comparable | New dispersion and own counting. The geometry is simpler than in S04 E4 2 |
| Restricted occupation | Above | Same algebra as S13 E2 2a, but the learner must find the three states |
| Assembly and factors | Comparable | Same assembly, plus a short justification |
| Numerics | No comparison | The exams stay symbolic |
| T law | Comparable | Scaling replaces the dimensionless integral and needs the same insight |
| Exponent s | Above | A reverse question with no exam counterpart |
| Limits and demand | Above | The learner must justify the limit physically and reject a plausible rule |
| Peak temperature | No comparison | One division; it carries only 0.5 points |
| Stretched spectrum | Comparable | A short adiabatic argument, like the adiabat parts of the exams. The given assumption lowers the demand, and the proof of the Planck form restores it |
| Four checks | No comparison | Routine here, not examined there |
| Repair and compensating errors | Above | The exams have no multi-step faulty derivation |
| Measurement | No comparison | Not examined |

I found no examined skill in which the task is clearly below the exams.

## 5. Connecting block

The task does connect several blocks:

- **Item 1:** half-wave numbers, shell or ring counting, mode density, Boltzmann factor, states of equal energy, mean photon number, the three-factor law, the classical value k_BT and scaling.
- **Item 2:** the peak of the spectrum, the mean photon number and Planck scaling.
- **Item 3:** counting, photon statistics, limits, scaling and the reading of a spectrum.

It connects the derivation chain of the course well. It does not reach the balance of absorption and emission, amplification, the dark solar lines, the ground fraction or the visible range.

## Findings

- **blocking** · scoring `plane-scaling`, “oder einem eigenen Faktor” · The clause is not limited to factors that follow from the density in a), and no cost is named for a wrong flat-world factor. For example, a script with a correct a) counts both the doubled width and the doubled number of modes, gets 8 instead of 4 and derives s = 3/2 consistently. One grader can give 3.25 because an own factor is allowed; another can give 0 because the factor rests on a conceptual error. A fix is to accept only a factor that follows correctly from the learner's own density in a), and to give no points otherwise. · Reason for the label: two careful graders reach different results, and on the lenient reading a wrong temperature law earns full marks in an indispensable performance.
- **listed** · scoring `plane-law`, sentence beginning “Ebenso wenig gibt es Punkte” · It follows a sentence that names no zero score (the fixed c in the ring width), so “Ebenso wenig” has no clear antecedent. · Reason for the label: the earlier list of counting errors already shows that a wrong frequency dependence of the width costs 1, and the zero cases that follow are stated explicitly, so a careful grader gets it right.
- **note** · scoring `plane-scaling` and `repair` · Each step bundles two separate achievements. A correct factor of 4 without s earns 0 of 3.25, and a correct repair of (4) with neither counting error found also earns 0. The exams that list points per part, such as S13 E2 2, score such parts separately. · Reason for the label: the rule is stated clearly and the course's convention for core steps allows it.
- **note** · connecting block, closing task as a whole · Part A says the task requires the goals on absorption and emission balance, amplification, dark lines, ground fraction, visible range, wavelength conversion and effective temperature. No item uses them. · Reason for the label: the level and the block's two goals are still tested; this concerns only how far the connection reaches.

Overall level: comparable
Verdict: not confirmed

## One question on the corrections

**Yes, the verdict has to change.** The one blocking finding is removed, and I find no new blocking problem in the changed passages.

## 1. The blocking finding

The earlier answer had one, on the "own factor" clause in `plane-scaling`.

**The script:** a) is correct. In c) the learner counts both the doubled width and the doubled number of modes, together with the doubled photon energy. This gives a factor of 8 and, consistently, s = 3/2. Everything else is perfect.

**Today:** the factor fits neither the correct mode density nor the learner's own, and the criterion names exactly this case as zero. `plane-scaling` earns 0 of 3.25, so the total is **16.75, a fail**. Own values now count only when they follow from the density in a). The finding is removed.

## 2. The changed passages

**Points and ceilings.** The steps still add to 20. Each indispensable performance has one core step of 3.25, so each ceiling is 16.75. The partial points 1.5, 2, 3.5 and 0 are correct.

- A script without M in the third world gets 0 for `test-limits`, so 16.75.
- A script that evaluates no formula at any limit, in 1d or 3a, also loses `both-ends`, so at most 15.75.

**Recomputed.**
- Third world: M/(M+1) = 0.80 gives M = 4, and the high-frequency ratio is 4q/2q = 2.
- Basin example: the density is 4πf³/K².
- Problem 3: a factor ½ in (2) and a factor 2 in (3) cancel, giving 8πf²/c³.
- The k_BT example in part A: units and scaling pass, and the ratio is 1/x.

All are correct.

**Taught and asked.** The rule for joint states, with equal-energy states counted separately, is now stated in part A. It covers 1a and 1d. The explanations demanded in 3c are now asked for in the task.

**German and English** have the same meaning in all changed passages.

**Difficulty.** I rely on the earlier answer's description of the exams.
- 1d no longer asks the learner to reject a false demand. It adds an inverse question with very short algebra. The exams have limit questions but no such inverse step.
- The counting errors in 3c are subtler than before and need explanations.
- Credit for (4) is more lenient.
- The basin example brings part A a little closer to 1a, but the task's dispersion law is different and must still be worked through.

None of this puts the task below the exams.

## 3. The rest of the earlier answer

- The `plane-law` wording it listed ("Ebenso wenig") is repaired.
- Its table entries on judging a claim in 1d no longer apply. "Limits" now means limits plus an inverse question.
- "Repair and compensating errors: above" still holds.
- Its bundling note now applies fully to `plane-scaling`, but only partly to `repair`.
- Its note on the connecting block stands.
- I see no reason to doubt the remainder.

## Findings

- **listed** · scoring `test-limits`, "Wertet die eigene Formel an beiden Enden aus und vergleicht." · No cost is named for evaluating only one end, for leaving out the comparison, or for claiming agreement where there is none. · Reason for the label: the only priced fault is evaluating at neither end, and points are lost only as named, so a careful grader deducts nothing more. A wrong formula already costs points in `plane-law`.
- **listed** · scoring `repair`, "Fehlt die Erklärung zu (4), kostet das ebenfalls $0{,}5$." · A *wrong* explanation is not priced, unlike in `plane-scaling` ("ist es falsch"). · Reason for the label: a careful grader treats it as missing. Locating (4) rests on the checks in a), not on the explanation, so the general rule on held errors removes only the explanation's share.
- **note** · scoring `repair` · A script that only says (4) needs $hf$ instead of $2hf$, with everything else right, now gets 2.75 (total 19.5) instead of 0. · Reason for the label: it still finds and corrects the error, which is what the goal asks, and it must still explain at least one counting error to earn anything in this step.
- **note** · task 1d, "Begründe beides mit den Zuständen des Gitterpunkts" · The expected limits come from the same states as the formula, so this comparison cannot expose a wrong choice of states. The wording also points a learner to the joint states needed in a). · Reason for the label: a) already states the joint restriction, and 3a still tests a law against an independent expectation.
- **note** · scoring `plane-scaling` · The flat-world factor and the derivation of s are still bundled: a correct factor without s earns 0 of 3.25. · Reason for the label: the rule is unambiguous and follows the course's convention for core steps.
- **note** · closing task as a whole · Part A says the task requires earlier goals such as absorption and emission balance, amplification and dark lines, but no item uses them. · Reason for the label: this concerns only how far the task connects the course, not its level.

Overall level: comparable
Verdict: confirmed
