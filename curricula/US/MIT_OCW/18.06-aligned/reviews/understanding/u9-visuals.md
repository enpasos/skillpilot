# U9 figures, goal pages and closing tasks in the two book editions

The native publication registry supplied the German and English Linear Algebra books. The build used commit `ae8ea65a5b04893cd87cf414406063b00bf4e9e4` on 13 December 2026. Each model contains 150 goal pages. The German PDF has 318 physical pages and the English PDF 295. The native verifier checked the models, original sources, PDF manifests, fonts, outlines and link destinations. The U9 material fingerprint is `sha256:fcaaea4edcc3b5b199ae5af54c4330171cd80c6afe62b8c0749a08ac1f902019`.

| Goal | Printed figure DE / EN | Check against the printed example and its tagged alternative |
|---|---:|---|
| Linearity in one row | 175 / 159 | Splitting the first row (3, 1) into (1, 3) and (2, −2) keeps the second row (2, 3) in each term. The determinants −3 and 10 add to 7. [DE](../../static/assets/goal-visualizations/mit-1806/u9-properties.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u9-properties.png) |
| Elimination and pivots | 177 / 161 | Starting with rows (0, 2, 1), (3, 1, 0), (6, 4, 5), one swap and row additions give U with rows (3, 1, 0), (0, 2, 1), (0, 0, 4). The signed pivot product is −24. [DE](../../static/assets/goal-visualizations/mit-1806/u9-elimination.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u9-elimination.png) |
| Products, inverses and transposes | 179 / 163 | The matrix with rows (3, 1), (2, 3) and its transpose both have determinant 7. Multiplying the transpose by a matrix of determinant −1/2 gives determinant −7/2. [DE/EN](../../static/assets/goal-visualizations/mit-1806/u9-product-transpose.png) |
| Leibniz formula | 181 / 165 | The highlighted column orders are 2134 and 4123. Both are odd. Their contributions −2·3·4·5 and −1·3·1·2 are the only nonzero terms, giving −126. [DE](../../static/assets/goal-visualizations/mit-1806/u9-big-formula.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u9-big-formula.png) |
| Cofactor expansion | 183 / 167 | Removing row two and column three from the displayed 3 × 3 matrix leaves rows (2, 1) and (4, 0). The minor is −4 and the odd position makes C₂₃ = 4. [DE](../../static/assets/goal-visualizations/mit-1806/u9-cofactors.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u9-cofactors.png) |
| Inverse via cofactors | 185 / 169 | The highlighted 3 moves from (1, 3) to (3, 1). The transposed cofactor rows are (−1, −2, 4), (−3, 1, −2), (3, −1, −5). Multiplication by −1/7 yields the inverse shown in both alternatives. [DE](../../static/assets/goal-visualizations/mit-1806/u9-inverse-formula.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u9-inverse-formula.png) |
| Cramer’s rule | 187 / 171 | The columns (5, 3) and (2, 3) give determinant 9. Replacing column two by (9, 9) gives 45 − 27 = 18, hence x₂ = 2. [DE/EN](../../static/assets/goal-visualizations/mit-1806/u9-cramer.png) |
| Oriented determinant and area | 189 / 173 | The edges (5, 1) and (1, 2) enclose area 9. The diagonal from (5, 1) to (1, 2) divides it into two triangles each labeled 9/2. The four plotted vertices agree with both localized alternatives. [DE](../../static/assets/goal-visualizations/mit-1806/parallelogram-area.de.svg) / [EN](../../static/assets/goal-visualizations/mit-1806/parallelogram-area.svg) |

All sixteen placements use 14 distinct source assets. The fourteen raster placements matched their source pixels. The two area figures render as vectors. The printed diagram on each page contains all four vertex coordinates and both equal-area labels. Each PDF figure tag carries the exact localized catalog alternative and points to the physical page where the figure appears.

The eight current native profile summaries are bound in each book model by goal, review-input and profile fingerprints. Both printed books identify the same eight goals and show their current localized lessons. On each goal’s physical pages the audit matched its substantive goal fingerprint plus prose from its opening and closing instructional paragraphs. The sixteen bilingual transfer cases and their expected performances belong to the referenced profile source. Its SHA-256 is `aaab76a1546e334f42f544a0645a250b654844abd048c881894e16714cc61c6d`. [Native U9 profiles](u9.jsonl)

