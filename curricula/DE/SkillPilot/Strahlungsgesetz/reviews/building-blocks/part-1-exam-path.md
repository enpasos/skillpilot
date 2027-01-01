# Reading of the path · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`ac6db76c-2192-58c5-ba0b-fef096e0cb8a`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:cefd364a674019a91147cf08ab74f8abc2dbff68219b102423f405008eaf085f` |
| priorKnowledgeSha256 | `sha256:1f01474a78d09f7bd8e079990701c792a60a9c4fa3e40a80c4e1c149372ded31` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block and its prior knowledge, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of block 5, "Teil I verbinden"

**Verdict:** I found no blocking gap and no physics or arithmetic error in the three goal texts. The closing task can be solved completely with what the learner has. There are a few minor points.

## 1. The path

### Goal 1: Build the speed distribution from geometry and the Boltzmann factor

- **Teaches:** speed as the magnitude of the velocity, counting states as a spherical shell in velocity space, and $p(v)=Cv^2e^{-mv^2/(2k_BT)}$.
- **Carried by:**
  - A counterexample: a particle flying straight up has $v_x=0$ but is not at rest.
  - A reason: equal volumes of velocity space hold equally many states, and a thin shell has nearly one energy.
  - A numerical comparison of three bands.
  - The goal image of shell, parabola, exponential and product.
- **Afterwards the learner can:** explain both factors, compare how often two narrow speed bands occur, and say why the curve starts at zero, has a peak and falls.
- **Example to method:** The derivation is general and the numbers illustrate it. The one weak spot is that the product "number of states × Boltzmann factor" is never written as a formula (gap 1).
- **Numbers:**
  - $m/(2k_BT)=4.6\cdot10^{-26}/(8.28\cdot10^{-21})=5.56\cdot10^{-6}\,\mathrm{s^2/m^2}$ ✓
  - 200 → 400 m/s: $e^{-0.667}=0.513$, times 4 gives 2.05 ✓
  - 400 → 800 m/s: $e^{-2.67}=0.069$, times 4 gives 0.28 ✓
  - The middle band is the fullest of the three ✓

### Goal 2: Derive the most probable speed

- **Teaches:** differentiating $p(v)$, $v_{\rm p}=\sqrt{2k_BT/m}$, reading a peak backwards to $T$ or $m$, and that mode, mean and root mean square differ.
- **Carried by:** the full derivative with a sign check, the balance "gain in states against loss from the Boltzmann factor", a numerical value, and the goal image with a horizontal tangent.
- **Afterwards the learner can:** find the peak of this and of similar curves, and infer $T$ or a mass ratio from it.
- **Example to method:** Explicit ("ableiten, null setzen, den Vorzeichenwechsel prüfen").
- **Numbers:**
  - $p'(v)$ ✓, with a minimum at 0 and a maximum at $\alpha v^2=1$ ✓
  - $v_{\rm p}=\sqrt{1.8\cdot10^5}=424\,\mathrm{m/s}$ ✓
  - Twice the peak speed (849 m/s) at the same $T$ means a quarter of the mass ✓
  - A count growing like $v$ puts the peak at $\sqrt{k_BT/m}$, further left, as claimed ✓

### Goal 3: Get the distribution at another temperature by scaling

- **Teaches:** if $T\to a^2T$, then $v\to av$ and the height is divided by $a$. It also teaches that shares below correspondingly scaled speeds stay the same.
- **Carried by:** the case $a=2$ (exponent unchanged, common factor, area fixed at 1), the 43 % statement, an argon example, the contrast with the $v_x$ bell curve, and the goal image of two curves.
- **Afterwards the learner can:** predict peak position, width, height and shares without recalculating.
- **Example to method:** Explicit. "Allgemein" gives the formula and names the principle: change two quantities together so that the decisive combination stays the same. The closing task needs exactly this sentence.
- **Numbers:**
  - 424 → 849 m/s, exactly double when unrounded ✓
  - Share below $v_{\rm p}$: ${\rm erf}(1)-\tfrac{2}{\sqrt\pi}e^{-1}=0.428$, so 43 % ✓
  - $p_{a^2T}(av)=p_T(v)/a$: the prefactor gives $a^{-3}$ and $v^2$ gives $a^2$ ✓
  - Argon: $v_{\rm p}(300\,\mathrm K)=353\,\mathrm{m/s}$ ✓ (I used $m=6.63\cdot10^{-26}$ kg). $530/353=1.50$, $T\approx675$ K, height 2/3 ✓

