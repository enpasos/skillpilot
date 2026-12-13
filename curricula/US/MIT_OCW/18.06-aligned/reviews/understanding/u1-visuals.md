# U1 · visual inspection of both course editions

On 13 December 2026 reader A opened all eleven primary figures selected by the seven U1 goals, including the four localized SVGs rendered in Chromium. Three goals share a language-neutral PNG across editions. The remaining four have a distinct asset for each language. The fourteen placements and their German and English accessible descriptions were checked against the teaching example.

| Goal | What is visible and conveyed by the two alt texts | Limit of the example |
|---|---|---|
| Row picture | The axes are the unknowns x and y. The solid line intercepts both axes at 3. The dashed line intercepts them at 5 on x and 2.5 on y. Their marked intersection is (1, 2), which satisfies both equations. The line styles, legend and localized caption distinguish the equations independently of color. Both descriptions identify the axes, equations and intersection. | A single point on one line alone cannot certify a solution. The construction of another line through a given point and the intersection of planes belong to the lesson and the tasks. |
| Matrix form | The single equation 4x + 3z = 5 is written as the row [4, 0, 3] times the vertical list x, y, z. The central 0 corresponds to the absent y term. The right-hand side stays 5. Both descriptions name that zero and identify the prescribed order. | The picture shows one row. Reordering unknowns throughout several rows and retaining equation order in the right-hand side require further work. |
| Column picture | Each version shows two equally scaled grids whose axes are b₁ and b₂. On the left the arrows end at (1, 1) and (1, 2). On the right the second arrow begins at (1, 1) and rises four units while moving two units right, ending at (3, 5). Its label is 2c₂. The equations below and both descriptions agree with these endpoints, the weights and the tip-to-tail construction. | Coordinates (3, 5) specify the right-hand side here. The pair (1, 2) gives the weights in this particular solution. Relabeling these axes x and y would change the interpretation. |
| Matrix–vector product | The German and English labels distinguish two complete routes. Reading across the two rows gives 3−1=2 and 2−4=−2. Reading down the columns gives (3, 2)−(1, 4)=(2, −2). The accessible descriptions provide both computations, including the negative weight and second component. | This displayed matrix is square. The m-by-n dimension check must also handle unequal dimensions, where input and output lengths differ. |
| Elimination | Both editions show the same augmented arrays. The operation R₂ ← R₂−2R₁ changes [6, 9 ∣ 33] into [0, 1 ∣ 3] and leaves the first row [3, 4 ∣ 15] in place. The marked entries identify the cancelled 6 and the resulting zero. The arrow label, y=3 and both descriptions agree. | The picture illustrates one elimination with a nonzero pivot. Recovering a zero candidate by exchanging rows or skipping an all-zero active column requires a separate example. |
| Back substitution | The shared picture is read from the bottom. Its three circled values z=3, y=4 and x=1 are connected upward. The intermediate equations are 2z=6, y−3=1 and x+4=5. The accessible descriptions supply the original equations before substitution as well as the results. | The arrows depend on the equations having exactly one remaining unknown at each step. A free variable and an inconsistent row belong to classification. |
| Classification | At t=2 a solid line and a dashed line coincide through the marked intercepts (0, 1) and (1, 0). At t=4 the solid x+y=1 and dashed 2x+2y=4 are distinct parallel lines. The localized captions distinguish infinitely many solutions and none, and both descriptions identify the slope/intercept reason. | The figure gives the row picture for two specific parameter values. It cannot alone justify the column-span argument for all parameter values or the unique case for a different matrix. |

Reader A records a positive course-local visualization (V) decision for each of the seven goals. The observations establish mathematical agreement and equivalent essential information for the fourteen static placements. The deployment regression found all 114 linked course goal images under a deployed directory and verified byte-preserving frontend and backend copies. The reader did not operate an assistive device or observe a learner using a deployed client.

## Assets examined

The names link to the source files used by the [bilingual catalog](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json). SHA-256 covers the complete original bytes, including markup for the SVGs.

