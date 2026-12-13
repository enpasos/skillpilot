# U8 figures and closing tasks in the German and English books

The registered German and English Linear Algebra books were built from `2fd565cbc74bc14e499493251e9df778ae920ad6` on 13 December 2026. Each model has 150 goal pages. The German PDF has 318 physical pages and the English PDF 295. The native publication verifier checked both PDFs against their book models, source records, fonts, manifests, outlines and link destinations. The material for this unit is bound to `sha256:5624b04ebca819ca027e2ed8dbddd232c6401e5c13010e8669713ebfc2ca2a68`.

| Learning goal | Printed page DE / EN | Observation from the figure and its localized alternative text |
|---|---:|---|
| Least squares | 158 / 144 | The prediction for (2, 1) is p = (3, 1, 5). The perpendicular error has squared length 14. Trying (4, 2) adds 35 to that squared error, yielding 49. Both alternative texts give the prediction, coordinates and all three squared lengths. [DE](../../static/assets/goal-visualizations/mit-1806/u8-least-squares.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u8-least-squares.png) |
| Fitting a line | 160 / 146 | At times (0, 1, 2, 5), the line b = 1 + t predicts (1, 2, 3, 6). The four signed vertical errors (−2, 1, 2, −1) give squared error 10. Their sum and time-weighted sum vanish. [DE](../../static/assets/goal-visualizations/mit-1806/least-squares-line.de.svg) / [EN](../../static/assets/goal-visualizations/mit-1806/least-squares-line.svg) |
| Orthonormal columns | 162 / 148 | The displayed columns are (1, 2, 2, 4)/5 and (2, −1, 4, −2)/5. Their squared norms are each 25/25, and their mixed product is (2 − 2 + 8 − 8)/25 = 0. Both texts now include the components of both columns. [DE](../../static/assets/goal-visualizations/mit-1806/u8-orthonormal-columns.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u8-orthonormal-columns.png) |
| Projection using orthonormal columns | 164 / 150 | The projection of (5, 0, 5, 0) uses weights 3 and 6, giving p = (3, 0, 6, 0). The arrow from p to b has components (2, 0, −1, 0) and is orthogonal to the two columns. Both alternatives give the residual and its orthogonality. [DE/EN](../../static/assets/goal-visualizations/mit-1806/u8-orthonormal-projection.png) |
| Gram–Schmidt | 166 / 152 | The successive contributions (1, 2, 0, 2) and (2, 0, 1, −1) have dot product zero and lengths 3 and √6. Normalizing them produces the first two unit directions. [DE/EN](../../static/assets/goal-visualizations/mit-1806/u8-gram-schmidt.png) |
| Thin QR | 168 / 154 | Column two of A is (3, 2, 1, 1) = (1, 2, 0, 2) + (2, 0, 1, −1). These contributions are 3q₁ and √6 q₂, matching column two of R. Both alternatives include all four components of the two contributions and their sum. [DE/EN](../../static/assets/goal-visualizations/mit-1806/u8-qr.png) |

The twelve language placements use 9 distinct source assets. For each of the ten raster placements, the pixel values of the embedded PDF image matched its authored source. In each language the line-fit figure is rendered as vectors. Its plotted points, colored residual segments and axis labels were inspected on the printed page. The vector figure tags and their eight substantive text labels were checked against that exact page. All twelve PDF figure tags carry the localized catalog alternative text and reference the page containing the figure.

The six native U8 profile summaries appeared in each model with their source goal, profile and review-input fingerprints. The twelve bilingual transfer cases and worked expectations belong to the referenced profile source. Its SHA-256 is `19db4099ac2bcff668001e86906f67c6fede53530fb5487dc7dcc2bc6b008e34`. The printed exercises use their own data. [Native U8 profiles](u8.jsonl)

| Closing task | Printed pages DE / EN | Assessment displayed in both books |
|---|---:|---|
| Least squares | 170–171 / 156 | The first task asks for the global minimum and equality case for arbitrary coefficients of an inconsistent system, then extends it by a dependent column. The line fit, the two residual conditions, and the first column of the centered orthogonal projector are also printed. The book shows 3 numbered parts and a pass mark of 14/17. |
| Gram–Schmidt and QR | 172–173 / 157 | The second task asks for both signed completions of an orthogonal matrix, the Gram–Schmidt directions and breakdown case, and the thin triangular factor. Part 3 explicitly demands the derivation, a back solve for d = (2, 2, 0, −1), the residual and its orthogonality check. The book shows 3 numbered parts and a pass mark of 12/15. |

Each original book model contains the complete localized task text. Each paper links to its three covered goals at their actual PDF destinations. The source rubrics contain 17 and 15 criteria, adding to 17 and 15 points respectively. These checks cover what the publications show. A learner response and its grading require a separate observation.

| Edition | Book-model digest | SHA-256 of inspected PDF |
|---|---|---|
| DE | `sha256:945edb081ed7909754eb0b4536683effb995aa36af867f3a0c700ee88d3a0923` | `sha256:f53d24a9ed36b23492588306a3f8077c17b803e053d26efbd4e77663930cd1fb` |
| EN | `sha256:a448878af59236554bb0adbd0162d00c5f360a8be00cc4a1e79cdb00bfc2eeff` | `sha256:8072870b6801adc44b61244138513ade727281ee1d97b0775d86fe53767479bd` |

## Comparison with the preceding print edition

The preceding books were rendered from `36626665c5ebecb88e23674a69e8056ef65057d8`. In its German book, the first U8 closing task left “Geprüfte Lernziele” at the foot of page 170 and its three links appeared on the following page. The corrected German book prints the heading and all three links together on page 171. The corrected English book prints the heading and all three links together on page 156.

Both editions retained the exact same 150 localized goal-page model objects and all 36 complete assessment texts, including the goal, profile and review-input fingerprints they carry. In each language, the 114 PDF alternatives match their authored texts and their original logical goals. The before/after comparison checked all named destinations and internal and external links by their source section and destination; edition-specific feedback links were separately validated against each actual book digest.

| Edition | Physical pages before → after | Sheets with changed start or length | Sheets with changed length | Figures on another physical page | Named destinations | Distinct source/destination pairs |
|---|---:|---:|---:|---:|---:|---:|
| DE | 318 → 318 | 0 | 0 | 0 | 173 | 1680 |
| EN | 295 → 295 | 0 | 0 | 0 | 173 | 1680 |

The multiset of text fragments extracted from the physical PDF body matched for each of the 150 goals in each language, including the mathematical glyphs. This comparison ignored continuation headers and edition footers and normalized printed page references, whose destinations were checked separately. It allows a section heading to move between physical pages belonging to the same goal.
The German PDF has 2,053 internal link annotations and 865 URI annotations in each edition. The English PDF has 2,013 internal link annotations and 842 URI annotations in each edition.
