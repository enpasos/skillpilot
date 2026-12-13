# U10 figures and assessments in the German and English goal books

Both editions were produced from `22fc612219be723e731d5b5c3d2e2c802f830a2e` with the native publishing registry. Their U10 material fingerprint is `sha256:d43bb9853958f30f2e8cbcc148bd78fc65eadf3159b8fcf2771d8f6c40e6293e`. The German book has 318 physical pages, the English book 295. Each contains 150 published learning goals and assessments. The native publication verifier checked book models, original sources, fonts, publication manifests, outlines and link destinations.

| Learning goal | Figure page DE / EN | Observation from the figure and localized alternative |
|---|---:|---|
| Recognizing eigenvectors | 197 / 180 | The arrows show (1, −3) mapping to (3, −9), (1, −4) mapping to (2, −8), and (0, 1) mapping to (1, −1). The third image falls outside its original line. The first two multipliers are 3 and 2. [DE](../../static/assets/goal-visualizations/mit-1806/eigenvectors.de.svg) / [EN](../../static/assets/goal-visualizations/mit-1806/eigenvectors.svg) |
| Characteristic equation | 199 / 182 | The two rows of A − λI are (6 − λ, 1) and (−12, −1 − λ). The graph crosses the horizontal axis at the roots 2 and 3 of λ² − 5λ + 6. [DE](../../static/assets/goal-visualizations/mit-1806/u10-characteristic-equation.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u10-characteristic-equation.png) |
| Trace and determinant | 201 / 184 | The two eigenvalues 3 and 2 add to the trace 5 and multiply to the determinant 6. Both invariants agree with the displayed matrix. [DE](../../static/assets/goal-visualizations/mit-1806/u10-trace-determinant.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u10-trace-determinant.png) |
| Adding a scalar multiple of the identity | 203 / 186 | The comparison shows the same two lines through (1, −3) and (1, −4) before and after the shift. Adding 2I changes the respective factors 3 and 2 to 5 and 4. [DE](../../static/assets/goal-visualizations/mit-1806/u10-shift.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u10-shift.png) |
| Missing eigenvectors | 205 / 188 | Both matrices have repeated eigenvalue 2. For the rows (5, −9) and (1, −1), the nullspace of A − 2I is the line through (3, 1). For 2I, the eigenspace is the entire plane. [DE](../../static/assets/goal-visualizations/mit-1806/u10-missing-eigenvectors.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u10-missing-eigenvectors.png) |
| Diagonalization | 207 / 190 | The ordered columns (1, −3), (1, −4) correspond to 3, 2. Multiplying by the inverse eigenvector matrix with rows (4, 1) and (−3, −1) gives A with rows (6, 1) and (−12, −1). [DE](../../static/assets/goal-visualizations/mit-1806/u10-diagonalization.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u10-diagonalization.png) |
| Powers of a matrix | 209 / 192 | The upper-right entry of A³ uses the first row (1, 1), diagonal entries 27 and 8, and last column (1, −1)ᵀ. The result is 19. [DE](../../static/assets/goal-visualizations/mit-1806/u10-powers.de.png) / [EN](../../static/assets/goal-visualizations/mit-1806/u10-powers.png) |
| Difference equations | 211 / 194 | The two table rows show 1, 5, 25, 125, 625 and 1, 3, 9, 27, 81. Taking half the difference column by column gives 0, 1, 8, 49, 272. [DE/EN](../../static/assets/goal-visualizations/mit-1806/u10-difference-equations.png) |

The sixteen placements use 15 distinct sources. Each of the fourteen embedded raster images matched the original image pixel for pixel. The two eigenvector diagrams remain vector drawings. Their matrix, three coordinate transformations, two eigenvalue labels and localized explanations were found in the physical PDFs. Each printed figure carries its complete authored alternative on the same physical page.

The eight E1/G1 candidate profiles appear in both native book models with the same goal, review-input and profile fingerprints as the committed source. Each physical lesson has the printed goal fingerprint and matched passages from the worked lesson. The [sixteen bilingual transfer cases](u10.jsonl) have source SHA-256 `450fb6ae6a79bb2680e57f8ab91f2d6cbdd9f010b8573b4773576adf296a357c`.

| Assessment | Physical pages DE / EN | Wording and links |
|---|---:|---|
| Eigenvectors, characteristic equation and trace | 213–214 / 196–197 | Learners identify eigenvectors and the zero eigenvalue from a column relation, solve the parameter-dependent characteristic equation, reconstruct eigenvalues from invariants and construct two examples of matrix sums with different spectra. Both papers show 4 numbered parts, the 17/20 pass mark and all 4 covered-goal links. |
| Eigenbases, powers and difference equations | 215–216 / 198–199 | Learners distinguish two obstructions to a real eigenbasis, build an alternative eigenvector matrix, derive a power formula and its boundary limit, and use the eigenmodes of a two-term recursion to obtain y₁₀ and the growth factor. Both papers show 4 numbered parts, the 17/20 pass mark and all 4 covered-goal links. |

On all four sets of assessment pages, each individual covered-goal link resolved to its named physical destination. The covered-goal heading appears together with its first link. The book models contain the exact published localized questions. Each rubric adds to the published total.

## Change from the U9 publication

The earlier printed books used `ae8ea65a5b04893cd87cf414406063b00bf4e9e4`. The same eight U10 lessons and two closing tasks appear in both editions. The table compares the committed native models.

| Edition | Updated lessons | Updated alternatives | Added profile summaries | Updated assessment texts | Inspected PDF SHA-256 | Native model digest |
|---|---:|---:|---:|---:|---|---|
| DE | 8 | 3 | 8 | 2 | `sha256:c93fb3911fb3665dce5e3e787182abff4ac24fb3f54a8efb7e118110e8fbecc7` | `sha256:1e123a74fe15e704ba104bfd9fea913adb7c943f471ac811cca68db02ed13179` |
| EN | 8 | 3 | 8 | 2 | `sha256:eb07bd5bf360ac14c0c071c1b0f6fcb5a544854a6fa432b5b4e6d0379fd064e9` | `sha256:e9c120a1e448f1c038f50a54b36de50bdb39baf973139b17695d5ffc20007a65` |

## Physical pagination of the assessment questions

In the German first paper, item 4 continues across pp. 213–214 at the comparison with the second pair of matrices. Page 214 completes the question and then lists the four covered goals. In the English first paper, all four questions fit on p. 196. The closing marking instructions continue on p. 197. All four items of the second paper appear on p. 215 (DE) and p. 198 (EN). Their rotation matrices, parameter matrices, powers, and difference equations are legible in the rendered pages. Page 216 in German contains the coverage and prerequisite links. Page 198 in English already contains the four covered-goal links, followed by the prerequisite links on p. 199.

Measured at 72 dpi between the last visible body mark and the footer rule at 810 points, the first German paper leaves lower blank bands of 24 and 491 points. The second leaves 24 and 631 points. The corresponding English measurements are 17 and 584 points, then 38 and 688 points. Each physical page is about 842 points tall. The short continuation pages preserve all task clauses and link destinations.

The full-course content fingerprint of the final catalog is `sha256:902fd3ed053f7569e33d72a2f3fcc13f49d2bfd3880ea04c5cb4875414fd2d61`. Compared with the intermediate export from `72825014266883c3b25d36bf7c84e4112df0fa81`, the native English model changed just four goal pages. The two U7 pages gained reverse references and two U13/U14 consumer pages gained their required prerequisites. The ten U10 goal and assessment page objects are identical. The edition hashes above belong to the final two physical books.
