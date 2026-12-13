# Assessment omissions · 13 December 2026

The baseline for this desk review is commit 604cefa02b. The first review changed eight assessments. The subsequent U1 review changed the two closing assessments on pictures and elimination. The U2 review subsequently revised both assessments on products and inverses. The U3 review revised the LU paper again and the permutation paper for the first time. The U4 review revised both papers, including the nullspace assessment for a second time. The U5 review revised both rectangular-systems papers. U6 revised the column-basis and four-subspace papers, U6b revised both matrix-space and network papers, Part I revised its integrating exam, U7 revised both papers on orthogonality and projections, U8 revised both papers on least squares and Gram–Schmidt, U9 revised both determinant papers, U10 revised both papers on eigenvalues and diagonalization, U11 revised the differential-equations and Markov papers, U12 revised the symmetric and positive-definite papers, Part II revised its integrating exam, U13 revised both Jordan and SVD papers, U14 revised both transformation and pseudoinverse papers, and U15 revised both complex and Fourier papers. Across these rounds the 36 assessment IDs, maxima, pass marks and allocation of the 114 ordinary goals are preserved. Earlier scoring criteria belong to their original editions. Three related pairs of small criteria are combined in the current U15 complex paper. Each ordinary goal still occurs exactly once. The course has no R2 recognition contract for the ordinary goals. [Baseline edition](https://github.com/enpasos/skillpilot/commit/604cefa02b) · [Current bilingual course and rubrics](../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json)

## What happens to earlier passes

All eight rubrics in the first round changed. Seven assessments kept their task and solution texts. The U15 complex assessment changed both. The two later U1 revisions also changed the task, solution and rubric. The earlier U1 assessment material is identical in commits 604cefa02b and 4c85c569b0. In U2 the products task changes its block matrix and the inverse task changes its rubric. The earlier editions for both are identical in 604cefa02b and 4b23f269ab. U3 has an additional intermediate LU edition and an earlier permutation paper. U4 has an intermediate nullspace edition and an earlier subspace paper. The two earlier U5 editions correspond to commit 4b14858ee0. The two earlier U6 editions correspond to `9e266ac36e`. Both U6b papers have a previous edition at `1fd6934efe`, and the graph paper also has an earlier edition at `604cefa02b`. The earlier Part I exam comes from `9b97aa53a6`. Both U7 papers preserve the editions used at commit `de3134fc50`. Both earlier U8 editions were present at `387f7b9170`. Both U9 papers preserve their earlier editions from `387f7b9170`, also present at `c5366a65fd`. The U10 sources at `bc1a77e971` add an intermediate eigenvalue paper and an earlier diagonalization paper. The U11 differential-equations and Markov papers both retain the editions already delivered at `bc1a77e971`. The Markov paper additionally keeps its earlier `604cefa02b` edition. Both U12 assessments retain the earlier editions from `6bb0c7747d`. The positive-definite paper also preserves the actually scored local rubric of `7f4662a18d`, where the two coaches assigned 15.25 and 15.75 to the same numerical omission. The Part II exam preserves its previous edition at `438723f8c1`. Both U13 papers preserve their previous editions from `bab63b11e0`. Both U14 papers preserve their `08bd42a619` editions; the compression/pseudoinverse paper additionally retains its `604cefa02b` edition. Both U15 papers preserve their previous editions from `8f2c2b16c8` in addition to the earlier `604cefa02b` editions. The fixture covers 43 prior editions of 34 current assessments. A learner with two earlier receipts for LU, nullspace or the graph paper keeps both when a third is added. [U4 review](understanding/u4-synthesis.md) [U3 review](understanding/u3-synthesis.md) · [U2 review](understanding/u2-synthesis.md) [U1 review A](understanding/u1-review-a.md) · [U1 review B](understanding/u1-review-b.md)

The regression seeds the earlier mastery and scored receipt of a synthetic learner for each of the 34 assessment IDs, replaying multiple earlier revisions on the same account where present. Reading the current course keeps the stored score, pass mark, passing date and material fingerprint. A legacy mastery value alone supplies no scored receipt. A successful current grading can add a second receipt under the same goal ID. Repeated passes on one fingerprint retain the first passing score for that edition. The fixture stores the historical task revision, rubric revision and combined fingerprint calculated by the production implementation. [H2 regression for 43 earlier editions](../../../../../backend/src/test/java/com/skillpilot/backend/service/VerifiedExamPassIntegrationTest.java) · [Historical material triplets](../../../../../backend/src/test/resources/linear-algebra-assessment-editions.csv)

The coach grading regression separately exercises rejection of a stale grading capability and an insufficient score. The stored earlier result continues to describe the edition taken. [Coach grading regression](../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java)

## What changes at the pass boundary

In these counterfactual submissions all unrelated work earns full marks. A missed performance earns zero. Separate items that the learner could still solve are credited. Partial credit remains available for visible mathematics, including follow-through, and a minor slip costs at most half a point once.

| Submission | Earlier ceiling | Current ceiling | Pass mark |
|---|---:|---:|---:|
| U3 omits the diagonal split in $A=LDU$ | 15 | 12.5 | 13 |
| U4 computes a specific nullspace and provides no part of the arbitrary-matrix proof | 11 | 9.25 | 10 |
| U6b omits the entire graph-count relation and the network comparison | 11 at `604cefa02b`, 9.5 at `1fd6934efe` | 9.25 | 10 |
| U10 omits the scalar shift of the eigenvalues and eigenvectors | 18 originally, 16.5 at `bc1a77e971` | 16.75 | 17 |
| U10 shows why a common direction adds eigenvalues, but provides neither a verified out-of-set example nor different sum spectra at matching input spectra | 18 originally, 16.5 at `bc1a77e971` with both counterexample criteria empty | 16.25 with the shared-direction argument credited | 17 |
| U11 leaves the complete second-order initial-value problem blank while solving the two follow-ups | 17 at `bc1a77e971` | 15.5 | 17 |
| U11 derives no general matrix exponential, computes none of its entries and omits its action on the supplied vector | 17 at `bc1a77e971` | 15.5 | 17 |
| U11 finds equilibrium and leaves the trajectory for the specified initial counts completely blank | 11 originally, 9.5 at `bc1a77e971` | 8.5 | 10 |
| U12 omits both numerical pivot counts and their interval interpretation but solves the two independent follow-ups | 12 | 10.75 | 12 |
| U12 leaves the direct ellipse example entirely blank, including the endpoints and level rescaling, with complete inverse and general work | 17 | 15.25 | 17 |
| U14 omits both actual coefficient selections | 18 originally; 16.5 in the first 13 December edition | 16.5 if both are blank, 16.75 with the allowed partial cross term | 17 |
| U14 omits both `pinv-left` and `pinv-other`, or both `pinv-right` and `pinv-row` | 18 originally; 16.5 in the first 13 December edition | 16.25 in either case | 17 |
| U14 leaves `pinv-matrix`, `pinv-solve` and `pinv-diag` blank | 17 originally; 16 in the first 13 December edition | 15 | 17 |
| U14 reconstructs the general pseudoinverse and states both projectors, but gives no application to the measurement and no second fit | 18.5 | 16 | 17 |
| U14 solves a single input of T without any derivation of the general standard matrix | 19 if the standard criterion alone was blank | 16 with this criterion blank; at most 16.75 with isolated work | 17 |
| U15 omits all concrete unitary construction and inverse work, but supplies the eigenvalue argument | 19 | 13 | 17 |
| U15 omits a unitary construction alone, or concrete use of a unitary inverse alone | At least 19 for either single omission | 16.5 in either case | 17 |
| U15 quotes both Hermitian results and transfers them to $iB$, without deriving the two claims for $K$ | 18 at first, 16.75 in the preceding edition | At most 16.75, even if the full separate energy criterion is counted | 17 |
| U15 states a Fourier inverse but never applies its conjugated weights to the nontrivial measured mode | At least 19 originally | At most 16.75 with the allowed setup | 17 |
| U15 omits all numerical FFT splitting and recombination but proves its factorization, row and complexity | 18.5 | 16 | 17 |

A second U3 trial gives the learner the diagonal split of the upper factor, with no construction or check of a lower factor. The split alone earns at most 1 of the 3.5 `lu-ldu` points. Even with all other available credit this yields at most 12/16. For U14, a rank argument or a one-sided identity alone leaves the general least-squares or minimum-norm operator unproved. An isolated fit can receive up to 0.25 of the corresponding 3.5 points, giving at most 16.75/20. U15 accepts an independent reconstruction of the new column or a valid phase argument. Its off-diagonal entries differ, so simple entrywise conjugation fails as an inverse. [Worked U15 boundaries](../unit-15-quality.md#current-scoring-and-independent-work--13-december-2026)

In the previous U4 nullspace paper, omitting both the concrete column relation and computation of the whole kernel left exactly 10/12. That submission now earns at most 8.75/12. A solution that gives just a direction and the ambient spaces in the whole-kernel criterion leaves at most 9.75/12. In the first U4 paper, zero membership alone as the proof for the homogeneous plane or a bare pair of correctly chosen columns for the plane construction limits the score to 11.75/15. [Further counterexamples and equivalent methods](understanding/u4-review-a.md)

In the earlier U5 first paper a student could leave all three forward reduced-form criteria blank and pass with exactly 12/15. The same omission now yields 11.25/15. A second submission that produced neither special direction earns at most 11.5/15. Correct bare directions earn partial credit and can raise that score to 12.5/15. On paper two the earlier omission of both the full-column-rank and parameter examples left 11/13. The revised rubric gives 2.25 points to the full-column-rank analysis itself. Leaving this group or the full-row-rank comparison wholly blank caps the total at 10.75/13. An answer that correctly checks the individual target while omitting the general consistency condition also stops at 10.75/13. [U5 scoring and actual answers](understanding/u5-synthesis.md)

For U6b the former matrix paper allowed an entire parameter/factor/subspaces case to be omitted at 10/12. The revised rubric gives at most 9.75 for a guessed parameter and the two nullities without a factor argument. On the graph paper two correct endpoint counts without explaining the network extension earn at most 0.5 of the 2.75 comparison points, hence 9.75/12. An unsupported guess of a separate spanning tree has the same overall ceiling. Leaving both numerical reverse tasks empty yields 9.75, while leaving only the prescribed-current construction empty yields 10.25. [Current U6b scoring and alternatives](../unit-6b-quality.md)

In the earlier Part I exam, a learner could omit every checked counterexample and the final even-order construction and pass with 17/20. The same submission now reaches 14.5/20. If neither candidate refutation supplies a verified example, both may earn partial credit up to a combined 1.5, yielding at most 16.75. The earlier underdetermined matrix construction could also be left blank at 17. Without at least one concrete admissible matrix with the claimed full affine solution established, the revised total reaches at most 16.75. [Part I scoring limits](../part-1-quality.md)

In the earlier Part II exam, the entire final spatial-geometry paragraph could be left empty for 18/20. Full omission now leaves 16/20. A direction or height taken from a known volume with a general QR argument still gives at most 16.75/20 if the third orthogonal component is never derived. Omitting both QR justifications while still computing all determinants leaves at most 16.75/20. The checked corner-dependent spectral solution and the general idempotency argument linked to the two actual eigenspaces each carry an independent 16.75 ceiling. Some narrower details remain compensable, including the inverse alone (19/20) or the separate volume cross-check alone (17.75/20). [Part II evaluation](understanding/part-2-review-b.md)

In the older U13 similarity paper, the entire Jordan change of basis for G and the separate dense example could disappear together for 12/15. The revised paper caps the entire G omission at 11.25/15. It also limits a submission without any rank-based or chain-based evidence for block sizes to 11.75/15. In the older SVD exam the reverse rectangular construction could be left blank for 13/15. In the current edition this earns 11/15, whereas omitting only the free-column explanation may still reach 14.5/15. [U13 assessment limits](understanding/u13-review-b.md)

## One checked omission in every assessment

The last column is the highest score when the named rubric entries are absent, followed by the required score. An asterisk denotes all entries with that prefix. This is a finite check of specified performances. The arithmetic alone cannot show how a coach would score every possible answer. In all 36 rubrics, full work with two independent minor slips is still above the pass mark.

| Assessment | Omitted evidence | Rubric entries | Ceiling / required |
|---|---|---|---:|
| u0-check | Dot product in both directions | `coordinate-products` `dot-product-sum` `dot-product-unknown` | 9 / 10 |
| u1 | Multiply a matrix and a vector | `product-*` | 12 / 13 |
| u1-elimination | Back substitution | `substitution-*` | 11.5 / 12 |
| u2-products | Block multiplication | `blocks-*` | 12 / 13 |
| u2-inverses | Gauss–Jordan inversion | `gauss-jordan-*` | 10 / 12 |
| u3-lu | Separate the pivot diagonal in LDU | `lu-ldu` | 12.5 / 13 |
| u3-permutations | LU with row exchanges | `palu-*` | 12 / 13 |
| u4-subspaces | Subspace intersection, union and construction | `subspace-*` | 10 / 12 |
| u4-nullspace | General nullspace subspace proof | `nullspace-proof` | 9.25 / 10 |
| u5-special-solutions | Construct special solutions | `special-*` | 10 / 12 |
| u5-complete-solution | Describe the complete solution | `complete-*` | 6 / 11 |
| u6-independence | Basis of the column space | `colbasis-*` | 15 / 17 |
| u6-four-subspaces | Determine and interpret the left nullspace | `left-*` | 15 / 17 |
| u6b-matrix-spaces | Rank-one matrices | `rank-*` | 6.25 / 10 |
| u6b-graph | Use Euler’s count on both networks and explain their difference | `tree-euler` | 9.25 / 10 |
| Part 1-exam | Reconstruct a matrix from its solution set | `rebuild-*` | 12.25 / 17 |
| u7-orthogonality | Establish a basis of the whole complement, with only equation and candidates supplied | `comp-basis` (1.25 partial) | 16.75 / 17 |
| u7-projections | Check computed line and plane residuals on the given data | `line-error`, `plane-error` (3.5 partial in total) | 16.5 / 17 |
| u8-least-squares | Test residual orthogonality on the fitted line data | `fit-sums` (0.25 partial for the abstract condition alone) | 13.75 / 14 |
| u8-gram-schmidt | Derive the triangular least squares system and perform back substitution | `qr-derive`, `qr-least` | 11.25 / 12 |
| u9-properties | Leibniz formula | `big-*` | 15 / 17 |
| u9-cofactors | Cramer’s rule | `cramer-*` | 15 / 17 |
| u10-eigenvalues | Construct and justify the counterexample and the comparison of two pairs | `shift-pair` `shift-reason` | 16 / 17 |
| u10-diagonalization | Diagonalize | `diag-*` | 15 / 17 |
| Part 2-exam | Construct the third orthogonal height and cross-check its volume via QR and the original determinant | `vol-height`, `vol-qr` | 16 / 17 |
| u11-differential-equations | Set up and solve the concrete second-order initial-value problem, allowing full credit for the separate parameter and polynomial questions | `ode-system`, `ode-eigen`, `ode-solution` | 15.5 / 17 |
| u11-markov | Obtain the expected-count trajectory from the specified initial distribution | `chain-uk` (up to 1.25 for actual preliminary work) | 9.75 / 10 |
| u12-symmetric | Compare the two computed pivot inertias at zero and two | `piv-count`, `piv-shift`, `piv-between` | 10.75 / 12 |
| u12-positive-definite | Derive the actual directions and lengths for E, check an endpoint and rescale to level four | `ell-axes`, `ell-ends`, `ell-scale` | 15.25 / 17 |
| u13-similar | Construct and verify the actual Jordan basis for G | `jor-chain`, `jor-check` | 11.25 / 12 |
| u13-svd | Construct C with both stretches and its prescribed whole left null line, including the free last column | `fs-build`, `fs-free` | 11 / 12 |
| u14-transformations | Representation matrices and change of basis | `mat-*` | 9 / 17 |
| u14-compression-pseudoinverse | Determine a left inverse | `pinv-left` `pinv-other` | 16.5 / 17 |
| u15-complex | Complete a concrete unitary matrix | `un-backward` | 16.5 / 17 |
| u15-fourier | Invert the Fourier transform on the data | `fm-coeff` | 16.5 / 17 |
| Part 3-exam | Compare eigenvalues and singular values | `cmp-*` | 13 / 17 |

## What an overall score leaves open

The course rule permits omissions within a carrying performance. Examples matter when reporting a learner’s result.

- In the revised first U1 assessment, omitting one entire product method and making no corresponding comparison earns at most 12.75/16, below the pass mark of 13. A correct comparison at a selected output entry is compatible with omissions elsewhere in the calculation. In the revised second assessment, reading off the bottom equation without substituting a value into any higher row earns at most 11.75/15, below 12. Giving only the correct count in either parameter case earns at most 11.75/15 even if the other work is complete. A passing total can still include an incomplete explanation of a particular picture in one parameter case. [Reviewed U1 performances and limits](understanding/u1-review-a.md)
- In U2 a learner can omit the **row** of a product written as a linear combination of rows while supplying its column construction and all other products (`by-rows-combination`, 15/16). This pass supports matrix multiplication and gives no specific evidence of that row representation.
- In U7 an unsupported projector formula now caps the paper at 16.75/20. A justified general derivation can accompany an omitted numerical matrix product with a passing total. The individual response establishes whether the concrete matrix was constructed. [U7 score limits](understanding/u7-review-b.md)
- In U8 a line fit accompanied by a check in only one of the two residual directions can still earn 15.25/17. On the QR paper a correct derivation and back substitution with no numerical residual check can earn 14.5/15. Read the actual solution before crediting those checks. [U8 worked limits](understanding/u8-review-b.md)
- In U9 both spot checks of the adjugate identity can be correct while its proof for arbitrary indices is missing. This reaches at most 16.75/20. The perturbed inverse entry alone, without the original inverse or product arguments, reaches 13/20. Both papers pass at 17. [U9 omission bounds](understanding/u9-review-b.md)
- On the earlier U9 edition a learner could omit both plane-area questions and still earn 18/20. On the current paper, omitting every numerical planar determinant calculation leaves at most 16.75/20 even with complete spatial work. Calculating both measures correctly without explaining their geometric factors can earn 19.25/20. [U9 scoring comparison](understanding/u9-review-b.md)
- In U10 the matrix-power paper can earn 19.5/20 without the positive boundary projection if the concrete power and the other items are complete. Omitting both the concrete power calculation and its numerical and boundary applications leaves the prepared submission with 15.75/20. [U10 worked limits](understanding/u10-review-b.md)
- In U11 a concrete time-dependent matrix with all entries correct can earn 19.75/20 when only its additional evaluation at one time is absent. A factor setup, one column or a single time sample alone caps the paper at 16.75/20. On the Markov paper the stationary vector and finite iterates without a general expected-count trajectory derived from the given start reach at most 9.75/12. The reverse transition probability alone is dispensable at 11.75/12. [U11 scoring limits](understanding/u11-review-b.md)
- In U12 a complete concrete spectral resolution can coexist with a missing inverse and reconstructed operator at 14.25/15. On the second paper, deriving only one principal axis and omitting the correspondence for the other caps the score at 16.75/20. Endpoints and level rescaling alone can be skipped at 19/20 when both actual directions and lengths have already been established. [U12 scoring limits](understanding/u12-review-b.md)
- In U13 a learner can determine and compare Jordan forms but omit the explicit similarity matrix for the defective $2\times2$ example and its check (`jor-chain`, `jor-check`, 13/15). Evidence for constructing that change of basis comes from the actual response.
- In U15 the current complex paper requires general proof steps for both Hermitian claims. Direct vector orthogonality, its reverse and the line projection may still be omitted together at 17 if the lengths, unitary work, eigenvalue norm proof and all other answers are correct. A complete numerical FFT can coexist with omission of the three separate matrix-factorization criteria at 19/20. [U15 calculations and limits](understanding/u15-review-b.md)

No learner answers were collected in this review. A human marking exercise would have to test agreement on partial credit and the workload of the longer synthesis tasks.
