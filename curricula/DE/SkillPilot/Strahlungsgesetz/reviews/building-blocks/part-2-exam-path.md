# Reading of the path · Das ganze Gesetz

| | |
|---|---|
| Block | Das ganze Gesetz (`23871615-35b1-5e18-b4b3-301e35f1f788`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:05822c91f685b4ba8393eeb95187743a7e9785621f2e464d8ca87b8d4de29b45` |
| priorKnowledgeSha256 | `sha256:8a22671b3888cbab17c082aa192e51628e1040c59a862614b92fb11bc7818df9` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Part 1 · The path

**Big question.** "What remains of Planck's law when one of its assumptions is changed?" The learner starts with the three-factor form u = g · n̄ · E, the shell counting, the occupation number and the scaling argument, all from earlier blocks.

## Goal 1: transfer the derivation to other waves and spaces

**What it teaches**
- Ask first which of the three factors a change affects (table).
- Recount the modes, keep the other factors if their assumptions still hold, then read off the classical limit and the temperature dependence by scaling.

**What carries it**
- A complete worked example, flat-world light: quarter ring, g₂ = 2πf/c², u₂, small-x limit, T³ by scaling.
- An explanation of the 4 in T⁴: three from the directions because f ∝ r, one from hf.
- A short sound example (three polarisations, speed v).
- A partial example for dispersive waves: start from r = 2L/λ, insert λ(f), take Δr from the slope.

**What the learner can do afterwards.** Recount modes in another dimension, with another number of polarisations or another speed. Set up the count for a nonlinear dispersion. Obtain the T-power by scaling, using the prior scaling goal.

**Is the step to the general method explicit?** Largely. The table and the sequence "recount, take over, what follows" give a usable method.

**Weaknesses**
- The dispersive case stops at r and Δr. There is no ΔN, no g(f), no u and no T-dependence. So the learner never sees a nonlinear dispersion change the power of f in g, and with it the exponent of T. The sentence "f is proportional to the radius" points to this, but the consequence of dropping it is not worked through.
- The sound paragraph says the result and T⁴ hold "only" at low temperature. It does not say what happens otherwise. A finite number of modes and the high-temperature behaviour are not treated.
- The goal is dense: 2D light, scaling, the origin of T⁴, crystal sound, dispersion and a different occupation rule.
- The occupation-rule remark (1/(eˣ+1)) and the third table row are side material. The goal text itself says it is about the first row. The condition "particles created and destroyed freely like photons" has no contrasting case, so the learner cannot tell what it excludes.

## Goal 2: test a radiation law and find the error

**What it teaches**
- Four checks: units, small x, large x, scaling.
- A failed check refutes a formula; a passed one does not prove it.
- A labelled approximation is not an error.
- A measurement detects an error only where the deviation exceeds its precision.

**What carries it**
- Case 1: f² instead of f³, caught by units and scaling.
- Case 2: a missing factor 8, caught by the small-x limit and traced to mode counting.
- A numerical example with the classical law and 5 % precision.

**What the learner can do afterwards.** Check a final formula, narrow down the type of error, and judge which measurement would expose it.

**Is the step to the general method explicit?** Yes for checking a result. Only partly for the rest of the goal statement ("determine the faulty step and correct it").

**Weaknesses**
- No example goes through a derivation line by line. Separating the step where an error is made from steps that only carry it forward is never shown.
- Both cases are a wrong power or a constant factor. There is no case with a wrong dimensionless function (a wrong occupation number), and none with two errors at once.
- The checks use the reference values of 3D light in vacuum (8πf²k_BT/c³, 8πhf³/c³, a³, energy per volume), and the text does not say they are specific to it. It also says a failed check "surely refutes" a formula as a general law. The correct flat-world law from goal 1 fails checks 1 to 4 as worded. A learner coming straight from goal 1 could be confused. Nothing says that the reference values must be rebuilt for another system.

## Order

Goal 2 does not depend on goal 1. The order transfer then checking is workable: task 1 needs goal 1 and task 3 needs goal 2. But the two goals are not connected. The laws derived in goal 1 are never checked with the tools of goal 2. That link would have shown which parts of the checks are general (units, limits, scaling as methods) and which are special (the numbers and powers).

# Part 2 · Solution of the closing task

## 1. The fluttering layer

### a) Derivation

**Counting.** The edge displacement is zero, so a whole number of half-waves fits along each edge. A mode is a pair (m_x, m_y) of positive integers, with r = √(m_x² + m_y²) = 2L/λ.

From f = β/λ² follows λ = √(β/f), so r = 2L·√(f/β).

The band width in r is Δr ≈ r′(f)·Δf = L·Δf/√(βf).

The points lie in a quarter ring (both numbers positive), with one oscillation direction:

ΔN ≈ ¼ · 2πr · Δr = (π/2) · 2L√(f/β) · L/√(βf) · Δf = (π/β) · L² · Δf

Per area and bandwidth: **g = π/β**, independent of f.

**The three factors**
- **Mode density changes:** two spatial directions instead of three, one polarisation instead of two, and f ∝ 1/λ² instead of f = c/λ. The result is π/β instead of 8πf²/c³.
- **Mean occupation is unchanged:** any number of quanta per mode, each further one costing hf. So n̄ = 1/(e^{hf/(k_BT)} − 1).
- **Energy per quantum is unchanged:** hf.

**u(f,T) = (π/β) · hf/(e^{hf/(k_BT)} − 1)**

The unit of π/β is s/m². Times J this gives J/(m²·Hz), as required.

### b) Band 0.95 to 1.05 THz at 10 K

I use the band middle, f = 1.00·10¹² Hz, with Δf = 1.0·10¹¹ Hz.

- hf = 6.626·10⁻²² J
- k_BT = 1.38·10⁻²² J
- x = 4.80
- n̄ = 1/(e^{4.80} − 1) = 1/120.7 = 8.29·10⁻³
- g·Δf = (π/3.0·10⁻⁶)·1.0·10¹¹ = 1.047·10¹⁷ m⁻²
- Number of quanta: 8.68·10¹⁴ m⁻²

**Energy ≈ 8.68·10¹⁴ · 6.626·10⁻²² J = 5.7·10⁻⁷ J/m²** (about 0.57 µJ/m²)

The curve changes by roughly ±20 % across the band, almost linearly. The midpoint value is therefore good to better than 1 %.

### c) From 10 K to 20 K

Heat to aT and look at af. Then x, and so n̄, is unchanged. g does not depend on f, and hf grows by a. So u(af, aT) = a·u(f,T).

The curve becomes a times higher and a times wider, so the area grows by a². For a = 2 the **total energy is 4 times as large**.

For light in a cavity the factor is a⁴ = 16. There f ∝ r in three directions, so the number of modes up to f grows like f³. Here r ∝ √f in two directions, so the number grows like r² ∝ f, only one power. In both cases one more factor comes from hf.

### d) Very high temperature

λ cannot be smaller than about 2d, where d is the atomic spacing. So r = 2L/λ ≤ L/d. There are only finitely many modes, of order (L/d)², roughly the number of atoms. The highest frequency is about β/(4d²).

If k_BT is much larger than h·f_max, every mode has small x. Then n̄ ≈ k_BT/(hf), and each mode holds about k_BT. So **E ≈ N_modes · k_BT ∝ T**.

**There is no catastrophe.** The classical catastrophe arises because infinitely many modes each receive k_BT. Here a finite number of modes each receive a finite energy.

## 2. Light from the early universe

### a)

T = f_max / (5.88·10¹⁰ Hz/K) = 1.60·10¹¹ / 5.88·10¹⁰ K = **2.72 K**

### b)

All wavelengths were 1100 times smaller, so a mode now at f had the frequency f′ = 1100 f. It held the same mean number of photons:

n̄_then(f′) = 1/(e^{hf/(k_BT₀)} − 1) = 1/(e^{hf′/(k_B·1100 T₀)} − 1)

This is the Planck occupation at T₁ = 1100 T₀, and it holds for every mode. The mode density 8πf′²/c³ is independent of the size of the space, and each photon carried hf′. So u_then(f′) = 8πf′²/c³ · hf′/(e^{hf′/(k_BT₁)} − 1), which is a **Planck spectrum with T₁ = 1100 · 2.72 K ≈ 3.0·10³ K**.

## 3. The faulty derivation

### a) Checking result (6) only

**Units.** hf³/c³ gives J·s/m³, which is energy per volume and frequency, and the exponent is dimensionless. The check passes. It says nothing about pure numbers or about the form of the dimensionless function.

**Very small f.** q ≈ 1 − x and 1 − q ≈ x, so q/(1−q)² ≈ 1/x². Then u ≈ 64π f (k_BT)²/(h c³). The correct value is 8πf²k_BT/c³. The result is too large by 8/x: it has the wrong power of f and of T, and h does not cancel. So the occupation part is wrong for small x.

**Very large f.** q/(1−q)² ≈ q, so u ≈ (64πhf³/c³)·e^{−x}. The exponential fall is right, but the prefactor is 8 times too large. This reveals a pure number factor, pointing to the mode counting. The error in the occupation is invisible here.

### b) The steps

**(1)** is correct.

**(2)** is **an error**. The half-wave numbers are positive, so only one octant of the shell counts: ⅛·4πr²Δr = (π/2)r²Δr.

**(3)** only carries the error forward. Two polarisations are right and the conversion is right. Correctly it gives g = 8πf²/c³.

**(4)** is **an error**. qⁿ is only the weight, relative to the empty mode. The probabilities must add to 1, but 1 + q + q² + … = 1/(1−q). Correctly P(n) = (1−q)qⁿ.

**(5)** only carries the error forward, since the sum itself is right.

**(6)** hf per photon is right; the result inherits both errors.

**Correct mean photon number.** n̄ = Σ n(1−q)qⁿ = (1−q) · q/(1−q)² = q/(1−q) = 1/(e^{hf/(k_BT)} − 1)

**Correct law.** u_f = (8πf²/c³) · hf/(e^{hf/(k_BT)} − 1)

### c) Measurements at 1500 K

Here k_BT = 2.07·10⁻²⁰ J. The wrong formula divided by the correct one is 8/(1−q).

| f | x | q | factor from (4), 1/(1−q) | total factor |
|---|---|---|---|---|
| 3 THz | 0.096 | 0.908 | 10.9 | about 87 |
| 30 THz | 0.96 | 0.383 | 1.62 | about 13 |
| 200 THz | 6.40 | 0.0017 | 1.0017 | about 8.0 |

The value at 200 THz **reveals the error in step (2)**, a factor 8 with 2 % precision. It **does not reveal the error in step (4)**, because 0.17 % is far below 2 %.

**Next measurement: 3 THz.** There x is small and the normalisation error is largest (factor about 11). It also tests the classical limit. 30 THz would detect it too (62 %), but less strongly.

## Methods

I needed nothing beyond the block, the listed priors and school mathematics. The band calculation in 1b follows the stepwise method of the closing-task-only goal on computing with Planck's law. The other places where a specialist might use an integral or a density of states are covered by scaling and ring counting.

# Part 3 · Gaps

**Blocking gaps: none.** I found no item that needs knowledge outside this block, the listed prior knowledge and school mathematics and physics.

**Minor points.** These are inferences the path does not rehearse; the ingredients are all available.

1. **Task 1d: finite number of modes and E ∝ T.**
   - The learner must turn a shortest wavelength into a largest r, hence finitely many modes, then apply k_BT per mode.
   - r = 2L/λ and the small-x limit are available, and the catastrophe goal supplies the contrast.
   - Neither learning goal of this block teaches a cut-off or the high-temperature behaviour of a finite system. The sound paragraph only says where its result stops being valid.
   - Severity: minor, but this is the least prepared item.

2. **Task 3b: separating original errors from carried-over ones.**
   - Goal 2 promises finding the faulty step but shows no line-by-line example and no case with two errors.
   - The content needed (octant, normalisation of P(n)) is solid prior knowledge.
   - Severity: minor.

3. **Task 1a to c: completing the dispersive case.**
   - Goal 1 stops at Δr. The learner must finish g, notice that it no longer depends on f, and scale.
   - The prior scaling goal explicitly covers a different power of f.
   - Severity: minor; this is reasonable transfer.

4. **Task 2b: using scaling in reverse.**
   - Here the occupation is held fixed and the temperature is inferred. The learner also has to carry a mode through a growing space.
   - The task states the key assumption, and the mode density is known to be independent of size.
   - Severity: minor.

**Observation on coverage.** Task 2 rests almost entirely on earlier blocks (displacement law and scaling) and exercises neither of this block's two goals directly. The linked practice, MIT 8.044 Exam 4 (2004), Problem 1, was not assessed.

## Call 2 · part A, the answer of call 1 and part B

# 1. Comparison with the official solution

| Item | My solution | Official solution | Judgement |
|---|---|---|---|
| 1a count | Quarter ring, Δr from the slope, g = π/β | Quarter disc up to f, N = πL²f/β, g = π/β | Both right. The disc route is shorter. |
| 1a factors and law | Same | Same | Agree |
| 1b | 5.7·10⁻⁷ J/m² | 5.8·10⁻⁷ J/m² | Agree within rounding. The unrounded mid-band value is 5.75·10⁻⁷, and the band integral is about 5.78·10⁻⁷. |
| 1c | ×4, light ×16, argued by the growth of the mode number | ×4, light ×16, argued by the growth of the mode density | Equivalent |
| 1d | Finitely many modes, E ∝ T, no catastrophe | Same | Agree |
| 2a | 2.72 K | 2.7 K | Agree |
| 2b | Occupation at 1100 f gives T₁ ≈ 3.0·10³ K | Same | Agree |
| 3a | Units pass; small f gives 64πf(k_BT)²/(hc³); large f is 8 times too large | Same | Agree |
| 3b | Errors in (2) and (4) | Same | Agree on substance. For the placing of the octant error, see section 3a. |
| 3c | 200 THz shows the factor 8 but not (4); measure at 3 THz | Same | Agree |

I found no mathematical or physical error in the official solution or the scoring steps. They fit the task text.

# 2. Grade of my first solution

| Step | Earned |
|---|---|
| `layer-law` | 3.25 / 3.25 |
| `layer-factors` | 1 / 1 |
| `layer-energy` | 1 / 1 |
| `layer-scaling` | 1.75 / 1.75 |
| `layer-hot` | 1.25 / 1.25 |
| `background-temperature` | 0.5 / 0.5 |
| `background-stretch` | 2 / 2 |
| `check-units` | 0.5 / 0.5 |
| `test-limits` | 3.25 / 3.25 |
| `repair` | 3.25 / 3.25 |
| `choose-measurement` | 2.25 / 2.25 |
| **Total** | **20 / 20** |

A learner who followed the path and worked this way would pass.

# 3. Fair grading

## (a) Other correct methods

These get full credit, either by the step text or by the equivalence clause:
- **Counting:** ring or disc, or counting first in terms of wavelength.
- **Mean photon number:** Σn·qⁿ/Σqⁿ, the sum of the "at least n" probabilities, or Einstein's balance.
- **Small-frequency check:** showing that the energy per mode is (k_BT)²/(hf) instead of k_BT.
- **2b:** scaling the energy density by 1100³.

**One fair alternative can lose points.** Statement (2) speaks of "Gitterpunkte" in the shell. The course's own counting lesson first equates the points with the volume of the whole shell, and only then applies the factor ⅛. A learner can therefore write: "(2) is true for the whole lattice. The error is in (3), which gives two polarisations to every point, although only positive triples are modes."

`repair` demands that (2) be named as wrong. This script loses 1 point. It may lose another 0.25 for treating a carried-over step as its own error. It then gets 2.0 to 2.25 on `repair`, and 18.75 to 19 in total.

## (b) Small errors

| Slip | Loss | Total |
|---|---|---|
| Factor 2 in the derivative, g = 2π/β, carried into 1b and 1c | 0.5 in `layer-law` | 19.5 |
| k_BT off by a power of ten in 1b | 0.5 in `layer-energy` | 19.5 |
| Square on k_BT dropped in the small-f limit, still judged wrong by the power of f | 0.5 in `test-limits` | 19.5 |
| x = 0.64 instead of 6.4 at 200 THz, conclusion drawn consistently | at most 0.5 in `choose-measurement` | 19.5 |
| Copying slip in the final law of 3b | 0.25 to 0.5 in `repair` | 19.5 to 19.75 |

Small errors are cheap. One borderline case is a count that silently omits the quarter (g = 4π/β). `layer-law` names no partial points.
- Read as a small slip, the script gets 19.5.
- Read as a maintained misconception, `layer-law` gets 0 and the script gets 16.75. The own density still counts in `layer-energy`.

## (c) Omission probes

**`rebuild` (declared: 7.5 partial points, ceiling 16.75)**
- The script writes "β is in m²/s, so g = π/β", does no counting, and is right everywhere else.

| Step | Earned |
|---|---|
| `layer-law` | 0 |
| `layer-factors` | 1 |
| `layer-energy` | 1 (own density counts) |
| `layer-scaling` | 1.75 |
| `layer-hot` | 1.25 |
| `background-temperature` | 0.5 |
| `background-stretch` | 2 |
| `check-units`, `test-limits`, `repair`, `choose-measurement` | 9.25 |
| **Total** | **16.75, fail** |

- With no work at all on the seven listed steps, the total is 9.25.
- The ceiling is correct and attainable. A bare π/β does not get around `layer-law`.

**`examine` (declared: 2.75 partial points, ceiling 16.75)**
- The script checks units, does no limit check in 3a, and answers 3c fully.
- `check-units` 0.5, `test-limits` 0, `choose-measurement` 2.25, other steps 14. Total **16.75, fail**.
- With no work on all three steps, the total is 14.
- The inverse direction needs care. In 3c the script may say that at 200 THz formula (6) is 8 times too large. A grader could take this as the large-frequency check. `test-limits` would then get 3.25 − 1.25 = 2.0, and the total would be 18.75.
- The wording excludes this, because it is a mere comparison with the finished Planck law. Under that reading the ceiling holds.

**`correct` (declared: 0 partial points, ceiling 16.75)**
- The script names (2), states Planck's law from memory and calls the denominator in (6) wrong. It neither addresses the normalisation nor derives n̄.
- `repair` gets 0 and everything else 16.75. In 3c it can still use the ratio 8/(1−q) between (6) and Planck's law. Total **16.75, fail**.
- The ceiling is correct and attainable.

No script that entirely omits one of these three can pass. Goal 1 has `rebuild`, and goal 2 has `examine` and `correct`, so every goal has a performance whose omission fails. Some further parts can be missed by a passing script; they are listed as notes below.

# 4. Gaps again

Neither the official solution nor the rubric uses anything beyond what is taught, listed as prior knowledge, or school mathematics and physics.

Changes to my first gap list:
- **1d:** stays. It is still the least prepared item.
- **Separating original from carried-over errors (3b):** stays. The rubric scores this distinction.
- **Completing the dispersive case:** stays as a minor point. The official disc route is not shown in goal 1, but the ring route is explicitly credited.
- **Scaling in reverse (2b):** withdrawn. Reading the occupation at 1100 f is enough.

# 5. Cards

The block has no cards, so there is nothing to check.

## Findings

- **blocking (C)** · step `repair` · A script that calls (2) true for the full lattice and places the missing factor ⅛ in (3) loses 1 to 1.25 points, although it finds and corrects the error. The course's own lesson counts the whole shell first and applies ⅛ afterwards. · Reason for the label: a fair alternative that rests on the taught route can lose points.
- **listed (E)** · step `test-limits` · The remark in 3c that (6) is 8 times too large at 200 THz could be read as the large-frequency check, giving 18.75 to a script that did no limit check in 3a. · Reason for the label: the clause excluding a mere comparison with the finished Planck law covers this case, so a careful grader gives 0.
- **listed (E)** · step `layer-law` · The step has no partial points and does not say whether a count without the quarter is a small slip (19.5) or a misconception (16.75). · Reason for the label: the general rule on maintained misconceptions lets a careful grader treat a wrong count as more than a calculation slip, and neither reading lets a script without any counting pass.
- **listed (F)** · Ein Strahlungsgesetz prüfen und den Fehler in seiner Herleitung finden · The reference values of the four checks hold only for light in three dimensions, and this is not said. The correct flat-world law from the first goal would fail them as worded. · Reason for the label: the constants 8π and c make the setting recognisable, and no item of the closing task is led to a wrong result.
- **note** · Ein Strahlungsgesetz prüfen und den Fehler in seiner Herleitung finden · No worked example goes through a derivation to locate the faulty step and separate it from steps that only carry the error on. · Reason for the label: the prior knowledge on the octant and on normalisation is enough to do this.
- **note** · Die Herleitung auf andere Wellen und andere Räume übertragen · The example with wavelength-dependent speed stops at r and Δr and never reaches the mode density or the temperature dependence. · Reason for the label: the learner can finish it with the taught counting and the prior scaling goal.
- **note** · task item 1d · The path never practises a shortest wavelength, a finite number of modes or the high-temperature limit of such a system. · Reason for the label: r = 2L/λ, the small-x limit and the catastrophe goal are enough for the inference.
- **note** · step `layer-scaling` · A script can skip the temperature dependence, which is part of the first goal, and still pass with 18.25. · Reason for the label: it is a further part of the goal that is asked and scored, not the core of its performance.
- **note** · step `test-limits` · A script can skip one of the two limits, including the small-frequency end that exposes the occupation error, and still pass with 18.75. · Reason for the label: the performance is not omitted entirely.
- **note** · task item 3 · The scaling check taught in the second goal is not asked anywhere in the faulty-derivation task. · Reason for the label: an unasked part of a lesson does not affect whether the indispensable performances are proven.
- **note** · Die Herleitung auf andere Wellen und andere Räume übertragen · The part on a different occupation rule is not asked in the closing task. · Reason for the label: the core of the goal, recounting modes for other waves, is tested.
- **note** · step `background-stretch` · The task asks to show a Planck spectrum, but full points need only the occupation and the temperature, not the mode density or the photon energy. · Reason for the label: the asked result is scored, and only a supporting part of the argument carries no points of its own.
- **note** · general · The two background steps are listed under `rebuild` although they involve no mode counting, and task 2 rests mainly on earlier blocks. · Reason for the label: the declared partial points already give these steps in full, so the ceiling stays correct.

Verdict before the correction: not confirmed

## One question on the correction

The author worked the blocking finding into the scoring. A fresh session of the same reader got the answer above, the changed passages in both languages and the current block.

## Step `repair`, German, now (3.25 points)

Erkennt, dass die Wahrscheinlichkeiten $q^n$ in (4) zusammen nicht $1$ ergeben, und leitet $\bar n$ richtig her, mit $P(n)=(1-q)\,q^n$ und der Summe aus (5) oder über $\bar n=q\,(1+\bar n)$. Findet das fehlende Achtel der Schale in (2) oder (3) und berichtigt es. Gibt das richtige Gesetz an. Bleibt das fehlende Achtel unbemerkt, kostet das $1$. Je $0{,}25$ kostet es, wenn das Gesetz am Ende fehlt und wenn offenbleibt, dass die übrigen Schritte nur weiterrechnen. Wird die fehlende Normierung nicht erkannt und mit eigener Herleitung berichtigt, gibt es keine Punkte.

## Model solution of 3 b), German, now

b) Schritt (2) ist falsch. Die Halbwellenzahlen sind positiv, deshalb zählt nur ein Achtel der Kugelschale, $\tfrac18\cdot4\pi r^2\,\Delta r$. Mit den zwei Polarisationen sind es $8\pi f^2/c^3$ Moden. Wer (2) auf alle Gitterpunkte bezieht, nennt den Schritt richtig und findet denselben Fehler in (3). Schritt (4) ist falsch. $q^n$ ist nur das Verhältnis zur leeren Mode, $P(n)/P(0)$. Als Wahrscheinlichkeiten ergäben $1+q+q^2+\ldots$ zusammen mehr als $1$, und die Mode wäre schon mit der Wahrscheinlichkeit $1$ leer. Die Wahrscheinlichkeiten ab einem Photon ergeben zusammen $q$-mal die Summe aller, also ist $P(0)=1-q$ und $P(n)=(1-q)\,q^n$. Mit diesem Faktor wird aus der Summe in (5) $\bar n=(1-q)\cdot\dfrac q{(1-q)^2}=\dfrac q{1-q}=\dfrac1{e^{hf/(k_BT)}-1}$. Dasselbe folgt aus $\bar n=q\,(1+\bar n)$. Die übrigen Schritte rechnen mit den Fehlern nur weiter. Richtig ist $u_f=\dfrac{8\pi f^2}{c^3}\cdot\dfrac{hf}{e^{hf/(k_BT)}-1}$.

## Step `repair`, English, now (3.25 points)

Recognizes that the probabilities $q^n$ in (4) do not add up to $1$, and derives $\bar n$ correctly, with $P(n)=(1-q)\,q^n$ and the sum from (5) or through $\bar n=q\,(1+\bar n)$. Finds the missing eighth of the shell in (2) or (3) and corrects it. States the correct law. If the missing eighth goes unnoticed, that costs $1$. It costs $0.25$ each if the law at the end is missing and if it remains open that the other steps only carry the errors on. If the missing normalization is not recognized and corrected with the learner's own derivation, there are no points.

## Model solution of 3 b), English, now

b) Step (2) is wrong. The half-wave numbers are positive, so only one eighth of the spherical shell counts, $\tfrac18\cdot4\pi r^2\,\Delta r$. With the two polarizations there are $8\pi f^2/c^3$ modes. Anyone who relates (2) to all lattice points calls the step correct and finds the same error in (3). Step (4) is wrong. $q^n$ is only the ratio to the empty mode, $P(n)/P(0)$. As probabilities, $1+q+q^2+\ldots$ would add up to more than $1$, and the mode would already be empty with the probability $1$. The probabilities from one photon upward add up to $q$ times the sum of all of them, so $P(0)=1-q$ and $P(n)=(1-q)\,q^n$. With this factor, the sum in (5) becomes $\bar n=(1-q)\cdot\dfrac q{(1-q)^2}=\dfrac q{1-q}=\dfrac1{e^{hf/(k_BT)}-1}$. The same follows from $\bar n=q\,(1+\bar n)$. The other steps only carry the errors on. The correct law is $u_f=\dfrac{8\pi f^2}{c^3}\cdot\dfrac{hf}{e^{hf/(k_BT)}-1}$.

## Answer to the question

**Blocking finding of the earlier answer**

There was one, on step `repair`: a script that calls (2) true for the whole lattice and places the missing eighth in (3) lost 1 to 1.25 points.

It is resolved in both languages. The step now accepts "(2) oder (3)" / "(2) or (3)", and model solution 3 b) describes this reading. Such a script, otherwise correct, gets 3.25 on `repair`. It also no longer risks losing 0.25 for treating a carried-over step as an error, because on this reading (3) is where the error is made.

**Changed passages**

Correctness: 4πr²Δr with r = 2Lf/c and two polarizations gives 64πf²/c³ per volume and bandwidth, and the eighth gives 8πf²/c³. Statement (2) is true if it refers to all lattice points, so both placements are defensible. P(n) = (1−q)qⁿ, n̄ = q/(1−q), the alternative n̄ = q(1+n̄) and the final law are also correct.

Grading: the accepted places for the eighth, the deductions and the zero-point condition are clear enough for two careful graders to agree.

Equivalence: the German and English versions of both the step and model solution 3 b) say the same.

**Points and indispensable performances**

The steps still add up to 20, with 3.25 for `repair`.

- `rebuild`: without own mode counting, `layer-law` gives 0, so the maximum is 16.75.
- `examine`: without any limit check in 3a, `test-limits` gives 0, so the maximum is 16.75.
- `correct`: without recognizing and correcting the normalization, `repair` gives 0, so the maximum is 16.75. This holds even if the script finds the missing eighth.

All three stay below the pass mark of 17. A script that corrects the normalization but misses the eighth can reach 19. It still finds and corrects an error with its own derivation, so it does not lack the performance.

**Notes**

- note: The German model solution 3 c) still says "Der Faktor 8 aus (2)", although the error may now be placed in (3). `choose-measurement` names no step, so no score changes. "aus (2) oder (3)" would be consistent. I was not given the English 3 c), so check it too.
- note: "If the missing eighth goes unnoticed" could be tied more explicitly to the sentence before it, for a script that writes the correct 8π law without saying where the eighth was lost. Read together with "Finds the missing eighth of the shell in (2) or (3)", that script has not found it there. "If the eighth is not found in (2) or (3)" would remove any doubt, with the matching change in German.
- note: "The other steps only carry the errors on" is slightly loose, since (1) is simply correct, and so is (2) when the error is placed in (3). The intended meaning, the steps that calculate with an error, is still recognizable.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared the two editions item by item. I found no divergence in meaning, numbers, formulas, conditions or scoring.

## Frame

- **Big question:** Both ask what remains of Planck's law when one assumption changes.
- **Images:** "Only one factor changes" has the same two routes, shell versus ring, and the same unchanged occupation and photon energy. "Four quick checks" has the same four checks and the same note under each.
- **Prior-knowledge lists:** Both have the same 28 secured goals and 7 task-only goals, with matching IDs and order.
- **Linked practice (MIT 8.044 Exam 4 of 2004, Problem 1):** Same parts, same angular-frequency warning, same "try it first" instruction, same source and licence.

## Block goals

**Transfer the derivation**
- The goal statement and all three table rows match.
- The at-most-one example gives the same weights and the same mean occupation, with the plus sign in the denominator.
- The flat-world count matches: quarter ring, one vibration direction, g₂ = 2πf/c². By hand, (π/2)(2Lf/c)(2L/c) = 2πfL²/c².
- The linear low-frequency behaviour and T³ growth match.
- The sound case matches: 12πf²/v³, and validity only at low temperature.
- The dispersion case matches: λ = K/f², r = 2Lf²/K, Δr ≈ 4LfΔf/K, with the same wavelength condition.

**Check a radiation law**
- The goal statement and the four checks match.
- Both worked faulty formulas match, including the missing frequency, the factor of one eighth and the r = Lf/c example.
- The statements on what passing or failing a check proves, and on omitting the −1, have the same logical direction.
- The measurement example has the same values and conclusions.

## Prior-knowledge goals

Each was compared for statement, formulas, numbers, conditions and negations.

| Goal (English title) | Result |
|:---|:---|
| Boltzmann factor comparison | Same ratios, scaling cases and limits |
| Probabilities from ratios | Same table, mean energy and fraction-ratio caution |
| States of equal energy | Same degeneracy rule and carbon monoxide values |
| Counting reservoir ways | Same setup, counts and assumption |
| Large reservoir | Same giver/taker rule, fractions and model limit |
| Exponential function | Same functional equation and check values |
| Gas density with height | Same argument, β and numbers |
| β = 1/(k_BT) | Same two routes and signs |
| Velocity distribution width | Same Gaussian, σ values and reverse calculation |
| k_BT/2 per quadratic term | Same conditions, table and example |
| Speed distribution | Same geometry factor and band comparison |
| Most probable speed | Same derivative and interpretation |
| Speed-curve scaling | Same scaling law and example |
| Energy in a band | Same height/area distinction and values |
| Oven spectrum depends on temperature | Same thought experiment and negations |
| Hole as black body | Same reflection estimate and emission statement |
| Three factors | Same product and mean-occupation example. "gerade" and "At a given moment" agree |
| Standing waves in a cube | Same derivation and example |
| Counting with a shell | Same boundary rule, factors and example |
| Density of modes | Same derivation and values |
| Classical prediction | Same law and table |
| Infinite energy | Same factor of eight and convergence caveat |
| Energy steps of a mode | Same x cases and frozen modes |
| Probability of n photons | Same distribution and "at least / at most" results |
| Mean number of photons | Same derivation and limits |
| Planck's law from three factors | Same assumptions and zero-point remark |
| Peak from limiting cases | Same table and error directions. The "not either-or" remark and the classical-limit check carry the same meaning |
| Planck-curve scaling | Same a³ and a⁴ results, displacement law, σ and fallacies |
| Energy, photon number, temperature (task only) | Same steps and inverse calculation |
| Temperature from the peak (task only) | Same method, accuracy and presuppositions |
| Effective temperature (task only) | Same formula, gray body and star example |
| Frequency to wavelength (task only) | Same conversion, table and two displacement laws |
| Absorption and emission balance (task only) | Same balance and argument |
| Planck's law from the balance (task only) | Same coefficient conditions and results |
| Amplification (task only) | Same inversion condition, its one-state restriction and pumping |

## Task items

The instructions match on the work requirement, equivalent methods, rounding, the 0.5-point slip cap, follow-through, calculator use, the absence of a time limit, and the constants.

| Item | Question and solution | Hand check (holds for both) |
|:---|:---|:---|
| 1a | Match | Quarter circle gives a density of π/β |
| 1b | Match | x = 4.80, mean occupation ≈ 0.0083, energy ≈ 5.8·10⁻⁷ J/m² |
| 1c | Match | 2 × 2 = 4, compared with 16 for light |
| 1d | Match | Finite number of modes, energy proportional to T |
| 2a | Match | 1.60·10¹¹ / 5.88·10¹⁰ ≈ 2.72 K |
| 2b | Match | 1100 × 2.72 ≈ 3.0·10³ K |
| 3a | Match | Units pass, low-frequency limit fails, high-frequency prefactor is 8 times too large |
| 3b | Match | Errors in (2) and (4); (3), (5) and (6) only carry them on |
| 3c | Match | q ≈ 0.0017 at 200 THz; 1/(1−q) ≈ 11 at 3 THz and ≈ 1.6 at 30 THz |

## Scoring rules

**General rules:** Both give credit for evidence anywhere and allow partial credit only where named. Both give nothing for bare or copied results. The precedence of "no points" conditions, the treatment of maintained misconceptions and the own-values exception also match.

| Step | Points in both | Criteria, partial credit and exclusions |
|:---|:---|:---|
| `layer-law` | 3.25 | Match, including zero without the learner's own count |
| `layer-factors` | 1 | 0.5 + 0.25 + 0.25, two of three reasons suffice |
| `layer-energy` | 1 | 0.5 + 0.5, own density counts in full |
| `layer-scaling` | 1.75 | 1.25 + 0.5, mode-counting alternative accepted |
| `layer-hot` | 1.25 | 0.5 + 0.5 + 0.25 |
| `background-temperature` | 0.5 | Match |
| `background-stretch` | 2 | 1 + 0.5 + 0.5 |
| `check-units` | 0.5 | Match |
| `test-limits` | 3.25 | Missing one end costs 1.25; examining neither end earns 0 |
| `repair` | 3.25 | Same deductions (1; 0.25 each) and same zero condition |
| `choose-measurement` | 2.25 | 0.5 + 0.75 + 1 |

The steps add to 20 points and the pass mark is 17 in both.

## Performances and ceilings

| Performance | Ceiling check (identical in both) |
|:---|:---|
| `rebuild` | Its steps total 10.75. Without `layer-law`, 7.5 remain. 20 − 10.75 + 7.5 = 16.75 |
| `examine` | Its steps total 6. Without `test-limits`, 2.75 remain. 20 − 6 + 2.75 = 16.75 |
| `correct` | `repair` is worth 3.25 with 0 partial points. 20 − 3.25 = 16.75 |

All three ceilings are below 17, and each performance is linked to the same goal in both editions.

**Cards:** Neither edition has any.

## Divergences
None.

English edition: equivalent
