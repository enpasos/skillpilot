# Part I · The Boltzmann factor · reading B of the lessons

Reader: Claude Sonnet 5.6 (`claude-sonnet-5-6`) without tools, one fresh call per building block, effort high, on 31 December 2026. It took no part in writing the lessons. Its order named the conventions of the course that are not up for discussion: no integrals, school physics and mathematics as prior knowledge, the rule for core steps (first “no partial credit”, later “nothing without the decisive idea, and smaller gaps cost what the criterion names”), and decks that hold only what is needed again and again. The answers follow unedited. Every block was read on the text as it now stands. The [synthesis](part-1-synthesis.md) records what followed from each finding, also from the earlier rounds of that day on earlier texts.

## Zwei Zustände im Vergleich / Comparing two states

| Goal | D | A | M |
|---|---|---|---|
| `planck-boltzmann-factor` | Confirmed. At 300 K, $k_BT=4.14\cdot10^{-21}$ J and $2.87/4.14=0.693$, so the ratio is 0.500; doubling the gap gives 0.25, doubling $T$ gives 0.707, and $k_BT\ln10=9.53\cdot10^{-21}$ J. Both editions agree, and only school mathematics is needed beyond the text; there is no course prerequisite to justify. | Atomic. The interpretation through $\Delta E/k_BT$ reads the same exponent that is used in the calculation. | Card and closing task. The card gives the formula for single states correctly in both languages. Tasks 1a (factor 0.554), 2a (0.5625, so $\Delta E=0.575\,k_BT$) and 2b (factor 0.75) are new cases; 2c is close to a sentence already in the lesson. |
| `planck-state-probabilities` | Confirmed. The weights 1, ½, ¼ sum to 7/4 and give 4/7, 2/7, 1/7; the mean energy is $4\varepsilon/7$, and $0.1/0.9=0.11$. Goal 1 is needed for the factors; the mean energy goes slightly beyond the first sentence but uses only school probability. | Atomic. It asks for one procedure: weights divided by their sum. | Card and closing task. The card's ⅔ and ⅓ are correct in both languages. Task 1b (26.9 %, 44.8 %, 28.3 %) and task 2b ($5000\cdot3/7\approx2143$) are not solved in the lesson. |
| `planck-equal-energy-states` | Confirmed. For CO I get factors 0.982, 0.575 and 0.158 at 300, 10 and 3 K, level ratios 2.9, 1.7 and 0.47, and 32 % at 3 K; including the next level (five states, $3\Delta E$) changes this only to 31.7 %. Goal 2 is needed for dividing by the sum of weights, and both editions agree. | Atomic. Adding equal probabilities and multiplying by $g$ are the same idea. | Card and closing task. The card formula is correct in both languages. Task 1 is a new three-level system: level ratios $1:1.66:1.05$ at 40 K, and equal occupation of the two lowest levels at $T=\Delta E/(k_B\ln3)=21.5$ K. |

Findings:

- **note** · `planck-boltzmann-factor` · both · „wie viel seltener ein einzelner Zustand mit höherer Energie ist“ / “how much rarer a single state of higher energy is” · The first sentence names only the forward calculation, but the lesson also solves for $\Delta E$ and $T$, and closing tasks 1c and 2a require solving backward. This is the same relation, so it remains one ability. Proposed de: „Die lernende Person kann mit dem Boltzmann-Faktor für zwei einzelne Zustände aus zweien der Größen Häufigkeitsverhältnis, Energieabstand und Temperatur die dritte bestimmen und das Ergebnis am Vergleich von Energieabstand und thermischer Energie deuten.“ Proposed en: “The learner can use the Boltzmann factor for two individual states to determine one of frequency ratio, energy gap and temperature from the other two, and can interpret the result by comparing the energy gap with the thermal energy.”

Verdict: confirmed

## Warum exponentiell? / Why exponential?

| Goal | D | A | M |
|---|---|---|---|
| `planck-reservoir-counting` | Confirmed. The counts $\binom52=10$, $\binom51=5$, $\binom50=1$ give $10/16$, $5/16$, $1/16$, and the model is "ordinary" up to two portions ($1<5<10$). Both editions agree, the prerequisite is used for normalising, and the binomial coefficient is school mathematics. | Atomic. The explanation of why the higher state is rarer follows from the same count that gives the probabilities. | Card and closing task. The card is correct in both languages. Task 1a is new (atoms plus a molecule): I get $14, 11, 5$ ways in case A and $5, 11, 14$ in case B, each with sum $30$, so case B reverses the order. |
| `planck-large-reservoir` | Confirmed. $20/4=5$; the fractions are $2/4$ and $1/5$; $2000/4001=0.49988$, $1999/4002=0.49950$, the three-step product is $0.1246$, and $1000/5001=0.19996$. The limit "at most half" fits $m/(N-m+1)<1$, and both editions agree. | Atomic. It asks for one justification, by counting givers and takers. | Closing task. Task 1b works with unequal numbers ($4\,\Omega_5\le 21\le 2\,\Omega_4$, with $\Omega_5=5$, $\Omega_4=11$), 2a gives $m(m-1)/[(N-m+2)(N-m+1)]$, and 2b gives $2/7$. Task 2c gives $N=450$, and 2d gives an occupancy of $0.375$ and $P=9/49$. |
| `planck-exponential-law` | Confirmed. $\sqrt{1/2}=0.707$, $(1/2)^{3/4}=0.595$, $0.49^2=0.240$, and the straight line gives $0.07$ at $4\,$zJ and reaches zero at $4.33\,$zJ. The steps from whole numbers to fractions to all energies by monotonicity hold, and both editions agree. | Atomic. It asks for one derivation of one result. | Card and closing task. The card is correct in both languages. Task 3 gives $w(3\,\mathrm{zJ})=0.421$, $w(1\,\mathrm{zJ})=0.751$ and $\beta\approx2.9\cdot10^{20}\,\mathrm{J^{-1}}$; in 3d, $0.875^2=0.766\ne0.75$, a test the lesson has not already carried out. |

