# Reading of the path · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`ac6db76c-2192-58c5-ba0b-fef096e0cb8a`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:9b86f34835c50b93adbc3783c57f27ff7dbe71af77185463f921a77129a88bf8` |
| priorKnowledgeSha256 | `sha256:f59685d01ee41e5516a0dac7890a3afb0071b61b2f441e993ed59bb2ac079b6e` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Part 1 · The path

**From the big question.** Prior knowledge gives a bell curve for v_x with its peak at zero. The block's question exposes the tempting wrong conclusion that many particles are therefore nearly at rest. Goal 1 answers it, goal 2 locates the peak, and goal 3 shows how the curve changes with temperature.

## Goal 1: speed distribution from geometry and Boltzmann factor

- **Teaches:** p(v) = C·v²·exp(−mv²/(2k_BT)) as the number of states in a speed interval times the weight per state.
- **Carried by:**
  - The particle flying straight up (v_x = 0, speed 500 m/s).
  - The arrow picture in velocity space and the spherical shell of volume 4πv²Δv.
  - The rule "number times Boltzmann factor" for states of equal energy.
  - The comparison of equally wide bands at 200, 400 and 800 m/s.
- **Learner can then:** derive the 3D speed distribution, compare two narrow bands numerically, and explain why the density vanishes at v = 0 and has a peak in between.
- **Example to general method:** partly explicit.
  - "Zustände zählen / Gewichten" is a usable two-step recipe, and the text warns that for another number of directions one must count anew.
  - No recount is ever carried out (no circle or ring).
  - The recipe is shown only in velocity space with a quadratic energy. It is not restated as "for any quantity: count the states in an interval, then multiply by the factor".
  - "Merke dir die Bauweise" generalises the shape (growth against exponential decay) more than the procedure.

## Goal 2: most probable speed

- **Teaches:** v_p = √(2k_BT/m), its reading as a balance between gain in states and Boltzmann loss, the inverse reading for T or m, and that mode, mean and root-mean-square differ.
- **Carried by:** the worked derivative with product and chain rule, the sign change, and the nitrogen value.
- **Learner can then:** find the maximum of a count-times-factor distribution and interpret it.
- **Example to general method:** explicit ("ableiten, null setzen, Vorzeichenwechsel prüfen", including for slower-growing state counts).
- **Weak spot:** the last paragraph only asserts that the mean lies above the peak and that the root of the mean of v² lies higher still. The asymmetry argument makes the first plausible. Nothing available in the block supports the second, since equipartition is secured only for the closing task.

## Goal 3: scaling with temperature

- **Teaches:** how to get the curve at another temperature without recomputing it. At a²·T, speeds are multiplied by a and heights divided by a, and area fractions are preserved.
- **Carried by:** the factor-4 example (422 → 844 m/s), the unchanged 43 % fraction, the argon example, and the contrast with the v_x curve.
- **Learner can then:** predict peak, width, height and fractions after heating.
- **Example to general method:** explicit. It gives both the formula and the principle (change two quantities together so that the decisive combination stays the same).
- **Risk:** the boxed formula with a² is specific to quadratic energy. A learner who memorises the formula rather than the principle will misapply it to a linear energy (closing task 1d).

## Order

The order helps. Each goal uses the previous result, and the big question is answered early, in goal 1. Goal 3 returns to the contrast between the v_x curve and the speed curve, which closes the loop. I see no place where the order hurts, and no step depends on a later goal.

# Part 2 · My solution of the closing task

k_BT at 1.0·10⁻⁴ K is 1.38·10⁻²⁷ J. At 300 K it is 4.14·10⁻²¹ J.

## 1 a)

- **Counting.** The atoms move in a plane, and equally large pieces of area hold equally many states. All places with distance between r and r+Δr form a ring of area about 2πr·Δr, so the number of states grows with r.
- **Weighting.** Every place in the ring has nearly the same energy Fr, hence the factor exp(−Fr/(k_BT)).
- **Velocity.** Its distribution is the same at every place, so it contributes the same factor for every r and goes into the constant.

**p(r) = C · r · exp(−Fr/(k_BT))**

## 1 b)

Let α = F/(k_BT). Then p′(r) = C·exp(−αr)·(1 − αr).

This is zero at r = 1/α, and it changes sign from plus to minus there, so it is a maximum.

