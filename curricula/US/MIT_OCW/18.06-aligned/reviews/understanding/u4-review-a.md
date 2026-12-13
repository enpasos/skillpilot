# U4 · teaching, assessment and profile reading A

On 13 December 2026 reader A worked the original bilingual course at `dcc8af0a7e`, traced its hard prerequisites, and tested its two marking schemes with incomplete and equivalent solutions. Reader A then revised the lessons and papers and authored the ten profile cases. Reader B independently solved the prompts before opening the expected results, identified missing scope in two of them and checked the final versions. [Reader B](u4-review-b.md) · [Native profiles](u4.jsonl)

## Entry

The Part I opening lets a learner open U4 before U2 or U3. Three fresh accounts in each of two German Claude MCP runs used AutoPilot off, activated offered steps and completed them through the connector. The first run used the baseline graph. The second used the revised edge. The table gives the offered U4 understanding goals and assessments. The connector also returned eligible steps outside U4 and the U4 deck once cards became available.

| Observable state | Offered U4 work |
|---|---|
| U4 open without previous skills, or with only U0 coordinates | No understanding goal yet |
| U0 coordinates and combinations complete | Vector spaces |
| Vector spaces complete, U1 row picture still open | No further understanding goal |
| U1 row picture added | Subspaces |
| Subspaces complete, column interpretation still open | No further understanding goal |
| U1 matrix form and column picture complete, U0 dot product and U1 matrix-vector product still open | Column space in the revised edition. The baseline required the matrix-vector product. |
| Column space complete, U1 classification still open | First closing paper |
| Classification also complete | Solvability, nullspace and the first paper |
| One of the last two goals complete | The other understanding goal and the first paper |
| Both complete | Both papers |

The observed difference is reproducible with a second route. Complete U1 classification before U4, then complete U4 vector spaces and subspaces. In the baseline the U4 mathematical frontier is empty at this point when the dot-product branch is untouched. In the revised edition it offers column space. No U0 or U1 closing paper was used on either route.

## Decisions on the five lessons

| Lesson and hard edges | Independent work, repair and boundary |
|---|---|
| Vector spaces requires U0 combinations, which itself needs coordinates. It feeds subspaces. | The baseline separated arbitrary proofs from counterexamples but the first paper also asked for a parameter. On the new two-equation example the zero vector forces a=0, after which all solutions are (s,0,2s). Both stages matter. For a different assertion a single failed operation suffices. Deciding closure is one claim with positive and negative outcomes. |
| Subspaces requires vector spaces and the U1 row picture. It feeds column space. | The homogeneous row picture gives geometric meaning to simultaneous constraints. For the lesson planes the full intersection is the line through (1,−5,−3). The general proof now explicitly includes zero. For nonnested spaces, subtracting the first or the second summand rules out their sum in either space. The new contained and transverse lines in the lesson plane are checked by substitution. Membership in these same sets explains their intersection, containment and union. |
| Column space requires subspaces and the U1 column picture. It feeds both remaining U4 lessons and the first assessment. | The student needs the geometric list of subspaces and the ability to read unknowns as column weights. Weighting columns gives every required component without the separate row dot-product routine. The revised construction parametrizes the entire plane by (s,2s+t,t), proving inclusion in both directions. Zero weights supply nonemptiness. Finding generators and describing their span use one representation. |
| Solvability requires column space and the U1 classification of linear systems. It feeds paper 2 and U5 complete solution. | U1 classification brings row elimination, triangular substitution and the distinction between an inconsistent row and free variables. For the lesson matrix every reachable b satisfies b₃=2b₁−b₂. Conversely the weights b₁−3b₂,b₂ produce every such b. If any weights are still free, rejection requires that no choice works. For instance x+y=1 admits (0,1) although the trial (0,0) fails. The decision concerns membership of a right-hand side in the output space. |
| Nullspace has the same two direct requirements. It feeds paper 2 and U5 pivots and rank. | Combining the columns to zero produces candidate directions, while elimination must account for every solution. The proof includes A0=0 and closure for arbitrary null vectors. The affine shift follows by subtracting a particular solution, including the converse. For the reverse construction the two proportional rows impose exactly 2x+3y=0. The whole kernel and its subspace structure concern the same homogeneous preimage. |

