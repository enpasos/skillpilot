# Part III figures and assessments in the German and English goal books

The native publications use course material `431ed59424f1f472f95e341a17fb493ad2334e25` and the verified renderer `3e9a04c8ad6e9627318ecbfbefd9e458b7973dd3`. Both localized book models and original-source manifests were byte-identical across the renderer change. Their Part III material fingerprint is `sha256:3a7e963f12bac709d9ccdb294ae49d70b8d9de0b2d866f58d317d4d914dabb4f`. The German book has 325 physical pages, the English book 302. Each contains 150 published learning goals and assessments. The native publication verifier checked book models, original sources, fonts, publication manifests, outlines and link destinations.

| Learning goal | Figure page DE / EN | Observation from the figure and localized alternative |
|---|---:|---|
| Eigenvalue magnitudes and singular values | 315 / 293 | A has eigenvalues −8 and −9. The magnitude dots at 8 and 9 lie between the singular values 4√2 and 9√2. The alternative pair 4 and 18 also has product 72 but both magnitudes lie outside the admissible range. [DE](../../static/assets/goal-visualizations/mit-1806/part-3-eigenvalues-singular-values.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/part-3-eigenvalues-singular-values.png) |
| Continuous and discrete stability | 318 / 296 | The matrix with rows (1,−5),(1,−3) has eigenvalues −1±i. In the complex plane they are in the left half-plane and outside the unit circle. The exponential decays and nonzero discrete initial states grow. [DE](../../static/assets/goal-visualizations/mit-1806/part-3-long-run.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/part-3-long-run.png) |
| One eigenbasis and two orthonormal singular-vector bases | 321 / 298 | The eigenbasis W yields diagonal entries 4 and −4. The right panel follows B from the orthonormal input basis V to the output basis U. Reversing these bases for the inverse reciprocates the nonzero singular values. [DE](../../static/assets/goal-visualizations/mit-1806/part-3-simplest-bases.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/part-3-simplest-bases.png) |

The six placements use 6 distinct sources. All six embedded raster placements matched their source pixels. Each PDF figure has its complete authored alternative in the accessibility tag for that physical page.

The three E1/G1 candidate profiles appear in both native book models with the same goal, review-input and profile fingerprints as the committed source. Each physical lesson has the printed goal fingerprint and matched passages from the worked lesson. The [six bilingual transfer cases](part-3.jsonl) have source SHA-256 `613f92fe01eaddf029f036410a50dd29eec8b72eaab2c5da866ff3833c0d9ee5`.

| Assessment | Physical pages DE / EN | Wording and links |
|---|---:|---|
| Part III comprehensive examination | 324–325 / 301–302 | The paper connects singular-value bounds, possible spectra, continuous and discrete dynamics, different coordinate bases and inversion of a rectangular map on actual data. Both language editions of the paper show 3 numbered parts, the 17/20 pass mark and all 3 covered-goal links. |

On both sets of assessment pages, each individual covered-goal link resolved to its named physical destination. The covered-goal heading appears together with its first link. The book models contain the exact published localized questions. Each rubric adds to the published total.

## Change from the U15 publication

The earlier printed books used course material `b7442d99ed608df703c904019d92d4bd254b0e1b` and renderer `dc4cc0ea832097eb678d3de38e99b14b6b8fba9f`. The same three Part III lessons and the comprehensive examination appear in both editions. The table compares the committed native models.

| Edition | Updated lessons | Updated alternatives | Added profile summaries | Updated assessment texts | Inspected PDF SHA-256 | Native model digest |
|---|---:|---:|---:|---:|---|---|
| DE | 3 | 1 | 3 | 1 | `sha256:5a0d0cc0c80d111fa778aedc3d94e9c71717f97c1925337cd5b3b53af745bdd0` | `sha256:eb0380922f74bc097a9abdd1e863cc4ef8ede1856b2e5ced1900a6a3484daf10` |
| EN | 3 | 1 | 3 | 1 | `sha256:5cb2ef8008b0822f7e8790b124c692492f4b8267280d55068304835d624c7042` | `sha256:35d6def4fc6d19cde219ba20a656d6810c13c0416d9f12c47f298b2787966dfc` |

## Direct reading of the printed Part III sheets

The pictures, worked passages and references were inspected on the physical German pages 315–323 and English pages 293–300. The first figure labels the stretch interval on a horizontal number line, with 8 and 9 inside and 4 and 18 outside. The second distinguishes the negative real half-plane from the open unit disk with distinct axes, shading and circle. The third uses the same W on the eigenvalue side and different input/output frames V and U on the singular-value side. Its bottom arrow and reciprocal diagonal show the reversed frames for the inverse. The printed figures and both written alternatives describe these same operations.

