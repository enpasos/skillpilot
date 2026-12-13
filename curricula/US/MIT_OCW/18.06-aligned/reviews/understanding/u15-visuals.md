# U15 figures and assessments in the German and English goal books

Both editions use the native registry models of course revision `b7442d99ed608df703c904019d92d4bd254b0e1b`. Both complete PDFs were typeset with the renderer in `dc4cc0ea832097eb678d3de38e99b14b6b8fba9f`. Their U15 material fingerprint is `sha256:b136c653b57da692c0ff6705702944ba1651b645bba7ecaa04ecb65aee0ca9c9`. The German book has 324 physical pages, the English book 302. Each contains 150 published learning goals and assessments. The native publication verifier checked book models, original sources, fonts, publication manifests, outlines and link destinations.

| Learning goal | Figure page DE / EN | Observation from the figure and localized alternative |
|---|---:|---|
| Division using a conjugate | 293 / 274 | Both arrows have real coordinate 1 and imaginary coordinates −4 and 4. Multiplication by the conjugate makes the denominator 17 and yields the quotient (−5+14i)/17. [DE](../../static/assets/goal-visualizations/mit-1806/u15-complex-numbers.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u15-complex-numbers.png) |
| Hermitian inner product | 296 / 277 | Conjugating and transposing x gives the row (2+i,1−3i). On the complex plane the two products 5+5i and −5−5i cancel, so the two vectors are orthogonal. [DE](../../static/assets/goal-visualizations/mit-1806/u15-complex-vectors.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u15-complex-vectors.png) |
| Eigenvectors of a Hermitian matrix | 299 / 280 | The upper-right entry is 1−3i and its reflection across the diagonal is 1+3i. The displayed eigenvectors for 7 and −4 have Hermitian inner product 10−10=0. [DE](../../static/assets/goal-visualizations/mit-1806/u15-hermitian-matrices.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u15-hermitian-matrices.png) |
| Adding a mode in a projection | 302 / 282 | The displayed projection has energy 48π and its residual 2π. Adding cos(2x) with coefficient 1 gives 49π and residual π. The second error bar is half the first length. [DE](../../static/assets/goal-visualizations/mit-1806/u15-fourier-series.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u15-fourier-series.png) |
| Three complex Fourier samples | 305 / 285 | The columns (1,1,1), (1,w,w²) and (1,w²,w) use the primitive cube root w with positive imaginary part. In the last two columns’ inner product the imaginary components +√3/2 and −√3/2 cancel. The samples from (2,1,−1) are (2,2+i√3,2−i√3). [DE](../../static/assets/goal-visualizations/mit-1806/u15-fourier-matrix.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u15-fourier-matrix.png) |
| Four-point FFT | 308 / 287 | For input (3,1,−2,5) the two F₂ products are (1,5) and (6,−4). Twiddles (1,i) give (6,−4i) for the odd pair. The sums and differences yield (7,5−4i,−5,5+4i). [DE](../../static/assets/goal-visualizations/mit-1806/u15-fast-fourier-transform.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u15-fast-fourier-transform.png) |

The twelve placements use 12 distinct sources. All twelve raster placements matched their source pixels. Each PDF figure has its complete authored alternative in the accessibility tag for that physical page.

The six E1/G1 candidate profiles appear in both native book models with the same goal, review-input and profile fingerprints as the committed source. Each physical lesson has the printed goal fingerprint and matched passages from the worked lesson. The [twelve bilingual transfer cases](u15.jsonl) have source SHA-256 `9ce80e4177acf30d32b3b35c934b656a5860564702a37dd00990ff261e41836d`.

| Assessment | Physical pages DE / EN | Wording and links |
|---|---:|---|
| Complex scalars, vectors and Hermitian operators | 311–312 / 289–290 | The paper covers conjugation, orthogonality and unitary inverses, and asks for spectral arguments and a specified Hermitian matrix. Both language editions of this paper show 3 numbered parts, the 17/20 pass mark and all 3 covered-goal links. |
| Fourier series, Fourier matrix and FFT | 313–314 / 291–292 | The paper asks for the orthogonal projection of a periodic signal, reconstruction with the six-point Fourier matrix and its fast action by two three-point transforms. Both language editions of this paper show 3 numbered parts, the 17/20 pass mark and all 3 covered-goal links. |

