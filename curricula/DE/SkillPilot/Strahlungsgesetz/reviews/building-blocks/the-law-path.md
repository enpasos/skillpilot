# Reading of the path · Das Gesetz aus drei Faktoren

| | |
|---|---|
| Block | Das Gesetz aus drei Faktoren (`56366ec8-72b0-5eec-bc2f-272b2550aefb`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:f507c59bbd3ce1b92ef93bc5a054d6fc5b9f65fbb9eb5e920b2d55eb740b6f5f` |
| priorKnowledgeSha256 | `sha256:93686f229a629f86021ac74d04d2e3d89a51adfe5413544ebdb40a3a6bc0287b` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

## 1. The path

**Verdict up front:** I found no blocking gap and no numerical error. The gaps listed in section 3 are minor.

### Goal 1: Planck's law from three factors

- **Teaches:** $u_f = g\cdot hf\cdot\bar n$, the merged form with $f^3$, which assumption produces which part of the formula, and that zero-point energy is not counted.
- **Carried by:**
  - a table of the three factors;
  - one numerical check at 55 THz and 1000 K;
  - a list that traces $\pi f^2$, $8/c^3$, $hf$ and the $-1$ to their origins;
  - an image showing two rising factors and one falling factor giving a peak.
- **Afterwards a learner can:** assemble the law from known factors and say where each part comes from.
- **Example to method:** The method is a multiplication and is fully explicit, and the number serves as a check. The text says the assignment helps to "predict changes", but it shows no case in which an assumption is changed.
- **Numbers:** $g = 2.82\cdot10^3\,\mathrm{m^{-3}Hz^{-1}}$, $hf = 3.64\cdot10^{-20}$ J, $\bar n = 0.0769$, product $7.9\cdot10^{-18}\,\mathrm{J/(m^3Hz)}$. The peak in the image is at $2.821\,k_BT/h = 58.8$ THz. All correct.

### Goal 2: Limits and the peak

- **Teaches:**
  - the Rayleigh-Jeans and Wien limits;
  - why there is a peak;
  - why the total energy is finite;
  - how good each approximation is;
  - heating at fixed frequency;
  - limits as a test for formulas.
- **Carried by:** the two derivations, a doubling table with $q=\tfrac12$, a table of energy per frequency range, and a comparison at 1, 20 and 100 THz.
- **Afterwards a learner can:** reduce the law for small and large $x$, state the error of each approximation, and argue for a peak from the behaviour at both ends.
- **Example to method:** It is explicit for the limits and for the test of a formula. The doubling table is only numerical: the general ratio of two bands, $8q/(1+q)$, is left to the learner, although the row $\bar n = q/(1-q)$ makes it reachable.
- **Numbers, all correct:**
  - Doubling table: energies 1, 2.67, 4.27, 2.01. The occupation falls by factors 3, 5 and 17.
  - Range table, recomputed with series for the area under the curve: 3.6 below 10 THz, then 20, 102, 303, 291, 37 and 0.1, total 757 µJ/m³.
  - Comparison table: all nine values and the three $x$ agree.
  - $0.1/(e^{0.1}-1)=0.95$, $1-e^{-4.6}=0.99$, $e^5\approx150$.

### Goal 3: Temperature, photon number and energy

- **Teaches:** a five-step calculation, when the band midpoint is good enough, the way back to $T$, and that band energy is not proportional to $T$.
- **Carried by:** one band worked forwards and backwards, and the image of the calculation path.
- **Afterwards a learner can:** convert between $T$, photons per volume and energy per volume for a narrow band.
- **Example to method:** Explicit in both directions. The key sentence is that the number of modes and the photon energy do not depend on $T$, so they can be divided out.
- **Numbers, all correct:**
  - Forwards: $x=2.64$; $\bar n = 0.0769$ (unrounded constants) or 0.0768 (rounded); $2.2\cdot10^{15}$ photons/m³; 79 µJ/m³.
  - Backwards: $\bar n=0.179$, $e^x=6.58$, $x=1.88$, $T=1.40\cdot10^3$ K.
  - Ratios 2.3 and 1.4.
  - The midpoint error of about 0.3 % also holds: my estimate from the second derivative gives 0.33 %.
- **Small point:** The remark on rounded constants sits in step 4 but concerns step 2.

### Order and terms

The order works. Goal 1 gives the formula, goal 2 makes its shape understandable, and goal 3 computes with it. Goal 3 needs only goal 1, so goals 2 and 3 could be swapped. The present order is better for the big question. I found nothing used before it is explained.

### Closing task against the path

| Item | Closest model in the path | What is new |
|:---|:---|:---|
| 1a | Goal 1, "which assumption sits where" | Reading wrong formulas backwards: $12\pi$ means three polarisations, and $+1$ means at most one photon. The second is nowhere computed. |
| 1b | Prior blocks: shell count, $g(f)$, $P(n)$, $\bar n$; goal 1 for the assumptions | Running waves with periodic continuation: whole waves, negative numbers, full sphere, $r=L/\lambda$ |
| 1c | String with half waves (prior); goal 2, "the mean energy falls" | One dimension, one mode per number, per metre; the result is that there is **no** peak |
| 1d | Goal 2, limits and two ends | The curve for photon number, and comparing the positions of two peaks |
| 2a | Goal 3, backwards (including the variant with photon number) | The frequency is unknown and follows from $E/N$ |
| 2b | Goal 2, doubling table | $q$ is unknown: set up the ratio in general and solve it |
| 2c | Goal 2, small $x$ | Concluding that a ratio which no longer depends on $T$ cannot measure $T$ |
| 3a | Goal 2: at $x=0.1$ classical is 5 % too high | Very little: $x=0.096$. Only the direction of the thermometer error has to be turned round. |
| 3b | Goal 2: $1-e^{-x}$, $x=4.6$ gives 1 % | Very little: 0.1 % instead of 1 %, then one value of $x$ |

## 2. Your own solution

Notation: $x=hf/(k_BT)$ and $q=e^{-x}$.

### 1a)

- **$12\pi$ instead of $8\pi$.** This is $\tfrac32$ times too large. It fits the wrong assumption that each lattice point carries **three** polarisations. Light is a transverse wave and has only two.
- **$+1$ instead of $-1$.** It fits the wrong assumption that a mode holds **at most one** photon. Then there are only two states, with weights 1 and $q$. So $\bar n = P(1) = q/(1+q) = 1/(e^x+1)$. In reality any number of photons is possible.

### 1b)

**Factor 1, number of modes.**

- Along each edge there is a whole number of waves, positive, negative or zero. Each triple is a lattice point at distance $r=L/\lambda = Lf/c$.
- A band $\Delta f$ is therefore a spherical shell of radius $r$ and thickness $\Delta r = L\,\Delta f/c$.
- Give each point a cube of edge 1 around it. These cubes fill space without gaps or overlaps. So there is one point per unit volume, and the number of points is about the volume of the shell. This holds for large $r$ and a band containing many neighbouring frequencies.
- The shell is thin, so its volume is $4\pi r^2\Delta r$: surface of the sphere times thickness.
- The **whole** shell counts, with no factor $\tfrac18$, because opposite signs are different waves.
- There is a factor **2** for the two independent transverse polarisations. Without walls this also holds for points with zeros. The origin plays no part.

$$\Delta N \approx 2\cdot 4\pi r^2\Delta r = 8\pi\left(\frac{Lf}{c}\right)^2\frac{L\,\Delta f}{c} = \frac{8\pi f^2}{c^3}L^3\,\Delta f$$

Two factors $L/c$ come from the area and one from the thickness. Dividing by the volume $L^3$ and by $\Delta f$ gives $g=8\pi f^2/c^3$.

*Assumption:* only waves that continue seamlessly exist, two per triple.

**Factor 2, energy per photon:** $hf$.

*Assumption:* light of frequency $f$ is given and taken only in portions $hf$.

**Factor 3, mean occupation.**

- For each $n=0,1,2,\dots$ there is exactly one state, because photons cannot be told apart. There is no upper limit.
- Each further photon takes $hf$ from the dust grain. The grain has very many atoms, so it is a large store compared with one portion. Hence $P(n+1)/P(n)=q$ and $P(n)=P(0)q^n$.
- The probability of at least one photon is $P(1)+P(2)+\dots = q\,[P(0)+P(1)+\dots]=q$. So $P(0)=1-q$.
- Coin game: heads with probability $q$ counts one photon and you toss again; tails stops. This gives the same distribution $(1-q)q^n$. After a first head the game starts afresh, so $\bar n = q(1+\bar n)$.

$$\bar n = \frac{q}{1-q}=\frac{1}{e^{hf/(k_BT)}-1}$$

*Assumption:* thermal equilibrium (Boltzmann factor) and any number of identical photons.

**Law:**
$$u_f=\frac{8\pi f^2}{c^3}\cdot hf\cdot\frac{1}{e^{hf/(k_BT)}-1}$$

### 1c)

- $L=m\lambda/2$ gives $m = 2Lf/c_{\mathrm K}$, so a band contains $\Delta m = 2L\,\Delta f/c_{\mathrm K}$ modes.
- Per metre and per bandwidth that is $2/c_{\mathrm K}$, independent of $f$.

$$u_{\mathrm K}=\frac{2}{c_{\mathrm K}}\cdot\frac{hf}{e^{hf/(k_BT)}-1}$$

The unit is J/(m Hz). This holds for bands containing many modes.

**There is no peak.** $u_{\mathrm K} = (2k_BT/c_{\mathrm K})\cdot x/(e^x-1)$. For small $f$ it tends to $2k_BT/c_{\mathrm K}$, not to zero. The derivative of $x/(e^x-1)$ is $(e^x-1-xe^x)/(e^x-1)^2$. The numerator is 0 at $x=0$ and has derivative $-xe^x<0$, so it is negative for $x>0$. The curve therefore only falls. In the oven, the rising factor $f^2$ is what produces the peak.

### 1d)

$$n_f = g\,\bar n = \frac{8\pi f^2}{c^3}\cdot\frac{1}{e^x-1}$$

- **Small $f$:** $e^x-1\approx x$, so $n_f\approx 8\pi k_BT f/(hc^3)$. It starts at zero and grows in proportion to $f$.
- **Large $f$:** $n_f\approx (8\pi f^2/c^3)\,e^{-x}$. The exponential beats $f^2$, so it falls towards zero.
- It first rises and then falls, so there is a **peak**.

**It lies at a smaller frequency than the energy peak.** $u_f = hf\cdot n_f$. At the peak of $n_f$ the slope of $n_f$ is zero, so $u_f' = h\,n_f>0$. The energy curve is still rising there, and its single peak comes later.

As a check, at 1000 K this gives about 33 THz against 58.8 THz. The task does not require this.

### 2a)

- Energy per photon: $1.06\cdot10^{-5}\,\mathrm J/4.0\cdot10^{14} = 2.65\cdot10^{-20}$ J, so $f = E_{\mathrm{Ph}}/h = 4.0\cdot10^{13}$ Hz = **40 THz**.
- Modes: $g\,\Delta f = 1.49\cdot10^3\cdot10^{12} = 1.49\cdot10^{15}\,\mathrm{m^{-3}}$.
- Occupation: $\bar n = 4.0\cdot10^{14}/1.49\cdot10^{15} = 0.269$.
- $e^x = 1+1/\bar n = 4.72$, so $x = 1.55$.
- $T = E_{\mathrm{Ph}}/(k_Bx)$ = **$1.24\cdot10^3$ K**.

### 2b)

I assume that both bands are narrow. Let $q$ and $x$ belong to 40 THz. Doubling $f$ gives 4 times the modes, twice the photon energy, and $q^2$ in place of $q$:

$$\frac{u_{80}}{u_{40}} = 8\cdot\frac{q^2/(1-q^2)}{q/(1-q)} = \frac{8q}{1+q}=\frac{8}{e^x+1}=1.25$$

- $e^x = 5.4$, so $x = 1.686$.
- $hf = 2.65\cdot10^{-20}$ J, so $T = hf/(k_Bx)$ = **$1.14\cdot10^3$ K**.
- $\bar n = 1/4.4 = 0.227$.
- Energy: $1.49\cdot10^{15}\cdot 2.65\cdot10^{-20}\,\mathrm J\cdot0.227$ = **9.0 µJ/m³**.

### 2c)

As $T\to\infty$, $x\to0$ and the ratio tends to $8/2 = \mathbf{4}$. This is the classical value: $u_f\propto f^2T$, and $T$ cancels in the ratio.

For very hot ovens the ratio is close to 4 whatever $T$ is. A small measuring error then causes a large temperature error. For example, at 20 000 K a 1 % error in the ratio changes the result by roughly 20 %.

### 3a)

The thermometer sets $u_f = g\,k_BT_{\text{shown}}$. The true value is $u_f = g\,hf\,\bar n$. So

$$T_{\text{shown}} = T\cdot\frac{x}{e^x-1}$$

With $x = 0.096$ the factor is 0.953, so it shows **about 950 K**.

It reads **too low**. At the same temperature the classical formula predicts too much energy, so a smaller temperature is enough to explain the measured energy.

### 3b)

- Wien divided by Planck is $(e^x-1)/e^x = 1-e^{-x}$.
- A deviation below 0.1 % needs $e^{-x}<0.001$, so **$x > \ln1000 = 6.9$**.
- For 450 THz at 1500 K, $x = 14.4$. **Yes**, it may be used. The deviation is about $6\cdot10^{-7}$, or 0.00006 %.

### Where I would prefer something else

- **1b:** The path derives the Boltzmann factor for a large store, and a "dust grain" sounds small. One half-sentence in the task, saying that it has very many atoms, would prevent the doubt.
- **2b:** The task should say that both bands are narrow.

## 3. Gaps

**Blocking:** none.

**Minor:**

1. **The fall of the mean energy is stated but not justified (goal 2).** The text says that $hf\,\bar n$ falls from about $k_BT$ to nearly zero. The two limits show the end values, not that it falls everywhere in between. Item 1c rests on exactly this: "no peak" follows only from monotonic fall. A learner can quote the sentence but cannot support it from the text. One line with the derivative, or with the increasing slope of the secant of $e^x$, would close this.

2. **No worked case of a changed assumption (goal 1).** The text promises that the assignment of assumptions helps to predict changes. For a photon limit it says only, here and in the prior block, that the formula would look different. Item 1a ($+1$) and item 1c (one dimension) need such a change. The tools are secured (weights 1 and $q$; half waves on a string), so this does not block. The coach could run one variant, preferably not one of those two, for example a limit of two photons.

**Noticed, not counted as gaps:**

- **3a and 3b are very close to numbers printed in goal 2.** They test little transfer. In 3a the real hurdle is the direction of the error. I do not know how the 13 points are distributed, so I cannot say how much this affects the pass mark of 11.
- **1b needs the full derivations of $g$ and $\bar n$.** The texts of this block only refer to them. They are secured prior knowledge, so this is allowed. A coach who has the learner reconstruct both once during goal 1 would still help.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, step 2: block 10, “Das Gesetz aus drei Faktoren”

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|:---|:---|:---|:---|
| 1a | 12π: three polarisations. +1: at most one photon. | Same, with ⟨n⟩ = q/(1+q) | Agrees |
| 1b, modes | Unit cube per point, full shell, two polarisations, r = Lf/c, g = 8πf²/c³ | Same | Agrees |
| 1b, occupation and law | P(n) ∝ qⁿ, P(n≥1) = q, n̄ = q(1+n̄), product, three assumptions | Same | Agrees |
| 1c, law | (2/c_K)·hf/(eˣ−1) | Same | Agrees |
| 1c, shape | No peak; constant mode density; fall proved by derivative | No peak; constant density; fall stated | Agrees; the official answer does not prove the fall |
| 1d, peak | 8πk_BTf/(hc³) and (8πf²/c³)e⁻ˣ | Same | Agrees |
| 1d, position | Below the energy peak, since u_f still rises there | Same | Agrees |
| 2a | 40 THz, n̄ = 0.269, x = 1.55, 1.24·10³ K | 40 THz, 0.27, 1.55, 1240 K | Agrees (recomputed: 1237 K) |
| 2b | x = 1.686, 1.14·10³ K, 9.0 µJ/m³ | 1.69, 1140 K, 9·10⁻⁶ J/m³ | Agrees (recomputed: 1139 K, 8.97 µJ/m³) |
| 2c | 4; the ratio hardly depends on T | Same | Agrees |
| 3a | About 950 K, too low | Same | Agrees (953 K) |
| 3b | x > ln 1000 = 6.9; x = 14.4, usable | Same | Agrees |

No result differs.

## 2. My grade

| Step | Points | Ground |
|:---|---:|:---|
| `two-errors` | 0.5 / 0.5 | Both assignments are there. |
| `correct-law` | 2.25 / 2.25 | All counting reasons, the reason for n̄ = q(1+n̄) and three assumptions are there. |
| `cable-law` | 1 / 1 | 2/c_K and the product. |
| `cable-shape` | 0.5 / 0.5 | Constant density and falling mean energy. |
| `two-ends` | 2.25 / 2.25 | Both limits, the peak explanation and a valid position argument. |
| `classical-thermometer` | 0.75 / 0.75 | Value and direction. |
| `wien-error` | 0.75 / 0.75 | Error, bound and judgement. |
| `band-readings` | 2.25 / 2.25 | Full chain. |
| `ratio-thermometer` | 2.25 / 2.25 | Ratio, x, T and energy. |
| `hot-limit` | 0.5 / 0.5 | Limit and reason. |
| **Total** | **13 / 13** | |

## 3. Fair grading

### (a) Other correct methods

| Method | Result under the scoring |
|:---|:---|
| Mean as Σn·P(n) or Σ P(n≥k) | Full points, named explicitly |
| Shell as the difference of two spheres | Full points, equivalent |
| Cable: fall shown by derivative | Full points |
| 1d position from numbers (x = 1.59 against 2.82) | Full points, named |
| 2a by solving the whole formula | Full points, named |
| 2b with q (q = 1.25/6.75) or by trial temperatures | Full points, named |
| 3a with x/(eˣ−1) ≈ 1−x/2 (952 K) | Full points |
| 3b with the error relative to Wien (x > ln 1001) | Same bound, full points |

Counting standing waves in 1b earns nothing. This is intended, because the task asks for running waves.

### (b) Small slips

| Slip | Cost |
|:---|:---|
| THz not converted in 2a | 0.5; follow-on work keeps its points |
| Arithmetic slip in 2b or 3a | at most 0.5 |
| h missing in 8πk_BTf/(hc³) | at most 0.5 |
| Extra factor 2 on the cable | 0.25, named |
| 1/c_K instead of 2/c_K | 0.5 |
| A single +1 in 2a after a correct −1 in 1b | at most 0.5 as a sign slip; the zero clause names only an omitted −1 or a classical calculation |
| Factor 2 for polarisations missing altogether in 1b | not priced; only the missing *reason* is (see Findings) |

### (c) Omission probes

The declared ceilings add up correctly if the whole core step is lost.

| Lacking performance | Best script | Points | Ceiling | Passes? |
|:---|:---|---:|---:|:---|
| `derivation` | All else right; 1b states g and n̄ ready-made, multiplies and names the assumptions | 10.75 | 10.75 | No |
| `limits`, no simplification | All else right; `two-ends` lost | 10.75 | 10.75 | No |
| `limits`, **no explanation of the peak** | See below | **12.5** | 10.75 | **Yes** |
| `compute` | All else right; the mode number never enters 2a | 10.75 | 10.75 | No |
| `invert` | All else right; the ratio is never solved, or is solved with Wien; 2c still earns 0.5 | 10.75 | 10.75 | No |

**The script that breaks the `limits` ceiling.** It writes n_f = u_f/(hf). It simplifies to 8πk_BTf/(hc³) and to (8πf²/c³)e^(−hf/(k_BT)). It then says: “At the peak of n_f the photon number is flat, but hf still grows, so u_f still rises there. The photon peak is therefore at the lower frequency.”

It never says why there is a peak; the task itself tells it that there is one. It loses only 0.5. If it also gives no reason in `cable-shape`, it has explained no peak anywhere and still scores 12.0.

**Further parts a passing script can miss** (at most 2 points in total):

- All of 3a, 3b and 2c together: 11.0.
- All of 1c plus 2c: 11.0.
- In 1b, the three counting reasons, the reason for n̄ = q(1+n̄) and one assumption: 11.5.
- The energy in 2b, or the last step from x to T in 2a: 12.5 each.
- The factor 2 for photon energy in the 2b ratio: 12.5.

## 4. Gaps

**My two minor gaps stand, and neither blocks.**

- **Fall of the mean energy.** Goal 2 states it without justification. `cable-shape` and the model solution ask only for the same statement, so a learner is not held to more than was taught.
- **No worked case of a changed assumption.** 1a remains solvable with the weights 1 and q, which are secured.

**Model solution and scoring.** I found nothing used that is neither taught, secured nor explained in the task. Running waves and the periodic cube are set up in the task itself. I also found no demand that the task does not make.

## 5. Cards

Both cards are correct and fit the lessons. The second gives mean energies per mode, k_BT and hf·e^(−hf/(k_BT)), and says so.

## Findings

- **blocking** · scoring, `two-ends` · “Fehlt nur die Erklärung, warum die Photonenkurve überhaupt einen Gipfel hat, kostet das 0,5.” This lets a script without the decisive half of “damit den Gipfel erklären” pass with 12.5, above the declared ceiling of 10.75; the clause should move to the no-points conditions of this step, which gives 10.75. · Reason for the label: the task as scored does not prove the indispensable ability `limits`.
- **listed** · scoring, `correct-law` · “Ebenso viel kostet es, $P(n)=(1-q)\,q^n$ zu begründen und den Mittelwert dann nur anzugeben.” This sits uneasily with “wenn die Herleitung der Modendichte oder der Besetzung fehlt” (no points) and with the task's “Sie nur zu nennen genügt nicht.” · Reason for the label: the 0.5 clause names exactly this case, so a careful grader applies it.
- **listed** · scoring, `correct-law` · “Fehlt beim Zählen die Begründung für die ganze Schale, für die $2$ der Polarisationen …” This prices a missing reason for the 2, but not a missing factor 2. · Reason for the label: a careful grader lands on a deduction of 0.25 to 0.5 under the slip rule, and either one alone does not decide the pass.
- **note** · goal 2 · “die mittlere Energie einer Mode fällt, von rund $k_BT$ bis fast auf null” The two limits do not show that it falls everywhere in between. · Reason for the label: the statement is true, and the closing task asks for no proof of it.
- **note** · goal 1 · “Gäbe es für eine Mode eine Höchstzahl, stünde dort etwas anderes.” No changed assumption is worked through, although the text promises help in predicting changes. · Reason for the label: the tools for 1a are secured.
- **note** · scoring, `ratio-thermometer` · “Fehlt die $2$ für die Energie der Photonen oder ist einer der Faktoren $4$ und $2$ falsch, kostet das ebenfalls $0{,}5$.” Without the 2 a script gets x = 0.79 and about 2440 K, and still passes with 12.5. · Reason for the label: the clause is unambiguous, and the script still shows the inversion itself.
- **note** · closing task, 2c, 3a and 3b · All three can be missed together at exactly 11.0, and 3a and 3b stay very close to numbers printed in goal 2 (“Für $x=0{,}1$ ist es $0{,}95$”, “Für $x=4{,}6$ ist es $0{,}99$”). · Reason for the label: none of these is the core of an indispensable performance.
- **note** · task 1b · “Ein Staubkorn mit der Temperatur $T$ sorgt für das Gleichgewicht.” The path derives the Boltzmann factor for a large store, and a dust grain sounds small. · Reason for the label: a careful learner still applies the Boltzmann factor.

Verdict: not confirmed

## One question on the corrections

**Yes, the earlier verdict has to change.** The one blocking finding is removed, and I found no new blocking problem.

## 1. The blocking finding

**The script:** everything else is right. In `two-ends` it divides by $hf$, simplifies at both ends and argues the position correctly ("at the photon peak $u_f$ still rises"), but never says why there is a peak.

**Today:** "wenn die Erklärung des Gipfels fehlt" is now a no-points condition, and the 0.5 clause is gone.

| Step | Points |
|:---|---:|
| `two-errors` | 0.5 |
| `correct-law` | 2.25 |
| `cable-law` | 1 |
| `cable-shape` | 0.5 |
| `two-ends` | **0** |
| `classical-thermometer` | 0.75 |
| `wien-error` | 0.75 |
| `band-readings` | 2.25 |
| `ratio-thermometer` | 2.25 |
| `hot-limit` | 0.5 |
| **Total** | **10.75** |

The script fails, as the ceiling says it should. **The finding is removed.**

## 2. The changed passages

**Ceilings.** All four are still 10.75:

| Performance | Calculation |
|:---|:---|
| `derivation` | 13 − 2.25 |
| `limits` | 13 − 2.25 |
| `compute` | 13 − 2.25 |
| `invert` | 13 − 2.25, with `hot-limit` still earned |

**`two-ends`.** The criterion now states what the explanation is: growth from zero, fall toward zero, hence a highest point between. A script naming only one end does not meet it. The task asks for both the explanation and the position, so nothing new is demanded. The third example reason is slightly loose (see Findings).

**`correct-law`.**
- "ganz" removes the clash between the 0.5 clause and the no-points clause. Ready-made formulas still earn nothing.
- A written but unevaluated sum is now clearly priced at 0.5.
- A missing factor 2 now costs 0.5 "insgesamt", which I read as including its missing reason and the polarization keyword. Such a script scores 12.5.

**Task and goal text.**
- The added sentence on zero half-wave numbers is correct and agrees with the earlier block.
- "aus sehr vielen Atomen" settles the earlier note on the dust grain.
- $c_{\mathrm K}\to v$ is consistent in task, solution and scoring.
- Task 2b keeps its content. I get $x=1.686$, $T=1139$ K and $8.97\ \mathrm{µJ/m^3}$.
- The new reason why cable or cube results do not depend on the container is correct where it is used (cube and large oven).

**Languages.** The German and English passages have the same meaning, including the new scoring clauses. The English-only rewordings ("character", "complete waves", "integers", "of 450 THz", "for the correct formula") do not change any demand.

## 3. The rest of the earlier answer

I see no reason to doubt it for the unchanged text. The two earlier listed points on `correct-law` are settled by the new wording. The notes on goal 1, goal 2, the missing 2 in `ratio-thermometer` (still $x=0.79$, about 2440 K, 12.5 points) and the joint omission of 2c, 3a and 3b (11.0) still stand as notes.

## Findings

- **listed** · scoring, `two-ends`, third example reason · "Zahlenwerte zeigen, dass die Photonenkurve zwischen zwei Frequenzen schon fällt, während die Energiekurve dort noch steigt." Two values each do not strictly order the peaks: from $x=1$ to $x=3$ the photon curve drops (0.58 to 0.47) and the energy curve rises (0.58 to 1.41), yet both peaks could lie anywhere in between as far as these values show. · Reason for the label: graders following the named example agree, and because $u_f$ is $hf$ times the photon curve, correct values cannot lead to the wrong order.
- **listed** · scoring, `correct-law` · "wenn die Herleitung der Modendichte oder der Besetzung ganz fehlt". A script that justifies only $P(n+1)/P(n)=q$ and then quotes $\bar n$ is not exactly the priced case, which speaks of $P(n)=(1-q)\,q^n$. · Reason for the label: the derivation is not altogether missing, and the normalization plays no part once the mean is quoted, so a careful grader applies the neighbouring 0.5 deduction.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions: block 10, “Das Gesetz aus drei Faktoren”

I found no difference that changes what a learner or grader would understand, or how many points a script earns. The divergences listed below are all matters of style or precision.

## Goal texts

| Place | What I compared | Result |
|:---|:---|:---|
| Title, course, part, big question | Wording | Same |
| Goal 1: title and description | Three ingredients, “name the assumption” | Same |
| Goal 1: factor table | 3 rows × 3 columns, formulas, bases | Same |
| Goal 1: law, both forms, validity | Every sentence and both formulas | Same; one unclear pronoun (list below) |
| Goal 1: “A check” | All numbers and units | Same |
| Goal 1: four assumption bullets, zero-point energy | Every sentence, factors 1/8, 2, 8/c³ | Same; one calque |
| Goal 2: small and large x | Conditions, formulas, conclusions | Same |
| Goal 2: “Two ends, one peak” | Argument and both limits | Same |
| Goal 2: race table and text | 5 rows × 4 columns, fractions 1/3, 1/5, 1/17, 1/8, 1 in 16 | Same |
| Goal 2: ranges table and text | 6 ranges, 6 energies, 3.6 and 757 µJ/m³ | Same |
| Goal 2: approximation table and text | 3 rows, percentages, x = 0.1 and 4.6 | Same |
| Goal 2: heating and checking | e⁵ ≈ 150, both limit tests | Same |
| Goal 3: description and five steps | Quantities, values, units | Same; one calque |
| Goal 3: band middle, backward calculation, fallacy | 0.3 %, 184 µJ/m³, 0.179, 6.58, 1.88, 1400 K, 2.3 and 1.4 | Same |
| “Builds directly on” (3 places) | Referenced goals | Same |

## Pictures, prior knowledge, cards

| Place | What I compared | Result |
|:---|:---|:---|
| Picture “Three factors make a peak” | Title, three curves, 1000 K, 58.8 THz | Same |
| Picture “Two approximations, two ends” | Title and description | Same |
| Picture “There and back” | Five steps, 79 µJ/m³, three return arrows | Same |
| Prior knowledge | 22 goals with their IDs, and the rule paragraph | Same |
| Card 1 | Front, back, formula | Same |
| Card 2 | Front, back, both limits | Same |

## Closing task and model solution

| Place | What I compared | Result |
|:---|:---|:---|
| 1a task and solution | Faulty formula, two errors, both assumptions | Same |
| 1b task and solution | Setup, required reasons, counting, occupation | Same; style points only |
| 1c task and solution | Cable conditions, 2/v, shape of the curve | Same |
| 1d task and solution | Photon curve, both limits, peak position | Same |
| 2a task and solution | 1.0 THz, 4.0·10¹⁴, 1.06·10⁻⁵ J, results | Same |
| 2b and 2c task and solution | Ratio 1.25, 80 and 40 THz, limit 4 | Same |
| 3a and 3b task and solution | 2.0 THz, 1000 K, 0.1 %, 450 THz, 1500 K | Same |
| Closing instructions | Equivalence, rounding, slips, later steps, constants | Same |
| Catalog description and grading principles | Every sentence, pass mark | Same |

## Scoring and indispensable performances

| Criterion (points) | What I compared | Result |
|:---|:---|:---|
| `two-errors` (0.5) | Split 0.25 + 0.25 | Same |
| `correct-law` (2.25) | Accepted routes, deductions 0.5 and 0.25, exclusions | Same |
| `cable-law` (1) | 0.5 + 0.5, deduction 0.25 | Same |
| `cable-shape` (0.5) | 0.25 + 0.25 | Same |
| `two-ends` (2.25) | Simplifications, accepted reasons, deduction, exclusions | Same; style points only |
| `classical-thermometer` (0.75) | 0.5 + 0.25 | Same |
| `wien-error` (0.75) | 0.5 + 0.25 | Same |
| `band-readings` (2.25) | Intermediate values, deduction 0.5, exclusions | Same |
| `ratio-thermometer` (2.25) | Range 1120–1160 K, deductions, exclusions | Same; one awkward sentence |
| `hot-limit` (0.5) | 0.25 + 0.25, follow-through rule | Same points; one verb is less precise |
| 4 indispensable performances | Names, steps, goals, partial points, ceilings | Same |

## Recomputations

These apply to both editions, since the numbers are identical.

| Place | My result |
|:---|:---|
| 55 THz check | 2.82·10³; 3.64·10⁻²⁰ J; 0.0769; 7.9·10⁻¹⁸ |
| Race table, last row | 1; 2.67; 4.27; 2.01 |
| Ranges total | Listed entries plus 3.6 give 756.7, consistent with 757 |
| Approximation table | All nine energy values confirmed |
| Goal 3 | 2.2·10¹⁵; 79 µJ/m³; x = 1.88; T ≈ 1400 K |
| Task 2a | 40 THz; n̄ ≈ 0.27; x ≈ 1.55; T ≈ 1240 K |
| Task 2b | x ≈ 1.69; T ≈ 1140 K; 9·10⁻⁶ J/m³ |
| Tasks 3a and 3b | about 953 K; limit x > 6.91; x = 14.4 |
| Point total and ceilings | 13 points; all four ceilings 10.75 |

I compared the six range energies across the editions but did not recompute them one by one. I also did not recompute the 0.3 % band-middle accuracy.

## Divergences

- **note** · Goal 1, validity of the curve · “In einem großen Ofen dürfen sie sehr schmal sein.” · “In a large oven they may be very narrow.” · “They” seems to point to the nearest noun, “modes”. Propose: “In a large oven these bands may be very narrow.”
- **note** · Goal 1, bullet on the −1 · “stünde dort etwas anderes” · “something else would stand there” · This is a calque. Propose: “the formula would have a different expression there.”
- **note** · Goal 3, introduction · “rechne mit der Bandmitte” · “calculate with the middle of the band” · This is slightly unidiomatic. Propose: “use the frequency in the middle of the band.”
- **note** · Closing task 1b · “Zähle dazu diesmal nicht die stehenden Wellen in einem Ofen, sondern die laufenden Wellen” · “do not count the standing waves in an oven but the traveling waves” · The English “not … but” construction reads awkwardly after “do not count”. Propose: “This time, count not the standing waves in an oven but the traveling waves …”
- **note** · Model solution 1b, counting · “Das sind $4\pi r^2\,\Delta r$ Punkte.” and “Das sind … Moden” · “These are $4\pi r^2\,\Delta r$ points.” and “These are … modes” · This is a calque in both sentences. Propose: “That makes … points” and “That makes … modes”.
- **note** · Scoring `two-ends`, simplification · “vereinfacht mit $e^x-1\approx x$ für kleine Frequenzen auf … und für große auf …” · “uses $e^x-1\approx x$ to simplify to … for low frequencies and simplifies to … for high ones” · The meaning is right, but the doubled verb is clumsy. Propose: “and simplifies to … for low frequencies (using $e^x-1\approx x$) and to … for high ones.”
- **note** · Scoring `two-ends`, accepted reasons · “Zahlenwerte zeigen” · “Values show” · The English is vaguer. Propose: “Numerical values show”.
- **note** · Scoring `ratio-thermometer` · “Bestimmt daraus $x\approx1{,}69$ bei $40\,\mathrm{THz}$ und die Temperatur” · “Determines $x\approx1.69$ at $40\,\mathrm{THz}$ from it and the temperature” · “From it and the temperature” can at first be read as two inputs. Propose: “From this, determines $x\approx1.69$ at $40\,\mathrm{THz}$ and the temperature, about $1140\,\mathrm K$.”
- **note** · Scoring `hot-limit` · “begründet, dass sich das Verhältnis … kaum noch mit der Temperatur ändert” · “explains that in very hot ovens the ratio hardly changes” · “Explains that” can mean merely “states”, while “begründet” asks for a reason. Propose: “explains why in very hot ovens the ratio hardly changes with temperature any more.”
- **note** · Closing task heading · “Closing task · Abschlussaufgabe · Das Gesetz aus drei Faktoren” · “Closing task · Closing task · The law from three factors” · The label appears twice in English, probably from the document template. If learners see it, propose: “Closing task · The law from three factors”.

English edition: equivalent
