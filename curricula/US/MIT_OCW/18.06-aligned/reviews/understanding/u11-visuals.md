# U11 figures and assessments in the German and English goal books

Both editions were produced from `b380ef4a18e843f18f488a45c581bacc4996b722` with the native publishing registry. Their U11 material fingerprint is `sha256:b1f1b672e398d8dac7df5d70a07cd69671114471d309cb898967c38ee2c091c0`. The German book has 319 physical pages, the English book 295. Each contains 150 published learning goals and assessments. The native publication verifier checked book models, original sources, fonts, publication manifests, outlines and link destinations.

| Learning goal | Figure page DE / EN | Observation from the figure and localized alternative |
|---|---:|---|
| Exponential signals | 228 / 210 | The positive curve starts at 4 and has initial slope −12. Its tangent meets the time axis at t = 1/3 when extended, while 4 exp(−3t) stays positive. [DE](../../static/assets/goal-visualizations/mit-1806/u11-exponential.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u11-exponential.png) |
| Solving a differential system | 230 / 212 | For the rows (2, 1) and (−12, −5), the directions (1, −3) and (1, −4) have rates −1 and −2. The state starts at (3, −10). Its two decaying modes lead toward the origin. [DE/EN](../../static/assets/goal-visualizations/mit-1806/u11-solve-system.png) |
| Evolution in an eigenbasis | 233 / 215 | The arrows take (3, −10) to the eigenbasis coordinates (2, 1), scale them to (2 exp(−t), exp(−2t)), and return them to the original coordinates. The diagram equates that three-step route with exp(At). [DE/EN](../../static/assets/goal-visualizations/mit-1806/u11-matrix-exponential.png) |
| A second-order equation as a system | 235 / 217 | The system for (y′, y) has matrix rows (8, −15) and (1, 0). The start (7, 1) produces y(t) = 2 exp(5t) − exp(3t). Its value and derivative at zero are 1 and 7. [DE/EN](../../static/assets/goal-visualizations/mit-1806/u11-second-order.png) |
| Column sums and a fixed vector | 237 / 219 | The columns (1/2, 1/2, 0), (1/4, 1/2, 1/4), and (0, 1/3, 2/3) sum to one. The highlighted example fixes the column vector (2, 4, 3). [DE](../../static/assets/goal-visualizations/mit-1806/u11-markov-matrices.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u11-markov-matrices.png) |
| Balancing the two flows | 239 / 221 | With north and south counts of 50 and 30, the displayed transfers are (3/10) · 50 = 15 southward and (1/2) · 30 = 15 northward, preserving the displayed counts. [DE](../../static/assets/goal-visualizations/mit-1806/u11-markov-steady-state.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u11-markov-steady-state.png) |

The twelve placements use 9 distinct sources. All twelve embedded raster placements matched their source pixels. Each printed figure carries its complete authored alternative on the same physical page.

The six E1/G1 candidate profiles appear in both native book models with the same goal, review-input and profile fingerprints as the committed source. Each physical lesson has the printed goal fingerprint and matched passages from the worked lesson. The [twelve bilingual transfer cases](u11.jsonl) have source SHA-256 `11ac69f868ea72d20f9b0c0c9044407bf945dd554e858cafb12b32246fe9e4b0`.

| Assessment | Physical pages DE / EN | Wording and links |
|---|---:|---|
| Differential equations and the matrix exponential | 242–243 / 223–224 | The paper asks for a signed exponential rate, modal solutions for a coupled system, the matrix exponential and a first-order state solution for a second-order equation. Both papers show 4 numbered parts, the 17/20 pass mark and all 4 covered-goal links. |
| Markov matrices and steady states | 244 / 225 | The first part tests the entries and column sums of three proposed matrices, and asks for an eigenvalue bound. The second models expected transfers among 1,200 bicycles, including a reverse problem for a stationary share of four fifths. Both papers show 2 numbered parts, the 10/12 pass mark and all 2 covered-goal links. |

On all four sets of assessment pages, each individual covered-goal link resolved to its named physical destination. The covered-goal heading appears together with its first link. The book models contain the exact published localized questions. Each rubric adds to the published total.

## Change from the U10 publication

The earlier printed books used `22fc612219be723e731d5b5c3d2e2c802f830a2e`. The same six U11 lessons and two closing tasks appear in both editions. The table compares the committed native models.

| Edition | Updated lessons | Updated alternatives | Added profile summaries | Updated assessment texts | Inspected PDF SHA-256 | Native model digest |
|---|---:|---:|---:|---:|---|---|
| DE | 6 | 3 | 6 | 2 | `sha256:f69a7373e90f5400783f70ca20c949970ee410bf4af7acf6221e279ddb929d3d` | `sha256:5192ae590e4f4e1593a40ae661174221efcb8ba58ec0c92329ab7dc2208c5e8c` |
| EN | 6 | 3 | 6 | 2 | `sha256:5db8faa2654ba8e23ec73159c66a2a681442a3a520b55e61a5d19ba79bf663ca` | `sha256:6d65116a4c26ae6c7ae488199451562b7d3b791bf45816458bed49b4c51532f1` |

## Physical pagination and assessment notation

The German differential-equations paper spans pp. 242–243. Item 4 continues across the turn within the instruction to recover both mode weights, before the second-order parameter problem. The English version spans pp. 223–224, where the final clause on the characteristic equation continues on p. 224. The displayed system in item 2 and evolution matrix in item 3 stay complete on the first page in each edition. The four covered-goal links and marking instructions appear on the second. The entire two-part Markov paper fits on German p. 244 and English p. 225, with all three candidate matrices, the additional matrix R, the two transition probabilities, the expected-count question and both covered-goal links visible.

At 72 dpi, the German differential-equations pages leave lower blank bands of 15 and 464 points from the last body ink to the 810-point footer. The English pages leave 25 and 526 points. The German and English Markov pages leave 13 and 78 points. The physical page height is about 842 points. The continuation pages retain the complete questions and mathematical notation.

The full-course content fingerprint of the two publications is `sha256:503e31b0a5598f02c64114131fe1b7d6c63a8826e2c749f0a57116173515c606`.