### Order and terms

The order 1 → 2 → 3 helps: first the shape, then its most prominent point, then how the whole curve moves. Goal 1 answers the block's big question directly. I found no term used before it is explained: "Tempo" is defined on first use, and "Wahrscheinlichkeitsdichte" comes from prior knowledge.

### Closing task against the path

| Item | Closest model | What is new |
|---|---|---|
| 1a | Goal 1, states in a shell × Boltzmann factor; height formula (prior) | Counting in real space instead of velocity space; layers of a cone give $z^2$; energy is linear in $z$ |
| 1b | Goal 2, finding the peak | $e^{-z/z_0}$ instead of $e^{-\alpha v^2}$, so the peak is at $2z_0$ |
| 1c | Goal 1, "why hardly any particle is at rest" | Density per volume against number per layer, in real space |
| 1d | Goal 3, scaling | $z\propto T$, not $\sqrt T$; the learner must find the combination $Fz/(k_BT)$ |
| 1e | Goal 3, the 43 % statement | Little beyond transfer to $z$ |
| 1f, tube | Height formula (prior) | Constant cross-section, so no geometric factor |
| 1f, $v^2$ and speed factor | Goals 1 and 3 | Separating position space from velocity space; setting $\sqrt2$ against 2 |
| 2 | Goal 1, comparing bands | Layers in height; linear exponent |
| 3a | CO levels (prior) | Ratio of particle numbers, with 500 states per state |
| 3b | Entropy derivation (prior, closing task only) | Applied to a step, then combined with the state count |
| 3c | Solving for $T$ in the first Boltzmann-factor goal (prior) | The factor 500 enters the logarithm |
| 4, gas | Goal 2, mode against mean; equipartition table (prior, closing task only) | Testing a false claim quantitatively |
| 4, surface | Equipartition table (prior, closing task only) | Combining two translations with one oscillator |

## 2. My own solution

### 1a) Height distribution

Take a thin layer between $z$ and $z+\Delta z$. With half opening angle $\theta$, its radius is $z\tan\theta$, so its volume is about $\pi\tan^2\theta\,z^2\,\Delta z$.

- Equal volumes of space, with the same velocity pieces, hold equally many states. So the number of states in the layer grows like $z^2$.
- Each state has the Boltzmann factor $e^{-(Fz+E_{\rm kin})/(k_BT)}$. The velocity part is the same at every height and cancels in comparisons.

The share in the layer is therefore proportional to $z^2\Delta z\,e^{-Fz/(k_BT)}$. Dividing by $\Delta z$ gives

$$p(z)=C\,z^2e^{-Fz/(k_BT)},\qquad z\ge0$$

$z^2$ comes from the geometry of the cone and the exponential from the reservoir. $C$ makes the total area equal to 1.

### 1b) Most probable height

Set $z_0=k_BT/F$. Then

$$p'(z)=C\,z\,e^{-z/z_0}\left(2-\frac{z}{z_0}\right)$$

At $z=0$ there is a minimum ($p=0$). At $z=2z_0$ the sign changes from plus to minus, so this is the maximum:

$$z_{\rm p}=\frac{2k_BT}{F}=\frac{2\cdot1.38\cdot10^{-27}\,\mathrm J}{1.4\cdot10^{-24}\,\mathrm N}=1.97\,\mathrm{mm}\approx2.0\,\mathrm{mm}$$

### 1c) Why not zero

The number of atoms per volume is largest at the apex. But $p(z)$ counts the atoms in a layer, which is density times layer volume. The layer volume goes to zero at the apex and at first grows faster ($z^2$) than the density falls. Higher up, the exponential wins.

### 1d) Heating

$z_{\rm p}\propto T$, so $T'=2.0\cdot10^{-4}$ K.

Compare at $2z$ and $2T$. The exponent is unchanged and $z^2$ is four times as large. The new constant is the same for all $z$. Hence $p_{2T}(2z)=k\,p_T(z)$ with one common factor $k$.

A narrow layer of width $\Delta z$ maps to one of width $2\Delta z$, so every area is multiplied by $2k$. The total area stays 1, so $k=\tfrac12$. **The curve is twice as wide and its maximum is half as large.**

