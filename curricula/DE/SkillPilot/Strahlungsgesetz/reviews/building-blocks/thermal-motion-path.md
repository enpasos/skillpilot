# Reading of the path · Was Wärme bewegt

| | |
|---|---|
| Block | Was Wärme bewegt (`017dd9b9-b2d6-5e0f-8bba-41c6e95fe8b2`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:bdc9e7d482e7539d3dd0f1bb902f91cf291eaf2e52f19cd6868d24d216636817` |
| priorKnowledgeSha256 | `sha256:cfef3bd3e6fe19c8644189a48a9477db3b53077112e6a4c3082872085a6a3c54` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block and its prior knowledge, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

**Result:** I found one blocking gap, which affects task 3c, and five minor ones. The numbers in the path are correct.

## The path

### Goal 1: temperature from the width of the velocity distribution

- **Teaches:** v_x has a Gaussian distribution with mean zero, σ_x² = k_BT/m, and density √(m/2πk_BT) · exp(−mv_x²/2k_BT). The three directions multiply.
- **Carried by:** symmetry (mean zero); equal sections of v_x holding equally many states; matching the exponent with the bell curve from statistics; an example at 300 K and 1200 K; a reverse reading; the light-versus-heavy comparison; the goal image.
- **Learner can afterwards:** derive the distribution, get T from a 68 % interval, get σ_x from T and m, and scale with T and m.
- **Example to method:** explicit. The general derivation comes first, then the number example, then the reverse direction. All cases are centred at zero.
- **Recomputed:**
  - 4.14·10⁻²¹ J / 4.6·10⁻²⁶ kg = 9.0·10⁴ m²/s², so σ = 300 m/s.
  - At 1200 K, σ = 600 m/s and the peak height is halved.
  - 4.6·10⁻²⁶ · 424² / 1.38·10⁻²³ = 599 K ≈ 600 K.
  - A quarter of the mass gives twice the σ.
  - All correct.
- **Before it is explained:** the text says the other two directions give "denselben Faktor, der sich kürzt" before it says that the three factors multiply. What cancels is really the sum over all v_y and v_z states, which is the same for every v_x. This is readable with the atmosphere goal in mind.

### Goal 2: k_BT/2 for each quadratic contribution

- **Teaches:** equipartition, its conditions, and counting contributions.
- **Carried by:** one multiplication of the goal 1 result by m/2; the spring, as the same Gaussian with D in place of m; the torsion angle, mentioned briefly; a table (gas atom 3/2 k_BT, spring pendulum k_BT); the optical trap; the counterexample of the speed v.
- **Learner can afterwards:** derive ½k_BT for a quadratic variable, count contributions in simple one-body systems, turn a measured jitter into k_B or T, and reject the speed as a counting variable.
- **Example to method:** explicit for single, freely variable quantities. It is not shown for several bodies or for quantities tied to each other (see Gaps).
- **Recomputed:** k_B · 300 K / 1.0·10⁻⁶ N/m = 4.14·10⁻¹⁵ m², and its root is 64 nm. Correct.
- **Before it is explained:** the standing light wave (two contributions, in the text and the image) is announced as an outlook to Part II. It is labelled as such and nothing depends on it.

**Order:** it helps. Goal 2 follows from goal 1 in one line, and the warning about v comes after v_x, v_y, v_z are established.

**Practice link:** I have only its description, so I did not check the problem or its solution.

### Closest model for each closing-task item

| Item | Closest model in the path | What is new |
|---|---|---|
| 1a derivation and T | Goal 1 derivation, "Rückwärts gelesen" | Mean is 500 m/s, not 0; interval is off-centre |
| 1b interval at 4T | 300 K → 1200 K example | Only the shifted centre; the factor 4 → 2 is the same as in the example |
| 1b judging the claim | "Die Temperatur steckt in der Breite" | Separating common motion from random motion |
| 1c mean kinetic energy | Table, gas atom | Energy in the co-moving frame |
| 1c ratio 100 : ? | Sentence on the product of three factors; Boltzmann ratio from block 1 | A numerical comparison of two cells in three dimensions |
| 2a mean potential energy | Spring derivation | Two directions; D = G/R from gravity |
| 2b temperature | Optical trap | s² = x² + y²; solving for T |
| 2c error | "Für v_x stimmt das, für das Tempo v nicht" | Distance in a plane instead of speed in space |
| 3a energy and mean | Table, spring pendulum | Three bodies; elongations are differences of positions; one coordinate does not appear in the energy |
| 3a heating energy | None | N · (change in mean energy) |
| 3b doubled mass | "Leicht heißt schnell", "Die Masse ist verschwunden" | Hardly anything |
| 3c why not seven | Definition "Unabhängig heißt …" | Quantities tied by a constraint: no model, and the definition does not exclude them |

## Your own solution

### 1a

In the frame moving at 500 m/s the gas is at rest and in equilibrium. Let u = v_x − 500 m/s. The x-motion contributes ½mu² to the energy. v_y and v_z add separate terms, so their part is the same for every u and cancels in a comparison. Equal sections of u hold equally many states. Therefore the probability per section is proportional to exp(−mu²/2k_BT).

This is a Gaussian with σ² = k_BT/m. With the normalising factor:

p(v_x) = √(m/2πk_BT) · exp(−m(v_x − 500 m/s)²/(2k_BT))

68 % lie within mean ± σ, so σ = 100 m/s.

T = mσ²/k_B = 6.63·10⁻²⁶ · 10⁴ / 1.38·10⁻²³ K = **48 K**

The shifted bell curve comes from school statistics, not from the path, which is enough here.

### 1b

At four times the temperature, σ² is four times as large, so σ = 200 m/s. About 68 % lie **between 300 and 700 m/s**.

The claim is wrong. The 500 m/s is motion shared by all atoms. It shifts the curve but says nothing about temperature, which sits in the width. Resting argon at 293 K has σ = √(k_B · 293 K / m) = 247 m/s. That is much wider than 100 m/s, so the beam (48 K) is far colder than room-temperature argon.

### 1c

Seen from the co-moving frame there are three quadratic contributions:

Ē = 3/2 · k_BT = 1.5 · 1.38·10⁻²³ · 48.0 J = **9.9·10⁻²² J**

The first cell is at u = (0, 0, 0) and the second at u = (100, 100, 100) m/s. Equal cells hold equally many states, and the three factors multiply. With k_BT = mσ²:

N₂/N₁ = exp(−m · 3·(100 m/s)² / (2mσ²)) = e^(−3/2) = 0.223

So there are **about 22 atoms** in the second cell.

### 2a

The potential energy is E = G(x² + y²)/(2R). The bowl is very flat at the distances involved, so equal small areas dx · dy hold equally many states. The Boltzmann factor splits:

exp(−Gx²/(2Rk_BT)) · exp(−Gy²/(2Rk_BT))

Each factor is a Gaussian with σ² = k_BTR/G, and the other factor cancels in a comparison. So the means of x² and y² both equal σ². Then:

Ē = G/(2R) · 2σ² = **k_BT**

This is the spring of goal 2 with D = G/R, in two directions.

### 2b

From G · (mean of s²)/(2R) = k_BT:

T = 4.0·10⁻¹⁴ · 1.0·10⁻⁹ / (2 · 5.0·10⁻³ · 1.38·10⁻²³) K = **290 K**

### 2c

The formula is quadratic in s, but equal sections of s do not hold equally many states. A ring of radius s and width Δs has area 2πs · Δs, which grows with s. So exp(−Gs²/(2Rk_BT)) alone is not the distribution of s, and it is not a Gaussian in s. The independent quantities are x and y. That gives two contributions, k_BT in total, not ½k_BT.

### 3a

Let q₁, q₂, q₃ be the positions and ℓ the relaxed spring length. Let a = q₂ − q₁ − ℓ and b = q₃ − q₂ − ℓ.

E = ½m(v₁² + v₂² + v₃²) + ½Da² + ½Db²

Shifting all beads equally leaves a and b unchanged, so E **does not depend on where the system is**. That position contributes nothing.

v₁, v₂, v₃, a and b can each be chosen freely. Equal sections of them also hold equally many states: at fixed q₁, a step in q₂ is an equal step in a, and at fixed q₁ and q₂, a step in q₃ is an equal step in b. The path does not say this, so I had to supply it. There are five contributions:

Ē = **5/2 · k_BT**

The energy to add is the number of systems times the change in mean energy:

ΔE = 10²⁰ · 5/2 · 1.38·10⁻²³ J/K · 100 K = **0.35 J**

### 3b

σ_v = √(k_BT/m), so the velocity distribution becomes narrower by a **factor 1/√2 ≈ 0.71**. The mean energy stays 5/2 · k_BT.

### 3c

Take the left wall at 0 and the right wall at W. The four elongations are z₁ = q₁ − ℓ, z₂ = q₂ − q₁ − ℓ, z₃ = q₃ − q₂ − ℓ and z₄ = W − q₃ − ℓ. Their sum is fixed: z₁ + z₂ + z₃ + z₄ = W − 4ℓ.

Three of them determine the fourth. They are **not independent**: one cannot change one while holding the other three fixed. The cancelling argument behind equipartition therefore fails.

Here I need a criterion the path does not state, namely that the quantities must be freely variable.

The task does not ask for the correct value. With relaxed springs and q measured from rest, completing the square gives

V = ½D [2(q₁ − q₂/2)² + 3/2 · (q₂ − 2q₃/3)² + 4/3 · q₃²]

That is three position contributions plus three velocity contributions, so Ē = 3k_BT. If the springs are pre-stretched, a constant is added. The path does not show this step.

## Gaps

### Blocking

**1. "Independent" is defined too weakly (task 3c).**
The text says: "Jeder Beitrag hängt von einer eigenen Größe ab, und die Energie ist einfach ihre Summe." The four springs in 3c meet this to the letter: each has its own elongation, and the energy is the sum of the four terms. A learner who applies the definition gets exactly the wrong 7/2 · k_BT, or cannot say why it is wrong. No example anywhere in the path has quantities tied to each other. The clause about cancelling factors only hints at the missing condition.

- **Fix:** add the condition "… eine eigene Größe, die man ändern kann, ohne dass sich eine der anderen ändert".
- **Add a small example:** one bead between two walls with two springs. The energy is ½Dx² + ½D(−x)² = Dx². This is one position contribution with a mean of ½k_BT, not two. Task 3c then remains a transfer to three beads.

### Minor

2. **Coordinates that do not appear, and differences as variables (3a).** The path never says that a quantity absent from the energy contributes nothing. It is only implicit in the gas row of the table, which leaves out position without comment. It also never says that equal sections of an elongation between two moving bodies hold equally many states. The task's leading question and the spring pendulum make the right count likely. One or two sentences would close this.

3. **Gas moving as a whole (1a to 1c).** Goal 1 treats only a gas at rest. It never says that temperature is measured from the deviation from the common velocity. The task stem supplies the co-moving frame, and the variance is defined as deviation from the mean, so the step can be made. A sentence in goal 1 would help.

4. **Heating energy (3a).** No goal shows that warming N systems costs N times the change in mean energy, although the block's big question is about heating. School energy conservation covers it, but one line with numbers after the table would give a model.

5. **Comparing cells in three dimensions (1c).** There is one sentence on the product of the factors and no worked comparison. It is also not said that equal three-dimensional cells hold equally many states. Both follow readily from goal 1.

6. **Wording order in goal 1.** The cancellation of the other two directions is used before the product of the factors is stated. Moving that sentence up, or saying that the sum over v_y and v_z is the same for every v_x, would fix it.

## Call 2 · part A, the answer of call 1 and part B

# Review: block 4, “Was Wärme bewegt” (step 2)

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|---|---|---|---|
| 1a derivation | u = v_x − 500 m/s, factor exp(−mu²/2k_BT), σ² = k_BT/m | same, written with v_x − v₀ | agree |
| 1a density | √(m/2πk_BT)·exp(−m(v_x−500)²/2k_BT) | same | agree |
| 1a temperature | σ = 100 m/s, 48 K | 48 K | agree (48.0 K) |
| 1b interval | 300 to 700 m/s | 300 to 700 m/s | agree |
| 1b claim | wrong: common motion; 48 K is far below room temperature | wrong: temperature is in the width | agree |
| 1c mean energy | 9.9·10⁻²² J | 9.9·10⁻²² J (scoring: “rund 1,0·10⁻²¹ J”) | agree (9.94·10⁻²² J) |
| 1c number | e^(−3/2) = 0.223, about 22 | 0.22, about 22 | agree |
| 2a | two Gaussians, σ² = k_BTR/G, mean k_BT | same | agree |
| 2b | 290 K | 290 K | agree (289.9 K) |
| 2c | equal sections of s hold unequal numbers of states; use x and y | same | agree |
| 3a energy, position | three kinetic and two spring terms; position drops out | same | agree |
| 3a mean, heating | 5/2 k_BT, 0.35 J | 5/2 k_BT, 0.35 J | agree (0.345 J) |
| 3b width | factor 1/√2 | factor 1/√2 | agree |
| 3b energy | stays 5/2 k_BT, no reason written | stays, because it does not depend on mass | result agrees; my reason is missing |
| 3c | elongations not independent: three fix the fourth | same | agree on the case; the official closing sentence is wrong (see Findings) |

The correct value in 3c is 3k_BT. I obtained it by completing the square, and it is not required.

## 2. My grade

| Step | Points | Remark |
|---|---|---|
| `gauss-reason` | 2.25 / 2.25 | |
| `full-density` | 0.25 / 0.25 | |
| `gas-temperature` | 0.25 / 0.25 | |
| `hotter-gas` | 0.25 / 0.25 | |
| `common-motion` | 0.25 / 0.25 | |
| `three-directions` | 0.5 / 0.5 | |
| `dish-idea` | 2.25 / 2.25 | |
| `dish-temperature` | 0.25 / 0.25 | |
| `one-variable` | 0.25 / 0.25 | |
| `count-terms` | 2.25 / 2.25 | |
| `heating-energy` | 0.25 / 0.25 | |
| `double-mass` | 0.25 / 0.25 | |
| `same-energy` | 0 / 0.25 | I wrote “stays 5/2 k_BT” without saying that m does not occur. |
| `not-independent` | 0.5 / 0.5 | |
| **Total** | **9.75 / 10** | pass |

## 3. Fair grading

### (a) Other methods

- **Rest gas first, then shifted by 500 m/s:** explicitly credited.
- **Width from inflection points or an integral:** explicitly credited.
- **Width taken from equipartition or from card 1:** no points for `gauss-reason`. This is right, because the task asks for a derivation from the Boltzmann factor.
- **2a with D = G/R and the spring calculation of goal 2:** credited if the Boltzmann factor and the variance appear.
- **2a through rings:** equal steps of s² are equal areas, so the energy is exponentially distributed with mean k_BT. This is correct but never splits into x and y. The general rule on equivalent methods covers it, although the wording of `dish-idea` does not anticipate it.
- **3c through “there are only three positions”:** this is equivalent to the official reason and should get 0.5.

### (b) Small slips

| Slip | Cost |
|---|---|
| Factor of 2 when matching exponents in 1a, then carried on consistently | at most 0.5 in `gauss-reason` |
| Power of ten in T or in the heating energy | at most 0.25 (the value of the step) |
| D = G/(2R) instead of G/R in 2a | at most 0.5 in `dish-idea` |
| Five contributions found, then written as 5k_BT | at most 0.5 in `count-terms` |

These costs are proportionate. A different number of contributions in 3a costs all 2.25 points. That is intended, because counting is the core of the step.

### (c) Omission probes

**Width from the Boltzmann factor is missing.** The script quotes σ_x² = k_BT/m from card 1 with no derivation. It gives the density, 48 K, 300 to 700 m/s, the rejection of the claim, 3/2 k_BT and e^(−3/2). Tasks 2 and 3 are complete.
- Points: 1.75 + 2.75 + 3.25 = **7.75**.
- This is below 8 and equals the declared ceiling.

**Derivation of ½k_BT is missing.** Task 1 is complete. In 2a the script only names equipartition for x and y and gets k_BT. It has 2b, 2c and task 3 correct.
- Points: 3.75 + 0.5 + 3.5 = **7.75**.
- This is below 8 and equals the ceiling.

**Counting is missing.** Tasks 1 and 2 are complete. In 3a the script counts three velocities and three positions, so it gets 3k_BT and 0.41 J. It has 3b correct and answers 3c with “only three positions”.
- Points: 3.75 + 2.75 + 1.25 = **7.75**.
- This is below 8 and equals the ceiling.

All three declared partial points and ceilings are arithmetically correct.

**What a passing script can miss.** It can lose the claim in 1b (0.25), all of 1c (0.5), 2c (0.25), all of 3b (0.5) and 3c (0.5), and still reach exactly 8.0. In particular, a learner who maintains that four springs between walls give four contributions can pass with 9.5.

## 4. Gaps

| Gap from step 1 | Status after part B |
|---|---|
| 1. “Independent” is defined too weakly | **Stands, and is stronger.** The model solution repeats the insufficient criterion as its reason. The scoring asks for “drei von ihnen legen die vierte fest”, an idea goal 2 never states. |
| 2. Absent coordinates, and differences as variables | Stands as minor. The scoring does not ask for the state-counting argument for elongations. |
| 3. Gas moving as a whole | Stands as minor. The task stem supplies the co-moving frame. |
| 4. Heating N systems | Withdrawn. This is baseline school physics. |
| 5. Comparing cells in three dimensions | Withdrawn. The sentence on the product of the three factors is enough. |
| 6. Order of wording in goal 1 | Stands as a note. |

The scoring demands nothing that the task does not ask for. The reason required in `same-energy` is covered by “Schreib deinen Rechenweg und deine Begründungen auf”.

## 5. Cards

- **Card 1** is correct and fits goal 1.
- **Card 2** is consistent with goal 2, and its conditions on continuity, equal sections and portions are right. It uses “unabhängige” without saying what that means. Once goal 2 is repaired, the card should carry the same condition.

I did not check the linked MIT problem, since only its description was given. I saw the goal images only as descriptions.

## Findings

- **blocking** · Goal 2, “Dieselbe Rechnung für andere Größen” · “Unabhängig heißt: Jeder Beitrag hängt von einer eigenen Größe ab, und die Energie ist einfach ihre Summe. Dann kürzen sich beim Vergleichen die Faktoren der anderen Beiträge” is wrong as a criterion. Add that each quantity can be changed while all the others stay fixed, with a small example: one bead between two walls has one position contribution, not two. · Reason for the label: the four springs of 3c each have their own elongation and their energies simply add, so they meet the definition, yet the factors do not cancel and 7/2 k_BT is false.
- **blocking** · Model solution 3c · “Der Gleichverteilungssatz gilt nur für Beiträge, von denen jeder eine eigene Größe hat.” Every one of the four springs has its own quantity. The sentence should require that these quantities can vary independently of one another. · Reason for the label: the stated reason does not exclude the case it is meant to exclude.
- **listed** · Goal 2, “Beiträge zählen” · The condition “gleich schmale Abschnitte müssen gleich viele Zustände enthalten” is never shown for differences of positions, and it is never said that a coordinate absent from the energy adds nothing; the gas row lists only “$v_x$, $v_y$, $v_z$” without comment. · Reason for the label: the spring-pendulum row still leads a careful learner to five contributions, and the scoring asks for no such argument.
- **listed** · Goal 1 · “Ein Gas aus gleichen Teilchen ruht als Ganzes” is the only case treated; a gas with a common velocity never appears, although `gauss-reason` (2.25 P) depends on it. · Reason for the label: the task stem states that the co-moving observer sees a resting gas in equilibrium, and the rest is school physics.
- **listed** · Scoring `not-independent` · “weil die Verlängerungen der vier Federn nicht unabhängig sind: Zwischen den festen Wänden legen drei von ihnen die vierte fest” does not say outright whether the bare words “nicht unabhängig” earn the 0.5. · Reason for the label: a careful grader reads the clause after the colon as the required reason.
- **listed** · Scoring `same-energy` · “Begründet, dass die mittlere Energie nicht von der Masse abhängt.” It could say whether “5/2 k_BT contains no m” is enough and whether “stays 5/2 k_BT” alone is not. · Reason for the label: “Begründet” together with the general rule on missing reasons still leads a careful grader to refuse the bare result.
- **note** · Goal 1, “Der Boltzmann-Faktor der Bewegung” · “liefern für jedes $v_x$ denselben Faktor, der sich beim Vergleich kürzt” comes before the text says that the three factors multiply. · Reason for the label: this is only a matter of order.
- **note** · Scoring as a whole · A script without the claim in 1b, 1c, 2c, 3b and 3c still reaches 8.0, so the only test of dependent contributions is optional for passing. · Reason for the label: all three declared indispensable performances remain protected.
- **note** · Scoring `dish-idea` · “Erkennt in der Lageenergie zwei quadratische Beiträge” does not anticipate the correct derivation through rings (equal steps of s²). · Reason for the label: the general rule on equivalent methods covers it, and few learners will take this route.

Verdict: not confirmed

## One question on the corrections

**Yes, the verdict has to change.** Both blocking findings are removed, and I find no new blocking problem.

## 1. The blocking findings

**Goal 2, definition of “unabhängig”: removed.** The script counts four spring extensions and three velocities and answers 3c with 7/2 k_BT. The old criterion supported this. The new one excludes it, because none of the four extensions can change while the other three stay fixed. The bead between two springs also shows that the number of springs is not the number of terms. Such a script, otherwise correct, now loses `not-independent` and gets **9.5**. That is an ordinary error against the lesson, and it costs what the criterion names. The counting core is still protected by `count-terms`.

**Model solution 3c: removed.** The reason given now really excludes the four extensions. For a script that is otherwise complete:

| Answer in 3c | Total |
|---|---|
| “Three extensions determine the fourth” | 10 |
| “Only three positions fix all four” | 10 |
| Only “they are not independent” | 9.5 |
| “Each spring has its own quantity, so 7/2 k_BT” | 9.5 |

## 2. The changed passages

**Physics.** The definition, the two-spring example, the absent coordinate, the flat-dish sentence, the ring route (equal steps of s² are equal areas) and the sentence added to model solution 2a are correct. So is “höchstens die Hälfte”: with 6000 atoms and M portions, M/(6001 − M) < 1 exactly when M ≤ 3000. The q^(E/ε) extension is also correct.

**Teaching and demands.** All three reasons accepted in `not-independent` can be reached from goal 2. The ring route is permitted, not demanded. The flat-dish sentence supplies the counting condition for x and y without giving the mean energy.

**Grading.**
- `same-energy` now separates cleanly. “Stays 5/2 k_BT” gets 0. “My 3k_BT contains no m” gets 0.25, which matches the rule on own values.
- `not-independent` now says that the bare assertion earns nothing.
- `three-directions` has one small tension with the general rule (listed below).

**Ceilings.**

| Missing performance | Calculation | Ceiling |
|---|---|---|
| Width | 1.75 + 2.75 + 3.25 | 7.75 |
| Derivation of ½k_BT | 4.0 + 0.5 + 3.25 | 7.75 |
| Counting | 4.0 + 2.75 + 1.0 | 7.75 |

All stay below 8. The explicit own-value clause in `same-energy` is already contained in the 1.0.

**Languages.** The German and English changed passages have the same meaning.

## 3. The rest of the earlier answer

I see no reason to doubt its results (48 K, 300 to 700 m/s, 9.9·10⁻²² J, about 22, 290 K, 0.35 J). Its remarks on `not-independent`, `same-energy`, the ring route, absent coordinates and card 2 are now dealt with. The points still open are listed below.

## Findings

- **listed** · Scoring `three-directions` · “der Ausdruck $\tfrac32k_BT$ allein genügt” sits uneasily with “Ein Ergebnis ohne erkennbaren Rechenweg […] erhält keine Punkte”, since “allein” could mean “without the number” or “without a derivation”. · Reason for the label: the specific sentence prevails, so a careful grader gives 0.25 for the bare expression, and no ceiling changes.
- **listed** · Goal 1 · “Ein Gas aus gleichen Teilchen ruht als Ganzes” remains the only case treated, although `gauss-reason` concerns a moving jet. · Reason for the label: the task states that the co-moving observer sees a resting gas in equilibrium.
- **listed** · Goal 2 · “Auch bei der Auslenkung $x$ enthalten gleich schmale Abschnitte gleich viele Zustände” covers a single spring pendulum, and nothing shows this for differences of positions, as needed in 3a. · Reason for the label: a careful learner carries it over to spring extensions, and the scoring asks for no such argument.
- **note** · Scoring `dish-idea` · “eine Rechnung mit Ringen” does not say whether the mean of the resulting exponential distribution may simply be quoted, and this block does not derive it. · Reason for the label: few learners will take this route, and the sentence tells the grader that it counts.
- **note** · Scoring as a whole · A script without the claim in 1b, without 1c, 2c, 3b and 3c still reaches 8.0. · Reason for the label: all three indispensable performances remain protected.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions: block 4

I found no blocking divergence, only a few points of style.

## Part A: learner texts

| Place | What I compared | Result |
|---|---|---|
| Header, big question | Course, block and part titles; the question | Same meaning |
| Goal 1: title, goal sentence, opening paragraph | Gas at rest, sign of $v_x$, symmetry, mean stays zero on heating | Same |
| Goal 1: "The Boltzmann factor of motion" | Energy term, cancelling factors, equal intervals, Gaussian, standard deviation, variance, 68 %, $T=m\sigma_x^2/k_B$, product of three factors | Same |
| Goal 1: "The whole curve", "An example" | Normalisation, density, mass, temperatures, widths, peak height | Same |
| Goal 1: "Working backward", "Lighter means faster" | ±424 m/s, 600 K, quarter mass and double width | Same |
| Goal 2: "From width to energy" | Variance, $\tfrac12k_BT$, mass drops out | Same |
| Goal 2: "Other quantities" | Spring, optical axis of the argument, rotation about a fixed wire | Same |
| Goal 2: equipartition paragraph | Conditions, definition of "independent", two springs on one bead, quantity absent from the energy | Same. "Beitrag" is "term" throughout |
| Goal 2: table and following sentence | Headings, both rows, entries, kinetic theory result | Same |
| Goal 2: "An example", "The conditions" | Optical trap, three conditions, $v_x$ against speed $v$, portions, outlook to Part II | Same |
| Pictures (two) | Titles and descriptions: temperatures, peak, width, numbers of terms 3, 2, 2 | Same |
| "Builds directly on" (two), prior knowledge (seven) | Goal titles, identifiers, context rule | Same |

## Closing task

| Place | What I compared | Result |
|---|---|---|
| 1 stem, a, b, c | Data, co-moving observer, what is to be derived and stated, quoted claim, two velocity regions | Same demands |
| 2 stem, a, b, c | Geometry, water layer, buoyancy, data, ban on merely quoting the theorem, faulty argument | Same demands |
| 3 stem, a, b, c | Arrangement of beads and springs, four questions in a, doubled mass, walls and claimed $\tfrac72k_BT$ | Same demands |
| Final instructions, $k_B$ | Showing work, rounding, slip rule, calculator, time limit | Same |
| Practice link | Description, restriction to part (b), licence | Same; see note on the label |

## Model solution, scoring, performances, cards

| Place | What I compared | Result |
|---|---|---|
| Catalog description, grading principle | Pass mark, partial credit, copied data, precedence rule, misconceptions, own values | Same rules |
| Solutions 1a–c, 2a–c, 3a–c | Every step, formula and reason | Same |
| `gauss-reason` (2.25) | Required steps, shifted curve, alternative routes, two exclusions | Same |
| `full-density`, `gas-temperature`, `hotter-gas`, `common-motion` (0.25 each) | Conditions and values | Same |
| `three-directions` (0.5) | Split into 0.25 + 0.25 | Same |
| `dish-idea` (2.25) | One direction suffices, alternative routes, exclusions | Same |
| `dish-temperature`, `one-variable` (0.25 each) | Own value allowed; two sufficient answers | Same |
| `count-terms` (2.25) | Five terms, deduction of 0.25, exclusion | Same |
| `heating-energy`, `double-mass`, `same-energy` (0.25 each) | Own value, required reason, what is not enough | Same. "Begründet, dass" and "Gives a reason why" are resolved alike by the next sentence |
| `not-independent` (0.5) | Three alternative reasons, what is not enough | Same |
| Indispensable performances (three) | Titles, steps, goals, partial points, ceilings | Same |
| Cards (two) | Fronts and backs | Same |

## Recomputation (identical inputs in both editions)

| Place | My result | Text |
|---|---|---|
| $\sigma_x$ at 300 K; at 1200 K | 300 m/s; 600 m/s | agrees |
| Working backward | 599 K | ≈ 600 K |
| Optical trap | $4.14\cdot10^{-15}\,\mathrm{m^2}$; 64 nm | agrees |
| 1a, 1b | 48.0 K; 300 to 700 m/s | agrees |
| 1c | $9.9\cdot10^{-22}$ J; $e^{-3/2}=0.223$ | agrees |
| 2b | 289.9 K | 290 K |
| 3a | $3.45\cdot10^{-21}$ J; 0.345 J | 0.35 J |
| Point total | 10 | agrees |
| Partial points; ceilings | 1.75, 0.5, 1; each 7.75 | agrees |

## Divergences

- **note** · Closing task 2a · „Leite mit dem Boltzmann-Faktor her, wie groß die Lageenergie des Kügelchens bei der Temperatur $T$ im Mittel ist.“ · "Use the Boltzmann factor to derive how large the potential energy of the bead is on average at the temperature $T$." · The meaning is the same, but "derive how large … is" is stiff. Proposed: "Use the Boltzmann factor to derive the mean potential energy of the bead at temperature $T$."
- **note** · Closing task 2c · „Jemand rechnet:“ · "Someone calculates:" · What follows is an argument more than a calculation, and the English verb sounds translated. Proposed: "Someone argues:".
- **note** · Goal 2, "The conditions" · „Merke dir das gut.“ · "Remember this well." · Slightly unidiomatic. Proposed: "Keep this in mind."
- **note** · Model solution 3a · „Im Mittel trägt es $\tfrac52k_BT$.“ · "On average it carries $\tfrac52k_BT$." · "It" follows a sentence about both the system and the energy, so its reference is less clear than "es". Proposed: "On average the system carries $\tfrac52k_BT$."
- **note** · Scoring, `not-independent` · „Der richtige Mittelwert ist nicht verlangt.“ · "The correct mean is not required." · "Mean" on its own is terse and can be misread for a moment. Proposed: "The correct mean energy is not required."
- **note** · Practice link · „Aufgabe 3 (b) · Problem 3 (b)“ · "Problem 3 (b) · Problem 3 (b)" · The English label appears twice. Proposed: show "Problem 3 (b)" once.

English edition: equivalent
