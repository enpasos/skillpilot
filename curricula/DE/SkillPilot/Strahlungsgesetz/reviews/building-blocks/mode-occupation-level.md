# Reading of the level · Faktor 3 · Wie eine Mode besetzt ist

| | |
|---|---|
| Block | Faktor 3 · Wie eine Mode besetzt ist (`43a0aa0b-fbe1-5114-b2cc-70ab02c1831a`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:5db00461107a93f74971c413feac6223bed2d38467f56723c24be05aac103591` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block and its prior knowledge, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level comparison: block 9, “Faktor 3 · Wie eine Mode besetzt ist”

I recomputed the model solution, and all its numbers and formulas are correct:

- **Item 1:** q = 0.383, P(≥2) = 32.7 %, 2q − q² = 0.619.
- **Item 2:** q = 0.1, f = 95.9 THz, mean photon number 0.22.
- **Item 3:** P(0) = 0.526, mean 1.18, mean without boundary cost 1.5, high-temperature limit 50.

The problem I found is in the scoring of 1a.

Exams are abbreviated below as, for example, “S13 Final P2(a)” (Spring 2013, Final Exam, Problem 2a). E1 to E4 are the term exams.

## 1. Skills and exam problems

| Skill | Items | Exam problems | Kind of link |
|---|---|---|---|
| A. Set up Boltzmann weights and normalise them | 1a, 3a | S13 Final P2(a); S13 E2 P2(a); S04 E3 P4(a), (b), (d); S04 E4 P3(a) | Same skill on other systems. P2(a) is the direct parent of item 3. |
| B. Count the ways a total arises from two units | 1a | S03 E1 P1(d); S13 Final P1(a), (b); S04 E2 P3(b) | Same skill. S03 E1 P1(d) is closest (probability of a total). |
| C. Combine independent events (at least two; overlap) | 1b, 1c | S04 E1 P3(a); S13 E1 P1(b) | Same idea, with continuous variables and integrals |
| D. Infer q and the frequency from an observed probability | 2 | S13 Final P1(d) | Needed only as algebraic inversion. No exam examines this inference. |
| E. Derive a mean number from the distribution | 3b (formula applied in 2) | S13 Final P2(b), (d); S13 E2 P2(a); S03 E4 P3(a), (b); S04 E4 P3(b) | Same skill. The mean of an oscillator mode is supplied on information sheets and used as a step (S04 E4 P1(c), S13 Final P3(c)). |
| F. Carry the model to another system and name its conditions | 3c | S04 E4 P1 | Loose link (transfer of a radiation derivation). No exam asks for the conditions. |
| G. High-temperature limit of a system with finitely many states | 3d | S13 E2 P2(b); S04 E3 P4(d), (e); S04 E2 P3(e) | Same skill |
| H. Explain what a term in a formula does (the −1) | 3d | S13 Final P3(d); S04 E3 P4(f) | Related justification. No direct counterpart. |

## 2. Demand

| Skill | In the closing task | In the exams | Distance from the block's worked examples |
|---|---|---|---|
| A | Application in a new situation; derivation | Mostly routine; S13 Final P2(a) allows the sum to stay unevaluated | 1a: moderate (two modes). 3a: clear (extra boundary cost). |
| B | Application in a new situation | Application | New; the block treats one mode only |
| C | 1b application; 1c judging a given claim | Application with derivation | New. The block's q² for one mode is a tempting wrong answer in 1b. |
| D | Reverse question | Not examined | Moderate; the block reads the mean backwards, not P(0) of two modes |
| E | Derivation in a new situation | Routine, limiting case or given formula | Near to moderate: the restart argument is in the block, the boundary is new |
| F | Justification | Rarely examined | 3c is near: the goal text states the conditions almost completely |
| G | Application, then comparison | Routine or application | Moderate; the block mentions a maximum number but not its limit |
| H | Justification | Justification | Near |

## 3. Steps and workload

The minutes are my estimates for a prepared learner. The exams as given state no duration, so I compare by points out of 100 per exam.

| Item (points) | Elementary steps | Minutes | Closest exam parts (points) |
|---|---|---|---|
| 1a (2.25) | 5: weight, count, one-mode sum, two-mode sum, result | 8–12 | S03 E1 P1(d) (part of 35); S13 Final P1(a), (b) (part of 20) |
| 1b (0.5) | 5: x, q, P(0), P(1), remainder | 5 | S04 E3 P4(b) (4) |
| 1c (0.75) | 3: overlap, its size, condition | 4 | S13 E1 P1(b) (15, heavier) |
| 2, frequency (0.75) | 4: equation, q, x, f | 5 | S13 Final P1(d) (part of 20) |
| 2, mean (0.5) | 2: one mode, doubled | 2 | S13 E2 P2(a) (10, heavier) |
| 3a (1.0) | 5: states, weights, sum, P(0), number | 7 | S13 Final P2(a) (part of 20, lighter) |
| 3b (2.25) | 6: P(≥1), restart equation, solve, combine, simplify, number | 10–12 | S13 Final P2(b) (part of 20, lighter) |
| 3c (0.75) | 3: mean, one state per number and equal steps, no maximum | 4 | No close part |
| 3d (1.25) | 5: q → 1, equal weights, 50, unbounded mean, role of −1 | 6–8 | S13 E2 P2(b) (10); S04 E3 P4(d), (e) (3 + 3) |

The total is about 38 steps and 50–60 minutes. This is a substantial test for a single block.

## 4. Judgement per skill

| Skill | Judgement | Reason |
|---|---|---|
| A | **Comparable** | 3a demands a closed form where S13 Final P2(a) accepts a sum. The systems are otherwise of similar difficulty. |
| B | **Comparable** | The count n+1 is easier than the exam binomials, but the learner must find it and build it into a normalised distribution. |
| C | **Comparable** | 1b and 1c alone are lighter than the minimum and maximum problems. Together with the sum of two modes in 1a, the demand matches. |
| D | **Comparable** | This is a short but real reverse question. There is no direct exam counterpart. |
| E | **Above** | 3b requires an exact mean with a modified ground state. S13 Final P2(b) asks only for a low-temperature approximation, and (d) uses an integral. |
| F | **Comparable** | The answer is close to the goal text, but no examined exam skill is undercut. |
| G | **Comparable** | It has the same equal-probability idea, plus a comparison with the unbounded mode. |
| H | **Comparable** | It is a short justification of the kind the exams ask for. |

## 5. Connecting block

This does not apply here.

## Findings

- **blocking** · Item 1a, criterion `both-modes` (2.25 P) · The criterion does not say what a script earns if it quotes the one-mode law (1−q)qⁿ and then correctly adds the n+1 products. The equivalent route is worded as *deriving* that law first, so one grader can give 0. Another can give 2.25, because the asked two-mode formula is derived and only 3b tells the learner to derive a quoted formula. With everything else correct, this is 7.75 against 10, so it decides pass or fail. Stating the requirement in 1a and in the criterion would close the gap. · Reason for the label: two careful graders would reach different results.
- **listed** · Criterion `same-formula` · It names the value 1.5, but the task asks for numbers only in a) and b). · Reason for the label: the task wording is explicit, so a careful grader should give the 0.25 for q/(1−q) without the number.
- **listed** · Criterion `mean-flipped`, direct-sum route · It asks for the sum to be worked out but does not say whether quoting Σn·qⁿ = q/(1−q)² from a formula collection is enough. · Reason for the label: the series is not developed in the block, and the criterion's demand for a derivation points a careful grader to rejecting a bare quotation.
- **note** · Item 3d · With all 100 magnets flipped there is no next magnet pointing up, so by the task's own wording there is no boundary cost in that state. · Reason for the label: as q → 1 all 101 weights tend to 1 either way, so the answer of 50 is unaffected.
- **note** · Item 3c · The conditions to be named (one state per number, equal cost per step, no maximum) are largely stated in the goal texts, so this part is close to recall. · Reason for the label: it is a small part, and the transfer demand of 3a and 3b carries item 3.

Overall level: comparable
Verdict: not confirmed

## One question on the corrections

# Check of the correction: block 9, “Faktor 3 · Wie eine Mode besetzt ist”

**Yes, the verdict has to change, to “confirmed”.** The one blocking finding is removed, and I find no new blocking problem.

## 1. The blocking finding (item 1a, `both-modes`)

**The script:** it quotes (1−q)qⁿ without deriving it anywhere, correctly adds the n+1 products, and has everything else right.

**Today's rules:** `both-modes` now says that this also earns nothing when the one-mode law “nur zitiert und nirgends in der Abgabe hergeleitet ist”. Task 1a announces the requirement.

**Points:** `both-modes` 0, `two-or-more` 0.5, `counted-twice` 0.75, `from-empty` 0.75, `mean-from-empty` 0.5, `no-flip` 1, `mean-flipped` 2.25, `same-formula` 0.75, `finite-row` 0.5, `why-minus-one` 0.75. The total is **7.75, a fail**, for both graders. **The finding is removed.**

## 2. The changed passages

**Recomputation.** The criteria still add to 10.
- **`distribution`:** without its core, at most 0.5 + 0.75 + 0.75 + 1 = 3 partial points remain, so the ceiling is 7.75.
- **`mean`:** at most 0.5 + 0.75 + 0.5 + 0.75 = 2.5 remain, so the ceiling is 7.75.

Both indispensable performances still fail a script that lacks them.

**The new allowances**
- Taking 1/(1−q), 1/(1−q)² and P(0) = 1−q as known does not remove the core of 1a. The script still needs the Boltzmann step and, for two modes, the count.
- In 3b, getting Σn·qⁿ from the two known sums is a real, if short, derivation.
- The third route in `why-minus-one` is correct and is taught (“beliebig viele”).

**Model solution.** The new argument S − 1 = qS gives S = 1/(1−q). It is correct, and so is the product for two modes.

**The three small repairs** work:
- The value 1.5 is no longer required in 3c.
- A missing number in 3a now has a price.
- The stuck magnet gives a boundary in all states from 1 to 100. There are 101 states and the mean still tends to 50.

**Taught and asked.** The equal energy hf per photon is in the goal text and belongs to a derivation “from the Boltzmann factor”. The new demands on quoted formulas are stated in 1a and 3b.

**Languages.** The German and English passages have the same meaning.

**Difficulty.** It is practically unchanged. “Do not influence each other” states independence a little more plainly. The explicit derivation demands are a little stricter than exams that supply such formulas. Neither shifts the level.

## 3. The rest of the earlier answer

I recomputed q = 0.383, 32.7 %, 0.619, 96 THz, 0.22, 0.53, 1.18, 1.5 and 50. All hold.

I do not have the exam texts, so I did not verify the exam comparisons.

One qualification: the closing task links S13 Final P2 (a), (b) as practice, which the earlier answer calls the direct parent of item 3. A learner who has done it has seen the system without the boundary cost. The boundary in 3a and 3b still has to be handled independently, so I would not change the overall level.

## Findings

- **listed** · `both-modes`, new deduction · “Fehlt, dass jedes Photon dieselbe Energie $hf$ kostet” leaves a borderline case: task 1c already prints q = e^(−hf/(k_BT)), so a script may work with q in 1a and barely mention the energy. · Reason for the label: a script that gives e^(−hf/(k_BT)) as the factor per photon has stated it, and the goal text leads a careful learner to say so.
- **note** · Item 3c · “Erkläre, warum hier dieselbe Formel herauskommt wie für die Photonen in einer Mode” is still largely answered by the goal texts, as the earlier answer observed. · Reason for the label: it is a small part, and 3a and 3b carry the transfer.

Overall level: comparable
Verdict: confirmed
