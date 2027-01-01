# Reading of the path · Das ganze Gesetz

| | |
|---|---|
| Block | Das ganze Gesetz (`23871615-35b1-5e18-b4b3-301e35f1f788`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:11550e616a25ded18e0e0ef451faa0477e1dd4b7a62f0dd00b369f494c066f5d` |
| priorKnowledgeSha256 | `sha256:425bf254a3f35c5ae4e095f1083ad23ecd7a01e745ae1c8d30a8e677bab36f08` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

**Bottom line:** the calculations in the two goal texts are correct. I find one gap I would call blocking: the rule for rebuilding the mean occupation is worded in a way that gives a wrong result in closing task 1a. The other gaps are minor.

## The path

### Goal 1: transfer the derivation to other waves and spaces

**What it teaches.** First ask which of the three factors a change affects. Then redo only that factor. Variants covered: flat world, sound in a crystal, wavelength–frequency laws other than λ = c/f, another energy per particle, another occupation rule.

**What carries it.**
- A table assigning each change to a factor.
- A fully worked 2D example: count, carry over, draw consequences (small x, scaling, T³).
- The explanation of the 4 in T⁴: three powers from the three directions, one from hf.
- Sound, as a second case argued in words.
- The water-wave law λ = K/f², to show that one must start from r = 2L/λ.
- The goal image (spherical shell beside annulus).

**Recomputation.**
- 2D count: ¼·2πrΔr with r = 2Lf/c gives 2πfL²Δf/c². Correct.
- u₂D starts as (2πf/c²)k_BT. Height scales as a², area as a³. Correct.
- Sound: three directions give 3·4πf²/v³ = 12πf²/v³. Correct.
- Water waves: r = 2Lf²/K and Δr ≈ 4LfΔf/K. Correct.
- At most one particle: q/(1+q) = 1/(eˣ+1). Correct.

**What a learner can do afterwards.** Count modes in a square, swap the wave speed, start a count with a non-constant speed, and read off a T-power by scaling.

**Is the step to the general method explicit?** Largely yes for counting: the table, the question "which factor?", and "begin one step earlier". It is weaker in two places:
- The non-constant-speed example stops at r and Δr. It never reaches a mode density or a total energy, although the goal promises the whole chain.
- The third table row gets a recipe and a one-line example, with no limits and no consequences.

**Anything before it is explained?** No. The annulus area and the slope of a function are school mathematics.

### Goal 2: test a radiation law and find the error

**What it teaches.** Four checks (units, small x, large x, scaling), then localisation: a pure number points to counting, x-dependence with correct units and scaling points to occupation. It also covers the logic of testing and where a measurement can discriminate.

**What carries it.** Three worked faulty cases, a counterexample to the localisation rule (k_BT in place of hf), and a numerical measurement example.

**Recomputation.**
- Case 1: hf²/c³ has units J s²/m³, so one factor 1/s is missing. Scaling gives a². Correct.
- Case 2: with r = Lf/c the result is πf²/c³ modes, one eighth of the true value. Correct.
- Case 3: the energy per mode tends to hf instead of k_BT. Correct.
- Counterexample: the ratio to Planck is 1/x, with correct units and scaling. Correct.
- 1000 K, 1 THz: x = 0.0480, and classical/Planck = 1.0244 (2.4 %). Correct.
- 1000 K, 100 THz: x = 4.80, and the ratio is 25.1. Correct.

**What a learner can do afterwards.** Screen a formula for light in space, narrow down the faulty step, show it, and choose a frequency at which a measurement decides.

**Is the step to the general method explicit?** Yes, clearly. The limits of the method are also stated, except for the two points under Gaps (changed worlds, cancelling errors). Nothing appears before it is explained.

**Order.** It helps. Goal 1 makes the learner separate the three factors, and goal 2 uses that separation to localise errors. The big question of the block is answered by goal 1 alone.

### Closest model for each closing-task item

| Item | Closest model | What is new |
|---|---|---|
| 1a, counting | Goal 1: 2D example and water waves | Both changes together. The law is f = b/λ², not λ = K/f². Two directions in 2D. The count must be finished for a non-constant speed. |
| 1a, occupation | Goal 1: "at most one", 1/(eˣ+1) | The limit is shared by two modes, so two different states contain one photon. |
| 1b | Prior knowledge: band calculation (closing-task knowledge) | Own formula, energy per area. |
| 1c, factor | Goal 1: T³ by scaling | Mode density independent of f. One must see that the cap does not affect the factor. |
| 1c, find s | Goal 1: "the 4 in T⁴" | Inverse problem with an unknown exponent. |
| 1d | Goal 1: small x in 2D. Goal 2: check 2 and case 3 | A failed k_BT check is correct here. The check's validity must be judged. |
| 2a | Prior knowledge: displacement law | Nothing. |
| 2b | Prior knowledge: scaling of the Planck curve | Expansion with fixed photon numbers, inferring an earlier temperature. No model in this block. |
| 3a | Goal 2: four checks, "where to look" | The error sits in the exponent. |
| 3b | Goal 2: localisation. Prior knowledge: same factor per photon | A new misconception: counting the wall's loss and the mode's gain. |
| 3c | Goal 2: case 2, "a passed check does not prove the formula" | Two errors cancel. A correct result with wrong steps. |
| 3d | Goal 2: measurement paragraph | The rival is "2 × (6)", not the classical law. Also: can data reveal a derivation error? |

I did not check the linked MIT practice problem, as I only have its description.

## Your own solution

Throughout, x = hf/(k_BT) and q = e⁻ˣ.

### 1a

**Grid points.** The box condition r = 2L/λ only counts half waves, so it still holds. With λ = √(b/f):

r = 2L·√(f/b), Δr = L·Δf/√(bf)

Both half-wave numbers are positive, so we take a quarter annulus:

ΔN_points = ¼·2πr·Δr = (π/b)·L²·Δf

So there are π/b grid points, or **2π/b modes**, per area and per hertz.

**Photons per grid point.** At most one photon is allowed in the two modes together. There are three states:

| State | Weight |
|---|---|
| empty | 1 |
| one photon, direction 1 | q |
| one photon, direction 2 | q |

The mean is 2q/(1+2q) = 2/(eˣ+2) per point, or 1/(eˣ+2) per mode.

**Law.**

u_f = (2π/b) · hf · 1/(e^(hf/k_BT) + 2)

The units are (s/m²)·J = J s/m², which is energy per area and bandwidth.

**The three factors.**
- **Mode density changes** to 2π/b, independent of f. There are two dimensions and a different f–λ law. The number of oscillation directions (two) is as in our world.
- **Photon energy is unchanged**, hf, as given.
- **Occupation changes** to 1/(eˣ+2), because of the shared cap. The Boltzmann factor per photon is unchanged.

### 1b

At mid-band, f = 0.20 THz:
- hf = 1.325·10⁻²² J
- k_BT = 1.38·10⁻²² J
- x = 0.960, eˣ = 2.612
- photons per grid point: 2/4.612 = 0.4336
- grid points: (π/b)·Δf = 1.047·10⁶ · 2·10¹⁰ = 2.094·10¹⁶ m⁻²
- photons: 9.08·10¹⁵ m⁻²

**E/A = 1.20·10⁻⁶ J/m².**

The mid-band value is adequate. A three-point (Simpson) estimate differs by about 0.04 %.

### 1c

At a-fold f and a-fold T, x is unchanged, so u_f(af, aT) = a·u_f(f, T). The curve is a times as high and a times as wide, so the area grows as a². For 10 K → 20 K the energy grows **fourfold**.

The cap does not affect this factor. The occupation still depends only on x. The cap changes the height of the curve, not its scaling.

**Second world.** r = 2L·(f/B)^(1/s), and the number of points inside radius r grows as r³ ∝ f^(3/s). So g ∝ f^(3/s − 1). With hf and unchanged occupation as a function of x, the height scales as a^(3/s) and the area as a^(3/s+1). Setting 2^(3/s+1) = 2² gives **s = 3**.

### 1d

**Small f** (eˣ → 1):

u_f ≈ 2πhf/(3b)

Each mode holds hf/3 on average and each grid point 2hf/3. This goes to zero and is not k_BT. It must be so: the three states become equally likely, two of them hold one photon, and there can never be more than hf per grid point, with hf ≪ k_BT.

**Large f:**

u_f ≈ (2πhf/b)·e⁻ˣ

Each mode holds hf·e⁻ˣ. Photons are so rare that the cap is practically never reached, so this is the same as without a cap.

**The demand is wrong for this world.** k_BT per mode comes from a mode being able to take very many cheap photons. That is excluded here. Failing this check does not indicate an error.

### 2a

T = 1.60·10¹¹ Hz / (5.88·10¹⁰ Hz/K) = **2.72 K**.

### 2b

Back then every wavelength was 1100 times smaller, so every frequency was 1100 times higher: f' = 1100 f. Each mode kept its photons, so its mean occupation was the same:

n̄ = 1/(e^(hf/k_BT) − 1) = 1/(e^(hf'/(k_B·1100T)) − 1)

This holds for every mode with one common temperature T' = 1100 T. The mode density 8πf'²/c³ and the photon energy hf' hold in any large volume. The product is therefore a Planck spectrum with **T' = 1100 · 2.72 K ≈ 3.0·10³ K**.

### 3a

| Check | Result for (6) | What it shows |
|---|---|---|
| Units | J s/m³, exponent dimensionless: passes | The 2 is a pure number and is invisible here. |
| Scaling | a³: passes | Likewise. |
| Small f | u ≈ 4πf²k_BT/c³: fails | Half the classical value, k_BT/2 per mode. |
| Large f | u ≈ (8πhf³/c³)·e^(−2x): fails | Falls too fast, short by a factor e⁻ˣ. |

The ratio to Planck's law is 1/(eˣ+1). It depends on x while units and scaling are right, so I would look at the occupation first.

### 3b

**Step (4) is wrong.** The wall's loss of hf and the mode's gain of hf are the same portion seen from two sides. The Boltzmann factor compares two states of the mode, which differ by hf. It already expresses what the loss of hf costs the wall in possibilities. So q = e⁻ˣ, n̄ = 1/(eˣ−1), and

u_f = (8πhf³/c³) · 1/(e^(hf/k_BT) − 1)

### 3c

- **(1) is correct.**
- **(2) is wrong.** All three numbers must be positive, which leaves one eighth, not one quarter. That gives (π/2)r²Δr points.
- **(3) is wrong.** Each grid point has two modes (two polarisations), not one.

The errors are a factor 2 and a factor ½, and they cancel. **The conclusion is false.** Checks on the result test only the result, not each step.

### 3d

Planck divided by (6) is eˣ+1:

| f | x | Planck / (6) | Planck / [2·(6)] |
|---|---|---|---|
| 1 THz | 0.0160 | 2.016 | 1.008 |
| 30 THz | 0.480 | 2.62 | 1.31 |
| 300 THz | 4.80 | 123 | 61 |

At 1 THz the measured value is about twice (6). The remaining 0.8 % is hidden by the 5 % accuracy, hence "only a factor 2 is missing".

I would measure at **300 THz**, where the discrepancy (a factor of about 61) is far beyond any measurement error. 30 THz would also decide it, since 31 % is much more than 5 %. The marking should accept it with that reason.

**No spectrum measurement can reveal the errors found in c).** They cancel exactly, so the result equals Planck's law at every frequency.

### Where I needed or preferred something else

- **1a:** the goal 1 recipe was not enough. I had to use the earlier rule that states of equal energy are each counted.
- **1b:** I used the mid-band method from the closing-task prior knowledge.
- **Everything else:** the path and the listed prior knowledge sufficed.

## Gaps

### Blocking

**1. The averaging rule counts particle numbers instead of states (goal 1; hits 1a, then 1b and 1d).**

The text says to multiply "jede erlaubte Teilchenzahl mit ihrem Boltzmann-Faktor" (every allowed number of particles by its Boltzmann factor) and to divide by the sum of the factors. This is right only if each number belongs to exactly one state.

In 1a the number 1 belongs to two states. A learner who follows the wording has two natural wrong routes:

| Route | Photons per grid point | Value in 1b (correct: 0.434) |
|---|---|---|
| Numbers 0 and 1 for the grid point | 1/(eˣ+1) | 0.277 |
| "At most one" for each of the two modes separately | 2/(eˣ+1) | 0.554 |

The table also files "number of oscillation directions" under mode density only, which invites the second route.

The tool for the correct answer exists in the prior knowledge ("number of states times Boltzmann factor"), so a strong learner gets through. I still rate this blocking, because the block's own rule points the wrong way on a core idea, with 17 of 20 needed to pass.

**Fix:** say "every allowed **state**", and add that several states can have the same particle number and each then counts. An example other than the one in the task would keep 1a a transfer.

### Minor

**2. The limit checks are never carried over to a changed world (1d).**
- Goal 2 limits its formulas to light in space, but says that a failed check surely refutes a law.
- The earlier limit-case goal says without condition that k_BT per mode must remain.
- The "at most one" example in goal 1 is never examined at small or large x.

A learner can still argue from "many cheap photons" in the earlier occupation goal. One sentence would close this: k_BT at small x presupposes unlimited photon numbers. Before applying a check to a changed law, ask which assumption the check rests on.

**3. Cancelling errors are not mentioned (3c).** Goal 2 says that a passed check does not prove the formula, and that there may be several errors. It does not say that a correct formula can come from wrong steps. The task's instruction to examine each step separately makes this manageable.

**4. The non-constant-speed variant is not finished (1a, 1c).** It ends at Δr, with no mode density and no total-energy scaling. The pieces exist elsewhere (the 2D example and the earlier scaling goal), but they are never combined. One closing line for the water waves would do it.

**5. Emphasis does not match the closing task.** Goal 1 says its focus is the first table row (mode density). Yet 1a and 1d depend heavily on the third row (occupation rule), which gets only a short treatment. Fixing gaps 1 and 2 would largely settle this.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, block 14, “Das ganze Gesetz”

## 1. Comparison

With x = hf/(k_BT) and q = e⁻ˣ:

| Item | My first answer | Official answer | Verdict |
|---|---|---|---|
| 1a grid points | π/b per area and Hz | π/b | agree |
| 1a occupation | weights 1, q, q, giving 2q/(1+2q) | same | agree |
| 1a law | (2π/b)·hf/(eˣ+2) | same | agree |
| 1a three factors | density changes, occupation changes, hf unchanged | same | agree |
| 1b | x = 0.960, 0.434 photons per point, 1.20·10⁻⁶ J/m² | 0.96, 0.43, 1.2·10⁻⁶ J/m² | agree |
| 1c factor | 4, by scaling | 4 | agree |
| 1c cap | no influence, occupation depends only on x | same | agree |
| 1c exponent | 2^(3/s+1) = 4, s = 3 | s = 3 | agree |
| 1d small f | 2πhf/(3b); at most hf per point, so k_BT is impossible | same | agree |
| 1d large f | (2πhf/b)·e⁻ˣ; cap irrelevant | same | agree |
| 1d demand | wrong for this world | same | agree |
| 2a | 2.72 K | 2.7 K | agree |
| 2b | Planck spectrum, about 3.0·10³ K | same | agree |
| 3a units, scaling | both pass | same | agree |
| 3a limits | half the classical value; falls as e⁻²ˣ; error depends on x | same | agree |
| 3b | step (4), one portion counted twice | same | agree |
| 3c | (1) right, (2) and (3) wrong, errors cancel, conclusion false | same | agree |
| 3d why “factor 2” | x = 0.016, true/(6) = 2.016 | (6)/true = 0.496 | agree (reciprocals) |
| 3d next measurement | 300 THz, 30 THz also decides | same (38 % instead of 50 % at 30 THz) | agree |
| 3d can it reveal c)? | no | no | agree |

There is no disagreement. I recomputed the model solution's numbers, and they are correct.

## 2. Grade of my own solution

| Step | Points | Remark |
|---|---|---|
| `plane-law` | 3.25 / 3.25 | own count, three states, hf |
| `plane-factors` | 0.75 / 0.75 | |
| `plane-energy` | 0.75 / 0.75 | |
| `plane-scaling` | 3.25 / 3.25 | In 1c I wrote u_f(af, aT) = a·u_f(f, T) without naming the photon energy again. I count it, because the factor a visibly comes from hf in my law. |
| `test-limits` | 3.25 / 3.25 | |
| `background-temperature` | 0.5 / 0.5 | |
| `background-stretch` | 1.5 / 1.5 | |
| `check-units` | 0.5 / 0.5 | brief but sufficient |
| `both-ends` | 1 / 1 | |
| `repair` | 3.25 / 3.25 | |
| `choose-measurement` | 2 / 2 | “A pure factor 2 would hold at every frequency” is only implicit, in my column Planck/[2·(6)]. A strict grader would give 1.75. |

**Total: 20 of 20** (19.75 on the strict reading). Passed.

## 3. Fair grading

### (a) Other correct methods

| Method | Gets the points? |
|---|---|
| Count per mode, 2π/b with q/(1+2q) | yes, named |
| Weights 1 and 2q (states of equal energy taken together) | yes, equivalent |
| Difference of two quarter circles instead of a ring with a derivative | yes |
| Total energy by number of modes or by integral | yes, named |
| s from “the height must double too”, 2^(3/s) = 2 | yes, the path is shown |
| 2b via u_then(1100f) = 1100³·u_now(f) and Planck scaling | yes, as an equivalent route; the split into 0.75 and 0.25 needs a little judgement |
| 3b: “it is one and the same portion, so count it once”, with nothing about what the Boltzmann factor counts | **unclear**, see Findings |

### (b) Small slips

| Slip | Cost |
|---|---|
| hf forgotten in 1a; per point and per mode mixed | 0.5 |
| factor ½ missing in the derivative of √f; width taken over with c = √(bf) | 0.5 |
| quarter forgotten, or L/λ instead of 2L/λ | 1 (the specific criterion governs) |
| arithmetic slip in 1b or 2a | at most 0.5, with follow-through |
| small-f limit wrong in 1d | 0.5 |
| one of the two counting errors in 3c missed | 1 |

These are workable.

### (c) Omission probes

| Missing performance | Best script without it | Total | Declared ceiling |
|---|---|---|---|
| `rebuild` | No own count (mode density taken from elsewhere), three-state occupation right. `plane-law` 0, `plane-factors` 0.75, `plane-energy` 0.75, the rest consistent with its own density. | **16.75** | 16.75, holds |
| `temperature-law` | `plane-scaling` 0, both background steps full | **16.75** | 16.75, holds |
| `correct` | `repair` 0 | **16.75** | 16.75, holds |
| `examine`, whole of 1d missing | `test-limits` 0 | 16.75 | 16.75 |
| `examine`, no limit of the own formula | see below | **18.5, passes** | **does not hold** |
| `examine`, no limit of any formula | see below | **17.5, passes** | **does not hold** |

**The script for 18.5.** In 1d it writes only: “The demand is wrong. At most one photon fits into both modes, so a mode never holds more than hf, which at small f is far below k_BT.” This is the accepted reason. It puts nothing into its own formula and says nothing about large f. It loses 0.5 and 1, so `test-limits` gives 1.75.

**The script for 17.5.** It also skips both limit checks of (6) in 3a. It loses all of `both-ends` (1 point). It still earns `choose-measurement` in full, by evaluating (6) and the correct law numerically at 1 THz and 300 THz. If it also remarks in 3d that the deviation depends on frequency, it reaches 18.

**Further parts a passing script can miss:**

| Missing part | Total |
|---|---|
| the cap judgement in 1c | 19.5 |
| `plane-factors` or `plane-energy` | 19.25 |
| 3a entirely | 18.5 |
| task 2 entirely, or 3d entirely | 18 |
| 3d together with `both-ends` | 17.0 |

## 4. Gaps

**Do my step-1 gaps stand?**

1. **Averaging rule in goal 1.** It stands as an imprecision, but I withdraw “blocking”. The sentence is about filling *one mode*, where each photon number is exactly one state, so it is correct there. The task's pair of modes needs “count states”, which is secured prior knowledge. Seeing this is a fair transfer. Now **listed**.
2. **Limit checks in a changed world.** It stands in weakened form. The unconditional sentence is in an earlier block, and the material to overrule it is there too (“Gäbe es eine Höchstzahl, ginge das nicht”). **Listed.**
3. **Cancelling errors not mentioned.** It stands as a **note**. The task asks for each step to be examined separately.
4. **Water-wave variant not finished.** It stands as a **note**. The 2D example and the scaling block supply the rest.
5. **Emphasis on the first table row.** This is an observation only, and I raise no finding.

**Untaught material in the solution or scoring?** None found. The integral appears only as an optional route.

**Demands the task does not make?** None of weight. The 0.25 for “what would have to hold if only a factor 2 were missing” is a fair part of the asked “why”, though easy to leave implicit.

## 5. Cards

The block has no cards, so there is nothing to check. By the course convention this is not a remark.

## Findings

- **blocking** · scoring `test-limits` and indispensable performance `examine` · A script that never takes a limit of its own formula passes with 18.5 (17.5 with no limit of any formula), against the declared “ceiling 16.75”, because “Ist der Grenzwert bei kleinen Frequenzen falsch berechnet oder fehlt er, kostet das $0{,}5$” and “Fehlt das Ende bei großen Frequenzen oder ist es falsch, kostet das $1$” remain small deductions even when both apply. · Reason for the label: the task does not prove the ability to check a result at limiting cases; one remedy is no points for `test-limits` when neither end of the own formula is examined.
- **blocking** · scoring `repair` · For the answer “it is the same portion, it must not be counted twice”, the exclusion “aber nicht, warum man den Verlust der Wand und den Gewinn der Mode nicht addieren darf” seems satisfied, while “Als Erklärung zählt auch der Weg über die Mode, wenn beides dasteht” and the model explanation suggest that it is only half, since what the Boltzmann factor counts is not said. · Reason for the label: two careful graders can give 3.25 or 0, which here means 20 or 16.75; the criterion should say whether that sentence alone is enough.
- **listed** · goal 1 · “Multipliziere dafür jede erlaubte Teilchenzahl mit ihrem Boltzmann-Faktor, addiere diese Produkte und teile durch die Summe der Boltzmann-Faktoren.” holds only when each number belongs to one state; “jeden erlaubten Zustand” would be safe. · Reason for the label: the sentence is scoped to a single mode, and counting states of equal energy is secured prior knowledge.
- **listed** · prior goal “Aus den Grenzfällen …” · “Bei kleinem $x$ muss $k_BT$ je Mode übrig bleiben, bei großem $hf\,e^{-x}$. Stimmt eines davon nicht, steckt ein Fehler darin.” omits the condition of unlimited photon number. · Reason for the label: a careful learner can derive the exception from the occupation block, and 1d tests exactly that.
- **listed** · scoring `plane-scaling` · “wenn ohne Integral eine der beiden Verdopplungen fehlt: die der Energie je Photon oder die der Breite der Kurve” does not say whether u(2f, 2T) = 2u(f, T), derived from the own law, counts as naming the energy doubling. · Reason for the label: with constant mode density and occupation the factor 2 can only come from hf, so a careful grader accepts it.
- **note** · scoring `plane-scaling` · “Keine Punkte gibt es, wenn der Schluss auf $s$ fehlt” also removes a complete derivation of the factor 4, so a script lacking only s ends at 16.75. · Reason for the label: the rule is unambiguous and may be intended, but it is severe.
- **note** · goal 1, water waves · The example ends at “hier $\Delta r\approx4Lf\,\Delta f/K$”, without mode density or total energy. · Reason for the label: one closing line would complete the chain the goal promises.
- **note** · goal 2 · “Es können auch mehrere Fehler sein.” does not mention that errors can cancel and leave a correct result. · Reason for the label: 3c is solvable without it, and the sentence would be a useful addition.

**Verdict: not confirmed**

## One question on the corrections

# Does the earlier verdict have to change?

**Yes. Both blocking findings are removed, and I found no new one.**

## 1. The blocking findings

**(1) A script could pass without checking limits: removed.** The old "demand" question is gone, so I transferred the scripts to today's 1d.

| Script (everything else complete) | Deductions | Total |
|---|---|---|
| Old 18.5 script: only the low-frequency end from the states; no large end, no own formula, no third world | `test-limits` 0 (M missing) | **16.75**, fails |
| Old 17.5 script: in addition, no limits of (6) | `test-limits` 0, `both-ends` 0 | **15.75**, at most 16.25 if the dependence on x is credited from 3d; fails |
| No formula evaluated at any end, but state arguments and M = 4 complete | `test-limits` 0, `both-ends` 0 | **15.75**, fails |
| Limits of (6) done in 3a, own formula never evaluated, rest of 1d complete | 0.25 | 19.75, passes |

The last script passes legitimately: it has checked a law at both limits and inferred a rule from a limit, which is what `examine` now names. The ceiling of 16.75 holds.

**(2) "It is the same portion, don't count it twice": removed.** The criterion now accepts "Beides ist dieselbe Energie" as an explanation, so the script gets 3.25 (total 20). Even a grader who reads that sentence as a mere comment deducts only 0.5 (19.5), where it was 3.25 before.

## 2. The changed passages

**Recomputed, all correct:**
- Step (2) gives ¼πr²Δr, and four modes per point restore πr²Δr, so the two errors cancel.
- The water-wave density is 4πf³/K².
- In the k_BT example, units and scaling pass and the ratio is 1/x.
- M/(M+1) = 0.80 gives M = 4, and at high frequencies 4q against 2q.

**Ceilings:**
- `rebuild`, `temperature-law` and `correct` still cap at 16.75.
- `correct` no longer requires the explanation of (4). A bare "hf, not 2hf" costs 0.5, which fits a performance named "find and correct".
- An unexplained pair of counting errors still gets 0 on `repair`.

**Taught and asked:** The third world needs state weights, q → 1 and solving for M, all of which the learner has. The two counting errors can be explained from the prior knowledge on distinct patterns and standing waves. Task 1d and 3c now ask for what is scored.

**Languages:** German and English have the same meaning in all changed passages.

The remaining imprecisions are listed below.

## 3. The rest of the earlier answer

I see no reason to doubt the recomputations or the other omission probes. The 1b result of 1.2·10⁻⁶ J/m² checks out.

- The averaging rule in goal 1 is repaired.
- The note on cancelling errors is settled by the new sentences in goal 2.
- The water-wave example now reaches the mode density.
- The remaining older points appear below.

## Findings

- **listed** · scoring `repair` · "Als Erklärung genügt dort eine dieser Aussagen:" is followed by three sentences, and the third, "Beides ist dieselbe Energie.", can be read as a comment on the other two. · Reason for the label: the list reading is the natural one, and "eine dieser drei Aussagen" would settle it.
- **listed** · scoring `test-limits` · "Ist die eigene Formel an keinem der beiden Enden ausgewertet, kostet das einmal $0{,}25$." names no price for an own formula evaluated wrongly. · Reason for the label: the general rule caps a calculation slip at 0.5, and with a correct law from a) the evaluation is one line.
- **listed** · scoring `plane-scaling` · "Keine Punkte gibt es, wenn der Faktor der flachen Welt weder zur richtigen noch zur eigenen Modendichte passt" taken literally also zeroes a pure arithmetic slip, against the general limit of 0.5. · Reason for the label: with two factors of 2, a wrong product almost always means a wrong idea, as in the example the criterion gives.
- **listed** · scoring `plane-scaling` · "wenn ohne Integral eine der beiden Verdopplungen fehlt" does not say whether u(2f, 2T) = 2u(f, T), derived from the own law, names the energy doubling. · Reason for the label: with constant mode density and occupation, the factor can only come from hf.
- **listed** · prior goal "Aus den Grenzfällen …" · "Bei kleinem $x$ muss $k_BT$ je Mode übrig bleiben" omits the condition of unlimited photon number. · Reason for the label: 1d now asks the learner to start from the states, so a careful learner gets the right value.
- **note** · indispensable performance `examine` · It names only the goal "Ein Strahlungsgesetz prüfen und den Fehler in seiner Herleitung finden", while the third-world inference draws on goal 1 ("andere Regeln für die Besetzung"). · Reason for the label: both goals are in this block, so nothing untaught is demanded.
- **note** · scoring `plane-scaling` · "wenn der Schluss auf $s$ fehlt" also removes a complete derivation of the factor 4. · Reason for the label: the rule is unambiguous but severe.

**Verdict: confirmed**

## Call 3 · English edition

# Comparison of the German and English editions: block 14

I compared the texts as supplied. The goal images are available only as titles and descriptions, so I did not check the pictures themselves.

## Goal texts and framing

| Place | What I compared | Result |
|:---|:---|:---|
| Block title, course, part, big question | Wording and position (14 of 14, Part II) | Match |
| Goal 1: title, statement, introduction | Claims and scope (waves, spaces, occupation rules, modes to total energy) | Match |
| Goal 1: table "Change / Factor affected" | All three rows, both columns | Match |
| Goal 1: rule for the mean | Weighting, division by the sum, degenerate states, one-particle case $1/(e^{x}+1)$ | Match |
| Goal 1: flat world | Set-up, quarter ring, one direction of vibration, $g_{2\mathrm D}$, $u_{2\mathrm D}$ | Match |
| Goal 1: consequences and "$T^4$" | Linear start, $a^2$ height, $a$ width, $T^3$, three plus one factors | Match |
| Goal 1: sound | Three directions, common speed as a named simplification, $12\pi f^2/v^3$, range of validity of $T^4$ | Match |
| Goal 1: dispersion | $r=2L/\lambda$, two-centimeter condition, $\Delta r$, $4\pi f^3/K^2$ | Match |
| Goal 2: title, statement, four questions | Each question, including the prefactors | Match |
| Goal 2: first to third case | Every step (1) to (4), factors 8 and $2^3$, $q$ against $q/(1-q)$ | Match |
| Goal 2: condition and direction of inference | "Probable, not certain", ratio $1/x$, several errors | Match |
| Goal 2: measurement paragraph | 1000 K, 5 %, 1 and 100 THz, 2.4 %, factor 25 | Match |
| Both goal images | Titles and descriptions | Match |
| "Builds directly on" (both goals) | Named prior goals | Match |
| Prior knowledge, both lists | Titles one by one, and IDs in the first list | Match |
| Cards | 0 in each edition | Match |

## Closing task

| Place | What I compared | Result |
|:---|:---|:---|
| 1, set-up | $f=b/\lambda^2$, $b$, boundary condition, size of $L$, two modes with at most one photon together | Match |
| 1 a, b | Demands, 10 K, band 0.19 to 0.21 THz | Match |
| 1 c | Temperatures, "no integral needed", second world, unknown $s$ | Match |
| 1 d | Both ends, third world, 0.80, comparison at equal $f$ and $T$ | Match |
| 2 a, b | 160 GHz, constant, factor 1100, photons kept | Match |
| 3, quoted derivation (1) to (6) | Each step, including the errors built into it | Match |
| 3 a to d | Demands, 3000 K, three frequencies, 5 % | Match |
| Instructions and constants | Partial credit, slips, calculator, time limit, $h$, $k_B$, $c$ | Match |
| Practice link | Parts (c) and (d), angular frequency, license | Match |
| Catalog description | Content and pass mark | Match |

## Model solution

| Place | What I compared or recomputed | Result |
|:---|:---|:---|
| Grading principle | All sentences, including override and misconception rules | Match |
| 1 a | $r^2=4L^2f/b$, $\pi/b$, $2q/(1+2q)$, $2/(e^{x}+2)$ | Correct in both |
| 1 b | $x=0.96$, $q=0.38$, 0.43, $2.1\cdot10^{16}$, $1.2\cdot10^{-6}\,\mathrm{J/m^2}$ | Correct in both |
| 1 c | Factor 4, $s=3$, $2^{3/s+1}$, factor 16 | Correct in both |
| 1 d | $2/3$, $2q$, $M=4$, factor 2 | Correct in both |
| 2 a, b | 2.7 K, $\approx3.0\cdot10^3$ K | Correct in both |
| 3 a to c | $4\pi f^2k_BT/c^3$, ratio tending to zero, the two counting errors cancelling | Correct in both |
| 3 d | $x=0.016$, 0.48, 4.8; ratios 0.496 and 38 %; factor about 120 | Correct in both |

## Scoring

| Step or item | Points | What I compared | Result |
|:---|---:|:---|:---|
| `plane-law` | 3.25 | Deductions of 0.5 and 1, numerical-factor width error, all zero conditions | Match |
| `plane-factors` | 0.75 | Three parts of 0.25 | Match |
| `plane-energy` | 0.75 | 0.25 + 0.5, own values, one-formula case | Match |
| `plane-scaling` | 3.25 | Equivalent routes, own density of modes, deduction of 0.5, zero conditions | Match |
| `test-limits` | 3.25 | Three results at 0.5 or 0.25, single 0.25, zero conditions including the link to 3 a | Match |
| `background-temperature` | 0.5 | Value | Match |
| `background-stretch` | 1.5 | 0.75 + 0.25 + 0.5, reverse route | Match |
| `check-units` | 0.5 | 0.25 + 0.25 | Match |
| `both-ends` | 1 | 0.25 + 0.25 + 0.5, credit from b or d, ratio route | Match |
| `repair` | 3.25 | Deductions of 1, 0.5 and 0.25, accepted explanations, zero conditions | Match |
| `choose-measurement` | 2 | 0.5 + 0.25 + 0.75 + 0.5, 30 THz counts in full | Match |
| Total and pass mark | 20 / 17 | Sum of the steps | 20 in both |
| Four indispensable performances | Ceiling 16.75 each | Names, steps, goals, partial points; ceilings recomputed | Match |

I found no case in which the same script would get different points in the two editions.

## Divergences

- **note** · Model solution 3 b · "Der Boltzmann-Faktor sagt, welcher Anteil ihrer Möglichkeiten der Wand bleibt, wenn sie Energie abgibt." · "The Boltzmann factor compares the number of ways open to the wall after it has given off energy with the number before." · The German says that the factor is the fraction that remains, while the English only says that two numbers are compared. Proposed: "The Boltzmann factor says what fraction of its ways remains open to the wall when it gives off energy."
- **note** · Model solution 3 c · "Die hin- und zurücklaufenden Wellen ergeben erst zusammen die stehende Welle." · "The waves traveling back and forth make up the standing wave only together." · The meaning is the same, but the English word order is awkward. Proposed: "Only together do the waves traveling back and forth make up the standing wave."
- **note** · Scoring, `repair` · "Je 0,25 kostet es, wenn das richtige Gesetz fehlt, …" · "It costs 0.25 each if the correct law is missing, …" · The meaning is the same, but "It costs … each" is unidiomatic. Proposed: "Each of the following costs 0.25: the correct law is missing; the correct step (1) is declared wrong; both counting errors are found but it is not said that they cancel; the conclusion is not rejected."

English edition: equivalent