### 1e) Share below

**32 %.** The atoms below $z_{\rm p}$ before heating correspond, strip by strip, to the range below $2z_{\rm p}$ afterwards. Each strip is twice as wide and half as high, so its area is unchanged.

(My own check, using an integral the learner does not have: $1-5e^{-2}=0.323$.)

### 1f) Tube

- The cross-section is constant, so $p(z)=C\,e^{-Fz/(k_BT)}$. The maximum is at the bottom.
- The $v^2$ comes from the volume $4\pi v^2\Delta v$ of a shell in velocity space. The tube limits where atoms are, not which velocities exist, so the factor is unchanged.
- $v_{\rm p}=\sqrt{2k_BT/m}$ has grown by $\sqrt2\approx1.41$, while the most probable height in the funnel grew by 2.
- The reason is that height enters the energy linearly ($Fz$, so $z\propto T$) and speed quadratically ($\tfrac12mv^2$, so $v\propto\sqrt T$).

### 2) Two layers

$$\frac{N(5\,\mathrm{mm})}{N(1\,\mathrm{mm})}=5^2\,e^{-F\cdot4.0\,\mathrm{mm}/(k_BT)}=25\,e^{-4.06}=0.43$$

The layer at **1.0 mm** holds more atoms, by a factor of about **2.3**.

### 3a) Atoms on the surface

$$\frac{N_{\rm surf}}{N_{\rm step}}=500\,e^{-\Delta E/(k_BT)}=500\,e^{-4.83}=500\cdot7.98\cdot10^{-3}=3.99$$

So there are about **3990** (roughly 4000) atoms on the surface.

### 3b) Entropy

The crystal gives up $\Delta E$ as heat at practically constant $T$:

$$\Delta S=-\frac{\Delta E}{T}=-6.7\cdot10^{-23}\,\mathrm{J/K}$$

With $S=k_B\ln\Omega$:

$$\frac{P_{\rm surf}}{P_{\rm step}}=\frac{\Omega_{\rm surf}}{\Omega_{\rm step}}=e^{\Delta S/k_B}=e^{-4.83}=8.0\cdot10^{-3}$$

A single surface state is about 125 times rarer than a step state. There are 500 times as many of them, however, so the surface holds about 4 times as many atoms (80 % of all).

### 3c) Equal numbers

$$500\,e^{-\Delta E/(k_BT)}=1\;\Rightarrow\;T=\frac{\Delta E}{k_B\ln500}=233\,\mathrm K$$

### 4) Mean energies

- The claim gives $\tfrac12mv_{\rm p}^2=k_BT=4.14\cdot10^{-21}$ J.
- Three quadratic contributions give $\tfrac32k_BT=6.21\cdot10^{-21}$ J.
- The claim is wrong by a factor of 1.5. The mean energy is $\tfrac12m\overline{v^2}$, not the energy at the most frequent speed. The distribution has a long tail of fast atoms, which count heavily when squared. So $\sqrt{\overline{v^2}}=\sqrt{3k_BT/m}>v_{\rm p}$.
- Argon on the surface has two translational terms, plus the kinetic and potential terms of the oscillation. That is four contributions, so $\overline E=2k_BT=8.3\cdot10^{-21}$ J.

**Needed beyond the path:** only school geometry (the radius of a cone grows in proportion to the height, and the area of a circle). I would not prefer any other method.

## 3. Gaps

**Blocking:** none.

**Minor:**

1. **Goal 1: the central line of the derivation is missing.**
   - "Teile durch die Breite $\Delta v$ des Bandes" follows a sentence about how densely the arrow tips lie, so it is unclear what is to be divided.
   - The expression "share in the band ∝ $4\pi v^2\,\Delta v\cdot e^{-mv^2/(2k_BT)}$" never appears, and it is not said that $4\pi$ goes into $C$.
   - This matters because the goal is to *derive* the form, and a learner can easily mix up two densities: per volume of velocity space (largest at zero) and per speed interval (zero at zero).
   - Adding that one line would fix it.

2. **Goals 1 to 3: counting states in real space with a varying volume is never shown.**
   - Items 1a, 1c and 2 depend on it.
   - All the ingredients are there: equal boxes count equally (height formula), and number times Boltzmann factor (goal 1). I therefore consider it a fair transfer for a connecting block.
   - The only prompt to count afresh ("Bei einer anderen Zahl von Richtungen") concerns velocities. If learners stall at 1a, a half-sentence in goal 1 saying that the same recipe applies to any variable, including a position, would help.

