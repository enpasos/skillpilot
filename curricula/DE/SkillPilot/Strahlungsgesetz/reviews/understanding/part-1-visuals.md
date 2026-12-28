# Part I · visual review of the pictures

Both pictures of the 14 understanding goals of this part were opened at full size (1600 × 900) and checked against the German and the English lesson, the titles and the alternative texts. Every number was recomputed, and SHA-256 was taken from the original bytes. Reviewer: Codex (GPT-6.2 Astra, effort high), read-only. It took no part in drawing the pictures.

There were four rounds on 28 December 2026. The first covered all 76 pictures of the course, the later ones the pictures that had been corrected. The table gives the last review of each goal; a picture counts only with the bytes listed below.

| Goal | Round | What is visible and what was checked | German | English |
|---|---|---|---|---|
| `planck-boltzmann-factor` | 1 | Both exponentials start at 1. The half-height gaps are $k_BT\ln 2=2.87$ and $5.74$ in units of $10^{-21}$ J at 300 and 600 K. The second marker reads 5.7 at its displayed precision. Both curves have direct temperature labels. | approved | approved |
| `planck-state-probabilities` | 1 | The three energy levels have 4, 2 and 1 quarter-weight tiles. Dividing by $1+1/2+1/4=7/4$ gives $4/7,2/7,1/7$, exactly the filled cells in the three seven-cell rows. The arrows connect the weight and probability columns. | approved | approved |
| `planck-equal-energy-states` | 1 | One lower-state bar is compared with three equal upper-state bars, then with their three-part stack. Using the lesson’s constants at 10 K gives $e^{-7.64/13.8}=0.5749$ per upper state and $3(0.5749)=1.72$ for the level, consistent with 0.57 and 1.7. | approved | approved |
| `planck-reservoir-counting` | 1 | The atom holds 0, 1 or 2 portions. I counted all ten distinct pairs of filled reservoir sites, all five singletons and one empty configuration. The counts are $\binom52=10,\binom51=5,\binom50=1$, giving 16 configurations in total. | approved | approved |
| `planck-large-reservoir` | 2 | Five labelled sites distinguish occupied and empty states by fill. On the left, AB can leave B or A. On the right, AB, AC, AD and AE can each leave A. Counting the same transitions gives $10\times2/4=5$ final states and a remaining fraction of $5/10=1/2$. | approved | approved |
| `planck-exponential-law` | 1 | The decreasing curve passes through 1, $1/2,1/4,1/8$ at whole steps. At half a step $2^{-1/2}=0.7071$, and at one and a half steps $2^{-3/2}=0.3536$. The three curved arrows explicitly denote multiplication by $1/2$. | approved | approved |
| `planck-gas-column` | 3 | The equal boxes contain eight particles below and two above. The marked particles occupy corresponding positions and have equal velocity arrows pointing right and slightly upward. The double-headed arrow measures height. For nitrogen at 273 K, $k_BT\ln 2/(mg)=5.73$ km. The plotted densities at 0, 5.7, 11.4 and 17.1 km are $1,\ 1/2,\ 1/4,\ 1/8$, with the correct decimal separator in each language. | approved | approved |
| `planck-beta-is-temperature` | 1 | The lower gas pushes up, the upper gas pushes down, and the layer’s weight points down. Equating the two negative pressure gradients gives $\beta k_BT=1$. At 273 K this gives $\beta\approx2.65\times10^{20}\ \mathrm{J^{-1}}$. | approved | approved |
| `planck-entropy-route` | 1 | The equal energy transfers give entropy losses in a 2-to-1 ratio at 150 and 300 K. I counted 4 and 8 filled cells out of 16. The losses in units of $k_B$ are $\ln4=1.3863$ and $\ln2=0.6931$, matching both labels. | approved | approved |
| `planck-velocity-spread` | 1 | Both Gaussian peaks are at zero. From $\sqrt{k_BT/m}$, the widths are 298 and 597 m/s to the displayed precision. The hotter peak is half as high. Each pair of dashed boundaries encloses one standard deviation on either side, or about 68.3% of its distribution. | approved | approved |
| `planck-equipartition` | 4 | Three arrows mark the gas particle’s directions of motion, a double-headed arrow marks the spring’s axis of motion, and the solid and dashed standing-wave profiles share two end nodes and two interior nodes. Each energy entry is $k_BT/2$. The three velocity components give $3k_BT/2$ per particle. Displacement and velocity give $k_BT$ for the spring. The electric and magnetic terms give $k_BT$ for the wave, explicitly labelled as the classical result. | approved | approved |
| `planck-speed-distribution` | 2 | Twelve equal-length velocity arrows end inside the shell in cross-section. The dashed parabola rises from zero, the dashed Boltzmann factor falls, and their enlarged, solid product has one interior maximum. At that maximum the Boltzmann factor is $e^{-1}=0.368$ of its initial height, consistent with the dotted guide. | approved | approved |
| `planck-most-probable-speed` | 3 | The nitrogen speed distribution starts at zero, rises to one peak and falls toward zero with a longer right tail. At 300 K, $\sqrt{2k_BT/m}=422.08$ m/s. The dashed guide meets the peak just to the right of 400 m/s, the tangent is horizontal, and text identifies which effect dominates on each side. | approved | approved |
| `planck-speed-scaling` | 1 | The two marked maxima lie at 422 and 844 m/s. Since $\sqrt{1200/300}=2$, the hotter distribution is twice as wide and half as high. The area factor is $2\times1/2=1$. Both temperatures and peaks are directly labelled. | approved | approved |