**r_p = k_BT/F** = 1.38·10⁻²⁷ J / 4.6·10⁻²⁴ N = 3.0·10⁻⁴ m = **0.30 mm**

## 1 c)

- A single area piece is most probable in the middle, because the energy is lowest there. That is what the photo shows.
- "Distance r" means a whole ring, and near the centre the ring is tiny (p → 0 as r → 0). The most probable distance is where the growing number of places and the falling factor balance.
- In a gas it is the same. Each velocity component is most often zero, and a single cell of velocity space is most probable at v = 0. But the shell of small speeds has almost no volume, so hardly any particle is nearly at rest.

## 1 d)

r_p is proportional to T, so **T = 2.0·10⁻⁴ K**.

Compare at doubled distance and doubled temperature:

p_2T(2r) = C′ · 2r · exp(−F·2r/(k_B·2T)) = (2C′/C) · p_T(r)

The factor 2C′/C is the same for all r, so the shape is unchanged and every point moves to twice the distance. The area stays 1. The curve is therefore **twice as wide and half as high**: p_2T(2r) = p_T(r)/2.

## 1 e)

- **Fraction: 26 %.** Each interval becomes twice as wide and half as high, so its area is unchanged. The part below r_p maps onto the part below 2r_p.
- **Check** (not required): 1 − 2/e = 0.264.
- **Speed: √2 ≈ 1.41 times.** The decisive combination for speed is mv²/(k_BT), so speeds scale with √T. For distance it is Fr/(k_BT), so distances scale with T. The reason is that the kinetic energy is quadratic in v, while the trap energy is linear in r.
- **In the plane** the speed distribution is proportional to v·exp(−mv²/(2k_BT)), with its peak at √(k_BT/m), not at the 3D value √(2k_BT/m). The factor √2 is the same either way.

## 2

Ratio (ring at 0.15 mm) to (ring at 0.75 mm):

(0.15/0.75) · exp((0.75 − 0.15)/0.30) = 0.2 · e² = 0.2 · 7.39 = 1.48

**The inner ring holds about 1.5 times as many atoms.**

## 3 a)

The atoms do not disturb each other, so the ratio of atom numbers equals the ratio of probabilities:

N_surface/N_step = 500 · exp(−ΔE/(k_BT))

- ΔE/(k_BT) = 2.0·10⁻²⁰ / 4.14·10⁻²¹ = 4.83
- exp(−4.83) = 0.00798
- 500 · 0.00798 = 3.99

**About 4.0·10³ atoms are on the surface.**

## 3 b)

- The crystal gives up ΔE as heat: ΔS = −ΔE/T = −2.0·10⁻²⁰ J / 300 K = **−6.7·10⁻²³ J/K**.
- With S = k_B·ln Ω and P₂/P₁ = Ω₂/Ω₁: P₂/P₁ = exp(ΔS/k_B) = exp(−4.83) = 0.0080.
- A single surface state is therefore **about 125 times rarer** than a step state.
- There are 500 surface states per step state, and 500 · 0.0080 ≈ 4. About 80 % of the atoms are on the surface, because the number of states more than compensates for the factor.

## 3 c)

500 · exp(−ΔE/(k_BT)) = 1, so T = ΔE/(k_B·ln 500).

With ln 500 = 6.21: T = 2.0·10⁻²⁰ / (1.38·10⁻²³ · 6.21) K = **233 K**.

## 4

- **The claim:** ½mv_p² = ½m·(2k_BT/m) = k_BT = 4.14·10⁻²¹ J.
- **Counting contributions:** there are three quadratic terms (v_x, v_y, v_z), so the mean is (3/2)k_BT = **6.21·10⁻²¹ J**. The claim is too small by a factor of 1.5.
- **Why:** the mean energy is set by the mean of v², not by the square of the most probable speed. The distribution is lopsided, with fast atoms in a long tail, so the mean of v² is 3k_BT/m, larger than v_p² = 2k_BT/m.
- **Atom on the surface:** the terms are v_x, v_y, the perpendicular velocity and the perpendicular displacement. Four terms give **2k_BT = 8.28·10⁻²¹ J** at 300 K. This excludes the constant binding offset.

**Methods.** I needed nothing outside this block and the listed prior knowledge. Items 3 b) and 4 use the two goals reserved for the closing task (entropy and equipartition). The only integral-type result, the 26 %, is given in the task.

