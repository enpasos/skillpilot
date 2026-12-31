# Reading of the level · Was Wärme bewegt

| | |
|---|---|
| Block | Was Wärme bewegt (`017dd9b9-b2d6-5e0f-8bba-41c6e95fe8b2`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:bdc9e7d482e7539d3dd0f1bb902f91cf291eaf2e52f19cd6868d24d216636817` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block and its prior knowledge, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level comparison: block 4, "Was Wärme bewegt"

I recomputed the model solution: 48.0 K; 300 to 700 m/s; 9.9·10⁻²² J; e^(−3/2) = 0.223; 290 K; 0.345 J. The points add to 10, and all three ceilings are 7.75. I found no numerical or physical error in the solution.

The comparison rests mainly on the exam problem statements. The supplied solutions for the closest problems are either absent or badly damaged.

## 1. Skills and exam problems

| Skill demanded | Items | Exam problems | Kind of link |
|---|---|---|---|
| S1 Gaussian velocity density from the Boltzmann factor, normalised | 1a | Spring 2003 Exam 3 P1(a); Spring 2004 Exam 3 P3(a); Spring 2003 Exam 2 P3(c) | Same skill in the first two. The third finds a momentum density by a different (microcanonical) method. |
| S2 Width linked to temperature and mass, forwards and backwards | 1a (temperature), 1b (interval), 3b (width) | Spring 2004 Exam 3 P3(b) | Same law, width against inertia. No exam part reads T from measured spread. |
| S3 Separating common motion from thermal motion | 1a (shift), 1b (claim) | Spring 2003 Exam 3 P1(b) | Only as a step: a Gaussian centred away from zero, there in position. No exam part judges common motion against temperature. |
| S4 Combining independent directions: mean energy, relative frequency | 1c | Spring 2004 Exam 3 P3(a); Spring 2004 Exam 3 P4(b) | Product of factors is a step in the first. The second takes a population ratio from Boltzmann weights (discrete levels). |
| S5 Mean energy of quadratic terms derived from the Boltzmann factor, then used to find T | 2a, 2b | Spring 2003 Exam 3 P1(b); Spring 2003 Exam 2 P3(d) | The position density in a harmonic potential is the central step. The second reaches the energy of a quadratic term by a different method. |
| S6 Judging which variable may be counted | 2c | none | none |
| S7 Counting quadratic terms in a composite system and using the count | 3a, 3b (energy) | Spring 2003 Exam 2 P3(d); Spring 2004 Exam 3 P3(b) | Needed as a step. The counts there are obvious (one or three per object). |
| S8 Independence under a constraint | 3c | none | none |

## 2. Demand

| Skill | In the closing task | In the exams | Distance from the block's worked examples |
|---|---|---|---|
| S1 | Justification (derivation), new situation through the drift | Routine to application; a density is to be stated or found | Short: goal 1 derives the same curve. Only the shift is new, and the stem prepares it. |
| S2 | Routine (1b interval, 3b), reverse (T from the 68 % interval) | Application with a quantitative argument (2004 E3 P3b) | Very short: goal 1 has the reverse reading, the fourfold temperature and the mass scaling. |
| S3 | Judging a claim | no counterpart | Medium: the text never treats a drifting gas. |
| S4 | Application | Application | Short to medium: the product is in the text, the numerical ratio is new. |
| S5 | Justification, new geometry in two dimensions, reverse (T from the jitter) | Application; derivation (2003 E2 P3) | Medium: the spring pendulum is the model, but G/R as spring constant and the two directions must be found. |
| S6 | Judging a derivation | no counterpart | Short: parallel to the text's warning about speed versus velocity components. |
| S7 | Application, new system | Routine | Medium: three bodies and free translation go beyond the two-term table. |
| S8 | Judging a claim, justification | no counterpart | Long: the block names independence but shows no constrained case. |

## 3. Steps and workload

The minutes are my estimate for a learner who has worked through the block. They are not measured.

| Item | Elementary steps | Minutes | Points | Closest exam parts and their points (each exam totals 100) |
|---|---|---|---|---|
| 1a | 7: shift, Boltzmann factor, compare exponents, prefactor, read σ, solve for T, evaluate | 8–10 | 2.75 | 2003 E3 P1(a): one of five parts sharing 45 points; about 3 steps |
| 1b | 4: double σ, interval, verdict, reason | 3–5 | 0.5 | 2004 E3 P3(b): 7 points, about 4 steps |
| 1c | 5: 3/2 k_BT, value, deviations, product, count | 4–6 | 0.5 | 2004 E3 P4(b): 4 points, about 2 steps |
| 2a | 6: split into x and y, factorise, identify Gaussian, variance, mean squares, add | 8–12 | 2.25 | 2003 E3 P1(b): one of five parts sharing 45 points; 2004 E3 P3(a): 10 points |
| 2b | 3: relate s² to the energy, solve, evaluate | 2–4 | 0.25 | 2003 E2 P3(d): one of four parts sharing 40 points |
| 2c | 1–2 | 2–3 | 0.25 | none |
| 3a | 7: kinetic terms, spring terms, translation, count, mean, ΔE per system, total | 6–9 | 2.5 | 2003 E2 P3(d) |
| 3b | 2–3 | 2–3 | 0.5 | 2004 E3 P3(b): 7 points |
| 3c | 2: find the constraint, conclude | 3–4 | 0.5 | none |

The total is about 40 to 55 minutes. This is clearly more work than the comparable exam parts taken together. Much of it is breadth and short numerical work rather than greater depth.

## 4. Judgement per skill

| Skill | Judgement | Reason |
|---|---|---|
| S1 | **Comparable** | The object is the same as in 2003 E3 P1(a). The task asks for more justification and adds a drift, but stays close to goal 1. |
| S2 | **Comparable** | 3b and the interval in 1b are one-step scalings, easier than 2004 E3 P3(b). The reverse reading in 1a, and combining components in 1c and 2b, make up the difference across the task. |
| S3 | **Comparable** | No exam counterpart. It is a short conceptual judgement with one real idea. |
| S4 | **Comparable** | It needs the same factorisation as 2004 E3 P3(a), evaluated at a point instead of written as a joint density. |
| S5 | **Comparable** | The harmonic position density of 2003 E3 P1(b) is needed, plus a further step to the mean energy and to T. The heavier ensemble method of 2003 E2 P3 lies outside the course. |
| S6 | **Comparable** | No exam counterpart. It is a small judgement, on the scale of the exams' short explanatory parts. |
| S7 | **Above** | Counting in a coupled system with free translation asks more than the obvious counts in the exams. |
| S8 | **Above** | The exams have no constrained case. The demand is modest but real, although the question reveals that the claim is wrong. |

## 5. Connecting block

This does not apply here.

## Findings

- **listed** · Goal 2 and item 3c · The goal text explains "independent" as each term depending on its own quantity, with the energy being their sum. The four spring terms in 3c seem to satisfy this, because it does not say that each quantity must be free to change while the others stay fixed. · Reason for the label: the cancellation argument that follows implies this freedom, the question already says the count is not allowed, and only 0.5 points are at stake.
- **listed** · Scoring `not-independent` · The criterion does not say outright whether the script must state the constraint (three extensions fix the fourth) or whether calling the extensions dependent is enough. · Reason for the label: the criterion names the four extensions and gives the constraint as its reason, so a careful grader will look for a dependence among these quantities and not just the word "independent"; an explicit "it suffices that …" would settle it.
- **listed** · Item 1c and scoring `three-directions` · It is not stated whether 3/2 k_BT alone earns the 0.25 points or whether the value in joules is required. · Reason for the label: the question asks about an atom of this particular beam, so a careful learner gives the number, and the physical core is clear either way.
- **listed** · Items 3a and 3c · The claim quoted in 3c (springs plus velocities) shows the counting scheme that 3a asks the learner to find, which cues the 2.25 points of `count-terms`. · Reason for the label: the learner must still set up the energy and notice the free translation, and goal 2's table already shows the scheme.
- **listed** · Items 2a and 2c · 2c tells the learner in advance that counting the potential energy as a single term with ½k_BT is wrong, which defuses the main trap of 2a. · Reason for the label: the points in 2a still require a derivation from the Boltzmann factor, so the ability has to be shown.
- **note** · Item 1, stem · The stem says that a co-moving observer sees a gas at rest, which hands over most of the one step in 1a that goes beyond goal 1's derivation. · Reason for the label: it affects how far the item transfers, not its correctness or grading.
- **note** · Item 3b · Taken alone, it is easier than Spring 2004 Exam 3 Problem 3(b), which uses the same law in a setting the learner has to set up. · Reason for the label: the skill as a whole is comparable across the task, and that exam part is linked as practice.

Overall level: comparable
Verdict: confirmed

## One question on the corrections

**No, the earlier verdict does not have to change.** I have not seen the exam problems, so for them I rely on the earlier answer's descriptions.

## 1. Blocking findings

The earlier answer had none, so there is no failing script to replay. Its three points on unclear wording or scoring (meaning of "independent", `not-independent`, `three-directions`) are now settled.

## 2. The changed passages

**Points and ceilings.** Items 1, 2 and 3 carry 3.75, 2.75 and 3.5 points, together 10.

| Performance | Points in its steps | Left without the core | Ceiling |
|---|---|---|---|
| Width and temperature | 4.0 | 1.75 | 7.75 |
| Derived mean energy | 2.75 | 0.5 | 7.75 |
| Counting terms | 3.25 | 1.0 | 7.75 |

No script lacking one of these cores reaches 8.

**Physics.**
- The new definition of independence is correct. It excludes the four extensions and admits the two in 3a.
- The two-spring example is correct: one displacement gives one quadratic term.
- The ring route is correct. On a flat surface, equal intervals of $s^2$ are equal areas. The exponential distribution in $s^2$ then gives $\overline{s^2}=2Rk_BT/G$, so the mean energy is $k_BT$.
- The flat-dish assumption fits the data: $s$ is about 32 µm against $R=5$ mm.

**Scoring.**
- "Not independent", with no reason, now clearly earns 0.
- "Three extensions fix the fourth" earns 0.5.
- "The energy stays $\tfrac52k_BT$" earns 0 for `same-energy`. Adding "no mass occurs in it" earns 0.25.
- A wrong count with that same remark about the mass also earns the 0.25, and stays under the ceiling.
- A bare $\tfrac32k_BT$ earns its 0.25.

One narrow borderline wording remains in `not-independent` (first finding).

**Teaching and demand.** Nothing newly demanded is untaught. The ring route is only an alternative, and nobody has to use it.

**Languages.** The German and English changes have the same meaning. The English wording edits do not alter any demand.

**Difficulty.** The task is slightly easier than before:
- The two-spring example now shows a constrained case, which 3c only has to extend to four springs and three beads.
- The sentence about an absent quantity helps with the translation question in 3a.
- The flat-surface sentence helps a little in 2a and 2c.

This changes one judgement. The earlier "Long" distance and "Above" for S8 (independence under a constraint) no longer hold. I would now call S8 **comparable**. It is worth only 0.5 points, so the overall level stays.

## 3. The rest of the earlier answer

I see no reason to doubt it otherwise. My recomputation gives 48.0 K, 300 to 700 m/s, 9.9·10⁻²² J, 0.223, 290 K and 0.345 J.

S7 (counting in a composite system) can stay "above": the learner must still set up three velocities and two extensions for a coupled system. The remarks on cueing and on the co-moving observer still apply.

## Findings

- **listed** · Part B, `not-independent` · One accepted reason, "keine von ihnen kann sich ändern, während alle anderen gleich bleiben", is close to the rejected "Nur zu sagen, dass sie nicht unabhängig sind". A script saying "they cannot be changed independently" lies between the two. · Reason for the label: a careful grader can apply the test of whether the script says something about changing one extension relative to the others, which this sentence does; the physics is right, and the borderline is narrow.
- **note** · Part A, goal 2, and item 3c · "Halten zum Beispiel zwei Federn ein Kügelchen zwischen zwei Wänden, geben sie zusammen nur einen Beitrag" is a close model for 3c. · Reason for the label: it shortens the transfer on 0.5 points, but the learner must still find the constraint among four springs.
- **note** · Part B, `dish-idea` · "ebenso eine Rechnung mit Ringen" accepts a derivation that reaches $k_BT$ without showing $\tfrac12k_BT$ for each term separately. · Reason for the label: it is still a correct derivation from the Boltzmann factor for both quadratic terms, and by the symmetry of $x$ and $y$ each carries half.

Overall level: comparable
Verdict: confirmed
