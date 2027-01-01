# Acceptance · Woher die Temperatur kommt

| | |
|---|---|
| Block | Woher die Temperatur kommt (`003f6cbe-afb2-55b6-ad8e-1446ebaa7f72`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:8f03404b3482af43fe313bde39db8313fa317d5c81c39f731711e8213a50a5e8` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `temperature-path.md` `sha256:2d8fe62df31983817b5fe30811702299c8ba40547ba1f65fdd048aa2503d406f`, `temperature-level.md` `sha256:ee1a7678c3f2a0727d949c6c02a0253f779df802fe2b34123933542bc21e79da`, `temperature-chat-manual.json` `sha256:9bc7d0259c9bcbd2e105c3339d9f9fb76e686c7c286048af3149d207076184d4`, `temperature-chat-autopilot.json` `sha256:b737be43d53a221c3c9d8a08e4bda62f2864f879c5744283d2d58ee196aa6f11` |

The reader’s answer follows unedited.

## 1. One idea

The block teaches one idea: the reservoir's constant in the exponent is $1/(k_BT)$. Goals 1 and 2 find it through a gas column, and goal 3 confirms it through entropy. The path can be walked. The two entropy relations are openly borrowed, and the rest is prior blocks and school knowledge. Goal 3 states how to get $T$ from $\Omega(U)$ without an example, but this needs only one derivative.

Recomputed:
- **Goal 1:** $mgh_{1/2}=2.600\cdot10^{-21}$ J, $\beta=2.67\cdot10^{20}$ J⁻¹, $1/\beta=3.75\cdot10^{-21}$ J.
- **Goal 2:** $k_B\cdot273\,$K $=3.77\cdot10^{-21}$ J.
- **Goal 3:** $\Delta S=9.57\cdot10^{-24}$ J/K, $\Delta S/k_B=0.693$. The fractions are ½ at 300 K and ¼ at 150 K.

All are correct.

## 2. Both editions

I compared goals, task, solution, scoring and cards. Both editions are correct and mean the same. The state-counting assumption and the hypothetical measurement are named as such in both.

## 3. Closing task

The official results hold:
- **Problem 1:** $\beta=2.46\cdot10^{20}$ J⁻¹ and $k_B=1.39\cdot10^{-23}$ J/K. Single steps give 1.33 to 1.43, inside the accepted range.
- **Problem 2:** Rule 1 gives $\beta k_BT=1$. Rule 2 gives $\beta k_BT=1+\beta mgz$.
- **Problem 3:** $T=\sqrt{U\varepsilon}/k_B$, $0.23^{1/\sqrt2}=0.354$, and 0.23 for two reservoirs.

The points sum to 12.

| Performance (core step) | Best script without the core | Another valid method | Small slip, later work correct |
|:--|:--|:--|:--|
| density-with-height (`paired-states`) | $N(z)$ from a force balance: **9.75** | depth from the top layer: 12 | µm conversion wrong in $\beta$: 11.5 |
| two-slopes (`slope-comparison`) | Rule 1 taken from memory: **9.75** | compare $n'/n$; Rule 2 is not exponential: 12 | factor lost in the Rule 2 slope, $z$ dependence kept: 11.75 |
| entropy-and-options (`factor-from-entropy`) | general $\Delta E/T$, or a difference of roots: **9.75** | difference of two values of $S$, linearised: 12 | factor 2 in $S'$ in 3a: 11.75 |
| cold-loses-more (`hot-loses-less`) | both fractions, no entropy reason: **9.75** | "same temperature" for two reservoirs: 12 | 0.45 instead of 0.35: 11.75 |

All four match the declared ceilings and stay below the pass mark of 10.

## 4. Level

The comparison supports "comparable", but only partly by evidence. Exam counterparts exist for 1a, 1c, 3a and 3c, and there the demand is similar or higher. For 1b, all of problem 2 and 3b (6.5 points) the reading names no real counterpart, so "comparable" is the reader's judgement there. I accept it: rejecting Rule 2 for every $\beta$ and working from an unfamiliar $\Omega(U)$ are not routine repetitions.

## 5. Chat path

**Without AutoPilot**
- **Entry, instruction:** These work. All three goals were saved after the learner's own work. The scaffolding was close, especially in turn 8, where both entropy relations were handed over.
- **Pause, resumption:** Both work. The coach resumed at goal 3.
- **Closing task:** Presented whole, with no help before the hand-in.
- **Feedback:** 11.75 is right. The 0.45 slip costs `second-fraction` only, and the verdict on the $2U$ case still fits.
- **Next step:** Works.

**With AutoPilot**
- **Entry, instruction:** These work, with the coach errors listed below. Goal 1's result and the hint "pairs" were given before the learner derived it. Goal 3 was posed as a task without prior teaching, and the goal card carries the content.
- **Pause, resumption:** Both work.
- **Closing task:** No help before the hand-in.
- **Feedback:** 12 is right. I recomputed the script and find no slip.
- **Next step:** Works.

**Practice against the closing task**
- **Situations not practised:** the upward force, Rule 2, a given $\Omega(U)$, the $2U$ reservoir and the two connected reservoirs.
- **Practised:** the Rule 1 comparison, the general entropy derivation, and why cold loses more. Each is a learning goal, and each core step needs something further. The closest case is 3c (first remark).

## 6. Items of the readings

| Item | Status | Accept? |
|:--|:--|:--|
| Path, blocking: difference of roots earns points | Corrected; the step now gives 0 | Yes, total 9.75 |
| Path, blocking: 3c demands a temperature wording | Corrected; the calculation is enough | Yes |
| Level, blocking: difference of roots | Corrected, as above | Yes |
| Path, listed: cost of a sign slip in 1a | Corrected (0.5) | Yes |
| Path, listed: follow-through for an arithmetic slip in 3c | Corrected | Yes |
| Path, listed: "um den Faktor $w$ seltener" | Corrected ("$w$-mal so häufig") | Yes |
| Path, listed: "in c) zustimmt … seltener werden" is loose | Left | Yes; agreement with the claim in c) is clearly meant |
| Level, listed: boundary between sign slip and wrong conclusion | Left | Yes; the bare formula cannot count as the conclusion, or the 0.5 rule would never apply |
| Level, listed: "Fehlt dieser Schluss" stands apart from its referent | Left | Yes; only one such conclusion exists |

## Remarks

- **listed** · AutoPilot, turn 7 · The coach said before the closing task: "Der *Anteil* der Möglichkeiten, der ihm bleibt, hängt nur von dieser Steigung ab und nicht davon, wie viele Möglichkeiten er insgesamt hat." This answers the claim in 3c, and the coach's final feedback notes that the learner applied it. · Reason for the label: `hot-loses-less` gives nothing without a judged case, and neither case was practised. The two connected reservoirs are new, and the other run solved 3c without this sentence.
- **listed** · AutoPilot, turn 1 · "Er verkleinert also alle Geschwindigkeiten gleichmäßig." The factor reduces the number of particles at every velocity, not the velocities. · Reason for the label: the neighbouring sentences say the atoms are not slower and the distribution is unchanged.
- **listed** · AutoPilot, turn 0 · "dass ein Zustand mit der Energie E mit dem Anteil e^(−βE) vorkommt". This is a relative weight, not the fraction of occurrence. Goal 1's opening, "Der Anteil $w(E)=e^{-\beta E}$ gehört zum Speicher", does not say of what. · Reason for the label: block 2 teaches the distinction, and the learner went on to use ratios correctly.
- **listed** · AutoPilot, turn 0 · "Für den Stickstoff wurde β = 2,67 · 10²⁰ J⁻¹ gemessen." The lesson says "Angenommen". · Reason for the label: the derivation does not rest on it, and the goal card states that it is assumed.
- **listed** · AutoPilot, turn 7 · Goal 3 was saved in the same reply that corrected the learner's reason: "Ein kalter Speicher hat wenig Energie und damit wenig Möglichkeiten." · Reason for the label: the derivation, the numbers and the $1/T$ argument were right, and the learner restated the correction.
- **listed** · Without AutoPilot, turn 10 · "Richtig ist auch, dass der Exponent den Unterschied noch verstärkt." For these numbers, the exponents differ by a factor of 3, the remaining fractions by 2.7 and the losses by about 2. · Reason for the label: it is a side remark that no goal or scoring step uses.
- **note** · Without AutoPilot, turn 8 · "Im letzten Ziel hast du gesehen": $\Omega_2/\Omega_1$ comes from block 2, not from the last goal. · Reason for the label: the relation itself is right.
- **note** · AutoPilot, turn 6 · "Du bist schon mittendrin." The learner had not begun goal 3. · Reason for the label: the learner said so and carried on.
- **note** · Both conversations · Some mathematics is in Unicode outside TeX. · Reason for the label: it remains readable.

Verdict: approved