## Findings of the earlier rounds

All findings below were worked in; the later round confirmed the new picture or text.

- Round 1, **blocking** · `planck-large-reservoir` · both · The right panel says “take back” while every arrow shows the reservoir losing a portion, for example AB → A. · Keep the incoming arrows used in the lesson’s double count and label them “four ways to arrive at A.” Explain that B, C, D or E could take a portion back in the reverse direction.
- Round 1, **fix** · `planck-gas-column` · both · The alternative text describes matching each lower *particle* to an upper state. The lesson pairs possible states, and the picture marks one such pair among unequal particle counts. · Describe the eight and two particles and the two equal velocity arrows illustrating a pair of possible states.
- Round 2, **fix** · `planck-gas-column` · both · The vertical double-headed arrow spans the gap between the facing edges of the boxes. The $z$ in $mgz$ measures the height difference between the two corresponding particle positions. Align the dimension arrow’s ends with the two velocity-arrow origins and label the span $z$.
- Round 1, **blocking** · `planck-equipartition` · both · The heading asserts equal mean energy for every quadratic contribution and assigns $k_BT$ to a light mode without qualification. The lesson explicitly restricts this result to classical equilibrium, and the course later shows its failure for high-frequency light. · Qualify the heading with “in classical thermal equilibrium” and identify the light-mode value as the classical prediction.
- Round 2, **fix** · `planck-equipartition` · both · The first panel gives a total of $\tfrac32k_BT$ for a generic “gas particle,” and both alternative texts likewise say that a gas particle has three terms. The lesson specifies a monatomic gas. Name that assumption in the panel and alternative texts, or identify the sum as the translational kinetic energy.
- Round 3, **blocking** · `planck-equipartition` · both · The catalog titles say that classically *every* term carries the same amount. This extends equipartition to nonquadratic terms and drops the averaging condition stated in both pictures. · Use the headings already visible in the PNGs as the catalog titles.
- Round 1, **fix** · `planck-speed-distribution` · both · The solid curve is labelled “product” on the same plot as the two factors, although its drawn height includes a separate normalization. A learner multiplying heights read from the graph cannot reproduce it. · Label it $C v^2e^{-\alpha v^2}$ and say that the curves use separate vertical scales to show their shapes.
- Round 1, **fix** · `planck-most-probable-speed` · both · “Grows faster” and “falls faster” invite comparison of the ordinary slopes of two differently scaled factors. Such a comparison does not locate the product’s peak. · Specify *fractional* change per unit speed. The rates have equal magnitudes when $2/v=2\alpha v$.
- Round 2, **blocking** · `planck-most-probable-speed` · both · The right caption says that per step the Boltzmann factor loses a greater percentage than $v^2$ gains. From 450 to 600 m/s, entirely to the right of the peak, $v^2$ gains 77.8% and the factor loses only 58.7%, yet their product falls by 26.6%. Describe **local relative rates of change**. At the peak, $2/v=mv/(k_BT)$. To its right, the Boltzmann factor’s local relative rate of decrease is greater.

## Notes

- Round 3 · `planck-gas-column` · both · Several background particle dots straddle the lower outline of the gas column. The eight particles in the lower sample box remain unambiguous. · Move the background dots just inside the outline.

## Files

Below `static/assets/goal-visualizations/planck/`.

