# Third correction reading of the two U6 closing tasks

## What was read

**19 December 2026. Reader: Codex (GPT-6.2 Astra), independent of the building session.** I compared the uncommitted working copy on `fix/la-u6-abschlussaufgaben` with `8865194652`. I read the second correction reading first, applied “How a ceiling is counted,” and checked both language versions of the tasks, solutions and rubrics against the named performances and scoring records. The earlier readings served as history. I used read-only inspection and arithmetic. No files were written and no tests or builds were run.

**Both tasks meet criterion 2.** All ten omission ceilings are 16.75 against a pass mark of 17, including the credit available through other goals and equivalent methods. Complete work with two independent minor slips retains at least 19 points. Findings 1–4 of the second correction reading and its two small points are resolved. One inherited TeX omission remains in a changed rubric entry. It has no scoring effect.

These working-copy SHA-256 digests were computed with `sha256sum`. Paths are relative to `curricula/US/MIT_OCW/18.06-aligned/`, except for the repository-relative `app/` path.

| File | SHA-256 |
|---|---|
| `json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `d92ec9a6306a27b1a03edbc3b10540783ea0faf6220659f72ed084d1e6f085b0` |
| `indispensable-performances.json` | `a06d81747c666afa7a9d22ec7664b5e53677ec075537d5a61dce6e35a7dd5491` |
| `reviews/building-blocks/closing-tasks.md` | `e072be80c0f836f7a8e6b13a6b04517bdabf0b190d9a67a659c22d33b23ea81b` |
| `reviews/assessment-omissions.md` | `a6cf539edeaff118a32493eb7eb0e58fd77a321b370fbffba4fbafb24b9e6851` |
| `unit-6-quality.md` | `24f3a2b452a68a5d41009ee0f13e02744224e0ba1c2adfb1e3ca89b6c8ddc0a3` |
| `app/scripts/testLinearAlgebraUnitsOnClusters.ts` | `62e7f847bea3c0559cf8e142d2d1a486af5ac61b39416b395844e72cf34e0b87` |
| `reviews/scoring/u6-closing-2026-12-19-second-correction-reading.md` | `84e56020ba233c8a570b7b8b369d847040d25bb6417ee7f51a44bbf0b461f9fb` |
| `reviews/scoring/u6-closing-2026-12-19-correction-reading.md` | `60c59764b3691e93d9edcc8a0bffa005efe00ecea8bec59f54694e7e6fe7d560` |
| `reviews/scoring/u6-closing-2026-12-19-reading.md` | `2c0227b019551fceba727ba86f904bd899d15ffd5ec43068734d349fab12d0cb` |

## Recalculation

`ec7fa52b` has 22 steps. The independence, basis, dimension and column-space groups total $3.50+4+4.25+8.25=20$. `3667f9bd` has 19 steps. The nullspace, four-space, row-space and left-nullspace groups total $4+4+3.75+8.25=20$. Both pass marks are $17/20=85\%$.

Each ceiling is $20-W+C$, where $W$ is the weight of the listed entries and $C$ is the credit they can still earn when the named performance is omitted entirely. This counts explicit caps and completed answers obtainable by another route. It excludes unquantified credit for merely beginning the omitted performance.

| Task | Omitted evidence | Rubric entries | Ceiling / required |
|---|---|---|---:|
| `ec7fa52b` | Dependence witnessed by a zero combination and independence established through the kernel | `independence-dependent` 1.50, `independence-other` 1, `independence-four` 0.25, `independence-zero` 0.25, `independence-construct` 0.50. $W=3.50$. The dimension bound answers the fourth-vector question in full, so $C=0.25$. | 16.75 / 17 |
| `ec7fa52b` | Testing a basis by both independence and spanning | `basis-plane` 0.25, `basis-outside` 1.75, `basis-complete` 0.25, `basis-properties` 1.50, `basis-choose` 0.25. $W=4$. The dimension theorem answers `basis-plane` and `basis-choose`. An invertible column matrix answers `basis-complete`. Thus $C=0.75$. | 16.75 / 17 |
| `ec7fa52b` | Using dimension to settle a basis question | `dimension-plane` 0.25, `dimension-basis` 3.25, `dimension-three` 0.25, `dimension-span` 0.25, `dimension-counts` 0.25. $W=4.25$. Rank gives the two concrete dimensions. General coefficient-matrix arguments answer the questions about three vectors in $\mathbf P$ and the counts in $\mathbf V$. All four smaller entries remain available, so $C=1$. | 16.75 / 17 |
| `ec7fa52b` | Independence proof for a chosen pair of original columns | `colbasis-independent` 3.50. Without the chosen pair or substantive evidence of independence, $C\leq0.25$. A valid minor or pivot argument supplies the proof itself. | 16.75 / 17 |
| `ec7fa52b` | Spanning proof for a chosen pair of original columns | `colbasis-spanning` 3.50. Without the chosen pair or substantive evidence of spanning, $C\leq0.25$. A single argument that proves both column properties earns both entries. | 16.75 / 17 |
| `3667f9bd` | Justified basis of the original nullspace | `null-basis` 2.50, `null-dimension` 0.25, `null-other` 0.75, `null-backward` 0.25, `null-construct` 0.25. $W=4$. Rank–nullity, the coordinates with their combination, and the construction from supplied vectors each retain 0.25. Thus $C=0.75$. Justifying a second basis would itself supply a justified basis of the original nullspace. | 16.75 / 17 |
| `3667f9bd` | Classification and dimensions of the four spaces of a rectangular matrix | `four-spaces` 1, `four-colbasis` 0.25, `four-dimensions` 1.25, `four-backward` 1, `four-invertible` 0.25, `four-refuse` 0.25. $W=4$. The original-column basis, the invertible square case and the refusal by rank–nullity each retain 0.25. Thus $C=0.75$. | 16.75 / 17 |
| `3667f9bd` | Row-space basis from $R$ and coefficients read at the pivots | `row-reduce` 1.50, `row-same` 0.25, `row-combination` 1.75, `row-backward` 0.25. $W=3.75$. The row- and column-space comparisons together earn 0.25. Solving for the weights in the separate question about $t$ earns 0.25. Thus $C=0.50$. | 16.75 / 17 |
| `3667f9bd` | Complete left-nullspace basis justified from the paired row of the learner’s own complete $E$ | `left-e` 0.25, `left-basis` 3.75. $W=4$. A complete, checked $E$ and a kernel obtained without the row link retain at most $0.25+0.50$. An incomplete $E$ and a justified direction from its tracked row retain at most $0+0.75$. These cases cannot be combined, so $C=0.75$. | 16.75 / 17 |
| `3667f9bd` | Both implications of solvability derived using the left-nullspace direction | `left-condition` 4. A missing implication or derivation through the direction gives $C\leq0.75$. An equation and an individual example alone give $C\leq0.50$. | 16.75 / 17; 16.50 / 17 for the example alone |

## Findings on methods and scoring

1. **`ec7fa52b` · `independence-four`, `independence-dependent`, `independence-other`, `independence-zero`, `independence-construct` · certain.** Finding 1 is resolved. Four columns in $\mathbb R^3$ cannot be independent, which answers the shape question without elimination. Its full 0.25 is counted. The other questions ask for an actual combination or a reason why only the zero combination works. Elimination gives diagonal entries $1,3,k+3$. At $k=-3$ a free variable gives weights $(2,-1,1)$. For $k\ne-3$ an invertibility argument also proves that only zero weights work and earns full credit. That argument supplies the requested evidence of uniqueness.

2. **`ec7fa52b` · `basis-plane`, `basis-choose`, `basis-complete`, `basis-outside`, `basis-properties` · certain.** Finding 2 is resolved. Two generators of the given plane form a basis. For a replacement pair at $k=-3$, the identity $u_2=2u_1+u_3$ proves that $u_1,u_3$ span the same plane. Dimension then settles both the pair and the three-vector question. The matrix check for $\mathbf w$ earns the third quarter-point. The two higher-weight entries each explicitly ask which basis property holds and which fails. Any correct argument establishing both supplies the protected performance.

3. **`ec7fa52b` · `dimension-plane`, `dimension-three`, `dimension-span`, `dimension-counts`, `dimension-basis` · certain.** Finding 3 is resolved. The first two columns have a minor of determinant $3$. The full matrix has rank $2$ at $k=-3$ and rank $3$ otherwise. For any three vectors in $\mathbf P$, their coefficient matrix relative to $u_1,u_2$ has size $2\times3$ and a nontrivial kernel. The corresponding rank and free-variable bounds also work in coordinates for $\mathbf V$. All four answers are counted. The remaining 3.25-point question expressly requires use of dimension. Either direction of the basis theorem works. For instance, the half-sum and half-difference of $u_1+u_2$ and $u_1-u_2$ recover the original generators. Two generators of the two-dimensional plane form a basis. This earns full credit without solving a system.

4. **`ec7fa52b` · `colbasis-pivots`, `colbasis-independent`, `colbasis-spanning`, `colbasis-echelon`, `colbasis-backward` · certain.** Item 4 explicitly requests elimination, selection from the original columns, both proofs for that selection, and a witness from the learner’s echelon form. The original columns satisfy $c_2=-c_1$ and $c_3=2c_1$, while a minor of $c_1,c_4$ is $-5$. These facts establish both properties directly. The changed-matrix question permits a minor, a pivot calculation or a plane-membership argument for $t\ne-2$. The two proof caps leave every substantive proof eligible for full credit.

5. **`3667f9bd` · `null-basis`, `null-other`, `null-dimension`, `null-backward`, `null-construct`, `four-refuse` · certain.** Item 1 requests elimination and reasoning from the free coordinates for the special solutions, then a second basis justified without solving a system. The separate dimension question permits $\dim N(A)=4-2=2$. In `null-backward`, substitution gives $(c,d)=(-5,5)$ and the vector is $2s_1-s_2$ in the special-solution basis. Item 5 expressly requests dimension counts for the construction and refusal. Those answers remain available without a basis proof for the original matrix.

6. **`3667f9bd` · `row-combination`, `row-backward`, `left-e`, `left-basis`, `left-rows`, `left-condition` · certain.** The instruction to read weights from pivot entries applies to row 2 of $A$. For the separate question about $t$, the last two components give $2a-b=5$ and $-a+3b=-5$, hence $(a,b)=(2,-1)$ and $t=-1$. Both languages award that solution. Item 4 expressly requires the tracked operations, the paired row of the learner’s complete $E$, and use of the resulting direction to derive solvability. Sufficiency may be proved by consistency, construction or equality of dimensions. The multiplier in `left-rows` is now $6/y_1$. It gives $3$ for $(2,-1,1)$ and $-3$ for $(-2,1,-1)$, yielding $(6,-3,3)$ in either case. The first small point is resolved.

7. **Both tasks · task texts, worked solutions and minor slips · certain.** All four task-text fields match `8865194652` exactly. Removing the opening principle and its following blank line reproduces each of the four baseline worked solutions exactly. The German and English scoring texts agree on the accepted methods, required evidence and caps. The caps concern a missing substantive performance. For complete work with two independent half-point slips and correct follow-through, the lower bound is $20-0.50-0.50=19$. I found no changed sentence imposing a second deduction for either slip.

## Scoring records and historical values

**Both tasks · `omissionTrials` and the three Markdown records · certain.** Finding 4 is resolved. All ten TypeScript entries match the manifest’s step IDs and recoverable credits. The current manifest gives 38 qualifying assessments, 153 performances, 115 distinct named goals and 34 quarter-point margins among the 66 performances through Part I. The baseline manifest gave 36 qualifying assessments. Its four uncovered goals were `d0f11a75`, `4913d74a`, `eea0eb22` and `9b60e5d2`. That count describes what the baseline manifest detected. The historical script scores below also show the extra routes through the old independence and dimension groups.

| Task | Historical omission | Recalculation at `8865194652` |
|---|---|---|
| `ec7fa52b` | Independence | Blank group $20-3.25=16.75$. With the dimension answer, $16.75+0.50=17.25$. |
| `ec7fa52b` | Basis properties | Matrix check alone $20-3.25+0.75=17.50$. With the two dimension-theorem entries, $17.50+0.75+0.50=18.75$. |
| `ec7fa52b` | Dimension arguments | Blank group $20-3.25=16.75$. The four alternative answers give $16.75+0.75+0.50+0.75+0.50=19.25$. |
| `ec7fa52b` | Either original-column proof | $20-4+0.50=16.50$ each. |
| `3667f9bd` | Nullspace basis | Coordinates with combination and the construction give $20-3.50+0.50+0.25=17.25$. Rank–nullity adds $0.50$, giving $17.75$. |
| `3667f9bd` | Four-space classification | The refusal gives $20-3.25+0.50=17.25$. The invertible case adds $0.50$, giving $17.75$, before the old entry’s unquantified credit for the column basis. |
| `3667f9bd` | Row-space basis and pivot weights | The changed column space gives $20-3.25+0.50=17.25$. Row-space equality adds $0.50$, giving $17.75$. Solving for $t$ adds another $0.50$, giving $18.25$. |
| `3667f9bd` | Left-nullspace basis and solvability | Complete $E$ without the row link gives $20-5+1.25+0.50=16.75$. Incomplete $E$ with the justified tracked direction gives $20-5+0.50+1=16.50$. One missing solvability implication gives $20-4.50+1.25=16.75$. |

Both mixed omissions in `assessment-omissions.md` reproduce exactly. Each script still shows evidence for every named performance.

| Task | Blank entries | Loss before → current | Score before → current |
|---|---|---:|---:|
| `ec7fa52b` | `dimension-span`, `dimension-counts`, `colbasis-pivots`, `colbasis-echelon`, `colbasis-pairs`, `colbasis-backward` | $0.75+0.50+0.50+0.50+0.25+0.75=3.25$ → $6(0.25)=1.50$ | 16.75 → **18.50** |
| `3667f9bd` | `null-other`, `null-backward`, `four-invertible`, `four-refuse`, both space comparisons, `row-backward`, and both parts now joined in `left-rows` | $0.75+6(0.50)+2(0.25)=4.25$ → $0.75+6(0.25)=2.25$ | 15.75 → **17.75** |

## Small notation finding and wording suggestion

- **`ec7fa52b` · `colbasis-spanning` · certain, notation only.** Both changed descriptions retain the baseline wording “rank is 2” or “Rang 2,” with the mathematical rank value outside TeX. Write the value as `$2$` in both fields for literal compliance across the whole changed text. The previously reported coefficient `$6$`, variables and matrix size in the Markdown records and TypeScript comments are now delimited correctly. That resolves the second small point of the previous reading.
- **`ec7fa52b` · `dimension-plane` · wording suggestion, likely.** The refusal of the bare restatement “$\mathbf P$ is a plane” could be clearer for a marker. “$\dim\mathbf P=2$ because the task gives $\mathbf P$ as a vector plane, and every vector plane is two-dimensional” is a complete reason. Explicitly accepting it would clarify the existing grading principle. The omission trial already grants the entire 0.25 for this entry.

Result: confirmed