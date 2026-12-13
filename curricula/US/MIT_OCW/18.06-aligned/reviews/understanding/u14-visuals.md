# U14 figures and assessments in the German and English goal books

Both editions were produced from `484741ee45355b24bce35dc16c02edd70d6c9ef3` with the native publishing registry. Their U14 material fingerprint is `sha256:1383a97f7d9f7df858c231ed129dd07af81b8e29ba4719a679849a150ab0f01c`. The German book has 321 physical pages, the English book 301. Each contains 150 published learning goals and assessments. The native publication verifier checked book models, original sources, fonts, publication manifests, outlines and link destinations.

| Learning goal | Figure page DE / EN | Observation from the figure and localized alternative |
|---|---:|---|
| Images of a basis determine a linear map | 277 / 259 | In domain coordinates, 2(1,2)+(4,7)=(6,11). The mapped terms use the same coefficients: 2(2,−1)+(3,1)=(7,−1). [DE](../../static/assets/goal-visualizations/mit-1806/u14-linear-transformations.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u14-linear-transformations.png) |
| Representing a reflection | 279 / 261 | The reflection fixes (1,4) and negates (−4,1). Thus the mirror-basis coordinates (1,−1) become (1,1) while the geometric vector moves from (5,3) to (−3,5). [DE](../../static/assets/goal-visualizations/mit-1806/u14-transformation-matrix.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u14-transformation-matrix.png) |
| Reconstructing from two coefficients | 282 / 264 | The language-neutral figure compares the four original samples (12,10,9,5) with (12.3,10.1,7.9,5.7), using 9 and 11/10 in its displayed linear combination. The third sample has the largest absolute error; the four squared errors sum to 9/5. [DE/EN](../../static/assets/goal-visualizations/mit-1806/u14-signal-compression.png) |
| Projection followed by inversion on the row space | 285 / 266 | For the rank-one map, measurement (1,0) projects onto (1,−4)/17. Its orthogonal residual has zero dot product with (1,−4). The minimum-norm fit on the row line is (2,3,6)/833 and maps to the projection. [DE](../../static/assets/goal-visualizations/mit-1806/u14-pseudoinverse.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u14-pseudoinverse.png) |

The eight placements use 7 distinct sources. All eight raster placements matched their source pixels. The compression plot uses the same source in both editions. Each PDF figure has its complete authored alternative in the accessibility tag for that physical page.

The four E1/G1 candidate profiles appear in both native book models with the same goal, review-input and profile fingerprints as the committed source. Each physical lesson has the printed goal fingerprint and matched passages from the worked lesson. The [eight bilingual transfer cases](u14.jsonl) have source SHA-256 `4d59c66e40af87eaf0dcb22b5764fd0284823fdcfe6f4e16378a1d7d707f9c48`.

| Assessment | Physical pages DE / EN | Wording and links |
|---|---:|---|
| Linearity and matrix representations | 288–289 / 269–270 | The paper asks learners to test linearity on vectors and matrices, use prescribed images, choose input and output coordinates, compose maps, and verify a change of basis. Both language editions of this paper show 3 numbered parts, the 17/20 pass mark and all 2 covered-goal links. |
| Compression and pseudoinverses | 290–291 / 271–272 | The paper compares keeping original coefficients with refitting, computes rectangular one-sided inverses, and requires a least-squares fit for the given measurement, a different fit and a minimum-norm argument. Both language editions of this paper show 3 numbered parts, the 17/20 pass mark and all 2 covered-goal links. |

On all four sets of assessment pages, each individual covered-goal link resolved to its named physical destination. The covered-goal heading appears together with its first link. The book models contain the exact published localized questions. Each rubric adds to the published total.

## Change from the corrected U13 publication

The earlier printed books used `9c8b400dfe1a55b3bff0dba53706a27b59de52cf`. The same four U14 lessons and two closing tasks appear in both editions. The table compares the committed native models.

| Edition | Updated lessons | Updated alternatives | Added profile summaries | Updated assessment texts | Inspected PDF SHA-256 | Native model digest |
|---|---:|---:|---:|---:|---|---|
| DE | 4 | 1 | 4 | 2 | `sha256:188ef66a3e0285e6d2f1db88b40abc9a49b461e23ecf17a0db3bb72d197fbabf` | `sha256:71c6f2567f721b582ac7b9ca7ecaa0f7f6acd1446306bc4d76ee3820ea0cf205` |
| EN | 4 | 1 | 4 | 2 | `sha256:2e8210055058635e17129ddf282962ecf02db1b046dbd52fab8955166ad1318c` | `sha256:02ea4ded7fa770deaa2aae93e0f9ff5a4dbcbf9f742edce6bb439962e0ac5064` |

## Physical reading of the final pages

On DE 282 and EN 264, the horizontal index runs from 1 to 4. The vertical scale shows signal values from 4 to 14 in steps of 2. Teal circles mark the original samples and rust-colored crosses mark the reconstructed values. Both editions display the coefficients 9 and 11/10 above the plot. Their tagged alternatives also give these two weights, every plotted value and the squared error. The reflection diagram on DE 279 and EN 261 marks the mirror line and the perpendicular segment joining the vector tips. On DE 285 and EN 266 the right-angle mark instead belongs to the residual at the projection on the column line. Both localized alternatives identify the corresponding spaces and vectors.

The numbered questions, including the displayed matrices, fit inside their page bodies in both editions. On DE 288–289 the general marking guidance continues mid-sentence onto 289, followed by both covered goals and the prerequisite. On EN 269 the questions, guidance and the two covered goals fit together. EN 270 holds the direct prerequisite, an active link to 261 below its own heading. On DE 290–291 the measurement-specific instruction continues across the turn of the page, asking for the minimum-norm preimage and its relation to the action of the pseudoinverse. On EN 271 that instruction fits below the printed matrix. EN 272 continues with the marking guidance and both sets of goal links.

Every continuation has its title and page counter. The shortest is EN 270, where the working body ends about 725 points before the footer area. The corresponding gaps after the last body ink on DE 289, DE 291 and EN 272 are about 625, 569 and 645 points. The mostly blank pages retain the actual links. Visual inspection and a raster check of all eight assessment pages found the formulas and prose clear of the outer 12-point strips. The detailed point allocations were verified in the exam data. The books print the maximum, pass mark and general marking guidance.