# Part 3 · Gaps

**I found no gap in the sense defined: nothing blocking and nothing minor.** Every item can be solved from the block, the listed prior knowledge and school mathematics.

The following points are not missing knowledge, but they are where a learner is most likely to struggle.

- **1 a), transfer to a ring in position space.**
  - Goal 1 only shows a spherical shell in velocity space.
  - The pieces are available: equal position cells count equally (gas-column goal), the ring area is school geometry, and goal 1 says to recount for other numbers of directions.
  - The learner has never seen that recount done.
- **1 d), scaling with a linear energy.** Goal 3's formula with a²·T does not apply here. Only its stated principle (keep the decisive combination the same) carries over. Applying the formula mechanically would give four times the temperature.
- **1 e), speed of atoms confined to a plane.** Goal 2's boxed v_p is the 3D one. A learner may quote it for the trap. The ratio still comes out right, but the formula would be wrong for this system.
- **4, second question, wording.**
  - No temperature is restated. 300 K has to be inferred from the first sentence and item 3.
  - "Mittlere Energie" does not say whether the 2.0·10⁻²⁰ J offset from item 3's model is excluded. The intended reading is presumably the energy from the quadratic contributions only, but a careful learner could hesitate.

## Call 2 · part A, the answer of call 1 and part B

# Review: Building block 5, “Teil I verbinden”

## 1. Comparison with the official solution

| Item | My first answer against the official one | Who is right |
|---|---|---|
| 1a | Same ring argument, same p(r). I also said why the velocity adds only a common factor. | Both |
| 1b | Same derivative, sign change, k_BT/F and value. | Both |
| 1c | Same two explanations. | Both |
| 1d | Same temperature and scaling. I wrote p_2T(2r) = p_T(r)/2 explicitly. | Both |
| 1e | Same share and factor √2. I added that in the plane the peak speed is √(k_BT/m). The official solution does not need this. | Both |
| 2 | 1.48 for inner over outer; officially 0.68 for outer over inner. | Both |
| 3a | Same result. | Both |
| 3b | Same. The official text also names the equal probability of all distributions of the energy. | Both |
| 3c | Same. | Both |
| 4 | Same energies and essentially the same explanation. | Both |

I recomputed every number in the official solution and found no mathematical or physical error that changes a result. Every asked result fits the task text and carries points. Two points of wording or argument are listed below: the phrase “um den Faktor 0,0080 seltener” in 3a, and one of the accepted explanations in `mean-energy`.

## 2. Grade of my first answer

| Step | Points |
|---|---|
| `ring-geometry` | 3.25 |
| `ring-weight` | 0.5 |
| `distance-peak` | 3.25 (1.25 + 1 + 0.5 + 0.5) |
| `empty-centre` | 1 |
| `scaled-peak` | 3.25 (2.75 + 0.25 + 0.25) |
| `scaled-share` | 0.75 |
| `speed-factor` | 0.5 |
| `two-bands` | 1 |
| `step-or-surface` | 1.5 |
| `crystal-entropy` | 1.75 |
| `balance-temperature` | 1 |
| `mean-energy` | 1.75 |
| `surface-energy` | 0.5 |
| **Total** | **20 of 20** |

A learner who followed the path, had the two closing-only goals and worked this way would pass.

## 3. Fair grading

### (a) Other correct methods

These all score 20 of 20:

- **Ring:** the polar area element integrated over the angle, or the derivative of πr².
- **Peak:** the maximum of ln p, or "relative gain in places equals relative Boltzmann loss", which is the same calculation.
- **Scaling:** comparing p_2T(r) with p_T(r/2).

The required methods are expressly demanded by the task: a derivation in 1b, scaling without the constant in 1d, and the route through entropy in 3b. The derivative itself is only the convenient method.

### (b) Small errors and follow-on errors

| Probe | Affected steps | Total |
|---|---|---|
| Decimal slip in the exponent in item 2 | `two-bands` −0.5 | 19.5 |
| Unit slip giving 0.030 mm in 1b, then used consistently | `distance-peak` −0.5 | 19.5 |
| Temperature written with a wrong power of ten, scaling done with 2T | `scaled-share` −0.25 | 19.75 |
| Factor written as e^(−Fr/(2k_BT)) by carry-over from the gas, then used consistently: 0.60 mm, ratio about 0.54 | `ring-weight` −0.5 | 19.5 |

