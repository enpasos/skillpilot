# Sources of the course on Planck's radiation law

This page names the source of each block and of every number that a learner relies on. SkillPilot wrote all texts, tasks, pictures and cards of the course itself. Published works are linked and described in own words.

## Where the course comes from

The idea, the order of the argument and the two routes to the law come from the lecture *Planck's Radiation Law* by enpasos. It is published beside the course in [German](lecture/lecture.de.md) and [English](lecture/lecture.en.md) and has nine chapters, five supplements A to E and a part on the Boltzmann factor. The course follows the edition of 31 December 2026. Its first version was built from an earlier edition of June 2026.

| Lecture | Where the course takes it up |
|---|---|
| Chapter 1, the question about the Sun | Openings of the course and of Part II, *What a spectrum shows* |
| Chapter 2, three factors and the way from the string to the cube | *What a spectrum shows* |
| Chapters 3 and 4, counting the waves of a band | *Factor 1 · Counting modes* |
| Chapter 5, the energy of a photon | *Factor 2 · Energy in portions* |
| Chapters 6 and 7, the occupation of a wave and its mean | *Factor 3 · How a mode is occupied*; the table with doubled frequencies stands in *The law from three factors* |
| Chapter 8, the law | *The law from three factors* |
| Chapter 9, the temperature of the Sun | *From the oven to the Sun* |
| Supplement A, the failure of classical physics | *Factor 2 · Energy in portions*; equipartition stands in Part I |
| Supplement B, frequency or wavelength | *From the oven to the Sun* |
| Supplements C and D, stimulated emission and the laser | *Einstein's route to the same law* |
| Supplement E, sunlight and the eye | *From sunlight to sight* |
| Part on the Boltzmann factor | the five blocks of Part I |

The course adds what a learner needs to work alone and to be examined: probabilities of several states, levels of equal energy, the argument with two ovens, the size of a star, the transfer to other waves and spaces, and the search for an error in a derivation.

It leaves out the vibrating membrane as a step between string and cube, and the remark on semiconductors. It has no grand canonical ensemble, no Bose–Einstein distribution for particles with a chemical potential, and no integrals. The course obtains the growth with $T^4$ and the displacement of the peak by scaling.

## Sources of the physics

