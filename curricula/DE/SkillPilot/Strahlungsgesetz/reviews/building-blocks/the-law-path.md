# Reading of the path · Das Gesetz aus drei Faktoren

| | |
|---|---|
| Block | Das Gesetz aus drei Faktoren (`56366ec8-72b0-5eec-bc2f-272b2550aefb`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:00d78151a752f171fa0ec15759e3dbe583e035c96edb0eec6b1eb2fb4ff9b2ba` |
| priorKnowledgeSha256 | `sha256:2ba170adef762715955745d05c2ee320e6abaef927d8637ef0656cfef45c018b` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review: Building block 10, "Das Gesetz aus drei Faktoren"

## 1. The path

**Starting point.** The big question has two halves: which formula describes the oven spectrum, and why it has a peak. The learner arrives with the three-factor structure u_f = g·n̄·hf, the mode density, the mean photon number, the classical law and its failure.

### Goal 1: Assemble Planck's law and name the assumptions

- **Teaches:** the product of mode density, mean occupation and photon energy, and which assumption produces which piece of the formula.
- **Carried by:** the three-row table, a numerical check at 55 THz and 1000 K (the arithmetic is consistent), and the list "Welche Annahme steckt wo?".
- **Afterwards the learner can:** write the law, name the origin of π, f², 8, c³, both occurrences of hf and the −1, and evaluate the law at one point.
- **Example to method:** The assembly is explicit ("Multipliziere sie"). The derivation the goal title promises is mostly a collection of earlier results. The counting is recalled in two bullets. The mean occupation is not re-derived; only the reasons behind it are named.
- **Limitation:** The text says the assignment helps to "predict changes", but no changed assumption is ever carried through to a changed formula. There is no case with one polarisation, a capped photon number or another geometry.

### Goal 2: Limits and the peak

- **Teaches:** the Rayleigh-Jeans and Wien limits, the peak as rise at one end and exponential fall at the other, the accuracy of both approximations, heating at fixed frequency, and limits as a check on formulas.
- **Carried by:** both limit calculations, the paragraph "Zwei Enden, ein Gipfel", the three-row table and the two ratios x/(eˣ−1) and 1−e⁻ˣ.
- **Afterwards the learner can:** derive both limits, argue that the oven curve has a peak, and judge when an approximation is usable.
- **Example to method:** Explicit for the limits and for the check ("Als Prüfung"). The two ratios are stated, not derived, though the derivation is one line each.
- This goal answers the "why a peak" half of the big question.

### Goal 3: Energy, photon number, temperature

- **Teaches:** a five-step calculation for a narrow band, when the band midpoint suffices, and the inversion from energy to temperature.
- **Carried by:** one forward and one backward worked example on the same band.
- **Afterwards the learner can:** compute photons and energy per volume, recover T, and reject proportionality between energy and T.
- **Example to method:** Explicit. The steps are numbered, the reason for dividing out the temperature-independent factors is given, and unit checks are named.

### Order

The order 1 → 2 → 3 works. The formula comes first, then its shape, then its use. Goal 3's closing remark about "very small x" benefits from goal 2 coming before it, although goal 3 formally builds only on goal 1. The one combination the closing task needs, inverting an approximate law for T (goal 2 with goal 3), is not shown together anywhere.

### Independent application

- **Close to the worked examples:**
  - 1d repeats goal 2's two limits and peak paragraph.
  - The threshold in 3b is practically printed in goal 2 (the 1 % statement for Wien).
  - 3a lands almost on goal 2's example at x = 0.1.
  - 2a and 2b follow goal 3's forward and backward calculations step for step, and the "why not 3000 K" question mirrors "Ein häufiger Fehlschluss".
- **Real transfer:** mainly 1a and 1c, and to a lesser degree 3a. The block itself does not rehearse this kind of transfer.
- **1b:** It demands full derivations of mode density and mean occupation ("Sie nur zu nennen genügt nicht"). The block never practises these; the learner depends entirely on retention from earlier blocks.

## 2. Solution of the closing task

### 1a) The two errors

1. **4π instead of 8π.** This is a factor of 2 too small. It fits the false assumption that each standing-wave pattern (lattice point) carries only one mode, meaning light has only one oscillation direction. In fact there are two polarisations.
2. **+1 instead of −1.** This fits the false assumption that a mode holds at most one photon. Then there are only the states n = 0 and n = 1, with weights 1 and q = e^(−hf/k_BT). So n̄ = P(1) = q/(1+q) = 1/(e^(hf/k_BT)+1). In fact any number of photons is possible.

### 1b) Derivation

**Mode density.** A lattice point has distance r = 2L/λ = 2Lf/c from the origin. A band Δf therefore corresponds to a spherical shell of thickness Δr = 2LΔf/c.

- Each point occupies a unit cube, so for large r the number of points is about the volume of the shell.
- Only positive numbers count, which leaves one octant.
- Each point carries two polarisations. Boundary points are negligible.

ΔN ≈ 2·⅛·4πr²Δr = πr²Δr = π(2Lf/c)²(2L/c)Δf = (8πf²/c³)·L³Δf

Dividing by the volume L³ and by Δf gives g(f) = 8πf²/c³.

**Mean occupation.** A mode has exactly one state for each n = 0, 1, 2, …, with energy nhf. Each further photon costs the same factor:

P(n+1)/P(n) = e^(−hf/k_BT) = q, so P(n) = P(0)·qⁿ.

The probability of at least one photon is P(1)+P(2)+… = q·(P(0)+P(1)+…) = q. Hence P(0) = 1−q.

Given at least one photon, the number of further photons has the same distribution as at the start. So n̄ = q(1+n̄), which gives n̄ = q/(1−q) = 1/(e^(hf/k_BT)−1).

**Law.** Each photon carries hf, so

u_f = g·n̄·hf = (8πf²/c³) · hf/(e^(hf/k_BT)−1)

### 1c) The cable

**Modes.** Nodes at both ends require L = mλ/2 with m = 1, 2, 3, …, so f = m·c_K/(2L). Neighbouring modes are c_K/(2L) apart. A band Δf containing many modes therefore holds ΔN = 2LΔf/c_K modes. There is one oscillation direction, so no factor 2 for polarisation. Per metre and per bandwidth this is 2/c_K.

**Occupation.** The assumptions are the same as for light (portions hf, any number), so n̄ is as above.

u_f(cable) = (2/c_K) · hf/(e^(hf/k_BT)−1)

**Peak.** With x = hf/k_BT, u = (2k_BT/c_K)·x/(eˣ−1).

- For small x, eˣ ≈ 1+x, so u → 2k_BT/c_K. The curve does not start at zero.
- The derivative of x/(eˣ−1) is (eˣ(1−x)−1)/(eˣ−1)².
- The numerator N(x) has N(0) = 0 and N′(x) = −x·eˣ < 0, so it is negative for all x > 0.

The curve therefore falls monotonically and has **no peak**. The oven's peak needs the mode number growing as f², and here the mode density is constant.

### 1d) Limits of the oven law

- **Small f** (x ≪ 1): eˣ−1 ≈ x, so u_f ≈ (8πf²/c³)·k_BT.
- **Large f** (x ≫ 1): the −1 is negligible, so u_f ≈ (8πhf³/c³)·e^(−hf/k_BT).

The curve starts at zero and first grows as f². At high frequencies the exponential falls faster than f³ grows, so the curve returns towards zero. Since it is positive in between, it has a maximum.

### 2a) 300 K, 20 THz, Δf = 1 THz

- hf = 6.626·10⁻³⁴ · 2.0·10¹³ = 1.325·10⁻²⁰ J
- k_BT = 4.14·10⁻²¹ J, so x = 3.201
- n̄ = 1/(e^3.201 − 1) = 1/(24.56−1) = 0.04245
- gΔf = 8π·(2·10¹³)²/(3·10⁸)³ · 10¹² = 372.3·10¹² = 3.72·10¹⁴ m⁻³
- **Photons:** 3.72·10¹⁴ · 0.04245 = **1.58·10¹³ per m³**
- **Energy:** 1.58·10¹³ · 1.325·10⁻²⁰ J = **2.09·10⁻⁷ J/m³ ≈ 0.21 µJ/m³**

### 2b) Ten times the energy

Mode number and photon energy are unchanged, so n̄′ = 0.4245.

- eˣ′ = 1 + 1/0.4245 = 3.356, so x′ = 1.211
- T′ = hf/(k_B x′) = 1.325·10⁻²⁰/(1.38·10⁻²³ · 1.211) ≈ **793 K**

It is not 3000 K because energy is proportional to T only for x ≪ 1. Here x = 3.2, so the occupation grows much faster than T. At 3000 K, x = 0.320 and n̄ = 2.65, about 62 times the original energy.

### 3a) Classical thermometer at 2.0 THz

The device sets u_f = g·k_B·T_app. The true value is u_f = g·hf·n̄. So T_app = T·x/(eˣ−1), and the bandwidth cancels.

- x = 1.325·10⁻²¹/1.38·10⁻²⁰ = 0.0960
- eˣ − 1 = 0.1008
- T_app = 1000 K · 0.953 ≈ **953 K**

The reading is **too low**. A real mode holds less than the classical k_BT, so the measured energy is smaller than the classical formula predicts for 1000 K. The device therefore infers a lower temperature.

### 3b) Wien approximation

u_Wien/u_f = e⁻ˣ(eˣ−1) = 1−e⁻ˣ. The deviation is e⁻ˣ < 0.01 when **x > ln 100 = 4.61**.

For 450 THz at 1500 K: x = 2.982·10⁻¹⁹/2.07·10⁻²⁰ = 14.4. This is far above 4.61; the deviation is about 6·10⁻⁷. **Yes, the device may be used.**

**Methods.** I needed no method outside the path or school mathematics. The one-dimensional mode count in 1c, the capped occupation in 1a and the monotonicity argument in 1c are not demonstrated as such; they are listed below.

## 3. Gaps

I found **no blocking gap**. The three learning goals assume nothing that is unavailable at the point of use. The minor gaps are all in the closing task.

| # | Where | What is assumed | Severity |
|---|---|---|---|
| 1 | Task 1a | That the learner links "+1" to "at most one photon per mode". Goal 1 and the prior goal on n̄ say only that the −1 comes from unlimited photons, and that a cap would give a different formula. They never show which one. The learner can infer it, or compute it with the two-state method from the earlier goal on state probabilities. | Minor |
| 2 | Task 1c | A mode density in one dimension, per length and bandwidth. The path counts modes only with the 3D shell. The prior goal on standing waves gives L = mλ/2 for a string, but never counts modes per band from it. | Minor (elementary, but unpractised transfer) |
| 3 | Task 1c, "Hat auch diese Kurve einen Gipfel?" | A way to show that there is no peak. Goal 2 shows only how to argue that a peak exists, from the behaviour at both ends. Ruling one out needs monotonic decrease of x/(eˣ−1), which the path never addresses. A finite starting value and a fall to zero alone do not prove it. The derivative is school mathematics, and goal 2's table and ratio give a hint. | Minor |

## Call 2 · part A, the answer of call 1 and part B

# Independent review, step 2: "Das Gesetz aus drei Faktoren"

## 1. Comparison of my first solution with the official one

| Item | Result | Difference and who is right |
|:---|:---|:---|
| 1a two errors | Same | None. The official two-weight calculation for "+1" is correct. My first answer had it too. |
| 1b derivation | Same law | Mine gives P(n)=(1−q)qⁿ and says why "at least one photon" has probability q. The official text goes straight to n̄=q(1+n̄) with half a sentence of reason. It is correct but elliptical. |
| 1c cable law | Same: (2/c_K)·hf/(e^{hf/(k_BT)}−1) | None. |
| 1c peak | Same: no peak | Mine proves that x/(eˣ−1) falls, using the derivative. The official solution asserts it. The assertion is true. |
| 1d limits and peak | Same | None. |
| 2a band | Same values | None. |
| 2b temperature | Same (about 790 K) | None. |
| 3a classical device | Same (about 950 K, too low) | None. |
| 3b Wien | Same threshold and judgement | None. |

I find no mathematical or physical error in the official solution or the scoring steps, and no step that contradicts the task text. The points add to 13.

## 2. Grade of my first solution

| Step | Points | Evidence |
|:---|:---|:---|
| `two-errors` | 0.5 / 0.5 | Both assignments |
| `correct-law` | 2.25 / 2.25 | Octant shell, two polarisations, r=2Lf/c, recursion with q, product |
| `cable-law` | 1 / 1 | 2/c_K and the product |
| `cable-shape` | 0.5 / 0.5 | Constant mode density, falling energy per mode |
| `two-ends` | 2.25 / 2.25 | Both limits and the peak |
| `classical-thermometer` | 0.75 / 0.75 | Value and reason |
| `wien-error` | 0.75 / 0.75 | e^{−x}, threshold, case judged |
| `band-energy` | 2.25 / 2.25 | Photons and energy |
| `back-to-temperature` | 2.25 / 2.25 | Tenfold occupation, x, T |
| `not-proportional` | 0.5 / 0.5 | x not small, check at 3000 K |

**Total: 13 of 13.** A learner who followed the path and worked like this would pass.

## 3. Fair grading

### Score ledger by performance

Every entry not named earns full points. "Slip" means one small error with correct follow-on work.

**Derivation** (`two-errors`, `correct-law`, `cable-law`, `cable-shape`; declared partial 2, ceiling 10.75)

| Probe | What the candidate wrote | Affected steps | Total |
|:---|:---|:---|---:|
| Core omitted, best case | Planck's law as a known formula, or only one of the two factor derivations. 1a and 1c complete, with n̄ quoted in 1c. | `correct-law` 0; `two-errors` 0.5, `cable-law` 1, `cable-shape` 0.5 | 10.75 |
| No work on these steps | Nothing for 1a to 1c | all four 0 | 8.75 |
| Other valid method | Octant of a full ball, then derivative in f. n̄ as the sum of P(at least n)=qⁿ. Cable modes from the frequency spacing c_K/(2L). | none | 13 |
| Slip | Δr=LΔf/c, so g=4πf²/c³. Later steps use it correctly (half the photons and energy, same T). | `correct-law` 1.75 | 12.5 |

The ceiling is correct and attainable. `cable-law` shows that the candidate can assemble three factors, but it does not show the two omitted derivations for the oven.

**Limits** (`two-ends`, `classical-thermometer`, `wien-error`; declared partial 1.5, ceiling 10.75)

| Probe | What the candidate wrote | Affected steps | Total |
|:---|:---|:---|---:|
| Core omitted, best case | No 1d, or only one end. 3a from x/(eˣ−1) with the known classical law. 3b with the known Wien formula. | `two-ends` 0; the other two 0.75 each | 10.75 |
| No work on these steps | Nothing for 1d, 3a, 3b | all three 0 | 9.25 |
| Other valid method | Series for eˣ. Peak because u is positive and tends to 0 at both ends. 1−x/2 in 3a. | none | 13 |
| Slip in 1d | f² written for f³ in the Wien limit, argument otherwise right | `two-ends` 1.75 | 12.5 |
| Slip in 3a | x ten times too large, giving about 600 K, direction explained | `classical-thermometer` 0.25 | 12.5 |

The ceiling is correct. 3a and 3b do not contain the peak explanation, so they cannot supply the omitted core.

**Compute** (`band-energy`, `not-proportional`; declared partial 0.5, ceiling 10.75)

| Probe | What the candidate wrote | Affected steps | Total |
|:---|:---|:---|---:|
| Core omitted, best case | No 2a. In 2b finds x and n̄ at 300 K, then T, and says that hf exceeds k_BT. | `band-energy` 0; `not-proportional` 0.5 | 10.75 |
| No work on these steps | No 2a and no "why not 3000 K" | both 0 | 10.25 |
| Other valid method | u_f·Δf with the whole formula, photons as energy divided by hf | none | 13 |
| Slip | hf wrong by a power of ten (x=0.32, n̄≈2.65). 2b carried through correctly to about 2.6·10³ K, with a matching reason. | `band-energy` 1.75 | 12.5 |
| Photon number missing | Energy only | `band-energy` 2.0 | 12.75 |
| Energy missing | Photon number only | `band-energy` 0 | 10.75 |
| −1 dropped in 2a only | The value is reused and inverted exactly in 2b | `band-energy` 2.0 | 12.75 |
| −1 dropped in 2a and 2b | Wien both ways, T about 1.07·10³ K | `band-energy` 2.0, `back-to-temperature` 1.75 | 12.25 |

**Invert** (`back-to-temperature`; declared partial 0, ceiling 10.75)

| Probe | What the candidate wrote | Affected steps | Total |
|:---|:---|:---|---:|
| Core omitted, best case | Tenfold occupation at most, no T from the law. 3000 K check for "why not". | `back-to-temperature` 0 | 10.75 |
| Proportionality defended | "3000 K" | `back-to-temperature` 0, `not-proportional` 0 | 10.25 |
| Other valid method | Whole formula solved for T | none | 13 |
| Numerical method | Trial values at 790 K and 800 K, interpolated to about 793 K | full under the equivalence rule; 0 for a strictly literal grader | 13 (strict: 10.75) |
| Slip | Target n̄ ten times too large, T about 4.5·10³ K | `back-to-temperature` 1.75 | 12.5 |
| −1 dropped in 2b only | T about 1.12·10³ K | `back-to-temperature` 1.75 | 12.5 |

### Answers

**(a) Other correct methods.** They receive full credit under the equivalence rule. A grader who follows the step texts literally might penalize two approaches:
- a numerical solution in 2b;
- a single proof in 1c that the whole curve falls, without naming the constant mode density separately.

**(b) Small errors.** They cost little: at most 0.5 once, and follow-on work is protected. The all-or-nothing cases concern missing work, not slips.

**(c) Omitted performances.** No script can pass without the core of a performance. All four ceilings are 10.75, below 11, and each is attainable. Each of the three goals has at least one such performance. Some further parts can be missed in a passing script:
- the assumptions in 1a together with all of 1c still leave 11.0;
- 3a and 3b together leave 11.5;
- the photon number alone leaves 12.75.

## 4. Gaps, revised

Neither the official solution nor the rubric uses anything that the path did not teach or list as prior knowledge. There is no section of additional prior knowledge for the closing task only.

1. **"+1" means at most one photon (1a).** This is smaller than before. The rubric asks only for the assignment, not for the capped formula.
2. **Mode density on a line (1c).** This remains unpractised transfer. It is reachable from L=mλ/2.
3. **No peak (1c).** This is smaller than before. The rubric accepts the statement that the energy per mode falls, without proof.

## 5. Cards

Both cards are correct and consistent with the path. The first gives the three factors correctly. The second gives the two limits as energy per mode, which follows directly from the lesson. Neither is a shared card that would need to be deferred.

## Findings

- **note** · step `correct-law` · The zero rule makes the pass depend on re-deriving the mode density and mean occupation, which earlier goals developed; a script that only assembles the stated factors, as the wording "aus … herleiten" might suggest, ends at 10.75. · Reason for the label: the task says that naming them is not enough, both derivations are secured prior knowledge, and the assembly that belongs to this goal is part of the same core.
- **listed (E)** · step `correct-law` · The step does not say how much justification the mean occupation needs, and the model solution itself gives the recursion without saying why q is the probability of at least one photon. · Reason for the label: the model solution sets a usable threshold, so a careful grader accepts the recursion or a sum and rejects a bare formula.
- **listed (E)** · step `back-to-temperature` · "Ohne das Auflösen nach der Temperatur" does not say whether a numerical solution by trial and interpolation counts. · Reason for the label: it still solves the equation for T and the equivalence rule covers it, so a careful grader gives full points.
- **listed (E)** · step `cable-shape` · The two quarter points are tied to two named statements, so one correct proof that the whole curve falls could be read as showing only one of them. · Reason for the label: the proof rests on the constant prefactor and is equivalent, so a careful grader gives 0.5.
- **note** · step `back-to-temperature` · Leaving out the −1, even as a deliberate Wien approximation that puts T far off, still earns 1.75 in 2b (and the same omission costs only 0.25 in `band-energy`). · Reason for the label: the rule is explicit and the chain from energy to temperature is still shown, so this is a choice about points and not a missing core.
- **note** · step `band-energy` · The performance `compute` names the photon number, but a script that never gives it loses only 0.25 and passes with 12.75. · Reason for the label: the photon number is a further part of the goal, while the core covered by the ceiling is putting the band energy together.
- **note** · step `band-energy` · A script with the correct photon number that omits the last multiplication by hf loses all 2.25 points, whereas omitting the photon number costs 0.25. · Reason for the label: an asked result is missing, which is not a calculation slip, so this concerns only the distribution of points.
- **note** · goal "Das Plancksche Strahlungsgesetz aus drei Faktoren herleiten" · The closing task tests the assumption behind only two parts of the formula, and a script can miss these together with all of 1c and still pass with 11.0. · Reason for the label: naming assumptions is a further part of the goal, and the derivation core stays indispensable.
- **note** · goal "Aus den Grenzfällen des Planckschen Gesetzes seinen Gipfel erklären" · Both applications of the approximations (3a and 3b) can be missed in a passing script with 11.5. · Reason for the label: they are further parts of the goal, while its core in 1d cannot be skipped.
- **note** · task item 1a · The path never carries a changed assumption through to a changed formula, so the learner must infer that "+1" belongs to a limit of one photon per mode. · Reason for the label: it follows from the taught origin of the −1 and from prior knowledge about two-state probabilities.
- **note** · task item 1c · Counting modes per length and bandwidth on a line is not practised anywhere. · Reason for the label: it is elementary transfer from the taught condition L=mλ/2, and missing it alone does not fail a script.
- **note** · task item 1c · The path shows how to argue that a peak exists but not explicitly how to rule one out. · Reason for the label: the rubric accepts the statement that the energy per mode falls, which a learner can get from the taught ratio and limits.

Verdict: confirmed

## Call 3 · English edition

# Audit

## Block-level items

| Item | Checks | Result |
|:---|:---|:---|
| Big question | Asks why the spectrum has a peak and which formula describes it | Same |
| Catalog description | Correct the formula, derive it, transfer to a cable, explain the peak, calculate in a band, assess two methods; pass mark 11 of 13 | Same |

## Block goals and images

**Goal 1, three factors**
- The goal statement, three-row table, law, smooth-curve condition and list of constants match.
- All four assumption bullets and the zero-point remark match, including "only" and "without".
- Product check: 2.82·10³ × 0.0769 × 3.64·10⁻²⁰ ≈ 7.89·10⁻¹⁸. Both editions give 7.9.
- The image shows the same three trends, 1000 K and 58.8 THz.

**Goal 2, limiting cases**
- Both conditions (hf ≪ k_BT and hf ≫ k_BT), both approximate laws and the peak argument match.
- All 15 numerical table entries (x, classical, Planck, Wien for three frequencies) match.
- Ratios match: x/(eˣ−1) = 0.95 at x = 0.1, and 1−e⁻ˣ = 0.99 at x = 4.6. The directions "too high" and "too low" also match.
- The heating argument (e⁵ ≈ 150), the classical-limit check and the image match.

**Goal 3, calculations**
- All five steps and their values match.
- The band-middle condition, including u_f/(hf) for photon number, and the 0.3 % figure match.
- The inverse calculation matches: 0.179, 6.58, 1.88, 1400 K.
- The "not proportional" statement (2.3 times against 1.4 times) and the image match.

## Prior goals (full texts)

| Goal (short name) | Checked | Result |
|:---|:---|:---|
| Boltzmann factor | Conditions; 0.50, 0.25, 0.71; inverse formulas; limits | Same |
| Probabilities from ratios | 4/7, 2/7, 1/7; mean energy; 0.11, not 0.1 | Same |
| Energy levels | Degeneracy formula; 2.9, 1.7, 0.47; 32 % | Same |
| Counting reservoir ways | Table 10, 5, 1; 16; equal-likelihood assumption | Same |
| Large reservoir | Givers and takers; 0.4999, 0.4995; less-than-half limit | Same |
| Exponential function | w(a+b) rule; 0.71, 0.35; 0.7, 0.24, 0.07 | Same |
| Density with height | Density law; half-height; 2.67·10²⁰ per J | Same |
| β = 1/(k_BT) | Both pressure routes and signs; 3.77·10⁻²¹ J | Same |
| Velocity width | Gaussian; prefactor; 298, 597, 600 K | Same |
| Equipartition | Conditions; term counts; 64 nm; limit for energy portions | Same |
| Speed distribution | v² times Boltzmann factor; 2.0 and 0.27 | Same |
| Spectral curve | Height against area; 79 and 184; no energy at a single frequency | Same |
| Temperature only | Filter argument and second law, including negations | Same |
| Three factors | Product; mean occupation against occupied fraction; example | Same |
| Standing waves | Geometry; r = 2Lf/c; 122 THz | Same |
| Shell counting | Polarizations; zero-index cases; 7.6·10⁸ and 7.62·10⁸ | Same |
| Density of modes | Derivation; size independence; 2.8·10³ | Same |
| Classical law | k_BT per mode; all six table values | Same |
| Ultraviolet catastrophe | Factor of eight; condition for a finite sum | Same |
| Energy steps | Classical and frozen cases; all x values; 10¹⁹ modes | Same |
| Probability of n photons | (1−q)qⁿ; exactly, at least, at most | Same |
| Mean photon number | Recursion; both limits; difference between n̄ and q | Same |

The index of prior goals lists the same identifiers in the same order.

## Closing task and model solution

| Item | Task | Solution |
|:---|:---|:---|
| 1a | Same faulty formula (4π and +1) and same request | Same two assumptions and weights 1 and q |
| 1b | Same permitted facts; quoting g and n̄ is not enough | Same counting, recursion and law |
| 1c | Same cable conditions: one oscillation direction, zero voltage at both ends, any number of portions | Same 2/c_K density, law, limit 2k_BT/c_K and "no peak" reasoning |
| 1d | Same two limits and peak explanation | Same formulas |
| 2a | Same temperature, band and both quantities | Same: x = 3.20, n̄ = 0.0425, 1.6·10¹³ photons, 0.21 µJ/m³ |
| 2b | Same tenfold energy and "why not 3000 K" | Same: n̄ = 0.425, x = 1.21, about 790 K |
| 3a | Same data; asks for the value and the direction | Same: x = 0.096, factor 0.953, about 950 K |
| 3b | Same 1 % criterion and red-light case | Same: limit ln 100 ≈ 4.61, x = 14.4, device may be used |

The instructions on showing work, equivalent methods, rounding, slips, follow-through, calculator, time limit and constants also match.

## Scoring rules

**General rules.** Both editions agree on:
- evidence counting anywhere in the submission;
- no unnamed partial credit;
- no points for unsupported or copied results;
- precedence of "no points" conditions;
- treatment of maintained misconceptions and of the learner's own values;
- a cap of 0.5 for a minor slip, applied only in the step where it occurs.

| Step | Points and partial credit in both editions | Result |
|:---|:---|:---|
| `two-errors` | 0.5 (0.25 + 0.25) | Same |
| `correct-law` | 2.25; zero if either derivation is missing | Same |
| `cable-law` | 1 (0.5 + 0.5); extra doubling costs 0.25 | Same |
| `cable-shape` | 0.5 (0.25 + 0.25) | Same |
| `two-ends` | 2.25; zero if either end or the peak explanation is missing | Same |
| `classical-thermometer` | 0.75 (0.5 + 0.25) | Same |
| `wien-error` | 0.75 (0.5 + 0.25) | Same |
| `band-energy` | 2.25; missing photon number or dropped −1 costs 0.25 each; zero without combining the factors or with the classical law | Same |
| `back-to-temperature` | 2.25; missing temperature value costs 0.25; dropped −1 costs 0.5; zero without solving for T | Same |
| `not-proportional` | 0.5; same examples of valid reasons | Same |

The step points add to 13 in both editions, and the pass mark is 11.

## Indispensable performances

| Performance | Ceiling check | Result |
|:---|:---|:---|
| `derivation` | 13 − 4.25 + 2 = 10.75 | Same, below 11 |
| `limits` | 13 − 3.75 + 1.5 = 10.75 | Same, below 11 |
| `compute` | 13 − 2.75 + 0.5 = 10.75 | Same, below 11 |
| `invert` | 13 − 2.25 + 0 = 10.75 | Same, below 11 |

The assigned steps and goals match for all four.

## Cards

- **Card 1:** same question, law and three factors.
- **Card 2:** same two limits, with k_BT per mode and hf·e^(−hf/(k_BT)) per mode.

## Divergences
None.

English edition: equivalent