Findings:

- **note** · `planck-large-reservoir` · de, en · "bei jeder Portion denselben Anteil verliert" / "loses the same fraction with every portion" · The title states exact equality, but the first sentence and the lesson say "almost the same" for a large reservoir ($0.4999$ against $0.4995$). Exact equality holds only in the ideal limit. · de: „Begründen, warum ein großer Speicher bei jeder Portion fast denselben Anteil verliert“; en: "Explain why a large reservoir loses almost the same fraction with every portion"

Verdict: confirmed

## Woher die Temperatur kommt / Where temperature comes from

| Goal | D | A | M |
|---|---|---|---|
| `planck-gas-column` | Confirmed. I get $mg\,h_{1/2}=2.600\cdot10^{-21}$ J, $\beta=2.67\cdot10^{20}$ J⁻¹ and $1/\beta=3.75\cdot10^{-21}$ J, and the assumed 5.7 km agrees with $k_BT\ln2/(mg)=5.72$ km. Pairs of equal velocity differ only by $mgz$, so their common factor carries over to the box sums; both editions say this, and the prerequisite $w(E)=e^{-\beta E}$ is needed. | Atomic. The density law is the one result, and the half-height and solving for $\beta$ use the same idea. | Closing task. In 1a the net force of $9.4\cdot10^{-17}$ N points upward, so $N(z)=N(0)e^{+\beta Fz}$, a case the lesson has not solved. The counts rise by factors 1.96, 2.06 and 1.98 per 30 µm, which fits. |
| `planck-beta-is-temperature` | Confirmed. $p'=-\beta mg\,n\,k_BT$ and $p'=-mg\,n$ give $\beta k_BT=1$, also for a position-dependent force. $k_BT$ at 273 K is $3.767\cdot10^{-21}$ J, 0.4 % from $3.751\cdot10^{-21}$ J; the editions match, and the previous goal is needed. | Atomic. Computing $p'$ in two ways is the route to the single result $\beta=1/(k_BT)$. | Card and closing task. The card is correct in both languages. In task 2, Rule 2 gives $p'=-\beta mg\,k_BT\,n^2/n(0)$, which would force $n$ to be constant, so it is a new test; 1b gives $\beta=2.46\cdot10^{20}$ J⁻¹ and $k_B=1.39\cdot10^{-23}$ J/K. |
| `planck-entropy-route` | Confirmed. $2.87\cdot10^{-21}\,\mathrm J/300\,\mathrm K=9.57\cdot10^{-24}$ J/K, which is $0.693\,k_B$ and leaves 0.500; at 150 K it leaves 0.250. The derivation follows from the two declared entropy relations and $P_2/P_1=\Omega_2/\Omega_1$, so the counting prerequisite is needed, and the editions match. | Atomic. The cold/hot explanation is read off the same relation $\Delta S=-\Delta E/T$ that carries the derivation. | Card and closing task. The card is correct in both languages. Task 3 is new: I get $T=\sqrt{\varepsilon U}/k_B$, the ratio $e^{-\Delta E/\sqrt{\varepsilon U}}$, a remaining fraction of $0.23^{1/\sqrt2}=0.354$ at $2U$, and 0.23 for the two joined reservoirs. |

Findings:

- **note** · closing task 3b (`planck-entropy-route`) · both · „gib das Ergebnis mit $U$ und $\varepsilon$ an“ / “express the result in terms of $U$ and $\varepsilon$” · The fall in entropy is $k_B\,\Delta E/\sqrt{\varepsilon U}$, so it also contains $\Delta E$. · de: „gib das Ergebnis mit $\Delta E$, $U$ und $\varepsilon$ an“; en: “express the result in terms of $\Delta E$, $U$ and $\varepsilon$”

Verdict: confirmed

## Was Wärme bewegt / What heat sets in motion