| File | SHA-256 |
|---|---|
| `boltzmann-factor.de.png` | `sha256:9a799f1ee99abd499266a9a68f3e9e604dc89d330aec922db9a8ecc6cd32c035` |
| `boltzmann-factor.png` | `sha256:66c52f8fcf4da01057fe4986cd9be107164434acce0ec04f4dc097451c4e3757` |
| `state-probabilities.de.png` | `sha256:db961ed2b98568d4c8ebd590d28bb3d67d337432be5f77d2ff77c63f82552b28` |
| `state-probabilities.png` | `sha256:350fc7d573accff60df895cc8f47da0412694a5d01d2c4273f5f84837b60dd9b` |
| `equal-energy-states.de.png` | `sha256:d13ebb8c28e614dbe4939f13064313ca55beb2fc83463d4ce072563d032a358b` |
| `equal-energy-states.png` | `sha256:1f60bdd345374102ae641a75345e60a2e45f40d25c9239f681230e9d2b4ce117` |
| `reservoir-counting.de.png` | `sha256:47ad3bad3e46d13c413e6f7714efebd02c8464186b3e3fa34edef8474f55e0bc` |
| `reservoir-counting.png` | `sha256:734e99a1c4735f08102936fb2f0c191db456085bff831e6a93ca6e0489daa6c7` |
| `large-reservoir.de.png` | `sha256:2a305f7ead440374b1a4275bd46bdffef78c6c8cd353f0bc4c1e9beba09d34e7` |
| `large-reservoir.png` | `sha256:545f7c18e6a568ac64d3ec54452dbf84310096aac861b956750642df37a052f3` |
| `exponential-law.de.png` | `sha256:5766a3e9c600d7e271729ec86de25374ea82b2eb7424445a01744bdd245e2b92` |
| `exponential-law.png` | `sha256:504cbbbb8c80c6b9c372a9fe163a0d37df84f5a5e8566dc9704947fe68fea150` |
| `gas-column.de.png` | `sha256:620ccb3a10b07e99a9b4da3f3591804fa45336414e800aeb49e46ff65fadd55a` |
| `gas-column.png` | `sha256:611a3802824bb4e0baa0ea1b26d1eb02027bb15643682aa0a18bf03d5cc9fb5e` |
| `beta-is-temperature.de.png` | `sha256:9da8403d582661ad0b421089adecf709a94310f7e05e794f2794dd5cb3592bc9` |
| `beta-is-temperature.png` | `sha256:fda384b0b277ef6e1bdd50a4a8540e742e6bf0f3e33e1e37f1d6ffcb4f51a62b` |
| `entropy-route.de.png` | `sha256:9acea30409e2477a5ada66110653ab7abf28c762c1c7687ac56e0ad49a235a90` |
| `entropy-route.png` | `sha256:12cfb15be0127b67286c98b92164266c08401992fe818f4a9121823dd56919b3` |
| `velocity-spread.de.png` | `sha256:1b042c8bc29fc311e63129b999f39b6cf8edcf6a92cbeb1c6ccbd2a0ec4903da` |
| `velocity-spread.png` | `sha256:fae79342be883c11cdff3cfdef7f6e2a70c73af99b11a6a33d172c9ddda36c4e` |
| `equipartition.de.png` | `sha256:2772660e51da4993f81e8d20cef2f39af23cc081599d5032307b7cc42fc341f3` |
| `equipartition.png` | `sha256:36774f3b7a6e5a5f0a9dd7f599c321c8b49183c9c2b02191f9a7a89e2352bc3c` |
| `speed-distribution.de.png` | `sha256:053d4c37e33111e7d42a158ec6e3f94a225e31292831c1aa3c7907bc0f3a3579` |
| `speed-distribution.png` | `sha256:e2d84ac32606f87436f3f58cf63c08dec0674c677b2581f802530f5991edc2c2` |
| `most-probable-speed.de.png` | `sha256:cf5b505fa41da0c84ea3ec1c4fe70053d75e0a074f431341a2e09528aa17179a` |
| `most-probable-speed.png` | `sha256:a3211a714d7f8be6a8430e9bf0ea76be886e528a1a4332591ac9245e7c2a7e4f` |
| `speed-scaling.de.png` | `sha256:76754bad09233328e727f1c524a0461b26f8ea350d9956d79a78e1d57cbbc0fb` |
| `speed-scaling.png` | `sha256:44c3432fbea85d738992b59ab204c0b5ae886bdb6fb213490999c1581701da80` |
