Verdict: confirmed
Edition: sha256:933cea48203869cab5644ef79b3fcdc49eb4ec0c315820ff0fbaeea4bffd16ce

Path:
- Charging and discharging with exponential functions: teaches the shrinking distance to the final voltage, half time RC·ln 2 and the time constant from readings; example and exercise correct.
- Exponential ansatz: teaches ansatz, derivative check and initial condition; example and exercise correct.
- RC differential equation: teaches charge balance with a sign convention, solution and meaning of RC; example and exercise correct.

Closing task:
- A: goal 1; transfer is working back from rounded readings to the empty capacitor.
- B: goal 1; transfer from the charging current to the discharge time.
- C: goal 3; transfer is a second discharge path in the charge balance.
- D: goals 2 and 1; transfer is an equation with a source term and a non-zero start.
- E: goals 3 and 1; transfer is testing a constant-current argument and solving for the largest resistor.

Must fix: none.
Should improve:
- Lesson 2: show why the ansatz applies to the distance while charging (D' = -U').
- Exercise 1 solution: reword the last sentence on the two distances (DE and EN).
- Rubric B: give the capacitor fraction 7/8 more than the detail mark.
- Rubric A: accept about 6.1 to 6.4 s from rounded readings.
- Rubric E: weigh the largest-resistor question visibly.
- Lesson 1: state the signs of the current.

Edition change of 24 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:c9858d8960999413904ab8538f41d1f7ff4a3a96632494e2945586fac63517ae with this one. Signed currents (+7.0/-7.0 mA), the justification of the ansatz for the distance D=U0-U_C, rubric steps A, B and E and two cards changed. I recomputed the accepted ranges for A from all intervals (the intervals give tau 5.6 to 5.9 s and 6.2 to 6.5 s, inside the accepted bounds), the 7/8 and 3.0 s in B, 37 % and 1.36 kOhm in E, and checked that each omitted core still leaves 12 of 15, below 12.5.

Prior knowledge of 2026-12-25: the block was unchanged at that check. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. Exponential RC behaviour depends on T48, T36 and T59, which still promise half-life, parameter a and resistance; the dropped goals have replacements or are unused.

Last reading of 25 December 2026, edition sha256:1bf081e7dbf49ffd8c942e71ada8018a8aa2b38c3a90aa0751fd49afc47d94c6: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I read the three lessons, the three exercises, the closing task, the solution, the rubric and both cards in German and English and recomputed RC = 3.0 s with +7.0 and -7.0 mA, 2.08 s and 5.38 s, tau = 4.37 s with 2.18 mF, the flash exercise (tau = 8.81 s, 2.2 mF, 2.4 mA, 6.1 s), 7.42 and 2.73 V, 8.83 and 3.25 V, and 50 µF with 0.30 mA. In closing part A every pair of readings gives tau between 5.6 and 5.9 s and a time between 6.2 and 6.5 s, inside the accepted ranges; B gives 3.0 s and 7/8, D gives 15 - 11e^(-0.20t), E gives 6.6 V. The new wording of E fits together: 12 s/(4.0 mF · ln 9) is 1.365 kOhm, 1.36 and 1.37 count, and confirming charge and initial current is asked by “Schritt für Schritt”. Two places must be fixed, a false German sentence about the inner derivative in an exercise and the missing request for the time in closing part B, whose core demands 3.0 s. All three picture texts match their pictures and no sentence of the records has become false, since a script without one core still has 12 of 15, below 12.5.

Edition sha256:933cea48203869cab5644ef79b3fcdc49eb4ec0c315820ff0fbaeea4bffd16ce: an editor decided about the findings of that reading (2 to be fixed, 9 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. I solved part B (one eighth of the current means three halvings in 9.0 s, so the capacitor has reached seven eighths of the source voltage and is down to half 3.0 s into the discharge) and part E (RC = 12 s, 6.6 V left, largest resistance 1.365 kΩ). The time that the core of B scores is now asked for, and the condition 'if it can be determined' does not say whether the forester is right. In the flash exercise the distances 24.0, 15.2, 9.7, 6.1 and 3.9 V do shrink to 63 or 64 % each time, the RC lesson now names the notation dU_C/dt and dQ/dt that its own picture uses, and the charging picture shows 4.2 V and 2.1 V after 2.1 s and 4.2 s and currents from 7 mA and −7 mA as both texts say. The records speak of the step from charging current to discharge time in B and of the refuted constant current and the largest resistor in E, and all of this is unchanged.
