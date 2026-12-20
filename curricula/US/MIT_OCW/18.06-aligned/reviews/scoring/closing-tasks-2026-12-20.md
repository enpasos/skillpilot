# Revised closing tasks · 20 December 2026

Codex reviewers solved the 29 changed assessments, compared the German and English questions, solutions and marking rules, and checked the relevant lessons, cards and recall decisions. They tried alternative solutions, omissions and small errors. These findings concern M7 and the three U14 controls for M8. The [independent M9 review](../building-blocks/README.md) and trials with learners are separate.

A single arithmetic slip in a sound method costs at most half a point where it occurs. For example, an incorrect intermediate value of 4 instead of 3 in back substitution still earns the subsequent substitution credit when the learner uses 4 correctly and the work remains equally demanding. An omission ceiling applies when the reasoning itself is missing. In the following examples the learner receives full credit for unrelated work.

## Part I

| Paper | What the second reading established |
|---|---|
| U1 · 7fdb7995 | Both editions ask for unknown column weights. When the row and column calculations disagree, learners who flag the discrepancy and match the terms of a component still earn the method marks. |
| U1 · 630c42c7 | For each parameter case the conclusion needs support from both the row and column pictures. A correct count alone leaves at most 11.75 of 15, below 12. |
| U2 · ce545069 | A learner can find the new input by solving equations. The required column check and the reason it works are separate. A single row combination can still be omitted with 15 of 16. |
| U2 · 6a22806c | A legal row exchange can produce a pivot with denominator t−4. Checking t=4 separately leaves t=5 as the singular case. A different pivot expression alone costs nothing. |
| U3 · fe8293ee | Commuting elimination factors can give equivalent products. Reversing the particular steps without any general argument leaves at most 16.75 of 20, below 17. |
| U3 · 40f87766 | Both languages ask for the column order and counts with reasons. Finding only U in the factorization, without L or a product check, leaves at most 12.75 of 16, below 13. |
| U5 · 5667e9bb | At q=−4 the two free entries give independent directions (5,−1,1,0) and (−6,2,0,1). Deriving both in one parameter calculation is sufficient. Copying the vectors alone does not establish completeness. |
| U5 · 196b0e11 | A bare claim of solvability once allowed 11.5 of 13. Missing either justified rank conclusion now leaves at most 10.75, below 11. Omitting only the number of free variables for K can still leave 12.5. |
| U6b · 8a287839 | Node balances can produce the two free currents first. Identifying their directed loops afterwards is valid, including reversing a loop and its weight together. |
| Part I · 5e762d18 | A common rank argument can establish completeness for both constructed matrices. Two candidates without that argument earn at most 0.5 of 3.75 in the construction step. |

## Part II

| Paper | What the second reading established |
|---|---|
| U7 · 43b12b49 | A proof applied to the transpose can establish both orthogonality relations. Omitting one general relation loses 1.25 for that relation and 2 for the joint argument, leaving at most 16.75 of 20. |
| U7 · 7386c2fa | The normal equations give weights (1,2) and residual (1,0,1,−1). Both column products vanish. A general derivation using the complementary space also counts. The particular normal alone earns at most 0.75 of 4 for the general derivation. |
| U8 · 929ac461 | The fitted line has intercept 2.5 and slope 0.5. Centred times work if the learner explains the link to the original residual checks. Omitting either check leaves at most 8.75 of 11, below 9. The fifth observation at time 6 must have height 5.5 to leave the line unchanged. |
| U8 · 045ef7ee | Both signs complete the orthonormal basis. The positive first entry fixes the column used for the weight. The two scalar equations with centred times are valid. |
| U8 · f42a6733 | Doubling the first input column leaves Q unchanged and doubles the first column of R. The third residual (−1,0,1,1) is orthogonal to the preceding input columns. A projection argument explains the scaling. Without any back substitution even a justified triangular system leaves at most 8.75 of 11, below 9. |
| U9 · 5f7d61d8 | The multiplier (q−2)/3 comes from the entry below the pivot 3. The four surviving signed products sum to 3−9x. The terms that vanish at x=0 still belong to the polynomial. A different legal starting swap works when its sign is tracked. |
| U9 · 3866d206 | Solving the determinant identity for the requested coordinate counts in both languages. Elimination can evaluate the replacement determinants. Solving only the original system cannot establish the requested use of Cramer's rule. Omitting one of the two quotients now leaves at most 16.75 of 20. |
| U10 · e4864811 | A parametrization giving two independent directions establishes the kernel plane. Elimination alone misses the requested argument from the operator's action, leaving at most 16.75 of 20. |
| Part II · c3df8826 | In a basis adapted to the projection, the reflection has k diagonal entries equal to 1 and 4−k equal to −1. The minor of the entry 3 follows by expanding the submatrix along its last column. Growth by a factor of three is asymptotic when the first corner differs from 1. The Gram determinant 205 fixes the area. In the reverse calculation both signs of 6 work. The separate recurrence requires deriving the weights, and two values that fit a guessed formula do not establish it. |