The three-part paper occupies German pages 324–325 and English pages 301–302. In both editions the final page shows the matrix N, the 3-by-2 extension R, its pseudoinverse applied to b=(4,−8,3), the residual test and three clickable covered-goal references. In German, the general stability question continues from 324 onto 325. Task 3 begins there together with its defining matrix. In English, the second task ends on 301 and the third opens on 302 with “3. Let”, the complete matrix N and the rest of the same sentence. The PDF text fields for “3. Let” and N overlap vertically at y=57–69 pt. The first publication had placed “3. Let” alone at the bottom of 301. The original German and English PDFs have SHA-256 `3f1b63beace4e6ab5596a5d5ac422394d890d78029893b41dee14b22ad71e0ab` and `366f41238902283fd3ea5d25ee270721df568eda80ae1e8bd954648de0c7bb17`, respectively. The revised books retain the physical pages of the goals and their assessment.

## Pages for the five constituent units

The preceding edition is the final U15 publication. Each row matches the same goal UUID to its named PDF destination in both editions. The comparison covers all 25 substantive goals and ten assessments of U11–U15. It also checks the actual named links on those sheets and the destinations of every covered-goal link of the ten papers.

All 35 physical ranges and the complete 35 goal models match the previous edition in each language. All 337 German and 328 English printed internal goal links on these sheets resolve to the same named goals and physical pages. Each assessment links to every covered goal.

| Goal or paper (catalog key) | German before → after | English before → after |
|---|---:|---:|
| u11-exponential | 226–227 → 226–227 | 211–212 → 211–212 |
| u11-solve-system | 228–230 → 228–230 | 213–215 → 213–215 |
| u11-matrix-exponential | 231–232 → 231–232 | 216–217 → 216–217 |
| u11-second-order | 233–234 → 233–234 | 218–219 → 218–219 |
| u11-markov-matrices | 235–236 → 235–236 | 220–221 → 220–221 |
| u11-markov-steady-state | 237–239 → 237–239 | 222–223 → 222–223 |
| u11-closing-task-differential-equations | 240–241 → 240–241 | 224–225 → 224–225 |
| u11-closing-task-markov | 242 → 242 | 226 → 226 |
| u12-symmetric-eigenvalues | 244–245 → 244–245 | 228–229 → 228–229 |
| u12-spectral-theorem | 246–247 → 246–247 | 230–231 → 230–231 |
| u12-pivot-signs | 248–249 → 248–249 | 232–233 → 232–233 |
| u12-positive-definite | 250–253 → 250–253 | 234–237 → 234–237 |
| u12-ellipse | 254–255 → 254–255 | 238–239 → 238–239 |
| u12-closing-task-symmetric | 256–257 → 256–257 | 240–241 → 240–241 |
| u12-closing-task-positive-definite | 258–259 → 258–259 | 242–243 → 242–243 |
| u13-similar-matrices | 261–263 → 261–263 | 245–246 → 245–246 |
| u13-jordan-form | 264–266 → 264–266 | 247–249 → 247–249 |
| u13-singular-values | 267–269 → 267–269 | 250–252 → 250–252 |
| u13-svd-four-subspaces | 270–272 → 270–272 | 253–255 → 253–255 |
| u13-closing-task-similar | 273–274 → 273–274 | 256 → 256 |
| u13-closing-task-svd | 275 → 275 | 257 → 257 |
| u14-linear-transformations | 277–278 → 277–278 | 259–260 → 259–260 |
| u14-transformation-matrix | 279–281 → 279–281 | 261–263 → 261–263 |
| u14-signal-compression | 282–284 → 282–284 | 264–265 → 264–265 |
| u14-pseudoinverse | 285–287 → 285–287 | 266–268 → 266–268 |
| u14-closing-task-transformations | 288–289 → 288–289 | 269–270 → 269–270 |
| u14-closing-task-compression-pseudoinverse | 290–291 → 290–291 | 271–272 → 271–272 |
| u15-complex-numbers | 293–295 → 293–295 | 274–276 → 274–276 |
| u15-complex-vectors | 296–298 → 296–298 | 277–279 → 277–279 |
| u15-hermitian-matrices | 299–301 → 299–301 | 280–281 → 280–281 |
| u15-fourier-series | 302–304 → 302–304 | 282–284 → 282–284 |
| u15-fourier-matrix | 305–307 → 305–307 | 285–286 → 285–286 |
| u15-fast-fourier-transform | 308–310 → 308–310 | 287–288 → 287–288 |
| u15-closing-task-complex | 311–312 → 311–312 | 289–290 → 289–290 |
| u15-closing-task-fourier | 313–314 → 313–314 | 291–292 → 291–292 |
