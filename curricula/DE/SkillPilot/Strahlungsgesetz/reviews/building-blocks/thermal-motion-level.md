# Reading of the level · Was Wärme bewegt

| | |
|---|---|
| Block | Was Wärme bewegt (`017dd9b9-b2d6-5e0f-8bba-41c6e95fe8b2`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:e57d4233ad58eb896a45a7798a11145c498311d7ca8effb6f9e65458083d8bc5` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review of the closing task "Was Wärme bewegt"

I checked the task's numbers by hand (about 300 K, 1200 K, 433 m/s, 0.22, 286 K, 0.28 J) and found no error. The rubric adds to 10 points, and each of the three stated ceilings is 7.75.

## 1. Skills and exam mapping

| Skill | Task items | Exam problems |
|---|---|---|
| S1 Gaussian from the Boltzmann factor, width, normalised density | 1a | 2003 Exam 3, Problem 1(a) (direct), 1(b) (same idea for a coordinate); 2004 Exam 3, Problem 3(a) |
| S2 Temperature from a measured width, both ways; mean stays zero | 1a, 1b | No exam problem. The width–temperature link is only a step inside 2003 Exam 3, Problem 1(a) |
| S3 Three independent directions, root mean square, relative frequency | 1c | 2004 Exam 3, Problem 3(a) (independent variables), Problem 4(b) (relative frequency, discrete states, an earlier block's skill). No item for the root mean square |
| S4 Deriving ½k_BT and using it on a measured fluctuation | 2a, 2b | No exam problem asks for it. It is a possible step in 2004 Exam 3, Problem 3(b) |
| S5 Counting quadratic terms, mean energy, heating energy | 3a | No direct item. Possible step in 2004 Exam 3, Problem 3(b) |
| S6 What a change of mass or inertia does to width and mean energy | 3b | 2004 Exam 3, Problem 3(b) |
| S7 Limits of counting for a non-quadratic term | 3c | No direct item. 2013 Final, Problem 2(d) computes a high-temperature mean for a non-quadratic energy but does not ask about the limits of counting |

2013 Exam 2, 2003 Exam 4 and 2004 Exam 4 give no close comparison.

The linked practice item (2004 Exam 3, Problem 3(b)) is a fair, related link. It asks for a directional judgement with quantitative support. The mean value of a quadratic term is a natural route, but the distribution from part (a) also serves, so the problem does not strictly require the counting theorem.

## 2. Demand

| Skill | Task demand | Exam demand |
|---|---|---|
| S1 | Derivation plus result. Little transfer, since the goal text shows it for another gas | 2003 Exam 3, 1(a), (b) ask for the densities, not a derivation. 1(b) needs a small adaptation. 2004 Exam 3, 3(a) asks for a joint normalised density over more variables |
| S2 | Reverse question from data, scaling, rejecting a misconception | Not asked |
| S3 | Routine, two short computations | 2004 Exam 3, 4(b) is a routine ratio; 3(a) is broader |
| S4 | Derivation, then a reverse question (temperature from fluctuation). The derivation is close to the taught spring case | No derivation asked |
| S5 | Routine count in a slightly new system, then a numerical application | Only implicit |
| S6 | Routine scaling with a short reason; the quantities to examine are named | 2004 Exam 3, 3(b) is more open: unequal parameters, and the learner chooses what to compare |
| S7 | Short justification; the condition is stated in the goal text | No equivalent item |

## 3. Steps and workload

| Item | Steps | Rationale | Minutes |
|---|---|---|---|
| 1a | 5 | factor, Gaussian, width, prefactor, temperature | 6–9 |
| 1b | 2 | new temperature, short statement | 2–3 |
| 1c | 4 | mean square, root, combined factor, value | 4–6 |
| 2a | 4 | factor, variance, mean square, mean energy | 3–5 |
| 2b | 1 | solve and insert | 2–3 |
| 3a | 3 | count, energy per particle, total | 3–4 |
| 3b | 2 | width factor, energy | 2–3 |
| 3c | 1 | judgement with reason | 2–3 |
| **Total** | **about 22** | | **24–36** |

Exam scale (proportional estimates from points):
- **2003 Exam 3, Problem 1:** 45 points for parts (a)–(e) together, about 40 of 90 minutes. Parts (a) and (b) have no marks of their own.
- **2004 Exam 3, Problem 3:** (a) has 10 points, about 9 minutes; (b) has 7 points, about 6 minutes.
- **2004 Exam 3, Problem 4(b):** 4 points, about 4 minutes.
- **2013 Final, Problem 2:** 20 points for parts (a)–(d) together, about 36 of 180 minutes.

The task has no time limit. Its length is fair for the breadth it covers.

## 4. Judgement by skill

- **S1: comparable.** The task asks for a derivation the exams do not ask for. The exams ask for somewhat more variety (a coordinate density, a joint density).
- **S2: above.** Reading temperature from data in both directions goes beyond the symbolic use in the exams.
- **S3: comparable.** The computations are as routine as the exam counterparts.
- **S4: above** what the papers require, although much of it can be reproduced from the goal text.
- **S5: comparable.** The task makes explicit, and applies numerically, what the exams use at most as a step.
- **S6: comparable**, at the lower edge. 2004 Exam 3, 3(b) is more open, but the task asks for both what changes with mass and what does not.
- **S7: comparable.** No exam item sets a higher benchmark for this particular judgement.

## 5. Connecting block

Not applicable. This is an ordinary building block, not a part exam.

## Findings

- **note** · general · S2, S4, S5 and S7 have no direct exam item (S4 and S5 are at most a possible step), so their level rests on an inferred benchmark. · Reason for the label: this limits the evidence and is not a defect of the task.
- **note** · task item 2a · Items 1a and 2a closely repeat derivations in the goal texts (the twisted wire is even announced), and 3c checks a condition stated there, so the task shows little real transfer. · Reason for the label: the closest exam items are also standard results and ask for no derivation, so no skill falls clearly below them.
- **note** · task item 3b · No item compares degrees of freedom with unequal parameters and leaves the learner to choose the quantity to compare, as 2004 Exam 3, Problem 3(b) does. · Reason for the label: the underlying dependence is examined in 3b and the adding of directions in 1c, so the gap is one of openness and is modest.
- **note** · task item 1a · The task asks for a normalised density only for a velocity component, not for a coordinate as in 2003 Exam 3, Problem 1(b), nor jointly as in 2004 Exam 3, Problem 3(a). · Reason for the label: the method is the same as in 1a and 2a, and the extension is small.
- **note** · step `count-terms` · A routine count carries 2.25 points, as much as each of the two derivations. · Reason for the label: this concerns the distribution of points and grades no correct script down.
- **listed (E)** · task item 1c · The temperature from a) is named in the first question but not repeated for the relative frequency, although 1b has just introduced a hotter gas. · Reason for the label: the phrase at the start of the item reasonably governs both questions, so a careful learner is not misled.
- **note** · goal "Jedem quadratischen Energiebeitrag im Mittel $k_BT/2$ zuordnen" · The text of the linked practice item already tells the learner that the energy terms are quadratic, which removes the recognition step. · Reason for the label: it concerns optional practice, not the closing task or its scoring.
- **note** · general · The estimated 24–36 minutes is a fair workload for an untimed closing task of this breadth. · Reason for the label: it is an assessment of time, with no defect.

Overall level: comparable

Verdict: confirmed
