# U0 · visual inspection of both course editions

On 13 December 2026 a Codex reviewer opened the primary image selected for each of the four U0 goals in German and English. The catalog selects six distinct PNGs for these eight placements. The reviewer compared each image and both descriptions for screen readers with the revised worked examples, eight transfer cases and the self-test. All six images can be kept for their present purpose.

| Goal | Observations on the active figure | Which performance is illustrated |
|---|---|---|
| Ordered coordinates | In both pictures the positive x-axis points right and the positive y-axis up. The teal arrow starts at their intersection and ends at the grid intersection (−2, 3). The dashed orange path first runs two grid intervals left along the horizontal axis, then rises three. The localized annotations read “2 nach links / 3 nach oben” and “2 left / 3 up.” Both alt texts supply the signs, directions and endpoint. | The picture lets the learner read a pair or retrace its two directed steps. Axis order and the three-dimensional zero component in the warehouse transfer must be interpreted using new data. |
| Displacement | The German diagram labels the upper triple (3, −2, 5) “Start” and the lower triple (1, 4, 2) “Ende”; the English diagram uses “Start” and “End.” The colored marks align the same coordinate positions. The bottom equation specifies the subtraction order, including 4−(−2)=6. Both images and alt texts give (−2, 6, −3). | The diagram works one forward three-dimensional difference. The lesson teaches how to recover a missing starting point and the assessment asks the learner to do that with other points. |
| Linear combination | Both editions show the same grid. The first arrow ends at (2, 4) and represents twice (1, 2). The second begins at its tip and increases the second component by one. The final black point and the printed equation both give (2, 5). The original English alt text named only the first endpoint. The revised wording explicitly tells the listener that the first arrow doubles (1, 2), reproducing the operation already explained in German. | This example shows scaling followed by addition. A negative multiplier or an unknown weight in the two transfer questions still requires an independent component calculation. |
| Dot product | The same language-neutral picture pairs corresponding entries. The left box shows 2×3=6, the right box shows (−1)×4=−4 and the bottom merges both into the scalar 6−4=2. The two alt texts identify the inputs, the signed contributions and the scalar result. | The picture models signed products and scalar addition. The transfer to three measurements or to an unknown entry is made in the lesson and the fresh problems. |

No equation in the six pictures discloses a solution to a new transfer case. In the two shared images the numbers, arrows, multiplication and addition remain readable in either course language. The course’s image-deployment regression passed with Node 20.20.2; it checked the course image source directory and the byte-preserving frontend/backend copy mechanism. This was an inspection of the catalog-selected assets and their accessibility text. It provides no observation of a person using a deployed client or assistive device.

## Asset and content binding

All filenames below are relative to the course's [figure directory](../../static/assets/goal-visualizations/mit-1806/). Hashes are SHA-256 of the PNG bytes inspected.

| Goal | Edition | File | SHA-256 |
|---|---|---|---|
| Coordinates | German | u0-coordinates.de.png | `4c975f7549ef368982f9d5742b32014006f036b673b72fdae085689eee123e6c` |
| Coordinates | English | u0-coordinates.png | `83dc5d5d2f76eda2df79c6e1434c33b320a7085e8ffe8aa054139a7861ced122` |
| Displacement | German | u0-displacement.de.png | `75f07b9a74227490024db7c979bc644c241bc0266a845c23fe89602e5a6fb050` |
| Displacement | English | u0-displacement.png | `668d2faf12b74dfe1b2764ad996c1b3bab353904a86b8abc6867e444ea9c8b64` |
| Combination | Both | u0-combinations.png | `f3b6923761290573b98a160662e050ed4b87f345609608b83c3e97b2584a577f` |
| Dot product | Both | u0-dot-product.png | `8b805915af1e4860aeae1866fd141a6f8ec1e2755e41660c6093d55323742fb9` |

For each row below, select the catalog fields `id`, `title`, `titleEn`, `description`, `descriptionEn` and `requires`. Add the complete primary goal-visualization resource link as `visualization`, including both alt texts. Hash the resulting JSON object using UTF-8, sorted object keys, unescaped non-ASCII and no whitespace between tokens.

| Goal ID | Reviewed teaching text and visualization, SHA-256 |
|---|---|
| b8e742fe-ead8-519e-aa79-847b9fae6c71 | `ae68e2b9af0aafd7de45cc741cb98581099a43d0c9f272efb78c6b1b729c8306` |
| 9e3c9b4b-15fc-5f23-a093-99740da70dc2 | `fa0b41a7ecea6b328c35b164949feb728a72786d339b51fed9a7b3def1c1a759` |
| a6c64e79-c903-5d32-ba9e-64d68bcfbbcf | `2519bdd7cd529ac7d9c53619f0a7bd5308a282b01e1132be3e8a74ad0c73e007` |
| 1cec0d1b-48a9-5b39-ad06-698217acab51 | `e94d0ed3417f051e7919e7329e55b4d21fa7d7065b6efe8af7b705e1556fcd0f` |

## Status of the four goals

The course now has current image evidence for each U0 goal. The course also has a pair of independent readings of the revised texts and transfer cases, four v2 understanding profiles, a scope and prerequisite analysis, and four deliberate decisions to practise recall through problems. The formal M7 calculation intersects description, understanding, atomicity, memory and visualization results by goal ID. Its catalog and evidence registries enumerate the canonical Gymnasium subjects. The checked-in generated status contains no row for this standalone US course. An actual native five-gate count for these goals therefore remains unavailable. The course-specific evidence profile is evaluated separately. [U0 evidence](README.md) · [Recall decisions](../recall/README.md) · [Native M7 definition](../../../../../../docs/concept/curriculum-quality-and-human-trial.en.md) · [Native evaluator](../../../../../../app/scripts/generateCurriculumQualityStatus.ts) · [Generated status](../../../../../../docs/qa-ci/status/curriculum-quality-status.json)
