# Fourth correction reading of the two U6 closing tasks

## What was read

19 December 2026. Reader: Codex (GPT-6.2 Astra), independent of the building session.

I read the third correction first, compared all three current files with their kept copies, and applied “How a ceiling is counted” to the current rubrics. I computed the following SHA-256 digests with `sha256sum`. The three kept digests match those recorded in the third reading.

| Current course file | Current SHA-256 | Kept SHA-256 |
|---|---|---|
| `json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `3386760ca8dfc56d7f46820219def4c12a4e641180698babf21d74447b88344b` | `d92ec9a6306a27b1a03edbc3b10540783ea0faf6220659f72ed084d1e6f085b0` |
| `reviews/building-blocks/closing-tasks.md` | `5b9563e590830e7f81ed1581e284c7a6cea9f599f9ac6a664e773aabca63f3a8` | `e072be80c0f836f7a8e6b13a6b04517bdabf0b190d9a67a659c22d33b23ea81b` |
| `reviews/assessment-omissions.md` | `453ea48da0a99319446a7d6a4c09f3631ecac878bb670b2c9c14e701bc7f62af` | `a6cf539edeaff118a32493eb7eb0e58fd77a321b370fbffba4fbafb24b9e6851` |
| `indispensable-performances.json` | `a06d81747c666afa7a9d22ec7664b5e53677ec075537d5a61dce6e35a7dd5491` | — |
| `reviews/scoring/u6-closing-2026-12-19-third-correction-reading.md` | `d6345ca7b0e91e5d5f7aa3799fe314ee43837eeff6d91dfb47e96f6f51932f91` | — |

## Findings

- **`ec7fa52b` · `dimension-plane` · certain.** Both task texts give $\mathbf P$ as a plane through $\mathbf 0$. Every such plane has dimension $2$, so citing that fact answers the request for a reason. Both rubrics now accept it alongside a basis count or rank argument. A number alone remains insufficient. This makes the step fairer without adding work.
- **`ec7fa52b` · `colbasis-spanning`, `colbasis-backward` and `3667f9bd` · `null-other` · certain.** The rank values $2$ and $3$ and the dimension value $2$ are correct and now in TeX in both languages. These edits change only the delimiters. The column numbers identify columns, and the scoring figures state point allowances.
- **Both tasks · comparison of the three file pairs · certain.** The complete diffs contain exactly the reported changes. The two records each add the plane justification and the fourth-reading link. Their third-reading links were already present. No scoring weight or task prompt changed.

## Omission ceilings

Both rubrics sum to $20$ points and require $17$ to pass. For each performance I subtracted the weight of its listed steps and added the credit still reachable under the ceiling rule.

| Task | Omitted performance | Recalculated ceiling |
|---|---|---:|
| `ec7fa52b` | `independence` | $20-3.50+0.25=16.75$ |
| `ec7fa52b` | `basis-properties` | $20-4+0.75=16.75$ |
| `ec7fa52b` | `dimension-arguments` | $20-4.25+1=16.75$ |
| `ec7fa52b` | `column-basis-independent` | $20-3.50+0.25=16.75$ |
| `ec7fa52b` | `column-basis-spanning` | $20-3.50+0.25=16.75$ |
| `3667f9bd` | `nullspace-basis` | $20-4+0.75=16.75$ |
| `3667f9bd` | `four-subspaces` | $20-4+0.75=16.75$ |
| `3667f9bd` | `row-space-from-r` | $20-3.75+0.50=16.75$ |
| `3667f9bd` | `left-nullspace-from-e` | $20-4+0.75=16.75$ |
| `3667f9bd` | `left-nullspace-condition` | $20-4+0.75=16.75$ |

**`ec7fa52b` · `dimension-arguments` · certain.** The declared $1$ point already includes full credit for `dimension-plane`, `dimension-three`, `dimension-span` and `dimension-counts` at $0.25$ each. Citing the given plane earns the same `dimension-plane` quarter-point as the rank argument. The separate `dimension-basis` step still requires using dimension to establish a basis and accounts for the remaining $3.25$ points. All ten ceilings stay $0.25$ below passing. Both tasks meet criterion 2. No errors or further wording suggestions remain in scope.

Result: confirmed