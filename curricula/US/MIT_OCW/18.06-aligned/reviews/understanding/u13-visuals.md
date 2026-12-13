# U13 figures and assessments in the German and English goal books

Both editions were produced from `9c8b400dfe1a55b3bff0dba53706a27b59de52cf` with the native publishing registry. Their U13 material fingerprint is `sha256:4dec451b79e8ccfeee1a2d5ad6e29db23c2045e7e6808f50916b1aab142167fd`. The German book has 320 physical pages, the English book 300. Each contains 150 published learning goals and assessments. The native publication verifier checked book models, original sources, fonts, publication manifests, outlines and link destinations.

| Learning goal | Figure page DE / EN | Observation from the figure and localized alternative |
|---|---:|---|
| Similarity as a change of coordinates | 261 / 245 | The two routes take (3,1) to (55,−40). Mapping the 5-eigenvector by M⁻¹ gives (11,−8), and multiplication by B sends it to five times itself. The alternates reproduce all three displayed matrices. [DE](../../static/assets/goal-visualizations/mit-1806/u13-similar-matrices.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u13-similar-matrices.png) |
| Ordering a Jordan chain | 264 / 247 | The arrow N sends x₂=(1,1) to x₁=(−12,−3) and x₁ to zero. Consequently A x₂=x₁+5x₂. In the ordered basis (x₁,x₂) the highlighted 1 belongs in the second column. [DE](../../static/assets/goal-visualizations/mit-1806/u13-jordan-form.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u13-jordan-form.png) |
| The image of the unit circle | 267 / 250 | The orthogonal right directions (−7,−4) and (4,−7) map after normalization to the principal axes along (1,8) and (8,−1). Their half-lengths are 9 and 4. The left/right scale ratio 10:1 is printed. [DE](../../static/assets/goal-visualizations/mit-1806/svd-circle-ellipse.de.svg) / [EN](../../static/assets/goal-visualizations/mit-1806/svd-circle-ellipse.svg) |
| The four fundamental subspaces | 270 / 253 | For the rank-one map, the first column of U spans the range and the second spans the left nullspace. The last two rows of Vᵀ give orthonormal kernel vectors. The only positive singular value is 7√17, and the final two right directions map to zero. [DE](../../static/assets/goal-visualizations/mit-1806/u13-svd-four-subspaces.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u13-svd-four-subspaces.png) |

The eight placements use 8 distinct sources. Six embedded raster placements matched their source pixels. The two vector placements were checked against the visible coordinate-scale labels and the four singular-vector coordinates. Each printed figure carries its complete authored alternative on the same physical page.

The four E1/G1 candidate profiles appear in both native book models with the same goal, review-input and profile fingerprints as the committed source. Each physical lesson has the printed goal fingerprint and matched passages from the worked lesson. The [eight bilingual transfer cases](u13.jsonl) have source SHA-256 `a5cc7480a299f5ec722d8a205f9a66e6563408846f3dd81c8c0715638c202e5a`.

| Assessment | Physical pages DE / EN | Wording and links |
|---|---:|---|
| Similarity and Jordan form | 273–274 / 256 | The paper requires a checked coordinate change, independent similarity decisions, a Jordan chain and a matrix with a prescribed block. Both language editions of this paper show 2 numbered parts, the 12/15 pass mark and all 2 covered-goal links. |
| Singular value decomposition | 275 / 257 | The paper separates the input directions of maximal stretch from the ellipse axes and requires full orthonormal completions, four space bases and a new matrix with prescribed singular values and left nullspace. Both language editions of this paper show 2 numbered parts, the 12/15 pass mark and all 2 covered-goal links. |

On all four sets of assessment pages, each individual covered-goal link resolved to its named physical destination. The covered-goal heading appears together with its first link. The book models contain the exact published localized questions. Each rubric adds to the published total.

## Comparison of both physical editions before and after the renderer correction

