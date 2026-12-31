# Planck's Radiation Law

*Lecture by enpasos for the SkillPilot course of the same name · Translated from German with AI · [Deutsche Ausgabe](lecture.de.md) · License [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)*

<a id="sun"></a>

## 1 · How hot is the Sun?

Glowing coal shines red, the Sun almost white. Can we tell from sunlight how hot the surface of the Sun is?

The **spectrum** shows how the energy of sunlight is distributed over the different frequencies. From the **temperature of the Sun's surface** alone, we can predict the basic shape of the spectrum astonishingly well. [Supplement E](#supplement-e) explains which part of it our eyes see.

### Three questions lead to Planck's radiation law

- **Electrodynamics.** Which patterns of vibration are possible?
- **Quantum mechanics.** How much energy can such a pattern take up?
- **Thermodynamics.** How often does each of these energies occur?

In 1900, Max Planck's idea of energy quanta set quantum physics in motion. Today it also explains how lasers amplify light ([Supplement D](#supplement-d)) and how semiconductors work in solar cells and computers.

### What changes with temperature?

The curves show the radiation in an oven at three wall temperatures.

![Spectra at 1000, 1200, and 1400 kelvins. The marked band extends from 50 to 60 terahertz.](figures/spectrum.en.svg)

The height shows the **spectral energy density** $u_f(f,T)$, here in microjoules per cubic meter per terahertz. One terahertz is $10^{12}$ hertz. If you multiply the average height by the width of $10\,\mathrm{THz}$, you get the marked **area**, that is, the energy per cubic meter between $50$ and $60\,\mathrm{THz}$.

Even the right edge of the picture still lies in the infrared. The red glow comes from the faint tail of the curve beyond about $430\,\mathrm{THz}$.

> Why does every curve have a maximum? Why does it move to the right on heating?

<a id="three-factors"></a>

## 2 · Three factors determine the curve

### Why do we look at an oven?

The walls absorb light and emit it. In **thermal equilibrium**, their temperature determines the spectrum inside. Through a tiny hole we can observe it.

Light that enters from outside is almost completely absorbed after many reflections. Such an opening comes very close to a **black body**. “Black” describes how well it absorbs incoming light. When it is hot, it emits light of its own. The Sun, too, radiates approximately like a black body.

### From the string to the cube

A guitar string of length $L$ has nodes at both ends. From node to node is half a wavelength. So a whole number $m$ of half waves fits on the string, and $L=m\lambda/2$.

![From the string by way of the membrane to the cube. Plus and minus mark opposite displacements.](figures/modes.en.svg)

In the cube, we count along three edges. $(2,1,1)$ means two half waves in width and one each in height and depth. For counting, we imagine the walls as almost perfect mirrors. This gives standing light waves. Even a weak exchange of energy with the walls is enough for equilibrium to set in over time.

### How much energy is in the marked band?

An independent pattern of vibration is called a **mode**. It can be empty or contain quanta of light, that is, **photons**. Three questions determine the energy in the band.

1. **How many modes are there?** We count the patterns per cubic meter per hertz.
2. **How much energy does a photon carry?** Its frequency decides that.
3. **How are the modes occupied?** We look for the mean number of photons per mode.

The number of modes times the mean occupation gives the mean number of photons. If we multiply by the energy per photon, we obtain, per cubic meter per hertz,

$$
u_f(f,T)=
\underbrace{g(f)}_{\text{density of modes}}
\cdot
\underbrace{E_{\mathrm{Ph}}(f)}_{\text{energy per photon}}
\cdot
\underbrace{\bar n(f,T)}_{\text{mean occupation}}
$$

> Four modes contain $0$, $0$, $1$, and $3$ photons at this moment. Only half of the modes are occupied. And yet there is, on average, **one photon per mode**.

<a id="counting-modes"></a>

## 3 · Factor 1 · How do we count the modes?

A standing wave is made up of traveling waves. Look at one of them in a square. Along the direction of travel (violet), the distance from crest to trough is $\lambda/2$.

![Two half waves on the x edge, one on the y edge. The projection of the x edge onto the direction of travel is two half wavelengths long.](figures/projection.en.svg)

On the bottom edge you count two half waves, on the left edge one. How far does this take you along the direction of travel? The projections of the edges measure $L\cos\alpha=2\cdot\lambda/2$ and $L\sin\alpha=1\cdot\lambda/2$. So, measured in half wavelengths, $2$ and $1$ are the components of an arrow of length $2L/\lambda$.

In the cube, the numbers of half waves $(m_x,m_y,m_z)$ form a lattice point. By the Pythagorean theorem, its distance $r$ from the origin is

$$
r=\sqrt{m_x^2+m_y^2+m_z^2}=\frac{2L}{\lambda}.
$$

![From the lattice point (2,1,1) to one eighth of the sphere. On the right, you see a plane section through the spherical shell.](figures/spherical-shell.en.svg)

### From counting to volume

Equal radius means equal wavelength. A narrow band forms a spherical shell. For each lattice point we allow one unit cube. To count, we add up thin layers; in other words, we integrate. For the thin shell, **surface area times thickness** is enough, that is, $4\pi r^2\Delta r$.

