# U12 split · Goal image of `0f09b12e`

Two independent readings of the new goal image, each stored verbatim between the rules below: the first reading of the first drawing, then the correction reading of the drawing that took its three suggestions.

---

# Independent visual reading of the Gram-sum image · Goal `0f09b12e`

## What was read

On 18 December 2026, Codex (GPT-6.2 Astra), independent of the building session, read both goal SVGs, their supplied browser renderings, and the example and `goal-visualization` entry in the course catalog. The two `ellipse-axes` SVGs supplied the style comparison. The SHA-256 values below were computed with `sha256sum`. The browser renderings were available as message attachments, without local PNG files to hash.

| File | SHA-256 |
|---|---|
| `gram-sum-positive-definite.svg` | `4f886ca3240e4ca909437060aaad233c70b6e34f1d65acf6e0866eeb71a1ed8c` |
| `gram-sum-positive-definite.de.svg` | `1c8ee9f6410016e4bff61af861b9d33ff30ea3e591e779f46262802f86b154d4` |
| `ellipse-axes.svg` | `1418097b514a67c2f216f71a2f5afad2e0c739db2725774e5cfea1928f4fc14e` |
| `ellipse-axes.de.svg` | `9f922ef99265c80890675c88218022e27320660eb2f55281b168f5ca4d43dd27` |
| `US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `ede61b6e030705e4429379d4317f6ff6cec4aad8e07da50d3a23ac2dba889280` |

## Mathematical findings · `0f09b12e` · certain

Write \(u=x_1+4x_2\) and \(v=5x_1+3x_2\). The rows of \(C\) give \(C\mathbf x=(u,u,2u)^{\mathrm T}\), and \(Y\mathbf x=v\). The squared lengths therefore sum to \(q(\mathbf x)=6u^2+v^2\), exactly the expression in the heading.

| Drawn feature | Independent check |
|---|---|
| Axes and scale | The SVG maps \((x_1,x_2)\) to pixels \((500+60x_1,380-60x_2)\). Each grid interval is one unit in either direction. The horizontal labels \(-6,0,6\) and vertical labels \(4,-4\) agree with this map. |
| Teal dashed line | Its endpoints convert to \((-7,1.75)\) and \((7,-1.75)\). Its slope is \(-1/4\), its direction is \((4,-1)\), and \(u=0\) along it. |
| Rust dashed line | Its endpoints convert to \((-2.4,4)\) and \((2.4,-4)\). Its slope is \(-5/3\), its direction is \((3,-5)\), and \(v=0\) along it. |
| Marked point | Pixel \((740,440)\) gives \((4,-1)\). Here \(u=0\) and \(v=20-3=17\), so \(q=289\). The marker belongs on both the teal line and the ellipse. |
| Ellipse | At polygon pixels \((748.33,486.71)\), \((701.40,395.40)\), and \((536.49,295.07)\), I obtain \(q=288.99834,\ 289.00024,\ 288.99517\). Across all 240 distinct vertices, \(q\) ranges from \(288.96909\) to \(289.02868\), consistent with pixel coordinates rounded to hundredths. In coordinates \((\sqrt6u,v)\), successive vertices turn in one direction through a total of \(360^\circ\). The last listed vertex repeats the first. Both editions draw the same full, closed contour. |

The two zero lines have distinct directions and meet only at the origin. At every other point at least one square is positive. This proves that \(C^{\mathrm T}C+Y^{\mathrm T}Y\) is positive definite. The picture conveys that argument on its own. In particular, the marked point shows why lying on one zero line still allows a positive value of the sum.

## Language and readability · `0f09b12e` · certain

The German and English editions give the same equations, line assignments and conclusion. Each catalog URL selects the correct edition. Each catalog title matches its SVG `<title>` exactly, and each catalog alt text matches its SVG `<desc>` exactly. Both descriptions correctly identify the matrix rows, the zero lines, their intersection and the value at the marked point.

At the supplied 960 × 685 size, every label is legible and inside the frame. The teal and rust labels match their respective dashed lines. The origin callout crosses the ellipse, but its thin stroke remains distinguishable from the contour and leads clearly to the origin. The white background, DejaVu Sans typography, grid and three principal colours agree with the comparison images.

## Minor clarity suggestions

| Goal | Observation | Suggested wording or change | Confidence |
|---|---|---|---|
| `0f09b12e` · both editions | The visible labels introduce \(C\) and \(Y\) through their zero lines. Their rows are supplied in the accessible descriptions, and a sighted reader must infer which squared norm equals which expression in the heading. The zero-line argument itself remains readable. | Make the correspondence explicit in the two coloured labels with \(\lVert C\mathbf x\rVert^2=6(x_1+4x_2)^2\) and \(\lVert Y\mathbf x\rVert^2=(5x_1+3x_2)^2\). | certain |
| `0f09b12e` · both editions | The origin callout is correct, though the German word order is awkward. Saying “both” and “simultaneously” together would distinguish the common zero from the many zeros of each term. | German: “Nur im Ursprung sind beide Summanden zugleich null.” English: “Only at the origin are both terms zero at once.” | certain |
| `0f09b12e` · both alt texts and SVG descriptions | When read aloud, “the square of x1 plus 4 x2” and “das Quadrat von x1 plus 4 x2” leave the scope of the square open until the later explanation. | Say “the square of the sum” and “das Quadrat der Summe” for each parenthesized expression. | likely |

## Verdict by edition

- **English · approved.** The equation, geometry and accessible description support the intended argument.
- **German · approved.** The same argument and geometry are preserved. The wording suggestions do not affect the mathematical reading.

Result: confirmed

---

# Correction reading of the Gram-sum image · Goal `0f09b12e`

## What was read

On 18 December 2026, Codex (GPT-6.2 Astra), independent of the building session, read `d-result.md` first, then both revised SVGs, their browser renderings, and the example and `goal-visualization` entry for `0f09b12e` in the course catalog. The SHA-256 values were computed with `sha256sum`.

| File | SHA-256 |
|---|---|
| `d-result.md` | `42c0021ca63f7c3266aa91765c475ec26bf14bbfdec0a82e0b6be2d65285a457` |
| `gram-sum-positive-definite.svg` | `202c1a02e12310a80781b049c462a50f2edb6423837583b4f45c4ea7759deaef` |
| `gram-sum-positive-definite.de.svg` | `c3f5d5a10d10232e7a2ab9baf006da6e6c8a6a364421d41062de11c83708c5e6` |
| `gram-sum-positive-definite-v2.png` | `740d9fc5d86ea7f7b838d0c57b3b12d8c4d53ce78ce3c15b645b6fa6b8a32497` |
| `gram-sum-positive-definite-v2.de.png` | `dbb359fd749f4519d8c9cb9a77c706440aa7d95c1b3db14cd7052f508b862edb` |
| `US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `64ca0005fca99474c3eff8598e6287944d537df1e8ab2cd1eaad2de4e6f0528a` |

