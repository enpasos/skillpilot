# Reading of the level · Einsteins Weg zum selben Gesetz

| | |
|---|---|
| Block | Einsteins Weg zum selben Gesetz (`a2600f1b-3e19-5d71-9b68-2b54c901574c`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:fbb48a42cfdcd249cb92c141c6c3e1f853a418b4f0979ed40dd0f1ee50f5cd18` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block and its prior knowledge, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level comparison: block 12, “Einsteins Weg zum selben Gesetz”

I recomputed the model solution. The results u_f = √(A/C)·e^(−hf/k_BT), D = A, A/C = (8πhf³/c³)², 4500 transitions each way, 1/10 in the upper state, 0.46 % loss and an 80 % threshold are all correct. The points add to 12, and all four ceilings of 9.75 are correct.

## 1. Skills and exam problems

| Skill | Items | Exam problems | Kind of link |
|---|---|---|---|
| S1 Balance absorption against spontaneous emission, solve for u_f, show by a limit that it cannot be Planck | 1 | Sp04 Exam 3 P4b (population ratio); Sp13 Exam 2 P2b, Sp03 Exam 4 P3c (limits); Sp13 Exam 2 P3 (gain equals loss) | Ratio and limits are needed as steps; P3 is related in form. No exam has a balance of transition rates. |
| S2 Derive n̄ from the balance with stimulated emission, fix a constant by the high-T limit | 2a | Sp13 Final P3c, P5a (Bose occupation used) | Related result only. No exam derives it from transition rates. |
| S3 Trace the −1 to stimulated emission | 2b | none | none |
| S4 Numbers of transitions and share in the upper state | 2c | Sp04 Exam 3 P4b, P4d | Occupation ratio and probability are the same kind of step. |
| S5 Fix the prefactor from the classical limit and state the law | 3a | Sp04 Exam 4 P1b, P1c | Same goal (a thermal radiation law), different route. |
| S6 Say why the law cannot depend on the atoms | 3b | none (Sp13 Exam 2 P3 touches Kirchhoff's law) | none as an examined skill |
| S7 Net absorption of a thermal two-level gas | 4a | Sp13 Exam 2 P2a; Sp04 Exam 3 P4b; Sp04 Exam 4 P3c | Thermal populations are needed as a step. Net absorption of a beam is not examined. |
| S8 Inversion threshold with a mirror loss | 4b | Sp13 Exam 2 P3 | Related in form only (balance of input and loss). |
| S9 Explain why the beam saturates | 4c | none; short “explain” items such as Sp04 Exam 3 P4f, Sp13 Final P3d | Form only |

## 2. Demand

| Skill | In the task | In the exams | Distance from the block's worked examples |
|---|---|---|---|
| S1 | Application, then justification | Routine ratios and limits | Near: the worked argument with u_f² and 2hf. The new idea is the doubled energy gap. |
| S2 | Application and justification; result known from an earlier block | Occupation formula is supplied and applied | Near to medium: the taught balance and B₁₂ = B₂₁ argument, now with squares. Both rates are given. |
| S3 | Recall, plus a one-line counterfactual | Short qualitative explanations | None: stated in the text and on a card. |
| S4 | Application, partly reverse (total from the spontaneous part) | Routine | Medium |
| S5 | Application; target known in advance | Application in a new situation (two dimensions, result not known) | Near: the taught comparison with one square root added. |
| S6 | Justification by recall | — | Uses an earlier block. |
| S7 | Application in a new situation, plus justification | Routine populations | Medium: loss proportional to N₁ − N₂ has to be turned into a number. |
| S8 | Reverse question (required population from a required gain) in a new situation | Balance with a given loss (Sp13 Exam 2 P3) | Farthest: the text treats mirror loss only qualitatively. |
| S9 | Justification | Short explanations | Medium |

No item asks the learner to judge a given claim or derivation. Sp13 Final P5 does so in part (a mistaken statement about the chemical potential), but on a topic outside this block.

## 3. Steps and workload

The minutes are my estimate for a learner who has worked through the block. They are not measured.

| Item | Elementary steps | Minutes | Closest exam part | Its points |
|---|---|---|---|---|
| 1 | 6 (balance, ratio, solve, root, limit, contrast) | 6–10 | Sp04 Exam 3 P4b with Sp13 Exam 2 P2b | 4 and 10 |
| 2a | 6 (balance, insert, two limits, D = A, root, solve) | 8–12 | Sp13 Final P5a | part of 20 |
| 2b | 2 | 2–4 | Sp13 Final P3d | part of 20 |
| 2c | 4 | 4–6 | Sp04 Exam 3 P4b, P4d | 4 and 3 |
| 3a | 6 | 6–10 | Sp04 Exam 4 P1c | part of 35 |
| 3b | 1 | 1–3 | Sp04 Exam 3 P4f | 3 |
| 4a | 5 | 6–10 | Sp04 Exam 3 P4b, P4d | 4 and 3 |
| 4b | 4 | 6–10 | Sp13 Exam 2 P3a | 10 |
| 4c | 3 | 3–6 | Sp04 Exam 3 P2 | 10 |
| **Total** | **37** | **42–71** | | |

In elementary steps, the task is longer than Sp13 Exam 2 P2 and P3 together (about 25 by my count). Its steps are mostly smaller, and no item needs a longer chain than a mid-sized exam sub-part.

## 4. Judgement per skill

| Skill | Judgement | Reason |
|---|---|---|
| S1 | comparable | It is close to the worked example, but it needs the 2hf gap and an argument from a limit. That matches exam parts on ratios and limits. |
| S2 | comparable | The rates are given and the result is known. The D = A argument and the root still ask as much as a typical derivation sub-part. |
| S3 | comparable | It is recall, like the shortest qualitative items, and carries only 0.5 points. The exams do not examine this content. |
| S4 | comparable | Same kind of occupation arithmetic, with one extra turn. |
| S5 | comparable, at the lower end | Sp04 Exam 4 P1 asks for an unknown law and for mode counting. Mode counting belongs to earlier blocks. What is left, assembling and checking a law, is about equal. |
| S6 | comparable | No direct counterpart. It is a very small explanation item. |
| S7 | comparable | The populations are routine; applying them to a beam goes a little further. |
| S8 | comparable | A new situation asked in reverse, but with a short linear inequality. It is on a par with Sp13 Exam 2 P3. |
| S9 | comparable | A causal chain of three links, at least as demanding as the short exam explanations. |

## 5. Connecting block

This does not apply here.

## Findings

- **blocking** · Task 3b and criterion `same-law` · The task asks why these atoms must give the same law, but the criterion asks the script to justify that equilibrium radiation is independent of the wall material. For an answer that only cites this earlier result, one grader can give 0.25 and another 0 (literal reading, no two-oven argument), which can turn 10 into 9.75. The criterion should say whether citing the result is enough. · Reason for the label: two careful graders would reach different results.
- **listed** · Task 4a, second question · “Kann er … stärker werden?” could mean “be amplified” or “come out stronger than at hf = k_BT”, and only the first leads to the intended “no”. · Reason for the label: the block uses “stärker” for amplification, so a careful learner reads it correctly.
- **listed** · Part B, general rule on a retained misconception against the hf-for-2hf deductions · A learner who explicitly states a gap of hf could be read as holding an error that voids dependent work, while the step criteria name deductions of 0.5 and 0.25. · Reason for the label: a careful grader applies the specific criteria over the general rule.
- **note** · Criteria `without-stimulation`, `both-rates`, `full-law` · A script that uses hf throughout ends with a law that is not Planck's and still reaches 11.25, if 2c is done from the balance. · Reason for the label: the criteria state this cost unambiguously, and it concerns the two-photon variant, not Einstein's argument.
- **note** · Tasks 2 and 3 · Both rate laws and C·u_f² = D·n̄² are given, and n̄ and Planck's law are known from earlier blocks, so the learner works towards a known target. · Reason for the label: the scoring rejects bare or copied results, so the derivation still has to be shown.
- **note** · Indispensable performance `balance` · It includes `transitions-count`, which uses all three processes and not only absorption and spontaneous emission. · Reason for the label: the ceiling of 9.75 holds with or without that step.

Overall level: comparable
Verdict: not confirmed

## One question on the corrections

# Does the earlier verdict have to change? Yes: it becomes “confirmed”

## 1. The blocking finding

The earlier answer had one: on task 3b, graders could differ on an answer that only cites material independence.

**The script:** everything as in the model solution, except that 3b reads: “Equilibrium radiation does not depend on the wall material, so the law is the same.”

| Step | Points |
|---|---|
| `without-stimulation` | 2.25 |
| `both-rates` | 2.25 |
| `minus-one` | 0.5 |
| `transitions-count` | 0.5 |
| `upper-share` | 0.5 |
| `full-law` | 2.25 |
| `same-law` | 0.25 |
| `warm-gas` | 0.75 |
| `net-count` | 2.25 |
| `steady-beam` | 0.5 |
| **Total** | **12** |

The borderline version, without `minus-one`, `transitions-count`, `upper-share` and `steady-beam`, now gets 10 and passes. The criterion says “Diese Tatsache darf als bekannt vorausgesetzt sein”, so no grader can demand the two-oven argument. **The finding is removed.**

## 2. The changed passages

**Ceilings.** All four are still 9.75:
- `balance`: 12 − 2.25, keeping `transitions-count`.
- `coefficients`: 12 − 2.25, keeping `upper-share` and `minus-one`.
- `prefactor`: 12 − 2.25, keeping `same-law`.
- `amplification`: 12 − 2.25, losing `net-count`.

The new name of `coefficients` matches what its steps test.

**Scripts I tested:**
- **Known n̄ inserted into the balance to get D = A:** `both-rates` gives 0, so the total is 9.75. This is clear and closes a route around the derivation.
- **n̄ solved from the balance with D open, then D = A by comparison with the known formula:** the formula does not replace the derivation. Only the limit argument is missing, so the total is 11.5.
- **hf instead of 2hf throughout:** 0.5 comes off once, in task 1. The script gets n̄ = 1/(e^{hf/2k_BT} − 1) and a prefactor 4πhf³/c³, for a total of 11.5. The new `full-law` sentence now agrees with the general rule on follow-on steps.
- **4b:** “Mehr als welcher Anteil” fits the strict inequality and the answer of 80 %.
- **4c:** “auf Dauer” is right, because atoms already stored in the upper state can briefly give more photons than the pump supplies.

**4a.** The old ambiguity of “stärker” is gone. The new wording has a much smaller imprecision, listed below.

**Teaching and languages.** Nothing new is demanded that is not taught or asked. The changed German and English passages have the same meaning, including the reworded sentence in goal 3.

**Difficulty.** 4a and 4b are clearer, `both-rates` is slightly stricter, and `full-law` is 0.25 more lenient in one case. None of this moves the level against the exams.

## 3. The rest of the earlier answer

I see no reason to doubt it. I rechecked the central results (A/C = (8πhf³/c³)², 4500 transitions, one tenth, 0.46 %, 80 %), and they are correct. I do not have the MIT exam problems, so I rely on the earlier answer's account of them.

## Findings

- **listed** · Task 4a · “Kann er bei noch höherer Temperatur im Gas Photonen gewinnen statt verlieren?” Read literally, this could include the gas's own glow, by which goal 3 says a weak beam can become brighter. · Reason for the label: the task says “Die spontane Emission darfst du beim Zählen weglassen”, and the model answer says “Allein durch Heizen”, so a careful learner answers “no”.
- **listed** · Part B, general rule against the hf deductions · “Ein ausdrücklich vertretener und beibehaltener fachlicher Irrtum ist kein kleiner Fehler” could be applied to a learner who states a gap of hf. · Reason for the label: the criteria name the specific cost (“kostet das $0{,}5$”), and `full-law` now says it costs nothing further, so a careful grader follows them.
- **note** · `full-law` with `without-stimulation` and `both-rates` · A script using hf throughout gets 11.5 with a law that is not Planck's: “kostet das hier nichts, denn dieser Fehler ist schon abgezogen”. · Reason for the label: it is one wrong input, all the decisive ideas are present, and the cost is stated unambiguously.
- **note** · Tasks 2 and 3 · The learner works towards a known target, with “$C\,u_f^2=D\,\bar n^2$” given. · Reason for the label: the derivation still has to be shown, and `both-rates` now says so more firmly.
- **note** · Indispensable performance `balance` · It includes `transitions-count`, which uses all three processes, not only absorption and spontaneous emission. · Reason for the label: the ceiling of 9.75 holds with or without that step.

Overall level: comparable
Verdict: confirmed