## Part III

| Paper | What the second reading established |
|---|---|
| U11 · 5077499c | The model orders expected counts by Hill and Harbor. A scalar recurrence with the second count obtained by subtraction gives the full trajectory. Equilibrium at (900,300) alone cannot establish that trajectory. |
| U11 · aeb49944 | A change of basis or a sum of modes gives the time factors. Applying a supplied transition matrix without deriving those factors leaves at most 16.75 of 20. |
| U12 · 7b43e078 | A repeated root in the real symmetric two-dimensional case forces a scalar matrix. Failing to justify the free choice of an orthonormal basis leaves at most 11.75 of 15, below 12. |
| U13 · 639d7398 | The negative eigenvalue −9 gives stretch 9 by reversing one paired direction. Using the excluded Gram product for this particular derivation earns zero for that step in either language. |
| U14 · 4ed1678a | Converting (x,y) to (4x−3y,y−x) sends the four basis images to columns with rows (20,−4,−15,3) and (−5,1,5,−1). A general coordinate formula suffices. Missing the conversion caps the paper at 16.75 of 20. |
| U14 · 1976e0ca | Orthogonal pair errors are 52 for the best choice and 66 by coefficient size. In the skew basis the best transmitted pair gives 36, refitting gives 18 and the best single piece gives 381. The cross term contributes 120. An equivalent expansion earns the reasoning credit. |
| U14 · 3781448c | The projection is (4,4,−7), with residual (1,−1,0). All best fits satisfy 6x−7y+6z=1. Equality in Cauchy–Schwarz singles out (6,−7,6)/121. Omitting the minimum-norm argument leaves at most 16 of 20 even with a valid second fit. |
| U15 · bbf2c263 | Factoring the sixth-degree polynomial can justify the complete root family. Giving only the two vector lengths cannot stand in for the Hermitian product and the other vector calculations. Without those calculations the ceiling is 16.75 of 20. |
| U15 · d2985512 | Both FFT splittings give the same six outputs. The measured mode is 3 with conjugated weights and 0 with forward weights. The latter calculation throughout, without conversion, leaves at most 16.75 of 20. |
| Part III · ceabf136 | The verified family covers absolute eigenvalues from 9 to 25, including both endpoints. A single witness and bounds alone leave at most 16.75 of 20. The rectangular fit must account for the component orthogonal to the image. |

## Scope of the renewal

The 60 recall decisions revisited for these assessments and the first five revised lessons retain their reasons. The revised task wording and the [first five revised lessons](../understanding/five-goals-2026-12-20.md) leave the card origins, exercises and division between spaced recall and practice in problems intact. The joint determinant card 21256260 needs both the permutation formula and the cofactor expansion. The [second lesson review](../understanding/further-goals-2026-12-20.md) examined the later wording, the Markov figures and a card on roots of unity. The [card reviews](../understanding/recall-2026-12-20.md) checked the revised questions and answers and the symmetric matrix diagrams. The [review of minors](../understanding/minors-2026-12-20.md) distinguished a submatrix from its determinant in both languages. Two further readers checked the [final illustrations in the original hand-drawn style](../understanding/figures-2026-12-20.md) in both languages and the revised English description of rotations in Lecture 25. The revisions changed the source texts of 74 recall decisions. The reason for 570b3dce now makes clear that adding all the row vectors of A − I gives the zero row. The [map review](../course-map/whole-2026-12-20.md) covered the four updated goal titles and the question about Gram–Schmidt. The assessments retained the exact versions reviewed here. Prior examination results keep their own editions in the [historical register](../../../../../../backend/src/test/resources/linear-algebra-assessment-editions.csv).

## Local reading records