**Optional improvements, not gaps:**

- **Goal 2** states without a number that the mean and the root mean square lie above $v_{\rm p}$. The learner could get $\overline{v^2}=3k_BT/m$ from the $v_x$ variance, which is prior knowledge for this goal. That gives 520 m/s against 424 m/s and would make the statement checkable.
- **Goal 3** shows the reasoning for $a=2$ and only states the result for general $a$. The argument carries over unchanged, so I see no real obstacle.

**Not checked:** the linked MIT practice problem. I saw only its description, so I cannot say whether it stays within the course's means, for example without integrals.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, step 2: Block 5, "Teil I verbinden"

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|---|---|---|---|
| 1a | $C\,z^2e^{-Fz/(k_BT)}$; $z^2$ from the cone, exponential from the reservoir | same | agree |
| 1b | $2k_BT/F=1.97$ mm, sign change checked | $2.0$ mm | agree (rounding) |
| 1c | Density is largest at the apex, but the layer volume goes to zero there | little space in the narrow tip | agree |
| 1d | $2.0\cdot10^{-4}$ K; twice as wide, maximum halved | same | agree |
| 1e | 32 %, strips twice as wide and half as high | same | agree |
| 1f | $C\,e^{-Fz/(k_BT)}$; $v^2$ unchanged; factor $\sqrt2$, because energy goes as $v^2$ but as $z$ | same | agree |
| 2 | $25\,e^{-4.06}=0.43$; lower layer, factor 2.3 | same | agree |
| 3a | 3990 | about 4000 | agree (rounding) |
| 3b | $6.7\cdot10^{-23}$ J/K; $8.0\cdot10^{-3}$ per state; 500 states outweigh it | same | agree |
| 3c | 233 K | 233 K | agree |
| 4, gas | $k_BT$ against $\tfrac32k_BT$; fast tail counts heavily in $v^2$ | same | agree |
| 4, surface | $2k_BT=8.3\cdot10^{-21}$ J | same | agree |

I recomputed the numbers in the model solution and found no error.

## 2. Grade for my own solution

| Step | Points | Evidence |
|---|---|---|
| `funnel-geometry` | 3.25 / 3.25 | radius $z\tan\theta$, volume of the layer proportional to $z^2\Delta z$ |
| `funnel-weight` | 0.5 / 0.5 | correct distribution |
| `height-peak` | 3.25 / 3.25 | derivative, zero, sign change, value |
| `empty-tip` | 0.5 / 0.5 | layer volume vanishes at the apex |
| `scaled-peak` | 3.25 / 3.25 | unchanged exponent at $2z$ and $2T$, $z^2$ four times as large, width, height from the area |
| `scaled-share` | 0.75 / 0.75 | temperature and 32 % with reason |
| `funnel-or-tube` | 0.75 / 0.75 | all three parts |
| `speed-factor` | 0.25 / 0.25 | $\sqrt2$ with reason |
| `two-layers` | 1 / 1 | both factors and result |
| `step-or-surface` | 1.5 / 1.5 | all three parts |
| `crystal-entropy` | 1.75 / 1.75 | all three parts |
| `balance-temperature` | 1 / 1 | equation and value |
| `mean-energy` | 1.75 / 1.75 | $\tfrac32k_BT$, comparison, tail argument |
| `surface-energy` | 0.5 / 0.5 | four contributions |
| **Total** | **20 / 20** | passed |

## 3. Fair grading

### (a) Other correct methods

All of these get their points:

| Method | Why it is credited |
|---|---|
| Layer volume from the cone volume, which grows as $z^3$ | named in `funnel-geometry` |
| Density $n(z)$ from the height formula times layer volume | same factors, covered by equivalent methods |
| Maximum of $\ln p$ | named in `height-peak` |
| Maximum of $\sqrt p=z\,e^{-\alpha z/2}$ | equivalent method |
| Scaling with $u=Fz/(k_BT)$, or writing $p_{2T}(z)\propto p_T(z/2)$ | shows the unchanged Boltzmann factor |
| Two computed values in item 2 | named in `two-layers` |
| $g_2/g_1$ times the Boltzmann factor in 3a | the level formula from prior knowledge |
| $\overline{v^2}=3k_BT/m$ from the three variances in item 4 | three quadratic contributions |
| Two translations plus the oscillator's $k_BT$ from the table | four contributions |

