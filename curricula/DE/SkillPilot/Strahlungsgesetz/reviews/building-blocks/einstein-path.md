# Reading of the path · Einsteins Weg zum selben Gesetz

| | |
|---|---|
| Block | Einsteins Weg zum selben Gesetz (`a2600f1b-3e19-5d71-9b68-2b54c901574c`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:fbb48a42cfdcd249cb92c141c6c3e1f853a418b4f0979ed40dd0f1ee50f5cd18` |
| priorKnowledgeSha256 | `sha256:5492ff6e3251083f4306959126e311d05c07d95eefc14f78d3e059b5e415305a` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block and its prior knowledge, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review: block 12, “Einsteins Weg zum selben Gesetz”

**Verdict:** I could solve the whole closing task from the path and the prior knowledge. I found no blocking gap. The weakest support is for task 4, especially 4c.

## 1. The path

### Goal 1: absorption and emission as a balance

- **Teaches:** the two-state atom with $N_2/N_1=e^{-hf/(k_BT)}$, the rates $B_{12}u_fN_1$ and $AN_2$, and why these two alone fail. It then adds stimulated emission, $B_{21}u_fN_2$.
- **Carried by:** a clear reason. Two processes give $u_f=(A/B_{12})e^{-x}$, which stays below $A/B_{12}$ however hot the oven is. In reality $u_f$ grows like $T$. The second argument says the same in terms of counts: upward transitions grow without limit, while spontaneous downward ones are capped at $AN$. The picture of one way up and two ways down supports it.
- **Learner can then:** write rates, equate up and down, solve for $u_f$, and test the result at high temperature.
- **Numbers:** $9000-4000=5000$ is correct. The example is also physically consistent: it corresponds to $\bar n=1.25$ and $N_2/N_1=5/9$.
- **Example to method:** the general balance comes first, and the numbers only illustrate it. “Rate per process, then up equals down” is used but not stated as a method for other processes.

### Goal 2: Planck's law from the balance

- **Teaches:** solving the balance, $B_{12}=B_{21}$ from the hot limit, $A/B=8\pi hf^3/c^3$ from the classical limit, and the reading $Bu_f/A=\bar n$ with $N_1\bar n=N_2(1+\bar n)$.
- **Carried by:** a derivation in named steps (“Auflösen”, “Sehr heiß”, “Der Vorfaktor”), the link to the coin game, and the $\bar n=1$ example. The picture for $\bar n=2$ helps a lot.
- **Learner can then:** derive the law, say which process produces the $-1$, and convert between $\bar n$, rates and populations.
- **Numbers:** all correct.
  - $u_f=A/(B_{12}e^x-B_{21})$ follows from the balance.
  - For $\bar n=1$, $N_2/N_1=\tfrac12$.
  - The picture has $3\cdot2=2\cdot3=6$ transitions each way.
  - For red light at $3000\,$K, $\bar n\approx0.0010$ at $430\,$THz and $0.0005$ at $480\,$THz, so “rund 0,001” is fair.
- **Example to method:** the three derivation steps are explicit. The text does not say that they work for any balance, or that the Boltzmann exponent is the actual energy gap divided by $k_BT$. Here the gap is always $hf$.

### Goal 3: when light is amplified

- **Teaches:** the net change $Bu_f(N_2-N_1)$, population inversion, why neither heating nor continuous light on two states produces it, three-level pumping and the laser.
- **Carried by:** the formula and three cases, numbers for heating, the $\bar n=10$ trap, the balance for continuous illumination, and a description of the laser.
- **Learner can then:** decide from $N_1$ and $N_2$ whether a beam grows, and explain why pumping needs a detour.
- **Numbers:** all correct.
  - $e^{-2}=0.135\approx0.14$ and $e^{-0.1}=0.905\approx0.90$.
  - For $\bar n=10$, 11 emissions match 11 absorptions per spontaneous emission.
  - $N_2/N_1=Bu_f/(A+Bu_f)<1$.
- **Example to method:** the criterion is general and explicit. There is no worked quantitative case of a loss per pass, or of gain compared with another loss.

### Order and first use of terms

The order is right: goal 1 creates the need for stimulated emission, goal 2 uses it to obtain the law, and goal 3 needs $B_{12}=B_{21}$ from goal 2. Three things appear without being explained, all in goal 3 and all minor (see Gaps 3 and 4): a mode with a direction, a beam being “heller”, and the light from the hole of an oven.

### Closing-task items and their closest models

| Item | Closest model in the path | What is new |
|:--|:--|:--|
| 1 | Goal 1: two-process balance and hot limit | $u_f^2$ in the rate, gap $2hf$, a square root, so the result is $e^{-x/2}$ |
| 2a | Goal 2: “Sehr heiß” and $N_1\bar n=N_2(1+\bar n)$ | squares; the factor $e^{-2x}$; the unknown is $\bar n$, so the limit must be stated for $\bar n$ |
| 2b | Goal 2: the $-1$ stands for stimulated emission | removing it from a squared factor |
| 2c | Goal 2: example $\bar n=1$; goal 1: “In Zahlen” | $(1+\bar n)^2$; “ganz von selbst” is only the term $1$; turning a ratio into a fraction (prior knowledge) |
| 3a | Goal 2: “Der Vorfaktor” | $A/C$ is the **square** of the known prefactor |
| 3b | Prior knowledge: oven radiation depends only on temperature | applying it to a different kind of atom |
| 4a | Goal 3: “Heizen hilft nicht” and $Bu_f(N_2-N_1)$ | scaling a given percentage with $(N_1-N_2)/N$ |
| 4b | Goal 3: laser condition, gain greater than losses (words only) | a numerical threshold |
| 4c | Goal 3: “Auch dauerndes helles Licht genügt nicht” (partial) | the growing beam itself uses up the inversion |

## 2. My own solution

Throughout, $x=hf/(k_BT)$. The energy gap is $2hf$, so for tasks 1 to 3

$$\frac{N_2}{N_1}=e^{-2hf/(k_BT)}=e^{-2x}.$$

### Task 1

In equilibrium, up equals down: $C u_f^2N_1=AN_2$. Hence

$$u_f=\sqrt{\frac AC}\;e^{-x}\ \ \text{?}$$

To be exact: $u_f^2=(A/C)\,e^{-2x}$, so

$$u_f=\sqrt{A/C}\;e^{-x}.$$

As $T\to\infty$, $e^{-x}\to1$, so $u_f$ stays below $\sqrt{A/C}$. Planck's law at fixed $f$ grows like $T$ without limit. The two processes are therefore not enough. The result has the Wien form, which fits only for large $x$.

### Task 2a

$$D\,\bar n^2N_1=A\,(1+\bar n)^2N_2\ \Rightarrow\ D\,\bar n^2=A\,(1+\bar n)^2e^{-2x}.$$

All quantities are positive, so take the root:

$$\frac{1+\bar n}{\bar n}=\sqrt{\frac DA}\,e^{x}\ \Rightarrow\ \bar n=\frac{1}{\sqrt{D/A}\,e^x-1}.$$

At very high temperature $u_f$, and with it $\bar n$, grows without limit (prior knowledge: $\bar n\approx k_BT/(hf)$). The denominator must therefore go to $0$. Since $e^x\to1$, this needs $\sqrt{D/A}=1$, so $D=A$ and

$$\bar n=\frac1{e^{hf/(k_BT)}-1}.$$

### Task 2b

Stimulated emission produces the $-1$: it is the $\bar n$ in $1+\bar n$. Without it the balance is $D\bar n^2=Ae^{-2x}$, so $\bar n=\sqrt{A/D}\,e^{-x}$. With $D=A$ this is $\bar n=e^{-x}$, the Wien form. It stays bounded at high temperature.

### Task 2c

- $AN_2=2000$ per second.
- Down in total: $2000\cdot1.5^2=4500$ per second. Of these, $2500$ involve stimulation.
- Up: also $4500$ per second, because of equilibrium.
- From $A\cdot0.25\cdot N_1=4500$ follows $AN_1=18000$. So $N_2/N_1=2000/18000=1/9$.
- The fraction in the upper state is $N_2/(N_1+N_2)=1/10$, or $10\,\%$.
- Check: $\bar n=0.5$ gives $e^x=3$, so $e^{-2x}=1/9$.

### Task 3a

$Cu_f^2=D\bar n^2=A\bar n^2$, so $u_f=\sqrt{A/C}\,\bar n$. For $hf\ll k_BT$, $\bar n\approx k_BT/(hf)$. Comparing with the classical law:

$$\sqrt{\frac AC}\,\frac{k_BT}{hf}=\frac{8\pi f^2}{c^3}k_BT\ \Rightarrow\ \frac AC=\left(\frac{8\pi hf^3}{c^3}\right)^2.$$

The radiation law is

$$u_f=\frac{8\pi hf^3}{c^3}\,\frac1{e^{hf/(k_BT)}-1}.$$

The prior knowledge $u_f=g\,hf\,\bar n$ gives this at once. The task asks for the route through the classical law, so I used that.

### Task 3b

The radiation in an oven depends only on the temperature, not on the wall material. These atoms are just another material. If they led to a different spectrum, two equally hot ovens joined through a narrow filter would develop a temperature difference by themselves. The second law forbids this.

### Task 4a

$N_2/N_1=e^{-1}=0.368$. With $N=N_1+N_2$ this gives $N_1/N=0.731$ and $N_2/N=0.269$.

The net change is proportional to $N_1-N_2$. With all atoms below, that difference is $N$ and the loss is $1.0\,\%$. Now the difference is $0.462\,N$, so the loss is **$0.46\,\%$**.

The beam cannot get stronger at any higher temperature: $N_2/N_1=e^{-x}<1$ always. The loss approaches zero but never turns into a gain.

### Task 4b

Let $p$ be the fraction in the upper state. The third state is almost empty, so the lower fraction is $1-p$. The gain per pass is $1.0\,\%\cdot(2p-1)$. The beam grows if

$$1.0\,\%\cdot(2p-1)>0.60\,\%\ \Rightarrow\ p>0.80.$$

More than $80\,\%$ of the atoms must be in the upper state. At exactly $80\,\%$ the beam stays constant.

### Task 4c

Every stimulated emission moves one atom from the upper to the lower state. The stronger the beam, the more often this happens. The pump supplies only a fixed number of atoms per second, so the upper population falls and the gain per pass shrinks. When the gain has fallen to the $0.60\,\%$ mirror loss (at $p=80\,\%$), the beam stops growing.

In energy terms: the beam cannot gain more photons per second than the pump lifts atoms, while the mirror losses grow with the number of photons.

### What I would have preferred from the path

For 4a and 4b, one worked percentage example. For 4c, a sentence saying that the beam uses up the inversion. I had to supply both steps myself.

## 3. Gaps

There is no blocking gap. All of the following are minor, listed by importance.

1. **The path never says that a growing laser beam reduces the inversion (4c).** Goal 3 says the light grows “zu einem starken Strahl” if gain exceeds loss, and stops there. The ingredients are present: the rate of stimulated emission, and the passage showing that bright light drives $N_1$ and $N_2$ together. But that passage concerns an attempt to *create* inversion, not a beam consuming it. A learner must make this transfer alone, and if the decisive idea is missed, the step earns nothing. This is the gap closest to blocking.
   *Fix:* two sentences after the laser condition, on stimulated emission emptying the upper state until gain equals loss.

2. **No quantitative model for gain and loss per pass (4a, 4b).** The learner has $Bu_f(N_2-N_1)$ per second. The learner must see alone that the *percentage* lost per pass is independent of the beam's strength and proportional to $N_1-N_2$, then calibrate it and compare it with a mirror loss. A likely error in 4a is to compute $1-e^{-1}=63\,\%$ of the original loss, forgetting that the atoms now missing below also add gain or using $N_1$ as if it were still $N$.
   *Fix:* one short example, such as “a quarter of the atoms above: the net loss is half of that with all atoms below”.

3. **The claim about a weak beam and the hot substance has no reason.** This is the passage from “sofern der bei dieser Frequenz heller ist als das Licht, das aus dem Loch …”. It relies on “heller” for one direction and on radiation from a hole, and neither has been introduced. It follows in one line from goal 2: $N_2(1+n)-N_1n<0$ exactly when $n>\bar n$, where $n$ is the beam's photon number per mode. No closing-task item depends on it.
   *Fix:* add that line, or shorten the passage.

4. **“Mode” gets a direction without comment.** In the prior knowledge a mode is a standing wave given by three half-wave numbers and a polarisation. Goal 3 speaks of the “Mode, also … Frequenz, Richtung und Polarisation” of a running beam.
   *Fix:* one clause saying that running waves can also be counted as modes, each with its own direction.

5. **The method is not stated in general form (1, 2a, 3a).** Goals 1 and 2 always use one photon and the gap $hf$. A closing sentence would make the transfer explicit: write the rate of each process, equate up and down, insert the Boltzmann factor *with the atom's actual energy gap*, then test the hot and classical limits. This is optional, since the prior knowledge covers the Boltzmann factor for any $\Delta E$ and applying it here is a reasonable transfer task.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, block 12: “Einsteins Weg zum selben Gesetz”

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|:--|:--|:--|:--|
| 1 | $u_f=\sqrt{A/C}\,e^{-hf/(k_BT)}$, bounded, while Planck grows like $T$ | same | agree |
| 2a | $\bar n=1/(\sqrt{D/A}\,e^x-1)$, the hot limit forces $D=A$ | $\bigl(\bar n/(1+\bar n)\bigr)^2=(A/D)e^{-2x}$, same conclusion | agree, equivalent route |
| 2b | stimulated emission; without it $\bar n=e^{-x}$ | same | agree |
| 2c | 4500 down, 4500 up, share 1/10 | same | agree |
| 3a | $A/C=(8\pi hf^3/c^3)^2$, Planck's law | same | agree |
| 3b | material independence, second-law argument | same | agree |
| 4a | 0.46 %, never amplifies by heating | same | agree |
| 4b | upper share above 80 % | same | agree |
| 4c | the beam empties the upper state until gain equals loss; also the pump-rate argument | same, both accepted | agree |

No result differs. The model solution is correct.

## 2. Grade of my own solution

| Step | Points | Remark |
|:--|:--|:--|
| `without-stimulation` | 2.25 / 2.25 | $2hf$, root, comparison |
| `both-rates` | 2.25 / 2.25 | balance, root, hot-limit reason |
| `minus-one` | 0.5 / 0.5 | |
| `transitions-count` | 0.5 / 0.5 | |
| `upper-share` | 0.5 / 0.5 | |
| `full-law` | 2.25 / 2.25 | prefactor taken from the classical law |
| `same-law` | 0.25 / 0.25 | |
| `warm-gas` | 0.75 / 0.75 | |
| `net-count` | 2.25 / 2.25 | |
| `steady-beam` | 0.5 / 0.5 | |
| **Total** | **12 / 12** | passed |

## 3. Fair grading

### (a) Other correct methods

- **Task 1:** comparing the ratio to Planck's law at different temperatures is explicitly accepted.
- **Task 2a:** solving for $\bar n$ with $\sqrt{D/A}$ first, as I did, satisfies the criterion.
- **Task 2c:** both the balance and $e^{x}=3$ are accepted.
- **Task 3a:** $u_f=g\,hf\,\bar n$ from the prior knowledge is correct physics but earns nothing. This is fair, because the task explicitly demands the classical limit.
- **Task 4:** population fractions or $N_2/N_1$ give the same results. Counting a full round trip (two passes, two mirrors) also works. The pump-rate argument in 4c is accepted.
- **Task 2a, problem case:** writing the balance and inserting the known $\bar n$ from the earlier block to read off $D=A$ is not clearly scored (see Findings).

### (b) Small slips

| Slip | Cost |
|:--|:--|
| $hf$ for $2hf$, carried through correctly | 0.5 + 0.25 = **0.75** (see Findings) |
| only $\sqrt{A/C}$ given, or final law missing | 0.25 |
| rearranging slip in 4b | 0.5 |
| 4a gives 0.63 % (lower state taken as still holding all atoms) | 0.5, keeps 0.25 |
| $e^{-x}$ for $e^{-2x}$ only in 2c, then share 1/4 | 0.25 |

### (c) Omission probes (pass mark 10, declared ceiling 9.75)

| Performance | Best script lacking exactly it | Points | Holds? |
|:--|:--|:--|:--|
| `balance` | no two-process balance or comparison in task 1, all else right | 9.75 | yes |
| `coefficients` | three-process balance set up and solved, $D=A$ simply taken from the task text without reason | **11.5** | **no** |
| `prefactor` | prefactor quoted from Planck's law; 3b right | 9.75 | yes |
| `amplification` | 4b only demands $N_2>N_1$; 4a and 4c right | 9.75 | yes |

For `coefficients`, the ceiling of 9.75 holds only if the whole of `both-rates` is lost. The performance is named after deriving the coefficient ratio, and omitting that derivation costs only 0.5.

**Further parts a passing script can miss**, each set leaving at least 10 points:

- `warm-gas`, `steady-beam`, `minus-one` and `same-law` together (2.0, giving exactly 10). This includes “heating never amplifies” and “the $-1$ comes from stimulated emission”.
- `minus-one`, `transitions-count`, `upper-share` and `same-law` together (1.75, giving 10.25).

## 4. Gaps from step 1

1. **A growing beam reduces the inversion (4c):** this stands. The model solution needs exactly this transfer. The rates are taught and the step is worth only 0.5.
2. **No worked percentage example (4a, 4b):** this stands, but it is mild. $Bu_f(N_2-N_1)$ is taught, and the task gives the calibration value and allows adding percentages.
3. **Weak-beam claim without a reason:** this stands. No task item depends on it.
4. **“Mode” with a direction:** this stands as a note.
5. **General method not stated:** I withdraw this as a gap. The prior knowledge gives the Boltzmann factor for any $\Delta E$, and applying it is a fair transfer.

The model solution uses nothing untaught. The scoring demands nothing the task does not ask for.

## 5. Cards

All three cards are correct and fit the lessons. Card 2 rightly limits its statement about the $-1$ to Einstein's derivation, so it does not clash with the earlier counting explanation. Card 3 asks about the substance itself, so $N_2>N_1$ is right there; the mirror losses of 4b are a separate condition.

## Findings

- **blocking** · Indispensable performance `coefficients` and step `both-rates` · The performance is “Aus der Bilanz mit allen drei Vorgängen das Verhältnis der Koeffizienten herleiten” with a ceiling of 9.75, but for the reason behind $D=A$ the step says only “Fehlt diese Begründung, kostet das $0{,}5$”, and the task already states “dass $D=A$ sein muss”, so a script without that derivation gets 11.5 · Reason for the label: the task can be passed without the named ability. Either the reason for $D=A$ must carry enough weight, or the performance must be redefined as setting up and solving the balance, with the coefficient argument declared secondary.
- **blocking** · Step `both-rates`, script that inserts the known $\bar n$ · “Keine Punkte gibt es, wenn die Quadrate verloren gehen oder wenn das Ergebnis ohne diese Bilanz dasteht” does not settle a script that writes the balance, inserts $\bar n=1/(e^x-1)$ from the earlier block and reads off $D=A$; one grader can give 1.75 (balance present, reason missing) and another 0 (nothing derived from the balance) · Reason for the label: the totals are 11.5 or 9.75, so two careful graders can differ between pass and fail. The criterion should say what this script gets.
- **blocking** · Step `full-law` against the task text and the “Bewertungsgrundsatz” · “Ebenso viel kostet es, wenn wegen $hf$ statt $2hf$ im Boltzmann-Faktor $4\pi hf^3/c^3$ herauskommt und damit richtig weitergerechnet ist” contradicts “Folgeschritte, die mit dem falschen Ergebnis richtig weiterarbeiten, erhalten ihre vollen Punkte” and “höchstens $0{,}5$ Punkte, und zwar nur in dem Schritt, in dem er entsteht” · Reason for the label: one slip costs 0.75 although the learner is promised at most 0.5. A grader following the general rule and one following the criterion can reach 10.0 or 9.75 for the same script (with 1.5 points lost elsewhere).
- **listed** · Goal 3 and task 4c · The path says light grows “zu einem starken Strahl aus gleichen Photonen” but never says that the growing beam uses up the inversion · Reason for the label: a careful learner can infer it from the rate $Bu_f(N_2-N_1)$, and the step is worth only 0.5.
- **listed** · Goal 3, “Heizen hilft nicht” · “sofern der bei dieser Frequenz heller ist als das Licht, das aus dem Loch eines ebenso heißen Ofens kommt” is given without a reason, and radiation from an oven's hole is not explained in the texts shown · Reason for the label: the statement is correct and no task item depends on it. One line would justify it: $N_2(1+n)<N_1n$ exactly when $n>\bar n$.
- **note** · Goal 3 and tasks 4a, 4b · No worked example turns “$B\,u_f\,(N_2-N_1)$” into a percentage change per pass or compares it with a loss · Reason for the label: this is a reasonable transfer, and the task supplies the calibration value.
- **note** · Goal 3, “Gewinn und Verlust” · “in derselben Mode, also mit gleicher Frequenz, Richtung und Polarisation” gives a mode a direction, whereas earlier a mode was a standing wave · Reason for the label: it is a small terminology step that affects no result.
- **note** · Scoring, pass mark · A script can miss `warm-gas`, `steady-beam`, `minus-one` and `same-law` together and still pass with exactly 10 · Reason for the label: none of these is a declared core on its own, but the course authors should know that the $-1$ attribution and “heating never amplifies” can both be absent.

Verdict: not confirmed

## One question on the corrections

**Yes, the verdict changes.** All three blocking findings are removed, and the changed passages create no new blocking problem.

## 1. The blocking findings

**(1) $D=A$ without a reason: removed.**
- Script: sets up $D\bar n^2N_1=A(1+\bar n)^2N_2$, takes $D=A$ from the task text, takes the root, solves for $\bar n$, and does everything else correctly.
- Points: `both-rates` 1.75, total **11.5**.
- The total is unchanged, but the indispensable performance is now "die mittlere Photonenzahl herleiten", and this script does that. The earlier answer named this redefinition as one possible remedy. The high-temperature reason is still taught, asked for and worth 0.5. Goal 2 does not name it as a separate ability.
- A script that really lacks the derivation loses all of `both-rates` and reaches at most **9.75**. It can keep `upper-share` and `minus-one` (the declared partial points of 1).

**(2) Inserting the known $\bar n$: removed.**
- Script: writes the balance, inserts $\bar n=1/(e^x-1)$, reads off $D=A$, and does everything else correctly.
- The new clause gives `both-rates` 0, so the total is **9.75**. The general rule that a "no points" condition overrides partial points settles this.

**(3) $hf$ instead of $2hf$ charged twice: removed.**
- Script: uses $e^{-x}$ in tasks 1 and 2a and carries it through to $\bar n=1/(e^{x/2}-1)$ and $\sqrt{A/C}=4\pi hf^3/c^3$.
- Points: 1.75 (`without-stimulation`) + 2.25 (`both-rates`) + 1.5 (three 0.5 steps) + 2.25 (`full-law`) + 0.25 + 0.75 + 2.25 + 0.5 = **11.5**.
- If the slip first occurs in 2a, `both-rates` takes the 0.5 instead, with the same total. This now matches the promise of at most 0.5 in one step.

## 2. The changed passages

- **Graders.** A script might justify $D=A$ by the known $\bar n$ but still solve the balance for $\bar n$. The new clause does not apply, because $\bar n$ was derived. Only the required reason is missing, so it gets 1.75.
- **Task 4a.** "Im Gas Photonen gewinnen statt verlieren" removes the other reading of "stärker werden", namely "stronger than at $hf=k_BT$". The task, model solution and `warm-gas` now agree.
- **Task 4b.** "Mehr als welcher Anteil" fits "mehr als $80\,\%$" in the model solution and `net-count`.
- **`full-law`.** "Dieser Fehler ist schon abgezogen" holds whether the slip arose in task 1 or task 2.
- **`steady-beam`.** "Auf Dauer" makes the pump-rate argument correct, since a stored inversion can briefly deliver more. It adds no new demand on the learner.
- **`same-law`.** It states that material independence need not be proved, which matches what task 3b asks.
- **Ceilings.** All four remain 9.75. I found no new way to pass without an indispensable performance, and nothing untaught or unasked is demanded.
- **Prior knowledge.** The added sentence on zero half-wave numbers is correct and does not affect this block's scoring.
- **Languages.** German and English have the same meaning in the changed passages.

## 3. The rest of the earlier answer

I see no reason to doubt its solution or its remaining remarks. Its statements on the $hf$ slip (0.75) and the `coefficients` ceiling are superseded by the points above.

One addition concerns its first listed finding. Goal 3 already says that under ever brighter light "nähern sich $N_1$ und $N_2$ an". This gives the learner more help with task 4c than the earlier answer mentioned, so "listed" is safe.

## Findings

- **listed** · Goal 3 and task 4c · The laser passage says "wächst es zu einem starken Strahl aus gleichen Photonen an" but not that the growing beam reduces the inversion · Reason for the label: the learner can infer this from the rates and from the passage on bright light, and the step is worth 0.5.
- **listed** · Goal 3, "Heizen hilft nicht" · "sofern der bei dieser Frequenz heller ist als das Licht, das aus dem Loch eines ebenso heißen Ofens kommt" is given without a reason · Reason for the label: the statement is correct and no task item depends on it.
- **note** · Goal 3 and tasks 4a, 4b · No worked example turns "$B\,u_f\,(N_2-N_1)$" into a percentage change per pass · Reason for the label: this is a reasonable transfer, and the task supplies the calibration value.
- **note** · Goal 3, "Gewinn und Verlust" · "in derselben Mode, also mit gleicher Frequenz, Richtung und Polarisation" gives a mode a direction, while earlier a mode was a standing wave · Reason for the label: it affects no result.
- **note** · Scoring, "Die Bestehensgrenze liegt bei $10$ von $12$ Punkten" · A script can miss `warm-gas`, `steady-beam`, `minus-one` and `same-law` together and still pass with exactly 10 · Reason for the label: none of these is a declared core on its own.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions, block 12

I found no divergence that changes what a learner or grader would understand or how a script is scored. There are three style notes. I compared the pictures only through their titles and descriptions, because I did not see the images.

## Frame and goal texts

| Place | Compared | Result |
|---|---|---|
| Title, course, part, big question | Wording and block position (12 of 14) | Same |
| Goal 1: title, can-statement, "Two states", "Up", "Down" | States, $E_2-E_1=hf$, rates $B_{12}u_fN_1$ and $AN_2$, dependence on temperature | Same |
| Goal 1: "The balance", "Something is wrong", "What the problem is" | Conditions, limit $A/B_{12}$, bound $AN$, need for a second way down | Same |
| Goal 1: stimulated emission, "In numbers" | $B_{21}u_fN_2$, full balance, 4000 / 9000 / 5000 | Same; $9000-4000=5000$ |
| Goal 2: title, can-statement, solving, "Very hot" | $u_f=A/(B_{12}e^x-B_{21})$, $B_{12}=B_{21}$ with its one-state condition | Same |
| Goal 2: "Prefactor", "Connection with the mode" | $A/B=8\pi hf^3/c^3$, validity outside equilibrium, $N_1\bar n=N_2(1+\bar n)$, reference to the earlier game | Same. I could not check the game's English name against the earlier block. |
| Goal 2: example, visible light | $\bar n=1$, $q=\tfrac12$, 3000 K, 0,001 / 0.001 | Same; value plausible for red light |
| Goal 3: title, can-statement, "Gain and loss", three cases | Mode, phase, what is taken from quantum theory, $Bu_f(N_2-N_1)$, population inversion | Same. The second German synonym "Besetzungsumkehr" needs no English counterpart. |
| Goal 3: degeneracy, "Heating does not help" | Restriction to one state each, 0,14 and 0,90, brightness condition, own glow | Same; $e^{-2}=0.135$, $e^{-0.1}=0.905$ |
| Goal 3: "A trap", continuous light | $\bar n=10$, 11 and 11, $N_2/N_1=Bu_f/(A+Bu_f)$ | Same |
| Goal 3: detour, "Back to the oven" | Third state, pumping, losses, laser, coherence, equilibrium versus disturbed equilibrium | Same |

## Pictures and prior knowledge

| Place | Compared | Result |
|---|---|---|
| "Ein Weg hinauf, zwei Wege hinab" | Title, three panels, photon counts | Same |
| "Zwei hinauf, drei hinab" | $\bar n=2$, arrows 2 up and 1+2 down, atoms 2 : 3, six transitions each way | Same and consistent |
| "Mehr oben als unten" | Title, two materials, both outcomes | Same |
| "Builds directly on" (3 places) | Referenced goal titles | Same |
| Prior knowledge | All 24 titles and IDs, "Portion" / "portion", the knowledge rule | Same |

## Closing task

| Place | Compared | Result |
|---|---|---|
| Introduction | Two photons at once, $2hf$, "nothing else", equilibrium | Same |
| Task 1 | Rates $AN_2$ and $Cu_f^2N_1$, both demands | Same |
| Task 2, a–c | $1+\bar n$, $A(1+\bar n)^2$, $D\bar n^2$, $D=A$, 0,5 / 0.5, 2000, three questions in c | Same |
| Task 3, a–b | $Cu_f^2=D\bar n^2$, classical law, $hf\ll k_BT$ | Same |
| Task 4, a–c | 1,0 %, $hf=k_BT$, 0,60 %, simplifications, "share" asked for | Same meaning (style note on b) |
| Instructions and constants | Work required, 0,5 rule, follow-through, calculator, time, $h$, $k_B$, $c$ with units | Same |

The doubled heading "Closing task · Closing task" in the English file looks like a result of how the file was assembled, so I did not count it.

## Model solution and scoring

| Place | Compared | Result |
|---|---|---|
| Catalog description, grading principle | Pass mark, partial credit, misconceptions, own values | Same |
| Solutions 1, 2a–c | All formulas and arguments; 4500, $\tfrac19$, one tenth | Same, recomputed |
| Solutions 3a–b, 4a–c | $\sqrt{A/C}$, 0,37, 0,46, 80 %, steady state | Same, recomputed |
| `without-stimulation`, `both-rates` | 2.25 each, deductions of 0.5, no double deduction, exclusions | Same |
| `minus-one`, `transitions-count`, `upper-share` | 0.5 each, split 0.25 + 0.25 | Same |
| `full-law`, `same-law` | 2.25 and 0.25, deduction of 0.25, $4\pi hf^3/c^3$ follow-through, exclusions | Same |
| `warm-gas`, `net-count`, `steady-beam` | 0.75, 2.25, 0.5, splits, exclusions, alternative argument | Same |
| Point total | Sum of the ten criteria | 12 in both |
| Indispensable performances | Four titles, steps, goals, partial points | Same; all four ceilings recompute to 9.75 |

## Cards

| Card | Compared | Result |
|---|---|---|
| 1: three processes | Front, three rates, "needs no light" | Same |
| 2: $\bar n$ and the $-1$ | Front, ratio, one-state condition | Same |
| 3: amplification | Front, $N_2>N_1$, population inversion, $e^{-hf/(k_BT)}<1$ | Same |

## Divergences

- **note** · Closing task 4b · "Mehr als welcher Anteil der Atome muss im oberen Zustand sein, damit der Strahl mit der Zeit stärker wird?" · "More than what share of the atoms must be in the upper state for the beam to become stronger over time?" · The meaning is the same, but the English word order is stiff. Proposed: "Above what share of atoms in the upper state does the beam become stronger over time?"
- **note** · Goal 3, "A trap" · "Die stimulierte Emission gewinnt hier gegen die spontane und verliert trotzdem gegen die Absorption." · "Here stimulated emission wins against spontaneous emission and still loses against absorption." · "Wins against / loses against" follows the German closely. Proposed: "Here stimulated emission beats spontaneous emission and still loses to absorption."
- **note** · Goal 2, "Solving the balance" and "The prefactor"; scoring `both-rates` · "setze $N_1/N_2=e^x$ … ein", "Setze ein", "eingesetzt ist" · "insert $N_1/N_2=e^x$", "Insert this", "is inserted into the balance" · The usual English term in algebra is "substitute". Proposed: "substitute $N_1/N_2=e^x$", "Substitute this", "is substituted into the balance".

English edition: equivalent
