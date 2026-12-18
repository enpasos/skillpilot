# Independent reading of the Linear Algebra cards and recall decisions

## What was read

18 December 2026. Reader: **Codex (GPT-6.2 Astra), independent of the building session**. I read the recall README first, compared the working files with `git show origin/main:<path>` at `f556fffc82fe318c2a2a181035d98cc8689c646c`, and checked the three named cards and all 18 decisions against the German and English goals, card texts, assessment items and scoring criteria. The SHA-256 values below were computed with `sha256sum` on the working files. Paths are relative to `curricula/US/MIT_OCW/18.06-aligned/`.

| File | SHA-256 |
|---|---|
| `reviews/recall/README.md` | `4f9e41bba2c5df4c0b4b08b1498cd3312c108932df48971c5823b0edc9c1733e` |
| `reviews/recall/decisions.json` | `1869ae2b176afc3b2c4093fb64cfa478d89e2b7c4378a8d1ba80d94b2cf6e82f` |
| `reviews/recall/check.py` (binding definition, read only) | `5f7f0c775bb3a253e32d3b90215a40f3775f4cd29fd2f67cf87d4cae34931abe` |
| `README.md` | `b3d6ebdf4ada214f53dae3819ae8a5de08a6b1453ec5b3d8c78d5897fd99514b` |
| `json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `ed733e3261003d5b8f49e29fdc9c4893fdb988cfd2efc5dc2674fe00102d9f7d` |
| `json/us_skillpilot_linear_algebra_part1_deck.de.json` | `62e7fd0a35e23e4b178bc105944c781246ded76bb9a0014250b4f24081e6a4ed` |
| `json/us_skillpilot_linear_algebra_part1_deck.en.json` | `690bb7ca9f68fd3cf76565ef113e233e77eb7669a8e7be39a4300d72029723c8` |
| `json/us_skillpilot_linear_algebra_part2_deck.de.json` | `d27057751858412216b6201c550a1e1ff4f177c47fffb6cf651e0046b9df2d76` |
| `json/us_skillpilot_linear_algebra_part2_deck.en.json` | `f2b5875ed6b01231a880f32a68cbbe3331097f9749d5d841561601172cd53f5b` |
| `json/us_skillpilot_linear_algebra_part3_deck.de.json` | `f8ad9fcde73bff583cf46054b2a2538b4f89bf7cda8723476c8deaabad62a8e5` |
| `json/us_skillpilot_linear_algebra_part3_deck.en.json` | `df91a7b3a658d8c64159f8c942347314024a98b1820100f5e6742c482603a81d` |

**All three card origins and all 18 choices of retrieval method are sound.** I reproduced all 18 `sourceSha256` bindings. Each `cardIds` list agrees with the origins in both deck editions, and each named `assessmentId` includes the goal in `coveredGoalIds` and examines it in an actual item. Compared with `origin/main`, 16 existing decisions received new source bindings, one decision was added, and `28654f60` changed its reason only. The remaining errors concern what one card teaches, what two reasons claim, and what the documentation tells the reader.

## Verdicts

| Card or goal | Verdict | Short reason |
|---|---|---|
| Card `46fc8226` | Sound | Both editions give the \(n\) eigenvalues with root multiplicity and ask for their sum and product. Prerequisite `cfbf5cb9` already works a double root. The card requires no complex arithmetic. |
| Card `65d8bb41` | Sound | Both editions connect \(x^{\mathrm T}A^{\mathrm T}Ax=\lVert Ax\rVert^2\) to column independence. Part II goal `00a19968` supplies the kernel identity, `567c2eec` introduces positive definiteness, and the new origin `0f09b12e` brings them together. |
| Card `dcb4ddbc` | Correct origin, correction needed | The four tests belong to `567c2eec` and agree in both languages. The description of the square coefficients mishandles a missing second pivot. |
| `03fb084e` | Keep problem retrieval | Earlier cards recall multipliers and the product-column rule. Item 1 of `fe8293ee` requires the learner to build the elimination matrices, check a row of \(E_{21}A\), order the operations and undo one. |
| `57b00a02` | Keep card | The reverse-order rule and identity check are useful recall. Item 2 of `fe8293ee` also works backwards to \(C^{-1}=(BC)^{-1}B\). |
| `825f9aad` | Keep card | The card locates multipliers and pivots. Item 3 of `fe8293ee` requires both factorizations and a fresh solve. Forward substitution gives \(c=(-3,-1,3)\), then back substitution gives \(x=(2,-1,1)\). |
| `d9919c53` | Keep card | The counting convention is explicit. Item 4 of `fe8293ee` gives about \(72{,}000{,}000\) operations for the matrix and \(360{,}000\) per right-hand side, so about 200 right-hand sides cost one factorization. |
| `68515080` | Keep both cards | Item 1 of `5e762d18` distinguishes the base point from kernel directions. In its line case the free third column must lie outside the span of \((2,-1,3)\) to keep the kernel one-dimensional. |
| `0203cfa6` | Keep both cards | Item 2 of `5e762d18` uses kernel preservation and the two-step solve. The zero row imposes \(-b_1+4b_2+2b_3=0\). The added block-row problem uses the same kernel argument. |
| `dac07628` | Keep card | Item 3 of `5e762d18` asks for universal proofs and checked counterexamples. Without either verified counterexample in (b) or (e), the maximum is \(20-(2.25-0.75)-(2.5-0.75)=16.75\), below 17. |
| `d02a25f0` | Keep card | Item 2 of `929ac461` gives \(b=5/2+t/2\). Its residual \((-1,1,1/2,-1/2)\) is orthogonal to both columns. At \(t=6\), only \(b_5=11/2\) preserves the line. |
| `28654f60` | Keep card, correct reason | Item 3 of `e4864811` gives the missing eigenvalue \(2\) and determinant \(6\). Its reverse problem gives \(b=-1\) and the other eigenvalue \(-2\). The rubric accepts a general proof of the trace identity by more than one route. |
| `567c2eec` | Keep card, qualify pivot wording | Item 1 of `77427ccb` gives square weights \(1,6,c-1/6\). At \(c=1/6\) the last weight vanishes. The separate form \(x^2+8xy+6y^2\) takes the value \(-10\) at \((-4,1)\). |
| `0f09b12e` | Keep one card, correct reason | Item 2 of `77427ccb` exercises the parameter, shift, common kernel and inverse. The card already supplies the general argument for the first of these applications. |
| `3a806116` | Keep card | Item 3 of `77427ccb` gives half-length \(1/2\) along \((5,-1)\) and \(1/\sqrt{30}\) along \((1,5)\). It also asks for an endpoint check, a changed level, a matrix built from prescribed axes and the circle case. |
| `dc750adf` | Keep card | The new prerequisite supplies the Gram-matrix argument. Item 1 of `639d7398` gives singular values \(11,6\) and requires compatible left and right vectors. The card explains why \(u_i=Av_i/\sigma_i\) preserves their pairing. |
| `f462f7d5` | Keep card and new task | `1976e0ca` is the closing task of `d04f4760`. In its nonorthogonal example the best transmitted pair has squared error \(36\), while refitting in the same plane gives \(18\). The best single piece has error \(225+36+120=381\). |
| `ba4e43fb` | Keep both cards | `3781448c` now concentrates on one-sided inverses and the pseudoinverse. Its rank-one problem gives prediction \((4,4,-7)\), residual \((1,-1,0)\), and asks for every fit and the unique minimum-norm one. The reason makes no residual claim about compression. |
| `70d01dae` | Keep both cards | Item 1 of `ceabf136` requires a checked triangular witness and a family attaining every \(9\leq\lvert\lambda\rvert\leq25\). The shifted symmetric example admits \(U=V\) exactly for \(\mu\geq20\). |
| `d2e4d5bd` | Keep both cards | Item 2 of `ceabf136` has eigenvalues \(-2\pm i\). Continuous decay requires \(c>0\), discrete decay requires \(\lvert c\rvert<1/\sqrt5\), and the Fourier modes of the Markov matrix give the uniform limit. |
| `ae0c2615` | Keep both cards | Item 3 of `ceabf136` requires actual matched bases. The rectangular reverse action sends \((4,-8,3)\) to \((-2,-8)\), predicting \((4,-8,0)\) with perpendicular residual \((0,0,3)\). |

## Findings

1. **`dcb4ddbc` / `567c2eec` — a zero square coefficient is called a pivot. Certain.** In both languages the displayed identity holds for every \(a\ne0\). But at \(a=1,\ b=c=0\), it reads \(x^2+0y^2\). The matrix \(\operatorname{diag}(1,0)\) has exactly one pivot under the goal’s own definition. The goal even uses this matrix to explain that the second pivot is missing. This wording predates the split and is carried into the revised ledger reason. Keep the identity and the four tests. In both card backs, both goal texts and the reason, identify the second weight \((ac-b^2)/a\) as a pivot when it is nonzero, and say that a zero weight means the second pivot is missing.

2. **`0f09b12e` / `77427ccb` — the reason understates what the card supplies. Certain.** “The card supplies none of these arguments” conflicts with the card’s proof of the full-column-rank criterion. That is precisely the argument the learner must apply to \(B_k\). What remains for the learner is to find the exceptional value \(k=6\), exhibit the kernel direction \((5,-2)\), and work out the consequences. Replace the last sentence with “The card supplies the rank criterion. The learner must apply it to the given columns and justify the shift, the common-kernel test and the inverse bound.”

   **One card is enough for this goal.** At \(k=6\), the added row \(C=(2,7)\) gives \(C(5,-2)=-4\), so the two Gram terms have no common nonzero null vector. Without a concrete justification of that fact, the rubric permits at most \(20-3.5+0.25=16.75\), below the pass mark of 17. The inverse receives a separate retrieval prompt: reciprocal eigenvalues give \(M^{-1}-cI\) positive definite exactly for \(c<1/9\). That item is worth 0.25, so the learner’s answer provides evidence of inverse reasoning whenever it is completed. This combination gives the sum and inverse genuine problem retrieval without adding a second card.

3. **`28654f60` / `e4864811` — the reason specifies a proof method more narrowly than the task. Certain.** Item 3 asks why the trace identity holds for every \(3\times3\) matrix. Both rubrics give comparison of the quadratic coefficient as an example of a valid proof. Replace “calls for … the coefficient argument” with “asks for a general proof of the trace identity, worked in the solution by comparing coefficients.” The card itself handles the course sequence correctly. The Part II goal mentions nonreal roots, while `136d1ba1` in Part III teaches how to calculate with them.

4. **`fe8293ee` / `825f9aad` — the published pass mark disagrees with the revised rubric. Certain.** The German and English task descriptions and the course README still say **13 of 16**, the `origin/main` threshold. The current scoring rows sum to **20**, and `passingPoints` is **17**. Update the three descriptions to **17 of 20**. The ledger accurately says the task *asks* for a solve with \(L\) and \(U\). Passing alone has a narrower evidential meaning: the two caps for fresh elimination still allow \(20-1.5-2+0.25+0.25=17\).

5. **`0f09b12e` — the recall README gives the previous inventory. Certain.** The current catalog and ledger contain **115** understanding goals, **106** with spaced recall and **9** with problem retrieval. The README still gives 114, 105 and 9. Update the first two counts. The deck totals remain correct in each language: \(49+31+37=117\) distinct cards. Moving `65d8bb41` added a goal with recall while preserving the number of cards.

### Small wording suggestions

- **`65d8bb41` / `0f09b12e` — likely clearer in English.** Replace “only semidefinite” with “positive semidefinite and singular.” This makes the sign and the consequence of dependent columns as explicit as the German answer and the displayed squared norm.
- **`c9664d77` / `d02a25f0` — likely clearer in both languages.** The card asks which equations give “the best line.” The revised goal explicitly treats identical observation times, when only the fitted height is unique. Adding “when at least two observation times differ” would make the singular wording precise.
- **`d2e4d5bd` / `ceabf136` — likely clearer in the ledger.** Write “the eigenvalues of the Markov matrix in the Fourier basis.” This identifies the operator whose eigenvalues determine the limit.

Result: not confirmed