On all four sets of assessment pages, each individual covered-goal link resolved to its named physical destination. The covered-goal heading appears together with its first link. The book models contain the exact published localized questions. Each rubric adds to the published total.

## Change from the U14 publication

The earlier printed books used `484741ee45355b24bce35dc16c02edd70d6c9ef3`. The same six U15 lessons and two closing tasks appear in both editions. The table compares the committed native models.

| Edition | Updated lessons | Updated alternatives | Added profile summaries | Updated assessment texts | Inspected PDF SHA-256 | Native model digest |
|---|---:|---:|---:|---:|---|---|
| DE | 6 | 3 | 6 | 2 | `sha256:8e5ede1b261da2b12def5bbf441e6e5b2a289ff80ec81f2d2b10ef34cadf357f` | `sha256:8d1859855d8cd33f06d504f739cf3481a4714dc4bf81ed39bf7b5494d465a8d3` |
| EN | 6 | 4 | 6 | 2 | `sha256:3ca8f25801d1b54fb45ea257365006e3bf1248eae85cae861ca45f5e6f9a8cdd` | `sha256:82d3634ec64941ebe1ea13e255f380b9a891a67b734da284302d7da4b6f31100` |

## Physical reading of the final pages

The complex-plane figures show horizontal real and vertical imaginary axes. On DE 293 and EN 274 the guides through the two conjugate tips meet the real coordinate 1 and imaginary levels −4 and 4. On DE 296 and EN 277 the two component products occupy opposite quadrants. The revised localized texts also supply the conjugated row. The Fourier matrix on DE 305 and EN 285 prints all three column vectors and separates the real and imaginary cancellations. The localized tags now give both imaginary values. On DE 308 and EN 287 the color-coded FFT diagram shows which pair is multiplied by the factors (1,i) before it is added or subtracted.

In the complex-number paper, item 3 starts at the top of DE 312 and EN 290 with its complete three-row matrix K beneath it. The English introduction “3. Let” begins at 48 points from the top and the K label at 82 points. EN 289 ends with the preceding unitary-eigenvalue task. In the previous setting the introduction appeared alone at the foot of EN 289. Both editions go on to the complete B matrix, the proof instructions, the construction demand and three covered-goal links.

The Fourier paper shows the six measurements together on DE 313 and EN 291. Its numerical input, twiddles and instruction to use the two half-transforms are visible. The German sentence on recombination finishes on DE 314. EN 292 resumes the counting and recursion question. The three covered-goal links and the separate prerequisite links remain on the continuation with their headings. Visual inspection and a raster check of all eight assessment pages found no cropped formula or text at the side margins. The space between the last dark body pixel and the footer area at 810 points measured 326 points on DE 312, 468 on DE 314, 377 on EN 290 and 560 on EN 292. The detailed point allocations were verified in the exam data. The printed books give the maximum, pass mark and general scoring instructions.

## Verification of the final layout

The final comparison used all 324 German pages and all 302 English pages. The word positions changed on English pages 289 and 290 only. The physical page ranges of all 171 chapter and goal entries per edition agree with the first U15 setting. The comparison found the same 2,932 German and 2,870 English link destinations in page order and the same 103 image placements per book. All 12 U15 figure checks and all eight final assessment pages were inspected again. The native source check used the registered historical proof for 21 catalogs.

| Edition | Render manifest SHA-256 |
|---|---|
| DE | `70d428d7ec50e11fa5288ab7b9490e49f55ae10519f074793c4f7aeeefaa8339` |
| EN | `969ed30aed1d47d6bff8b19f3cced9a8b016fb9d624bb787fda8c30ab9c364e5` |