### (b) Small slips

- **Number or unit slip in $z_{\rm p}$:** at most 0.5, and later steps keep their points.
- **Sign slip in the derivative:** at most 0.5. A missing product rule is correctly excluded from this.
- **Slip in $e^{-4.83}$ in 3a:** at most 0.5.
- **Wrong exponent such as $e^{-Fz/(2k_BT)}$:** this is not a slip. It loses `funnel-weight`, `height-peak`, `scaled-peak` and more, as the criteria intend.
- **A mere writing slip in the exponent**, such as a dropped $k_B$: see the second finding.

### (c) Omission probes

| Lacking performance | Best script | Steps lost or partly kept | Total | Declared ceiling |
|---|---|---|---|---|
| Geometry times Boltzmann factor | writes $C\,z^2e^{-Fz/(k_BT)}$ by analogy with $v^2$, gives no cone reason; says "little space in the tip"; everything else right | `funnel-geometry` 0; keeps `funnel-weight` 0.5, `two-layers` 1, `funnel-or-tube` 0.75 | **16.75** | 16.75 |
| Deriving the peak | writes $z_{\rm p}=2k_BT/F$ by analogy, no derivative | `height-peak` 0; keeps `empty-tip` 0.5 | **16.75** | 16.75 |
| Scaling | derives the peak, gets $2\cdot10^{-4}$ K from $z_{\rm p}\propto T$, only asserts "twice as wide, half as high" | `scaled-peak` 0; keeps `scaled-share` 0.75, `speed-factor` 0.25 | **16.75** | 16.75 |

All three stay below the pass mark of 17, and the declared partial points (2.25, 0.5, 1) are right.

A variant of the first script with $z$ instead of $z^2$ also reaches at most 16.75. A script with no power of $z$ at all loses `height-peak` too.

**Further parts a passing script can miss:**

| Missing | Points lost | Total |
|---|---|---|
| all of item 4 | 2.25 | 17.75 |
| `crystal-entropy` and `balance-temperature` | 2.75 | 17.25 |
| `step-or-surface`, `balance-temperature`, `surface-energy` | 3.0 | 17.0 |
| `crystal-entropy`, `funnel-or-tube`, `empty-tip` | 3.0 | 17.0 |
| `two-layers`, `funnel-or-tube`, `speed-factor`, `scaled-share` | 2.75 | 17.25 |

## 4. Gaps

**My two minor gaps from step 1 stand, neither as blocking.**

- **The unwritten product in goal 1** stays as a listed finding.
- **Counting in position space** is now a note. The model solution's key sentence, "Gleich große Raumstücke bieten einem Atom gleich viele Zustände", rests on the height-formula goal, which the learner has. The new step is the transfer that this block is meant to test.

My two optional suggestions (numbers for mean and root mean square speed, the general-$a$ argument) are not findings.

**Nothing untaught is used.** The cone geometry and the derivative of a logarithm are school mathematics. Entropy and equipartition are declared prior knowledge for the closing task.

**Nothing is demanded beyond the task.** The check of the maximum (0.5) belongs to the derivation as goal 2 teaches it: "ableiten, null setzen, den Vorzeichenwechsel prüfen". The reason for the tube result is covered by the instruction to write down reasons.

I did not check the linked MIT practice problem, since I saw only its description.

## 5. Cards

Both cards are correct and match the lessons.

- **Card 1** (the two factors) agrees with goal 1. It also says correctly that the constant sets the area to 1.
- **Card 2** (four times the temperature) agrees with goal 3, including the general $a^2$ rule.

## Findings

