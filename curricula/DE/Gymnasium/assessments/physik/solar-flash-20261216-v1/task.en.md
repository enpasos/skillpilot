# A flash of light for a solar cell

A laboratory tests a solar cell with a brief flash of light. A conveyor belt moves the cell along a straight rail. For the flash to illuminate the entire cell, its marker must be inside the test window when the flash fires. The window extends from 5 to 6 cm, including both endpoints. Positions increase to the right. At the start of the trial run the marker is at 2 cm.

The equipment records the motion of the cell. The velocity graph is a straight line between each pair of consecutive readings.

| Time in s | 0 | 1 | 3 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Velocity in cm/s | 2 | 2 | 0 | $-2$ | $-2$ |

A capacitor in the flash unit initially holds a charge of 10 mC. The flash does not fire during the trial run. An electronic circuit controls the current. For these six seconds the model

$$
I(t)=5+4t-t^2
$$

gives the current in mA at time $t$ in seconds. A positive value means that charge is being added.

For the test, the trial run is repeated exactly up to the instant the flash fires. The flash should fire at the instant when the capacitor held its greatest charge during the trial run. The software offers two settings.

- A fires the flash when the charge is increasing most rapidly.
- B fires the flash when the cell changes direction.

**Give the team a recommendation and justify it.** For each setting, state when the flash fires, where the marker is at that instant and whether the requirements are met. How fast is the charge increasing when A fires the flash?

Would it be enough to let the team set any firing time? If necessary, the team can also change the starting position. The velocity and current profiles stay the same. In that case, find the smallest shift needed and specify a suitable setup for the test. The team also needs to know the charge immediately before the desired flash and the distance the cell has travelled by then.

For the charge, a justified estimate within 0.5 mC is sufficient. You may use a scientific calculator and the usual formula booklet. Show your reasoning.

## Solution and marking

Start the cell **1 cm further to the right**, at 3 cm. Fire the flash **after 5 s**. The marker will be exactly at the left edge of the test window. Both A and B fire too early.

- The current tells us how much charge is added per second. Since $I(t)=9-(t-2)^2$, the current peaks at 2 s. A fires as the charge increases at 9 mC per second. B fires at 3 s, when the velocity changes from positive to negative.
- The cell travels 2 cm in the first second. In the second it travels 1.5 cm as the velocity falls steadily from 2 to 1 cm/s. It travels another 0.5 cm in the third second. The marker is at 5.5 cm when A fires and at 6 cm when B fires. In both cases the flash illuminates the entire cell, but the charge is still increasing.
- From $I(t)=(t+1)(5-t)$, the current is positive before 5 s and negative afterwards. The charge increases up to 5 s and then decreases until the end of the run. It reaches its maximum at 5 s.
- With the original starting position, the marker is then at 4 cm. It has travelled 4 cm to the right and 2 cm back. The distance is 6 cm and the displacement is 2 cm to the right. Changing the time alone is insufficient. Every position shifts by the same amount as the start. To place the marker between 5 and 6 cm we need a shift of at least 1 cm to the right. The proposed starting position achieves this.
- Include the initial 10 mC when finding the charge. One milliampere times one second equals one millicoulomb.

$$
Q(5)=10+\int_0^5(5+4t-t^2)\,dt=10+25+50-125/3=130/3\ \text{mC}.
$$

The pass mark is 17 out of 20 points. Award 4 points for each of the five criteria if all the required reasoning is evident anywhere in the response. Award 0 for that criterion if evidence is missing or the response contradicts the central idea. A formula alone is insufficient. Acknowledge partial progress in feedback. Accept equivalent calculations, sketches and explanations. With a correct approach, deduct 0.5 points for each independent minor arithmetic, notation, reading or unit slip, with a minimum of 0 per criterion. Count an error only at its source. Use consistently carried values for later steps. See E for a special case.

A · Charging rate. Justify the time of the fastest increase and its value as a rate. Reading the peak at 2 s and its height of 9 mA or 9 mC/s from the vertex form suffices. Differentiating and comparing candidates including the endpoints also works. Giving only the time misses A.

B · Both settings. Show that the cell reverses at 3 s by establishing motion to the right before that instant and to the left afterwards. Use the velocity profile and start to obtain both positions and compare each with the window, including its endpoints. Both 5.5 cm for A and 6 cm for B are inside. Areas, average velocities on the linear sections or piecewise integration are equally valid. Finding only one position or relying solely on a zero value to infer reversal misses B.

C · Greatest charge. Justify why the charge is greatest at 5 s over the full six seconds and explain that both settings fire too early. The sign of the current throughout the interval suffices. Comparing the sole interior critical point with both endpoint values of 10 and 40 mC also works. Merely giving a root or confusing peak current with peak charge misses C. For a simple calculation or transcription slip, assess D and E using the time obtained.

D · Charge. Justify the amount of charge added up to the desired flash and combine it with the initial 10 mC to obtain the charge immediately beforehand. Accept an antiderivative, Simpson’s rule, which is exact here for a quadratic, or a justified estimate within 0.5 mC. For example, trapezoids of width 0.5 s give 43.125 mC including the initial charge. At $u$ seconds into each such interval the parabola lies $u(0.5-u)\le 0.0625$ mA above the chord. The underestimate over 5 s is at most 0.3125 mC. Giving only the added charge misses D.

E · Recommendation. Subtract the return leg when finding position and include it in the distance. Use the original position at the desired time to decide whether timing alone suffices. Justify the smallest shift, its direction and a working setup. Moving from 4 cm to the nearest edge at 5 cm, hence 1 cm to the right, establishes minimality. Then start at 3 cm and fire at 5 s. A suitable start without minimality or giving displacement as distance misses E. An isolated slip of $4 - 2 = 1$ followed consistently by a position of 3 cm and a shift of 2 cm to the right leaves 19.5 points if everything else is complete. Adding the return leg to the position as a matter of principle misses E.

If a minor time or position slip alone appears to remove the return leg or the need for a shift, first look for the evidence elsewhere in the answer. If the slip has left this evidence missing, ask once before marking “On another trial run starting at the original 2 cm mark, the flash should fire after 5.5 s. How far has the cell travelled by then? What is the smallest shift of the starting position required and in which direction? Justify your answer.” This also applies if 3 s is copied instead of 5 s or a position calculation slip puts the marker inside the window. Starting at 2 cm, travelling 4 cm out and 3 cm back gives a distance of 7 cm, a position of 3 cm and a minimum shift of 2 cm to the right. If the missing evidence is supplied, keep only the original deduction. Otherwise award 0 for E. The follow-up cannot replace missing reasoning in C.
