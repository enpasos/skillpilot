# Reading of the level · Das ganze Gesetz

| | |
|---|---|
| Block | Das ganze Gesetz (`23871615-35b1-5e18-b4b3-301e35f1f788`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:05822c91f685b4ba8393eeb95187743a7e9785621f2e464d8ca87b8d4de29b45` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| Method | Claude Code 2.1.332, effort high, no tools, one fresh call. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

The reader’s answers follow unedited.

# Review: closing task "Prüfung zu Teil II"

I re-did the arithmetic of the model solution by hand (mode density, x ≈ 4.80, n̄ ≈ 0.0083, about 5.75·10⁻⁷ J/m², 2.72 K, about 2990 K, the limits of (6), and the values at 3, 30 and 200 THz). I found no mathematical error. The rubric sums to 20, and the three ceilings of 16.75 are consistent with the step points.

## 1. Skills

| # | Skill (task item) | Exam problems that examine it |
|---|---|---|
| K1 | Count modes and get a mode density for another dimension and dispersion (1a) | 2004 Exam 4, 1(a), 1(b); 2003 Exam 4, 2(a), 2(b); 2004 Exam 4, 2(a)–(c); 2013 Final, 3(a), 3(b), 4(a), 4(b) |
| K2 | Assemble the spectral energy law (1a) | 2004 Exam 4, 1(c). As a step towards a total: 2013 Final, 3(c), 4(e) |
| K2b | Say which factor changes and why (1a) | No direct item |
| K3 | Evaluate the energy in a band numerically (1b) | No numerical item. Nearest: 2013 Exam 2, 3(b), a symbolic use of the radiation law over a frequency range |
| K4 | Temperature dependence of the total energy, compared with 3D (1c) | 2004 Exam 4, 1(d); 2013 Final, 3(c), 4(e), 4(f) |
| K5 | High-temperature behaviour with finitely many modes (1d) | No direct item. Limit questions: 2013 Exam 2, 2(b), 2(c); 2004 Exam 3, 4(d), 4(e) |
| K6 | Temperature from the spectral peak (2a) | No item |
| K7 | Show the spectrum stays Planckian under stretching (2b) | No direct item. Loosely related: 2003 Exam 3, 1(e), temperature after a slow adiabatic change in a classical gas |
| K8 | Test a result by units and limits (3a) | No item tests a presented formula. Nearest: 2003 Exam 4, 1(d), which requires a plausibility check of one's own result; 2004 Exam 3, Problem 2, which judges candidate curves |
| K9 | Locate and repair errors, including normalised probabilities (3b) | No error-finding item. The sub-skill of normalised Boltzmann probabilities and averages: 2013 Exam 2, 2(a); 2013 Final, 2(a), 2(b); 2004 Exam 3, 4(a), 4(b) |
| K10 | Judge what a measurement reveals and choose the next one (3c) | No item |

**Linked practice.** 2004 Exam 4, 1(c) and 1(d) do examine K2 and K4, and the attribution and the angular-frequency warning are appropriate. Both rely on 1(a) and 1(b) as intermediate work. No solution text is available for this paper, so my comparison rests on the question paper.

## 2. Demand

- **K1: transfer.** The task changes dimension, number of vibration directions and dispersion at once. The nearest items are:
  - 2004 Exam 4, 1(b): two-dimensional waves with walls.
  - 2013 Final, 3(b): oscillator modes with a different dispersion, in three dimensions.
  - 2003 Exam 4, 2(b): states in two dimensions.
  - 2004 Exam 4, 2(c): a less regular dispersion, with somewhat more geometric demand.

  Goal 1 already works through a two-dimensional case and a non-linear dispersion separately, so the new element is mainly their combination.
- **K2 and K2b: routine assembly plus justification.** The assembly matches 2004 Exam 4, 1(c). The explicit account of all three factors goes beyond it.
- **K3: routine.** The exams are essentially symbolic.
- **K4: transfer and justification.** A scaling argument without an integral, plus a reasoned comparison with 3D. 2004 Exam 4, 1(d) asks for the changed law. 2013 Final, 3(c) and 4(e) require setting up an integral, which the task replaces by a valid different method.
- **K5: justification and transfer.** No exam item asks what a highest frequency does to a mode spectrum.
- **K6: routine**, a single division.
- **K7: proof-like justification.** It is guided by the stated assumption about photons.
- **K8: reverse question.** The three checks are named for the learner, but the interpretation is theirs.
- **K9: reverse question with derivation.** The faulty chain follows the course's own derivation, so spotting the errors is near transfer. Deriving the mean occupation goes beyond several exams, whose information sheets supply oscillator statistics (2013 Exam 2, 2013 Final, 2004 Exam 4).
- **K10: reverse question** with quantitative support.

## 3. Steps and workload

Times are my estimates for a well-prepared learner of this course, including written justifications.

| Scoring step | Solution steps and rationale | Minutes |
|---|---|---|
| `layer-law` | 5: relation, inversion, count, band, assembly | 6–9 |
| `layer-factors` | 3 short justifications | 3–5 |
| `layer-energy` | 4: exponent, occupation, mode number, product | 3–5 |
| `layer-scaling` | 5: occupation, height, width, total, comparison | 4–7 |
| `layer-hot` | 4: finite modes, classical mean, dependence, conclusion | 3–5 |
| `background-temperature` | 1 | 1 |
| `background-stretch` | 3: transfer, identification, value | 4–8 |
| `check-units` | 1 | 2–3 |
| `test-limits` | 4: two limits, two comparisons | 5–8 |
| `repair` | 7: two diagnoses, two corrections, derivation, law, carried steps | 10–15 |
| `choose-measurement` | 5: values at three frequencies, verdict, choice | 6–10 |
| **Total** | **about 42** | **47–76** |

By task item: task 1 takes 19–31 min, task 2 takes 5–9 min, task 3 takes 23–36 min.

MIT comparators, with proportional times that are only estimates. Parts without their own mark are listed with the whole problem.

| Comparator | Points | Proportional time |
|---|---|---|
| 2004 Exam 4, Problem 1, (a)–(d) together | 35 | about 31.5 min |
| 2004 Exam 4, Problem 2, (a)–(g) together | 35 | about 31.5 min |
| 2003 Exam 4, Problem 2, (a)–(d) together | 35 | about 31.5 min |
| 2003 Exam 4, Problem 1, (a)–(d) together | 35 | about 31.5 min |
| 2013 Final, Problem 3, (a)–(d) together | 20 | about 36 min |
| 2013 Final, Problem 4, (a)–(f) together | 20 | about 36 min |
| 2013 Final, Problem 2, (a)–(d) together | 20 | about 36 min |
| 2003 Exam 3, Problem 1, (a)–(e) together | 45 | about 40.5 min |
| 2013 Exam 2, 2(a), 2(b), 2(c), 3(b), each | 10 | about 9 min |
| 2004 Exam 3, Problem 2 | 10 | about 9 min |
| 2004 Exam 3, 4(a) | 7 | about 6.3 min |
| 2004 Exam 3, 4(b) | 4 | about 3.6 min |
| 2004 Exam 3, 4(d), 4(e), each | 3 | about 2.7 min |

The whole task is roughly half to five sixths of a 90-minute term paper in content. It has no time limit, and the workload is fair.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| K1 | comparable | Own counting with a combined change. Some exam items are harder in one respect (geometry, or a frequency-dependent result), none clearly in the whole performance. |
| K2, K2b | comparable to above | Same assembly, plus an explicit justification. |
| K3 | above in kind, low in difficulty | Numbers are demanded where the exams stay symbolic. |
| K4 | comparable | No integral set-up, but a full argument and a comparison. |
| K5 | above | No exam counterpart. |
| K6 | routine | No exam uses it, even as a step. There is no demand to fall below. |
| K7 | above | No direct counterpart. The calculation itself is short. |
| K8 | above | The exams only touch on plausibility checks. |
| K9 | above | No error-finding item, and the occupation must be derived. |
| K10 | above | No exam counterpart. |

No examined skill is clearly below the exam level.

## 5. Connecting block

The task does integrate the earlier topics: counting, occupation, photon energy, scaling, spectral peak, limiting cases and normalised Boltzmann weights. The flexing layer and the faulty derivation are unfamiliar as posed, though each stays close to taught patterns.

- **Supported by direct exam items:** the chain from counting to law to temperature dependence (2004 Exam 4, Problem 1; 2013 Final, Problem 3).
- **Resting on inferred benchmarks:** the stretching argument, the error analysis and the choice of measurement.

The central comparison is therefore supportable.

## Findings

- **blocking (D)** · step `repair` · Item 3b explicitly asks in which steps the error is only carried forward, but no point depends on answering this. The rubric only deducts if a carrying step is called an error of its own, so a script that skips this half of the question can earn full marks. · Reason for the label: an asked result carries no point, which is category D even though the gap is small and the level is unaffected.
- **listed (F)** · task item 1a–1c · The task does not say that zero-point energy of the vibrations is left out, whereas comparable MIT items state this convention. · Reason for the label: the wording about taking up energy in portions, and the finite ratio expected in 1c, lead a careful learner to count only the portions.
- **listed (E)** · step `layer-law` · The clause denying points for the other factors when no own counting is done does not say whether it also covers `layer-factors`. · Reason for the label: read within its own step it is clear, the stated ceiling assumes that reading, and a script without counting stays below the pass mark either way.
- **note** · step `background-stretch` · Full marks are reachable from the occupation alone, without saying that mode density and photon energy keep their form, which the claim about the spectrum also needs and the model solution mentions. · Reason for the label: the asked result is scored, so this concerns only how strict the demand is.
- **note** · step `repair` · A script that finds and corrects the counting error but misses the normalisation gets nothing from this step. · Reason for the label: this is a deliberate, clearly stated weighting of an indispensable performance, not an error or ambiguity.
- **note** · task item 1a · The chosen dispersion makes the mode count very simple in frequency, so the technique from goal 1 of getting the shell or ring width from the slope is hardly tested. Goal 1 also prepares the two ingredients closely. · Reason for the label: the transfer is moderate but real, and the skill is not clearly below the exam level.
- **note** · goal "Die Herleitung auf andere Wellen und andere Räume übertragen" · The linked practice items use the same setting as the goal's worked example, so they offer little fresh transfer. · Reason for the label: this concerns the value of the practice, not the level of the closing task.
- **note** · goal "Ein Strahlungsgesetz prüfen und den Fehler in seiner Herleitung finden" · The goal names scaling as one of the checks, but item 3a does not ask for it on the faulty formula; scaling appears only in 1c. · Reason for the label: no exam examines this check, so nothing falls below the yardstick.
- **note** · general · The stretching argument, the error analysis and the choice of measurement have no direct exam item, so their level rests on inferred benchmarks. The core chain of this part exam is directly supported. · Reason for the label: this is a limit of the evidence, not a defect of the task.

Overall level: comparable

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

Blocking findings of the earlier answer

There was one: category D, step repair. Item 3b asks which steps only carry the errors on, but no point depended on answering it.

It is resolved in both languages. Leaving this open now costs 0.25 ("wenn offenbleibt, dass die übrigen Schritte nur weiterrechnen" / "if it remains open that the other steps only carry the errors on"). A script that skips this half of the question can no longer get full marks. The model solution states the expected answer in both editions.

Changed passages

Correctness: The counting with one eighth of the shell and two polarizations gives 8πf²/c³. P(0) = 1 − q, P(n) = (1 − q) qⁿ, n̄ = q/(1 − q), the route n̄ = q(1 + n̄) and the final law are all correct. Placing the counting error in (2) or in (3) is handled consistently.

Equivalence: The German and English rubric and model solution agree in content, conditions and point values.

Points: The step points still add to 20. The deductions in repair total at most 1.5 of 3.25 once the normalization has been corrected, so no negative score can arise. Without that correction the step still gives 0.

Indispensable performances: The ceilings remain 16.75 for rebuild (9.25 + 7.5), examine (14 + 2.75) and correct (16.75 + 0), all below 17. The change only adds a deduction, so it opens no new way to pass.

Notes (not blocking)

1. Model solution of 3b, both languages: "Die übrigen Schritte rechnen mit den Fehlern nur weiter" / "The other steps only carry the errors on" is too broad. Step (1) is simply correct and carries no error. If the counting error is placed in (3), step (2) is also correct. More precise: (1) is correct, and (5) and (6) only carry on, as does (3) if the error is placed in (2).

2. Step repair: "offenbleibt" / "remains open" should be read as requiring the script to say something about the other steps. Naming only the wrong steps should not count, since otherwise the deduction would hardly ever apply. "Wenn die Abgabe nicht sagt, dass …" / "if the answer does not say that …" would make this explicit and is also more natural English.

3. Step repair: A script that misses the eighth will end with a law containing 64π. "Das Gesetz am Ende fehlt" / "the law at the end is missing" is best read as no law being given, so only the deduction of 1 applies. Saying that a wrong law caused by the missed eighth costs no additional 0.25 would remove any doubt.

Verdict: confirmed
