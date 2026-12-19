# Independent reading of the two U6 closing tasks

## What was read

**19 December 2026. Reader: Codex (GPT-6.2 Astra), independent of the building session.** I compared the working copy with commit `8865194652`. I read “How a ceiling is counted” first, then the baseline omission table, both complete tasks and solutions in German and English, every rubric entry, the covered goals and their prerequisite descriptions, and the specified scoring records.

**The ten declared ceilings all calculate to 16.75. Three of them underestimate what a learner can earn on `3667f9bd`.** In particular, a paper can reach exactly 17 without deriving any basis of the nullspace of the given matrix. This counterexample uses full credit on completed steps and zero on blank ones. It requires no discretionary partial credit.

The following are working-copy SHA-256 digests computed with `sha256sum`. In the table, `course/` stands for `curricula/US/MIT_OCW/18.06-aligned/`.

| File | SHA-256 |
|---|---|
| `course/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `b61dfa0e86034952ff3ac9dac7d52dc109e8ff50170d1a32832888de6eaefa51` |
| `course/indispensable-performances.json` | `a9a6ecf67ed076749f4ad50371853b564065fc3cc7e56256b29bfae37135024a` |
| `course/reviews/building-blocks/closing-tasks.md` | `0e246365bcef879ea6cbbcd0f75d4a5f80805055e31dbf72e51ee9d59a3290cb` |
| `course/reviews/assessment-omissions.md` | `4f0f6dd0fdbce0aa3d2696dc2bd56c83769a10c6249437cba202113116945100` |
| `course/unit-6-quality.md` | `d00c7d6270bd620454b83c5619ef12094a2756c82036362e9963a88ba4b29957` |
| `course/course-quality.md` | `6990c925e30ff09ffd671dffa36dbd24b79da49e9c0e286c9409115d1b108696` |
| `app/scripts/lib/buildingBlockQuality.ts` | `04a754df6d876923d91e2e0ee7cd70f3fbe59c94f050e52ffb5b401bb33dd0f2` |
| `app/scripts/testLinearAlgebraUnitsOnClusters.ts` | `f24c2b41e1337f46caec99272193bbba50ee15c042bd8725cfc643b6613f1670` |
| `backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1LinearAlgebraWalkthroughIntegrationTest.java` | `41a3478bf9621f780fc3a07fec5ca18e0cdc21ee213aed47503c62f815e29b42` |

The scoped catalog diff and field comparison agree. Both German task texts, both English task texts and all four worked-solution texts are unchanged. The tasks also retain their `requires`, `coveredGoalIds`, maxima and pass marks. This was a read-only review. No build or test was run.

## `ec7fa52b` · Independence, basis and dimension

The task directly requires `69f6c0a5` and covers `0d15a74e` (independence), `d0f11a75` (basis), `5f240566` (dimension) and `69f6c0a5` (column-space basis). The prerequisite chain supplies elimination, special solutions, column combinations and invertibility.

Elimination gives diagonal entries \(1,3,k+3\). At \(k=-3\), setting the free variable to \(1\) gives the relation \(2u_1-u_2+u_3=0\). Otherwise the kernel is trivial. The vectors \(u_1,u_2\) are nonproportional and span \(P\) by definition. Their plane has equation \(x-y-z=0\), so \(w=(0,0,1)\) lies outside it. The matrix with columns \(u_1,u_2,w\) has pivots \(1,3,1\). Adjoining \(u_1+w\) preserves the span and introduces a dependence.

At the exceptional value, \(u_2=2u_1+u_3\) and \(u_1=(u_2-u_3)/2\). Either replacement pair therefore spans \(P\) and is independent. Also \(u_1+u_2=(3,0,3)\) and \(u_1-u_2=(-1,-2,1)\) are independent members of the two-dimensional plane.

For \(B\), elimination gives pivots in columns \(1,4\). Its original columns satisfy \(c_2=-c_1\) and \(c_3=2c_1\). The first-two-component minor of \(c_1,c_4\) is \(1-6=-5\). Thus column \(4\) with any of columns \(1,2,3\) is a basis. For the modified matrix the additional pivot exists precisely when \(t+2\ne0\). Both original-column triples allowed by `colbasis-backward` work. The German and English scoring agree, including acceptance of a single proof that establishes both properties.

The 22 steps total \(3.25+4+3.25+9.5=20\), grouped by the four rubric prefixes. The pass mark is exactly \(17/20=85\%\). Under the stated complete-omission convention, the five declared ceilings for this task are supported. That conclusion concerns omission of a *whole* named performance. It does not imply that every individual application within it is required to pass.

## `3667f9bd` · The four subspaces

The task directly requires `9b60e5d2` and `8ceef420`. It covers `4913d74a` (nullspace basis), `eea0eb22` (four subspaces), `9b60e5d2` (row-space basis) and `8ceef420` (left nullspace). Three prerequisite facts matter to the scoring. U5 already teaches how to compute the special solutions and \(R\). U3 teaches that the transpose of an invertible matrix is invertible. Within U6, `eea0eb22` explicitly teaches both preservation of row span under reversible row operations and construction of a matrix from **supplied** kernel vectors.

The nonzero rows of the reduced matrix are
\[
r_1=(1,0,2,-1),\qquad r_2=(0,1,-1,3).
\]
Thus \(x_1=-2x_3+x_4\) and \(x_2=x_3-3x_4\). The special solutions are \(s_1=(-2,1,1,0)\) and \(s_2=(1,-3,0,1)\). Setting \((x_3,x_4)=(2,-1)\) gives \(c=-5,d=5\) and \(2s_1-s_2=(-5,5,2,-1)\). In the second basis \((s_1+s_2,s_1-s_2)\), the coordinates are \((1/2,3/2)\). Both descriptions accept substitution for \(c,d\), another admissible second basis and coordinates checked in the learner’s chosen basis.

The first two original columns \((1,2,0)\) and \((-1,1,3)\) are independent and the rank is two. Other pairs work too. For example, columns \(3,4\) have coordinates \((2,-1),(-1,3)\) in this basis, with determinant \(6-1=5\). In the order \(C(A),N(A),C(A^{\mathrm T}),N(A^{\mathrm T})\), the ambient dimensions are \(3,4,4,3\) and the subspace dimensions are \(2,2,2,1\). The corresponding sums are \(2+2=4\) and \(2+1=3\). For the \(5\times8\) matrix \(M\), \(8-r=4\) gives rank \(4\) and dimensions \(4,4,4,1\) in the same order. For an invertible \(4\times4\) matrix they are \(4,0,4,0\).

Applying \(R_2\leftarrow R_2-2R_1\), \(R_3\leftarrow R_3-R_2\), \(R_2\leftarrow R_2/3\), then \(R_1\leftarrow R_1+R_2\) to \(I\) gives
\[
E=\begin{pmatrix}1/3&1/3&0\\-2/3&1/3&0\\2&-1&1\end{pmatrix}.
\]
The three rows of \(EA\) are \(r_1,r_2,0\). Consequently \(y=(2,-1,1)\) spans the one-dimensional left nullspace. Solvability is equivalent to \(2b_1-b_2+b_3=0\), since this makes the sole zero row consistent. The relation with first coefficient \(6\) is \(3y=(6,-3,3)\). Also, row two of \(A\) is \(2r_1+r_2\), and \(2r_1+tr_2=(2,t,4-t,-2+3t)\) gives \(t=-1\) from either of the last two entries.

In item 5, writing \(p=(3,0,1)\) and \(q=(0,2,-1)\), the columns \(p,q,q-p,-2p\) satisfy both supplied kernel relations. The rank is two and the two independent supplied kernel vectors exhaust the nullspace. For the proposed \(4\times3\) matrix, rank two would instead force nullity \(3-2=1\), so the refusal is correct.

The 22 steps total \(3.75+3.75+3.5+9=20\). The pass mark is \(85\%\). The changed German and English steps agree mathematically. I found no new wording that rejects a valid original-column pair, valid basis coordinates, a different elimination sequence, a verified scaling of the left-kernel direction, or a justified product of elementary matrices for \(E\).

## Omission calculations

Each row gives full marks outside the indicated entries. “Retain” gives the credit inside those entries. A bold score reaches the pass mark. Where a counterexample demonstrates a reachable score but the rubric leaves additional partial credit unspecified, the table gives a lower bound on the true ceiling.

| Task | Omitted evidence | Rubric entries | Ceiling / required |
|---|---|---|---:|
| `ec7fa52b` | Dependence witnesses and independence through the kernel, `0d15a74e` | Five `independence-*` steps weigh 3.25. Retain 0 for complete omission. | 16.75 / 17 |
| `ec7fa52b` | Testing a basis by both properties, `d0f11a75` | Five `basis-*` steps weigh 4. Retain 0.75 for `basis-complete` by exhibiting three pivots. A single property does not satisfy `basis-plane` or `basis-properties`. | 16.75 / 17 |
| `ec7fa52b` | Dimension arguments, `5f240566` | Five `dimension-*` steps weigh 3.25. Retain 0 for complete omission. | 16.75 / 17 |
| `ec7fa52b` | Independence proof for chosen original columns, `69f6c0a5` | `colbasis-independent` weighs 3.75. Retain at most 0.5. | 16.75 / 17 |
| `ec7fa52b` | Spanning proof for chosen original columns, `69f6c0a5` | `colbasis-spanning` weighs 3.75. Retain at most 0.5. | 16.75 / 17 |
| `ec7fa52b` | Both original-column proofs missing | The two steps weigh 7.5. Even granting both caps retains only 1. | 13.5 / 17 |
| `ec7fa52b` | Only the positive dimension argument for the proposed second basis is missing | `dimension-basis` weighs 0.75. A coefficient calculation in its place does not satisfy it. This is a narrower omission than the complete dimension group. | **19.25** / 17 |
| `3667f9bd` | Nullspace-basis performance, `4913d74a`, as recorded | Six `null-*` steps weigh 3.75. The record retains 0.25 each for `null-values` and `null-backward`. | 16.75 / 17 |
| `3667f9bd` | No derivation, justification, second basis or basis coordinates for the original \(N(A)\) | Leave `null-basis`, `null-dimension`, `null-other` and `null-backward` blank. Retain 0.25 for `null-values` by substitution and 0.50 for `null-construct` on the separate matrix. | **17.00** / 17 |
| `3667f9bd` | No justification that the special solutions form a basis, but their U5 combination is also given | In the preceding case retain the recorded 0.25 for `null-backward` as well. This still gives zero to `null-basis` itself. | **≥17.25** / 17 |
| `3667f9bd` | Four-space classification, `eea0eb22`, as recorded | Six `four-*` steps weigh 3.75. Retain 0.25 each for `four-colbasis` and `four-refuse`. | 16.75 / 17 |
| `3667f9bd` | No four-space classification or dimensions for rectangular \(A\), and no backward table for \(M\) | Leave `four-spaces`, `four-dimensions` and `four-backward` blank. Also earn `four-invertible` by applying invertibility to a square matrix and its transpose. Retain 1 in total. | **17.25** / 17 |
| `3667f9bd` | Row-space basis and weights from \(R\), `9b60e5d2`, as recorded | Five `row-*` steps weigh 3.5. The record retains 0.25 for `row-columns`. | 16.75 / 17 |
| `3667f9bd` | No basis identified from \(R\) and no weights read from its pivot columns | Retain `row-columns` (0.25) and `row-same` (0.75) by proving equality of the two row spans under the actual reversible operations. Grant zero even for computing \(R\) in `row-reduce`. | **≥17.50** / 17 |
| `3667f9bd` | No justified basis from the paired row of \(E\), `8ceef420` | `left-e` and `left-basis` weigh 4. Complete \(E\) earns 0.25. A kernel obtained elsewhere without the row link earns at most 0.50. | 16.75 / 17 |
| `3667f9bd` | Incomplete \(E\), with its tracked row and a justified direction | `left-e` earns 0 and `left-basis` at most 0.75. The two alternative ways of retaining 0.75 cannot be added. | 16.75 / 17 |
| `3667f9bd` | One implication, or the derivation through \(y\), missing from the solvability argument, `8ceef420` | `left-condition` weighs 4.5. Retain at most 1.25. | 16.75 / 17 |
| `3667f9bd` | Only the equation and an individual example are given | `left-condition` caps this narrower submission at 0.50. | 16.00 / 17 |

## Findings

1. **`3667f9bd` · `null-construct`, `null-values`, `null-backward` — certain.** Goal `4913d74a` asks the learner to show why the *special solutions* form a basis. In item 5 the learner starts with two kernel vectors supplied by the examiner. Goal `eea0eb22` teaches exactly how to construct that matrix and certify the supplied pair by a dimension count. The 17-point paper in the table therefore omits the original basis-finding demand entirely. Counting both smaller coordinate steps and the construction gives at least 1 point recoverable within the group, twice the declared 0.5. Protect the derivation and the independence-and-spanning argument for the original special solutions with sufficient weight of their own. Account separately for the inverse construction and for U5 work.

2. **`3667f9bd` · `four-invertible`, `four-colbasis`, `four-refuse` — certain.** An invertible matrix and its transpose are both onto and both have trivial kernel. This supplies all four square-case answers without knowing how to classify the spaces of a rectangular matrix from \(m,n,r\). It earns the entire 0.5 step under the revised wording. The learner has solved a genuine special case, but can leave both rectangular classifications blank. The recoverable credit for this omission is at least 1. Protect the rectangular classification directly and include the square-case credit in its omission trial.

3. **`3667f9bd` · `row-same`, `row-columns`, `row-reduce` — certain.** The proof that reversible operations preserve the row span is explicitly taught under `eea0eb22`. A learner can name the operations, establish both span inclusions and give the changed-column-space example without identifying a basis or reading any weights. Those two completed steps already retain 1 point against the declared 0.25. U5 also supplies the calculation of \(R\), for which `row-reduce` specifies no separate numerical allowance. The 17.50 counterexample needs none of that possible credit. Give the basis identification and use of pivot coordinates their own protected weight.

4. **Both tasks · old and new pass decisions — certain.** The old protections for the two proofs about the chosen columns of \(B\), a complete \(E\), a justified left-kernel basis and both implications of solvability survive. The U6 sentence in `course-quality.md` remains true, including its statement that a pass can omit the particular matrix construction. The stronger claim that every previously failing submission still fails is false. Two examples use only blank subquestions and full credit elsewhere.

   - **`ec7fa52b` · `dimension-span`, `dimension-counts`, `colbasis-pivots`, `colbasis-echelon`, `colbasis-pairs`, `colbasis-backward`.** The learner proves both properties of \(c_1,c_4\) directly, but skips the requested elimination and the other listed applications. The old loss was \(0.75+0.50+0.50+0.50+0.25+0.75=3.25\). The new loss is 3. The paper moves from **16.75 to 17**.
   - **`3667f9bd` · `null-other`, `null-values`, `null-backward`, `four-invertible`, `row-columns`, `row-backward`, `four-refuse`.** The learner gives the justified special basis and dimension, skips the second basis and coordinate question, and leaves the indicated transfer questions blank. The old loss was \(0.75+0.50+0.50+0.50+0.50+0.50=3.25\). The new loss is \(0.75+0.25+0.25+0.50+0.25+0.75+0.25=3\). This paper also moves from **16.75 to 17**.

   These are losses of protection for **combinations** of omissions. Neither example shows that the old rubric individually required every one of those subquestions. Record the changed pass decisions explicitly when deciding which combinations the task is intended to protect.

5. **`ec7fa52b` · `independence-*`, `dimension-*` — certain.** The TypeScript array is named `omissionTrials`. It contains **eight** U6 entries, three for this task and five for `3667f9bd`. Each of the eight named step lists with its specified credit calculates to 16.75. The statement in `assessment-omissions.md` that this course test checks all ten performances is false. Add the complete independence and dimension omissions, and revise the three `3667f9bd` trials above to exercise the independently earnable work. The Java independence walkthrough’s expected **16.75** is correct for its stated unsupported spanning assertion awarded 0.5. A substantive spanning proof elsewhere in an actual submission would earn credit.

6. **Both tasks · scoring records — certain.** From the manifest I obtain 38 assessments, 153 performances, 115 distinct named goals and the reported 34 of 66 quarter-point margins in U0 through Part I. With the declared inputs, the evaluator moves from 36 to 38 qualifying blocks and mechanically carries all eight U6 goals. The old table correctly identifies the four goals previously without a holding performance. The new `closing-tasks.md`, the rescoring section in `assessment-omissions.md` and the note in `unit-6-quality.md` overstate what the new totals prove for `4913d74a`, `eea0eb22` and `9b60e5d2`. Retain the computed figures as such and correct the semantic ceilings. The two individual `u6-` rows in “One checked omission in every assessment” are accurate for their stated omissions.

7. **`3667f9bd` · historical `four-spaces`, `four-refuse` — certain.** The new rescoring section associates the old **17 to 17.25** range with retaining both the justified column basis and the refusal. The old five `four-*` entries weighed 3.25. Retaining `four-refuse` alone already gives \(20-3.25+0.50=17.25\). The old `four-spaces` explicitly awarded additional partial credit for the justified column basis without specifying its amount. With both accomplishments the score exceeds 17.25. State the two old omission cases separately. The other reported baseline comparisons reproduce, including 17.5 for `basis-complete` retained, 17 for `null-backward` retained, 17.25 for `row-columns` retained, and 16.5 for an incomplete \(E\) with a tracked row.

8. **Both tasks · minor slips and valid methods — certain.** Both first rubric entries explicitly apply the minor-slip rule to every step. Two independent slips with visible correct mathematical substance therefore leave **at least \(20-0.5-0.5=19\)**, with no follow-on deduction. The new exclusions and caps address missing mathematical evidence. A copied sign in an otherwise complete, correctly tracked \(E\) does not turn it into an incomplete \(E\). I found no new penalty for a learner with the skills who makes only the stated minor slips, and no permitted correct method newly excluded.

### Small wording and notation points

- **`3667f9bd` · `four-spaces` — certain.** The records say the step “gives no partial credit.” Its text excludes assigning *only* \(C(A)\) and \(N(A)\). The general rubric still permits partial credit, for example when three of four spaces are correctly assigned. Describe the specific exclusion. This does not affect the whole-step counterexamples above.
- **`3667f9bd` · `four-colbasis`, `left-basis` — certain.** The algebraic expressions in the changed German and English texts are in `$...$`. The column indices in “columns 1 and 2” and the numerical point allowances in `left-basis` are plain-text numerals in both languages. These are references and scoring amounts. If the typography requirement includes standalone numerical literals, those are the remaining edits.
- **`3667f9bd` · manifest change description — certain.** Two *existing* `partialPoints` values changed, for `row-space-from-r` and `left-nullspace-from-e`. The third affected entry is the *new* `four-subspaces` performance. The `nullspace-basis` allowance remained 0.5.

Result: not confirmed