- **listed** · Goal 1, "Gewichten" · The product to be divided is never written as an expression, and the sentence just before is about how densely the arrow tips lie: "Teile durch die Breite $\Delta v$ des Bandes, dann erhältst du bis auf einen konstanten Faktor $C$ die **Wahrscheinlichkeitsdichte** $p(v)$ des Tempos." · Reason for the label: "Anzahl mal Boltzmann-Faktor" is stated shortly before, and the resulting formula follows with both factors explained, so a careful learner arrives correctly.
- **listed** · Scoring, `height-peak` (likewise `scaled-peak`, `two-layers`) · The condition "Eine eigene Verteilung zählt nur, wenn der Boltzmann-Faktor $e^{-Fz/(k_BT)}$ darin steht" can be read against the general rule "Folgeschritte, die mit dem falschen Ergebnis richtig weiterarbeiten, erhalten ihre vollen Punkte" when the exponent only has a writing slip, such as a dropped $k_B$. · Reason for the label: the general rule covers slips "bei erkennbar richtigem fachlichem Kern", so a careful grader still counts the distribution, while a really wrong exponent is clearly excluded.
- **note** · Goal 1 against closing task 1a · The only prompt to count afresh concerns velocities, "Bei einer anderen Zahl von Richtungen musst du neu zählen", and counting layers of changing size in position space is never shown. · Reason for the label: all the ingredients are available, and the transfer is the point of a connecting block.
- **note** · Scoring, `two-layers` · For "erhält rund $2{,}3$": a learner who carries on with the rounded $2k_BT/F=2.0$ mm gets $25\,e^{-4}=0.46$, a factor of about 2.2. · Reason for the label: the rule that rounding costs nothing covers it.
- **note** · Pass mark · A passing script can miss all of item 4, or both `crystal-entropy` and `balance-temperature`. · Reason for the label: none of these belongs to the three indispensable performances, and they rest on earlier blocks.

Verdict: confirmed

## One question on the corrections

## 1. Blocking findings

The earlier answer had **no blocking finding**, so there is none to remove.

One of its listed findings is addressed: a writing slip in the exponent. Take a script that drops $k_B$ in the exponent in 1a and is otherwise right. A strict reading could have cost it `height-peak`, `scaled-peak` and `two-layers` (7.5 points). Today those steps are unharmed. Only the general rule applies where the slip arises (at most 0.5 in `funnel-weight`), so the script scores 19.5 to 20.

## 2. Changed passages

**Task 1c and its solution.** "Densest at the tip" is correct. It says the same as the old wording about equal volumes, more simply. The answer "there is hardly any room in the narrow tip" still earns 0.5 in `empty-tip`. The new stem does not give away the $z^2$ justification.

**Solution 1f and `funnel-or-tube`.** The shell of thickness $\Delta v$ with volume $4\pi v^2\,\Delta v$ is correct and matches goal 1. A script that argues with the sphere's surface $4\pi v^2$ is equivalent and still counts.

**`height-peak`.** The condition on the Boltzmann factor now clearly covers the later steps. The example (a forgotten $k_B$) separates slips from a wrong exponent. The separate rule that a square in the exponent earns nothing still stands. $e^{-Fz/(2k_BT)}$ carried through into the results is not a slip of the pen.

**`scaled-share`.** The accepted reason is taught in goal 3 ("Die Anteile wandern mit"). It is thin, but explicit (see Findings).

**`two-layers` (English).** "That distribution contains" now agrees with the German "darin steht".

**Band sentence in goal 3 and the other wording changes.** These are correct. "The area over every band that moves along" is more precise than "every area".

**Points and ceilings.** The steps still add to 20, and the pass mark is 17.

| Script lacking | Steps lost or kept | Total |
|---|---|---|
| geometry times Boltzmann factor ($z^2$ taken over from the speed distribution) | `funnel-geometry` 0; keeps 2.25 | 16.75 |
| derivation of the peak | `height-peak` 0; keeps `empty-tip` 0.5 | 16.75 |
| scaling (only asserts width and height, but gives the new share sentence) | `scaled-peak` 0; keeps `scaled-share` 0.75 and `speed-factor` 0.25 | 16.75 |

No script of these three kinds passes. The new sentence in `scaled-share` cannot raise the third ceiling, because that ceiling already counts the step in full.

**Languages.** The German and English passages have the same meaning. The English prior-knowledge sentence now matches the German "zwischen zwei solchen Bruchteilen".

## 3. The rest of the earlier answer

I see no reason to doubt it. I spot-checked the peak height (1.97 mm), the layer ratio (0.43, or 2.3 the other way), and the 32 % and 43 % shares. Its other listed finding, the unwritten product in goal 1, refers to unchanged text and stands. Its notes are unaffected.

## Findings

