# Reading of the path · Moden zählen

| | |
|---|---|
| Block | Moden zählen (`f9aac827-7b23-50bb-be41-b9979eba760b`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:ebb81fa502cdce2244f3de270411cf8eb8075cc2b0f51b5113c83a40183517ae` |
| priorKnowledgeSha256 | `sha256:ef2fe7e5eca22bf63f62ed2673d746c4ddceeb512413e70394f7927ab09d922f` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of block 7, "Moden zählen"

## 1. The path

The big question is how many standing light waves of a frequency band fit into a box. The learner starts with the mode concept and u_f = g · n̄ · E_Ph from the prior knowledge, where g(f) is named but not yet computed.

### Goal 1: three half-wave numbers

- **Teaches:** A standing wave in a cube is labelled (m_x, m_y, m_z), with √(m_x² + m_y² + m_z²) = 2L/λ = 2Lf/c.
- **Carried by:** The string analogy, then the projection argument for one obliquely travelling wave in a square (L cos α = m_x λ/2, L sin α = m_y λ/2), then direction cosines for 3D. The numerical example (2,1,1) only applies the result.
- **Afterwards the learner can:** compute λ and f for a triple, picture it as a lattice point at distance r ∝ f, and see that permutations are different patterns with equal frequency.
- **Example to general:** The general formula is derived explicitly. The per-edge equation is written out only for the square. For 3D it is given in words ("zu jeder Kante gehört eine solche Gleichung"), and the combined formula assumes one common L.

### Goal 2: counting with a shell

- **Teaches:** two polarisations per interior point, the wall rule for zeros, shell volume as point count, the factor 1/8, ΔN ≈ π r² Δr, and when this fails.
- **Carried by:** The unit cube per lattice point, the two corrections, and the 3 mm example with its check by the difference of two spheres.
- **Afterwards the learner can:** count modes in a broad or narrow frequency or wavelength band for a large cube.
- **Example to general:** Explicit. The formula comes first, the example applies it, and the rule for wavelength limits is stated.
- **Weak point:** Counting point by point when there are few modes gets only one sentence ("Dann musst du die Punkte einzeln zählen") and no worked example. The principle behind the formula (volume × points per unit volume × admissible fraction × modes per point) is never stated as a recipe that would carry over to another box.

### Goal 3: mode density

- **Teaches:** g(f) = 8πf²/c³, its independence of L and of shape, and its growth as f².
- **Carried by:** Substituting r and Δr, dividing by V and Δf, and the thermodynamic argument for shape independence. The 55 THz example reproduces the count from goal 2.
- **Afterwards the learner can:** derive g, use g V Δf, and explain the f² growth.
- **Example to general:** Explicit.

### Order

The order 1 → 2 → 3 is sound, and each step uses the one before. Two points cost something:

- The prior knowledge defines a mode as "ein unabhängiges Schwingungsmuster". Goal 1 then calls each triple a "Muster", and only goal 2 says that one such pattern carries two modes. A learner may mix up patterns and modes.
- The validity limit of the continuum count sits in goal 2. Goal 3, which introduces g, says only "in jedem großen Ofen" and does not repeat the condition of many modes in the band.

## 2. Solution of the closing task

### 1a)

r = √(9 + 4 + 1) = √14 = 3.742

λ = 2L/r = 4.0 µm / 3.742 = **1.07 µm**

f = c/λ = (3.00·10⁸ m/s) / (1.069·10⁻⁶ m) = **2.81·10¹⁴ Hz = 281 THz**

**Why the count depends on the angle:** Take one travelling partial wave at angle α to the x-edge. Its crests and troughs are surfaces perpendicular to the direction of travel, spaced λ/2 apart. Projected onto that direction, the edge has length L cos α. Every crest or trough surface that cuts the edge also cuts this projection. So m_x = L cos α / (λ/2) = 2L cos α / λ.

The flatter the wave runs to the edge, the more half-waves lie along it. At α = 90° there are none. Here cos α = 3/√14 = 0.802, so α ≈ 37°.

### 1b)

The frequency is fixed by m_x² + m_y² + m_z² = 14. With all numbers at least 1, the only decomposition is 9 + 4 + 1. This gives the 6 permutations of (3,2,1). Each has two polarisations, so there are **12 modes**.

### 2a)

2L = 2.0 cm = 20 000 µm.

- A pattern with wavelength λ lies at distance r = 2L/λ from the origin of the lattice.
- r₁ = 20 000/10.0 = 2000.
- r₂ = 20 000/9.9 = 2020.2.
- So Δr = 20.2 and the mean radius is 2010.1.

Each lattice point occupies a unit cube, so the number of points is the volume of the region. The radius is large and the shell is thin, so that volume is 4πr²Δr.

- **Factor 1/8:** m_x, m_y, m_z are not negative, so only one of 2³ octants counts.
- **Factor 2:** light is transverse, with two polarisations per point. Points on the boundary faces have fewer, but they are a negligible share.

ΔN ≈ 2 · 1/8 · 4πr²Δr = πr²Δr = π · 2010.1² · 20.2 = **2.56·10⁸ modes**

Check: (π/3)(2020.2³ − 2000³) = (π/3)(2.4488·10⁸) = 2.564·10⁸, which agrees.

### 2b)

**Anna:** They counted whole wavelengths (r = L/λ) instead of half-wavelengths (r = 2L/λ). Both radii are halved, so r² is down by a factor of 4 and Δr by a factor of 2. Their result is **too small by a factor of 8** (about 3.2·10⁷).

**Ben:** They took the full shell, although only the octant with non-negative numbers exists. The factor 2 for polarisation is right, but the 1/8 is missing. Their result is **too large by a factor of 8** (about 2.05·10⁹).

### 3a)

The per-edge relation from goal 1, with each edge's own length, gives:

- cos α = m_x λ/(2L)
- cos β = m_y λ/(2L)
- cos γ = m_z λ/(4L)

The squared cosines sum to 1, so

m_x² + m_y² + (m_z/2)² = (2L/λ)² = (2Lf/c)².

Plot the points as (m_x, m_y, m_z/2). The frequency is again the distance r = 2Lf/c. The points are now 1/2 apart in the third direction, so each occupies a box of volume 1·1·½. There are **2 points per unit volume**.

ΔN ≈ 2 (point density) · 2 (polarisations) · 1/8 · 4πr²Δr = 2πr²Δr
= 2π · (2Lf/c)² · (2LΔf/c) = 16π f² L³ Δf / c³

With V = L · L · 2L = 2L³:

**ΔN/(V Δf) = 8πf²/c³**

This is the same as for the cube. The box has twice the volume and twice as many modes, so the mode density does not depend on the shape of a large oven. That fits the thought experiment that the spectrum depends only on temperature.

**Method note:** The other natural route is to keep the integer lattice and take an ellipsoidal shell, differentiating V = (4π/3)abc with respect to f. The path teaches neither route. The rescaling above is my own extension of the unit-cube idea from goal 2.

### 3b)

Δf = 1.0 THz = 1.0·10¹² Hz.

g(100 THz) = 8π · (10¹⁴)² / (3.00·10⁸)³ = 9.31·10³ m⁻³ Hz⁻¹

gΔf = 9.31·10¹⁵ m⁻³

V = 1/(gΔf) = 1.07·10⁻¹⁶ m³

**L = V^(1/3) = 4.75·10⁻⁶ m ≈ 4.75 µm**

**The "one mode" cannot be trusted.** The formula needs large radii and many points in the shell, so that volume matches point count. Here r runs only from 3.15 to 3.19, and the expected number is one, so the points must be counted individually.

r² runs from 9.94 to 10.15, which contains only r² = 10 = 9 + 1 + 0. That gives the 6 permutations of (3,1,0). Each has exactly one zero and therefore one mode. So the band actually holds **6 modes** (at about 99.8 THz), not 1. A slightly shifted band could hold none.

The constants h and k_B are not needed anywhere.

## 3. Gaps

No item is blocked by missing knowledge, and I found no gap that I rate as blocking.

| # | Where | What is assumed | Severity |
|---|---|---|---|
| 1 | Task 3a | The learner can carry the cube count over to unequal edges. The first half (each edge gets its own length in its cosine equation) follows readily from goal 1. The second half does not: the learner must either rescale one axis and see that the point density doubles, or find the volume of an ellipsoidal shell. Neither is shown. "Surface area × thickness" does not work directly on the ellipsoid, because the shell is not equally thick everywhere. The ellipsoid volume formula is also not part of the listed school mathematics. | **Minor**, since a well-prepared learner can probably bridge it by rescaling. It is clearly the least supported step in the task, and weaker learners may stall here. |
| 2 | Goal 1, "Eine laufende Welle betrachten" | The half-wave count of the whole standing pattern equals the projected count of one travelling partial wave, and reflections in the cube give a consistent standing wave with whole numbers in all three directions. This is asserted, not argued. | **Minor.** It affects depth of understanding only. Task 1a can be answered with the projection argument as given. |

Two further observations are not knowledge gaps:

- **Task 3b:** The point-by-point check rests on the wall rule and on one sentence in goal 2, with no worked example of such a count. The ingredients are all there.
- **Task 3a:** Goal 3 already states that every large oven has the same mode density, so the learner knows the result in advance. Only the counting argument shows what they can do.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, step 2: block 7, "Moden zählen"

## 1. Comparison with the official solution

| Item | My first answer | Official | Judgement |
|---|---|---|---|
| 1a, λ and f | r = √14, λ = 1.07 µm, f = 281 THz | same, f ≈ 280 THz | Same. The difference is rounding (f ≈ 280.6 THz). |
| 1a, angle | projection L cos α, crest surfaces cut edge and projection | same argument, shorter | Same. |
| 1b | 6 orderings × 2 polarisations = 12 | same | Same. |
| 2a | r from 2000 to 2020.2, three factors justified, 2.56·10⁸, checked by two spheres | same, 2.6·10⁸ | Same. |
| 2b | Anna too small by 8 (half-waves), Ben too large by 8 (octant) | same | Same. |
| 3a | lattice (m_x, m_y, m_z/2), two points per unit volume, g = 8πf²/c³ | same route | Same. |
| 3b | L = 4.75 µm, not trustworthy, 6 modes of type (3,1,0) | same, adds that a slightly different edge gives none | Both right. The addition is correct. |

I found no mathematical or physical error in the official solution or the scoring steps, and no step that contradicts the task text. I checked the point-by-point count: r² runs from about 9.94 to 10.15, so only r² = 10 lies in the band.

## 2. My grade under the rubric

| Step | Points |
|---|---|
| `pattern-frequency` | 2.25 / 2.25 |
| `projection` | 0.5 / 0.5 |
| `same-frequency` | 0.75 / 0.75 |
| `shell-count` | 2.25 / 2.25 |
| `missing-factors` | 1.25 / 1.25 |
| `box-density` | 2.25 / 2.25 |
| `same-density` | 0.5 / 0.5 |
| `one-mode-box` | 1 / 1 |
| `trust` | 1.25 / 1.25 |
| **Total** | **12 / 12** |

A learner who followed the path and worked this way would pass. The least secure step for a real learner is `box-density`.

## 3. Fair grading

### (a) Other correct methods

These all receive full credit under the rubric as written:
- direction cosines for 1a;
- the trace wavelength along the edge, or the wave-vector component, for the angle argument;
- the difference of two spheres, or a boundary radius, in 2a;
- an ellipsoidal (stretched) body in 3a, including differentiating the count up to f;
- πr²Δr = 1 in 3b;
- "boundary points are not negligible here" as the reason for distrust.

I found no correct approach that the step texts would penalise.

### (b) Small errors

A single slip costs at most 0.5, and follow-on work keeps its points. The probes below confirm this.

### (c) Omission probes

In each probe everything not listed as lost is correct. Full score is 12, pass mark 10.

**`three-numbers`** (steps worth 3.5; declared partial 1.25, ceiling 9.75)

| Probe: what the candidate wrote | Losses | Total |
|---|---|---|
| Core omitted: angle argument given; λ = 2L/(3+2+1); 1b answered by swapping numbers, 6 × 2 = 12 | `pattern-frequency` −2.25 | **9.75** |
| Alternative: per-edge cosines, squared and summed to 1, then λ and f | none | 12 |
| Slip: λ miscalculated, f = c/λ correct from that value | `pattern-frequency` −0.5 | 11.5 |
| Retained misconception r = L/λ in 1a only | `pattern-frequency` −2.25 | 9.75 |
| Further part only: λ and f correct, no angle argument | `projection` −0.5 | 11.5 |

- The ceiling is correct and attained. The 1.25 comes from `projection` (0.5) and `same-frequency` (0.75).
- Neither of these two establishes the omitted sum-of-squares relation with its λ and f.
- `pattern-frequency` excludes a bare √14 and any other way of combining the three numbers, so there is no bypass.

**`shell`** (steps worth 3.5; declared partial 1.25, ceiling 9.75)

| Probe | Losses | Total |
|---|---|---|
| Core omitted: 2a solved with the ready-made g·V·Δf; 2b fully right | `shell-count` −2.25 | **9.75** |
| Alternative: (π/3)(r₂³ − r₁³), factors justified | none | 12 |
| Slip: power of ten lost in the final product | `shell-count` −0.5 | 11.5 |
| One justification missing (unit volume per point), factor used | `shell-count` −0.25 | 11.75 |
| Two justifications missing | `shell-count` −2.25 | 9.75 |
| A factor neither justified nor used | `shell-count` −2.25 | 9.75 |

- The ceiling is correct and attained. The 1.25 is all of `missing-factors`.
- Those explanations do not amount to a shell count.
- g·V·Δf does not bypass the step, because the step demands counting lattice points.

**`density`** (steps worth 5; declared partial 2.75, ceiling 9.75)

| Probe | Losses | Total |
|---|---|---|
| Core omitted: integer lattice without the doubled point density, giving 4πf²/c³; compared with the cube and noted that shape cannot matter; 3b uses the cube formula | `box-density` −2.25 | **9.75** |
| Core omitted: only "shape does not matter, so 8πf²/c³" | `box-density` −2.25; `same-density` 0 or −0.5 | 9.75 or 9.25 |
| Same wrong 4πf²/c³ also used in 3b (L ≈ 6.0 µm) | `box-density` −2.25; `one-mode-box` −0.5 | 9.25 |
| Alternative: octant of the ellipsoid up to f, differentiated | none | 12 |
| Slip: (2L)³ written as 6L³, own result compared and interpreted | `box-density` −0.5 | 11.5 |
| Slip in the cube root in 3b | `one-mode-box` −0.5 | 11.5 |
| 3b left out entirely | `one-mode-box` −1; `trust` −1.25 | 9.75 |
| Only `trust` left out | `trust` −1.25 | 10.75 |

- The ceiling is correct and attained if the core is the box derivation, which the declared 2.75 implies.
- The 2.75 comes from `same-density` (0.5), `one-mode-box` (1) and `trust` (1.25). None of them establishes a lattice count for the box.
- A reference to shape independence does not bypass `box-density`.

Every goal has one indispensable performance, and no script lacking a core passes. The names of the three performances claim more than passing actually requires (see findings).

## 4. Gaps again

- **Unequal edges (3a):** this stays minor. The official route is the rescaled lattice, which follows from two taught ideas: one cosine equation per edge, and one unit cube per point. The ellipsoid volume is only needed for an alternative route. It is a real transfer step, but not a missing prerequisite.
- **Standing-wave consistency (goal 1):** unchanged and minor. Neither the solution nor the rubric asks for it.
- **Counting single points (3b):** not needed for full credit, because `trust` accepts the general reason.

Neither the solution nor the rubric requires anything outside the path, the prior knowledge and school mathematics.

## 5. Cards

Both cards are correct and agree with goals 1 and 3. There is no sign that either depends on a goal outside this block.

## Findings

- **note** · Stehende Lichtwellen in einem Würfel durch drei Halbwellenzahlen beschreiben · That one travelling partial wave's count equals the standing pattern's count, and that the reflections fit together consistently in the cube, is asserted rather than argued. · Reason for the label: it limits depth only, and no task item or scoring step depends on the missing argument.
- **listed (E)** · Stehende Lichtwellen in einem Würfel durch drei Halbwellenzahlen beschreiben · Prior knowledge calls an independent vibration pattern a mode, while this block calls a number triple a pattern that then carries two modes. · Reason for the label: the next goal states the two polarisations per point explicitly, so a careful learner still counts correctly.
- **note** · Die Moden eines schmalen Bandes mit einer Kugelschale zählen · There is no worked example of counting single lattice points when only a few modes lie in a band. · Reason for the label: the closing task gives full credit for the general reason, so no point depends on such an example.
- **note** · Die Modendichte $g(f)=8\pi f^2/c^3$ herleiten und deuten · The mode density is stated for every large oven, without repeating that a band must contain many modes. · Reason for the label: the condition is taught in the preceding goal, so this is only a matter of emphasis.
- **note** · Die Modendichte $g(f)=8\pi f^2/c^3$ herleiten und deuten · The goal's explanation of why the density does not depend on oven size is not asked explicitly; 3a asks about a change of shape, and `same-density` can be earned with the shape argument alone. · Reason for the label: it is a further part of a goal whose core, the derivation, is indispensable.
- **note** · `box-density` · Passing depends on an unrehearsed transfer to unequal edges (changed point density or a stretched body), scored all or nothing, with no credit for a correct lattice relation alone. · Reason for the label: all ingredients are taught or school mathematics, so this concerns demand and point distribution, not a gap in the path.
- **listed (E)** · `box-density` · Unlike `shell-count`, the step does not say whether a polarisation factor left out in 3a alone is a small slip or a missing part of the count, which would decide between 11.5 and 9.75. · Reason for the label: the step names the two polarisations as required and gives no partial credit, so a careful grader arrives at zero for a factor that is neither stated nor used.
- **listed (E)** · `same-density` · It is unclear what interpretation is fitting for a wrong own result (for example "the density depends on shape"), and whether a result merely asserted from shape independence counts as an own result. · Reason for the label: the affected scripts have already lost `box-density` and fail either way, and the step's statement of the correct interpretation guides a careful grader.
- **note** · general · The performance `three-numbers` speaks of justifying wavelength and frequency, but the only justification asked is the 0.5-point angle argument, and a script without it scores 11.5. · Reason for the label: the goal text asks to describe and determine, and that core is indispensable.
- **note** · general · The performance `shell` says every factor is justified, but a script lacking one justification scores 11.75 and passes. · Reason for the label: the shell count itself remains indispensable, and the single justification is a further part that is asked and scored.
- **note** · general · The performance `density` names deriving, applying and knowing the limit, but only the derivation is indispensable on its own; a script without the limit judgement scores 10.75. · Reason for the label: the declared partial points treat the derivation as the core, and applying and judging the limit are further parts beyond it.

Verdict: confirmed

## Call 3 · English edition

# Audit

I found no difference in content. The checks behind that are below; arithmetic was done by hand.

## Framing
- **Big question:** same question about standing light waves of one band in a box.
- **Block position, prior-goal list, knowledge-context rule:** block 7 of 13 in Part II in both. The same 13 prior goals appear with the same IDs.
- **Linked practice:** both point to MIT 8.044 Exam 4 of 2004, Problem 1 (a), (b), with the same restriction to those parts, the same "try first" instruction, attribution and licence.

## Goals
- **Goal 1, half-wave numbers:**
  - The goal statement, boundary condition, pattern (2,1,1), projection argument, both cosine and sine equations, the three-dimensional extension and r = 2L/λ = 2Lf/c match.
  - The worked example matches: r ≈ 2.45, λ ≈ 2.45 µm, f ≈ 122 THz.
  - The remark that permuted patterns are distinct, the prerequisite and the image description also match.
- **Goal 2, shell counting:**
  - Both give two modes for three positive numbers, one mode for exactly one zero, and none for two zeros.
  - Both state the same conditions (large radius, many neighbouring frequencies, thin shell), the factors ⅛ and 2, and ΔN ≈ πr²Δr.
  - The example matches: radii 1000 and 1200, 7.6·10⁸, and 7.62·10⁸ from the difference of spheres.
  - The limit for a handful of modes, the wavelength-to-radius rule and the image description match.
- **Goal 3, density of modes:**
  - The substitution, g = 8πf²/c³, the V factor and the shape-independence argument match.
  - The example matches: 2.8·10³ m⁻³Hz⁻¹, 2.8·10¹⁶ per m³, 2.7·10⁻⁸ m³ and 7.6·10⁸.
  - The fourfold count at twice the frequency, the catastrophe remark, both prerequisites and the image description match.

## Prior-knowledge texts
| Text | Checked and matching |
|---|---|
| Boltzmann factor | Conditions, formula, ratios 0.50, 0.25 and 0.71, inversions, ΔE > 0 limit |
| Probabilities | Normalisation, table 4/7, 2/7, 1/7, mean energy, 0.11 rather than 0.1 |
| Equal energies | Degeneracy formula, CO values at 300, 10 and 3 K, 32 %, per-state caveat |
| Counting ways | Set-up, table 10/5/1, equal-probability assumption, Ω ratio, binomials |
| Large reservoir | Givers and takers, 2000/4001, 1999/4002, 1000/5001, limits of the model |
| Exponential | Composition rule, 0.71, 0.35, data check 0.7, 0.24 and 0.07 |
| Gas column density | Pairing argument, half-height formula, nitrogen numbers |
| β = 1/(k_BT) | Both pressure slopes, cancellation, numerical check |
| Velocity width | σ² = k_BT/m, normalisation, 298, 597 and 422 m/s, 600 K |
| Speed distribution | v² factor and its dimensional condition, 0.51, 2.0, 0.067, 0.27 |
| Spectral curve | Band rule, 79 and 184 µJ/m³, the no-energy-at-one-frequency negation, 58.8 THz |
| Oven independence | Thought experiment, second-law negation, large-oven condition. "Eckig" and "box-shaped" describe an incidental example and change nothing taught |
| Three factors | Product formula, occupation 1 for 0, 0, 1, 3, band numbers, backward reasoning |

## Closing task and solutions
- **Instructions:** both require work and reasons, accept equivalent methods, treat rounding and slips the same way, allow a calculator and set no time limit. The constants are identical.
- **1a:** same data and demand. The solution gives r ≈ 3.74, λ ≈ 1.07 µm and f ≈ 280 THz, with the same angle argument.
- **1b:** same condition (all numbers at least 1). Six orders × 2 gives 12 modes.
- **2a:** same data, counting requirement and ban on the finished density formula. The radii 2000 to 2020.2 give about 2.6·10⁸.
- **2b:** Anna's and Ben's statements match. Anna's result is ⅛ of the correct one (¼ from r², ½ from Δr). Ben's is 8 times too large. The polarisation factor is correct in both.
- **3a:** same box and demand. The derivation gives πr²Δr points and 2πr²Δr modes; dividing by 2L³ and Δf gives the cube's density.
- **3b:** same band and demand. The edge is about 4.75 µm. The only sum of squares in the band is 10, giving six single modes.
- **Catalogue description:** same content and pass mark.

## Scoring rules
- **General rules:**
  - Evidence counts anywhere, and partial credit exists only where named.
  - Unsupported or copied results earn nothing.
  - No-points conditions override partial points.
  - A maintained misconception is not a slip.
  - A slip costs at most 0.5, and correct follow-through keeps its points.
- **`pattern-frequency`:** 1.5 + 0.75 = 2.25, with the same exclusions.
- **`projection`:** 0.5, with the same accepted alternatives. A bare formula does not count.
- **`same-frequency`:** 0.5 + 0.25 = 0.75.
- **`shell-count`:** 2.25 in both.
  - One missing reason costs 0.25.
  - Two or three missing reasons, or a factor absent altogether, earn zero.
  - A justified factor lost only in the arithmetic costs 0.5.
  - The same alternatives are accepted: difference of spheres, a band-limit radius, or πr²Δr with reasons.
- **`missing-factors`:** 0.5 + 0.25 + 0.25 + 0.25 = 1.25.
- **`box-density`:** 2.25, all or nothing unless the counting reaches the density.
- **`same-density`:** 0.5, credited even on the learner's own wrong result.
- **`one-mode-box`:** 0.5 + 0.5 = 1, with the accepted range 4.7 to 4.8 µm.
- **`trust`:** 1.25, with the same accepted reasons. A verdict alone does not count.
- **Total:** 2.25 + 0.5 + 0.75 + 2.25 + 1.25 + 2.25 + 0.5 + 1 + 1.25 = 12. The pass mark is 10 in both.

## Indispensable performances
| Performance | Points in its steps | Partial points | Ceiling without the core | Ceiling with the whole performance omitted |
|---|---|---|---|---|
| `three-numbers` | 3.5 | 0.5 + 0.75 = 1.25 | 12 − 3.5 + 1.25 = 9.75 | 8.5 |
| `shell` | 3.5 | 1.25 | 12 − 3.5 + 1.25 = 9.75 | 8.5 |
| `density` | 5 | 0.5 + 1 + 1.25 = 2.75 | 12 − 5 + 2.75 = 9.75 | 7 |

All ceilings are below 10 and identical across editions. Correct alternatives and minor slips are also treated the same in both.

## Cards
- **Card 1:** same relation between the half-wave numbers, wavelength and frequency, with the same definition of L.
- **Card 2:** same density formula and the same source of f².

## Divergences
None.

English edition: equivalent
