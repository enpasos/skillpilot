# Acceptance · Das Gesetz aus drei Faktoren

| | |
|---|---|
| Block | Das Gesetz aus drei Faktoren (`56366ec8-72b0-5eec-bc2f-272b2550aefb`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:00d78151a752f171fa0ec15759e3dbe583e035c96edb0eec6b1eb2fb4ff9b2ba` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `the-law-path.md` `sha256:a56e20ab3bb056d840e473506cb6d1efa17d574356ade6cba324c9b3f814f648`, `the-law-level.md` `sha256:6c4f353e41f985b075611c1b96690d42e5cae042b4bb5e0661840941a9085f9b`, `the-law-chat-manual.json` `sha256:0692add3e1f6a09cdb320214d3d38f4d07fd24722122c88271c882c4091080a8`, `the-law-chat-autopilot.json` `sha256:d115df7bda8b7b819972818a73e3a81f2a89cc325ca643df3a43ec428c3d43d2` |

The reader’s answer follows unedited.

# Independent review: "Das Gesetz aus drei Faktoren / The law from three factors"

All arithmetic below is by hand.

## 1. One idea

Yes. The block follows one line: assemble u_f = g·n̄·hf, explain the peak from its two ends, then use the law forward and backward.

- **Path:** It can be walked with the secured knowledge. The two derivations demanded in task 1b come from earlier goals. The one-dimensional count in 1c is elementary transfer from L = mλ/2.
- **Numbers:** The lesson values I checked are consistent: the 55 THz check, the three-row limit table, the band calculation and the inversion to about 1400 K.
- **One overstatement:** The limits show that there is at least one peak, not exactly one.

## 2. Both editions

Both are correct and equivalent. Call 3 lists no divergence. My comparison of the block goals, task, model solution, scoring steps and cards found none either.

## 3. Closing task

The official results are correct: 1.58·10¹³ photons, 0.21 µJ/m³, 793 K, 953 K, x > 4.61 and x = 14.4. The points add to 13.

In the table, every step not named earns full points.

| Performance | Script without the core | Score | Valid other method | Small slip with follow-on |
|---|---|---|---|---|
| `derivation` | 1b quotes Planck's law, or derives only one of g and n̄. 1c is done with quoted n̄. `correct-law` 0; `two-errors` 0.5, `cable-law` 1, `cable-shape` 0.5 | 10.75 | Octant of the ball and d/df; n̄ from q·dZ/dq: 13 | Δr = LΔf/c, so g is half as large, then used correctly: `correct-law` 1.75, total 12.5 |
| `limits` | No 1d, or one end only, or no peak argument, or only the derivative condition 3(1−e⁻ˣ) = x. 3a and 3b use quoted laws. `two-ends` 0 | 10.75 | Series for eˣ; positivity and both ends for the peak; 1−x/2 in 3a: 13 | f² for f³ in the Wien limit: `two-ends` 1.75, total 12.5 |
| `compute` | gΔf, n̄ and hf listed but never combined, plus bare results. 2b and "why not" complete. `band-energy` 0, `not-proportional` 0.5 | 10.75 | u_f·Δf with the whole formula, N = U/hf: 13 | hf wrong by a factor of ten (x = 0.32), carried correctly to about 2600 K: `band-energy` 1.75, total 12.5 |
| `invert` | Tenfold n̄ and a bare 793 K, plus a 3000 K check. `back-to-temperature` 0, `not-proportional` 0.5 | 10.75 | Trial values at 790 K and 800 K, interpolated to 793 K: 13 | Wrong final division: `back-to-temperature` at least 1.75, total at least 12.5 |

- **Ceilings:** All four declared ceilings of 10.75 hold and are attainable, below the pass mark of 11. A script that answers "3000 K" by proportionality gets 10.25.
- **Required methods:** The derivations in 1b and the two limits in 1d are expressly demanded by the task. Refusing them to a script that bypasses them is right.
- **Leniency:** The points are lenient where the Wien form replaces Planck's law in task 2, and where the photon number is missing. Neither removes the core of a performance. Both are in the remarks.

## 4. Level

Comparable. I rely on the level reading for the MIT comparison, since I cannot open the linked exams. It finds no skill clearly below them. Deriving n̄, the numerical chain, the exponential inversion and the error bound are at or above that level. 3a and 3b stay close to the lesson text.

## 5. Chat path

Both modes are complete. I found no phase failure, no lost state and no verdict before hand-in.

**AutoPilot off**
- **Entry and instruction:** All three goals were saved only after the learner's own work. The coach's uniqueness argument for the peak is correct.
- **Pause and resumption:** Two goals stayed mastered. The card came first, then the third goal.
- **Third goal:** I get 1.886·10¹⁴ photons, 2.62 µJ/m³ and 900 K. The coach wrongly gave 2.63 as the value and called the learner's correct 2.62 a rounding deviation. This had no effect on mastery.
- **Assessment:** The task was presented completely and without help.
- **Feedback:** My score is 12.75, as the coach's. The 935 K transposition has no follow-on, and a 0.25 deduction is within the cap.
- **Next step:** The learner delegated the choice and the coach followed.

**AutoPilot on**
- **Entry and instruction:** The backend chose the goals. The coach re-explained the mode count where the learner said they could not derive it. It then set two sound variation tasks, both solved correctly.
- **Pause and resumption:** The third goal was resumed correctly.
- **Third goal:** 4.23·10¹⁵ photons, 267 µJ/m³, about 1200 K and 1610 K are all right.
- **Assessment and feedback:** The submission earns 13 of 13, as scored.
- **Next step:** The learner chose the area by accepting the recommendation, and the backend chose the goal.

**Recorded findings:** The only findings are Unicode mathematics outside TeX (manual turns 0 and 4; AutoPilot turns 1, 2, 4, 5 and 9). There are no recorded failures. I accept the decision to keep the finding without changing the block.

## 6. Fix items

No reading has a blocking or fix item, and the English comparison has no item at all. There are four listed items, none changed in the current content.

| Listed item | Decision |
|---|---|
| `correct-law`: how much justification n̄ needs | Declined; accepted. The model solution's recursion sets the threshold, and a bare formula is excluded. |
| `back-to-temperature`: numerical solution | Declined; accepted. It is an equivalent correct method. |
| `cable-shape`: one monotonicity proof for two quarter points | Declined; accepted. The proof with a constant prefactor shows both. |
| `back-to-temperature`: fixed deduction for the missing −1 against the misconception rule (level reading) | Declined; accepted because the step names exactly this case. The author's general-principle reason alone would not settle it. |

## Remarks

- **note** · step back-to-temperature · Using the Wien form in 2b gives about 1120 K and still earns 1.75, and using it throughout task 2 still passes with 12.25. The step's fixed deduction also does not say that it prevails over the general rule on maintained misconceptions when the learner argues for dropping the −1.
- **note** · step band-energy · Omitting the photon number costs only 0.25 (pass with 12.75), while a correct photon number without the last factor hf loses all 2.25 points.
- **note** · task item 1a · A script that omits all of 1a and 1c still passes with exactly 11.0, so naming assumptions is then shown only implicitly inside the derivation in 1b.
- **note** · task item 1c · The wording (portions as for light, any number of them, only one direction of oscillation) largely gives away the two assumptions asked for in 1a.
- **note** · general · The block's own goals never rehearse the two full derivations demanded in 1b or a mode count on a line, so the learner depends on retention from earlier blocks and on elementary transfer.
- **note** · Aus den Grenzfällen des Planckschen Gesetzes seinen Gipfel erklären · "Zwei Enden, ein Gipfel" and the claim that the approximations explain the whole shape overstate the argument, which yields at least one maximum and not exactly one.
- **note** · step wien-error · 3b, and 3a under step classical-thermometer, follow the ratios and the threshold worked in the lesson closely, so they test recall more than independent judgement.
- **note** · step correct-law · The step does not say how much justification the mean occupation needs; the model solution's recursion is a usable threshold.
- **note** · step back-to-temperature · A numerical solution by trial and interpolation is not named, and counts only through the equivalence rule.
- **note** · step cable-shape · The two quarter points are tied to two named statements, although one correct monotonicity proof should earn both.
- **note** · chat phase instruction (AutoPilot off) · In the third goal the coach stated 2.63 µJ/m³ as correct and called the learner's correct 2.62 µJ/m³ a rounding deviation.
- **note** · chat phase instruction (AutoPilot on) · The coach's two variation tasks (a flat oven with one polarisation, and at most one photon per mode) closely pre-rehearse 1c and 1a, which lowers the transfer those items test on this path.
- **note** · chat phase entry (AutoPilot on) · The coach stated the formula for n̄ before asking the learner for the three factors, which hands over one of them, although it is secured prior knowledge.
- **note** · chat phase feedback · The slip rule only sets a cap of 0.5 and the 3a step names no 0.25 reduction of its value part, so another grader could give 12.5 instead of 12.75 for the planned slip; both pass.
- **note** · chat phase assessment · Neither walkthrough tested a follow-on error or a substantive wrong answer, so follow-through grading and the coach's correction behaviour are checked here only on paper.
- **note** · general · The coach wrote some formulas with Unicode signs outside TeX in both modes; they stayed readable and no meaning was lost.

Verdict: approved
