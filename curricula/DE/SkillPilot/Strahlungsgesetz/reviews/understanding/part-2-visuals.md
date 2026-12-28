# Part II · visual review of the pictures

Both pictures of the 24 understanding goals of this part were opened at full size (1600 × 900) and checked against the German and the English lesson, the titles and the alternative texts. Every number was recomputed, and SHA-256 was taken from the original bytes. Reviewer: Codex (GPT-6.2 Astra, effort high), read-only. It took no part in drawing the pictures.

There were four rounds on 28 December 2026. The first covered all 76 pictures of the course, the later ones the pictures that had been corrected. The table gives the last review of each goal; a picture counts only with the bytes listed below.

| Goal | Round | What is visible and what was checked | German | English |
|---|---|---|---|---|
| `planck-band-energy-from-curve` | 2 | The three labelled curves peak at 58.8, 70.5 and 82.3 THz for 1000, 1200 and 1400 K, respectively. Their peak heights are 7.95, 13.73 and 21.81 µJ/(m³ THz). Only the 50–60 THz band under the lowest curve is filled. Summing narrow strips gives 78.795 µJ/m³, which rounds to the marked 79. | approved | approved |
| `planck-cavity-radiation` | 1 | A round ceramic cavity and an angular metal cavity are both at 1000 K. The 50–60 THz filter passes a 10 THz band. Two rightward and two leftward arrow segments show equal opposing flows on either side of the filter, giving zero net transfer. | approved | approved |
| `planck-black-body-hole` | 1 | The incoming ray crosses the opening and meets nine marked wall points. Its successive chords thin after reflection. At 20% absorption per hit, the first four remaining fractions are 80%, 64%, 51.2% and 40.96%, matching the labels. The reflection angles agree with the local wall normals. | approved | approved |
| `planck-three-factors` | 1 | Four mode symbols carry 0, 0, 1 and 3 photon dots. Two of four modes are occupied, while $(0+0+1+3)/4=1$ photon per mode. The three labelled factors multiply to energy per volume and bandwidth. | approved | approved |
| `planck-standing-waves-in-cube` | 1 | The square shows one travelling component with diagonal wavefronts. Its propagation arrow is perpendicular to them. Two horizontal half-wave intervals and one vertical interval give a lattice-vector slope of $1/2$, angle $26.6^\circ$, and length $\sqrt5=2.236=2L/\lambda$. | approved | approved |
| `planck-modes-in-shell` | 3 | The left drawing shows the positive octant on three labeled axes. In the cut on the right, $r$ reaches the inner arc and $\Delta r$ spans the radial thickness. The arcs lie about 9.5 and 11.5 grid spacings from the origin. Counting positive integer pairs between those radii gives 30, matching the 30 enlarged dots. The heading correctly reserves two polarizations for points with three positive coordinates. | approved | approved |
| `planck-mode-density` | 1 | Four sight lines bound a near patch and a far patch. The far patch has twice the linear dimensions and four equal subdivisions. The parabola and the bars at $f$ and $2f$ give $g(2f)/g(f)=2^2=4$. | approved | approved |
| `planck-rayleigh-jeans` | 1 | The dashed classical parabola exits through the top. The solid 1000 K spectrum peaks near 58.8 THz and falls. At 10 THz the classical and Planck heights are approximately 1.29 and 1.00 µJ/(m³ THz), consistent with their separation near the origin. | approved | approved |
| `planck-octave-catastrophe` | 1 | The three bands are 10–20, 20–40 and 40–80 THz. Recalculation at 1000 K gives 30.05, 240.40 and 1923.17 µJ per cubic metre. Both ×8 arrows are correct, and the last bar has eight sections of the preceding bar’s height. | approved | approved |
| `planck-energy-steps` | 2 | All three ladders share a zero level and a dashed $k_BT$ reference. At 1000 K, the three spacings $hf/(k_BT)$ are 0.240, 0.998 and 3.000. Four 5 THz steps reach $0.960k_BT$, visibly just below the line. One 20.8 THz step reaches the line to drawing precision, and one 62.5 THz step reaches three times its height. | approved | approved |
| `planck-photon-number-distribution` | 1 | Seven bars represent exactly 0 through 6 photons. For $q=1/2$, $P(n)=2^{-(n+1)}$. The four labelled heights are 50%, 25%, 12.5% and 6.25%, and the last three halve down to 0.78125%. The arrows are labelled arithmetic operations. | approved | approved |
| `planck-mean-photon-number` | 1 | The heads branch adds one photon and loops back. The tails branch stops. Their probabilities add to $q+(1-q)=1$. Solving the displayed recurrence gives $\bar n=q/(1-q)$, hence one photon on average for $q=1/2$. | approved | approved |
| `planck-derive-law` | 1 | The three upper graphs show quadratic mode density, decreasing occupation and linear photon energy. The product at 1000 K peaks at 58.8 THz with a height of 7.95 µJ/(m³ THz), consistent with the guide and the tick at 8. | approved | approved |
| `planck-limits-of-law` | 1 | The exact reference is horizontal at 1. At $x=1$, classical/Planck is $e-1=1.718$ and Wien/Planck is $1-e^{-1}=0.632$. The classical ratio rises above 1 and the Wien ratio approaches 1 from below, as drawn. | approved | approved |
| `planck-compute-band` | 4 | Five numbered boxes and four rightward arrows show the forward calculation. At 55 THz, the midpoint of 50–60 THz, and 1000 K, $x=2.63958$ gives $\bar n=0.0768795$. The band contains $2.82165\times10^{16}$ modes per m³, giving $2.16927\times10^{15}$ photons per m³ and $79.0555$ µJ/m³. All five displayed values round correctly. Three return arrows show how to recover $\bar n$, then $x=\ln(1+1/\bar n)$, then $T$. The displayed 79 µJ/m³ gives 999.75 K, consistent with 1000 K. | approved | approved |
| `planck-scaling` | 1 | The dashed arrows pair points on the 1000 and 2000 K curves. The peak moves from 58.8 to 117.6 THz and its height from 7.95 to 63.6 µJ/(m³ THz). The other pair moves from 110 to 220 THz and from 4.21 to 33.7 in the same units. Both height ratios are 8. | approved | approved |
| `planck-temperature-from-spectrum` | 1 | Rebinning the extraterrestrial data gives 24.87 W/m² for the strongest band, 320–330 THz, and 24.77 W/m² for 300–310 THz. The 325 THz marker gives approximately 5530 K. The smooth 5772 K curve correctly peaks farther right, near 339 THz. [ASTM G173-03 data](https://raw.githubusercontent.com/pvlib/pvlib-python/main/pvlib/data/ASTMG173.csv) | approved | approved |
| `planck-effective-temperature` | 1 | The 5800 K and 2900 K disks each have 16 outward arrows. Halving temperature gives $1/16$ of the emitted power per square metre. Four times the radius gives 16 times the surface area and equal total power, as drawn. | approved | approved |
| `planck-per-wavelength` | 1 | Both upper bands are 100 nm wide. Converting their endpoints in reverse order gives about 545–666 THz for 450–550 nm and 323–362 THz for approximately 829–929 nm. The widths round to 121 and 39 THz, and the dashed connectors meet the corresponding ends. | approved | approved |
| `planck-rate-balance` | 1 | Three two-level diagrams show one atomic transition up and two mechanisms down. Photon counts are one in and zero out, zero in and one out, and one in and two out. The last process adds $2-1=1$ photon in the incident direction. The three rate expressions use the appropriate starting populations. | approved | approved |
| `planck-einstein-coefficients` | 4 | Two horizontal lines mark the lower and upper energy levels. For $\bar n=2$, two absorption arrows point up from the lower level. One spontaneous and two stimulated emission arrows point down from the upper level. The caption balances three lower-state atoms against two upper-state atoms, giving $3\times2=2\times3=6$ in each direction in the stated rate units. The separate equation panel also checks: $q=N_2/N_1=2/3$ gives $\bar n=q/(1-q)=2$. | approved | approved |
| `planck-amplification-condition` | 1 | The upper material has 6 lower-state and 2 upper-state atoms, and the beam goes from 5 arrows to 2. The lower material reverses both comparisons. The population differences are $-4$ and $+4$, giving the correct signs of attenuation and gain. All beam arrows point downstream. | approved | approved |
| `planck-other-worlds` | 1 | The octant and quarter-ring panels show mode densities $8\pi f^2/c^3$ per volume and $2\pi f/c^2$ per area. Occupation and $hf$ agree between panels. Doubling temperature multiplies total energy by $2^4=16$ in space and $2^3=8$ in the planar example. | approved | approved |
| `planck-check-derivation` | 3 | Four arrows connect the candidate formula to four labeled checks. The units are J m⁻³ Hz⁻¹. At small $x$, the result is $8\pi f^2k_BT/c^3$. At large $x$, it is asymptotic to $(8\pi hf^3/c^3)e^{-x}$. Doubling both $f$ and $T$ keeps $x$ fixed and multiplies the height by $2^3=8$. The examples beneath the boxes identify errors each check can detect. | approved | approved |

## Findings of the earlier rounds

All findings below were worked in; the later round confirmed the new picture or text.

- Round 1, **blocking** · `planck-band-energy-from-curve` · both · The image headline and resource title call the area “energy.” With the printed axes, its unit is µJ/m³. The distinction is the subject of this lesson. · Call it “energy per cubic metre in the band” in both titles. The plotted callout and alternative text already give the correct quantity.
- Round 1, **blocking** · `planck-modes-in-shell` · both · “Every point stands for two modes” contradicts the lesson’s explicit boundary rule. A point with one zero half-wave number has one mode, and a point with two zeros has none. The alternative text repeats the unrestricted claim. · Specify interior points with three positive indices in the headline, counting caption and alternative text. Identify the boundary points omitted in the bulk approximation.
- Round 2, **fix** · `planck-modes-in-shell` · both · The heading correctly restricts the factor of two to points with three positive indices. The caption under the cut tells the learner to count its dots and multiply by two, but the cut leaves the third index unspecified. A coordinate face has a zero third index and a different polarization count. Identify the cut as a schematic for selecting points by distance, and attach “times two” explicitly to interior points of the three-dimensional octant.
- Round 1, **fix** · `planck-energy-steps` · both · “Almost continuous” overstates the 5 THz example. Only 4.17 steps fit into $k_BT$, and classical equipartition overestimates the mean energy by about 13%. The lesson uses 1 THz for its nearly continuous example. · Keep 5 THz and label it “about four steps per $k_BT$,” or draw the lesson’s 1 THz ladder with about 21 steps.
- Round 1, **fix** · `planck-compute-band` · both · The alternative text gives the result as 79 microjoules and omits the per-cubic-metre qualification visible below the boxes. · State “about 79 microjoules per cubic metre” or explicitly specify a sample volume of one cubic metre.
- Round 2, **fix** · `planck-compute-band` · both · Both alternative texts describe a single return arrow. The picture shows three operations on the way back. Describe them in order: divide the measured energy by the mode count and $hf$ to recover $\bar n$, find $x=\ln(1+1/\bar n)$, then obtain $T=hf/(k_Bx)$.
- Round 3, **fix** · `planck-compute-band` · both · The footer says “values per cubic meter” for the whole example. That wording also appears to cover $x$, a dimensionless ratio, and $\bar n$, the mean photon count per mode. · Put m⁻³ directly on the results in boxes 3 and 4 and µJ/m³ on the result in box 5. Leave the band and temperature in the footer.
- Round 3, **fix** · `planck-compute-band` · both · The alternative texts skip the photon count in their account of the five forward steps. Box 4 counts photons, and box 5 multiplies that count by the energy of one photon. · Name both operations in that order before giving the result of 79 µJ/m³.
- Round 1, **fix** · `planck-einstein-coefficients` · both · The headings give the dimensionless quantities $\bar n$ and $1+\bar n$ as rates without naming their reference rate. The lesson explicitly measures them relative to spontaneous emission. · Add “in units of the spontaneous-emission rate $A$,” or give the physical rates $A\bar n$ and $A(1+\bar n)$.
- Round 1, **fix** · `planck-einstein-coefficients` · en · The bottom caption loses its opening and closing words beyond the canvas. · Wrap it within the margins, for example “For two photons per mode on average, three lower-state atoms balance two upper-state atoms.”
- Round 2, **fix** · `planck-einstein-coefficients` · both · The footer says that having more atoms in the lower state explains why the rates balance. The displayed example requires a specific population ratio. State that three lower-state atoms contribute $3\times2$ upward rate units for every two upper-state atoms contributing $2\times3$ downward rate units.
- Round 3, **fix** · `planck-einstein-coefficients` · both · The alternative texts accurately describe the five transition arrows but omit the balance panel and the population example. Those elements explain how unequal rates per atom produce equal total rates. · Add that three lower-state atoms give $3\times2$ upward transitions for every $2\times3$ downward transitions from two upper-state atoms, and that the panel derives $\bar n=1/(e^{hf/(k_BT)}-1)$ from this balance.
- Round 1, **fix** · `planck-check-derivation` · both · The small-$x$ box asks only about energy per mode, but the lesson uses this check to catch an incorrect numerical factor in the *density of modes*. The per-mode test alone passes in that example. · Give the full small-$x$ check $u_f\approx(8\pi f^2/c^3)k_BT$, so the learner can test both occupation and mode counting.
- Round 2, **fix** · `planck-check-derivation` · both · The alternative texts name “low frequency” and “high frequency,” while the visible boxes test small and large $x=hf/(k_BT)$. Frequency alone does not determine the regime. Name the two tests as small and large photon energy relative to $k_BT$.

## Files

Below `static/assets/goal-visualizations/planck/`.

| File | SHA-256 |
|---|---|
| `band-energy-from-curve.de.png` | `sha256:f38374735455d0cda1fa20a24b9d460b728d63705616f42765757a9d4c8f7b8e` |
| `band-energy-from-curve.png` | `sha256:8e7cd5965c99dc3777bead637795c0c9bf4f66d5a4a6008c1bd6a76a1eba0a14` |
| `cavity-radiation.de.png` | `sha256:e07e99f63bfcd98a0ed88acbce6552aa6ae2abb90a1e871b82188d152209a348` |
| `cavity-radiation.png` | `sha256:7090fe90b6d5d6177327d332b20bc8f050f71c4cb6160d9b35ae3e2894836ebe` |
| `black-body-hole.de.png` | `sha256:9dec78dce7877b49eafb94a7784743a82eb7ce880dcff1b6a7908077bd7eb787` |
| `black-body-hole.png` | `sha256:57b6760babc7c240917da072e4dc3adeac8cb1b8029390e3fd3a3504678c93c8` |
| `three-factors.de.png` | `sha256:3d5a406842b05b601cf3a3250b4c8a792c31e8e06a4ff902403b3843d5e4c281` |
| `three-factors.png` | `sha256:8b1750d18987f1b17aa38343837e74b9627638feddce6cdadff2261c01344c3b` |
| `standing-waves-in-cube.de.png` | `sha256:b297ebd8bdf226e9fa6f54a9a3548974fd26b87b9cb0be64e7d91594e03dad9a` |
| `standing-waves-in-cube.png` | `sha256:0f1fed963c41338c3665074a77cfa3dd22d89abfb1f0a14fcd2ea73a4f9b47bb` |
| `modes-in-shell.de.png` | `sha256:e2a17629d875c3adcea34ce02c2a5fe4d84e8e759751f26e312841d0ee1e2246` |
| `modes-in-shell.png` | `sha256:7d8037c2f1a6e53628b7d09e51994cfe13ab51fd4760d3b47fe23c46bd279fe0` |
| `mode-density.de.png` | `sha256:cf92fdf57c657566b677b42e7553cc8470c2c563ac924cc958f6444150922282` |
| `mode-density.png` | `sha256:492f0747cba5b3c49139ef30590069973fafb5a4bcbd9ad130e8a9a4bbf9cb3b` |
| `rayleigh-jeans.de.png` | `sha256:24933c0895920cdd5277cb5486184936e6c186d5fee19b0834265c159ff6a842` |
| `rayleigh-jeans.png` | `sha256:62774cdad6010e6e27f161ed324e0be994fbf8f5d9fc957ea31c737421cdc87d` |
| `octave-catastrophe.de.png` | `sha256:4071ae0404aa5ab42c6c1197ed4a209487b5c6ca1e2bf1d2b9c5e366b57df9db` |
| `octave-catastrophe.png` | `sha256:f6447bcd454db9aa718ec70a2f6f65b4b6a067899d48763c6f045dfb71f2620c` |
| `energy-steps.de.png` | `sha256:0cc8095caf92b7ce516f9f69ff19a5159ef5d39f7aed7a44da209f1b74f25b80` |
| `energy-steps.png` | `sha256:50797ac9ebbfd11ab9413170a00b750befb79ccb33606710811d9d43f4827c3c` |
| `photon-number-distribution.de.png` | `sha256:889b4fb8bfca9eec6ca17e55294de5384a5c48720dc0fe82cb63527b5a0ae570` |
| `photon-number-distribution.png` | `sha256:e68246ba1f09e0771efce08d60336626e6542ac6898ad667194c4a9a651fb2e5` |
| `mean-photon-number.de.png` | `sha256:544e17a259839ff0c3afc30dbe14c2a033d7b8f01611380e7951fedffbc4f30a` |
| `mean-photon-number.png` | `sha256:4406842af1690d2cc055df727e8f0a356834842891289a3c73072b84b5f825e5` |
| `derive-law.de.png` | `sha256:6caeef5b0c1929fa0c4d0e2847954b5ef278a5f3498780913d2bebe000d6ca1d` |
| `derive-law.png` | `sha256:307d946f6592aac78f2dff2063fe6594ef530e7d4f03518562676451fbc0816f` |
| `limits-of-law.de.png` | `sha256:9e775175e2aaedb000771a885e36a74a451a4b1ecf590a72b16f90a5d371c670` |
| `limits-of-law.png` | `sha256:8b52dbf79681b6ebc5f5152ca2e87cbf99113db1396a541617f0b02bc205c167` |
| `compute-band.de.png` | `sha256:98efe4a4df81e51587c46daf05dc439b88457a9407ffc4c55d89c1c10b53d73c` |
| `compute-band.png` | `sha256:0c3241c3ffb4afd90fa2d3dbdcdf7075b0450c0bfc181da1119849ff06bba7d9` |
| `scaling.de.png` | `sha256:f18caa01bc6aa2c9c481af3708c5432a5cb6bd5d0ec25719478ee306191fffb2` |
| `scaling.png` | `sha256:c6b18869adcb9f8ef5410686fac7bf49f184a344cf90817be6d45e72d0452700` |
| `temperature-from-spectrum.de.png` | `sha256:576bbba0f76e1dad18a7c2966657e3bba96b6264c4d21da344b4b2b003c16f7d` |
| `temperature-from-spectrum.png` | `sha256:d32bba19621499dd9b47f74693f24905514d31b5978d205b193af1a95fdc4f64` |
| `effective-temperature.de.png` | `sha256:f1c571e78aa0e49155cf7c7ed1f7a0a7253ec2dbb22c60d7083c2df33dff2eae` |
| `effective-temperature.png` | `sha256:d37687a25827a89ae96baa4a09083651d9fa5c176e3bd864010a6b53199882e5` |
| `per-wavelength.de.png` | `sha256:d4dd24861839f219522210f27d132723d182376f92b1ef0a12f8dbc1cd2b863c` |
| `per-wavelength.png` | `sha256:63f9421b8320c691c69d8f1a3f42bec8289eead2dcff6dd024b6a9a7ad426c6f` |
| `rate-balance.de.png` | `sha256:41af699764a8751218f4fdfafb0c1bebddeb954277ab4e363dfa68e2579c224f` |
| `rate-balance.png` | `sha256:47ccf240a1bca6b364ee6e3125f19cf34074909dd2ed9b161f0231e708b6cd15` |
| `einstein-coefficients.de.png` | `sha256:067dff5b4c986bb26d402c6d67b2fd968ddca9de25b36fc70ba8a64fe2bbb9c8` |
| `einstein-coefficients.png` | `sha256:de7524c4bac631aae04b1e992601ec17d7a2e15f41dde81a098cb89e85f31ee9` |
| `amplification-condition.de.png` | `sha256:c709282d4167ef02a4ddbdd986ee331abf6818e6e1ae8fddf4e03fc33cde071d` |
| `amplification-condition.png` | `sha256:98203b95db154a5b7740ff64c27957fba3624c59f5a52b0d1692fd58d367b09e` |
| `other-worlds.de.png` | `sha256:8dfd6ecd845885c6ca51870be0ae6d9f7efc58096f57f96dc5142c0a0c981abd` |
| `other-worlds.png` | `sha256:b9424b530742a942b36d986cf216e86566aa9b502532860f67714f7a0d7112bf` |
| `check-derivation.de.png` | `sha256:d8ac56a58836593946e5ec28d1786c2d9b3e8619f7d1f03030c39719e0987c78` |
| `check-derivation.png` | `sha256:00cd390b1a8cd57370703d24e35beebb937c14368ac4edce849d7c2f92d14a86` |