In the last probe, the follow-on rule gives 19.5. A literal reading of "richtig k_BT/F" and "richtig 0,30 mm" would give 18 (see findings). That probe is the most lenient classification; a grader who calls it a retained misconception may judge it differently.

### (c) Omission probes

All three declared ceilings and partial points are arithmetically right and attainable.

**`geometry-times-boltzmann`**

- **Script:** 1a gives p = C·r·e^(−Fr/(k_BT)), names the Boltzmann factor of Fr, and takes r "by analogy with v²", with no ring. 1c says only that the innermost rings are tiny, and gives the speed comparison. Item 2 takes the factor 5 from its own formula. Everything else is right.
- **Ledger:** `ring-geometry` 0 (−3.25), `ring-weight` 0.5, `two-bands` 1, all other steps full. **Total 16.75.**
- **Without the ring anywhere:** the first half of `empty-centre` is also lost, giving 16.25.
- **No work at all in the three steps:** 15.25.
- **Inverse check:** if item 2 or 1c argued that the ring circumference or area grows in proportion to r, that would itself establish the core. The probe therefore must not contain it.

**`peak`**

- **Script:** 1b states k_BT/F and 0.30 mm without derivation. Everything else is right.
- **Ledger:** `distance-peak` 0 (−3.25), `empty-centre` 1. **Total 16.75.**
- **No work in either step:** 15.75.
- **Bypass check:** neither the scaling in 1d nor the balance wording in 1c produces the position of the peak.

**`scale-speeds`**

- **Script:** 1d gives T from r_p ∝ T and asserts "twice as wide, half as high, as for the gas", without the unchanged Boltzmann factor. 1e argues that equal areas keep 26 %, and that kinetic energy grows with v².
- **Ledger:** `scaled-peak` 0 (−3.25, the zero rule also removes the height points), `scaled-share` 0.75, `speed-factor` 0.5. **Total 16.75.**
- **No work in the three steps:** 15.5.
- **Inverse check:** a 1e answer saying that Fr/(k_BT) is unchanged when r and T both double would supply the core. It then rightly counts and is not a bypass.

No script can pass without one of these cores, since 16.75 is below 17. Each of the three goals has its own indispensable performance, and each core belongs to its goal.

## 4. Gaps

The official solution and the rubric use nothing beyond the block, the listed prior knowledge, the two closing-only goals and school mathematics. My gap list stays empty.

One correction to my first answer: 300 K does not have to be inferred from elsewhere for item 4, because item 4 states it. The question of the energy zero there remains. The points about recounting on a ring and scaling with a linear energy are demands on transfer, not gaps.

## 5. Cards

Both cards are correct and agree with goals 1 and 3. Neither needs a later goal. Goal 2 has no card.

## Findings

