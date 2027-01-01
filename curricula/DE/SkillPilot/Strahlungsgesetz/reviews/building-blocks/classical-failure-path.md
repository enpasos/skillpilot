# Reading of the path · Faktor 2 · Energie in Portionen

| | |
|---|---|
| Block | Faktor 2 · Energie in Portionen (`10c78a0f-202a-516f-8b29-8e2b5a4d5b90`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:076e96663baec2dd07b181e982a46e7fce45d4ce5351c9cffb4e6bae06800046` |
| priorKnowledgeSha256 | `sha256:0139fd3d50e6a93f833d141823c8533aaf8b993f72ac1ca4044c1dbf32e31b2e` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

# The path

I found no wrong number in the three goal texts. Nothing is used before it is explained. The forward references (the "real" column, "Faktor 3") are announced openly.

## Goal 1: Derive the classical prediction

- **Teaches:** a mode has two independent quadratic contributions (electric and magnetic field), so its mean energy is $k_BT$. Multiplied by $g(f)$ this gives $u_f=8\pi f^2k_BT/c^3$.
- **Carried by:** the analogy with the spring pendulum, equipartition (prior knowledge), and a table comparing classical and real values at 1000 K.
- **Afterwards:** the learner can derive Rayleigh-Jeans, name its three ingredients, and say where it works and where it fails.
- **Example to method:** the derivation is general from the start. The table is a test of the result.
- **Numbers:**

| $f$ | classical | real |
|:--|--:|--:|
| 1 THz | 0.01288 | 0.01257 |
| 10 THz | 1.288 | 1.003 |
| 100 THz | 128.8 | 5.13 |

All agree with the text. The units are $\mathrm{\mu J/(m^3\,THz)}$.

## Goal 2: The classical prediction needs infinite energy

- **Teaches:** in a range reaching twice as far, the curve is 4 times as high and the range twice as wide, so it holds 8 times the energy. The sum grows without limit. Infinitely many ranges alone would not be enough.
- **Carried by:** the frequency-to-double-frequency pairing, the series $1+8+64+\dots$, the counterexample $1+\tfrac12+\tfrac14+\dots=2$, and the bar picture.
- **Afterwards:** the learner can show the divergence and say what decides whether such a sum is finite.
- **Example to method:** explicit for factor 2. For other factors the text only says that the conclusion holds. It does not say that the ratio is then $q^3$.
- **Numbers:** $4\cdot2=8$ is exact for an $f^2$ curve. Halving $T$ halves every term.

## Goal 3: Compare the energy steps with $k_BT$

- **Teaches:** the allowed energies are $0, hf, 2hf,\dots$, and $x=hf/(k_BT)$ sorts modes into classical, intermediate and frozen.
- **Carried by:** examples at 1000 K, the storage argument for why a mode cannot save up, the red glow, and the four ladders.
- **Afterwards:** the learner can compute $x$, classify a mode, and estimate how rarely it holds a photon.
- **Example to method:** explicit. The rule is "much smaller or much larger than 1, with a smooth transition".
- **Numbers:**
  - $k_BT/h=20.8$ THz at 1000 K.
  - At 1 THz, $x=0.048$, so about 21 steps fit into $k_BT$.
  - At 62.5 THz, $x=3.00$ and $e^{-3}=0.050$.
  - At 208 THz, $x=9.98$ and $e^{-10}=4.5\cdot10^{-5}$.
  - For 430 to 480 THz, $x$ runs from 20.6 to 23.0.
  - That band holds $9.6\cdot10^{18}$ modes per m³.
  - $e^{-22}=2.8\cdot10^{-10}$, giving about $3\cdot10^9$ photons per m³ (about $4\cdot10^9$ if the band is split finely). "Some billion" is right.
  - The ladder ratios are 0.24, 0.50, 1.00 and 3.00.

## Order

The order helps. Goal 1 isolates three ingredients, goal 2 shows that the result is absurd, and goal 3 replaces one ingredient. In goal 2 the choice of the faulty ingredient is only asserted, and goal 3 makes it plausible. The proof that the total then stays finite is left to closing item 3b.

## Closing items and their closest models

| Item | Closest model in the path | What is new |
|:--|:--|:--|
| 1a | Goal 1; prior knowledge $r=2Lf/c$ and shell counting | A medium with speed $v$: the learner must find where $c$ enters the mode count |
| 1b | Goal 2, factor 8 per doubling | Ranges starting at zero, a general factor, and solving backwards for "half" |
| 1c | Goal 2, "even a cold oven"; goal 3, red glow at 1000 K | Turning the formula into an everyday observation and judging its size |
| 2a | Goal 3, classification by $x$ | Crystal vibrations instead of light; conclusions about *warming* |
| 2b | Goal 3, $e^{-3}$ for one photon; prior knowledge Boltzmann factor | Essentially only the context |
| 2c | Prior knowledge, "read backwards" and "double both"; goal 3, $x$ | "Equally frozen" means equal $x$ |
| 3a | Goal 3, "Warum Ansparen nicht geht"; goal 2, divergence | A thought world with a constant portion $\varepsilon$ |
| 3b | Goal 2, comparison of ranges and convergent series; goal 3, fraction $\approx e^{-x}$ | A factor that depends on frequency, so a bound is needed to show convergence |

# Your own solution

## 1a) Energy density in glass

A standing wave needs $r=2L/\lambda$, and now $\lambda=v/f$, so $r=2Lf/v$. Radius and shell thickness are both 1.5 times as large. The shell area is $1.5^2$ times as large. The number of modes is therefore $1.5^3=3.375$ times as large, and the two polarisations are unchanged:

$$g_{\text{glass}}=\frac{8\pi f^2}{v^3}$$

Each mode has two independent quadratic contributions, from the electric and the magnetic field. Classically both vary continuously, with equal intervals holding equally many states. Each contributes $\tfrac12k_BT$ on average, so each mode has $k_BT=4.14\cdot10^{-21}$ J, whatever its frequency or the speed of light. Hence

$$u_f=\frac{8\pi f^2}{v^3}k_BT=\frac{27\pi f^2}{c^3}k_BT$$

This is **3.375 times** the value for the empty oven.

## 1b) The computer sum

Stretch the whole range from 0 to $F$ by a factor $q$. Every narrow strip at $f$ goes to a strip at $qf$ that is $q$ times as wide and $q^2$ times as high. So $E(qF)=q^3E(F)$.

- **Half the energy:** $q^3=\tfrac12$ gives $q=0.794$. Half of the computed energy lies **above about 794 THz**.
- **Doubling $F$:** the result becomes **8 times** as large. Between 1000 and 2000 THz lies 7 times as much as everything below.
- **His opinion** is wrong. What lies above his limit is not small, it dominates. Every further doubling multiplies the result by 8 again, so the classical total energy is **infinite**.

## 1c) The dark room

Classically every visible mode carries $k_BT$. I use the middle of the band, 590 THz, with width 320 THz:

- $g=3.24\cdot10^5\ \mathrm{m^{-3}Hz^{-1}}$
- number of modes $\approx1.0\cdot10^{20}$ per m³
- energy $\approx1.0\cdot10^{20}\cdot4.14\cdot10^{-21}\ \mathrm J\approx0.4\ \mathrm{J/m^3}$

For comparison, an oven at 1000 K visibly glows red with a few billion red photons of about $3\cdot10^{-19}$ J each, roughly $10^{-9}$ J/m³. The "dark" room would have some $10^8$ times as much visible light. It would glow glaringly, with more towards violet than towards red (the height ratio from 750 to 430 THz is about 3). We see nothing of the kind.

## 2a) Lead and diamond at 300 K

| | $hf$ | $x=hf/k_BT$ | Judgement |
|:--|--:|--:|:--|
| Lead | $9.94\cdot10^{-22}$ J | 0.24 | practically classical |
| Diamond | $1.79\cdot10^{-20}$ J | 4.32 | largely frozen |

- **Lead:** about four portions fit into $k_BT$. Only $1-e^{-0.24}\approx21\,\%$ of the vibrations are in the ground state. On warming, the vibrations take up further small portions, and their mean energy rises almost as in the continuous case.
- **Diamond:** one portion costs 4.3 $k_BT$. About 98.7 % of the vibrations are in the ground state and stay there on slight warming. They cannot take a partial portion, so they absorb nothing. Only a few additional vibrations become excited, and the diamond therefore takes up much less energy than lead.

As a check, from 300 to 310 K the excited fraction $e^{-x}$ rises from 1.33 % to 1.53 %. That is $0.0020\cdot hf=3.6\cdot10^{-23}$ J per vibration, against $k_B\cdot10\,\mathrm K=1.38\cdot10^{-22}$ J classically, or about a quarter.

## 2b) One portion against none

$$\frac{P_1}{P_0}=e^{-4.32}=0.0133$$

That is about once for every 75 times in the ground state.

## 2c) Lead equally frozen

The value of $x$ must be the same, so $f/T$ must be the same:

$$T=300\ \mathrm K\cdot\frac{1.5}{27}=16.7\ \mathrm K$$

## 3a) The world with a constant portion

**Why a mode is almost always empty:** what counts is not whether the wall *can* pay $\varepsilon$. When it gives up $\varepsilon$, only the fraction $e^{-\varepsilon/(k_BT)}\ll1$ of its ways of distributing energy remains. All distributions are equally likely, so the state with one portion is that much rarer than the empty one. No intermediate state exists in which the mode could save up.

**Why the objection holds there:** every mode, at any frequency, has the same mean energy, about $\varepsilon e^{-\varepsilon/(k_BT)}$. This is tiny but not zero. Each range reaching twice as far has 8 times as many modes (4 times the density, twice the width), so 8 times the energy. The sum grows without limit.

## 3b) The real portions $hf$

Compare band 2 with band 1:

| Quantity | Factor |
|:--|--:|
| number of modes | $4\cdot2=8$ |
| energy per photon | 2 |
| fraction with one photon | $e^{-20}/e^{-10}=e^{-10}=4.5\cdot10^{-5}$ |
| **energy** | $16\,e^{-10}\approx7.3\cdot10^{-4}$ |

Modes with two or more photons can be neglected, because they are rarer again by about $e^{-x}$.

**Whole ranges:** split a range into narrow strips. Each strip at $f$ has a partner in the next range at $2f$, twice as wide, and these partners fill that range exactly. The factor is $16e^{-hf/(k_BT)}$. Since $hf\ge10\,k_BT$, it is at most $r=16e^{-10}$ for every strip, and even smaller in higher ranges. So each range holds at most $r$ times as much as the one before:

$$E_{\text{above}}\le E_1(1+r+r^2+\dots)=\frac{E_1}{1-r}\approx1.0007\,E_1$$

This is finite. Below $hf=10\,k_BT$ there are finitely many modes, each with finite mean energy. **The total energy is finite.** The objection is wrong: there are infinitely many modes, but their energy falls off fast enough.

## What I would have preferred

- For 1b, an antiderivative gives $E\propto F^3$ at once. The stretching argument replaces it fully.
- For 3b, the mean occupation number would avoid the one-photon approximation. It belongs to the next block and is not needed here.

# Gaps

I found **no blocking gap**. Every item can be solved with the path and the prior knowledge. There are four minor gaps.

1. **Minor, goal 2 → item 1b: the general factor is missing.** The text works out only factor 2, between ranges that do not start at zero. For other factors it states only that the sum still diverges. Item 1b needs $E\propto F^3$, used backwards for "half". A learner who has only the factor 8 gets $\tfrac78$ above $F/2$ and can stall there. One sentence would close this: "reaching $q$ times as far gives $q^2\cdot q=q^3$ times the energy".

2. **Minor, goal 3 → item 2a: "frozen" is never linked to warming.** The path defines it by how often a mode is empty. It does not say that such a vibration takes up almost nothing when the temperature rises. The learner has to draw this step alone. A related trap is to conclude from "1.3 % are excited" that diamond takes up about 1 % of the classical amount, while the task reports a quarter. The item asks only for the qualitative argument, so this does not block it.

3. **Minor, goal 3 → item 3b: two or more photons are not dealt with.** The text says that the fraction of modes with *one* photon is about $e^{-x}$. It does not say that this also gives the mean energy, about $hf\,e^{-x}$, because higher states are negligible. A learner can see this from $e^{-2x}\ll e^{-x}$, but nothing prompts it.

4. **Minor, the mildest one, goals 2 and 3 → item 3b: there is no model with a varying factor.** Both series in goal 2 have a constant ratio (8, or ½). Item 3b needs the idea that "at most $r$ at every step" is enough for a finite sum. This is reasonable transfer for this level, but it is the hardest new step in the closing task.

## Call 2 · part A, the answer of call 1 and part B

# Step 2: review of block 8, “Faktor 2 · Energie in Portionen”

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|:--|:--|:--|:--|
| 1a | $u_f=8\pi f^2k_BT/v^3$, 3.375 times the empty oven | Same, “≈ 3,4” | Agree |
| 1b, half | Above 794 THz ($s^3=\tfrac12$) | $s=0.79$, “rund 790 THz” | Agree. $2^{-1/3}=0.7937$, so the difference is rounding. |
| 1b, doubling and total | 8 times, total infinite, the opinion is wrong | Same | Agree. “Half lies in the top fifth” also holds: $1-0.8^3=0.49$. |
| 1c | The room glows glaringly, about 0.4 J/m³ visible | The room glows; 710 µJ/(m³ THz) at 430 THz, against a peak of about 8 for a real 1000 K oven | Agree. I get 713 and 7.9. |
| 2a | $x=0.24$ and $4.32$; lead classical, diamond largely frozen; warming described | Same | Agree |
| 2b | $0.0133$, about 1 to 75 | $0.013$, about 75 | Agree |
| 2c | 16.7 K | ≈ 17 K | Agree |
| 3a | Fraction $e^{-\varepsilon/(k_BT)}$ of the wall's ways; same mean energy at every $f$; infinitely many modes | Same | Agree |
| 3b | $8\cdot2\cdot e^{-10}=7.3\cdot10^{-4}$; ratio bounded in every later range; total finite | Same | Agree |

I found no error of physics or arithmetic in the model solution.

## 2. Grade of my own solution

| Step | Points | Evidence |
|:--|--:|:--|
| `equal-share` | 2.25 / 2.25 | Both fields named, $r=2Lf/v$, law and factor given |
| `growing-ranges` | 2.25 / 2.25 | Height $q^2$, width $q$, $q^3$, 794 THz, factor 8, infinite |
| `bright-room` | 0.5 / 0.5 | Much visible light, so the room glows |
| `judge-modes` | 2.25 / 2.25 | Both numbers, both judgements, both warming descriptions |
| `step-ratio` | 0.5 / 0.5 | Value given, ground state more frequent |
| `matching-temperature` | 0.5 / 0.5 | Equal $f/T$, 16.7 K |
| `frozen-modes` | 2.25 / 2.25 | Both parts with their reasons |
| `decay-beats-growth` | 1.5 / 1.5 | All six elements |
| **Total** | **12 / 12** | Pass |

## 3. Fair grading

### (a) Other correct methods

| Method | Points |
|:--|:--|
| 1a: map glass frequency $f$ to the vacuum frequency $1.5f$ with the same wavelength | Full |
| 1a: two quadratic terms from the spring-pendulum analogy, fields not named | 2.0, as the criterion states |
| 1b: integration, or stretching the range | Full |
| 1b: number of modes up to $F$ from the volume of the eighth sphere, so $E\propto F^3$ | Full in my reading, because height and width are taken into account implicitly. The criterion names only integration (see Findings). |
| 1b: doubling ranges summed downwards, top half-range holds $\tfrac78$ | Full |
| 2a: compare $f$ with $k_BT/h=6.25$ THz, or use $hf/k_B$ as a temperature | Full |
| 3a: the same fraction of all modes holds a portion | Full, named in the criterion |
| 3b: mean occupation $1/(e^x-1)$ in place of the one-photon fraction | Full |

### (b) Small slips

| Slip | Cost |
|:--|:--|
| Wrong exponent of $v$ | 0.5, comparison included |
| Comparison with the empty oven missing | 0.25 |
| Arithmetic slip in the cube root | At most 0.5 |
| Factor 8 missing in 1b | 0.25 |
| Half frequency missing in 1b | **2.25**, the whole step |
| Numerical slip in 2a, judgements still fit | 0.5 |
| Power-of-ten slip in 2a that makes diamond look classical | **2.25**, because the diamond warming statement is then absent and that clause takes precedence |
| Slip in 2b | 0.25 |
| Slip in the temperature in 2c | 0.25 |
| Own wrong factor in 3b | Fitting conclusions still count; agreeing with the objection never does |

### (c) Omission probes

| Performance | Best script lacking exactly this | Total | Declared ceiling | Result |
|:--|:--|--:|--:|:--|
| `classical-law` | Glass mode density right, $k_BT$ only quoted; all else right | 9.75 | 9.75 | Holds |
| `classical-disaster` | 1b has $s^3$, 794 THz and factor 8, but says nothing about a limit or the total energy; 1c right | **11.5** | 9.75 | **Fails** |
| `classical-disaster`, stricter | The same, and 1c also missing | **11.0** | 9.75 | **Fails** |
| `judge-mode` | 2a has no judgement from a comparison; 2b and 2c right | 9.75 | 9.75 | Holds |
| `steps-against-kt` | 3a gives no reason why the mode is empty; 3b right | 9.75 | 9.75 | Holds |

The declared ceiling for `classical-disaster` holds only if the whole of `growing-ranges` is lost. The criterion takes just 0.5 for the missing contradiction: “Fehlt die Folgerung für die gesamte Energie, kostet das $0{,}5$”.

**Further parts a passing script can miss:**

| Missing | Total |
|:--|--:|
| 1c, or 2b, or 2c | 11.5 |
| All of 3b | 10.5 |
| 3b together with any one of 1c, 2b, 2c | 10.0 |

## 4. Gaps

| Gap from step 1 | After part B |
|:--|:--|
| 1. No general factor $q^3$ in goal 2 | **Stands.** The model solution needs $s^3$ with $s\ne2$, on ranges starting at zero. It can be reached from the path, but the whole step depends on it. |
| 2. “Frozen” is not linked to warming | **Stands.** The model solution and scoring require this link for diamond. The task asks for it openly, and it is a short inference. |
| 3. Two or more photons not treated | **Mostly falls away.** The task steers to the one-photon fraction, and nothing more is demanded. The neglect is harmless at $x\ge10$. |
| 4. No model with a varying factor | **Stands as a note.** The transfer to whole ranges carries only 0.25, and the finiteness conclusion another 0.25. |

The model solution and scoring use nothing untaught. The 1000 K curve height in 1c comes from prior knowledge, and no calculation is required there. The scoring demands nothing that the task does not ask for.

## 5. Cards

| Card | Correct? | Fits the lessons? |
|:--|:--|:--|
| Classical mean energy of a mode | Yes | Yes, goal 1 |
| Ultraviolet catastrophe | Yes, $4\cdot2=8$ | Yes, goal 2 |
| Allowed energies and $x$ | Yes | Yes, goal 3 |

No remarks.

## Findings

- **blocking** · Scoring `growing-ranges`, with the indispensable performance `classical-disaster` · “Fehlt die Folgerung für die gesamte Energie, kostet das $0{,}5$” lets a script that never reaches the contradiction of goal 2 score 11.5, or 11.0 without 1c, although “ceiling 9.75 of 12” is declared. A fix is to give no points for the step when the conclusion of unlimited total energy is missing; the best such script then has 9.75. · Reason for the label: the task can be passed without proving an ability declared indispensable.
- **listed** · Scoring `growing-ranges` · “Keine Punkte gibt es, wenn die Frequenz für die Hälfte der Energie fehlt” takes 2.25 even from a script that has the third power, the factor 8 and the infinite total. That weighs far more than the 0.5 for the missing contradiction. · Reason for the label: the task asks for the frequency explicitly, it tests real use of $s^3$, and graders will apply the rule alike.
- **listed** · Scoring `growing-ranges` · “Ebenso richtig ist eine Integration, die auf $F^3$ führt; Höhe und Breite müssen dabei nicht eigens genannt sein.” The integral-free route through the sphere volume, taught in the prior knowledge, is not named. · Reason for the label: a careful grader should still accept it under the rule on equivalent methods, since height and width are contained in the volume; naming it would remove the doubt.
- **listed** · Scoring `judge-modes` · “Ein Rechenfehler kostet ebenfalls $0{,}5$, wenn beide Urteile zu den eigenen Zahlen passen” sits beside “Keine Punkte gibt es, wenn zum Erwärmen des Diamanten keine dieser Aussagen dasteht”. A power-of-ten slip with consistent judgements therefore loses all 2.25. · Reason for the label: the precedence rule settles the grade, and the task's statement that diamond takes only a quarter warns a careful learner.
- **listed** · Scoring `decay-beats-growth` and pass mark · All of 3b can be missing and the script still passes with 10.5. It is the only item that shows that portions $hf$ actually keep the total finite. “Eigene falsche Faktoren zählen bei jedem Schluss voll” also gives some credit to conclusions from a wrong fraction. · Reason for the label: the block's three goals are tested elsewhere, and 3a already shows why portions of equal size at every frequency fail.
- **listed** · Goal 2, towards item 1b · “Es kommt nicht darauf an, wo du anfängst und um welchen Faktor größer als $1$ jeder Bereich weiter reicht als der vorige.” The text never states that a general factor $q$ gives $q^3$, nor treats ranges starting at zero. · Reason for the label: a careful learner can generalise “four times as high, twice as wide”, or use the sphere volume.
- **listed** · Goal 3, towards item 2a · “Man sagt, sie sind **eingefroren**.” This is explained only as “almost always empty”, not as taking up almost no energy on warming. · Reason for the label: the inference is short, and the task asks for it step by step.
- **note** · Item 3b and its model solution · The energy is computed from “der Anteil der Moden mit einem Photon”, without saying that modes with two or more photons can be neglected. · Reason for the label: at $x\ge10$ the neglect changes nothing that is graded.
- **note** · Goal 2, towards item 3b · Both example series have a constant ratio, while 3b needs “at most this ratio at every step”. · Reason for the label: this is reasonable transfer and carries few points.

Verdict: not confirmed

## One question on the corrections

**The earlier verdict has to change.** Its one blocking finding is removed, and I find no new blocking problem.

## 1. The blocking finding

It concerned `growing-ranges`. The script had $s^3$, 794 THz and the factor 8, but never said that the result grows without limit or that the total energy is infinite. Today the criterion gives no points for this.

| Step | Script | Same script without 1c |
|:--|--:|--:|
| `equal-share` | 2.25 | 2.25 |
| `growing-ranges` | 0 | 0 |
| `bright-room` | 0.5 | 0 |
| `judge-modes`, `step-ratio`, `matching-temperature` | 3.25 | 3.25 |
| `frozen-modes`, `decay-beats-growth` | 3.75 | 3.75 |
| **Total** | **9.75** | **9.25** |

Both fail. The declared ceiling of 9.75 for `classical-disaster` now holds. **The finding is removed.**

## 2. The changed passages

**`growing-ranges`.** The conclusion is asked for in 1b and taught in goal 2. It may be worded as infinite total energy or as growth beyond every limit, which say the same here. The sphere-volume route is right: the mode number grows as $r^3$, hence as $F^3$. One wording mismatch remains (see Findings).

**`equal-share` and task 1a.** The task now announces that a formula for the mode density is not enough, which matches the zero clause. The accepted reasons (shorter wavelength, or $r=2Lf/v$ in the lattice) are taught. I read "a formula alone" as meaning the bare mode density. The criterion explicitly accepts the lattice relation, so graders have a clear rule. A script with no reason still gets 0, so its ceiling stays 9.75.

**Tasks 1b and 3b.** "All narrow frequency bands" makes the program's sum well defined. Allowing the learner to drop two or more photons is correct at $x\ge10$. It gives away nothing that 3a or 3b scores.

**Model solution 2a.** The new sentences on lead are right. At $x=0.24$ the energy taken up per degree is about 0.995 of the classical value. They agree with the unchanged criterion.

**`frozen-modes`, the card, and the other English edits.** These are clarifications with no effect on points. The 710 µJ/(m³ THz) in 1c is correct (I get 713).

**Ceilings.** All four are 9.75: `classical-law` $12-2.25$; `classical-disaster` $12-2.75+0.5$; `judge-mode` $12-3.25+1$; `steps-against-kt` $12-3.75+1.5$.

**Languages.** The German and English passages have the same meaning.

## 3. The rest of the earlier answer

Three of its remarks are settled by the correction:
- The sphere-volume route is now named.
- The two-photon neglect is now stated.
- The imbalance between the missing half-frequency and the missing conclusion is gone, since both now cost the whole step.

The other remarks concern unchanged text, and I see no reason to doubt them or their labels. These are the `judge-modes` power-of-ten slip, passing without 3b at 10.5, the general factor in goal 2, "eingefroren" in goal 3, and the constant ratio in the series examples. I have not repeated them below.

## Findings

- **listed** · Part B, `growing-ranges` · The description asks for both, "keinem festen Wert nähert **und** die gesamte Energie klassisch unendlich wäre", while the zero clause accepts either, "unendlich wäre **oder** dass das Ergebnis des Programms über jede Grenze wächst" (English likewise "and" / "or"). · Reason for the label: the explicit zero clause settles it, no deduction is named for giving only one wording, and for a result growing as $F^3$ the two statements are equivalent.
- **note** · Part B, `growing-ranges` · "aus dem Volumen der ganzen Kugel im Gitter" / "from the volume of the whole sphere in the lattice": only one eighth of the ball holds modes; what is meant is the ball as opposed to a thin shell. · Reason for the label: the constant factor cancels in both ratios, so no grade depends on it.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions, block 8

I compared the two editions sentence by sentence and found no difference that would change what a learner or grader understands, or the points a script earns.

## 1. Learner texts

| Place | What I compared | Result |
|---|---|---|
| Title, course, part, big question | Wording; "block 8 of 14" | Same |
| Goal 1: title and "can" statement | Derivation from density of modes and equipartition | Same |
| Goal 1: "What classical physics expects" | Two field energies, quadratic dependence, the state fixed by two values, equal intervals, $k_BT$ | Same (two style notes below) |
| Goal 1: formula, table, text after it | Rayleigh-Jeans formula, temperature, unit, six values, "almost exact" and "far off", three ingredients | Same |
| Goal 1: prerequisites and image | Two prerequisites; title and description | Same |
| Goal 2: title, statement, "Twice as far each time" | Ranges, factors 4, 2 and 8 | Same |
| Goal 2: "No end", "catastrophe" | Series, arbitrary factor greater than 1, half temperature, equilibrium, name | Same |
| Goal 2: "Infinitely many…", "Where is the mistake?" | Convergence condition, series equal to 2, the wrong ingredient | Same |
| Goal 2: prerequisite and image | Temperature, three ranges, factor 8 | Same |
| Goal 3: opening | Planck 1900, Einstein 1905, photoeffect, $h$, energy levels, one state per photon number | Same |
| Goal 3: "Large or small?" | Definition of $x$, all frequencies and factors, "frozen out", transition region | Same |
| Goal 3: "Why saving up does not work", "No upper limit" | No intermediate state, the wall's ways, red-light numbers | Same |
| Goal 3: closing paragraph, prerequisite, image | Exponential against growth, outlook to factor 3, four ladders | Same |
| Prior knowledge | Rule text, 17 goal titles and their IDs in order | Same |

## 2. Closing task

| Place | What I compared | Result |
|---|---|---|
| 1 introduction | Temperature, $v=c/1.5$, two assumptions | Same |
| 1a | All demands, including "a formula alone is not enough" | Same |
| 1b | Program, limit, quoted opinion, both questions, consequences | Same |
| 1c | Visible range, room temperature, question | Same |
| 2 introduction and a | Einstein model, frequencies, one quarter, comparison, verdict, warming | Same |
| 2b, 2c | Ratio to the ground state; equal freezing | Same |
| 3 introduction and a | Objection; the imagined world; two demands | Same |
| 3b | Two bands, three changes, neglect of two or more photons, ranges | Same |
| Closing instructions and constants | Credit rules, slip limit of 0.5, calculator, time, $h$, $k_B$, $c$ | Same |

The English heading reads "Closing task · Closing task · …". The first label appears to belong to the packet frame, as in the German packet, so I did not count it.

## 3. Grader texts

| Place | What I compared | Result |
|---|---|---|
| Catalog description | Three performances, pass mark | Same |
| General grading principle | Partial credit, copied data, precedence of exclusions, misconceptions, own values | Same |
| Solution 1a to 1c | Every step, formula and conclusion | Same |
| Solution 2a to 2c | Numbers, verdicts, description of warming | Same |
| Solution 3a, 3b | Argument chain, including "mindestens auf das $e^{-10}$-Fache" and "to at most $e^{-10}$ times" | Same bound |
| `equal-share` | Core demand, deductions 0.25 / 0.5 / 0.25, all zero conditions | Same |
| `growing-ranges` | Alternative methods, deduction 0.25, all zero conditions and their "or" structure | Same |
| `bright-room` | 0.25 + 0.25, what is not required or not enough | Same |
| `judge-modes` | "In between" conditions, equivalent answers, deductions, zero conditions | Same |
| `step-ratio`, `matching-temperature` | Values and part points | Same |
| `frozen-modes` | Both parts, accepted reasons, what does not count | Same |
| `decay-beats-growth` | Six items of 0.25, sufficient argument, own factors, agreeing with the objection | Same |
| Indispensable performances | Four titles, steps, goals, partial points 0 / 0.5 / 1 / 1.5, ceilings 9.75 | Same |
| Three cards | Fronts and backs, sentence by sentence | Same |

## 4. Recomputed numbers (identical in both editions apart from decimal marks)

| Quantity | Stated | My value |
|---|---|---|
| Classical at 1, 10, 100 THz, 1000 K | 0.0129; 1.29; 129 | 0.0129; 1.29; 129 |
| Planck at 1, 10, 100 THz | 0.0126; 1.00; 5.1 | 0.0126; 1.00; 5.13 |
| $f$ for $x=1$ at 1000 K | 20.8 THz | 20.84 THz |
| $x$ for red light; modes from 430 to 480 THz | 21 to 23; about $10^{19}$ | 20.6 to 23.0; $9.7\cdot10^{18}$ |
| Factor in glass | 3.4 | 3.375 |
| Half-energy frequency | 790 THz | 794 THz |
| Room at 430 THz; peak at 1000 K | 710; about 8 | about 713; 7.95 |
| $x$ for lead and diamond | 0.24; 4.3 | 0.240; 4.32 |
| Ratio and reciprocal | 0.013; 75 | 0.0133; 75 |
| Matching temperature | 17 K | 16.7 K |
| Second band relative to first | 0.0007 | $7.3\cdot10^{-4}$ |
| Sum of step points | 12 | 12 |

One point concerns both editions equally, so it is not a divergence. In `judge-modes`, "so fein, dass sie Energie aufnehmen" / "so fine that they take up energy" lets the pronoun point to the steps. "…dass die Schwingungen Energie aufnehmen" / "…that the vibrations take up energy" would be clearer.

## Divergences

- **note** · closing task 1, introduction · „Ein großer Ofen mit der Temperatur $300\,\mathrm K$“ · "A large oven at the temperature $300\,\mathrm K$" · Same meaning, but the English follows German phrasing. Proposed: "A large oven at a temperature of $300\,\mathrm K$".
- **note** · goal 1, "What classical physics expects" · „Gleich breite Abschnitte eines solchen Werts enthalten dabei gleich viele Zustände“ · "Equally wide intervals of such a value contain equally many states" · "Equally many" is stiff. Proposed: "Intervals of equal width in such a value contain the same number of states".
- **note** · model solution 1a · „der klassisch jede Größe annehmen kann“ · "that classically can be anything" · The English is looser and more colloquial. Proposed: "that classically can take any value".
- **note** · goal 3 and closing task 2b · „zu jeder Photonenzahl gehört genau ein Zustand der Mode“ / „Zu jeder Zahl von Portionen gehört genau ein Zustand.“ · "exactly one state of the mode belongs to each number of photons" / "Exactly one state belongs to each number of portions." · "Belongs to" is a literal rendering of „gehört zu“. Proposed: "each number of photons corresponds to exactly one state of the mode" / "Each number of portions corresponds to exactly one state."

English edition: equivalent
