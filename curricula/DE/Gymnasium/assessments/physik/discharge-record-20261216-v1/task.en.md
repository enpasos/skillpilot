# Is the lab entry correct?

**A · The pulse**

A sensor emits a short flash of light. Its capacitor then discharges through a fixed ohmic resistor. In this model there is no other current path. At the start of the discharge the voltage between positive plate a and plate b is $8.0\,\mathrm{V}$. The lab entry for that instant reads “charge on a about $135\,\mathrm{\mu C}$”. Current out of a counts as positive. The sensor records rounded values.

| Time in $\mathrm{ms}$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Current in $\mathrm{mA}$ | 40.0 | 32.0 | 25.6 | 20.5 | 16.4 | 13.1 | 10.5 |

Plot current against time and determine the resistance. Use your graph to estimate the initial charge on a. Explain your approach, also state the change in charge during the recording and assess the entry. What do the measurements alone tell you and what depends on how you assume the current evolves?

What current profile would you expect in this circuit? Test your model over several intervals. What current would you expect at $8\,\mathrm{ms}$ if the discharge continues undisturbed? Explain why the current changes during discharge.

**B · The new setting**

A different circuit charges an initially uncharged capacitor through a resistor from an ideal DC supply. Plate a is on the positive terminal side. Again, current out of a counts as positive. The supply is unchanged. The initial current magnitude should halve while the time constant stays the same. By what factors must you change the resistance and capacitance? Justify both factors and sketch the voltage of a relative to b and the current against time for the new setting. Mark initial and limiting values and explain the current direction.

**C · Two meters**

In another experiment one meter records $+12\,\mathrm{mC}$ in the first second, positive out of a. During the next second a different meter records $-7\,\mathrm{mC}$, positive into a. Both monitor the same terminal. The lab entry reads “$12\,\mathrm{mC}+(-7\,\mathrm{mC})=5\,\mathrm{mC}$ flowed out of a.” Interpret and check this calculation. What is the average current over the full two seconds, positive out of a? What does it tell you about the current profile over the second interval?

## Solution and marking

**A.** Put time from $0$ to $6\,\mathrm{ms}$ on the horizontal axis and current from $0$ to $40\,\mathrm{mA}$ on the vertical axis. All seven points lie on or near a decreasing curve that gradually flattens. Initially the capacitor voltage appears across the resistor. Thus $R=8.0\,\mathrm{V}/0.040\,\mathrm{A}=200\,\Omega$. As a loses positive charge, the voltage across the resistor falls and so does the current.

Each area under the curve represents charge that has flowed out. Joining adjacent points by straight lines gives six trapezoids of width $1\,\mathrm{ms}$ and total area

$$
\left(\frac{40.0+10.5}{2}+32.0+25.6+20.5+16.4+13.1\right)\,\mathrm{mA}\cdot\mathrm{ms}=132.85\,\mathrm{\mu C}.
$$

The charge on a changed by about $-133\,\mathrm{\mu C}$. The samples alone cannot fix intermediate or later values. A substantial current still flows at the end.

For every $1\,\mathrm{ms}$ step the ratio of the later to the earlier current is close to $0.8$. Exponential decay fits the rounded data. Two steps after the last sample I expect about $10.5\cdot 0.8^2\,\mathrm{mA}=6.72\,\mathrm{mA}$.

One way to estimate the total is to compare equal time spans. If exponential decay continues, the second area is about $0.8^6$ times the first. About $35\,\mathrm{\mu C}$ therefore flows out during the next $6\,\mathrm{ms}$, followed by roughly $9\,\mathrm{\mu C}$ and progressively smaller amounts. The total is about $180\,\mathrm{\mu C}$. The recorded $135\,\mathrm{\mu C}$ roughly matches what flowed out during the recording but is too low for the initial charge under this model.

Alternatively, at constant resistance and capacitance, $Q_a=CU=CRI$. The fraction remaining is about $10.5/40$, giving $Q_a(0)\approx 132.85\,\mathrm{\mu C}/(1-10.5/40)\approx 180\,\mathrm{\mu C}$. A justified graphical extrapolation, rectangular estimates with justified bounds or integration of a suitable model also count. No differential equation is required.

**B.** At the same supply voltage, doubling resistance halves the initial current magnitude. To keep $\tau=RC$ unchanged the capacitance must halve. Initially the capacitor is uncharged. The voltage rises from zero towards the supply voltage $U_\mathrm{S}$, steeply at first and then more gradually. Positive charge flowing into a charges that plate. Writing $R_0$ for the original resistance, the current therefore starts at $-U_\mathrm{S}/(2R_0)$ and approaches zero exponentially from below.

**C.** The calculation adds readings using opposite references. With current out of a positive, both readings count positively. A net $12\,\mathrm{mC}+7\,\mathrm{mC}=19\,\mathrm{mC}$ flows out. The average current is $+19\,\mathrm{mC}/(2\,\mathrm{s})=+9.5\,\mathrm{mA}$. The reading for the second interval gives an average of $+7\,\mathrm{mA}$. The precise profile and possible brief reversals remain unknown.

- A. Essential evidence is a scaled current versus time graph with the seven readings and resistance from a matching pair. The extra is a physical explanation of the decay.

- A. Essential evidence is a justified area estimate for the recording, the signed change on a, a justified allowance for the tail, an initial estimate and a verdict on the entry. Defensible bounds suffice. The extra is explicitly addressing uncertainty between samples.

- A. Essential evidence is testing an exponential model across multiple steps and justifying the prediction. The extra is assessing rounding or an equivalent quantitative check of fit.

- B. Essential evidence is both justified factors and both sketches with correct current direction, shape and limits. The extra is expressing the initial current algebraically or an equivalent label on the sketch.

- C. Essential evidence is interpreting the reference error, choosing a common direction and deriving the signed mean current from net charge and total duration. The extra is the limit on time resolution.

Pass mark 42 out of 50 points. Each criterion awards 9 points for all essential evidence and 1 for the extra. No points for this criterion if essential evidence is missing or contradicted. Deduct at most 0.5 points for a minor arithmetic, notation or unit slip with the correct approach and count the essential evidence. Penalise a carried error only once. Accept valid alternatives, equivalent representations and consistent changes of sign convention translated back to the one requested.
