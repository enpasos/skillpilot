# U12 figures and assessments in the German and English goal books

Both editions were produced from `7f4662a18d63ddcb1f15d5023abaa1912de0a6a1` with the native publishing registry. Their U12 material fingerprint is `sha256:2ef808dedbd705ab8a07ca5ebfbb4fa223d92c3b92fe191edef7ce81f2da3848`. The German book has 319 physical pages, the English book 296. Each contains 150 published learning goals and assessments. The native publication verifier checked book models, original sources, fonts, publication manifests, outlines and link destinations.

| Learning goal | Figure page DE / EN | Observation from the figure and localized alternative |
|---|---:|---|
| Eigenvalues and orthogonal directions | 246 / 227 | Completing the square gives (λ − 59/2)² = 2809/4, hence λ = 56 or 3. The displayed vectors (2, 7) and (−7, 2) are orthogonal and correspond to those eigenvalues. [DE](../../static/assets/goal-visualizations/mit-1806/u12-symmetric-eigenvalues.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u12-symmetric-eigenvalues.png) |
| Weighted orthogonal projectors | 248 / 229 | The arrows represent (2, 7)/√53 and (−7, 2)/√53. Their projector numerators have diagonal entries (4, 49) and (49, 4), and off-diagonal entries 14 and −14. Weighting them by 56 and 3 reproduces the matrix with rows (7, 14), (14, 52). [DE](../../static/assets/goal-visualizations/mit-1806/u12-spectral-theorem.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u12-spectral-theorem.png) |
| Counting by shifted pivots | 250 / 231 | Elimination gives pivots 2, −2, 7/2 before the shift and −1, 19, −1/19 after subtracting 3I. The marked intervals contain one eigenvalue below zero, one between zero and 3, and one above 3. Both endpoints are excluded. [DE](../../static/assets/goal-visualizations/mit-1806/u12-pivot-signs.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u12-pivot-signs.png) |
| Positive quadratic form | 252 / 233 | The row operation R₂ − 2R₁ yields pivots 7 and 24. Completing the square gives 7x² + 28xy + 52y² = 7(x + 2y)² + 24y², positive for every nonzero vector. [DE](../../static/assets/goal-visualizations/mit-1806/u12-positive-definite.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u12-positive-definite.png) |
| Level set and semiaxes | 256 / 237 | The equation, 7x² + 28xy + 52y² = 1, matches the two scaled eigenvalues. The long semiaxis is 1/√3 along (−7, 2) and the short one 1/√56 along (2, 7). The two vectors are orthogonal in the equally scaled axes. [DE](../../static/assets/goal-visualizations/mit-1806/ellipse-axes.de.svg) / [EN](../../static/assets/goal-visualizations/mit-1806/ellipse-axes.svg) |

The ten placements use 10 distinct sources. The eight embedded raster placements matched their source pixels. The two ellipse diagrams are rendered as vector drawings. Their equation, both eigenvalue labels and both localized semiaxis labels occur on their physical pages. Each printed figure carries its complete authored alternative on the same physical page.

The five E1/G1 candidate profiles appear in both native book models with the same goal, review-input and profile fingerprints as the committed source. Each physical lesson has the printed goal fingerprint and matched passages from the worked lesson. The [ten bilingual transfer cases](u12.jsonl) have source SHA-256 `8fd2725f788112e718d50b329b18f4fbc7a1daa5d67d5074dc73c2b9b00776f0`.

| Assessment | Physical pages DE / EN | Wording and links |
|---|---:|---|
| Symmetry, spectral projectors and inertia | 258–259 / 239–240 | The paper uses orthogonality at distinct eigenvalues, asks learners to construct explicit projectors, and compares pivot signs for T and T − 2I without solving a cubic. Both papers show 3 numbered parts, the 12/15 pass mark and all 3 covered-goal links. |
| Positive definiteness and level sets | 260–261 / 241–242 | The questions use signs of quadratic forms, column independence for Gram matrices, and a rotated ellipse. The last part relates axis directions to eigenvectors, includes a level change, and asks for a matrix determined by two specified semiaxes. Both papers show 3 numbered parts, the 17/20 pass mark and all 2 covered-goal links. |

On all four sets of assessment pages, each individual covered-goal link resolved to its named physical destination. The covered-goal heading appears together with its first link. The book models contain the exact published localized questions. Each rubric adds to the published total.

## Change from the U11 publication

The earlier printed books used `b380ef4a18e843f18f488a45c581bacc4996b722`. The same five U12 lessons and two closing tasks appear in both editions. The table compares the committed native models.

| Edition | Updated lessons | Updated alternatives | Added profile summaries | Updated assessment texts | Inspected PDF SHA-256 | Native model digest |
|---|---:|---:|---:|---:|---|---|
| DE | 5 | 3 | 5 | 2 | `sha256:f13b7bc293d3929662b1084dc812031bb33eabf175e172a5769dadf798704320` | `sha256:3171bec08e82d42c10275a5c2a8cf21f5761a03fd3f578101610f1886102fe57` |
| EN | 5 | 3 | 5 | 2 | `sha256:b21ae85e462f85e26c810a385b6da58c33daec6a99d4b3cd4500815465899614` | `sha256:023ffde8eb1f21b62d67f7fec04f8a4ca51caa85ced8703abe44f3df3179896b` |

## Physical pagination and assessment notation

In the German symmetric-matrix paper on pp. 258–259, the parameter question about the number of negative eigenvalues continues at the page turn. The two displayed matrices for the elimination tasks on p. 258 and the nonsymmetric counterexample request on p. 259 are intact. The English version fits all three questions on p. 239. On the German positive-definite paper, p. 260 contains the parameter matrices, Gram matrices, and the ellipse with matrix E. Page 261 continues item 3 with H, the hyperbola and the circle question. In English all three questions fit on p. 241. The English continuation pages, 240 and 242, contain marking instructions and goal links. All four sets of assessment pages retain the complete numbered demands, formulas and working destinations.

At 72 dpi the German symmetry pages leave lower blank bands of 16 and 524 points from the last body ink to the 810-point footer. The positive-definite pages leave 27 and 501 points. The English distances are 20 and 591 points for the first paper, then 20 and 588 points for the second. Each page is about 842 points tall.

The full-course content fingerprint of the two publications is `sha256:f9eacea9b76761bb72c6ab58a8b64a45351599422a84ee051b83b8550c611bf7`.
