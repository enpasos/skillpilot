# Reading of the level · Woher die Temperatur kommt

| | |
|---|---|
| Block | Woher die Temperatur kommt (`003f6cbe-afb2-55b6-ad8e-1446ebaa7f72`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:8f03404b3482af43fe313bde39db8313fa317d5c81c39f731711e8213a50a5e8` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block and its prior knowledge, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level check: block 3, “Woher die Temperatur kommt”

I recomputed the task, and the model solution's results are correct:

- **Item 1:** β = 2.46·10²⁰ J⁻¹ and k_B = 1.39·10⁻²³ J/K. Single count ratios give k_B between 1.33 and 1.43·10⁻²³ J/K, inside the accepted range.
- **Item 2:** Rule 1 gives βk_BT = 1, and rule 2 gives βk_BT = 1 + βmgz.
- **Item 3:** T = √(Uε)/k_B, and 0.23^(1/√2) = 0.354.
- **Scoring:** the points add to 12.

## 1. Skills and exam problems

| Skill | Items | Exam problems | Kind of link |
|---|---|---|---|
| S1 Get the spatial dependence of a density from a position-dependent energy | 1a, 1c | S2003 Exam 3 P1b | Same skill: spatial density in a potential |
| | | S2004 Exam 3 P4b; S2004 Exam 3 P3a | Needed as a step: Boltzmann weights for populations or densities |
| S2 Get β and k_B from counted data | 1b | none | S2004 Exam 3 P4b runs the opposite way (energies to ratio) and uses no data |
| S3 Compare two expressions for p′(z), reject a rule, get β = 1/(k_BT) | 2a–c | none | S2013 Exam 1 P3c and S2003 Exam 3 P1d derive a force or pressure, but not by force balance and not to identify β |
| S4 Get the temperature from the entropy | 3a | S2013 Exam 1 P3b; S2013 Final P1c–d; S2004 Exam 2 P3c–d | Same skill |
| S5 Derive the Boltzmann factor from the reservoir's entropy change | 3b | none | S2004 Exam 3 P2 uses a bath's entropy change as a step |
| S6 Test a claim about reservoirs and explain it by ΔS | 3c | S2004 Exam 3 P2 | Related: judge entropy behaviour and justify it |
| | | S2003 Exam 3 P3b | Entropy changes only as a weaker link (needs integration) |

## 2. Demand

| Skill | In the task | In the exams | Distance from the block's worked examples |
|---|---|---|---|
| S1 | New situation (force upward, sign reversed), justification by paired states, a short claim to judge | Routine to application: write the weight, normalise | Near. Goal 1's argument with one sign changed, and the method is named in the task |
| S2 | Reverse question, routine arithmetic, a consistency check | none | Very near. Goal 1 already gets β from a halving height, and goal 2 compares it with k_BT |
| S3 | Rule 1 and the force balance are reproduction. Rule 2 and the rejection are judging a given claim | none | Near for rule 1, moderate for rule 2 |
| S4 | Routine: logarithm and one derivative, with Ω given | Routine calculus, but usually after building Ω, and partly with solving for E(T) | Goal 3 states that the slope is 1/T. Applying it to a formula is new but short |
| S5 | Application: special Ω(U), approximation for ΔE ≪ U, identification with T | none | Moderate at most. The general derivation is in goal 3 |
| S6 | New situation (two joined reservoirs), judging a claim, justification | Mostly short justifications | Moderate. The cold/hot reason is stated in goal 3 and on card 2, the two test cases are new |

## 3. Steps and workload

The minutes are my estimates for a learner of this course.

| Item | Elementary steps | Minutes | Points in task | Closest exam part and its points (of 100 per exam) |
|---|---|---|---|---|
| 1a | 5 | 8 | 2.25, plus 0.25 for the check | S2003 Exam 3 P1b (share of a 45-point problem): 3–4 steps |
| 1b | 4 | 5 | 0.5 for β, 0.5 for k_B | none |
| 1c | 2 | 2 | 0.25 | none |
| 2a | 4 | 6 | 0.5 | S2013 Exam 1 P3c (8 points): 3 steps, loose link |
| 2b | 3 | 5 | 0.5 | none |
| 2c | 4 | 6 | 2.25 | none |
| 3a | 3 | 3 | 0.25 | S2013 Exam 1 P3b (8 points): 3–4 steps. S2013 Final P1c–d (share of 20 points): about 6 steps |
| 3b | 5 | 10 | 2.25 | none |
| 3c | 7 | 12 | 2.5 | S2004 Exam 3 P2 (10 points): 3–4 steps |

In total this is about 37 steps and 55–60 minutes. The chains in items 2 and 3 are at least as long as those in the comparable exam parts. The single calculations are lighter.

## 4. Judgement per skill

- **S1: comparable.** The exam part asks for more calculation (normalisation, which this course excludes), and the task asks for more justification.
- **S2: comparable.** There is no exam counterpart. It is a short reverse calculation close to the worked example.
- **S3: comparable.** There is no exam counterpart. Rejecting rule 2 for every β is a real argument of the kind a university exam could ask for.
- **S4: comparable.** The differentiation matches the corresponding exam step. The exams' extra work is mainly building Ω, which is counting rather than this block's skill. Item 3a alone is light, but its result is carried through 3b and 3c.
- **S5: comparable.** No exam asks for this derivation. The task applies it to a concrete reservoir. The scoring has a gap here (see Findings).
- **S6: above.** It asks for more than the short justification parts in the exams: two cases, one of them new, a verdict and a reason.

## 5. Connecting block

This does not apply here.

## Findings

- **blocking** · Part B, `factor-from-entropy`, rule for a difference of two roots · A script that stops at P₂/P₁ = exp[2√((U−ΔE)/ε) − 2√(U/ε)] and never reaches e^(−ΔE/(k_BT)) still gets 1.25 of 2.25, so with everything else right it has 11 of 12 and passes. This contradicts the stated ceiling of 9.75 for `entropy-and-options` and gives partial credit on a core step. A fix is to give this step no points unless the exponent linear in ΔE is reached. · Reason for the label: the task can be passed without showing the ability to derive the Boltzmann factor.
- **note** · Item 3b and `factor-from-entropy` · The accepted route ΔS = −ΔE/T with T from 3a turns 3b into goal 3's derivation with one substitution, without working with ΔE ≪ U on Ω(U). · Reason for the label: the route is correct and still goes through the entropy, it only lowers the demand.
- **note** · Items 1b, 2a (rule 1), 2b, 2c (rule 1) and the cold/hot reason in 3c · These closely repeat worked passages, and the new demand lies in the sign reversal, rule 2, the special Ω(U) and the two test cases. · Reason for the label: the new parts keep the task as a whole on level.
- **note** · Item 2c · The learner knows beforehand that rule 1 wins, since it is the factor taught in the block and used in item 1. · Reason for the label: the scoring gives points only for the comparison, so knowing the winner earns nothing.
- **note** · Item 1c · Once 1a is correctly written, 1c needs hardly any further thought. · Reason for the label: it carries only 0.25 points and does no harm.

Overall level: comparable
Verdict: not confirmed

## One question on the corrections

**Yes, the verdict changes to confirmed.** The one blocking finding is removed, and I find no new one in the changed passages.

## 1. The blocking finding

The script solves everything else correctly. In 3b it stops at P₂/P₁ = exp[2√((U−ΔE)/ε) − 2√(U/ε)].

`factor-from-entropy` now gives no points when the change stays a difference of two roots. A bare −ΔE/T does not rescue it.

| Step | Points |
|---|---|
| `paired-states`, `measured-beta`, `boltzmann-constant`, `energy-decides` | 2.25 + 0.75 + 0.5 + 0.25 |
| `column-slopes`, `column-balance`, `slope-comparison` | 0.5 + 0.5 + 2.25 |
| `reservoir-temperature`, `factor-from-entropy` | 0.25 + **0** |
| `second-fraction`, `hot-loses-less` | 0.25 + 2.25 |
| **Total** | **9.75, fail** |

This matches the stated ceiling for `entropy-and-options`. The finding is **removed**.

Two neighbouring scripts are also handled. Linearising the difference correctly still earns full credit. Jumping from the roots to e^(−ΔE/(k_BT)) without showing it falls under "merely stated".

## 2. The changed passages

**Ceilings.** All four indispensable performances still cap at 9.75. I find no changed rule that lets a script pass without one of them.

**`factor-from-entropy`.** It is stricter. It asks only for what 3b already demands ("show that this is the Boltzmann factor"), using a derivative or a first-order approximation that the learner knows.

**`paired-states`.** A sign slip with the energy correctly stated now costs 0.5. A script writing N(0)e^(−βFz), checking only that the ratios are all near 2, and answering c) correctly gets 11.5. This is more lenient, but agrees with the general rule on sign errors. If the script draws the wrong physical conclusion, it gets 9.75 at most.

**`slope-comparison`.** The added reason is correct. p = nk_BT and p′ = −mgn give n′ = −(mg/(k_BT))n. Rule 2 would need β/(1+βmgz) = 1/(k_BT) at every height, which no positive β satisfies. The comparison with the force balance is still required.

**`hot-loses-less`.** It is more lenient about how each case is justified, and about follow-through from an arithmetic slip. The general reason through the entropy change is still required.

**Part A.** "w times as common" is better than "rarer by the factor w". The new sentence in goal 3 is correct. It makes 3a (0.25 points) a slightly more direct application, although the content was already there. The other wording changes alter nothing of substance.

**Languages.** The German and English passages have the same meaning.

**Level.** 3b's scoring now enforces the derivation the task asks for. The other changes move the demand only slightly, and none changes my view relative to the exam problems.

## 3. The rest of the earlier answer

I rechecked the main numbers:
- β = 2.46·10²⁰ J⁻¹
- k_B = 1.39·10⁻²³ J/K, with single ratios giving 1.33 to 1.43·10⁻²³ J/K
- 0.23^(1/√2) = 0.354
- the points add to 12

I see no reason to doubt its level judgements or its notes.

## Findings

- **listed** · Part B, `paired-states` · "Wer daraus schließt oder in c) zustimmt, dass die Tröpfchen nach oben seltener werden" does not say sharply where a sign slip ends and a wrong conclusion begins. The formula e^(−βFz) already says the numbers fall, and the claim in c) is about what the Boltzmann factor would require. This matters, since the step is worth 1.75 or 0. · Reason for the label: a careful grader cannot count the bare formula as the conclusion, because the preceding 0.5 rule would then never apply. Agreeing with the claim in c) is recognisably what is meant.
- **listed** · Part B, `paired-states`, both languages · "Fehlt dieser Schluss, kostet das 0,5" now follows the sentence about starting from the top layer, so "dieser Schluss" is separated from what it refers to. · Reason for the label: the criterion contains only one such conclusion ("Schließt daraus…"), so a grader still finds it.
- **note** · Part B, `hot-loses-less` · "even if this fraction is wrong because of … an arithmetic slip" can give full credit to a verdict on the 2U case that supports the claim and sits uneasily with "cold loses more". · Reason for the label: this is ordinary follow-through, the other case must still refute the claim, and the entropy reason is still required.

Overall level: comparable
Verdict: confirmed
