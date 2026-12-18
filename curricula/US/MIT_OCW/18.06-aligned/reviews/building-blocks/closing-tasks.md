# Closing tasks · indispensable performances · 19 December 2026

[`indispensable-performances.json`](../../indispensable-performances.json) lists the indispensable performances of each of the 38 closing tasks. A script that leaves out one of them must stay below the pass mark. Each performance names its scoring steps and the goals it carries. The file holds 152 performances over the 115 understanding goals, and the building-block report computes criterion 2 of M9 from it. The performances are kept outside the course JSON because a change there would make the M7 and M8 fingerprints stale. [Building-block report](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/building-block-quality-status.json) · [Omission table](../assessment-omissions.md)

**How a ceiling is counted.** One performance is left out entirely, and every other step earns full marks. `partialPoints` is the largest credit the omitted steps still give without the performance. That covers credit the step text states in numbers for work that lacks the performance. It also covers credit that a learner without the goal can earn on such a step with the skill of another goal. Unquantified credit for a performance that was only begun is not counted, as in the reviewed omission trials. The performance holds when the points still reachable stay below the pass mark. A goal is carried when at least one of its performances holds, and the pass mark is at most 85 percent of the points.

## Result: 36 of 38 blocks meet criterion 2

| Block | Goal without a holding performance | Omission and ceiling / required |
|---|---|---|
| U6, the four subspaces (`3667f9bd`) | `eea0eb22` the four subspaces and their dimensions | `four-spaces` also scores the justified column basis of $C(A)$ and gives partial credit for either performance. A script that names no subspace and no dimension still reaches 17 to 17.25 / 17. Suggestion: score the column basis in a step of its own. |
| | `4913d74a` a basis of the nullspace | `null-backward` can be earned by solving for $c$ and $d$ without the basis: 17 / 17. |
| | `9b60e5d2` the row space from $R$ | `row-columns` shows that the column spaces differ, a column-space step: 17.25 / 17. |
| U6, independence, basis and dimension (`ec7fa52b`) | `d0f11a75` a basis | `basis-complete` can be earned with three pivots: 17.5 / 17. |

The U6 quality card of 29 November names the three steps that a learner without the goal can still earn. The U6 synthesis counted each group as blank, and that hides these gaps.

## Holding, with a rubric point for the next revision

- **U7 orthogonality (`43b12b49`).** Deriving only one of the two pairs still passes at 17 / 17. The pair names (0.25), the joint transfer for the one derived pair (0.25) and the concrete check (0.25) remain. The omission table gives 16.75 because it leaves out the joint transfer. One sentence in `perp-pairs` would restore 16.75: the joint transfer earns nothing while a pair is underived. Goal `78cd130e` is carried by leaving out both pairs (15.5 / 17).
- **Core computations protected only by the later steps that use their values.** Least squares (`929ac461`): computing $\hat{\mathbf x}$ (`ls-normal`) 10.25 / 9, the line fit (`fit-normal`, `fit-errors`) 9.5 / 9. Projections (`7386c2fa`): the normal equations (`plane-normal`) 18.75 / 17. Part II exam: the whole $D_n$ family 18.5 / 17. Each goal is carried by another performance.
- **U15 complex (`bbf2c263`).** The complex inner products alone (`cv-orth`, `cv-backward`, `cv-project`) stop at 17 / 17. The named performance holds only with `un-eigen` (16.75 / 17). Goal `382c60b6` is also carried by both unitary-matrix performances.
- **Part I exam (`5e762d18`).** For `dac07628` only the two checked counterexamples are protected. The true-with-reason steps can all be left out at 18 / 17.
- **U3, $A=LU$.** The solve with the stored factors is protected (16.5 / 17) but not named. The Product Owner decided on 18 December 2026 that it is a use of the factorization.
- **Margins.** Many performances end 0.25 below the pass mark, 30 of the 65 in U0 and Part I.