- **listed (E)** · step `distance-peak` · The step allows the learner's own distribution but then says "richtig k_BT/F" and "richtig 0,30 mm", so after a small slip in the exponent a literal reader could deduct 1.5 further points. · Reason for the label: the general follow-on rule, stated in both the task and the scoring, gives full points, so a careful grader reaches the right score.
- **listed (E)** · step `speed-factor` · The step names only "kinetic energy grows with v²" as justification and does not say how to treat v_p ∝ √T from a formula, in particular the recited three-dimensional √(2k_BT/m) for atoms in a plane. In a script with otherwise 16.5 points this decides between passing and failing. · Reason for the label: the correct planar route is covered by the equivalence rule, and only a script using the wrong formula is in doubt, where either score can be defended.
- **listed (E)** · step `crystal-entropy` · Its last half point, setting 500 states against the factor, can be taken from the product already computed in 3a, even if 3b gives no explanation, because evidence counts anywhere in the script. · Reason for the label: that product is the same comparison, so awarding it is defensible, and no performance or core is affected.
- **listed (F)** · task item 4 · "Welche mittlere Energie" does not say from which zero the energy of the surface atom is counted, although item 3 set a binding energy relative to the step. · Reason for the label: the context of counting contributions points clearly to the thermal energy 2k_BT, and a script that adds the offset separately still shows that result.
- **note** · step `ring-geometry` · All 3.25 points hang on one criterion, so a script arguing only with the circumference 2πr, without mentioning equally wide rings, gets nothing and ends at 16.75. · Reason for the label: the step states the requirement clearly and goal 1 teaches the thickness of the shell, so this concerns strictness and point distribution.
- **note** · step `mean-energy` · The accepted reason "more particles are faster than slower than the peak speed" does not by itself imply that the mean of v² exceeds the square of that speed. · Reason for the label: both statements are true for this distribution and point the right way, so it is an incomplete heuristic and not a false claim.
- **note** · task item 3 a · The model solution says a surface state is rarer "um den Faktor 0,0080", which is loose wording for "0,0080-mal so häufig" or "125-mal seltener". · Reason for the label: the number and its use are unambiguous and no score depends on the phrase.
- **note** · task item 2 · Naming "gleich breite Ringe" hints at the construction that item 1a is meant to test. · Reason for the label: the learner must still give the ring area and tie it to the factor r, so the core is still tested.
- **note** · step `empty-centre` · The interpretation of the peak, which goal 2 also names, can be left out entirely by a passing script (19 points). · Reason for the label: it is a further part of the goal, while the core, deriving the peak, is indispensable.
- **note** · Die Verteilung des Tempos aus Geometrie und Boltzmann-Faktor aufbauen · The goal says to count anew for another geometry but never shows such a recount, and the closing task asks for one on a ring in position space. · Reason for the label: equal position cells are secured by the gas-column goal and the ring area is school geometry, so the path can be walked.
- **note** · Die Tempoverteilung einer anderen Temperatur durch Skalieren gewinnen · The boxed formula with a² holds for a quadratic energy, and a learner applying it mechanically to the trap would get the wrong temperature. · Reason for the label: the goal also states the general principle of keeping the decisive combination fixed and names that combination for the gas.
- **note** · Das häufigste Tempo in einem Gas herleiten · That the root of the mean of v² lies above the other two speeds is asserted without any support within the block. · Reason for the label: the statement is correct, and no indispensable performance depends on proving it.
- **note** · general · Goal 2 has no flashcard, neither for the most probable speed nor for the way to find it. · Reason for the label: the two existing cards are correct, and this is a wish about coverage.

Verdict: confirmed

## Call 3 · English edition

# Audit of the two editions

I found no content divergence. I checked the numbers by hand, using rounded values.

## Block framing and learning goals

| Item | Checks | Result |
|---|---|---|
| Big question | Same paradox: zero is most frequent in each direction, yet almost no particle is at rest. | Match |
| Goal 1: speed distribution | Same derivation: shell volume $4\pi v^2\Delta v$, $p(v)=Cv^2e^{-mv^2/(2k_BT)}$, three-dimensional condition, normalisation. $m/(2k_BT)\approx5.62\cdot10^{-6}$. Exponents are about 0.67 and 2.70. Band ratios are 2.0 and 0.27. | Match |
| Goal 2: most probable speed | Same derivative, minimum at zero, sign change at the peak, $v_p=\sqrt{2k_BT/m}$, 422 m/s. Same inverse reading (twice the speed means one quarter of the mass) and same ordering relative to the mean and root-mean-square speeds. | Match |
| Goal 3: scaling | Same scaling law $p_{a^2T}(av)=p_T(v)/a$, peaks at 422 and 844 m/s, and 43 % below the peak. In the argon example, a speed factor of 1.5 gives 675 K and two thirds of the height. | Match |
| Goal images | Same content, values and relations in all three. | Match |
| "Builds directly on" and prior-knowledge lists | Same nine goals, plus the same two for the task only. | Match |

## Prior knowledge texts

| Text | Checks | Result |
|---|---|---|
| Boltzmann factor | Values 0.50, 0.25 and 0.71, the inverse calculations and the limits | Match |
| Probabilities from ratios | 4/7, 2/7, 1/7; mean energy; 0.11 rather than 0.1 | Match |
| Equal-energy states | Level formula, carbon monoxide values, 32 %, per-state limit | Match |
| Counting reservoir ways | Table, 10 : 5 : 1, equal-likelihood assumption | Match |
| Large reservoir | Givers and takers, fractions, limit of the simple model | Match |
| Exponential function | $w(a+b)=w(a)w(b)$, ideal-reservoir condition, zJ example | Match |
| Density with height | Assumptions, formula for $\beta$, numerical example | Match |
| $\beta=1/(k_BT)$ | Both pressure slopes, signs, numerical check | Match |
| Velocity width | Gaussian, prefactor, 298 and 597 m/s, 600 K | Match |
| Entropy derivation (task only) | Sign of $\Delta S$, one half and one quarter | Match |
| Equipartition (task only) | Conditions, term counts, 64 nm, limits for quantised energy | Match |

