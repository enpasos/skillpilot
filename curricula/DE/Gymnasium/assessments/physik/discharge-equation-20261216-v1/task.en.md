# Which resistor is in the timer?

**A · The timer**

A timer uses an ideal $25\,\mathrm{\mu F}$ capacitor. From the start, only a fixed ohmic resistor is connected between terminals a and b. Its marking is missing. The timer measures the voltage $U=\varphi_a-\varphi_b$. Current through the resistor counts as positive from a to b. The initial reading is $-8.0\,\mathrm{V}$. After $1.5\,\mathrm{s}$ it reads $-4.0\,\mathrm{V}$. Treat these values as exact.

Use the relationships between charge, voltage and current to derive the differential equation for this voltage. Explain which way the current actually flows initially. Choose your own method of solution, determine the voltage as a function of time and check it by differentiation and substitution, including the initial value. Justify the limiting value.

Use your result to find the missing resistance. A scientific calculator is available. Interpret the time constant in terms of voltage, check its unit and compare it with the time between the two readings. Predict the reading at $3.0\,\mathrm{s}$.

**B · The handover**

Two people monitor a different sensor with terminals p and q. The first records the initial voltage of p relative to q as $+5.0\,\mathrm{V}$. Two seconds later the second reads the voltage of q relative to p as $-2.0\,\mathrm{V}$. The logbook says

$$
\frac{-2.0\,\mathrm{V}-5.0\,\mathrm{V}}{2\,\mathrm{s}}=-3.5\,\mathrm{V/s}.
$$

“That is how fast the voltage of p relative to q fell at exactly one second.” Interpret this calculation. What can you establish about the change? Use possible voltage profiles to show what is uncertain at the given instant. Nothing is known about the construction of this sensor.

## Solution and marking

**A.** For plate a, $Q_a=CU$. Current leaving a reduces its charge. With the given reference $I=-Q_a'=-CU'$. For the resistor $I=U/R$. Thus

$$
U'=-\frac{1}{RC}U.
$$

Initially $U$ is negative. Conventional current flows from b to a, making $U$ less negative.

Differentiation must reproduce the function up to a constant factor. Trying $U(t)=A e^{kt}$ gives $U'=kU$, hence $k=-1/(RC)$. The initial value fixes $A=-8\,\mathrm{V}$. Thus

$$
U(t)=-8\,\mathrm{V}\cdot e^{-t/(RC)}.
$$

The derivative is $U'(t)=8\,\mathrm{V}\cdot e^{-t/(RC)}/(RC)=-U(t)/(RC)$ and $U(0)=-8\,\mathrm{V}$. Since $R$ and $C$ are positive, the voltage approaches zero from below.

The second reading requires $e^{-1.5\,\mathrm{s}/(RC)}=1/2$. Therefore $\tau=RC=1.5\,\mathrm{s}/\ln 2\approx 2.164\,\mathrm{s}$ and $R=\tau/C\approx86.6\,\mathrm{k\Omega}$. A justified numerical search is equally valid. The unit is $\Omega\,\mathrm{F}=(\mathrm{V}/\mathrm{A})(\mathrm{C}/\mathrm{V})=\mathrm{s}$. After one time constant, $U=-8\,\mathrm{V}/e\approx-2.94\,\mathrm{V}$. Its magnitude has already fallen below half the initial value. The time constant is longer than the half-life. After two half-lives the reading is $-2.0\,\mathrm{V}$.

**B.** The calculation treats opposite measurement directions as identical and divides a difference by the entire duration. With both readings taken relative to q, the second is $+2\,\mathrm{V}$. The average rate of change is $(2-5)\,\mathrm{V}/(2\,\mathrm{s})=-1.5\,\mathrm{V/s}$. A steady fall would give this rate at $1\,\mathrm{s}$ too. The voltage could equally fall to $2\,\mathrm{V}$ in the first half second and then stay constant, giving zero rate at that instant. The instantaneous rate is undetermined.

- A. Essential evidence is derivation from signed charge balance, capacitance and resistance relations and the actual initial current direction. The extra is relating this to the change in negative voltage.

- A. Essential evidence is an independently found solution with constants fixed, verification by differentiation and substitution and the initial value check. The extra is justifying the long-time limit.

- A. Essential evidence is recovering the resistance from the second reading and interpreting the time constant, checking its unit and distinguishing it from the half-life. The extra is the later reading.

- B. Essential evidence is interpreting both errors, the correct average rate and explaining the limitation at the instant in question. The extra is two compatible profiles with explicitly different rates at one second.

Pass mark 26 out of 32 points. Each criterion awards 7 points for all essential evidence and 1 for the extra. No points for this criterion if essential evidence is missing or contradicted. Deduct at most 0.5 points for a minor arithmetic, notation or unit slip with the correct approach and count the essential evidence. Penalise a carried error only once. Accept valid alternatives, equivalent representations and consistent changes of sign convention translated back to the one requested.
