# Reading of the level · Warum exponentiell?

| | |
|---|---|
| Block | Warum exponentiell? (`40d08abe-e486-5b74-a4fa-b62bbe7a70fe`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:c4efa915e8035f81a389a39ff08feb5c8f06d7272928f64ed2fa991b43e9c3c0` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

I recomputed the model solution and it holds: the reservoir counts 5, 11, 14, 11, 5; the factors 4 and 2 in 1b; the formula in 2a; 2/7; m = 150 (N = 450); 3/8 and 0.18; 0.42, 0.75 and β = 2.9·10²⁰ J⁻¹; and the refutation in 3d.

## 1. Skills and exam problems

| Skill | Items | Exam problems | Kind of link |
|---|---|---|---|
| A. Count the possibilities of a composite reservoir | 1a | S2013 Final P1a–b; S2004 Exam 2 P3b; S2013 Exam 1 P3a; S2003 Exam 2 P3a | Same skill. The last two are continuous versions. |
| B. Turn reservoir counts into state probabilities | 1a | S2003 Exam 2 P3b–c | Same idea, for one molecule in a large system |
| C. Judge "higher energy is always rarer"; bound givers and takers; contrast with a gas | 1b | None for the content. S2013 Final P5c–d and S2004 Exam 3 P2 ask for similar reasoning. | Kind of reasoning only |
| D. Derive the remaining fraction by counting transitions from both sides, for general N and m | 2a, 2b | None. S2013 Final P1 and S2004 Exam 2 P3 reach counts by binomials instead. | None direct |
| E. Relate reservoir size and occupation to the fraction | 2c, 2d (first part) | S2013 Final P1d; S2004 Exam 2 P3c–d; S2004 Exam 1 P2d | P1d uses the same occupation ratio. Exam 2 P3 is a large-N step. Exam 1 P2d is a reverse size question on other content. |
| F. Weights from a constant factor, then normalise | 2d (second part) | S2013 Exam 2 P2a; S2004 Exam 3 P4a, b, d; S2013 Final P2a–b | Needed as a step |
| G. Justify the product rule, apply it to data, derive the exponential, find β | 3a–c | None. The exams take the Boltzmann factor as given. | None |
| H. Refute a counter-proposal using the rule | 3d | None. S2013 Final P5c also starts from a doubtful claim. | Kind of reasoning only |

## 2. Demand

| Skill | In the task | In the exams | Distance from the block's worked examples |
|---|---|---|---|
| A | Application: a molecule with three fillings forces counting by cases | Routine binomials (Final P1); harder technique for continuous systems | Moderate. The example has only two-level atoms. |
| B | Application, including a case where the order reverses | Application with explanation of the method | Small for case A, moderate for case B |
| C | Judging a claim and a proof by inequality | Short justifications; one inequality argument in Final P5d | Large. The example has equal numbers of givers in every distribution; here they differ. |
| D | Derivation, generalised to pairs and symbols | Not examined | Moderate. The two-sided count is shown for single portions with numbers. |
| E | Reverse question (size from a tolerance) and justification; 2d is a short reverse step | Reverse question in Exam 1 P2d; derivations in the large-N parts | Calculation moderate. The explanation is very close to goal text 2. |
| F | Routine | Routine, usually continued to energy, entropy or heat capacity | Small |
| G | Justification and derivation; a new data step (4 and 7 zJ) | Not examined | Small for the justification and derivation (goal text 3 with 0.75 instead of ½); moderate for the data step |
| H | Judging a claim, with a test the learner must choose | Occasional | Large. A piecewise-linear curve satisfies the rule for whole steps, so only fractional steps expose it. |

## 3. Steps and workload

The minutes are my judgement for a learner who has just worked through the block. The exam texts give no durations and often no points per part.

| Item | Elementary steps | Minutes | Closest exam part and points |
|---|---|---|---|
| 1a | 11 | 11 | S2013 Final P1a–b (problem 20 p); S2003 Exam 2 P3c (problem 40 p) |
| 1b | 10 | 15 | S2013 Final P5d (problem 20 p); S2004 Exam 3 P2 (10 p) |
| 2a | 6 | 9 | S2004 Exam 2 P3b (problem 35 p) |
| 2b | 3 | 3 | No separate counterpart |
| 2c | 8 | 12 | S2004 Exam 1 P2d (problem 40 p) |
| 2d | 5 | 5 | S2004 Exam 3 P4b (4 p) and P4d (3 p) |
| 3a | 4 | 6 | None |
| 3b | 5 | 10 | None |
| 3c | 2 | 2 | None |
| 3d | 4 | 6 | S2013 Final P5c (problem 20 p) |
| **Total** | **about 58** | **about 79** | |

This is a substantial amount of work for one block. The individual steps are elementary, but 1b and 3d need an idea that the learner has to find.

## 4. Judgement per skill

| Skill | Judgement | Reason |
|---|---|---|
| A | Comparable | Counting by cases asks at least as much as the single binomial in S2013 Final P1a–b. It does not train large-N counting, which is not this item's aim. |
| B | Comparable | The reasoning matches S2003 Exam 2 P3c: state probability is reservoir count over total. The exam's extra difficulty is phase-space volumes, which lie outside this course. The reversal case adds demand. |
| C | Comparable | No exam examines this content. The proof by two bounds is at least as demanding as the exams' justification parts. |
| D | Comparable | No exam counterpart. It is a clean general derivation of the size of one derivation part in an exam. |
| E | Comparable | The computation is easier than the exams' large-N work, but the question is posed in reverse and must be explained. |
| F | Comparable | It matches the small routine parts (S2004 Exam 3 P4b, d). The longer exam chains go on to quantities that this block does not teach. |
| G | Comparable | The exams do not ask for this. The argument is rigorous, although largely learned in the block. |
| H | Comparable | It is a real test of a claim, and not a repeat of a worked example. |

## 5. Connecting block

This does not apply here.

## Findings

- **listed** · Scoring, `why-rarer` · The criterion asks for no reason why the first sentence is false, and no link from "more possibilities after giving" to the order of the probabilities, although the performance is named as explaining why a state is rarer and when not. · Reason for the label: 1a already requires probabilities from reservoir counts, and a learner asked to judge the sentence will naturally cite case B.
- **listed** · Scoring, `size-of-reservoir` · An explanation given only by formula (relative change about 3/(2m), which vanishes for large m), without naming givers or takers, is not covered; the deduction rule only treats the case where one of the two is missing. · Reason for the label: the two fractions show the −1 and +1, and the rule on equivalent solutions lets a careful grader accept it.
- **listed** · Scoring, `every-energy`, refutation of 3d · A bare "√0.75 = 0.866, not 0.875" sits between the accepted reason (two half steps must give 0.75) and the rejected one (the formula from 3b gives 0.866). · Reason for the label: the task itself bars the formula, so a careful learner writes down the two half steps.
- **listed** · Scoring, `every-energy`, derivative route · The route via w′(E) = w′(0)·w(E) needs no fractions, but it is left open whether the 0.25 for missing whole steps still applies, and how the exponential must be obtained from that equation without presupposing it. · Reason for the label: the task prescribes whole numbers, then fractions, then all other energies, so a learner who follows it does not meet this case.
- **listed** · Scoring, `every-energy`, last step of 3b · Repeating the monotonicity hint from the task is enough, although the general rule gives nothing for copied givens; neither the squeezing argument nor a general fraction j/k is required. · Reason for the label: the specific wording clearly governs, so graders agree, and the decisive idea (equal parts give roots) still has to be shown.
- **note** · Scoring, `why-rarer`, gas question · The sufficient reason (a gas with more energy always has more possibilities) nearly restates the question; the missing upper limit of kinetic energy is not required. It is worth only 0.25 points.
- **note** · Items 2c, 3a, 3b · The explanation in 2c and the arguments in 3a and 3b follow goal texts 2 and 3 closely, including the same one-third occupation as the 6000-atom example. The transfer lies mainly in the size calculation, the 4 and 7 zJ data and 3d.

Overall level: comparable
Verdict: confirmed

## One question on the corrections

## 1. Blocking findings

The earlier answer had no blocking finding, so there is none to clear.

## 2. The changed passages

I find no new blocking problem.

**1b, task and `why-rarer`.** The new question "What follows from this for the states of the small system?" is taught (goals 1 and 2), and the model solution answers it correctly.

- A script with only the complete transition proof, saying nothing about either statement or the gas, loses 4 × 0.25. It gets 1.25 of 2.25, or 12.0 in total. Before, it lost only the preference and gas deductions, so the rule is now stricter.
- The floor works. Both bounds unjustified (1), a weak conclusion (0.5) and four omissions (1) give −0.25, which becomes 0.

**2a.** "Factor" is better than "fraction", because for m > (N+2)/2 the expression exceeds 1. The result is unchanged, and N = 9, m = 4 gives 2/7.

**2c.** "In both steps" now matches the calculation. With m = 100 the change is 1.49 %, and with m = 150 it is 1.00 %.

**`equal-likelihood`.** A script with correct counts but no division by the sum now gets 0 on this step, 10.75 in total, and fails. The task asks for probabilities, so this is justified and clearer for graders.

**`size-of-reservoir`.** The relative change is (3m+1)/(2m²+2m) ≈ 3/(2m), so the new example is correct. A script that explains only by this formula gets full points. It still has to compare the two fractions, and 2a tests the two-sided counting separately.

**`every-energy`, third reason.** This is the one material relaxation. A numberless argument on a straight piece was previously not enough, so such a script got 0 here and 10.75 in total. It can now get 13. The argument is valid: equal amounts a, a−d, a−2d with equal factors require (a−d)² = a(a−2d), hence d = 0, but the piece is not flat. The learner still has to test equal steps inside one piece.

**`every-energy`, derivative route.** It is now decided that neither whole steps nor fractions are needed, and that uniqueness may be quoted. The script must still derive the equation from the rule, give the formula and refute d). With w(0) = 1 and w(1 zJ) = 0.75 the result is fixed.

**Ceilings.** All five remain 13 − 2.25 = 10.75, below 11.

**Languages.** The German and English passages have the same meaning, including the smaller wording changes.

**Difficulty.** 1b is slightly harder. 3d and the 2c explanation are slightly more lenient. None of this moves the task away from the level of the MIT problems.

## 3. Everything else

I see no reason to doubt the earlier judgement. The reservoir counts 5, 11, 14, 11, 5 and the values 2/7, 0.18, 0.42, 0.75 and β = 2.9·10²⁰ J⁻¹ check out.

The earlier points on the formula-only explanation and the derivative route are now settled. The point on the missing link between counts and rarity is reduced. The points on a bare "0.866, not 0.875" and on repeating the monotonicity hint stand as listed, for the reasons given there. For skill H, the distance from the worked examples is now somewhat smaller than "large", but "comparable" still holds.

## Findings

- **listed** · Scoring, `why-rarer` · A proof with no word on rarity still earns 1.25: "It costs $0.25$ each if the first statement is not assessed, […] and if it does not say that with a gas the state of higher energy is therefore the rarer one." · Reason for the label: 1a already forces probabilities from reservoir counts in both cases, including the reversal, so the ability is still shown.
- **listed** · Task 1b and `why-rarer` · The premise "it never has more ways after giving off energy than before" implies only that a higher state is never more frequent, while the scoring expects "the rarer one". · Reason for the label: the reason asked for (more energy always means more ways) gives the strict result, and a careful grader reads "never more frequent" following that reason as the intended answer.
- **listed** · Scoring, `size-of-reservoir` · "An explanation by the formula alone also counts" stands beside "If only the givers or only the takers are mentioned, that costs $0.25$." A script with the formula plus a remark on givers only is not expressly covered. · Reason for the label: the formula already suffices, and a careful grader will not take points away for an additional correct remark.
- **listed** · Scoring, `every-energy` · A script saying "equal differences, not equal factors" without naming the rule lies between the accepted third reason and the rejected "a straight line is not an exponential function". · Reason for the label: it holds the proposal against the demand for equal factors, which is the content of the rule, so a careful grader accepts it under the third reason.

Overall level: comparable
Verdict: confirmed
