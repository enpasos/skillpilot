# Reading of the path · Faktor 1 · Moden zählen

| | |
|---|---|
| Block | Faktor 1 · Moden zählen (`f9aac827-7b23-50bb-be41-b9979eba760b`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:f1031a8e519d407d43bf2326d4ef2a465b9614eb7b55453195cb92dce39e04df` |
| priorKnowledgeSha256 | `sha256:14b569c08fbc75314dd0416e5038cbd3421bb398ffdc260b48fabb74894f161e` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

## The path

### Goal 1: Describe standing light waves by three half-wave numbers

- **Teaches:** the wall condition, m_x, m_y, m_z, and √(m_x²+m_y²+m_z²) = 2L/λ = 2Lf/c.
- **Carried by:** the string and the square drum as analogy, then a real derivation. One oblique partial wave has spacing λ/(2cos α) along the edge, so L cos α = m_x λ/2. Squaring and adding finishes it. The picture is the lattice arrow.
- **Afterwards the learner can:** compute λ and f for a given triple and recognise that permutations have equal frequency.
- **Example to method:** explicit. The (2,1,1) question is posed, solved in general, then computed. The step from 2D to 3D is short but reasoned (direction cosines form a unit arrow). The cuboid gets one sentence.
- **Numbers:** r = √6 = 2.449, λ = 6.0 µm / 2.449 = 2.449 µm, f = 122.5 THz. Correct.
- **Possible stumble:** the text says the field is zero on the edges, then measures crests of a partial wave "along the x-edge". This is right, because the edge serves only as a ruler and the total field there vanishes, but the text does not say so.

### Goal 2: Count modes with a spherical shell

- **Teaches:** two polarisations per point, the zero cases, points ≈ volume, the factors ⅛ and 2, and ΔN ≈ π r² Δr.
- **Carried by:** the wall argument for m_x = 0, unit cubes, the gas-speed shell already known, a numerical example and an accuracy check.
- **Afterwards the learner can:** count the modes of a large cube in a frequency or wavelength band.
- **Example to method:** explicit for the full cubic lattice. The method comes first, then the example. Starting from wavelengths gets one sentence, and the table supports it. Nothing is said about lattices with other point spacings.
- **Numbers:** 1 ps gives 300 µm; λ = 6, 5.45, 5 µm; r = 1000, 1100, 1200; π·1100²·200 = 7.60·10⁸; the two-sphere difference is 7.62·10⁸ (0.3 % apart). The mid-wavelength 5.5 µm corresponds to r = 1091. All correct.

### Goal 3: Derive and interpret g(f) = 8πf²/c³

- **Teaches:** the change from r to f, division by V and Δf, independence of size and shape, and growth as f².
- **Carried by:** algebra, the thermodynamic shape argument from the earlier block, and a check against goal 2.
- **Afterwards the learner can:** use ΔN ≈ g V Δf and explain why L drops out.
- **Example to method:** explicit.
- **Numbers:** g(55 THz) = 2.82·10³ m⁻³Hz⁻¹; times 10¹³ Hz gives 2.82·10¹⁶ m⁻³; times 2.7·10⁻⁸ m³ gives 7.60·10⁸. Correct, and consistent with the previous block.
- The shape argument uses that the mean energy of a mode depends only on f and T. The earlier three-factor goal states this, so it counts as known.

**Order and terms.** The order works: description, counting, density. Each goal uses the one before it. I found no term used before it is explained; "Polarisation" and "Transversalwelle" are explained where they first appear.

### Closing task against the path

| Item | Closest model in the path | What is new |
|:--|:--|:--|
| 1a | Goal 1 (wall condition, string, (2,1,1) example); goal 2 (case m_x = 0) | A plate inside the cube; zeros inside the pattern; divisibility by 3; m_x = 0 also qualifies; picking the lowest triple |
| 1b | Goal 1, the oblique partial wave | Essentially nothing; it reproduces the derivation |
| 1c | Goal 1 (permutations); goal 2 (two modes per point) | Excluding other triples; deciding which degenerate modes survive |
| 2a | Goal 2, shell example | Only every third lattice layer counts; one point now stands for volume 3; saying why volume gives the number of points |
| 2b | Goal 2 (radius table, factor ⅛); goal 3 (the three factors 2L/c give the 8) | Diagnosing wrong calculations |
| 3a | Goal 1 (cuboid sentence); goal 3 (derivation, shape independence) | A lattice with unequal spacing, or an ellipsoidal shell |
| 3b | Goal 3 (formula); goal 2 ("with a handful of modes, count the points one by one") | Solving for L; actually counting at small r |

## My own solution

### 1a

The field parts parallel to the plate point in the y and z directions. Along x they behave like a string clamped at both walls with m_x half-waves. Their zeros are at x = kL/m_x.

The pattern stays unchanged if these parts are already zero at x = L/3. This requires L/3 = kL/m_x, so **m_x = 3k, with m_x = 0, 3, 6, …**, and m_y, m_z arbitrary (subject to at most one of the three numbers being zero).

- For m_x = 0 the field points only along x. It is perpendicular to the plate, so its parallel part is zero everywhere.
- For m_x = 3k > 0, both polarisations have their parallel parts zero at the plate.
- For other m_x, the partial waves run obliquely to the x-edge. A field transverse to the direction of travel cannot then point purely along x. So there is a parallel part, and it is not zero at L/3.

The lowest frequency with no zero is **(3,1,1)**:

- r = √11 = 3.317
- λ = 2L/r = 4.0 µm / 3.317 = **1.21 µm**
- f = c/λ = **249 THz**

### 1b

Crests and troughs of the partial wave are lines across its direction of travel, λ/2 apart in that direction. The x-edge, at angle α to the travel direction, cuts them obliquely. Along the edge, crest to trough is therefore λ/(2cos α). The reflected waves are mirror images and have the same spacing, so this is the half-wave of the pattern. Hence m_x = L / (λ/(2cos α)) = **2L cos α / λ**. At fixed L and λ, a larger angle gives fewer half-waves.

### 1c

m_x² + m_y² + m_z² = 11 has only the solutions (3,1,1), (1,3,1) and (1,1,3). No two squares add to 11, so there are no solutions containing a zero. Three points with two polarisations give **6 modes**. Only (3,1,1) has m_x divisible by 3, so the plate leaves **2 modes** undisturbed. The other patterns differ in their y–z dependence and cannot cancel one another at the plate.

### 2a

**Radii.** r = 2L/λ, with 2L = 20 000 µm. This gives r₁ = 2000 and r₂ = 2020.2, so r = 2010.1 and Δr = 20.2.

**Which points.** Only m_x = 0, 3, 6, …, while m_y and m_z take every whole number.

**Volume and number.** Give each such point a box of size 3 × 1 × 1. The boxes fill the space without gaps or overlaps. The number of points is therefore the volume divided by 3. The error comes only from boxes cut by the boundary, and it is small because r and Δr are large compared with the box.

**Factors.**
- Only non-negative numbers occur, so take ⅛ of the shell: ⅛·4πr²Δr = 1.282·10⁸.
- One point per volume 3: 4.27·10⁷ points.
- Two polarisations. The boundary faces, including m_x = 0, are negligible.

**Result: ΔN ≈ π r² Δr / 3 ≈ 8.5·10⁷ modes.**

### 2b

The correct number for the empty cube is πr²Δr = 2.56·10⁸.

- **Anna** gets radii 1000 and 1010, half the correct ones. Both r² and Δr are affected, so her result is **8 times too small** (3.2·10⁷). She overlooked that the lattice counts half-waves: r = 2L/λ.
- **Ben** gets 2.05·10⁹, **8 times too large**. He overlooked that there are no negative half-wave numbers, so only one octant counts.

### 3a

For the cuboid, L cos α = m_x λ/2, L cos β = m_y λ/2 and 2L cos γ = m_z λ/2. Hence m_x² + m_y² + (m_z/2)² = (2Lf/c)² = r².

Plot the points (m_x, m_y, m_z/2). They lie on a grid with spacings 1, 1 and ½, so each owns a volume of ½.

ΔN ≈ 2 · (⅛·4πr²Δr) / ½ = 2πr²Δr = 16π f² L³ Δf / c³

Dividing by V = 2L³ and by Δf gives **g = 8πf²/c³**, the same as for the cube. For an oven much larger than the wavelength, neither size nor shape affects the mode density. This calculation shows it for these two shapes, and the thermodynamic argument of goal 3 extends it to any shape.

### 3b

- g(100 THz) = 8π·10²⁸ / 2.7·10²⁵ = 9.31·10³ m⁻³Hz⁻¹
- With Δf = 10¹² Hz: V = 1/(gΔf) = 1.074·10⁻¹⁶ m³
- **L = 4.75 µm**

**The formula cannot be relied on here.** r = 2Lf/c is only 3.17 and the shell is only 0.032 thick, so volume is no measure of the number of points. Counting directly, r² runs from about 9.95 to 10.15, so only r² = 10 fits. These are the six arrangements of (3,1,0), each with one zero and therefore one mode. The cube has **six modes** in the band (at about 99.8 THz), not one.

### Where I would want something else

- In 1a I would prefer to have the field components written as functions of x, y and z, to prove that no polarisation with m_x > 0 escapes the plate. My argument from transversality is brief.
- In 2a and 3a I had to extend "one point, one unit cube" to other box sizes myself.
- Otherwise the path was enough.

## Gaps

**I found no blocking gap.** Every item can be solved from the path, the prior knowledge and school mathematics. There are five minor gaps, the most important first. I rated them without the model solution or the point distribution.

1. **Other point spacings are never shown (2a, 3a).**
   - The path assigns only a cube of edge 1 to each point. Both items need a different volume per point, or in 3a the volume of a stretched sphere.
   - The idea is within reach, so I call it minor. It is the closest to blocking, because two items depend on it and the pass mark leaves only 2 points of slack.
   - Possible fix: one sentence in goal 2, "If each point needs a box of volume v, the number of points is the volume divided by v."

2. **The reason "volume ≈ number of points" is only implied (2a).**
   - Goal 2 says to assign a unit cube to each point and then states the result. It does not say that the cubes fill space without gaps or overlaps and that errors arise only at the boundary. The accuracy paragraph touches only on the second part.
   - The task asks for exactly this reason.
   - Possible fix: add that half sentence.

3. **It is not said that every mode with m_x > 0 has a field parallel to the x-walls (1a, 1c).**
   - Polarisation is explained for a travelling wave, and the standing pattern is treated only for zero entries.
   - A learner might suspect that one of the two polarisations of (1,3,1) points purely along x and escapes the plate, and then answer 1c wrongly.
   - Possible fix: one sentence in goal 2, giving the transversality reason.

4. **Zeros inside the pattern are not mentioned (1a).**
   - Goal 1 states the zero condition at the walls and describes half-waves as crest-to-trough distances. It does not say that the parallel field is also zero every L/m_x in between.
   - The string from school supplies this.
   - Possible fix: "Along x, the parallel part behaves like the string, with zeros every L/m_x."

5. **Counting point by point in a band is recommended but never shown (3b).**
   - Goal 2 says to do it, and the zero rule is never applied to a concrete triple.
   - A learner can easily answer "no, don't rely on it" from that sentence alone, without finding that there are six modes.
   - Possible fix: a two-line example at small r with one triple containing a zero.

I could not check the linked MIT practice problem, since I only have its description.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 7, “Faktor 1 · Moden zählen”

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|:--|:--|:--|:--|
| 1a condition | m_x = 0, 3, 6, …; m_y, m_z free | m_x a multiple of 3 | agree |
| 1a reason | parallel part has zeros at kL/m_x; one must lie at L/3 | whole number of half-waves between wall and plate | agree |
| 1a pattern | (3,1,1) | (3,1,1) | agree |
| 1a values | λ = 1.21 µm, f = 249 THz | the same | agree |
| 1b | spacing λ/(2cos α) along the edge, m_x = 2L cos α/λ | L cos α = m_x λ/2 on the projection | agree, equivalent |
| 1c total | 6 modes | 6 modes | agree |
| 1c undisturbed | 2 | 2 | agree |
| 2a radii | 2000 to 2020.2, middle 2010.1 | the same | agree |
| 2a factors | ⅛, ⅓ (one point per box 3×1×1), 2 | ⅛, every third layer, 2 | agree, equivalent |
| 2a result | 8.5·10⁷ | 8.5·10⁷ | agree |
| 2b Anna | 8 times too small; half-waves | the same | agree |
| 2b Ben | 8 times too large; no negative numbers | the same | agree |
| 3a density | 8πf²/c³, lattice spacing ½ | the same | agree |
| 3a meaning | neither size nor shape matters | the same | agree |
| 3b edge | 4.75 µm | 4.75 µm | agree |
| 3b reliance | no; six modes of type (3,1,0) | no; six modes | agree |

No result differs. I recomputed the 3b interval: r² runs from 9.94 to 10.14. My step 1 bounds (9.95 to 10.15) were slightly off, and the model's “9,9 bis 10,1” is an acceptable rounding. The conclusion is unchanged.

## 2. My grade

| Step | Points | Comment |
|:--|--:|:--|
| `pattern-frequency` | 2.25 / 2.25 | condition, reason, (3,1,1), r, λ, f |
| `projection` | 0.5 / 0.5 | |
| `same-frequency` | 0.75 / 0.75 | |
| `shell-count` | 2.25 / 2.25 | see below |
| `missing-factors` | 1.25 / 1.25 | |
| `box-density` | 2.25 / 2.25 | |
| `same-density` | 0.5 / 0.5 | |
| `one-mode-box` | 1 / 1 | |
| `trust` | 1.25 / 1.25 | |
| **Total** | **12 / 12** | pass |

In `shell-count` I argued with one allowed point per box of volume 3. I did not write the sentence about one point per unit volume in the empty cube. This is equivalent. A literal grader could deduct 0.25, giving 11.75.

## 3. Fair grading

### (a) Other correct methods

| Method | Paid? |
|:--|:--|
| 1a: sin(m_x π/3) = 0, or requiring whole half-wave numbers in both partial boxes | yes |
| 1a: f = cr/(2L) first, then λ | yes |
| 1b: wave crests farther apart along the edge | yes, named |
| 2a: difference of two spheres, or radius at a band edge | yes, named |
| 2a: plotting m_x/3 | yes, named |
| 2a: counting in the lattice of the box L/3 × L × L | yes, same as plotting m_x/3 |
| 2a: ⅓ argued only from volume (“a third of the box”) | no, deliberately, since the task asks for counting in the lattice |
| 3a: ellipsoidal shell | yes, named (“gestreckt”) |
| 3a: cumulative count N(f), then difference or derivative | yes, equivalent |
| 3b: πr²Δr = 1, or the two-sphere difference set to 1 | yes, equivalent |

### (b) Small slips

| Slip | Cost |
|:--|:--|
| power of ten or unit in λ or f | at most 0.5 |
| only m_x = 3 named | 0.25 |
| factor present and justified but lost in the arithmetic of 2a | 0.5 |
| radius taken at a band edge | nothing |
| a factor 2 lost in V = 2L³ in 3a | 0.5 in `box-density` **and** at least 0.25 in `same-density`. This breaks the promise made in the task (finding 2). |

### (c) Omission probes

**`three-numbers`**

- If the script combines the numbers wrongly, for example by adding them: `pattern-frequency` 0, `projection` 0.5, `same-frequency` 0.75, rest 8.5. Total **9.75**, which fails as declared.
- The best script lacking the performance is different. It gives the condition with its reason, names (3,1,1), and never forms r, λ or f. The zero clause does not catch this, because nothing is combined wrongly. The only named deduction is for a missing wavelength or frequency (0.5, or 1.0 if counted twice). Total **11.5 or 11.0**, which passes and exceeds the declared ceiling of 9.75.
- Even a script that stops after the condition and leaves 1c blank could reach 10.25 to 10.75 on that reading.
- A grader who instead reads “gewinnt über die Summe der Quadrate” as required gives 0.

**`shell`**

- `shell-count` 0 (one factor missing, or ⅓ not argued from m_x), `missing-factors` 1.25, rest 8.5. Total **9.75**, which fails. The ceiling holds.
- A ready-made density formula in 2a also fails, since the task excludes it and the criterion asks for counting.

**`density`**

- `box-density` 0, `same-density` 0.5, `one-mode-box` 1, `trust` 1.25, rest 7. Total **9.75**, which fails. The ceiling holds.

**Further parts a passing script can miss** (it may lose up to 2 points):

| Missed | Total |
|:--|--:|
| all of 3b's reliability judgment (`trust`) | 10.75 |
| `trust` and all of 1c | 10.0 |
| all of 2b | 10.75 |
| all of 2b and all of 1c | 10.0 |
| all of 2b and 1b | 10.25 |
| the edge length in 3b | 11.0 |
| the size and shape statement in 3a | 11.5 |
| the reason why volume gives the number of points | 11.75 |

## 4. Gaps

| Gap from step 1 | Does it stand? |
|:--|:--|
| 1. Other point spacings are never shown | As an observation only. It is the intended transfer from the unit cube, and the model uses nothing beyond it. |
| 2. “Volume ≈ number of points” only implied | Withdrawn. The scoring asks just for one point per unit volume, which goal 2 teaches. |
| 3. Not said that every mode with m_x > 0 has a field parallel to the plate | Stands, minor. The model asserts it, and the scoring does not ask for a proof. |
| 4. Zeros inside the pattern not mentioned | Withdrawn. The string analogy covers it. |
| 5. Point-by-point counting never shown | Does not affect the score, because `trust` can be earned without counting. |

The model solution uses nothing untaught. I found no demand in the scoring that the task does not make. The problems lie in how two criteria apply to imperfect scripts.

## 5. Cards

- **Card 1** (r, λ, f) is correct and matches goal 1. It is restricted to the cube.
- **Card 2** (mode density) is correct and matches goals 2 and 3. Its conditions (large oven, many neighbouring frequencies, zero points negligible) agree with the lessons.

## Findings

- **blocking** · `pattern-frequency`, indispensable performance `three-numbers` · A script with condition and (3,1,1) but no r, λ or f is not excluded: “Fehlt die Wellenlänge oder die Frequenz, kostet das ebenfalls $0{,}5$”, while zero is given only if the numbers are “anders als über ihre Quadrate verbunden”. Such a script can score 11 to 11.5 against a declared ceiling of 9.75. Fix: no points if r is not formed from the sum of squares, and state the deduction when both λ and f are missing. · Reason for the label: graders can give 0, 1.25 or 1.75, and this can decide pass or fail and lets the ability go unproven.
- **blocking** · `same-density` · “Bei einem anderen eigenen Ergebnis gibt es $0{,}25$ dafür, dass die Länge $L$ herausfällt” contradicts the task's “kostet höchstens $0{,}5$ Punkte, und zwar nur in dem Schritt, in dem er entsteht”. A slip such as V = L³ costs 0.5 in `box-density` and again at least 0.25 here. Fix: after a mere arithmetic slip, give the full 0.5 for seeing that L drops out and either comparing correctly or noticing the conflict with shape independence. · Reason for the label: one grader follows the general follow-on rule and another the criterion, and with 1.5 points lost elsewhere the result is 10.0 or 9.75.
- **listed** · `same-frequency`, other-pattern clause · “seine Reihenfolgen, seine Moden” gives the wrong count for a pattern such as (3,3,3), since (5,1,1) and its permutations have the same frequency (8 modes, not 2). Better: “alle Moden mit der Frequenz dieses Musters”. · Reason for the label: it needs an unlikely pattern choice, and the task's “mit genau der Frequenz aus a)” lets a careful grader count correctly.
- **listed** · model solution 1c and goal 2 · “die anderen vier schon” is asserted, but nowhere is it shown that both polarisations with m_x > 0 have a field parallel to the plate. One sentence on transversality would do it. · Reason for the label: applying the condition from 1a to m_x gives the right answer.
- **listed** · `shell-count` · “Fehlt der Satz, dass im leeren Würfel auf jede Volumeneinheit ein Gitterpunkt kommt” names a sentence that equivalent routes (box 3×1×1, or plotting m_x/3) need not write. Naming the equivalents would help. · Reason for the label: the general rule on equivalent methods already protects a careful grading.
- **note** · `trust` · 1.25 points can be earned with the lesson's sentence that the formula is useless for a handful of modes, so a passing script need never count a single mode. · Reason for the label: the criterion allows this openly, and no declared performance is lost.
- **note** · goal 2 · After “Nimm den in der Mitte” follows “So hast du schon beim Tempo der Gasteilchen gezählt”, but the earlier goal used 4πv²Δv with the inner radius v. · Reason for the label: “So” can be read as “surface times thickness”, and the numerical effect vanishes for a thin shell.
- **note** · closing task, constants · h and k_B are listed under “Benutze, wo nötig”, but no item needs them. · Reason for the label: harmless.

I did not check the linked MIT exercise, since I have only its description.

Verdict: not confirmed

## One question on the corrections

**Yes, the earlier verdict has to change.** Both blocking findings are removed, and I find no new blocking problem.

## 1. The blocking findings

**First finding (`pattern-frequency`): removed.**
The script gives the condition with its reason, names (3,1,1), and never forms λ or f. The criterion now gives no points "wenn beide Größen fehlen".

| Step | Points |
|:--|--:|
| `pattern-frequency` | 0 |
| `projection` + `same-frequency` | 1.25 |
| `shell-count` + `missing-factors` | 3.5 |
| the four density steps | 5 |
| **Total** | **9.75, fail** |

This matches the declared ceiling. A script that also leaves 1c blank gets 9.0. Stopping at r = √11 changes nothing, and numbers not obtained through the sum of squares also give 0. With only one of λ or f, the deduction is a clear 0.5.

**Second finding (`same-density`): removed.**
The script divides by L³ instead of 2L³ and gets 16πf²/c³. It says that L drops out, that this is twice the cube's value, and that the shape therefore matters. `box-density` gives 1.75 and `same-density` now gives the full 0.5, so the total is **11.5**. The slip is charged only where it arises, as the task promises. With 1.5 points lost elsewhere the result is 10.0, a pass for both graders.

## 2. The changed passages

**`same-density`.** A slip that leaves L in the result also works: the script reads "depends on L, so size matters" and gets 0.5, with 0.5 lost in `box-density`. The specific sentence "Nur dann zählt auch der Schluss…" settles this against the general rule on retained errors. No density derivation can be skipped this way. A wrong result that is not a slip is left partly open (see findings).

**`pattern-frequency`.** The `three-numbers` partial points are 0 + 0.5 + 0.75 = 1.25, so the ceiling of 9.75 holds.

**`same-frequency`.** For a chosen pattern (3,3,3), the sum 27 gives (3,3,3), (5,1,1), (1,5,1) and (1,1,5). That is 8 modes, 2 of them undisturbed. The new wording produces exactly this.

**`shell-count`.** The box of volume 3 is now named, and the 0.25 deduction now asks for the volume per point, whatever the route. The `shell` ceiling stays at 8.5 + 1.25 = 9.75.

**`missing-factors`.** The new alternative is taught and asked for, and the maximum stays 1.25. A bare "2000, not 1000" without any working is still a result without reasoning under the general rule.

**Model solution 1c.** The new argument is correct. For m_x = 1 the component waves have a nonzero x component of direction, so a transverse field cannot point purely along x. The parallel part varies as sin(πx/L), which does not vanish at L/3. It uses only transversality and component waves, both taught, and the scoring demands no such proof.

**Other changes and languages.** The changes in 2a, and the English rewordings in 1a, 1b and 2b, alter no content. The German and English passages have the same meaning.

**Ceiling for `density`.** 7 + 2.75 = 9.75 still holds as an upper bound.

## 3. The rest of the earlier answer

I see no reason to doubt it. I rechecked the main numbers: λ = 1.21 µm and f = 249 THz; 8.5·10⁷ modes; an edge of 4.75 µm; r² from 9.94 to 10.14, hence six modes. The earlier listed points on `same-frequency`, the 1c model solution and `shell-count` are now dealt with. The two notes on `trust` and goal 2, and the one on unused constants, concern unchanged text and remain notes.

## Findings

- **listed** · `same-density`, wrong result that is not a slip · The old rule giving 0.25 for seeing that L drops out is gone. The new text says only "Nur dann zählt auch der Schluss, dass es auf die Größe oder die Form ankommt". It does not say whether "L drops out, so size does not matter" still earns the 0.25 for "nur die Größe". · Reason for the label: graders could differ by 0.25, but such a script has 0 in `box-density`, so it has at most 9.75 and fails either way.
- **note** · `same-density`, slip that leaves L in the result · "Nur dann zählt auch der Schluss, dass es auf die Größe oder die Form ankommt" pays full points to a script concluding that the mode density depends on the oven's size, the opposite of what goal 3 teaches. · Reason for the label: this is consistent follow-on credit, the slip is charged in `box-density`, and graders agree.
- **note** · `trust` · As before, the 1.25 points can be earned without counting any mode, through "nur bei sehr vielen Moden genau". · Reason for the label: the criterion allows this openly.
- **note** · goal 2 · "So hast du schon beim Tempo der Gasteilchen gezählt" follows the advice to take the middle radius, although the earlier goal used the inner radius. · Reason for the label: the effect vanishes for a thin shell.
- **note** · closing task · h and k_B are listed under "Benutze, wo nötig", but no item needs them. · Reason for the label: harmless.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions, block 7

I compared the two editions passage by passage and recomputed the numbers. I found nothing that would change what a learner understands or what a grader awards.

## Learning goals, pictures, prior knowledge

| Place | What I compared | Result |
|---|---|---|
| Header, big question | Block title, course and part titles, question | Same |
| Goal 1: title, goal statement | "drei Halbwellenzahlen" / "three numbers of half waves" | Same |
| Goal 1: "One direction", "Three directions" | String, drum, mirror walls, parallel field zero, counting line inside the cube, pattern (2,1,1) | Same |
| Goal 1: "Looking at one traveling wave" | Every step of the projection argument, both equations, step into space, rectangular box against cube, root formula | Same |
| Goal 1: "Arrow", "Example" | Distance in the lattice, proportionality to f, example values, coincidence remark, permuted patterns, pointer to goal 2 | Same. "Muster" becomes "point" once, with the same meaning |
| Goal 2: "Two modes per point" | Polarizations; cases with zero, one and two zeros; wall argument | Same. The German gloss "Querwelle" needs no English counterpart |
| Goal 2: "Volume", "Two corrections" | Unit cube per point, conditions for large radius and thin shell, factors 1/8 and 2, boundary faces | Same |
| Goal 2: example and table | All sentences; table headings and all nine entries; ΔN formula | Same |
| Goal 2: accuracy, wavelength | Difference of spheres, handful of modes, converting both limits | Same |
| Goal 3 | Goal statement, substitution, three factors of 2L/c, definition of g, shape argument, example, f² behaviour, "catastrophe" | Same |
| "Builds directly on" (3 goals) | Referenced goal titles | Same |
| Three goal images | Titles and descriptions, including labels, radii and bar heights | Same |
| Prior knowledge | Rule text, 13 goal titles and IDs | Same |

## Closing task and practice link

| Place | What I compared | Result |
|---|---|---|
| Task 1, intro and a) to c) | L, plate position, field condition, restriction "none zero", what is asked | Same |
| Task 2, intro and a), b) | Edge, wavelength limits, plate, required method and reasons, exclusion of the ready-made formula, Anna's and Ben's calculations | Same |
| Task 3 a), b) | Box edges, derivation, comparison, size and shape, frequency limits, reliability question | Same |
| Instructions | Work required, rounding, slip rule, follow-on errors, calculator, time limit, three constants | Same |
| MIT practice link | Source, parts to do, angular frequency, wave vector, licence | Same |

## Model solution, scoring, cards

| Place | What I compared | Result |
|---|---|---|
| Catalog description | Activities, pass mark | Same |
| Grading principle | All rules, including priority of exclusions, misconceptions and own values | Same |
| Solutions 1 a) to c) | Argument, values, six modes, two undisturbed | Same |
| Solutions 2 a), b) | Radii, fractions, result, factors 1/8 and 8 | Same |
| Solutions 3 a), b) | Lattice stretching, cancellation, edge length, counting one by one | Same |
| `pattern-frequency` 2.25 | Requirement, deductions 0.25 / 0.5 / 0.5, five exclusions | Same points |
| `projection` 0.5 | Accepted reasons, bare formula excluded | Same points |
| `same-frequency` 0.75 | Three parts of 0.25, own-pattern rule | Same points |
| `shell-count` 2.25 | Factors, accepted alternative routes, own-condition rule, deductions, exclusions | Same points |
| `missing-factors` 1.25 | 0.5 + 0.25 + 0.25 + 0.25 | Same points |
| `box-density` 2.25 | Ingredients, exclusions, 0.5 for a calculation loss | Same points |
| `same-density` 0.5 | Full and half credit, slip case | Same points (wording note below) |
| `one-mode-box` 1, `trust` 1.25 | Split, accepted range, accepted reasons, exclusion | Same points |
| Indispensable performances | Titles, steps, goals, partial points, ceilings | Same |
| Two cards | Fronts and backs | Same |

## Recomputation (both editions print the same values)

| Place | My check | Result |
|---|---|---|
| Goal 1 example | r = √6 = 2.45; λ = 2.45 µm; f = 122 THz | Correct |
| Goal 2 example | Radii 1000 / 1100 / 1200; ΔN = 7.60·10⁸; difference of spheres 7.62·10⁸ | Correct |
| Goal 3 example | g(55 THz) = 2.82·10³ m⁻³ Hz⁻¹; V = 2.7·10⁻⁸ m³; 7.6·10⁸ modes | Correct |
| Task 1 | λ = 1.21 µm; f = 249 THz; six modes, two undisturbed | Correct |
| Task 2 | Radii 2000 to 2020.2; 8.55·10⁷; factors 1/8 and 8 | Correct |
| Task 3 a) | 2πr²Δr divided by 2L³Δf gives 8πf²/c³ | Correct |
| Task 3 b) | L = 4.75 µm; r² from 9.94 to 10.14; six modes; none at 4.7 or 4.8 µm | Correct |
| Scoring | Step points sum to 12; all three ceilings are 9.75 | Correct |

## Divergences

- **note** · Scoring, `same-density` · „Weicht das eigene Ergebnis nur wegen eines Rechenversehens von dem für den Würfel ab, gibt es trotzdem die vollen $0{,}5$, wenn die Abgabe an ihm richtig abliest, ob es von $L$ abhängt, und es richtig mit dem Würfel vergleicht.“ · "If the learner's own result differs from that for the cube only because of a slip, the full $0.5$ is still earned by reading from it correctly whether it depends on $L$ and by comparing it correctly with the cube." · "Rechenversehen" is specifically a calculation slip, and the German condition ("wenn die Abgabe …") reads more clearly than "is still earned by reading". The points awarded are the same. Proposed: "If the learner's own result differs from that for the cube only because of a calculation slip, the full $0.5$ is still earned if the submission correctly reads from it whether it depends on $L$ and compares it correctly with the cube."

English edition: equivalent
