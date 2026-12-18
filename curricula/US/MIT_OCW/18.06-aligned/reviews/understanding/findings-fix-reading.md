# Follow-up reading of four Linear Algebra entries

**What was read.** On 18 December 2026, Codex (GPT-6.2 Astra), independent of the building session, compared `title`, `titleEn`, `description`, `descriptionEn` and `requires` for all four entries against `origin/main`, following the 17 December reading. The review traced prerequisites, recalculated the examples, and checked the least-squares tasks and cards in both languages. All four changes are confirmed. The positive-definiteness split preserves every required construction, although one optional calculus aside was removed.

SHA-256 values were computed with `sha256sum`. Paths are relative to `curricula/US/MIT_OCW/18.06-aligned/`.

| File | SHA-256 |
|---|---|
| `json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `ed733e3261003d5b8f49e29fdc9c4893fdb988cfd2efc5dc2674fe00102d9f7d` |
| Same catalog at `origin/main` | `5506562eefc8350b70b018f4951b6021d168df3b5f2fd984e7a30c8f7d4c5f02` |
| `json/us_skillpilot_linear_algebra_part2_deck.de.json` | `d27057751858412216b6201c550a1e1ff4f177c47fffb6cf651e0046b9df2d76` |
| `json/us_skillpilot_linear_algebra_part2_deck.en.json` | `f2b5875ed6b01231a880f32a68cbbe3331097f9749d5d841561601172cd53f5b` |
| `reviews/understanding/building-blocks-reading.md` | `8234236b547f68b7a285fa60e4e6e8b2cdddb462379017c70d7736aebf193d6c` |
| `reviews/understanding/u8.jsonl` | `9af18826e5ffe44ac84542abf4b17987fa1d2ca8967d8313c4ec64f9a2960bb7` |
| `reviews/understanding/u8-atomicity.jsonl` | `b6f0b92d4741672e99f14e9ade072e4ee0b1b781fc679e83925d85069f5717b4` |
| `reviews/understanding/u12.jsonl` | `09d523bef605f2da1e0deff6f35c0b499e33e8492c88bc3a19106bf4e6e125a8` |
| `reviews/understanding/u12-atomicity.jsonl` | `23e163ea1e79de98f7010bffac1b4ed908bcf5dc19080eec958fb1276eef25ab` |
| `reviews/understanding/u13-atomicity.jsonl` | `8d134dfb0a1944621e21d9e8aee05eee4281cad4d61734d62c73596c9b32dea6` |

| ID | Goal | What changed | Verdict |
|---|---|---|---|
| `d02a25f0` | Fit a straight line to data points by least squares | Both descriptions drop the centred-time calculation. The normal equations and prerequisite `228639dc` remain. | confirmed |
| `dc750adf` | Find the singular values and singular vectors of a matrix | `0f09b12e` replaces `567c2eec` as a direct prerequisite. Only `requires` changed. | confirmed |
| `567c2eec` | Test a symmetric matrix for positive definiteness | Both titles and descriptions narrow the goal to testing. `0f09b12e` takes over construction and directly requires this goal. | confirmed |
| `d2cb1af4` | Start Part I | Both opening questions now ask about solvability and the whole solution set without introducing matrix notation. | confirmed |

## Findings

- **`d02a25f0` — certain.** The one checkable performance is still to fit an affine line. Predicted heights and residuals verify that fit. For the four example points, the normal equations reduce to \(4C+8D=12\) and \(8C+30D=38\). They give \(b=1+t\), residuals \((-2,1,2,-1)\), and squared error \(10\). A new observation at \(t=3\) preserves the line exactly at height \(4\). For the repeated-time example, every line with \(C+3D=3\) attains squared error \(8\). Both editions reach these results using the original times.
- **`929ac461`, `c9664d77` — certain.** Item 2 of the closing task gives \(C=5/2\), \(D=1/2\), and residuals \((-1,1,\tfrac12,-\tfrac12)\). Their sum and their dot product with \((1,3,4,8)\) both vanish. The fifth height must therefore be \(11/2\) at \(t=6\). This route earns full credit. Centring appears in the rubric as an accepted alternative. The goal’s card asks for the original normal equations in both languages, and both transfer cases can be solved from the residual conditions. The later goal `d7420c0d` explicitly teaches \(T_i=t_i-\bar t\) before `045ef7ee` assesses the orthogonal-column method.
- **`dc750adf` — certain.** `0f09b12e` establishes symmetry and \(x^{\mathrm T}A^{\mathrm T}Ax=\lVert Ax\rVert^2\). This identity gives \(N(A^{\mathrm T}A)=N(A)\). The retained prerequisite `68878913` supplies an orthonormal eigenbasis. Together these facts give exactly \(r=\operatorname{rank}A\) positive eigenvalues, and \(u_i=Av_i/\sigma_i\) fixes each matching output vector. In the main example the Gram matrix has rows \((65,28)\) and \((28,32)\), trace \(97\), determinant \(1296\), and eigenvalues \(81,16\). The stretches are \(9,4\). Both editions ask for one observable result, the paired directions and stretches satisfying \(Av_i=\sigma_i u_i\). The square factorization records those same pairs. Completion to full bases is explicitly deferred to `099771da`. Across all 202 catalog entries, the 254 `requires` edges contain no cycle or transitively redundant edge.
- **`567c2eec`, `0f09b12e` — certain.** Every construction previously demanded is now asked by `0f09b12e` in German and English. This includes the full-column-rank condition for a Gram matrix, sums with positive definite or positive semidefinite terms, the common-nullspace test, its stacked-matrix and added-measurement forms, and the inverse of a positive definite matrix. For example, the displayed \(G\) gives \(G^{\mathrm T}G=\left[\begin{smallmatrix}9&8\\8&10\end{smallmatrix}\right]\), determinant \(26\), and \(\lVert G(1,-3)^{\mathrm T}\rVert^2=51\). Item 2 of `77427ccb` directly exercises Gram matrices, sums and inverses. One piece of exposition did leave both descriptions: the former aside on the Hessian at a stationary point. The old text explicitly limited the required work to quadratic forms, so its removal leaves the stated performance intact.
- **`d2cb1af4` — certain.** The new German and English questions ask the same thing. A learner can understand what the question asks before knowing \(A\), \(\mathbf b\), or the term “right-hand side.” Part I gives the question a concrete meaning through simultaneous equations in `52d2d088`, establishes solvability through the column space in `4e5fa1fa`, and describes every solution as a particular solution plus the nullspace in `0340b3b5`. The remaining technical names in the opening explicitly preview what the learner will study.

**Earlier evidence affected by the split — certain.** The old profile for `567c2eec` in `u12.jsonl` still assigns it the transfer case `repair-the-null-direction-of-a-gram-matrix`, and its old atomicity record includes Gram constructions. Those records describe the combined goal. When recording the separate full readings, attribute the added-measurement case to `0f09b12e` and the quadratic-form classification case to `567c2eec`.

**Small wording suggestion — `dc750adf`, certain.** In the positive definite example, English repeats that the eigenpairs are ordered by decreasing eigenvalue. German gives that ordering earlier in the same description. Repeating *„bei absteigend geordneten Eigenwerten“* in the German example would make the local wording match.

Result: confirmed