The full outside-unit closure for either last lesson consists of U0 coordinates and combinations and the U1 row picture, matrix form, column picture, elimination, back substitution and singular cases. The unit owns one opening, five understanding goals, one deck and the two papers. The six cards rehearse definitions and conditions. Their verified recall alone gives no score on the two proofs or on a constructed example. [Recall decisions](../recall/README.md)

## Reading the actual scores

The first paper still passes at 12/15. On the earlier edition the simultaneous omission of the general proof for a homogeneous plane, the parameter proof and the general intersection proof left exactly 12. On the revised paper this leaves 9.5. Checking only nonemptiness of the homogeneous plane earns at most 0.25 of its 3.5 points and therefore 11.75 overall. Giving only a correct pair of spanning columns earns at most 0.25 of the 3.5 construction points, also 11.75 overall. The learner can derive a valid pair by parametrizing z=x+2y or establish that two noncollinear directions in the plane generate it. For the third column q=3, with weights 1 and 2. In the parameter question the witness (k,0,k²−k) rules out k≠0 by doubling; the k=0 family is exactly t(−2,1,0). Omitting the intersection proof alone still permits 13.5. An aggregate pass does not identify which proof a learner supplied.

The second paper still passes at 10/12. Its original rubric allowed exactly 10 with both the concrete column relation and the whole kernel absent. These omissions now leave 8.75. Even a correct direction and ambient spaces without deriving the solution set cap the total at 9.75. A row exchange gives first pivot 1, then 5(z−y)=0 and x=−2z. This is equivalent to starting with pivot 2. For arbitrary M, giving only M0=0 permits at most 9.5 overall. On solvability, both image columns satisfy b₃=b₁−b₂, and the general weights (2b₁−b₂)/5 and (3b₂−b₁)/5 show sufficiency. A correct plane condition and verified outsider without either general argument cap the total at 9.75. Substitution of (4,t,3) directly into the condition gives t=1, with weights (7/5,−1/5). The arbitrary kernel construction also admits a row-equation proof. Giving a valid complete general argument for just one implication can earn enough partial credit that a pass alone cannot certify both directions. [Released tasks and marking schemes](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json)

## Ten transfer checks

| Goal | Recalculated independent performances |
|---|---|
| Vector spaces | In the tilted family a=1 gives (t,t,t). Otherwise doubling (0,0,1−a) leaves the set. The two diagonal lines are closed under every scalar but fail addition. The nonnegative quadrant is closed under addition but fails multiplication by −1. |
| Subspaces | The new plane pair intersects in t(1,1,−2). The union excludes (1,−1,0)+(1,1,0). Distinct lines through zero in the plane intersect only at zero, and the requested list distinguishes ambient spaces of two and three coordinates. The moving line is contained exactly at s=2; otherwise (s,2,2) witnesses failure of addition. |
| Column space | At k=−4 the third column lies in the plane y=−x+2z. Otherwise its residual (0,k+4,0) adds the missing direction. For the prescribed plane the second column is (−2,1,−7), and a valid dependent third is (−1,1,−4). The general weights x+2y,y prove coverage. |
| Solvability | For b=(s,1,6) the solution requires s=2 with weights (2,3). For all b the condition is 2b₂=4b₁−b₃. Removing v leaves the example attainable with weights (−3,2) and all previously attainable right sides remain, since v=w−u. Removing w too loses the example. |
| Nullspace | The zero line t(1,1,1) translates to (1+t,t,t). The arbitrary proof uses M0=0 and M(av+bw)=0 for null vectors v,w. Changing the second row in the prescribed plane example yields z=0 and x=2y, excluding (−3,0,1). |

Both candidate book models exposed the five native profiles. Their schema, goal, asset and review-input bindings were verified. The profile file has SHA-256 `fdef66a5d51fbd87b0bfafe287f4b7d3232c34e94c32a30b23752a96fbd9c9d5`. For the two bilingual examData objects, sorted-key compact JSON encoded as UTF-8 has SHA-256 `2c937a2b9a4456ab92de063ba373aa8f929ee2b42917a3491ab21713d144522b` and `50466fac7ab90d6d33943a76672cb0040b159e69047a79b1da01e57ed1666f14`. These checks use course content and local connector accounts. The evidence records AI review, without observed student performance.