| Goal | Edition | Figure | SHA-256 |
|---|---|---|---|
| Row picture | German | [row-picture.de.svg](../../static/assets/goal-visualizations/mit-1806/row-picture.de.svg) | `6d1fdc262e2642ecf358cb4d41cb0b00df3ec503f7a12ef43c2edb66a9b4dda6` |
| Row picture | English | [row-picture.svg](../../static/assets/goal-visualizations/mit-1806/row-picture.svg) | `d78866d167db010886d3c6d45bc64a287d702b12aaadb2ed98d383acac10c180` |
| Matrix form | Both | [u1-matrix-form.png](../../static/assets/goal-visualizations/mit-1806/u1-matrix-form.png) | `81377733cdfca05fefbb3a6528c1acbad5facb9e529363eadfa4fef35609a115` |
| Column picture | German | [column-picture.de.svg](../../static/assets/goal-visualizations/mit-1806/column-picture.de.svg) | `561a3e482d3d0579b1d3460f58f91578e28b6600ca5a866a98379a13455a0c8b` |
| Column picture | English | [column-picture.svg](../../static/assets/goal-visualizations/mit-1806/column-picture.svg) | `80fe2c9d7276995de8954f66a0969bcca24a4f1c8e67ec51e9d0618b67b01429` |
| Matrix–vector product | German | [u1-matrix-vector-product.de.png](../../static/assets/goal-visualizations/mit-1806/u1-matrix-vector-product.de.png) | `4a0afb4038cc54a6b9c3485cebe2866cecf8fc15e20905632d2fc35bb2fc9b92` |
| Matrix–vector product | English | [u1-matrix-vector-product.png](../../static/assets/goal-visualizations/mit-1806/u1-matrix-vector-product.png) | `78f433fed4edbd67f0e0682af71f2c2031558736894c9d6ebe752e69f4e3edc8` |
| Elimination | Both | [u1-elimination.png](../../static/assets/goal-visualizations/mit-1806/u1-elimination.png) | `fa7f551fa5e61cafdd991eb2389fa74b1dfbedfd7417ee108ed36c1cbf1a96c2` |
| Back substitution | Both | [u1-back-substitution.png](../../static/assets/goal-visualizations/mit-1806/u1-back-substitution.png) | `6a5ad1fe2c14ee4e0e191de39e85dcc9810203860a052b0af83adc2f1a21564b` |
| Classification | German | [u1-singular-cases.de.png](../../static/assets/goal-visualizations/mit-1806/u1-singular-cases.de.png) | `fcd584dd02f35fc96363fb6d081be9a2af6d7a3cfc0e5f6610c5ab55d0c418c8` |
| Classification | English | [u1-singular-cases.png](../../static/assets/goal-visualizations/mit-1806/u1-singular-cases.png) | `93c5e0ee76f8d8f58e6605061baf18ddd81fb09c9440eac2d137735ff587bfe0` |

## Teaching and accessibility edition

These hashes use the U0 convention. Select the catalog fields `id`, `title`, `titleEn`, `description`, `descriptionEn` and `requires`, add the complete selected primary resource as `visualization`, and hash the UTF-8 JSON with sorted keys, unescaped non-ASCII and no whitespace between tokens.

| Goal ID | Teaching text and primary figure metadata, SHA-256 |
|---|---|
| 52d2d088-ed2e-5908-9864-e257918a6c49 | `383a50a113b3819040128492c3935d3cf0d0da33e4040eefde50f489a32fe635` |
| 8ad8f803-29f0-5f85-a0c0-6edcfa9d9ba3 | `37f04fa121b9cf0b1b460212e7545775a98b30d96e7ae95e86ebcc6f7833c9c3` |
| 8c747481-401b-5a5d-aaf7-735e7749a2ec | `2a94283dc477ca7423956489daa82f92039d6d91a6c64b09ad040b90c7060a25` |
| 63f47380-7d68-5310-b020-5a8a8f708d13 | `2949fec55c871793e2c4345861eee0f381dbe9c3be5a27690d03e53d81baf486` |
| de79c37e-0a8c-5035-9c66-6e8a74de795c | `ecb7427cc2c3e89433d84993f437cf13c24d86623bec5fb04cd460957d91f3da` |
| 66baaa16-632c-5e19-8132-e56b5fa087bc | `04f524031b7a501ba8b8d4bfbcb2b29733b335a4317e5ad7add9067e16ffed6a` |
| f6667c63-035d-559c-a1d4-d9232a79e8bd | `9389da81c2f78be07929253de28e092c7a51d333b5978a911aed9f938251c194` |