- **One eighth.** For three axes there are $2^3=8$ combinations of signs. We count only the eighth with $m_x,m_y,m_z\geq 0$.
- **Times two.** Light is a transverse wave. The electric field can vibrate in two independent directions perpendicular to the direction of travel. These two [polarizations](https://galileo.phys.virginia.edu/classes/252/black_body_radiation.pdf#page=9) give two modes for each lattice point inside the eighth.

$$
\Delta N\approx 2\cdot\frac18\cdot4\pi r^2\,\Delta r=\pi r^2\,\Delta r.
$$

<a id="frequency"></a>

## 4 · From wavelength to frequency

The frequency $f$ tells you how many oscillations the electric field completes per second. In a traveling wave, a crest advances by one wavelength $\lambda$ in every period. So for the speed of light $c$ in vacuum,

$$
c=f\lambda
\qquad\Longrightarrow\qquad
\lambda=\frac{c}{f}
\qquad\Longrightarrow\qquad
r=\frac{2L}{\lambda}=\frac{2L}{c}\,f.
$$

### The same band on three scales

In one picosecond ($\Delta t=10^{-12}\,\mathrm s$), light travels about $300\,\mu\mathrm m$. At $f=50\,\mathrm{THz}$, the field completes $f\,\Delta t=50$ oscillations in this time. So the wavelength is $300\,\mu\mathrm m/50=6\,\mu\mathrm m$.

Now choose $L=3\,\mathrm{mm}$. Then $2L=6000\,\mu\mathrm m$. For the two limits of our band from Chapter 1, we obtain the radii $6000/6=1000$ and $6000/5=1200$.

![From 6 to 5 micrometers, the frequency rises from 50 to 60 terahertz. In the lattice, the radius grows from 1000 to 1200.](figures/three-scales.en.svg)

**The shorter the wave, the higher the frequency.** The middle of the band at $55\,\mathrm{THz}$ lies at exactly $r=1100$ in the lattice. On the wavelength scale it lies at $5.45\,\mu\mathrm m$, and thus a little off the middle at $5.5\,\mu\mathrm m$.

With $\Delta r=1200-1000=200$ we find $\Delta N\approx\pi\cdot1100^2\cdot200$, or about **760 million modes**. With the same factors $2$ and $1/8$, the difference between the volumes of the spheres gives about $762$ million.

### How many modes are there per cubic meter per hertz?

Because the radius is proportional to $f$, every bandwidth $\Delta f$ corresponds to a shell thickness $\Delta r=(2L/c)\,\Delta f$. Insert both into the counting formula.

$$
\Delta N\approx\pi\left(\frac{2Lf}{c}\right)^2\frac{2L}{c}\,\Delta f
=\frac{8\pi f^2}{c^3}\,L^3\,\Delta f.
$$

$L^3$ is the volume $V$ of the oven. If we divide the number of modes by volume and bandwidth, we obtain **factor 1**, the density of modes.

$$
\frac{\Delta N}{V\,\Delta f}\approx\boxed{g(f)=\frac{8\pi f^2}{c^3}}
$$

> Twice the frequency means twice the radius. The surface area of the sphere becomes four times as large. So for the same bandwidth there are four times as many modes.

<a id="photon"></a>

## 5 · Factor 2 · How much energy does a photon carry?

Now we know the number of modes. If every mode carried the same energy on average, the curve would have to keep rising like $f^2$. This is exactly what classical physics predicts.

According to the **equipartition theorem**, every mode carries $k_BT$ on average. Here $T$ is the temperature in kelvins. The Boltzmann constant $k_B$ translates the temperature into an energy. Added up over all frequencies, this would give an infinite amount of energy at every positive temperature. [Supplement A](#supplement-a) shows this **ultraviolet catastrophe**.

### Which portion fits into the mode?

In 1900, [Max Planck](https://www.nobelprize.org/uploads/2018/06/glauber-lecture.pdf#page=3) used portions of energy in his calculation for the vibrations of the oven walls. In 1905, Einstein attributed such quanta to light itself. You may already know the energy of a photon from the photoelectric effect. With Planck's constant $h$,

$$
\boxed{E_{\mathrm{Ph}}(f)=hf}
$$

Now we know **factor 2**. The energy of a mode also depends on how many photons it contains. Counting from the empty mode, we get the levels $0$, $hf$, $2hf$, $3hf$, and so on.

### Is a step large or small?

Compare the spacing $hf$ between levels with the thermal energy $k_BT$. We call the ratio $x=hf/(k_BT)$. In the picture, the temperature stays the same. The frequency increases from left to right.

![At the same temperature, the spacing between levels grows from one half through one to three times $k_BT$.](figures/energy-levels.en.svg)

At low frequencies, the levels lie so close together that the energy seems almost continuous. On the right, the spacing is $3k_BT$. There is no intermediate level between the empty mode and the first photon. So the mode cannot save up three partial amounts of $k_BT$ each.

> $k_BT$ is not an upper limit. How often do we find exactly one photon in a particular mode? How often exactly two?

<a id="occupation"></a>

## 6 · Factor 3 · How is a mode occupied?

We observe one mode of frequency $f$ in thermal equilibrium with the wall of the oven. The numbers of half waves $m_x,m_y,m_z$ and the polarization determine **which mode** we are looking at. The number $n$ says **how many photons** are in it.

### How likely is one more photon?

Imagine many snapshots. $P(n)$ is the probability of seeing exactly $n$ photons. Exactly one state of the mode belongs to each $n$. Photons do not show where they came from.

One more photon in the mode means $hf$ less in the wall. The wall is left with fewer ways to distribute its energy. It is so large that its temperature practically does not change. So the [Boltzmann factor](#boltzmann) gives the same ratio $q$ for every step $\Delta E=hf$.

$$
\boxed{\displaystyle \frac{P(n+1)}{P(n)}=e^{-hf/(k_BT)}=q}
\qquad\Longrightarrow\qquad P(n)=P(0)\,q^n.
$$

| Number of photons $n$ | 0 | 1 | 2 | 3 | $\ldots$ |
|:------------------|:-----:|:-----:|:-----:|:-----:|:-----:|
| Energy $E_n$ | $0$ | $hf$ | $2hf$ | $3hf$ | $\ldots$ |
| Ratio to $P(0)$ | $1$ | $q$ | $q^2$ | $q^3$ | $\ldots$ |

### How often is the mode empty?

One photon is $q$ times as frequent as none, and two are $q$ times as frequent as one. It goes on like this. So when we add up the probabilities from one photon on, we can factor $q$ out of every term.

$$
\underbrace{P(1)+P(2)+P(3)+\ldots}_{\text{at least one photon}}
=q\,\underbrace{\bigl(P(0)+P(1)+P(2)+\ldots\bigr)}_{\text{all snapshots, together 1}}
$$

With probability $q$ there is **at least one photon**. This leaves $P(0)=1-q$ for the empty mode. So for exactly $n$ photons, $P(n)=(1-q)\,q^n$.

![For q equal to one half, 50 percent of the snapshots are empty. 25 percent show exactly one photon, 12.5 percent exactly two.](figures/photon-numbers.en.svg)

> At $q=1/2$, half of the snapshots show at least one photon, and a quarter show exactly one. How many photons are there on average?

<a id="mean"></a>

## 7 · From probability to the mean

Imagine a coin that shows **heads** with probability $q$. On heads, you count one photon and toss again. On **tails**, you stop. The tosses are independent. One whole round stands for one snapshot of the mode.

### Why does the coin toss fit?

For exactly $n$ hits you need $n$ heads and then tails. This has the probability $q^n(1-q)$. It is exactly the distribution $P(n)$ from Chapter 6.

For a fair coin, $q=\tfrac12$. For **at least two** photons, two heads at the start are enough. For **exactly two**, tails must come next.

![Two heads at the start have a probability of one quarter. Two heads followed by tails have a probability of one eighth.](figures/coin-toss.en.svg)

### What does the first toss reveal about the mean?

Call the mean number of hits per round $\bar n$. On tails, the round ends with zero hits. On heads, you have one hit and **the game starts over**. So on average, another $\bar n$ hits are added. Heads comes up with probability $q$. This gives

$$
\bar n=q(1+\bar n)
\quad\Longrightarrow\quad
\bar n(1-q)=q\quad\Longrightarrow\quad
\boxed{\displaystyle\bar n=\frac{q}{1-q}=\frac{1}{1/q-1}=\frac{1}{e^{hf/(k_BT)}-1}}
$$

In $\bar n=q+q\bar n$, the first term counts the first photon, the second all further ones. When we bring $q\bar n$ to the left, we get the factor $1-q$. This is where the **$-1$ in the denominator** comes from. At $q=\tfrac12$, half of the snapshots are empty, and yet $\bar n=1$.

### How does the energy in the band change?

Start with $q=\tfrac12$ at $f_0$. With every doubling of the frequency, there are four times as many modes in a band of the same width. The photon energy doubles, and at the same $T$, $q$ is squared. All energies and numbers of modes are relative to the first band.

| Frequency | Number of modes | Energy per photon | $q$ | $\bar n$ | Energy in the band |
|:---------|--------:|-------:|----:|---------:|------------------:|
| $f_0$    | 1 | 1 | $1/2$ | $1$ | **1.00** |
| $2f_0$   | 4 | 2 | $1/4$ | $1/3$ | **2.67** |
| $4f_0$   | 16 | 4 | $1/16$ | $1/15$ | **4.27** |
| $8f_0$   | 64 | 8 | $1/256$ | $1/255$ | **2.01** |

In the third band, 15 out of 16 modes are empty on average. Even so, the energy rises to $16\cdot4\cdot\tfrac1{15}\approx4.27$. Only in the fourth band does the falling occupation win.

<a id="planck"></a>

## 8 · Planck's radiation law

### The test at low frequencies

Multiply the energy of a photon by the mean occupation from Chapter 7. This gives you the mean energy of a mode.

$$
\overline E(f,T)=hf\,\bar n=\frac{hf}{e^{hf/(k_BT)}-1}
$$

For small energy steps, we expect the classical value $k_BT$ from Chapter 5. Do you remember the ratio $x=hf/(k_BT)$?

For $x\ll1$ we can replace the curve of $e^x$ by its tangent at zero. Then $e^x\approx1+x$. After we subtract the one, only $x$ is left in the denominator.

$$
\overline E\approx\frac{hf}{x}=\frac{hf}{hf/(k_BT)}=k_BT.
$$

**The formula passes the test.** At low frequency, a photon carries little energy. To make up for this, the mode contains many photons on average.

### The three factors from Chapter 2

$$
u_f(f,T)=
\underbrace{\ \frac{8\pi f^2}{c^3}\ }_{\text{density of modes}}
\cdot
\underbrace{\quad hf\quad\vphantom{\frac{8\pi f^2}{c^3}}}_{\text{energy per photon}}
\cdot
\underbrace{\ \frac{1}{e^{hf/(k_BT)}-1}\ }_{\text{mean occupation}}
$$

Two factors of $f$ come from geometry, one from the photon energy. Together they give the $f^3$ in **Planck's radiation law**.

$$
\boxed{\displaystyle
u_f(f,T)=\frac{8\pi h}{c^3}\,
\frac{f^3}{e^{hf/(k_BT)}-1}}
$$

Einstein derived the same formula from the exchange of energy between atoms and light ([Supplement C](#supplement-c)).

### Back to the marked band

In the diagram from Chapter 1, the area from $50$ to $60\,\mathrm{THz}$ at $1000\,\mathrm K$ is almost rectangular. Height times width gives about $8\cdot10=80$ microjoules for one cubic meter.

Our cube from Chapter 4 has the volume $(0.003\,\mathrm m)^3=2.7\cdot10^{-8}\,\mathrm{m}^3$. So the $760$ million modes correspond to about $2.82\cdot10^{16}$ modes per cubic meter. At $55\,\mathrm{THz}$, each photon carries $3.64\cdot10^{-20}\,\mathrm J$, and the mean occupation is $0.0769$. For one cubic meter, we obtain

$$
2.82\cdot10^{16}\cdot 3.64\cdot10^{-20}\,\mathrm J\cdot 0.0769
\approx 79\,\mu\mathrm J.
$$

This fits the $80\,\mu\mathrm J$ from the drawing.

<a id="curve"></a>

## 9 · From the hot oven to the Sun

![The three factors and their product for an oven at 1000 kelvins. Toward the left, the occupation grows without limit, while the spectrum goes to zero.](figures/factors-and-product.en.svg)

At low frequencies, every mode carries almost $k_BT$ on average. The curve grows like $f^2$. At high frequencies there are many modes, but even the first photon costs so much energy that most of them stay empty. The occupation falls exponentially, faster than $f^3$ grows. **The total energy stays finite.** This resolves the ultraviolet catastrophe.

### Why does the maximum move to the right?

A hotter wall gives off large portions $hf$ more often. Double $T$ and $f$. The ratio $hf/(k_BT)$ and the occupation stay the same. Four times as many modes per hertz and twice the photon energy make the curve eight times as high and twice as wide. **The frequency at the maximum doubles as well.** This is [Wien's displacement law](#supplement-b).

### How hot is the Sun?

![The maximum for the oven at 1000 kelvins lies at 58.8 THz. The solar reference spectrum is divided into bands 10 THz wide. The visible range is marked.](figures/oven-and-sun.en.svg)

For the oven, the peak lies at $58.8\,\mathrm{THz}$. In the [reference spectrum of the Sun outside Earth's atmosphere](https://www.nlr.gov/grid/solar-resource/spectra-am1.5), we compare the power in bands $10\,\mathrm{THz}$ wide. The band from $320$ to $330\,\mathrm{THz}$ is the strongest. The one from $300$ to $310\,\mathrm{THz}$ is only $0.4\,\%$ lower.

> With the middle of the band, we estimate $T\approx(325/58.8)\cdot1000\,\mathrm K\approx\mathbf{5500\,\mathrm K}$.
>
> The maximum is broad, and the Sun is only approximately a black body. At the [effective temperature](https://www.iau.org/common/Uploaded%20files/IAUGA2015-Resolution-B3-recommended-nominal-conversion.pdf#page=6) of **5772 K**, a black body of the same size radiates as much total power as the Sun.

# Supplements

<a id="supplement-a"></a>

## A · Where does classical physics fail?

During heating, the oven supplies energy to the light waves. How much of it is in each mode on average? Classical physics treats every standing light wave like a mass on a spring.

### Two contributions to the energy

For a mass on a spring, the elastic energy grows with the square of the displacement, the kinetic energy with the square of the velocity. In a standing light wave, the energy is in the electric and in the magnetic field. Here, too, the energy in each field grows with the square of the field strength.

According to the classical **equipartition theorem**, in thermal equilibrium each of these two independent quadratic contributions accounts for $\tfrac12 k_BT$ on average. Together this makes $k_BT$ per mode, regardless of the frequency.

### What does this mean for the spectrum?

With the density of modes from Chapter 4, we obtain the **Rayleigh-Jeans law**.

$$
u_f^{\mathrm{class}}(f,T)=g(f)\,k_BT=\frac{8\pi k_BT}{c^3}\,f^2.
$$

![At first, the classical curve follows the thermal spectrum. Then it grows beyond all bounds.](figures/classical-curve.en.svg)

At low frequencies, the curves almost agree. Then the Planck curve falls again. The classical curve keeps growing, through the visible range into the ultraviolet and on and on.

With every doubling of the frequency, a band of the same width contains four times as many modes. If each contributes $k_BT$, the total energy per volume becomes infinite. This is the **ultraviolet catastrophe**.

[*Back to Chapter 5*](#photon)

<a id="supplement-b"></a>

## B · Where is the maximum of the spectrum?

Can you simply use $f=c/\lambda$ to convert the maximum of the frequency curve into the maximum of the wavelength curve?

### How wide is a nanometer on the frequency axis?

- From $500$ to $501\,\mathrm{nm}$, the frequency falls by about $1.2\,\mathrm{THz}$.
- From $1000$ to $1001\,\mathrm{nm}$, it falls by about $0.3\,\mathrm{THz}$.

### Same energy, different width

The area over the same narrow band must give the same energy density both times. So $u_\lambda\,\Delta\lambda\approx u_f\,|\Delta f|$. Convert both limits of the band with $f=c/\lambda$.

$$
|\Delta f|=\frac c\lambda-\frac{c}{\lambda+\Delta\lambda}
=\frac{c\,\Delta\lambda}{\lambda(\lambda+\Delta\lambda)}
\approx\frac{c}{\lambda^2}\,\Delta\lambda
$$

For the [solar data from Chapter 9](https://raw.githubusercontent.com/pvlib/pvlib-python/main/pvlib/data/ASTMG173.csv), the areas measure the power per square meter. For $320$ to $330\,\mathrm{THz}$, we add the contributions from about $908$ to $937\,\mathrm{nm}$. For the energy density, the limit of narrow bands gives

$$
u_\lambda(\lambda,T)=u_f\!\left(\frac c\lambda,T\right)\frac c{\lambda^2}
=\frac{8\pi hc}{\lambda^5}\,\frac{1}{e^{hc/(\lambda k_BT)}-1}.
$$

![The same spectrum at 5800 kelvins. The maximum lies at 341 terahertz on one axis and at 500 nanometers on the other.](figures/frequency-and-wavelength.en.svg)

For an **ideal black body** at $5800\,\mathrm K$, Planck's formula predicts a maximum at $500\,\mathrm{nm}$, in the visible. The maximum per hertz lies at $341\,\mathrm{THz}$, that is, at $880\,\mathrm{nm}$ in the infrared. The two forms of **Wien's displacement law** are

$$
\frac{f_{\max}}{T}\approx5.88\cdot10^{10}\,\mathrm{Hz/K},
\qquad \lambda_{\max}T\approx2.90\cdot10^{-3}\,\mathrm{m\,K}.
$$

### What stays the same when the axis changes?

The area under the curve gives the same energy density in both cases. At twice the temperature, the frequency curve becomes twice as wide and eight times as high. So the area grows by a factor of $2\cdot8=16$. In general it scales like $T^4$. A fixed fraction of the energy escapes through the hole in the oven every second. So the power per area also grows like $T^4$ (**Stefan-Boltzmann law**).

[*Back to Chapter 9*](#curve)

<a id="supplement-c"></a>

## C · Why do we need stimulated emission?

In 1916, [Einstein](https://arxiv.org/pdf/1703.08176#page=2) derived Planck's law from the exchange of energy between atoms and light. We follow his idea in a simplified calculation. What spectrum comes about when the atoms take up energy as often as they give it off?

### Three ways to exchange energy

Consider atoms with two states. There are $N_1$ atoms in the lower state and $N_2$ in the upper one. The energy difference is $E_2-E_1=hf$. For the spectral energy density at the matching frequency, we write $u=u_f(f,T)$ for short. The constants $A$, $B_{12}$, and $B_{21}$ determine how often the transitions take place.

- **Absorption.** An atom absorbs a photon and moves up. On average there are $B_{12}N_1u$ such transitions per second.
- **Spontaneous emission.** An atom moves down even without incoming light and emits a photon. The rate is $AN_2$.
- **Stimulated emission.** Light that is already there raises the probability that an excited atom emits another photon into the same mode. The additional rate is $B_{21}N_2u$.

### What spectrum results in equilibrium?

In equilibrium, upward and downward transitions balance on average. The [Boltzmann factor](#boltzmann) gives $N_2/N_1=e^{-x}$ with $x=hf/(k_BT)$. It follows that

$$
B_{12}N_1u=AN_2+B_{21}N_2u
\quad\Longrightarrow\quad
u=\frac{A}{B_{12}e^x-B_{21}}.
$$

### What does the classical limit require?

At a fixed frequency, $u$ grows like $T$ for very high temperatures. Since $e^x$ approaches one, the denominator must approach zero. For our two single states, it follows that $B_{12}=B_{21}=B$. Now $u=(A/B)/(e^x-1)$.

For small $x$, $e^x-1\approx x$. Compare this with the Rayleigh-Jeans law from [Supplement A](#supplement-a).

$$
\frac AB\frac{k_BT}{hf}=\frac{8\pi f^2}{c^3}k_BT
\quad\Longrightarrow\quad
\frac AB=\frac{8\pi hf^3}{c^3}.
$$

This gives Planck's formula. Without the stimulated transition, these coefficients would leave $u=(A/B)e^{-x}$, **Wien's radiation law**. It already suppresses the high frequencies. The **$-1$** is decisive at low frequencies.

> Do you recognize $\bar n=q(1+\bar n)$ from Chapter 7? In Einstein's balance equation, the 1 stands for spontaneous emission and $\bar n$ for stimulated emission, each in units of the spontaneous rate. [Supplement D](#supplement-d) shows when light can be amplified in this way.

[*Back to Chapter 8*](#planck)

<a id="supplement-d"></a>

## D · When does matter amplify light?

Imagine a beam of light that passes through a cloud of atoms. Atoms in the lower state can remove photons from the beam. Excited atoms can add photons to it by stimulated emission. When does the beam gain energy?

### A question about equilibrium

According to [Supplement C](#supplement-c), the ratio of the two emission rates in thermal equilibrium is

$$
\frac{\text{stimulated emission}}{\text{spontaneous emission}}
=\frac{BN_2u}{AN_2}
=\frac{1}{e^{hf/(k_BT)}-1}
=\bar n.
$$

For $hf\ll k_BT$, the mean number of photons $\bar n$ can be very large. If you divide the equilibrium condition by $AN_2$, you get $e^x\bar n=1+\bar n$. With $q=e^{-x}$, this is exactly $\bar n=q(1+\bar n)$ from Chapter 7.

**If stimulated emission occurs ten times as often as spontaneous emission, does the gas already amplify light?**

In equilibrium, for every ten stimulated downward transitions and one spontaneous one, there are eleven absorptions. The spontaneous light spreads out in many directions. For the incoming wave to be amplified, stimulated emission must exceed **absorption**.

### From the amplifier to the laser

With equal $B$ coefficients, this requires $N_2>N_1$. You achieve this **population inversion** by supplying energy in a targeted way, known as pumping. Many lasers use further energy levels for this.

![A pumped medium amplifies the light that travels back and forth between two mirrors. The laser beam leaves through a partially transmitting mirror.](figures/laser.en.svg)

Between two mirrors, the light passes through the amplifier again and again. The mirrors favor certain spatial patterns. In stimulated emission, the atom amplifies the traveling wave in the same direction and in phase. This contributes to the **coherence** of laser light.

If the gain per round trip exceeds the losses, an intense light field builds up. Part of it leaves through a partially transmitting mirror as a laser beam.

[*Back to Chapter 1*](#sun)

<a id="supplement-e"></a>

## E · From sunlight to sight

Why can we measure some parts of sunlight on the ground even though our eyes do not see them at all?

### What radiation does the Sun send out?

Most of the visible sunlight comes from the **photosphere**. A Planck curve for about $5800\,\mathrm K$ describes the basic shape of the spectrum well. It extends from the infrared through the visible colors to the ultraviolet.

### Where do the dark lines come from?

A spectroscope spreads light out by wavelength. In the color band of sunlight, strong magnification reveals fine dark lines.

![Schematic color band from 400 to 700 nanometers. An enlarged section shows two dark sodium lines in the yellow.](figures/sodium-lines.en.svg)

On its way outward, the light passes through cooler layers of gas in the Sun. There, atoms can absorb a photon if its energy fits a jump between two energy levels. [Sodium atoms](https://sciencedemonstrations.fas.harvard.edu/presentations/fraunhofer-absorption), for example, can absorb yellow light at $589.0$ and $589.6$ nanometers.

At these wavelengths, the gas absorbs an especially large amount of light, so we can see down only as far as [higher, cooler layers](https://www.mit.edu/~iancross/8901_2019A/coursenotes_v2.pdf#page=42). They radiate less strongly than the hotter layers below. This creates two dark **absorption lines**. Sodium shows the same pair of lines in the laboratory. This is how we recognize it in the solar atmosphere.

### What reaches the ground?

[Earth's atmosphere](https://weather.cod.edu/sirvatka/scatter.html) lets visible light through well. Ozone absorbs a large part of the ultraviolet radiation. Water vapor absorbs certain ranges of the infrared radiation. Other ranges reach the ground.

### Which part of it do we see?

Over the course of [evolution](https://learn.genetics.utah.edu/content/senses/eye/), our eyes have adapted to the light available on the ground. The photoreceptors of the retina respond mainly to wavelengths between about $400$ and $700$ nanometers. A lot of sunlight arrives in this range. [Rods](https://www.nei.nih.gov/research-and-training/research-news/nei-scientists-use-retinal-connectomics-study-color-vision-circuitry-relevant-mood-myopia) help us in dim light; cones make color vision possible.

> So part of the infrared radiation does arrive on the ground. An infrared detector can measure it. To our photoreceptors it remains invisible.

[*Back to Chapter 1*](#sun)

# The Boltzmann factor

<a id="boltzmann"></a>

## How often is an atom excited?

An atom can take up the energy $\Delta E$ from its surroundings and move from the ground state to an excited state. The surroundings are then left with fewer ways to distribute the remaining energy. This is why the excited state is rarer. **How much rarer?**

### A rule for two single states

The surroundings are a large heat reservoir at the temperature $T$ in kelvins. The atom takes up energy and gives it off again without changing $T$ noticeably. In **thermal equilibrium**, the probabilities $P_1$ and $P_2$ of the states with the energies $E_1$ and $E_2=E_1+\Delta E$ satisfy

$$
\boxed{\displaystyle \frac{P_2}{P_1}=e^{-\Delta E/(k_BT)}}
$$

The right-hand side is called the **Boltzmann factor**. The Boltzmann constant $k_B\approx 1.38\cdot10^{-23}\,\mathrm{J/K}$ turns the temperature into an energy. What matters is how large the energy difference $\Delta E$ is compared with $k_BT$.

![The larger the energy difference, the rarer the upper state. At twice the temperature, the same ratio requires twice the difference.](figures/boltzmann-factor.en.svg)

The two dots mark the same ratio of $1/2$. At twice the temperature, this requires twice the energy difference.

### What does a ratio of one to two mean?

For every observation in the upper state, there are two in the lower one. So with only two states, the atom is excited in **one third** of the snapshots. The Boltzmann factor here is $1/2$; the probability $P_2$ is $1/3$.

> The rule compares **single states**. If there are several states with the same energy, you have to add their probabilities.

[Route 1 · Gas pressure](#exponential)   [Route 2 · Entropy](#entropy)   [Gaussian curve](#gauss)   [Speed](#speed)

[*To the lecture on Planck's law*](#sun)   [*Straight to the occupation of the modes in Chapter 6*](#occupation)

<a id="exponential"></a>

## First route · Why an exponential function?

If an atom takes up energy, this energy is missing from its surroundings. **How many ways of distributing the remaining energy are left to the surroundings?**

### A reservoir of five atoms

Now consider an atom with three states of energy $0$, $\varepsilon$, and $2\varepsilon$. Its reservoir consists of five more atoms, A to E. Each of them can take up at most one portion $\varepsilon$. There are two portions in total. AB means that A and B hold one portion each.

| Energy of the atom | Excited atoms in the reservoir | Ways |
|:------------------:|:----------------------------------------|------:|
| $0$ | AB, AC, AD, AE, BC, BD, BE, CD, CE, DE | 10 |
| $\varepsilon$ | A, B, C, D, E | 5 |
| $2\varepsilon$ | none | 1 |

We assume that all 16 distributions of the fixed total energy are equally likely in equilibrium. The atom has zero energy with probability $10/16$, one portion with $5/16$, and two portions with $1/16$. **The more energy the single atom has here, the fewer ways the reservoir is left with.**

### Why is the number halved in the first step?

From AB, either A or B can give off a portion. Conversely, A alone can be what remains of AB, AC, AD, or AE. We count the same transitions from both sides.

![Two ways to give off a portion for each initial distribution, four possible predecessors for each final distribution.](figures/counting-transitions.en.svg)

Two arrows lead away from every initial distribution. Four arrive at every final distribution, because four atoms can take the portion back. So there are $10\cdot 2/4=5$ final distributions. For the second step, only one giver is left. After it, all five atoms are in the ground state. The ratio falls from $2/4$ to $1/5$.

### What changes with a large reservoir?

Now take $2000$ excited atoms and $4000$ in the ground state. After the first step, $4001$ atoms can take up the portion. For the next step, $1999$ givers are left. The two ratios $2000/4001$ and $1999/4002$ are close to $1/2$. The hotter the reservoir, the larger the fraction of excited atoms, and with it the ratio.

> If the number of ways is halved in every step, a quarter is left after two steps and an eighth after three. This is an exponential decrease.

<a id="temperature"></a>

## First route · Where does the temperature come from?

If giving off energy leaves the reservoir with half as many possible arrangements, the higher state of the atom is half as likely. In general, let $w(E)$ be the fraction of the possible arrangements that is left after the energy $E$ has been given off. This is also the ratio of the two probabilities.

For a large reservoir, this fraction depends practically only on the energy given off. If it first gives off $a$ and then $b$, the fraction $w(b)$ of $w(a)$ is left. Giving off $a+b$ all at once must lead to the same result.

$$
w(a+b)=w(a)\,w(b)
\qquad\Longrightarrow\qquad w(E)=e^{-\beta E}.
$$

In a large heat reservoir, very small steps are possible as well. A double step squares the ratio; a half step takes the square root. This fixes all multiples and fractions. The only continuous curve with this property is the exponential function. How steeply it falls is determined by $\beta$.

### What does a column of gas tell us?

A column of ideal gas is in equilibrium with the same reservoir. The temperature $T$ is the same everywhere. At the height $z$, a particle of mass $m$ has $mgz$ more potential energy than at the bottom. Here $g$ is the acceleration due to gravity.

Compare equal volumes at the bottom and at the top. For every state of a particle at the bottom, there is one at the top with the same velocity. For **every** such pair, the ratio is $e^{-\beta mgz}$. When we sum over all velocities, the common factor remains. For the number of particles per volume $n(z)$, it follows that

$$
n(z)=n(0)\,e^{-\beta mgz}
\qquad\Longrightarrow\qquad n'(z)=-\beta mg\,n(z).
$$

### How strongly does the pressure fall with height?

According to the ideal gas law, which was found by experiment, the pressure is $p=nk_BT$. Differentiating with respect to height gives $p'=-\beta mg\,n k_BT$. We can find the same slope with mechanics.

A thin layer with the area $A$ and the thickness $\Delta z$ contains about $nA\,\Delta z$ particles. The force from below is larger than the force from above by the weight of the layer. With $\Delta p=p_{\rm top}-p_{\rm bottom}$, it follows that

$$
-A\,\Delta p\approx mg\,n A\,\Delta z
\quad\Longrightarrow\quad
p'=-mg\,n.
$$

The two slopes are equal. If we cancel $-mg\,n$, we are left with $\beta k_BT=1$, so $\beta=1/(k_BT)$.

> For every small system in contact with the same heat reservoir, $w(\Delta E)=e^{-\Delta E/(k_BT)}$. The mass of the gas particle and gravity have disappeared from the result.

[*Back to the Boltzmann factor*](#boltzmann)

<a id="entropy"></a>

## Second route · What does entropy tell us?

The Boltzmann factor can also be derived by way of thermodynamics. For this we need two relations for the **entropy**. The first connects it with the number of possible arrangements, the second with the temperature.

### How many states is the reservoir left with?

A small system and a large heat reservoir share a fixed total energy. A particular state of the system with energy $E_1$ is compatible with $\Omega_1$ different states of the reservoir. A second one with energy $E_2=E_1+\Delta E$ is compatible with $\Omega_2$.

We assume that all accessible states of the combined system at this fixed energy are equally likely. So for the two single states of the small system,

$$
\frac{P_2}{P_1}=\frac{\Omega_2}{\Omega_1}.
$$

### From counting to entropy

The entropy of the reservoir is $S=k_B\ln\Omega$. Why a logarithm? If one system has three possible arrangements and a second, independent one has four, together they have twelve. The logarithm turns this product into a sum. In this way, the entropies of independent systems add up.

For the change in the entropy of the reservoir, we obtain

$$
\Delta S=k_B\ln\Omega_2-k_B\ln\Omega_1
=k_B\ln\frac{\Omega_2}{\Omega_1}=k_B\ln\frac{P_2}{P_1}.
$$

### From entropy to temperature

The second relation says how steeply the entropy rises with the energy of the reservoir. At a fixed volume and a fixed number of particles, the slope is $1/T$.

The small system gains $\Delta E$. So the reservoir **loses** $\Delta E$. It is so large that its temperature, and thus the slope, stays practically the same. Therefore $\Delta S\approx-\Delta E/T$. If we set the two equal, it follows that

$$
k_B\ln\frac{P_2}{P_1}\approx-\frac{\Delta E}{T}
\qquad\Longrightarrow\qquad
\boxed{\displaystyle\frac{P_2}{P_1}\approx e^{-\Delta E/(k_BT)}}.
$$

> The hotter the reservoir, the less entropy it loses when it gives off the same energy. This is why the higher state is more frequent at a higher temperature.

[*Back to the Boltzmann factor*](#boltzmann)

<a id="gauss"></a>

## What gets larger when a gas is heated?

In an ideal gas at rest, measure the velocity of every particle in the $x$ direction. To the right, $v_x$ counts as positive, to the left as negative. Both directions are equally likely. The mean stays zero even on heating. **So what changes?**

![Gaussian curves for the same gas at 300 and 1200 kelvins. The dots mark a distance of one standard deviation from the mean.](figures/velocity-curves.en.svg)

The dots each lie one **standard deviation** $\sigma_x$ away from zero. They show the width of the bell curve. The square of $\sigma_x$ is called the **variance**.

### The Boltzmann factor becomes a Gaussian curve

The motion in the $x$ direction contributes $\tfrac12 m v_x^2$ to the energy. The motions in the two other directions are independent of it. For every $v_x$ they supply the same factor. Compare the shapes of the curves. Here $\exp(a)$ means the same as $e^a$.

$$
\underbrace{\exp\!\left(-\frac{m v_x^2}{2 k_B T}\right)}_{\text{Boltzmann factor}}
=\exp\!\left(-\frac{v_x^2}{2\,(k_BT/m)}\right)
=\underbrace{\exp\!\left(-\frac{v_x^2}{2\,\sigma_x^2}\right)}_{\text{Gaussian curve}}
$$

The denominators agree for $\sigma_x^2=k_BT/m$. If you know the mass $m$ of the particles, the width of the curve tells you the temperature.

$$
\boxed{\displaystyle T=\frac{m}{k_B}\,\operatorname{Var}(v_x)=\frac{m}{k_B}\,\sigma_x^2}
$$

In the picture, $m=4.6\cdot10^{-26}\,\mathrm{kg}$. From $300$ to $1200\,\mathrm K$, the variance becomes four times as large. The standard deviation doubles from about $300$ to $600\,\mathrm{m/s}$.

### What does this mean for the kinetic theory of gases?

The variance is the mean square deviation from the mean. Since the mean is zero, $\overline{v_x^2}=\sigma_x^2=k_BT/m$. Multiply by $m/2$.

> In the $x$ direction, $\tfrac12 m\,\overline{v_x^2}=\tfrac12 k_BT$. All three directions contribute equally. Together this gives the mean kinetic energy $\overline{E_{\mathrm{kin}}}=\tfrac32 k_BT$ per particle.

<a id="speed"></a>

## Why is the most probable speed above zero?

The [Gaussian curve](#gauss) has its maximum at $v_x=0$. Does this mean that a particularly large number of gas particles are almost at rest?

Imagine a particle that flies straight up at $500\,\mathrm{m/s}$. In the $x$ direction, it does not move at all. Its **speed** is still $500\,\mathrm{m/s}$. For it to be almost at rest, all three components of its velocity must be small at the same time.

### How many velocities give the same speed?

For every particle, draw an arrow from the origin to the point $(v_x,v_y,v_z)$. The length of the arrow gives the speed $v$. All arrows with lengths between $v$ and $v+\Delta v$ end in a thin spherical shell.

At twice the radius, a shell of the same thickness has about four times the volume. So in the same interval of speeds there is four times as much room for arrow tips. At the same time, the density of the arrow tips falls toward the outside, because the kinetic energy $mv^2/2$ grows.

![The Maxwell-Boltzmann distribution of speeds for the same gas at 300 and 1200 kelvins. The maxima lie at about 424 and 849 meters per second.](figures/speed-curves.en.svg)

If you multiply the two contributions, you obtain the **Maxwell-Boltzmann distribution** of speeds.

$$
p(v)=C\,\underbrace{\quad v^2\quad}_{\text{geometry}}\cdot
\underbrace{e^{-mv^2/(2k_BT)}}_{\text{Boltzmann factor}}
$$

The constant $C$ makes sure that the whole area under the curve is one. The area in a band is the fraction of particles with a speed in this band.

### What changes on heating?

At four times the temperature, the Boltzmann factor has the same value at twice the speed as it had before. When the speed is doubled, the factor $v^2$ becomes four times as large, whatever the original speed. So the maximum also moves to twice the speed.

> On heating, the peak of the **Gaussian curve** stays at zero. The curve becomes wider. The peak of the **speed curve** moves to the right, because large velocities become more frequent in all three directions.

[*Back to the Gaussian curve*](#gauss)   [*Back to the Boltzmann factor*](#boltzmann)
