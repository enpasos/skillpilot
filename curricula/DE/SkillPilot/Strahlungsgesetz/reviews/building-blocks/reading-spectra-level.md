# Reading of the level · Was ein Spektrum zeigt

| | |
|---|---|
| Block | Was ein Spektrum zeigt (`c014ef0b-2ce4-5ac4-93ef-3d8acc97418a`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:d21d1e812cae8c644b0806c48342db808e3a85796716f24905aef6eab9fe139a` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block and its prior knowledge, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level comparison: closing task of block 6, "Was ein Spektrum zeigt"

I recomputed the task's numbers and they hold:

- **Table:** all seven values match Planck's law at 1200 K.
- **Item 1:** the band is 40–80 THz, with 513 µJ/m³ and about 100 µJ in the oven. The two strips hold 87 and 131 µJ/m³, or 3.8·10¹⁵ and 2.3·10¹⁵ photons per m³.
- **Item 2:** 11 hits (0.65¹⁰ = 0.0135, 0.65¹¹ = 0.0088). About 2 % comes back out in c), and ¼ in d).
- **Item 3:** n̄ = 0.30 and 1.5·10⁻¹¹ J/m². The two mode numbers are mutually consistent (one polarisation in the flat cavity, band of about 1.2 THz).
- **Scoring:** the points sum to 12 and all four ceilings are 9.75.

## 1. Skills and exam problems

| Skill | Items (points) | Exam problems | Kind of link |
|---|---|---|---|
| A. Energy in a band from a spectral curve, with the band found from photon energies | 1a (2.25) | Spring 2013 Exam 2 P3b; Spring 2004 Exam 4 P1c | P3b: same skill, as an integral leading to a power. P1c: produces the curve itself. |
| B. A density gives no energy at a single point | 1c (0.5) | Spring 2003 Exam 1 P1e; Spring 2004 Exam 1 P1, P2 | Loose: same concept, for probability densities only. |
| C. Energy versus number of photons | 1b (0.5) | Spring 2013 Final P5a | Loose: a particle number from occupation times density of states. |
| D. Only temperature counts, shown by a second-law contradiction | 2a (2.25) | None | Spring 2004 Exam 3 P2 and Spring 2003 Exam 3 P3b use the second law through entropy, not this argument. Kirchhoff's law is supplied on exam information sheets. |
| E. Blackness through repeated reflection | 2b, 2c (0.75) | None | The exams state perfect or partial absorption as a premise. |
| F. From absorption to emission; is this hole a black body? | 2d (2.0) | Spring 2013 Exam 2 P3a–c; Spring 2003 Exam 4 P1c | P3b–c: same skill (a poor absorber is a poor emitter). The others need it as a step. |
| G. Three factors, and which of them changes | 3a, 3b, 3d (3.25) | Spring 2004 Exam 4 P1b–c; Spring 2013 Final P3b–c, P4b and e, P5a | Flatland: same skill in reduced dimension. Final: same product structure as a step. |
| H. Mean occupation is not the share of occupied modes | 3c (0.5) | None | Mean occupation is used in the Spring 2013 Final, but its meaning is not examined. |

## 2. Demand

| Skill | Closing task | Exams | Distance from the block's worked examples |
|---|---|---|---|
| A | Application with a reverse step (photon energy → frequency limits) | Application: choose an approximation, integrate, apply geometry | Moderate. The example gives the band; here it must be found and built from strips. |
| B | Judging a claim | Routine use of densities | None. The goal text refutes the same sentence with other numbers. |
| C | Application and justification | Derivation | Moderate, new comparison. |
| D | Justification, refuting a claim | Not examined | Near. It recombines the two-oven argument (goal 2) with the metal-in-a-filter argument (goal 3). The task names the cup, the procedure and the principle. |
| E | Routine, plus a short explanation | Not examined | 2b solves for n instead of evaluating. 2c is the worked example with other numbers. |
| F | New situation, judging a claim, justification | Application in a new situation (selective absorber), no justification asked | Large. The learner must see that "small hole means black" fails here. This is the strongest item. |
| G | 3a routine; 3b judging a derivation in a new geometry; 3d short transfer | Derivation in a new dimension or system | 3a is near. 3b is large. 3d is moderate. |
| H | Counterexample to a claim | Not examined | Very near: four modes become ten. |

The four 2.25-point steps carry 9 of the 12 points, and each asks for more than copying an example.

## 3. Steps and workload

Minutes are my estimates for a learner or examinee.

| Item | Points | Elementary steps | Minutes | Closest exam part | Exam points (of 100) |
|---|---|---|---|---|---|
| 1a | 2.25 | 5 | 7 | S13 Ex2 P3b: about 5 steps, 8 min | 10 |
| 1b | 0.5 | 7 | 7 | S13 Final P5a: about 4 steps, 8 min | part of 20 |
| 1c | 0.5 | 2 | 3 | none | – |
| 2a | 2.25 | 5 | 12 | none | – |
| 2b | 0.5 | 3 | 5 | none | – |
| 2c | 0.25 | 2 | 3 | none | – |
| 2d | 2.0 | 5 | 10 | S13 Ex2 P3c: about 4 steps, 8 min | 10 |
| 3a | 0.5 | 3 | 3 | none | – |
| 3b | 2.25 | 5 | 9 | S04 Ex4 P1b–c: about 7 steps, 15 min | part of 35 |
| 3c | 0.5 | 2 | 3 | none | – |
| 3d | 0.5 | 2 | 3 | S04 Ex4 P1d (scaling argument): about 3 steps, 6 min | part of 35 |

In total this is about 41 steps and about 65 minutes. The single exam parts involve harder mathematics. The closing task asks for more written justification.

## 4. Judgement per skill

| Skill | Level | Reason |
|---|---|---|
| A | Comparable | It has about as many decisions as S13 Ex2 P3b. The integral is replaced by strips, as the course convention requires, and the reverse step adds demand. |
| B | No real counterpart | It is recall, worth little. |
| C | Comparable | The calculation is simpler than in the Final, but it asks for an explanation. |
| D | Above | The exams do not ask for this justification. Within the block it is heavily guided. |
| E | No counterpart | Routine. |
| F | Comparable | It has less calculation than S13 Ex2 P3, but more judging and justification. |
| G | Comparable | The exams also derive the mode density, which this block leaves to the next one. In the shared part (assembling the product and saying what depends on geometry), 3b is as demanding as the exam step. |
| H | No counterpart | Near-recall. |

## 5. Connecting block

This does not apply here.

## Findings

- **blocking** · Scoring, `flat-cavity` · The criterion gives no points if the correct value per square metre is missing, while the general principle caps a small arithmetic or unit error at 0.5 points. Take a script with all reasoning right that writes 1.5·10⁻¹⁰ J/m² after a power-of-ten slip: one grader gives 1.75 of 2.25, another gives 0. Tie the zero clause to "no value determined from the factors" and say that small slips follow the general principle. · Reason for the label: two careful graders can reach different results, and an otherwise perfect script gets 11.5 (pass) or 9.75 (fail).
- **listed** · Scoring, `flat-cavity` · A learner who uses the energy per mode (same f and T) times the mode number, without naming photon energy and occupation separately, gets the right value and reason but 0 points. · Reason for the label: the task explicitly asks to go through the three factors one by one, and the rubric states the consequence, so a careful learner and grader are not misled.
- **listed** · Item 2a against goal 2 · The goal covers independence of shape and material, but the task only contrasts materials (soot and bright metal). · Reason for the label: the cup argument holds for any shape without change, so the central ability is still shown.
- **listed** · Item 3c and model solution · A single snapshot of ten modes shows that an average does not fix the occupied share. It does not show what that share is in equilibrium, where the mean occupation is a time average and the share is n̄/(1+n̄), about 0.23 here. · Reason for the label: the task asks only to show that the conclusion does not follow, and the counterexample does that.
- **note** · Items 1c, 2c, 3a, 3c · These closely repeat sentences or worked examples of the goal texts and carry 1.75 of 12 points. · Reason for the label: the large steps require new situations, so passing does not rest on recall.
- **note** · Item 2a · The task supplies the apparatus, the procedure and the principle, leaving the learner the contradiction, the step to energy density and the filter. · Reason for the label: the exams do not examine this skill, and the unconnected ovens prevent copying the goal 2 argument directly.
- **note** · Item 2c, scoring · A correct 2c has no points of its own. It only avoids a 0.25 deduction inside `leaky-hole` and earns nothing if 2d fails. · Reason for the label: graders reach the same result.
- **note** · Course sequence · Mode counting in a new dimension, as in Spring 2004 Exam 4 P1, is not tested here because the mode numbers are given. · Reason for the label: the block assigns this to a later block, which is where the comparison belongs.

Overall level: comparable
Verdict: not confirmed

## One question on the corrections

**Yes, the verdict has to change.** The one blocking finding is removed, and I found no new blocking problem.

## 1. The blocking finding

There was one: in `flat-cavity`, the zero clause contradicted the small-slip rule.

**Script:** everything is right, but 3b ends with 1.5·10⁻¹⁰ J/m² after a power-of-ten slip.

**Today:** a value was calculated from the three factors, so the zero clause does not apply, and the slip costs a stated 0.5. `flat-cavity` gets 1.75 and the total is **11.5, a pass**. Both graders arrive there. **Removed.**

The repair opens no gap. A script that leaves out n̄ (5·10⁻¹¹ J/m²) has not used either accepted way. It gets 0 in this step and at most 9.75 in total.

## 2. The changed passages

**Numbers.** These hold:
- 1c: 6.8 against 17.4 µJ/m³.
- Razor blades: n = 10.69.
- Worked example: 1/501 ≈ 0.2 %.
- 2d: one quarter comes back, so three quarters are emitted.
- Total 12 points, and all four ceilings are still 9.75.

**Scripts against the new rules:**

| Script (otherwise perfect) | Step | Total |
|---|---|---|
| 2d: one third comes back, so two thirds emitted, with reason | 1.75 | 11.5 |
| 2d: 99.7 % comes back, no comparison of hole and wall | 0 | 9.75 |
| 2d: returned share taken as emitted share | 0 | 9.75 |
| 2a: "absorbs = emits", no reason why | 0 | 9.75 |
| 2a: same, "otherwise it would get hotter or colder by itself", rest complete | 2.25 | 12 |

The last script has the argument in short form. The cup starts from the oven's temperature, so a spontaneous change is the forbidden difference. No script I tried passes without an indispensable performance.

**Taught and asked.** The new 1c needs only height times width and the zero-width argument, both taught. The rule needed in 2d (absorbed share equals emitted share) and the condition on the hole are now stated explicitly in part A. Nothing untaught is demanded.

**Languages.** German and English agree in meaning. "The accepted reason is" sounds narrower than "Als Begründung zählt", but the next sentence admits the second reason, so grading is unaffected.

**Easier or harder.**
- 1c is slightly harder, since it now requires a calculation.
- 2d is clearly nearer to the taught text. I would now call its distance from the examples moderate, not large. The learner must still see that the condition fails, find the share from the two losses per path and apply the rule.
- 2a is slightly nearer too, because part A now says what a black body in an oven gives off.
- The scoring is a little more forgiving.

Skill F stays comparable with Spring 2013 Exam 2 P3, where a known absorption–emission rule is also applied. The overall level does not move.

## 3. The rest of the earlier answer

I see no reason to doubt its overall judgement. I rechecked the numbers in 1a, 1b, 2b, 2c and 3 and they hold. Two remarks need updating: 1c is no longer a near-copy of a goal-text sentence, and the distance for skill F is smaller, as above. I did not re-verify the exam problems themselves or the seven table values against Planck's law.

## Findings

- **listed** · `black-cup` · The short form drops "than the oven" and hinges on "by itself": "if the reason given is that it would otherwise become hotter or colder by itself". · Reason for the label: for a script saying only "it would heat up", the oven setting and the equivalent-ways rule still lead a careful grader to accept it.
- **listed** · model solution 2d · The filter is not said to reflect the other frequencies: "ließe ein Filter vor dem Loch nur ein schmales Band durch". An absorbing filter would spoil the argument. · Reason for the label: part A states the reflection, and the scoring does not require this experiment.
- **listed** · `flat-cavity` (carried over) · Energy per mode times mode number, without naming photon energy and occupation, earns nothing: "It is not enough to say that a mode has the same energy in both." · Reason for the label: the task asks for the three factors one by one, and the rule is explicit.
- **listed** · item 2a (carried over) · Only materials are contrasted ("mit Ruß geschwärzt", "aus blankem Metall"), while goal 2 also covers shape. · Reason for the label: the cup argument works for any shape unchanged.
- **listed** · item 3c (carried over) · The model solution argues from one snapshot, "Der Mittelwert einer solchen Momentaufnahme", not from the equilibrium share. · Reason for the label: a counterexample is all the task asks for.
- **note** · item 2d · Part A now states the rule to apply: "sendet er dort also auch nur diesen Anteil dessen aus". · Reason for the label: applying it where the hole is not black is still a new situation.
- **note** · items 2c, 3a, 3c and the second half of 1c · These stay close to the goal texts. · Reason for the label: passing still depends on the large steps.
- **note** · item 2c, scoring (carried over) · A correct 2c earns nothing of its own: "kostet das $0{,}25$" only deducts. · Reason for the label: graders reach the same result.

Overall level: comparable
Verdict: confirmed