- **listed** · Scoring, `scaled-share` · "Als Begründung genügt, dass der Anteil unterhalb einer Höhe $z$ vor dem Heizen gleich dem Anteil unterhalb von $2z$ nach dem Heizen ist." This is close to a general restatement of the result and does not say why the shares correspond. · Reason for the label: graders are told exactly what suffices, the learner was taught it, and scaling itself is proved in `scaled-peak`. A bare "the share stays the same", with no correspondence between $z$ and $2z$, still falls short of this wording.
- **listed** · Goal 1, "Gewichten" (unchanged) · The product to be divided is never written as an expression: "Teile durch die Breite $\Delta v$ des Bandes, dann erhältst du bis auf einen konstanten Faktor $C$ die **Wahrscheinlichkeitsdichte** $p(v)$ des Tempos." · Reason for the label: "Anzahl mal Boltzmann-Faktor" is stated shortly before, and the formula follows with both factors explained.

The earlier verdict does not have to change.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions: block 5, “Teil I verbinden” / “Connecting Part I”

I found no difference that would change what a learner understands or what a script scores. The remarks below are all matters of style or small ambiguities in the English wording. I compared the pictures only through their titles and descriptions, and I did not open the linked MIT exercise.

## 1. Learner texts

| Place | Compared | Result |
|---|---|---|
| Block title, course title, big question | wording, scope of the claim | same |
| Goal 1: title and goal statement | required performance | same |
| Goal 1: opening, “Counting states” | particle example, arrow, shell, velocity space | same |
| Goal 1: “Weighting” and formula | equal-energy rule, density, origin of the factors, area, name of the distribution, restriction to three dimensions | same |
| Goal 1: “Comparing bands”, “how it is built” | data, three bullets, 400 to 800 m/s, outlook to Part II | same |
| Goal 2: title, statement, “Finding the peak” | derivative, sign change, formula, numerical value | same |
| Goal 2: remaining three paragraphs | balance at the peak, smaller power, working backward, peak vs. mean vs. root mean square | same |
| Goal 3: title, statement, scaling argument | temperature ×4, speed ×2, common factor, area | same |
| Goal 3: fractions, general rule, argon example, “Do not confuse”, outlook | numbers, formula, conditions | same (two style notes) |
| Picture titles and descriptions (3) | objects, axes of the argument, numbers, units | same |
| “Builds directly on” lines (3 goals) | cited goals | same |
| Prior knowledge (9 goals) and additional prior knowledge (2 goals) | titles, IDs, order, introductory rule | same |
| Practice link | exam, problem parts, description, licence | same |

## 2. Numbers and formulas (recomputed; identical in both editions apart from decimal marks)

| Place | Recomputation | Result |
|---|---|---|
| Goal 1, m/(2k_BT) | 4.6·10⁻²⁶ / 8.28·10⁻²¹ = 5.56·10⁻⁶ s²/m² | correct |
| Goal 1, 200 to 400 m/s | e^−0.667 = 0.51; ×4 ≈ 2.05 | correct |
| Goal 1, 400 to 800 m/s | e^−2.667 = 0.069; ×4 = 0.28 | correct |
| Goal 2, derivative and v_p | √(1.80·10⁵) = 424 m/s | correct |
| Goal 3, share below v_p | erf 1 − (2/√π)e⁻¹ = 0.428 | 43 %, correct |
| Goal 3, argon | v_p(300 K) = 353 m/s; (1.5)²·300 K = 675 K; height ×2/3 | correct |
| Task 1b | 2k_BT/F = 1.97 mm | 2.0 mm, correct |
| Task 1e | 1 − 5e⁻² = 0.323 | 32 %, correct |
| Task 2 | e^−4.06 = 0.017; ×25 = 0.43; inverse 2.3 | correct |
| Task 3a, 3b | e^−4.83 = 0.0080; 4000 atoms; ΔS = 6.7·10⁻²³ J/K | correct |
| Task 3c | ln 500 = 6.21; T = 233 K | correct |
| Task 4 | k_BT = 4.1, 1.5 k_BT = 6.2, 2k_BT = 8.3 (each ·10⁻²¹ J) | correct |
| Scoring | 14 steps sum to 20; three ceilings of 16.75 | consistent |

## 3. Closing task and model solution