| Goal | D | A | M |
|---|---|---|---|
| `planck-velocity-spread` | Confirmed. At 300 K, $\sigma_x^2=4.14\cdot10^{-21}/4.6\cdot10^{-26}=9.00\cdot10^4\,\mathrm{m^2/s^2}$, so $\sigma_x=300$ m/s; at 1200 K it is 600 m/s with half the peak height, and 424 m/s gives 599 K. Matching the exponents gives $\sigma_x^2=k_BT/m$ and the stated prefactor, and both editions agree; the direct prerequisite supplies the $k_BT$ in the Boltzmann factor, and variance is defined in the lesson itself. | Atomic. Deriving $\sigma_x^2=k_BT/m$ and reading $T$ from a measured width use the same single relation. | Card and closing task. The card is correct in both languages. Task 1 applies the relation to a drifting jet the lesson does not treat: $\sigma_x=100$ m/s gives $T=48.0$ K, four times $T$ gives 300 to 700 m/s, and the ratio of the two velocity regions is $e^{-1.5}=0.223$, or 22 per 100. |
| `planck-equipartition` | Confirmed. $\tfrac12 m\cdot k_BT/m$ and $\tfrac12 D\cdot k_BT/D$ both give $\tfrac12k_BT$; $4.14\cdot10^{-21}/1.0\cdot10^{-6}=4.14\cdot10^{-15}\,\mathrm{m^2}$ gives 64.3 nm; the table entries $\tfrac32k_BT$ and $k_BT$ are right. Both editions state the same conditions, and the prerequisite is used for the variance of $v_x$. | Atomic. Identifying the independent quadratic terms and assigning $\tfrac12k_BT$ to each is one way of obtaining one result, the mean energy. | Card and closing task. The card is correct in both languages. Task 2 gives $\overline U=4.0\cdot10^{-21}$ J and $T=290$ K with two terms in $x,y$; task 3 has five terms and needs 0.345 J, has a width factor of $1/\sqrt2$, and in c) has four spring extensions but only three independent positions; task 1c gives $\tfrac32k_BT=9.9\cdot10^{-22}$ J. |

Findings: none

Verdict: confirmed

## Teil I verbinden / Connecting Part I

| Goal | D | A | M |
|---|---|---|---|
| `planck-speed-distribution` | Confirmed. m/(2k_BT) = 5.556·10⁻⁶ s²/m²; 400 vs 200 m/s gives 4·e^(−0.667) = 2.05, and 800 vs 400 m/s gives 4·0.0695 = 0.278. Shell volume 4πv²Δv times the Boltzmann factor, divided by Δv, gives the stated p(v); both direct prerequisites are used (equal intervals and probability density; number of states times factor), and the editions agree. | Atomic. The one result is the shape of p(v), obtained by the single step "number of states times Boltzmann factor". | Card and closing task. The first card is correct in both languages; closing tasks 1a and 2 apply the same counting to height in a cone (p ∝ z²e^(−Fz/(k_BT)); the 1 mm layer holds 2.3 times as many atoms as the 5 mm layer), which the lesson has not solved. |
| `planck-most-probable-speed` | Confirmed. p′(v) = 2Cv·e^(−αv²)(1−αv²) is right, v_p = √(1.80·10⁵) = 424.3 m/s, twice that is 849 m/s (a quarter of the mass), and for a factor v instead of v² the peak moves to 300 m/s. The ordering v_p < mean (1.128 v_p) < rms (1.225 v_p) holds, and the editions agree. | Atomic. The interpretation explains the same maximum condition that the derivation solves. | Closing task. 1b and 1c require the derivation and interpretation for a new distribution (z_p = 2k_BT/F = 1.97 mm), and tasks 1f and 4 use v_p further. |
| `planck-speed-scaling` | Confirmed. C ∝ T^(−3/2) gives p_{a²T}(av) = p_T(v)/a; the fraction below v_p is erf(1) − 2/(e√π) = 0.428; argon gives 353 m/s at 300 K, 530 m/s needs 675 K, and the height is then 2/3. The prerequisite supplies the peak values that the lesson scales, and the editions agree. | Atomic. Peak, width and height all follow from one stretching of the curve. | Card and closing task. The second card is correct in both languages; 1d and 1e transfer scaling to p(z), where the factors go with T rather than √T (T = 2.0·10⁻⁴ K, twice as wide, half as high, 1 − 5e^(−2) = 32 % unchanged), and 1f asks for the speed factor √2. |

Findings:

- **note** · `planck-speed-distribution` · both · "Zusammen kommt das Tempo um $400\,\mathrm{m/s}$ rund doppelt so oft vor." / "Taken together, speeds around $400\,\mathrm{m/s}$ occur about twice as often." · The sentence does not say what 400 m/s is compared with; the factor 2.05 refers to the band at 200 m/s. · de: "Zusammen kommen Tempi um $400\,\mathrm{m/s}$ rund doppelt so oft vor wie Tempi um $200\,\mathrm{m/s}$." en: "Taken together, speeds around $400\,\mathrm{m/s}$ occur about twice as often as speeds around $200\,\mathrm{m/s}$."
- **note** · `planck-speed-scaling` · de · "In jeder der drei Richtungen werden beim Heizen große Geschwindigkeiten häufiger, und damit auch ein hohes Tempo." · The elided plural verb "werden" does not agree with the singular "ein hohes Tempo". · de: "In jeder der drei Richtungen werden beim Heizen große Geschwindigkeiten häufiger, und damit auch hohe Tempi."

Verdict: confirmed
