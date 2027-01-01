# Acceptance · Das Gesetz aus drei Faktoren

| | |
|---|---|
| Block | Das Gesetz aus drei Faktoren (`56366ec8-72b0-5eec-bc2f-272b2550aefb`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:f507c59bbd3ce1b92ef93bc5a054d6fc5b9f65fbb9eb5e920b2d55eb740b6f5f` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `the-law-path.md` `sha256:7658fd4724512ebf1bfc107bbea563897ea157e2cc87bc406b862f41ec3213db`, `the-law-level.md` `sha256:6a2aa4b450d48c494ed958ca5ce32c6eb321a7d4f4e2e05804f356ead6ed2134`, `the-law-chat-manual.json` `sha256:0acd3598a7436f4daa02d18b772cbff7403fab8903f661ad2d7ba77446cafd99`, `the-law-chat-autopilot.json` `sha256:97cb2e9bbf15b155368418584e6a68cea5f9966cdb960f1af7dc414327fb00bd` |

The reader’s answer follows unedited.

## 1. One idea

The block teaches one idea: Planck's law is the product of three factors already derived. Its peak and the calculations with it follow from that product. The path can be walked with the prior knowledge. The running waves in the closing task are set up in the task itself.

My recomputation agrees with the lessons:
- **55 THz, 1000 K:** g = 2.82·10³, hf = 3.64·10⁻²⁰ J, n̄ = 0.0769, product 7.9·10⁻¹⁸.
- **Doubling table:** 1, 2.67, 4.27, 2.01.
- **Total energy:** aT⁴ gives 756.6 µJ/m³, matching 757.
- **Approximation table:** the rows agree, as do the ratios 0.95 and 0.99.
- **Band example:** 2.2·10¹⁵ photons and 79 µJ per m³. Backward, x = 1.88 and T = 1400 K.

## 2. Both editions

I found no physical error in either edition and no difference that changes a demand or a score. In `hot-limit`, "explains that" is weaker than "begründet", but task 2c itself asks "Why". "Portion" is used as the course prescribes.

## 3. Closing task

The official results hold:

| Item | My result |
|:--|:--|
| 1d | peaks at x = 1.59 (photons) and 2.82 (energy) |
| 2a | 40.0 THz, n̄ = 0.269, x = 1.552, T = 1237 K |
| 2b | x = 1.686, T = 1139 K, 8.97·10⁻⁶ J/m³ |
| 2c | limit 4 |
| 3a | 953 K |
| 3b | x > 6.91; here x = 14.4 |

The ten steps sum to 13.

| Performance | Best script without the core | Another valid method | Small slip, later work correct |
|:--|:--|:--|:--|
| derivation | g and n̄ quoted, or standing waves counted: **10.75** | wave-vector lattice with spacing 2π/L, mean as Σ qᵏ: **13** | unit slip in g: **12.5** |
| limits | both ends and peak explained, no justified position: **10.75** | compare 2(1−e⁻ˣ) = x with 3(1−e⁻ˣ) = x: **13** | h lost in 8πk_BTf/(hc³): **12.5** |
| compute | number of modes never enters: **10.75** | solve the whole formula: **13** | THz conversion slip: **12.5** |
| invert | ratio never solved, or solved with Wien, 2c correct: **10.75** | 8q/(1+q) = 1.25, q = 5/27: **13** | wrong logarithm, followed through: **12.5** |

All four scripts without a core stay below 11 and match the declared ceilings of 10.75.

## 4. Level

The verdict "comparable" follows from the comparison as reported. Counting modes, assembling the spectrum and taking limits have named exam counterparts, and the workload is not lighter. The weakest support is for 2a and 2b (4.5 points). Their counterparts are only loosely related, and the judgement rests on step count and strategy. That doubt does not suggest the task is too easy: 2b is clearly new.

## 5. Chat path

| Phase | Without AutoPilot | With AutoPilot |
|:--|:--|:--|
| Entry, instruction | works | works; "already started" is unfounded |
| Pause, resumption | resumes at the right goal; one wrong phrase | resumes at the right goal |
| Closing task | no help before hand-in | no help before hand-in |
| Feedback | 12.25, correct | 13, correct |
| Next step | chosen in chat, works | works |

- **Saved goals:** all were saved after the learner had shown the ability. Without AutoPilot, goal 1 rests on a derived variant plus the explained assumptions of the real law, which is enough.
- **Score without AutoPilot:** the deduction of 0.5 is for the mean that was stated but not worked out. The slip cost only 0.25. The program's finding that the slip cost 0.75 is therefore mistaken.
- **Score with AutoPilot:** I see no substantive slip in that script, so this run did not test the slip rule.

**Practice against the closing task:**
- **derivation:** the cube without walls and the cable were not practised. The coach's variant did anticipate 1a.
- **limits:** limits and peak were practised for u_f, not for the photon curve. Neither run compared the photon peak with the energy peak.
- **compute:** the chain from modes to T was practised with a known frequency. Finding the frequency from E/N was not.
- **invert:** not practised.

No core step can be earned by only changing the numbers of practised work.

## 6. Items of the readings

| Item | Status | My judgement |
|:--|:--|:--|
| Path, blocking: missing peak explanation cost only 0.5 | corrected | settled; the script now gets 10.75 |
| Level, blocking: same gate | corrected | settled |
| Path, listed: clash between P(n) deduction and zero rule | corrected ("ganz") | settled |
| Path, listed: missing factor 2 not priced | corrected | settled |
| Level, listed: which numerical values suffice | reworded | settled in the main |
| Path, listed: two numerical values need not order the peaks | left | accept: "dort noch steigt" lets a grader reject a wide pair |
| Level, listed: the same wide pair | left | accept, same reason |
| Path, listed: only P(n+1)/P(n) justified, mean quoted | left | accept: the derivation is not missing "altogether", so 0.5 applies |
| Level, listed: boundary of a partial derivation | left | accept, same reason |
| Level, listed: does "altogether" include the assumption deduction | left | accept: it reads as the whole price |
| Level, listed: `limits` compares peaks, goal 2 does not | left | accept: the task asks expressly, and "u_f = hf times photon curve" is enough |

## Remarks

- **listed** · without AutoPilot, turn 1 · "Sie hat nur **eine** Polarisation. In jede Mode passt **höchstens ein** Teilchen." This works through the reasoning of 1a before the closing task. · Reason for the label: 1a is a 0.5-point step, not the core of the derivation.
- **listed** · without AutoPilot, turn 11 (AutoPilot run similar) · "kennst du statt der Energie die Photonenzahl […] Wie heiß ist dieser Ofen?" This practises most of the chain in `band-readings`. · Reason for the label: without the unpractised step from E/N to the frequency, the core step earns nothing.
- **listed** · without AutoPilot, turn 5 · "Leitest du $x^3/(e^x-1)$ nach $x$ ab und setzt die Ableitung null" A learner can reuse this with x² for the position in 1d. · Reason for the label: forming the photon curve and comparing the two peaks remain the learner's work. The AutoPilot learner did it without being shown this condition.
- **listed** · without AutoPilot, turn 7 · "für ein schmales Wellenlängenband" The goal is about a frequency band. · Reason for the label: the exercise in turn 9 uses frequencies, and the learner computes correctly.
- **listed** · without AutoPilot, turn 10 · "Die höhere Temperatur wirkt hier sogar in die andere Richtung. Die Besetzung $\bar n$ ist mit 0,589 statt 0,077 fast achtmal so groß." The factor comes from higher temperature and lower frequency together. At 1000 K and 31 THz, n̄ is already about 0.29. · Reason for the label: the direction and the numbers are right; only the attribution is incomplete.
- **listed** · scoring, `correct-law` · "even if the sum of all $n\,P(n)$ is written down but not worked out" It does not say whether quoting Σnqⁿ = q/(1−q)² counts as worked out. The AutoPilot script did this and got full points. · Reason for the label: giving the closed value reasonably counts as working it out, and the 0.5 could decide only for a script that already lost more than 1.5 elsewhere.
- **note** · AutoPilot, turn 0 · "Du machst bei einem Ziel weiter, das du schon angefangen hast." The learner answered that assembling the factors was new. · Reason for the label: no effect on saving or scoring.

Verdict: approved