| Topic | Source |
|---|---|
| Radiation law with energy portions $hf$ | Max Planck, *Ueber das Gesetz der Energieverteilung im Normalspectrum*, Annalen der Physik 309 (1901), 553–563. [Copy at Zenodo](https://zenodo.org/records/7135453) |
| Planck divided the energy of the oscillators in the walls into portions in 1900; Einstein ascribed such portions to light itself in 1905 | [Overview of the history of the law](https://en.wikipedia.org/wiki/Planck%27s_law). Einstein's paper: *Über einen die Erzeugung und Verwandlung des Lichtes betreffenden heuristischen Gesichtspunkt*, Annalen der Physik 17 (1905), 132–148 |
| Absorption, spontaneous and stimulated emission, the balance and the ratio $A/B$ | Albert Einstein, *Zur Quantentheorie der Strahlung*, Physikalische Zeitschrift 18 (1917), 121–128. [English translation in the Collected Papers, volume 6](https://einsteinpapers.press.princeton.edu/vol6-trans/232) |
| Values of $h$, $k_B$, $c$, the Stefan–Boltzmann constant and the displacement constants for frequency and wavelength | CODATA 2022. [Table of the NIST](https://physics.nist.gov/cuu/pdf/wall_2022.pdf) |
| Spectrum of the Sun outside the atmosphere and at the ground | ASTM G173-03, columns “extraterrestrial” and “global tilt”. [Description and data at the National Laboratory of the Rockies](https://www.nlr.gov/grid/solar-resource/spectra-am1.5) |
| Effective temperature of the Sun, $5772\,\mathrm K$, with its power and radius | IAU 2015 Resolution B3 on nominal solar values. [Text of the resolution](https://arxiv.org/abs/1510.07674) |
| Radiation from the early universe in the exam for Part II: today $2.725\,\mathrm K$, which puts the peak at $160\,\mathrm{GHz}$, and all wavelengths stretched about $1100$ times since then | [Overview of the cosmic background radiation](https://en.wikipedia.org/wiki/Cosmic_microwave_background) |
| Lead takes up about as much heat per atom at room temperature as classical physics predicts ($26.4$ of $24.9\,\mathrm{J/(mol\,K)}$), diamond only about a quarter ($6.1\,\mathrm{J/(mol\,K)}$), in the closing task of *Factor 2 · Energy in portions* | [Table of specific heat capacities](https://en.wikipedia.org/wiki/Table_of_specific_heat_capacities) at $25\,^\circ\mathrm C$ |
| Einstein's model of 1907, in which all atoms of a crystal vibrate with one frequency, in the same task | [Overview of the Einstein solid](https://en.wikipedia.org/wiki/Einstein_solid). The two frequencies in the task are model data |
| Weight of a rubidium atom in the exam for Part I, $1.4\cdot10^{-24}\,\mathrm N$, from the standard atomic weight $85.47$ | NIST, [Atomic weights and isotopic compositions, rubidium](https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Rb&ascii=html) |
| A hollow cone of laser light holds cold atoms together with gravity, in the same exam | Ovchinnikov et al. (1998), Europhysics Letters 43, 510, [abstract](https://iopscience.iop.org/article/10.1209/epl/i1998-00390-9), with cesium atoms. The funnel of the exam and its temperature are model data |
| An atom can take up two photons at once, at a rate proportional to the square of the light intensity, in the closing task of *Einstein's route to the same law* | [Overview of two-photon absorption](https://en.wikipedia.org/wiki/Two-photon_absorption). The atoms of the task do nothing else, which is a model |
| Many reflections make a stack of shiny edges black, in the closing task of *What a spectrum shows* | The effect with razor blades: [report on a beam trap](https://softsolder.com/2023/07/19/laser-power-measurement-geometric-beam-absorber) and a reader's comment on [a demonstration of the color black](https://scienceblogs.com/dotphysics/2009/07/08/a-demo-for-the-color-black). The number of reflections and the reflected share are model data |

The course rounds the constants to three digits. The last digit of a worked result can therefore differ from a calculation with the full values. Values that a task calls model data, or introduces with an assumption, are invented for that task.

### Values computed from ASTM G173-03

The course adds the areas between neighbouring points of the table. The figures below are in $\mathrm{W/m^2}$; “ground” means the column “global tilt”.

| Band | Outside | Ground | Used for |
|---|---:|---:|---|
| $300$ to $310\,\mathrm{THz}$ | $24.77$ | | flat peak: $0.4\,\%$ below the strongest band |
| $320$ to $330\,\mathrm{THz}$ | $24.87$ | | strongest band of $10\,\mathrm{THz}$ |
| $280$ to $315\,\mathrm{nm}$ | $17.3$ | $0.68$ | ozone |
| $315$ to $400\,\mathrm{nm}$ | $85.5$ | $45.4$ | scattering |
| $400$ to $700\,\mathrm{nm}$ | $530$ | $430$ | visible light |
| $1350$ to $1420\,\mathrm{nm}$ | $24.7$ | $0.13$ | water vapor |
| $1500$ to $1750\,\mathrm{nm}$ | $59.5$ | $56.6$ | a window |
| $280$ to $4000\,\mathrm{nm}$ | $1347.9$ | $1000.4$ | share of all sunlight |

Around $1000\,\mathrm{nm}$ the share is $98\,\%$ (strip from $980$ to $1020\,\mathrm{nm}$). The closing task of *From sunlight to sight* uses rounded means of the same table for $1000$ to $2000\,\mathrm{nm}$; the exact share of that band is $67.3\,\%$.

## Sources for sunlight, air and eye

These pages were read for the block *From sunlight to sight*. Where a page reports on a study that was not consulted itself, the table says so.

| Topic | Source |
|---|---|
| Yellow lines of sodium at $589.0$ and $589.6\,\mathrm{nm}$ | NIST, [Handbook of Basic Atomic Spectroscopic Data, sodium](https://physics.nist.gov/PhysRefData/Handbook/Tables/sodiumtable2.htm) |
| Photosphere: about $400\,\mathrm{km}$ thick, from about $6600\,\mathrm K$ to $4400\,\mathrm K$ | EBSCO Research Starters, [Solar photosphere](https://www.ebsco.com/research-starters/astronomy-and-astrophysics/solar-photosphere) |
| A line shows higher and cooler layers than the light beside it; strong lines form where collisions are rare | I. Crossfield, [MIT 8.901 lecture notes](https://www.mit.edu/~iancross/8901_2019A/coursenotes_v2.pdf), pages 41 and 42 |
| Gaps from oxygen in our air at $687$ and $760\,\mathrm{nm}$ | [Overview of the Fraunhofer lines](https://en.wikipedia.org/wiki/Fraunhofer_lines); visible in the two columns of ASTM G173-03 |
| Ozone absorbs short ultraviolet | NASA, [Ozone facts](https://ozonewatch.gsfc.nasa.gov/facts/) |
| Air scatters short wavelengths more strongly | College of DuPage, [Scattering](https://weather.cod.edu/sirvatka/scatter.html) |
| Windows and absorption bands in the infrared | NASA Earth Observatory, [Remote sensing](https://science.nasa.gov/earth/earth-observatory/remote-sensing); USGS, [Landsat 8](https://www.usgs.gov/landsat-missions/landsat-8) |
| Thermal radiation of a desert at $320\,\mathrm K$, and about $210\,\mathrm K$ in the band of carbon dioxide, from which the measured value at $20\,\mathrm{THz}$ is calculated | CIRA, Colorado State University, [satellite tutorial](https://ramsdis.cira.colostate.edu/rammb/wmovl/VRL/Tutorials/poes/txt75.html) |
| Ozone in the stratosphere absorbs around $9.6\,\mathrm{\mu m}$, which is $31\,\mathrm{THz}$, and a satellite then receives light from the ground and from this layer | NOAA and CIMSS, [Quick guide to the ozone band](https://goes.noaa.gov/documents/ABIQuickGuide_Band12.pdf). The $45\,\%$ and the measured value in the task are model data |
| Ground in Antarctica that is colder than the air above it | Alfred Wegener Institute, [press release of 9 December 2015](https://www.awi.de/en/about-us/service/press/single-view/why-are-there-no-signs-of-inland-antarctica-warming-up.html) on Schmithüsen et al. (2015), Geophysical Research Letters, [doi 10.1002/2015GL066749](https://doi.org/10.1002/2015GL066749); the paper itself was not consulted |
| Rods, cones and color vision | National Eye Institute, [How the eyes work](https://www.nei.nih.gov/learn-about-eye-health/healthy-vision/how-eyes-work) |
| Cornea and lens absorb most ultraviolet | European Commission, [Health effects of artificial light](https://ec.europa.eu/health/scientific_committees/opinions_layman/artificial-light/en/l-3/3-effects-living-organisms.htm); ICNIRP 14/2007, [Protecting workers from ultraviolet radiation](https://www.icnirp.org/cms/upload/publications/ICNIRPUVWorkers.pdf) |
| Several infrared photons can act together only in very intense laser pulses, hence “in ordinary light” | Washington University, [The human eye can see “invisible” infrared light](https://source.washu.edu/2014/12/the-human-eye-can-see-invisible-infrared-light/) |
| Bees see ultraviolet | Arizona State University, [Colors animals see](https://askabiologist.asu.edu/colors-animals-see) |
| Reindeer see long ultraviolet: cornea and lens let up to $60\,\%$ through, enough to excite the cones | [Press release of the BBSRC on ScienceDaily, 29 May 2011](https://www.sciencedaily.com/releases/2011/05/110526064627.htm); Dominy, Hobaiter and Harris (2023), [i-Perception](https://pmc.ncbi.nlm.nih.gov/articles/PMC10725117/). Both report on Hogg et al. (2011), Journal of Experimental Biology 214, 2014–2019, which was not consulted itself |
| Pit organ of snakes senses warming | Gracheva et al. (2010), Nature 464, 1006–1011, [doi 10.1038/nature08943](https://doi.org/10.1038/nature08943), abstract |
| Evolution of the eye by variation and selection | University of Utah, [The evolution of the eye](https://learn.genetics.utah.edu/content/senses/eye/) |
| Silicon needs $1.12\,\mathrm{eV}$ to free an electron, in a transfer case | PVEducation, [General properties of silicon](https://www.pveducation.org/pvcdrom/materials/general-properties-of-silicon) |

## Blocks

| Block | Origin | Practice that is only linked |
|---|---|---|
| Comparing two states | Lecture, Boltzmann factor; probabilities of several states and levels of equal energy by SkillPilot | MIT 8.044, Exam 2 of 2013, Problem 2 (a) |
| Why exponential? | Lecture, reservoir of five atoms and the step to a large reservoir | none |
| Where temperature comes from | Lecture, column of gas and entropy of the reservoir | none |
| What heat sets in motion | Lecture, Gaussian curve and mean energy; tasks by SkillPilot | MIT 8.044, Exam 3 of 2004, Problem 3 (b) |
| Connecting Part I | Lecture, speed distribution as number of velocities times Boltzmann factor; scaling by SkillPilot | MIT 8.044, Exam 3 of 2003, Problem 1 (a) and (b) |
| What a spectrum shows | Lecture, energy density and the three factors; two-oven argument after Kirchhoff | none |
| Factor 1 · Counting modes | Lecture, half waves in a cube, spherical shell and polarizations | MIT 8.044, Exam 4 of 2004, Problem 1 (a) and (b) |
| Factor 2 · Energy in portions | Lecture, energy of a photon and the classical law; the comparison of neighbouring ranges by SkillPilot | none |
| Factor 3 · How a mode is occupied | Lecture, probability of $n$ photons and the coin game for the mean | MIT 8.044, Final Exam of 2013, Problem 2 (a) and (b) |
| The law from three factors | Planck 1901 and the lecture; the way back from the energy to the temperature by SkillPilot | none |
| From the oven to the Sun | Lecture, displacement of the peak and conversion to wavelength; scaling argument, effective temperature and size of a star by SkillPilot; data as named above | MIT 8.044, Exam 4 of 2003, Problem 1 (c) |
| Einstein's route to the same law | Einstein 1917 and the lecture | none |
| From sunlight to sight | Lecture, dark lines, air and eye; calculations and tasks by SkillPilot from the sources named above | none |
| The whole law | Transfers and the faulty derivation by SkillPilot | MIT 8.044, Exam 4 of 2004, Problem 1 (c) and (d) |

The [exams of MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/pages/exams/) also serve as the yardstick for the level of the closing tasks. Their problems are linked and named by number. The course does not repeat their text or their data.

## School physics the course builds on

The course assumes the physics and mathematics at the end of the upper secondary school, as the canonical SkillPilot courses for the Gymnasium teach them: kinetic energy, pressure and the gas law, standing waves on a string, the energy of a photon, the exponential function with its derivative and logarithm, probabilities, and the surface area of a sphere. The opening of the course names them to the learner. The course starts from them and has no technical link to a school course.
