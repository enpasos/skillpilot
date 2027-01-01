# Reading of the path · Woher die Temperatur kommt

| | |
|---|---|
| Block | Woher die Temperatur kommt (`003f6cbe-afb2-55b6-ad8e-1446ebaa7f72`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:8f03404b3482af43fe313bde39db8313fa317d5c81c39f731711e8213a50a5e8` |
| priorKnowledgeSha256 | `sha256:ef00a55b52d3fa0ce3c6ee15623dc6616b748e8e56172c5acdace7e1b9e67fdf` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block and its prior knowledge, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

## The path

No number I recomputed is wrong.

### Goal 1: Density of a gas column

- **Teaches:** $n(z)=n(0)\,e^{-\beta mgz}$, the half-value height, and $\beta=\ln 2/(mg\,h_{1/2})$.
- **Carried by:**
  - A reason: pairs of states with the same velocity have the same ratio $e^{-\beta mgz}$, so their sums and the mean particle numbers do too.
  - A numerical example (nitrogen).
  - A picture (two boxes).
  - The assumption that a position interval plus a velocity interval counts as a state, which is named as an assumption.
- **Afterwards the learner can:** derive the height law, get $\beta$ from a half-value height, and explain why the velocity distribution is the same at every height and why heavier particles thin out faster.
- **Step to the general method:** Explicit. The general derivation comes first and the numbers apply it. It is general in $m$ and $z$, but the energy difference is always $mgz$.
- **Recomputed:**
  - $mg\,h_{1/2}=4.65\cdot10^{-26}\cdot9.81\cdot5700=2.600\cdot10^{-21}$ J ✓
  - $\beta=2.666\cdot10^{20}$ J⁻¹ ✓
  - $1/\beta=3.75\cdot10^{-21}$ J ✓
- **Before it is explained:** "Bei gleicher Temperatur …" assumes that equal temperature means equal $\beta$, which only goal 2 shows (see G3).

### Goal 2: $\beta=1/(k_BT)$ from the force balance

- **Teaches:** the pressure slope calculated twice, from the Boltzmann factor with $p=nk_BT$ and from the weight of a thin layer. Comparing them gives $\beta$.
- **Carried by:** two independent reasons, a picture of the layer, and a numerical check. The text correctly says the check is no proof, since the measured value was assumed.
- **Afterwards the learner can:** set up both calculations, compare them, and say why the result holds for any system at the same reservoir.
- **Step to the general method:** Explicit. "Warum das für alles gilt" removes $m$, $g$ and the gas, and sketches the case of a position-dependent force.
- **Recomputed:** $k_B\cdot273\,\mathrm K=3.77\cdot10^{-21}$ J ✓, within 0.5 % of $3.75\cdot10^{-21}$ J.

### Goal 3: Boltzmann factor from the entropy of the reservoir

- **Teaches:** $S=k_B\ln\Omega$ and slope $dS/dU=1/T$ (both taken over and named as such), then $\Omega_2/\Omega_1=e^{-\Delta E/(k_BT)}$.
- **Carried by:** a short reason for the logarithm ($\ln12=\ln3+\ln4$), the derivation, a comparison of 300 K and 150 K, and the picture of the "price of energy".
- **Afterwards the learner can:** derive the factor by a second route and explain why a cold reservoir loses a larger share.
- **Step to the general method:** Explicit from $\Delta S=-\Delta E/T$ to the factor. The direction from a given $\Omega(U)$ to $T$ is never carried out (see G1).
- **Recomputed:**
  - $2.87\cdot10^{-21}/300=9.57\cdot10^{-24}$ J/K ✓
  - Divided by $k_B$ this is $0.693$, so the share is $\tfrac12$ ✓
  - At 150 K the share is $\tfrac14$ ✓

### Order

The order helps. Goal 1 gives a place to measure $\beta$, goal 2 fixes it, and goal 3 confirms the result independently. Goal 3 does not need goals 1 and 2, and putting it last lets it serve as that confirmation.

### Closing task against the path

| Item | Closest model | What is new |
|:--|:--|:--|
| 1a | Goal 1, pairs of states. Data test: prior block, "So prüfst du Messwerte" | Net force with buoyancy, pointing up, so energy falls with height. Counts in layers. Scattered data. |
| 1b | Goal 1 example, plus the result of goal 2 | Doubling height instead of half-value height. $k_B$ is the unknown. |
| 1c | Block 1, "higher energy is never more frequent" | Inverted column. Height must be separated from energy. |
| 2a | Goal 2, first calculation | A second, non-exponential rule. |
| 2b | Goal 2, second calculation | Nothing. |
| 2c | Goal 2, comparison | One rule must fail: a constant $\beta$ cannot depend on $z$. |
| 3a | Goal 3, "slope $1/T$" | A concrete $\Omega(U)$ to differentiate. No worked model. |
| 3b | Goal 3, derivation | $\Delta S$ computed from a function with $\Delta E\ll U$. |
| 3c, case $2U$ | Goal 3, 300 K against 150 K | The temperature changes through the energy. |
| 3c, two reservoirs | Goal 3, additivity of entropy | Combined reservoirs and the split of $\Delta E$. |
| 3c, explanation | Goal 3, "Was die Temperatur bedeutet" | Separating the amount of entropy from its slope. |

## Your own solution

### Task 1

**a)** The water is a large reservoir at 293 K and one droplet is the small system. As in goal 1, I assume that equal tiny intervals of position and velocity count as states. I compare a state in the lowest layer with the state of the same velocity at height $z$.

The kinetic energy is the same. The net force $F=9.4\cdot10^{-17}$ N points up, so the potential energy falls with height: $\Delta E=-Fz$. The upper state therefore has the lower energy, and

$$\frac{P(z)}{P(0)}=e^{-\beta\Delta E}=e^{+\beta Fz}.$$

All pairs have the same factor, so it also holds for the sums over a whole layer. The layers have equal volume, and the mean number is the total number times the probability. Hence

$$N(z)=N(0)\,e^{\beta Fz}.$$

This predicts the same factor for equal height steps. The measured factors per 30 µm are $49/25=1.96$, $101/49=2.06$ and $200/101=1.98$. All are close to 2 with no trend, which fits within the scatter of counting. The values 25, 50, 100, 200 match the data well.

**b)** Over 90 µm the number grows by $200/25=8=2^3$, so the doubling height is $h=30$ µm. From $e^{\beta Fh}=2$:

- $Fh=9.4\cdot10^{-17}\,\mathrm N\cdot3.0\cdot10^{-5}\,\mathrm m=2.82\cdot10^{-21}$ J
- $\beta=\ln2/(Fh)=2.46\cdot10^{20}$ J⁻¹

With $\beta=1/(k_BT)$:

$$k_B=\frac1{\beta T}=\frac{1}{2.46\cdot10^{20}\cdot293}\,\mathrm{J/K}=1.39\cdot10^{-23}\,\mathrm{J/K}.$$

**c)** The objection is wrong. The Boltzmann factor compares energies, not heights: states of lower energy are more frequent. In air the force points down, so low means low energy. Here buoyancy exceeds weight, so the top has the lower energy. More droplets at the top is exactly what the factor predicts.

### Task 2

**a)** Here $p=n(0)\,w\,k_BT$.

- Rule 1: $p'(z)=-\beta mg\,n(0)e^{-\beta mgz}k_BT=-\beta mg\,k_BT\,n(z)$
- Rule 2: $p'(z)=-\dfrac{\beta mg}{(1+\beta mgz)^2}\,n(0)k_BT=-\dfrac{\beta mg\,k_BT}{1+\beta mgz}\,n(z)$

**b)** Take a layer of area $A$ and thickness $\Delta z$. It is at rest, so the pressure from below balances the pressure from above plus the weight:

$$\bigl(p(z)-p(z+\Delta z)\bigr)A\approx mg\,n(z)A\,\Delta z.$$

Dividing by $A\,\Delta z$ and letting $\Delta z\to0$ gives $p'(z)=-mg\,n(z)$.

**c)** Set a) equal to b) and divide by $-mg\,n(z)\neq0$.

- Rule 1 gives $\beta k_BT=1$ at every height. So it can hold everywhere, with $\beta=1/(k_BT)$.
- Rule 2 gives $\beta k_BT=1+\beta mgz$. The left side is constant, while the right side grows with $z$ because $\beta>0$. For any $\beta$ this holds at one height at most, so never at all heights. For example, choosing $\beta=1/(k_BT)$ makes it true at $z=0$ only.

### Task 3

**a)** $S=k_B\ln\Omega=k_B\ln C+2k_B\sqrt{U/\varepsilon}$. The slope is

$$\frac1T=\frac{dS}{dU}=\frac{k_B}{\sqrt{\varepsilon U}},\qquad\text{so}\qquad T=\frac{\sqrt{\varepsilon U}}{k_B}.$$

**b)** Since $\Delta E\ll U$, the slope is practically constant over the step:

$$\Delta S=S(U-\Delta E)-S(U)\approx-S'(U)\,\Delta E=-\frac{k_B\,\Delta E}{\sqrt{\varepsilon U}}.$$

The entropy therefore falls by $k_B\Delta E/\sqrt{\varepsilon U}$. From $\Delta S=k_B\ln(\Omega_2/\Omega_1)$ and the counting rule $P_2/P_1=\Omega_2/\Omega_1$:

$$\frac{P_2}{P_1}=e^{\Delta S/k_B}=e^{-\Delta E/\sqrt{\varepsilon U}}.$$

With $\sqrt{\varepsilon U}=k_BT$ from a), this is $e^{-\Delta E/(k_BT)}$.

**c)** The given share means $\Delta E/\sqrt{\varepsilon U}=-\ln0.23=1.47$.

- **Energy $2U$:** The exponent is $1.47/\sqrt2=1.04$, so the share left is $e^{-1.04}=0.35$.
- **Two reservoirs, each with $U$:** Both have the same slope. With $\Delta E_1+\Delta E_2=\Delta E$,

$$\Delta S=-\frac{k_B(\Delta E_1+\Delta E_2)}{\sqrt{\varepsilon U}}=-\frac{k_B\,\Delta E}{\sqrt{\varepsilon U}}.$$

  The share left is again $0.23$, however the energy is split.

The claim is false. With energy $2U$ there is more entropy, yet a smaller share is lost (65 % instead of 77 %). With two reservoirs the entropy doubles, yet the share is unchanged.

The share left is $e^{\Delta S/k_B}$. It depends on the **change** of entropy, $\Delta S=-\Delta E/T$, and not on how much entropy there is. A cold reservoir has a steeper $S(U)$ curve. The same energy costs it more entropy, so it loses a larger share.

### What I needed beyond the path's explicit models

- In 1a, the sign of the potential energy for an upward force (school physics).
- In 3b, the linear approximation with the derivative (school mathematics). The approximation $\sqrt{1-x}\approx1-x/2$ works equally well, and both should be accepted.

## Gaps

**There is no blocking gap.** The whole closing task can be solved with the path and school knowledge.

Minor gaps:

- **G1, goal 3 (affects 3a, 3b):** The path states "slope $=1/T$" but never applies it to a given $S(U)$ or $\Omega(U)$. The learner meets this direction for the first time in the closing task. The tools are all there, so it is not blocking. A short example with a different function would close it. For $\Omega=C\,U^a$, the slope is $k_Ba/U$, so $k_BT=U/a$, and a small $\Delta E$ costs $\Delta S=-k_Ba\,\Delta E/U$.
- **G2, goals 1 and 2 (affects 1a, 1c):** Using the factor, the energy difference is always $mgz$ and always rises upwards. The position-dependent force in goal 2 serves only to show that $\beta$ is general. One sentence in goal 1 would help without giving away task 1: "Wirkt statt des Gewichts eine andere Kraft, steht im Exponenten der Unterschied der zugehörigen Lageenergie."
- **G3, goal 1, last paragraph:** "Bei gleicher Temperatur" uses the link between $\beta$ and temperature before goal 2 establishes it. "Am selben Speicher" would be exact at that point.
- **G4, wording of task 2:** "Der obere ist um den Faktor $w$ seltener", with $w<1$, can be read as the inverse. The formula $n(z)=n(0)\,w$ resolves it, but "Der obere ist $w$-mal so häufig wie der untere" would avoid the stumble.

I noticed one further point and do not count it as a gap. Task 3c asks the learner to separate the amount of entropy from its slope, and to combine two reservoirs. Neither is modelled, but both follow from goal 3 (additivity, and "entropy cost per joule"), so this is fair transfer.

## Call 2 · part A, the answer of call 1 and part B

# Step 2: Review of block 3, “Woher die Temperatur kommt”

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|:--|:--|:--|:--|
| 1a, law | $\Delta E=-Fz$, pairs of equal velocity, $N=N(0)e^{\beta Fz}$ | same | agree |
| 1a, data | ratios 1.96, 2.06, 1.98 | all near 2 | agree |
| 1b, $\beta$ | $2.46\cdot10^{20}$ J⁻¹ | $2.46\cdot10^{20}$ J⁻¹ | agree |
| 1b, $k_B$ | $1.39\cdot10^{-23}$ J/K | $1.39\cdot10^{-23}$ J/K | agree |
| 1c | energy decides, lower energy is at the top | same | agree |
| 2a, rule 1 | $-\beta k_BT\,mg\,n$ | same | agree |
| 2a, rule 2 | $-\beta k_BT\,mg\,n/(1+\beta mgz)$ | same | agree |
| 2b | $p'=-mg\,n$ from a thin layer | same | agree |
| 2c, rule 1 | $\beta=1/(k_BT)$ | same | agree |
| 2c, rule 2 | $\beta k_BT=1+\beta mgz$ fails because of $z$ | same | agree |
| 3a | $T=\sqrt{U\varepsilon}/k_B$ | same | agree |
| 3b, $\Delta S$ | $-k_B\Delta E/\sqrt{U\varepsilon}$ | same | agree |
| 3b, ratio | $e^{-\Delta E/\sqrt{U\varepsilon}}=e^{-\Delta E/(k_BT)}$ | same | agree |
| 3c, energy $2U$ | 0.35 | $0.23^{1/\sqrt2}=0.35$ | agree |
| 3c, two reservoirs | 0.23 | 0.23 | agree |
| 3c, claim | false | false | agree |
| 3c, reason | $\Delta S=-\Delta E/T$, larger when cold | same | agree |

I also recomputed the range of $k_B$ from single count ratios. It runs from $1.33$ to $1.43\cdot10^{-23}$ J/K, inside the allowed 1.3 to 1.5. The points add up to 12.

## 2. Grade of my own solution

| Step | Points | Comment |
|:--|--:|:--|
| `paired-states` | 2.25 / 2.25 | |
| `measured-beta` | 0.75 / 0.75 | |
| `boltzmann-constant` | 0.5 / 0.5 | |
| `energy-decides` | 0.25 / 0.25 | |
| `column-slopes` | 0.5 / 0.5 | |
| `column-balance` | 0.5 / 0.5 | |
| `slope-comparison` | 2.25 / 2.25 | |
| `reservoir-temperature` | 0.25 / 0.25 | |
| `factor-from-entropy` | 2.25 / 2.25 | |
| `second-fraction` | 0.25 / 0.25 | |
| `hot-loses-less` | 2.25 / 2.25 | see below |
| **Total** | **12 / 12** | passes |

A strict grader could give 11. For the case $2U$ I wrote the exponent $1.47/\sqrt2$ but never wrote that this reservoir is hotter, which the criterion names as the “warum”.

## 3. Fair grading

### (a) Other correct methods

| Method | Gets the points? |
|:--|:--|
| 1a counted from the top layer with depth | yes, stated in the scoring |
| 1b fit of $\ln N$ against $z$ | yes ($\beta\approx2.47\cdot10^{20}$) |
| 1b $k_B=Fh/(T\ln 2)$ without naming $\beta$ | should, by equivalence |
| 2c comparing $n'/n$, or testing rule 2 at two heights | yes |
| 2c solving $n'=-mg\,n/(k_BT)$ and noting that rule 2 is not exponential | uncertain (note below) |
| 3b difference of two values of $S$, then linearised | yes |
| 3b direct ratio of $\Omega$ without entropy | no, and the task says so |
| 3c two reservoirs with an equal split and no approximation | yes, stated in the scoring |
| 3c fractions from the formula of b), no mention of temperature | uncertain (blocking, below) |

### (b) Small slips

| Slip | Cost |
|:--|:--|
| µm converted wrongly in 1b | at most 0.5 in `measured-beta`; $k_B$ keeps full points |
| Factor 2 in the derivative in 3a | 0.25; 3b and 3c follow through |
| Factor lost in a slope in 2a, rule 2 still depends on height | 0.25; 2c keeps full points |
| Energy correct in 1a, sign lost in the exponent | 0.5 or 2.25, depending on the reading |
| $0.23^{\sqrt2}$ instead of $0.23^{1/\sqrt2}$ | 0.25, or 1.25 if the case then counts as wrongly judged |

### (c) Omission probes

| Best script that lacks only the performance | Points from its steps | Total | Declared ceiling | Passes? |
|:--|:--|--:|--:|:--|
| `density-with-height`: gets $N(z)$ from a force balance, no pairs of equal velocity; does the rest of 1 correctly | PS 0, MB 0.75, ED 0.25 | 9.75 | 9.75 | no |
| `two-slopes`: both slopes and the balance, but rule 1 and $\beta$ taken from memory | BK 0.5, CS 0.5, CB 0.5, SC 0 | 9.75 | 9.75 | no |
| `entropy-and-options`, variant A: only “$\Delta E/T$”, or the factor merely quoted | RT 0.25, FE 0 | 9.75 | 9.75 | no |
| `entropy-and-options`, **variant B**: $\Delta S$ left as a difference of roots, $P_2/P_1=e^{2\sqrt{(U-\Delta E)/\varepsilon}-2\sqrt{U/\varepsilon}}$, no Boltzmann factor | RT 0.25, FE 1.25 | **11.0** | 9.75 | **yes** |
| `cold-loses-more`: both fractions, no reason with the change of entropy | SF 0.25, HL 0 | 9.75 | 9.75 | no |

Variant B can still earn all of 3c. It takes $\Delta S=-\Delta E/T$ from goal 3 and uses $T$ from a).

**Further parts a passing script can miss:**
- Either case of 3c: without the case $2U$ it gets 10.75, without the two reservoirs 11.
- All of 1b together with the data test: 10.75.
- The data test, $\beta$, $k_B$, 1c and the layer balance in 2b, all at once: exactly 10. For 2c it quotes $p'=-mg\,n$.

## 4. Gaps

- **G1** (slope $1/T$ is never applied to a given $\Omega(U)$): stands, minor. The model solution of 3a needs only this relation and a school derivative.
- **G2** (only $mgz$, rising upwards): I do not keep it as a finding. Goal 2 says that the difference of potential energy goes into the factor, and the sign for an upward force is school physics.
- **G3** (“Bei gleicher Temperatur” before goal 2): stands as a note.
- **G4** (“um den Faktor $w$ seltener”): stands.
- **Untaught material:** none. The model solution uses only the path, the prior blocks and school knowledge.
- **Demands beyond the task:** one. `hot-loses-less` wants a temperature reason for each case. The task asks for the two fractions and then for one explanation with the change of entropy.

## 5. Cards

- **Card 1** ($\beta=1/(k_BT)$, belongs to the reservoir): correct and fits the prior block and goal 2.
- **Card 2** ($\Delta S=-\Delta E/T$ and the remaining share): correct. $\Omega_1$ and $\Omega_2$ are used as in goal 3, and the statement about colder reservoirs matches the lesson.

## Findings

- **blocking** · Scoring `factor-from-entropy` and indispensable performance `entropy-and-options` · “Bleibt die Änderung der Entropie als Unterschied zweier Wurzeln stehen, so dass auch dieser Vergleich fehlt, kostet beides zusammen $1$.” A script that never reaches a Boltzmann factor scores 11 of 12, against a declared ceiling of 9.75. It also stays unclear what “beides” costs if the script additionally stops at $\Omega_2/\Omega_1$. To hold the ceiling, such a script must get 0 in this step, because even 0.25 would give 10. · Reason for the label: the task does not prove the ability.
- **blocking** · Scoring `hot-loses-less` · “Beurteilt ist ein Fall, wenn dasteht, ob ein größerer, ein gleicher oder ein kleinerer Bruchteil als $0{,}23$ übrig bleibt und warum: Der Speicher mit doppelter Energie ist heißer, zwei verbundene Speicher haben zusammen dieselbe Temperatur wie einer.” Take a script that gets 0.35 and 0.23 from the formula of b), calls the claim false and explains with $\Delta E/T$ why cold loses more, but never says “hotter” or “same temperature”. A literal grader counts both cases as unjudged and gives 0 (total 9.75). A grader who accepts the calculation as the reason gives 2.25 (total 12). One remedy is to count a correct fraction compared with 0.23, together with the general reason, as a judged case. · Reason for the label: two careful graders reach different results, across the pass mark, over wording the task does not ask for.
- **listed** · Scoring `paired-states` · “Keine Punkte gibt es auch, wenn das Gesetz der Luftsäule übernommen ist, nach dem die Zahl mit der Höhe abnimmt.” It does not say what a mere sign slip in the exponent costs when the decreasing energy is correctly stated, although the task promises at most 0.5 for a sign error. · Reason for the label: a careful grader can tell “übernommen” from a slip by the energy line, and a careful learner notices the clash with the counts.
- **listed** · Scoring `hot-loses-less` · “Bei doppelter Energie zählt ein Urteil voll, das zum eigenen Bruchteil passt, wenn er aus der eigenen Temperaturformel stammt.” This does not clearly cover an arithmetic slip in the fraction made with a correct temperature formula. · Reason for the label: the general follow-through rule still leads a careful grader to the right result.
- **listed** · Closing task 2 · “Der obere ist um den Faktor $w$ seltener.” With $w<1$, this can be read as the inverse ratio; “Der obere ist $w$-mal so häufig wie der untere” would be exact. · Reason for the label: the formula $n(z)=n(0)\,w$ in the same task settles the meaning.
- **note** · Goal 1, last paragraph · “Bei gleicher Temperatur hat eine Säule aus schwereren Teilchen eine kleinere Halbwertshöhe.” The link between equal temperature and equal $\beta$ is only derived in goal 2. · Reason for the label: the statement is true and nothing in the task depends on its position.
- **note** · Goal 3 · “Bei festem Volumen und fester Teilchenzahl steigt diese Kurve mit der Steigung $1/T$.” The path never uses this to find $T$ from a given $\Omega(U)$, as 3a asks. A short example with another function would help. · Reason for the label: all the tools are available.
- **note** · Scoring `slope-comparison` · “wenn sie verworfen wird, ohne dass die Höhe als Grund vorkommt”. A learner who solves $n'=-mg\,n/(k_BT)$ and rejects rule 2 as not exponential has a correct argument that a grader might not accept. · Reason for the label: the task explicitly asks to show it “mit a) und b)”.
- **note** · Scoring as a whole, catalog description · “Aus einer gezählten Verteilung die Boltzmann-Konstante bestimmen”. A script can pass with exactly 10 points without determining $k_B$ at all. · Reason for the label: this is not one of the declared indispensable performances.

Verdict: not confirmed

## One question on the corrections

# Does the earlier verdict have to change?

**Yes.** Both blocking findings are removed, and I find no new one.

## 1. The blocking findings

**Difference of two roots (`factor-from-entropy`): removed.**
- The script computes ΔS only as a difference of roots and reaches no Boltzmann factor. Everything else is correct.
- Points in step order: 2.25 + 0.75 + 0.5 + 0.25 + 0.5 + 0.5 + 2.25 + 0.25 + **0** + 0.25 + 2.25 = **9.75**. It fails, matching the declared ceiling.
- A bare −ΔE/T no longer rescues it.
- The unclear "beides" is gone.

**Temperature wording in 3c (`hot-loses-less`): removed.**
- The script gets 0.35 and 0.23 from the formula of b), rejects the claim and explains with ΔE/T, but never says "hotter" or "same temperature".
- "Dafür genügt die Rechnung, aus der dieser Bruchteil stammt" makes both cases judged. The step earns 2.25, the total is **12**.

## 2. The changed passages

**Ceilings.** All four hold:

| Performance | Points left in its steps | Ceiling |
|:--|:--|--:|
| `density-with-height` | 0.75 + 0.25 | 9.75 |
| `two-slopes` | 0.5 + 0.5 + 0.5 | 9.75 |
| `entropy-and-options` | 0.25 | 9.75 |
| `cold-loses-more` | 0.25 | 9.75 |

- **"Calculation is enough".** This opens no way past `cold-loses-more`, because the reason with the change of entropy is still required.
- **Difference of roots.** The new zero demands nothing unasked. Task 3b says ΔE ≪ U and asks for the Boltzmann factor, and goal 3 teaches that the slope stays practically the same.
- **Exponential route in 2c.** It is correct physics. It still compares the balance of forces with both rules, and uses only school mathematics. A script that skips the slope for Rule 2 still loses that 0.25 in `column-slopes`.
- **Sign slip in 1a.** With the rest correct, a mere slip gives 11.5. A stated conclusion that the droplets become rarer upward gives 9.75. One clause is loosely worded (see Findings).
- **Lesson and prior texts.** The new sentences are correct. "Höchstens die Hälfte" is right: removing a portion lowers the number of ways exactly when m ≤ N/2. The new sentence in goal 3 supports 3a.
- **Languages.** German and English have the same meaning in all changed passages.

## 3. The rest of the earlier answer

I see no reason to doubt it where the text is unchanged. I rechecked these:
- β = 2.46·10²⁰ J⁻¹
- k_B = 1.39·10⁻²³ J/K, with 1.33 to 1.43 from single ratios
- 0.23^(1/√2) = 0.35
- the further totals of 10.75, 11 and 10 for scripts with omissions

The correction also settles the earlier listed points and notes on the sign slip, the follow-through, "um den Faktor w seltener", "Bei gleicher Temperatur", the use of the slope 1/T and the exponential argument. The extra demand for a temperature reason is gone. The note on k_B still stands.

## Findings

- **listed** · Scoring `paired-states` · "Wer daraus schließt oder in c) zustimmt, dass die Tröpfchen nach oben seltener werden, erhält dagegen keine Punkte." The claim in c) says that by the Boltzmann factor there *would have to be* fewer droplets at the top, and that the observation is the reverse. Agreeing with it is therefore not literally agreeing that they "become" rarer. The English has the same looseness. · Reason for the label: the only sensible target of "in c) zustimmt" is agreement with that claim, so a careful grader applies it that way.
- **note** · Scoring `paired-states` · "Fehlt dieser Schluss, kostet das $0{,}5$." It now follows the sentence on calculating with the depth, away from the conclusion it refers to. · Reason for the label: only one "Schluss" is described, so the reference is still clear.
- **note** · Catalog description · "Aus einer gezählten Verteilung die Boltzmann-Konstante bestimmen". A script can still pass without determining k_B. · Reason for the label: this is not a declared indispensable performance.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions: block 3

I found no divergence that changes what a learner or grader would understand, and the same script gets the same points in both editions. I have three style notes. I compared the pictures only through their titles and descriptions, since I did not see the images.

## Checks

### Goal texts, pictures, prior knowledge

| Place | What I compared | Result |
|---|---|---|
| Header, big question | Course, block and part titles, the question on $k_BT$ | same meaning |
| Goal 1: title, can-statement, opening | Number density, uniform temperature, $w(E)$ belongs to the reservoir | same |
| Goal 1: setup and comparison | Two boxes, intervals, the state-counting assumption, pairs of equal velocity, probabilities, mean numbers, $n(z)$, $h_{1/2}$, $\beta$ | same, including the assumption marked "We assume" |
| Goal 1: example | All quantities, units, decimal separators, "Suppose" | same |
| Goal 1: what stays the same, last paragraph | Velocity distribution, slowing and selection, real atmosphere, double mass | same |
| Goal 2: title, can-statement, both calculations | $p=nk_BT$, origin of the gas law, thin layer, direction of the forces, limit | same |
| Goal 2: comparison, check, generalisation | $\beta k_BT=1$, the caveat on the assumed value, position-dependent force, atom, molecule, light wave | same |
| Goal 3: title, can-statement, two routes | "Wege" as *routes*, "Möglichkeiten" as *ways*, two borrowed relations | same, and the two meanings stay distinct |
| Goal 3: entropy, derivation, example, meaning of $T$ | $S=k_B\ln\Omega$, the $3\cdot4$ example, slope $1/T$, sign of $\Delta S$, half and quarter | same |
| "Builds directly on" (3 places) | Referenced goal and its origin | same |
| Goal images (3) | Titles, particle counts 8 and 2, 5.7 km, force balance, factor of two in entropy | same |
| Prior knowledge (5 goals) | Titles, identifiers, rule of the knowledge context | same; "Portion" is *portion* |

### Numbers, recomputed

| Place | Recomputation | German and English |
|---|---|---|
| Goal 1 example | $mgh_{1/2}=2.600\cdot10^{-21}$ J; $\beta=2.67\cdot10^{20}$ J⁻¹; $1/\beta=3.75\cdot10^{-21}$ J | both correct |
| Goal 2 check | $k_B\cdot273$ K $=3.77\cdot10^{-21}$ J | both correct |
| Goal 3 example | $\Delta S=9.57\cdot10^{-24}$ J/K; $\Delta S/k_B=0.693$ | both correct |
| Task 1 table | Heights 0, 30, 60, 90 µm; counts 25, 49, 101, 200; ratios 1.96, 2.06, 1.98 | identical |
| Solution 1b | $\beta=2.46\cdot10^{20}$ J⁻¹; $k_B=1.39\cdot10^{-23}$ J/K | both correct |
| `boltzmann-constant` range | Single steps give $1.33$ to $1.43\cdot10^{-23}$ J/K, inside 1.3 to 1.5 | identical |
| Solution 3a, 3c | $S'(U)=k_B/\sqrt{U\varepsilon}$; $0.23^{1/\sqrt2}=0.354$ | both correct |

### Closing task and model solution

| Place | What I compared | Result |
|---|---|---|
| Task 1, stem and a) to c) | Setup, force and its direction, cover glass, required method, ban on the tabulated $k_B$, quoted claim | same |
| Task 2, stem and a) to c) | Both rules, $\beta$ positive and open, ban on prior knowledge of the factor, derivative hint, "wrong for every value" | same |
| Task 3, a) to c) | $\Omega(U)$, $\Delta E\ll U$, required route through entropy, the claim, both cases, permission to add entropies | same |
| Closing instructions | Shown work, equivalent methods, rounding, 0.5-point slip rule, follow-on errors, calculator, no time limit | same |
| Catalog description | Three performances, pass mark | same (note below) |
| Grading principle | All sentences, including precedence over partial credit and misconceptions | same |
| Solutions 1a to 3c | Every formula, sign and justification | same |
| Headings | "Closing task · Closing task" looks like a heading template; the German file has "Closing task · Abschlussaufgabe" | not a text divergence |

### Scoring, performances, cards

| Step | Points (both) | Partial credit and exclusions compared | Result |
|---|---|---|---|
| `paired-states` | 2.25 | Two 0.5 deductions, depth variant, three no-points conditions | same |
| `measured-beta` | 0.75 | 0.25 + 0.5, single ratio, sign error in a), tabulated $k_B$ | same |
| `boltzmann-constant` | 0.5 | Range, own $\beta$, tabulated $k_B$ | same |
| `energy-decides` | 0.25 | Required reason | same |
| `column-slopes` | 0.5 | 0.25 + 0.25, forms with $n(0)$ | same |
| `column-balance` | 0.5 | 0.25 + 0.25 | same |
| `slope-comparison` | 2.25 | Equivalent reasons, own slip, three exclusions, non-substitutes | same |
| `reservoir-temperature` | 0.25 | Required source of $T$ | same |
| `factor-from-entropy` | 2.25 | Three routes, two 0.25 deductions, all exclusions | same |
| `second-fraction` | 0.25 | Own temperature formula | same |
| `hot-loses-less` | 2.25 | Judging a case, deduction of 1, exclusions, own fraction, approximation | same |
| Total | 12, pass 10 | The sum of the steps is 12 | same |
| Indispensable performances (4) | Steps, goals, partial points 1, 1.5, 0.25, 0.25, ceilings 9.75 | Arithmetic consistent | same |
| Cards (2) | Fronts and backs | Formulas and conclusions | same |

## Divergences

- **note** · Part B, catalog description · „den Boltzmann-Faktor aus der Entropie eines Speichers gewinnen, dessen Möglichkeiten du kennst“ · "obtain the Boltzmann factor from the entropy of a reservoir whose ways you know" · "Whose ways you know" can be read as "whose habits you know". Propose: "…of a reservoir for which you know the number of ways."
- **note** · Closing task 3 c), first case · „Derselbe Speicher hat vor dem Abgeben die Energie $2U$ statt $U$.“ · "Before the release, the same reservoir has the energy $2U$ instead of $U$." · "Release" is a new noun beside "gives off" used everywhere else. Propose: "Before giving off the energy, the same reservoir has the energy $2U$ instead of $U$."
- **note** · Goal 1, after the equation for $n(z)$, and "In contact with the same heat reservoir…" · „der Halbwertshöhe“ · "the half-height" · "Half-height" can sound like "half of the height", especially next to "half the height is enough". It is defined where it first appears, so nobody should be misled. Optionally use "halving height" in both places, and in any other block that uses the term.

English edition: equivalent