## Findings

- **`0f09b12e` · Heading and origin note · certain.** At 960 × 685 pixels, each squared-norm label sits directly below its matching coloured term. In both languages the origin note fits on three lines inside its white box. Its thin leader crosses the ellipse once and points clearly to the origin. No text overlaps another label, obscures a plotted feature, or extends beyond the frame.
- **`0f09b12e` · Mathematical content · certain.** Put \(u=x_1+4x_2\) and \(v=5x_1+3x_2\). The rows of \(C\) give \(C\mathbf{x}=(u,u,2u)^{\mathsf T}\), so the teal term is \(u^2+u^2+4u^2=6u^2\). The rust term is \(v^2\). On the teal line, \(x_1=-4x_2\), hence \(v=-17x_2\). Both terms therefore vanish together only at the origin, exactly as both notes say. At the marked point \((4,-1)\), the terms are \(0\) and \((20-3)^2=289\), placing the point on both the teal line and the ellipse.
- **`0f09b12e` · Drawing · certain for the features recorded in the first reading.** Both revised SVGs have identical axes, ticks, dashed lines, ellipse vertices and point markers. I recovered the same scale of 60 pixels per unit, line slopes of \(-1/4\) and \(-5/3\), and marker positions recorded in the first reading. Across all 240 distinct ellipse vertices, I recalculated values from \(288.96909\) to \(289.02868\), matching the earlier range at the recorded precision. The SVG paths are untracked and absent from both `HEAD` and `origin/main`, so the historical comparison rests on the first reading’s measurements. A direct source diff was unavailable.
- **`0f09b12e` · Accessible descriptions · certain.** The catalog’s `altTextEn` equals the English `<desc>` character for character, and `altText` equals the German `<desc>` character for character. Both identify the whole sum inside each square, assign the colours and squared lengths correctly, and describe the zero lines, their intersection, the marked point and the origin note. The two editions convey the same argument.

## Minor wording suggestion

**`0f09b12e` · Both descriptions · certain.** The opening sentence already identifies level 289. Repeating that value later, as “its level set at 289” and “ihre Niveaumenge zum Wert 289,” would distinguish the ellipse from the zero level in the same sentence. The current wording is understandable in context.

## Verdict by edition

- **English · approved**
- **German · approved**

Result: confirmed
