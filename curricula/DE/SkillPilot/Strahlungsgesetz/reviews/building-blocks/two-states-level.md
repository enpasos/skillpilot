# Reading of the level · Zwei Zustände im Vergleich

| | |
|---|---|
| Block | Zwei Zustände im Vergleich (`aee28597-b45e-58d6-9a65-ecb0c91ea305`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:7b5e9b77aa711b7cf6f23fbed548fa3ac03f5fc03299ea43bf9e69e7727bc79c` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review: closing task "Zwei Zustände im Vergleich"

The task's mathematics and official solution are correct. The points add to 12, and each of the three indispensable performances, if missing, leaves at most 9.75. This is block 1 of 13, not a connecting block.

## 1. Skills and exam comparators

| Skill in the task (items) | Exam problems that examine it | Kind of link |
|---|---|---|
| S1: Boltzmann factor of a single state from the gap compared with k_BT (1a) | 2013 Exam 2, Problem 2(a); 2004 Exam 3, Problem 4(a), 4(b); 2004 Exam 4, Problem 3(a) | necessary intermediate step |
| S2: counting the states or sites that share an energy (1a, 1b, 1c) | 2004 Exam 3, Problem 4(b); 2004 Exam 4, Problem 3(a); 2013 Exam 2, Problem 2(a) | 4(b) is the closest direct request; the others need it as a step |
| S3: dividing weights by their sum (1b, 2b) | 2013 Exam 2, Problem 2(a); 2004 Exam 4, Problem 3(b), 3(c); 2013 Final, Problem 2(b) | necessary step towards an average |
| S4: temperature from a given occupation condition (1c) | none | – |
| S5: energy gap from observed counts (2a) | none | – |
| S6: new ratio and count after a temperature change (2b) | none as such | – |
| S7: why the upper state never becomes the likelier one (2c) | 2004 Exam 3, Problem 4(d), 4(e); 2013 Exam 2, Problem 2(b) | related limiting-temperature reasoning; none asks for this proof |
| S8: judging someone else's flawed conclusion (1a, 2a) | none at this stage | – |

Indirect links only:
- 2003 Exam 3, Problem 1(a), 1(b) use Boltzmann weighting for continuous variables, which is a later stage.
- 2004 Exam 3, Problem 3(b) asks for a quantitatively supported comparison of likelihoods, also in a continuous setting.

## 2. Demand

| Skill | In the task | In the exams |
|---|---|---|
| S1 | Routine, numerical | Routine, in general symbols |
| S2 | Routine calculation plus refuting the confusion of state and level; reused in reverse in 1c | Applied in a new physical setting, in general symbols |
| S3 | Routine, three levels, numerical at one temperature | General expressions valid for any temperature, then carried on to an average; one case needs a limiting approximation |
| S4 | Reverse question with multiplicity included | Not asked. I find no exam part that requires this inversion for populations |
| S5 | Reverse question from data, after correcting a wrong ratio | Not asked, and not evident as a required step |
| S6 | Near transfer: scaling the exponent, then converting back to a count | Not asked |
| S7 | Short justification | Mostly the use or evaluation of limits |
| S8 | Two judgements with reasons | No comparable request. 2013 Final, Problem 5(c) addresses a misconception, but in a much later topic, so I do not use it |

Transfer is near. Each item has a close model in the block:
- 1a follows the carbon monoxide example.
- 2a follows the reverse example in goal 2.
- 2b follows the doubling rules in goal 1.
- 2c follows the closing statement of goal 1.

What is new is the third level, the different multiplicities and the combination of these steps with reverse questions.

## 3. Steps and workload

There are about 18 elementary steps, collected in 10 scoring steps.

| Item | Steps | Rationale | Minutes |
|---|---|---|---|
| 1a | 5 | thermal energy, exponent, factor, multiplicity, written judgement | 3–5 |
| 1b | 4 | second factor, its weight, sum, three shares | 3–5 |
| 1c | 2 | set up the condition, solve with a logarithm | 2–3 |
| 2a | 3 | name the error, correct ratio, logarithm | 2–4 |
| 2b | 3 | new factor, share, count | 2–3 |
| 2c | 1 | short argument | 1–3 |
| **Total** | **18** | | **13–23** |

Closest exam parts, with time taken proportionally from points (estimates only):

| Exam part | Points (of 100) | Approximate minutes |
|---|---|---|
| 2013 Exam 2, Problem 2(a) | 10 | 9 |
| 2004 Exam 3, Problem 4(b) | 4 | 3.6 |
| 2004 Exam 3, Problem 4(d) | 3 | 2.7 |
| 2004 Exam 4, Problem 3(a)–(c), one shared mark | 30 | 27 |
| 2013 Final, Problem 2(a)–(d), one shared mark (three-hour paper) | 20 | 36 |

The time for a single step inside a shared mark is unknown. The task is broader than the short exam parts and lighter in algebra than the larger ones. Its workload is fair, and it sets no time limit.

## 4. Judgement per skill

- **S1: comparable.** It is the same routine step. The task uses numbers where the exams use symbols, but also asks for solving and scaling in 2a and 2b.
- **S2: comparable to above.** The core matches 2004 Exam 3, Problem 4(b). The task adds a refutation and a reverse use.
- **S3: comparable, at the lower end.** The structure of weights, sum and quotient is the same. The exams ask for general expressions and go on to averages, which is more abstract, but not clearly a higher level for the normalising itself.
- **S4, S5: above.** These reverse questions have no exam counterpart.
- **S6: above.** It is a small transfer that no exam part requests.
- **S7: comparable.** The argument is elementary, but it must be stated explicitly.
- **S8: above.** The exams ask for nothing like it at this stage.

## 5. Connecting block

This does not apply.

## Findings

- **note** · general · Transfer is near: every task item has a closely matching worked model or statement in the three goal texts. · Reason for the label: this concerns demand; combining three levels, multiplicities and reverse questions still keeps the task from falling clearly below the exam parts.
- **note** · task item 1b · Shares are requested only as numbers at one temperature, while the closest exam parts ask for general expressions in temperature and energy gap. · Reason for the label: the normalising skill has the same structure in both, and items 2a and 2b include some symbolic work, so it is not clearly below.
- **note** · Aus Verhältnissen die Wahrscheinlichkeiten aller Zustände berechnen · The goal text teaches the mean energy, and the linked exam practice builds on it, but the closing task never asks for an average. · Reason for the label: averaging is not in the goal's ability statement and is not a skill the task examines; I cannot see whether a later block tests it.
- **note** · step `new-count` · A script that treats the share of all particles in 2a as the Boltzmann factor, and is otherwise correct, still reaches exactly 10 points and passes, partly because the follow-through in this step gives full credit. · Reason for the label: this is a matter of point distribution; the rules are unambiguous, and normalising is still shown in 1b.
- **listed (E)** · general · The text of the practice link speaks of finding the mean energy, while 2013 Exam 2, Problem 2(a) asks for the contribution of the whole set of impurities, not of one atom. · Reason for the label: a careful learner reads the original question and sees what is asked, and no score in the closing task depends on it.

Overall level: comparable

Verdict: confirmed