Each reading names the full assessment ID and records a SHA-256 digest of the complete assessment goal, including its material in both languages and its scoring. The hashes below identify the original local readings.

| Assessment | SHA-256 of local reading |
|---|---|
| 7fdb7995 | `302b1e15e6fcb58b11ed7342a8499b8ad324d5eb5b1c1350582c68c0ac2a6017` |
| 630c42c7 | `3504ad5bb0afb7a006ca4448e027454477c5eb0fc0e85eec2f33966496035642` |
| ce545069 | `86a2d82a0241783f0cf22cd1b1291abe67b62f737e26920ab3091ee333c54ce4` |
| 6a22806c | `e69be0c77bd477d76f032dd3448397035e6895c06a8ccefaa4eb9b844dcded26` |
| fe8293ee | `61aa3696434c93bd066b811291750fbca80d330b4353b46fcd135d9bd6a48207` |
| 40f87766 | `0641cb4e7a4369229cf9abaa937f275ad72be1f5250b60ee6ee0380d3447dda7` |
| 5667e9bb | `a9e5b73f79dcb486ce13ffe97b3cd4f88ce0691d377684d097cdd8a5822d68b9` |
| 196b0e11 | `57531922ae6b05236fe0933ce7cc13f14bacc94c4db599ce2de48e80f15e5252` |
| 8a287839 | `e28f599fdc151aaae684e008dbeb6dda489fce72bf59e39b30b843f22e773ac6` |
| 5e762d18 | `a0f2f5d840bca4db6aa73e0ff6557946e9daea299a0f9f30df27bb0b10da805e` |
| 43b12b49 | `cda43999f290519f44871e6f998b4cba228ac64402e04b993fe2d3ff16d57d18` |
| 7386c2fa | `f5ba591521bc6a7b3466ef50f4cbf607e2b7a8827223bc949e681392455b6dd9` |
| 929ac461 | `90d38071527c8ab2d7ef3d46e809abe3f4128ffba04f3edcba5c9852a5b548a3` |
| 045ef7ee | `d4b449e35bff108c3926f1aa673bd10792c8066c36259099b4d5b54b447f32c2` |
| f42a6733 | `e2e1fa53782b1b9f8b9d5a383c9401f9aac15c64bbcb99f479bad64d0fb1c38e` |
| 5f7d61d8 | `dac93ed7d2b58e8fd0730bdc72357333584198fb8c15e311af066dbcdeaf4045` |
| 3866d206 | `7b6a240204eda592db68c562fb525cda19cafe5ef203c48fe7e1ccb7b22cb549` |
| e4864811 | `9074ebad58f002f603d59e65dad50516eb6b36bc1369b1c9a709b2dc3fb44dea` |
| c3df8826 | `f4f758441f93ae1939ffb4caad886801053223967d01b1aed33753a5e83b8e50` |
| 5077499c | `710b502bc96bae594055e0ccb111af3b017c53a1f0b5977f2d456fe0516b2dee` |
| aeb49944 | `5c1d370e776aa251d3eaaa83968e5aeb4d1800c2b363f7f8c17683b2d4a74449` |
| 7b43e078 | `f77dc1f30173b5e04f43ef8591ba1e7226236b9fec2698031584835fcb57434f` |
| 639d7398 | `e9d67639f96d5a71dc84eb4f30ded9943193de706bfe6dca81b5b18a2fa136c1` |
| 4ed1678a | `448cbba7389723682d384980ab456c65676bc35ef8467e7ab2e3220a9ff0c31b` |
| 1976e0ca | `671004269a4faffe7ab5e5134557268492b3e650de5d9d37bac47878f8eb2193` |
| 3781448c | `c4254c031de1d6fcb1df84a0d1eeb89ec7d047564cb04ca09e4ba2ad0d1248e7` |
| bbf2c263 | `174adb52467c4969ab1b966f43322a85ab39058702bffb8b28fc72b470cbb597` |
| d2985512 | `8ff1345eb52022b145ac7c7fbf2e2a36f95f06827210b7d642fbee3a2005143b` |
| ceabf136 | `c3376543d5c50b5fc111dfb846a151d0c0c5b01d57d6603fd81cb8c6fcc7d0ba` |
| U14 controls | `41ecb54eecc97ebfcfb1c904e29aa73ac026853bec1b19990890ad9cc3f52d34` |
