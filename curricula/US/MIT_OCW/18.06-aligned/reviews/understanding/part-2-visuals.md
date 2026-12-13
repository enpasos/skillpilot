# Part II figures and assessments in the German and English goal books

Both editions were produced from `8a92e9354e8535f2fe6e9e3495ef63d32c62c009` with the native publishing registry. Their Part II material fingerprint is `sha256:8b4bd5eb49c6516b5cd012b0f8b6b5231e41d50dc4b00bfe071cbc36c859e785`. The German book has 319 physical pages, the English book 297. Each contains 150 published learning goals and assessments. The native publication verifier checked book models, original sources, fonts, publication manifests, outlines and link destinations.

| Learning goal | Figure page DE / EN | Observation from the figure and localized alternative |
|---|---:|---|
| Projectors and reflections | 217 / 200 | The two vectors (1, 3, 0) and (0, 1, 1) span the plane fixed by both maps. The orthogonal projection sends its normal (3, −1, 1) to zero. Reflection sends it to (−3, 1, −1). The spectra shown are 1, 1, 0 and 1, 1, −1. [DE](../../static/assets/goal-visualizations/mit-1806/part-2-projection-eigenvalues.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/part-2-projection-eigenvalues.png) |
| Determinant recurrence | 220 / 203 | The tridiagonal matrix has diagonal 1, upper diagonal 3 and lower diagonal −2. The recurrence combines E₂ = 7 and E₁ = 1 to give E₃ = 13. The characteristic roots 3 and −2 match the displayed step matrix with rows (1, 6), (1, 0). [DE](../../static/assets/goal-visualizations/mit-1806/part-2-determinant-recursion.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/part-2-determinant-recursion.png) |
| Orthogonal heights and volume | 222 / 205 | The displayed residuals are A = (3, 0, 4), B = b − a = (0, 1, 0), and C = c − 2B = (4, 0, −3). Their lengths 5, 1, 5 give the same base area 5 and volume 25 for the slanted parallelepiped and the orthogonal box. [DE](../../static/assets/goal-visualizations/mit-1806/part-2-gram-schmidt-volume.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/part-2-gram-schmidt-volume.png) |

The six placements use 6 distinct sources. All six embedded raster placements matched their source pixels. Each printed figure carries its complete authored alternative on the same physical page.

The three E1/G1 candidate profiles appear in both native book models with the same goal, review-input and profile fingerprints as the committed source. Each physical lesson has the printed goal fingerprint and matched passages from the worked lesson. The [six bilingual transfer cases](part-2.jsonl) have source SHA-256 `e91956faa52e4c0c12fc94d17c7c771cebee9830e970744fb04362e93d2b5616`.

| Assessment | Physical pages DE / EN | Wording and links |
|---|---:|---|
| Part II comprehensive examination | 224–225 / 207–208 | The paper tests projections and reflections in four dimensions, tridiagonal determinants and two-mode recurrences, and orthogonal heights for a parallelogram and a parallelepiped. The three-dimensional part asks for the residual, a determinant check and the relation to QR. Both language editions of the paper show 3 numbered parts, the 17/20 pass mark and all 3 covered-goal links. |

On both sets of assessment pages, each individual covered-goal link resolved to its named physical destination. The covered-goal heading appears together with its first link. The book models contain the exact published localized questions. Each rubric adds to the published total.

## Change from the U12 publication

The earlier printed books used `438723f8c1a2ec203dd0885ede7707f722b704a6`. The same three Part II lessons and the comprehensive examination appear in both editions. The table compares the committed native models.

| Edition | Updated lessons | Updated alternatives | Added profile summaries | Updated assessment texts | Inspected PDF SHA-256 | Native model digest |
|---|---:|---:|---:|---:|---|---|
| DE | 3 | 3 | 3 | 1 | `sha256:38cc4f5fb86e66c20be4c80e020426d71ecd2d6e963d7ded23b517100212a480` | `sha256:1dfec10cf42fdf3cb89ca633aadc859732fde2c014c43b6cfb0bbb3c81e9d1b2` |
| EN | 3 | 3 | 3 | 1 | `sha256:f47d3076df00aee68fd49775cbef562dca0ed7bff6b9bc015650f888f18e2362` | `sha256:c9df51a1bb373791eb9739bd822c0b07dc6f04f44ca64e0de69810563f31c54e` |

## Physical pagination of the comprehensive examination

The German examination spans pp. 224–225. The definition of the changed lower diagonal in item 2 is split across the page turn: the name Eₙ appears on p. 225, followed by the recurrence and its conditions. In English, pp. 207–208, the turn falls within the last-row cofactor question for the changed corner. The two parts of the sentence can be read in sequence. Both editions print all three numbered demands, including the condition for the growing determinant mode, the changed corner, and the 3D residual and volume. The same three goal links appear together with the coverage heading on p. 225 in German and p. 208 in English.

At 72 dpi the German assessment pages leave lower blank bands of 16 and 197 points between the last visible body mark and the footer rule at 810 points. The English pages leave 19 and 362 points. The physical page height is about 842 points. Both physical books identify this as the same single comprehensive exam, with a threshold of 17/20.

The full-course content fingerprint of the two publications is `sha256:c7bb2c79050ba3cce826b50e5a82f28e2e62eb56eb76e2769738ec97da9b4ecb`.
