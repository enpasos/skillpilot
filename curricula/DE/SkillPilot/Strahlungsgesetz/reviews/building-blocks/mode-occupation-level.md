# Reading of the level · Wie eine Mode besetzt ist

| | |
|---|---|
| Block | Wie eine Mode besetzt ist (`43a0aa0b-fbe1-5114-b2cc-70ab02c1831a`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:75971ee731c64f869be2bd5caca84394c0141f7072759451fedb39ea46c97bb4` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review: closing task "Wie eine Mode besetzt ist"

I checked the model solution by hand, and I found no mathematical error:

- **Item 1:** q ≈ 0.383, P(1) ≈ 0.236, P(at least 2) ≈ 0.147, mean ≈ 0.62.
- **Item 2:** q = 0.1, mean ≈ 0.111, f ≈ 95.9 THz.
- **Item 4:** all closed forms and high-temperature limits are correct.
- **Rubric:** the points sum to 10, and both stated ceilings of 7.75 follow from the entries.

## 1. Skills

| Skill (task item) | Exam problems that examine it, or come closest |
|---|---|
| S1 Derive the photon-number distribution (1a) | No direct item. Nearest: 2013 Final 2(a); 2004 Exam 3, 4(a); 2004 Exam 4, 3(a); 2013 Exam 2, 2(a) (as a necessary step) |
| S2 Probability of "exactly" and "at least" (1a) | No direct item. Nearest: 2004 Exam 3, 4(b) and 4(d) |
| S3 Derive and evaluate the mean number (1b) | No direct derivation of the exact result. Nearest: 2013 Final 2(b), 2(d). Used as a step: 2013 Final 3(c), 5(a); 2004 Exam 4, 1(c) |
| S4 Infer mean and frequency from an observation (2) | None |
| S5 Tell mean from probability and give the validity condition (3) | No direct item. Nearest: 2013 Final 2(b) (limit); short justifications in 2003 Exam 4, 3(d) and 2013 Final 3(d) |
| S6 Carry the derivation over to other occupancy rules (4a, 4b) | 2013 Exam 2, 2(a); 2004 Exam 4, 3(b), 3(c); 2013 Final 2(a), 2(b) (new setting) |
| S7 Explain where the −1 comes from (4c) | No direct item. Nearest: 2004 Exam 3, 4(f); 2013 Final 3(d) |
| S8 High-temperature behaviour (4d) | 2013 Exam 2, 2(b), 2(c); 2004 Exam 3, 4(d), 4(e); 2003 Exam 4, 3(c); 2013 Final 2(d) |

The information sheets of 2013 Exam 2, the 2013 Final and 2004 Exam 4 supply the oscillator's distribution and mean. On those papers, the core results of this block are given facts.

2003 Exam 3 has only a distant relative (1(b), a probability density from a Boltzmann weight). 2004 Exam 4, Problem 2 does not test these skills.

## 2. Demand

| Skill | Kind of demand in the task | Comparison with the exams |
|---|---|---|
| S1 | Derivation, taught in the goal text | The exams ask learners to set up normalisation sums, mostly over a few levels. 2013 Final 2(a) leaves its sum unevaluated. The task asks for the normalised distribution of an unbounded ladder. |
| S2 | Routine computation plus a short argument | The exams ask for population ratios or single-level probabilities. None asks for a tail probability. |
| S3 | Derivation with justification, then a number | The exams supply this result. 2013 Final 2(b) and 2(d) ask only for limiting regimes. |
| S4 | Reverse question, short | No reverse inference of this kind appears. |
| S5 | Diagnosing a misconception, plus a condition | The exams' "explain" parts are similarly short. 2013 Final 5(c) and 5(d) ask for proofs, but on later topics, so I do not use them as a benchmark. |
| S6 | Transfer to changed rules | 4b matches the finite-level means on the exams. 2004 Exam 4, Problem 3 is somewhat heavier (degenerate levels, more than one mean). No exam asks for an exact mean on an altered unbounded ladder, as 4a does. |
| S7 | Justification by contrasting cases | This goes further than the exams' short qualitative explanations. |
| S8 | Leading-order limits and comparison | This is similar to the exams' limit questions. 2013 Exam 2, 2(c) and 2003 Exam 4, 3(c) also require sketches covering both temperature ends. |

## 3. Steps and workload

The task has about 25 small solution steps. The times below are estimates for a well-prepared school-leaver working by hand with a calculator.

| Item | Steps | Rationale | Minutes |
|---|---|---|---|
| 1a | 6 | Rehearsed derivation, one exponential, two probabilities, writing | 7–10 |
| 1b | 3 | Rehearsed first-step argument or series, one number | 4–6 |
| 2 | 4 | Two short inversions and unit handling | 3–5 |
| 3 | 2 | Two or three sentences | 2–4 |
| 4a | 3 | Substitution idea, factor for pairs, rewriting | 4–6 |
| 4b | 2 | Three weights and a weighted mean | 2–4 |
| 4c | 2 | Written explanation with comparison | 3–5 |
| 4d | 3 | Two limits and the comparison with photons | 3–6 |
| **Total** | **25** | | **28–46** |

The MIT times below are proportional to points, so they are estimates too. Term exams run at about 0.9 min per point and the final at about 1.8 min per point.

| MIT comparator | Mark | Proportional time |
|---|---|---|
| 2013 Exam 2, 2(a), 2(b), 2(c) | 10 each | about 9 min each |
| 2004 Exam 3, 4(a) / 4(b) / 4(d) | 7 / 4 / 3 | about 6 / 4 / 3 min |
| 2004 Exam 4, Problem 3 (parts share the mark) | 30 | about 27 min |
| 2003 Exam 4, Problem 3 (parts share the mark) | 30 | about 27 min |
| 2013 Final, Problem 2, (a)–(d) share the mark | 20 | about 36 min |

The task equals roughly a third to a half of a 90-minute term paper. That is a large single problem, but SkillPilot sets no time limit, so the workload is fair.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| S1 | Above | The exact distribution must be derived, not taken from a sheet. It is rehearsed, though. |
| S2 | Above | No exam asks for a tail probability. |
| S3 | Above | No exam asks for this derivation. This is an inferred benchmark, based on how the exams use the result. |
| S4 | Above | No exam counterpart, although the step is short. |
| S5 | Comparable | The length and depth match the exams' short justifications. |
| S6 | Comparable to above | 4b is comparable, and 4a adds a variation the exams do not ask for. |
| S7 | Above | It traces a feature of a formula back to an assumption. |
| S8 | Comparable | The limits are of the same kind. No sketch is asked. |

No skill is clearly below the exam level. The problem found is in the scoring of 4d, not in the level of the task.

## 5. Connecting block

This does not apply. The block is an ordinary building block (9 of 13), not a part exam.

## Findings

- **blocking (D)** · step `hot-limit` · Item 4d explicitly asks for both cases to be compared with photons, but a script giving only the two high-temperature results, without saying anything about photons, can earn the full 0.5. The contrast between the capped case and photons appears in no criterion. · Reason for the label: A requested result carries no point and can be left out at no cost, which is more than a wish about point distribution.
- **listed (E)** · step `mean-value` · The criterion accepts the "evaluated sum" over all photon numbers but does not say whether quoting the closed value of that series from memory counts as evaluating it. · Reason for the label: A careful grader would accept it as an evaluated sum under the rule on equivalent routes, and the task's ban concerns only quoting the final formula.
- **note** · step `why-minus-one` · Item 4c asks for a comparison using both the a) and b) results, but the comparison credit is given for either one. · Reason for the label: The requested explanation and a comparison are both scored, and the two cases are the prescribed route to one result rather than separate results.
- **note** · task item 4c · The model solution's remark that the capped case has only plus signs in its denominator depends on how the sum is written. The sturdier reason is that a cap removes the unbounded growth that comes with the −1. · Reason for the label: The statement is true for the form shown, and the scoring does not depend on it.
- **note** · task item 1a · Items 1a and 1b reproduce derivations given almost line by line in the two goal texts, and the second card gives the key justification for 1b. Real transfer therefore rests mainly on item 4. · Reason for the label: This concerns emphasis, and the exams ask even less here because they supply these results.
- **note** · task item 4a · Item 4 hands over the allowed states, whereas 2013 Final 2(a) asks the learner to set them up from a physical description. · Reason for the label: Identifying states is mainly an earlier skill, and the task's other demands make up for it.
- **note** · task item 4d · No sketch of the temperature dependence is asked, unlike 2013 Exam 2, 2(c) and 2003 Exam 4, 3(c). · Reason for the label: Sketching is not a goal of this block, and both temperature ends are still touched through items 3 and 4d.
- **note** · general · No exam item directly asks for the exact distribution or mean of a photon mode, so the "above" rating for these rests on an inferred benchmark. · Reason for the label: This is a limit of the evidence, not a defect of the task.
- **note** · general · The linked 2013 Final 2(a) is phrased in partition-function language, which these learners are not assumed to know. I could not see whether the linked page explains it. · Reason for the label: It is a possible weak prerequisite in optional practice and does not affect scoring.
- **note** · general · The description of the practice link already gives the learner the key analogy for 2013 Final 2(b). · Reason for the label: It reduces the challenge of the practice but leaves the closing task untouched.

Overall level: above

Verdict before the correction: not confirmed

## One question on the correction

The author worked the blocking finding into the scoring. A fresh session of the same reader got the answer above, the changed passages in both languages and the current block.

## Step `mean-from-empty`

German, now (0.5 points): Erhält mit $\bar n=q/(1-q)$ oder der eigenen Formel aus 1 b) aus dem eigenen Wert von $q$ die mittlere Photonenzahl, richtig rund $0{,}11$.

English, now (0.5 points): Uses $\bar n=q/(1-q)$ or the learner's own formula from 1 b) to obtain the mean number of photons from the learner's own value of $q$, correctly about $0.11$.

## Step `hot-limit`

German, now (0.5 points): Erhält für die Paare bei sehr hoher Temperatur rund $k_BT/E$ oder ein Wachstum proportional zu $T$ und in b) mit $q\to1$ den Wert $1$ ($0{,}25$). Vergleicht beide mit Photonen: Die Zahl der Teilchen in Paaren wächst wie die der Photonen ohne Grenze, in b) dagegen nicht ($0{,}25$).

English, now (0.5 points): For the pairs at very high temperature, obtains about $k_BT/E$ or growth in proportion to $T$ and, in b), the value $1$ with $q\to1$ ($0.25$). Compares both with photons: the number of particles in pairs grows without limit like the number of photons, but in b) it does not ($0.25$).

## Answer to the question

**The earlier blocking finding**

The earlier answer had one blocking finding: in step hot-limit, the comparison with photons requested in 4d carried no point. **It is resolved in both German and English.** The comparison now has its own 0.25 and covers both cases: the pairs grow without limit like photons, and case b) does not. A script with only the two limits now gets at most 0.25 of the 0.5.

**The changed passages**

*hot-limit:* The physics is correct. The pairs' mean 2q²/(1−q²) tends to about k_BT/E, and the mean in b) tends to (1+2)/3 = 1. The first 0.25 needs both results (for the pairs, either of the two accepted forms). The second 0.25 needs the comparison with photons. The German and English versions set the same requirements and the same split.

*mean-from-empty:* The reference value is correct (0.1/0.9 ≈ 0.11). The learner's own formula from 1 b) and own value of q are both explicitly allowed. With the general rule on own values, two graders should therefore award the 0.5 for a correct continuation from either one. "Correctly about 0.11" gives the reference result and does not override that allowance. The two editions are equivalent.

**Points and indispensable performances**

The steps add up to 2.25 + 0.5 + 2.25 + 0.75 + 0.5 + 0.75 + 1 + 0.75 + 0.75 + 0.5 = 10, and the two parts of hot-limit add up to 0.5.

For the distribution, a script without one-photon can reach at most 10 − 2.25 = 7.75. For the mean, a script without mean-value can also reach at most 7.75. Both are below the pass mark of 8. These ceilings already include full marks for mean-from-empty through the learner's own formula.

**Notes**

1. Note: The model solution for 4d compares the pairs with photons explicitly, but leaves the contrast for b) implicit ("tends to 1"). The criterion says "compares both". Adding "unlike photons" / "anders als bei Photonen" to the b) sentence in both editions would help with a script that gives the value 1 and never relates it to photons. I do not rate this blocking, because the model solution shows that this juxtaposition is meant to earn the point.
2. Note: The words "growth in proportion to T" also accept a wrong prefactor for the pairs. A script claiming twice as many particles as photons could still earn both quarters. The criterion is nevertheless clear, and it scores the qualitative behaviour.
3. Note: A learner who used n̄ = q in 1 b) earns the 0.5 in mean-from-empty for 0.1. This follows from the allowance for own formulas and cannot lift a script without the mean derivation to a pass.
4. Note: The earlier "listed" point on mean-value (quoting a known series value) was not labelled blocking, and that passage is unchanged.

I found no new blocking problem in the changed passages.

Verdict: confirmed
