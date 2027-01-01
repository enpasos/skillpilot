# Acceptance · Was Wärme bewegt

| | |
|---|---|
| Block | Was Wärme bewegt (`017dd9b9-b2d6-5e0f-8bba-41c6e95fe8b2`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:bdc9e7d482e7539d3dd0f1bb902f91cf291eaf2e52f19cd6868d24d216636817` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 was the approval: it assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. After that, passages in earlier blocks changed, which are prior knowledge here. The block, the reading of its level and both conversations stayed exactly as they were. Call 2 got the approval, the changed passages in both languages, the answer of the path reader about them and the block, and gave the verdict again. |
| Inputs of call 1 | `thermal-motion-path.md` `sha256:9df72aa6edf2e318fedec7a6b593dc22da61496474b89d3d52db12445a66e6a9`, `thermal-motion-level.md` `sha256:cc53b8ac5043b591951afbe98035656bc163be936b2746601b7e389675782fa8`, `thermal-motion-chat-manual.json` `sha256:040679ac6c1a3350f7c06d0f41b848d27683bc3e210066cc05b9c702430c14e2`, `thermal-motion-chat-autopilot.json` `sha256:5bb33d23cdbb8ee7b66102612c44e992ac40caeab433dc3c4f7fe15b374d2ceb` |
| Inputs of call 2 | `thermal-motion-path.md` `sha256:2dfd9bd11b2ef26c403482006ca15f4d67df2e52884739d4cae6e98af25d0653`, `thermal-motion-level.md` `sha256:cc53b8ac5043b591951afbe98035656bc163be936b2746601b7e389675782fa8`, `thermal-motion-chat-manual.json` `sha256:040679ac6c1a3350f7c06d0f41b848d27683bc3e210066cc05b9c702430c14e2`, `thermal-motion-chat-autopilot.json` `sha256:5bb33d23cdbb8ee7b66102612c44e992ac40caeab433dc3c4f7fe15b374d2ceb` |

The answers follow unedited.

## Call 1 · the approval

## 1. One idea

Yes. The Boltzmann factor of a quadratic energy term is a Gaussian. Its width carries the temperature, and its mean energy is therefore $\tfrac12k_BT$. Goal 2 follows from goal 1 in one line. The path can be walked with school statistics and the earlier blocks' counting of states in equal intervals.

Recomputed: $\sigma_x=300$ and $600$ m/s, $T=599$ K (≈600), trap $\overline{x^2}=4.14\cdot10^{-15}$ m² and $\sigma=64$ nm. All agree.

## 2. Both editions

I found no physical error in the lesson texts, task, solution or cards, and no difference in meaning. The data, demands, exclusions, partial credits and alternative reasons in `not-independent` correspond. The differences are stylistic.

## 3. Closing task

Recomputed: 48.0 K; 300 to 700 m/s; $9.9\cdot10^{-22}$ J; $e^{-3/2}=0.223$; 289.9 K; $3.45\cdot10^{-21}$ J per system, 0.345 J in total. The points are 3.75 + 2.75 + 3.5 = 10. In 3c the true mean is $3k_BT$, which is not required.

| Performance | Best script without the core | Another valid method | Small slip, later work correct |
|---|---|---|---|
| Width and temperature | Quotes $\sigma_x^2=k_BT/m$, everything else right: **7.75** | Width from the inflection points of the Boltzmann factor: **10** | Loses a 2 in the exponents ($T=24$ K): **9.5** |
| Derived mean energy | Only names equipartition for $x$ and $y$, everything else right: **7.75** | Uniform counting in $s^2$, mean $\overline{s^2}=2Rk_BT/G$: **10** | Takes $D=G/2R$, gets $2k_BT$ and 145 K: **9.5** |
| Counting terms | Counts three velocities and three positions; own 0.41 J, rest right: **7.75** | Centre-of-mass motion plus two vibration modes: **10** | Finds five terms, writes $5k_BT$: **9.5** |

All three ceilings equal the declared 7.75 and lie below the pass mark of 8.

## 4. Level

The comparison supports "comparable", as far as its descriptions of the exams go; I cannot check them.

- The three core steps have a stated yardstick. The Gaussian density and the harmonic position density have named exam counterparts. Counting in a coupled system is judged above the exams' counts.
- Three judgements have no counterpart (common motion, the variable $s$, dependent springs). They carry only 1 point and cannot move the overall verdict.
- The stem's co-moving observer and the flat-dish sentence lower the demand somewhat. The reading says so and still has enough margin not to fall below the level.

## 5. Chat path

**Without AutoPilot**
- Entry, pause and resumption work. The session resumed at goal 2.
- Goal 1 was saved after the learner compared exponents and read $T$ from an interval. The derivation had been shown first, but the ability matches the goal.
- Goal 2 was saved after the learner derived $\tfrac12k_BT$ for $v_x$ from its variance and counted terms in new systems. The spring derivation was written by the coach, not by the learner.
- The task was presented complete, with no help before the hand-in.
- **9.75 is right.** The only error is 0.0345 J, which costs that 0.25-point step.
- The feedback is correct apart from one loose reason on 3c. The next step works.

**With AutoPilot**
- Entry, pause, resumption and next step work.
- Both goals were saved on shown work, including the learner's own spring derivation.
- There was no help before the hand-in. **10 is right**: I find no error in the submission.
- The coach made some imprecise statements, listed below. None led the learner to a wrong result.

**Practice against the closing task**
- Neither conversation worked through a shifted velocity distribution, a potential in $x$ and $y$, or a chain of beads. Each core step therefore still needs something unpractised.
- Smaller steps were practised: reading $\sigma$ from 68 %, scaling with $T$ and $m$, $\tfrac32k_BT$, the $v$ versus $v_x$ argument (parallel to 2c), and, with AutoPilot, two springs on one bead (close to 3c).

## 6. Items of the readings

| Item | Status | My view |
|---|---|---|
| Path, blocking: independence too weakly defined | Settled: "can change while all the others stay the same", two-spring example, card | Agreed |
| Path, blocking: reason in solution 3c | Settled | Agreed |
| Path, listed: differences of positions, absent coordinate | Absent coordinate settled; differences left | Accept: the differences are linear, and no state-counting argument is scored |
| Path, listed: only a gas at rest is taught | Left | Accept: the stem gives the co-moving frame, and the shift keeps the core new |
| Path, listed: bare "not independent" | Settled | Agreed |
| Path, listed: `same-energy` | Settled | Agreed |
| Level, listed: meaning of "independent" | Settled | Agreed |
| Level, listed: must the constraint be stated? | Settled | Agreed |
| Level, listed: $\tfrac32k_BT$ alone | Settled | Agreed |
| Level, listed: 3c's claim cues 3a | Left | Accept: the learner must still set up the extensions and see the free translation |
| Level, listed: 2c cues 2a | Left | Accept: 2a still needs the Boltzmann derivation |
| Level, listed: "cannot be changed independently" | Left | Accept: it matches the third accepted reason closely enough. "Cannot decide passing" would not justify it, since 0.5 points can decide at the margin |

## Remarks

- **listed** · Scoring `dish-idea` · "obtains the variance $Rk_BT/G$ for each of the two directions from the Boltzmann factor" does not say, as `gauss-reason` does, that a ready-made formula (here $\sigma^2=k_BT/D$) earns nothing. · Reason for the label: the criterion and the task both demand the Boltzmann factor, so a careful grader refuses the quoted formula.
- **listed** · Scoring `gauss-reason` · A script may derive with $v_x$, never mention a gas at rest, and then insert $-500$. It falls between "derives the curve for gas at rest and then shifts it" and "the Boltzmann factor for the jet contains the velocity relative to the nozzle". · Reason for the label: the final curve is shifted, so the crediting sentence decides.
- **listed** · AutoPilot, turns 5 and 6, against `dish-idea` · The learner had already derived the spring case ("wie breit die Gaußkurve für $x$ ist"), which is the skeleton of 2a. · Reason for the label: finding $G/R$ as the spring constant in two directions from the dish geometry was not practised.
- **listed** · AutoPilot, turn 6, and both conversations, smaller steps · "Zwei Federn: Ein Kügelchen wird zwischen zwei Wänden … gehalten", the question about the speed $v$, and the fourfold temperature anticipate parts of 3c, 2c and 1b. · Reason for the label: only small steps are touched.
- **listed** · AutoPilot, turn 0 · "Der Boltzmann-Faktor $e^{-E/(k_BT)}$ gibt an, wie wahrscheinlich ein Zustand mit der Energie $E$ ist." It gives a ratio, not a probability. · Reason for the label: an earlier block teaches this, and the learner normalised correctly.
- **listed** · AutoPilot, turn 5 · The theorem is stated without independence: "Die Beiträge zählst du einfach zusammen." · Reason for the label: the goal card and the card have the condition, the two-spring exercise applied it, and 3c was solved.
- **listed** · AutoPilot, turn 6 · For portions "vergleichbar mit $k_BT$ oder größer" the coach says "Fast alle Systeme bleiben ganz unten". At $\varepsilon=k_BT$ only about 63 % do. · Reason for the label: the conclusion (clearly below $\tfrac12k_BT$) holds, and no task depends on the sentence.
- **listed** · Without AutoPilot, turn 11 · "Das stimmt, denn mit den Wänden hängt die Energie jetzt von allen drei Orten ab." In 3a the energy also contains all three positions, yet has only two terms. What matters is that a common shift now changes the energy. · Reason for the label: the result $3k_BT$ is right, is not required, and came after the hand-in.
- **listed** · Without AutoPilot, turns 7 and 8 · The coach wrote out the spring derivation and then credited "die Herleitung … selbstständig gezeigt". · Reason for the label: the learner had derived the velocity case and later solved 2a unaided.
- **note** · AutoPilot, turn 6 · "also ein Integral über alle Werte" goes against the course's no-integrals convention. · Reason for the label: it was a side answer to the learner's own question.
- **note** · AutoPilot, hand-in · I see no slip, so this run does not test a deduction. · Reason for the label: the other run does.
- **note** · Without AutoPilot, turns 0 to 2 · Mathematics is written in Unicode outside TeX, as the program recorded. · Reason for the label: presentation only.
- **note** · English practice link · "Problem 3 (b) · Problem 3 (b)" is doubled. · Reason for the label: cosmetic.

Verdict: approved

## Call 2 · one question on the changed prior knowledge

**No, the approval does not have to change.**

## 1. The changed passages

The only passage I received that changed is one English sentence in the derivation of the exponential form. "Two such fractions $j/k$ of a step" became "two such fractions of a step". "Such fractions" still points back to "all fractions" in the sentence before, so only the symbol is gone.

The argument still holds:
- If a whole step $\varepsilon$ keeps half the ways, $k$ equal sub-steps each keep $q$ with $q^k=\tfrac12$. Hence $w(j\varepsilon/k)=(\tfrac12)^{j/k}$.
- Because $w$ never increases with the energy given off, any $E$ between two such points $a<b$ satisfies $(\tfrac12)^{b/\varepsilon}\le w(E)\le(\tfrac12)^{a/\varepsilon}$.
- The two bounds can be made as close as you like.

This block relies on the Boltzmann factor holding for continuously variable energies such as $\tfrac12mv_x^2$ and $\tfrac12Dx^2$, and that still follows. The passage contradicts nothing here. It contains no velocity distribution, quadratic potential or counting of terms, so it works through none of the three indispensable performances.

**German:** no German passage was included, so I cannot compare the editions directly. The English meaning is the same before and after, so this edit cannot by itself open a difference from an unchanged German text.

## 2. The answer about the path

Nothing in it speaks against the approval. Its opening "the verdict has to change" refers to that reader's own earlier verdict: the blocking findings are removed and the answer ends "confirmed".

I checked its ceilings, which are 7.75 for each of the three missing cores. I also checked its total of 8.0 for a script without the 1b claim, 1c, 2c, 3b and 3c. Both are right, and all three cores remain protected.

Its one point that the approval does not list is the wording of `three-directions`. I agree that it is only listed (below).

## 3. Everything else

I see no reason to doubt it.

- My spot checks give 48.0 K, 300 to 700 m/s, $9.9\cdot10^{-22}$ J, $e^{-3/2}=0.223$, 290 K and 0.345 J.
- The four-spring system in 3c has only three independent positions, so its mean energy is $3k_BT$, as the approval says.
- The point sums behind the three ceilings are correct.

I did not receive the two conversations or the English edition of this block. I therefore have not rechecked the approval's statements about them. The order states that the conversations and the block are unchanged.

## Remarks

- **listed** · Scoring `three-directions` · "der Ausdruck $\tfrac32k_BT$ allein genügt ($0{,}25$)" sits uneasily with the general rule "Ein Ergebnis ohne erkennbaren Rechenweg oder ohne die verlangte Begründung erhält keine Punkte". · Reason for the label: the specific clause overrides the general one, so a careful grader gives 0.25 for the bare expression.
- **note** · Approval, section 3, table · "Loses a 2 in the exponents ($T=24$ K)" is loosely worded: 24 K results from losing the 2 in the Gaussian's exponent, while losing it in the Boltzmann factor gives 96 K. · Reason for the label: it is one illustrative slip, and either version costs at most 0.5 in its step.

Verdict: approved
