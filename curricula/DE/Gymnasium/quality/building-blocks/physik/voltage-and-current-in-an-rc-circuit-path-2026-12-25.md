Verdict: confirmed
Edition: sha256:7ffa8ebc5f606c6e2807b45e52acd84d2a0260c5302c13abdaa0f21240728b90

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

Prior knowledge of 2026-12-25: the block is unchanged. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. Exponential RC behaviour depends on T48, T36 and T59, which still promise half-life, parameter a and resistance; the dropped goals have replacements or are unused.