The first U13 print used the same catalog and profiles at `25e58313c4ef62c8b9ceca1f5bf87ee0fba58520`. Its German PDF had 322 pages (SHA-256 `c707604df9a8c52b5f9dabc875b46a48fe8890fba463c71454802770cf5f0962`), its English PDF 301 pages (`31724ec0da98bed3356db2a92baa01eaa05ee8f399e8a364059d8e2237184f7b`). In the original English similarity paper, p. 256 carried both tasks, both covered-goal links and the prerequisite. Its continuation p. 257 contained only “Directly required by / None” between the running title and footer, leaving 731 pt of white body space. The German continuation on p. 276 also contained both actual covered goals and the prerequisite, above the empty successor heading.

The corrected renderer omits this empty reverse-prerequisite section on assessments. All 36 assessments in each book had zero such relations. We checked the headings in both PDFs before and after for all 150 goal IDs. Each of the 114 understanding goals still publishes its reverse-prerequisite section. The complete native book model in each language, including assessment wording, maximum scores and pass marks, ordered goal records, relations and 114 localized picture alternatives, is identical between renders. The full scoring rubrics are byte-identical in the source catalog. Every named PDF link reached its declared physical destination. The same 2,633 German and 2,593 English internal and external link annotations other than repeated feedback footers occur with the same origin and target. Both sets of 172 outline entries reach the same named items. Every physical goal sheet still carries its feedback link with the correct goal ID.

| Edition | Goal whose page count changed | Original pages | Final pages |
|---|---|---:|---:|
| DE | U3 elimination as LU, `fe8293ee-9cc5-59d9-af13-26694e631bc8` | 56–57 | 56 |
| DE | U4 solvability and nullspace, `2a4b09b6-81a9-5554-9792-8f1c8b63d986` | 73–74 | 72 |
| EN | U13 similarity and Jordan form, `273e31a9-c8e3-529c-b9c7-52e720e8de22` | 256–257 | 256 |

Inspection of the old and new German U3 and U4 paper images shows that each removed page contained only the empty reverse-prerequisite section. Both new pages display the full questions, pass marks, covered goals and direct prerequisites. By goal ID, 32 German goal starts retain their page number, eight move one page earlier and 110 move two pages earlier. In English 131 retain their page number and 19 move one page earlier. The final German U13 similarity continuation is p. 274 and still carries the genuine coverage and prerequisite links. The subsequent SVD paper begins on p. 275 in German and p. 257 in English, with its construction and both links complete.

For all understanding goals, an additional 72-dpi before/after comparison masked clickable rectangles and cropped the footer, where destination and physical page numbers may change. The teaching bodies matched pixel for pixel on all 222 English sheets and 231 of 233 German sheets. On the second German U6 left-nullspace sheet the genuine successor heading and link move upward by about 5 pt as an earlier destination changes from three digits to two. The other difference is confined to four adjacent pixels at a list marker on the first U13 four-subspace sheet. Enlarged comparisons show the same readable text and mathematics in both cases. Historical page numbers identify their original edition.

## Change from the Part II publication

The earlier printed books used `8a92e9354e8535f2fe6e9e3495ef63d32c62c009`. The same four U13 lessons and two closing tasks appear in both editions. The table compares the committed native models.

| Edition | Updated lessons | Updated alternatives | Added profile summaries | Updated assessment texts | Inspected PDF SHA-256 | Native model digest |
|---|---:|---:|---:|---:|---|---|
| DE | 4 | 0 | 4 | 2 | `sha256:7915e1b5df9fe3f4fb06f00a4bd78a195ef11cb4b4fce7fd1ab36ccb87a26b42` | `sha256:2448e3aefb2cc2764a61cc668be64a5136e242a2bc0c9681986cb6ec085c54f3` |
| EN | 4 | 0 | 4 | 2 | `sha256:d6205283848d56d14cf978f3508d8541075b8ba16bf4c0dc41c850e7a85dcdbf` | `sha256:e0ba0ddd992ca7c1c74814562344c8a7bfccdfcb90e014a7fb651f5cfc9d3482` |