| Assessment | Printed pages DE / EN | Published task and destination check |
|---|---:|---|
| Determinant properties | 191–193 / 175–176 | The paper uses multilinearity of rows, elimination with an exchange, determinant products and signed permutations. The parameterized matrix, row instructions and case reasoning were inspected on the actual PDF pages. Each printed edition contains 4 numbered parts, a pass mark of 17/20 and active links to all 4 covered goals. |
| Cofactors, inverses, Cramer and volume | 194–195 / 177–178 | The paper requires signed cofactor expansions, the transposed-cofactor identity, and the geometric interpretation of area and volume. Part 3 requires the two coordinates to be calculated by column replacement. The printed wording explicitly permits the inverse cofactor formula for the justification. Both clauses were found on the physical page in each language. Each printed edition contains 4 numbered parts, a pass mark of 17/20 and active links to all 4 covered goals. |

Each book model contains the complete localized task from the served catalog. The assessment references on the physical pages resolve to the correct goal IDs, and the criteria in each source rubric add to its published maximum.

## Change from the preceding edition

The immediately preceding U8 publication builds used `2fd565cbc74bc14e499493251e9df778ae920ad6`. Both books already contained the U9 figures and goal pages. The preliminary U9 export at `0c66aa00ff5d25c6b10e0e5f7d9c18a02b6bc709` preceded the clarification of the Cramer question. The PDFs identified here contain the clarified calculation and justification instructions. The eight new U9 profile summaries and six expanded bilingual alternatives now attach to those same goals. The revised lessons and assessment wording were checked against this U9 edition.

| Edition | Native book-model digest | SHA-256 of PDF inspected |
|---|---|---|
| DE | `sha256:305c6adc1bf7e55842c9b58149145aaf51e93dae13b9dee1777dad41e4748789` | `sha256:f2e38ca9297f0199f36886a03297465b3faa5c1fa530286e019db4fa7b82e9a5` |
| EN | `sha256:5eac30407e60ca33112a1261c58e12a3429468f0d13a4ef137238845fb323175` | `sha256:748523eaf342f7a1b0bdbe559333558bd887170aa7db81b8d7bd356dd2908c4b` |

In the earlier print edition, the same ten U9 goal and assessment IDs appear in both books. The following comparison uses the native book models and checks the physical links in the new PDFs.

| Edition | Updated lesson texts | Expanded alternatives | New profile summaries | Updated assessment texts | Previous / current covered-goal links per paper |
|---|---:|---:|---:|---:|---|
| DE | 8 | 6 | 8 | 2 | 4 / 4 on each paper |
| EN | 8 | 6 | 8 | 2 | 4 / 4 on each paper |

The German book’s covered-goal headings appear on pp. 192 and 195. Each heading appears together with at least the first destination.

The English book’s covered-goal headings appear on pp. 176 and 178. Each heading appears together with at least the first destination.

## Page break in the first German closing task

On German page 191, item 1 breaks inside the question about the rows r₁, r₂ + tw and r₃. The row list ends with a comma on page 191. Page 192 supplies r₃ and completes the question. The formulas and all four numbered items can be followed across the pages. The parameter matrix M and the Leibniz-formula matrix N are fully visible on page 192, together with the four working covered-goal links. Page 193 carries the final direct-prerequisite link and the successor status. The English version fits on pp. 175–176.

At 72 dpi the 842-point German pages had uninterrupted blank bands of 540 points (64.1% of page height) on page 191 and 710 points (84.3%) on page 193 between the last body ink and the footer rule. Page 192 has a 10-point gap (1.2%). These are vertical distances measured from the actual rasterized PDF, across the printed width and excluding the margins. The earlier U8 publication already had a 540-point gap on page 191 and a 731-point gap on page 193. The first page therefore keeps a reader from seeing the question in one place despite space below it. The complete task text, formulas, evidence links and 17/20 threshold are present.