| Place | Compared | Result |
|---|---|---|
| Stem of task 1 | geometry, force, energy, temperature, reservoir, assumptions | same |
| 1a to 1f | every question and restriction (constant may be open, no integrals, reasons) | same |
| Tasks 2, 3a to 3c, 4 | data, model assumptions, questions | same (one terminology note) |
| Closing instructions | work required, rounding, slip rule, follow-through, calculator, time, k_B | same |
| Catalog description | four activities, pass mark | same |
| Grading principle | all sentences, including misconception and own-values rules | same |
| Model solution 1a to 1f | each step of the argument | same |
| Model solution 2, 3, 4 | each step and value | same |

## 4. Scoring, performances, cards

| Step or item | Compared | Result |
|---|---|---|
| `funnel-geometry` | accepted routes, what is not enough, exclusions | same |
| `funnel-weight`, `empty-tip` | points, condition | same |
| `height-peak` | own distribution, deductions of 0.5, zero-point conditions | same (one ambiguity note) |
| `scaled-peak` | split 2.75 / 0.25 / 0.25, deduction 0.25, exclusions | same (one ambiguity note) |
| `scaled-share`, `speed-factor`, `funnel-or-tube` | splits, accepted reasons | same |
| `two-layers`, `step-or-surface`, `crystal-entropy` | splits, alternative routes | same |
| `balance-temperature`, `mean-energy`, `surface-energy` | splits, insufficient explanations | same |
| Indispensable performances (3) | names, steps, goals, partial points, ceilings | same |
| Cards (2) | fronts and backs | same |

## Divergences

- **note** · Goal 3, “The fractions move along” · „Doppelte Breite mal halbe Höhe lässt die Fläche über jedem mitgewanderten Band unverändert.“ · “Twice the width times half the height leaves the area over every band that moves along unchanged.” · “moves along unchanged” can be read together, as if the band itself did not change. Propose: “Twice the width times half the height leaves unchanged the area over every band that moves along.”
- **note** · Scoring, `height-peak` · „Ohne eine im Kern richtige Ableitung der eigenen Verteilung, die auf die Nullstelle führt“ · “Without an essentially correct derivative of the learner's own distribution that leads to the point where it is zero” · “it” could refer to the distribution instead of the derivative. Propose: “Without an essentially correct derivative of the learner's own distribution, one that leads to the zero of that derivative”.
- **note** · Scoring, `scaled-peak` · „zählt das dazu passende Ergebnis; der Boltzmann-Faktor $e^{-Fz/(k_BT)}$ muss aber darin stehen.“ · “the result that fits it counts; but it must contain the Boltzmann factor” · The German „darin“ means the distribution, while the English “it” could be read as the result. Propose: “but that distribution must contain the Boltzmann factor”.
- **note** · Model solution 3b · „Dem Kristall bleibt also der Anteil $e^{-4{,}83}=0{,}0080$ seiner Möglichkeiten.“ · “So the crystal keeps the fraction $e^{-4.83}=0.0080$ of its ways.” · “its ways” on its own reads oddly. Propose: “of the ways open to it”.
- **note** · Task 3, task 4 and model solution 3 and 4 · „Fläche“, „Kristallfläche“ · “crystal face”, “the face”, “on the surface” · German uses one word, English alternates between “face” and “surface”. Propose “surface” and “crystal surface” throughout.
- **note** · Goal 1, opening · „Stehen also besonders viele Teilchen fast still?“ · “Does that mean that especially many particles are almost at rest?” · “especially many” is a Germanism. Propose: “a particularly large number of particles”.
- **note** · Goal 1, “Counting states” (also model solution 1a and `funnel-geometry`) · „Gleich große Stücke dieses Raums enthalten gleich viele Zustände.“ · “Pieces of this space that are equal in size contain equally many states.” · “equally many” is stiff. Propose: “Pieces of this space of equal size contain equal numbers of states.”
- **note** · Model solution 1f (also `funnel-or-tube`) · „Im Rohr ist jede Schicht gleich groß.“ · “In the tube every layer is equally large.” · The phrasing is unidiomatic. Propose: “In the tube every layer has the same size.”
- **note** · Goal 3, “Do not confuse the two” · „kommt vom Faktor $v^2$ aus der Geometrie“ · “comes from the factor $v^2$ from geometry” · The double “from” is clumsy. Propose: “is due to the factor $v^2$, which comes from geometry”.

English edition: equivalent