## Closing task and model solution

| Item | Checks | Result |
|---|---|---|
| Setup and instructions | Same force, temperature and $k_B$; same rules on showing work, rounding, slips, calculator and time | Match |
| 1a | Ring area and $p(r)=Cr\,e^{-Fr/(k_BT)}$ | Match |
| 1b | $r=k_BT/F=0.30$ mm, with the sign change | Match |
| 1c | Small central area, and the analogy to speed | Match |
| 1d | $2.0\cdot10^{-4}$ K, twice the width, half the height, without integration | Match |
| 1e | 26 % stays 26 %; most probable speed grows by $\sqrt2$ | Match |
| 2 | $5\times0.135\approx0.68$, so the inner ring holds about 1.5 times as many | Match |
| 3a | $500\times0.0080=4.0$, giving about 4000 atoms | Match |
| 3b | $6.7\cdot10^{-23}$ J/K, exponent $-4.83$, per-state factor against the number of states | Match |
| 3c | $\ln500\approx6.21$, giving 233 K | Match |
| 4 | $k_BT$ against $\tfrac32k_BT$; surface atom has $2k_BT$; same three energy values | Match |
| Linked practice and catalog description | Same scope (parts a and b only), attribution and 17 of 20 pass mark | Match |

## Scoring rules

**General rule.** Both editions treat these the same way:
- Equivalent correct methods earn equal points.
- A small slip costs at most 0.5, only in the step where it occurs, and follow-through earns credit.
- A result without work or a required reason earns nothing.
- Explicit no-points conditions override partial credit.
- A maintained misconception is not a slip.
- Learner's own values count where a criterion allows them.

| Step | Points and split | Alternatives and no-credit condition | Result |
|---|---|---|---|
| `ring-geometry` | 3.25 | Differentiating $\pi r^2$, or circumference with equal widths; nothing without the ring | Match |
| `ring-weight` | 0.5 | Boltzmann factor of $Fr$ | Match |
| `distance-peak` | 1.25 + 1 + 0.5 + 0.5 = 3.25 | $\ln p$ route and end-behaviour argument allowed; nothing without a derivation | Match |
| `empty-centre` | 0.5 + 0.5 = 1 | Same two reasons | Match |
| `scaled-peak` | 2.75 + 0.25 + 0.25 = 3.25 | Nothing without the unchanged Boltzmann factor; bare assertion earns nothing | Match |
| `scaled-share` | 0.25 + 0.5 = 0.75 | Reason required for 26 % | Match |
| `speed-factor` | 0.5 | Factor and reason | Match |
| `two-bands` | 0.75 + 0.25 = 1 | Ratio from the learner's own distribution allowed | Match |
| `step-or-surface` | 0.75 + 0.5 + 0.25 = 1.5 | Same | Match |
| `crystal-entropy` | 0.5 + 0.75 + 0.5 = 1.75 | Same | Match |
| `balance-temperature` | 0.5 + 0.5 = 1 | Same | Match |
| `mean-energy` | 0.75 + 0.5 + 0.5 = 1.75 | Either of the same two explanations | Match |
| `surface-energy` | 0.5 | Four terms and $2k_BT$ | Match |

The step points add to 20 in both editions.

## Indispensable performances

| Performance | Ceiling check | Result in both |
|---|---|---|
| `geometry-times-boltzmann` | Steps total 4.75. Partial credit is 0.5 + 1 = 1.5. Ceiling is 20 − 4.75 + 1.5 = 16.75. | Below 17 |
| `peak` | Steps total 4.25. Partial credit is 1. Ceiling is 20 − 4.25 + 1 = 16.75. | Below 17 |
| `scale-speeds` | Steps total 4.5. Partial credit is 0.75 + 0.5 = 1.25. Ceiling is 20 − 4.5 + 1.25 = 16.75. | Below 17 |

## Cards

| Card | Checks | Result |
|---|---|---|
| 1: two factors | $v^2$ for the state count, the Boltzmann factor, a peak in the product | Match |
| 2: four times the temperature | Twice the peak speed and width, half the height, area 1 | Match |

## Divergences
None.

English edition: equivalent
